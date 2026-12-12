// Small SVG chart helpers. Colors come from CSS classes so light/dark themes both work.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (v, d = 1) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(d));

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
  const W = 760, H = 300, L = 62, Rm = 16, T = 18, Bm = 58;
  const map = new Map(data);
  let maxV = 0; for (let s = lo; s <= hi; s++) if (s !== 0) maxV = Math.max(maxV, map.get(s) || 0);
  const ymax = niceMax(maxV || 1);
  const n = hi - lo + 1, bw = (W - L - Rm) / n;
  let g = '';
  for (let t = 0; t <= 4; t++) {
    const v = (ymax * t) / 4, y = T + (H - T - Bm) * (1 - t / 4);
    g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v)}%</text>`;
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
  const W = 760, H = 280, L = 62, Rm = 16, T = 18, Bm = 56;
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
    g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v)}%</text>`;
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
export function aberrantPlot(sample, control, traceCut, win) {
  const W = 760, H = 260, L = 62, Rm = 16, T = 16, Bm = 52;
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
