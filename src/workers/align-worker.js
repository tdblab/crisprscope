// Aligns a chunk of unique reads to one amplicon on the CPU.
// mode 'all': fast ungapped check, then full alignment where needed.
// mode 'fast': only the fast check; reads needing full alignment are returned for the GPU.
import { encode, kmerIndex, placeRead } from '../core/seq.js';
import { alignFill, traceback, ungappedAlign, makeGapOpen } from '../core/align.js';

let cache = { ref: null };
self.onmessage = (ev) => {
  const { id, ref, cut, scoring, W, maxW, seqs, mode, gpuMaxW } = ev.data;
  if (cache.ref !== ref) cache = { ref, codes: encode(ref), idx: kmerIndex(ref, 10) };
  const go = makeGapOpen(ref.length, scoring, cut);
  const out = new Array(seqs.length);
  for (let i = 0; i < seqs.length; i++) {
    const s = seqs[i];
    const pl = placeRead(s, cache.idx, 10, W, maxW);
    if (!pl || pl.hits < 3) { out[i] = null; continue; }
    const c = encode(s);
    if (pl.W === W) {
      const fast = ungappedAlign(c, cache.codes, pl.diag);
      if (fast) { out[i] = { refStart: fast.refStart, refEnd: fast.refEnd, ops: fast.ops }; continue; }
    }
    if (mode === 'fast' && pl.W <= gpuMaxW) { out[i] = { need: true, diag: pl.diag, W: pl.W }; continue; }
    const f = alignFill(c, cache.codes, go, pl.diag, pl.W, scoring, pl.W > W);
    const a = traceback(f.tb, f.bw, c.length, pl.diag, pl.W, f.endK);
    out[i] = a ? { refStart: a.refStart, refEnd: a.refEnd, ops: a.ops } : null;
    if ((i & 255) === 0) self.postMessage({ id, type: 'progress', done: i });
  }
  self.postMessage({ id, type: 'done', out });
};
