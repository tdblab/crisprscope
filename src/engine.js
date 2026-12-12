// Runs the NGS analysis: file reading in a worker, alignment on the GPU
// (WebGPU) when available, otherwise on all CPU cores, then the summary.
import { GpuAligner } from './gpu/gpu-align.js';
import { encode, locateGuide, guidesNear } from './core/seq.js';
import { makeGapOpen, DEFAULT_SCORING } from './core/align.js';
import { indelProfile, detectCut, quantify } from './core/ngs.js';

export const compute = { gpu: null, gpuTried: false, threads: Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), useGpu: true };

export async function initCompute() {
  if (compute.gpuTried) return compute;
  compute.gpuTried = true;
  try { compute.gpu = await GpuAligner.create(); } catch (e) { compute.gpu = null; }
  return compute;
}

// Workers are bundled into the app as text and started from a Blob, so the
// page also works when opened straight from disk (file://).
const workerUrls = {};
export function makeWorker(name) {
  if (!workerUrls[name]) workerUrls[name] = URL.createObjectURL(new Blob([__WORKERS__[name]], { type: 'text/javascript' }));
  return new Worker(workerUrls[name]);
}

let pool = [];
function getPool() {
  while (pool.length < compute.threads) {
    const w = makeWorker('align');
    pool.push(w);
  }
  return pool;
}

let jobId = 0;
function runJob(worker, msg, onProgress) {
  return new Promise((resolve, reject) => {
    const id = ++jobId;
    const h = (ev) => {
      if (ev.data.id !== id) return;
      if (ev.data.type === 'progress') { onProgress && onProgress(ev.data.done); return; }
      worker.removeEventListener('message', h);
      resolve(ev.data.out);
    };
    worker.addEventListener('message', h);
    worker.onerror = (e) => reject(e);
    worker.postMessage({ ...msg, id });
  });
}

/** Align unique reads; returns array of {refStart, refEnd, ops} or null, plus the engine used. */
export async function alignUniques(seqs, ref, cut, W, scoring, onProgress) {
  const workers = getPool();
  const useGpu = compute.useGpu && compute.gpu && W <= 127;
  const mode = useGpu ? 'fast' : 'all';
  const chunk = Math.ceil(seqs.length / (workers.length * 4)) || 1;
  const parts = [];
  for (let i = 0; i < seqs.length; i += chunk) parts.push([i, Math.min(seqs.length, i + chunk)]);
  const out = new Array(seqs.length);
  let doneCount = 0;
  const progress = new Map();
  const report = () => { let s = doneCount; for (const v of progress.values()) s += v; onProgress && onProgress(Math.min(s, seqs.length), seqs.length, useGpu ? 'quick check' : 'CPU'); };
  let next = 0;
  await Promise.all(workers.map(async (w, wi) => {
    while (next < parts.length) {
      const [a, b] = parts[next++];
      const res = await runJob(w, { ref, cut, scoring, W, seqs: seqs.slice(a, b), mode }, (d) => { progress.set(wi, d); report(); });
      progress.delete(wi);
      for (let i = 0; i < res.length; i++) out[a + i] = res[i];
      doneCount += res.length; report();
    }
  }));
  let engine = `CPU (${workers.length} thread${workers.length > 1 ? "s" : ""})`;
  if (useGpu) {
    const need = [];
    for (let i = 0; i < out.length; i++) if (out[i] && out[i].need) need.push(i);
    if (need.length) {
      const refCodes = encode(ref);
      const go = makeGapOpen(ref.length, scoring, cut);
      const reads = need.map((i) => ({ codes: encode(seqs[i]), diag0: out[i].diag }));
      let ok = compute.gpu.verified || (await compute.gpu.selfTest(reads, refCodes, go, W, scoring).catch(() => false));
      if (ok) {
        try {
          const g = await compute.gpu.alignAll(reads, refCodes, go, W, scoring, (d, t) => onProgress && onProgress(d, t, 'GPU'));
          need.forEach((i, r) => { out[i] = g[r]; });
          engine = `GPU (${compute.gpu.name})`;
        } catch (e) { ok = false; console.warn('GPU failed, using CPU', e); }
      }
      if (!ok) {
        compute.useGpu = false;
        const sub = need.map((i) => seqs[i]);
        const res = await alignUniques(sub, ref, cut, W, scoring, onProgress);
        need.forEach((i, r) => { out[i] = res.alns[r]; });
        engine = res.engine + ' (GPU check failed)';
      }
    } else engine = 'Quick path (no full alignment needed)';
  }
  return { alns: out, engine };
}

function readPrep(r1, r2, amplicons, opts, onProgress) {
  return new Promise((resolve, reject) => {
    const w = makeWorker('prep');
    w.onmessage = (ev) => {
      const d = ev.data;
      if (d.type === 'progress') onProgress && onProgress(d.done, d.total);
      else if (d.type === 'done') { w.terminate(); resolve(d.res); }
      else if (d.type === 'error') { w.terminate(); reject(new Error(d.message)); }
    };
    w.onerror = (e) => { w.terminate(); reject(new Error(e.message || 'File reading failed')); };
    w.postMessage({ r1, r2, amplicons, opts });
  });
}

/**
 * Full NGS analysis.
 * amplicons: [{name, seq}], guides: [string], settings: {window, minQ, W, merge, cutOffset, maxReads}
 * status(step, frac, text)
 */
export async function runNGS(r1, r2, amplicons, guides, settings, status) {
  const t0 = performance.now();
  await initCompute();
  status('read', 0, 'Reading files');
  const prep = await readPrep(r1, r2, amplicons.map((a) => ({ name: a.name, seq: a.seq })), { minQ: settings.minQ, merge: settings.merge, maxReads: settings.maxReads || Infinity },
    (d, t) => status('read', d / t, `Reading files: ${(d / 1e6).toFixed(1)} of ${(t / 1e6).toFixed(1)} MB`));
  const scoring = { ...DEFAULT_SCORING };
  const results = [];
  for (let a = 0; a < amplicons.length; a++) {
    const amp = amplicons[a];
    const { seqs, counts } = prep.uniques[a];
    const res = { name: amp.name, ref: amp.seq, reads: prep.stats.perAmp[a], uniques: seqs.length };
    if (!seqs.length) { res.empty = true; results.push(res); continue; }
    // cut site: from a guide, or detected from the data
    let site = null;
    for (const g of guides) { site = locateGuide(amp.seq, g, settings.cutOffset); if (site) break; }
    let cut;
    if (site) { cut = site.cut; res.guide = site; }
    else {
      status('align', 0, `${amp.name}: finding the cut site`);
      const order = [...seqs.keys()].sort((x, y) => counts[y] - counts[x]).slice(0, 4000);
      const sub = order.map((i) => seqs[i]);
      const r0 = await alignUniques(sub, amp.seq, null, settings.W, { ...scoring, cutBonus: 0 });
      const prof = indelProfile(order.map((i, k) => ({ read: seqs[i], count: counts[i], aln: r0.alns[k] })), amp.seq);
      cut = detectCut(prof);
      res.autoCut = true;
      res.candidates = guidesNear(amp.seq, cut, 3);
    }
    status('align', 0, `${amp.name}: aligning ${seqs.length.toLocaleString()} unique reads`);
    const ta = performance.now();
    const { alns, engine } = await alignUniques(seqs, amp.seq, cut, settings.W, scoring,
      (d, t, what) => status('align', d / t, `${amp.name}: aligning ${t.toLocaleString()} unique reads (${what})`));
    res.engine = engine;
    res.alignSeconds = (performance.now() - ta) / 1000;
    status('sum', 0.5, 'Summarizing');
    const rows = seqs.map((s, i) => ({ read: s, count: counts[i], aln: alns[i] }));
    res.q = quantify(rows, amp.seq, cut, { window: settings.window });
    res.cut = cut;
    results.push(res);
  }
  status('done', 1, 'Done');
  return { results, stats: prep.stats, unassignedTop: prep.unassignedTop, seconds: (performance.now() - t0) / 1000 };
}
