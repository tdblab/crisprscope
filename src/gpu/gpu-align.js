// WebGPU version of the banded alignment in js/core/align.js.
// The GPU fills the score table and traceback bytes for many reads at once
// (one GPU thread per read); the CPU then walks the traceback, which is cheap.
// Before it is trusted, the GPU result is checked against the CPU on a sample of reads.
import { alignFill, traceback } from '../core/align.js';

const WGSL = /* wgsl */ `
struct Params { m: u32, W: u32, nReads: u32, match_: i32, mismatch: i32, ext: i32, baseW: u32, pad1: u32 };
@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var<storage, read> refB: array<u32>;
@group(0) @binding(2) var<storage, read> goB: array<i32>;
@group(0) @binding(3) var<storage, read> reads: array<u32>;
@group(0) @binding(4) var<storage, read> rmeta: array<i32>;   // per read: offset, len, diag0, tbOffset(u32 words), W
@group(0) @binding(5) var<storage, read_write> tb: array<u32>;
@group(0) @binding(6) var<storage, read_write> outB: array<i32>; // per read: score, endK

const NEG: i32 = -100000000;
const MAXBW: u32 = 255u;

fn readBase(i: u32) -> u32 { return (reads[i >> 2u] >> ((i & 3u) * 8u)) & 255u; }
fn refBase(j: u32) -> u32 { return (refB[j >> 2u] >> ((j & 3u) * 8u)) & 255u; }

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let r = gid.x;
  if (r >= P.nReads) { return; }
  let off = u32(rmeta[r * 5u]);
  let n = u32(rmeta[r * 5u + 1u]);
  let diag0 = rmeta[r * 5u + 2u];
  let tbo = u32(rmeta[r * 5u + 3u]);
  let Wr = u32(rmeta[r * 5u + 4u]);
  let bw = 2u * Wr + 1u;
  let m = i32(P.m);
  let dLo = diag0 - i32(Wr);
  // wider band than the base = read with a large deletion: deletion extension is free
  var dext: i32 = P.ext;
  if (Wr > P.baseW) { dext = 0; }
  var Hp: array<i32, 255>;
  var Fp: array<i32, 255>;
  var Hc: array<i32, 255>;
  var Fc: array<i32, 255>;
  var acc: u32 = 0u;
  var accIdx: u32 = 0u;
  // row 0
  for (var k: u32 = 0u; k < bw; k++) {
    let j = i32(k) + dLo;
    var t: u32 = 0u;
    if (j >= 0 && j <= m) { Hp[k] = 0; t = 3u; } else { Hp[k] = NEG; }
    Fp[k] = NEG;
    let cell = k;
    acc = acc | (t << ((cell & 3u) * 8u));
    if ((cell & 3u) == 3u) { tb[tbo + (cell >> 2u)] = acc; acc = 0u; }
  }
  var cell: u32 = bw;
  for (var i: u32 = 1u; i <= n; i++) {
    let rb = readBase(off + i - 1u);
    var Ecur: i32 = NEG;
    var Hleft: i32 = NEG;
    for (var k: u32 = 0u; k < bw; k++) {
      let j = i32(i) + i32(k) + dLo;
      var t: u32 = 0u;
      if (j < 0 || j > m) {
        Hc[k] = NEG; Fc[k] = NEG; Hleft = NEG; Ecur = NEG;
      } else {
        var e: i32 = NEG;
        if (j >= 1 && k >= 1u) {
          let eOpen = Hleft - goB[j - 1] - dext;
          let eExt = Ecur - dext;
          if (eExt > eOpen) { e = eExt; t = t | 4u; } else { e = eOpen; }
        }
        var f: i32 = NEG;
        if (k + 1u < bw) {
          let fOpen = Hp[k + 1u] - goB[j] - P.ext;
          let fExt = Fp[k + 1u] - P.ext;
          if (fExt > fOpen) { f = fExt; t = t | 8u; } else { f = fOpen; }
        }
        var h: i32 = NEG;
        var src: u32 = 0u;
        if (j >= 1) {
          let hd = Hp[k];
          if (hd > NEG) {
            let fb = refBase(u32(j - 1));
            var s: i32 = P.mismatch;
            if (rb == 4u || fb == 4u) { s = -1; } else if (rb == fb) { s = P.match_; }
            h = hd + s;
          }
        }
        if (e > h) { h = e; src = 1u; }
        if (f > h) { h = f; src = 2u; }
        if (h < NEG) { h = NEG; }
        if (e < NEG) { e = NEG; }
        if (f < NEG) { f = NEG; }
        Hc[k] = h; Fc[k] = f; Ecur = e; Hleft = h;
        t = t | src;
      }
      acc = acc | (t << ((cell & 3u) * 8u));
      if ((cell & 3u) == 3u) { tb[tbo + (cell >> 2u)] = acc; acc = 0u; }
      cell = cell + 1u;
    }
    for (var k: u32 = 0u; k < bw; k++) { Hp[k] = Hc[k]; Fp[k] = Fc[k]; }
  }
  if ((cell & 3u) != 0u) { tb[tbo + (cell >> 2u)] = acc; }
  var best: i32 = NEG;
  var endK: i32 = -1;
  for (var k: u32 = 0u; k < bw; k++) {
    let j = i32(n) + i32(k) + dLo;
    if (j >= 0 && j <= m && Hp[k] > best) { best = Hp[k]; endK = i32(k); }
  }
  outB[r * 2u] = best;
  outB[r * 2u + 1u] = endK;
}
`;

function pack4(codes) {
  const words = new Uint32Array(Math.ceil(codes.length / 4) || 1);
  for (let i = 0; i < codes.length; i++) words[i >> 2] |= codes[i] << ((i & 3) * 8);
  return words;
}

export class GpuAligner {
  static async create(gpuObj) {
    const gpu = gpuObj || (typeof navigator !== 'undefined' && navigator.gpu);
    if (!gpu) return null;
    let adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) return null;
    // Ask for up to 256 MB buffers (the default is 128 MB); fall back to defaults if refused.
    const want = 256 << 20;
    let device;
    try {
      device = await adapter.requestDevice({
        requiredLimits: {
          maxStorageBufferBindingSize: Math.min(adapter.limits.maxStorageBufferBindingSize, want),
          maxBufferSize: Math.min(adapter.limits.maxBufferSize, want),
        },
      });
    } catch (e) { device = await adapter.requestDevice(); }
    const g = new GpuAligner();
    g.device = device;
    g.info = adapter.info || {};
    g.name = [g.info.vendor, g.info.architecture, g.info.description].filter(Boolean).join(' ') || 'WebGPU device';
    g.maxBuf = Math.min(device.limits.maxStorageBufferBindingSize, 256 << 20);
    device.pushErrorScope('validation');
    const module = device.createShaderModule({ code: WGSL });
    g.pipeline = device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'main' } });
    const err = await device.popErrorScope();
    if (err) { console.warn('CRISPRscope GPU disabled:', err.message); device.destroy(); return null; }
    g.verified = false;
    return g;
  }

  /**
   * Align a batch. reads: [{codes: Uint8Array, diag0}], ref: Uint8Array, go: Int32Array.
   * Returns [{refStart, refEnd, ops, score}] (null where alignment failed).
   */
  async alignAll(reads, ref, go, W, sc, onProgress) {
    // each read may carry its own band half-width (rd.W); W is the default
    const dev = this.device;
    const Wof = (rd) => rd.W || W;
    if (reads.some((rd) => Wof(rd) > 127)) throw new Error('GPU band limited to 127');
    const out = new Array(reads.length).fill(null);
    const refBuf = this._buf(pack4(ref), GPUBufferUsage.STORAGE);
    const goBuf = this._buf(go, GPUBufferUsage.STORAGE);
    const params = new ArrayBuffer(32); const pv = new DataView(params);
    let i0 = 0;
    while (i0 < reads.length) {
      // choose a batch that fits the traceback buffer
      let words = 0, i1 = i0, readLen = 0;
      while (i1 < reads.length) {
        const w = Math.ceil(((reads[i1].codes.length + 1) * (2 * Wof(reads[i1]) + 1)) / 4);
        if ((words + w) * 4 > this.maxBuf && i1 > i0) break;
        words += w; readLen += reads[i1].codes.length; i1++;
        if (i1 - i0 >= 16384) break;
      }
      const nb = i1 - i0;
      const meta = new Int32Array(nb * 5);
      const allCodes = new Uint8Array(readLen + 4 * nb);
      let off = 0, tbo = 0;
      for (let r = 0; r < nb; r++) {
        const rd = reads[i0 + r];
        allCodes.set(rd.codes, off);
        meta[r * 5] = off; meta[r * 5 + 1] = rd.codes.length; meta[r * 5 + 2] = rd.diag0; meta[r * 5 + 3] = tbo; meta[r * 5 + 4] = Wof(rd);
        off += rd.codes.length;
        tbo += Math.ceil(((rd.codes.length + 1) * (2 * Wof(rd) + 1)) / 4);
      }
      pv.setUint32(0, ref.length, true); pv.setUint32(4, W, true); pv.setUint32(8, nb, true);
      pv.setInt32(12, sc.match, true); pv.setInt32(16, sc.mismatch, true); pv.setInt32(20, sc.gapExtend, true); pv.setUint32(24, W, true);
      const pBuf = this._buf(new Uint8Array(params), GPUBufferUsage.UNIFORM);
      const rBuf = this._buf(pack4(allCodes.subarray(0, off)), GPUBufferUsage.STORAGE);
      const mBuf = this._buf(meta, GPUBufferUsage.STORAGE);
      const tbBuf = dev.createBuffer({ size: Math.max(16, tbo * 4), usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
      const oBuf = dev.createBuffer({ size: nb * 8, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
      const bg = dev.createBindGroup({
        layout: this.pipeline.getBindGroupLayout(0),
        entries: [pBuf, refBuf, goBuf, rBuf, mBuf, tbBuf, oBuf].map((b, i) => ({ binding: i, resource: { buffer: b } })),
      });
      const tbRead = dev.createBuffer({ size: Math.max(16, tbo * 4), usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      const oRead = dev.createBuffer({ size: nb * 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      const enc = dev.createCommandEncoder();
      const pass = enc.beginComputePass();
      pass.setPipeline(this.pipeline); pass.setBindGroup(0, bg);
      pass.dispatchWorkgroups(Math.ceil(nb / 64));
      pass.end();
      enc.copyBufferToBuffer(tbBuf, 0, tbRead, 0, Math.max(16, tbo * 4));
      enc.copyBufferToBuffer(oBuf, 0, oRead, 0, nb * 8);
      dev.queue.submit([enc.finish()]);
      await tbRead.mapAsync(GPUMapMode.READ);
      await oRead.mapAsync(GPUMapMode.READ);
      const tbBytes = new Uint8Array(tbRead.getMappedRange());
      const o = new Int32Array(oRead.getMappedRange());
      for (let r = 0; r < nb; r++) {
        const rd = reads[i0 + r];
        const Wr = Wof(rd), bw = 2 * Wr + 1;
        const base = meta[r * 5 + 3] * 4;
        const view = tbBytes.subarray(base, base + (rd.codes.length + 1) * bw);
        const aln = traceback(view, bw, rd.codes.length, rd.diag0, Wr, o[r * 2 + 1]);
        if (aln) aln.score = o[r * 2];
        out[i0 + r] = aln;
      }
      tbRead.unmap(); oRead.unmap();
      [pBuf, rBuf, mBuf, tbBuf, oBuf, tbRead, oRead].forEach((b) => b.destroy());
      i0 = i1;
      onProgress && onProgress(i0, reads.length);
    }
    refBuf.destroy(); goBuf.destroy();
    return out;
  }

  /** Compare GPU and CPU on a sample; returns true if identical. */
  async selfTest(reads, ref, go, W, sc) {
    const sample = reads.slice(0, Math.min(48, reads.length));
    if (!sample.length) return true;
    const g = await this.alignAll(sample, ref, go, W, sc);
    for (let i = 0; i < sample.length; i++) {
      const Wr = sample[i].W || W;
      const f = alignFill(sample[i].codes, ref, go, sample[i].diag0, Wr, sc, Wr > W);
      const c = traceback(f.tb, f.bw, sample[i].codes.length, sample[i].diag0, Wr, f.endK);
      const a = g[i];
      if (!c !== !a) return false;
      if (c && (c.ops !== a.ops || c.refStart !== a.refStart || f.score !== a.score)) return false;
    }
    this.verified = true;
    return true;
  }

  _buf(arr, usage) {
    const size = Math.max(16, Math.ceil(arr.byteLength / 4) * 4);
    const b = this.device.createBuffer({ size, usage: usage | GPUBufferUsage.COPY_DST, mappedAtCreation: true });
    new Uint8Array(b.getMappedRange()).set(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength));
    b.unmap();
    return b;
  }
}
