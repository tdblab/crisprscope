// Reader for ABI Sanger trace files (.ab1 / .abi).
// Pulls out the four dye traces, base calls, peak positions and quality values.
import { revComp } from './seq.js';

export function parseAB1(buf, name = 'trace') {
  const dv = new DataView(buf);
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'ABIF') throw new Error(`${name} is not an ABIF (.ab1) file`);
  const nEntries = dv.getInt32(18);
  const dirOff = dv.getInt32(26);
  const tags = {};
  for (let i = 0; i < nEntries; i++) {
    const o = dirOff + i * 28;
    const tag = String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3)) + dv.getInt32(o + 4);
    const elemType = dv.getInt16(o + 8), elemSize = dv.getInt16(o + 10), num = dv.getInt32(o + 12), size = dv.getInt32(o + 16);
    const dataOff = size <= 4 ? o + 20 : dv.getInt32(o + 20);
    tags[tag] = { elemType, elemSize, num, size, dataOff };
  }
  const str = (t) => { const e = tags[t]; if (!e) return null; let s = ''; for (let i = 0; i < e.size; i++) s += String.fromCharCode(dv.getUint8(e.dataOff + i)); return s; };
  const shorts = (t) => { const e = tags[t]; if (!e) return null; const a = new Int16Array(e.num); for (let i = 0; i < e.num; i++) a[i] = dv.getInt16(e.dataOff + 2 * i); return a; };
  const bytes = (t) => { const e = tags[t]; if (!e) return null; return new Uint8Array(buf.slice(e.dataOff, e.dataOff + e.size)); };

  const order = (str('FWO_1') || 'GATC').slice(0, 4);
  const traces = {};
  for (let c = 0; c < 4; c++) traces[order[c]] = shorts('DATA' + (9 + c)) || shorts('DATA' + (1 + c));
  let calls = str('PBAS2') || str('PBAS1') || '';
  calls = calls.replace(/[^A-Za-z]/g, '').toUpperCase();
  const ploc = shorts('PLOC2') || shorts('PLOC1');
  let qual = bytes('PCON2') || bytes('PCON1');
  if (!qual || qual.length !== calls.length) qual = new Uint8Array(calls.length).fill(20);
  const sample = (str('SMPL1') || '').replace(/^[\x00-\x1f]/, '');
  return { name, sample, calls, peaks: Array.from(ploc || []), qual: Array.from(qual), traces, length: traces.A ? traces.A.length : 0 };
}

/** Reverse-complement a trace (for reads sequenced from the reverse primer). */
export function revCompTrace(t) {
  const L = t.length;
  const rev = (a) => { const o = new Int16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[a.length - 1 - i]; return o; };
  return {
    ...t,
    calls: revComp(t.calls),
    peaks: t.peaks.map((p) => L - 1 - p).reverse(),
    qual: [...t.qual].reverse(),
    traces: { A: rev(t.traces.T), C: rev(t.traces.G), G: rev(t.traces.C), T: rev(t.traces.A) },
    reversed: !t.reversed,
  };
}

/** Mott-style quality trim; returns [start, end) of the good region. */
export function goodRegion(qual, cutoff = 20) {
  let best = 0, cur = 0, bs = 0, be = 0, s = 0;
  for (let i = 0; i < qual.length; i++) {
    cur += qual[i] - cutoff;
    if (cur < 0) { cur = 0; s = i + 1; }
    else if (cur > best) { best = cur; bs = s; be = i + 1; }
  }
  return [bs, be];
}
