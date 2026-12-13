// Publication figure export: SVG (vector), PNG and JPG with the chosen
// physical width and resolution. Exports always use a print style:
// white background, black Arial text, fixed colors (independent of the dark theme).

export const PUB_CSS = `
  text { font-family: Arial, Helvetica, sans-serif; fill: #000; }
  .grid { stroke: #d9d9d9; stroke-width: 1; }
  .tick { font-size: 15px; fill: #000; }
  .label { font-size: 16px; font-weight: 700; fill: #000; }
  .val { font-size: 15px; font-weight: 700; fill: #000; }
  .legend text { font-size: 15px; fill: #000; }
  .axis-zero { stroke: #555; stroke-dasharray: 3 4; }
  .c-del { fill: #e0524f; } .c-ins { fill: #2f6fd6; } .c-wt { fill: #a6adbf; } .c-fs { fill: #6d4aff; } .c-if { fill: #14a090; }
  .c-sample { fill: #6d4aff; } .c-ctrl { fill: #9aa3b5; }
  .donut path { stroke: #fff; stroke-width: 2; }
  .donut-big { font-size: 34px; font-weight: 700; fill: #000; }
  .donut-small { font-size: 14px; fill: #000; }
  .area-del { fill: rgba(224, 82, 79, 0.22); }
  .line-del { fill: none; stroke: #e0524f; stroke-width: 2; }
  .line-ins { fill: none; stroke: #2f6fd6; stroke-width: 2; }
  .line-sample { fill: none; stroke: #6d4aff; stroke-width: 2; }
  .line-ctrl { fill: none; stroke: #9aa3b5; stroke-width: 2; }
  .cut-line { stroke: #000; stroke-width: 1.6; stroke-dasharray: 6 5; }
  .cut-text { fill: #000; font-size: 14px; font-weight: 700; }
  .guide-band { fill: rgba(109, 74, 255, 0.10); }
  .win-band { fill: rgba(14, 165, 233, 0.10); }
  .low-band { fill: rgba(0, 0, 0, 0.06); }
  .fig-base { font-family: "Courier New", Courier, monospace; font-size: 15px; font-weight: 700; fill: #000; }
  .fig-mism { font-weight: 900; }
  .fig-lab { font-size: 14px; fill: #000; }
  .fig-bold { font-weight: 700; }
  .fig-head { font-size: 13px; font-weight: 700; fill: #000; }
  .fig-ins { font-size: 11px; font-weight: 700; fill: #000; }
`;

/** Wrap a chart SVG string into a standalone, print-styled SVG of a given physical width. */
export function publicationSvg(svgString, widthMm, transparent = false) {
  const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml');
  const svg = doc.documentElement;
  const vb = (svg.getAttribute('viewBox') || '0 0 800 400').split(/\s+/).map(Number);
  const heightMm = (widthMm * vb[3]) / vb[2];
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', `${widthMm}mm`);
  svg.setAttribute('height', `${heightMm.toFixed(2)}mm`);
  svg.removeAttribute('class');
  const style = doc.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = PUB_CSS;
  svg.insertBefore(style, svg.firstChild);
  if (!transparent) {
    const bg = doc.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('x', vb[0]); bg.setAttribute('y', vb[1]); bg.setAttribute('width', vb[2]); bg.setAttribute('height', vb[3]); bg.setAttribute('fill', '#ffffff');
    svg.insertBefore(bg, style.nextSibling);
  }
  return { text: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg), ratio: vb[3] / vb[2] };
}

/* --- dpi metadata --- */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

function pngWithDpi(buf, dpi) {
  const src = new Uint8Array(buf);
  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // pHYs
  dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
  dv.setUint32(17, crc32(chunk.subarray(4, 17)));
  const at = 33; // after signature (8) + IHDR chunk (25)
  const out = new Uint8Array(src.length + 21);
  out.set(src.subarray(0, at), 0); out.set(chunk, at); out.set(src.subarray(at), at + 21);
  return out;
}
function jpgWithDpi(buf, dpi) {
  const b = new Uint8Array(buf);
  // JFIF APP0 header: FF D8 FF E0 len(2) 'JFIF\0' ver(2) units(1) Xdens(2) Ydens(2)
  if (b[2] === 0xff && b[3] === 0xe0 && String.fromCharCode(b[6], b[7], b[8], b[9]) === 'JFIF') {
    b[13] = 1; b[14] = dpi >> 8; b[15] = dpi & 255; b[16] = dpi >> 8; b[17] = dpi & 255;
  }
  return b;
}

/** Render a publication SVG to PNG/JPG bytes at widthMm and dpi. */
export async function rasterize(svgText, ratio, widthMm, dpi, format, transparent) {
  const wPx = Math.round((widthMm / 25.4) * dpi), hPx = Math.round(wPx * ratio);
  const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.width = wPx; img.height = hPx;
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Could not draw the figure')); img.src = url; });
    const canvas = document.createElement('canvas');
    canvas.width = wPx; canvas.height = hPx;
    const ctx = canvas.getContext('2d');
    if (format === 'jpg' || !transparent) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, wPx, hPx); }
    ctx.drawImage(img, 0, 0, wPx, hPx);
    const blob = await new Promise((r) => canvas.toBlob(r, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95));
    const buf = await blob.arrayBuffer();
    const bytes = format === 'jpg' ? jpgWithDpi(buf, dpi) : pngWithDpi(buf, dpi);
    return new Blob([bytes], { type: format === 'jpg' ? 'image/jpeg' : 'image/png' });
  } finally { URL.revokeObjectURL(url); }
}

export function saveBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

/**
 * Export one figure. makeSvg(layoutWidth) returns the chart SVG string;
 * settings: {widthMm, dpi, transparent}.
 */
export async function exportFigure(name, makeSvg, format, settings) {
  const layoutW = settings.widthMm <= 100 ? 540 : settings.widthMm <= 140 ? 650 : 760;
  const { text, ratio } = publicationSvg(makeSvg(layoutW), settings.widthMm, settings.transparent && format !== 'jpg');
  const base = name.replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/_$/, '');
  if (format === 'svg') return saveBlob(`${base}.svg`, new Blob([text], { type: 'image/svg+xml' }));
  const blob = await rasterize(text, ratio, settings.widthMm, settings.dpi, format, settings.transparent);
  saveBlob(`${base}_${settings.dpi}dpi.${format}`, blob);
}
