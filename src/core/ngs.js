// Read preparation (quality trim, pair merging, amplicon assignment, collapsing
// identical reads) and quantification of editing outcomes.
import { revComp, kmerIndex } from './seq.js';
import { alignmentEvents } from './align.js';

/** Trim the 3' end where a 5-base window drops below minQ. Returns new length. */
export function qualityTrimLength(qual, minQ = 20, win = 5) {
  if (!qual) return Infinity;
  const n = qual.length;
  if (n < win) return n;
  let sum = 0;
  for (let i = 0; i < win; i++) sum += qual.charCodeAt(i) - 33;
  if (sum / win < minQ) return 0;
  for (let i = win; i < n; i++) {
    sum += qual.charCodeAt(i) - 33 - (qual.charCodeAt(i - win) - 33);
    if (sum / win < minQ) return i - win + 1;
  }
  return n;
}

// Illumina (TruSeq/Nextera) adapter starts; reads that run into them are trimmed there.
const ADAPTERS = ['AGATCGGAAGAGC', 'CTGTCTCTTATACACATCT'];
export function adapterPos(seq) {
  let p = seq.length;
  for (const a of ADAPTERS) { const i = seq.indexOf(a); if (i >= 0 && i < p) p = i; }
  return p;
}

function revStr(s) { let o = ''; for (let i = s.length - 1; i >= 0; i--) o += s[i]; return o; }

/**
 * Merge R1 with the reverse complement of R2 by finding their overlap.
 * Returns merged sequence or null.
 */
export function mergePair(s1, q1, s2, q2, minOverlap = 20, maxMismatchFrac = 0.05) {
  const r2 = revComp(s2);
  const rq2 = q2 ? revStr(q2) : null;
  const a = s1.length, b = r2.length;
  let bestO = -1, bestScore = -1;
  // overlap o: last o bases of R1 == first o bases of R2rc  (also allow R2rc to extend before R1 start: handled by o up to min)
  const maxO = Math.min(a, b);
  for (let o = maxO; o >= minOverlap; o--) {
    let mm = 0; const lim = Math.floor(o * maxMismatchFrac);
    const off = a - o;
    for (let t = 0; t < o; t++) {
      if (s1.charCodeAt(off + t) !== r2.charCodeAt(t)) { if (++mm > lim) break; }
    }
    if (mm <= lim) {
      const score = o - 4 * mm;
      if (score > bestScore) { bestScore = score; bestO = o; }
      if (mm === 0 && o >= 40) break;
    }
  }
  if (bestO < 0) return null;
  const off = a - bestO;
  let ov = '';
  for (let t = 0; t < bestO; t++) {
    const c1 = s1[off + t], c2 = r2[t];
    if (c1 === c2 || !q1 || !rq2) ov += c1;
    else ov += (q1.charCodeAt(off + t) >= rq2.charCodeAt(t)) ? c1 : c2;
  }
  return s1.slice(0, off) + ov + r2.slice(bestO);
}

/** Decide which amplicon (and orientation) a read belongs to. */
export class AmpliconAssigner {
  constructor(amplicons, k = 12) {
    this.k = k;
    this.idx = amplicons.map((a) => ({ f: new Set(kmerIndex(a.seq, k).keys()), r: new Set(kmerIndex(revComp(a.seq), k).keys()) }));
  }
  assign(seq) {
    let best = -1, bestHits = 0, rc = false;
    const k = this.k;
    for (let a = 0; a < this.idx.length; a++) {
      let hf = 0, hr = 0;
      for (let i = 0; i + k <= Math.min(seq.length, 160); i += 4) {
        const km = seq.substr(i, k);
        if (this.idx[a].f.has(km)) hf++;
        if (this.idx[a].r.has(km)) hr++;
      }
      if (hf > bestHits) { bestHits = hf; best = a; rc = false; }
      if (hr > bestHits) { bestHits = hr; best = a; rc = true; }
    }
    return bestHits >= 4 ? { amp: best, rc } : null;
  }
}

/**
 * Prepare reads: pairs (or singles) -> collapsed unique sequences per amplicon.
 * r1Iter / r2Iter are async iterators of {seq, qual}; r2Iter may be null.
 */
export async function prepareReads(r1Iter, r2Iter, amplicons, opts, progress) {
  const { minQ = 20, minLen = 50, merge = true, maxReads = Infinity } = opts || {};
  const assigner = new AmpliconAssigner(amplicons);
  const uniques = amplicons.map(() => new Map());
  const stats = { total: 0, tooShort: 0, unassigned: 0, merged: 0, single: 0, perAmp: amplicons.map(() => 0) };
  const unassignedStarts = new Map();
  const it2 = r2Iter ? r2Iter[Symbol.asyncIterator]() : null;
  for await (const a of r1Iter) {
    let b = null;
    if (it2) { const r = await it2.next(); if (!r.done) b = r.value; }
    stats.total++;
    if (stats.total > maxReads) break;
    if (progress && stats.total % 20000 === 0) progress(stats.total);
    const l1 = Math.min(a.seq.length, qualityTrimLength(a.qual, minQ), adapterPos(a.seq));
    let s1 = a.seq.slice(0, l1), q1 = a.qual ? a.qual.slice(0, l1) : null;
    let s2 = null, q2 = null;
    if (b) { const l2 = Math.min(b.seq.length, qualityTrimLength(b.qual, minQ), adapterPos(b.seq)); s2 = b.seq.slice(0, l2); q2 = b.qual ? b.qual.slice(0, l2) : null; }
    // assign using whichever read is usable
    let as = s1.length >= 30 ? assigner.assign(s1) : null;
    let swapped = false;
    if (!as && s2 && s2.length >= 30) { as = assigner.assign(s2); swapped = true; }
    if (!as) {
      if (s1.length < minLen && (!s2 || s2.length < minLen)) { stats.tooShort++; continue; }
      stats.unassigned++;
      const key = (s1.length >= 20 ? s1 : a.seq).slice(0, 20);
      unassignedStarts.set(key, (unassignedStarts.get(key) || 0) + 1);
      continue;
    }
    // orient: f = forward read, r = mate
    let f = s1, fq = q1, r = s2, rq = q2;
    if (swapped) { f = s2; fq = q2; r = s1; rq = q1; }
    let fwd = !as.rc;
    if (!fwd) { // f matches the reverse strand: mate is forward
      if (r && r.length >= minLen) { const t = f, tq = fq; f = r; fq = rq; r = t; rq = tq; fwd = true; }
    }
    // Join the pair when the mates overlap. Otherwise keep each usable mate as its
    // own read (src 1 = forward mate, src 2 = reverse mate, flipped to the forward strand),
    // so cut sites covered by only one mate are still measured.
    let merged = null;
    if (fwd && r && merge && r.length >= 15) merged = mergePair(f, fq, r, rq);
    const u = uniques[as.amp];
    const add = (src, seq) => { const key = src + seq; u.set(key, (u.get(key) || 0) + 1); };
    if (merged && merged.length >= minLen) { stats.merged++; stats.perAmp[as.amp]++; add('0', merged); continue; }
    if (!r) { // single-end data
      const one = fwd ? f : revComp(f);
      if (one.length >= minLen) { stats.single++; stats.perAmp[as.amp]++; add('0', one); } else stats.tooShort++;
      continue;
    }
    // fwd: f is the forward mate. Otherwise f read the reverse strand and r (short) is the forward mate.
    const m1 = fwd ? f : (r || ''), m2 = fwd ? revComp(r) : revComp(f);
    let used = false;
    if (m1.length >= minLen) { add('1', m1); used = true; }
    if (m2.length >= minLen) { add('2', m2); used = true; }
    if (used) { stats.single++; stats.perAmp[as.amp]++; } else stats.tooShort++;
  }
  const top = [...unassignedStarts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
  return {
    uniques: uniques.map((m) => {
      const keys = [...m.keys()];
      return { seqs: keys.map((k) => k.slice(1)), srcs: keys.map((k) => +k[0]), counts: [...m.values()] };
    }),
    stats, unassignedTop: top,
  };
}

/**
 * Per-boundary indel profile (used to find the cut site when no guide is given).
 * results: [{read, count, aln}] ; returns Float64Array(m+1) of weighted counts.
 */
export function indelProfile(results, refStr) {
  const m = refStr.length;
  const prof = new Float64Array(m + 1);
  for (const r of results) {
    if (!r.aln || !alignmentLooksReal(r.read, refStr, r.aln)) continue;
    const ev = alignmentEvents(r.read, refStr, r.aln);
    const lo = r.aln.refStart + 8, hi = r.aln.refEnd - 8;
    for (const d of ev.dels) if (d.pos > lo && d.pos + d.len < hi) for (let b = d.pos; b <= d.pos + d.len; b++) prof[b] += r.count;
    for (const s of ev.ins) if (s.pos > lo && s.pos < hi) prof[s.pos] += r.count;
  }
  return prof;
}

export function detectCut(prof) {
  let best = -1, bi = -1;
  for (let i = 0; i < prof.length; i++) if (prof[i] > best) { best = prof[i]; bi = i; }
  return bi;
}

/** Reject alignments of unrelated sequence (adapter dimers, other amplicons). */
export function alignmentLooksReal(read, refStr, a) {
  let i = 0, j = a.refStart, match = 0, cols = 0;
  for (const o of a.ops) {
    if (o === 'M') { if (read[i] === refStr[j]) match++; cols++; i++; j++; }
    else if (o === 'D') j++; else i++;
  }
  return cols >= 40 && match / cols >= 0.85;
}

/** Build the aligned allele strings over [lo, hi) of the reference. */
export function alleleView(read, refStr, aln, lo, hi) {
  let rA = '', qA = '';
  let i = 0, j = aln.refStart;
  for (const o of aln.ops) {
    if (o === 'M') { if (j >= lo && j < hi) { rA += refStr[j]; qA += read[i]; } i++; j++; }
    else if (o === 'D') { if (j >= lo && j < hi) { rA += refStr[j]; qA += '-'; } j++; }
    else { if (j > lo && j <= hi) { rA += '-'; qA += read[i]; } i++; }
  }
  return { ref: rA, read: qA };
}

/**
 * Quantify editing outcomes.
 * results: [{read, count, aln}], cut: boundary index, opts: {window, endMargin}
 */
export function quantify(results, refStr, cut, opts = {}) {
  const w = opts.window ?? 3;
  // Other cut sites in the same amplicon. A deletion that removes the DNA between
  // this cut and one of them counts as an edit here even when its end lies outside
  // the window, because repair of a double cut often resects a few bases first.
  const others = (opts.otherCuts || []).filter((c) => c !== cut);
  // For pairs that could not be joined, both mates are in the list. Use only the mate
  // type that covers this cut site best, so no DNA molecule is counted twice.
  {
    const cov = [0, 0, 0];
    for (const r of results) if (r.aln && r.src && r.aln.refStart <= cut - w - 10 && r.aln.refEnd >= cut + w + 10) cov[r.src] += r.count;
    const keep = cov[1] >= cov[2] ? 1 : 2;
    results = results.filter((r) => !r.src || r.src === keep);
  }
  const endMargin = opts.endMargin ?? 8;
  const flank = opts.flank ?? 25;
  const m = refStr.length;
  const wLo = cut - w, wHi = cut + w; // window boundaries
  const cov = new Float64Array(m), delF = new Float64Array(m), insF = new Float64Array(m + 1), subF = new Float64Array(m);
  const sizeHist = new Map();
  const alleles = new Map();
  const S = { reads: 0, notCovering: 0, unaligned: 0, unmodified: 0, modified: 0, frameshift: 0, inframe: 0, delOnly: 0, insOnly: 0, mixed: 0, subOnly: 0 };
  for (const r of results) {
    const c = r.count;
    if (!r.aln) { S.unaligned += c; continue; }
    const a = r.aln;
    if (!alignmentLooksReal(r.read, refStr, a)) { S.unaligned += c; continue; }
    if (a.refStart > wLo - 10 || a.refEnd < wHi + 10) { S.notCovering += c; continue; }
    S.reads += c;
    for (let j = a.refStart; j < a.refEnd; j++) cov[j] += c;
    const ev = alignmentEvents(r.read, refStr, a);
    const inner = (p) => p >= a.refStart + endMargin && p <= a.refEnd - endMargin;
    const dels = ev.dels.filter((d) => inner(d.pos) && inner(d.pos + d.len));
    const ins = ev.ins.filter((s) => inner(s.pos));
    for (const d of dels) for (let j = d.pos; j < d.pos + d.len; j++) delF[j] += c;
    for (const s of ins) insF[s.pos] += c;
    for (const p of ev.subs) subF[p] += c;
    // indels touching the quantification window, plus deletions joining this cut to another
    const wd = dels.filter((d) => d.pos <= wHi && d.pos + d.len >= wLo || others.some((o) => joinsSites([d], Math.min(cut, o), Math.max(cut, o))));
    const wi = ins.filter((s) => s.pos >= wLo && s.pos <= wHi);
    if (!wd.length && !wi.length) {
      S.unmodified += c;
      if (ev.subs.some((p) => p >= wLo && p < wHi)) S.subOnly += c;
      const key = 'WT';
      const al = alleles.get(key) || { key, count: 0, type: 'Unmodified', net: 0, view: null, read: r.read };
      al.count += c; alleles.set(key, al);
      continue;
    }
    S.modified += c;
    const net = wi.reduce((s, x) => s + x.len, 0) - wd.reduce((s, x) => s + x.len, 0);
    if (net % 3 !== 0) S.frameshift += c; else S.inframe += c;
    if (wd.length && wi.length) S.mixed += c; else if (wd.length) S.delOnly += c; else S.insOnly += c;
    sizeHist.set(net, (sizeHist.get(net) || 0) + c);
    const key = wd.map((d) => `D${d.pos}:${d.len}`).concat(wi.map((s) => `I${s.pos}:${s.seq}`)).join(',');
    let al = alleles.get(key);
    if (!al) {
      const lo = Math.max(0, cut - flank), hi = Math.min(m, cut + flank);
      const view = a.refStart <= lo && a.refEnd >= hi ? alleleView(r.read, refStr, a, lo, hi) : null;
      const desc = wd.map((d) => `${d.len} bp deletion`).concat(wi.map((s) => `${s.len} bp insertion (${s.seq})`)).join(' + ');
      al = { key, count: 0, type: net % 3 !== 0 ? 'Frameshift' : 'In-frame', net, desc, view, read: r.read };
      alleles.set(key, al);
    }
    al.count += c;
  }
  // WT view
  const lo = Math.max(0, cut - flank), hi = Math.min(m, cut + flank);
  const wt = alleles.get('WT');
  if (wt) { wt.view = { ref: refStr.slice(lo, hi), read: refStr.slice(lo, hi) }; wt.desc = 'No indel at the cut site'; }
  const alleleList = [...alleles.values()].sort((x, y) => y.count - x.count);
  const pos = [];
  for (let j = 0; j < m; j++) pos.push({ j, cov: cov[j], del: cov[j] ? delF[j] / cov[j] : 0, ins: cov[j] ? insF[j] / cov[j] : 0, sub: cov[j] ? subF[j] / cov[j] : 0 });
  return { summary: S, sizeHist: [...sizeHist.entries()].sort((a, b) => a[0] - b[0]), alleles: alleleList, positions: pos, cut, window: w, viewStart: lo };
}

/**
 * Reads with one deletion that removes the DNA between two cut sites.
 * Only reads that cover both sites (joined pairs or long single reads) are considered.
 */
// A deletion "joins" two cut sites when it removes the DNA between them; each end may
// sit up to JOIN_SLACK bases from its cut (repair often uses short repeats near the cut).
export const JOIN_SLACK = 10;
export function joinsSites(dels, c1, c2, slack = JOIN_SLACK) {
  return dels.some((x) => x.pos <= c1 + slack && x.pos >= c1 - slack - 5 && x.pos + x.len >= c2 - slack && x.pos + x.len <= c2 + slack + 5);
}
export function betweenSites(results, refStr, c1, c2, w = 3) {
  // Joined pairs (src 0) always count. For pairs that could not be joined, a mate
  // that covers both sites by itself also counts, using one mate type only
  // (the one covering both sites more often), so no molecule is counted twice.
  const tally = [0, 1, 2].map(() => ({ spanning: 0, joined: 0, sizes: new Map() }));
  for (const r of results) {
    if (!r.aln || !alignmentLooksReal(r.read, refStr, r.aln)) continue;
    if (r.aln.refStart > c1 - w - 10 || r.aln.refEnd < c2 + w + 10) continue;
    const t = tally[r.src || 0];
    t.spanning += r.count;
    const ev = alignmentEvents(r.read, refStr, r.aln);
    const d = ev.dels.find((x) => joinsSites([x], c1, c2));
    if (d) { t.joined += r.count; t.sizes.set(d.len, (t.sizes.get(d.len) || 0) + r.count); }
  }
  const mate = tally[1].spanning >= tally[2].spanning ? tally[1] : tally[2];
  const sizes = new Map(tally[0].sizes);
  for (const [k, v] of mate.sizes) sizes.set(k, (sizes.get(k) || 0) + v);
  return { spanning: tally[0].spanning + mate.spanning, joined: tally[0].joined + mate.joined, sizes: [...sizes.entries()].sort((a, b) => b[1] - a[1]) };
}
