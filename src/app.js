// CRISPRscope user interface.
import { parseFastaText, locateGuide, guidesNear, cleanSeq } from './core/seq.js';
import { parseAB1 } from './core/ab1.js';
import { analyzeTrace, findCutFromTraces } from './core/sanger.js';
import { runNGS, initCompute, compute } from './engine.js';
import { donut, indelBars, positionPlot, aberrantPlot, compositionBars, alleleFigure, viewToColumns, traceSvg } from './ui/charts.js';
import { exportFigure } from './ui/export.js';
import { alleleView } from './core/ngs.js';
import { drawTrace } from './ui/trace-view.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Percent text. Adds decimals when a small (or near-complete) value would
// otherwise round away to 0.0% or 100.0%, so rare alleles stay visible.
const pct = (v, d = 1) => {
  if (v == null || isNaN(v)) return 'n/a';
  let e = d;
  while (e < 6 && ((v > 0 && v < 0.5 / 10 ** e) || (v < 100 && 100 - v < 0.5 / 10 ** e))) e++;
  return `${v.toFixed(e)}%`;
};
const num = (v) => Math.round(v).toLocaleString();

const state = { mode: 'sanger', sanger: [], ngs: { r1: null, r2: null }, results: { sanger: null, ngs: null }, demoNote: { sanger: false, ngs: false } };

/* ---------- theme, tabs, hardware ---------- */
$('themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('crisprscope-theme', t); } catch (e) {}
  renderCurrent();
};

document.querySelectorAll('.tab').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  $('about').classList.toggle('hidden', mode !== 'about');
  $('workspace').classList.toggle('hidden', mode === 'about');
  $('sangerFiles').classList.toggle('hidden', mode !== 'sanger');
  $('ngsFiles').classList.toggle('hidden', mode !== 'ngs');
  document.querySelectorAll('.ngs-only').forEach((e) => e.classList.toggle('hidden', mode !== 'ngs'));
  document.querySelectorAll('.sanger-only').forEach((e) => e.classList.toggle('hidden', mode !== 'sanger'));
  $('refHint').textContent = mode === 'ngs'
    ? 'The unedited (wild-type) amplicon sequence. For several amplicons in one run, paste each as its own FASTA record.'
    : 'The unedited (wild-type) sequence of the region you sequenced. Paste plain sequence or FASTA.';
  renderCurrent();
}

(async () => {
  const chip = $('computeChip');
  await initCompute();
  if (compute.gpu) chip.innerHTML = `<span class="dot"></span> GPU ready: ${esc(shortName(compute.gpu.name))}`;
  else chip.innerHTML = `<span class="dot cpu"></span> CPU: ${compute.threads} threads (no WebGPU)`;
  chip.title = compute.gpu ? 'Read alignment will run on your graphics card through WebGPU.' : 'This browser does not offer WebGPU, so alignment runs on your processor cores.';
})();
function shortName(n) { return n.length > 34 ? n.slice(0, 32) + '...' : n; }
$('setGpu').onchange = (e) => { compute.useGpu = e.target.checked; };

/* ---------- inputs ---------- */
function refs() { return parseFastaText($('refInput').value, 'amplicon'); }
function guides() { return $('guideInput').value.split(/\r?\n/).map(cleanSeq).filter((g) => g.length >= 15); }
function cutOffset() { return $('setNuclease').value === 'custom' ? +$('setOffset').value || 0 : 3; }

function updateRefInfo() {
  const r = refs();
  const el = $('refInfo');
  if (!r.length) { el.textContent = ''; el.className = 'mini'; }
  else { el.textContent = r.length === 1 ? `1 sequence, ${r[0].seq.length} bp` : `${r.length} sequences: ${r.map((x) => `${x.name} (${x.seq.length} bp)`).join(', ')}`; el.className = 'mini good'; }
  const g = guides(), gi = $('guideInfo');
  if (!g.length) { gi.textContent = ''; return; }
  const found = g.map((x) => { for (const a of r) { const s = locateGuide(a.seq, x, cutOffset()); if (s) return `${x.slice(0, 8)}... found in ${a.name} (${s.strand} strand, PAM ${s.pam}${s.flipped ? ', entered as reverse complement' : ''}${s.pamOk ? '' : ', no NGG PAM'})`; } return `${x.slice(0, 8)}... not found in the reference`; });
  gi.innerHTML = found.map(esc).join('<br>');
  gi.className = found.every((f) => !f.includes('not found')) ? 'mini good' : 'mini bad';
}
$('refInput').oninput = updateRefInfo; $('guideInput').oninput = updateRefInfo;

function setupDrop(dropId, inputId, onFiles) {
  const d = $(dropId), inp = $(inputId);
  d.onclick = () => inp.click();
  d.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') inp.click(); };
  inp.onchange = () => { onFiles([...inp.files]); inp.value = ''; };
  d.ondragover = (e) => { e.preventDefault(); d.classList.add('over'); };
  d.ondragleave = () => d.classList.remove('over');
  d.ondrop = (e) => { e.preventDefault(); d.classList.remove('over'); onFiles([...e.dataTransfer.files]); };
}
setupDrop('dropSanger', 'fileSanger', (files) => { state.demoNote.sanger = false; for (const f of files) if (!state.sanger.some((x) => x.name === f.name)) state.sanger.push(f); listSanger(); });
setupDrop('dropNgs', 'fileNgs', (files) => {
  state.demoNote.ngs = false;
  for (const f of files) {
    const n = f.name;
    if (/(_|\.|-)R2(_|\.|-)|_2\.f/i.test(n)) state.ngs.r2 = f;
    else if (/(_|\.|-)R1(_|\.|-)|_1\.f/i.test(n)) state.ngs.r1 = f;
    else if (!state.ngs.r1) state.ngs.r1 = f; else state.ngs.r2 = f;
  }
  listNgs();
});
const size = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
function listSanger() {
  $('listSanger').innerHTML = state.sanger.map((f, i) => `<li><span class="nm" title="${esc(f.name)}">${esc(f.name)}</span><span class="mini">${size(f.size)}</span><button data-i="${i}" title="Remove">×</button></li>`).join('');
  $('listSanger').querySelectorAll('button').forEach((b) => (b.onclick = () => { state.sanger.splice(+b.dataset.i, 1); listSanger(); }));
  const sel = $('controlSelect'), cur = sel.value;
  sel.innerHTML = '<option value="">None (use the reference sequence)</option>' + state.sanger.map((f) => `<option ${f.name === cur ? 'selected' : ''}>${esc(f.name)}</option>`).join('');
}
function listNgs() {
  const items = [['R1', state.ngs.r1], ['R2', state.ngs.r2]].filter((x) => x[1]);
  $('listNgs').innerHTML = items.map(([k, f]) => `<li><span class="tag">${k}</span><span class="nm" title="${esc(f.name)}">${esc(f.name)}</span><span class="mini">${size(f.size)}</span><button data-k="${k}" title="Remove">×</button></li>`).join('');
  $('listNgs').querySelectorAll('button').forEach((b) => (b.onclick = () => { state.ngs[b.dataset.k.toLowerCase()] = null; listNgs(); }));
}

/* ---------- status ---------- */
function status(text, frac) {
  $('status').classList.remove('hidden');
  $('statusText').textContent = text;
  const bar = $('statusBar').parentElement;
  if (frac == null) bar.classList.add('indet'); else { bar.classList.remove('indet'); $('statusBar').style.width = `${Math.round(100 * Math.min(1, frac))}%`; }
}
function statusDone(text) { status(text, 1); }
function showError(msg) {
  $('results').innerHTML = `<div class="card"><div class="note bad"><strong>Something needs attention.</strong> ${esc(msg)}</div></div>`;
  $('status').classList.add('hidden');
}

/* ---------- run ---------- */
$('runBtn').onclick = () => run();
async function run() {
  const r = refs();
  if (!r.length) return showError('Please paste the wild-type reference sequence first.');
  if (r.some((x) => x.seq.length < 40)) return showError('The reference looks too short. Paste at least the whole amplicon (usually 200 to 600 bp).');
  $('runBtn').disabled = true;
  try {
    if (state.mode === 'ngs') await runNgsMode(r);
    else await runSangerMode(r);
  } catch (e) {
    console.error(e);
    showError(e.message || String(e));
  } finally { $('runBtn').disabled = false; }
}

async function runSangerMode(r) {
  if (!state.sanger.length) return showError('Add at least one .ab1 trace file.');
  status('Reading traces', null);
  const ref = r[0].seq;
  const traces = [];
  for (const f of state.sanger) {
    try { traces.push(parseAB1(await f.arrayBuffer(), f.name)); } catch (e) { traces.push({ name: f.name, error: e.message }); }
  }
  const ok = traces.filter((t) => !t.error);
  const ctrlName = $('controlSelect').value;
  const control = ctrlName ? ok.find((t) => t.name === ctrlName) : null;
  let cut = null, site = null, auto = null;
  for (const g of guides()) { site = locateGuide(ref, g, cutOffset()); if (site) break; }
  if (site) cut = site.cut;
  else {
    status('Looking for the cut site in the traces', null);
    await tick();
    auto = findCutFromTraces(ok.filter((t) => t !== control), ref);
    if (!auto) return showError('No guide was given, and the traces did not show a clear indel to locate the cut site. Please paste the guide sequence.');
    cut = auto.cut;
  }
  const opts = { maxDel: +$('setMaxDel').value || 30, maxIns: +$('setMaxIns').value || 10, control };
  const out = [];
  for (let i = 0; i < traces.length; i++) {
    status(`Analyzing trace ${i + 1} of ${traces.length}`, i / traces.length);
    await tick();
    const t = traces[i];
    if (t.error) { out.push({ name: t.name, error: t.error }); continue; }
    out.push({ ...analyzeTrace(t, ref, cut, opts), isControl: t === control });
  }
  state.results.sanger = { ref, refName: r[0].name, cut, site, auto, candidates: site ? null : guidesNear(ref, cut, 3), traces: out, controlName: control ? control.name : null, multiRef: r.length > 1, sel: out.findIndex((x) => !x.error && !x.isControl) };
  statusDone(`Done: ${out.length} trace${out.length > 1 ? 's' : ''} analyzed`);
  renderCurrent();
}

async function runNgsMode(r) {
  if (!state.ngs.r1) return showError('Add your read file (R1, and R2 if you have paired reads).');
  const settings = {
    window: +$('setWindow').value || 0, minQ: +$('setMinQ').value || 0, W: Math.max(20, +$('setBand').value || 100),
    merge: $('setMerge').checked, cutOffset: cutOffset(), maxReads: +$('setMaxReads').value || 0,
  };
  const res = await runNGS(state.ngs.r1, state.ngs.r2, r, guides(), settings, (step, frac, text) => status(text, frac));
  state.results.ngs = { ...res, files: [state.ngs.r1.name, state.ngs.r2 && state.ngs.r2.name].filter(Boolean) };
  statusDone(`Done in ${res.seconds.toFixed(1)} s`);
  renderCurrent();
}
const tick = () => new Promise((r) => setTimeout(r, 0));

/* ---------- render ---------- */
function renderCurrent() {
  if (state.mode === 'about') return;
  const res = state.results[state.mode];
  if (!res) { $('results').innerHTML = $('results').dataset.empty || $('results').innerHTML; return; }
  if (state.mode === 'sanger') renderSanger(res); else renderNgs(res);
}
$('results').dataset.empty = $('results').innerHTML;

function demoBanner(mode) {
  if (!state.demoNote[mode]) return '';
  return `<div class="note"><strong>Demo data.</strong> ${mode === 'sanger'
    ? 'Sanger traces from a butterfly (<em>Bicyclus anynana</em>) <em>spalt</em> CRISPR experiment: one PCR product from an injected animal and nine TOPO clones of the target site. Clone 5 is wild type and is used as the control. The guide is entered as its reverse complement, as often happens; CRISPRscope recognizes this from the PAM.'
    : 'Illumina reads (the first 30,000 read pairs) from a butterfly <em>spalt</em> CRISPR experiment. The run also contains other amplicons, which show up as reads that did not match the reference. The guide is entered as its reverse complement; CRISPRscope recognizes this from the PAM.'}</div>`;
}

function guideNote(site, candidates, autoText) {
  if (site) return `<div class="note">Guide <code>${esc(site.protospacer || site.guide)}</code> found on the ${site.strand} strand (PAM <code>${esc(site.pam)}</code>). Cut site after reference base ${site.cut}.${site.flipped ? ' The guide was entered as its reverse complement; CRISPRscope used the orientation with an NGG PAM.' : ''}${site.pamOk === false ? ' <strong>No NGG PAM next to this guide.</strong> Check the guide sequence or the cut position setting.' : ''}</div>`;
  const list = (candidates || []).slice(0, 4).map((c) => `<div><code>${esc(c.protospacer)}</code> <code>${esc(c.pam)}</code> <span class="mini">${c.strand} strand, cuts after base ${c.cut}</span></div>`).join('');
  return `<div class="note warn"><strong>Cut site found from the data</strong> (${autoText}). ${list ? 'SpCas9 guides that would cut here:' : 'No SpCas9 (NGG) guide matches this spot exactly.'}${list ? `<div class="guides-list">${list}</div>` : ''} Paste your guide on the left to lock the cut site.</div>`;
}

/* ---- Sanger ---- */
function verdict(t) {
  if (t.error) return '<span class="pill err">Not analyzed</span>';
  if (t.isControl) return '<span class="pill wt">Control</span>';
  if (t.editing == null) return '<span class="pill mix">Too short</span>';
  if (t.clonal) {
    if (t.clonal.size === 0) return '<span class="pill wt">No edits detected</span>';
    return `<span class="pill ${Math.abs(t.clonal.size) % 3 ? 'fs' : 'if'}">Single allele: ${t.clonal.size > 0 ? '+' : ''}${t.clonal.size} bp</span>`;
  }
  if (t.noise != null && t.editing < Math.max(3, t.noise)) return '<span class="pill wt">No clear edits</span>';
  return '<span class="pill mix">Mixed edits</span>';
}
function topAlleles(t) {
  if (!t.composition) return '';
  return [...t.composition].filter((c) => c.size !== 0 && c.pct >= 2).sort((a, b) => b.pct - a.pct).slice(0, 3)
    .map((c) => `${c.size > 0 ? '+' : ''}${c.size} (${c.pct.toFixed(0)}%)`).join(', ') || 'none';
}

function renderSanger(R) {
  const good = R.traces.filter((t) => !t.error && !t.isControl && t.editing != null);
  const edited = good.filter((t) => t.clonal ? t.clonal.size !== 0 : t.editing >= Math.max(3, t.noise || 0));
  const clones = good.filter((t) => t.clonal);
  const mean = (a) => (a.length ? a.reduce((p, q) => p + q, 0) / a.length : null);
  const autoText = R.auto ? `indels in ${R.auto.support} trace${R.auto.support > 1 ? 's' : ''} cluster after reference base ${R.cut}` : '';
  let h = demoBanner('sanger');
  h += `<div class="section-title"><h2>Sanger results</h2><span class="sub">${esc(R.refName)}, ${R.ref.length} bp${R.controlName ? `, control: ${esc(R.controlName)}` : ', no control trace'}</span></div>`;
  if (R.multiRef) h += `<div class="note warn">Several reference sequences were pasted. Sanger mode uses the first one (${esc(R.refName)}).</div>`;
  h += guideNote(R.site, R.candidates, autoText);
  h += `<div class="kpis">
    ${kpi('Traces analyzed', good.length, `${R.traces.length} file${R.traces.length > 1 ? 's' : ''} in total`, 'var(--accent)')}
    ${kpi('With edits', edited.length, `of ${good.length}`, 'var(--del)')}
    ${kpi('Single-allele traces', clones.length, 'clean traces, e.g. clones', 'var(--accent2)')}
    ${kpi('Mean editing', pct(mean(good.map((t) => t.editing))), 'average over all traces', 'var(--fs)')}
  </div>`;
  h += `<div class="card"><div class="card-head"><div><h3>All traces</h3><div class="sub">Click a row to see its trace, the estimated mix of alleles and the exact sequence.</div></div>
    <div class="tool-row"><button class="btn small" id="csvSanger">Download table (CSV)</button><button class="btn small" onclick="print()">Print / PDF</button></div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Trace</th><th>Result</th><th class="num">Editing</th><th class="num">Frameshift</th><th>Main indels (bp)</th><th>Read directly</th><th class="num">Fit (R²)</th><th class="num">Noise</th></tr></thead><tbody>
    ${R.traces.map((t, i) => `<tr class="clickable ${i === R.sel ? 'sel' : ''}" data-i="${i}">
      <td title="${esc(t.name)}">${esc(shortTrace(t.name))}${t.reversed ? ' <span class="mini">(reverse)</span>' : ''}</td>
      <td>${verdict(t)}</td>
      <td class="num">${t.editing != null ? `<span class="meter"><i style="width:${Math.min(100, t.editing)}%"></i></span>${pct(t.editing)}` : ''}</td>
      <td class="num">${t.frameshift != null ? pct(t.frameshift) : ''}</td>
      <td>${t.error ? `<span class="mini">${esc(t.error)}</span>` : esc(topAlleles(t))}</td>
      <td>${directText(t)}</td>
      <td class="num">${t.r2 != null ? t.r2.toFixed(3) : ''}</td>
      <td class="num">${t.noise != null ? pct(t.noise) : ''}</td></tr>`).join('')}
    </tbody></table></div></div>`;
  const cloneFig = sangerCloneFigure(R);
  if (cloneFig) {
    figs.set('sanger-clones', { name: 'crisprscope_single_allele_traces', make: () => sangerCloneFigure(R) });
    h += `<div class="card"><div class="card-head"><div><h3>Sequences of single-allele traces</h3><div class="sub">The exact sequence around the cut in clean traces (for example clones), read from the base calls and lined up with the reference.</div></div>${expButtons('sanger-clones')}</div><div class="fig-wrap">${cloneFig}</div></div>`;
  }
  h += `<div id="traceDetail"></div>`;
  $('results').innerHTML = h;
  bindExports($('results'));
  $('results').querySelectorAll('tr.clickable').forEach((tr) => (tr.onclick = () => { R.sel = +tr.dataset.i; renderSanger(R); $('traceDetail').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $('csvSanger').onclick = () => downloadText('crisprscope_sanger.csv', sangerCsv(R));
  renderTraceDetail(R);
}
function shortTrace(n) { return n.replace(/^[0-9a-f]{8}-/, '').replace(/\.ab1$/i, ''); }
function directText(t) {
  if (!t.direct) return '';
  const d = t.direct.dels.map((x) => `${x.len} bp deleted (${x.seq})`).concat(t.direct.ins.map((x) => `${x.len} bp inserted (${x.seq})`));
  if (!d.length) return t.clonal && t.clonal.size === 0 ? '<span class="mini">matches wild type</span>' : '<span class="mini">no clean indel</span>';
  return `<span class="mini">${esc(d.join('; '))}</span>`;
}
function kpi(label, val, note, color) { return `<div class="kpi" style="--kc:${color}"><div class="k-label">${esc(label)}</div><div class="k-val">${esc(val)}</div><div class="k-note">${esc(note)}</div></div>`; }

function renderTraceDetail(R) {
  const t = R.traces[R.sel];
  const box = $('traceDetail');
  if (!t || t.error) { box.innerHTML = ''; return; }
  const ctrl = R.traces.find((x) => x.isControl);
  let h = `<div class="card"><div class="card-head"><div><h3>${esc(shortTrace(t.name))}</h3><div class="sub">${t.reversed ? 'Read from the reverse strand and flipped to match the reference. ' : ''}Cut site lies at trace base ${t.traceCut}.</div></div>
    ${expButtons('trace-chrom', 'Chromatogram')}</div>`;
  if (t.warning) h += `<div class="note warn">${esc(t.warning)}</div>`;
  h += `<canvas class="trace" id="traceCanvas"></canvas>
    <div class="trace-nav"><button class="btn small" id="tPrev">◀ Back</button><button class="btn small" id="tCut">Center on cut</button><button class="btn small" id="tNext">Forward ▶</button><span>Green A, blue C, ${document.documentElement.dataset.theme === 'dark' ? 'yellow' : 'black'} G, red T</span></div>`;
  if (t.composition) {
    h += `<div class="two" style="margin-top:18px"><div><div class="card-head"><div><h3 style="font-size:16px">Estimated mix of alleles</h3><div class="sub">Share of the trace signal after the cut</div></div>${expButtons('trace-comp')}</div>${compositionBars(t.composition)}</div>
      <div><div class="card-head"><h3 style="font-size:16px">Signal that does not match wild type</h3>${expButtons('trace-ab')}</div><div class="sub" style="margin-top:-8px">Averaged over 7 bases. Low before the cut, and higher after it when the sample is edited. The shaded part was used for the estimate.</div>${aberrantPlot(t.aberrant, ctrl ? ctrl.aberrant : null, t.traceCut, t.window)}</div></div>`;
  }
  h += '</div>';
  box.innerHTML = h;
  let center = t.traceCut;
  const draw = () => { const c = $('traceCanvas'); if (c) drawTrace(c, t, R.ref, center, 70); };
  draw();
  $('tPrev').onclick = () => { center = Math.max(35, center - 50); draw(); };
  $('tNext').onclick = () => { center = Math.min(t.trace.peaks.length - 35, center + 50); draw(); };
  $('tCut').onclick = () => { center = t.traceCut; draw(); };
  const nm = shortTrace(t.name);
  figs.set('trace-chrom', { name: `crisprscope_${nm}_chromatogram`, make: () => traceSvg(t, R.ref, center, 60) });
  figs.set('trace-comp', { name: `crisprscope_${nm}_allele_mix`, make: () => compositionBars(t.composition || []) });
  figs.set('trace-ab', { name: `crisprscope_${nm}_signal`, make: (W) => aberrantPlot(t.aberrant, ctrl ? ctrl.aberrant : null, t.traceCut, t.window, { W }) });
  bindExports(box);
  window.onresize = draw;
}

function sangerCsv(R) {
  const rows = [['trace', 'result', 'editing_pct', 'frameshift_pct', 'inframe_pct', 'r_squared', 'noise_pct', 'direct_read', 'alleles']];
  for (const t of R.traces) {
    rows.push([t.name, t.error ? 'error: ' + t.error : verdict(t).replace(/<[^>]+>/g, ''), fx(t.editing), fx(t.frameshift), fx(t.inframe), t.r2 != null ? t.r2.toFixed(4) : '', fx(t.noise), directText(t).replace(/<[^>]+>/g, ''),
      (t.composition || []).filter((c) => c.pct >= 0.5).map((c) => `${c.size}:${c.pct.toFixed(2)}`).join(' ')]);
  }
  return toCsv(rows);
}
const fx = (v) => (v == null ? '' : v.toFixed(2));

/* ---- NGS ---- */
function renderNgs(R) {
  const st = R.stats;
  let h = demoBanner('ngs');
  h += `<div class="section-title"><h2>Amplicon sequencing results</h2><span class="sub">${esc(R.files.join(' + '))}, ${R.seconds.toFixed(1)} s</span></div>`;
  h += `<div class="card"><div class="stats-row">
    <span>Read ${st.total.toLocaleString()} ${R.files.length > 1 ? 'pairs' : 'reads'}</span>
    <span><b>${st.merged.toLocaleString()}</b> pairs joined</span>
    <span><b>${st.single.toLocaleString()}</b> used as single reads</span>
    <span><b>${st.unassigned.toLocaleString()}</b> did not match any reference</span>
    <span><b>${st.tooShort.toLocaleString()}</b> too short after trimming</span></div>
    ${R.unassignedTop.length && st.unassigned > 0.2 * st.total ? `<div class="note warn" style="margin-top:12px"><strong>${pct((100 * st.unassigned) / st.total, 0)} of reads did not match your reference.</strong> They may come from other amplicons in the same run. Most common starts: ${R.unassignedTop.slice(0, 4).map(([s, n]) => `<code>${esc(s)}</code> (${n.toLocaleString()})`).join(', ')}. Add those amplicons as extra FASTA records to analyze them too.</div>` : ''}
  </div>`;
  R.results.forEach((a, ai) => { h += ampliconSection(a, ai); });
  $('results').innerHTML = h;
  R.results.forEach((a, ai) => {
    if (!a.sites) return;
    a.sites.forEach((st, si) => {
      const x = siteView(a, st, si);
      const el = $(`site-${ai}-${si}`); if (!el) return;
      bindExports(el);
      const sel = el.querySelector('[data-nalleles]');
      if (sel) sel.onchange = () => { el.querySelector('.allele-fig-wrap').innerHTML = ngsAlleleFigure(x, +sel.value); };
      const b = el.querySelector('[data-csv]');
      if (b) b.onclick = () => downloadText(`crisprscope_${x.file}_alleles.csv`, allelesCsv(x));
      const s = el.querySelector('[data-csvpos]');
      if (s) s.onclick = () => downloadText(`crisprscope_${x.file}_positions.csv`, positionsCsv(x));
    });
  });
}

/** One cut site of an amplicon, shaped like a single-site result for the views below. */
function siteView(a, st, si) {
  const base = a.name.replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  return { name: a.name, ref: a.ref, q: st.q, cut: st.cut, guide: st.auto ? null : st, candidates: st.candidates, autoCut: !!st.auto, noJoin: st.noJoin,
    file: a.sites.length > 1 ? `${base}_site${si + 1}` : base, multi: a.sites.length > 1, si };
}

function ampliconSection(a, ai) {
  if (a.empty) return `<div class="card"><h3>${esc(a.name)}</h3><div class="note warn" style="margin-top:10px">No reads matched this reference. Check that the sequence is the amplicon you sequenced.</div></div>`;
  let h = `<div id="amp-${ai}" class="results" style="gap:20px">`;
  h += `<div class="section-title"><h2 style="font-size:20px">${esc(a.name)}</h2><span class="sub">${a.ref.length} bp reference, ${a.reads.toLocaleString()} reads matched, ${a.uniques.toLocaleString()} distinct sequences, aligned on ${esc(a.engine)} in ${a.alignSeconds.toFixed(1)} s</span></div>`;
  if (a.sites.length > 1) {
    const B = a.between;
    h += `<div class="note"><strong>${a.sites.length} cut sites in this amplicon</strong> (${a.sites.map((st) => `after base ${st.cut}`).join(' and ')}). Each site is measured on its own below. Reads that join both cut sites by removing the DNA between them: <strong>${B.joined.toLocaleString()}</strong> of ${B.spanning.toLocaleString()} reads that cover both sites${B.sizes.length ? ` (most common size ${B.sizes[0][0]} bp)` : ''}. Short PCR products are copied more easily than full-length ones, so treat this share as an upper estimate.</div>`;
  }
  a.sites.forEach((st, si) => {
    const x = siteView(a, st, si);
    if (x.multi) h += `<div class="section-title" style="margin-top:6px"><h2 style="font-size:18px">Cut site ${si + 1}</h2><span class="sub">${st.protospacer ? `guide ${esc(st.protospacer)}` : 'found from the data'}, cut after base ${st.cut}</span></div>`;
    h += `<div id="site-${ai}-${si}" class="results" style="gap:20px">${siteSection(x, `${ai}-${si}`)}</div>`;
  });
  return h + '</div>';
}

function siteSection(a, id) {
  const q = a.q, S = q.summary, N = S.reads || 1;
  const eff = (100 * S.modified) / N, fs = (100 * S.frameshift) / N, inf = (100 * S.inframe) / N;
  const autoText = a.autoCut ? `the most reads with indels meet after reference base ${a.cut}` : '';
  const hist = q.sizeHist.map(([s, v]) => [s, (100 * v) / N]);
  const maxDel = Math.min(60, Math.max(30, ...q.sizeHist.filter(([s, v]) => s < 0 && v / N > 0.002).map(([s]) => -s)));
  const parts = [
    { label: 'Unmodified', value: S.unmodified, cls: 'c-wt' },
    { label: 'Frameshift', value: S.frameshift, cls: 'c-fs' },
    { label: 'In-frame', value: S.inframe, cls: 'c-if' },
  ];
  let h = guideNote(a.guide, a.candidates, autoText);
  if (a.noJoin && a.noJoin.reads) {
    const J = a.noJoin, n = J.reads || 1;
    h += `<div class="note">Without the reads that join both cut sites: <strong>${pct((100 * J.modified) / n)}</strong> edited at this site (${pct((100 * J.frameshift) / n)} frameshift, ${pct((100 * J.inframe) / n)} in-frame) among ${num(J.reads)} reads.</div>`;
  }
  h += `<div class="kpis">
    ${kpi('Reads covering the cut', num(S.reads), `${num(S.notCovering)} did not reach it`, 'var(--accent2)')}
    ${kpi('Editing efficiency', pct(eff), 'reads with an indel at the cut', 'var(--del)')}
    ${kpi('Frameshift', pct(fs), 'length not a multiple of 3', 'var(--fs)')}
    ${kpi('In-frame', pct(inf), 'length a multiple of 3', 'var(--if)')}
  </div>`;
  h += `<div class="two">
    <div class="card"><div class="card-head"><div><h3>Outcome of all reads</h3><div class="sub">Window: ±${q.window} bp around the cut</div></div>${expButtons(`donut-${id}`, '')}</div>${donut(parts, pct(eff), 'edited')}
      <ul class="legend-list">${parts.map((p) => `<li><span class="sw ${p.cls}" style="background:var(--${p.cls.slice(2)})"></span>${p.label}<span class="pct">${pct((100 * p.value) / N)}</span></li>`).join('')}</ul></div>
    <div class="card"><div class="card-head"><div><h3>Indel sizes</h3><div class="sub">Percent of all reads covering the cut</div></div>${expButtons(`hist-${id}`)}</div>${indelBars(hist, { min: -maxDel, max: 15 })}</div>
  </div>`;
  h += `<div class="card"><div class="card-head"><div><h3>Where the changes are</h3><div class="sub">Share of reads with a deletion or insertion at each position. A peak at the cut site is what real CRISPR edits look like; flat noise elsewhere is sequencing error.</div></div><div class="tool-row">${expButtons(`pos-${id}`)}<button class="btn small" data-csvpos>CSV</button></div></div>${positionPlot(q.positions, a.cut, a.guide)}</div>`;
  // figures for export
  const nm = a.file;
  figs.set(`donut-${id}`, { name: `crisprscope_${nm}_outcome`, make: () => outcomeFigure(parts, N, pct(eff)) });
  figs.set(`hist-${id}`, { name: `crisprscope_${nm}_indel_sizes`, make: (W) => indelBars(hist, { min: -maxDel, max: 15, W }) });
  figs.set(`pos-${id}`, { name: `crisprscope_${nm}_indel_positions`, make: (W) => positionPlot(q.positions, a.cut, a.guide, { W }) });
  figs.set(`alleles-${id}`, { name: `crisprscope_${nm}_alleles`, make: () => ngsAlleleFigure(a, +(document.querySelector(`#site-${id} [data-nalleles]`)?.value || 10)) });
  h += `<div class="card"><div class="card-head"><div><h3>Allele figure</h3><div class="sub">The most common alleles, ready for a paper. Bases are colored, deletions are dashes and insertions are purple bars.</div></div>
    <div class="tool-row"><label class="mini">Show <select data-nalleles style="width:auto;padding:4px 8px"><option>5</option><option selected>10</option><option>15</option><option>20</option></select> alleles</label>${expButtons(`alleles-${id}`)}</div></div>
    <div class="fig-wrap allele-fig-wrap">${ngsAlleleFigure(a, 10)}</div></div>`;
  const top = q.alleles.slice(0, 25);
  h += `<div class="card"><div class="card-head"><div><h3>Most common alleles</h3><div class="sub">Sequence around the cut. <span class="seq"><b class="bd">-</b></span> deleted base, <span class="seq"><b class="bi">A</b></span> inserted base, <span class="seq cutmark">|</span> cut site.</div></div><button class="btn small" data-csv>Download all alleles (CSV)</button></div>
    <div class="tbl-wrap"><table><thead><tr><th class="num">Reads</th><th class="num">Share</th><th>Type</th><th>Sequence</th><th>Change</th></tr></thead><tbody>
    <tr><td></td><td></td><td><span class="mini">Reference</span></td><td class="seq">${alleleHtml(q.alleles.find((x) => x.key === 'WT')?.view || null, q, a, true)}</td><td></td></tr>
    ${top.map((al) => `<tr><td class="num">${num(al.count)}</td><td class="num">${pct((100 * al.count) / N, 2)}</td><td><span class="pill ${al.type === 'Unmodified' ? 'wt' : al.type === 'Frameshift' ? 'fs' : 'if'}">${al.type}</span></td><td class="seq">${alleleHtml(al.view, q, a)}</td><td class="mini">${esc(al.desc)}</td></tr>`).join('')}
    </tbody></table></div></div>`;
  return h;
}

/** Outcome ring with its legend, as one figure. */
function outcomeFigure(parts, N, center) {
  const ring = donut(parts, center, 'edited').replace('<svg viewBox="0 0 200 200"', '<svg x="10" y="10" width="200" height="200" viewBox="0 0 200 200"');
  let leg = '';
  parts.forEach((p, i) => {
    const y = 70 + i * 34;
    leg += `<rect class="${p.cls}" x="240" y="${y - 9}" width="18" height="18" rx="4"/><text class="tick" x="268" y="${y}" dominant-baseline="central">${p.label}</text><text class="val" x="470" y="${y}" text-anchor="end" dominant-baseline="central">${pct((100 * p.value) / N)}</text>`;
  });
  return `<svg viewBox="0 0 490 220" class="chart" role="img">${ring}${leg}</svg>`;
}

function alleleHtml(view, q, a, refRow) {
  if (!view) {
    if (refRow) return esc(a.ref.slice(q.viewStart, q.viewStart + 50));
    return '<span class="mini">read does not span the whole window</span>';
  }
  let out = '', refIdx = q.viewStart, marked = false;
  for (let c = 0; c < view.ref.length; c++) {
    const rb = view.ref[c], qb = view.read[c];
    if (!marked && refIdx >= a.cut) { out += '<span class="cutmark">|</span>'; marked = true; }
    const show = refRow ? rb : qb;
    if (refRow) { out += rb === '-' ? ' ' : rb; }
    else if (rb === '-') out += `<b class="bi">${qb}</b>`;
    else if (qb === '-') out += '<b class="bd">-</b>';
    else if (qb !== rb) out += `<b class="bs">${show}</b>`;
    else out += show;
    if (rb !== '-') refIdx++;
  }
  return out;
}

function allelesCsv(a) {
  const N = a.q.summary.reads || 1;
  const rows = [['reads', 'percent', 'type', 'net_indel_bp', 'change', 'aligned_reference', 'aligned_read']];
  for (const al of a.q.alleles) rows.push([al.count, ((100 * al.count) / N).toFixed(4), al.type, al.net, al.desc || '', al.view ? al.view.ref : '', al.view ? al.view.read : '']);
  return toCsv(rows);
}
function positionsCsv(a) {
  const rows = [['position_1based', 'reference_base', 'reads_covering', 'deleted_fraction', 'insertion_fraction', 'substitution_fraction']];
  for (const p of a.q.positions) rows.push([p.j + 1, a.ref[p.j], Math.round(p.cov), p.del.toFixed(5), p.ins.toFixed(5), p.sub.toFixed(5)]);
  return toCsv(rows);
}

/* ---------- downloads ---------- */
function toCsv(rows) { return rows.map((r) => r.map((v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n'); }
function downloadText(name, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
/* ---------- publication figures ---------- */
// Every exportable figure is registered with a function that rebuilds it at a
// given layout width, so exports are redrawn in print style, not screenshots.
const figs = new Map();
function figSettings() {
  return { widthMm: +$('figWidth').value || 180, dpi: +$('figDpi').value || 300, transparent: $('figTransparent').checked };
}
function expButtons(id, label = 'Export') {
  return `<span class="exp" title="Save as a publication figure (size and resolution are in Settings)"><span class="exp-l">${label}</span><button data-fig="${id}" data-fmt="svg">SVG</button><button data-fig="${id}" data-fmt="png">PNG</button><button data-fig="${id}" data-fmt="jpg">JPG</button></span>`;
}
function bindExports(root) {
  root.querySelectorAll('[data-fig]').forEach((b) => (b.onclick = async () => {
    const f = figs.get(b.dataset.fig);
    if (!f) return;
    b.disabled = true;
    try { await exportFigure(f.name, f.make, b.dataset.fmt, figSettings()); }
    catch (e) { alert('Could not export the figure: ' + e.message); }
    finally { b.disabled = false; }
  }));
}

/** Allele plot rows for sequencing results. */
function ngsAlleleFigure(a, n, flank = 20) {
  const q = a.q, N = q.summary.reads || 1;
  const wt = q.alleles.find((x) => x.key === 'WT');
  const lo = q.viewStart, c0 = a.cut - lo - flank, c1 = a.cut - lo + flank;
  const refView = wt ? wt.view : { ref: a.ref.slice(lo, lo + 50), read: a.ref.slice(lo, lo + 50) };
  const refCols = viewToColumns(refView).slice(Math.max(0, c0), c1);
  const rows = q.alleles.filter((al) => al.view).slice(0, n).map((al) => ({
    cols: viewToColumns(al.view).slice(Math.max(0, c0), c1),
    left: al.type === 'Unmodified' ? 'Unmodified' : al.desc.replace(/ \(([ACGTN]+)\)/g, ' $1'),
    right: `${((100 * al.count) / N).toFixed(2)}%`, right2: al.count.toLocaleString(),
  }));
  return alleleFigure(refCols, rows, a.cut - lo - Math.max(0, c0), { leftLabel: true, rightHeaders: ['Reads (%)', 'Reads'] });
}

/** Sequence figure of clean (single-allele) Sanger traces. */
function sangerCloneFigure(R, flank = 20) {
  const lo = R.cut - flank, hi = R.cut + flank;
  const rows = [];
  for (const t of R.traces) {
    if (t.error || !t.directAln || !(t.clonal || t.isControl)) continue;
    const al = t.directAln.aln;
    if (al.refStart > lo || al.refEnd < hi) continue;
    const v = alleleView(t.directAln.read, R.ref, al, lo, hi);
    const size = t.clonal ? t.clonal.size : 0;
    rows.push({ cols: viewToColumns(v), left: shortTrace(t.name), right: t.isControl ? 'control' : size === 0 ? 'no indel' : `${size > 0 ? '+' : ''}${size} bp` });
  }
  if (!rows.length) return null;
  const refCols = [...R.ref.slice(lo, hi)].map((r) => ({ r, b: r, ins: '' }));
  return alleleFigure(refCols, rows, flank, { leftLabel: true, rightHeaders: ['Indel', ''] });
}

/* ---------- demo ---------- */
// Demo data ships as script files (demo/*.js) so it loads even from disk.
function loadScript(src) {
  return new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = () => rej(new Error(`could not load ${src}`)); document.head.appendChild(el); });
}
function b64File(name, b64) {
  const bin = atob(b64); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new File([u], name);
}
$('demoBtn').onclick = async () => {
  if (state.mode === 'about') setMode('sanger');
  const btn = $('demoBtn'); btn.disabled = true; btn.textContent = 'Loading...';
  status('Loading demo files', null);
  try {
    const key = state.mode === 'sanger' ? 'sanger' : 'ngs';
    const g = window.CRISPRSCOPE_DEMO || (window.CRISPRSCOPE_DEMO = {});
    if (!g[key]) await loadScript(`demo/demo-${key}.js`);
    const d = g[key];
    $('refInput').value = d.reference;
    $('guideInput').value = d.guide || '';
    updateRefInfo();
    if (key === 'sanger') {
      state.sanger = d.files.map((f) => b64File(f.name, f.b64));
      listSanger();
      $('controlSelect').value = d.control;
      state.demoNote.sanger = true;
    } else {
      state.ngs.r1 = b64File(d.files[0].name, d.files[0].b64);
      state.ngs.r2 = b64File(d.files[1].name, d.files[1].b64);
      listNgs();
      state.demoNote.ngs = true;
    }
    await run();
  } catch (e) { showError('Could not load the demo files: ' + e.message); }
  finally { btn.disabled = false; btn.textContent = 'Load demo'; }
};

// Never fail silently: show unexpected errors on the page.
window.addEventListener('error', (e) => showError(`Unexpected error: ${e.message}`));
window.addEventListener('unhandledrejection', (e) => showError(`Unexpected error: ${e.reason && e.reason.message ? e.reason.message : e.reason}`));

setMode('sanger');
