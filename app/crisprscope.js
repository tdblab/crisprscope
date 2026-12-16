/* CRISPRscope. Built from src/ by src/build.mjs; edit the files in src/, not this one. */
const __WORKERS__ = {"prep":"(() => {\n  // src/vendor/fflate.js\n  var u8 = Uint8Array;\n  var u16 = Uint16Array;\n  var i32 = Int32Array;\n  var fleb = new u8([\n    0,\n    0,\n    0,\n    0,\n    0,\n    0,\n    0,\n    0,\n    1,\n    1,\n    1,\n    1,\n    2,\n    2,\n    2,\n    2,\n    3,\n    3,\n    3,\n    3,\n    4,\n    4,\n    4,\n    4,\n    5,\n    5,\n    5,\n    5,\n    0,\n    /* unused */\n    0,\n    0,\n    /* impossible */\n    0\n  ]);\n  var fdeb = new u8([\n    0,\n    0,\n    0,\n    0,\n    1,\n    1,\n    2,\n    2,\n    3,\n    3,\n    4,\n    4,\n    5,\n    5,\n    6,\n    6,\n    7,\n    7,\n    8,\n    8,\n    9,\n    9,\n    10,\n    10,\n    11,\n    11,\n    12,\n    12,\n    13,\n    13,\n    /* unused */\n    0,\n    0\n  ]);\n  var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);\n  var freb = function(eb, start) {\n    var b = new u16(31);\n    for (var i2 = 0; i2 < 31; ++i2) {\n      b[i2] = start += 1 << eb[i2 - 1];\n    }\n    var r = new i32(b[30]);\n    for (var i2 = 1; i2 < 30; ++i2) {\n      for (var j = b[i2]; j < b[i2 + 1]; ++j) {\n        r[j] = j - b[i2] << 5 | i2;\n      }\n    }\n    return { b, r };\n  };\n  var _a = freb(fleb, 2);\n  var fl = _a.b;\n  var revfl = _a.r;\n  fl[28] = 258, revfl[258] = 28;\n  var _b = freb(fdeb, 0);\n  var fd = _b.b;\n  var revfd = _b.r;\n  var rev = new u16(32768);\n  for (i = 0; i < 32768; ++i) {\n    x = (i & 43690) >> 1 | (i & 21845) << 1;\n    x = (x & 52428) >> 2 | (x & 13107) << 2;\n    x = (x & 61680) >> 4 | (x & 3855) << 4;\n    rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;\n  }\n  var x;\n  var i;\n  var hMap = (function(cd, mb, r) {\n    var s = cd.length;\n    var i2 = 0;\n    var l = new u16(mb);\n    for (; i2 < s; ++i2) {\n      if (cd[i2])\n        ++l[cd[i2] - 1];\n    }\n    var le = new u16(mb);\n    for (i2 = 1; i2 < mb; ++i2) {\n      le[i2] = le[i2 - 1] + l[i2 - 1] << 1;\n    }\n    var co;\n    if (r) {\n      co = new u16(1 << mb);\n      var rvb = 15 - mb;\n      for (i2 = 0; i2 < s; ++i2) {\n        if (cd[i2]) {\n          var sv = i2 << 4 | cd[i2];\n          var r_1 = mb - cd[i2];\n          var v = le[cd[i2] - 1]++ << r_1;\n          for (var m = v | (1 << r_1) - 1; v <= m; ++v) {\n            co[rev[v] >> rvb] = sv;\n          }\n        }\n      }\n    } else {\n      co = new u16(s);\n      for (i2 = 0; i2 < s; ++i2) {\n        if (cd[i2]) {\n          co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];\n        }\n      }\n    }\n    return co;\n  });\n  var flt = new u8(288);\n  for (i = 0; i < 144; ++i)\n    flt[i] = 8;\n  var i;\n  for (i = 144; i < 256; ++i)\n    flt[i] = 9;\n  var i;\n  for (i = 256; i < 280; ++i)\n    flt[i] = 7;\n  var i;\n  for (i = 280; i < 288; ++i)\n    flt[i] = 8;\n  var i;\n  var fdt = new u8(32);\n  for (i = 0; i < 32; ++i)\n    fdt[i] = 5;\n  var i;\n  var flrm = /* @__PURE__ */ hMap(flt, 9, 1);\n  var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);\n  var max = function(a) {\n    var m = a[0];\n    for (var i2 = 1; i2 < a.length; ++i2) {\n      if (a[i2] > m)\n        m = a[i2];\n    }\n    return m;\n  };\n  var bits = function(d, p, m) {\n    var o = p / 8 | 0;\n    return (d[o] | d[o + 1] << 8) >> (p & 7) & m;\n  };\n  var bits16 = function(d, p) {\n    var o = p / 8 | 0;\n    return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);\n  };\n  var shft = function(p) {\n    return (p + 7) / 8 | 0;\n  };\n  var slc = function(v, s, e) {\n    if (s == null || s < 0)\n      s = 0;\n    if (e == null || e > v.length)\n      e = v.length;\n    return new u8(v.subarray(s, e));\n  };\n  var ec = [\n    \"unexpected EOF\",\n    \"invalid block type\",\n    \"invalid length/literal\",\n    \"invalid distance\",\n    \"stream finished\",\n    \"no stream handler\",\n    ,\n    // determined by compression function\n    \"no callback\",\n    \"invalid UTF-8 data\",\n    \"invalid extra field\",\n    \"date not in range 1980-2099\",\n    \"filename too long\",\n    \"stream finishing\",\n    \"invalid zip data\",\n    // determined by unknown compression method\n    \"comment too long\"\n  ];\n  var err = function(ind, msg, nt) {\n    var e = new Error(msg || ec[ind]);\n    e.code = ind;\n    if (Error.captureStackTrace)\n      Error.captureStackTrace(e, err);\n    if (!nt)\n      throw e;\n    return e;\n  };\n  var inflt = function(dat, st, buf, dict) {\n    var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;\n    var noBuf = !buf, fst = st.i;\n    var resize = noBuf || fst != 2;\n    var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;\n    if (!sl || final && !lm)\n      return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);\n    if (noBuf)\n      buf = new u8(sl * 3);\n    var cbuf = function(l2) {\n      var bl = buf.length;\n      if (l2 > bl) {\n        var nbuf = new u8(Math.max(bl * 2, l2));\n        nbuf.set(buf);\n        buf = nbuf;\n      }\n    };\n    do {\n      if (!lm) {\n        final = bits(dat, pos, 1);\n        var type = bits(dat, pos + 1, 3);\n        pos += 3;\n        if (!type) {\n          var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;\n          if (t > sl) {\n            if (fst)\n              err(0);\n            break;\n          }\n          if (resize)\n            cbuf(bt + l);\n          buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt);\n          st.b = bt += l, st.p = pos = t * 8, st.f = final;\n          continue;\n        } else if (type == 1)\n          lm = flrm, dm = fdrm, lbt = 9, dbt = 5;\n        else if (type == 2) {\n          var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;\n          var tl = hLit + bits(dat, pos + 5, 31) + 1;\n          pos += 14;\n          var ldt = new u8(tl);\n          var clt = new u8(19);\n          for (var i2 = 0; i2 < hcLen; ++i2) {\n            clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);\n          }\n          pos += hcLen * 3;\n          var clb = max(clt), clbmsk = (1 << clb) - 1;\n          var clm = hMap(clt, clb, 1);\n          for (var i2 = 0; i2 < tl; ) {\n            var r = clm[bits(dat, pos, clbmsk)];\n            pos += r & 15;\n            var s = r >> 4;\n            if (s < 16) {\n              ldt[i2++] = s;\n            } else {\n              var c = 0, n = 0;\n              if (s == 16)\n                n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];\n              else if (s == 17)\n                n = 3 + bits(dat, pos, 7), pos += 3;\n              else if (s == 18)\n                n = 11 + bits(dat, pos, 127), pos += 7;\n              while (n--)\n                ldt[i2++] = c;\n            }\n          }\n          var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);\n          lbt = max(lt);\n          dbt = max(dt);\n          lm = hMap(lt, lbt, 1);\n          dm = hMap(dt, dbt, 1);\n        } else\n          err(1);\n        if (pos > tbts) {\n          if (fst)\n            err(0);\n          break;\n        }\n      }\n      if (resize)\n        cbuf(bt + 131072);\n      var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;\n      var lpos = pos;\n      for (; ; lpos = pos) {\n        var c = lm[bits16(dat, pos) & lms], sym = c >> 4;\n        pos += c & 15;\n        if (pos > tbts) {\n          if (fst)\n            err(0);\n          break;\n        }\n        if (!c)\n          err(2);\n        if (sym < 256)\n          buf[bt++] = sym;\n        else if (sym == 256) {\n          lpos = pos, lm = null;\n          break;\n        } else {\n          var add = sym - 254;\n          if (sym > 264) {\n            var i2 = sym - 257, b = fleb[i2];\n            add = bits(dat, pos, (1 << b) - 1) + fl[i2];\n            pos += b;\n          }\n          var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;\n          if (!d)\n            err(3);\n          pos += d & 15;\n          var dt = fd[dsym];\n          if (dsym > 3) {\n            var b = fdeb[dsym];\n            dt += bits16(dat, pos) & (1 << b) - 1, pos += b;\n          }\n          if (pos > tbts) {\n            if (fst)\n              err(0);\n            break;\n          }\n          if (resize)\n            cbuf(bt + 131072);\n          var end = bt + add;\n          if (bt < dt) {\n            var shift = dl - dt, dend = Math.min(dt, end);\n            if (shift + bt < 0)\n              err(3);\n            for (; bt < dend; ++bt)\n              buf[bt] = dict[shift + bt];\n          }\n          for (; bt < end; ++bt)\n            buf[bt] = buf[bt - dt];\n        }\n      }\n      st.l = lm, st.p = lpos, st.b = bt, st.f = final;\n      if (lm)\n        final = 1, st.m = lbt, st.d = dm, st.n = dbt;\n    } while (!final && (resize || bt < buf.length));\n    return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);\n  };\n  var et = /* @__PURE__ */ new u8(0);\n  var gzs = function(d) {\n    if (d[0] != 31 || d[1] != 139 || d[2] != 8)\n      err(6, \"invalid gzip data\");\n    var flg = d[3];\n    var st = 10;\n    if (flg & 4)\n      st += (d[10] | d[11] << 8) + 2;\n    for (var zs = (flg >> 3 & 1) + (flg >> 4 & 1); zs > 0; zs -= !d[st++])\n      ;\n    return st + (flg & 2);\n  };\n  var Inflate = /* @__PURE__ */ (function() {\n    function Inflate2(opts, cb) {\n      if (typeof opts == \"function\")\n        cb = opts, opts = {};\n      this.ondata = cb;\n      var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);\n      this.s = { i: 0, b: dict ? dict.length : 0 };\n      this.o = new u8(32768);\n      this.p = new u8(0);\n      if (dict)\n        this.o.set(dict);\n    }\n    Inflate2.prototype.e = function(c) {\n      if (!this.ondata)\n        err(5);\n      if (this.d)\n        err(4);\n      if (!this.p.length)\n        this.p = c;\n      else if (c.length) {\n        var n = new u8(this.p.length + c.length);\n        n.set(this.p), n.set(c, this.p.length), this.p = n;\n      }\n    };\n    Inflate2.prototype.c = function(final) {\n      this.s.i = +(this.d = final || false);\n      var bts = this.s.b;\n      var dt = inflt(this.p, this.s, this.o);\n      this.ondata(slc(dt, bts, this.s.b), this.d);\n      this.o = new u8(dt.buffer, dt.byteOffset);\n      if (this.s.b > 262144) {\n        var w = this.o.subarray(this.s.b - 32768, this.s.b);\n        if (this.o.length > 1048575)\n          this.o = new u8(524288);\n        this.o.set(w), this.s.b = 32768;\n      }\n      this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;\n    };\n    Inflate2.prototype.push = function(chunk, final) {\n      this.e(chunk), this.c(final);\n    };\n    return Inflate2;\n  })();\n  var Gunzip = /* @__PURE__ */ (function() {\n    function Gunzip2(opts, cb) {\n      this.v = 1;\n      this.r = 0;\n      Inflate.call(this, opts, cb);\n    }\n    Gunzip2.prototype.push = function(chunk, final) {\n      for (; ; ) {\n        Inflate.prototype.e.call(this, chunk);\n        this.r += chunk.length;\n        if (this.v) {\n          var p = this.p.subarray(this.v - 1);\n          var s = p.length > 3 ? gzs(p) : 4;\n          if (s > p.length) {\n            if (!final)\n              return;\n          } else if (this.v > 1 && this.onmember) {\n            this.onmember(this.r - p.length);\n          }\n          this.p = p.subarray(s), this.v = 0;\n        }\n        Inflate.prototype.c.call(this, 0);\n        if (!this.s.f || this.s.l)\n          break;\n        this.v = shft(this.s.p) + 9;\n        this.s = { i: 0 };\n        this.o = new u8(0);\n        chunk = new u8(0);\n      }\n      if (final) {\n        Inflate.prototype.c.call(this, final);\n      }\n    };\n    return Gunzip2;\n  })();\n  var td = typeof TextDecoder != \"undefined\" && /* @__PURE__ */ new TextDecoder();\n  var tds = 0;\n  try {\n    td.decode(et, { stream: true });\n    tds = 1;\n  } catch (e) {\n  }\n\n  // src/core/fastq.js\n  async function* textChunks(blob, onBytes) {\n    const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());\n    const gz = head[0] === 31 && head[1] === 139;\n    const reader = blob.stream().getReader();\n    const dec = new TextDecoder();\n    let done = 0;\n    if (!gz) {\n      for (; ; ) {\n        const { value, done: end } = await reader.read();\n        if (end) break;\n        done += value.length;\n        onBytes && onBytes(done);\n        yield dec.decode(value, { stream: true });\n      }\n      return;\n    }\n    let queue = [];\n    const g = new Gunzip((chunk) => {\n      queue.push(dec.decode(chunk, { stream: true }));\n    });\n    for (; ; ) {\n      const { value, done: end } = await reader.read();\n      if (end) {\n        g.push(new Uint8Array(0), true);\n        break;\n      }\n      done += value.length;\n      onBytes && onBytes(done);\n      g.push(value, false);\n      if (queue.length) {\n        const q = queue;\n        queue = [];\n        yield q.join(\"\");\n      }\n    }\n    if (queue.length) yield queue.join(\"\");\n  }\n  async function* fastqRecords(blob, onBytes) {\n    let rest = \"\";\n    let lines = [];\n    let fasta = null;\n    let cur = null;\n    for await (const chunk of textChunks(blob, onBytes)) {\n      const text = rest + chunk;\n      const parts = text.split(\"\\n\");\n      rest = parts.pop();\n      for (let l of parts) {\n        if (l.endsWith(\"\\r\")) l = l.slice(0, -1);\n        if (fasta === null) {\n          if (!l) continue;\n          fasta = l[0] === \">\";\n        }\n        if (fasta) {\n          if (l[0] === \">\") {\n            if (cur) yield cur;\n            cur = { seq: \"\", qual: null };\n          } else if (cur) cur.seq += l.trim().toUpperCase();\n          continue;\n        }\n        lines.push(l);\n        if (lines.length === 4) {\n          yield { seq: lines[1].toUpperCase(), qual: lines[3] };\n          lines = [];\n        }\n      }\n    }\n    if (rest) {\n      if (fasta) {\n        if (cur) cur.seq += rest.trim().toUpperCase();\n      } else {\n        lines.push(rest);\n        if (lines.length === 4) yield { seq: lines[1].toUpperCase(), qual: lines[3] };\n      }\n    }\n    if (fasta && cur) yield cur;\n  }\n\n  // src/core/seq.js\n  var CODE = new Uint8Array(256).fill(4);\n  for (const [ch, v] of [[\"A\", 0], [\"C\", 1], [\"G\", 2], [\"T\", 3], [\"a\", 0], [\"c\", 1], [\"g\", 2], [\"t\", 3], [\"U\", 3], [\"u\", 3]]) CODE[ch.charCodeAt(0)] = v;\n  var COMP = { A: \"T\", C: \"G\", G: \"C\", T: \"A\", N: \"N\", a: \"t\", c: \"g\", g: \"c\", t: \"a\", n: \"n\" };\n  function revComp(s) {\n    let o = \"\";\n    for (let i2 = s.length - 1; i2 >= 0; i2--) o += COMP[s[i2]] || \"N\";\n    return o;\n  }\n  function kmerIndex(seq, k) {\n    const idx = /* @__PURE__ */ new Map();\n    for (let i2 = 0; i2 + k <= seq.length; i2++) {\n      const km = seq.substr(i2, k);\n      if (km.includes(\"N\")) continue;\n      let a = idx.get(km);\n      if (!a) idx.set(km, a = []);\n      a.push(i2);\n    }\n    return idx;\n  }\n\n  // src/core/ngs.js\n  function qualityTrimLength(qual, minQ = 20, win = 5) {\n    if (!qual) return Infinity;\n    const n = qual.length;\n    if (n < win) return n;\n    let sum = 0;\n    for (let i2 = 0; i2 < win; i2++) sum += qual.charCodeAt(i2) - 33;\n    if (sum / win < minQ) return 0;\n    for (let i2 = win; i2 < n; i2++) {\n      sum += qual.charCodeAt(i2) - 33 - (qual.charCodeAt(i2 - win) - 33);\n      if (sum / win < minQ) return i2 - win + 1;\n    }\n    return n;\n  }\n  var ADAPTERS = [\"AGATCGGAAGAGC\", \"CTGTCTCTTATACACATCT\"];\n  function adapterPos(seq) {\n    let p = seq.length;\n    for (const a of ADAPTERS) {\n      const i2 = seq.indexOf(a);\n      if (i2 >= 0 && i2 < p) p = i2;\n    }\n    return p;\n  }\n  function revStr(s) {\n    let o = \"\";\n    for (let i2 = s.length - 1; i2 >= 0; i2--) o += s[i2];\n    return o;\n  }\n  function mergePair(s1, q1, s2, q2, minOverlap = 20, maxMismatchFrac = 0.05) {\n    const r2 = revComp(s2);\n    const rq2 = q2 ? revStr(q2) : null;\n    const a = s1.length, b = r2.length;\n    let bestO = -1, bestScore = -1;\n    const maxO = Math.min(a, b);\n    for (let o = maxO; o >= minOverlap; o--) {\n      let mm = 0;\n      const lim = Math.floor(o * maxMismatchFrac);\n      const off2 = a - o;\n      for (let t = 0; t < o; t++) {\n        if (s1.charCodeAt(off2 + t) !== r2.charCodeAt(t)) {\n          if (++mm > lim) break;\n        }\n      }\n      if (mm <= lim) {\n        const score = o - 4 * mm;\n        if (score > bestScore) {\n          bestScore = score;\n          bestO = o;\n        }\n        if (mm === 0 && o >= 40) break;\n      }\n    }\n    if (bestO < 0) return null;\n    const off = a - bestO;\n    let ov = \"\";\n    for (let t = 0; t < bestO; t++) {\n      const c1 = s1[off + t], c2 = r2[t];\n      if (c1 === c2 || !q1 || !rq2) ov += c1;\n      else ov += q1.charCodeAt(off + t) >= rq2.charCodeAt(t) ? c1 : c2;\n    }\n    return s1.slice(0, off) + ov + r2.slice(bestO);\n  }\n  var AmpliconAssigner = class {\n    constructor(amplicons, k = 12) {\n      this.k = k;\n      this.idx = amplicons.map((a) => ({ f: new Set(kmerIndex(a.seq, k).keys()), r: new Set(kmerIndex(revComp(a.seq), k).keys()) }));\n    }\n    assign(seq) {\n      let best = -1, bestHits = 0, rc = false;\n      const k = this.k;\n      for (let a = 0; a < this.idx.length; a++) {\n        let hf = 0, hr = 0;\n        for (let i2 = 0; i2 + k <= Math.min(seq.length, 160); i2 += 4) {\n          const km = seq.substr(i2, k);\n          if (this.idx[a].f.has(km)) hf++;\n          if (this.idx[a].r.has(km)) hr++;\n        }\n        if (hf > bestHits) {\n          bestHits = hf;\n          best = a;\n          rc = false;\n        }\n        if (hr > bestHits) {\n          bestHits = hr;\n          best = a;\n          rc = true;\n        }\n      }\n      return bestHits >= 4 ? { amp: best, rc } : null;\n    }\n  };\n  async function prepareReads(r1Iter, r2Iter, amplicons, opts, progress) {\n    const { minQ = 20, minLen = 50, merge = true, maxReads = Infinity } = opts || {};\n    const assigner = new AmpliconAssigner(amplicons);\n    const uniques = amplicons.map(() => /* @__PURE__ */ new Map());\n    const stats = { total: 0, tooShort: 0, unassigned: 0, merged: 0, single: 0, perAmp: amplicons.map(() => 0) };\n    const unassignedStarts = /* @__PURE__ */ new Map();\n    const it2 = r2Iter ? r2Iter[Symbol.asyncIterator]() : null;\n    for await (const a of r1Iter) {\n      let b = null;\n      if (it2) {\n        const r2 = await it2.next();\n        if (!r2.done) b = r2.value;\n      }\n      stats.total++;\n      if (stats.total > maxReads) break;\n      if (progress && stats.total % 2e4 === 0) progress(stats.total);\n      const l1 = Math.min(a.seq.length, qualityTrimLength(a.qual, minQ), adapterPos(a.seq));\n      let s1 = a.seq.slice(0, l1), q1 = a.qual ? a.qual.slice(0, l1) : null;\n      let s2 = null, q2 = null;\n      if (b) {\n        const l2 = Math.min(b.seq.length, qualityTrimLength(b.qual, minQ), adapterPos(b.seq));\n        s2 = b.seq.slice(0, l2);\n        q2 = b.qual ? b.qual.slice(0, l2) : null;\n      }\n      let as = s1.length >= 30 ? assigner.assign(s1) : null;\n      let swapped = false;\n      if (!as && s2 && s2.length >= 30) {\n        as = assigner.assign(s2);\n        swapped = true;\n      }\n      if (!as) {\n        if (s1.length < minLen && (!s2 || s2.length < minLen)) {\n          stats.tooShort++;\n          continue;\n        }\n        stats.unassigned++;\n        const key = (s1.length >= 20 ? s1 : a.seq).slice(0, 20);\n        unassignedStarts.set(key, (unassignedStarts.get(key) || 0) + 1);\n        continue;\n      }\n      let f = s1, fq = q1, r = s2, rq = q2;\n      if (swapped) {\n        f = s2;\n        fq = q2;\n        r = s1;\n        rq = q1;\n      }\n      let fwd = !as.rc;\n      if (!fwd) {\n        if (r && r.length >= minLen) {\n          const t = f, tq = fq;\n          f = r;\n          fq = rq;\n          r = t;\n          rq = tq;\n          fwd = true;\n        }\n      }\n      let merged = null;\n      if (fwd && r && merge && r.length >= 15) merged = mergePair(f, fq, r, rq);\n      const u = uniques[as.amp];\n      const add = (src, seq) => {\n        const key = src + seq;\n        u.set(key, (u.get(key) || 0) + 1);\n      };\n      if (merged && merged.length >= minLen) {\n        stats.merged++;\n        stats.perAmp[as.amp]++;\n        add(\"0\", merged);\n        continue;\n      }\n      if (!r) {\n        const one = fwd ? f : revComp(f);\n        if (one.length >= minLen) {\n          stats.single++;\n          stats.perAmp[as.amp]++;\n          add(\"0\", one);\n        } else stats.tooShort++;\n        continue;\n      }\n      const m1 = fwd ? f : r || \"\", m2 = fwd ? revComp(r) : revComp(f);\n      let used = false;\n      if (m1.length >= minLen) {\n        add(\"1\", m1);\n        used = true;\n      }\n      if (m2.length >= minLen) {\n        add(\"2\", m2);\n        used = true;\n      }\n      if (used) {\n        stats.single++;\n        stats.perAmp[as.amp]++;\n      } else stats.tooShort++;\n    }\n    const top = [...unassignedStarts.entries()].sort((x2, y) => y[1] - x2[1]).slice(0, 8);\n    return {\n      uniques: uniques.map((m) => {\n        const keys = [...m.keys()];\n        return { seqs: keys.map((k) => k.slice(1)), srcs: keys.map((k) => +k[0]), counts: [...m.values()] };\n      }),\n      stats,\n      unassignedTop: top\n    };\n  }\n\n  // src/workers/prep-worker.js\n  self.onmessage = async (ev) => {\n    const { r1, r2, amplicons, opts } = ev.data;\n    try {\n      let b1 = 0, b2 = 0;\n      const total = r1.size + (r2 ? r2.size : 0);\n      let last = 0;\n      const tick = () => {\n        const now = Date.now();\n        if (now - last > 150) {\n          last = now;\n          self.postMessage({ type: \"progress\", done: b1 + b2, total });\n        }\n      };\n      const it1 = fastqRecords(r1, (b) => {\n        b1 = b;\n        tick();\n      });\n      const it2 = r2 ? fastqRecords(r2, (b) => {\n        b2 = b;\n        tick();\n      }) : null;\n      const res = await prepareReads(it1, it2, amplicons, opts, (n) => self.postMessage({ type: \"reads\", n }));\n      self.postMessage({ type: \"done\", res });\n    } catch (e) {\n      self.postMessage({ type: \"error\", message: e.message || String(e) });\n    }\n  };\n})();\n","align":"(() => {\n  // src/core/seq.js\n  var CODE = new Uint8Array(256).fill(4);\n  for (const [ch, v] of [[\"A\", 0], [\"C\", 1], [\"G\", 2], [\"T\", 3], [\"a\", 0], [\"c\", 1], [\"g\", 2], [\"t\", 3], [\"U\", 3], [\"u\", 3]]) CODE[ch.charCodeAt(0)] = v;\n  function encode(s) {\n    const out = new Uint8Array(s.length);\n    for (let i = 0; i < s.length; i++) out[i] = CODE[s.charCodeAt(i)];\n    return out;\n  }\n  function kmerIndex(seq, k) {\n    const idx = /* @__PURE__ */ new Map();\n    for (let i = 0; i + k <= seq.length; i++) {\n      const km = seq.substr(i, k);\n      if (km.includes(\"N\")) continue;\n      let a = idx.get(km);\n      if (!a) idx.set(km, a = []);\n      a.push(i);\n    }\n    return idx;\n  }\n  function placeRead(read, index, k, baseW, maxW) {\n    const votes = /* @__PURE__ */ new Map();\n    let hits = 0;\n    for (let i = 0; i + k <= read.length; i += 2) {\n      const p = index.get(read.substr(i, k));\n      if (p && p.length === 1) {\n        const d = p[0] - i;\n        votes.set(d, (votes.get(d) || 0) + 1);\n        hits++;\n      }\n    }\n    if (!hits) return null;\n    let lo = Infinity, hi = -Infinity, best = 0, bestD = 0;\n    for (const [d, v] of votes) {\n      if (v > best) {\n        best = v;\n        bestD = d;\n      }\n      if (v >= 3) {\n        if (d < lo) lo = d;\n        if (d > hi) hi = d;\n      }\n    }\n    if (lo === Infinity) {\n      lo = hi = bestD;\n    }\n    const span = hi - lo;\n    if (span <= baseW - 15) return { diag: bestD, W: baseW, hits };\n    const W = Math.min(maxW, Math.ceil(span / 2) + 20);\n    return { diag: Math.round((lo + hi) / 2), W, hits };\n  }\n\n  // src/core/align.js\n  var NEG = -1e8;\n  function makeGapOpen(m, scoring, cut) {\n    const go = new Int32Array(m + 1).fill(scoring.gapOpen);\n    const cuts = cut == null ? [] : Array.isArray(cut) ? cut : [cut];\n    for (const c of cuts) if (c >= 0 && c <= m) go[c] = Math.max(0, scoring.gapOpen - scoring.cutBonus);\n    return go;\n  }\n  function alignFill(read, ref, go, diag0, W, sc, longDel = false) {\n    const n = read.length, m = ref.length, bw = 2 * W + 1;\n    const dLo = diag0 - W;\n    const tb = new Uint8Array((n + 1) * bw);\n    let Hp = new Int32Array(bw), Fp = new Int32Array(bw), Hc = new Int32Array(bw), Fc = new Int32Array(bw);\n    const ext = sc.gapExtend, ma = sc.match, mm = sc.mismatch;\n    const dext = longDel ? 0 : ext;\n    for (let k = 0; k < bw; k++) {\n      const j = k + dLo;\n      if (j >= 0 && j <= m) {\n        Hp[k] = 0;\n        tb[k] = 3;\n      } else Hp[k] = NEG;\n      Fp[k] = NEG;\n    }\n    for (let i = 1; i <= n; i++) {\n      const rb = read[i - 1];\n      let Ecur = NEG, Hleft = NEG;\n      const row = i * bw;\n      for (let k = 0; k < bw; k++) {\n        const j = i + k + dLo;\n        if (j < 0 || j > m) {\n          Hc[k] = NEG;\n          Fc[k] = NEG;\n          Hleft = NEG;\n          Ecur = NEG;\n          continue;\n        }\n        let t = 0;\n        let e = NEG;\n        if (j >= 1 && k >= 1) {\n          const eOpen = Hleft - go[j - 1] - dext;\n          const eExt = Ecur - dext;\n          if (eExt > eOpen) {\n            e = eExt;\n            t |= 4;\n          } else e = eOpen;\n        }\n        let f = NEG;\n        if (k + 1 < bw) {\n          const fOpen = Hp[k + 1] - go[j] - ext;\n          const fExt = Fp[k + 1] - ext;\n          if (fExt > fOpen) {\n            f = fExt;\n            t |= 8;\n          } else f = fOpen;\n        }\n        let h = NEG, src = 0;\n        if (j >= 1) {\n          const hd = Hp[k];\n          if (hd > NEG) h = hd + (rb === 4 || ref[j - 1] === 4 ? -1 : rb === ref[j - 1] ? ma : mm);\n        }\n        if (e > h) {\n          h = e;\n          src = 1;\n        }\n        if (f > h) {\n          h = f;\n          src = 2;\n        }\n        if (h < NEG) h = NEG;\n        if (e < NEG) e = NEG;\n        if (f < NEG) f = NEG;\n        Hc[k] = h;\n        Fc[k] = f;\n        Ecur = e;\n        Hleft = h;\n        tb[row + k] = t | src;\n      }\n      let tmp = Hp;\n      Hp = Hc;\n      Hc = tmp;\n      tmp = Fp;\n      Fp = Fc;\n      Fc = tmp;\n    }\n    let best = NEG, endK = -1;\n    for (let k = 0; k < bw; k++) {\n      const j = n + k + dLo;\n      if (j < 0 || j > m) continue;\n      if (Hp[k] > best) {\n        best = Hp[k];\n        endK = k;\n      }\n    }\n    return { tb, bw, score: best, endK };\n  }\n  function traceback(tb, bw, n, diag0, W, endK) {\n    if (endK < 0) return null;\n    const dLo = diag0 - W;\n    let i = n, k = endK, state = 0;\n    const ops = [];\n    let guard = 0;\n    while (i > 0 || state !== 0) {\n      if (guard++ > 1e5) return null;\n      const t = tb[i * bw + k];\n      if (state === 0) {\n        const src = t & 3;\n        if (src === 3) break;\n        if (src === 0) {\n          ops.push(\"M\");\n          i--;\n          continue;\n        }\n        state = src;\n        continue;\n      }\n      if (state === 1) {\n        ops.push(\"D\");\n        state = t & 4 ? 1 : 0;\n        k--;\n        continue;\n      }\n      ops.push(\"I\");\n      state = t & 8 ? 2 : 0;\n      i--;\n      k++;\n    }\n    const refEnd = n + endK + dLo;\n    ops.reverse();\n    let refLen = 0;\n    for (const o of ops) if (o !== \"I\") refLen++;\n    return { refStart: refEnd - refLen, refEnd, ops: ops.join(\"\") };\n  }\n  function ungappedAlign(readCodes, refCodes, diag0) {\n    const n = readCodes.length, m = refCodes.length;\n    if (diag0 < 0 || diag0 + n > m) return null;\n    const lim = Math.max(3, Math.floor(n * 0.02));\n    let mm = 0;\n    for (let i = 0; i < n; i++) {\n      const a = readCodes[i], b = refCodes[diag0 + i];\n      if (a !== b && a !== 4) {\n        if (++mm > lim) return null;\n      }\n    }\n    return { refStart: diag0, refEnd: diag0 + n, ops: \"M\".repeat(n), score: 0, fast: true };\n  }\n\n  // src/workers/align-worker.js\n  var cache = { ref: null };\n  self.onmessage = (ev) => {\n    const { id, ref, cut, scoring, W, maxW, seqs, mode, gpuMaxW } = ev.data;\n    if (cache.ref !== ref) cache = { ref, codes: encode(ref), idx: kmerIndex(ref, 10) };\n    const go = makeGapOpen(ref.length, scoring, cut);\n    const out = new Array(seqs.length);\n    for (let i = 0; i < seqs.length; i++) {\n      const s = seqs[i];\n      const pl = placeRead(s, cache.idx, 10, W, maxW);\n      if (!pl || pl.hits < 3) {\n        out[i] = null;\n        continue;\n      }\n      const c = encode(s);\n      if (pl.W === W) {\n        const fast = ungappedAlign(c, cache.codes, pl.diag);\n        if (fast) {\n          out[i] = { refStart: fast.refStart, refEnd: fast.refEnd, ops: fast.ops };\n          continue;\n        }\n      }\n      if (mode === \"fast\" && pl.W <= gpuMaxW) {\n        out[i] = { need: true, diag: pl.diag, W: pl.W };\n        continue;\n      }\n      const f = alignFill(c, cache.codes, go, pl.diag, pl.W, scoring, pl.W > W);\n      const a = traceback(f.tb, f.bw, c.length, pl.diag, pl.W, f.endK);\n      out[i] = a ? { refStart: a.refStart, refEnd: a.refEnd, ops: a.ops } : null;\n      if ((i & 255) === 0) self.postMessage({ id, type: \"progress\", done: i });\n    }\n    self.postMessage({ id, type: \"done\", out });\n  };\n})();\n"};
(() => {
  // src/core/seq.js
  var CODE = new Uint8Array(256).fill(4);
  for (const [ch, v] of [["A", 0], ["C", 1], ["G", 2], ["T", 3], ["a", 0], ["c", 1], ["g", 2], ["t", 3], ["U", 3], ["u", 3]]) CODE[ch.charCodeAt(0)] = v;
  function encode(s) {
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = CODE[s.charCodeAt(i)];
    return out;
  }
  var COMP = { A: "T", C: "G", G: "C", T: "A", N: "N", a: "t", c: "g", g: "c", t: "a", n: "n" };
  function revComp(s) {
    let o = "";
    for (let i = s.length - 1; i >= 0; i--) o += COMP[s[i]] || "N";
    return o;
  }
  function cleanSeq(text) {
    return (text || "").split(/\r?\n/).filter((l) => !l.startsWith(">")).join("").toUpperCase().replace(/U/g, "T").replace(/[^ACGTN]/g, "");
  }
  function parseFastaText(text, defaultName = "amplicon") {
    const t = (text || "").trim();
    if (!t) return [];
    if (!t.startsWith(">")) return [{ name: defaultName, seq: cleanSeq(t) }];
    const recs = [];
    for (const block of t.split(/^>/m).filter(Boolean)) {
      const nl = block.indexOf("\n");
      const name = (nl < 0 ? block : block.slice(0, nl)).trim() || defaultName;
      const seq = cleanSeq(nl < 0 ? "" : block.slice(nl + 1));
      if (seq) recs.push({ name, seq });
    }
    return recs;
  }
  function kmerIndex(seq, k) {
    const idx = /* @__PURE__ */ new Map();
    for (let i = 0; i + k <= seq.length; i++) {
      const km = seq.substr(i, k);
      if (km.includes("N")) continue;
      let a = idx.get(km);
      if (!a) idx.set(km, a = []);
      a.push(i);
    }
    return idx;
  }
  function estimateDiagonal(read, index, k, step = 3) {
    const offs = [];
    for (let i = 0; i + k <= read.length; i += step) {
      const p = index.get(read.substr(i, k));
      if (p && p.length === 1) offs.push(p[0] - i);
    }
    if (!offs.length) return null;
    offs.sort((a, b) => a - b);
    return { hits: offs.length, diag: offs[offs.length >> 1] };
  }
  function guidesNear(ref, cut, maxDist = 3) {
    const out = [];
    const re = /(?=([ACGT]{21}GG))/g;
    let m;
    while (m = re.exec(ref)) {
      const c = m.index + 17;
      if (Math.abs(c - cut) <= maxDist) out.push({ strand: "+", protospacer: ref.substr(m.index, 20), pam: ref.substr(m.index + 20, 3), cut: c });
      re.lastIndex = m.index + 1;
    }
    const re2 = /(?=(CC[ACGT]{21}))/g;
    while (m = re2.exec(ref)) {
      const c = m.index + 6;
      if (Math.abs(c - cut) <= maxDist) {
        const site = revComp(ref.substr(m.index, 23));
        out.push({ strand: "-", protospacer: site.slice(0, 20), pam: site.slice(20), cut: c });
      }
      re2.lastIndex = m.index + 1;
    }
    return out.sort((a, b) => Math.abs(a.cut - cut) - Math.abs(b.cut - cut));
  }
  function locateGuide(ref, guideRaw, cutOffset2 = 3) {
    const g = cleanSeq(guideRaw);
    if (g.length < 15) return null;
    const L = g.length, rcg = revComp(g);
    const cands = [];
    const ngg = (p) => p.length === 3 && p[1] === "G" && p[2] === "G";
    let i = ref.indexOf(g);
    if (i >= 0) {
      cands.push({ strand: "+", start: i, cut: i + L - cutOffset2, pam: ref.substr(i + L, 3), protospacer: g, flipped: false });
      cands.push({ strand: "-", start: i, cut: i + cutOffset2, pam: revComp(ref.substr(Math.max(0, i - 3), 3)), protospacer: rcg, flipped: true });
    }
    i = ref.indexOf(rcg);
    if (i >= 0) {
      cands.push({ strand: "-", start: i, cut: i + cutOffset2, pam: revComp(ref.substr(Math.max(0, i - 3), 3)), protospacer: g, flipped: false });
      cands.push({ strand: "+", start: i, cut: i + L - cutOffset2, pam: ref.substr(i + L, 3), protospacer: rcg, flipped: true });
    }
    if (!cands.length) return null;
    for (const c of cands) c.pamOk = ngg(c.pam);
    const pick = cands.find((c) => c.pamOk && !c.flipped) || cands.find((c) => c.pamOk) || cands.find((c) => !c.flipped);
    return { ...pick, guide: g };
  }

  // src/core/ab1.js
  function parseAB1(buf, name = "trace") {
    const dv = new DataView(buf);
    const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== "ABIF") throw new Error(`${name} is not an ABIF (.ab1) file`);
    const nEntries = dv.getInt32(18);
    const dirOff = dv.getInt32(26);
    const tags = {};
    for (let i = 0; i < nEntries; i++) {
      const o = dirOff + i * 28;
      const tag = String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3)) + dv.getInt32(o + 4);
      const elemType = dv.getInt16(o + 8), elemSize = dv.getInt16(o + 10), num2 = dv.getInt32(o + 12), size2 = dv.getInt32(o + 16);
      const dataOff = size2 <= 4 ? o + 20 : dv.getInt32(o + 20);
      tags[tag] = { elemType, elemSize, num: num2, size: size2, dataOff };
    }
    const str = (t) => {
      const e = tags[t];
      if (!e) return null;
      let s = "";
      for (let i = 0; i < e.size; i++) s += String.fromCharCode(dv.getUint8(e.dataOff + i));
      return s;
    };
    const shorts = (t) => {
      const e = tags[t];
      if (!e) return null;
      const a = new Int16Array(e.num);
      for (let i = 0; i < e.num; i++) a[i] = dv.getInt16(e.dataOff + 2 * i);
      return a;
    };
    const bytes = (t) => {
      const e = tags[t];
      if (!e) return null;
      return new Uint8Array(buf.slice(e.dataOff, e.dataOff + e.size));
    };
    const order = (str("FWO_1") || "GATC").slice(0, 4);
    const traces = {};
    for (let c = 0; c < 4; c++) traces[order[c]] = shorts("DATA" + (9 + c)) || shorts("DATA" + (1 + c));
    let calls = str("PBAS2") || str("PBAS1") || "";
    calls = calls.replace(/[^A-Za-z]/g, "").toUpperCase();
    const ploc = shorts("PLOC2") || shorts("PLOC1");
    let qual = bytes("PCON2") || bytes("PCON1");
    if (!qual || qual.length !== calls.length) qual = new Uint8Array(calls.length).fill(20);
    const sample = (str("SMPL1") || "").replace(/^[\x00-\x1f]/, "");
    return { name, sample, calls, peaks: Array.from(ploc || []), qual: Array.from(qual), traces, length: traces.A ? traces.A.length : 0 };
  }
  function revCompTrace(t) {
    const L = t.length;
    const rev = (a) => {
      const o = new Int16Array(a.length);
      for (let i = 0; i < a.length; i++) o[i] = a[a.length - 1 - i];
      return o;
    };
    return {
      ...t,
      calls: revComp(t.calls),
      peaks: t.peaks.map((p) => L - 1 - p).reverse(),
      qual: [...t.qual].reverse(),
      traces: { A: rev(t.traces.T), C: rev(t.traces.G), G: rev(t.traces.C), T: rev(t.traces.A) },
      reversed: !t.reversed
    };
  }
  function goodRegion(qual, cutoff = 20) {
    let best = 0, cur = 0, bs = 0, be = 0, s = 0;
    for (let i = 0; i < qual.length; i++) {
      cur += qual[i] - cutoff;
      if (cur < 0) {
        cur = 0;
        s = i + 1;
      } else if (cur > best) {
        best = cur;
        bs = s;
        be = i + 1;
      }
    }
    return [bs, be];
  }

  // src/core/align.js
  var NEG = -1e8;
  var DEFAULT_SCORING = { match: 5, mismatch: -4, gapOpen: 18, gapExtend: 2, cutBonus: 4 };
  function makeGapOpen(m, scoring, cut) {
    const go = new Int32Array(m + 1).fill(scoring.gapOpen);
    const cuts = cut == null ? [] : Array.isArray(cut) ? cut : [cut];
    for (const c of cuts) if (c >= 0 && c <= m) go[c] = Math.max(0, scoring.gapOpen - scoring.cutBonus);
    return go;
  }
  function alignFill(read, ref, go, diag0, W, sc, longDel = false) {
    const n = read.length, m = ref.length, bw = 2 * W + 1;
    const dLo = diag0 - W;
    const tb = new Uint8Array((n + 1) * bw);
    let Hp = new Int32Array(bw), Fp = new Int32Array(bw), Hc = new Int32Array(bw), Fc = new Int32Array(bw);
    const ext = sc.gapExtend, ma = sc.match, mm = sc.mismatch;
    const dext = longDel ? 0 : ext;
    for (let k = 0; k < bw; k++) {
      const j = k + dLo;
      if (j >= 0 && j <= m) {
        Hp[k] = 0;
        tb[k] = 3;
      } else Hp[k] = NEG;
      Fp[k] = NEG;
    }
    for (let i = 1; i <= n; i++) {
      const rb = read[i - 1];
      let Ecur = NEG, Hleft = NEG;
      const row = i * bw;
      for (let k = 0; k < bw; k++) {
        const j = i + k + dLo;
        if (j < 0 || j > m) {
          Hc[k] = NEG;
          Fc[k] = NEG;
          Hleft = NEG;
          Ecur = NEG;
          continue;
        }
        let t = 0;
        let e = NEG;
        if (j >= 1 && k >= 1) {
          const eOpen = Hleft - go[j - 1] - dext;
          const eExt = Ecur - dext;
          if (eExt > eOpen) {
            e = eExt;
            t |= 4;
          } else e = eOpen;
        }
        let f = NEG;
        if (k + 1 < bw) {
          const fOpen = Hp[k + 1] - go[j] - ext;
          const fExt = Fp[k + 1] - ext;
          if (fExt > fOpen) {
            f = fExt;
            t |= 8;
          } else f = fOpen;
        }
        let h = NEG, src = 0;
        if (j >= 1) {
          const hd = Hp[k];
          if (hd > NEG) h = hd + (rb === 4 || ref[j - 1] === 4 ? -1 : rb === ref[j - 1] ? ma : mm);
        }
        if (e > h) {
          h = e;
          src = 1;
        }
        if (f > h) {
          h = f;
          src = 2;
        }
        if (h < NEG) h = NEG;
        if (e < NEG) e = NEG;
        if (f < NEG) f = NEG;
        Hc[k] = h;
        Fc[k] = f;
        Ecur = e;
        Hleft = h;
        tb[row + k] = t | src;
      }
      let tmp = Hp;
      Hp = Hc;
      Hc = tmp;
      tmp = Fp;
      Fp = Fc;
      Fc = tmp;
    }
    let best = NEG, endK = -1;
    for (let k = 0; k < bw; k++) {
      const j = n + k + dLo;
      if (j < 0 || j > m) continue;
      if (Hp[k] > best) {
        best = Hp[k];
        endK = k;
      }
    }
    return { tb, bw, score: best, endK };
  }
  function traceback(tb, bw, n, diag0, W, endK) {
    if (endK < 0) return null;
    const dLo = diag0 - W;
    let i = n, k = endK, state2 = 0;
    const ops = [];
    let guard = 0;
    while (i > 0 || state2 !== 0) {
      if (guard++ > 1e5) return null;
      const t = tb[i * bw + k];
      if (state2 === 0) {
        const src = t & 3;
        if (src === 3) break;
        if (src === 0) {
          ops.push("M");
          i--;
          continue;
        }
        state2 = src;
        continue;
      }
      if (state2 === 1) {
        ops.push("D");
        state2 = t & 4 ? 1 : 0;
        k--;
        continue;
      }
      ops.push("I");
      state2 = t & 8 ? 2 : 0;
      i--;
      k++;
    }
    const refEnd = n + endK + dLo;
    ops.reverse();
    let refLen = 0;
    for (const o of ops) if (o !== "I") refLen++;
    return { refStart: refEnd - refLen, refEnd, ops: ops.join("") };
  }
  function alignmentEvents(readStr, refStr, aln) {
    const dels = [], ins = [], subs = [];
    let i = 0, j = aln.refStart, p = 0;
    const ops = aln.ops;
    while (p < ops.length) {
      const o = ops[p];
      if (o === "M") {
        if (readStr[i] !== refStr[j] && readStr[i] !== "N") subs.push(j);
        i++;
        j++;
        p++;
      } else if (o === "D") {
        let L = 0;
        const s = j;
        while (p < ops.length && ops[p] === "D") {
          L++;
          j++;
          p++;
        }
        dels.push({ pos: s, len: L });
      } else {
        let L = 0;
        const s = i;
        while (p < ops.length && ops[p] === "I") {
          L++;
          i++;
          p++;
        }
        ins.push({ pos: j, len: L, seq: readStr.substr(s, L) });
      }
    }
    return { dels, ins, subs };
  }

  // src/core/sanger.js
  var B = { A: 0, C: 1, G: 2, T: 3 };
  function peakProportions(t) {
    const out = [];
    for (let k = 0; k < t.peaks.length; k++) {
      const p = t.peaks[k];
      const v = [t.traces.A[p] || 0, t.traces.C[p] || 0, t.traces.G[p] || 0, t.traces.T[p] || 0].map((x) => Math.max(0, x));
      const s = v[0] + v[1] + v[2] + v[3];
      out.push(s > 0 ? v.map((x) => x / s) : [0.25, 0.25, 0.25, 0.25]);
    }
    return out;
  }
  function countHits(seq, idx, k) {
    let h = 0;
    for (let i = 0; i + k <= seq.length; i += 3) if (idx.has(seq.substr(i, k))) h++;
    return h;
  }
  function orientTrace(t, ref) {
    const [gs, ge] = goodRegion(t.qual);
    const calls = t.calls.slice(gs, ge);
    const f = countHits(calls, kmerIndex(ref, 12), 12);
    const r = countHits(calls, kmerIndex(revComp(ref), 12), 12);
    if (Math.max(f, r) < 3) return { trace: t, matched: false };
    return { trace: r > f ? revCompTrace(t) : t, matched: true, reversed: r > f };
  }
  function alignCalls(calls, a, b, ref, refCodes, idx, cut, W = 120) {
    const d0 = estimateDiagonal(calls.slice(a, b), idx, 10, 2);
    if (!d0) return null;
    const off0 = d0.diag - a;
    a = Math.max(a, -off0 - 3);
    b = Math.min(b, ref.length - off0 + 3);
    const read = calls.slice(a, b);
    if (read.length < 25) return null;
    const d = estimateDiagonal(read, idx, 10, 2);
    if (!d) return null;
    const go = makeGapOpen(ref.length, DEFAULT_SCORING, cut);
    const codes = encode(read);
    const f = alignFill(codes, refCodes, go, d.diag, W, DEFAULT_SCORING);
    const aln = traceback(f.tb, f.bw, codes.length, d.diag, W, f.endK);
    return aln ? { aln, start: a, read } : null;
  }
  function refToTraceMap(al, m) {
    const map = new Int32Array(m).fill(-1);
    let i = al.start, j = al.aln.refStart;
    for (const o of al.aln.ops) {
      if (o === "M") {
        map[j] = i;
        i++;
        j++;
      } else if (o === "D") j++;
      else i++;
    }
    return map;
  }
  function nnls(AtA, Atb, n, maxIter = 500) {
    const x = new Float64Array(n), P = new Array(n).fill(false);
    const w = () => {
      const g = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        let s = Atb[i];
        for (let j = 0; j < n; j++) s -= AtA[i * n + j] * x[j];
        g[i] = s;
      }
      return g;
    };
    const solveP = () => {
      const idx = [];
      for (let i = 0; i < n; i++) if (P[i]) idx.push(i);
      const k = idx.length;
      const M = new Float64Array(k * k), v = new Float64Array(k);
      for (let a = 0; a < k; a++) {
        v[a] = Atb[idx[a]];
        for (let b = 0; b < k; b++) M[a * k + b] = AtA[idx[a] * n + idx[b]];
        M[a * k + a] += 1e-10;
      }
      for (let c = 0; c < k; c++) {
        let piv = c;
        for (let r = c + 1; r < k; r++) if (Math.abs(M[r * k + c]) > Math.abs(M[piv * k + c])) piv = r;
        if (piv !== c) {
          for (let t = 0; t < k; t++) {
            const tmp = M[c * k + t];
            M[c * k + t] = M[piv * k + t];
            M[piv * k + t] = tmp;
          }
          const tv = v[c];
          v[c] = v[piv];
          v[piv] = tv;
        }
        const d = M[c * k + c] || 1e-12;
        for (let r = c + 1; r < k; r++) {
          const f = M[r * k + c] / d;
          if (!f) continue;
          for (let t = c; t < k; t++) M[r * k + t] -= f * M[c * k + t];
          v[r] -= f * v[c];
        }
      }
      const z = new Float64Array(k);
      for (let r = k - 1; r >= 0; r--) {
        let s = v[r];
        for (let t = r + 1; t < k; t++) s -= M[r * k + t] * z[t];
        z[r] = s / (M[r * k + r] || 1e-12);
      }
      const full = new Float64Array(n);
      idx.forEach((ii, a) => {
        full[ii] = z[a];
      });
      return full;
    };
    for (let it = 0; it < maxIter; it++) {
      const g = w();
      let jm = -1, gm = 1e-10;
      for (let i = 0; i < n; i++) if (!P[i] && g[i] > gm) {
        gm = g[i];
        jm = i;
      }
      if (jm < 0) break;
      P[jm] = true;
      for (let inner = 0; inner < 100; inner++) {
        const z = solveP();
        let ok = true;
        for (let i = 0; i < n; i++) if (P[i] && z[i] <= 0) ok = false;
        if (ok) {
          x.set(z);
          break;
        }
        let alpha = Infinity;
        for (let i = 0; i < n; i++) if (P[i] && z[i] <= 0) {
          const a = x[i] / (x[i] - z[i]);
          if (a < alpha) alpha = a;
        }
        for (let i = 0; i < n; i++) {
          x[i] += alpha * (z[i] - x[i]);
          if (P[i] && x[i] <= 1e-12) {
            P[i] = false;
            x[i] = 0;
          }
        }
      }
    }
    return x;
  }
  function analyzeTrace(sampleRaw, ref, cut, opts = {}) {
    const maxDel = opts.maxDel ?? 30, maxIns = opts.maxIns ?? 10;
    const m = ref.length;
    const refCodes = encode(ref);
    const idx = kmerIndex(ref, 10);
    const o = orientTrace(sampleRaw, ref);
    if (!o.matched) return { name: sampleRaw.name, error: "This trace does not match the reference sequence." };
    const t = o.trace;
    const [gs, ge] = goodRegion(t.qual);
    const props = peakProportions(t);
    const dAll = estimateDiagonal(t.calls.slice(gs, ge), idx, 10, 2);
    if (!dAll) return { name: t.name, error: "Could not place the trace on the reference." };
    const approxCut = cut - dAll.diag + gs;
    if (approxCut < gs + 20) return { name: t.name, error: "The trace starts too close to (or after) the cut site; at least ~30 good bases are needed before the cut." };
    const up = alignCalls(t.calls, gs, Math.min(ge, approxCut - 3), ref, refCodes, idx, cut);
    if (!up) return { name: t.name, error: "Could not align the region before the cut." };
    const upMap = refToTraceMap(up, m);
    let lastJ = -1;
    for (let j = cut - 1; j >= 0; j--) if (upMap[j] >= 0) {
      lastJ = j;
      break;
    }
    if (lastJ < 0) return { name: t.name, error: "Cut site not covered by the trace." };
    const traceCut = upMap[lastJ] + (cut - lastJ);
    let ctrlProps = null, ctrlInfo = null;
    if (opts.control) {
      const oc = orientTrace(opts.control, ref);
      if (oc.matched) {
        const ct = oc.trace;
        const [cs, ce] = goodRegion(ct.qual);
        const ca = alignCalls(ct.calls, cs, ce, ref, refCodes, idx, cut, 60);
        if (ca) {
          const cmap = refToTraceMap(ca, m);
          const cp = peakProportions(ct);
          ctrlProps = new Array(m).fill(null);
          for (let j = 0; j < m; j++) if (cmap[j] >= 0) ctrlProps[j] = cp[cmap[j]];
          ctrlInfo = { name: ct.name, trace: ct, map: cmap };
        }
      }
    }
    const expected = (j) => {
      if (j < 0 || j >= m) return null;
      if (ctrlProps && ctrlProps[j]) return ctrlProps[j];
      const b = B[ref[j]];
      if (b === void 0) return null;
      const v = [0, 0, 0, 0];
      v[b] = 1;
      return v;
    };
    const kStart = traceCut + maxIns + 5;
    const kEnd = Math.min(ge, props.length, traceCut + (m - cut) - maxDel - 1, kStart + 300);
    const shifts = [];
    for (let s = -maxDel; s <= maxIns; s++) shifts.push(s);
    const n = shifts.length;
    let result = { name: t.name, sample: t.sample, reversed: !!o.reversed, traceCut, cut, goodStart: gs, goodEnd: ge };
    if (kEnd - kStart < 40) {
      result.warning = "Not enough clean sequence after the cut site to estimate indel frequencies.";
    } else {
      const AtA = new Float64Array(n * n), Atb = new Float64Array(n);
      const cols = shifts.map(() => []);
      const bvec = [];
      for (let k = kStart; k < kEnd; k++) {
        const exps = shifts.map((s) => expected(cut + (k - traceCut) - s));
        if (exps.some((e) => !e)) continue;
        for (let b = 0; b < 4; b++) {
          bvec.push(props[k][b]);
          for (let a = 0; a < n; a++) cols[a].push(exps[a][b]);
        }
      }
      for (let a = 0; a < n; a++) {
        for (let c = a; c < n; c++) {
          let s2 = 0;
          const A = cols[a], C = cols[c];
          for (let r = 0; r < A.length; r++) s2 += A[r] * C[r];
          AtA[a * n + c] = AtA[c * n + a] = s2;
        }
        let s = 0;
        for (let r = 0; r < bvec.length; r++) s += cols[a][r] * bvec[r];
        Atb[a] = s;
      }
      const x = nnls(AtA, Atb, n);
      let ssr = 0, sst = 0;
      const mean = bvec.reduce((p, q) => p + q, 0) / bvec.length;
      for (let r = 0; r < bvec.length; r++) {
        let f = 0;
        for (let a = 0; a < n; a++) f += cols[a][r] * x[a];
        ssr += (bvec[r] - f) ** 2;
        sst += (bvec[r] - mean) ** 2;
      }
      const total = x.reduce((p, q) => p + q, 0) || 1;
      const comp = shifts.map((s, a) => ({ size: s, pct: 100 * x[a] / total })).filter((c) => c.pct > 0.05);
      const wt = comp.find((c) => c.size === 0);
      const edited = 100 - (wt ? wt.pct : 0);
      const fs = comp.filter((c) => c.size !== 0 && Math.abs(c.size) % 3 !== 0).reduce((p, c) => p + c.pct, 0);
      const inf = comp.filter((c) => c.size !== 0 && Math.abs(c.size) % 3 === 0).reduce((p, c) => p + c.pct, 0);
      result = { ...result, composition: comp, editing: edited, frameshift: fs, inframe: inf, r2: 1 - ssr / (sst || 1), window: [kStart, kEnd] };
      const top = [...comp].sort((p, q) => q.pct - p.pct)[0];
      if (top && top.pct >= 85) result.clonal = top;
    }
    const aberrant = [];
    for (let k = gs; k < ge && k < props.length; k++) {
      const j = k < traceCut ? (() => {
        for (let jj = 0; jj < m; jj++) if (upMap[jj] === k) return jj;
        return -1;
      })() : cut + (k - traceCut);
      if (j < 0 || j >= m) continue;
      const b = B[ref[j]];
      if (b === void 0) continue;
      aberrant.push({ k, j, v: 1 - props[k][b] });
    }
    result.aberrant = aberrant;
    const pre = aberrant.filter((p) => p.k < traceCut - 5).map((p) => p.v);
    result.noise = pre.length ? 100 * pre.reduce((p, q) => p + q, 0) / pre.length : null;
    const lo = Math.max(gs, traceCut - 60), hi = Math.min(ge, traceCut + 120);
    const direct = alignCalls(t.calls, lo, hi, ref, refCodes, idx, cut);
    if (direct) {
      const ev = alignmentEvents(direct.read, ref, direct.aln);
      const near = (p) => Math.abs(p - cut) <= 15;
      result.direct = {
        dels: ev.dels.filter((d) => near(d.pos) || near(d.pos + d.len)).map((d) => ({ ...d, seq: ref.substr(d.pos, d.len) })),
        ins: ev.ins.filter((s) => near(s.pos))
      };
      result.directAln = direct;
    }
    result.trace = t;
    result.upMap = upMap;
    result.control = ctrlInfo;
    return result;
  }
  function findCutFromTraces(traces, ref) {
    const refCodes = encode(ref), idx = kmerIndex(ref, 10);
    const votes = /* @__PURE__ */ new Map();
    for (const raw of traces) {
      const o = orientTrace(raw, ref);
      if (!o.matched) continue;
      const t = o.trace;
      const [gs, ge] = goodRegion(t.qual);
      const al = alignCalls(t.calls, gs, ge, ref, refCodes, idx, null);
      if (!al) continue;
      const ev = alignmentEvents(al.read, ref, al.aln);
      const inner = (p) => p > al.aln.refStart + 15 && p < al.aln.refEnd - 15;
      for (const d of ev.dels) if (inner(d.pos)) for (let b = d.pos; b <= d.pos + d.len; b++) votes.set(b, (votes.get(b) || 0) + 1);
      for (const s of ev.ins) if (inner(s.pos)) votes.set(s.pos, (votes.get(s.pos) || 0) + 1);
    }
    let best = null, bv = 0;
    for (const [b, v] of votes) if (v > bv) {
      bv = v;
      best = b;
    }
    return bv >= 1 ? { cut: best, support: bv } : null;
  }

  // src/gpu/gpu-align.js
  var WGSL = (
    /* wgsl */
    `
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
`
  );
  function pack4(codes) {
    const words = new Uint32Array(Math.ceil(codes.length / 4) || 1);
    for (let i = 0; i < codes.length; i++) words[i >> 2] |= codes[i] << (i & 3) * 8;
    return words;
  }
  var GpuAligner = class _GpuAligner {
    static async create(gpuObj) {
      const gpu = gpuObj || typeof navigator !== "undefined" && navigator.gpu;
      if (!gpu) return null;
      let adapter = await gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) return null;
      const want = 256 << 20;
      let device;
      try {
        device = await adapter.requestDevice({
          requiredLimits: {
            maxStorageBufferBindingSize: Math.min(adapter.limits.maxStorageBufferBindingSize, want),
            maxBufferSize: Math.min(adapter.limits.maxBufferSize, want)
          }
        });
      } catch (e) {
        device = await adapter.requestDevice();
      }
      const g = new _GpuAligner();
      g.device = device;
      g.info = adapter.info || {};
      g.name = [g.info.vendor, g.info.architecture, g.info.description].filter(Boolean).join(" ") || "WebGPU device";
      g.maxBuf = Math.min(device.limits.maxStorageBufferBindingSize, 256 << 20);
      device.pushErrorScope("validation");
      const module = device.createShaderModule({ code: WGSL });
      g.pipeline = device.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
      const err = await device.popErrorScope();
      if (err) {
        console.warn("CRISPRscope GPU disabled:", err.message);
        device.destroy();
        return null;
      }
      g.verified = false;
      return g;
    }
    /**
     * Align a batch. reads: [{codes: Uint8Array, diag0}], ref: Uint8Array, go: Int32Array.
     * Returns [{refStart, refEnd, ops, score}] (null where alignment failed).
     */
    async alignAll(reads, ref, go, W, sc, onProgress) {
      const dev = this.device;
      const Wof = (rd) => rd.W || W;
      if (reads.some((rd) => Wof(rd) > 127)) throw new Error("GPU band limited to 127");
      const out = new Array(reads.length).fill(null);
      const refBuf = this._buf(pack4(ref), GPUBufferUsage.STORAGE);
      const goBuf = this._buf(go, GPUBufferUsage.STORAGE);
      const params = new ArrayBuffer(32);
      const pv = new DataView(params);
      let i0 = 0;
      while (i0 < reads.length) {
        let words = 0, i1 = i0, readLen = 0;
        while (i1 < reads.length) {
          const w = Math.ceil((reads[i1].codes.length + 1) * (2 * Wof(reads[i1]) + 1) / 4);
          if ((words + w) * 4 > this.maxBuf && i1 > i0) break;
          words += w;
          readLen += reads[i1].codes.length;
          i1++;
          if (i1 - i0 >= 16384) break;
        }
        const nb = i1 - i0;
        const meta = new Int32Array(nb * 5);
        const allCodes = new Uint8Array(readLen + 4 * nb);
        let off = 0, tbo = 0;
        for (let r = 0; r < nb; r++) {
          const rd = reads[i0 + r];
          allCodes.set(rd.codes, off);
          meta[r * 5] = off;
          meta[r * 5 + 1] = rd.codes.length;
          meta[r * 5 + 2] = rd.diag0;
          meta[r * 5 + 3] = tbo;
          meta[r * 5 + 4] = Wof(rd);
          off += rd.codes.length;
          tbo += Math.ceil((rd.codes.length + 1) * (2 * Wof(rd) + 1) / 4);
        }
        pv.setUint32(0, ref.length, true);
        pv.setUint32(4, W, true);
        pv.setUint32(8, nb, true);
        pv.setInt32(12, sc.match, true);
        pv.setInt32(16, sc.mismatch, true);
        pv.setInt32(20, sc.gapExtend, true);
        pv.setUint32(24, W, true);
        const pBuf = this._buf(new Uint8Array(params), GPUBufferUsage.UNIFORM);
        const rBuf = this._buf(pack4(allCodes.subarray(0, off)), GPUBufferUsage.STORAGE);
        const mBuf = this._buf(meta, GPUBufferUsage.STORAGE);
        const tbBuf = dev.createBuffer({ size: Math.max(16, tbo * 4), usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
        const oBuf = dev.createBuffer({ size: nb * 8, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
        const bg = dev.createBindGroup({
          layout: this.pipeline.getBindGroupLayout(0),
          entries: [pBuf, refBuf, goBuf, rBuf, mBuf, tbBuf, oBuf].map((b, i) => ({ binding: i, resource: { buffer: b } }))
        });
        const tbRead = dev.createBuffer({ size: Math.max(16, tbo * 4), usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        const oRead = dev.createBuffer({ size: nb * 8, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        const enc = dev.createCommandEncoder();
        const pass = enc.beginComputePass();
        pass.setPipeline(this.pipeline);
        pass.setBindGroup(0, bg);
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
        tbRead.unmap();
        oRead.unmap();
        [pBuf, rBuf, mBuf, tbBuf, oBuf, tbRead, oRead].forEach((b) => b.destroy());
        i0 = i1;
        onProgress && onProgress(i0, reads.length);
      }
      refBuf.destroy();
      goBuf.destroy();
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
      const size2 = Math.max(16, Math.ceil(arr.byteLength / 4) * 4);
      const b = this.device.createBuffer({ size: size2, usage: usage | GPUBufferUsage.COPY_DST, mappedAtCreation: true });
      new Uint8Array(b.getMappedRange()).set(new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength));
      b.unmap();
      return b;
    }
  };

  // src/core/ngs.js
  function indelProfile(results, refStr) {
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
  function detectCut(prof) {
    let best = -1, bi = -1;
    for (let i = 0; i < prof.length; i++) if (prof[i] > best) {
      best = prof[i];
      bi = i;
    }
    return bi;
  }
  function alignmentLooksReal(read, refStr, a) {
    let i = 0, j = a.refStart, match = 0, cols = 0;
    for (const o of a.ops) {
      if (o === "M") {
        if (read[i] === refStr[j]) match++;
        cols++;
        i++;
        j++;
      } else if (o === "D") j++;
      else i++;
    }
    return cols >= 40 && match / cols >= 0.85;
  }
  function alleleView(read, refStr, aln, lo, hi) {
    let rA = "", qA = "";
    let i = 0, j = aln.refStart;
    for (const o of aln.ops) {
      if (o === "M") {
        if (j >= lo && j < hi) {
          rA += refStr[j];
          qA += read[i];
        }
        i++;
        j++;
      } else if (o === "D") {
        if (j >= lo && j < hi) {
          rA += refStr[j];
          qA += "-";
        }
        j++;
      } else {
        if (j > lo && j <= hi) {
          rA += "-";
          qA += read[i];
        }
        i++;
      }
    }
    return { ref: rA, read: qA };
  }
  function quantify(results, refStr, cut, opts = {}) {
    const w = opts.window ?? 3;
    const others = (opts.otherCuts || []).filter((c) => c !== cut);
    {
      const cov2 = [0, 0, 0];
      for (const r of results) if (r.aln && r.src && r.aln.refStart <= cut - w - 10 && r.aln.refEnd >= cut + w + 10) cov2[r.src] += r.count;
      const keep = cov2[1] >= cov2[2] ? 1 : 2;
      results = results.filter((r) => !r.src || r.src === keep);
    }
    const endMargin = opts.endMargin ?? 8;
    const flank = opts.flank ?? 25;
    const m = refStr.length;
    const wLo = cut - w, wHi = cut + w;
    const cov = new Float64Array(m), delF = new Float64Array(m), insF = new Float64Array(m + 1), subF = new Float64Array(m);
    const sizeHist = /* @__PURE__ */ new Map();
    const alleles = /* @__PURE__ */ new Map();
    const S = { reads: 0, notCovering: 0, unaligned: 0, unmodified: 0, modified: 0, frameshift: 0, inframe: 0, delOnly: 0, insOnly: 0, mixed: 0, subOnly: 0 };
    for (const r of results) {
      const c = r.count;
      if (!r.aln) {
        S.unaligned += c;
        continue;
      }
      const a = r.aln;
      if (!alignmentLooksReal(r.read, refStr, a)) {
        S.unaligned += c;
        continue;
      }
      if (a.refStart > wLo - 10 || a.refEnd < wHi + 10) {
        S.notCovering += c;
        continue;
      }
      S.reads += c;
      for (let j = a.refStart; j < a.refEnd; j++) cov[j] += c;
      const ev = alignmentEvents(r.read, refStr, a);
      const inner = (p) => p >= a.refStart + endMargin && p <= a.refEnd - endMargin;
      const dels = ev.dels.filter((d) => inner(d.pos) && inner(d.pos + d.len));
      const ins = ev.ins.filter((s) => inner(s.pos));
      for (const d of dels) for (let j = d.pos; j < d.pos + d.len; j++) delF[j] += c;
      for (const s of ins) insF[s.pos] += c;
      for (const p of ev.subs) subF[p] += c;
      const wd = dels.filter((d) => d.pos <= wHi && d.pos + d.len >= wLo || others.some((o) => joinsSites([d], Math.min(cut, o), Math.max(cut, o))));
      const wi = ins.filter((s) => s.pos >= wLo && s.pos <= wHi);
      if (!wd.length && !wi.length) {
        S.unmodified += c;
        if (ev.subs.some((p) => p >= wLo && p < wHi)) S.subOnly += c;
        const key2 = "WT";
        const al2 = alleles.get(key2) || { key: key2, count: 0, type: "Unmodified", net: 0, view: null, read: r.read };
        al2.count += c;
        alleles.set(key2, al2);
        continue;
      }
      S.modified += c;
      const net = wi.reduce((s, x) => s + x.len, 0) - wd.reduce((s, x) => s + x.len, 0);
      if (net % 3 !== 0) S.frameshift += c;
      else S.inframe += c;
      if (wd.length && wi.length) S.mixed += c;
      else if (wd.length) S.delOnly += c;
      else S.insOnly += c;
      sizeHist.set(net, (sizeHist.get(net) || 0) + c);
      const key = wd.map((d) => `D${d.pos}:${d.len}`).concat(wi.map((s) => `I${s.pos}:${s.seq}`)).join(",");
      let al = alleles.get(key);
      if (!al) {
        const lo2 = Math.max(0, cut - flank), hi2 = Math.min(m, cut + flank);
        const view = a.refStart <= lo2 && a.refEnd >= hi2 ? alleleView(r.read, refStr, a, lo2, hi2) : null;
        const desc = wd.map((d) => `${d.len} bp deletion`).concat(wi.map((s) => `${s.len} bp insertion (${s.seq})`)).join(" + ");
        al = { key, count: 0, type: net % 3 !== 0 ? "Frameshift" : "In-frame", net, desc, view, read: r.read };
        alleles.set(key, al);
      }
      al.count += c;
    }
    const lo = Math.max(0, cut - flank), hi = Math.min(m, cut + flank);
    const wt = alleles.get("WT");
    if (wt) {
      wt.view = { ref: refStr.slice(lo, hi), read: refStr.slice(lo, hi) };
      wt.desc = "No indel at the cut site";
    }
    const alleleList = [...alleles.values()].sort((x, y) => y.count - x.count);
    const pos = [];
    for (let j = 0; j < m; j++) pos.push({ j, cov: cov[j], del: cov[j] ? delF[j] / cov[j] : 0, ins: cov[j] ? insF[j] / cov[j] : 0, sub: cov[j] ? subF[j] / cov[j] : 0 });
    return { summary: S, sizeHist: [...sizeHist.entries()].sort((a, b) => a[0] - b[0]), alleles: alleleList, positions: pos, cut, window: w, viewStart: lo };
  }
  var JOIN_SLACK = 10;
  function joinsSites(dels, c1, c2, slack = JOIN_SLACK) {
    return dels.some((x) => x.pos <= c1 + slack && x.pos >= c1 - slack - 5 && x.pos + x.len >= c2 - slack && x.pos + x.len <= c2 + slack + 5);
  }
  function betweenSites(results, refStr, c1, c2, w = 3) {
    const tally = [0, 1, 2].map(() => ({ spanning: 0, joined: 0, sizes: /* @__PURE__ */ new Map() }));
    for (const r of results) {
      if (!r.aln || !alignmentLooksReal(r.read, refStr, r.aln)) continue;
      if (r.aln.refStart > c1 - w - 10 || r.aln.refEnd < c2 + w + 10) continue;
      const t = tally[r.src || 0];
      t.spanning += r.count;
      const ev = alignmentEvents(r.read, refStr, r.aln);
      const d = ev.dels.find((x) => joinsSites([x], c1, c2));
      if (d) {
        t.joined += r.count;
        t.sizes.set(d.len, (t.sizes.get(d.len) || 0) + r.count);
      }
    }
    const mate = tally[1].spanning >= tally[2].spanning ? tally[1] : tally[2];
    const sizes = new Map(tally[0].sizes);
    for (const [k, v] of mate.sizes) sizes.set(k, (sizes.get(k) || 0) + v);
    return { spanning: tally[0].spanning + mate.spanning, joined: tally[0].joined + mate.joined, sizes: [...sizes.entries()].sort((a, b) => b[1] - a[1]) };
  }

  // src/engine.js
  var compute = { gpu: null, gpuTried: false, threads: Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), useGpu: true };
  async function initCompute() {
    if (compute.gpuTried) return compute;
    compute.gpuTried = true;
    try {
      compute.gpu = await GpuAligner.create();
    } catch (e) {
      compute.gpu = null;
    }
    return compute;
  }
  var workerUrls = {};
  function makeWorker(name) {
    if (!workerUrls[name]) workerUrls[name] = URL.createObjectURL(new Blob([__WORKERS__[name]], { type: "text/javascript" }));
    return new Worker(workerUrls[name]);
  }
  var pool = [];
  function getPool() {
    while (pool.length < compute.threads) {
      const w = makeWorker("align");
      pool.push(w);
    }
    return pool;
  }
  var jobId = 0;
  function runJob(worker, msg, onProgress) {
    return new Promise((resolve, reject) => {
      const id = ++jobId;
      const h = (ev) => {
        if (ev.data.id !== id) return;
        if (ev.data.type === "progress") {
          onProgress && onProgress(ev.data.done);
          return;
        }
        worker.removeEventListener("message", h);
        resolve(ev.data.out);
      };
      worker.addEventListener("message", h);
      worker.onerror = (e) => reject(e);
      worker.postMessage({ ...msg, id });
    });
  }
  var BASE_W = 40;
  async function alignUniques(seqs, ref, cut, maxW, scoring, onProgress) {
    const W = BASE_W;
    const workers = getPool();
    const useGpu = compute.useGpu && compute.gpu;
    const mode = useGpu ? "fast" : "all";
    const chunk = Math.ceil(seqs.length / (workers.length * 4)) || 1;
    const parts = [];
    for (let i = 0; i < seqs.length; i += chunk) parts.push([i, Math.min(seqs.length, i + chunk)]);
    const out = new Array(seqs.length);
    let doneCount = 0;
    const progress = /* @__PURE__ */ new Map();
    const report = () => {
      let s = doneCount;
      for (const v of progress.values()) s += v;
      onProgress && onProgress(Math.min(s, seqs.length), seqs.length, useGpu ? "quick check" : "CPU");
    };
    let next = 0;
    await Promise.all(workers.map(async (w, wi) => {
      while (next < parts.length) {
        const [a, b] = parts[next++];
        const res = await runJob(w, { ref, cut, scoring, W, maxW: Math.max(W, maxW), gpuMaxW: 127, seqs: seqs.slice(a, b), mode }, (d) => {
          progress.set(wi, d);
          report();
        });
        progress.delete(wi);
        for (let i = 0; i < res.length; i++) out[a + i] = res[i];
        doneCount += res.length;
        report();
      }
    }));
    let engine = `CPU (${workers.length} thread${workers.length > 1 ? "s" : ""})`;
    if (useGpu) {
      const need = [];
      for (let i = 0; i < out.length; i++) if (out[i] && out[i].need) need.push(i);
      if (need.length) {
        const refCodes = encode(ref);
        const go = makeGapOpen(ref.length, scoring, cut);
        const reads = need.map((i) => ({ codes: encode(seqs[i]), diag0: out[i].diag, W: out[i].W }));
        let ok = compute.gpu.verified || await compute.gpu.selfTest(reads, refCodes, go, W, scoring).catch(() => false);
        if (ok) {
          try {
            const g = await compute.gpu.alignAll(reads, refCodes, go, W, scoring, (d, t) => onProgress && onProgress(d, t, "GPU"));
            need.forEach((i, r) => {
              out[i] = g[r];
            });
            engine = `GPU (${compute.gpu.name})`;
          } catch (e) {
            ok = false;
            console.warn("GPU failed, using CPU", e);
          }
        }
        if (!ok) {
          compute.useGpu = false;
          const sub = need.map((i) => seqs[i]);
          const res = await alignUniques(sub, ref, cut, maxW, scoring, onProgress);
          need.forEach((i, r) => {
            out[i] = res.alns[r];
          });
          engine = res.engine + " (GPU check failed)";
        }
      } else engine = "Quick path (no full alignment needed)";
    }
    return { alns: out, engine };
  }
  function readPrep(r1, r2, amplicons, opts, onProgress) {
    return new Promise((resolve, reject) => {
      const w = makeWorker("prep");
      w.onmessage = (ev) => {
        const d = ev.data;
        if (d.type === "progress") onProgress && onProgress(d.done, d.total);
        else if (d.type === "done") {
          w.terminate();
          resolve(d.res);
        } else if (d.type === "error") {
          w.terminate();
          reject(new Error(d.message));
        }
      };
      w.onerror = (e) => {
        w.terminate();
        reject(new Error(e.message || "File reading failed"));
      };
      w.postMessage({ r1, r2, amplicons, opts });
    });
  }
  async function runNGS(r1, r2, amplicons, guides2, settings, status2) {
    const t0 = performance.now();
    await initCompute();
    status2("read", 0, "Reading files");
    const prep = await readPrep(
      r1,
      r2,
      amplicons.map((a) => ({ name: a.name, seq: a.seq })),
      { minQ: settings.minQ, merge: settings.merge, maxReads: settings.maxReads || Infinity },
      (d, t) => status2("read", d / t, `Reading files: ${(d / 1e6).toFixed(1)} of ${(t / 1e6).toFixed(1)} MB`)
    );
    const scoring = { ...DEFAULT_SCORING };
    const results = [];
    for (let a = 0; a < amplicons.length; a++) {
      const amp = amplicons[a];
      const { seqs, counts } = prep.uniques[a];
      const res = { name: amp.name, ref: amp.seq, reads: prep.stats.perAmp[a], uniques: seqs.length };
      if (!seqs.length) {
        res.empty = true;
        results.push(res);
        continue;
      }
      const srcs = prep.uniques[a].srcs;
      const sites = [];
      for (const g of guides2) {
        const st = locateGuide(amp.seq, g, settings.cutOffset);
        if (st && !sites.some((x) => x.cut === st.cut)) sites.push(st);
      }
      sites.sort((x, y) => x.cut - y.cut);
      let maxW = settings.W;
      if (sites.length > 1) maxW = Math.max(maxW, Math.ceil((sites[sites.length - 1].cut - sites[0].cut) / 2) + 60);
      if (!sites.length) {
        status2("align", 0, `${amp.name}: finding the cut site`);
        const order = [...seqs.keys()].sort((x, y) => counts[y] - counts[x]).slice(0, 4e3);
        const r0 = await alignUniques(order.map((i) => seqs[i]), amp.seq, null, maxW, { ...scoring, cutBonus: 0 });
        const prof = indelProfile(order.map((i, k) => ({ read: seqs[i], count: counts[i], aln: r0.alns[k] })), amp.seq);
        const cut = detectCut(prof);
        sites.push({ cut, auto: true, candidates: guidesNear(amp.seq, cut, 3) });
      }
      const cuts = sites.map((x) => x.cut);
      status2("align", 0, `${amp.name}: aligning ${seqs.length.toLocaleString()} unique reads`);
      const ta = performance.now();
      const { alns, engine } = await alignUniques(
        seqs,
        amp.seq,
        cuts,
        maxW,
        scoring,
        (d, t, what) => status2("align", d / t, `${amp.name}: aligning ${t.toLocaleString()} unique reads (${what})`)
      );
      res.engine = engine;
      res.alignSeconds = (performance.now() - ta) / 1e3;
      status2("sum", 0.5, "Summarizing");
      const rows = seqs.map((s, i) => ({ read: s, count: counts[i], src: srcs[i], aln: alns[i] }));
      res.sites = sites.map((st) => ({ ...st, q: quantify(rows, amp.seq, st.cut, { window: settings.window, otherCuts: cuts }) }));
      if (sites.length > 1) {
        const c1 = cuts[0], c2 = cuts[cuts.length - 1], w = settings.window;
        res.between = betweenSites(rows, amp.seq, c1, c2, w);
        const joined = (r) => r.aln && joinsSites(alignmentEvents(r.read, amp.seq, r.aln).dels, c1, c2);
        const rest = rows.filter((r) => !joined(r));
        res.sites.forEach((st) => {
          const q = quantify(rest, amp.seq, st.cut, { window: settings.window, otherCuts: cuts });
          st.noJoin = q.summary;
        });
      }
      res.maxW = maxW;
      results.push(res);
    }
    status2("done", 1, "Done");
    return { results, stats: prep.stats, unassignedTop: prep.unassignedTop, seconds: (performance.now() - t0) / 1e3 };
  }

  // src/ui/charts.js
  var esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var fmt = (v, d = 1) => {
    if (Math.abs(v) >= 100) return v.toFixed(0);
    let e = d;
    while (e < 6 && v > 0 && v < 0.5 / 10 ** e) e++;
    return v.toFixed(e);
  };
  var stepDp = (step) => Math.max(0, Math.min(6, Math.ceil(-Math.log10(step || 1))));
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
    return 10 * p;
  }
  function donut(parts, centerTop, centerBottom) {
    const total = parts.reduce((s, p) => s + p.value, 0) || 1;
    const R = 80, r = 54, cx = 100, cy = 100;
    let a0 = -Math.PI / 2;
    let paths = "";
    for (const p of parts) {
      if (p.value <= 0) continue;
      const frac = p.value / total;
      const a1 = a0 + frac * Math.PI * 2 - (frac >= 0.999 ? 1e-4 : 0);
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const P = (ang, rad) => `${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`;
      paths += `<path class="${p.cls}" d="M${P(a0, R)} A${R},${R} 0 ${large} 1 ${P(a1, R)} L${P(a1, r)} A${r},${r} 0 ${large} 0 ${P(a0, r)} Z"><title>${esc(p.label)}: ${fmt(100 * p.value / total)}%</title></path>`;
      a0 = a1;
    }
    return `<svg viewBox="0 0 200 200" class="chart donut" role="img">${paths}
    <text x="100" y="100" class="donut-big" text-anchor="middle" dominant-baseline="central">${esc(centerTop)}</text>
    <text x="100" y="130" class="donut-small" text-anchor="middle">${esc(centerBottom)}</text></svg>`;
  }
  function indelBars(data, opts = {}) {
    const lo = opts.min ?? -30, hi = opts.max ?? 15;
    const W = opts.W || 760, H = 300, L = 62, Rm = 16, T = 18, Bm = 58;
    const map = new Map(data);
    let maxV = 0;
    for (let s = lo; s <= hi; s++) if (s !== 0) maxV = Math.max(maxV, map.get(s) || 0);
    const ymax = niceMax(maxV || 1);
    const n = hi - lo + 1, bw = (W - L - Rm) / n;
    let g = "";
    for (let t = 0; t <= 4; t++) {
      const v = ymax * t / 4, y = T + (H - T - Bm) * (1 - t / 4);
      g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v, stepDp(ymax / 4))}%</text>`;
    }
    for (let s = lo; s <= hi; s++) {
      const v = map.get(s) || 0;
      const x = L + (s - lo) * bw;
      if (s !== 0 && v > 0) {
        const h = (H - T - Bm) * v / ymax;
        g += `<rect class="${s < 0 ? "c-del" : "c-ins"}" x="${x + 1.5}" y="${H - Bm - h}" width="${Math.max(1, bw - 3)}" height="${h}" rx="2"><title>${s > 0 ? "+" : ""}${s} bp: ${fmt(v, 2)}%</title></rect>`;
      }
      if (s % 5 === 0) g += `<text class="tick" x="${x + bw / 2}" y="${H - Bm + 20}" text-anchor="middle">${s > 0 ? "+" : ""}${s}</text>`;
    }
    const x0 = L + (0 - lo) * bw + bw / 2;
    g += `<line class="axis-zero" x1="${x0}" x2="${x0}" y1="${T}" y2="${H - Bm}"/>`;
    g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Indel size (bp): deletions left, insertions right</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
  }
  function positionPlot(positions, cut, guide, opts = {}) {
    const W = opts.W || 760, H = 280, L = 62, Rm = 16, T = 18, Bm = 56;
    const m = positions.length;
    let maxCov = 0;
    for (const p of positions) maxCov = Math.max(maxCov, p.cov);
    const minCov = Math.max(20, 0.05 * maxCov);
    positions = positions.map((p) => p.cov >= minCov ? p : { ...p, del: 0, ins: 0, low: true });
    let maxV = 0;
    for (const p of positions) maxV = Math.max(maxV, p.del, p.ins);
    const ymax = niceMax(100 * maxV || 1);
    const X = (j) => L + (W - L - Rm) * j / Math.max(1, m - 1);
    const Y = (v) => T + (H - T - Bm) * (1 - 100 * v / ymax);
    let g = "";
    if (guide) {
      const a = Math.min(guide.start, guide.start + 23), b = guide.start + guide.guide.length;
      g += `<rect class="guide-band" x="${X(a)}" y="${T}" width="${Math.max(2, X(b) - X(a))}" height="${H - T - Bm}"><title>Guide</title></rect>`;
    }
    let run2 = -1;
    for (let i = 0; i <= m; i++) {
      const low = i < m && positions[i].low;
      if (low && run2 < 0) run2 = i;
      if (!low && run2 >= 0) {
        g += `<rect class="low-band" x="${X(run2)}" y="${T}" width="${Math.max(1, X(i - 1) - X(run2))}" height="${H - T - Bm}"><title>Too few reads here</title></rect>`;
        run2 = -1;
      }
    }
    for (let t = 0; t <= 4; t++) {
      const v = ymax * t / 4, y = T + (H - T - Bm) * (1 - t / 4);
      g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${fmt(v, stepDp(ymax / 4))}%</text>`;
    }
    const line = (key) => positions.map((p, i) => `${i ? "L" : "M"}${X(p.j).toFixed(1)},${Y(p[key]).toFixed(1)}`).join("");
    const area = (key) => `${line(key)}L${X(m - 1)},${Y(0)}L${X(0)},${Y(0)}Z`;
    g += `<path class="area-del" d="${area("del")}"/><path class="line-del" d="${line("del")}"/>`;
    g += `<path class="line-ins" d="${line("ins")}"/>`;
    g += `<line class="cut-line" x1="${X(cut)}" x2="${X(cut)}" y1="${T - 6}" y2="${H - Bm}"/><text class="cut-text" x="${X(cut)}" y="${T - 8}" text-anchor="middle">cut</text>`;
    const step = m > 300 ? 100 : 50;
    for (let j = 0; j < m; j += step) g += `<text class="tick" x="${X(j)}" y="${H - Bm + 20}" text-anchor="middle">${j + 1}</text>`;
    g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Position along the reference (bp)</text>`;
    g += `<g class="legend"><rect class="c-del" x="${W - 250}" y="${T + 2}" width="14" height="14" rx="3"/><text x="${W - 230}" y="${T + 13}">Deleted</text><rect class="c-ins" x="${W - 150}" y="${T + 2}" width="14" height="14" rx="3"/><text x="${W - 130}" y="${T + 13}">Insertion</text></g>`;
    if (positions.some((p) => p.low)) g += `<g class="legend"><rect class="low-band" x="${W - 250}" y="${T + 24}" width="14" height="14" rx="3"/><text x="${W - 230}" y="${T + 35}">Too few reads</text></g>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
  }
  function aberrantPlot(sample, control, traceCut, win, opts = {}) {
    const W = opts.W || 760, H = 260, L = 62, Rm = 16, T = 16, Bm = 52;
    const smooth = (arr) => arr.map((p, i) => {
      let s = 0, n = 0;
      for (let d = -3; d <= 3; d++) {
        const q = arr[i + d];
        if (q) {
          s += q.v;
          n++;
        }
      }
      return { k: p.k, v: s / n };
    });
    sample = smooth(sample);
    if (control) control = smooth(control);
    const pts = sample;
    if (!pts.length) return "";
    const k0 = pts[0].k, k1 = pts[pts.length - 1].k;
    const X = (k) => L + (W - L - Rm) * (k - k0) / Math.max(1, k1 - k0);
    const Y = (v) => T + (H - T - Bm) * (1 - v);
    let g = "";
    for (let t = 0; t <= 4; t++) {
      const y = Y(t / 4);
      g += `<line class="grid" x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}"/><text class="tick" x="${L - 8}" y="${y}" text-anchor="end" dominant-baseline="central">${t * 25}%</text>`;
    }
    if (win) g += `<rect class="win-band" x="${X(win[0])}" y="${T}" width="${Math.max(0, X(Math.min(win[1], k1)) - X(win[0]))}" height="${H - T - Bm}"><title>Region used to estimate indels</title></rect>`;
    const path = (arr) => arr.map((p, i) => `${i ? "L" : "M"}${X(p.k).toFixed(1)},${Y(Math.min(1, p.v)).toFixed(1)}`).join("");
    if (control && control.length) g += `<path class="line-ctrl" d="${path(control)}"/>`;
    g += `<path class="line-sample" d="${path(pts)}"/>`;
    g += `<line class="cut-line" x1="${X(traceCut)}" x2="${X(traceCut)}" y1="${T}" y2="${H - Bm}"/><text class="cut-text" x="${X(traceCut)}" y="${T + 12}" text-anchor="middle">cut</text>`;
    g += `<text class="label" x="${(L + W - Rm) / 2}" y="${H - 10}" text-anchor="middle">Position in the trace (bases)</text>`;
    g += `<g class="legend"><rect class="c-sample" x="${W - 260}" y="${T + 4}" width="14" height="4"/><text x="${W - 240}" y="${T + 10}">This trace</text>${control && control.length ? `<rect class="c-ctrl" x="${W - 150}" y="${T + 4}" width="14" height="4"/><text x="${W - 130}" y="${T + 10}">Control</text>` : ""}</g>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
  }
  function compositionBars(comp) {
    const rows = [...comp].filter((c) => c.pct >= 0.5).sort((a, b) => b.pct - a.pct).slice(0, 10);
    const W = 380, rowH = 36, L = 128, Rm = 62;
    const H = rows.length * rowH + 10;
    let g = "";
    rows.forEach((c, i) => {
      const y = 5 + i * rowH, w = (W - L - Rm) * c.pct / 100;
      const cls = c.size === 0 ? "c-wt" : c.size < 0 ? "c-del" : "c-ins";
      const lab = c.size === 0 ? "Wild type" : c.size < 0 ? `${-c.size} bp deletion` : `${c.size} bp insertion`;
      g += `<text class="tick" x="${L - 10}" y="${y + rowH / 2}" text-anchor="end" dominant-baseline="central">${lab}</text>`;
      g += `<rect class="${cls}" x="${L}" y="${y + 5}" width="${Math.max(2, w)}" height="${rowH - 10}" rx="5"/>`;
      g += `<text class="val" x="${L + w + 8}" y="${y + rowH / 2}" dominant-baseline="central">${fmt(c.pct)}%</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="chart bars" role="img">${g}</svg>`;
  }
  var BASEFILL = { A: "#b9e4b9", C: "#b9cff5", G: "#f7dd9e", T: "#f5b8b8", N: "#e5e7eb" };
  var BASESTRONG = { A: "#2e9a2e", C: "#2f6fd6", G: "#c98a00", T: "#d13d3d", N: "#888" };
  function viewToColumns(view) {
    const cols = [];
    let ins = "";
    for (let c = 0; c < view.ref.length; c++) {
      if (view.ref[c] === "-") {
        ins += view.read[c];
        continue;
      }
      cols.push({ r: view.ref[c], b: view.read[c], ins });
      ins = "";
    }
    return cols;
  }
  function alleleFigure(refCols, rows, cutCol, opts = {}) {
    const cw = 17, ch = 24, gap = 5;
    const leftW = opts.leftLabel ? 190 : 0;
    const seqW = refCols.length * cw;
    const rightW = opts.rightHeaders ? 190 : 0;
    const top = 46;
    const W = leftW + seqW + rightW + 20;
    const H = top + (rows.length + 1) * (ch + gap) + 58;
    let g = "";
    const x0 = leftW + 10;
    if (opts.rightHeaders) {
      g += `<text class="fig-head" x="${x0 + seqW + 70}" y="${top - 10}" text-anchor="end">${esc(opts.rightHeaders[0])}</text>`;
      g += `<text class="fig-head" x="${x0 + seqW + 180}" y="${top - 10}" text-anchor="end">${esc(opts.rightHeaders[1])}</text>`;
    }
    const row = (cols, y, isRef) => {
      let r = "";
      cols.forEach((c, i) => {
        const x = x0 + i * cw;
        const b = isRef ? c.r : c.b;
        if (b === "-") {
          r += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#ffffff"/><line x1="${x + 2}" x2="${x + cw - 2}" y1="${y + ch / 2}" y2="${y + ch / 2}" stroke="#000" stroke-width="2"/>`;
        } else {
          const mism = !isRef && b !== c.r;
          r += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${BASEFILL[b] || BASEFILL.N}"/>`;
          r += `<text x="${x + cw / 2}" y="${y + ch / 2 + 1}" class="fig-base${mism ? " fig-mism" : ""}" text-anchor="middle" dominant-baseline="central"${mism ? ` style="fill:${BASESTRONG[b] || "#000"}"` : ""}>${b}</text>`;
        }
        if (!isRef && c.ins) {
          r += `<rect x="${x - 2}" y="${y - 3}" width="4" height="${ch + 6}" fill="#6d4aff"><title>+${c.ins}</title></rect>`;
          r += `<text x="${x}" y="${y - 6}" class="fig-ins" text-anchor="middle">+${c.ins.length}</text>`;
        }
      });
      return r;
    };
    g += row(refCols, top, true);
    if (opts.leftLabel) g += `<text class="fig-lab fig-bold" x="${leftW}" y="${top + ch / 2}" text-anchor="end" dominant-baseline="central">Reference</text>`;
    rows.forEach((rw, i) => {
      const y = top + (i + 1) * (ch + gap) + 6;
      g += row(rw.cols, y, false);
      if (opts.leftLabel) g += `<text class="fig-lab" x="${leftW}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.left || "")}</text>`;
      if (rw.right != null) g += `<text class="fig-lab" x="${x0 + seqW + 70}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.right)}</text>`;
      if (rw.right2 != null) g += `<text class="fig-lab" x="${x0 + seqW + 180}" y="${y + ch / 2}" text-anchor="end" dominant-baseline="central">${esc(rw.right2)}</text>`;
    });
    const yEnd = top + (rows.length + 1) * (ch + gap) + 6;
    const xc = x0 + cutCol * cw;
    g += `<line x1="${xc}" x2="${xc}" y1="${top - 26}" y2="${yEnd}" stroke="#000" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    g += `<text class="fig-lab" x="${xc}" y="${top - 30}" text-anchor="middle">cut</text>`;
    const ly = yEnd + 28;
    g += `<line x1="${x0}" x2="${x0 + 14}" y1="${ly}" y2="${ly}" stroke="#000" stroke-width="2"/><text class="fig-lab" x="${x0 + 22}" y="${ly}" dominant-baseline="central">deleted base</text>`;
    g += `<rect x="${x0 + 150}" y="${ly - 11}" width="4" height="22" fill="#6d4aff"/><text class="fig-lab" x="${x0 + 162}" y="${ly}" dominant-baseline="central">insertion (+ number of bases)</text>`;
    g += `<text class="fig-lab" x="${x0 + 420}" y="${ly}" dominant-baseline="central"><tspan class="fig-mism" style="fill:#d13d3d">T</tspan> base differs from reference</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart allele-fig" role="img">${g}</svg>`;
  }
  function traceSvg(res, ref, center, span = 60) {
    const t = res.trace;
    const col = { A: "#1a9a1a", C: "#1f5fd1", G: "#111111", T: "#d32f2f" };
    const k0 = Math.max(0, Math.round(center - span / 2)), k1 = Math.min(t.peaks.length - 1, k0 + span);
    const W = 1e3, H = 330, top = 64, bottom = H - 58;
    const x0 = t.peaks[k0] - 6, x1 = t.peaks[k1] + 6;
    let maxY = 1;
    for (const b of "ACGT") {
      const a = t.traces[b];
      for (let x = x0; x <= x1; x++) if (a[x] > maxY) maxY = a[x];
    }
    const X = (x) => (x - x0) / (x1 - x0) * W;
    const Y = (v) => bottom - Math.max(0, v) / maxY * (bottom - top);
    let g = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    for (const b of "ACGT") {
      const a = t.traces[b];
      let d = "";
      for (let x = Math.max(0, x0); x <= x1 && x < a.length; x++) d += `${d ? "L" : "M"}${X(x).toFixed(1)},${Y(a[x]).toFixed(1)}`;
      g += `<path d="${d}" fill="none" stroke="${col[b]}" stroke-width="1.8"/>`;
    }
    const upInv = /* @__PURE__ */ new Map();
    if (res.upMap) res.upMap.forEach((k, j) => {
      if (k >= 0) upInv.set(k, j);
    });
    for (let k = k0; k <= k1; k++) {
      const px = X(t.peaks[k]);
      const c = t.calls[k] || "N";
      g += `<text x="${px}" y="40" class="fig-base" text-anchor="middle" style="fill:${col[c] || "#000"}">${c}</text>`;
      const j = k < res.traceCut && upInv.has(k) && res.traceCut - k > 6 ? upInv.get(k) : res.cut + (k - res.traceCut);
      if (j >= 0 && j < ref.length) g += `<text x="${px}" y="${H - 26}" class="fig-base${ref[j] !== c ? " fig-mism" : ""}" text-anchor="middle"${ref[j] !== c ? ' style="fill:#d32f2f"' : ""}>${ref[j]}</text>`;
    }
    if (res.traceCut > k0 && res.traceCut <= k1) {
      const xc = (X(t.peaks[res.traceCut - 1]) + X(t.peaks[res.traceCut])) / 2;
      g += `<line x1="${xc}" x2="${xc}" y1="16" y2="${H - 8}" stroke="#000" stroke-width="1.6" stroke-dasharray="6 5"/><text class="fig-lab" x="${xc}" y="13" text-anchor="middle">cut</text>`;
    }
    g += `<text class="fig-lab" x="4" y="18">Base calls</text><text class="fig-lab" x="4" y="${H - 4}">Reference</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img">${g}</svg>`;
  }

  // src/ui/export.js
  var PUB_CSS = `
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
  function publicationSvg(svgString, widthMm, transparent = false) {
    const doc = new DOMParser().parseFromString(svgString, "image/svg+xml");
    const svg = doc.documentElement;
    const vb = (svg.getAttribute("viewBox") || "0 0 800 400").split(/\s+/).map(Number);
    const heightMm = widthMm * vb[3] / vb[2];
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", `${widthMm}mm`);
    svg.setAttribute("height", `${heightMm.toFixed(2)}mm`);
    svg.removeAttribute("class");
    const style = doc.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = PUB_CSS;
    svg.insertBefore(style, svg.firstChild);
    if (!transparent) {
      const bg = doc.createElementNS("http://www.w3.org/2000/svg", "rect");
      bg.setAttribute("x", vb[0]);
      bg.setAttribute("y", vb[1]);
      bg.setAttribute("width", vb[2]);
      bg.setAttribute("height", vb[3]);
      bg.setAttribute("fill", "#ffffff");
      svg.insertBefore(bg, style.nextSibling);
    }
    return { text: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg), ratio: vb[3] / vb[2] };
  }
  var CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 4294967295;
    for (const b of bytes) c = CRC_TABLE[(c ^ b) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  function pngWithDpi(buf, dpi) {
    const src = new Uint8Array(buf);
    const ppm = Math.round(dpi / 0.0254);
    const chunk = new Uint8Array(21);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4);
    dv.setUint32(8, ppm);
    dv.setUint32(12, ppm);
    chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    const at = 33;
    const out = new Uint8Array(src.length + 21);
    out.set(src.subarray(0, at), 0);
    out.set(chunk, at);
    out.set(src.subarray(at), at + 21);
    return out;
  }
  function jpgWithDpi(buf, dpi) {
    const b = new Uint8Array(buf);
    if (b[2] === 255 && b[3] === 224 && String.fromCharCode(b[6], b[7], b[8], b[9]) === "JFIF") {
      b[13] = 1;
      b[14] = dpi >> 8;
      b[15] = dpi & 255;
      b[16] = dpi >> 8;
      b[17] = dpi & 255;
    }
    return b;
  }
  async function rasterize(svgText, ratio, widthMm, dpi, format, transparent) {
    const wPx = Math.round(widthMm / 25.4 * dpi), hPx = Math.round(wPx * ratio);
    const url = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      img.width = wPx;
      img.height = hPx;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = () => rej(new Error("Could not draw the figure"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = wPx;
      canvas.height = hPx;
      const ctx = canvas.getContext("2d");
      if (format === "jpg" || !transparent) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, wPx, hPx);
      }
      ctx.drawImage(img, 0, 0, wPx, hPx);
      const blob = await new Promise((r) => canvas.toBlob(r, format === "jpg" ? "image/jpeg" : "image/png", 0.95));
      const buf = await blob.arrayBuffer();
      const bytes = format === "jpg" ? jpgWithDpi(buf, dpi) : pngWithDpi(buf, dpi);
      return new Blob([bytes], { type: format === "jpg" ? "image/jpeg" : "image/png" });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function saveBlob(name, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3e3);
  }
  async function exportFigure(name, makeSvg, format, settings) {
    const layoutW = settings.widthMm <= 100 ? 540 : settings.widthMm <= 140 ? 650 : 760;
    const { text, ratio } = publicationSvg(makeSvg(layoutW), settings.widthMm, settings.transparent && format !== "jpg");
    const base = name.replace(/[^\w.-]+/g, "_").replace(/_+/g, "_").replace(/_$/, "");
    if (format === "svg") return saveBlob(`${base}.svg`, new Blob([text], { type: "image/svg+xml" }));
    const blob = await rasterize(text, ratio, settings.widthMm, settings.dpi, format, settings.transparent);
    saveBlob(`${base}_${settings.dpi}dpi.${format}`, blob);
  }

  // src/ui/trace-view.js
  var COLORS = { light: { A: "#16a34a", C: "#2563eb", G: "#1f2937", T: "#dc2626" }, dark: { A: "#4ade80", C: "#60a5fa", G: "#fbbf24", T: "#f87171" } };
  function drawTrace(canvas, res, ref, center, span = 70) {
    const dark = document.documentElement.dataset.theme === "dark";
    const col = dark ? COLORS.dark : COLORS.light;
    const t = res.trace;
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth || 900, cssH = 300;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.height = cssH + "px";
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);
    const k0 = Math.max(0, Math.round(center - span / 2)), k1 = Math.min(t.peaks.length - 1, k0 + span);
    if (k1 <= k0) return;
    const x0 = t.peaks[k0] - 6, x1 = t.peaks[k1] + 6;
    const top = 58, bottom = cssH - 52;
    let maxY = 1;
    for (const b of "ACGT") {
      const a = t.traces[b];
      for (let x = x0; x <= x1; x++) if (a[x] > maxY) maxY = a[x];
    }
    const X = (x) => (x - x0) / (x1 - x0) * cssW;
    const Y = (v) => bottom - Math.max(0, v) / maxY * (bottom - top);
    if (res.traceCut > k0 && res.traceCut <= k1) {
      const xc = (X(t.peaks[res.traceCut - 1]) + X(t.peaks[res.traceCut])) / 2;
      ctx.save();
      ctx.strokeStyle = dark ? "#c4b5fd" : "#7c3aed";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xc, 20);
      ctx.lineTo(xc, cssH - 8);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = dark ? "#c4b5fd" : "#7c3aed";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("cut", xc, 14);
    }
    for (const b of "ACGT") {
      const a = t.traces[b];
      ctx.beginPath();
      ctx.strokeStyle = col[b];
      ctx.lineWidth = 1.6;
      for (let x = Math.max(0, x0); x <= x1 && x < a.length; x++) {
        const px = X(x), py = Y(a[x]);
        x === Math.max(0, x0) ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.font = "700 15px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    const upInv = /* @__PURE__ */ new Map();
    if (res.upMap) res.upMap.forEach((k, j) => {
      if (k >= 0) upInv.set(k, j);
    });
    for (let k = k0; k <= k1; k++) {
      const px = X(t.peaks[k]);
      const c = t.calls[k] || "N";
      ctx.fillStyle = col[c] || "#888";
      ctx.fillText(c, px, 40);
      let j = k < res.traceCut && upInv.has(k) && res.traceCut - k > 6 ? upInv.get(k) : res.cut + (k - res.traceCut);
      if (j != null && j >= 0 && j < ref.length) {
        const rb = ref[j];
        ctx.fillStyle = rb === c ? dark ? "#94a3b8" : "#64748b" : dark ? "#fda4af" : "#e11d48";
        ctx.fillText(rb, px, cssH - 26);
      }
    }
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = dark ? "#94a3b8" : "#64748b";
    ctx.fillText("Base calls", 6, 22);
    ctx.fillText("Wild-type reference (red = differs from the call)", 6, cssH - 6);
  }

  // src/app.js
  var $ = (id) => document.getElementById(id);
  var esc2 = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var pct = (v, d = 1) => {
    if (v == null || isNaN(v)) return "n/a";
    let e = d;
    while (e < 6 && (v > 0 && v < 0.5 / 10 ** e || v < 100 && 100 - v < 0.5 / 10 ** e)) e++;
    return `${v.toFixed(e)}%`;
  };
  var num = (v) => Math.round(v).toLocaleString();
  var state = { mode: "sanger", sanger: [], ngs: { r1: null, r2: null }, results: { sanger: null, ngs: null }, demoNote: { sanger: false, ngs: false } };
  $("themeBtn").onclick = () => {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("crisprscope-theme", t);
    } catch (e) {
    }
    renderCurrent();
  };
  document.querySelectorAll(".tab").forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    $("about").classList.toggle("hidden", mode !== "about");
    $("workspace").classList.toggle("hidden", mode === "about");
    $("sangerFiles").classList.toggle("hidden", mode !== "sanger");
    $("ngsFiles").classList.toggle("hidden", mode !== "ngs");
    document.querySelectorAll(".ngs-only").forEach((e) => e.classList.toggle("hidden", mode !== "ngs"));
    document.querySelectorAll(".sanger-only").forEach((e) => e.classList.toggle("hidden", mode !== "sanger"));
    $("refHint").textContent = mode === "ngs" ? "The unedited (wild-type) amplicon sequence. For several amplicons in one run, paste each as its own FASTA record." : "The unedited (wild-type) sequence of the region you sequenced. Paste plain sequence or FASTA.";
    renderCurrent();
  }
  (async () => {
    const chip = $("computeChip");
    await initCompute();
    if (compute.gpu) chip.innerHTML = `<span class="dot"></span> GPU ready: ${esc2(shortName(compute.gpu.name))}`;
    else chip.innerHTML = `<span class="dot cpu"></span> CPU: ${compute.threads} threads (no WebGPU)`;
    chip.title = compute.gpu ? "Read alignment will run on your graphics card through WebGPU." : "This browser does not offer WebGPU, so alignment runs on your processor cores.";
  })();
  function shortName(n) {
    return n.length > 34 ? n.slice(0, 32) + "..." : n;
  }
  $("setGpu").onchange = (e) => {
    compute.useGpu = e.target.checked;
  };
  function refs() {
    return parseFastaText($("refInput").value, "amplicon");
  }
  function guides() {
    return $("guideInput").value.split(/\r?\n/).map(cleanSeq).filter((g) => g.length >= 15);
  }
  function cutOffset() {
    return $("setNuclease").value === "custom" ? +$("setOffset").value || 0 : 3;
  }
  function updateRefInfo() {
    const r = refs();
    const el = $("refInfo");
    if (!r.length) {
      el.textContent = "";
      el.className = "mini";
    } else {
      el.textContent = r.length === 1 ? `1 sequence, ${r[0].seq.length} bp` : `${r.length} sequences: ${r.map((x) => `${x.name} (${x.seq.length} bp)`).join(", ")}`;
      el.className = "mini good";
    }
    const g = guides(), gi = $("guideInfo");
    if (!g.length) {
      gi.textContent = "";
      return;
    }
    const found = g.map((x) => {
      for (const a of r) {
        const s = locateGuide(a.seq, x, cutOffset());
        if (s) return `${x.slice(0, 8)}... found in ${a.name} (${s.strand} strand, PAM ${s.pam}${s.flipped ? ", entered as reverse complement" : ""}${s.pamOk ? "" : ", no NGG PAM"})`;
      }
      return `${x.slice(0, 8)}... not found in the reference`;
    });
    gi.innerHTML = found.map(esc2).join("<br>");
    gi.className = found.every((f) => !f.includes("not found")) ? "mini good" : "mini bad";
  }
  $("refInput").oninput = updateRefInfo;
  $("guideInput").oninput = updateRefInfo;
  function setupDrop(dropId, inputId, onFiles) {
    const d = $(dropId), inp = $(inputId);
    d.onclick = () => inp.click();
    d.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") inp.click();
    };
    inp.onchange = () => {
      onFiles([...inp.files]);
      inp.value = "";
    };
    d.ondragover = (e) => {
      e.preventDefault();
      d.classList.add("over");
    };
    d.ondragleave = () => d.classList.remove("over");
    d.ondrop = (e) => {
      e.preventDefault();
      d.classList.remove("over");
      onFiles([...e.dataTransfer.files]);
    };
  }
  setupDrop("dropSanger", "fileSanger", (files) => {
    state.demoNote.sanger = false;
    for (const f of files) if (!state.sanger.some((x) => x.name === f.name)) state.sanger.push(f);
    listSanger();
  });
  setupDrop("dropNgs", "fileNgs", (files) => {
    state.demoNote.ngs = false;
    for (const f of files) {
      const n = f.name;
      if (/(_|\.|-)R2(_|\.|-)|_2\.f/i.test(n)) state.ngs.r2 = f;
      else if (/(_|\.|-)R1(_|\.|-)|_1\.f/i.test(n)) state.ngs.r1 = f;
      else if (!state.ngs.r1) state.ngs.r1 = f;
      else state.ngs.r2 = f;
    }
    listNgs();
  });
  var size = (b) => b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;
  function listSanger() {
    $("listSanger").innerHTML = state.sanger.map((f, i) => `<li><span class="nm" title="${esc2(f.name)}">${esc2(f.name)}</span><span class="mini">${size(f.size)}</span><button data-i="${i}" title="Remove">\xD7</button></li>`).join("");
    $("listSanger").querySelectorAll("button").forEach((b) => b.onclick = () => {
      state.sanger.splice(+b.dataset.i, 1);
      listSanger();
    });
    const sel = $("controlSelect"), cur = sel.value;
    sel.innerHTML = '<option value="">None (use the reference sequence)</option>' + state.sanger.map((f) => `<option ${f.name === cur ? "selected" : ""}>${esc2(f.name)}</option>`).join("");
  }
  function listNgs() {
    const items = [["R1", state.ngs.r1], ["R2", state.ngs.r2]].filter((x) => x[1]);
    $("listNgs").innerHTML = items.map(([k, f]) => `<li><span class="tag">${k}</span><span class="nm" title="${esc2(f.name)}">${esc2(f.name)}</span><span class="mini">${size(f.size)}</span><button data-k="${k}" title="Remove">\xD7</button></li>`).join("");
    $("listNgs").querySelectorAll("button").forEach((b) => b.onclick = () => {
      state.ngs[b.dataset.k.toLowerCase()] = null;
      listNgs();
    });
  }
  function status(text, frac) {
    $("status").classList.remove("hidden");
    $("statusText").textContent = text;
    const bar = $("statusBar").parentElement;
    if (frac == null) bar.classList.add("indet");
    else {
      bar.classList.remove("indet");
      $("statusBar").style.width = `${Math.round(100 * Math.min(1, frac))}%`;
    }
  }
  function statusDone(text) {
    status(text, 1);
  }
  function showError(msg) {
    $("results").innerHTML = `<div class="card"><div class="note bad"><strong>Something needs attention.</strong> ${esc2(msg)}</div></div>`;
    $("status").classList.add("hidden");
  }
  $("runBtn").onclick = () => run();
  async function run() {
    const r = refs();
    if (!r.length) return showError("Please paste the wild-type reference sequence first.");
    if (r.some((x) => x.seq.length < 40)) return showError("The reference looks too short. Paste at least the whole amplicon (usually 200 to 600 bp).");
    $("runBtn").disabled = true;
    try {
      if (state.mode === "ngs") await runNgsMode(r);
      else await runSangerMode(r);
    } catch (e) {
      console.error(e);
      showError(e.message || String(e));
    } finally {
      $("runBtn").disabled = false;
    }
  }
  async function runSangerMode(r) {
    if (!state.sanger.length) return showError("Add at least one .ab1 trace file.");
    status("Reading traces", null);
    const ref = r[0].seq;
    const traces = [];
    for (const f of state.sanger) {
      try {
        traces.push(parseAB1(await f.arrayBuffer(), f.name));
      } catch (e) {
        traces.push({ name: f.name, error: e.message });
      }
    }
    const ok = traces.filter((t) => !t.error);
    const ctrlName = $("controlSelect").value;
    const control = ctrlName ? ok.find((t) => t.name === ctrlName) : null;
    let cut = null, site = null, auto = null;
    for (const g of guides()) {
      site = locateGuide(ref, g, cutOffset());
      if (site) break;
    }
    if (site) cut = site.cut;
    else {
      status("Looking for the cut site in the traces", null);
      await tick();
      auto = findCutFromTraces(ok.filter((t) => t !== control), ref);
      if (!auto) return showError("No guide was given, and the traces did not show a clear indel to locate the cut site. Please paste the guide sequence.");
      cut = auto.cut;
    }
    const opts = { maxDel: +$("setMaxDel").value || 30, maxIns: +$("setMaxIns").value || 10, control };
    const out = [];
    for (let i = 0; i < traces.length; i++) {
      status(`Analyzing trace ${i + 1} of ${traces.length}`, i / traces.length);
      await tick();
      const t = traces[i];
      if (t.error) {
        out.push({ name: t.name, error: t.error });
        continue;
      }
      out.push({ ...analyzeTrace(t, ref, cut, opts), isControl: t === control });
    }
    state.results.sanger = { ref, refName: r[0].name, cut, site, auto, candidates: site ? null : guidesNear(ref, cut, 3), traces: out, controlName: control ? control.name : null, multiRef: r.length > 1, sel: out.findIndex((x) => !x.error && !x.isControl) };
    statusDone(`Done: ${out.length} trace${out.length > 1 ? "s" : ""} analyzed`);
    renderCurrent();
  }
  async function runNgsMode(r) {
    if (!state.ngs.r1) return showError("Add your read file (R1, and R2 if you have paired reads).");
    const settings = {
      window: +$("setWindow").value || 0,
      minQ: +$("setMinQ").value || 0,
      W: Math.max(20, +$("setBand").value || 100),
      merge: $("setMerge").checked,
      cutOffset: cutOffset(),
      maxReads: +$("setMaxReads").value || 0
    };
    const res = await runNGS(state.ngs.r1, state.ngs.r2, r, guides(), settings, (step, frac, text) => status(text, frac));
    state.results.ngs = { ...res, files: [state.ngs.r1.name, state.ngs.r2 && state.ngs.r2.name].filter(Boolean) };
    statusDone(`Done in ${res.seconds.toFixed(1)} s`);
    renderCurrent();
  }
  var tick = () => new Promise((r) => setTimeout(r, 0));
  function renderCurrent() {
    if (state.mode === "about") return;
    const res = state.results[state.mode];
    if (!res) {
      $("results").innerHTML = $("results").dataset.empty || $("results").innerHTML;
      return;
    }
    if (state.mode === "sanger") renderSanger(res);
    else renderNgs(res);
  }
  $("results").dataset.empty = $("results").innerHTML;
  function demoBanner(mode) {
    if (!state.demoNote[mode]) return "";
    return `<div class="note"><strong>Demo data.</strong> ${mode === "sanger" ? "Sanger traces from a butterfly (<em>Bicyclus anynana</em>) <em>spalt</em> CRISPR experiment: one PCR product from an injected animal and nine TOPO clones of the target site. Clone 5 is wild type and is used as the control. The guide is entered as its reverse complement, as often happens; CRISPRscope recognizes this from the PAM." : "Illumina reads (the first 30,000 read pairs) from a butterfly <em>spalt</em> CRISPR experiment. The run also contains other amplicons, which show up as reads that did not match the reference. The guide is entered as its reverse complement; CRISPRscope recognizes this from the PAM."}</div>`;
  }
  function guideNote(site, candidates, autoText) {
    if (site) return `<div class="note">Guide <code>${esc2(site.protospacer || site.guide)}</code> found on the ${site.strand} strand (PAM <code>${esc2(site.pam)}</code>). Cut site after reference base ${site.cut}.${site.flipped ? " The guide was entered as its reverse complement; CRISPRscope used the orientation with an NGG PAM." : ""}${site.pamOk === false ? " <strong>No NGG PAM next to this guide.</strong> Check the guide sequence or the cut position setting." : ""}</div>`;
    const list = (candidates || []).slice(0, 4).map((c) => `<div><code>${esc2(c.protospacer)}</code> <code>${esc2(c.pam)}</code> <span class="mini">${c.strand} strand, cuts after base ${c.cut}</span></div>`).join("");
    return `<div class="note warn"><strong>Cut site found from the data</strong> (${autoText}). ${list ? "SpCas9 guides that would cut here:" : "No SpCas9 (NGG) guide matches this spot exactly."}${list ? `<div class="guides-list">${list}</div>` : ""} Paste your guide on the left to lock the cut site.</div>`;
  }
  function verdict(t) {
    if (t.error) return '<span class="pill err">Not analyzed</span>';
    if (t.isControl) return '<span class="pill wt">Control</span>';
    if (t.editing == null) return '<span class="pill mix">Too short</span>';
    if (t.clonal) {
      if (t.clonal.size === 0) return '<span class="pill wt">No edits detected</span>';
      return `<span class="pill ${Math.abs(t.clonal.size) % 3 ? "fs" : "if"}">Single allele: ${t.clonal.size > 0 ? "+" : ""}${t.clonal.size} bp</span>`;
    }
    if (t.noise != null && t.editing < Math.max(3, t.noise)) return '<span class="pill wt">No clear edits</span>';
    return '<span class="pill mix">Mixed edits</span>';
  }
  function topAlleles(t) {
    if (!t.composition) return "";
    return [...t.composition].filter((c) => c.size !== 0 && c.pct >= 2).sort((a, b) => b.pct - a.pct).slice(0, 3).map((c) => `${c.size > 0 ? "+" : ""}${c.size} (${c.pct.toFixed(0)}%)`).join(", ") || "none";
  }
  function renderSanger(R) {
    const good = R.traces.filter((t) => !t.error && !t.isControl && t.editing != null);
    const edited = good.filter((t) => t.clonal ? t.clonal.size !== 0 : t.editing >= Math.max(3, t.noise || 0));
    const clones = good.filter((t) => t.clonal);
    const mean = (a) => a.length ? a.reduce((p, q) => p + q, 0) / a.length : null;
    const autoText = R.auto ? `indels in ${R.auto.support} trace${R.auto.support > 1 ? "s" : ""} cluster after reference base ${R.cut}` : "";
    let h = demoBanner("sanger");
    h += `<div class="section-title"><h2>Sanger results</h2><span class="sub">${esc2(R.refName)}, ${R.ref.length} bp${R.controlName ? `, control: ${esc2(R.controlName)}` : ", no control trace"}</span></div>`;
    if (R.multiRef) h += `<div class="note warn">Several reference sequences were pasted. Sanger mode uses the first one (${esc2(R.refName)}).</div>`;
    h += guideNote(R.site, R.candidates, autoText);
    h += `<div class="kpis">
    ${kpi("Traces analyzed", good.length, `${R.traces.length} file${R.traces.length > 1 ? "s" : ""} in total`, "var(--accent)")}
    ${kpi("With edits", edited.length, `of ${good.length}`, "var(--del)")}
    ${kpi("Single-allele traces", clones.length, "clean traces, e.g. clones", "var(--accent2)")}
    ${kpi("Mean editing", pct(mean(good.map((t) => t.editing))), "average over all traces", "var(--fs)")}
  </div>`;
    h += `<div class="card"><div class="card-head"><div><h3>All traces</h3><div class="sub">Click a row to see its trace, the estimated mix of alleles and the exact sequence.</div></div>
    <div class="tool-row"><button class="btn small" id="csvSanger">Download table (CSV)</button><button class="btn small" onclick="print()">Print / PDF</button></div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Trace</th><th>Result</th><th class="num">Editing</th><th class="num">Frameshift</th><th>Main indels (bp)</th><th>Read directly</th><th class="num">Fit (R\xB2)</th><th class="num">Noise</th></tr></thead><tbody>
    ${R.traces.map((t, i) => `<tr class="clickable ${i === R.sel ? "sel" : ""}" data-i="${i}">
      <td title="${esc2(t.name)}">${esc2(shortTrace(t.name))}${t.reversed ? ' <span class="mini">(reverse)</span>' : ""}</td>
      <td>${verdict(t)}</td>
      <td class="num">${t.editing != null ? `<span class="meter"><i style="width:${Math.min(100, t.editing)}%"></i></span>${pct(t.editing)}` : ""}</td>
      <td class="num">${t.frameshift != null ? pct(t.frameshift) : ""}</td>
      <td>${t.error ? `<span class="mini">${esc2(t.error)}</span>` : esc2(topAlleles(t))}</td>
      <td>${directText(t)}</td>
      <td class="num">${t.r2 != null ? t.r2.toFixed(3) : ""}</td>
      <td class="num">${t.noise != null ? pct(t.noise) : ""}</td></tr>`).join("")}
    </tbody></table></div></div>`;
    const cloneFig = sangerCloneFigure(R);
    if (cloneFig) {
      figs.set("sanger-clones", { name: "crisprscope_single_allele_traces", make: () => sangerCloneFigure(R) });
      h += `<div class="card"><div class="card-head"><div><h3>Sequences of single-allele traces</h3><div class="sub">The exact sequence around the cut in clean traces (for example clones), read from the base calls and lined up with the reference.</div></div>${expButtons("sanger-clones")}</div><div class="fig-wrap">${cloneFig}</div></div>`;
    }
    h += `<div id="traceDetail"></div>`;
    $("results").innerHTML = h;
    bindExports($("results"));
    $("results").querySelectorAll("tr.clickable").forEach((tr) => tr.onclick = () => {
      R.sel = +tr.dataset.i;
      renderSanger(R);
      $("traceDetail").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("csvSanger").onclick = () => downloadText("crisprscope_sanger.csv", sangerCsv(R));
    renderTraceDetail(R);
  }
  function shortTrace(n) {
    return n.replace(/^[0-9a-f]{8}-/, "").replace(/\.ab1$/i, "");
  }
  function directText(t) {
    if (!t.direct) return "";
    const d = t.direct.dels.map((x) => `${x.len} bp deleted (${x.seq})`).concat(t.direct.ins.map((x) => `${x.len} bp inserted (${x.seq})`));
    if (!d.length) return t.clonal && t.clonal.size === 0 ? '<span class="mini">matches wild type</span>' : '<span class="mini">no clean indel</span>';
    return `<span class="mini">${esc2(d.join("; "))}</span>`;
  }
  function kpi(label, val, note, color) {
    return `<div class="kpi" style="--kc:${color}"><div class="k-label">${esc2(label)}</div><div class="k-val">${esc2(val)}</div><div class="k-note">${esc2(note)}</div></div>`;
  }
  function renderTraceDetail(R) {
    const t = R.traces[R.sel];
    const box = $("traceDetail");
    if (!t || t.error) {
      box.innerHTML = "";
      return;
    }
    const ctrl = R.traces.find((x) => x.isControl);
    let h = `<div class="card"><div class="card-head"><div><h3>${esc2(shortTrace(t.name))}</h3><div class="sub">${t.reversed ? "Read from the reverse strand and flipped to match the reference. " : ""}Cut site lies at trace base ${t.traceCut}.</div></div>
    ${expButtons("trace-chrom", "Chromatogram")}</div>`;
    if (t.warning) h += `<div class="note warn">${esc2(t.warning)}</div>`;
    h += `<canvas class="trace" id="traceCanvas"></canvas>
    <div class="trace-nav"><button class="btn small" id="tPrev">\u25C0 Back</button><button class="btn small" id="tCut">Center on cut</button><button class="btn small" id="tNext">Forward \u25B6</button><span>Green A, blue C, ${document.documentElement.dataset.theme === "dark" ? "yellow" : "black"} G, red T</span></div>`;
    if (t.composition) {
      h += `<div class="two" style="margin-top:18px"><div><div class="card-head"><div><h3 style="font-size:16px">Estimated mix of alleles</h3><div class="sub">Share of the trace signal after the cut</div></div>${expButtons("trace-comp")}</div>${compositionBars(t.composition)}</div>
      <div><div class="card-head"><h3 style="font-size:16px">Signal that does not match wild type</h3>${expButtons("trace-ab")}</div><div class="sub" style="margin-top:-8px">Averaged over 7 bases. Low before the cut, and higher after it when the sample is edited. The shaded part was used for the estimate.</div>${aberrantPlot(t.aberrant, ctrl ? ctrl.aberrant : null, t.traceCut, t.window)}</div></div>`;
    }
    h += "</div>";
    box.innerHTML = h;
    let center = t.traceCut;
    const draw = () => {
      const c = $("traceCanvas");
      if (c) drawTrace(c, t, R.ref, center, 70);
    };
    draw();
    $("tPrev").onclick = () => {
      center = Math.max(35, center - 50);
      draw();
    };
    $("tNext").onclick = () => {
      center = Math.min(t.trace.peaks.length - 35, center + 50);
      draw();
    };
    $("tCut").onclick = () => {
      center = t.traceCut;
      draw();
    };
    const nm = shortTrace(t.name);
    figs.set("trace-chrom", { name: `crisprscope_${nm}_chromatogram`, make: () => traceSvg(t, R.ref, center, 60) });
    figs.set("trace-comp", { name: `crisprscope_${nm}_allele_mix`, make: () => compositionBars(t.composition || []) });
    figs.set("trace-ab", { name: `crisprscope_${nm}_signal`, make: (W) => aberrantPlot(t.aberrant, ctrl ? ctrl.aberrant : null, t.traceCut, t.window, { W }) });
    bindExports(box);
    window.onresize = draw;
  }
  function sangerCsv(R) {
    const rows = [["trace", "result", "editing_pct", "frameshift_pct", "inframe_pct", "r_squared", "noise_pct", "direct_read", "alleles"]];
    for (const t of R.traces) {
      rows.push([
        t.name,
        t.error ? "error: " + t.error : verdict(t).replace(/<[^>]+>/g, ""),
        fx(t.editing),
        fx(t.frameshift),
        fx(t.inframe),
        t.r2 != null ? t.r2.toFixed(4) : "",
        fx(t.noise),
        directText(t).replace(/<[^>]+>/g, ""),
        (t.composition || []).filter((c) => c.pct >= 0.5).map((c) => `${c.size}:${c.pct.toFixed(2)}`).join(" ")
      ]);
    }
    return toCsv(rows);
  }
  var fx = (v) => v == null ? "" : v.toFixed(2);
  function renderNgs(R) {
    const st = R.stats;
    let h = demoBanner("ngs");
    h += `<div class="section-title"><h2>Amplicon sequencing results</h2><span class="sub">${esc2(R.files.join(" + "))}, ${R.seconds.toFixed(1)} s</span></div>`;
    h += `<div class="card"><div class="stats-row">
    <span>Read ${st.total.toLocaleString()} ${R.files.length > 1 ? "pairs" : "reads"}</span>
    <span><b>${st.merged.toLocaleString()}</b> pairs joined</span>
    <span><b>${st.single.toLocaleString()}</b> used as single reads</span>
    <span><b>${st.unassigned.toLocaleString()}</b> did not match any reference</span>
    <span><b>${st.tooShort.toLocaleString()}</b> too short after trimming</span></div>
    ${R.unassignedTop.length && st.unassigned > 0.2 * st.total ? `<div class="note warn" style="margin-top:12px"><strong>${pct(100 * st.unassigned / st.total, 0)} of reads did not match your reference.</strong> They may come from other amplicons in the same run. Most common starts: ${R.unassignedTop.slice(0, 4).map(([s, n]) => `<code>${esc2(s)}</code> (${n.toLocaleString()})`).join(", ")}. Add those amplicons as extra FASTA records to analyze them too.</div>` : ""}
  </div>`;
    R.results.forEach((a, ai) => {
      h += ampliconSection(a, ai);
    });
    $("results").innerHTML = h;
    R.results.forEach((a, ai) => {
      if (!a.sites) return;
      a.sites.forEach((st2, si) => {
        const x = siteView(a, st2, si);
        const el = $(`site-${ai}-${si}`);
        if (!el) return;
        bindExports(el);
        const sel = el.querySelector("[data-nalleles]");
        if (sel) sel.onchange = () => {
          el.querySelector(".allele-fig-wrap").innerHTML = ngsAlleleFigure(x, +sel.value);
        };
        const b = el.querySelector("[data-csv]");
        if (b) b.onclick = () => downloadText(`crisprscope_${x.file}_alleles.csv`, allelesCsv(x));
        const s = el.querySelector("[data-csvpos]");
        if (s) s.onclick = () => downloadText(`crisprscope_${x.file}_positions.csv`, positionsCsv(x));
      });
    });
  }
  function siteView(a, st, si) {
    const base = a.name.replace(/[^\w.-]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
    return {
      name: a.name,
      ref: a.ref,
      q: st.q,
      cut: st.cut,
      guide: st.auto ? null : st,
      candidates: st.candidates,
      autoCut: !!st.auto,
      noJoin: st.noJoin,
      file: a.sites.length > 1 ? `${base}_site${si + 1}` : base,
      multi: a.sites.length > 1,
      si
    };
  }
  function ampliconSection(a, ai) {
    if (a.empty) return `<div class="card"><h3>${esc2(a.name)}</h3><div class="note warn" style="margin-top:10px">No reads matched this reference. Check that the sequence is the amplicon you sequenced.</div></div>`;
    let h = `<div id="amp-${ai}" class="results" style="gap:20px">`;
    h += `<div class="section-title"><h2 style="font-size:20px">${esc2(a.name)}</h2><span class="sub">${a.ref.length} bp reference, ${a.reads.toLocaleString()} reads matched, ${a.uniques.toLocaleString()} distinct sequences, aligned on ${esc2(a.engine)} in ${a.alignSeconds.toFixed(1)} s</span></div>`;
    if (a.sites.length > 1) {
      const B2 = a.between;
      h += `<div class="note"><strong>${a.sites.length} cut sites in this amplicon</strong> (${a.sites.map((st) => `after base ${st.cut}`).join(" and ")}). Each site is measured on its own below. Reads that join both cut sites by removing the DNA between them: <strong>${B2.joined.toLocaleString()}</strong> of ${B2.spanning.toLocaleString()} reads that cover both sites${B2.sizes.length ? ` (most common size ${B2.sizes[0][0]} bp)` : ""}. Short PCR products are copied more easily than full-length ones, so treat this share as an upper estimate.</div>`;
    }
    a.sites.forEach((st, si) => {
      const x = siteView(a, st, si);
      if (x.multi) h += `<div class="section-title" style="margin-top:6px"><h2 style="font-size:18px">Cut site ${si + 1}</h2><span class="sub">${st.protospacer ? `guide ${esc2(st.protospacer)}` : "found from the data"}, cut after base ${st.cut}</span></div>`;
      h += `<div id="site-${ai}-${si}" class="results" style="gap:20px">${siteSection(x, `${ai}-${si}`)}</div>`;
    });
    return h + "</div>";
  }
  function siteSection(a, id) {
    const q = a.q, S = q.summary, N = S.reads || 1;
    const eff = 100 * S.modified / N, fs = 100 * S.frameshift / N, inf = 100 * S.inframe / N;
    const autoText = a.autoCut ? `the most reads with indels meet after reference base ${a.cut}` : "";
    const hist = q.sizeHist.map(([s, v]) => [s, 100 * v / N]);
    const maxDel = Math.min(60, Math.max(30, ...q.sizeHist.filter(([s, v]) => s < 0 && v / N > 2e-3).map(([s]) => -s)));
    const parts = [
      { label: "Unmodified", value: S.unmodified, cls: "c-wt" },
      { label: "Frameshift", value: S.frameshift, cls: "c-fs" },
      { label: "In-frame", value: S.inframe, cls: "c-if" }
    ];
    let h = guideNote(a.guide, a.candidates, autoText);
    if (a.noJoin && a.noJoin.reads) {
      const J = a.noJoin, n = J.reads || 1;
      h += `<div class="note">Without the reads that join both cut sites: <strong>${pct(100 * J.modified / n)}</strong> edited at this site (${pct(100 * J.frameshift / n)} frameshift, ${pct(100 * J.inframe / n)} in-frame) among ${num(J.reads)} reads.</div>`;
    }
    h += `<div class="kpis">
    ${kpi("Reads covering the cut", num(S.reads), `${num(S.notCovering)} did not reach it`, "var(--accent2)")}
    ${kpi("Editing efficiency", pct(eff), "reads with an indel at the cut", "var(--del)")}
    ${kpi("Frameshift", pct(fs), "length not a multiple of 3", "var(--fs)")}
    ${kpi("In-frame", pct(inf), "length a multiple of 3", "var(--if)")}
  </div>`;
    h += `<div class="two">
    <div class="card"><div class="card-head"><div><h3>Outcome of all reads</h3><div class="sub">Window: \xB1${q.window} bp around the cut</div></div>${expButtons(`donut-${id}`, "")}</div>${donut(parts, pct(eff), "edited")}
      <ul class="legend-list">${parts.map((p) => `<li><span class="sw ${p.cls}" style="background:var(--${p.cls.slice(2)})"></span>${p.label}<span class="pct">${pct(100 * p.value / N)}</span></li>`).join("")}</ul></div>
    <div class="card"><div class="card-head"><div><h3>Indel sizes</h3><div class="sub">Percent of all reads covering the cut</div></div>${expButtons(`hist-${id}`)}</div>${indelBars(hist, { min: -maxDel, max: 15 })}</div>
  </div>`;
    h += `<div class="card"><div class="card-head"><div><h3>Where the changes are</h3><div class="sub">Share of reads with a deletion or insertion at each position. A peak at the cut site is what real CRISPR edits look like; flat noise elsewhere is sequencing error.</div></div><div class="tool-row">${expButtons(`pos-${id}`)}<button class="btn small" data-csvpos>CSV</button></div></div>${positionPlot(q.positions, a.cut, a.guide)}</div>`;
    const nm = a.file;
    figs.set(`donut-${id}`, { name: `crisprscope_${nm}_outcome`, make: () => outcomeFigure(parts, N, pct(eff)) });
    figs.set(`hist-${id}`, { name: `crisprscope_${nm}_indel_sizes`, make: (W) => indelBars(hist, { min: -maxDel, max: 15, W }) });
    figs.set(`pos-${id}`, { name: `crisprscope_${nm}_indel_positions`, make: (W) => positionPlot(q.positions, a.cut, a.guide, { W }) });
    figs.set(`alleles-${id}`, { name: `crisprscope_${nm}_alleles`, make: () => ngsAlleleFigure(a, +(document.querySelector(`#site-${id} [data-nalleles]`)?.value || 10)) });
    h += `<div class="card"><div class="card-head"><div><h3>Allele figure</h3><div class="sub">The most common alleles, ready for a paper. Bases are colored, deletions are dashes and insertions are purple bars.</div></div>
    <div class="tool-row"><label class="mini">Show <select data-nalleles style="width:auto;padding:4px 8px"><option>5</option><option selected>10</option><option>15</option><option>20</option></select> alleles</label>${expButtons(`alleles-${id}`)}</div></div>
    <div class="fig-wrap allele-fig-wrap">${ngsAlleleFigure(a, 10)}</div></div>`;
    const top = q.alleles.slice(0, 25);
    h += `<div class="card"><div class="card-head"><div><h3>Most common alleles</h3><div class="sub">Sequence around the cut. <span class="seq"><b class="bd">-</b></span> deleted base, <span class="seq"><b class="bi">A</b></span> inserted base, <span class="seq cutmark">|</span> cut site.</div></div><button class="btn small" data-csv>Download all alleles (CSV)</button></div>
    <div class="tbl-wrap"><table><thead><tr><th class="num">Reads</th><th class="num">Share</th><th>Type</th><th>Sequence</th><th>Change</th></tr></thead><tbody>
    <tr><td></td><td></td><td><span class="mini">Reference</span></td><td class="seq">${alleleHtml(q.alleles.find((x) => x.key === "WT")?.view || null, q, a, true)}</td><td></td></tr>
    ${top.map((al) => `<tr><td class="num">${num(al.count)}</td><td class="num">${pct(100 * al.count / N, 2)}</td><td><span class="pill ${al.type === "Unmodified" ? "wt" : al.type === "Frameshift" ? "fs" : "if"}">${al.type}</span></td><td class="seq">${alleleHtml(al.view, q, a)}</td><td class="mini">${esc2(al.desc)}</td></tr>`).join("")}
    </tbody></table></div></div>`;
    return h;
  }
  function outcomeFigure(parts, N, center) {
    const ring = donut(parts, center, "edited").replace('<svg viewBox="0 0 200 200"', '<svg x="10" y="10" width="200" height="200" viewBox="0 0 200 200"');
    let leg = "";
    parts.forEach((p, i) => {
      const y = 70 + i * 34;
      leg += `<rect class="${p.cls}" x="240" y="${y - 9}" width="18" height="18" rx="4"/><text class="tick" x="268" y="${y}" dominant-baseline="central">${p.label}</text><text class="val" x="470" y="${y}" text-anchor="end" dominant-baseline="central">${pct(100 * p.value / N)}</text>`;
    });
    return `<svg viewBox="0 0 490 220" class="chart" role="img">${ring}${leg}</svg>`;
  }
  function alleleHtml(view, q, a, refRow) {
    if (!view) {
      if (refRow) return esc2(a.ref.slice(q.viewStart, q.viewStart + 50));
      return '<span class="mini">read does not span the whole window</span>';
    }
    let out = "", refIdx = q.viewStart, marked = false;
    for (let c = 0; c < view.ref.length; c++) {
      const rb = view.ref[c], qb = view.read[c];
      if (!marked && refIdx >= a.cut) {
        out += '<span class="cutmark">|</span>';
        marked = true;
      }
      const show = refRow ? rb : qb;
      if (refRow) {
        out += rb === "-" ? " " : rb;
      } else if (rb === "-") out += `<b class="bi">${qb}</b>`;
      else if (qb === "-") out += '<b class="bd">-</b>';
      else if (qb !== rb) out += `<b class="bs">${show}</b>`;
      else out += show;
      if (rb !== "-") refIdx++;
    }
    return out;
  }
  function allelesCsv(a) {
    const N = a.q.summary.reads || 1;
    const rows = [["reads", "percent", "type", "net_indel_bp", "change", "aligned_reference", "aligned_read"]];
    for (const al of a.q.alleles) rows.push([al.count, (100 * al.count / N).toFixed(4), al.type, al.net, al.desc || "", al.view ? al.view.ref : "", al.view ? al.view.read : ""]);
    return toCsv(rows);
  }
  function positionsCsv(a) {
    const rows = [["position_1based", "reference_base", "reads_covering", "deleted_fraction", "insertion_fraction", "substitution_fraction"]];
    for (const p of a.q.positions) rows.push([p.j + 1, a.ref[p.j], Math.round(p.cov), p.del.toFixed(5), p.ins.toFixed(5), p.sub.toFixed(5)]);
    return toCsv(rows);
  }
  function toCsv(rows) {
    return rows.map((r) => r.map((v) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(",")).join("\n");
  }
  function downloadText(name, text, type = "text/csv") {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2e3);
  }
  var figs = /* @__PURE__ */ new Map();
  function figSettings() {
    return { widthMm: +$("figWidth").value || 180, dpi: +$("figDpi").value || 300, transparent: $("figTransparent").checked };
  }
  function expButtons(id, label = "Export") {
    return `<span class="exp" title="Save as a publication figure (size and resolution are in Settings)"><span class="exp-l">${label}</span><button data-fig="${id}" data-fmt="svg">SVG</button><button data-fig="${id}" data-fmt="png">PNG</button><button data-fig="${id}" data-fmt="jpg">JPG</button></span>`;
  }
  function bindExports(root) {
    root.querySelectorAll("[data-fig]").forEach((b) => b.onclick = async () => {
      const f = figs.get(b.dataset.fig);
      if (!f) return;
      b.disabled = true;
      try {
        await exportFigure(f.name, f.make, b.dataset.fmt, figSettings());
      } catch (e) {
        alert("Could not export the figure: " + e.message);
      } finally {
        b.disabled = false;
      }
    });
  }
  function ngsAlleleFigure(a, n, flank = 20) {
    const q = a.q, N = q.summary.reads || 1;
    const wt = q.alleles.find((x) => x.key === "WT");
    const lo = q.viewStart, c0 = a.cut - lo - flank, c1 = a.cut - lo + flank;
    const refView = wt ? wt.view : { ref: a.ref.slice(lo, lo + 50), read: a.ref.slice(lo, lo + 50) };
    const refCols = viewToColumns(refView).slice(Math.max(0, c0), c1);
    const rows = q.alleles.filter((al) => al.view).slice(0, n).map((al) => ({
      cols: viewToColumns(al.view).slice(Math.max(0, c0), c1),
      left: al.type === "Unmodified" ? "Unmodified" : al.desc.replace(/ \(([ACGTN]+)\)/g, " $1"),
      right: `${(100 * al.count / N).toFixed(2)}%`,
      right2: al.count.toLocaleString()
    }));
    return alleleFigure(refCols, rows, a.cut - lo - Math.max(0, c0), { leftLabel: true, rightHeaders: ["Reads (%)", "Reads"] });
  }
  function sangerCloneFigure(R, flank = 20) {
    const lo = R.cut - flank, hi = R.cut + flank;
    const rows = [];
    for (const t of R.traces) {
      if (t.error || !t.directAln || !(t.clonal || t.isControl)) continue;
      const al = t.directAln.aln;
      if (al.refStart > lo || al.refEnd < hi) continue;
      const v = alleleView(t.directAln.read, R.ref, al, lo, hi);
      const size2 = t.clonal ? t.clonal.size : 0;
      rows.push({ cols: viewToColumns(v), left: shortTrace(t.name), right: t.isControl ? "control" : size2 === 0 ? "no indel" : `${size2 > 0 ? "+" : ""}${size2} bp` });
    }
    if (!rows.length) return null;
    const refCols = [...R.ref.slice(lo, hi)].map((r) => ({ r, b: r, ins: "" }));
    return alleleFigure(refCols, rows, flank, { leftLabel: true, rightHeaders: ["Indel", ""] });
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const el = document.createElement("script");
      el.src = src;
      el.onload = res;
      el.onerror = () => rej(new Error(`could not load ${src}`));
      document.head.appendChild(el);
    });
  }
  function b64File(name, b64) {
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new File([u], name);
  }
  $("demoBtn").onclick = async () => {
    if (state.mode === "about") setMode("sanger");
    const btn = $("demoBtn");
    btn.disabled = true;
    btn.textContent = "Loading...";
    status("Loading demo files", null);
    try {
      const key = state.mode === "sanger" ? "sanger" : "ngs";
      const g = window.CRISPRSCOPE_DEMO || (window.CRISPRSCOPE_DEMO = {});
      if (!g[key]) await loadScript(`demo/demo-${key}.js`);
      const d = g[key];
      $("refInput").value = d.reference;
      $("guideInput").value = d.guide || "";
      updateRefInfo();
      if (key === "sanger") {
        state.sanger = d.files.map((f) => b64File(f.name, f.b64));
        listSanger();
        $("controlSelect").value = d.control;
        state.demoNote.sanger = true;
      } else {
        state.ngs.r1 = b64File(d.files[0].name, d.files[0].b64);
        state.ngs.r2 = b64File(d.files[1].name, d.files[1].b64);
        listNgs();
        state.demoNote.ngs = true;
      }
      await run();
    } catch (e) {
      showError("Could not load the demo files: " + e.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Load demo";
    }
  };
  window.addEventListener("error", (e) => showError(`Unexpected error: ${e.message}`));
  window.addEventListener("unhandledrejection", (e) => showError(`Unexpected error: ${e.reason && e.reason.message ? e.reason.message : e.reason}`));
  setMode("sanger");
})();
