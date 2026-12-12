// Reads FASTQ files (plain or gzipped), trims, merges pairs, sorts reads to amplicons
// and collapses identical reads. Runs off the main thread so the page stays responsive.
import { fastqRecords } from '../core/fastq.js';
import { prepareReads } from '../core/ngs.js';

self.onmessage = async (ev) => {
  const { r1, r2, amplicons, opts } = ev.data;
  try {
    let b1 = 0, b2 = 0;
    const total = r1.size + (r2 ? r2.size : 0);
    let last = 0;
    const tick = () => {
      const now = Date.now();
      if (now - last > 150) { last = now; self.postMessage({ type: 'progress', done: b1 + b2, total }); }
    };
    const it1 = fastqRecords(r1, (b) => { b1 = b; tick(); });
    const it2 = r2 ? fastqRecords(r2, (b) => { b2 = b; tick(); }) : null;
    const res = await prepareReads(it1, it2, amplicons, opts, (n) => self.postMessage({ type: 'reads', n }));
    self.postMessage({ type: 'done', res });
  } catch (e) {
    self.postMessage({ type: 'error', message: e.message || String(e) });
  }
};
