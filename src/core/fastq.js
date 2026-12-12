// Streaming FASTQ reader for plain or gzip (including multi-block BGZF) files.
// Works in browsers (File / Blob) and in Node tests (via a readable stream).
import { Gunzip } from '../vendor/fflate.js';

/** Yield decoded text chunks from a Blob/File, gunzipping if needed. */
export async function* textChunks(blob, onBytes) {
  const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  const gz = head[0] === 0x1f && head[1] === 0x8b;
  const reader = blob.stream().getReader();
  const dec = new TextDecoder();
  let done = 0;
  if (!gz) {
    for (;;) {
      const { value, done: end } = await reader.read();
      if (end) break;
      done += value.length; onBytes && onBytes(done);
      yield dec.decode(value, { stream: true });
    }
    return;
  }
  let queue = [];
  const g = new Gunzip((chunk) => { queue.push(dec.decode(chunk, { stream: true })); });
  for (;;) {
    const { value, done: end } = await reader.read();
    if (end) { g.push(new Uint8Array(0), true); break; }
    done += value.length; onBytes && onBytes(done);
    g.push(value, false);
    if (queue.length) { const q = queue; queue = []; yield q.join(''); }
  }
  if (queue.length) yield queue.join('');
}

/** Yield {seq, qual} records. Accepts FASTQ (and FASTA, with qual = null). */
export async function* fastqRecords(blob, onBytes) {
  let rest = '';
  let lines = [];
  let fasta = null;
  let cur = null;
  for await (const chunk of textChunks(blob, onBytes)) {
    const text = rest + chunk;
    const parts = text.split('\n');
    rest = parts.pop();
    for (let l of parts) {
      if (l.endsWith('\r')) l = l.slice(0, -1);
      if (fasta === null) { if (!l) continue; fasta = l[0] === '>'; }
      if (fasta) {
        if (l[0] === '>') { if (cur) yield cur; cur = { seq: '', qual: null }; }
        else if (cur) cur.seq += l.trim().toUpperCase();
        continue;
      }
      lines.push(l);
      if (lines.length === 4) {
        yield { seq: lines[1].toUpperCase(), qual: lines[3] };
        lines = [];
      }
    }
  }
  if (rest) {
    if (fasta) { if (cur) cur.seq += rest.trim().toUpperCase(); }
    else { lines.push(rest); if (lines.length === 4) yield { seq: lines[1].toUpperCase(), qual: lines[3] }; }
  }
  if (fasta && cur) yield cur;
}
