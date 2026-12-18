export const MB_VERSION = 1,
  SIDE_ABI = 2,
  ZONES = [
    [809500672, 1056964608],
    [1073741824, 1879048192],
  ],
  CLIENT_ZONE = [1610612736, 1879048192],
  CATALOG_B0 = 1073741824;
const K64 = 65536,
  align64k = (n) => Math.ceil(n / K64) * K64,
  hex = (n) => "0x" + (n >>> 0).toString(16),
  td = new TextDecoder(),
  te = new TextEncoder(),
  rdU = (b, o) => {
    let r = 0,
      s = 0,
      x;
    do ((x = b[o++]), (r += (x & 127) * 2 ** s), (s += 7));
    while (x & 128);
    return [r, o];
  },
  rdS = (b, o) => {
    let r = 0,
      s = 0,
      x;
    do ((x = b[o++]), (r += (x & 127) * 2 ** s), (s += 7));
    while (x & 128);
    return (x & 64 && (r -= 2 ** s), [r, o]);
  },
  encU = (n) => {
    const o = [];
    do {
      let x = n % 128;
      ((n = Math.floor(n / 128)), n && (x |= 128), o.push(x));
    } while (n);
    return o;
  },
  padU5 = (n) => (
    (n >>>= 0),
    [(n & 127) | 128, ((n >>> 7) & 127) | 128, ((n >>> 14) & 127) | 128, ((n >>> 21) & 127) | 128, (n >>> 28) & 15]
  ),
  padS5 = (n) => (
    (n |= 0),
    [(n & 127) | 128, ((n >> 7) & 127) | 128, ((n >> 14) & 127) | 128, ((n >> 21) & 127) | 128, (n >> 28) & 127]
  ),
  rdName = (b, o) => {
    const [n, p] = rdU(b, o);
    return [td.decode(b.subarray(p, p + n)), p + n];
  },
  encName = (s) => {
    const u = te.encode(s);
    return [...encU(u.length), ...u];
  },
  cat = (arrs) => {
    let n = 0;
    for (const a of arrs) n += a.length;
    const out = new Uint8Array(n);
    let o = 0;
    for (const a of arrs) (out.set(a, o), (o += a.length));
    return out;
  };
export function wasmSections(w) {
  if (w[0] !== 0 || w[1] !== 97 || w[2] !== 115 || w[3] !== 109) throw new Error("not a wasm module");
  const out = [];
  for (let o = 8; o < w.length;) {
    const id = w[o],
      [size, p] = rdU(w, o + 1),
      s = { id, at: o, off: p, size, body: w.subarray(p, p + size) };
    (id === 0 && ([s.name] = rdName(w, p)), out.push(s), (o = p + size));
  }
  return out;
}
const sectionBytes = (id, body) => cat([new Uint8Array([id, ...encU(body.length)]), body]),
  customBody = (name, payload) => cat([new Uint8Array(encName(name)), payload]);
function skipLimits(b, o) {
  const fl = b[o++];
  return (([, o] = rdU(b, o)), fl & 1 && ([, o] = rdU(b, o)), o);
}
function parseImports(b) {
  const out = [];
  let [n, o] = rdU(b, 0);
  for (let i = 0; i < n; i++) {
    const at = o;
    let mod, nm;
    (([mod, o] = rdName(b, o)), ([nm, o] = rdName(b, o)));
    const kind = b[o++],
      descAt = o;
    if (kind === 0) [, o] = rdU(b, o);
    else if (kind === 1) (o++, (o = skipLimits(b, o)));
    else if (kind === 2) o = skipLimits(b, o);
    else if (kind === 3) o += 2;
    else if (kind === 4) (o++, ([, o] = rdU(b, o)));
    else throw new Error("import kind " + kind);
    out.push({ mod, name: nm, kind, at, descAt, end: o });
  }
  return out;
}
function parseExports(b) {
  const out = [];
  let [n, o] = rdU(b, 0);
  for (let i = 0; i < n; i++) {
    let nm;
    [nm, o] = rdName(b, o);
    const kind = b[o++];
    let idx;
    (([idx, o] = rdU(b, o)), out.push({ name: nm, kind, idx }));
  }
  return out;
}
function parseCode(b) {
  const out = [];
  let [n, o] = rdU(b, 0);
  for (let i = 0; i < n; i++) {
    const [sz, p] = rdU(b, o);
    (out.push({ at: o, off: p, size: sz }), (o = p + sz));
  }
  return out;
}
function parseData(b) {
  const out = [];
  let [n, o] = rdU(b, 0);
  for (let i = 0; i < n; i++) {
    const at = o;
    let fl;
    [fl, o] = rdU(b, o);
    let mem = 0,
      expr = null;
    if ((fl === 2 && ([mem, o] = rdU(b, o)), fl === 0 || fl === 2)) {
      const e0 = o;
      for (; b[o] !== 11;) o++;
      (o++, (expr = b.subarray(e0, o)));
    }
    const [sz, p] = rdU(b, o);
    (out.push({ at, flags: fl, mem, expr, dataOff: p, size: sz, bytes: b.subarray(p, p + sz) }), (o = p + sz));
  }
  return out;
}
function parseSymbols(b) {
  let [ver, o] = rdU(b, 0);
  if (ver !== 2) throw new Error("linking version " + ver);
  const syms = [];
  for (; o < b.length;) {
    const type = b[o++];
    let size;
    [size, o] = rdU(b, o);
    const end = o + size;
    if (type === 8) {
      let n;
      [n, o] = rdU(b, o);
      for (let i = 0; i < n; i++) {
        const kind = b[o++];
        let flags;
        [flags, o] = rdU(b, o);
        const s = { kind, flags, undef: !!(flags & 16) };
        if (kind === 0 || kind === 2 || kind === 4 || kind === 5)
          (([s.index, o] = rdU(b, o)), (!s.undef || flags & 64) && ([s.name, o] = rdName(b, o)));
        else if (kind === 1)
          (([s.name, o] = rdName(b, o)),
            s.undef || (([s.seg, o] = rdU(b, o)), ([s.segOff, o] = rdU(b, o)), ([s.size, o] = rdU(b, o))));
        else if (kind === 3) [s.index, o] = rdU(b, o);
        else throw new Error("symbol kind " + kind);
        syms.push(s);
      }
    }
    o = end;
  }
  return syms;
}
const RELOC_ADDEND = new Set([3, 4, 5, 8, 9, 11, 14, 15, 16, 17, 21, 22, 23, 25]);
function parseRelocs(b) {
  let [secIdx, o] = rdU(b, 0),
    n;
  [n, o] = rdU(b, o);
  const out = [];
  for (let i = 0; i < n; i++) {
    const type = b[o++];
    let off,
      index,
      addend = 0;
    (([off, o] = rdU(b, o)),
      ([index, o] = rdU(b, o)),
      RELOC_ADDEND.has(type) && ([addend, o] = rdS(b, o)),
      out.push({ type, off, index, addend }));
  }
  return { secIdx, relocs: out };
}
function initMemoryDests(body) {
  let o = 0,
    n;
  [n, o] = rdU(body, o);
  for (let i = 0; i < n; i++) (([, o] = rdU(body, o)), o++);
  const stack = [],
    dests = new Map(),
    fills = [],
    memarg = () => {
      (([, o] = rdU(body, o)), ([, o] = rdU(body, o)));
    };
  for (; o < body.length;) {
    const op = body[o++];
    if (op === 65) {
      let v;
      (([v, o] = rdS(body, o)), stack.push(v >>> 0));
      continue;
    }
    if (op === 66) {
      (([, o] = rdS(body, o)), stack.push(null));
      continue;
    }
    if (op === 2 || op === 3 || op === 4) {
      o++;
      continue;
    }
    if (op === 11 || op === 26 || op === 15 || op === 0 || op === 1) {
      stack.length = 0;
      continue;
    }
    if (op === 12 || op === 13) {
      (([, o] = rdU(body, o)), (stack.length = 0));
      continue;
    }
    if (op === 14) {
      let c;
      [c, o] = rdU(body, o);
      for (let k = 0; k <= c; k++) [, o] = rdU(body, o);
      stack.length = 0;
      continue;
    }
    if (op === 32 || op === 33 || op === 34 || op === 35 || op === 36) {
      if (op === 36) throw new Error("__wasm_init_memory sets a global (TLS data is not supported)");
      (([, o] = rdU(body, o)), stack.push(null));
      continue;
    }
    if (op === 252) {
      let sub;
      if ((([sub, o] = rdU(body, o)), sub === 8)) {
        let seg;
        (([seg, o] = rdU(body, o)), o++);
        const [d] = stack.slice(-3);
        (dests.set(seg, d), (stack.length = 0));
        continue;
      }
      if (sub === 9) {
        [, o] = rdU(body, o);
        continue;
      }
      if (sub === 11) {
        o++;
        const [d, , sz] = stack.slice(-3);
        (fills.push([d, sz]), (stack.length = 0));
        continue;
      }
      throw new Error("__wasm_init_memory: 0xfc " + sub);
    }
    if (op === 254) {
      let sub;
      (([sub, o] = rdU(body, o)), memarg(), (stack.length = 0));
      continue;
    }
    if (op === 106 || op === 107) {
      ((stack.length = 0), stack.push(null));
      continue;
    }
    throw new Error("__wasm_init_memory: opcode 0x" + op.toString(16));
  }
  return { dests, fills };
}
export function finalizeSide(linked, { meta, segs, dir64 = [], reloc = !0 }) {
  const w = new Uint8Array(linked),
    secs = wasmSections(w),
    sec = (id) => secs.find((s) => s.id === id),
    custom = (name) => secs.find((s) => s.id === 0 && s.name === name),
    b0 = meta.base,
    imgEnd = b0 + meta.imageTop,
    dataBase = b0 + align64k(meta.imageTop),
    sites = { leb: [], sleb: [], i32: [], i64: [] },
    out = w.slice(),
    codeSites = [],
    dataRelocs = [];
  if (reloc) {
    const lk = custom("linking");
    if (!lk) throw new Error("no linking section: link with --emit-relocs");
    const [, p0] = rdName(w, lk.off),
      syms = parseSymbols(w.subarray(p0, lk.off + lk.size)),
      img = syms.findIndex((s) => s.kind === 1 && s.name === "__side_img"),
      secIndex = new Map(secs.map((s, i) => [i, s]));
    for (const rs of secs.filter((s) => s.id === 0 && /^reloc\./.test(s.name))) {
      const [, p] = rdName(w, rs.off),
        { secIdx, relocs } = parseRelocs(w.subarray(p, rs.off + rs.size)),
        target = secIndex.get(secIdx);
      for (const r of relocs) {
        if (r.type !== 3 && r.type !== 4 && r.type !== 5) continue;
        const sym = syms[r.index];
        if (!sym || sym.kind !== 1) continue;
        if (sym.undef && r.index !== img) throw new Error(`relocation against undefined data symbol ${sym.name}`);
        const at = target.off + r.off,
          isImg = r.index === img;
        target.id === 10
          ? codeSites.push({ at, type: r.type, img: isImg, addend: r.addend })
          : target.id === 11 && dataRelocs.push({ secOff: r.off, type: r.type, img: isImg, addend: r.addend });
      }
    }
    for (const s of codeSites) s.img && out.set(s.type === 3 ? padU5(b0 + s.addend) : padS5(b0 + s.addend), s.at);
  }
  const impSec = sec(2),
    imps = parseImports(impSec.body),
    memImp = imps.find((i) => i.kind === 2);
  if (!memImp) throw new Error("no memory import");
  const nFuncImports = imps.filter((i) => i.kind === 0).length;
  if (imps.some((i) => i.kind === 3)) throw new Error("unexpected global import");
  const memFl = impSec.body[memImp.descAt],
    [, mo] = rdU(impSec.body, memImp.descAt + 1),
    memDesc = new Uint8Array([memFl, ...padU5(1), ...(memFl & 1 ? padU5(rdU(impSec.body, mo)[0]) : [])]),
    spImport = new Uint8Array([...encName("env"), ...encName("__stack_pointer"), 3, 127, 1]),
    impBody = cat([
      new Uint8Array(encU(imps.length + 1)),
      impSec.body.subarray(rdU(impSec.body, 0)[1], memImp.descAt),
      memDesc,
      impSec.body.subarray(memImp.end),
      spImport,
    ]),
    gSec = sec(6),
    spExp = parseExports(sec(7).body).find((e) => e.kind === 3 && e.name === "__stack_pointer");
  if (!spExp || spExp.idx !== 0) throw new Error("__stack_pointer is not global 0");
  let [ng, g0] = rdU(gSec.body, 0);
  if (gSec.body[g0] !== 127 || gSec.body[g0 + 1] !== 1 || gSec.body[g0 + 2] !== 65)
    throw new Error("__stack_pointer layout unexpected");
  const [stackTop, g1] = rdS(gSec.body, g0 + 3);
  if (gSec.body[g1] !== 11) throw new Error("__stack_pointer init unexpected");
  const gBody = cat([new Uint8Array(encU(ng - 1)), gSec.body.subarray(g1 + 1)]),
    startSec = sec(8),
    [startFn] = startSec ? rdU(startSec.body, 0) : [-1],
    code = parseCode(sec(10).body);
  let dests = new Map(),
    fills = [];
  if (startFn >= 0) {
    const f = code[startFn - nFuncImports];
    ({ dests, fills } = initMemoryDests(sec(10).body.subarray(f.off, f.off + f.size)));
    const at = sec(10).off + f.off;
    (out.fill(1, at, at + f.size), (out[at] = 0), (out[at + f.size - 1] = 11));
  }
  const dSec = sec(11),
    oldSegs = parseData(dSec.body);
  let cEnd = dataBase;
  const newSegs = [],
    newIdx = new Map();
  for (let i = 0; i < oldSegs.length; i++) {
    const s = oldSegs[i];
    if (s.flags !== 1) throw new Error(`segment ${i}: active C data is unexpected`);
    const d = dests.get(i);
    if (d === void 0) {
      if (s.bytes.some((x) => x)) throw new Error(`passive segment ${i} has no destination`);
      continue;
    }
    (newIdx.set(i, newSegs.length),
      newSegs.push({ addr: d, bytes: s.bytes, from: s }),
      (cEnd = Math.max(cEnd, d + s.size)));
  }
  for (const [d, sz] of fills) cEnd = Math.max(cEnd, (d >>> 0) + (sz >>> 0));
  for (const s of segs) newSegs.push({ addr: s.offset >>> 0, bytes: s.bytes, image: !0 });
  const dataEnd = Math.max(cEnd, stackTop >>> 0),
    resEnd = align64k(dataEnd),
    segOfOld = (secOff) => {
      for (let i = 0; i < oldSegs.length; i++) {
        const s = oldSegs[i];
        if (secOff >= s.dataOff && secOff < s.dataOff + s.size) return [i, secOff - s.dataOff];
      }
      return [-1, 0];
    },
    dataSites = [];
  for (const r of dataRelocs) {
    const [i, off] = segOfOld(r.secOff);
    if (i < 0 || !newIdx.has(i)) throw new Error("data relocation outside a kept segment");
    dataSites.push({ seg: newIdx.get(i), off, img: r.img, addend: r.addend });
  }
  const parts = [new Uint8Array(encU(newSegs.length))];
  let pos = parts[0].length;
  const segAt = [];
  for (const s of newSegs) {
    const head = new Uint8Array([0, 65, ...padS5(s.addr), 11, ...encU(s.bytes.length)]);
    (segAt.push({ exprAt: pos + 2, dataAt: pos + head.length }),
      parts.push(head, s.bytes),
      (pos += head.length + s.bytes.length));
  }
  const dBody = cat(parts);
  for (const ds of dataSites) {
    const at = segAt[ds.seg].dataAt + ds.off,
      dvw = new DataView(dBody.buffer, dBody.byteOffset + at, 4);
    ds.img && dvw.setUint32(0, (b0 + ds.addend) >>> 0, !0);
  }
  const imgSegs = newSegs.map((s, i) => [s, segAt[i]]).filter(([s]) => s.image),
    dir64Sites = [];
  for (const rva of dir64) {
    const va = b0 + rva,
      hit = imgSegs.find(([s]) => va >= s.addr && va + 8 <= s.addr + s.bytes.length);
    hit && dir64Sites.push(hit[1].dataAt + (va - hit[0].addr));
  }
  const keep = [];
  let dataCountDone = !1;
  for (const s of secs)
    (s.id === 0 && (s.name === "linking" || /^reloc\./.test(s.name))) ||
      (s.id !== 8 &&
        (s.id === 2
          ? keep.push({ id: 2, body: impBody })
          : s.id === 6
            ? keep.push({ id: 6, body: gBody })
            : s.id === 10
              ? keep.push({ id: 10, body: out.subarray(s.off, s.off + s.size), code: !0 })
              : s.id === 11
                ? keep.push({ id: 11, body: dBody, data: !0 })
                : s.id === 12
                  ? (keep.push({ id: 12, body: new Uint8Array(encU(newSegs.length)) }), (dataCountDone = !0))
                  : keep.push({ id: s.id, body: s.body })));
  if (!dataCountDone) {
    const ci = keep.findIndex((k) => k.id === 10);
    keep.splice(ci, 0, { id: 12, body: new Uint8Array(encU(newSegs.length)) });
  }
  const chunks = [w.subarray(0, 8)];
  let fileOff = 8,
    codeStart = 0,
    dataStart = 0;
  for (const k of keep) {
    const head = new Uint8Array([k.id, ...encU(k.body.length)]);
    (k.code && (codeStart = fileOff + head.length),
      k.data && (dataStart = fileOff + head.length),
      chunks.push(head, k.body),
      (fileOff += head.length + k.body.length));
  }
  const codeOld = sec(10).off;
  for (const s of codeSites) (s.type === 3 ? sites.leb : sites.sleb).push(codeStart + (s.at - codeOld));
  for (const sa of segAt) sites.sleb.push(dataStart + sa.exprAt);
  for (const ds of dataSites) sites.i32.push(dataStart + segAt[ds.seg].dataAt + ds.off);
  for (const at of dir64Sites) sites.i64.push(dataStart + at);
  const body = cat(chunks),
    rb = reloc ? encodeRebase(b0, sites) : null,
    wasm = rb ? cat([body, sectionBytes(0, customBody("gdw.rebase", rb))]) : body,
    m = {
      ...meta,
      dataBase,
      resEnd,
      stackTop: stackTop >>> 0,
      initialMemory: resEnd,
      sharedStack: !0,
      reserve: resEnd - b0,
      bytes: wasm.length,
      parts: ["mod.wasm"],
      reloc: rb ? { b0, sites: sites.leb.length + sites.sleb.length + sites.i32.length + sites.i64.length } : null,
    };
  if (cEnd > resEnd || imgEnd > dataBase) throw new Error("layout overflow");
  return { wasm, meta: m };
}
function encodeRebase(b0, sites) {
  const out = [1, b0 & 255, (b0 >>> 8) & 255, (b0 >>> 16) & 255, b0 >>> 24];
  for (const k of ["leb", "sleb", "i32", "i64"]) {
    const a = sites[k].slice().sort((x, y) => x - y);
    out.push(...encU(a.length));
    let prev = 0;
    for (const v of a) {
      for (const x of encU(v - prev)) out.push(x);
      prev = v;
    }
  }
  return new Uint8Array(out);
}
function decodeRebase(b) {
  if (b[0] !== 1) throw new Error("rebase table version " + b[0]);
  const b0 = (b[1] | (b[2] << 8) | (b[3] << 16) | (b[4] << 24)) >>> 0;
  let o = 5;
  const sites = {};
  for (const k of ["leb", "sleb", "i32", "i64"]) {
    let n;
    [n, o] = rdU(b, o);
    const a = new Array(n);
    let prev = 0;
    for (let i = 0; i < n; i++) {
      let d;
      (([d, o] = rdU(b, o)), (prev += d), (a[i] = prev));
    }
    sites[k] = a;
  }
  return { b0, sites };
}
export function rebaseInfo(wasm) {
  const s = wasmSections(wasm).find((x) => x.id === 0 && x.name === "gdw.rebase");
  if (!s) return null;
  const [, p] = rdName(wasm, s.off);
  return { ...decodeRebase(wasm.subarray(p, s.off + s.size)), at: p };
}
export function rebaseSide(wasm, meta, newBase) {
  const info = rebaseInfo(wasm);
  if (!info) throw new Error(`${meta.id}: artifact is not relocatable`);
  const delta = (newBase - info.b0) | 0,
    out = new Uint8Array(wasm);
  if (delta) {
    const dv = new DataView(out.buffer, out.byteOffset, out.byteLength);
    for (const at of info.sites.leb) {
      const [v] = rdU(out, at);
      out.set(padU5(v + delta), at);
    }
    for (const at of info.sites.sleb) {
      const [v] = rdS(out, at);
      out.set(padS5(v + delta), at);
    }
    for (const at of info.sites.i32) dv.setUint32(at, (dv.getUint32(at, !0) + delta) >>> 0, !0);
    const d64 = BigInt(delta);
    for (const at of info.sites.i64) dv.setBigUint64(at, BigInt.asUintN(64, dv.getBigUint64(at, !0) + d64), !0);
    dv.setUint32(info.at + 1, newBase >>> 0, !0);
  }
  return { wasm: out, meta: moveMeta(meta, delta, info.b0) };
}
function moveMeta(meta, delta) {
  const mv = (v) => v && (v + delta) >>> 0,
    exports = {};
  for (const [k, v] of Object.entries(meta.exports ?? {})) exports[k] = v >= meta.base && v < meta.resEnd ? mv(v) : v;
  return {
    ...meta,
    base: mv(meta.base),
    dataBase: mv(meta.dataBase),
    resEnd: mv(meta.resEnd),
    stackTop: mv(meta.stackTop),
    initialMemory: mv(meta.resEnd),
    entry: mv(meta.entry),
    exec: meta.exec.map(([a, b]) => [mv(a), mv(b)]),
    tls: meta.tls
      ? { ...meta.tls, tpl: mv(meta.tls.tpl), idx: mv(meta.tls.idx), callbacks: meta.tls.callbacks.map(mv) }
      : null,
    exports,
    reloc: meta.reloc ? { ...meta.reloc, b0: mv(meta.reloc.b0) } : null,
  };
}
export function placeSides(items, { zones = ZONES, avoid = [] } = {}) {
  const used = avoid.map(([a, b]) => [a, b]),
    free = (a, b) => used.every(([x, y]) => b <= x || a >= y),
    inZone = (a, b) => zones.some(([lo, hi]) => a >= lo && b <= hi) && !(a < 1073741824 && b > 1056964608),
    out = [],
    take = (it, base) => {
      const span = it.meta.resEnd - it.meta.base;
      (used.push([base, base + span]), out.push({ ...it, base, moved: base !== it.meta.base }));
    };
  for (const it of items.filter((x) => !x.meta.reloc)) {
    const { base, resEnd } = it.meta;
    inZone(base, resEnd) && free(base, resEnd)
      ? take(it, base)
      : out.push({ ...it, base: null, why: `fixed reservation ${hex(base)}..${hex(resEnd)} collides` });
  }
  const rel = items
    .filter((x) => x.meta.reloc)
    .sort((a, b) => b.meta.resEnd - b.meta.base - (a.meta.resEnd - a.meta.base));
  for (const it of rel) {
    const span = it.meta.resEnd - it.meta.base;
    if (
      inZone(it.meta.base, it.meta.base + span) &&
      it.meta.base < 1073741824 &&
      free(it.meta.base, it.meta.base + span)
    ) {
      take(it, it.meta.base);
      continue;
    }
    let got = null;
    for (const [lo, hi] of zones) {
      let a = lo;
      const blockers = used.filter(([x, y]) => y > lo && x < hi).sort((p, q) => p[0] - q[0]);
      for (const [x, y] of blockers) {
        if (a + span <= x) break;
        a = Math.max(a, align64k(y));
      }
      if (a + span <= hi && free(a, a + span)) {
        got = a;
        break;
      }
    }
    got === null ? out.push({ ...it, base: null, why: `no room for ${hex(span)} bytes` }) : take(it, got);
  }
  const top = Math.max(0, ...out.filter((x) => x.base !== null).map((x) => x.base + (x.meta.resEnd - x.meta.base)));
  return { placed: out, skipHi: top <= 1073741824 ? 1073741824 : 1879048192 };
}
export const DEFAULT_KIT =
    "https://raw.githubusercontent.com/vantexsupport/gdweb-modkit/fa5346a2b3b36a183c14230318016e587f69b7b6/",
  DEFAULT_CATALOG =
    "https://raw.githubusercontent.com/vantexsupport/gdweb-modcat/fa683397ef569bca069fd9d442605e0b1bb65bc2/index.json",
  CATALOG_91 = null,
  catalogFor = (gd) => (gd === "2.2091" ? CATALOG_91 : DEFAULT_CATALOG),
  CFLAGS = [
    "--target=wasm32",
    "-O2",
    "-msimd128",
    "-mmultivalue",
    "-Xclang",
    "-target-abi",
    "-Xclang",
    "experimental-mv",
    "-matomics",
    "-mbulk-memory",
    "-mtail-call",
    "-mnontrapping-fptoint",
    "-msign-ext",
    "-ffreestanding",
    "-fno-strict-aliasing",
    "-fwrapv",
    "-fno-delete-null-pointer-checks",
    "-ffp-contract=off",
    "-Wno-unused-label",
    "-Wno-unused-variable",
    "-Wno-unused-value",
    "-Wno-parentheses-equality",
    "-Wno-unused-but-set-variable",
    "-Wno-constant-conversion",
    "-Wno-shift-count-overflow",
    "-Wno-tautological-constant-out-of-range-compare",
    "-Wno-integer-overflow",
  ],
  sideLinkArgs = (dataBase, out, objs) => [
    "clang",
    "--target=wasm32",
    "-nostdlib",
    "-Wl,--no-entry",
    "-Wl,--shared-memory",
    "-Wl,--import-memory",
    `-Wl,--max-memory=${4294967296}`,
    "-Wl,--export-table",
    "-Wl,--no-stack-first",
    `-Wl,--global-base=${dataBase}`,
    "-Wl,-z,stack-size=4096",
    "-Wl,--allow-undefined-file=side.syms",
    "-Wl,--export=__stack_pointer",
    "-Wl,--emit-relocs",
    "-o",
    out,
    ...objs,
  ],
  BIG_FN_LINES = 1e5;
export function biggestFn(t) {
  let best = 0,
    last = -1,
    line = 0;
  for (
    let i = t.indexOf(`
`);
    i >= 0;
    i = t.indexOf(
      `
`,
      i + 1,
    )
  )
    (line++, t.startsWith("RR F_", i + 1) && (last >= 0 && (best = Math.max(best, line - last)), (last = line)));
  return last >= 0 ? Math.max(best, line - last) : 0;
}
export const ehFlags = (prelude) =>
    prelude && prelude.includes("} EHJB;") ? ["-mexception-handling", "-mllvm", "-wasm-enable-sjlj"] : [],
  COLD_MARK = `/*mb:O0*/
`,
  COLD_O1_LINES = 4e4,
  MAX_LOCALS = 45e3,
  LEAN_O = ["-O1", "-Xclang", "-disable-llvm-passes"],
  VEC_RETRY = [[], ["-fno-slp-vectorize"], ["-fno-slp-vectorize", "-fno-vectorize"], ["-fno-slp-vectorize", "-fno-vectorize", "-O1"]],
  BACKEND_FAIL = /error in backend|LLVM ERROR|signal|Stack dump|unreachable|RuntimeError|Aborted/,
  cflagsFor = (src, prelude, lvl = 0) => {
    const cold = src.startsWith(COLD_MARK),
      o =
        lvl > 1
          ? LEAN_O
          : lvl || biggestFn(src) > (cold ? COLD_O1_LINES : BIG_FN_LINES)
            ? ["-O1"]
            : cold
              ? ["-O0"]
              : null;
    return [...(o ? CFLAGS.flatMap((f) => (f === "-O2" ? o : f)) : CFLAGS), ...ehFlags(prelude)];
  };
export function maxLocals(b) {
  let p = 8,
    best = 0;
  const leb = () => {
    let r = 0,
      s = 0,
      x;
    do {
      x = b[p++];
      r += (x & 127) * 2 ** s;
      s += 7;
    } while (x & 128 && p < b.length);
    return r;
  };
  while (p < b.length) {
    const id = b[p++],
      end = leb() + p;
    if (id === 10) {
      for (let n = leb(), i = 0; i < n; i++) {
        const e = leb() + p;
        let t = 0;
        for (let d = leb(), j = 0; j < d; j++) {
          t += leb();
          const ty = b[p++];
          (ty === 99 || ty === 100) && leb();
        }
        t > best && (best = t);
        p = e;
      }
      return best;
    }
    p = end;
  }
  return best;
}
export async function sha256hex(bytes) {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  let s = "";
  for (const x of d) s += x.toString(16).padStart(2, "0");
  return s;
}
const streamBytes = async (stream) => new Uint8Array(await new Response(stream).arrayBuffer());
export const gunzip = (b) => streamBytes(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))),
  gzip = (b) => streamBytes(new Blob([b]).stream().pipeThrough(new CompressionStream("gzip")));
const memDb = new Map();
let dbP = null;
function db() {
  return typeof indexedDB > "u"
    ? Promise.resolve(null)
    : ((dbP ??= new Promise((res) => {
        try {
          const r = indexedDB.open("gd-modbuild", 1);
          ((r.onupgradeneeded = () => {
            for (const s of ["kit", "art", "bases"])
              r.result.objectStoreNames.contains(s) || r.result.createObjectStore(s);
          }),
            (r.onsuccess = () => res(r.result)),
            (r.onerror = () => res(null)));
        } catch {
          res(null);
        }
      })),
      dbP);
}
async function idbGet(store, key) {
  const d = await db();
  return d
    ? new Promise((res) => {
        try {
          const q = d.transaction(store).objectStore(store).get(key);
          ((q.onsuccess = () => res(q.result)), (q.onerror = () => res(void 0)));
        } catch {
          res(void 0);
        }
      })
    : memDb.get(store + "/" + key);
}
async function idbPut(store, key, val) {
  const d = await db();
  if (!d) {
    memDb.set(store + "/" + key, val);
    return;
  }
  return new Promise((res) => {
    try {
      const t = d.transaction(store, "readwrite");
      (t.objectStore(store).put(val, key), (t.oncomplete = () => res()), (t.onerror = () => res()));
    } catch {
      res();
    }
  });
}
async function idbDel(store, key) {
  const d = await db();
  if (!d) {
    memDb.delete(store + "/" + key);
    return;
  }
  return new Promise((res) => {
    try {
      const t = d.transaction(store, "readwrite");
      (t.objectStore(store).delete(key), (t.oncomplete = () => res()), (t.onerror = () => res()));
    } catch {
      res();
    }
  });
}
async function idbAll(store) {
  const d = await db();
  return d
    ? new Promise((res) => {
        try {
          const out = [],
            q = d.transaction(store).objectStore(store).openCursor();
          ((q.onsuccess = () => {
            const c = q.result;
            if (!c) return res(out);
            (out.push([c.key, c.value]), c.continue());
          }),
            (q.onerror = () => res(out)));
        } catch {
          res([]);
        }
      })
    : [...memDb.entries()].filter(([k]) => k.startsWith(store + "/")).map(([k, v]) => [k.slice(store.length + 1), v]);
}
const KIT_GH = "https://raw.githubusercontent.com/vantexsupport/gdweb-modkit/",
  KIT_MIRRORS = ["https://gd.getpristinerestorationarticles.com/k/", "https://gd.159.195.14.232.sslip.io/k/"],
  mirrorDead = new Set();
async function fetchMirror(url, type) {
  if (!url.startsWith(KIT_GH)) return null;
  const rest = url.slice(KIT_GH.length);
  for (const m of KIT_MIRRORS) {
    if (mirrorDead.has(m)) continue;
    try {
      const r = await fetch(m + rest, { signal: AbortSignal.timeout(180000) });
      if (r.ok) return type === "json" ? await r.json() : new Uint8Array(await r.arrayBuffer());
      if (r.status !== 404) mirrorDead.add(m);
    } catch {
      mirrorDead.add(m);
    }
  }
  return null;
}
async function fetchOk(url, type = "bytes") {
  const mr = await fetchMirror(url, type);
  if (mr) return mr;
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(url, { cache: "no-cache" });
      if (r.ok) return type === "json" ? r.json() : new Uint8Array(await r.arrayBuffer());
      if (k >= 3 || r.status === 404) throw new Error(`HTTP ${r.status} ${url}`);
    } catch (e) {
      if (k >= 3 || /HTTP 404/.test(e.message)) throw e;
    }
    await new Promise((r) => setTimeout(r, 500 * 2 ** k));
  }
}
export async function seedArt(list) {
  for (const a of Array.isArray(list) ? list : []) {
    if (!a?.key || (await idbGet("art", a.key))) continue;
    const s = atob(a.gz),
      gz = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) gz[i] = s.charCodeAt(i);
    await idbPut("art", a.key, { meta: a.meta, gz });
  }
}
const kits = new Map();
export function loadKit(base = DEFAULT_KIT, onProgress = null) {
  return base
    ? (kits.has(base) ||
        kits.set(
          base,
          (async () => {
            const man = await fetchOk(base + "manifest.json", "json"),
              files = {};
            let done = 0;
            const size = (f) => (man.gzipped ? f.gz : f.size),
              total = Object.values(man.files).reduce((a, f) => a + size(f), 0);
            await Promise.all(
              Object.entries(man.files).map(async ([name, f]) => {
                let b = await idbGet("kit", f.sha256);
                if (!b) {
                  if (man.gzipped) {
                    const parts = f.parts
                      ? await Promise.all(Array.from({ length: f.parts }, (_, i) => fetchOk(`${base}${name}.gz.p${i}`)))
                      : [await fetchOk(`${base}${name}.gz`)];
                    b = await gunzip(cat(parts));
                  } else b = await fetchOk(base + name);
                  if ((await sha256hex(b)) !== f.sha256) throw new Error(`kit file ${name}: checksum mismatch`);
                  await idbPut("kit", f.sha256, b);
                }
                ((files[name] = b),
                  (done += size(f)),
                  onProgress?.({
                    stage: "kit",
                    done,
                    total,
                    text: `downloading the translator ${Math.round((100 * done) / total)}%`,
                  }));
              }),
            );
            const llvm = {};
            for (const n of Object.keys(files).filter((x) => /^llvm\.core\d*\.wasm$/.test(x)))
              llvm[n] = await WebAssembly.compile(files[n]);
            return { base, man, files, llvm };
          })().catch((e) => {
            throw (kits.delete(base), e);
          }),
        ),
      kits.get(base))
    : Promise.reject(new Error("no translator kit URL"));
}
const blobUrl = (bytes, type) => URL.createObjectURL(new Blob([bytes], { type })),
  kitMods = new Map();
function kitModule(kit) {
  return (
    kitMods.has(kit) || kitMods.set(kit, import(blobUrl(kit.files["lifter.js"], "text/javascript"))),
    kitMods.get(kit)
  );
}
const ROLE =
  typeof WorkerGlobalScope < "u" && typeof self.name == "string" && self.name.startsWith("gd-modbuild:")
    ? self.name.slice(12)
    : null;
if (ROLE === "lift")
  self.onmessage = async ({ data }) => {
    const log = console.log;
    try {
      const K = await import(blobUrl(data.lifter, "text/javascript"));
      let n = 0,
        last = 0;
      ((console.log = (s) => {
        if (typeof s != "string" || !s.startsWith("[defmap]")) return;
        n++;
        const t = performance.now();
        t - last > 250 && ((last = t), self.postMessage({ type: "progress", fns: n }));
      }),
        await K.initLifter(data.capstone),
        K.__mem.set("/mb/in/mod.dll", data.dll));
      const r = data.fn
          ? await K.liftFunction(data.fn)
          : await K.liftSide("/mb/in/mod.dll", {
              id: data.id,
              version: data.version,
              base: data.base,
              dir: "/mb/out",
              extraSeeds: data.seeds ?? null,
            }),
        files = {};
      for (const f of r.files) {
        const v = K.__mem.get(`/mb/out/${f}`);
        files[f] = typeof v == "string" ? v : td.decode(v);
      }
      self.postMessage({ type: "done", r: { ...r, files, failed: r.failed?.length ?? 0 } });
    } catch (e) {
      self.postMessage({ type: "error", error: String((e && e.stack) || e) });
    } finally {
      console.log = log;
    }
  };
else if (ROLE === "cc") {
  let L = null;
  const GROW_RE =
      /const newData = new Uint8Array\(Math\.max\(this\.file\.data\.length, offset \+ contents\.length\)\);\s*newData\.set\(this\.file\.data\);\s*newData\.subarray\(offset\)\.set\(contents\);\s*this\.file\.data = newData;/,
    GROW_TO = `const end = offset + contents.length, grown = (globalThis.__mbGrown ??= new WeakSet());
    let d = this.file.data;
    if (end > d.length) {
      if (d.byteOffset === 0 && end <= d.buffer.byteLength && grown.has(d.buffer)) {
        const n = new Uint8Array(d.buffer, 0, end);
        offset > d.length && n.fill(0, d.length, offset);
        d = n;
      } else {
        const n = new Uint8Array(Math.max(end, d.length * 2, 65536));
        n.set(d);
        grown.add(n.buffer);
        d = n.subarray(0, end);
      }
      this.file.data = d;
    }
    d.set(contents, offset);`,
    fastWrites = (js) => {
      const s = typeof js == "string" ? js : td.decode(js);
      return GROW_RE.test(s) ? s.replace(GROW_RE, GROW_TO) : (console.warn("[modbuild] kit write path not patched"), s);
    };
  self.onmessage = async ({ data }) => {
    try {
      if (data.type === "init") {
        ((globalThis.__mbLLVM = { modules: data.llvm, filesystem: { usr: { include: { "stdint.h": data.stdint } } } }),
          (L = await import(blobUrl(fastWrites(data.llvmJs), "text/javascript"))),
          await L.runLLVM(null, {}, { fetchProgress() {} }),
          self.postMessage({ type: "ready" }));
        return;
      }
      const err = [],
        sink = (b) => {
          b && err.push(td.decode(b));
        },
        t0 = performance.now();
      let out;
      try {
        if (data.type === "cc") {
          const cc = async (lvl) => {
            for (let i = 0; ; i++) {
              const mark = err.length,
                last = i + 1 >= VEC_RETRY.length,
                backend = (e) => BACKEND_FAIL.test(err.slice(mark).join("") + (e ? " " + e.message : ""));
              try {
                const o = (
                  await L.runClang(
                    ["clang", ...cflagsFor(data.src, data.prelude, lvl), ...VEC_RETRY[i], "-c", data.name, "-o", "out.o"],
                    { [data.name]: data.src, "prelude.h": data.prelude },
                    { stdout: sink, stderr: sink, decodeASCII: !1 },
                  )
                )["out.o"];
                if (o || last || !backend()) return o;
              } catch (e) {
                if (last || !backend(e)) throw e;
              }
              console.warn(`[modbuild] ${data.name}: compiler backend failure, retrying with ${VEC_RETRY[i + 1].join(" ")}`);
            }
          };
          out = await cc(0);
          for (let lvl = 1; lvl < 3 && out && maxLocals(out) > MAX_LOCALS; lvl++)
            console.warn(`[modbuild] ${data.name}: too many locals, recompiling (${lvl})`), (out = await cc(lvl));
        } else
          out = (
              await L.runClang(
                sideLinkArgs(data.dataBase, "out.wasm", Object.keys(data.objs).sort()),
                { ...data.objs, "side.syms": data.syms },
                { stdout: sink, stderr: sink, decodeASCII: !1 },
              )
            )["out.wasm"];
      } catch (e) {
        throw new Error(
          `${data.name ?? "link"}: ${
            err
              .join("")
              .split(
                `
`,
              )
              .filter((l) => /error/.test(l))
              .slice(0, 6)
              .join(" | ") || e.message
          }`,
        );
      }
      if (!out) throw new Error(`${data.name ?? "link"}: no output`);
      out.byteLength !== out.buffer.byteLength && (out = out.slice());
      self.postMessage({ type: "done", out, ms: performance.now() - t0 }, [out.buffer]);
    } catch (e) {
      self.postMessage({ type: "error", error: String((e && e.message) || e) });
    }
  };
} else
  ROLE === "api" &&
    (self.onmessage = async ({ data }) => {
      const { id, cmd, args = [] } = data,
        progress = (p) => self.postMessage({ id, type: "progress", p });
      try {
        const fn = {
          buildSide,
          sideModuleFor,
          readySide,
          retranslateFn,
          loadKit: async (...a) => (await loadKit(...a), !0),
        }[cmd];
        if (!fn) throw new Error("unknown command " + cmd);
        const last = args.length ? args[args.length - 1] : null;
        last &&
          typeof last == "object" &&
          !ArrayBuffer.isView(last) &&
          ((last.onProgress = progress), (last.progress = (text) => progress({ text })));
        const r = await fn(...args);
        self.postMessage({ id, type: "done", r });
      } catch (e) {
        self.postMessage({ id, type: "error", error: String((e && e.stack) || e) });
      }
    });
const spawnRole = (role) => new Worker(new URL(import.meta.url), { type: "module", name: "gd-modbuild:" + role });
export function spawnBuilder() {
  const w = spawnRole("api"),
    pending = new Map();
  let seq = 0;
  return (
    (w.onmessage = ({ data }) => {
      const p = pending.get(data.id);
      p &&
        (data.type === "progress"
          ? p.onProgress?.(data.p)
          : (pending.delete(data.id), data.type === "error" ? p.rej(new Error(data.error)) : p.res(data.r)));
    }),
    {
      run: (cmd, args = [], onProgress = null) =>
        new Promise((res, rej) => {
          const id = ++seq;
          (pending.set(id, { res, rej, onProgress }), w.postMessage({ id, cmd, args }));
        }),
      terminate: () => w.terminate(),
    }
  );
}
function call(w, msg, onProgress, transfer = []) {
  return new Promise((res, rej) => {
    ((w.onmessage = ({ data }) => {
      data.type === "progress"
        ? onProgress?.(data)
        : data.type === "error"
          ? rej(Object.assign(new Error(data.error), { fromWorker: !0 }))
          : res(data);
    }),
      (w.onerror = (e) => rej(new Error(e.message || "worker failed"))),
      w.postMessage(msg, transfer));
  });
}
class CcPool {
  constructor(kit, n) {
    ((this.kit = kit), (this.n = n), (this.idle = []), (this.all = []), (this.waiting = []));
  }
  async get() {
    if (this.idle.length) return this.idle.pop();
    if (this.all.length < this.n) {
      const w = spawnRole("cc");
      return (
        this.all.push(w),
        await call(w, {
          type: "init",
          llvm: this.kit.llvm,
          llvmJs: this.kit.files["llvm.js"],
          stdint: this.kit.files["stdint.h"],
        }),
        w
      );
    }
    return new Promise((r) => this.waiting.push(r));
  }
  put(w) {
    const r = this.waiting.shift();
    r ? r(w) : this.idle.push(w);
  }
  async run(msg) {
    const w = await this.get();
    try {
      return await call(w, msg);
    } finally {
      this.put(w);
    }
  }
  close() {
    for (const w of this.all) w.terminate();
    ((this.all = []), (this.idle = []));
  }
}
export function defaultWorkers() {
  const hc = (typeof navigator < "u" && navigator.hardwareConcurrency) || 4,
    mem = (typeof navigator < "u" && navigator.deviceMemory) || 8;
  return Math.max(1, Math.min(6, Math.floor(hc / 2), Math.floor(mem)));
}
async function clientBase(id, span) {
  const taken = (await idbAll("bases")).filter(([k]) => k !== id).map(([, v]) => [v.base, v.base + v.span]),
    prev = await idbGet("bases", id),
    [lo, hi] = CLIENT_ZONE;
  let base =
    prev && ((a) => a >= lo && a + span <= hi && taken.every(([x, y]) => a + span <= x || a >= y))(prev.base)
      ? prev.base
      : null;
  if (base === null) {
    let a = lo;
    for (const [x, y] of taken.sort((p, q) => p[0] - q[0])) {
      if (a + span <= x) break;
      a = Math.max(a, align64k(y));
    }
    base = a + span <= hi ? a : lo;
  }
  return (await idbPut("bases", id, { base, span }), base);
}
const PIECE_CHARS = 2 << 20,
  INCLUDE_PRELUDE = `#include "prelude.h"
`;
const TRAP_NOTE = "/* unsupported: ";
function countOf(s, needle) {
  let n = 0;
  for (let i = s.indexOf(needle); i >= 0; i = s.indexOf(needle, i + needle.length)) n++;
  return n;
}
function isCold(fn) {
  const traps = countOf(fn, TRAP_NOTE);
  return traps >= 50 && traps * 5 > countOf(fn, "\n");
}
function packFns(fns, max) {
  const out = [];
  let cur = "";
  for (const f of fns) {
    if (cur && cur.length + f.length > max) (out.push(cur), (cur = ""));
    cur += f;
  }
  return (cur && out.push(cur), out);
}
export function splitParts(files, max = PIECE_CHARS) {
  const out = {},
    cold = [];
  for (const [name, src] of Object.entries(files)) {
    if (
      !/^part\d+\.c$/.test(name) ||
      !src.startsWith(INCLUDE_PRELUDE + "RR F_") ||
      src.includes(`
static `)
    ) {
      out[name] = src;
      continue;
    }
    const starts = [INCLUDE_PRELUDE.length];
    for (
      let i = src.indexOf(`
RR F_`, INCLUDE_PRELUDE.length);
      i >= 0;
      i = src.indexOf(
        `
RR F_`,
        i + 1,
      )
    )
      starts.push(i + 1);
    starts.push(src.length);
    const hot = [];
    for (let i = 0; i + 1 < starts.length; i++) {
      const fn = src.slice(starts[i], starts[i + 1]);
      (isCold(fn) ? cold : hot).push(fn);
    }
    if (hot.length === starts.length - 1 && src.length <= max * 1.5) {
      out[name] = src;
      continue;
    }
    const pieces = packFns(hot, max);
    if (pieces.length === 1) out[name] = INCLUDE_PRELUDE + pieces[0];
    else pieces.forEach((p, i) => (out[name.replace(/\.c$/, `_${i}.c`)] = INCLUDE_PRELUDE + p));
  }
  packFns(cold, max).forEach((p, i) => (out[`cold${String(i).padStart(3, "0")}.c`] = COLD_MARK + INCLUDE_PRELUDE + p));
  return out;
}
async function compileProgram(kit, lifted, { workers, say, objCache = !1 }) {
  const files = splitParts(lifted.files),
    names = Object.keys(files)
      .filter((f) => /\.c$/.test(f))
      .sort((a, b) => files[b].length - files[a].length),
    pool = new CcPool(kit, Math.max(1, Math.min(workers, names.length))),
    objs = {},
    T = {},
    pre = lifted.files["prelude.h"],
    ph = objCache ? await sha256hex(te.encode(pre ?? "")) : "",
    keys = [];
  try {
    let done = 0;
    (say({ stage: "compile", done, total: names.length, text: `compiling 0/${names.length}` }),
      await Promise.all(
        names.map(async (name) => {
          const src = files[name],
            k = objCache
              ? `o:${ph}:${await sha256hex(te.encode(cflagsFor(src, pre).join(" ") + "\n" + name + "\n" + src))}`
              : null;
          let out = k ? await idbGet("art", k) : null;
          out instanceof Uint8Array ||
            ((out = (await pool.run({ type: "cc", name, src, prelude: pre })).out), k && (await idbPut("art", k, out)));
          (k && keys.push(k),
            (objs[name.replace(/\.c$/, ".o")] = out),
            done++,
            say({ stage: "compile", done, total: names.length, text: `compiling ${done}/${names.length}` }));
        }),
      ),
      (T.cc = performance.now()),
      say({ stage: "link", text: "linking" }));
    const linked = (
      await pool.run({
        type: "ld",
        objs,
        syms: lifted.files["side.syms"],
        dataBase: lifted.dataBase ?? lifted.meta.base + align64k(lifted.meta.imageTop),
      })
    ).out;
    return ((T.ld = performance.now()), { linked, parts: names.length, workers: pool.n, T, keys });
  } finally {
    pool.close();
  }
}
const REDO = { "hiimjustin000.more_icons": 2 };
const artKey = (sha, id) => `${sha}:${/megahack/i.test(String(id)) ? 2 : 1}${REDO[id] ? "r" + REDO[id] : ""}`;
export async function buildSide(
  dllBytes,
  {
    id,
    version,
    onProgress = null,
    kitBase = DEFAULT_KIT,
    workers = defaultWorkers(),
    cache = !0,
    cacheOnly = !1,
    seeds = null,
  } = {},
) {
  const dll = new Uint8Array(dllBytes),
    dllSha256 = await sha256hex(dll),
    key = artKey(dllSha256, id),
    say = (p) => {
      try {
        onProgress?.(p);
      } catch {}
    };
  if (cache) {
    const hit = await idbGet("art", key);
    if (hit)
      return (
        say({ stage: "done", text: "cached build", cached: !0 }),
        { wasm: await gunzip(hit.gz), meta: hit.meta, cached: !0 }
      );
  }
  const failKey = `${key}:fail3:${kitBase}`;
  if (cacheOnly) {
    const f = cache ? await idbGet("art", failKey) : null;
    if (f?.error && Date.now() - (f.at ?? 0) < 2592e5) throw new Error(f.error);
    return null;
  }
  const t0 = performance.now(),
    kit = await loadKit(kitBase, say),
    tKit = performance.now();
  try {
    return await buildFromKit();
  } catch (e) {
    throw (
      cache &&
        e?.fromWorker &&
        !/OOM|out of memory|allocat|Aborted\(|memory access out of bounds/i.test(e.message) &&
        (await idbPut("art", failKey, { error: String(e.message).split("\n")[0].slice(0, 300), at: Date.now() })),
      e
    );
  }
  async function buildFromKit() {
  const lw = spawnRole("lift");
  let lifted;
  try {
    (say({ stage: "lift", text: "translating x64 code" }),
      (lifted = (
        await call(
          lw,
          {
            lifter: kit.files["lifter.js"],
            capstone: kit.files["capstone.wasm"],
            dll,
            id,
            version,
            base: CLIENT_ZONE[0],
            seeds,
          },
          (p) => say({ stage: "lift", done: p.fns, text: `translating x64 code (${p.fns} functions)` }),
        )
      ).r));
  } finally {
    lw.terminate();
  }
  const tLift = performance.now(),
    c = await compileProgram(kit, lifted, { workers, say, objCache: cache });
  let { wasm, meta } = finalizeSide(c.linked, {
    meta: lifted.meta,
    segs: lifted.segs,
    dir64: lifted.dir64,
    reloc: lifted.reloc,
  });
  meta.reloc && ({ wasm, meta } = rebaseSide(wasm, meta, await clientBase(id, meta.resEnd - meta.base)));
  if (!WebAssembly.validate(wasm)) {
    let why = "invalid module";
    try {
      await WebAssembly.compile(wasm);
    } catch (e) {
      why = e.message;
    }
    throw Object.assign(new Error(`the built module is invalid: ${why}`), { fromWorker: !0 });
  }
  const tEnd = performance.now();
  return (
    (meta = {
      ...meta,
      dllSha256,
      sha256: await sha256hex(wasm),
      mbVersion: 1,
      built: "browser",
      timing: {
        kitMs: Math.round(tKit - t0),
        liftMs: Math.round(tLift - tKit),
        compileMs: Math.round(c.T.cc - tLift),
        linkMs: Math.round(c.T.ld - c.T.cc),
        totalMs: Math.round(tEnd - t0),
        parts: c.parts,
        workers: c.workers,
      },
    }),
    cache && (await idbPut("art", key, { meta, gz: await gzip(wasm) }), await Promise.all(c.keys.map((k) => idbDel("art", k)))),
    say({ stage: "done", text: "built" }),
    { wasm, meta }
  );
  }
}
async function zipFile(bytes, wanted, kitBase) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--)
    if (dv.getUint32(i, !0) === 101010256) {
      eocd = i;
      break;
    }
  if (eocd < 0) throw new Error("not a zip archive");
  let p = dv.getUint32(eocd + 16, !0);
  for (let n = dv.getUint16(eocd + 10, !0); n > 0; n--) {
    const method = dv.getUint16(p + 10, !0),
      csize = dv.getUint32(p + 20, !0),
      nl = dv.getUint16(p + 28, !0),
      name = td.decode(bytes.subarray(p + 46, p + 46 + nl)),
      lho = dv.getUint32(p + 42, !0);
    if (name.toLowerCase() === wanted.toLowerCase()) {
      const at = lho + 30 + dv.getUint16(lho + 26, !0) + dv.getUint16(lho + 28, !0),
        raw = bytes.subarray(at, at + csize);
      if (method === 0) return raw.slice();
      if (method === 8)
        return streamBytes(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw")));
      if (method === 93) return (await kitModule(await loadKitLite(kitBase))).zstdDecompress(raw);
      throw new Error(`${name}: compression method ${method}`);
    }
    p += 46 + nl + dv.getUint16(p + 30, !0) + dv.getUint16(p + 32, !0);
  }
  return null;
}
const liteKits = new Map();
function loadKitLite(base) {
  return kits.has(base)
    ? kits.get(base)
    : (liteKits.has(base) ||
        liteKits.set(
          base,
          (async () => {
            const man = await fetchOk(base + "manifest.json", "json"),
              f = man.files["lifter.js"];
            let b = await idbGet("kit", f.sha256);
            return (
              b ||
                (b = man.gzipped
                  ? await gunzip(await fetchOk(`${base}lifter.js.gz`))
                  : await fetchOk(base + "lifter.js")),
              { base, man, files: { "lifter.js": b } }
            );
          })(),
        ),
      liteKits.get(base));
}
export async function geodeDll(geodeBytes, id, kitBase = DEFAULT_KIT) {
  return zipFile(new Uint8Array(geodeBytes), `${id}.dll`, kitBase);
}
const catalogs = new Map();
export function loadCatalog(url = DEFAULT_CATALOG) {
  return url
    ? (catalogs.has(url) ||
        catalogs.set(
          url,
          fetchOk(url, "json").catch(() => (catalogs.delete(url), null)),
        ),
      catalogs.get(url))
    : Promise.resolve(null);
}
const normVer = (v) => String(v ?? "").replace(/^v/i, "");
export function catalogFind(cat2, { id, version, dllSha256 = null }) {
  const vers = cat2?.mods?.[id];
  if (!vers) return null;
  const hit =
    Object.entries(vers).find(
      ([v, e]) => normVer(v) === normVer(version) && (!dllSha256 || e.dllSha256 === dllSha256),
    ) ?? (dllSha256 ? Object.entries(vers).find(([, e]) => e.dllSha256 === dllSha256) : null);
  return hit ? { version: hit[0], ...hit[1], url: cat2.repos[hit[1].repo] + hit[1].path } : null;
}
export async function fetchCatalogArtifact(e) {
  const [meta, gz] = await Promise.all([fetchOk(e.url + "mod.json", "json"), fetchOk(e.url + "mod.wasm.gz")]),
    wasm = await gunzip(gz);
  if ((await sha256hex(wasm)) !== meta.sha256) throw new Error(`${meta.id}: catalog artifact checksum mismatch`);
  return { wasm, meta };
}
async function serverSide(dll, dllSha256, { id, version, say }) {
  const key = artKey(dllSha256, id);
  if (await idbGet("art", key).catch(() => null)) return null;
  const big = /megahack/i.test(String(id));
  let q = "";
  if (big) {
    const pre = new TextEncoder().encode("gdw-proof:"), d = new Uint8Array(dll), pb = new Uint8Array(pre.length + d.length);
    pb.set(pre);
    pb.set(d, pre.length);
    q = `?p=${await sha256hex(pb)}`;
  }
  const hit = async (p, type) => {
    for (const m of KIT_MIRRORS) {
      try {
        const r = await fetch(m + p, type === "json" ? { signal: AbortSignal.timeout(20000), cache: "no-store" } : { signal: AbortSignal.timeout(180000) });
        if (r.status === 404) return null;
        if (r.ok) return type === "json" ? await r.json() : new Uint8Array(await r.arrayBuffer());
      } catch {}
    }
    return null;
  };
  let st = await hit(`b/${dllSha256}/status`, "json");
  if (st?.state !== "done") {
    let sent = false;
    for (const m of KIT_MIRRORS) {
      if (sent) break;
      try {
        const r = await fetch(`${m}b/build?id=${encodeURIComponent(id)}&version=${encodeURIComponent(version)}`, {
          method: "POST",
          body: dll,
          signal: AbortSignal.timeout(180000),
        });
        if (r.status === 503) return null;
        if (r.ok || r.status === 429 || r.status === 403) {
          st = await r.json();
          sent = true;
        }
      } catch {}
    }
    if (!sent || st.state === "refused" || st.state === "rate") return null;
    const t0 = Date.now();
    while (st.state === "queued" || st.state === "building") {
      if (Date.now() - t0 > (big ? 27e5 : 36e4)) return null;
      say(st.state === "queued" && st.pos > 0 ? `building on server… (queue position ${st.pos})` : "building on server…");
      await new Promise((r) => setTimeout(r, 2000));
      st = await hit(`b/${dllSha256}/status`, "json");
      if (!st) return null;
    }
  }
  if (st?.state !== "done" || st.entry?.mbVersion !== MB_VERSION || st.entry?.dllSha256 !== dllSha256) return null;
  say("downloading the server-built module");
  const [meta, gz] = await Promise.all([hit(`b/${dllSha256}/mod.json${q}`, "json"), hit(`b/${dllSha256}/mod.wasm.gz${q || (REDO[id] ? "?r=" + REDO[id] : "")}`)]);
  if (!meta || !gz) return null;
  const wasm = await gunzip(gz);
  if ((await sha256hex(wasm)) !== meta.sha256 || meta.dllSha256 !== dllSha256 || meta.mbVersion !== MB_VERSION)
    return null;
  try {
    await idbPut("art", key, { meta, gz });
  } catch {}
  return { wasm, meta };
}
const sessionPlaced = [];
export async function sideModuleFor({
  id,
  version,
  bytes,
  dll = null,
  progress = null,
  sideIndex = null,
  catalog = DEFAULT_CATALOG,
  kitBase = DEFAULT_KIT,
  workers = defaultWorkers(),
  quick = !1,
}) {
  const say = (t) => {
    try {
      progress?.(t);
    } catch {}
  };
  if (((dll = dll ? new Uint8Array(dll) : await geodeDll(bytes, id, kitBase)), !dll))
    throw new Error(`${id}.dll is not in the archive`);
  const dllSha256 = await sha256hex(dll);
  let art = null,
    source = "build";
  const cat2 = await loadCatalog(catalog),
    ce = REDO[id] ? null : catalogFind(cat2, { id, version, dllSha256 });
  if (ce) {
    say("downloading the prebuilt module");
    try {
      ((art = await fetchCatalogArtifact(ce)), (source = "catalog"));
    } catch (e) {
      say(`prebuilt module unavailable (${e.message}), building`);
    }
  }
  if (!art) {
    try {
      ((art = await serverSide(dll, dllSha256, { id, version, say })), art && (source = "server"));
    } catch {}
  }
  if (
    !art &&
    ((art = await buildSide(dll, {
      id,
      version,
      kitBase,
      workers,
      cacheOnly: quick,
      onProgress: (p2) => say(p2.text ?? ""),
    })),
    !art)
  )
    throw Object.assign(new Error("needs an in-browser build"), { needsBuild: !0 });
  art.cached && (source = "cache");
  let { wasm, meta } = art;
  const avoid = [...sessionPlaced];
  for (const [mid, vers] of Object.entries(sideIndex?.mods ?? {}))
    if (mid !== id)
      for (const v of Object.values(vers))
        for (const e of v.byAbi ? Object.values(v.byAbi) : [v])
          e.base && e.resEnd && !e.meta && avoid.push([e.base, e.resEnd]);
  const { placed } = placeSides([{ meta }], { zones: sideIndex?.zones ?? ZONES, avoid }),
    p = placed[0];
  if (p.base === null) throw new Error(`no address space for ${id}: ${p.why}`);
  const slot = [0, 0];
  (p.moved && (({ wasm, meta } = rebaseSide(wasm, meta, p.base)), (meta = { ...meta, sha256: await sha256hex(wasm) })),
    (slot[0] = meta.base),
    (slot[1] = meta.resEnd),
    sessionPlaced.push(slot),
    sideIndex && meta.resEnd > (sideIndex.skipHi ?? 1073741824) && (sideIndex.skipHi = 1879048192));
  let module;
  try {
    module = await WebAssembly.compile(wasm);
  } catch (e) {
    sessionPlaced.splice(sessionPlaced.indexOf(slot), 1);
    if (source !== "cache") throw e;
    await idbDel("art", artKey(dllSha256, id));
    if (quick)
      throw Object.assign(new Error(`the saved build is broken (${e.message}), rebuilding`), { needsBuild: !0 });
    return sideModuleFor({ id, version, bytes, dll, progress, sideIndex, catalog, kitBase, workers, quick });
  }
  return {
    url: `modbuild:${id}/${version}/`,
    abi: meta.abi,
    base: meta.base,
    resEnd: meta.resEnd,
    bytes: wasm.length,
    parts: ["mod.wasm"],
    nFns: meta.nFns,
    sha256: meta.sha256,
    meta,
    module,
    wasm,
    source,
  };
}
export async function readySide({
  id,
  version,
  bytes,
  onProgress = null,
  catalog = DEFAULT_CATALOG,
  kitBase = DEFAULT_KIT,
  workers = 1,
}) {
  const say = (p) => {
      try {
        onProgress?.(p);
      } catch {}
    },
    dll = await geodeDll(bytes, id, kitBase);
  if (!dll) throw new Error(`${id}.dll is not in the archive`);
  const dllSha256 = await sha256hex(dll),
    ce = REDO[id] ? null : catalogFind(await loadCatalog(catalog), { id, version, dllSha256 });
  if (ce)
    try {
      return (await fetchCatalogArtifact(ce), { source: "catalog" });
    } catch (e) {
      say({ text: `prebuilt module unavailable (${e.message}), building` });
    }
  try {
    if (await serverSide(dll, dllSha256, { id, version, say: (t) => say({ text: t }) })) return { source: "server" };
  } catch {}
  const art = await buildSide(dll, { id, version, kitBase, workers, onProgress: say });
  return { source: art.cached ? "cache" : "build", timing: art.meta?.timing ?? null };
}
function pdataOf(image) {
  const dv = new DataView(image.buffer, image.byteOffset, image.byteLength),
    opt = dv.getUint32(60, !0) + 24,
    pd = dv.getUint32(opt + 136, !0),
    n = dv.getUint32(opt + 140, !0) / 12,
    ents = [];
  for (let i = 0; i < n; i++)
    ents.push([dv.getUint32(pd + i * 12, !0), dv.getUint32(pd + i * 12 + 4, !0), dv.getUint32(pd + i * 12 + 8, !0)]);
  const byBegin = new Map(ents.map((e) => [e[0], e])),
    rootOf = (e, depth = 0) => {
      const u = e[2] & -2;
      if (depth > 8 || !((image[u] >> 3) & 4)) return e[0];
      const parent = dv.getUint32(u + 4 + ((image[u + 2] + 1) & -2) * 2, !0),
        pe = byBegin.get(parent);
      return pe ? rootOf(pe, depth + 1) : parent;
    };
  return { ents, rootOf };
}
export function functionRanges(image, rva) {
  const { ents, rootOf } = pdataOf(image);
  return ents.filter((e) => rootOf(e) === rva).map(([b, e]) => [b, e]);
}
export function functionAt(image, rva) {
  const { ents, rootOf } = pdataOf(image),
    hit = ents.find(([b, e]) => rva >= b && rva < e);
  return hit ? rootOf(hit) : null;
}
export async function retranslateFn(
  va,
  bytes,
  {
    base = 67108864,
    unhook = [],
    kitBase = DEFAULT_KIT,
    workers = 2,
    dataBase = CLIENT_ZONE[0],
    onProgress = null,
    cache = !0,
  } = {},
) {
  const image = new Uint8Array(bytes);
  for (const [at, orig] of unhook) image.set(orig, at - base);
  const say = (p) => {
      try {
        onProgress?.(p);
      } catch {}
    },
    ranges = functionRanges(image, va - base);
  if (!ranges.length) throw new Error(`0x${(va >>> 0).toString(16)} is not a function start in the image's .pdata`);
  const key = `fn:${(va >>> 0).toString(16)}:${await sha256hex(cat(ranges.map(([b, e]) => image.subarray(b, e))))}:1`;
  if (cache) {
    const hit = await idbGet("art", key);
    if (hit) return { wasm: await gunzip(hit.gz), meta: hit.meta, cached: !0 };
  }
  const t0 = performance.now(),
    kit = await loadKit(kitBase, say),
    hdr = new DataView(image.buffer, image.byteOffset),
    opt = hdr.getUint32(60, !0),
    exeKey = `${hdr.getUint32(opt + 8, !0).toString(16)}:${hdr.getUint32(opt + 24 + 56, !0).toString(16)}`,
    refsKey = `refs:${exeKey}:1`,
    shipped = kit.man.riprefs?.[exeKey] ? kit.files[kit.man.riprefs[exeKey]] : null,
    ripRefs =
      (cache ? await idbGet("art", refsKey) : null) ??
      (shipped
        ? new Uint32Array(shipped.buffer.slice(shipped.byteOffset, shipped.byteOffset + shipped.byteLength))
        : null),
    lw = spawnRole("lift");
  let lifted;
  try {
    (say({ stage: "lift", text: "translating the patched function" }),
      (lifted = (
        await call(lw, {
          lifter: kit.files["lifter.js"],
          capstone: kit.files["capstone.wasm"],
          fn: { image, base, va, dataBase, ripRefs },
        })
      ).r));
  } finally {
    lw.terminate();
  }
  cache && lifted.ripRefs && (await idbPut("art", refsKey, lifted.ripRefs));
  const tLift = performance.now(),
    c = await compileProgram(kit, { ...lifted, dataBase }, { workers, say });
  let { wasm, meta } = finalizeSide(c.linked, { meta: lifted.meta, segs: [], dir64: [], reloc: !0 });
  return (
    (meta = {
      ...meta,
      sha256: await sha256hex(wasm),
      mbVersion: 1,
      built: "browser",
      timing: {
        liftMs: Math.round(tLift - t0),
        compileMs: Math.round(c.T.cc - tLift),
        linkMs: Math.round(c.T.ld - c.T.cc),
        totalMs: Math.round(performance.now() - t0),
      },
    }),
    cache && (await idbPut("art", key, { meta, gz: await gzip(wasm) })),
    { wasm, meta }
  );
}
export function installRetranslated(rt, art) {
  const { exp, so } = rt,
    va = art.meta.fnVa,
    slot = rt.slotOf(va);
  if (!slot) throw new Error(`0x${va.toString(16)} has no dispatch slot`);
  if (typeof exp.c_fns != "function" || typeof exp.hook_run != "function")
    throw new Error("main build has no side-module support (gS)");
  const span = art.meta.resEnd - art.meta.base,
    raw = Number(so.alloc(span + K64)),
    at = align64k(raw),
    { wasm, meta } = rebaseSide(art.wasm, art.meta, at);
  new Uint8Array(exp.m.buffer).fill(0, at, at + span);
  const inst = new WebAssembly.Instance(new WebAssembly.Module(wasm), {
      env: { memory: exp.m, c_dispatch: exp.c_dispatch, hook_run: exp.hook_run, __stack_pointer: exp.__stack_pointer },
      e: { polytrap: so.importProxy.polytrap },
    }),
    x = inst.exports,
    dv = () => new DataView(exp.m.buffer),
    table = exp.__indirect_function_table,
    T0 = table.grow(1);
  table.set(T0, x.__indirect_function_table.get(dv().getUint32(x.side_fns() >>> 0, !0)));
  const fns = exp.c_fns() >>> 0,
    hp = exp.c_hp() >>> 0,
    orig = dv().getUint32(fns + 4 * slot, !0);
  (dv().setBigUint64(x.side_hps() >>> 0, BigInt(hp + 4 * slot), !0),
    dv().setBigUint64(x.side_hbypa() >>> 0, BigInt(exp.c_hbyp_addr() >>> 0), !0));
  const rec = Number(so.alloc(32));
  return (
    [3, va, 0, 0, 0, 0, 0, 0].forEach((v, i) => dv().setUint32(rec + 4 * i, v >>> 0, !0)),
    dv().setUint32(fns + 4 * slot, T0, !0),
    dv().getUint32(hp + 4 * slot, !0) || dv().setUint32(hp + 4 * slot, rec, !0),
    {
      slot,
      rec,
      table: T0,
      dataAt: at,
      meta,
      inst,
      uninstall() {
        (dv().setUint32(fns + 4 * slot, orig, !0),
          dv().getUint32(hp + 4 * slot, !0) === rec && dv().setUint32(hp + 4 * slot, 0, !0));
      },
    }
  );
}
