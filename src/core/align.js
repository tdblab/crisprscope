// Banded affine-gap alignment of a read against a reference amplicon.
// The read is aligned end to end; the reference may start and end anywhere
// (so partial reads work). The same math runs on the GPU (js/gpu/gpu-align.js);
// both fill the same "traceback" bytes, and traceback() below turns them into an alignment.

export const NEG = -100000000;

export const DEFAULT_SCORING = { match: 5, mismatch: -4, gapOpen: 18, gapExtend: 2, cutBonus: 4 };

/**
 * Gap-open penalty for each reference boundary j (0..m).
 * A deletion starting at ref[j], or an insertion between ref[j-1] and ref[j],
 * pays goArr[j]. Gaps exactly at the cut site get a small discount so indels
 * are placed at the cut when the alignment is otherwise ambiguous.
 */
export function makeGapOpen(m, scoring, cut) {
  const go = new Int32Array(m + 1).fill(scoring.gapOpen);
  const cuts = cut == null ? [] : Array.isArray(cut) ? cut : [cut];
  for (const c of cuts) if (c >= 0 && c <= m) go[c] = Math.max(0, scoring.gapOpen - scoring.cutBonus);
  return go;
}

/**
 * Fill the banded DP. read, ref: Uint8Array codes (0..4).
 * diag0 = expected (refPos - readPos); W = half band width.
 * Returns {tb, bw, score, endK}.
 * tb byte bits: 0-1 H source (0 diag, 1 deletion, 2 insertion, 3 start); bit2 E extends; bit3 F extends.
 */
export function alignFill(read, ref, go, diag0, W, sc, longDel = false) {
  const n = read.length, m = ref.length, bw = 2 * W + 1;
  const dLo = diag0 - W;
  const tb = new Uint8Array((n + 1) * bw);
  let Hp = new Int32Array(bw), Fp = new Int32Array(bw), Hc = new Int32Array(bw), Fc = new Int32Array(bw);
  const ext = sc.gapExtend, ma = sc.match, mm = sc.mismatch;
  // Reads whose anchors show a large deletion: extending a deletion is free, so a
  // long deletion costs only its opening penalty (a simple two-piece gap model).
  const dext = longDel ? 0 : ext;
  // row 0: free start anywhere on the reference
  for (let k = 0; k < bw; k++) {
    const j = k + dLo;
    if (j >= 0 && j <= m) { Hp[k] = 0; tb[k] = 3; } else Hp[k] = NEG;
    Fp[k] = NEG;
  }
  for (let i = 1; i <= n; i++) {
    const rb = read[i - 1];
    let Ecur = NEG, Hleft = NEG;
    const row = i * bw;
    for (let k = 0; k < bw; k++) {
      const j = i + k + dLo;
      if (j < 0 || j > m) { Hc[k] = NEG; Fc[k] = NEG; Hleft = NEG; Ecur = NEG; continue; }
      let t = 0;
      // deletion (horizontal), consumes ref[j-1]
      let e = NEG;
      if (j >= 1 && k >= 1) {
        const eOpen = Hleft - go[j - 1] - dext;
        const eExt = Ecur - dext;
        if (eExt > eOpen) { e = eExt; t |= 4; } else e = eOpen;
      }
      // insertion (vertical), between ref[j-1] and ref[j]
      let f = NEG;
      if (k + 1 < bw) {
        const fOpen = Hp[k + 1] - go[j] - ext;
        const fExt = Fp[k + 1] - ext;
        if (fExt > fOpen) { f = fExt; t |= 8; } else f = fOpen;
      }
      // diagonal
      let h = NEG, src = 0;
      if (j >= 1) {
        const hd = Hp[k];
        if (hd > NEG) h = hd + (rb === 4 || ref[j - 1] === 4 ? -1 : rb === ref[j - 1] ? ma : mm);
      }
      if (e > h) { h = e; src = 1; }
      if (f > h) { h = f; src = 2; }
      if (h < NEG) h = NEG;
      if (e < NEG) e = NEG;
      if (f < NEG) f = NEG;
      Hc[k] = h; Fc[k] = f; Ecur = e; Hleft = h;
      tb[row + k] = t | src;
    }
    let tmp = Hp; Hp = Hc; Hc = tmp; tmp = Fp; Fp = Fc; Fc = tmp;
  }
  // free end on the reference
  let best = NEG, endK = -1;
  for (let k = 0; k < bw; k++) {
    const j = n + k + dLo;
    if (j < 0 || j > m) continue;
    if (Hp[k] > best) { best = Hp[k]; endK = k; }
  }
  return { tb, bw, score: best, endK };
}

/**
 * Walk back through the traceback bytes.
 * Returns {refStart, refEnd, ops} with ops a string of M/D/I (one char per column),
 * or null if the alignment failed.
 */
export function traceback(tb, bw, n, diag0, W, endK) {
  if (endK < 0) return null;
  const dLo = diag0 - W;
  let i = n, k = endK, state = 0; // 0 H, 1 E, 2 F
  const ops = [];
  let guard = 0;
  while (i > 0 || state !== 0) {
    if (guard++ > 100000) return null;
    const t = tb[i * bw + k];
    if (state === 0) {
      const src = t & 3;
      if (src === 3) break;
      if (src === 0) { ops.push('M'); i--; continue; }
      state = src; continue;
    }
    if (state === 1) { // deletion: move left in the same row
      ops.push('D');
      state = (t & 4) ? 1 : 0;
      k--;
      continue;
    }
    // insertion: move up one row, k+1
    ops.push('I');
    state = (t & 8) ? 2 : 0;
    i--; k++;
  }
  const refEnd = n + endK + dLo; // exclusive end on ref
  ops.reverse();
  let refLen = 0;
  for (const o of ops) if (o !== 'I') refLen++;
  return { refStart: refEnd - refLen, refEnd, ops: ops.join('') };
}

/**
 * Turn an alignment into events relative to the reference.
 * deletions: {pos, len}   (pos = first deleted ref index)
 * insertions: {pos, len, seq} (pos = ref index the insertion sits before)
 * subs: array of ref indices with a mismatch
 */
export function alignmentEvents(readStr, refStr, aln) {
  const dels = [], ins = [], subs = [];
  let i = 0, j = aln.refStart, p = 0;
  const ops = aln.ops;
  while (p < ops.length) {
    const o = ops[p];
    if (o === 'M') {
      if (readStr[i] !== refStr[j] && readStr[i] !== 'N') subs.push(j);
      i++; j++; p++;
    } else if (o === 'D') {
      let L = 0; const s = j;
      while (p < ops.length && ops[p] === 'D') { L++; j++; p++; }
      dels.push({ pos: s, len: L });
    } else {
      let L = 0; const s = i;
      while (p < ops.length && ops[p] === 'I') { L++; i++; p++; }
      ins.push({ pos: j, len: L, seq: readStr.substr(s, L) });
    }
  }
  return { dels, ins, subs };
}

/** Convenience: full CPU alignment of one read. */
export function alignRead(readStr, readCodes, refStr, refCodes, go, diag0, W, sc, longDel = false) {
  const f = alignFill(readCodes, refCodes, go, diag0, W, sc, longDel);
  const aln = traceback(f.tb, f.bw, readCodes.length, diag0, W, f.endK);
  if (!aln) return null;
  aln.score = f.score;
  return aln;
}

/**
 * Fast path: if the read matches the reference without gaps (only a few
 * mismatches, e.g. sequencing errors), no dynamic programming is needed.
 * Returns an alignment or null.
 */
export function ungappedAlign(readCodes, refCodes, diag0) {
  const n = readCodes.length, m = refCodes.length;
  if (diag0 < 0 || diag0 + n > m) return null;
  const lim = Math.max(3, Math.floor(n * 0.02));
  let mm = 0;
  for (let i = 0; i < n; i++) {
    const a = readCodes[i], b = refCodes[diag0 + i];
    if (a !== b && a !== 4) { if (++mm > lim) return null; }
  }
  return { refStart: diag0, refEnd: diag0 + n, ops: 'M'.repeat(n), score: 0, fast: true };
}
