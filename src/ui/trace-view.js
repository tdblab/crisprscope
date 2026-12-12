// Chromatogram viewer: draws the four dye traces around the cut site with the
// base calls on top and the reference underneath.

const COLORS = { light: { A: '#16a34a', C: '#2563eb', G: '#1f2937', T: '#dc2626' }, dark: { A: '#4ade80', C: '#60a5fa', G: '#fbbf24', T: '#f87171' } };

export function drawTrace(canvas, res, ref, center, span = 70) {
  const dark = document.documentElement.dataset.theme === 'dark';
  const col = dark ? COLORS.dark : COLORS.light;
  const t = res.trace;
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 900, cssH = 300;
  canvas.width = cssW * dpr; canvas.height = cssH * dpr; canvas.style.height = cssH + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssW, cssH);
  const k0 = Math.max(0, Math.round(center - span / 2)), k1 = Math.min(t.peaks.length - 1, k0 + span);
  if (k1 <= k0) return;
  const x0 = t.peaks[k0] - 6, x1 = t.peaks[k1] + 6;
  const top = 58, bottom = cssH - 52;
  let maxY = 1;
  for (const b of 'ACGT') { const a = t.traces[b]; for (let x = x0; x <= x1; x++) if (a[x] > maxY) maxY = a[x]; }
  const X = (x) => ((x - x0) / (x1 - x0)) * cssW;
  const Y = (v) => bottom - (Math.max(0, v) / maxY) * (bottom - top);
  // cut marker
  if (res.traceCut > k0 && res.traceCut <= k1) {
    const xc = (X(t.peaks[res.traceCut - 1]) + X(t.peaks[res.traceCut])) / 2;
    ctx.save(); ctx.strokeStyle = dark ? '#c4b5fd' : '#7c3aed'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(xc, 20); ctx.lineTo(xc, cssH - 8); ctx.stroke(); ctx.restore();
    ctx.fillStyle = dark ? '#c4b5fd' : '#7c3aed'; ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('cut', xc, 14);
  }
  // traces
  for (const b of 'ACGT') {
    const a = t.traces[b];
    ctx.beginPath(); ctx.strokeStyle = col[b]; ctx.lineWidth = 1.6;
    for (let x = Math.max(0, x0); x <= x1 && x < a.length; x++) { const px = X(x), py = Y(a[x]); x === Math.max(0, x0) ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
    ctx.stroke();
  }
  // base calls and reference
  ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace'; ctx.textAlign = 'center';
  const upInv = new Map();
  if (res.upMap) res.upMap.forEach((k, j) => { if (k >= 0) upInv.set(k, j); });
  for (let k = k0; k <= k1; k++) {
    const px = X(t.peaks[k]);
    const c = t.calls[k] || 'N';
    ctx.fillStyle = col[c] || '#888'; ctx.fillText(c, px, 40);
    let j = k < res.traceCut && upInv.has(k) && res.traceCut - k > 6 ? upInv.get(k) : res.cut + (k - res.traceCut);
    if (j != null && j >= 0 && j < ref.length) {
      const rb = ref[j];
      ctx.fillStyle = rb === c ? (dark ? '#94a3b8' : '#64748b') : (dark ? '#fda4af' : '#e11d48');
      ctx.fillText(rb, px, cssH - 26);
    }
  }
  ctx.font = '600 12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
  ctx.fillText('Base calls', 6, 22);
  ctx.fillText('Wild-type reference (red = differs from the call)', 6, cssH - 6);
}
