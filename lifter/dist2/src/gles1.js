import { zlibInflate, ZStream } from "./pako-inflate.js";
let hostFS = null;
export function setHostFS(h) {
  hostFS = h;
}
export function getHostFS() {
  return hostFS;
}
export function resolveFile(p) {
  if (!hostFS) throw new Error("gles1: no HostFS installed - call setHostFS() before the guest opens files");
  return hostFS.resolve(p);
}
let ovRemap = null;
export function setOverlayRemap(f) {
  ovRemap = typeof f == "function" ? f : null;
}
export const fileOverlay = new Map(),
  overlayKey = (p) => {
    const k = p.replace(/\\/g, "/").replace(/\/+/g, "/").toLowerCase();
    return ovRemap ? ovRemap(k) : k;
  };
export function fakeSidSubAuthorities() {
  const seedStr =
      String(
        globalThis.__gdUDIDSeed ??
          (typeof process < "u" ? `${process.env?.COMPUTERNAME ?? ""}/${process.env?.USERNAME ?? ""}` : "gdweb"),
      ) || "gdweb",
    h32 = (s, k) => {
      let h = 2166136261 ^ k;
      for (let i = 0; i < s.length; i++) ((h ^= s.charCodeAt(i)), (h = Math.imul(h, 16777619)));
      return ((h >>> 0) % 4e9) + 1e8;
    };
  return [21, h32(seedStr, 1), h32(seedStr, 2), h32(seedStr, 3), 1001];
}
const FLOAT_DEFAULTS = {
    bgVolume: "1",
    sfxVolume: "1",
    editorSFXGlobalVolume: "1",
    customFPSTarget: "60",
    scrollSensitivity: "1.5",
    practiceOpacity: "1",
    practicePosX: "0",
    practicePosY: "0",
  },
  B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function b64urlDecode(s) {
  const rev = new Int16Array(256).fill(-1);
  for (let i = 0; i < 64; i++) rev[B64.charCodeAt(i)] = i;
  ((rev[43] = 62), (rev[47] = 63));
  const out = new Uint8Array(Math.floor((s.length * 3) / 4) + 3);
  let o = 0,
    acc = 0,
    bits = 0;
  for (const c of s) {
    const v = rev[c];
    v < 0 || ((acc = (acc << 6) | v), (bits += 6), bits >= 8 && ((bits -= 8), (out[o++] = (acc >> bits) & 255)));
  }
  return out.subarray(0, o);
}
function b64urlEncode(b) {
  const out = new Uint8Array(Math.ceil(b.length / 3) * 4);
  let o = 0;
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    ((out[o++] = B64.charCodeAt((n >> 18) & 63)),
      (out[o++] = B64.charCodeAt((n >> 12) & 63)),
      (out[o++] = i + 1 < b.length ? B64.charCodeAt((n >> 6) & 63) : 61),
      (out[o++] = i + 2 < b.length ? B64.charCodeAt(n & 63) : 61));
  }
  return out;
}
let crcTab = null;
function crc32(b) {
  if (!crcTab) {
    crcTab = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c2 = n;
      for (let k = 0; k < 8; k++) c2 = c2 & 1 ? 3988292384 ^ (c2 >>> 1) : c2 >>> 1;
      crcTab[n] = c2 >>> 0;
    }
  }
  let c = 4294967295;
  for (const x of b) c = crcTab[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 4294967295) >>> 0;
}
function gzipStored(b) {
  const nBlk = Math.max(1, Math.ceil(b.length / 65535)),
    out = new Uint8Array(10 + nBlk * 5 + b.length + 8);
  let o = 0;
  (out.set([31, 139, 8, 0, 0, 0, 0, 0, 0, 255], 0), (o = 10));
  for (let i = 0; i < nBlk; i++) {
    const part = b.subarray(i * 65535, Math.min(b.length, (i + 1) * 65535));
    ((out[o++] = i === nBlk - 1 ? 1 : 0),
      (out[o++] = part.length & 255),
      (out[o++] = part.length >> 8),
      (out[o++] = ~part.length & 255),
      (out[o++] = (~part.length >> 8) & 255),
      out.set(part, o),
      (o += part.length));
  }
  const dv = new DataView(out.buffer);
  return (dv.setUint32(o, crc32(b), !0), dv.setUint32(o + 4, b.length >>> 0, !0), out);
}
export function gunzip(b) {
  const s = new ZStream();
  if (zlibInflate.inflateInit2(s, 31) !== 0) return null;
  ((s.input = b), (s.next_in = 0), (s.avail_in = b.length));
  const parts = [];
  let total = 0;
  for (let guard = 0; guard < 4096; guard++) {
    const out = new Uint8Array(1048576);
    ((s.output = out), (s.next_out = 0), (s.avail_out = out.length));
    const r = zlibInflate.inflate(s, 0),
      n = out.length - s.avail_out;
    if ((n && (parts.push(out.subarray(0, n)), (total += n)), r === 1)) {
      const all = new Uint8Array(total);
      let o = 0;
      for (const p of parts) (all.set(p, o), (o += p.length));
      return all;
    }
    if (r < 0 && !(r === -5 && n)) return null;
  }
  return null;
}
export function repairGameManager(raw) {
  try {
    let end = raw.length;
    for (; end > 0 && raw[end - 1] === 0;) end--;
    const x = new Uint8Array(end);
    for (let i = 0; i < end; i++) x[i] = raw[i] ^ 11;
    const z = gunzip(b64urlDecode(x));
    if (!z) return null;
    let xml = "";
    for (let i = 0; i < z.length; i += 8192) xml += String.fromCharCode.apply(null, z.subarray(i, i + 8192));
    let fixed = 0;
    if (
      ((xml = xml.replace(
        /<k>([A-Za-z0-9_]+)<\/k><r><\/r>/g,
        (_m, k) => (fixed++, `<k>${k}</k><r>${FLOAT_DEFAULTS[k] ?? "0"}</r>`),
      )),
      (xml = xml.replace(
        /<k>playerUDID<\/k><s>(NoUDID_\d*)?<\/s>/g,
        () => (fixed++, `<k>playerUDID</k><s>S15${fakeSidSubAuthorities().join("")}</s>`),
      )),
      !fixed)
    )
      return null;
    const bytes = new Uint8Array(xml.length);
    for (let i = 0; i < xml.length; i++) bytes[i] = xml.charCodeAt(i) & 255;
    const enc = b64urlEncode(gzipStored(bytes));
    for (let i = 0; i < enc.length; i++) enc[i] ^= 11;
    return enc;
  } catch {
    return null;
  }
}
export class FileIO {
  handles = new Map();
  static onPersist = null;
  next = 1;
  _u8;
  get u8() {
    let v = this._u8;
    const b = this.shimRef?.mem?.buffer;
    return (
      (!v || v.byteLength === 0 || (b && v.byteLength !== b.byteLength)) && ((v = new Uint8Array(b)), (this._u8 = v)),
      v
    );
  }
  shimRef = null;
  log = () => {};
  fopen(pathPtr, modePtr) {
    try {
      const u = this.u8,
        pp = Number(pathPtr);
      let end = u.indexOf(0, pp);
      if ((end < 0 && (end = u.length), end - pp > 4096)) {
        let head = "";
        for (let i = 0; i < 120; i++) {
          const c = u[pp + i];
          head += c >= 32 && c < 127 ? String.fromCharCode(c) : ".";
        }
        return (
          this.log(`[file] fopen path too long (${end - pp} bytes) @0x${pp.toString(16)}: "${head}"`),
          (globalThis.__longPathN = (globalThis.__longPathN ?? 0) + 1) <= 3 && (end - pp, `${pp.toString(16)}${head}`),
          0n
        );
      }
      let p = "";
      for (let i = pp; i < end; i += 4096) p += String.fromCharCode.apply(null, u.subarray(i, Math.min(end, i + 4096)));
      let md = "";
      for (let i = 0; Number(modePtr) && this.u8[Number(modePtr) + i] !== 0 && i < 8; i++)
        md += String.fromCharCode(this.u8[Number(modePtr) + i]);
      return this.openPath(p, md);
    } catch {
      return 0n;
    }
  }
  wfopen(pathPtr, modePtr) {
    try {
      let p = "";
      for (let i = 0; ; i++) {
        if (i >= 4096) return (this.log(`[file] _wfopen path too long @0x${Number(pathPtr).toString(16)}`), 0n);
        const c = this.u8[Number(pathPtr) + i * 2] | (this.u8[Number(pathPtr) + i * 2 + 1] << 8);
        if (c === 0) break;
        p += String.fromCharCode(c);
      }
      let md = "";
      for (let i = 0; Number(modePtr) && i < 8; i++) {
        const c = this.u8[Number(modePtr) + i * 2] | (this.u8[Number(modePtr) + i * 2 + 1] << 8);
        if (!c) break;
        md += String.fromCharCode(c);
      }
      return this.openPath(p, md);
    } catch {
      return 0n;
    }
  }
  openPath(p, md) {
    const key = overlayKey(p),
      writing = /[wa+]/.test(md);
    let base = fileOverlay.get(key) ?? null;
    if (!base && (!writing || /[a+]/.test(md))) {
      const real = resolveFile(p);
      real && (base = getHostFS().read(real));
    }
    if (!writing) {
      if (!base) return (this.log(`[file] NOT FOUND: ${p}`), 0n);
      if (/\/ccgamemanager2?\.dat$/.test(key) && !globalThis.__gmRepaired) {
        globalThis.__gmRepaired = !0;
        const fixed = repairGameManager(base);
        fixed && ((base = fixed), fileOverlay.set(key, fixed), this.log(`[file] repaired empty floats in ${p}`));
      }
      const h2 = this.next++;
      return (
        this.handles.set(h2, { data: base, pos: 0, len: base.length, key }),
        this.log(`[file] opened ${p} (${base.length} bytes${fileOverlay.has(key) ? ", overlay" : ""})`),
        BigInt(h2)
      );
    }
    const keep = /[a+]/.test(md) && !/w/.test(md) && base ? base : new Uint8Array(0),
      data = new Uint8Array(Math.max(4096, keep.length * 2));
    data.set(keep);
    const h = this.next++;
    return (
      this.handles.set(h, { data, pos: /a/.test(md) ? keep.length : 0, len: keep.length, key, write: !0 }),
      this.log(`[file] opened for WRITE ${p} mode="${md}"`),
      BigInt(h)
    );
  }
  commit(f) {
    if (!f.write || !f.key) return;
    const bytes = f.data.slice(0, f.len);
    (fileOverlay.set(f.key, bytes), this.log(`[file] committed ${f.key} (${bytes.length} bytes)`));
    try {
      FileIO.onPersist?.(f.key, bytes);
    } catch (e) {
      this.log(`[file] persist failed: ${e.message}`);
    }
  }
  fread(ptr, size, count, handle) {
    const f = this.handles.get(Number(handle));
    if (!f) return 0n;
    const want = Number(size) * Number(count),
      avail = f.len - f.pos,
      give = Math.min(want, avail),
      dst = Number(ptr);
    return give > 0 && (dst <= 0 || dst + give > this.u8.length)
      ? (`${dst.toString(16)}${Number(size)}${Number(count)}${give}${f.key ?? "(read)"}${f.len}${f.pos}${this.u8.length.toString(16)}`,
        0n)
      : (give > 0 && this.u8.set(f.data.subarray(f.pos, f.pos + give), dst),
        (f.pos += give),
        BigInt(Math.floor(give / Number(size) || (give > 0 ? 1 : 0))));
  }
  fseek(handle, off, origin) {
    const f = this.handles.get(Number(handle));
    if (!f) return -1n;
    let p = Number(off);
    return (
      Number(origin) === 1 ? (p += f.pos) : Number(origin) === 2 && (p += f.len),
      (f.pos = Math.max(0, f.write ? p : Math.min(f.len, p))),
      0n
    );
  }
  ftell(handle) {
    const f = this.handles.get(Number(handle));
    return f ? BigInt(f.pos) : -1n;
  }
  fseeki64(h, o, w) {
    return this.fseek(h, o, w);
  }
  ftelli64(h) {
    return this.ftell(h);
  }
  static onRemove = null;
  remove(p) {
    const k = overlayKey(p);
    if (!fileOverlay.delete(k)) return -1;
    this.log(`[file] removed ${k}`);
    try {
      FileIO.onRemove?.(k);
    } catch {}
    return 0;
  }
  rename(a, b) {
    const ka = overlayKey(a),
      kb = overlayKey(b),
      d = fileOverlay.get(ka);
    if (!d) return -1;
    (fileOverlay.delete(ka), fileOverlay.set(kb, d), this.log(`[file] renamed ${ka} -> ${kb}`));
    try {
      (FileIO.onPersist?.(kb, d), FileIO.onRemove?.(ka));
    } catch {}
    return 0;
  }
  fclose(h) {
    const f = this.handles.get(Number(h));
    return (f && this.commit(f), this.handles.delete(Number(h)), 0n);
  }
  fflush(h) {
    const f = h !== void 0 ? this.handles.get(Number(h)) : void 0;
    return (f && this.commit(f), 0n);
  }
  fgetc(h) {
    const f = this.handles.get(Number(h));
    return !f || f.pos >= f.len ? -1n : BigInt(f.data[f.pos++]);
  }
  ungetc(c, h) {
    const f = this.handles.get(Number(h));
    return (f && f.pos > 0 && f.pos--, c);
  }
  fgets(ptr, n, h) {
    const f = this.handles.get(Number(h));
    if (!f) return 0n;
    let i = 0;
    for (; i < Number(n) - 1 && f.pos < f.len; i++) {
      const c = f.data[f.pos++];
      if (((this.u8[Number(ptr) + i] = c), c === 10)) {
        i++;
        break;
      }
    }
    return ((this.u8[Number(ptr) + i] = 0), BigInt(ptr));
  }
  fwrite(ptr, size, n, h) {
    const f = this.handles.get(Number(h)),
      nb = Number(size) * Number(n);
    if (!f || !f.write || !(nb > 0)) return 0n;
    const end = f.pos + nb;
    if (end > f.data.length) {
      const g = new Uint8Array(Math.max(end, f.data.length * 2));
      (g.set(f.data.subarray(0, f.len)), (f.data = g));
    }
    return (
      f.data.set(this.u8.subarray(Number(ptr), Number(ptr) + nb), f.pos),
      (f.pos = end),
      end > f.len && (f.len = end),
      n
    );
  }
  fputc(c, h) {
    const f = this.handles.get(Number(h));
    if (!f || !f.write) return -1n;
    if (f.pos >= f.data.length) {
      const g = new Uint8Array(Math.max(4096, f.data.length * 2));
      (g.set(f.data.subarray(0, f.len)), (f.data = g));
    }
    return ((f.data[f.pos++] = Number(c) & 255), f.pos > f.len && (f.len = f.pos), c);
  }
}
class Mat4 {
  m = new Float32Array(16);
  identity() {
    this.m.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }
  static mul(a, b) {
    const r = new Mat4(),
      A = a.m,
      B = b.m,
      R = r.m;
    for (let c = 0; c < 4; c++)
      for (let rr = 0; rr < 4; rr++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += A[k * 4 + rr] * B[c * 4 + k];
        R[c * 4 + rr] = s;
      }
    return r;
  }
  ortho(l, r, b, t, n, f) {
    (this.identity(),
      (this.m[0] = 2 / (r - l)),
      (this.m[5] = 2 / (t - b)),
      (this.m[10] = -2 / (f - n)),
      (this.m[12] = -(r + l) / (r - l)),
      (this.m[13] = -(t + b) / (t - b)),
      (this.m[14] = -(f + n) / (f - n)));
  }
  translate(x, y, z) {
    const t = new Mat4();
    (t.identity(), (t.m[12] = x), (t.m[13] = y), (t.m[14] = z));
    const n = Mat4.mul(this, t);
    this.m.set(n.m);
  }
  scale(x, y, z) {
    const t = new Mat4();
    (t.identity(), (t.m[0] = x), (t.m[5] = y), (t.m[10] = z));
    const n = Mat4.mul(this, t);
    this.m.set(n.m);
  }
  rotate(a, x, y, z) {
    const r = (a * Math.PI) / 180,
      c = Math.cos(r),
      s = Math.sin(r),
      t = new Mat4();
    t.identity();
    const len = Math.hypot(x, y, z) || 1;
    ((x /= len),
      (y /= len),
      (z /= len),
      (t.m[0] = x * x * (1 - c) + c),
      (t.m[1] = y * x * (1 - c) + z * s),
      (t.m[2] = x * z * (1 - c) - y * s),
      (t.m[4] = x * y * (1 - c) - z * s),
      (t.m[5] = y * y * (1 - c) + c),
      (t.m[6] = y * z * (1 - c) + x * s),
      (t.m[8] = x * z * (1 - c) + y * s),
      (t.m[9] = y * z * (1 - c) - x * s),
      (t.m[10] = z * z * (1 - c) + c));
    const n = Mat4.mul(this, t);
    this.m.set(n.m);
  }
}
export class GLES1 {
  W = 1920;
  H = 1080;
  fb;
  texs = new Map();
  nextTex = 1;
  boundTex = 0;
  texture2D = !1;
  blend = !1;
  scissorTest = !1;
  scissor = [0, 0, this.W, this.H];
  clearColor = [0, 0, 0, 1];
  globalColor = [1, 1, 1, 1];
  mvStack = [new Mat4()];
  prStack = [new Mat4()];
  mode = 0;
  vertPtr = { ptr: 0, size: 3, stride: 0 };
  texPtr = { ptr: 0, size: 2, stride: 0 };
  colPtr = { ptr: 0, size: 4, stride: 0, type: "ub" };
  viewport = [0, 0, this.W, this.H];
  frame = 0;
  _u8;
  get u8() {
    let v = this._u8;
    const b = this.shimRef?.mem?.buffer;
    return (
      (!v || v.byteLength === 0 || (b && v.byteLength !== b.byteLength)) && ((v = new Uint8Array(b)), (this._u8 = v)),
      v
    );
  }
  shimRef = null;
  log = () => {};
  onPresent = null;
  constructor() {
    ((this.fb = new Uint8Array(this.W * this.H * 4)), this.prStack[0].identity(), this.mvStack[0].identity());
  }
  cur() {
    return (this.mode === 5889 ? this.prStack : this.mvStack)[
      this.mode === 5889 ? this.prStack.length - 1 : this.mvStack.length - 1
    ];
  }
  glMatrixMode(m) {
    this.mode = m;
  }
  glLoadIdentity() {
    this.cur().identity();
  }
  glPushMatrix() {
    const s = this.mode === 5889 ? this.prStack : this.mvStack,
      t = new Mat4();
    (t.m.set(s[s.length - 1].m), s.push(t), s.length > 32 && s.shift());
  }
  glPopMatrix() {
    const s = this.mode === 5889 ? this.prStack : this.mvStack;
    s.length > 1 && s.pop();
  }
  glOrthof(l, r, b, t, n, f) {
    this.cur().ortho(l, r, b, t, n, f);
  }
  glTranslatef(x, y, z) {
    this.cur().translate(x, y, z);
  }
  glScalef(x, y, z) {
    this.cur().scale(x, y, z);
  }
  glRotatef(a, x, y, z) {
    this.cur().rotate(a, x, y, z);
  }
  glGenTextures(n, ptr) {
    for (let i = 0; i < n; i++) {
      const id = this.nextTex++;
      (this.texs.set(id, { w: 0, h: 0, px: new Uint8Array(0) }),
        (this.u8[ptr + i * 4] = id & 255),
        (this.u8[ptr + i * 4 + 1] = (id >> 8) & 255),
        (this.u8[ptr + i * 4 + 2] = (id >> 16) & 255),
        (this.u8[ptr + i * 4 + 3] = (id >>> 24) & 255));
    }
  }
  glDeleteTextures() {}
  glBindTexture(t) {
    this.boundTex = t;
  }
  glTexImage2D(target, level, internal, w, h, border, fmt, type, data) {
    const px = new Uint8Array(w * h * 4);
    if (data) {
      const src = Number(data);
      if (fmt === 6408 || internal === 6408)
        for (let i = 0; i < w * h; i++)
          ((px[i * 4] = this.u8[src + i * 4]),
            (px[i * 4 + 1] = this.u8[src + i * 4 + 1]),
            (px[i * 4 + 2] = this.u8[src + i * 4 + 2]),
            (px[i * 4 + 3] = this.u8[src + i * 4 + 3]));
      else if (fmt === 6407 || internal === 4 || internal === 3)
        for (let i = 0; i < w * h; i++)
          ((px[i * 4] = this.u8[src + i * 3]),
            (px[i * 4 + 1] = this.u8[src + i * 3 + 1]),
            (px[i * 4 + 2] = this.u8[src + i * 3 + 2]),
            (px[i * 4 + 3] = 255));
      else
        this.log(
          `[gles1] glTexImage2D unhandled fmt=0x${fmt.toString(16)} internal=0x${internal.toString(16)} - skipped`,
        );
    }
    this.texs.set(this.boundTex, { w, h, px });
  }
  glTexParameteri() {}
  mvp() {
    return Mat4.mul(this.prStack[this.prStack.length - 1], this.mvStack[this.mvStack.length - 1]);
  }
  glDrawArrays(mode, first, count) {
    const M = this.mvp(),
      vp = this.viewport,
      vt = this.vertPtr,
      tt = this.texPtr,
      cl = this.colPtr,
      strideV = vt.stride || vt.size * 4,
      strideT = tt.stride || tt.size * 4,
      strideC = cl.stride || cl.size,
      xs = [],
      ys = [],
      us = [],
      vs = [],
      cs = [];
    for (let i = 0; i < count; i++) {
      const vo = vt.ptr + (first + i) * strideV,
        dv = this.u8,
        rf = (o) => {
          const b = new Uint8Array(4);
          for (let k = 0; k < 4; k++) b[k] = dv[o + k];
          return new Float32Array(b.buffer)[0];
        },
        vx = rf(vo + 0),
        vy = rf(vo + 4),
        vz = vt.size > 2 ? rf(vo + 8) : 0;
      let wx = M.m[0] * vx + M.m[4] * vy + M.m[8] * vz + M.m[12],
        wy = M.m[1] * vx + M.m[5] * vy + M.m[9] * vz + M.m[13];
      const ww = M.m[3] * vx + M.m[7] * vy + M.m[11] * vz + M.m[15] || 1;
      ((wx /= ww), (wy /= ww));
      const sx = (wx * 0.5 + 0.5) * vp[2] + vp[0],
        sy = (0.5 - wy * 0.5) * vp[3] + vp[1];
      (xs.push(sx), ys.push(sy));
      let u = 0,
        v = 0;
      if (tt.ptr) {
        const to = tt.ptr + (first + i) * strideT;
        ((u = rf(to)), (v = rf(to + 4)));
      }
      (us.push(u), vs.push(v));
      let r = this.globalColor[0] * 255,
        g = this.globalColor[1] * 255,
        b2 = this.globalColor[2] * 255,
        a = this.globalColor[3] * 255;
      if (cl.ptr) {
        const co = cl.ptr + (first + i) * strideC;
        ((r = dv[co]), (g = dv[co + 1]), (b2 = dv[co + 2]), (a = dv[co + 3]));
      }
      cs.push([r, g, b2, a]);
    }
    const tris = [],
      pushTri = (a, b, c) => tris.push([a, b, c]);
    if (mode === 4) for (let i = 0; i + 2 < count; i += 3) pushTri(i, i + 1, i + 2);
    else if (mode === 5) for (let i = 0; i + 2 < count; i++) pushTri(i, i + 1, i + 2);
    else if (mode === 6) for (let i = 1; i + 1 < count; i++) pushTri(0, i, i + 1);
    else if (mode === 7) for (let i = 0; i + 3 < count; i += 4) (pushTri(i, i + 1, i + 2), pushTri(i, i + 2, i + 3));
    for (const [a, b, c] of tris) this.rasterTri(a, b, c, xs, ys, us, vs, cs);
  }
  glDrawElements(mode, count, type, indices) {
    const base = Number(indices),
      idx = [];
    for (let i = 0; i < count; i++) idx.push(this.u8[base + i * 2] | (this.u8[base + i * 2 + 1] << 8));
    const M = this.mvp(),
      vp = this.viewport,
      vt = this.vertPtr,
      tt = this.texPtr,
      cl = this.colPtr,
      strideV = vt.stride || vt.size * 4,
      xs = [],
      ys = [],
      us = [],
      vs = [],
      cs = [];
    for (let i = 0; i < count; i++) {
      const vi = idx[i],
        vo = vt.ptr + vi * strideV,
        rf = (o) => {
          const b = new Uint8Array(4);
          for (let k = 0; k < 4; k++) b[k] = this.u8[o + k];
          return new Float32Array(b.buffer)[0];
        },
        vx = rf(vo),
        vy = rf(vo + 4),
        vz = vt.size > 2 ? rf(vo + 8) : 0;
      let wx = M.m[0] * vx + M.m[4] * vy + M.m[8] * vz + M.m[12],
        wy = M.m[1] * vx + M.m[5] * vy + M.m[9] * vz + M.m[13];
      if (
        ((wx /= 1),
        (wy /= 1),
        xs.push((wx * 0.5 + 0.5) * vp[2] + vp[0]),
        ys.push((0.5 - wy * 0.5) * vp[3] + vp[1]),
        tt.ptr)
      ) {
        const to = tt.ptr + vi * (tt.stride || 8);
        (us.push(rf(to)), vs.push(rf(to + 4)));
      } else (us.push(0), vs.push(0));
      const r = this.globalColor[0] * 255,
        g = this.globalColor[1] * 255,
        b2 = this.globalColor[2] * 255,
        a = this.globalColor[3] * 255;
      cs.push([r, g, b2, a]);
    }
    const tris = [];
    if (mode === 4) for (let i = 0; i + 2 < count; i += 3) tris.push([idx[i], idx[i + 1], idx[i + 2]]);
    else if (mode === 5) for (let i = 0; i + 2 < count; i++) tris.push([idx[i], idx[i + 1], idx[i + 2]]);
    else if (mode === 7)
      for (let i = 0; i + 3 < count; i += 4)
        (tris.push([idx[i], idx[i + 1], idx[i + 2]]), tris.push([idx[i], idx[i + 2], idx[i + 3]]));
    for (const [a, b, c] of tris) this.rasterTri(a, b, c, xs, ys, us, vs, cs);
  }
  rasterTri(a, b, c, xs, ys, us, vs, cs) {
    const x0 = xs[a],
      y0 = ys[a],
      x1 = xs[b],
      y1 = ys[b],
      x2 = xs[c],
      y2 = ys[c],
      minx = Math.max(0, Math.floor(Math.min(x0, x1, x2))),
      maxx = Math.min(this.W - 1, Math.ceil(Math.max(x0, x1, x2))),
      miny = Math.max(0, Math.floor(Math.min(y0, y1, y2))),
      maxy = Math.min(this.H - 1, Math.ceil(Math.max(y0, y1, y2)));
    if (maxx < minx || maxy < miny) return;
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(area) < 1e-4) return;
    const tex = this.texs.get(this.boundTex),
      useTex = this.texture2D && tex && tex.w > 0,
      sc = this.scissorTest ? this.scissor : null;
    for (let py = miny; py <= maxy; py++)
      for (let px = minx; px <= maxx; px++) {
        const cx = px + 0.5,
          cy = py + 0.5,
          w0 = ((x1 - x0) * (cy - y0) - (cx - x0) * (y1 - y0)) / area,
          w1 = ((cx - x0) * (y2 - y0) - (x2 - x0) * (cy - y0)) / area,
          w2 = 1 - w0 - w1;
        if (
          w0 < 0 ||
          w1 < 0 ||
          w2 < 0 ||
          (sc && (px < sc[0] || py < sc[1] || px >= sc[0] + sc[2] || py >= sc[1] + sc[3]))
        )
          continue;
        const u = (w0 * us[a] + w1 * us[b] + w2 * us[c]) % 1,
          v = (w0 * vs[a] + w1 * vs[b] + w2 * vs[c]) % 1;
        let r = w0 * cs[a][0] + w1 * cs[b][0] + w2 * cs[c][0],
          g = w0 * cs[a][1] + w1 * cs[b][1] + w2 * cs[c][1],
          bl = w0 * cs[a][2] + w1 * cs[b][2] + w2 * cs[c][2],
          al = w0 * cs[a][3] + w1 * cs[b][3] + w2 * cs[c][3];
        if (useTex) {
          const tx = Math.min(tex.w - 1, Math.max(0, Math.floor(u * tex.w))),
            to = (Math.min(tex.h - 1, Math.max(0, Math.floor(v * tex.h))) * tex.w + tx) * 4;
          ((r = (r * tex.px[to]) / 255),
            (g = (g * tex.px[to + 1]) / 255),
            (bl = (bl * tex.px[to + 2]) / 255),
            (al = (al * tex.px[to + 3]) / 255));
        }
        const o = (py * this.W + px) * 4,
          ia = al / 255;
        ((this.fb[o] = Math.min(255, r * ia + this.fb[o] * (1 - ia))),
          (this.fb[o + 1] = Math.min(255, g * ia + this.fb[o + 1] * (1 - ia))),
          (this.fb[o + 2] = Math.min(255, bl * ia + this.fb[o + 2] * (1 - ia))),
          (this.fb[o + 3] = 255));
      }
  }
  glClear(mask) {
    const [r, g, b2, a] = this.clearColor;
    for (let i = 0; i < this.W * this.H; i++)
      ((this.fb[i * 4] = r * 255),
        (this.fb[i * 4 + 1] = g * 255),
        (this.fb[i * 4 + 2] = b2 * 255),
        (this.fb[i * 4 + 3] = a * 255));
  }
  glClearColor(r, g, b2, a) {
    this.clearColor = [r, g, b2, a];
  }
  glViewport(x, y, w, h) {
    this.viewport = [x, y, w, h];
  }
  glScissor(x, y, w, h) {
    this.scissor = [x, y, w, h];
  }
  glColor4f(r, g, b2, a) {
    this.globalColor = [r, g, b2, a];
  }
}
