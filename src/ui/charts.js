// Small SVG chart helpers. Colors come from CSS classes so light/dark themes both work.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (v, d = 1) => {
  if (Math.abs(v) >= 100) return v.toFixed(0);
  let e = d;
  while (e < 6 && v > 0 && v < 0.5 / 10 ** e) e++;
  return v.toFixed(e);
};
// Decimals needed so neighboring axis ticks of this step still read apart.
const stepDp = (step) => Math.max(0, Math.min(6, Math.ceil(-Math.log10(step || 1))));

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

/** Donut of parts [{label, value, cls}] with a big center number. */
export function donut(parts, centerTop, centerBottom) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const R = 80, r = 54, cx = 100, cy = 100;
  let a0 = -Math.PI / 2;
  let paths = '';
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const a1 = a0 + frac * Math.PI * 2 - (frac >= 0.999 ? 0.0001 : 0);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const P = (ang, rad) => `${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`;
    paths += `<path class="${p.cls}" d="M${P(a0, R)} A${R},${R} 0 ${large} 1 ${P(a1, R)} L${P(a1, r)} A${r},${r} 0 ${large} 0 ${P(a0, r)} Z"><title>${esc(p.label)}: ${fmt((100 * p.value) / total)}%</title></path>`;
    a0 = a1;
  }
  return `<svg viewBox="0 0 200 200" class="chart donut" role="img">${paths}
    <text x="100" y="100" class="donut-big" text-anchor="middle" dominant-baseline="central">${esc(centerTop)}</text>
    <text x="100" y="130" class="donut-small" text-anchor="middle">${esc(centerBottom)}</text></svg>`;
}

/** Indel size histogram. data: [[size, value]] where value is a percent. */
export function indelBars(data, opts = {}) {
  const lo = opts.min ?? -30, hi = opts.max ?? 15;
  const W = opts.W || 760, H = 300, L = 62, Rm = 16, T = 18, Bm = 58;
  const map = new Map(data);
  let maxV = 0; for (let s = lo; s <= hi; s++) if (s !== 0) maxV = Math.max(maxV, map.get(s) || 0);
  const ymax = niceMax(maxV || 1);
  const n = hi - lo + 1, bw = (W - L - Rm) / n;
  let g = '';
  for (let t = 0; t <= 4; t++) {
    const v = (ymax * t) / 4, y = T + (H - T - Bm) * (1 - t / 4);
    g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v, stepDp(ymax / 4))}%</text>`;
  }
  for (let s = lo; s <= hi; s++) {
    const v = map.get(s) || 0;
    const x = L + (s - lo) * bw;
    if (s !== 0 && v > 0) {
      const h = ((H - T - Bm) * v) / ymax;
      g += `<rect class="${s < 0 ? 'c-del' : 'c-ins'}" x="${x + 1.5}" y="${H - Bm - h}" width="${Math.max(1, bw - 3)}" height="${h}" rx="2"><title>${s > 0 ? '+' : ''}${s} bp: ${fmt(v, 2)}%</title></rect>`;
    }
    if (s % 5 === 0) g += `<text class="tick" x="${x + bw / 2}" y="${H - Bm + 20}" text-anchor="middle">${s > 0 ? '+' : ''}${s}</text>`;
  }
  const x0 = L + (0 - lo) * bw + bw / 2;
  g += `<line class="axis-zero" x1="${x0}" x2="${x0}" y1="${T}" y2="${H - Bm}"/>`;
  g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Indel size (bp): deletions left, insertions right</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
}

/** Along-the-amplicon modification frequency. positions: [{j, del, ins}] */
export function positionPlot(positions, cut, guide, opts = {}) {
  const W = opts.W || 760, H = 280, L = 62, Rm = 16, T = 18, Bm = 56;
  const m = positions.length;
  // ignore positions covered by few reads (they only add noise)
  let maxCov = 0; for (const p of positions) maxCov = Math.max(maxCov, p.cov);
  const minCov = Math.max(20, 0.05 * maxCov);
  positions = positions.map((p) => (p.cov >= minCov ? p : { ...p, del: 0, ins: 0, low: true }));
  let maxV = 0;
  for (const p of positions) maxV = Math.max(maxV, p.del, p.ins);
  const ymax = niceMax(100 * maxV || 1);
  const X = (j) => L + ((W - L - Rm) * j) / Math.max(1, m - 1);
  const Y = (v) => T + (H - T - Bm) * (1 - (100 * v) / ymax);
  let g = '';
  if (guide) {
    const a = Math.min(guide.start, guide.start + 23), b = guide.start + guide.guide.length;
    g += `<rect class="guide-band" x="${X(a)}" y="${T}" width="${Math.max(2, X(b) - X(a))}" height="${H - T - Bm}"><title>Guide</title></rect>`;
  }
  // shade stretches with too few reads
  let run = -1;
  for (let i = 0; i <= m; i++) {
    const low = i < m && positions[i].low;
    if (low && run < 0) run = i;
    if (!low && run >= 0) { g += `<rect class="low-band" x="${X(run)}" y="${T}" width="${Math.max(1, X(i - 1) - X(run))}" height="${H - T - Bm}"><title>Too few reads here</title></rect>`; run = -1; }
  }
  for (let t = 0; t <= 4; t++) {
    const v = (ymax * t) / 4, y = T + (H - T - Bm) * (1 - t / 4);
    g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v, stepDp(ymax / 4))}%</text>`;
  }
  const line = (key) => positions.map((p, i) => `${i ? 'L' : 'M'}${X(p.j).toFixed(1)},${Y(p[key]).toFixed(1)}`).join('');
  const area = (key) => `${line(key)}L${X(m - 1)},${Y(0)}L${X(0)},${Y(0)}Z`;
  g += `<path class="area-del" d="${area('del')}"/><path class="line-del" d="${line('del')}"/>`;
  g += `<path class="line-ins" d="${line('ins')}"/>`;
  g += `<line class="cut-line" x1="${X(cut)}" x2="${X(cut)}" y1="${T - 6}" y2="${H - Bm}"/><text class="cut-text" x="${X(cut)}" y="${T - 8}" text-anchor="middle">cut</text>`;
  const step = m > 300 ? 100 : 50;
  for (let j = 0; j < m; j += step) g += `<text class="tick" x="${X(j)}" y="${H - Bm + 20}" text-anchor="middle">${j + 1}</text>`;
  g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Position along the reference (bp)</text>`;
  g += `<g class="legend"><rect class="c-del" x="${W - 250}" y="${T + 2}" width="14" height="14" rx="3"/><text x="${W - 230}" y="${T + 13}">Deleted</text><rect class="c-ins" x="${W - 150}" y="${T + 2}" width="14" height="14" rx="3"/><text x="${W - 130}" y="${T + 13}">Insertion</text></g>`;
  if (positions.some((p) => p.low)) g += `<g class="legend"><rect class="low-band" x="${W - 250}" y="${T + 24}" width="14" height="14" rx="3"/><text x="${W - 230}" y="${T + 35}">Too few reads</text></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
}

/** Sanger: noise (non-wild-type signal) along the trace, sample vs control. */
export function aberrantPlot(sample, control, traceCut, win, opts = {}) {
  const W = opts.W || 760, H = 260, L = 62, Rm = 16, T = 16, Bm = 52;
  // rolling average over 7 bases so the trend is readable
  const smooth = (arr) => arr.map((p, i) => { let s = 0, n = 0; for (let d = -3; d <= 3; d++) { const q = arr[i + d]; if (q) { s += q.v; n++; } } return { k: p.k, v: s / n }; });
  sample = smooth(sample);
  if (control) control = smooth(control);
  const pts = sample;
  if (!pts.length) return '';
  const k0 = pts[0].k, k1 = pts[pts.length - 1].k;
  const X = (k) => L + ((W - L - Rm) * (k - k0)) / Math.max(1, k1 - k0);
  const Y = (v) => T + (H - T - Bm) * (1 - v);
  let g = '';
  for (let t = 0; t <= 4; t++) { const y = Y(t / 4); g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${t * 25}%</text>`; }
  if (win) g += `<rect class="win-band" x="${X(win[0])}" y="${T}" width="${Math.max(0, X(Math.min(win[1], k1)) - X(win[0]))}" height="${H - T - Bm}"><title>Region used to estimate indels</title></rect>`;
  const path = (arr) => arr.map((p, i) => `${i ? 'L' : 'M'}${X(p.k).toFixed(1)},${Y(Math.min(1, p.v)).toFixed(1)}`).join('');
  if (control && control.length) g += `<path class="line-ctrl" d="${path(control)}"/>`;
  g += `<path class="line-sample" d="${path(pts)}"/>`;
  g += `<line class="cut-line" x1="${X(traceCut)}" x2="${X(traceCut)}" y1="${T}" y2="${H - Bm}"/><text class="cut-text" x="${X(traceCut)}" y="${T + 12}" text-anchor="middle">cut</text>`;
  g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Position in the trace (bases)</text>`;
  g += `<g class="legend"><rect class="c-sample" x="${W - 260}" y="${T + 4}" width="14" height="4"/><text x="${W - 240}" y="${T + 10}">This trace</text>${control && control.length ? `<rect class="c-ctrl" x="${W - 150}" y="${T + 4}" width="14" height="4"/><text x="${W - 130}" y="${T + 10}">Control</text>` : ''}</g>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
}

/** Horizontal bars for a Sanger composition [{size, pct}] */
export function compositionBars(comp) {
  const rows = [...comp].filter((c) => c.pct >= 0.5).sort((a, b) => b.pct - a.pct).slice(0, 10);
  const W = 380, rowH = 36, L = 128, Rm = 62;
  const H = rows.length * rowH + 10;
  let g = '';
  rows.forEach((c, i) => {
    const y = 5 + i * rowH, w = ((W - L - Rm) * c.pct) / 100;
    const cls = c.size === 0 ? 'c-wt' : c.size < 0 ? 'c-del' : 'c-ins';
    const lab = c.size === 0 ? 'Wild type' : c.size < 0 ? `${-c.size} bp deletion` : `${c.size} bp insertion`;
    g += `<text class="tick" x="${L - 10}" y="${y + rowH / 2}" text-anchor="end" dominant-baseline="central">${lab}</text>`;
    g += `<rect class="${cls}" x="${L}" y="${y + 5}" width="${Math.max(2, w)}" height="${rowH - 10}" rx="5"/>`;
    g += `<text class="val" x="${L + w + 8}" y="${y + rowH / 2}" dominant-baseline="central">${fmt(c.pct)}%</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart bars" role="img">${g}</svg>`;
}


/* ---------- publication figures ---------- */

const BASEFILL = { A: '#b9e4b9', C: '#b9cff5', G: '#f7dd9e', T: '#f5b8b8', N: '#e5e7eb' };
const BASESTRONG = { A: '#2e9a2e', C: '#2f6fd6', G: '#c98a00', T: '#d13d3d', N: '#888' };

/**
 * Turn an aligned allele view ({ref, read} with '-' gaps) into one column per
 * reference base, so all rows line up. Inserted bases become a marker in front
 * of the column they precede.
 */
export function viewToColumns(view) {
  const cols = [];
  let ins = '';
  for (let c = 0; c < view.ref.length; c++) {
    if (view.ref[c] === '-') { ins += view.read[c]; continue; }
    cols.push({ r: view.ref[c], b: view.read[c], ins });
    ins = '';
  }
  return cols;
}

/**
 * Allele plot: reference on top, one row per allele, colored bases,
 * deletions as dashes, insertions as purple bars, cut site as a dashed line.
 * rows: [{cols, left?, right?, right2?}], refCols: columns of the reference,
 * cutCol: index of the first column after the cut.
 */
export function alleleFigure(refCols, rows, cutCol, opts = {}) {
  const cw = 17, ch = 24, gap = 5;
  const leftW = opts.leftLabel ? 190 : 0;
  const seqW = refCols.length * cw;
  const rightW = opts.rightHeaders ? 190 : 0;
  const top = 46;
  const W = leftW + seqW + rightW + 20;
  const H = top + (rows.length + 1) * (ch + gap) + 58;
  let g = '';
  const x0 = leftW + 10;
  if (opts.rightHeaders) {
    g += `<text class="fig-head" x="${x0 + seqW + 70}" y="${top - 10}" text-anchor="end">${esc(opts.rightHeaders[0])}</text>`;
    g += `<text class="fig-head" x="${x0 + seqW + 180}" y="${top - 10}" text-anchor="end">${esc(opts.rightHeaders[1])}</text>`;
  }
  const row = (cols, y, isRef) => {
    let r = '';
    cols.forEach((c, i) => {
      const x = x0 + i * cw;
      const b = isRef ? c.r : c.b;
      if (b === '-') {
        r += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#ffffff"/><line x1="${x + 2}" x2="${x + cw - 2}" y1="${y + ch / 2}" y2="${y + ch / 2}" stroke="#000" stroke-width="2"/>`;
      } else {
        const mism = !isRef && b !== c.r;
        r += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${BASEFILL[b] || BASEFILL.N}"/>`;
        r += `<text x="${x + cw / 2}" y="${y + ch / 2 + 1}" class="fig-base${mism ? ' fig-mism' : ''}" text-anchor="middle" dominant-baseline="central"${mism ? ` style="fill:${BASESTRONG[b] || '#000'}"` : ''}>${b}</text>`;
      }
      if (!isRef && c.ins) {
        r += `<rect x="${x - 2}" y="${y - 3}" width="4" height="${ch + 6}" fill="#6d4aff"><title>+${c.ins}</title></rect>`;
        r += `<text x="${x}" y="${y - 6}" class="fig-ins" text-anchor="middle">+${c.ins.length}</text>`;
      }
    });
    return r;
  };
  // reference
  g += row(refCols, top, true);
  if (opts.leftLabel) g += `<text class="fig-lab fig-bold" x="${leftW}" y="${top + ch / 2}" text-anchor="end" dominant-baseline="central">Reference</text>`;
  rows.forEach((rw, i) => {
    const y = top + (i + 1) * (ch + gap) + 6;
    g += row(rw.cols, y, false);
    if (opts.leftLabel) g += `<text class="fig-lab" x="${leftW}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.left || '')}</text>`;
    if (rw.right != null) g += `<text class="fig-lab" x="${x0 + seqW + 70}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.right)}</text>`;
    if (rw.right2 != null) g += `<text class="fig-lab" x="${x0 + seqW + 180}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.right2)}</text>`;
  });
  const yEnd = top + (rows.length + 1) * (ch + gap) + 6;
  const xc = x0 + cutCol * cw;
  g += `<line x1="${xc}" x2="${xc}" y1="${top - 26}" y2="${yEnd}" stroke="#000" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  g += `<text class="fig-lab" x="${xc}" y="${top - 30}" text-anchor="middle">cut</text>`;
  // legend
  const ly = yEnd + 28;
  g += `<line x1="${x0}" x2="${x0 + 14}" y1="${ly}" y2="${ly}" stroke="#000" stroke-width="2"/><text class="fig-lab" x="${x0 + 22}" y="${ly}" dominant-baseline="central">deleted base</text>`;
  g += `<rect x="${x0 + 150}" y="${ly - 11}" width="4" height="22" fill="#6d4aff"/><text class="fig-lab" x="${x0 + 162}" y="${ly}" dominant-baseline="central">insertion (+ number of bases)</text>`;
  g += `<text class="fig-lab" x="${x0 + 420}" y="${ly}" dominant-baseline="central"><tspan class="fig-mism" style="fill:#d13d3d">T</tspan> base differs from reference</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart allele-fig" role="img">${g}</svg>`;
}

/** Chromatogram as vector graphics (for export). */
export function traceSvg(res, ref, center, span = 60) {
  const t = res.trace;
  const col = { A: '#1a9a1a', C: '#1f5fd1', G: '#111111', T: '#d32f2f' };
  const k0 = Math.max(0, Math.round(center - span / 2)), k1 = Math.min(t.peaks.length - 1, k0 + span);
  const W = 1000, H = 330, top = 64, bottom = H - 58;
  const x0 = t.peaks[k0] - 6, x1 = t.peaks[k1] + 6;
  let maxY = 1;
  for (const b of 'ACGT') { const a = t.traces[b]; for (let x = x0; x <= x1; x++) if (a[x] > maxY) maxY = a[x]; }
  const X = (x) => ((x - x0) / (x1 - x0)) * W;
  const Y = (v) => bottom - (Math.max(0, v) / maxY) * (bottom - top);
  let g = `<rect width="${W}" height="${H}" fill="#fff"/>`;
  for (const b of 'ACGT') {
    const a = t.traces[b];
    let d = '';
    for (let x = Math.max(0, x0); x <= x1 && x < a.length; x++) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)},${Y(a[x]).toFixed(1)}`;
    g += `<path d="${d}" fill="none" stroke="${col[b]}" stroke-width="1.8"/>`;
  }
  const upInv = new Map();
  if (res.upMap) res.upMap.forEach((k, j) => { if (k >= 0) upInv.set(k, j); });
  for (let k = k0; k <= k1; k++) {
    const px = X(t.peaks[k]);
    const c = t.calls[k] || 'N';
    g += `<text x="${px}" y="40" class="fig-base" text-anchor="middle" style="fill:${col[c] || '#000'}">${c}</text>`;
    const j = k < res.traceCut && upInv.has(k) && res.traceCut - k > 6 ? upInv.get(k) : res.cut + (k - res.traceCut);
    if (j >= 0 && j < ref.length) g += `<text x="${px}" y="${H - 26}" class="fig-base${ref[j] !== c ? ' fig-mism' : ''}" text-anchor="middle"${ref[j] !== c ? ' style="fill:#d32f2f"' : ''}>${ref[j]}</text>`;
  }
  if (res.traceCut > k0 && res.traceCut <= k1) {
    const xc = (X(t.peaks[res.traceCut - 1]) + X(t.peaks[res.traceCut])) / 2;
    g += `<line x1="${xc}" x2="${xc}" y1="16" y2="${H - 8}" stroke="#000" stroke-width="1.6" stroke-dasharray="6 5"/><text class="fig-lab" x="${xc}" y="13" text-anchor="middle">cut</text>`;
  }
  g += `<text class="fig-lab" x="4" y="18">Base calls</text><text class="fig-lab" x="4" y="${H - 4}">Reference</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
}
