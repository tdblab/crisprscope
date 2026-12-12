// Aligns a chunk of unique reads to one amplicon on the CPU.
// mode 'all': fast ungapped check, then full alignment where needed.
// mode 'fast': only the fast check; reads needing full alignment are returned for the GPU.
import { encode, kmerIndex, estimateDiagonal } from '../core/seq.js';
import { alignFill, traceback, ungappedAlign, makeGapOpen } from '../core/align.js';

let cache = { ref: null };
self.onmessage = (ev) => {
  const { id, ref, cut, scoring, W, seqs, mode } = ev.data;
  if (cache.ref !== ref) cache = { ref, codes: encode(ref), idx: kmerIndex(ref, 10) };
  const go = makeGapOpen(ref.length, scoring, cut);
  const out = new Array(seqs.length);
  for (let i = 0; i < seqs.length; i++) {
    const s = seqs[i];
    const d = estimateDiagonal(s, cache.idx, 10);
    if (!d || d.hits < 3) { out[i] = null; continue; }
    const c = encode(s);
    const fast = ungappedAlign(c, cache.codes, d.diag);
    if (fast) { out[i] = { refStart: fast.refStart, refEnd: fast.refEnd, ops: fast.ops }; continue; }
    if (mode === 'fast') { out[i] = { need: true, diag: d.diag }; continue; }
    const f = alignFill(c, cache.codes, go, d.diag, W, scoring);
    const a = traceback(f.tb, f.bw, c.length, d.diag, W, f.endK);
    out[i] = a ? { refStart: a.refStart, refEnd: a.refEnd, ops: a.ops } : null;
    if ((i & 255) === 0) self.postMessage({ id, type: 'progress', done: i });
  }
  self.postMessage({ id, type: 'done', out });
};
