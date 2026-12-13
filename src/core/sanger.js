// Sanger trace analysis: finds the cut site in a trace, then splits the mixed
// signal after the cut into its indel alleles (the idea behind TIDE / ICE):
// every allele is the reference shifted by its indel size, and the trace is
// modeled as a non-negative mix of these shifted copies.
import { encode, kmerIndex, estimateDiagonal, revComp } from './seq.js';
import { alignFill, traceback, makeGapOpen, alignmentEvents, DEFAULT_SCORING } from './align.js';
import { revCompTrace, goodRegion } from './ab1.js';

const B = { A: 0, C: 1, G: 2, T: 3 };

/** Signal proportions (A,C,G,T) at every called peak. */
function peakProportions(t) {
  const out = [];
  for (let k = 0; k < t.peaks.length; k++) {
    const p = t.peaks[k];
    const v = [t.traces.A[p] || 0, t.traces.C[p] || 0, t.traces.G[p] || 0, t.traces.T[p] || 0].map((x) => Math.max(0, x));
    const s = v[0] + v[1] + v[2] + v[3];
    out.push(s > 0 ? v.map((x) => x / s) : [0.25, 0.25, 0.25, 0.25]);
  }
  return out;
}

function countHits(seq, idx, k) {
  let h = 0;
  for (let i = 0; i + k <= seq.length; i += 3) if (idx.has(seq.substr(i, k))) h++;
  return h;
}

/** Put a trace in the same orientation as the reference. */
export function orientTrace(t, ref) {
  const [gs, ge] = goodRegion(t.qual);
  const calls = t.calls.slice(gs, ge);
  const f = countHits(calls, kmerIndex(ref, 12), 12);
  const r = countHits(calls, kmerIndex(revComp(ref), 12), 12);
  if (Math.max(f, r) < 3) return { trace: t, matched: false };
  return { trace: r > f ? revCompTrace(t) : t, matched: true, reversed: r > f };
}

/**
 * Align a stretch of base calls [a, b) to the reference.
 * Returns {aln, start} or null. Uses a wide band so large deletions fit.
 */
function alignCalls(calls, a, b, ref, refCodes, idx, cut, W = 120) {
  // clip away bases that lie outside the reference (vector, primers beyond the amplicon)
  const d0 = estimateDiagonal(calls.slice(a, b), idx, 10, 2);
  if (!d0) return null;
  const off0 = d0.diag - a; // ref = traceIndex + off0
  a = Math.max(a, -off0 - 3);
  b = Math.min(b, ref.length - off0 + 3);
  const read = calls.slice(a, b);
  if (read.length < 25) return null;
  const d = estimateDiagonal(read, idx, 10, 2);
  if (!d) return null;
  const go = makeGapOpen(ref.length, DEFAULT_SCORING, cut);
  const codes = encode(read);
  const f = alignFill(codes, refCodes, go, d.diag, W, DEFAULT_SCORING);
  const aln = traceback(f.tb, f.bw, codes.length, d.diag, W, f.endK);
  return aln ? { aln, start: a, read } : null;
}

/** Map every reference index to a trace peak index using an alignment (-1 if none). */
function refToTraceMap(al, m) {
  const map = new Int32Array(m).fill(-1);
  let i = al.start, j = al.aln.refStart;
  for (const o of al.aln.ops) {
    if (o === 'M') { map[j] = i; i++; j++; } else if (o === 'D') j++; else i++;
  }
  return map;
}

/** Lawson-Hanson non-negative least squares on the normal equations. */
export function nnls(AtA, Atb, n, maxIter = 500) {
  const x = new Float64Array(n), P = new Array(n).fill(false);
  const w = () => { const g = new Float64Array(n); for (let i = 0; i < n; i++) { let s = Atb[i]; for (let j = 0; j < n; j++) s -= AtA[i * n + j] * x[j]; g[i] = s; } return g; };
  const solveP = () => {
    const idx = []; for (let i = 0; i < n; i++) if (P[i]) idx.push(i);
    const k = idx.length; const M = new Float64Array(k * k), v = new Float64Array(k);
    for (let a = 0; a < k; a++) { v[a] = Atb[idx[a]]; for (let b = 0; b < k; b++) M[a * k + b] = AtA[idx[a] * n + idx[b]]; M[a * k + a] += 1e-10; }
    // Gaussian elimination
    for (let c = 0; c < k; c++) {
      let piv = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r * k + c]) > Math.abs(M[piv * k + c])) piv = r;
      if (piv !== c) { for (let t = 0; t < k; t++) { const tmp = M[c * k + t]; M[c * k + t] = M[piv * k + t]; M[piv * k + t] = tmp; } const tv = v[c]; v[c] = v[piv]; v[piv] = tv; }
      const d = M[c * k + c] || 1e-12;
      for (let r = c + 1; r < k; r++) { const f = M[r * k + c] / d; if (!f) continue; for (let t = c; t < k; t++) M[r * k + t] -= f * M[c * k + t]; v[r] -= f * v[c]; }
    }
    const z = new Float64Array(k);
    for (let r = k - 1; r >= 0; r--) { let s = v[r]; for (let t = r + 1; t < k; t++) s -= M[r * k + t] * z[t]; z[r] = s / (M[r * k + r] || 1e-12); }
    const full = new Float64Array(n); idx.forEach((ii, a) => { full[ii] = z[a]; });
    return full;
  };
  for (let it = 0; it < maxIter; it++) {
    const g = w();
    let jm = -1, gm = 1e-10;
    for (let i = 0; i < n; i++) if (!P[i] && g[i] > gm) { gm = g[i]; jm = i; }
    if (jm < 0) break;
    P[jm] = true;
    for (let inner = 0; inner < 100; inner++) {
      const z = solveP();
      let ok = true; for (let i = 0; i < n; i++) if (P[i] && z[i] <= 0) ok = false;
      if (ok) { x.set(z); break; }
      let alpha = Infinity;
      for (let i = 0; i < n; i++) if (P[i] && z[i] <= 0) { const a = x[i] / (x[i] - z[i]); if (a < alpha) alpha = a; }
      for (let i = 0; i < n; i++) { x[i] += alpha * (z[i] - x[i]); if (P[i] && x[i] <= 1e-12) { P[i] = false; x[i] = 0; } }
    }
  }
  return x;
}

/**
 * Full analysis of one sample trace.
 * opts: {maxDel=30, maxIns=10, control (parsed trace) }
 */
export function analyzeTrace(sampleRaw, ref, cut, opts = {}) {
  const maxDel = opts.maxDel ?? 30, maxIns = opts.maxIns ?? 10;
  const m = ref.length;
  const refCodes = encode(ref);
  const idx = kmerIndex(ref, 10);
  const o = orientTrace(sampleRaw, ref);
  if (!o.matched) return { name: sampleRaw.name, error: 'This trace does not match the reference sequence.' };
  const t = o.trace;
  const [gs, ge] = goodRegion(t.qual);
  const props = peakProportions(t);

  // 1) map the clean region before the cut
  const dAll = estimateDiagonal(t.calls.slice(gs, ge), idx, 10, 2);
  if (!dAll) return { name: t.name, error: 'Could not place the trace on the reference.' };
  const approxCut = cut - dAll.diag + gs; // trace index near the cut (diagonal is relative to the clean region)
  if (approxCut < gs + 20) return { name: t.name, error: 'The trace starts too close to (or after) the cut site; at least ~30 good bases are needed before the cut.' };
  const up = alignCalls(t.calls, gs, Math.min(ge, approxCut - 3), ref, refCodes, idx, cut);
  if (!up) return { name: t.name, error: 'Could not align the region before the cut.' };
  const upMap = refToTraceMap(up, m);
  let lastJ = -1;
  for (let j = cut - 1; j >= 0; j--) if (upMap[j] >= 0) { lastJ = j; break; }
  if (lastJ < 0) return { name: t.name, error: 'Cut site not covered by the trace.' };
  const traceCut = upMap[lastJ] + (cut - lastJ); // trace index of the first base after the break

  // 2) control trace (optional): reference-position -> control proportions
  let ctrlProps = null, ctrlInfo = null;
  if (opts.control) {
    const oc = orientTrace(opts.control, ref);
    if (oc.matched) {
      const ct = oc.trace; const [cs, ce] = goodRegion(ct.qual);
      const ca = alignCalls(ct.calls, cs, ce, ref, refCodes, idx, cut, 60);
      if (ca) {
        const cmap = refToTraceMap(ca, m); const cp = peakProportions(ct);
        ctrlProps = new Array(m).fill(null);
        for (let j = 0; j < m; j++) if (cmap[j] >= 0) ctrlProps[j] = cp[cmap[j]];
        ctrlInfo = { name: ct.name, trace: ct, map: cmap };
      }
    }
  }
  const expected = (j) => {
    if (j < 0 || j >= m) return null;
    if (ctrlProps && ctrlProps[j]) return ctrlProps[j];
    const b = B[ref[j]]; if (b === undefined) return null;
    const v = [0, 0, 0, 0]; v[b] = 1; return v;
  };

  // 3) decomposition window after the cut
  const kStart = traceCut + maxIns + 5;
  const kEnd = Math.min(ge, props.length, traceCut + (m - cut) - maxDel - 1, kStart + 300);
  const shifts = []; for (let s = -maxDel; s <= maxIns; s++) shifts.push(s);
  const n = shifts.length;
  let result = { name: t.name, sample: t.sample, reversed: !!o.reversed, traceCut, cut, goodStart: gs, goodEnd: ge };
  if (kEnd - kStart < 40) {
    result.warning = 'Not enough clean sequence after the cut site to estimate indel frequencies.';
  } else {
    const AtA = new Float64Array(n * n), Atb = new Float64Array(n);
    const cols = shifts.map(() => []);
    const bvec = [];
    for (let k = kStart; k < kEnd; k++) {
      const exps = shifts.map((s) => expected(cut + (k - traceCut) - s));
      if (exps.some((e) => !e)) continue;
      for (let b = 0; b < 4; b++) { bvec.push(props[k][b]); for (let a = 0; a < n; a++) cols[a].push(exps[a][b]); }
    }
    for (let a = 0; a < n; a++) {
      for (let c = a; c < n; c++) { let s = 0; const A = cols[a], C = cols[c]; for (let r = 0; r < A.length; r++) s += A[r] * C[r]; AtA[a * n + c] = AtA[c * n + a] = s; }
      let s = 0; for (let r = 0; r < bvec.length; r++) s += cols[a][r] * bvec[r]; Atb[a] = s;
    }
    const x = nnls(AtA, Atb, n);
    // R^2
    let ssr = 0, sst = 0; const mean = bvec.reduce((p, q) => p + q, 0) / bvec.length;
    for (let r = 0; r < bvec.length; r++) { let f = 0; for (let a = 0; a < n; a++) f += cols[a][r] * x[a]; ssr += (bvec[r] - f) ** 2; sst += (bvec[r] - mean) ** 2; }
    const total = x.reduce((p, q) => p + q, 0) || 1;
    const comp = shifts.map((s, a) => ({ size: s, pct: (100 * x[a]) / total })).filter((c) => c.pct > 0.05);
    const wt = comp.find((c) => c.size === 0);
    const edited = 100 - (wt ? wt.pct : 0);
    const fs = comp.filter((c) => c.size !== 0 && Math.abs(c.size) % 3 !== 0).reduce((p, c) => p + c.pct, 0);
    const inf = comp.filter((c) => c.size !== 0 && Math.abs(c.size) % 3 === 0).reduce((p, c) => p + c.pct, 0);
    result = { ...result, composition: comp, editing: edited, frameshift: fs, inframe: inf, r2: 1 - ssr / (sst || 1), window: [kStart, kEnd] };
    const top = [...comp].sort((p, q) => q.pct - p.pct)[0];
    if (top && top.pct >= 85) result.clonal = top;
  }

  // 4) aberrant signal: share of signal that is not the expected wild-type base
  const aberrant = [];
  for (let k = gs; k < ge && k < props.length; k++) {
    const j = k < traceCut ? (() => { for (let jj = 0; jj < m; jj++) if (upMap[jj] === k) return jj; return -1; })() : cut + (k - traceCut);
    if (j < 0 || j >= m) continue;
    const b = B[ref[j]]; if (b === undefined) continue;
    aberrant.push({ k, j, v: 1 - props[k][b] });
  }
  result.aberrant = aberrant;
  const pre = aberrant.filter((p) => p.k < traceCut - 5).map((p) => p.v);
  result.noise = pre.length ? (100 * pre.reduce((p, q) => p + q, 0)) / pre.length : null;

  // 5) direct read of the base calls across the cut (exact allele for clean / clonal traces)
  const lo = Math.max(gs, traceCut - 60), hi = Math.min(ge, traceCut + 120);
  const direct = alignCalls(t.calls, lo, hi, ref, refCodes, idx, cut);
  if (direct) {
    const ev = alignmentEvents(direct.read, ref, direct.aln);
    const near = (p) => Math.abs(p - cut) <= 15;
    result.direct = {
      dels: ev.dels.filter((d) => near(d.pos) || near(d.pos + d.len)).map((d) => ({ ...d, seq: ref.substr(d.pos, d.len) })),
      ins: ev.ins.filter((s) => near(s.pos)),
    };
    result.directAln = direct;
  }
  result.trace = t;
  result.upMap = upMap;
  result.control = ctrlInfo;
  return result;
}

/**
 * When no guide is given: look for indels in the clean base calls of all traces
 * and return the reference boundary where they cluster (or null).
 */
export function findCutFromTraces(traces, ref) {
  const refCodes = encode(ref), idx = kmerIndex(ref, 10);
  const votes = new Map();
  for (const raw of traces) {
    const o = orientTrace(raw, ref);
    if (!o.matched) continue;
    const t = o.trace; const [gs, ge] = goodRegion(t.qual);
    const al = alignCalls(t.calls, gs, ge, ref, refCodes, idx, null);
    if (!al) continue;
    const ev = alignmentEvents(al.read, ref, al.aln);
    const inner = (p) => p > al.aln.refStart + 15 && p < al.aln.refEnd - 15;
    for (const d of ev.dels) if (inner(d.pos)) for (let b = d.pos; b <= d.pos + d.len; b++) votes.set(b, (votes.get(b) || 0) + 1);
    for (const s of ev.ins) if (inner(s.pos)) votes.set(s.pos, (votes.get(s.pos) || 0) + 1);
  }
  let best = null, bv = 0;
  for (const [b, v] of votes) if (v > bv) { bv = v; best = b; }
  return bv >= 1 ? { cut: best, support: bv } : null;
}
