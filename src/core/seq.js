// Basic sequence helpers shared by every part of CRISPRscope.

export const BASES = 'ACGTN';
const CODE = new Uint8Array(256).fill(4);
for (const [ch, v] of [['A', 0], ['C', 1], ['G', 2], ['T', 3], ['a', 0], ['c', 1], ['g', 2], ['t', 3], ['U', 3], ['u', 3]]) CODE[ch.charCodeAt(0)] = v;

/** Encode a DNA string to 0..4 codes (A C G T N). */
export function encode(s) {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = CODE[s.charCodeAt(i)];
  return out;
}

export function decode(a) {
  let s = '';
  for (let i = 0; i < a.length; i++) s += BASES[a[i]];
  return s;
}

const COMP = { A: 'T', C: 'G', G: 'C', T: 'A', N: 'N', a: 't', c: 'g', g: 'c', t: 'a', n: 'n' };
export function revComp(s) {
  let o = '';
  for (let i = s.length - 1; i >= 0; i--) o += COMP[s[i]] || 'N';
  return o;
}

/** Clean user-pasted sequence: drops FASTA headers, numbers, spaces. */
export function cleanSeq(text) {
  return (text || '')
    .split(/\r?\n/)
    .filter((l) => !l.startsWith('>'))
    .join('')
    .toUpperCase()
    .replace(/U/g, 'T')
    .replace(/[^ACGTN]/g, '');
}

/** Parse several FASTA records (or one bare sequence) into [{name, seq}]. */
export function parseFastaText(text, defaultName = 'amplicon') {
  const t = (text || '').trim();
  if (!t) return [];
  if (!t.startsWith('>')) return [{ name: defaultName, seq: cleanSeq(t) }];
  const recs = [];
  for (const block of t.split(/^>/m).filter(Boolean)) {
    const nl = block.indexOf('\n');
    const name = (nl < 0 ? block : block.slice(0, nl)).trim() || defaultName;
    const seq = cleanSeq(nl < 0 ? '' : block.slice(nl + 1));
    if (seq) recs.push({ name, seq });
  }
  return recs;
}

/** Simple k-mer index: Map kmerString -> array of positions. */
export function kmerIndex(seq, k) {
  const idx = new Map();
  for (let i = 0; i + k <= seq.length; i++) {
    const km = seq.substr(i, k);
    if (km.includes('N')) continue;
    let a = idx.get(km);
    if (!a) idx.set(km, (a = []));
    a.push(i);
  }
  return idx;
}

/**
 * Estimate the diagonal (refPos - readPos) where a read sits on the reference,
 * using shared k-mers. Returns {hits, diag} (diag = median offset) or null.
 */
export function estimateDiagonal(read, index, k, step = 3) {
  const offs = [];
  for (let i = 0; i + k <= read.length; i += step) {
    const p = index.get(read.substr(i, k));
    if (p && p.length === 1) offs.push(p[0] - i);
  }
  if (!offs.length) return null;
  offs.sort((a, b) => a - b);
  return { hits: offs.length, diag: offs[offs.length >> 1] };
}

/** Find all SpCas9-style protospacers (20 nt + NGG) whose cut lies near a position. */
export function guidesNear(ref, cut, maxDist = 3) {
  const out = [];
  const re = /(?=([ACGT]{21}GG))/g;
  let m;
  while ((m = re.exec(ref))) {
    const c = m.index + 17;
    if (Math.abs(c - cut) <= maxDist) out.push({ strand: '+', protospacer: ref.substr(m.index, 20), pam: ref.substr(m.index + 20, 3), cut: c });
    re.lastIndex = m.index + 1;
  }
  const re2 = /(?=(CC[ACGT]{21}))/g;
  while ((m = re2.exec(ref))) {
    const c = m.index + 6;
    if (Math.abs(c - cut) <= maxDist) {
      const site = revComp(ref.substr(m.index, 23));
      out.push({ strand: '-', protospacer: site.slice(0, 20), pam: site.slice(20), cut: c });
    }
    re2.lastIndex = m.index + 1;
  }
  return out.sort((a, b) => Math.abs(a.cut - cut) - Math.abs(b.cut - cut));
}

/**
 * Locate a guide (protospacer, 15-24 nt, without the PAM) in the reference.
 * The guide may be typed in either direction. When the nuclease is SpCas9-like
 * (NGG PAM), the orientation that has an NGG PAM is chosen, so a guide typed as
 * its reverse complement is still placed correctly.
 * Returns {strand, start, cut, pam, guide, protospacer, pamOk, flipped}
 * (cut = index of the first base after the break).
 */
export function locateGuide(ref, guideRaw, cutOffset = 3) {
  const g = cleanSeq(guideRaw);
  if (g.length < 15) return null;
  const L = g.length, rcg = revComp(g);
  const cands = [];
  const ngg = (p) => p.length === 3 && p[1] === 'G' && p[2] === 'G';
  let i = ref.indexOf(g);
  if (i >= 0) {
    // typed as the + strand protospacer (PAM after it) ...
    cands.push({ strand: '+', start: i, cut: i + L - cutOffset, pam: ref.substr(i + L, 3), protospacer: g, flipped: false });
    // ... or typed as the reverse complement of a - strand protospacer (PAM before it on +)
    cands.push({ strand: '-', start: i, cut: i + cutOffset, pam: revComp(ref.substr(Math.max(0, i - 3), 3)), protospacer: rcg, flipped: true });
  }
  i = ref.indexOf(rcg);
  if (i >= 0) {
    cands.push({ strand: '-', start: i, cut: i + cutOffset, pam: revComp(ref.substr(Math.max(0, i - 3), 3)), protospacer: g, flipped: false });
    cands.push({ strand: '+', start: i, cut: i + L - cutOffset, pam: ref.substr(i + L, 3), protospacer: rcg, flipped: true });
  }
  if (!cands.length) return null;
  for (const c of cands) c.pamOk = ngg(c.pam);
  // prefer a real NGG PAM; otherwise take the guide as typed
  const pick = cands.find((c) => c.pamOk && !c.flipped) || cands.find((c) => c.pamOk) || cands.find((c) => !c.flipped);
  return { ...pick, guide: g };
}

/**
 * Where does a read sit on the reference, and does it contain a large indel?
 * Shared k-mers vote for diagonals (refPos - readPos). A read with a large
 * deletion has anchors on two diagonals; the band is widened to cover both.
 * Returns {diag, W, hits} or null.
 */
export function placeRead(read, index, k, baseW, maxW) {
  const votes = new Map();
  let hits = 0;
  for (let i = 0; i + k <= read.length; i += 2) {
    const p = index.get(read.substr(i, k));
    if (p && p.length === 1) { const d = p[0] - i; votes.set(d, (votes.get(d) || 0) + 1); hits++; }
  }
  if (!hits) return null;
  let lo = Infinity, hi = -Infinity, best = 0, bestD = 0;
  for (const [d, v] of votes) {
    if (v > best) { best = v; bestD = d; }
    if (v >= 3) { if (d < lo) lo = d; if (d > hi) hi = d; }
  }
  if (lo === Infinity) { lo = hi = bestD; }
  const span = hi - lo;
  if (span <= baseW - 15) return { diag: bestD, W: baseW, hits };
  const W = Math.min(maxW, Math.ceil(span / 2) + 20);
  return { diag: Math.round((lo + hi) / 2), W, hits };
}
