import { zlibInflate, zlibDeflate, ZStream } from "./pako-inflate.js";
import { FileIO, GLES1, fileOverlay, overlayKey, fakeSidSubAuthorities, getHostFS } from "./gles1.js";
import { installGDI } from "./gdi.js";
const A_ = (x) => globalThis.__gdAddr?.get(x) ?? x,
  ENV = typeof process < "u" && process.env ? process.env : (globalThis.__gdEnv ?? {}),
  STACK_TOP = 33554432,
  HEAP_START = typeof process < "u" && process.env?.GDW_HEAPSTART ? parseInt(process.env.GDW_HEAPSTART) : 150994944,
  TEB_BASE = 4096;
export const gdFrame = () => {
  const f = globalThis.__gdFrameSize;
  return Array.isArray(f) && f[0] > 0 && f[1] > 0 ? [f[0] | 0, f[1] | 0] : [1920, 1080];
};
export class Win32Shims {
  mem;
  _u32;
  _i32;
  _u8;
  _u16;
  memGen = 0;
  _vgen = -1;
  _dv;
  refreshViews() {
    const b = this.mem.buffer;
    ((this._u8 = new Uint8Array(b)),
      (this._u16 = new Uint16Array(b)),
      (this._u32 = new Uint32Array(b)),
      (this._i32 = new Int32Array(b)),
      (this._dv = new DataView(b)),
      (this._vgen = this.memGen));
  }
  get dv() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._dv);
  }
  get memLen() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._u8.length);
  }
  get u32() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._u32);
  }
  get i32() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._i32);
  }
  get u8() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._u8);
  }
  get u16() {
    return (this._vgen !== this.memGen && this.refreshViews(), this._u16);
  }
  heapPtr = HEAP_START;
  highWater = HEAP_START;
  lastFresh = !1;
  envCapWatch = typeof process < "u" && !!process.env?.GDW_CAPWATCH;
  envLoopBreak = typeof process < "u" && !!process.env?.GDW_MALLOC_LOOPBREAK;
  envMallocRing = typeof process < "u" && !!process.env?.GDW_MALLOCRING;
  keybufArmed = !1;
  mallocCount = 0;
  _consecMallocs = 0;
  _lastMallocAt = 0;
  _lastMallocSize = 0;
  capPrev = "0|0";
  atexitFns = [];
  newMode = 0;
  mallocRing = [];
  clampDumps = 0;
  u64View = new BigInt64Array(8);
  expRef = null;
  setExports(e) {
    this.expRef = e;
  }
  gdlog(s) {
    try {
      const L = globalThis.__gdlog;
      L && L.push("+?s " + s);
    } catch {}
  }
  setMemory(m, stackTop = 33554432) {
    (this.memGen++, (this.mem = m));
    const dv = new DataView(m.buffer),
      TEB = 4096;
    (dv.setBigUint64(TEB + 8, BigInt(stackTop), !0),
      dv.setBigUint64(TEB + 16, BigInt(stackTop - 1048576), !0),
      dv.setBigUint64(TEB + 48, BigInt(TEB), !0),
      dv.setBigUint64(TEB + 88, BigInt(TEB + 256), !0),
      dv.setBigUint64(TEB + 96, BigInt(TEB + 512), !0),
      dv.setUint32(TEB + 512 + 12, 0, !0));
  }
  readQ(addr) {
    return this.dv.getBigUint64(addr, !0);
  }
  constructor(mem) {
    this.mem = mem;
  }
  allocRing = [];
  heapSizes = (() => {
    const self = this,
      MAGIC = -1324592861,
      FREED = 256830224,
      dvw = () => self.dv;
    return {
      get(p) {
        if (!(p >= 16) || p + 4 > self.memLen) return;
        const d = dvw();
        return d.getInt32(p - 12, !0) === MAGIC ? d.getUint32(p - 16, !0) : void 0;
      },
      set(p, n) {
        if (!(p >= 16)) return;
        const d = dvw();
        (d.setUint32(p - 16, n >>> 0, !0), d.setInt32(p - 12, MAGIC, !0));
      },
      has(p) {
        return this.get(p) !== void 0;
      },
      setFree(p, n) {
        if (!(p >= 16)) return;
        const d = dvw();
        (d.setUint32(p - 16, n >>> 0, !0), d.setInt32(p - 12, FREED, !0));
      },
      delete(p) {
        return p >= 16 ? (dvw().setInt32(p - 12, 0, !0), !0) : !1;
      },
    };
  })();
  gles1 = new GLES1();
  fileIO = new FileIO();
  freeLists = new Map();
  noReuse = typeof process < "u" && !!process.env?.GDW_NOREUSE;
  static LARGE = 65536;
  largeByStart = new Map();
  largeByEnd = new Map();
  largeDrop(s) {
    const e = this.largeByStart.get(s);
    e !== void 0 && (this.largeByStart.delete(s), this.largeByEnd.delete(e));
  }
  largeAdd(s, e) {
    const ne = this.largeByStart.get(e);
    ne !== void 0 && (this.largeDrop(e), (e = ne));
    const ps = this.largeByEnd.get(s);
    if ((ps !== void 0 && (this.largeDrop(ps), (s = ps)), e >= this.heapPtr)) {
      this.heapPtr = s;
      return;
    }
    (this.largeByStart.set(s, e), this.largeByEnd.set(e, s), this.heapSizes.set(s + 16, e - s - 16));
  }
  largeTake(n) {
    const need = Math.max(16, Math.ceil(n / 16) * 16);
    let best = -1,
      bestCap = 1 / 0;
    for (const [s, e2] of this.largeByStart) {
      const cap = e2 - s - 16;
      if (cap >= need && cap < bestCap && ((best = s), (bestCap = cap), cap === need)) break;
    }
    if (best < 0) return 0;
    const e = this.largeByStart.get(best);
    this.largeDrop(best);
    const p = best + 16,
      splitAt = p + need;
    if (e - splitAt >= 80)
      if (
        (this.heapSizes.set(p, need),
        this.writeQ(splitAt + 8, BigInt(splitAt + 8)),
        e - splitAt - 16 >= Win32Shims.LARGE)
      )
        this.largeAdd(splitAt, e);
      else {
        const c = e - splitAt - 16;
        this.heapSizes.setFree(splitAt + 16, c);
        let l = this.freeLists.get(c);
        (l || ((l = []), this.freeLists.set(c, l)), l.push(splitAt + 16));
      }
    else this.heapSizes.set(p, bestCap);
    return p;
  }
  reuseBlock(n) {
    if (this.noReuse) return 0;
    if (n >= Win32Shims.LARGE) return this.largeTake(n);
    const cls = Math.max(16, (n + 15) & -16),
      list = this.freeLists.get(cls);
    return !list || !list.length ? 0 : list.pop();
  }
  releaseBlock(p) {
    if (!p) return;
    const hs = this.heapSizes,
      sz = hs.get(p);
    if (sz === void 0) return;
    if (sz >= Win32Shims.LARGE && !this.noReuse) {
      if (this.largeByStart.has(p - 16)) return;
      this.largeAdd(p - 16, Math.ceil((p + sz) / 16) * 16);
      return;
    }
    const cls = Math.max(16, (sz + 15) & -16);
    if ((hs.setFree(p, cls), cls > 4096)) {
      let list = this.freeLists.get(cls);
      (list || ((list = []), this.freeLists.set(cls, list)), list.push(p));
      return;
    }
    if (this.poison)
      try {
        this.dv.setBigUint64(p, 0xdead000000000000n | BigInt(cls), !0);
      } catch {}
    const qa = this.quarantine;
    for (qa.push(p, cls); (qa.length - this.qHead) >> 1 > this.quarantineMax;) {
      const q = qa[this.qHead],
        qc = qa[this.qHead + 1];
      this.qHead += 2;
      let list = this.freeLists.get(qc);
      (list || ((list = []), this.freeLists.set(qc, list)), list.push(q));
    }
    this.qHead >= 65536 && this.qHead * 2 >= qa.length && ((this.quarantine = qa.slice(this.qHead)), (this.qHead = 0));
  }
  quarantine = [];
  qHead = 0;
  quarantineMax = typeof process < "u" && process.env?.GDW_QUARANTINE ? parseInt(process.env.GDW_QUARANTINE) : 4096;
  poison = typeof process < "u" && !!process.env?.GDW_POISON;
  memCapCfg = (() => {
    const c =
      typeof process < "u" && process.env?.GDW_MEMCAP ? parseInt(process.env.GDW_MEMCAP) : globalThis.__gdMemCap;
    return Number(c) > 0 ? Number(c) : 4026531840;
  })();
  logAlloc = !!ENV.GDW_LOGALLOC;
  skipHi = 704643072;
  alloc(size, alignment = 16) {
    if (!(size >= 0) || alignment !== 16 || this.keybufArmed || this.logAlloc) return this.allocSlow(size, alignment);
    const p = Math.ceil(this.heapPtr / 16) * 16,
      end = p + size;
    return end + 64 > this.memLen ||
      size > this.memCapCfg - p - 67108864 ||
      (p < this.skipHi && end > 536870912) ||
      (end > 151030784 && p < 151032064)
      ? this.allocSlow(size, alignment)
      : ((this.lastFresh = p >= this.highWater),
        (this.heapPtr = end),
        end > this.highWater && (this.highWater = end),
        p);
  }
  allocSlow(size, alignment = 16) {
    const ptrGuard = (start, len, lo, hi) => start < hi && start + len > lo,
      memCap = Math.max(this.memLen, this.memCapCfg);
    if (!(size >= 0) || size > memCap - this.heapPtr - 67108864) {
      try {
        const cookie = this.dv.getBigUint64(A_(76537792), !0);
        if (cookie !== 0x2b992ddfa232n && cookie !== 0n) {
          const delta = BigInt(size) - cookie;
          if (delta > 0n && delta < 0x40000000n) {
            const dSize = Number(delta);
            return (
              this.gdlog(
                `[alloc-decode-guess] size=${size} − cookie=0x${cookie.toString(16)} → ${dSize} (allocating decoded)`,
              ),
              this.alloc(dSize, alignment)
            );
          }
        }
      } catch {}
      this.gdlog(
        `[alloc] BOGUS size=${size} (0x${(size >>> 0).toString(16)}) at heap=0x${this.heapPtr.toString(16)} memCap=0x${memCap.toString(16)} → NULL (throw path)`,
      );
      {
        const st = String(new Error().stack)
          .split(
            `
`,
          )
          .filter((l) => l.includes("wasm-function"))
          .slice(0, 10)
          .map((l) => l.trim().slice(0, 90));
        this.gdlog("[alloc-BOGUS-stack] " + st.join(" ; "));
        const itr = globalThis.__itRing;
        if (itr && itr.length && !globalThis.__itBogusDumped) {
          ((globalThis.__itBogusDumped = !0), this.gdlog("[it-ring@bogus] last " + itr.length + " traced insns:"));
          for (const l of itr) this.gdlog(l);
        }
        if (!globalThis.__cookieInited) {
          globalThis.__cookieInited = !0;
          try {
            const cf = this.expRef.callfn,
              dvC = this.dv;
            for (const [nm2, fv] of [
              ["gd", A_(73893200)],
              ["cocos", A_(81287872)],
              ["ext", A_(82377592)],
            ]) {
              const slotA = { gd: A_(76537792), cocos: A_(82109120), ext: A_(82546752) }[nm2],
                before = dvC.getBigUint64(slotA, !0);
              cf(BigInt(fv), 0n, 0n, 0n, 0n, 0n, 0n, 0n);
              const after = dvC.getBigUint64(slotA, !0);
              this.gdlog(
                `[cookie-lazy] ${nm2} 0x${fv.toString(16)} slot 0x${before.toString(16)} → 0x${after.toString(16)}`,
              );
            }
          } catch (eC) {
            this.gdlog("[cookie-lazy] FAILED: " + String(eC.message ?? eC).slice(0, 200));
          }
        }
        try {
          const dvB = this.dv;
          `${dvB.getBigUint64(82145280, !0).toString(16)}${dvB.getBigUint64(82145288, !0).toString(16)}${dvB.getBigUint64(A_(76537792), !0).toString(16)}`;
        } catch {}
        try {
          const rspN = Number(this.expRef.g_rsp.value),
            dvS = this.dv,
            row = [];
          for (let q = 0; q < 14; q++) {
            const a = (rspN + q * 8) >>> 0,
              v = dvS.getBigUint64(a, !0);
            row.push(a.toString(16) + ":0x" + v.toString(16));
          }
          "" + rspN.toString(16) + row.join(" ");
        } catch {}
      }
      return 0;
    }
    this.heapPtr = Math.ceil(this.heapPtr / alignment) * alignment;
    const MAP_LO = 536870912,
      MAP_HI = this.skipHi;
    ptrGuard(this.heapPtr, size, MAP_LO, MAP_HI) &&
      (this.gdlog(
        `[alloc] SKIPPING map zone: block 0x${this.heapPtr.toString(16)}+0x${size.toString(16)} → heapPtr=0x${MAP_HI.toString(16)}`,
      ),
      (this.heapPtr = MAP_HI),
      (this.heapPtr = Math.ceil(this.heapPtr / alignment) * alignment));
    const ptr = this.heapPtr;
    if (
      ((this.lastFresh = ptr >= this.highWater),
      (this.heapPtr += size),
      this.heapPtr > this.highWater && (this.highWater = this.heapPtr),
      this.keybufArmed)
    ) {
      this.keybufArmed = !1;
      try {
        let t = "";
        const u = this.u8;
        for (let i = 0; i < 24; i++)
          t += u[151031040 + i] >= 32 && u[151031040 + i] < 127 ? String.fromCharCode(u[151031040 + i]) : "·";
        let h = "";
        for (let i = 0; i < 16; i++) h += u[151031040 + i].toString(16).padStart(2, "0") + " ";
        this.gdlog(
          `[keybuf-nextalloc] the 0x20 block @0x9008d00: "${t}" hex: ${h} (new alloc at 0x${ptr.toString(16)})`,
        );
      } catch {}
    }
    ptr >= 151030784 &&
      ptr < 151032064 &&
      (this.gdlog(
        `[keybuf-alloc] ptr=0x${ptr.toString(16)} size=0x${size.toString(16)} heapAfter=0x${this.heapPtr.toString(16)}`,
      ),
      (this.keybufArmed = !0));
    const need = this.heapPtr + 64,
      memB = this.memLen;
    if (need > memB) {
      const pages = Math.min(Math.max(Math.ceil((need - memB) / 65536) + 16, 1024), 65536 - memB / 65536);
      try {
        (this.mem.grow(pages),
          this.memGen++,
          this.gdlog(
            `[alloc] memory.grow +${pages}p → ${(this.memLen / 1048576) | 0}MB (heap 0x${this.heapPtr.toString(16)})`,
          ));
      } catch (e) {
        this.gdlog(`[alloc] grow FAILED need=0x${need.toString(16)}: ${String(e).slice(0, 90)}`);
      }
    }
    return (
      this.logAlloc &&
        (this.allocRing.push(ptr, size),
        this.allocRing.length > 4096 && this.allocRing.splice(0, this.allocRing.length - 4096)),
      ptr
    );
  }
  dumpAllocs() {
    if (
      (`${this.heapPtr.toString(16)}${HEAP_START.toString(16)}${((this.heapPtr - HEAP_START) / 1048576).toFixed(1)}`,
      !this.allocRing.length)
    )
      return;
    const rows = [];
    for (let i = Math.max(0, this.allocRing.length - 40); i < this.allocRing.length; i += 2)
      rows.push(`0x${this.allocRing[i].toString(16)}(${this.allocRing[i + 1]})`);
    "" + rows.join(" ");
  }
  repairOwnersDone = !1;
  repairStringOwner(src, dst) {
    if (!this.repairOwnersDone)
      try {
        const dv = this.dv,
          RANGES = [
            [A_(76533760), A_(76603392)],
            [150994944, Math.min(this.heapPtr + 4096, dv.byteLength)],
            [33554432, 33587200],
          ];
        for (const val of [src, dst]) {
          if (!val || val < 4096) continue;
          const want = BigInt(val);
          for (const [LO, HI] of RANGES)
            for (let a = LO; a + 32 <= HI && a + 32 <= dv.byteLength; a += 8)
              if (dv.getBigUint64(a, !0) === want) {
                const s0 = dv.getBigUint64(a + 16, !0),
                  c0 = dv.getBigUint64(a + 24, !0);
                (this.gdlog(
                  `[repair] string obj @0x${a.toString(16)} ptr=0x${val.toString(16)} size=0x${s0.toString(16)} cap=0x${c0.toString(16)} → zeroed`,
                ),
                  dv.setBigUint64(a + 16, 0n, !0),
                  dv.setBigUint64(a + 24, 15n, !0),
                  (this.repairOwnersDone = !0));
                return;
              }
        }
        (this.gdlog(`[repair] no owner found for src=0x${src.toString(16)} dst=0x${dst.toString(16)}`),
          (this.repairOwnersDone = !0));
      } catch {}
  }
  capWatch() {
    this.mallocCount++;
    try {
      const dv = this.dv,
        s = dv.getBigUint64(151031056, !0),
        c = dv.getBigUint64(151031064, !0),
        cur = `${s}|${c}`;
      if (cur !== this.capPrev) {
        const prevZero = this.capPrev === "0|0";
        ((s !== 0n || c !== 0n) &&
          prevZero &&
          this.gdlog(
            `[cap-watch] *** 0x9008d10/18 went DIRTY at malloc #${this.mallocCount}: size=0x${s.toString(16)} cap=0x${c.toString(16)} (prev ${this.capPrev})`,
          ),
          (this.capPrev = cur));
      }
    } catch {}
  }
  capForensics(rawSize) {
    try {
      const dv = this.dv;
      this.gdlog(
        `[cap-fx] === CLAMPED malloc #${this.mallocCount} raw=0x${rawSize.toString(16)} - last mallocs: ${this.mallocRing.slice(-24).join(" ")}`,
      );
      const dump = (lo, hi, tag) => {
        for (let a = lo; a < hi; a += 64) {
          let h = "",
            t = "";
          for (let i = 0; i < 64; i += 8)
            h +=
              dv
                .getBigUint64(a + i, !0)
                .toString(16)
                .padStart(16, "0") + " ";
          for (let i = 0; i < 64; i++) {
            const b = dv.getUint8(a + i);
            t += b >= 32 && b < 127 ? String.fromCharCode(b) : "·";
          }
          this.gdlog(`[cap-fx ${tag}] 0x${a.toString(16)}: ${h}|${t}`);
        }
      };
      (dump(151030784, 151031360, "obj"), dump(151035136, 151035456, "buf"), dump(33563648, 33564032, "stk"));
    } catch (e) {
      this.gdlog("[cap-fx] dump failed: " + String(e).slice(0, 90));
    }
  }
  writeStr(addr, str) {
    const bytes = new TextEncoder().encode(str + "\0");
    return (this.u8.set(bytes, addr), addr);
  }
  writeStrW(addr, str) {
    const bytes = new Uint8Array((str.length + 1) * 2);
    for (let i = 0; i < str.length; i++)
      ((bytes[i * 2] = str.charCodeAt(i) & 255), (bytes[i * 2 + 1] = str.charCodeAt(i) >> 8));
    return (this.u8.set(bytes, addr), addr);
  }
  readStrW(addr, max = 512) {
    let out = "";
    for (let i = 0; i < max; i++) {
      const c = this.u16[Number(addr) / 2 + i];
      if (c === 0) break;
      out += String.fromCharCode(c);
    }
    return out;
  }
  readStr(addr, max = 512) {
    const u = this.u8;
    let end = addr;
    for (; end < addr + max && u[end] !== 0;) end++;
    return (Win32Shims.utf8 ??= new TextDecoder()).decode(u.slice(addr, end));
  }
  buildImports() {
    const e = {},
      eG = e,
      stub = (name, ret = 0n) => {
        e[name] = (...args) => (ENV.GDW_TRACE && `${name}${args.slice(0, 3).join(",")}`, ret);
      };
    ((e["kernel32.dll!GetModuleHandleW"] = (a) => {
      if (!a) return BigInt(A_(67108864));
      try {
        let nm = "";
        for (let i = 0; i < 100; i++) {
          const c = this.u16[Number(a) / 2 + i];
          if (c === 0) break;
          nm += String.fromCharCode(c);
        }
        return BigInt(A_(67108864));
      } catch {
        return 0n;
      }
    }),
      (e["kernel32.dll!GetModuleHandleA"] = (a) => 0x400000n),
      (e["kernel32.dll!GetProcessHeap"] = () => 1n),
      (e["kernel32.dll!HeapSize"] = (heap, flags, ptr) => {
        const hs = this.heapSizes;
        return BigInt(hs.get(Number(ptr)) ?? 4096);
      }),
      (e["kernel32.dll!HeapCreate"] = (flags, init, max) => 1n),
      (e["kernel32.dll!GetCommandLineW"] = () => {
        const p = this.alloc(256);
        return (this.writeStrW(p, '"GeometryDash.exe"'), BigInt(p));
      }),
      (e["kernel32.dll!GetEnvironmentStringsW"] = () => {
        const p = this.alloc(16);
        return ((this.u32[p / 4] = 0), (this.u32[p / 4 + 1] = 0), BigInt(p));
      }),
      (e["kernel32.dll!GetCurrentThreadId"] = () => {
        const t = this.threadApi?.current?.() ?? 0;
        return t ? BigInt(28672 + t - 20480) : 1n;
      }),
      (e["kernel32.dll!GetCurrentProcess"] = () => 0xffffffffn),
      (e["kernel32.dll!QueryPerformanceCounter"] = (ptr) => (
        this.writeQ(Number(ptr), BigInt(Math.floor(performance.now() * 1e4))),
        1n
      )),
      (e["kernel32.dll!QueryPerformanceFrequency"] = (ptr) => (this.writeQ(Number(ptr), 10000000n), 1n)),
      (e["kernel32.dll!Sleep"] = (ms) => {}),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["steam_api64.dll!SteamInternal_ContextInit"] = (ctxUser) => {
        const iface = this.alloc(64);
        return (this.writeQ(Number(ctxUser), BigInt(iface)), 0n);
      }),
      (e["steam_api64.dll!SteamInternal_FindOrCreateUserInterface"] = (a, b) => BigInt(this.alloc(64))),
      (e["steam_api64.dll!SteamAPI_SteamInit_v"] = () => 1n));
    const padOf = (idx) => {
        const a = globalThis.__gdGamepads,
          p = a && a[Number(idx) & 3];
        return p && p.connected ? p : null;
      },
      getState = (idx, state) => {
        const p = padOf(idx),
          q = Number(state);
        if (!p) return 1167n;
        if (q) {
          const dv = this.dv;
          (dv.setUint32(q, (p.packet ?? 0) >>> 0, !0),
            dv.setUint16(q + 4, (p.buttons ?? 0) & 65535, !0),
            dv.setUint8(q + 6, Math.max(0, Math.min(255, p.lt | 0))),
            dv.setUint8(q + 7, Math.max(0, Math.min(255, p.rt | 0))));
          const c = (v) => Math.max(-32768, Math.min(32767, v | 0));
          (dv.setInt16(q + 8, c(p.lx), !0),
            dv.setInt16(q + 10, c(p.ly), !0),
            dv.setInt16(q + 12, c(p.rx), !0),
            dv.setInt16(q + 14, c(p.ry), !0));
        }
        return 0n;
      };
    ((e["xinput1_4.dll!#2"] = getState),
      (e["xinput1_4.dll!XInputGetState"] = getState),
      (e["advapi32.dll!RegSetValueExW"] = () => 0n),
      (e["advapi32.dll!RegCreateKeyExW"] = () => {
        const hk = Number(this.stackArg(7));
        return (hk && this.writeQ(hk, 0x80000001n), 0n);
      }),
      (e["advapi32.dll!RegQueryValueExW"] = (...a) => 2n),
      (e["advapi32.dll!RegCloseKey"] = () => 0n),
      (e["advapi32.dll!RegOpenKeyExW"] = () => 0n),
      (e["kernel32.dll!LoadLibraryA"] = (name) => {
        const h = this.alloc(32);
        return (this.writeQ(h, BigInt(A_(67108864))), BigInt(h));
      }),
      (e["kernel32.dll!LoadLibraryW"] = (name) => BigInt(this.alloc(32))),
      (e["kernel32.dll!GetProcAddress"] = (mod, name) => {
        try {
          let nm = "";
          for (let i = 0; this.u8[Number(name) + i] !== 0; i++) nm += String.fromCharCode(this.u8[Number(name) + i]);
          const slots = globalThis.__procSlots,
            base = globalThis.__procTableBase ?? 184549376,
            key = nm.toLowerCase();
          if (
            (process.env.GDW_LOGPROC &&
              (`${nm}`, slots && slots.has(key) && "" + slots.get(key), `${slots ? slots.size : "none"}`),
            slots && slots.has(key))
          )
            return BigInt(slots.get(key));
          process.env.GDW_LOGPROC && "" + nm;
        } catch {}
        return 0n;
      }),
      (e["kernel32.dll!FreeLibrary"] = () => 1n),
      (e["kernel32.dll!FormatMessageW"] = (flags) => {
        const buf = Number(this.stackArg(4));
        return buf && BigInt(flags) & 0x100n ? (this.writeQ(buf, BigInt(this.alloc(64))), 4n) : 0n;
      }),
      (e["user32.dll!UnregisterClassW"] = () => 1n),
      (e["user32.dll!UnregisterClassA"] = () => 1n),
      (e["user32.dll!EnumDisplaySettingsW"] = (dev, mode, dm) => {
        const md = Number(BigInt.asIntN(32, BigInt(mode)));
        if (!dm || (md !== 0 && md !== -1 && md !== -2)) return 0n;
        const dv = this.dv,
          base = Number(dm);
        return (
          dv.setUint16(base + 64, 1040, !0),
          dv.setUint16(base + 68, 220, !0),
          dv.setUint16(base + 70, 0, !0),
          dv.setUint32(base + 72, 8126464, !0),
          dv.setUint32(base + 168, 32, !0),
          dv.setUint32(base + 172, gdFrame()[0], !0),
          dv.setUint32(base + 176, gdFrame()[1], !0),
          dv.setUint32(base + 180, 0, !0),
          dv.setUint32(base + 184, 60, !0),
          1n
        );
      }),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["advapi32.dll!RegCreateKeyExW"] = (...a) => {
        const ph = Number(this.stackArg(7));
        return (ph && this.writeQ(ph, 0x80000001n), 0n);
      }),
      (e["advapi32.dll!RegQueryValueExW"] = (...a) => 2n),
      (e["advapi32.dll!RegCloseKey"] = () => 0n),
      (e["advapi32.dll!RegOpenKeyExW"] = () => 0n),
      (e["kernel32.dll!GetModuleHandleExW"] = () => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 1n),
      (e["kernel32.dll!IsProcessorFeaturePresent"] = (feature) => 0n));
    const guestExit = (code) => {
      const h = globalThis.__gdExit;
      typeof h == "function" ? h(Number(code) | 0) : typeof process < "u" && process.exit(Number(code));
      const err = new Error("guest exit " + code);
      throw ((err.smokeStop = !0), (err.gdExit = !0), err);
    };
    ((e["kernel32.dll!ExitProcess"] = (code) => guestExit(code)),
      (e["kernel32.dll!TerminateProcess"] = (h, code) => (Number(h) >>> 0 === 4294967295 ? guestExit(code) : 1n)));
    for (const dll of ["api-ms-win-crt-runtime-l1-1-0.dll", "ucrtbase.dll"])
      for (const n of ["exit", "_exit", "quick_exit"]) e[`${dll}!${n}`] = (code) => guestExit(code);
    for (const dll of ["api-ms-win-crt-heap-l1-1-0.dll", "ucrtbase.dll"])
      ((e[`${dll}!calloc`] = (count, size) => {
        let total = Number(count) * Number(size);
        (!(total >= 0) || total > 67108864) &&
          (this.gdlog(
            `[calloc] CLAMPED guest total=${total} hex=0x${(total >>> 0).toString(16)} (count=${count} size=${size})`,
          ),
          (total = 4096));
        {
          const ru = this.reuseBlock(total);
          if (ru)
            return (this.u8.fill(0, ru, ru + total), this.heapSizes.set(ru, Math.max(16, (total + 15) & -16)), ru);
        }
        const block = this.alloc(total + 16);
        if (!block) return 0n;
        const fresh = this.lastFresh;
        return (
          this.heapHdr(block),
          fresh || this.u8.fill(0, block + 16, block + 16 + total),
          this.heapSizes.set(block + 16, total),
          block + 16
        );
      }),
        (e[`${dll}!malloc`] = (size) => {
          if ((this.envCapWatch && this.capWatch(), this.envLoopBreak)) {
            const nowMs = Date.now();
            (nowMs - this._lastMallocAt > 1e3 && (this._consecMallocs = 0), (this._lastMallocAt = nowMs));
          }
          if (this.envLoopBreak && Number(size) === this._lastMallocSize) {
            if (++this._consecMallocs > 4e3)
              return (
                this._consecMallocs === 4001 &&
                  this.gdlog(
                    `[malloc-loop] BREAKING after ${this._consecMallocs} consecutive same-size mallocs (size=0x${Number(size).toString(16)}) → NULL`,
                  ),
                0n
              );
          } else this._consecMallocs = 0;
          this._lastMallocSize = Number(size);
          const n = Number(size);
          if (!(n >= 0)) return (this.gdlog(`[malloc] NEGATIVE guest size raw=${size} → NULL`), 0n);
          const fill = n < Win32Shims.LARGE || n >= 1048576 ? n : 0;
          {
            const ru = this.reuseBlock(n);
            if (ru)
              return (fill && this.u8.fill(0, ru, ru + n), this.heapSizes.set(ru, Math.max(16, (n + 15) & -16)), ru);
          }
          const block = this.alloc(n + 16);
          if (!block) return 0n;
          (this.heapSizes.set(block + 16, n),
            this.envMallocRing &&
              (this.mallocRing.push(`0x${(block + 16).toString(16)}(${n})`),
              this.mallocRing.length > 128 && this.mallocRing.splice(0, this.mallocRing.length - 128)));
          const fresh = this.lastFresh;
          return (this.heapHdr(block), !fresh && fill && this.u8.fill(0, block + 16, block + 16 + fill), block + 16);
        }),
        (e[`${dll}!free`] = (ptr) => {
          this.releaseBlock(Number(ptr));
        }),
        (e[`${dll}!realloc`] = (ptr, size) => {
          const n = Number(size),
            hs = this.heapSizes;
          if (!ptr) {
            const block2 = this.alloc(n + 16);
            return block2 ? (this.heapHdr(block2), hs.set(block2 + 16, n), block2 + 16) : 0n;
          }
          const old = Number(ptr),
            oldSize = hs.get(old) ?? 0;
          if (n === 0) return (this.releaseBlock(old), 0n);
          if (oldSize > 0 && n <= oldSize) return ptr;
          if (old && old + (hs.get(old) ?? 0) + 16 === this.heapPtr && n > (hs.get(old) ?? 0))
            return ((this.heapPtr = old + n + 16), hs.set(old, n), ptr);
          const block = this.alloc(n + 16);
          if (!block) return 0n;
          (this.heapHdr(block), hs.set(block + 16, n));
          const copyN = Math.min(n > 0 ? n : 0, oldSize);
          return (
            old >= 0 && copyN > 0 && old + copyN < this.memLen && this.u8.copyWithin(block + 16, old, old + copyN),
            this.releaseBlock(old),
            block + 16
          );
        }),
        (e[`${dll}!_expand`] = (ptr, size) => {
          const n = this.heapSizes.get(Number(ptr));
          return n !== void 0 && Number(size) <= n ? ptr : 0n;
        }),
        (e[`${dll}!_msize`] = (ptr) => {
          const n = this.heapSizes.get(Number(ptr));
          return n !== void 0 ? BigInt(n) : 0xffffffffffffffffn;
        }));
    e["api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vsprintf"] = (...a) => {
      try {
        const buf = Number(a[1]),
          size = Number(BigInt.asUintN(64, BigInt(a[2] ?? 0))),
          fmtP = Number(a[3]),
          va = Number(this.stackArg(5)),
          rd = (i) => {
            const o = va + i * 8;
            let r = 0n;
            for (let k = 7; k >= 0; k--) r = (r << 8n) | BigInt(this.u8[o + k]);
            return r;
          };
        let f = "";
        for (let i = 0; i < 512; i++) {
          const c = this.u8[fmtP + i];
          if (!c) break;
          f += String.fromCharCode(c);
        }
        let ai = 0;
        const out = this.formatPrintf(f, () => rd(ai++), !1);
        if (
          (process.env.GDW_SPRINTFLOG &&
            !/\.(png|plist|fnt|ogg|mp3|wav)$/i.test(out) &&
            (globalThis.__spfN = (globalThis.__spfN ?? 0) + 1) <= 3e3 &&
            "" + JSON.stringify(out.slice(0, 160)),
          buf && size)
        ) {
          const enc = new TextEncoder().encode(out),
            n = Math.min(enc.length, size - 1);
          (this.u8.set(enc.subarray(0, n), buf), (this.u8[buf + n] = 0));
        }
        return BigInt(out.length);
      } catch (e2) {
        return ("" + String(e2?.message ?? e2).slice(0, 90), 0n);
      }
    };
    const latin1 = {
      decode: (b) => {
        let o = "";
        for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
        return o;
      },
    };
    for (const wide of [!1, !0])
      e[`api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vs${wide ? "w" : ""}scanf`] = (...a) => {
        try {
          const buf = Number(a[1]),
            cnt = BigInt.asIntN(64, BigInt(a[2] ?? 0)),
            fmtP = Number(a[3]),
            va = Number(this.stackArg(5)),
            max = cnt < 0n ? 1 << 20 : Number(cnt),
            rdS = (p, lim2) => {
              let s2 = "";
              for (let k = 0; k < lim2; k++) {
                const c = wide ? this.u8[p + 2 * k] | (this.u8[p + 2 * k + 1] << 8) : this.u8[p + k];
                if (!c) break;
                s2 += String.fromCharCode(c);
              }
              return s2;
            },
            lim = Math.min(max, 65536);
          let input;
          if (wide) {
            let n2 = 0;
            const u = this.u8;
            for (; n2 < lim && u[buf + 2 * n2] | u[buf + 2 * n2 + 1];) n2++;
            input = String.fromCharCode.apply(null, Array.from(new Uint16Array(u.slice(buf, buf + 2 * n2).buffer)));
          } else {
            const u = this.u8;
            let end = u.indexOf(0, buf);
            ((end < 0 || end - buf > lim) && (end = buf + lim), (input = latin1.decode(u.subarray(buf, end))));
          }
          const fmt = rdS(fmtP, 4096),
            dvS = this.dv;
          let k2 = 0;
          return BigInt(this.scanCore(input, fmt, () => dvS.getBigUint64(va + 8 * k2++, !0)));
        } catch (eS) {
          return ("" + String(eS.message).slice(0, 80), 0n);
        }
      };
    e["api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vfscanf"] = (_o, fp, fmtA) => {
      const f = this.fileIO.handles.get(Number(fp)),
        fmtP = Number(fmtA);
      if (!f || !fmtP || f.pos >= f.len) return -1n;
      try {
        const input = latin1.decode(f.data.subarray(f.pos, f.len)),
          fmt = this.readStr(fmtP, 4096),
          vaP = Number(this.stackArg(4)),
          dvS = this.dv,
          ip = { v: 0 };
        let k2 = 0;
        const r = this.scanCore(input, fmt, () => dvS.getBigUint64(vaP + 8 * k2++, !0), ip);
        return ((f.pos += ip.v), BigInt(r));
      } catch {
        return -1n;
      }
    };
    ((e["glew32.dll!glewInit"] = () => 0n),
      (e["glew32.dll!glewIsSupported"] = () => 1n),
      (e["glew32.dll!glewGetErrorString"] = () => {
        const t = new TextEncoder().encode("No error"),
          p = this.alloc(t.length + 1);
        return (this.u8.set(t, Number(p)), (this.u8[Number(p) + t.length] = 0), BigInt(p));
      }),
      (e["api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vswprintf"] = (...a) => {
        try {
          const buf = Number(a[1]),
            size = Number(BigInt.asUintN(64, BigInt(a[2] ?? 0))),
            fmtP = Number(a[3]),
            va = Number(this.stackArg(5)),
            rd = (i) => {
              const o = va + i * 8;
              let r = 0n;
              for (let k = 7; k >= 0; k--) r = (r << 8n) | BigInt(this.u8[o + k]);
              return r;
            };
          let f = "";
          for (let i = 0; i < 512; i++) {
            const c = this.u8[fmtP + i * 2] | (this.u8[fmtP + i * 2 + 1] << 8);
            if (!c) break;
            f += String.fromCharCode(c);
          }
          let ai = 0;
          const out = this.formatPrintf(f, () => rd(ai++), !0);
          if (buf && size) {
            let n = 0;
            for (let i = 0; i < Math.min(out.length, size - 1); i++) {
              const cc = out.charCodeAt(i) & 65535;
              ((this.u8[buf + i * 2] = cc & 255), (this.u8[buf + i * 2 + 1] = cc >> 8), n++);
            }
            ((this.u8[buf + n * 2] = 0), (this.u8[buf + n * 2 + 1] = 0));
          }
          return BigInt(out.length);
        } catch (e2) {
          return ("" + String(e2?.message ?? e2).slice(0, 90), 0n);
        }
      }),
      (e["api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vfwprintf"] = (...a) => 0n));
    for (const dll of ["api-ms-win-crt-math-l1-1-0.dll", "ucrtbase.dll"]) {
      const sb = new ArrayBuffer(8),
        sU64 = new BigUint64Array(sb),
        sI64 = new BigInt64Array(sb),
        sF64 = new Float64Array(sb),
        sU32 = new Uint32Array(sb),
        sF32 = new Float32Array(sb),
        toF = (v) => {
          try {
            return ((sU64[0] = typeof v == "bigint" ? v : BigInt(Math.trunc(Number(v) || 0))), sF64[0]);
          } catch {
            return 0;
          }
        },
        fromF = (r) => ((sF64[0] = isFinite(r) ? r : 0), sI64[0]),
        f32In = (v) => ((sU64[0] = typeof v == "bigint" ? v : BigInt(v ?? 0)), sF32[0]),
        f32Out = (r) => ((sF32[0] = r), BigInt(sU32[0])),
        f64In = (v) => toF(typeof v == "bigint" ? v : BigInt(v ?? 0)),
        f64Out = (r) => ((sF64[0] = r), sU64[0]),
        m1 = (base, fn) => {
          ((e[`${dll}!${base}f`] = (...a) => [0n, f32Out(fn(f32In(a[4])))]),
            (e[`${dll}!${base}`] = (...a) => [0n, f64Out(fn(f64In(a[4])))]));
        },
        m2 = (base, fn) => {
          ((e[`${dll}!${base}f`] = (...a) => [0n, f32Out(fn(f32In(a[4]), f32In(a[5])))]),
            (e[`${dll}!${base}`] = (...a) => [0n, f64Out(fn(f64In(a[4]), f64In(a[5])))]));
        },
        roundHalfAway = (x) => (x < 0 ? -Math.round(-x) : Math.round(x)),
        erfD = (x) => {
          const s = x < 0 ? -1 : 1;
          x = Math.abs(x);
          if (x >= 6) return s;
          if (x >= 2) {
            let b = x,
              C = x,
              D = 0;
            for (let n = 1; n < 300; n++) {
              const an = n / 2;
              D = x + an * D;
              C = x + an / C;
              D = 1 / D;
              const d = C * D;
              if (((b *= d), Math.abs(d - 1) < 1e-17)) break;
            }
            return s * (1 - Math.exp(-x * x) / Math.sqrt(Math.PI) / b);
          }
          const r = 2 * x * x,
            c = 2 / Math.sqrt(Math.PI);
          let term = 1,
            sum = 0,
            corr = 0;
          for (let n = 0; n < 512; n++) {
            const y = term - corr,
              t = sum + y;
            ((corr = t - sum - y), (sum = t));
            if (term < 1e-18 * sum) break;
            term *= r / (2 * n + 3);
          }
          return s * c * x * Math.exp(-x * x) * sum;
        };
      (m1("ceil", Math.ceil),
        m1("floor", Math.floor),
        m1("sqrt", Math.sqrt),
        m1("fabs", Math.abs),
        m1("round", roundHalfAway),
        m1("trunc", Math.trunc),
        m1("nearbyint", (x) =>
          x - Math.floor(x) === 0.5 ? (Math.floor(x) % 2 === 0 ? Math.floor(x) : Math.ceil(x)) : Math.round(x),
        ),
        m1("rint", (x) =>
          x - Math.floor(x) === 0.5 ? (Math.floor(x) % 2 === 0 ? Math.floor(x) : Math.ceil(x)) : Math.round(x),
        ),
        m1("sin", Math.sin),
        m1("cos", Math.cos),
        m1("tan", Math.tan),
        m1("asin", Math.asin),
        m1("acos", Math.acos),
        m1("atan", Math.atan),
        m1("sinh", Math.sinh),
        m1("cosh", Math.cosh),
        m1("tanh", Math.tanh),
        m1("asinh", Math.asinh),
        m1("acosh", Math.acosh),
        m1("atanh", Math.atanh),
        m1("log", Math.log),
        m1("log2", Math.log2),
        m1("log10", Math.log10),
        m1("log1p", Math.log1p),
        m1("exp", Math.exp),
        m1("exp2", (x) => Math.pow(2, x)),
        m1("expm1", Math.expm1),
        m1("cbrt", Math.cbrt),
        m1("erf", erfD),
        m2("pow", Math.pow),
        m2("atan2", Math.atan2),
        m2("fmod", (x, y) => x % y),
        m2("hypot", Math.hypot),
        m2("fmin", (x, y) => (isNaN(x) ? y : isNaN(y) ? x : Math.min(x, y))),
        m2("fmax", (x, y) => (isNaN(x) ? y : isNaN(y) ? x : Math.max(x, y))),
        m2("copysign", (x, y) => Math.abs(x) * (y < 0 || Object.is(y, -0) ? -1 : 1)),
        (e[`${dll}!ldexpf`] = (...a) => [
          0n,
          f32Out(f32In(a[4]) * Math.pow(2, Number(BigInt.asIntN(32, BigInt(a[1] ?? 0))))),
        ]),
        (e[`${dll}!ldexp`] = (...a) => [
          0n,
          f64Out(f64In(a[4]) * Math.pow(2, Number(BigInt.asIntN(32, BigInt(a[1] ?? 0))))),
        ]),
        (e[`${dll}!_finite`] = (...a) => BigInt(Number.isFinite(f64In(a[4])) ? 1 : 0)),
        (e[`${dll}!_finitef`] = (...a) => BigInt(Number.isFinite(f32In(a[4])) ? 1 : 0)),
        (e[`${dll}!_isnan`] = (...a) => BigInt(Number.isNaN(f64In(a[4])) ? 1 : 0)),
        (e[`${dll}!_isnanf`] = (...a) => BigInt(Number.isNaN(f32In(a[4])) ? 1 : 0)),
        (e[`${dll}!nextafterf`] = (...a) => {
          const x = f32In(a[4]),
            y = f32In(a[5]);
          if (Number.isNaN(x) || Number.isNaN(y)) return [0n, f32Out(NaN)];
          if (x === y) return [0n, f32Out(y)];
          const nf = new Float32Array(1),
            nu = new Uint32Array(nf.buffer);
          if (x === 0) return ((nu[0] = y > 0 ? 1 : 0x80000001), [0n, f32Out(nf[0])]);
          return ((nf[0] = x), (nu[0] += x < y === x > 0 ? 1 : -1), [0n, f32Out(nf[0])]);
        }),
        (e[`${dll}!nextafter`] = (...a) => {
          const x = f64In(a[4]),
            y = f64In(a[5]);
          if (Number.isNaN(x) || Number.isNaN(y)) return [0n, f64Out(NaN)];
          if (x === y) return [0n, f64Out(y)];
          const nd = new Float64Array(1),
            nb = new BigUint64Array(nd.buffer);
          if (x === 0) return ((nb[0] = y > 0 ? 1n : 0x8000000000000001n), [0n, f64Out(nd[0])]);
          return ((nd[0] = x), (nb[0] += x < y === x > 0 ? 1n : -1n), [0n, f64Out(nd[0])]);
        }));
      const rhalf = (x) => (x < 0 ? -Math.round(-x) : Math.round(x)),
        toI = (x, bits) =>
          !Number.isFinite(x) || Math.abs(x) >= 2 ** (bits - 1)
            ? bits === 32
              ? 0x80000000n
              : 0x8000000000000000n
            : BigInt.asUintN(64, BigInt(Math.trunc(x)));
      ((e[`${dll}!lround`] = (...a) => toI(rhalf(f64In(a[4])), 32)),
        (e[`${dll}!lroundf`] = (...a) => toI(rhalf(f32In(a[4])), 32)),
        (e[`${dll}!llround`] = (...a) => toI(rhalf(f64In(a[4])), 64)),
        (e[`${dll}!llroundf`] = (...a) => toI(rhalf(f32In(a[4])), 64)));
      const rEven = (x) => {
        const r = Math.round(x);
        return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
      };
      ((e[`${dll}!lrint`] = (...a) => toI(rEven(f64In(a[4])), 32)),
        (e[`${dll}!lrintf`] = (...a) => toI(rEven(f32In(a[4])), 32)),
        (e[`${dll}!llrint`] = (...a) => toI(rEven(f64In(a[4])), 64)),
        (e[`${dll}!llrintf`] = (...a) => toI(rEven(f32In(a[4])), 64)));
    }
    for (const dll of ["api-ms-win-crt-string-l1-1-0.dll", "ucrtbase.dll", "vcruntime140.dll"])
      ((e[`${dll}!strcpy`] = (dst, src) => {
        let n = 0;
        for (; this.u8[Number(src) + n] !== 0;) n++;
        return (this.u8.copyWithin(Number(dst), Number(src), Number(src) + n + 1), dst);
      }),
        (e[`${dll}!strcpy_s`] = (dst, size, src) => {
          const d = Number(dst),
            sz = Number(size),
            sp = Number(src);
          if (!d || !sz) return 22n;
          if (!sp) return ((this.u8[d] = 0), 22n);
          let n = 0;
          for (; this.u8[sp + n] !== 0;) n++;
          return n + 1 > sz ? ((this.u8[d] = 0), 34n) : (this.u8.copyWithin(d, sp, sp + n + 1), 0n);
        }),
        (e[`${dll}!strcmp`] = (a, b) => {
          const u = this.u8,
            pa = Number(a),
            pb = Number(b);
          let i = 0;
          for (;;) {
            const x = u[pa + i],
              y = u[pb + i];
            if (x !== y) return BigInt(x < y ? -1 : 1);
            if (x === 0) return 0n;
            i++;
          }
        }),
        (e[`${dll}!strncmp`] = (a, b, n) => {
          let i = 0;
          for (; i < Number(n);) {
            const x = this.u8[Number(a) + i],
              y = this.u8[Number(b) + i];
            if (x !== y) return BigInt(x < y ? -1 : 1);
            if (x === 0) return 0n;
            i++;
          }
          return 0n;
        }),
        (e[`${dll}!memmove`] = (dst, src, size) => {
          const D = Number(dst),
            S = Number(src),
            N = Number(size),
            MLO = 536870912,
            MHI = 704643072,
            memB = this.memLen;
          if (D < 0 || S < 0 || N < 0 || D + N > memB || S + N > memB) {
            if (((globalThis.__mmClampN = (globalThis.__mmClampN ?? 0) + 1), (globalThis.__mmClampN ?? 0) <= 4)) {
              const st = String(new Error().stack)
                .split(
                  `
`,
                )
                .filter((l) => l.includes("wasm-function"))
                .slice(0, 6)
                .map((l) => l.trim().slice(0, 80));
              `${(D >>> 0).toString(16)}${(S >>> 0).toString(16)}${(N >>> 0).toString(16)}${memB.toString(16)}${st.join(" ; ")}`;
            }
            return dst;
          }
          if (D < MHI && D + N > MLO) {
            globalThis.__mapMemcpyN = (globalThis.__mapMemcpyN ?? 0) + 1;
            const logArr = globalThis.__mapMemcpyLog ?? (globalThis.__mapMemcpyLog = []);
            if (logArr.length < 5) {
              const st = String(new Error().stack)
                .split(
                  `
`,
                )
                .filter((l) => l.includes("wasm-function"))
                .slice(0, 12)
                .map((l) => l.trim().slice(0, 90));
              let srcHex = "?";
              try {
                const u = this.u8;
                let t1 = "";
                for (let i = 0; i < 32; i++) t1 += u[S + i].toString(16).padStart(2, "0") + " ";
                srcHex = t1;
              } catch {}
              (logArr.push({
                fn: "memmove",
                dst: "0x" + D.toString(16),
                src: "0x" + S.toString(16),
                size: "0x" + N.toString(16),
                heap: "0x" + this.heapPtr.toString(16),
                srcHex,
                stack: st,
              }),
                this.gdlog(
                  `[memmove->MAP] #${globalThis.__mapMemcpyN} dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} heap=0x${this.heapPtr.toString(16)} src: ${srcHex}`,
                ));
              const stl = st.slice(0, 4).join(" ; ");
              this.gdlog(`[memmove->MAP] stack: ${stl}`);
            }
            return dst;
          }
          return (this.u8.copyWithin(D, S, S + N), dst);
        }),
        (e[`${dll}!wcscmp`] = (a, b) => {
          let i = 0;
          for (;;) {
            const x = this.u16[Number(a) / 2 + i],
              y = this.u16[Number(b) / 2 + i];
            if (x !== y) return BigInt(x < y ? -1 : 1);
            if (x === 0) return 0n;
            i++;
          }
          return 0n;
        }),
        (e[`${dll}!strcspn`] = (s, rej) => {
          let i = 0;
          outer: for (; ; i++) {
            const c = this.u8[Number(s) + i];
            if (c === 0) break;
            for (let j = 0; this.u8[Number(rej) + j] !== 0; j++) if (this.u8[Number(rej) + j] === c) break outer;
          }
          return BigInt(i);
        }),
        (e[`${dll}!strspn`] = (s, acc) => {
          let i = 0;
          outer2: for (; ; i++) {
            const c = this.u8[Number(s) + i];
            if (c === 0) break;
            for (let j = 0; this.u8[Number(acc) + j] !== 0; j++) if (this.u8[Number(acc) + j] === c) continue outer2;
            break;
          }
          return BigInt(i);
        }),
        (e[`${dll}!strstr`] = (hay, needle) => {
          const h = Number(hay),
            nn = Number(needle);
          outer: for (let i = 0; this.u8[h + i] !== 0; i++)
            for (let j = 0; ; j++) {
              if (this.u8[nn + j] === 0) return BigInt(h + i);
              if (this.u8[h + i + j] !== this.u8[nn + j]) continue outer;
            }
          return 0n;
        }),
        (e[`${dll}!strcat`] = (dst, src) => {
          let d = 0;
          for (; this.u8[Number(dst) + d] !== 0;) d++;
          let n = 0;
          for (; this.u8[Number(src) + n] !== 0;) n++;
          return (this.u8.copyWithin(Number(dst) + d, Number(src), Number(src) + n + 1), dst);
        }));
    {
      const sub = fakeSidSubAuthorities();
      ((e["advapi32.dll!OpenProcessToken"] = (_p, _acc, ph) => (Number(ph) && this.writeQ(Number(ph), 0x7a11n), 1n)),
        (e["advapi32.dll!OpenThreadToken"] = () => 0n),
        (e["advapi32.dll!GetTokenInformation"] = (_h, cls, buf, len) => {
          const need = 24 + 4 * sub.length,
            rl = Number(this.stackArg(4));
          if ((rl && this.dv.setUint32(rl, need, !0), Number(cls) !== 1)) return ((this.lastError = 87), 0n);
          const b = Number(buf);
          if (!b || Number(len) < need) return ((this.lastError = 122), 0n);
          (this.writeQ(b, BigInt(b + 16)), this.writeQ(b + 8, 0n));
          const s = b + 16;
          this.u8.set([1, sub.length, 0, 0, 0, 0, 0, 5], s);
          const dv = this.dv;
          return (sub.forEach((v, i) => dv.setUint32(s + 8 + 4 * i, v >>> 0, !0)), 1n);
        }),
        (e["advapi32.dll!ConvertSidToStringSidA"] = (sid, out) => {
          const s = Number(sid),
            o = Number(out);
          if (!s || !o) return 0n;
          const n = this.u8[s + 1],
            auth = this.u8[s + 7],
            dv = this.dv;
          let str = `S-${this.u8[s]}-${auth}`;
          for (let i = 0; i < n; i++) str += `-${dv.getUint32(s + 8 + 4 * i, !0)}`;
          const p = this.alloc(str.length + 1);
          for (let i = 0; i < str.length; i++) this.u8[p + i] = str.charCodeAt(i);
          return ((this.u8[p + str.length] = 0), this.writeQ(o, BigInt(p)), 1n);
        }));
    }
    ((e["kernel32.dll!LocalFree"] = (ptr) => 0n),
      (e["kernel32.dll!GetModuleHandleW"] = (name) => {
        if (!name) return BigInt(A_(67108864));
        try {
          let nm = "";
          for (let i = 0; i < 100; i++) {
            const c = this.u16[Number(name) / 2 + i];
            if (c === 0) break;
            nm += String.fromCharCode(c);
          }
          return BigInt(A_(67108864));
        } catch {
          return 0n;
        }
      }),
      (e["steam_api64.dll!SteamAPI_RegisterCallback"] = () => {}),
      (e["steam_api64.dll!SteamAPI_RegisterCallResult"] = () => {}),
      (e["steam_api64.dll!SteamInternal_SteamAPI_Init"] = () => 0n));
    let steamCtx = 0;
    ((e["steam_api64.dll!SteamInternal_ContextInit"] = () => (
      steamCtx ||
        ((steamCtx = Number(this.alloc(1024))),
        this.u8.fill(0, steamCtx, steamCtx + 1024),
        this.dv.setBigUint64(steamCtx, BigInt(steamCtx + 8), !0),
        this.dv.setBigUint64(steamCtx + 8, BigInt(steamCtx + 16), !0)),
      BigInt(steamCtx)
    )),
      (e["kernel32.dll!RtlCaptureContext"] = (ctx) => {
        try {
          this.u8.fill(0, Number(ctx), Number(ctx) + 1232);
        } catch {}
      }),
      (e["kernel32.dll!RtlLookupFunctionEntry"] = () => 0n),
      (e["kernel32.dll!UnhandledExceptionFilter"] = (ptr) => {
        try {
          const p = Number(ptr),
            dv = new DataView(this.u8.buffer, this.u8.byteOffset, this.u8.byteLength),
            rec = Number(dv.getBigUint64(p, !0)),
            code = dv.getUint32(rec, !0),
            addr = Number(dv.getBigUint64(rec + 16, !0));
          `${(code >>> 0).toString(16)}${addr.toString(16)}`;
        } catch {}
        return 1n;
      }),
      (e["steam_api64.dll!SteamAPI_Shutdown"] = () => {}),
      (e["steam_api64.dll!SteamAPI_Init"] = () => !0),
      (e["steam_api64.dll!SteamUser_GetSteamID"] = () => 76561198000000000n),
      (e["steam_api64.dll!SteamUtils_GetIPCountry"] = () => 0n));
    {
      const FMOD_OK = 0n,
        fakeHandle = () => {
          const p = this.alloc(64);
          return BigInt(p);
        },
        writePtr = (addr, val) => (this.writeQ(Number(addr), val), FMOD_OK);
      ((e["fmod.dll!FMOD_System_Create"] = (sys) => writePtr(sys, fakeHandle())),
        (e["fmod.dll!FMOD_System_Release"] = () => FMOD_OK),
        (e["fmod.dll!FMOD_System_Init"] = () => FMOD_OK),
        (e["fmod.dll!FMOD_System_GetVersion"] = (ver) => writePtr(ver, 0x00010008n)),
        (e["fmod.dll!FMOD_System_Update"] = () => {}),
        (e["fmod.dll?update@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?setSoftwareFormat@System@FMOD@@QEAA?AW4FMOD_RESULT@@HW4FMOD_SPEAKERMODE@@H@Z"] = () => FMOD_OK),
        (e["fmod.dll?getSoftwareFormat@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEAHPEAW4FMOD_SPEAKERMODE@@0@Z"] = (
          sr,
          spk,
          numout,
        ) => (sr && (this.i32[Number(sr) / 4] = 44100), spk && (this.i32[Number(spk) / 4] = 1), FMOD_OK)),
        (e["fmod.dll?setDSPBufferSize@System@FMOD@@QEAA?AW4FMOD_RESULT@@IH@Z"] = () => FMOD_OK),
        (e["fmod.dll?getDSPBufferSize@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEAIPEAH@Z"] = (buf, ch) => (
          buf && (this.i32[Number(buf) / 4] = 1024),
          FMOD_OK
        )),
        (e["fmod.dll?mixerSuspend@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?mixerResume@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?createChannelGroup@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEBDPEAPEAVChannelGroup@2@@Z"] = (
          name,
          group,
        ) => writePtr(group, fakeHandle())),
        (e[
          "fmod.dll?createSound@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@@Z"
        ] = (name, mode, info, snd) => writePtr(snd, fakeHandle())),
        (e[
          "fmod.dll?createStream@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@@Z"
        ] = (name, mode, info, snd) => writePtr(snd, fakeHandle())),
        (e[
          "fmod.dll?playSound@System@FMOD@@QEAA?AW4FMOD_RESULT@@PEAVSound@2@PEAVChannelGroup@2@_NPEAPEAVChannel@2@@Z"
        ] = (snd, grp, paused, ch) => writePtr(ch, fakeHandle())),
        (e["fmod.dll?setPosition@Channel@FMOD@@QEAA?AW4FMOD_RESULT@@II@Z"] = () => FMOD_OK),
        (e["fmod.dll?getPosition@Channel@FMOD@@QEAA?AW4FMOD_RESULT@@PEAII@Z"] = (pos) => writePtr(pos, 0n)),
        (e["fmod.dll?setPaused@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@_N@Z"] = () => FMOD_OK),
        (e["fmod.dll?getPaused@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@PEA_N@Z"] = (p) => (
          p && (this.u8[Number(p)] = 0),
          FMOD_OK
        )),
        (e["fmod.dll?setVolume@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@M@Z"] = () => FMOD_OK),
        (e["fmod.dll?getVolume@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@PEAM@Z"] = (v) => (
          v && (this.u8[Number(v)] = 0),
          FMOD_OK
        )),
        (e["fmod.dll?stop@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?release@ChannelGroup@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?release@Channel@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?release@Sound@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?release@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll?close@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ"] = () => FMOD_OK),
        (e["fmod.dll!FMOD_Debug_Initialize"] = () => FMOD_OK),
        (e["fmod.dll!FMOD_System_LockDSP"] = () => FMOD_OK),
        (e["fmod.dll!FMOD_System_UnlockDSP"] = () => FMOD_OK));
    }
    {
      const tlsArr = (this.__tlsArr ??= []);
      let nextTls = Math.max(1, (this.__tlsNext ??= 1));
      ((e["kernel32.dll!TlsAlloc"] = () => {
        const i = nextTls++;
        return ((tlsArr[i] = 0n), (this.__tlsNext = nextTls), BigInt(i));
      }),
        (e["kernel32.dll!TlsGetValue"] = (idx) => {
          const i = Number(idx),
            fd = globalThis.__fakeDrv;
          return i === 2 && fd ? BigInt(fd) : (tlsArr[i] ?? 0n);
        }),
        (e["kernel32.dll!TlsSetValue"] = (idx, val) => ((tlsArr[Number(idx)] = val), 1n)));
    }
    ((e["kernel32.dll!GetStartupInfoW"] = (ptr) => {
      this.u32[Number(ptr) / 4] = 272;
    }),
      (e["api-ms-win-crt-string-l1-1-0.dll!strncpy"] = (dst, src, cnt) => {
        const d = Number(dst),
          sr = Number(src),
          c = Number(cnt);
        let i = 0;
        if (c > 0)
          for (; i < c; i++) {
            const ch = this.u8[sr + i];
            if (((this.u8[d + i] = ch), !ch)) {
              for (i++; i < c; i++) this.u8[d + i] = 0;
              break;
            }
          }
        return dst;
      }),
      (e["user32.dll!RegisterDeviceNotificationW"] = (recip, filter, flags) => 0x7777n),
      (e["user32.dll!EnumDisplayDevicesW"] = (dev, num, out, flags) => {
        if (Number(num) !== 0 || !out) return 0n;
        const isMonitor = Number(dev) !== 0,
          o = Number(out),
          dvD = this.dv,
          wstr = (off, t, max) => {
            for (let i = 0; i < max; i++) dvD.setUint16(o + off + 2 * i, i < t.length ? t.charCodeAt(i) : 0, !0);
          };
        return (
          dvD.setUint32(o, 840, !0),
          wstr(4, isMonitor ? String.raw`\\.\DISPLAY1\Monitor0` : String.raw`\\.\DISPLAY1`, 32),
          wstr(68, isMonitor ? "Generic PnP Monitor" : "WebGL2 Display Adapter", 128),
          dvD.setUint32(o + 324, 5, !0),
          wstr(328, isMonitor ? String.raw`MONITOR\WEB0001` : String.raw`PCI\VEN_WEB`, 128),
          wstr(584, "", 128),
          1n
        );
      }),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_set_app_type"] = (t) => 0n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_crt_atexit"] = (fn) => (this.atexitFns.push(Number(fn)), 0n)),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_configure_wide_argv"] = () => 0n),
      (e["api-ms-win-crt-locale-l1-1-0.dll!_configthreadlocale"] = () => 0n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_initialize_wide_environment"] = () => {
        const p = this.alloc(16);
        return (this.writeQ(Number(p), 0n), BigInt(p));
      }),
      (e["api-ms-win-crt-heap-l1-1-0.dll!_set_new_mode"] = (m) => {
        const old = this.newMode;
        return ((this.newMode = Number(m)), BigInt(old));
      }),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_get_wide_winmain_command_line"] = () => {
        const p = this.alloc(256);
        return (this.writeStrW(p, '"GeometryDash.exe"'), BigInt(p));
      }),
      (e["shell32.dll!CommandLineToArgvW"] = (cmdline, argc) => {
        const arr = this.alloc(16);
        return (
          this.writeQ(Number(arr), BigInt(cmdline)),
          this.writeQ(Number(arr) + 8, 0n),
          argc && (this.u32[Number(argc) / 4] = 1),
          BigInt(arr)
        );
      }));
    {
      const heapCap = new Map(),
        heapFree = new Map(),
        heapFreed = new Set(),
        hs = () => this.heapSizes,
        hAlloc = (flags, size) => {
          const cls = Math.max(16, (size + 15) & -16);
          let ptr = 0;
          const list = heapFree.get(cls);
          if (list && list.length) ((ptr = list.pop()), heapFreed.delete(ptr));
          else {
            const block = this.alloc(cls + 16);
            if (!block) return 0;
            ((ptr = block + 16), this.writeQ(ptr - 8, BigInt(ptr - 8)), heapCap.set(ptr, cls));
          }
          return ((flags & 8 || list) && this.u8.fill(0, ptr, ptr + cls), hs().set(ptr, size), ptr);
        },
        hFree = (ptr) => {
          if (!ptr || heapFreed.has(ptr)) return;
          const cap = heapCap.get(ptr);
          if (cap === void 0) return;
          let list = heapFree.get(cap);
          (list || ((list = []), heapFree.set(cap, list)), list.push(ptr), heapFreed.add(ptr));
        };
      ((e["kernel32.dll!HeapAlloc"] = (_h, flags, size) => BigInt(hAlloc(Number(flags), Number(size)))),
        (e["kernel32.dll!HeapFree"] = (_h, _f, ptr) => (hFree(Number(ptr)), 1n)),
        (e["kernel32.dll!HeapReAlloc"] = (_h, flagsA, ptrA, sizeA) => {
          const flags = Number(flagsA),
            old = Number(ptrA),
            size = Number(sizeA);
          if (!old) return BigInt(hAlloc(flags, size));
          const cap = heapCap.get(old),
            oldSize = hs().get(old) ?? 0;
          if (cap !== void 0 && size <= cap)
            return (
              flags & 8 && size > oldSize && this.u8.fill(0, old + oldSize, old + size),
              hs().set(old, size),
              BigInt(old)
            );
          if (flags & 16) return 0n;
          const np = hAlloc(flags, size);
          if (!np) return 0n;
          const n = Math.min(cap === void 0 ? size : oldSize, size);
          return (this.u8.copyWithin(np, old, old + n), hFree(old), BigInt(np));
        }));
    }
    ((e["kernel32.dll!VirtualAlloc"] = (addr, size, type, protect) => BigInt(this.alloc(Number(size), 65536))),
      (e["kernel32.dll!VirtualFree"] = () => 1n),
      (e["kernel32.dll!VirtualProtect"] = () => 1n),
      (e["kernel32.dll!InitializeCriticalSectionAndSpinCount"] = (ptr, spin) => 1n),
      (e["kernel32.dll!InitializeCriticalSection"] = (ptr) => {}),
      (e["kernel32.dll!EnterCriticalSection"] = (ptr) => {}),
      (e["kernel32.dll!LeaveCriticalSection"] = (ptr) => {}),
      (e["kernel32.dll!DeleteCriticalSection"] = (ptr) => {}),
      (e["kernel32.dll!SetUnhandledExceptionFilter"] = () => 0n),
      (e["kernel32.dll!LoadLibraryW"] = (name) => {
        const s = this.readStr(Number(name));
        return 1n;
      }),
      (e["kernel32.dll!CreateEventW"] = () => 1n),
      (e["kernel32.dll!SetEvent"] = () => 1n),
      (e["kernel32.dll!WaitForSingleObject"] = () => 0n),
      (e["kernel32.dll!CreateThread"] = () => 1n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_beginthreadex"] = () => 0x1234n),
      (e["api-ms-win-crt-utility-l1-1-0.dll!_beginthreadex"] = () => 0x1234n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_endthreadex"] = () => {
        throw new Error("__endthreadex_called");
      }),
      (e["msvcp140.dll!?_Throw_Cpp_error@std@@YAXH@Z"] = (n) => {
        "" + n;
      }));
    {
      const cstr = (p) => {
          const u = this.u8,
            base = Number(p);
          let i = 0;
          for (; i < 64 && (u[base + i] === 32 || (u[base + i] >= 9 && u[base + i] <= 13));) i++;
          const st = i;
          for (; i - st < 96; i++) {
            const c = u[base + i];
            if (!(
              (c >= 48 && c <= 57) ||
              (c >= 65 && c <= 90) ||
              (c >= 97 && c <= 122) ||
              c === 43 ||
              c === 45 ||
              c === 46 ||
              c === 40 ||
              c === 41
            ))
              break;
          }
          return String.fromCharCode.apply(null, u.subarray(base, base + i));
        },
        atofBuf = new Float64Array(1),
        atofBits = new BigUint64Array(atofBuf.buffer);
      e["api-ms-win-crt-convert-l1-1-0.dll!atof"] = (s) => {
        const v = parseFloat(cstr(s));
        atofBuf[0] = Number.isNaN(v) ? 0 : v;
        const b64 = atofBits[0];
        return [b64, b64];
      };
      const f64b = new Float64Array(1),
        f64u = new BigUint64Array(f64b.buffer),
        f32b = new Float32Array(1),
        f32u = new Uint32Array(f32b.buffer),
        strtoD = (s, endp) => {
          const p0 = Number(s),
            m = cstr(p0).match(/^\s*[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|inf(?:inity)?|nan(?:\([^)]*\))?)/i);
          let v = 0;
          if (m) {
            const t = m[0].trim().toLowerCase().replace(/\(.*$/, "");
            v = /inf/.test(t) ? (t[0] === "-" ? -1 / 0 : 1 / 0) : /nan/.test(t) ? NaN : parseFloat(t);
          }
          return (Number(endp) && this.writeQ(Number(endp), BigInt(p0 + (m ? m[0].length : 0))), v);
        };
      for (const dll of ["api-ms-win-crt-convert-l1-1-0.dll", "ucrtbase.dll"])
        ((e[`${dll}!strtod`] = (s, endp) => {
          f64b[0] = strtoD(s, endp);
          const b = f64u[0];
          return [b, b];
        }),
          (e[`${dll}!strtof`] = (s, endp) => {
            f32b[0] = strtoD(s, endp);
            const b = BigInt(f32u[0]);
            return [b, b];
          }),
          (e[`${dll}!_strtod_l`] = e[`${dll}!strtod`]),
          (e[`${dll}!_strtof_l`] = e[`${dll}!strtof`]));
      e["api-ms-win-crt-utility-l1-1-0.dll!rand_s"] = (p) => (
        Number(p) && (this.u32[Number(p) / 4] = (Math.random() * 4294967296) >>> 0),
        0n
      );
      for (const n of [
        "AcquireSRWLockExclusive",
        "ReleaseSRWLockExclusive",
        "AcquireSRWLockShared",
        "ReleaseSRWLockShared",
        "InitializeSRWLock",
        "WakeAllConditionVariable",
        "WakeConditionVariable",
        "InitializeConditionVariable",
      ])
        e[`kernel32.dll!${n}`] = () => 0n;
      {
        const U = () => this.u8,
          sLen = (p) => {
            const i = U().indexOf(0, p);
            return i < 0 ? 0 : i - p;
          },
          wLen = (p, max = 16777216) => {
            const u = U();
            let n = 0;
            for (; n < max && u[p + 2 * n] | u[p + 2 * n + 1];) n++;
            return n;
          };
        for (const dll of ["vcruntime140.dll", "ucrtbase.dll", "api-ms-win-crt-string-l1-1-0.dll"]) {
          ((e[`${dll}!strchr`] = (p, c) => {
            const s = Number(p);
            if (!s) return 0n;
            const ch = Number(c) & 255,
              n = sLen(s);
            if (ch === 0) return BigInt(s + n);
            const i = U()
              .subarray(s, s + n)
              .indexOf(ch);
            return i < 0 ? 0n : BigInt(s + i);
          }),
            (e[`${dll}!wcslen`] = (p) => BigInt(Number(p) ? wLen(Number(p)) : 0)),
            (e[`${dll}!wcsnlen`] = (p, m) => BigInt(Number(p) ? wLen(Number(p), Number(m)) : 0)),
            (e[`${dll}!wcscpy_s`] = (d, sz, s) => {
              const dp = Number(d),
                n = Number(sz),
                sp = Number(s);
              if (!dp || !n) return 22n;
              if (!sp) return ((U()[dp] = U()[dp + 1] = 0), 22n);
              const L = wLen(sp);
              return L + 1 > n ? ((U()[dp] = U()[dp + 1] = 0), 34n) : (U().copyWithin(dp, sp, sp + 2 * L + 2), 0n);
            }),
            (e[`${dll}!_wcsdup`] = (s) => {
              const sp = Number(s);
              if (!sp) return 0n;
              const L = wLen(sp),
                d = this.alloc(2 * L + 2);
              return (U().copyWithin(d, sp, sp + 2 * L + 2), BigInt(d));
            }));
          const lower = (c) => (c >= 65 && c <= 90 ? c + 32 : c),
            icmp = (a, b, max) => {
              const u = U();
              let x = Number(a),
                y = Number(b);
              for (let i = 0; i < max; i++) {
                const ca = lower(u[x + i]),
                  cb = lower(u[y + i]);
                if (ca !== cb) return BigInt.asUintN(64, BigInt(ca - cb));
                if (!ca) return 0n;
              }
              return 0n;
            };
          ((e[`${dll}!_stricmp`] = (a, b) => icmp(a, b, 1 << 30)),
            (e[`${dll}!__strncnt`] = (p, m) => BigInt(Math.min(sLen(Number(p)), Number(m)))));
        }
        e["api-ms-win-crt-utility-l1-1-0.dll!bsearch"] = (key, base, num, width) => {
          const cmp = this.stackArg(4);
          if (!this.callGuest || !cmp) return 0n;
          let lo = 0,
            hi = Number(num) - 1;
          const b = Number(base),
            w = Number(width);
          for (; lo <= hi;) {
            const mid = (lo + hi) >> 1,
              p = b + mid * w,
              r = Number(BigInt.asIntN(32, BigInt(this.callGuest(cmp, BigInt(Number(key)), BigInt(p)))));
            if (r === 0) return BigInt(p);
            r < 0 ? (hi = mid - 1) : (lo = mid + 1);
          }
          return 0n;
        };
        const cs = cstr;
        ((e["api-ms-win-crt-convert-l1-1-0.dll!atoll"] = (s) => {
          const m = cs(s).match(/^\s*[+-]?\d+/);
          return m ? BigInt.asUintN(64, BigInt(m[0].trim())) : 0n;
        }),
          (e["api-ms-win-crt-convert-l1-1-0.dll!_atoi64"] = e["api-ms-win-crt-convert-l1-1-0.dll!atoll"]));
        const wstrtod = (s, endp) => {
          const p0 = Number(s),
            m = this.readStrW(p0, 256).match(/^\s*[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|inf(?:inity)?|nan)/i),
            t = m ? m[0].trim().toLowerCase() : "",
            v = m ? (/inf/.test(t) ? (t[0] === "-" ? -1 / 0 : 1 / 0) : /nan/.test(t) ? NaN : parseFloat(t)) : 0;
          return (Number(endp) && this.writeQ(Number(endp), BigInt(p0 + 2 * (m ? m[0].length : 0))), v);
        };
        ((e["api-ms-win-crt-convert-l1-1-0.dll!wcstod"] = (s, ep) => {
          f64b[0] = wstrtod(s, ep);
          const b = f64u[0];
          return [b, b];
        }),
          (e["api-ms-win-crt-convert-l1-1-0.dll!wcstof"] = (s, ep) => {
            f32b[0] = wstrtod(s, ep);
            const b = BigInt(f32u[0]);
            return [b, b];
          }));
        let errnoP = 0;
        ((e["api-ms-win-crt-runtime-l1-1-0.dll!_errno"] = () => (
          errnoP || ((errnoP = this.alloc(16)), (this.u32[errnoP / 4] = 0)),
          BigInt(errnoP)
        )),
          (e["api-ms-win-crt-runtime-l1-1-0.dll!strerror_s"] = (buf, n) => (
            Number(buf) && Number(n) && (U()[Number(buf)] = 0),
            0n
          )),
          (e["api-ms-win-crt-heap-l1-1-0.dll!_callnewh"] = () => 0n),
          (e["api-ms-win-crt-environment-l1-1-0.dll!getenv_s"] = (ret, buf, n) => (
            Number(ret) && this.writeQ(Number(ret), 0n),
            Number(buf) && Number(n) && (this.u8[Number(buf)] = 0),
            0n
          )));
        for (const n of ["_lock_file", "_unlock_file", "_lock_locales", "_unlock_locales"])
          ((e[`api-ms-win-crt-filesystem-l1-1-0.dll!${n}`] = () => 0n),
            (e[`api-ms-win-crt-stdio-l1-1-0.dll!${n}`] = () => 0n),
            (e[`api-ms-win-crt-locale-l1-1-0.dll!${n}`] = () => 0n));
        ((e["api-ms-win-crt-stdio-l1-1-0.dll!fputs"] = (s, fp) => {
          const p = Number(s),
            n = sLen(p);
          if (Number(fp) <= 2) return (this.conWrite?.(this.readStr(p, 4096)), 0n);
          const fw = e["api-ms-win-crt-stdio-l1-1-0.dll!fwrite"];
          return fw ? (Number(fw(BigInt(p), 1n, BigInt(n), BigInt(Number(fp)))) === n ? 0n : 0xffffffffn) : 0n;
        }),
          (e["api-ms-win-crt-stdio-l1-1-0.dll!__stdio_common_vsprintf_s"] = (...a) => {
            const buf = Number(a[1]),
              size = Number(BigInt.asUintN(64, BigInt(a[2] ?? 0))),
              va = Number(this.stackArg(5)),
              dv = this.dv;
            let ai = 0;
            const out = this.formatPrintf(
                this.readStr(Number(a[3]), 4096),
                () => dv.getBigUint64(va + 8 * ai++, !0),
                !1,
              ),
              enc = new TextEncoder().encode(out);
            return !buf || size <= 0
              ? BigInt.asUintN(64, -1n)
              : enc.length + 1 > size
                ? ((U()[buf] = 0), BigInt.asUintN(64, -1n))
                : (U().set(enc, buf), (U()[buf + enc.length] = 0), BigInt(enc.length));
          }));
        let tmP = 0;
        const fillTm = (tp, utc) => {
          const p = Number(tp);
          if (!p) return 0n;
          const t = Number(this.dv.getBigInt64(p, !0)),
            d = new Date(t * 1e3);
          tmP || (tmP = this.alloc(48));
          const g = utc
              ? [
                  d.getUTCSeconds(),
                  d.getUTCMinutes(),
                  d.getUTCHours(),
                  d.getUTCDate(),
                  d.getUTCMonth(),
                  d.getUTCFullYear() - 1900,
                  d.getUTCDay(),
                ]
              : [
                  d.getSeconds(),
                  d.getMinutes(),
                  d.getHours(),
                  d.getDate(),
                  d.getMonth(),
                  d.getFullYear() - 1900,
                  d.getDay(),
                ],
            y0 = utc ? Date.UTC(d.getUTCFullYear(), 0, 1) : new Date(d.getFullYear(), 0, 1).getTime(),
            yday = Math.floor((d.getTime() - y0) / 864e5),
            v = [...g, yday, 0];
          for (let i = 0; i < 9; i++) this.u32[tmP / 4 + i] = v[i] >>> 0;
          return BigInt(tmP);
        };
        ((e["api-ms-win-crt-time-l1-1-0.dll!_localtime64"] = (tp) => fillTm(tp, !1)),
          (e["api-ms-win-crt-time-l1-1-0.dll!_gmtime64"] = (tp) => fillTm(tp, !0)),
          (e["api-ms-win-crt-time-l1-1-0.dll!_difftime64"] = (a, b) => {
            f64b[0] = Number(BigInt.asIntN(64, BigInt(a))) - Number(BigInt.asIntN(64, BigInt(b)));
            const r = f64u[0];
            return [r, r];
          }));
        const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          MONS = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];
        e["api-ms-win-crt-time-l1-1-0.dll!strftime"] = (buf, max, fmt, tm) => {
          const t = Number(tm),
            I = (i) => this.u32[t / 4 + i] | 0,
            z = (n, w = 2) => String(n).padStart(w, "0"),
            out = this.readStr(Number(fmt), 512).replace(/%#?([a-zA-Z%])/g, (_m, c) => {
              switch (c) {
                case "Y":
                  return String(I(5) + 1900);
                case "y":
                  return z((I(5) + 1900) % 100);
                case "m":
                  return z(I(4) + 1);
                case "d":
                  return z(I(3));
                case "H":
                  return z(I(2));
                case "M":
                  return z(I(1));
                case "S":
                  return z(I(0));
                case "I":
                  return z(((I(2) + 11) % 12) + 1);
                case "p":
                  return I(2) < 12 ? "AM" : "PM";
                case "j":
                  return z(I(7) + 1, 3);
                case "a":
                  return DAYS[I(6)]?.slice(0, 3) ?? "";
                case "A":
                  return DAYS[I(6)] ?? "";
                case "b":
                case "h":
                  return MONS[I(4)]?.slice(0, 3) ?? "";
                case "B":
                  return MONS[I(4)] ?? "";
                case "e":
                  return String(I(3)).padStart(2, " ");
                case "%":
                  return "%";
                case "D":
                case "x":
                  return `${z(I(4) + 1)}/${z(I(3))}/${z((I(5) + 1900) % 100)}`;
                case "T":
                case "X":
                  return `${z(I(2))}:${z(I(1))}:${z(I(0))}`;
                case "F":
                  return `${I(5) + 1900}-${z(I(4) + 1)}-${z(I(3))}`;
                case "c":
                  return `${DAYS[I(6)]?.slice(0, 3)} ${MONS[I(4)]?.slice(0, 3)} ${z(I(3))} ${z(I(2))}:${z(I(1))}:${z(I(0))} ${I(5) + 1900}`;
                default:
                  return "";
              }
            }),
            enc = new TextEncoder().encode(out),
            b = Number(buf),
            m = Number(max);
          return !b || enc.length + 1 > m ? 0n : (U().set(enc, b), (U()[b + enc.length] = 0), BigInt(enc.length));
        };
        let ctypeP = 0;
        ((e["api-ms-win-crt-locale-l1-1-0.dll!__pctype_func"] = () => {
          if (!ctypeP) {
            ctypeP = this.alloc(2 * 257 + 16) + 2;
            const dv = this.dv;
            dv.setUint16(ctypeP - 2, 0, !0);
            for (let c = 0; c < 256; c++) {
              let f = 0;
              (c >= 65 && c <= 90 && (f |= 257),
                c >= 97 && c <= 122 && (f |= 258),
                c >= 48 && c <= 57 && (f |= 132),
                ((c >= 9 && c <= 13) || c === 32) && (f |= 8),
                (c === 32 || c === 9) && (f |= 64),
                (c < 32 || c === 127) && (f |= 32),
                c > 32 && c < 127 && !(f & 263) && (f |= 16),
                ((c >= 65 && c <= 70) || (c >= 97 && c <= 102)) && (f |= 128),
                dv.setUint16(ctypeP + 2 * c, f, !0));
            }
          }
          return BigInt(ctypeP);
        }),
          (e["api-ms-win-crt-math-l1-1-0.dll!frexp"] = (...a) => {
            const x = ((f64u[0] = BigInt.asUintN(64, BigInt(a[4] ?? 0))), f64b[0]);
            let ex = 0,
              m = x;
            x !== 0 &&
              Number.isFinite(x) &&
              ((ex = Math.floor(Math.log2(Math.abs(x))) + 1),
              (m = x / Math.pow(2, ex)),
              Math.abs(m) >= 1 ? ((m /= 2), ex++) : Math.abs(m) < 0.5 && ((m *= 2), ex--));
            const ep = Number(a[1]);
            (ep && (this.u32[ep / 4] = ex >>> 0), (f64b[0] = m));
            const r = f64u[0];
            return [r, r];
          }));
        const dclass = (x) =>
          Number.isNaN(x)
            ? 2n
            : Number.isFinite(x)
              ? x === 0
                ? 0n
                : Math.abs(x) < 22250738585072014e-324
                  ? 0xfffen
                  : 0xffffn
              : 1n;
        ((e["api-ms-win-crt-math-l1-1-0.dll!_dclass"] = (...a) => (
          (f64u[0] = BigInt.asUintN(64, BigInt(a[4] ?? 0))),
          dclass(f64b[0])
        )),
          (e["api-ms-win-crt-math-l1-1-0.dll!_fdclass"] = (...a) => {
            f32u[0] = Number(BigInt.asUintN(32, BigInt(a[4] ?? 0)));
            const v = f32b[0];
            return Number.isNaN(v)
              ? 2n
              : Number.isFinite(v)
                ? v === 0
                  ? 0n
                  : Math.abs(v) < 11754943508222875e-54
                    ? 0xfffen
                    : 0xffffn
                : 1n;
          }),
          (e["api-ms-win-crt-math-l1-1-0.dll!_dsign"] = (...a) =>
            BigInt.asUintN(64, BigInt(a[4] ?? 0)) >> 63n ? 0x8000n : 0n),
          (e["api-ms-win-crt-math-l1-1-0.dll!_fdsign"] = (...a) =>
            BigInt.asUintN(32, BigInt(a[4] ?? 0)) >> 31n ? 0x8000n : 0n));
      }
      for (const dll of ["vcruntime140.dll", "ucrtbase.dll", "api-ms-win-crt-string-l1-1-0.dll"])
        e[`${dll}!memchr`] = (p, c, n) => {
          const s = Number(p);
          let len = Number(n);
          if ((len < 0 && (len += 18446744073709552e3), !s || !(len > 0))) return 0;
          const u = this.u8,
            b = Number(c) & 255,
            end = Math.min(s + len, u.length);
          if (end - s <= 192) {
            for (let k = s; k < end; k++) if (u[k] === b) return k;
            return 0;
          }
          const i = u.subarray(s, end).indexOf(b);
          return i < 0 ? 0 : s + i;
        };
      {
        let cStr = 0,
          lconv = 0,
          lcNames = 0;
        const statics = () => {
          if (!cStr) {
            ((cStr = this.alloc(64)),
              this.u8.set([67, 0], cStr),
              this.u8.set([46, 0], cStr + 8),
              (this.u8[cStr + 16] = 0),
              this.u8.set([46, 0, 0, 0], cStr + 24),
              this.u8.set([0, 0], cStr + 32),
              (lconv = this.alloc(160)),
              this.u8.fill(0, lconv, lconv + 160));
            for (let i = 0; i < 10; i++) this.writeQ(lconv + 8 * i, BigInt(i === 0 ? cStr + 8 : cStr + 16));
            this.u8.fill(127, lconv + 80, lconv + 88);
            for (let i = 0; i < 8; i++) this.writeQ(lconv + 88 + 8 * i, BigInt(i === 0 ? cStr + 24 : cStr + 32));
            ((lcNames = this.alloc(64)), this.u8.fill(0, lcNames, lcNames + 64));
          }
        };
        for (const dll of ["api-ms-win-crt-locale-l1-1-0.dll", "ucrtbase.dll"])
          ((e[`${dll}!setlocale`] = () => (statics(), BigInt(cStr))),
            (e[`${dll}!_wsetlocale`] = () => (statics(), BigInt(cStr + 24))),
            (e[`${dll}!localeconv`] = () => (statics(), BigInt(lconv))),
            (e[`${dll}!___lc_codepage_func`] = () => 0n),
            (e[`${dll}!___mb_cur_max_func`] = () => 1n),
            (e[`${dll}!___lc_locale_name_func`] = () => (statics(), BigInt(lcNames))));
      }
      ((e["kernel32.dll!GetCurrentThread"] = () => 0xfffffffffffffffen),
        (e["kernel32.dll!SetThreadExecutionState"] = () => 0x80000000n),
        (e["api-ms-win-crt-runtime-l1-1-0.dll!_register_onexit_function"] = () => 0n),
        (e["api-ms-win-crt-convert-l1-1-0.dll!atoi"] = (s) => {
          const u = this.u8;
          let i = Number(s),
            c = u[i];
          for (; c === 32 || (c >= 9 && c <= 13);) c = u[++i];
          let neg = !1;
          (c === 45 || c === 43) && ((neg = c === 45), (c = u[++i]));
          let v = 0;
          for (; c >= 48 && c <= 57;) ((v = v * 10 + (c - 48)), (c = u[++i]));
          return BigInt(neg ? -v : v);
        }));
      const strtoX = (signedOut, bits) => (s, endp, baseA) => {
        const p0 = Number(s);
        let p = p0,
          base = Number(baseA) | 0,
          neg = !1;
        const ch = (q) => this.u8[q];
        for (; ch(p) === 32 || (ch(p) >= 9 && ch(p) <= 13);) p++;
        ((ch(p) === 43 || ch(p) === 45) && ((neg = ch(p) === 45), p++),
          (base === 0 || base === 16) && ch(p) === 48 && (ch(p + 1) | 32) === 120
            ? ((p += 2), (base = 16))
            : base === 0 && (base = ch(p) === 48 ? 8 : 10));
        let v = 0n,
          any = !1;
        for (;;) {
          const c = ch(p),
            d = c >= 48 && c <= 57 ? c - 48 : (c | 32) >= 97 && (c | 32) <= 122 ? (c | 32) - 87 : 99;
          if (d >= base) break;
          ((v = v * BigInt(base) + BigInt(d)), (any = !0), p++);
        }
        Number(endp) && this.writeQ(Number(endp), BigInt(any ? p : p0));
        const max = (1n << BigInt(bits)) - 1n;
        if (signedOut) {
          const lim = 1n << BigInt(bits - 1);
          let r = neg ? -v : v;
          return (r > lim - 1n && (r = lim - 1n), r < -lim && (r = -lim), BigInt.asUintN(64, r));
        }
        return v > max ? max : neg ? BigInt.asUintN(bits, -v) : v;
      };
      ((e["api-ms-win-crt-convert-l1-1-0.dll!strtoul"] = strtoX(!1, 32)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!strtol"] = strtoX(!0, 32)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!strtoull"] = strtoX(!1, 64)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!strtoll"] = strtoX(!0, 64)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!_strtoui64"] = strtoX(!1, 64)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!_strtoi64"] = strtoX(!0, 64)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!strtoumax"] = strtoX(!1, 64)),
        (e["api-ms-win-crt-convert-l1-1-0.dll!strtoimax"] = strtoX(!0, 64)));
      {
        const C = {
          isspace: (c) => c === 32 || (c >= 9 && c <= 13),
          isblank: (c) => c === 32 || c === 9,
          isdigit: (c) => c >= 48 && c <= 57,
          isxdigit: (c) => (c >= 48 && c <= 57) || ((c | 32) >= 97 && (c | 32) <= 102),
          isupper: (c) => c >= 65 && c <= 90,
          islower: (c) => c >= 97 && c <= 122,
          isalpha: (c) => (c | 32) >= 97 && (c | 32) <= 122,
          isalnum: (c) => (c >= 48 && c <= 57) || ((c | 32) >= 97 && (c | 32) <= 122),
          ispunct: (c) => c > 32 && c < 127 && !((c >= 48 && c <= 57) || ((c | 32) >= 97 && (c | 32) <= 122)),
          isprint: (c) => c >= 32 && c < 127,
          isgraph: (c) => c > 32 && c < 127,
          iscntrl: (c) => (c >= 0 && c < 32) || c === 127,
        };
        for (const [nm, fn] of Object.entries(C))
          ((e[`api-ms-win-crt-string-l1-1-0.dll!${nm}`] = (c) => (fn(Number(c) & 4294967295) ? 1n : 0n)),
            (e[`api-ms-win-crt-string-l1-1-0.dll!_${nm}_l`] = (c) => (fn(Number(c) & 4294967295) ? 1n : 0n)),
            (e[`api-ms-win-crt-string-l1-1-0.dll!isw${nm.slice(2)}`] = (c) => (fn(Number(c) & 65535) ? 1n : 0n)));
      }
      ((e["api-ms-win-crt-string-l1-1-0.dll!tolower"] = (c) => {
        const v = Number(c) & 4294967295;
        return BigInt(v >= 65 && v <= 90 ? v + 32 : v);
      }),
        (e["api-ms-win-crt-string-l1-1-0.dll!toupper"] = (c) => {
          const v = Number(c) & 4294967295;
          return BigInt(v >= 97 && v <= 122 ? v - 32 : v);
        }));
      {
        let save = 0;
        e["api-ms-win-crt-string-l1-1-0.dll!strtok"] = (sA, dA) => {
          const delim = new Set(Array.from(this.readStr(Number(dA), 512)).map((c) => c.charCodeAt(0)));
          let p = Number(sA) || save;
          if (!p) return 0n;
          for (; this.u8[p] && delim.has(this.u8[p]);) p++;
          if (!this.u8[p]) return ((save = 0), 0n);
          const start = p;
          for (; this.u8[p] && !delim.has(this.u8[p]);) p++;
          return (this.u8[p] ? ((this.u8[p] = 0), (save = p + 1)) : (save = 0), BigInt(start));
        };
      }
      e["api-ms-win-crt-string-l1-1-0.dll!strtok_s"] = (sA, dA, cA) => {
        const delim = new Set(Array.from(this.readStr(Number(dA), 512)).map((c) => c.charCodeAt(0)));
        let p = Number(sA) || Number(this.readQ(Number(cA)));
        if (!p) return 0n;
        for (; this.u8[p] && delim.has(this.u8[p]);) p++;
        if (!this.u8[p]) return (this.writeQ(Number(cA), BigInt(p)), 0n);
        const start = p;
        for (; this.u8[p] && !delim.has(this.u8[p]);) p++;
        return (
          this.u8[p] ? ((this.u8[p] = 0), this.writeQ(Number(cA), BigInt(p + 1))) : this.writeQ(Number(cA), BigInt(p)),
          BigInt(start)
        );
      };
      e["api-ms-win-crt-utility-l1-1-0.dll!qsort"] = (baseA, numA, sizeA, cmpA) => {
        const base = Number(baseA),
          num = Number(numA),
          size = Number(sizeA);
        if (!this.callGuest || num < 2 || size <= 0) return 0n;
        const copy = this.u8.slice(base, base + num * size),
          scratch = Number(this.alloc(size * 2 + 32)),
          cmp = (i, j) => (
            this.u8.set(copy.subarray(i * size, i * size + size), scratch),
            this.u8.set(copy.subarray(j * size, j * size + size), scratch + size),
            Number(BigInt.asIntN(32, this.callGuest(BigInt(cmpA), BigInt(scratch), BigInt(scratch + size))))
          ),
          order = Array.from({ length: num }, (_, i) => i),
          merge = (a) => {
            if (a.length < 2) return a;
            const m = a.length >> 1,
              l = merge(a.slice(0, m)),
              r = merge(a.slice(m)),
              o = [];
            let i = 0,
              j = 0;
            for (; i < l.length && j < r.length;) o.push(cmp(l[i], r[j]) <= 0 ? l[i++] : r[j++]);
            return o.concat(l.slice(i), r.slice(j));
          };
        return (
          merge(order).forEach((src, dst) =>
            this.u8.set(copy.subarray(src * size, src * size + size), base + dst * size),
          ),
          0n
        );
      };
    }
    ((e["shell32.dll!SHCreateDirectoryExA"] = () => 0n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_invoke_watson"] = () => 0n),
      (e["api-ms-win-crt-utility-l1-1-0.dll!_invoke_watson"] = () => 0n),
      (e["vcruntime140.dll!__RTDynamicCast"] = (inA, _vfd, _src, tgtA) => {
        const inptr = Number(inA),
          tgt = Number(tgtA);
        if (!inptr || !tgt) return 0n;
        if (inptr === 16777216)
          return (
            (globalThis.__rtdcStub = (globalThis.__rtdcStub ?? 0) + 1) <= 2 &&
              "" +
                (new Error().stack ?? "")
                  .split(
                    `
`,
                  )
                  .filter((l) => l.includes("wasm-function"))
                  .slice(0, 8)
                  .map((l) => l.trim().replace(/^at /, "").slice(0, 48))
                  .join(" | "),
            0n
          );
        try {
          const dv = this.dv,
            q = (a) => Number(dv.getBigUint64(a, !0)),
            u = (a) => dv.getUint32(a, !0),
            i32 = (a) => dv.getInt32(a, !0),
            vft = q(inptr),
            col = q(vft - 8),
            imageBase = col - u(col + 20);
          let complete = inptr - u(col + 4);
          const cdOff = u(col + 8);
          cdOff && (complete -= i32(inptr - cdOff));
          const chd = imageBase + u(col + 16),
            nBases = u(chd + 8),
            bca = imageBase + u(chd + 12),
            names = (Win32Shims.tdNames ??= new Map()),
            tdName = (a) => {
              let n = names.get(a);
              return (n === void 0 && names.set(a, (n = this.readStr(a + 16, 256))), n);
            },
            want = tdName(tgt);
          for (let i = 0; i < nBases && i < 512; i++) {
            const bcd = imageBase + u(bca + 4 * i),
              td = imageBase + u(bcd);
            if (td !== tgt && tdName(td) !== want) continue;
            const mdisp = i32(bcd + 8),
              pdisp = i32(bcd + 12),
              vdisp = i32(bcd + 16);
            let r = complete;
            return (pdisp >= 0 && (r += pdisp + i32(q(complete + pdisp) + vdisp)), BigInt(r + mdisp));
          }
        } catch (eD) {
          if ((globalThis.__rtdcErr = (globalThis.__rtdcErr ?? 0) + 1) <= 4) {
            let info = ` in=0x${inptr.toString(16)} tgt=0x${tgt.toString(16)} mem=0x${this.memLen.toString(16)}`;
            try {
              const dv2 = this.dv,
                vft = Number(dv2.getBigUint64(inptr, !0));
              info = ` inptr=0x${inptr.toString(16)} vft=0x${vft.toString(16)} col=0x${dv2.getBigUint64(vft - 8, !0).toString(16)} tgt=0x${tgt.toString(16)}`;
            } catch {}
            String(eD.message).slice(0, 60) + info;
          }
        }
        return 0n;
      }),
      (e["vcruntime140.dll!memcmp"] = (a, b, n) => {
        const p = Number(a),
          q = Number(b),
          len = Number(n),
          u = this.u8;
        for (let i = 0; i < len; i++) {
          const d = u[p + i] - u[q + i];
          if (d) return BigInt(d < 0 ? -1 : 1);
        }
        return 0n;
      }));
    {
      let holdrand = 1;
      for (const dll of ["api-ms-win-crt-utility-l1-1-0.dll", "ucrtbase.dll"])
        ((e[`${dll}!rand`] = () => (
          (holdrand = (Math.imul(holdrand, 214013) + 2531011) >>> 0),
          BigInt((holdrand >>> 16) & 32767)
        )),
          (e[`${dll}!srand`] = (seed) => ((holdrand = Number(BigInt.asUintN(32, BigInt(seed))) >>> 0), 0n)));
    }
    const swallowThrower = (name) => {
      e[name] = (msg) => {
        let s = "";
        try {
          for (let i = 0; i < 120; i++) {
            const c = this.u8[Number(msg) + i];
            if (!c) break;
            s += String.fromCharCode(c);
          }
        } catch {}
        throw (`${name.split("!")[1]}${s}`, new Error(`guest-cxx-throw: ${name.split("!")[1]} "${s}"`));
      };
    };
    (swallowThrower("msvcp140.dll!?_Xout_of_range@std@@YAXPEBD@Z"),
      swallowThrower("msvcp140.dll!?_Xlength_error@std@@YAXPEBD@Z"),
      swallowThrower("msvcp140.dll!?_Xinvalid_argument@std@@YAXPEBD@Z"),
      swallowThrower("msvcp140.dll!?_Xbad_function_call@std@@YAXXZ"),
      (e["kernel32.dll!CloseHandle"] = () => 1n));
    {
      const THREAD_YIELD = { threadYield: !0 },
        threads = [],
        exitCodes = new Map();
      let curThread = null,
        runs = 0,
        nextTid = 0,
        created = 0;
      const tlsPool = [],
        tlog = (s) => {
          created <= 50 || created % 1e3;
        };
      let deferred = !1,
        wakePending = !1;
      const tlsMods = [],
        TEB_TLS = 4184,
        threadTls = (t) => {
          if (!deferred || !tlsMods.length) return 0;
          if (!t.tls && tlsPool.length) {
            const arr = tlsPool.pop();
            for (const m of tlsMods) {
              const blk = Number(this.dv.getBigUint64(arr + m.idx * 8, !0));
              (this.u8.copyWithin(blk, m.tpl, m.tpl + m.size), this.u8.fill(0, blk + m.size, blk + m.size + m.zf));
            }
            t.tls = arr;
          }
          if (!t.tls) {
            const arr = Number(this.alloc(1024));
            this.u8.fill(0, arr, arr + 1024);
            for (const m of tlsMods) {
              const blk = Number(this.alloc(m.size + m.zf + 16));
              (this.u8.copyWithin(blk, m.tpl, m.tpl + m.size),
                this.u8.fill(0, blk + m.size, blk + m.size + m.zf),
                this.dv.setBigUint64(arr + m.idx * 8, BigInt(blk), !0));
            }
            t.tls = arr;
          }
          return t.tls;
        },
        runThreads = () => {
          if (curThread || !this.callGuest || !this.rspGlobal) return;
          wakePending = !1;
          const mainTls = deferred && tlsMods.length ? this.dv.getBigUint64(TEB_TLS, !0) : 0n,
            now = performance.now();
          for (const t of threads) {
            if (t.done || t.running || t.parked || t.suspend > 0 || (t.sleepUntil && now < t.sleepUntil)) continue;
            ((t.sleepUntil = 0), (t.running = !0), (curThread = t));
            const saved = this.rspGlobal.value,
              savedC = this.cStack ? this.cStack.value : 0,
              cst = this.cStacks,
              savedS = cst && cst.length > 1 ? cst.map((s) => s && s.value) : null,
              tls = threadTls(t);
            (tls && this.dv.setBigUint64(TEB_TLS, BigInt(tls), !0),
              runs++,
              (runs <= 5 || runs % 500 === 0) && `${runs}${t.id}${t.start.toString(16)}`);
            try {
              const r = this.callGuest(t.start, t.arg);
              ((t.done = !0),
                exitCodes.has(t.id) ||
                  exitCodes.set(t.id, Number(BigInt.asUintN(32, BigInt(Array.isArray(r) ? r[0] : (r ?? 0))))),
                tlog(`[thread] id=${t.id} returned`));
            } catch (err) {
              err !== THREAD_YIELD &&
                (`${t.id}${err?.message}`, (t.done = !0), exitCodes.has(t.id) || exitCodes.set(t.id, 3221225477));
            } finally {
              if (((this.rspGlobal.value = saved), this.cStack && (this.cStack.value = savedC), savedS))
                for (let i = 1; i < savedS.length; i++) cst[i].value = savedS[i];
              (tls && this.dv.setBigUint64(TEB_TLS, mainTls, !0), (t.running = !1), (curThread = null));
            }
          }
          let w = 0;
          for (const t of threads) t.done ? t.tls && tlsPool.push(t.tls) : (threads[w++] = t);
          threads.length = w;
        },
        wake = (key) => {
          const soon = performance.now() + 4;
          for (const t of threads)
            t.sleepUntil &&
              (key === void 0 ? t.sleepUntil > soon && (t.sleepUntil = soon) : t.waitKey === key && (t.sleepUntil = 0));
          deferred ? (wakePending = !0) : runThreads();
        },
        kick = () => {
          deferred ? (wakePending = !0) : runThreads();
        },
        sleepFor = (ms, key) => {
          curThread &&
            ((curThread.sleepUntil = performance.now() + Math.min(Math.max(ms, 25), 100)), (curThread.waitKey = key));
        },
        block = (key, ms = 1 / 0) => {
          if (curThread) throw (sleepFor(ms, key), THREAD_YIELD);
          return (runThreads(), 0n);
        },
        keyOf = (p) => Number(p) >>> 0;
      ((globalThis.__gdRunThreads = runThreads),
        (globalThis.__gdThreadTick = () => {
          deferred && !curThread && threads.some((t) => !t.done && !t.parked) && runThreads();
        }));
      const byHandle = (h) => {
          const id = (Number(h) >>> 0) - 20480;
          return id > 0 ? (threads.find((t) => t.id === id) ?? null) : null;
        },
        spawn = (start, arg, flags) => {
          const t = {
            start: BigInt(start),
            arg: BigInt(arg),
            done: !1,
            running: !1,
            id: ++nextTid,
            suspend: Number(flags) & 4 ? 1 : 0,
          };
          return (
            threads.push(t),
            created++,
            tlog(
              `[thread] spawn id=${t.id} start=0x${t.start.toString(16)} arg=0x${t.arg.toString(16)}${t.suspend ? " suspended" : ""}`,
            ),
            t.suspend || kick(),
            t
          );
        };
      this.threadApi = {
        runThreads,
        wake,
        sleepFor,
        inThread: () => !!curThread,
        YIELD: THREAD_YIELD,
        park: () => {
          curThread && (curThread.parked = !0);
        },
        spawn: (start, arg, flags) => BigInt(20480 + spawn(start, arg, flags).id),
        current: () => (curThread ? 20480 + curThread.id : 0),
        status: (h) => {
          const id = (Number(h) >>> 0) - 20480;
          if (!(id > 0 && id <= nextTid)) return null;
          const t = byHandle(h);
          return t && !t.done
            ? { alive: !0, code: 259, suspend: t.suspend ?? 0 }
            : { alive: !1, code: exitCodes.get(id) ?? 0, suspend: 0 };
        },
        resume: (h) => {
          const t = byHandle(h);
          if (!t || t.done) return -1;
          const prev = t.suspend ?? 0;
          return (prev > 0 && --t.suspend === 0 && kick(), prev);
        },
        suspend: (h) => {
          const t = byHandle(h);
          if (!t || t.done) return -1;
          const prev = t.suspend ?? 0;
          return ((t.suspend = prev + 1), prev);
        },
        terminate: (h, code) => {
          const t = byHandle(h);
          if (!t || t.done) return !1;
          if ((exitCodes.set(t.id, Number(code) >>> 0), t === curThread)) throw THREAD_YIELD;
          return ((t.done = !0), !0);
        },
        exitCurrent: (code) => {
          if (!curThread) return !1;
          throw (exitCodes.set(curThread.id, Number(code) >>> 0), (curThread.done = !0), THREAD_YIELD);
        },
        setDeferred: (v) => {
          deferred = !!v;
        },
        deferred: () => deferred,
        pending: () => wakePending,
        addTls: (m) => {
          if (!tlsMods.some((x) => x.idx === m.idx)) {
            tlsMods.push(m);
            for (const arr of [...threads.map((t) => t.tls), ...tlsPool]) {
              if (!arr) continue;
              const blk = Number(this.alloc(m.size + m.zf + 16));
              (this.u8.copyWithin(blk, m.tpl, m.tpl + m.size),
                this.u8.fill(0, blk + m.size, blk + m.size + m.zf),
                this.dv.setBigUint64(arr + m.idx * 8, BigInt(blk), !0));
            }
          }
        },
      };
      for (const dll of ["api-ms-win-crt-runtime-l1-1-0.dll", "api-ms-win-crt-utility-l1-1-0.dll", "ucrtbase.dll"])
        e[`${dll}!_beginthreadex`] = (_sec, _stk, start, arg) => {
          if (typeof process < "u" && process.env?.GDW_NO_CRT_THREADS) return 0x1234n;
          const t = spawn(start, arg, this.stackArg(4)),
            tidp = Number(this.stackArg(5));
          return (tidp && (this.u32[tidp / 4] = 28672 + t.id), BigInt(20480 + t.id));
        };
      const P = "pthreadvce3.dll!";
      e[P + "pthread_create"] = (tid, _attr, start, arg) => {
        const t = { start: BigInt(start), arg: BigInt(arg), done: !1, running: !1, id: ++nextTid };
        threads.push(t);
        const p = Number(tid);
        return (
          p && (this.writeQ(p, BigInt(28672 + t.id)), this.writeQ(p + 8, 0n)),
          created++,
          tlog(`[thread] create id=${t.id} start=0x${t.start.toString(16)} arg=0x${t.arg.toString(16)}`),
          kick(),
          0n
        );
      };
      for (const n of [
        "pthread_mutex_init",
        "pthread_mutex_destroy",
        "pthread_mutex_lock",
        "pthread_mutex_unlock",
        "pthread_mutex_trylock",
        "pthread_cond_init",
        "pthread_cond_destroy",
        "pthread_attr_init",
        "pthread_attr_destroy",
        "pthread_attr_setdetachstate",
        "pthread_detach",
        "pthread_join",
        "pthread_mutexattr_init",
        "pthread_mutexattr_settype",
        "pthread_mutexattr_destroy",
        "sem_init",
        "sem_destroy",
        "sem_post",
      ])
        e[P + n] = () => 0n;
      ((e[P + "pthread_self"] = () => BigInt(curThread ? 28672 + curThread.id : 28672)),
        (e[P + "pthread_cond_signal"] = (c) => (wake(keyOf(c)), 0n)),
        (e[P + "pthread_cond_broadcast"] = (c) => (wake(keyOf(c)), 0n)),
        (e[P + "pthread_cond_wait"] = (c) => block(keyOf(c))),
        (e[P + "pthread_cond_timedwait"] = (c) => block(keyOf(c), 16)),
        (e[P + "sem_wait"] = () => block()),
        (e[P + "pthread_exit"] = () => {
          if (curThread) throw ((curThread.done = !0), THREAD_YIELD);
          return 0n;
        }));
      const M = "msvcp140.dll!";
      for (const n of [
        "_Mtx_init",
        "_Mtx_init_in_situ",
        "_Mtx_destroy",
        "_Mtx_destroy_in_situ",
        "_Mtx_lock",
        "_Mtx_unlock",
        "_Mtx_trylock",
        "_Cnd_init",
        "_Cnd_init_in_situ",
        "_Cnd_destroy",
        "_Cnd_destroy_in_situ",
        "_Mtx_clear_owner",
        "_Mtx_reset_owner",
      ])
        e[M + n] = () => 0n;
      ((e[M + "_Cnd_signal"] = (c) => (wake(keyOf(c)), 0n)),
        (e[M + "_Cnd_broadcast"] = (c) => (wake(keyOf(c)), 0n)),
        (e[M + "_Cnd_wait"] = (c) => block(keyOf(c))),
        (e[M + "_Cnd_timedwait"] = (c) => block(keyOf(c), 16)),
        (e[M + "_Thrd_hardware_concurrency"] = () => 2n),
        (e[M + "_Thrd_id"] = () => BigInt(curThread ? 28672 + curThread.id : 28672)));
      const oldCreate = e["kernel32.dll!CreateThread"];
      e["kernel32.dll!CreateThread"] = (sec, stk, start, arg) => {
        if (!deferred) return oldCreate ? oldCreate(sec, stk, start, arg) : 1n;
        const t = spawn(start, arg, this.stackArg(4)),
          tidp = Number(this.stackArg(5));
        return (tidp && (this.u32[tidp / 4] = 28672 + t.id), BigInt(20480 + t.id));
      };
      for (const n of ["WakeConditionVariable", "WakeAllConditionVariable"])
        e[`kernel32.dll!${n}`] = (cv) => (deferred && wake(keyOf(cv)), 0n);
    }
    for (const dll of ["api-ms-win-crt-time-l1-1-0.dll", "ucrtbase.dll"])
      ((e[`${dll}!clock`] = () => BigInt(Math.floor(performance.now()))),
        (e[`${dll}!_time64`] = (tp) => {
          const t = BigInt(Math.floor(Date.now() / 1e3)),
            p = Number(tp);
          return (p && this.writeQ(p, t), t);
        }),
        (e[`${dll}!_time32`] = (tp) => {
          const t = Math.floor(Date.now() / 1e3),
            p = Number(tp);
          return (p && (this.u32[p / 4] = t), BigInt(t));
        }));
    for (const dll of ["api-ms-win-crt-time-l1-1-0.dll", "ucrtbase.dll"])
      ((e[`${dll}!_ftime64`] = (tb) => {
        const p = Number(tb);
        if (!p) return;
        const now = Date.now(),
          dv = this.dv;
        (dv.setBigInt64(p, BigInt(Math.floor(now / 1e3)), !0),
          dv.setUint16(p + 8, now % 1e3, !0),
          dv.setInt16(p + 10, 0, !0),
          dv.setInt16(p + 12, 0, !0));
      }),
        (e[`${dll}!_ftime64_s`] = (tb) => (e[`${dll}!_ftime64`](tb), 0n)));
    ((e["kernel32.dll!GetTickCount"] = () => BigInt(Date.now() % 2147483647)),
      (e["kernel32.dll!GetTickCount64"] = () => BigInt(Date.now())),
      (e["kernel32.dll!TlsFree"] = (idx) => {
        const a = (this.__tlsArr ??= []);
        return ((a[Number(idx)] = 0n), 1n);
      }));
    {
      const tlsArr = (this.__tlsArr ??= []);
      let nextTls = Math.max(1, (this.__tlsNext ??= 1));
      ((e["kernel32.dll!TlsAlloc"] = () => {
        const i = nextTls++;
        return ((tlsArr[i] = 0n), (this.__tlsNext = nextTls), BigInt(i));
      }),
        (e["kernel32.dll!TlsGetValue"] = (idx) => {
          const i = Number(idx),
            fd = globalThis.__fakeDrv;
          return i === 2 && fd ? BigInt(fd) : (tlsArr[i] ?? 0n);
        }),
        (e["kernel32.dll!TlsSetValue"] = (idx, val) => ((tlsArr[Number(idx)] = val), 1n)));
    }
    ((e["kernel32.dll!IsDebuggerPresent"] = () => 0n),
      (e["kernel32.dll!GetSystemTimeAsFileTime"] = (ptr) => {
        this.writeQ(Number(ptr), BigInt(Date.now()) * 10000n + 116444736000000000n);
      }),
      (e["kernel32.dll!GetSystemTimePreciseAsFileTime"] = (ptr) => (
        this.writeQ(
          Number(ptr),
          BigInt(Math.floor((performance.timeOrigin + performance.now()) * 1e4)) + 116444736000000000n,
        ),
        0n
      )),
      (e["user32.dll!PtInRect"] = (r, pt) => {
        const p = Number(r);
        if (!p) return 0n;
        const v = BigInt.asUintN(64, BigInt(pt)),
          x = Number(BigInt.asIntN(32, v & 0xffffffffn)),
          y = Number(BigInt.asIntN(32, v >> 32n)),
          dv = this.dv,
          L = dv.getInt32(p, !0),
          T = dv.getInt32(p + 4, !0),
          R = dv.getInt32(p + 8, !0),
          B = dv.getInt32(p + 12, !0);
        return x >= L && x < R && y >= T && y < B ? 1n : 0n;
      }),
      (e["vcruntime140.dll!__uncaught_exception"] = () => 0n),
      (e["vcruntime140.dll!__uncaught_exceptions"] = () => 0n));
    for (const dll of ["api-ms-win-crt-filesystem-l1-1-0.dll", "ucrtbase.dll"])
      ((e[`${dll}!remove`] = (p) =>
        BigInt.asUintN(64, BigInt(this.fileIO?.remove ? this.fileIO.remove(this.readStr(Number(p), 1024)) : 0))),
        (e[`${dll}!rename`] = (a, b) =>
          BigInt.asUintN(
            64,
            BigInt(
              this.fileIO?.rename
                ? this.fileIO.rename(this.readStr(Number(a), 1024), this.readStr(Number(b), 1024))
                : 0,
            ),
          )),
        (e[`${dll}!_wremove`] = (p) =>
          BigInt.asUintN(64, BigInt(this.fileIO?.remove ? this.fileIO.remove(this.readStrW(Number(p), 1024)) : 0))),
        (e[`${dll}!_wrename`] = (a, b) =>
          BigInt.asUintN(
            64,
            BigInt(
              this.fileIO?.rename
                ? this.fileIO.rename(this.readStrW(Number(a), 1024), this.readStrW(Number(b), 1024))
                : 0,
            ),
          )));
    ((e["kernel32.dll!SetConsoleCtrlHandler"] = () => 1n),
      (e["kernel32.dll!GetStdHandle"] = (idx) => BigInt(idx)),
      (e["kernel32.dll!GetModuleFileNameW"] = (a, buf, len) => {
        const p = "C:\\GD\\GeometryDash.exe";
        return (this.writeStrW(Number(buf), p), BigInt(Math.min(Number(len), p.length)));
      }),
      (e["kernel32.dll!GetModuleFileNameA"] = (a, buf, len) => {
        const p = "C:\\GD\\GeometryDash.exe";
        return (this.writeStr(Number(buf), p), BigInt(Math.min(Number(len), p.length)));
      }),
      (e["kernel32.dll!GetCurrentDirectoryW"] = (len, buf) => (this.writeStr(Number(buf), "C:\\GD"), 5n)),
      (e["kernel32.dll!SetCurrentDirectoryW"] = () => 1n),
      (e["kernel32.dll!CreateDirectoryW"] = () => 1n),
      (e["kernel32.dll!CreateDirectoryA"] = () => 1n),
      (e["kernel32.dll!GetFileAttributesW"] = () => 0xffffffffn),
      (e["kernel32.dll!GetFileAttributesA"] = () => 0xffffffffn),
      (e["kernel32.dll!FindFirstFileW"] = () => 0n),
      (e["kernel32.dll!FindNextFileW"] = () => 0n),
      (e["kernel32.dll!FindClose"] = () => 1n),
      (e["kernel32.dll!CreateFileW"] = () => 0xffffffffn),
      (e["kernel32.dll!CreateFileA"] = () => 0xffffffffn),
      (e["kernel32.dll!ReadFile"] = () => 0n),
      (e["kernel32.dll!WriteFile"] = () => 0n),
      (e["kernel32.dll!SetFilePointer"] = () => 0n),
      (e["kernel32.dll!FlushFileBuffers"] = () => 1n),
      (e["kernel32.dll!GetEnvironmentVariableW"] = (name, buf, len) => 0n),
      (e["kernel32.dll!GetEnvironmentVariableA"] = (name, buf, len) => 0n));
    {
      const FT = (globalThis.__filesTable ??= []),
        FS = globalThis.__fs,
        tryy = (c) => {
          try {
            return (FS.accessSync(c), c);
          } catch {
            return null;
          }
        },
        resolve = (p) => {
          if (!p) return null;
          let norm = p.replace(/\\/g, "/").replace(/^\//, "");
          if (((norm = norm.replace(/^c:\/gd\//i, "")), /^[a-zA-Z]:\//.test(norm) || norm.startsWith("//")))
            return tryy(norm);
          for (const r0 of globalThis.__fsRoots ?? []) {
            const r = String(r0).replace(/[\\/]+$/, ""),
              hit = tryy(r + "/" + norm) || tryy(r + "/Resources/" + norm);
            if (hit) return hit;
          }
          return null;
        },
        openH = (s, wantWrite) => {
          const real = resolve(s);
          if (
            ((process.env.GDW_FILELOG || (globalThis.__openN = (globalThis.__openN ?? 0) + 1) <= 60) &&
              `${s}${real ?? "NOT FOUND (empty stream)"}`,
            !real)
          )
            return (FT.push({ fd: -2, pos: 0, name: s }), BigInt(4096 + FT.length - 1));
          let target = real;
          if (wantWrite)
            try {
              const sb = String(globalThis.__fsSandbox ?? "test/savedata");
              try {
                FS.mkdirSync(sb, { recursive: !0 });
              } catch {}
              const base =
                String(s)
                  .split(/[\\/]+/)
                  .filter(Boolean)
                  .pop() ?? "file";
              target = sb + "/" + base;
              try {
                FS.accessSync(target);
              } catch {
                try {
                  FS.copyFileSync(real, target);
                } catch {}
              }
              (globalThis.__sbN = (globalThis.__sbN ?? 0) + 1) <= 20 && `${s}${target}`;
            } catch {
              return BigInt(4096 + (FT.push({ fd: -2, pos: 0, name: s }) - 1));
            }
          try {
            const fd = FS.openSync(target, wantWrite ? "r+" : "r");
            return (FT.push({ fd, pos: 0, name: s }), BigInt(4096 + FT.length - 1));
          } catch {
            return (FT.push({ fd: -2, pos: 0, name: s }), BigInt(4096 + FT.length - 1));
          }
        },
        hGet = (h) => FT[Number(h) - 4096] ?? null,
        wantW = (acc) => {
          const d = Number(this.stackArg(4));
          return d === 1 || d === 2 || d === 4 || (Number(acc) & 1073741824) !== 0;
        };
      ((e["kernel32.dll!CreateFileW"] = (name, acc) => openH(this.readStrW(Number(name)), wantW(acc))),
        (e["kernel32.dll!CreateFileA"] = (name, acc) => openH(this.readStr(Number(name)), wantW(acc))),
        (e["kernel32.dll!ReadFile"] = (h, buf, n, pRead, _ov) => {
          const st = hGet(h);
          if (!st) return 0n;
          const nn = Number(n);
          if (!(nn >= 0) || Number(buf) + nn > this.memLen) return (pRead && (this.i32[Number(pRead) / 4] = 0), 0n);
          try {
            const out = Buffer.alloc(nn),
              got = FS.readSync(st.fd, out, 0, nn, st.pos);
            return (
              (st.pos += got),
              this.u8.set(out.subarray(0, got), Number(buf)),
              pRead && (this.i32[Number(pRead) / 4] = got),
              1n
            );
          } catch {
            return (pRead && (this.i32[Number(pRead) / 4] = 0), 0n);
          }
        }),
        (e["kernel32.dll!WriteFile"] = (h, buf, n, pW, _ov) => {
          const st = hGet(h);
          if (!st) return 0n;
          try {
            const data = Buffer.from(this.u8.slice(Number(buf), Number(buf) + Number(n)));
            return (
              FS.writeSync(st.fd, data, 0, Number(n), st.pos),
              (st.pos += Number(n)),
              pW && (this.i32[Number(pW) / 4] = Number(n)),
              1n
            );
          } catch {
            return 0n;
          }
        }),
        (e["kernel32.dll!SetFilePointer"] = (h, lo, phi, how) => {
          const st = hGet(h);
          if (!st) return 0xffffffffn;
          const dist = BigInt.asIntN(32, lo & 0xffffffffn),
            sz = FS.fstatSync(st.fd).size;
          return (
            (st.pos = Number(how) === 0 ? Number(dist) : Number(how) === 1 ? st.pos + Number(dist) : sz + Number(dist)),
            phi && (this.i32[Number(phi) / 4] = 0),
            BigInt(st.pos)
          );
        }),
        (e["kernel32.dll!SetFilePointerEx"] = (h, dist, pNew, how) => {
          const st = hGet(h);
          if (!st) return 0n;
          const sz = FS.fstatSync(st.fd).size,
            d = Number(BigInt.asIntN(64, dist));
          return (
            (st.pos = how === 0n ? d : how === 1n ? st.pos + d : sz + d),
            pNew && ((this.i32[Number(pNew) / 4] = st.pos | 0), (this.i32[Number(pNew) / 4 + 1] = 0)),
            1n
          );
        }),
        (e["kernel32.dll!GetFileSize"] = (h, phi) => {
          const st = hGet(h);
          if (!st) return 0xffffffffn;
          const sz = FS.fstatSync(st.fd).size;
          return (phi && (this.i32[Number(phi) / 4] = 0), BigInt(sz));
        }),
        (e["kernel32.dll!GetFileSizeEx"] = (h, pSz) => {
          const st = hGet(h);
          if (!st || !pSz) return 0n;
          const sz = FS.fstatSync(st.fd).size;
          return ((this.i32[Number(pSz) / 4] = sz | 0), (this.i32[Number(pSz) / 4 + 1] = 0), 1n);
        }),
        (e["kernel32.dll!CloseHandle"] = (h) => {
          const st = hGet(h);
          if (st && st.fd >= 0) {
            try {
              FS.closeSync(st.fd);
            } catch {}
            st.fd = -1;
          }
          return 1n;
        }),
        (e["kernel32.dll!GetFileType"] = () => 3n));
      const ovl = (p) => fileOverlay.get(overlayKey(p)) ?? null;
      ((e["kernel32.dll!GetFileAttributesW"] = (p) => {
        const n = this.readStrW(Number(p));
        return ovl(n) || resolve(n) ? 0x20n : 0xffffffffn;
      }),
        (e["kernel32.dll!GetFileAttributesA"] = (p) => {
          const n = this.readStr(Number(p));
          return ovl(n) || resolve(n) ? 0x20n : 0xffffffffn;
        }),
        (e["kernel32.dll!GetFileAttributesExW"] = (p, _lvl, out) => {
          const n = this.readStrW(Number(p)),
            o = ovl(n),
            r = o ? null : resolve(n);
          if (!o && !r) return 0n;
          let size = o ? o.length : 0,
            dir = !1;
          if (r)
            try {
              const st = FS.statSync(r);
              ((size = st.size), (dir = st.isDirectory()));
            } catch {}
          const q = Number(out);
          return (
            q &&
              (this.u8.fill(0, q, q + 36),
              (this.i32[q / 4] = dir ? 16 : 32),
              (this.i32[q / 4 + 7] = Math.floor(size / 4294967296)),
              (this.i32[q / 4 + 8] = size >>> 0)),
            1n
          );
        }),
        (e["kernel32.dll!FindFirstFileW"] = (p, fd) => {
          const nW = this.readStrW(Number(p)),
            oW = ovl(nW);
          if (oW)
            return (
              this.u8.fill(0, Number(fd), Number(fd) + 44),
              (this.i32[Number(fd) / 4] = 32),
              (this.i32[Number(fd) / 4 + 8] = oW.length),
              this.writeStrW(Number(fd) + 44, nW.split(/[\\/]/).pop() ?? ""),
              0x4f00n
            );
          const s = resolve(nW);
          if (!s) return 0xffffffffffffffffn;
          this.i32[Number(fd) / 4] = 32;
          const base = s.split("/").pop() ?? "";
          return (this.writeStrW(Number(fd) + 44, base), 0x2000n);
        }),
        (e["kernel32.dll!FindFirstFileA"] = (p, fd) => {
          const nA = this.readStr(Number(p)),
            oA = ovl(nA);
          if (oA)
            return (
              this.u8.fill(0, Number(fd), Number(fd) + 44),
              (this.i32[Number(fd) / 4] = 32),
              (this.i32[Number(fd) / 4 + 8] = oA.length),
              this.writeStr(Number(fd) + 44, nA.split(/[\\/]/).pop() ?? ""),
              0x4f00n
            );
          const s = resolve(nA);
          if (!s) return 0xffffffffffffffffn;
          this.i32[Number(fd) / 4] = 32;
          const base = s.split("/").pop() ?? "";
          return (this.writeStr(Number(fd) + 44, base), 0x2000n);
        }),
        (e["kernel32.dll!FindNextFileW"] = () => 0n),
        (e["kernel32.dll!FindNextFileA"] = () => 0n),
        (e["kernel32.dll!FindClose"] = () => 1n),
        (e["kernel32.dll!MoveFileExA"] = (_a, _b, _f) => 1n),
        (e["kernel32.dll!MoveFileExW"] = (_a, _b, _f) => 1n),
        (e["kernel32.dll!MoveFileA"] = (_a, _b) => 1n),
        (e["kernel32.dll!DeleteFileA"] = (p) => {
          const s = resolve(this.readStr(Number(p)));
          if (s)
            try {
              FS.unlinkSync(s);
            } catch {}
          return 1n;
        }),
        (e["kernel32.dll!DeleteFileW"] = (p) => {
          const s = resolve(this.readStrW(Number(p)));
          if (s)
            try {
              FS.unlinkSync(s);
            } catch {}
          return 1n;
        }),
        (e["kernel32.dll!CopyFileA"] = (_a, _b, _c) => 1n));
      const SD = "api-ms-win-crt-stdio-l1-1-0.dll!",
        fpOpen = (s) => {
          const r = openH(s, !1);
          return (
            (process.env.GDW_FILELOG || (globalThis.__fopenN = (globalThis.__fopenN ?? 0) + 1) <= 40) && `${s}`,
            r === 0xffffffffn ? r : BigInt(8192 + (Number(r) - 4096))
          );
        },
        fpGet = (fp) => FT[Number(fp) - 8192] ?? null;
      ((e[SD + "fopen"] =(path, _mode) => fpOpen(this.readStr(Number(path)))),
        (e[SD + "_wfopen"] = (path, _mode) => fpOpen(this.readStrW(Number(path)))),
        (e[SD + "fopen_s"] = (pFile, path, _mode) => {
          const t = fpOpen(this.readStr(Number(path)));
          return (
            pFile && ((this.i32[Number(pFile) / 4] = Number(t) | 0), (this.i32[Number(pFile) / 4 + 1] = 0)),
            t === 0xffffffffn ? 1n : 0n
          );
        }),
        (e[SD + "fread"] = (buf, sz, cnt, fp) => {
          const st = fpGet(fp);
          if (!st || !st.fd || st.fd < 0) return 0n;
          const want = Number(sz) * Number(cnt);
          if (!(want >= 0) || Number(buf) + want > this.memLen) return 0n;
          try {
            const out = Buffer.alloc(want),
              got = FS.readSync(st.fd, out, 0, want, st.pos);
            return (
              (st.pos += got),
              this.u8.set(out.subarray(0, got), Number(buf)),
              BigInt(Math.floor(got / Number(sz || 1)))
            );
          } catch {
            return 0n;
          }
        }),
        (e[SD + "fwrite"] = (buf, sz, cnt, fp) => {
          const st = fpGet(fp);
          if (!st || !st.fd || st.fd < 0) return 0n;
          const want = Number(sz) * Number(cnt);
          if (!(want >= 0) || want > 268435456) return 0n;
          try {
            const data = Buffer.from(this.u8.slice(Number(buf), Number(buf) + want)),
              w = FS.writeSync(st.fd, data, 0, data.length, st.pos);
            return ((st.pos += w), BigInt(Math.floor(w / Number(sz || 1))));
          } catch {
            return 0n;
          }
        }),
        (e[SD + "fclose"] = (fp) => {
          const st = fpGet(fp);
          if (st && st.fd >= 0) {
            try {
              FS.closeSync(st.fd);
            } catch {}
            st.fd = -1;
          }
          return 0n;
        }),
        (e[SD + "fseek"] = (fp, off, whence) => {
          const st = fpGet(fp);
          if (!st) return 1n;
          const sz = st.fd >= 0 ? FS.fstatSync(st.fd).size : 0,
            d = BigInt.asIntN(32, off);
          return ((st.pos = whence === 0n ? Number(d) : whence === 1n ? st.pos + Number(d) : sz + Number(d)), 0n);
        }),
        (e[SD + "_fseeki64"] = (fp, off, whence) => {
          const st = fpGet(fp);
          if (!st) return 1n;
          const sz = st.fd >= 0 ? FS.fstatSync(st.fd).size : 0,
            d = Number(BigInt.asIntN(64, off));
          return ((st.pos = whence === 0n ? d : whence === 1n ? st.pos + d : sz + d), 0n);
        }),
        (e[SD + "ftell"] = (fp) => {
          const st = fpGet(fp);
          return BigInt(st ? st.pos : 0);
        }),
        (e[SD + "_ftelli64"] = (fp) => {
          const st = fpGet(fp);
          return BigInt(st ? st.pos : 0);
        }),
        (e[SD + "ferror"] = () => 0n),
        (e[SD + "fflush"] = () => 0n),
        (e[SD + "setvbuf"] = () => 0n),
        (e[SD + "ungetc"] = (c, fp) => {
          const st = fpGet(fp);
          return (st && (st.pos = Math.max(0, st.pos - 1)), BigInt.asIntN(32, c));
        }),
        (e[SD + "fgetc"] = (fp) => {
          const st = fpGet(fp);
          if (!st) return 0xffffffffffffffffn;
          const b = Buffer.alloc(1);
          return FS.readSync(st.fd, b, 0, 1, st.pos) ? (st.pos++, BigInt(b[0])) : 0xffffffffffffffffn;
        }),
        (e[SD + "fgets"] = (buf, n, fp) => {
          const st = fpGet(fp);
          if (!st) return 0n;
          const acc = [];
          for (; acc.length < Number(n) - 1;) {
            const b = Buffer.alloc(1);
            if (!FS.readSync(st.fd, b, 0, 1, st.pos) || (st.pos++, acc.push(b[0]), b[0] === 10)) break;
          }
          return (this.u8.set(Uint8Array.from(acc), Number(buf)), (this.u8[Number(buf) + acc.length] = 0), buf);
        }),
        (e[SD + "fputc"] = (c, fp) => {
          const st = fpGet(fp);
          if (st)
            try {
              (FS.writeSync(st.fd, Buffer.from([Number(c) & 255]), 0, 1, st.pos), st.pos++);
            } catch {}
          return BigInt.asIntN(32, c);
        }),
        (e[SD + "fsetpos"] = (fp, pos) => {
          const st = fpGet(fp);
          return (st && (st.pos = Number(this.i32[Number(pos) / 4] ?? 0) | 0), 0n);
        }),
        (e[SD + "fgetpos"] = (fp, pos) => {
          const st = fpGet(fp);
          return (st && pos && ((this.i32[Number(pos) / 4] = st.pos | 0), (this.i32[Number(pos) / 4 + 1] = 0)), 0n);
        }),
        (e[SD + "__p__commode"] = () => (
          globalThis.__commode ||
            ((globalThis.__commode = this.alloc(8)), (this.i32[globalThis.__commode / 4] = 32768)),
          BigInt(globalThis.__commode)
        )),
        (e[SD + "_set_fmode"] = (m) => {
          const c = globalThis.__commode;
          return (c && (this.i32[Number(c) / 4] = Number(m) | 0), 0n);
        }),
        (e[SD + "_get_stream_buffer_pointers"] = () => 0n));
    }
    ((e["kernel32.dll!SetEnvironmentVariableW"] = () => 1n),
      (e["kernel32.dll!SetEnvironmentVariableA"] = () => 1n),
      (e["kernel32.dll!GetEnvironmentStrings"] = () => {
        const p = this.alloc(64);
        return (this.u8.fill(0, p, p + 64), BigInt(p));
      }),
      (e["kernel32.dll!FreeEnvironmentStringsW"] = () => 1n),
      (e["kernel32.dll!FreeEnvironmentStringsA"] = () => 1n),
      (e["kernel32.dll!WideCharToMultiByte"] = (...a) => {
        const cp = Number(a[0]) >>> 0,
          src = Number(a[2]),
          cch = Number(BigInt.asIntN(32, BigInt(a[3] ?? 0))),
          dst = Number(this.stackArg(4)),
          cb = Number(BigInt.asIntN(32, this.stackArg(5))),
          u16 = this.u16,
          s0 = Math.floor(src / 2);
        let n = cch;
        if (cch < 0) {
          for (n = 0; u16[s0 + n];) n++;
          n++;
        }
        let bytes,
          ascii = !0;
        for (let k = 0; k < n; k++)
          if (u16[s0 + k] > 127) {
            ascii = !1;
            break;
          }
        if (cp === 65001 && !ascii)
          bytes = (this._encUtf8 ??= new TextEncoder()).encode(
            (this._decUtf16 ??= new TextDecoder("utf-16le")).decode(this.u8.slice(src, src + 2 * n)),
          );
        else {
          bytes = new Uint8Array(n);
          for (let k = 0; k < n; k++) {
            const c = u16[s0 + k];
            bytes[k] = c < 256 ? c : 63;
          }
        }
        if (cb <= 0) return BigInt(bytes.length);
        const w = Math.min(cb, bytes.length);
        return (this.u8.set(bytes.subarray(0, w), dst), BigInt(w));
      }),
      (e["kernel32.dll!MultiByteToWideChar"] = (...a) => {
        const cp = Number(a[0]) >>> 0,
          src = Number(a[2]),
          cbIn = Number(BigInt.asIntN(32, BigInt(a[3] ?? 0))),
          dst = Number(this.stackArg(4)),
          cch = Number(BigInt.asIntN(32, this.stackArg(5))),
          u8 = this.u8;
        let end = src,
          ascii = !0;
        if (cbIn < 0) {
          for (; u8[end];) (u8[end] & 128 && (ascii = !1), end++);
          end++;
        } else {
          end = src + cbIn;
          for (let i = src; i < end; i++)
            if (u8[i] & 128) {
              ascii = !1;
              break;
            }
        }
        if (cp !== 65001 || ascii) {
          const cnt = end - src;
          if (cch <= 0) return BigInt(cnt);
          const w2 = Math.min(cch, cnt),
            u162 = this.u16,
            u82 = this.u8,
            d02 = Math.floor(dst / 2);
          for (let i = 0; i < w2; i++) u162[d02 + i] = u82[src + i];
          return BigInt(w2);
        }
        const str = (this._decUtf8 ??= new TextDecoder()).decode(u8.slice(src, end));
        if (cch <= 0) return BigInt(str.length);
        const w = Math.min(cch, str.length),
          u16 = this.u16,
          d0 = Math.floor(dst / 2);
        for (let i = 0; i < w; i++) u16[d0 + i] = str.charCodeAt(i);
        return BigInt(w);
      }),
      (e["kernel32.dll!GetCPInfo"] = () => 0n),
      (e["kernel32.dll!GetACP"] = () => 1252n),
      (e["kernel32.dll!GetOEMCP"] = () => 437n),
      (e["kernel32.dll!IsValidCodePage"] = () => 1n),
      (e["kernel32.dll!GetStringTypeW"] = () => 0n),
      (e["kernel32.dll!GetStringTypeA"] = () => 0n),
      (e["kernel32.dll!LCMapStringW"] = () => 0n),
      (e["kernel32.dll!LCMapStringA"] = () => 0n),
      (e["kernel32.dll!RaiseException"] = () => {
        throw new Error("RaiseException");
      }),
      (e["kernel32.dll!GetLastError"] = () => BigInt(this.lastError >>> 0)),
      (e["kernel32.dll!SetLastError"] = (v) => {
        this.lastError = Number(v) >>> 0;
      }),
      (e["kernel32.dll!LocalAlloc"] = (flags, size) => {
        const n = Math.max(16, Number(size)),
          p = this.alloc(n);
        return (p && this.u8.fill(0, p, p + n), BigInt(p));
      }),
      (e["kernel32.dll!GlobalAlloc"] = e["kernel32.dll!LocalAlloc"]),
      (e["kernel32.dll!GlobalLock"] = (h) => BigInt(Number(h))),
      (e["kernel32.dll!GlobalUnlock"] = () => 1n),
      (e["kernel32.dll!GlobalFree"] = () => 0n),
      (e["kernel32.dll!GetCurrentProcessId"] = () => 1234n),
      (e["kernel32.dll!GetProcessAffinityMask"] = (a, b, c) => (
        this.writeQ(Number(b), 0xffn),
        this.writeQ(Number(c), 0xffn),
        1n
      )),
      (e["kernel32.dll!SetThreadAffinityMask"] = () => 1n),
      (e["kernel32.dll!GetNumaHighestNodeNumber"] = (p) => (p && this.dv.setUint32(Number(p), 0, !0), 1n)),
      (e["kernel32.dll!GetNumaNodeProcessorMaskEx"] = (n, p) =>
        !p || Number(n) & 65535 ? 0n : (this.u8.fill(0, Number(p), Number(p) + 16), this.writeQ(Number(p), 0xffn), 1n)),
      (e["kernel32.dll!SetThreadGroupAffinity"] = (h, a, prev) => (
        prev && (this.u8.fill(0, Number(prev), Number(prev) + 16), this.writeQ(Number(prev), 0xffn)), 1n
      )),
      (e["secur32.dll!AcquireCredentialsHandleA"] = () => 0x80090302n),
      (e["secur32.dll!AcquireCredentialsHandleW"] = () => 0x80090302n),
      (e["secur32.dll!InitializeSecurityContextA"] = () => 0x80090302n),
      (e["secur32.dll!ApplyControlToken"] = () => 0x80090302n),
      (e["secur32.dll!QueryContextAttributesA"] = () => 0x80090301n),
      (e["secur32.dll!DeleteSecurityContext"] = () => 0x80090301n),
      (e["secur32.dll!DecryptMessage"] = () => 0x80090301n),
      (e["secur32.dll!EncryptMessage"] = () => 0x80090301n),
      (e["secur32.dll!FreeCredentialsHandle"] = () => 0n),
      (e["secur32.dll!FreeContextBuffer"] = () => 0n),
      (e["kernel32.dll!SwitchToThread"] = () => 1n),
      (e["kernel32.dll!InitializeSListHead"] = () => {}),
      (e["kernel32.dll!RtlUnwind"] = () => {}),
      (e["kernel32.dll!EncodePointer"] = (ptr) => BigInt.asUintN(64, BigInt(ptr) ^ 0xdeadbeefn)),
      (e["kernel32.dll!DecodePointer"] = (ptr) => BigInt.asUintN(64, BigInt(ptr) ^ 0xdeadbeefn)),
      (e["kernel32.dll!OutputDebugStringA"] = (msg) => {
        this.readStr(Number(msg));
      }),
      (e["kernel32.dll!OutputDebugStringW"] = (msg) => {
        this.readStrW(Number(msg));
      }),
      (e["shell32.dll!SHGetFolderPathA"] = () => {
        try {
          const p = Number(this.stackArg(4));
          p && this.writeStr(p, "C:\\GD\\");
        } catch {}
        return 0n;
      }),
      (e["shell32.dll!SHGetFolderPathW"] = () => {
        try {
          const p = Number(this.stackArg(4));
          p && this.writeStrW(p, "C:\\GD\\");
        } catch {}
        return 0n;
      }),
      (e["user32.dll!RegisterClassExW"] = () => 0xc0den),
      (e["user32.dll!RegisterClassExA"] = () => 0xc0den),
      (e["user32.dll!RegisterClassW"] = () => 1n),
      (e["user32.dll!RegisterClassA"] = () => 1n),
      (e["user32.dll!CreateWindowExW"] = (_ex, _cls, _name, style) => (
        globalThis.__gdWin?.({ style: Number(BigInt(style) & 0xffffffffn) }),
        1n
      )),
      (e["user32.dll!CreateWindowExA"] = () => 1n),
      (e["user32.dll!WindowFromPoint"] = () => 1n),
      (e["user32.dll!GetActiveWindow"] = () => 1n),
      (e["user32.dll!GetForegroundWindow"] = () => 1n),
      (e["user32.dll!GetFocus"] = () => 1n),
      (e["user32.dll!GetKeyState"] = () => 0n),
      (e["user32.dll!GetAsyncKeyState"] = () => 0n),
      (e["user32.dll!GetCursorPos"] = (pt) => {
        const p = Number(pt);
        return (p && this.writeQ(p, 0n), 1n);
      }),
      (e["user32.dll!ClientToScreen"] = () => 1n),
      (e["user32.dll!SetFocus"] = () => 1n),
      (e["user32.dll!SetForegroundWindow"] = () => 1n),
      (e["user32.dll!BringWindowToTop"] = () => 1n));
    {
      const props = new Map(),
        propKey = (h, name) => {
          const n = Number(name);
          return `${Number(h)}:${n < 65536 ? "#" + n : this.readStrW(n)}`;
        };
      e["user32.dll!SetPropW"] = (h, name, v) => (props.set(propKey(h, name), BigInt(v)), 1n);
      let gpN = 0;
      ((e["user32.dll!GetPropW"] = (h, name) => {
        const r = props.get(propKey(h, name)) ?? 0n;
        return (
          this.inputQueue.length && gpN++ < 6 && `${propKey(h, name)}${r.toString(16)}${[...props.keys()].join(",")}`,
          r
        );
      }),
        (e["user32.dll!RemovePropW"] = (h, name) => {
          const k = propKey(h, name),
            v = props.get(k) ?? 0n;
          return (props.delete(k), v);
        }),
        (e["user32.dll!RegisterClassExW"] = (wc) => {
          const p = Number(wc);
          return (p && (this.wndProc = this.readQ(p + 8)), `${this.wndProc.toString(16)}`, 0xc0den);
        }),
        (e["user32.dll!PeekMessageW"] = (msgP, _h, _lo, _hi) => {
          const q = this.inputQueue;
          if (!q.length) return 0n;
          const m = q[0],
            p = Number(msgP),
            dv = this.dv;
          return (
            dv.setBigUint64(p, 1n, !0),
            dv.setUint32(p + 8, m.msg, !0),
            dv.setBigUint64(p + 16, BigInt(m.wParam), !0),
            dv.setBigUint64(p + 24, BigInt(m.lParam), !0),
            dv.setUint32(p + 32, Date.now() >>> 0, !0),
            dv.setInt32(p + 36, this.cursorX, !0),
            dv.setInt32(p + 40, this.cursorY, !0),
            Number(this.stackArg(4)) & 1 && q.shift(),
            1n
          );
        }),
        (e["user32.dll!DispatchMessageW"] = (msgP) => {
          const p = Number(msgP);
          if (!p || !this.wndProc || !this.callGuest) return 0n;
          const dv = this.dv,
            msg = dv.getUint32(p + 8, !0);
          if (msg === 512 || msg === 513 || msg === 514) {
            const lp = Number(dv.getBigUint64(p + 24, !0));
            ((this.cursorX = lp & 65535), (this.cursorY = (lp >>> 16) & 65535));
          }
          const r = this.callGuest(
            this.wndProc,
            dv.getBigUint64(p, !0),
            BigInt(msg),
            dv.getBigUint64(p + 16, !0),
            dv.getBigUint64(p + 24, !0),
          );
          return (msg >= 512 && msg <= 526 && `${msg.toString(16)}${r}`, r);
        }),
        (e["user32.dll!GetCursorPos"] = (pt) => {
          const p = Number(pt);
          if (p) {
            const dv = this.dv;
            (dv.setInt32(p, this.cursorX, !0), dv.setInt32(p + 4, this.cursorY, !0));
          }
          return 1n;
        }),
        (e["user32.dll!ScreenToClient"] = () => 1n),
        (e["user32.dll!ClientToScreen"] = () => 1n),
        (e["user32.dll!SetCapture"] = () => 1n),
        (e["user32.dll!ReleaseCapture"] = () => 1n),
        (e["user32.dll!TrackMouseEvent"] = () => 1n));
    }
    ((e["user32.dll!ShowWindow"] = () => 1n),
      (e["user32.dll!UpdateWindow"] = () => 1n),
      (e["user32.dll!DefWindowProcW"] = () => 0n),
      (e["user32.dll!DestroyWindow"] = () => 1n),
      (e["user32.dll!GetMessageW"] = () => 1n),
      (e["user32.dll!TranslateMessage"] = () => 1n),
      (e["user32.dll!PostQuitMessage"] = () => {}));
    let frames = 0;
    e["gdi32.dll!SwapBuffers"] = (hdc) => (
      frames++,
      (frames <= 20 || frames % 60 === 0) && `${(performance.now() / 1e3).toFixed(1)}`,
      frames === 4 &&
        typeof process < "u" &&
        process.env?.GDW_SWAPSTACK &&
        "" +
          String(new Error().stack)
            .split(
              `
`,
            )
            .filter((l) => !l.includes("wasm-function"))
            .slice(1, 8)
            .join(" | "),
      1n
    );
    {
      const wglExt =
          "WGL_ARB_extensions_string WGL_EXT_swap_control WGL_ARB_create_context WGL_ARB_create_context_profile",
        wglExtPtr = () => {
          if (!globalThis.__wglExtStr) {
            const b = new TextEncoder().encode(wglExt);
            ((globalThis.__wglExtStr = Number(this.alloc(b.length + 1))),
              this.u8.set(b, globalThis.__wglExtStr),
              (this.u8[globalThis.__wglExtStr + b.length] = 0));
          }
          return globalThis.__wglExtStr;
        };
      ((eG["opengl32.dll!wglGetExtensionsStringEXT"] = (dc) => BigInt(wglExtPtr())),
        (eG["opengl32.dll!wglGetExtensionsStringARB"] = (dc) => BigInt(wglExtPtr())),
        (eG["opengl32.dll!wglSwapIntervalEXT"] = (i) => (
          (globalThis.__gdSwapInterval = Number(BigInt.asIntN(32, BigInt(i)))),
          1n
        )),
        (eG["opengl32.dll!wglChoosePixelFormatARB"] = () => {
          const fmts = Number(this.stackArg(4)) >>> 0,
            np = Number(this.stackArg(5)) >>> 0;
          return (fmts && this.dv.setInt32(fmts, 1, !0), np && this.dv.setUint32(np, 1, !0), 1n);
        }));
    }
    ((eG["user32.dll!ToUnicode"] = (v, sc, kbd, buf) => {
      const sz = Number(this.stackArg(4));
      return (buf && sz > 0 && (this.u16[Number(buf) / 2] = 0), 0n);
    }),
      (eG["user32.dll!LoadImageW"] = (h, name, type, w, hh, fl) => BigInt(this.alloc(32))),
      (eG["kernel32.dll!VerSetConditionMask"] = (cond, mask, op) => cond),
      (eG["user32.dll!UnregisterClassW"] = () => 1n),
      (eG["opengl32.dll!wglCreateContextAttribsARB"] = (dc, shared, attribs) => 0x1234n),
      (eG["opengl32.dll!wglGetExtensionsStringEXT"] = (dc) => {
        try {
          return BigInt(globalThis.__wglExtStr ?? 0);
        } catch {
          return 0n;
        }
      }),
      (eG["opengl32.dll!wglGetExtensionsStringARB"] = (dc) => {
        try {
          return BigInt(globalThis.__wglExtStr ?? 0);
        } catch {
          return 0n;
        }
      }),
      (eG["opengl32.dll!wglSwapIntervalEXT"] = (i) => (
        (globalThis.__gdSwapInterval = Number(BigInt.asIntN(32, BigInt(i)))),
        1n
      )),
      (eG["opengl32.dll!wglChoosePixelFormatARB"] = () => {
        const fmts = Number(this.stackArg(4)) >>> 0,
          np = Number(this.stackArg(5)) >>> 0;
        return (fmts && this.dv.setInt32(fmts, 1, !0), np && this.dv.setUint32(np, 1, !0), 1n);
      }),
      (eG["opengl32.dll!wglSwapLayerBuffers"] = () => (frames++, frames <= 5, 1n)));
    {
      const glStr = (s) => {
        const g2 = globalThis;
        g2.__glStrs = g2.__glStrs ?? {};
        const k2 = s.slice(0, 24);
        if (!g2.__glStrs[k2]) {
          const b = new TextEncoder().encode(s),
            p = Number(this.alloc(b.length + 1));
          (this.u8.set(b, p), (this.u8[p + b.length] = 0), (g2.__glStrs[k2] = p));
        }
        return BigInt(g2.__glStrs[k2]);
      };
      ((eG["opengl32.dll!glGetString"] = (name) => {
        switch (Number(name)) {
          case 7936:
            return glStr("WebWasm");
          case 7937:
            return glStr("WebWasm Renderer");
          case 7938:
            return glStr("2.1.0 WebGL");
          case 7939:
            return glStr(
              "GL_ARB_vertex_array_object GL_EXT_texture_compression_s3tc GL_ARB_framebuffer_object GL_EXT_bgra GL_ARB_texture_non_power_of_two GL_ARB_multitexture GL_ARB_shader_objects GL_ARB_vertex_buffer_object GL_EXT_framebuffer_object GL_OES_packed_depth_stencil GL_ARB_texture_float GL_ARB_half_float_pixel",
            );
          case 7945:
            return glStr("RobTop Translated");
          case 35724:
            return glStr("1.20");
          default:
            return 0n;
        }
      }),
        (eG["opengl32.dll!glGetStringi"] = (name, idx) => 0n));
    }
    ((e["user32.dll!MessageBoxW"] = (h, text, cap, fl) => {
      try {
        let s = "";
        for (let i = 0; i < 200; i++) {
          const c = this.u16[Number(text) / 2 + i];
          if (!c) break;
          s += String.fromCharCode(c);
        }
      } catch {}
      return 0n;
    }),
      (e["vcruntime140.dll!_purecall"] = () => (
        "" +
          new Error().stack
            .split(
              `
`,
            )
            .filter((l) => l.includes("wasm-function"))
            .slice(0, 4)
            .map((l) => l.trim().slice(0, 60))
            .join(" | "),
        0n
      )),
      (e["user32.dll!MonitorFromWindow"] = () => 0x20001n),
      (e["user32.dll!GetMonitorInfoW"] = (h, mi) => {
        const p = Number(mi),
          dvM = this.dv;
        {
          const [fw, fh] = gdFrame();
          [0, 0, fw, fh, 0, 0, fw, fh].forEach((v, i) => dvM.setInt32(p + 4 + 4 * i, v, !0));
        }
        return (dvM.setUint32(p + 36, 1, !0), 1n);
      }),
      (e["user32.dll!SetWindowPos"] = (h, after, x, y) => (
        (Number(this.stackArg(6)) | 0) & 1 ||
          globalThis.__gdWin?.({
            x: Number(BigInt.asIntN(32, BigInt(x))),
            y: Number(BigInt.asIntN(32, BigInt(y))),
            w: Number(this.stackArg(4)) | 0,
            h: Number(this.stackArg(5)) | 0,
          }),
        1n
      )),
      (e["vcruntime140.dll!strrchr"] = (s, c) => {
        const p = Number(s),
          ch = Number(c) & 255;
        let last = 0n;
        for (let i = 0; i < 4096; i++) {
          const v = this.u8[p + i];
          if (v === 0) break;
          v === ch && (last = BigInt(p + i));
        }
        return last;
      }),
      (e["user32.dll!PeekMessageA"] = () => 0n),
      (e["user32.dll!SetCursorPos"] = () => 1n),
      (e["user32.dll!ShowCursor"] = () => 0n),
      (e["user32.dll!ClipCursor"] = () => 1n));
    const frame = gdFrame,
      putRect = (a) => {
        const [w, h] = frame();
        ((this.i32[a / 4] = 0), (this.i32[a / 4 + 1] = 0), (this.i32[a / 4 + 2] = w), (this.i32[a / 4 + 3] = h));
      };
    ((e["user32.dll!GetClientRect"] = (hwnd, rect) => {
      const a = Number(rect);
      return (a && putRect(a), 1n);
    }),
      (e["user32.dll!GetWindowRect"] = (hwnd, rect) => {
        const a = Number(rect);
        return (a && putRect(a), 1n);
      }),
      (e["user32.dll!AdjustWindowRect"] = (rect) => 1n),
      (e["user32.dll!AdjustWindowRectEx"] = () => 1n),
      (e["user32.dll!AdjustWindowRectExForDpi"] = () => 1n),
      (e["user32.dll!GetWindowPlacement"] = (_h, wp) => {
        const p = Number(wp);
        if (!p) return 0n;
        const [w, h] = frame();
        return (
          [44, 0, 1, -1, -1, -1, -1, 0, 0, w, h].forEach((x, i) => {
            this.i32[p / 4 + i] = x;
          }),
          1n
        );
      }),
      (e["user32.dll!SetWindowPlacement"] = () => 1n),
      (e["user32.dll!OffsetRect"] = (r, dx, dy) => {
        const p = Number(r);
        if (!p) return 0n;
        const x = Number(BigInt.asIntN(32, BigInt(dx))),
          y = Number(BigInt.asIntN(32, BigInt(dy)));
        return (
          (this.i32[p / 4] += x),
          (this.i32[p / 4 + 1] += y),
          (this.i32[p / 4 + 2] += x),
          (this.i32[p / 4 + 3] += y),
          1n
        );
      }),
      (e["user32.dll!EnumDisplayMonitors"] = (hdc, _clip, cb, data) => {
        if (!this.callGuest || !Number(cb)) return 1n;
        const r = this.alloc(16),
          [w, h] = frame();
        return (
          (this.i32[r / 4] = 0),
          (this.i32[r / 4 + 1] = 0),
          (this.i32[r / 4 + 2] = w),
          (this.i32[r / 4 + 3] = h),
          this.callGuest(
            BigInt(Number(cb)),
            0x20001n,
            BigInt(Number(hdc)),
            BigInt(r),
            BigInt.asUintN(64, BigInt(data)),
          ),
          1n
        );
      }),
      (e["user32.dll!GetDisplayConfigBufferSizes"] = () => 50n),
      (e["user32.dll!GetDesktopWindow"] = () => 1n),
      (e["user32.dll!GetDC"] = () => 1n),
      (e["user32.dll!ReleaseDC"] = () => 1n),
      (e["user32.dll!SetPixelFormat"] = () => 1n));
    {
      const fillPfd = (p) => {
        const dvP = this.dv;
        for (let i = 0; i < 40; i++) dvP.setUint8(p + i, 0);
        (dvP.setUint16(p, 40, !0),
          dvP.setUint16(p + 2, 1, !0),
          dvP.setUint32(p + 4, 37, !0),
          dvP.setUint8(p + 8, 0),
          dvP.setUint8(p + 9, 32),
          [8, 16, 8, 8, 8, 0, 8, 24].forEach((v, i) => dvP.setUint8(p + 10 + i, v)),
          dvP.setUint8(p + 23, 24),
          dvP.setUint8(p + 24, 8));
      };
      ((e["gdi32.dll!ChoosePixelFormat"] = () => 1n),
        (e["gdi32.dll!SetPixelFormat"] = () => 1n),
        (e["gdi32.dll!GetPixelFormat"] = () => 1n),
        (e["gdi32.dll!DescribePixelFormat"] = (_dc, _i, size, pfd) => (
          Number(pfd) && Number(size) >= 40 && fillPfd(Number(pfd)),
          1n
        )));
    }
    ((eG["user32.dll!SystemParametersInfoW"] = (action, uiParam, pv, fWinIni) => {
      if (Number(action) === 48 && pv) {
        const dv = this.dv;
        (dv.setInt32(Number(pv) + 0, 0, !0),
          dv.setInt32(Number(pv) + 4, 0, !0),
          dv.setInt32(Number(pv) + 8, gdFrame()[0], !0),
          dv.setInt32(Number(pv) + 12, gdFrame()[1], !0));
      }
      return 1n;
    }),
      (e["user32.dll!SystemParametersInfoA"] = () => 1n),
      (e["user32.dll!LoadCursorW"] = () => 1n),
      (e["user32.dll!LoadCursorA"] = () => 1n),
      (e["user32.dll!SetCursor"] = () => 1n),
      (e["user32.dll!PostThreadMessageA"] = () => 1n),
      (e["user32.dll!UnregisterDeviceNotification"] = () => 1n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_cexit"] = () => 0n),
      (e["api-ms-win-crt-runtime-l1-1-0.dll!_c_exit"] = () => 0n));
    const openUrl = (u) => {
      if (/\.exe"?$/i.test(u.trim())) return ((globalThis.__gdRelaunch = !0), `${u.slice(0, 120)}`, 42n);
      if (!/^https?:\/\//i.test(u)) return (`${u.slice(0, 120)}`, 2n);
      const h = globalThis.__gdOpenURL;
      if (typeof h == "function")
        try {
          h(u);
        } catch {}
      else `${u}`;
      return 42n;
    };
    ((e["shell32.dll!ShellExecuteA"] = (_h, _verb, file) => openUrl(this.readStr(Number(file), 2048))),
      (e["shell32.dll!ShellExecuteW"] = (_h, _verb, file) => openUrl(this.readStrW(Number(file), 2048))),
      (e["steam_api64.dll!SteamAPI_RunCallbacks"] = () => 0n),
      (e["shell32.dll!DragAcceptFiles"] = () => 0n),
      (e["user32.dll!LoadIconW"] = () => 1n),
      (e["user32.dll!GetKeyboardState"] = (ptr) => (this.u8.fill(0, Number(ptr), Number(ptr) + 256), 1n)),
      (e["user32.dll!GetAsyncKeyState"] = () => 0n),
      (e["user32.dll!MapVirtualKeyW"] = () => 0n),
      (e["user32.dll!wsprintfW"] = () => 0n),
      (e["winmm.dll!timeGetTime"] = () => BigInt(Date.now() % 2147483647)),
      (e["winmm.dll!timeBeginPeriod"] = () => 0n),
      (e["winmm.dll!timeEndPeriod"] = () => 0n),
      (eG["opengl32.dll!wglCreateContext"] = () => 0x1234n),
      (eG["opengl32.dll!wglGetCurrentContext"] = () => 0x1234n),
      (eG["opengl32.dll!wglGetCurrentDC"] = () => 0x1235n),
      (eG["opengl32.dll!wglMakeCurrent"] = () => 1n),
      (eG["opengl32.dll!wglMakeCurrent"] = () => 1n),
      (eG["opengl32.dll!wglDeleteContext"] = () => 1n),
      (e["dwmapi.dll!DwmIsCompositionEnabled"] = (on) => (on && (this.i32[Number(on) / 4] = 1), 0n)),
      (e["dwmapi.dll!DwmFlush"] = () => 0n),
      (e["dwmapi.dll!DwmEnableBlurBehindWindow"] = () => 0n),
      (e["dwmapi.dll!DwmGetColorizationColor"] = (c, o) => (
        c && this.writeQ(Number(c), 0xff000000n),
        o && (this.i32[Number(o) / 4] = 1),
        0n
      )),
      (e["shcore.dll!SetProcessDpiAwareness"] = () => 0n),
      (e["shcore.dll!GetDpiForMonitor"] = (m, t, dx, dy) => (
        dx && (this.i32[Number(dx) / 4] = 96),
        dy && (this.i32[Number(dy) / 4] = 96),
        0n
      )),
      (e["ntdll.dll!RtlVerifyVersionInfo"] = () => 0n),
      (e["user32.dll!ChangeWindowMessageFilterEx"] = () => 0n),
      (e["user32.dll!EnableNonClientDpiScaling"] = () => 1n),
      (e["user32.dll!SetProcessDpiAwarenessContext"] = () => 1n),
      (e["user32.dll!GetDpiForWindow"] = () => 96n),
      (e["user32.dll!AdjustWindowRectExForDpi"] = (rect, style, menu, exs, dpi) => 1n),
      (e["user32.dll!GetSystemMetricsForDpi"] = (idx, dpi) =>
        idx === 0n ? BigInt(gdFrame()[0]) : idx === 1n ? BigInt(gdFrame()[1]) : 0n),
      (e["dinput8.dll!DirectInput8Create"] = (h, v, iid, out, unk) => (
        out && this.writeQ(Number(out), 0n),
        0x80040154n
      )),
      (e["xinput1_4.dll!XInputGetCapabilities"] = (idx, flags, caps) => {
        const p = (globalThis.__gdGamepads ?? [])[Number(idx) & 3];
        return !p || !p.connected
          ? 1167n
          : (Number(caps) &&
              (this.u8.fill(0, Number(caps), Number(caps) + 20),
              (this.u8[Number(caps)] = 1),
              (this.u8[Number(caps) + 1] = 1)),
            0n);
      }),
      (eG["opengl32.dll!glCreateShader"] = (type) => 1n),
      (eG["opengl32.dll!glCreateProgram"] = () => 1n),
      (eG["opengl32.dll!glGenBuffers"] = (n, ptr) => {
        for (let i = 0; i < Number(n); i++) this.u32[Number(ptr) / 4 + i] = i + 1;
      }),
      (eG["opengl32.dll!glGenTextures"] = (n, ptr) => {
        for (let i = 0; i < Number(n); i++) this.u32[Number(ptr) / 4 + i] = i + 1;
      }),
      (eG["opengl32.dll!glGenVertexArrays"] = (n, ptr) => {
        for (let i = 0; i < Number(n); i++) this.u32[Number(ptr) / 4 + i] = i + 1;
      }),
      (eG["opengl32.dll!glGenFramebuffers"] = (n, ptr) => {
        for (let i = 0; i < Number(n); i++) this.u32[Number(ptr) / 4 + i] = i + 1;
      }));
    for (const dll of [
      "api-ms-win-crt-runtime-l1-1-0.dll",
      "api-ms-win-crt-utility-l1-1-0.dll",
      "api-ms-win-crt-string-l1-1-0.dll",
      "api-ms-win-crt-convert-l1-1-0.dll",
      "api-ms-win-crt-math-l1-1-0.dll",
      "api-ms-win-crt-stdio-l1-1-0.dll",
      "api-ms-win-crt-filesystem-l1-1-0.dll",
      "api-ms-win-crt-heap-l1-1-0.dll",
      "api-ms-win-crt-locale-l1-1-0.dll",
      "msvcp140.dll",
      "vcruntime140.dll",
      "vcruntime140_1.dll",
    ]) {
      ((e[`${dll}!_initterm`] = (...args) => {
        const s = args[0],
          e2 = args[1];
        return (this.expRef?.walkctors && this.expRef.walkctors(BigInt(Number(s)), BigInt(Number(e2))), [0n, 0n]);
      }),
        (e[`${dll}!_initterm_e`] = (...args) => {
          const s = args[0],
            e2 = args[1];
          return (this.expRef?.walkctors && this.expRef.walkctors(BigInt(Number(s)), BigInt(Number(e2))), [0n, 0n]);
        }),
        (e[`${dll}!__acrt_iob_func`] = (idx) => BigInt(idx)));
      let vfpBuf = 0,
        vfpCap = 0;
      ((e[`${dll}!__stdio_common_vfprintf`] = (...a) => {
        try {
          const fp = Number(a[1]),
            va = Number(this.stackArg(4)),
            dv = this.dv;
          let ai = 0;
          const out = this.formatPrintf(this.readStr(Number(a[2]), 4096), () => dv.getBigUint64(va + 8 * ai++, !0), !1);
          if (fp <= 2) return (this.conWrite?.(out), BigInt(out.length));
          const enc = new TextEncoder().encode(out);
          (enc.length > vfpCap && ((vfpCap = Math.max(4096, enc.length)), (vfpBuf = this.alloc(vfpCap))),
            this.u8.set(enc, vfpBuf));
          const fw = e["api-ms-win-crt-stdio-l1-1-0.dll!fwrite"];
          return fw ? BigInt(Number(fw(BigInt(vfpBuf), 1n, BigInt(enc.length), BigInt(fp)))) : 0n;
        } catch (err) {
          return ("" + String(err?.message ?? err).slice(0, 90), 0n);
        }
      }),
        (e[`${dll}!__stdio_common_vfwprintf`] = (...a) => {
          try {
            const fp = Number(a[1]),
              va = Number(this.stackArg(4)),
              dv = this.dv;
            let ai = 0;
            const out = this.formatPrintf(this.readStrW(Number(a[2]), 4096), () => dv.getBigUint64(va + 8 * ai++, !0), !0);
            if (fp <= 2) return BigInt(out.length);
            const enc = new TextEncoder().encode(out);
            (enc.length > vfpCap && ((vfpCap = Math.max(4096, enc.length)), (vfpBuf = this.alloc(vfpCap))),
              this.u8.set(enc, vfpBuf));
            const fw = e["api-ms-win-crt-stdio-l1-1-0.dll!fwrite"];
            return fw ? (fw(BigInt(vfpBuf), 1n, BigInt(enc.length), BigInt(fp)), BigInt(out.length)) : 0n;
          } catch (err) {
            return BigInt.asUintN(64, -1n);
          }
        }),
        (e[`${dll}!__stdio_common_vsnwprintf_s`] = (...a) => {
          try {
            const buf = Number(a[1]),
              size = Number(BigInt.asUintN(64, BigInt(a[2] ?? 0))),
              count = BigInt.asIntN(64, BigInt(a[3] ?? 0)),
              va = Number(this.stackArg(6)),
              dv = this.dv;
            let ai = 0;
            const out = this.formatPrintf(this.readStrW(Number(this.stackArg(4)), 4096), () => dv.getBigUint64(va + 8 * ai++, !0), !0);
            if (!buf || size <= 0) return BigInt.asUintN(64, -1n);
            const trunc = count < 0n,
              limit = trunc ? size - 1 : Math.min(Number(count), size - 1),
              fits = out.length <= limit;
            if (!fits && !trunc && Number(count) >= size) return (dv.setUint16(buf, 0, !0), BigInt.asUintN(64, -1n));
            const n = Math.min(out.length, limit);
            for (let i = 0; i < n; i++) dv.setUint16(buf + i * 2, out.charCodeAt(i), !0);
            return (dv.setUint16(buf + n * 2, 0, !0), fits ? BigInt(n) : BigInt.asUintN(64, -1n));
          } catch (err) {
            return BigInt.asUintN(64, -1n);
          }
        }),
        (e[`${dll}!__stdio_common_vsnprintf_s`] = (...a) => {
          try {
            const buf = Number(a[1]),
              size = Number(BigInt.asUintN(64, BigInt(a[2] ?? 0))),
              count = BigInt.asIntN(64, BigInt(a[3] ?? 0)),
              fmtP = Number(this.stackArg(4)),
              va = Number(this.stackArg(6)),
              dv = this.dv;
            let ai = 0;
            const out = this.formatPrintf(this.readStr(fmtP, 4096), () => dv.getBigUint64(va + 8 * ai++, !0), !1),
              enc = new TextEncoder().encode(out);
            if (!buf || size <= 0) return BigInt.asUintN(64, -1n);
            const cap = count < 0n ? size - 1 : Math.min(Number(count), size - 1),
              n = Math.min(enc.length, cap);
            return (
              this.u8.set(enc.subarray(0, n), buf),
              (this.u8[buf + n] = 0),
              n < enc.length ? BigInt.asUintN(64, -1n) : BigInt(n)
            );
          } catch (err) {
            return ("" + String(err?.message ?? err).slice(0, 90), 0n);
          }
        }),
        (e[`${dll}!__C_specific_handler`] = () => 0n),
        (e[`${dll}!memset`] = (dst, val, size) => {
          const d = Number(dst),
            n = Number(size);
          (n < 0 || n > 16777216 || d < 0 || d + n > this.memLen) &&
            (globalThis.__memsetClampN !== void 0 && (globalThis.__memsetClampN = (globalThis.__memsetClampN ?? 0) + 1),
            (globalThis.__memsetClampN ?? 0) <= 2 &&
              (`${(d >>> 0).toString(16)}${Number(val)}${(n >>> 0).toString(16)}${this.memLen}`,
              String(new Error().stack)
                .split(
                  `
`,
                )
                .filter((l6) => l6.includes("wasm-function"))
                .slice(0, 8)
                .map((l7) => "  " + l7.trim().slice(0, 60))
                .join(" | ")),
            (globalThis.__memsetClampN = (globalThis.__memsetClampN ?? 0) + 1));
          const nC = Math.max(0, Math.min(n, 16777216)),
            dC = Math.max(0, Math.min(d, this.memLen));
          if (nC >= 65536 && dC < 78643200 && dC + nC > A_(67108864)) {
            const st3 = String(new Error().stack)
              .split(
                `
`,
              )
              .filter((l) => l.includes("wasm-function"))
              .slice(0, 8)
              .map((l) => l.trim().slice(0, 80));
            return (
              this.gdlog(
                `[memset->GDIMG] dst=0x${(dC >>> 0).toString(16)} val=${Number(val)} size=0x${(nC >>> 0).toString(16)} (DROPPED) | ${st3.slice(0, 3).join(" ; ")}`,
              ),
              dst
            );
          }
          if (nC > 0 && dC < 704643072 && dC + nC > 536870912) {
            const st5 = String(new Error().stack)
              .split(
                `
`,
              )
              .filter((l) => l.includes("wasm-function"))
              .slice(0, 6)
              .map((l) => l.trim().slice(0, 80));
            return (
              this.gdlog(
                `[memset->MAP] dst=0x${(dC >>> 0).toString(16)} val=${Number(val)} size=0x${(nC >>> 0).toString(16)} (DROPPED) | ${st5.slice(0, 3).join(" ; ")}`,
              ),
              dst
            );
          }
          if (nC > 0 && dC < 704643072 && dC + nC > 536870912) {
            const st5 = String(new Error().stack)
              .split(
                `
`,
              )
              .filter((l) => l.includes("wasm-function"))
              .slice(0, 6)
              .map((l) => l.trim().slice(0, 80));
            return (
              this.gdlog(
                `[memset->MAP] dst=0x${(dC >>> 0).toString(16)} val=${Number(val)} size=0x${(nC >>> 0).toString(16)} (DROPPED) | ${st5.slice(0, 3).join(" ; ")}`,
              ),
              dst
            );
          }
          const fillEnd = Math.min(dC + nC, this.memLen);
          return (fillEnd > dC && this.u8.fill(Number(val), dC, fillEnd), dst);
        }),
        (e[`${dll}!memcpy`] = (dst, src, size) => {
          const D = Number(dst),
            S = Number(src),
            N = Number(size);
          if (D < 704643072 && D + N > 536870912) {
            globalThis.__mapMemcpyN = (globalThis.__mapMemcpyN ?? 0) + 1;
            const logArr = globalThis.__mapMemcpyLog ?? (globalThis.__mapMemcpyLog = []);
            if (logArr.length < 5) {
              const st = String(new Error().stack)
                  .split(
                    `
`,
                  )
                  .filter((l) => l.includes("wasm-function"))
                  .slice(0, 12)
                  .map((l) => l.trim().slice(0, 90)),
                dvM = this.dv,
                slotVal = dvM.getBigUint64(74245192, !0).toString(16),
                procTok = dvM.getUint32(184549384, !0);
              let srcHex = "?",
                dstHex = "?";
              try {
                const u = this.u8;
                let t1 = "";
                for (let i = 0; i < 32; i++) t1 += u[S + i].toString(16).padStart(2, "0") + " ";
                srcHex = t1;
                let t2 = "";
                for (let i = 0; i < 16; i++) t2 += u[D + i].toString(16).padStart(2, "0") + " ";
                dstHex = t2;
              } catch {}
              (logArr.push({
                dst: "0x" + D.toString(16),
                src: "0x" + S.toString(16),
                size: "0x" + N.toString(16),
                mallocSlot: "0x" + slotVal,
                procTok1: procTok,
                heap: "0x" + this.heapPtr.toString(16),
                srcHex,
                dstHex,
                stack: st,
              }),
                this.gdlog(
                  `[memcpy->MAP] #${globalThis.__mapMemcpyN} dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} mallocSlot=0x${slotVal} procTok1=${procTok} heap=0x${this.heapPtr.toString(16)}`,
                ),
                this.gdlog(`[memcpy->MAP] src content: ${srcHex}`),
                this.gdlog(`[memcpy->MAP] dst content: ${dstHex}`));
            }
            return (this.repairStringOwner(S, D), dst);
          }
          const GLO = A_(67108864);
          if (D < 78643200 && D + N > GLO && N >= 65536) {
            const st2 = String(new Error().stack)
              .split(
                `
`,
              )
              .filter((l) => l.includes("wasm-function"))
              .slice(0, 8)
              .map((l) => l.trim().slice(0, 80));
            this.gdlog(
              `[memcpy->GDIMG] dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} (DROPPED) | ${st2.slice(0, 3).join(" ; ")}`,
            );
            try {
              const logArr2 = globalThis.__gdimgMemcpyLog ?? (globalThis.__gdimgMemcpyLog = []);
              logArr2.length < 5 &&
                logArr2.push({
                  dst: "0x" + D.toString(16),
                  src: "0x" + S.toString(16),
                  size: "0x" + N.toString(16),
                  stack: st2,
                });
            } catch {}
            return (this.repairStringOwner(S, D), dst);
          }
          if (N > 16777216) {
            const memB = this.memLen;
            if (D >= 65536 && D + N <= memB && S >= 0 && S + N <= memB) return (this.u8.copyWithin(D, S, S + N), dst);
            if ((this.repairStringOwner(S, D), D >= 65536 && D + N <= memB && S >= 0 && S + N <= memB))
              (this.u8.copyWithin(D, S, S + N),
                this.gdlog(
                  `[memcpy->HUGE] dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} → FULL in-bounds copy`,
                ));
            else if (D >= 65536 && D + 1048576 <= memB && S >= 0 && S + 4096 <= memB) {
              const avail = Math.min(N, 1048576);
              (this.u8.copyWithin(D, S, S + avail),
                this.gdlog(
                  `[memcpy->HUGE] dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} → CLAMPED to 0x${avail.toString(16)}`,
                ));
            } else
              this.gdlog(
                `[memcpy->HUGE] dst=0x${D.toString(16)} src=0x${S.toString(16)} size=0x${N.toString(16)} (DROPPED, wild span)`,
              );
            return dst;
          }
          return (this.u8.copyWithin(D, S, S + N), dst);
        }),
        (e[`${dll}!strlen`] = (ptr) => {
          const u = this.u8,
            p = Number(ptr),
            z = u.indexOf(0, p);
          return BigInt((z < 0 ? u.length : z) - p);
        }));
    }
    this.fileIO.shimRef = this;
    for (const dll of ["api-ms-win-crt-stdio-l1-1-0.dll", "ucrtbase.dll"])
      ((e[`${dll}!fopen`] = (p, m) => this.fileIO.fopen(p, m)),
        (e[`${dll}!_wfopen`] = (p, m) => this.fileIO.wfopen(p, m)),
        (e[`${dll}!fread`] = (p, s, c, h) => this.fileIO.fread(p, s, c, h)),
        (e[`${dll}!fseek`] = (h, o, w) =>
          this.fileIO.fseek(h, typeof o == "bigint" ? BigInt.asIntN(32, o) : Number(o) | 0, w)),
        (e[`${dll}!_fseeki64`] = (h, o, w) =>
          this.fileIO.fseeki64(h, typeof o == "bigint" ? BigInt.asIntN(64, o) : o, w)),
        (e[`${dll}!fgetpos`] = (h, pos) => {
          const t = this.fileIO.ftelli64(h);
          return t < 0n || !Number(pos) ? -1n : (this.dv.setBigInt64(Number(pos), t, !0), 0n);
        }),
        (e[`${dll}!fsetpos`] = (h, pos) =>
          Number(pos) ? this.fileIO.fseek(h, this.dv.getBigInt64(Number(pos), !0), 0) : -1n),
        (e[`${dll}!ftell`] = (h) => this.fileIO.ftell(h)),
        (e[`${dll}!_ftelli64`] = (h) => this.fileIO.ftelli64(h)),
        (e[`${dll}!fclose`] = (h) => this.fileIO.fclose(h)),
        (e[`${dll}!fflush`] = (h) => this.fileIO.fflush(h)),
        (e[`${dll}!fputc`] = (c, h) => this.fileIO.fputc(c, h)),
        (e[`${dll}!fgetc`] = (h) => this.fileIO.fgetc(h)),
        (e[`${dll}!ungetc`] = (c, h) => this.fileIO.ungetc(c, h)),
        (e[`${dll}!fgets`] = (p, nn, h) => this.fileIO.fgets(p, nn, h)),
        (e[`${dll}!fwrite`] = (p, s, c, h) => this.fileIO.fwrite(p, s, c, h)));
    ((e["kernel32.dll!FindClose"] = () => 1n),
      (e["kernel32.dll!GetCurrentDirectoryW"] = (n, buf) => {
        const dir = "C:\\Program Files (x86)\\Steam\\steamapps\\common\\Geometry Dash\\";
        for (let i = 0; i < dir.length; i++)
          ((this.u8[Number(buf) + i * 2] = dir.charCodeAt(i) & 255), (this.u8[Number(buf) + i * 2 + 1] = 0));
        return ((this.u16[Number(buf) / 2 + dir.length] = 0), BigInt(dir.length));
      }),
      (this.gles1.shimRef = this),
      (this.gles1.log = (s2) => console.log(s2)));
    const G = this.gles1;
    ((eG["opengl32.dll!glMatrixMode"] = (m) => G.glMatrixMode(m)),
      (eG["opengl32.dll!glLoadIdentity"] = () => G.glLoadIdentity()),
      (eG["opengl32.dll!glPushMatrix"] = () => G.glPushMatrix()),
      (eG["opengl32.dll!glPopMatrix"] = () => G.glPopMatrix()),
      (eG["opengl32.dll!glOrthof"] = (l, r, b, t, n, f) => G.glOrthof(l, r, b, t, n, f)),
      (eG["opengl32.dll!glOrtho"] = (l, r, b, t, n, f) => G.glOrthof(l, r, b, t, n, f)),
      (eG["opengl32.dll!glTranslatef"] = (x, y, z) => G.glTranslatef(x, y, z)),
      (eG["opengl32.dll!glScalef"] = (x, y, z) => G.glScalef(x, y, z)),
      (eG["opengl32.dll!glRotatef"] = (a, x, y, z) => G.glRotatef(a, x, y, z)),
      (eG["opengl32.dll!glGenTextures"] = (nn, p) => G.glGenTextures(nn, p)),
      (eG["opengl32.dll!glDeleteTextures"] = () => {}),
      (eG["opengl32.dll!glBindTexture"] = (t) => G.glBindTexture(t)));
    const GLES1_RASTER = typeof process < "u" && !!process.env?.GDW_GLES1;
    ((eG["opengl32.dll!glTexImage2D"] = (t, lv, inf, w) => {
      const h = Number(this.stackArg(4)),
        bd = Number(this.stackArg(5)),
        fm = Number(this.stackArg(6)),
        ty = Number(this.stackArg(7)),
        d = this.stackArg(8);
      GLES1_RASTER
        ? G.glTexImage2D(Number(t), Number(lv), Number(inf), Number(w), h, bd, fm, ty, d)
        : G.texs.set(G.boundTex, { w: Number(w), h, px: new Uint8Array(0) });
    }),
      (eG["opengl32.dll!glTexParameteri"] = () => {}),
      (eG["opengl32.dll!glPixelStorei"] = () => {}),
      (eG["opengl32.dll!glEnable"] = (cap) => {
        (cap === 3553 && (G.texture2D = !0), cap === 3042 && (G.scissorTest = !0), cap === 3041 && (G.blend = !0));
      }),
      (eG["opengl32.dll!glDisable"] = (cap) => {
        (cap === 3553 && (G.texture2D = !1), cap === 3042 && (G.scissorTest = !1), cap === 3041 && (G.blend = !1));
      }),
      (eG["opengl32.dll!glBlendFunc"] = () => {}),
      (eG["opengl32.dll!glDrawArrays"] = (m, f, c) => {
        GLES1_RASTER && G.glDrawArrays(m, f, c);
      }),
      (eG["opengl32.dll!glDrawElements"] = (m, c, t, i) => {
        GLES1_RASTER && G.glDrawElements(m, c, t, BigInt(i));
      }),
      (eG["opengl32.dll!glVertexPointer"] = (sz, ty, st, p) => {
        G.vertPtr = { ptr: p, size: sz, stride: st };
      }),
      (eG["opengl32.dll!glTexCoordPointer"] = (sz, ty, st, p) => {
        G.texPtr = { ptr: p, size: sz, stride: st };
      }),
      (eG["opengl32.dll!glColorPointer"] = (sz, ty, st, p) => {
        G.colPtr = { ptr: p, size: sz, stride: st, type: ty === 5121 ? "ub" : "f" };
      }),
      (eG["opengl32.dll!glColor4f"] = (r, g, b, a) => G.glColor4f(r, g, b, a)),
      (eG["opengl32.dll!glColor4ub"] = (r, g, b, a) => G.glColor4f(r / 255, g / 255, b / 255, a / 255)),
      (eG["opengl32.dll!glClear"] = (m) => {
        GLES1_RASTER && G.glClear(m);
      }),
      (eG["opengl32.dll!glClearColor"] = (r, g, b, a) => G.glClearColor(r, g, b, a)),
      (eG["opengl32.dll!glViewport"] = (x, y, w, h) => G.glViewport(x, y, w, h)),
      (eG["opengl32.dll!glScissor"] = (x, y, w, h) => G.glScissor(x, y, w, h)),
      (eG["opengl32.dll!glGetError"] = () => 0n),
      (eG["opengl32.dll!glDepthMask"] = () => {}),
      (eG["opengl32.dll!glDepthFunc"] = () => {}),
      (eG["opengl32.dll!glStencilFunc"] = () => {}),
      (eG["opengl32.dll!glStencilOp"] = () => {}),
      (eG["opengl32.dll!glStencilMask"] = () => {}),
      (eG["opengl32.dll!glClearStencil"] = () => {}),
      (eG["opengl32.dll!glClearDepthf"] = () => {}),
      (eG["opengl32.dll!glHint"] = () => {}),
      (eG["opengl32.dll!glLineWidth"] = () => {}),
      (eG["opengl32.dll!glShadeModel"] = () => {}),
      (eG["opengl32.dll!glAlphaFunc"] = () => {}),
      (eG["opengl32.dll!glIsEnabled"] = () => 0n),
      (eG["opengl32.dll!glGetBooleanv"] = () => {}));
    const glInts = {
      3379: [8192],
      34024: [8192],
      3386: [8192, 8192],
      34921: [16],
      34018: [8],
      34930: [16],
      35661: [32],
      35660: [16],
      36347: [256],
      35658: [1024],
      36349: [224],
      35657: [896],
      36348: [15],
      35659: [60],
      34466: [0],
      36345: [0],
      3317: [4],
      3333: [4],
      3415: [8],
      3414: [24],
      3410: [8],
      3411: [8],
      3412: [8],
      3413: [8],
      36183: [4],
      33307: [2],
      33308: [1],
    };
    ((eG["opengl32.dll!glGetIntegerv"] = (p, v) => {
      const ptr = Number(v);
      if (!ptr) return;
      const pn = Number(p) >>> 0;
      let vals = glInts[pn];
      ((pn === 2978 || pn === 3088) && (vals = [0, 0, G.W, G.H]),
        (this.i32[ptr / 4] = 0),
        vals &&
          vals.forEach((x, i) => {
            this.i32[ptr / 4 + i] = x;
          }));
    }),
      (eG["opengl32.dll!glGetFloatv"] = (p, v) => {
        const ptr = Number(v);
        if (!ptr) return;
        const pn = Number(p) >>> 0,
          vals = pn === 34047 ? [16] : pn === 33902 ? [1, 1] : pn === 33901 ? [1, 64] : glInts[pn],
          dv = this.dv;
        (dv.setFloat32(ptr, 0, !0), vals && vals.forEach((x, i) => dv.setFloat32(ptr + i * 4, x, !0)));
      }),
      (eG["opengl32.dll!glReadPixels"] = (x, y, w, h, f, t, d) => {
        for (let yy = 0; yy < h; yy++)
          for (let xx = 0; xx < w * 4; xx++)
            this.u8[Number(d) + yy * w * 4 + xx] = G.fb[((y + yy) * G.W + x) * 4 + xx] ?? 0;
      }));
    for (const dll of ["libcocos2d.dll", "libextensions.dll", "glew32.dll", "fmod.dll", "steam_api64.dll"])
      e[`${dll}!__placeholder__`] = () => 0n;
    {
      const httpSync = (req) => {
          const g = globalThis;
          if (typeof process < "u" && process.env?.GDW_NONET) return null;
          if (g.__gdHttpSync) return g.__gdHttpSync(req);
          if (typeof XMLHttpRequest < "u") {
            const x = new XMLHttpRequest();
            (x.open("POST", (globalThis.__gdRelay ?? "") + "/gdhttp?u=" + encodeURIComponent(req.url), !1),
              x.setRequestHeader("X-GD-Method", req.method),
              x.setRequestHeader("X-GD-Headers", JSON.stringify(req.headers)),
              (x.responseType = "arraybuffer"));
            try {
              x.send(req.body ? req.body.slice() : null);
            } catch {
              return null;
            }
            return x.status !== 200
              ? null
              : {
                  status: Number(x.getResponseHeader("X-GD-Status") ?? 0),
                  body: new Uint8Array(x.response),
                  headers: (() => {
                    try {
                      return decodeURIComponent(x.getResponseHeader("X-GD-RawHeaders") ?? "");
                    } catch {
                      return "";
                    }
                  })(),
                };
          }
          const cp = typeof process < "u" ? process.getBuiltinModule?.("node:child_process") : null;
          if (!cp) return null;
          const script = `let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{const q=JSON.parse(d);const u=new URL(q.url);
const h={};for(const [k,v] of q.headers)h[k]=v;const b=q.body?Buffer.from(q.body,"base64"):null;if(b)h["Content-Length"]=b.length;
const r=require(u.protocol==="https:"?"https":"http").request(u,{method:q.method,headers:h,timeout:20000},s=>{const o=[];s.on("data",c=>o.push(c)).on("end",()=>{
process.stdout.write(JSON.stringify({status:s.statusCode,headers:s.rawHeaders.join("\\n"),body:Buffer.concat(o).toString("base64")}))})});
r.on("error",e=>{process.stdout.write(JSON.stringify({error:String(e)}))});r.on("timeout",()=>r.destroy(new Error("timeout")));if(b)r.write(b);r.end()})`,
            input = JSON.stringify({ ...req, body: req.body ? Buffer.from(req.body).toString("base64") : null }),
            out = cp.spawnSync(process.execPath, ["-e", script], { input, maxBuffer: 256 << 20, timeout: 3e4 });
          try {
            const j = JSON.parse(String(out.stdout));
            return j.error
              ? (`${req.url}${j.error}`, null)
              : { status: j.status, body: new Uint8Array(Buffer.from(j.body, "base64")), headers: j.headers };
          } catch {
            return null;
          }
        },
        handles = new Map(),
        copied = new Map(),
        lastStatus = new Map();
      let scratch = 0;
      const SCR = 16384,
        L = "libcurl.dll!";
      ((e[L + "curl_global_init"] = () => 0n),
        (e[L + "curl_global_cleanup"] = () => 0n),
        (e[L + "curl_easy_init"] = () => {
          const h = this.alloc(64);
          return (handles.set(h, new Map()), BigInt(h));
        }),
        (e[L + "curl_easy_cleanup"] = (h) => (
          handles.delete(Number(h)),
          copied.delete(Number(h)),
          lastStatus.delete(Number(h)),
          0n
        )),
        (e[L + "curl_easy_reset"] = (h) => (handles.set(Number(h), new Map()), copied.delete(Number(h)), 0n)),
        (e[L + "curl_easy_setopt"] = (h, opt, val) => {
          const o = handles.get(Number(h));
          if (!o) return 2n;
          const k = Number(opt),
            v = Number(val);
          if ((o.set(k, v), k === 10165)) {
            const len =
              o.has(60) && o.get(60) >= 0
                ? o.get(60)
                : (() => {
                    let n = 0;
                    for (; this.u8[v + n];) n++;
                    return n;
                  })();
            copied.set(Number(h), this.u8.slice(v, v + len));
          }
          return (k === 10015 && copied.delete(Number(h)), 0n);
        }),
        (e[L + "curl_easy_perform"] = (h) => {
          const hn = Number(h),
            o = handles.get(hn);
          if (!o) return 2n;
          const url = o.get(10002) ? this.readStr(o.get(10002), 8192) : "";
          let body = copied.get(hn) ?? null;
          if (!body && o.get(10015)) {
            const p = o.get(10015),
              sz =
                o.has(60) && (o.get(60) | 0) >= 0
                  ? o.get(60) | 0
                  : (() => {
                      let n = 0;
                      for (; this.u8[p + n];) n++;
                      return n;
                    })();
            body = this.u8.slice(p, p + sz);
          }
          let method = body || o.get(47) ? "POST" : "GET";
          (o.get(80) && (method = "GET"),
            o.get(44) && (method = "HEAD"),
            o.get(10036) && (method = this.readStr(o.get(10036), 64)));
          const headers = [];
          for (let n = o.get(10023) ?? 0, guard = 0; n && guard < 256; guard++) {
            const line = this.readStr(Number(this.dv.getBigUint64(n, !0)), 4096),
              i = line.indexOf(":");
            (i > 0 &&
              !/^user-agent$/i.test(line.slice(0, i).trim()) &&
              headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]),
              (n = Number(this.dv.getBigUint64(n + 8, !0))));
          }
          (body &&
            !headers.some(([k0]) => /^content-type$/i.test(k0)) &&
            headers.push(["Content-Type", "application/x-www-form-urlencoded"]),
            headers.some(([k0]) => /^accept$/i.test(k0)) || headers.push(["Accept", "*/*"]));
          const t0 = Date.now(),
            TA = this.threadApi,
            HA = globalThis.__gdHttpAsync;
          let res = null;
          if (HA && TA && TA.inThread() && /^https?:\/\//i.test(url)) {
            const r = HA({ method, url, headers, body });
            if (r === void 0) throw TA.YIELD;
            res = r;
          } else res = /^https?:\/\//i.test(url) ? httpSync({ method, url, headers, body }) : null;
          !res &&
            method === "GET" &&
            /^https?:\/\//i.test(url) &&
            !(typeof process < "u" && process.env?.GDW_NONET) &&
            (res = httpSync({ method, url, headers, body }));
          const errBuf = o.get(10010) ?? 0;
          if (!res) {
            if ((`${method}${url}`, Date.now() - t0, errBuf)) {
              const t = new TextEncoder().encode("Could not connect (web build)");
              (this.u8.set(t, errBuf), (this.u8[errBuf + t.length] = 0));
            }
            return (lastStatus.set(hn, 0), 7n);
          }
          if (
            (lastStatus.set(hn, res.status),
            `${method}${url}${res.status}${res.body.length}`,
            Date.now() - t0,
            typeof process < "u" && process.env?.GDW_CURLLOG)
          ) {
            const txt = (b, n) => (b ? String.fromCharCode.apply(null, Array.from(b.subarray(0, n))) : "");
            (`${txt(body, 400)}`, `${JSON.stringify(txt(res.body, 200))}`);
          }
          if (!this.callGuest) return 0n;
          scratch || (scratch = this.alloc(SCR + 16));
          const feed = (fn, ud, data) => {
            for (let off = 0; off < data.length; off += SCR) {
              const part = data.subarray(off, Math.min(data.length, off + SCR));
              if (
                (this.u8.set(part, scratch),
                Number(
                  BigInt.asUintN(
                    64,
                    BigInt(this.callGuest(BigInt(fn), BigInt(scratch), 1n, BigInt(part.length), BigInt(ud))),
                  ),
                ) !== part.length)
              )
                return !1;
            }
            return !0;
          };
          if (o.get(20079) && res.headers) {
            const raw = res.headers.split(`
`),
              lines = [
                `HTTP/1.1 ${res.status}\r
`,
              ];
            for (let i = 0; i + 1 < raw.length; i += 2)
              lines.push(`${raw[i]}: ${raw[i + 1]}\r
`);
            lines.push(`\r
`);
            for (const ln of lines)
              if (!feed(o.get(20079), o.get(10029) ?? 0, new TextEncoder().encode(ln))) return 23n;
          }
          return o.get(20011) && res.body.length && !feed(o.get(20011), o.get(10001) ?? 0, res.body) ? 23n : 0n;
        }),
        (e[L + "curl_easy_getinfo"] = (h, info, p) => {
          const i = Number(info),
            q = Number(p);
          if (!q) return 0n;
          const type = i & 15728640;
          return (
            i === 2097154
              ? (this.u32[q / 4] = lastStatus.get(Number(h)) ?? 0)
              : type === 3145728
                ? this.dv.setFloat64(q, 0, !0)
                : type === 2097152
                  ? (this.u32[q / 4] = 0)
                  : this.writeQ(q, 0n),
            0n
          );
        }));
    }
    {
      const T = this.threadApi,
        classes = new Map(),
        wins = new Map();
      let nextHwnd = 256;
      const clsName = (p, wide) => {
        const n = Number(p);
        return n < 65536 ? "#" + n : wide ? this.readStrW(n) : this.readStr(n);
      };
      ((e["user32.dll!RegisterClassA"] = (wc) => {
        const p = Number(wc);
        if (p) {
          const name = clsName(this.readQ(p + 64), !1);
          (classes.set(name, this.readQ(p + 8)), `${name}${this.readQ(p + 8).toString(16)}`);
        }
        return 0xc0dfn;
      }),
        (e["user32.dll!RegisterClassW"] = (wc) => {
          const p = Number(wc);
          return (p && classes.set(clsName(this.readQ(p + 64), !0), this.readQ(p + 8)), 0xc0e0n);
        }),
        (e["user32.dll!CreateWindowExA"] = (_ex, cls) => {
          const h = nextHwnd++,
            name = clsName(cls, !1);
          return (
            wins.set(h, { proc: classes.get(name) ?? 0n, longs: new Map(), cls: name }),
            `${name}${h.toString(16)}`,
            BigInt(h)
          );
        }));
      const setLong = (h, idx, v) => {
          Number(BigInt.asIntN(32, BigInt(idx))) === -16 &&
            globalThis.__gdWin?.({ style: Number(BigInt(v) & 0xffffffffn) });
          const w = wins.get(Number(h));
          if (!w) {
            const i = Number(BigInt.asIntN(32, BigInt(idx)));
            if (Number(h) !== 1 || (i !== -4 && i !== -21)) return 0n;
            const ml = (this.mainLongs ??= new Map());
            if (i === -4) {
              const old = this.wndProc;
              return ((this.wndProc = BigInt(v)), old);
            }
            const old = ml.get(i) ?? 0n;
            return (ml.set(i, BigInt(v)), old);
          }
          const i = Number(BigInt.asIntN(32, BigInt(idx))),
            old = w.longs.get(i) ?? (i === -4 ? w.proc : 0n);
          return (w.longs.set(i, BigInt(v)), i === -4 && (w.proc = BigInt(v)), old);
        },
        getLong = (h, idx) => {
          const w = wins.get(Number(h));
          if (!w) {
            const i = Number(BigInt.asIntN(32, BigInt(idx)));
            return Number(h) !== 1 ? 0n : i === -4 ? this.wndProc : i === -21 ? (this.mainLongs?.get(-21) ?? 0n) : 0n;
          }
          const i = Number(BigInt.asIntN(32, BigInt(idx)));
          return i === -4 ? w.proc : (w.longs.get(i) ?? 0n);
        };
      for (const n of ["SetWindowLongPtrA", "SetWindowLongPtrW", "SetWindowLongA", "SetWindowLongW"])
        e[`user32.dll!${n}`] = setLong;
      const findWin = (wide) => (cls) => {
        const name = Number(cls) ? clsName(cls, wide) : null;
        for (const [h, w] of wins) if (name === null || w.cls === name) return BigInt(h);
        return name === "GLFW30" ? 1n : 0n;
      };
      ((e["user32.dll!FindWindowW"] = findWin(!0)),
        (e["user32.dll!FindWindowA"] = findWin(!1)),
        (e["user32.dll!FindWindowExW"] = (_p, _a, cls) => findWin(!0)(cls)));
      for (const n of ["CallWindowProcW", "CallWindowProcA"])
        e[`user32.dll!${n}`] = (proc, h, msg, wp) =>
          !BigInt(proc) || !this.callGuest
            ? 0n
            : BigInt(this.callGuest(BigInt(proc), BigInt(h), BigInt(msg), BigInt(wp), this.stackArg(4)) ?? 0n);
      for (const n of ["GetWindowLongPtrA", "GetWindowLongPtrW", "GetWindowLongA", "GetWindowLongW"])
        e[`user32.dll!${n}`] = getLong;
      ((e["user32.dll!RegisterRawInputDevices"] = (arr, n) => {
        for (let k = 0; k < Number(n); k++) {
          const p = Number(arr) + k * 16,
            page = this.u8[p] | (this.u8[p + 1] << 8),
            use = this.u8[p + 2] | (this.u8[p + 3] << 8),
            tgt = Number(this.readQ(p + 8));
          (`${page}${use}${tgt.toString(16)}`, tgt && (this.rawInputHwnd = tgt));
        }
        return 1n;
      }),
        (e["user32.dll!RegisterPowerSettingNotification"] = () => 0x7777n),
        (e["user32.dll!UnregisterPowerSettingNotification"] = () => 1n),
        (e["kernel32.dll!SetThreadPriority"] = () => 1n),
        (e["user32.dll!GetRawInputData"] = (_h, cmd, data, sizeP) => {
          const r = this.rawPending,
            sz = r ? r.length : 0,
            sp = Number(sizeP);
          if (!Number(data)) return (sp && (this.u32[sp / 4] = sz), 0n);
          if (!r) return BigInt(4294967295);
          const n = Number(cmd) === 268435461 ? 24 : sz;
          return (this.u8.set(r.subarray(0, n), Number(data)), BigInt(n));
        }));
      const msArg = {
          "kernel32.dll!Sleep": 0,
          "kernel32.dll!SleepEx": 0,
          "kernel32.dll!SleepConditionVariableSRW": 2,
          "kernel32.dll!SleepConditionVariableCS": 2,
        },
        yieldIn = (k) => {
          const o = e[k],
            mi = msArg[k];
          e[k] = (...a) => {
            if (T?.inThread())
              throw (
                /GetMessage/.test(k) && T.park(),
                mi !== void 0 && T.sleepFor(Number(a[mi]) >>> 0, mi === 2 ? Number(a[0]) >>> 0 : void 0),
                T.YIELD
              );
            return T?.deferred() && !/GetMessage/.test(k) && (T.runThreads(), /SleepConditionVariable/.test(k))
              ? 1n
              : o
                ? o(...a)
                : 0n;
          };
        };
      for (const k of [
        "user32.dll!GetMessageA",
        "user32.dll!GetMessageW",
        "kernel32.dll!Sleep",
        "kernel32.dll!SleepEx",
        "kernel32.dll!WaitForSingleObject",
        "kernel32.dll!WaitForSingleObjectEx",
        "kernel32.dll!WaitForMultipleObjects",
        "kernel32.dll!SleepConditionVariableSRW",
        "kernel32.dll!SleepConditionVariableCS",
        "user32.dll!MsgWaitForMultipleObjects",
      ])
        yieldIn(k);
      this.deliverRaw = (pkt) => {
        const h = this.rawInputHwnd,
          w = wins.get(h);
        if (!w || !w.proc || !this.callGuest) {
          `${h.toString(16)}${w?.proc}`;
          return;
        }
        this.rawPending = pkt;
        try {
          this.callGuest(w.proc, BigInt(h), 0xffn, 0n, 0x9999n);
        } finally {
          this.rawPending = null;
        }
      };
    }
    if (!(typeof process < "u" && process.env?.GDW_ZLIBJS === "0")) {
      const Z = new Map(),
        load = (p, s0) => {
          const dv = this.dv,
            u8 = this.u8;
          ((s0.input = u8),
            (s0.output = u8),
            (s0.next_in = Number(dv.getBigUint64(p, !0))),
            (s0.avail_in = dv.getUint32(p + 8, !0)),
            (s0.next_out = Number(dv.getBigUint64(p + 16, !0))),
            (s0.avail_out = dv.getUint32(p + 24, !0)));
        },
        store = (p, s0, io = !0) => {
          const dv = this.dv;
          (io && (dv.setBigUint64(p, BigInt(s0.next_in), !0), dv.setUint32(p + 8, s0.avail_in >>> 0, !0)),
            dv.setUint32(p + 12, s0.total_in >>> 0, !0),
            io && (dv.setBigUint64(p + 16, BigInt(s0.next_out), !0), dv.setUint32(p + 24, s0.avail_out >>> 0, !0)),
            dv.setUint32(p + 28, s0.total_out >>> 0, !0),
            dv.setBigUint64(p + 32, 0n, !0),
            dv.setBigUint64(p + 40, Z.has(p) ? BigInt(p) : 0n, !0),
            dv.setUint32(p + 72, (s0.data_type ?? 0) >>> 0, !0),
            dv.setUint32(p + 76, (s0.adler ?? 0) >>> 0, !0));
        },
        init2 = (strm, wb) => {
          const p = Number(strm);
          if (!p) return BigInt.asUintN(64, -2n);
          const s0 = new ZStream();
          Z.set(p, s0);
          const r = zlibInflate.inflateInit2(s0, wb | 0);
          return r !== 0
            ? (Z.delete(p), BigInt.asUintN(64, BigInt(r)))
            : ((s0.input = this.u8), (s0.output = this.u8), store(p, s0, !1), 0n);
        };
      for (const dll of ["zlib1.dll", "ZLIB1.dll", "zlib1.DLL"]) {
        ((e[`${dll}!inflateInit2_`] = (strm, wb) => init2(strm, Number(BigInt.asIntN(32, BigInt(wb))))),
          (e[`${dll}!inflateInit_`] = (strm) => init2(strm, 15)),
          (e[`${dll}!inflate`] = (strm, flush) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            load(p, s0);
            const r = zlibInflate.inflate(s0, Number(flush) | 0);
            return (store(p, s0), BigInt.asUintN(64, BigInt(r)));
          }),
          (e[`${dll}!inflateEnd`] = (strm) => {
            const p = Number(strm),
              s0 = Z.get(p);
            return s0
              ? (zlibInflate.inflateEnd(s0), Z.delete(p), this.dv.setBigUint64(p + 40, 0n, !0), 0n)
              : BigInt.asUintN(64, -2n);
          }),
          (e[`${dll}!inflateReset`] = (strm) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            const r = zlibInflate.inflateReset(s0);
            return (store(p, s0, !1), BigInt.asUintN(64, BigInt(r)));
          }),
          (e[`${dll}!inflateReset2`] = (strm, wb) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            const r = zlibInflate.inflateReset2(s0, Number(BigInt.asIntN(32, BigInt(wb))));
            return (store(p, s0, !1), BigInt.asUintN(64, BigInt(r)));
          }));
        const lvlOverride = (() => {
            const v = (typeof process < "u" && process.env?.GDW_DEFLATE_LEVEL) ?? globalThis.__gdDeflateLevel,
              n = Number(v);
            return v !== void 0 && v !== "" && n >= 0 && n <= 9 ? n : -2;
          })(),
          dInit = (strm, level, method, wb, memLevel, strategy) => {
            const p = Number(strm);
            if (!p) return BigInt.asUintN(64, -2n);
            const s0 = new ZStream();
            Z.set(p, s0);
            const lv = lvlOverride !== -2 ? lvlOverride : level,
              r = zlibDeflate.deflateInit2(
                s0,
                lv,
                method || 8,
                wb,
                memLevel > 0 && memLevel <= 9 ? memLevel : 8,
                strategy | 0,
              );
            return r !== 0
              ? (Z.delete(p), BigInt.asUintN(64, BigInt(r)))
              : ((s0.input = this.u8), (s0.output = this.u8), store(p, s0, !1), 0n);
          },
          i32 = (v) => Number(BigInt.asIntN(32, BigInt(v ?? 0)));
        ((e[`${dll}!deflateInit2_`] = (strm, level, method, wb) =>
          dInit(strm, i32(level), i32(method), i32(wb), i32(this.stackArg(4)), i32(this.stackArg(5)))),
          (e[`${dll}!deflateInit_`] = (strm, level) => dInit(strm, i32(level), 8, 15, 8, 0)),
          (e[`${dll}!deflate`] = (strm, flush) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            load(p, s0);
            const r = zlibDeflate.deflate(s0, Number(flush) | 0);
            return (store(p, s0), BigInt.asUintN(64, BigInt(r)));
          }),
          (e[`${dll}!deflateEnd`] = (strm) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            const r = zlibDeflate.deflateEnd(s0);
            return (Z.delete(p), this.dv.setBigUint64(p + 40, 0n, !0), BigInt.asUintN(64, BigInt(r === -3 ? -3 : 0)));
          }),
          (e[`${dll}!deflateReset`] = (strm) => {
            const p = Number(strm),
              s0 = Z.get(p);
            if (!s0) return BigInt.asUintN(64, -2n);
            const r = zlibDeflate.deflateReset(s0);
            return (store(p, s0, !1), BigInt.asUintN(64, BigInt(r)));
          }),
          (e[`${dll}!deflateBound`] = (_strm, len) => {
            const n = Number(len);
            return BigInt(n + (n >>> 12) + (n >>> 14) + (n >>> 25) + 13 + 18);
          }));
      }
    }
    return (
      (e["opengl32.dll!wglGetProcAddress"] = (name) => e["kernel32.dll!GetProcAddress"](0n, name)),
      installGDI(e, {
        dv: () => this.dv,
        u8: () => this.u8,
        alloc: (n) => Number(this.alloc(n)),
        stackArg: (i) => this.stackArg(i),
        readFile: (p) => {
          const h = getHostFS(),
            k = h?.resolve(p);
          return k ? h.read(k) : null;
        },
        log: (m) => console.log(m),
      }),
      this.installWin32x(e),
      { e }
    );
  }
  rspGlobal = null;
  cStack = null;
  wndProc = 0n;
  inputQueue = [];
  cursorX = 0;
  cursorY = 0;
  queueInput(msg, wParam, x, y) {
    ((this.lastInputAt = performance.now()),
      this.inputQueue.push({ msg, wParam, lParam: (((y & 65535) << 16) | (x & 65535)) >>> 0 }));
  }
  queueClick(x, y) {
    (this.queueInput(512, 0, x, y), this.queueInput(513, 1, x, y));
  }
  queueRelease(x, y) {
    this.queueInput(514, 0, x, y);
  }
  rawInputHwnd = 0;
  rawPending = null;
  deliverRaw = () => {};
  rawMouse(buttonFlags, dx = 0, dy = 0) {
    const b = new Uint8Array(48),
      dv = new DataView(b.buffer);
    return (
      dv.setUint32(0, 0, !0),
      dv.setUint32(4, 48, !0),
      dv.setBigUint64(8, 0x4d0001n, !0),
      dv.setUint16(28, buttonFlags, !0),
      dv.setInt32(36, dx, !0),
      dv.setInt32(40, dy, !0),
      b
    );
  }
  noteKey(vk, down) {
    const ks = (this.keyState ??= new Uint8Array(256)),
      l = (this.keyLatched ??= new Uint8Array(256)),
      set = (k) => {
        down ? (ks[k] & 128 || ((ks[k] ^= 1), (l[k] = 1)), (ks[k] |= 128)) : (ks[k] &= 1);
      },
      v = vk & 255;
    set(v);
    const generic = { 16: 160, 17: 162, 18: 164, 160: 16, 161: 16, 162: 17, 163: 17, 164: 18, 165: 18 }[v];
    (generic !== void 0 && set(generic), (this.lastInputAt = performance.now()));
  }
  rawKey(vk, down, scan = 0) {
    this.noteKey(vk, down);
    const b = new Uint8Array(40),
      dv = new DataView(b.buffer);
    return (
      dv.setUint32(0, 1, !0),
      dv.setUint32(4, 40, !0),
      dv.setBigUint64(8, 0x4b0001n, !0),
      dv.setUint16(24, scan, !0),
      dv.setUint16(26, down ? 0 : 1, !0),
      dv.setUint16(30, vk, !0),
      dv.setUint32(32, down ? 256 : 257, !0),
      b
    );
  }
  rawClickDown(x, y) {
    ((this.cursorX = x), (this.cursorY = y), this.noteKey(1, !0), this.deliverRaw(this.rawMouse(1)));
  }
  rawClickUp(x, y) {
    ((this.cursorX = x), (this.cursorY = y), this.noteKey(1, !1), this.deliverRaw(this.rawMouse(2)));
  }
  callGuest = null;
  lastError = 0;
  stackArg(i) {
    if (!this.rspGlobal) return 0n;
    const a = Number(BigInt.asUintN(32, this.rspGlobal.value)) + 8 + 8 * i;
    return a <= 0 || a + 8 > this.memLen ? 0n : this.dv.getBigUint64(a, !0);
  }
  fmodGeneric(name) {
    const m = name.match(/@@([QS])E?[AB]A\?AW4FMOD_RESULT@@(.*)@Z$/);
    if (!m) return () => 0n;
    const hasThis = m[1] === "Q",
      params = [],
      backrefs = [];
    let s = m[2],
      i = 0;
    const readName = () => {
        const e = s.indexOf("@@", i);
        i = e < 0 ? s.length : e + 2;
      },
      parseType = () => {
        const c = s[i++];
        if (c === void 0) return { kind: null, multi: !1 };
        if (c >= "0" && c <= "9") {
          const b = backrefs[Number(c)];
          return { kind: b ? b.out : null, multi: !1 };
        }
        if (c === "P" || c === "Q") {
          s[i] === "E" && i++;
          const cv = s[i++],
            pt = s[i];
          let kind = null;
          if (pt === "P") (parseType(), (kind = "handle"));
          else if (pt === "$") {
            for (; i < s.length && s.slice(i, i + 2) !== "@Z";) i++;
            i += 2;
          } else {
            const inner = parseType();
            kind =
              pt === "M"
                ? "f32"
                : pt === "_"
                  ? s[i - 1] === "N"
                    ? "bool"
                    : "i64"
                  : pt === "H" || pt === "I" || pt === "W" || pt === "J" || pt === "K"
                    ? "i32"
                    : null;
          }
          return { kind: cv === "A" ? kind : null, multi: !0 };
        }
        if (c === "_") return (i++, { kind: null, multi: !0 });
        if (c === "W") return (i++, readName(), { kind: null, multi: !0 });
        if (c === "V" || c === "U") return (readName(), { kind: null, multi: !0 });
        if (c === "$") {
          for (; i < s.length && s.slice(i, i + 2) !== "@Z";) i++;
          return ((i += 2), { kind: null, multi: !0 });
        }
        return { kind: null, multi: !1 };
      };
    if (s !== "X")
      for (; i < s.length;) {
        const t = parseType(),
          p = { out: t.kind };
        (params.push(p), t.multi && backrefs.length < 10 && backrefs.push(p));
      }
    const fn = name.slice(name.indexOf("!") + 2, name.indexOf("@")),
      intDefaults = {
        getVersion: [131839],
        getSoftwareFormat: [48e3, 3, 0],
        getDSPBufferSize: [1024, 4],
        getStreamBufferSize: [16384, 2],
        getNumDrivers: [1],
        getDriver: [0],
        getChannelsPlaying: [0, 0],
      };
    return (...a) => {
      const arg = (k2) => (k2 < 4 ? (a[k2] ?? 0n) : this.stackArg(k2));
      let k = hasThis ? 1 : 0,
        nInt = 0;
      for (const p of params) {
        const ptr = Number(arg(k++));
        if (!p.out || ptr < 65536 || ptr + 8 > this.memLen) continue;
        const dv = this.dv;
        p.out === "handle"
          ? dv.setBigUint64(ptr, BigInt(this.alloc(256)), !0)
          : p.out === "i32"
            ? dv.setInt32(ptr, intDefaults[fn]?.[nInt++] ?? 0, !0)
            : p.out === "i64"
              ? dv.setBigUint64(ptr, 0n, !0)
              : p.out === "f32"
                ? dv.setFloat32(ptr, /volume|pitch|frequency/i.test(fn) ? 1 : 0, !0)
                : p.out === "bool" && dv.setUint8(ptr, 0);
      }
      return 0n;
    };
  }
  formatPrintf(f, next, wideFn) {
    const readA = (p, max) => {
        let s = "";
        for (let k = 0; k < max; k++) {
          const c = this.u8[p + k];
          if (!c) break;
          s += String.fromCharCode(c);
        }
        return s;
      },
      readW = (p, max) => {
        let s = "";
        for (let k = 0; k < max; k++) {
          const c = this.u8[p + k * 2] | (this.u8[p + k * 2 + 1] << 8);
          if (!c) break;
          s += String.fromCharCode(c);
        }
        return s;
      },
      asF64 = (b) => {
        const x = new BigUint64Array(1);
        return ((x[0] = BigInt.asUintN(64, b)), new Float64Array(x.buffer)[0]);
      },
      expFix = (s) => s.replace(/e([+-])(\d)$/, "e$10$2");
    let out = "";
    for (let i = 0; i < f.length; i++) {
      const c0 = f[i];
      if (c0 !== "%") {
        out += c0;
        continue;
      }
      let j = i + 1,
        fl = "";
      for (; j < f.length && "-+ #0".includes(f[j]);) fl += f[j++];
      let width = -1,
        prec = -1;
      if (f[j] === "*")
        ((width = Number(BigInt.asIntN(32, next()))), j++, width < 0 && ((fl += "-"), (width = -width)));
      else {
        let w = "";
        for (; j < f.length && f[j] >= "0" && f[j] <= "9";) w += f[j++];
        w && (width = Number(w));
      }
      if (f[j] === ".")
        if ((j++, f[j] === "*")) ((prec = Number(BigInt.asIntN(32, next()))), j++);
        else {
          let p = "";
          for (; j < f.length && f[j] >= "0" && f[j] <= "9";) p += f[j++];
          prec = p ? Number(p) : 0;
        }
      let len = "";
      const lm = f.slice(j).match(/^(hh|h|ll|l|L|I64|I32|I|z|j|t|w)/);
      lm && ((len = lm[1]), (j += len.length));
      const conv = f[j] ?? "";
      i = j;
      const left = fl.includes("-"),
        zero = fl.includes("0") && !left,
        plus = fl.includes("+"),
        space = fl.includes(" "),
        alt = fl.includes("#");
      width > 65536 &&
        ((globalThis.__wideN = (globalThis.__wideN ?? 0) + 1) <= 3 && `${width}${f.slice(0, 60)}`, (width = 65536));
      const pad = (body, sign, numeric) => {
          const total = sign.length + body.length;
          return width <= total
            ? sign + body
            : left
              ? sign + body + " ".repeat(width - total)
              : zero && numeric
                ? sign + "0".repeat(width - total) + body
                : " ".repeat(width - total) + sign + body;
        },
        bitsOf = () =>
          len === "hh"
            ? 8
            : len === "h"
              ? 16
              : len === "ll" || len === "I64" || len === "j" || len === "z" || len === "t" || len === "I"
                ? 64
                : 32;
      switch (conv) {
        case "%":
          out += "%";
          break;
        case "d":
        case "i": {
          const b = bitsOf();
          let v = BigInt.asIntN(b, next());
          const neg = v < 0n;
          neg && (v = -v);
          let digits = v.toString();
          (prec >= 0 && ((digits = digits.padStart(prec, "0")), prec === 0 && v === 0n && (digits = "")),
            (out += pad(digits, neg ? "-" : plus ? "+" : space ? " " : "", prec < 0)));
          break;
        }
        case "u":
        case "x":
        case "X":
        case "o": {
          const b = bitsOf(),
            v = BigInt.asUintN(b, next());
          let digits = v.toString(conv === "u" ? 10 : conv === "o" ? 8 : 16);
          (conv === "X" && (digits = digits.toUpperCase()),
            prec >= 0 && ((digits = digits.padStart(prec, "0")), prec === 0 && v === 0n && (digits = "")),
            (out += pad(
              digits,
              alt && v !== 0n ? (conv === "x" ? "0x" : conv === "X" ? "0X" : conv === "o" ? "0" : "") : "",
              prec < 0,
            )));
          break;
        }
        case "c":
        case "C": {
          const ch = String.fromCharCode(Number(next() & 0xffffn));
          out += pad(ch, "", !1);
          break;
        }
        case "s":
        case "S": {
          const p = Number(next());
          let str = p
            ? (conv === "S" ? !wideFn && len !== "h" : len === "l" || len === "w" || (wideFn && len !== "h"))
              ? readW(p, 4096)
              : readA(p, 4096)
            : "(null)";
          (prec >= 0 && (str = str.slice(0, prec)), (out += pad(str, "", !1)));
          break;
        }
        case "p": {
          out += pad(BigInt.asUintN(64, next()).toString(16).toUpperCase().padStart(16, "0"), "", !1);
          break;
        }
        case "f":
        case "F":
        case "e":
        case "E":
        case "g":
        case "G":
        case "a":
        case "A": {
          const v = asF64(next()),
            P = prec < 0 ? 6 : prec,
            sign = v < 0 || Object.is(v, -0) ? "-" : plus ? "+" : space ? " " : "",
            a = Math.abs(v);
          let body;
          if (!isFinite(a)) body = isNaN(a) ? "nan" : "inf";
          else if (conv === "f" || conv === "F") body = a.toFixed(Math.min(P, 100)) + (alt && P === 0 ? "." : "");
          else if (conv === "e" || conv === "E") body = expFix(a.toExponential(Math.min(P, 100)));
          else if (conv === "a" || conv === "A") body = a.toString(16);
          else {
            const Pg = P === 0 ? 1 : P,
              X = a === 0 ? 0 : Math.floor(Math.log10(a));
            let t =
              Pg > X && X >= -4 ? a.toFixed(Math.max(0, Math.min(100, Pg - 1 - X))) : expFix(a.toExponential(Pg - 1));
            (alt || (t = t.includes("e") ? t.replace(/\.?0+e/, "e") : t.includes(".") ? t.replace(/\.?0+$/, "") : t),
              (body = t));
          }
          ((conv === "F" || conv === "E" || conv === "G" || conv === "A") && (body = body.toUpperCase()),
            (out += pad(body, sign, isFinite(a))));
          break;
        }
        case "n":
          next();
          break;
        default:
          out += "%" + fl + conv;
      }
    }
    return out;
  }
  scanCore(input, fmt, next, ipOut) {
    const dv = this.dv;
    let ip = 0,
      assigned = 0,
      any = !1;
    const isWs = (c) =>
      c === " " ||
      c === "	" ||
      c ===
        `
` ||
      c === "\r" ||
      c === "\v" ||
      c === "\f";
    for (let i = 0; i < fmt.length; i++) {
      const fc = fmt[i];
      if (isWs(fc)) {
        for (; ip < input.length && isWs(input[ip]);) ip++;
        continue;
      }
      if (fc !== "%") {
        if (input[ip] !== fc) break;
        ip++;
        continue;
      }
      if ((i++, fmt[i] === "%")) {
        for (; ip < input.length && isWs(input[ip]);) ip++;
        if (input[ip] !== "%") break;
        ip++;
        continue;
      }
      let suppress = !1;
      fmt[i] === "*" && ((suppress = !0), i++);
      let w = "";
      for (; fmt[i] >= "0" && fmt[i] <= "9";) w += fmt[i++];
      const width = w ? Number(w) : 1 / 0,
        lm = fmt.slice(i).match(/^(hh|h|ll|l|L|I64|I32|j|z|t|w)/);
      let len = "";
      lm && ((len = lm[1]), (i += len.length));
      const conv = fmt[i];
      if (conv !== "c" && conv !== "[" && conv !== "n") for (; ip < input.length && isWs(input[ip]);) ip++;
      if (ip >= input.length && conv !== "n") return (ipOut && (ipOut.v = ip), any || assigned ? assigned : -1);
      const take = (re) => {
          const m = input.slice(ip, ip + (width === 1 / 0 ? 4096 : width)).match(re);
          return m ? ((ip += m[0].length), m[0]) : null;
        },
        storeInt = (v) => {
          if (suppress) return;
          const p = Number(next());
          if (!p) return;
          const bits =
            len === "hh"
              ? 8
              : len === "h"
                ? 16
                : len === "ll" || len === "I64" || len === "j" || len === "z" || len === "t"
                  ? 64
                  : 32;
          (bits === 8
            ? dv.setUint8(p, Number(BigInt.asUintN(8, v)))
            : bits === 16
              ? dv.setUint16(p, Number(BigInt.asUintN(16, v)), !0)
              : bits === 32
                ? dv.setUint32(p, Number(BigInt.asUintN(32, v)), !0)
                : dv.setBigUint64(p, BigInt.asUintN(64, v), !0),
            assigned++);
        };
      if (conv === "d" || conv === "u" || conv === "i" || conv === "x" || conv === "X" || conv === "o") {
        const base = conv === "x" || conv === "X" ? 16 : conv === "o" ? 8 : conv === "i" ? 0 : 10,
          t = take(
            base === 16
              ? /^[+-]?(0[xX])?[0-9a-fA-F]+/
              : base === 8
                ? /^[+-]?[0-7]+/
                : base === 0
                  ? /^[+-]?(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9][0-9]*)/
                  : /^[+-]?[0-9]+/,
          );
        if (t === null) break;
        any = !0;
        const neg = t[0] === "-";
        let body = t.replace(/^[+-]/, ""),
          b = base;
        (b === 0 && (b = /^0[xX]/.test(body) ? 16 : /^0[0-7]/.test(body) ? 8 : 10),
          b === 16 && (body = body.replace(/^0[xX]/, "")));
        let v = 0n;
        for (const ch of body) v = v * BigInt(b) + BigInt(parseInt(ch, b));
        storeInt(neg ? -v : v);
      } else if ("fFeEgGaA".includes(conv)) {
        const t = take(/^[+-]?((\d+\.?\d*|\.\d+)([eE][+-]?\d+)?|inf(inity)?|nan)/i);
        if (t === null) break;
        if (((any = !0), !suppress)) {
          const p = Number(next());
          p &&
            (len === "l" || len === "L" ? dv.setFloat64(p, parseFloat(t), !0) : dv.setFloat32(p, parseFloat(t), !0),
            assigned++);
        }
      } else if (conv === "s") {
        const t = take(/^[^\s]+/);
        if (t === null) break;
        if (((any = !0), !suppress)) {
          const p = Number(next());
          if (p) {
            const wide = len === "l" || len === "w";
            for (let k = 0; k < t.length; k++)
              wide ? dv.setUint16(p + 2 * k, t.charCodeAt(k), !0) : dv.setUint8(p + k, t.charCodeAt(k));
            (wide ? dv.setUint16(p + 2 * t.length, 0, !0) : dv.setUint8(p + t.length, 0), assigned++);
          }
        }
      } else if (conv === "c") {
        const n = width === 1 / 0 ? 1 : width,
          t = input.slice(ip, ip + n);
        if (t.length < n) break;
        if (((ip += n), (any = !0), !suppress)) {
          const p = Number(next());
          if (p) {
            for (let k = 0; k < n; k++) dv.setUint8(p + k, t.charCodeAt(k));
            assigned++;
          }
        }
      } else if (conv === "[") {
        let j = i + 1,
          neg = !1;
        fmt[j] === "^" && ((neg = !0), j++);
        let set = "";
        for (fmt[j] === "]" && ((set += "]"), j++); j < fmt.length && fmt[j] !== "]";) set += fmt[j++];
        i = j;
        const cls = set.replace(/[\\\]^]/g, "\\$&").replace(/(.)-(.)/g, (_m, a, b) => `${a}-${b}`),
          t = take(new RegExp(`^[${neg ? "^" : ""}${cls}]+`));
        if (t === null) break;
        if (((any = !0), !suppress)) {
          const p = Number(next());
          if (p) {
            for (let k = 0; k < t.length; k++) dv.setUint8(p + k, t.charCodeAt(k));
            (dv.setUint8(p + t.length, 0), assigned++);
          }
        }
      } else if (conv === "n") {
        if (!suppress) {
          const p = Number(next());
          p && dv.setUint32(p, ip, !0);
        }
      } else break;
    }
    return (ipOut && (ipOut.v = ip), assigned);
  }
  glIds = 1;
  glCalls = new Map();
  glGeneric(name) {
    const fn = name.slice(name.indexOf("!") + 1),
      dv = () => this.dv,
      w32 = (p, v) => {
        const q = Number(p);
        q > 65536 && q + 4 <= this.memLen && dv().setInt32(q, v, !0);
      },
      count = () => this.glCalls.set(fn, (this.glCalls.get(fn) ?? 0) + 1);
    return /^glGen(Buffers|Framebuffers|Renderbuffers|Textures|VertexArrays|Queries)$/.test(fn)
      ? (n, p) => {
          count();
          for (let i = 0; i < Number(n) && i < 4096; i++) w32(p + BigInt(4 * i), this.glIds++);
          return 0n;
        }
      : fn === "glCreateShader" || fn === "glCreateProgram"
        ? () => (count(), BigInt(this.glIds++))
        : fn === "glGetShaderiv" || fn === "glGetProgramiv"
          ? (_o, pname, p) => {
              count();
              const pn = Number(pname);
              return (w32(p, pn === 35713 || pn === 35714 || pn === 35715 ? 1 : 0), 0n);
            }
          : fn === "glGetShaderInfoLog" || fn === "glGetProgramInfoLog" || fn === "glGetShaderSource"
            ? (_o, _n, len, buf) => {
                (count(), w32(len, 0));
                const q = Number(buf);
                return (q > 65536 && (this.u8[q] = 0), 0n);
              }
            : fn === "glGetUniformLocation" || fn === "glGetAttribLocation"
              ? () => (count(), BigInt(this.glIds++ & 65535))
              : fn === "glCheckFramebufferStatus"
                ? () => (count(), 0x8cd5n)
                : /^glIs(Framebuffer|Renderbuffer|Program|Shader|Buffer|Texture)$/.test(fn)
                  ? () => (count(), 1n)
                  : /^glGet\w*Parameteriv$/.test(fn)
                    ? (_a, _b, _c, p) => (count(), w32(p, 0), 0n)
                    : () => (count(), 0n);
  }
  heapHdr(block) {
    const d = this.dv;
    (d.setUint32(block + 8, block + 8, !0), d.setUint32(block + 12, 0, !0));
  }
  writeQ(addr, val) {
    this.dv.setBigUint64(addr, val, !0);
  }
  installWin32x(e) {
    const G = globalThis,
      K = "kernel32.dll!",
      U = "user32.dll!",
      ADV = "advapi32.dll!",
      OLE = "ole32.dll!",
      SH = "shell32.dll!",
      CRT = ["api-ms-win-crt-string-l1-1-0.dll", "ucrtbase.dll"],
      dv = () => this.dv,
      u8 = () => this.u8,
      big = (x) => (typeof x == "bigint" ? x : BigInt(Math.trunc(Number(x) || 0))),
      P = (x) => Number(BigInt.asUintN(32, big(x))),
      I = (x) => Number(BigInt.asIntN(32, big(x))),
      neg = (x) => (typeof x == "bigint" ? BigInt.asIntN(64, x) < 0n : Number(x) >= 2 ** 63),
      fail = (code, r = 0n) => ((this.lastError = code >>> 0), r),
      ok = (r = 1n) => ((this.lastError = 0), r),
      alloc = (n) => Number(this.alloc(Math.max(16, n))),
      zero = (p, n) => u8().fill(0, p, p + n),
      readA = (p, max = 32768) => (p ? this.readStr(p, max) : null),
      readW = (p, max = 32768) => (p ? this.readStrW(p, max) : null),
      readWN = (p, n) => {
        let s = "";
        const d = dv();
        for (let i = 0; i < n; i++) s += String.fromCharCode(d.getUint16(p + i * 2, !0));
        return s;
      },
      strlenW = (p) => {
        const d = dv();
        let n = 0;
        for (; d.getUint16(p + n * 2, !0);) n++;
        return n;
      },
      putW = (p, s) => {
        const d = dv();
        for (let i = 0; i < s.length; i++) d.setUint16(p + i * 2, s.charCodeAt(i), !0);
        d.setUint16(p + s.length * 2, 0, !0);
      },
      putA = (p, s) => {
        const b = new TextEncoder().encode(s);
        return (u8().set(b, p), (u8()[p + b.length] = 0), b.length);
      },
      latin = (s) => {
        let o = "";
        for (const ch of s) o += ch.charCodeAt(0) < 256 ? ch : "?";
        return o;
      },
      putA1 = (p, s) => {
        const m = u8();
        s = latin(s);
        for (let i = 0; i < s.length; i++) m[p + i] = s.charCodeAt(i);
        return ((m[p + s.length] = 0), s.length);
      },
      allocW = (s) => {
        const p = alloc(s.length * 2 + 2);
        return (putW(p, s), p);
      },
      allocA = (s) => {
        const b = new TextEncoder().encode(s),
          p = alloc(b.length + 1);
        return (u8().set(b, p), (u8()[p + b.length] = 0), p);
      },
      outStr = (wide, buf, cch, s) => {
        const n = Number(cch) >>> 0;
        return !buf || n <= s.length
          ? fail(n ? 122 : 0, BigInt(s.length + 1))
          : (wide ? putW(P(buf), s) : putA1(P(buf), s), ok(BigInt(s.length)));
      },
      callShim = (k, ...a) => {
        const f = e[k];
        if (typeof f != "function") return 0n;
        const r = f(...a);
        return Array.isArray(r) ? BigInt(r[0]) : big(r ?? 0);
      },
      once = new Set(),
      note = (k, s) => {
        once.has(k) || once.add(k);
      },
      def = (k, f) => {
        e[k] = f;
      },
      put = (k, f) => {
        typeof e[k] != "function" && (e[k] = f);
      },
      errnoSet = (v) => {
        const p = P(callShim("api-ms-win-crt-runtime-l1-1-0.dll!_errno"));
        p && dv().setInt32(p, v, !0);
      },
      nowFt = () => BigInt(Math.floor((performance.timeOrigin + performance.now()) * 1e4)) + 116444736000000000n,
      putSystemTime = (p, d, utc) => {
        (utc
          ? [
              d.getUTCFullYear(),
              d.getUTCMonth() + 1,
              d.getUTCDay(),
              d.getUTCDate(),
              d.getUTCHours(),
              d.getUTCMinutes(),
              d.getUTCSeconds(),
              d.getUTCMilliseconds(),
            ]
          : [
              d.getFullYear(),
              d.getMonth() + 1,
              d.getDay(),
              d.getDate(),
              d.getHours(),
              d.getMinutes(),
              d.getSeconds(),
              d.getMilliseconds(),
            ]
        ).forEach((x, i) => dv().setUint16(p + i * 2, x, !0));
      },
      seedHash = (salt) => {
        const s = String(G.__gdUDIDSeed ?? "gdweb") + salt;
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return h >>> 0;
      },
      hex8 = (v) => (v >>> 0).toString(16).padStart(8, "0"),
      guidOf = () =>
        `${hex8(seedHash("g1"))}-${hex8(seedHash("g2")).slice(0, 4)}-4${hex8(seedHash("g3")).slice(1, 4)}-a${hex8(seedHash("g4")).slice(1, 4)}-${hex8(seedHash("g5"))}${hex8(seedHash("g6")).slice(0, 4)}`,
      EINVAL = 22,
      ERANGE = 34,
      STRUNCATE = 80,
      cstrlen = (p, max = 1 / 0) => {
        const m = u8();
        let n = 0;
        for (; n < max && m[p + n];) n++;
        return n;
      },
      safeCopy = (wide) => (dst, dsz, src, cnt) => {
        const d = P(dst),
          n = Number(dsz),
          s = P(src),
          w = wide ? 2 : 1;
        if (!d || !n) return BigInt(EINVAL);
        const put0 = (i) => {
          wide ? dv().setUint16(d + i * 2, 0, !0) : (u8()[d + i] = 0);
        };
        if (!s) return (put0(0), BigInt(EINVAL));
        const trunc = neg(cnt),
          max = trunc ? 1 / 0 : Number(cnt),
          len = wide ? Math.min(strlenW(s), max) : cstrlen(s, max);
        return len >= n
          ? trunc
            ? (u8().copyWithin(d, s, s + (n - 1) * w), put0(n - 1), BigInt(STRUNCATE))
            : (put0(0), BigInt(ERANGE))
          : (u8().copyWithin(d, s, s + len * w), put0(len), 0n);
      };
    for (const dll of CRT) {
      const S = dll + "!";
      (put(S + "strncpy_s", safeCopy(!1)),
        put(S + "wcsncpy_s", safeCopy(!0)),
        put(S + "strcpy_s", (d, n, s) => safeCopy(!1)(d, n, s, 2 ** 64)),
        put(S + "wcscpy_s", (d, n, s) => safeCopy(!0)(d, n, s, 2 ** 64)),
        put(S + "strcat_s", (dst, dsz, src) => {
          const d = P(dst),
            n = Number(dsz),
            s = P(src);
          if (!d || !n) return BigInt(EINVAL);
          if (!s) return ((u8()[d] = 0), BigInt(EINVAL));
          const a = cstrlen(d, n);
          if (a >= n) return ((u8()[d] = 0), BigInt(EINVAL));
          const b = cstrlen(s);
          return a + b >= n
            ? ((u8()[d] = 0), BigInt(ERANGE))
            : (u8().copyWithin(d + a, s, s + b), (u8()[d + a + b] = 0), 0n);
        }),
        put(S + "strncat", (dst, src, cnt) => {
          const d = P(dst),
            s = P(src),
            a = cstrlen(d),
            b = cstrlen(s, neg(cnt) ? 1 / 0 : Number(cnt));
          return (u8().copyWithin(d + a, s, s + b), (u8()[d + a + b] = 0), BigInt(d));
        }),
        put(S + "wcscpy", (dst, src) => {
          const d = P(dst),
            s = P(src),
            n = strlenW(s);
          return (u8().copyWithin(d, s, s + n * 2 + 2), BigInt(d));
        }),
        put(S + "strnlen", (s, max) => BigInt(cstrlen(P(s), neg(max) ? 1 / 0 : Number(max)))),
        put(S + "wcsnlen", (s, max) => {
          const p = P(s),
            m = neg(max) ? 1 / 0 : Number(max),
            d = dv();
          let n = 0;
          for (; n < m && d.getUint16(p + n * 2, !0);) n++;
          return BigInt(n);
        }),
        put(S + "strpbrk", (s, acc) => {
          const p = P(s),
            set = new Set(u8().subarray(P(acc), P(acc) + cstrlen(P(acc)))),
            m = u8();
          for (let i = p; m[i]; i++) if (set.has(m[i])) return BigInt(i);
          return 0n;
        }),
        put(S + "wcsncmp", (a, b, n) => {
          const pa = P(a),
            pb = P(b),
            d = dv(),
            m = neg(n) ? 1 / 0 : Number(n);
          for (let i = 0; i < m; i++) {
            const x = d.getUint16(pa + i * 2, !0),
              y = d.getUint16(pb + i * 2, !0);
            if (x !== y) return x < y ? -1n : 1n;
            if (!x) break;
          }
          return 0n;
        }),
        put(S + "_strnicmp", (a, b, n) => {
          const pa = P(a),
            pb = P(b),
            m = u8(),
            c = neg(n) ? 1 / 0 : Number(n);
          for (let i = 0; i < c; i++) {
            let x = m[pa + i],
              y = m[pb + i];
            if ((x >= 65 && x <= 90 && (x += 32), y >= 65 && y <= 90 && (y += 32), x !== y)) return BigInt(x - y);
            if (!x) break;
          }
          return 0n;
        }),
        put(S + "_wcsicmp", (a, b) => {
          const x = readW(P(a)).toLowerCase(),
            y = readW(P(b)).toLowerCase();
          return x === y ? 0n : x < y ? -1n : 1n;
        }),
        put(S + "_wcsnicmp", (a, b, n) => {
          const c = Number(n),
            x = readW(P(a)).slice(0, c).toLowerCase(),
            y = readW(P(b)).slice(0, c).toLowerCase();
          return x === y ? 0n : x < y ? -1n : 1n;
        }),
        put(S + "strcoll", (a, b) => {
          const pa = P(a),
            pb = P(b),
            m = u8();
          for (let i = 0; ; i++) {
            const x = m[pa + i],
              y = m[pb + i];
            if (x !== y) return BigInt(x - y);
            if (!x) return 0n;
          }
        }),
        put(S + "towlower", (c) => {
          const s = String.fromCharCode(P(c) & 65535).toLowerCase();
          return BigInt(s.length === 1 ? s.charCodeAt(0) : P(c) & 65535);
        }),
        put(S + "towupper", (c) => {
          const s = String.fromCharCode(P(c) & 65535).toUpperCase();
          return BigInt(s.length === 1 ? s.charCodeAt(0) : P(c) & 65535);
        }));
    }
    (put("vcruntime140.dll!wcsstr", (h, n) => {
      const a = readW(P(h)),
        b = readW(P(n)),
        i = a.indexOf(b);
      return i < 0 ? 0n : BigInt(P(h) + i * 2);
    }),
      put("vcruntime140.dll!wcsrchr", (s, c) => {
        const p = P(s),
          ch = P(c) & 65535,
          n = strlenW(p);
        if (!ch) return BigInt(p + n * 2);
        const i = readWN(p, n).lastIndexOf(String.fromCharCode(ch));
        return i < 0 ? 0n : BigInt(p + i * 2);
      }),
      put("vcruntime140.dll!wcschr", (s, c) => {
        const p = P(s),
          ch = P(c) & 65535,
          n = strlenW(p);
        if (!ch) return BigInt(p + n * 2);
        const i = readWN(p, n).indexOf(String.fromCharCode(ch));
        return i < 0 ? 0n : BigInt(p + i * 2);
      }));
    const CV = "api-ms-win-crt-convert-l1-1-0.dll!";
    (put(CV + "_wtoi", (s) => {
      const v = parseInt(readW(P(s)).trim(), 10);
      return BigInt(Number.isFinite(v) ? v | 0 : 0);
    }),
      put(CV + "_wtol", e[CV + "_wtoi"]),
      put(CV + "_strtold_l", e[CV + "_strtod_l"] ?? e[CV + "strtod"]),
      put(CV + "mbstowcs", (dst, src, n) => {
        const s = P(src),
          len = cstrlen(s);
        if (!dst) return BigInt(len);
        const c = Math.min(len, neg(n) ? len : Number(n)),
          d = dv(),
          m = u8();
        for (let i = 0; i < c; i++) d.setUint16(P(dst) + i * 2, m[s + i], !0);
        return (c < Number(n) && d.setUint16(P(dst) + c * 2, 0, !0), BigInt(c));
      }),
      put(CV + "mbstowcs_s", (pRet, dst, dsz, src) => {
        const cnt = this.stackArg(4),
          s = P(src),
          len = Math.min(cstrlen(s), neg(cnt) ? 1 / 0 : Number(cnt));
        if ((pRet && dv().setBigUint64(P(pRet), BigInt(len + 1), !0), !dst)) return 0n;
        if (len + 1 > Number(dsz)) return (Number(dsz) && dv().setUint16(P(dst), 0, !0), BigInt(ERANGE));
        const m = u8(),
          d = dv();
        for (let i = 0; i < len; i++) d.setUint16(P(dst) + i * 2, m[s + i], !0);
        return (d.setUint16(P(dst) + len * 2, 0, !0), 0n);
      }),
      put(CV + "wcstombs", (dst, src, n) => {
        const s = readW(P(src));
        if ([...s].some((c2) => c2.charCodeAt(0) > 255)) return (errnoSet(42), BigInt.asUintN(64, -1n));
        if (!dst) return BigInt(s.length);
        const c = Math.min(s.length, Number(n)),
          m = u8();
        for (let i = 0; i < c; i++) m[P(dst) + i] = s.charCodeAt(i);
        return (c < Number(n) && (m[P(dst) + c] = 0), BigInt(c));
      }),
      put(CV + "wcstombs_s", (pRet, dst, dsz, src) => {
        const cnt = this.stackArg(4);
        let s = readW(P(src));
        return (
          neg(cnt) || (s = s.slice(0, Number(cnt))),
          [...s].some((c) => c.charCodeAt(0) > 255)
            ? (pRet && dv().setBigUint64(P(pRet), 0n, !0), 42n)
            : (pRet && dv().setBigUint64(P(pRet), BigInt(s.length + 1), !0),
              dst
                ? s.length + 1 > Number(dsz)
                  ? (Number(dsz) && (u8()[P(dst)] = 0), BigInt(ERANGE))
                  : (putA1(P(dst), s), 0n)
                : 0n)
        );
      }),
      put(CV + "_ecvt_s", (buf, sz, _c, cnt, _x0, _x1, x2) => {
        const f = new Float64Array(1),
          b = new BigUint64Array(f.buffer);
        b[0] = BigInt.asUintN(64, big(x2));
        const v = f[0],
          n = Math.max(1, Math.min(I(cnt), 17)),
          dec = P(this.stackArg(4)),
          sgn = P(this.stackArg(5));
        if (!buf || Number(sz) < n + 1) return BigInt(EINVAL);
        let digits, exp10;
        if (v === 0 || !isFinite(v)) ((digits = "0".repeat(n)), (exp10 = v === 0 ? 0 : 1));
        else {
          const [m, ex] = Math.abs(v)
            .toExponential(n - 1)
            .split("e");
          ((digits = m.replace(".", "")), (exp10 = Number(ex) + 1));
        }
        return (
          putA1(P(buf), digits),
          dec && dv().setInt32(dec, exp10, !0),
          sgn && dv().setInt32(sgn, v < 0 || Object.is(v, -0) ? 1 : 0, !0),
          0n
        );
      }));
    {
      const CM = "api-ms-win-crt-math-l1-1-0.dll!",
        f64 = new Float64Array(1),
        u64 = new BigUint64Array(f64.buffer),
        D = (x) => ((u64[0] = BigInt.asUintN(64, big(x))), f64[0]),
        rD = (v) => ((f64[0] = v), [0n, u64[0]]);
      (put(CM + "modf", (a, ip, c, d, x0) => {
        const v = D(x0),
          t = Math.trunc(v);
        return (
          P(ip) && ((f64[0] = t), dv().setBigUint64(P(ip), u64[0], !0)),
          rD(isFinite(v) ? v - t : isNaN(v) ? v : 0 * Math.sign(v))
        );
      }),
        put(CM + "_ldsign", (a, b, c, d, x0) => BigInt(Math.sign(1 / D(x0)) < 0 || D(x0) < 0 ? 32768 : 0)),
        put(CM + "log2l", (a, b, c, d, x0) => rD(Math.log2(D(x0)))));
      const LG = [
          0.9999999999998099, 676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406,
          12.507343278686905, -0.13857109526572012, 9984369578019572e-21, 15056327351493116e-23,
        ],
        lgamma = (x) => {
          if (Number.isNaN(x)) return x;
          if (!Number.isFinite(x) || (x <= 0 && Number.isInteger(x))) return 1 / 0;
          if (x === 1 || x === 2) return 0;
          if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
          x -= 1;
          let s = LG[0];
          const t = x + 7.5;
          for (let i = 1; i < 9; i++) s += LG[i] / (x + i);
          return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
        },
        f32a = new Float32Array(1),
        u32a = new Uint32Array(f32a.buffer);
      (put(CM + "lgamma", (a, b, c, d, x0) => rD(lgamma(D(x0)))),
        put(CM + "lgammal", (a, b, c, d, x0) => rD(lgamma(D(x0)))),
        put(
          CM + "lgammaf",
          (a, b, c, d, x0) => (
            (u32a[0] = Number(BigInt.asUintN(32, big(x0)))),
            (f32a[0] = lgamma(f32a[0])),
            [0n, BigInt(u32a[0])]
          ),
        ));
    }
    const RT = "api-ms-win-crt-runtime-l1-1-0.dll!";
    {
      const msgs = {
          0: "No error",
          1: "Operation not permitted",
          2: "No such file or directory",
          3: "No such process",
          4: "Interrupted function call",
          5: "Input/output error",
          7: "Arg list too long",
          9: "Bad file descriptor",
          11: "Resource temporarily unavailable",
          12: "Not enough space",
          13: "Permission denied",
          14: "Bad address",
          16: "Resource device",
          17: "File exists",
          20: "Not a directory",
          21: "Is a directory",
          22: "Invalid argument",
          24: "Too many open files",
          28: "No space left on device",
          32: "Broken pipe",
          33: "Domain error",
          34: "Result too large",
          36: "Resource deadlock avoided",
          38: "Filename too long",
          42: "Illegal byte sequence",
          80: "String was truncated",
        },
        cache = new Map();
      put(RT + "strerror", (n) => {
        const k = I(n);
        let p = cache.get(k);
        return (p || ((p = allocA(msgs[k] ?? "Unknown error")), cache.set(k, p)), BigInt(p));
      });
    }
    (put(RT + "_set_abort_behavior", () => 0n),
      put(RT + "_set_invalid_parameter_handler", () => 0n),
      put("vcruntime140.dll!_set_purecall_handler", () => 0n),
      put(RT + "_invalid_parameter_noinfo", () => {
        note("invparam", "[crt] _invalid_parameter_noinfo: a CRT function got an invalid argument");
      }),
      put(RT + "_invalid_parameter_noinfo_noreturn", () => {
        const err = new Error(
          "GUEST TERMINATED: _invalid_parameter_noinfo_noreturn (a CRT/STL call got an invalid argument)",
        );
        throw ((err.guestCall = "_invalid_parameter_noinfo_noreturn"), err);
      }));
    {
      let newHandler = 0n;
      (put(RT + "_set_new_handler", (f) => {
        const o = newHandler;
        return ((newHandler = big(f)), o);
      }),
        put(RT + "_query_new_handler", () => newHandler),
        def("api-ms-win-crt-heap-l1-1-0.dll!_callnewh", (n) =>
          newHandler && this.callGuest && BigInt.asUintN(32, big(this.callGuest(newHandler, big(n)))) ? 1n : 0n,
        ));
    }
    (put(RT + "_clearfp", () => 0n),
      put(RT + "_fpreset", () => {}),
      put(RT + "fesetround", (r) => (I(r) === 0 ? 0n : 1n)),
      put(RT + "_create_locale", () => {
        const p = alloc(64);
        return (zero(p, 64), BigInt(p));
      }),
      put("api-ms-win-crt-locale-l1-1-0.dll!_create_locale", e[RT + "_create_locale"]),
      put("api-ms-win-crt-locale-l1-1-0.dll!___lc_collate_cp_func", () => 0n));
    {
      const handlers = new Map();
      (put(RT + "signal", (sig, fn) => {
        const old = handlers.get(I(sig)) ?? 0n;
        return (handlers.set(I(sig), big(fn)), old);
      }),
        put(RT + "raise", (sig) => {
          const s = I(sig),
            h = handlers.get(s) ?? 0n;
          if (h === 1n) return 0n;
          if (h && this.callGuest) return (handlers.set(s, 0n), this.callGuest(h, BigInt(s)), 0n);
          if ([2, 4, 8, 11, 15, 22].includes(s)) {
            const err = new Error(`GUEST TERMINATED: raise(${s})`);
            throw ((err.guestCall = "raise"), err);
          }
          return 0n;
        }),
        put(RT + "_beginthread", (start, stk, arg) =>
          this.threadApi ? this.threadApi.spawn(start, arg, 0) : fail(8, BigInt.asUintN(64, -1n)),
        ));
    }
    {
      const SD = "api-ms-win-crt-stdio-l1-1-0.dll!",
        FS = "api-ms-win-crt-filesystem-l1-1-0.dll!",
        fio = this.fileIO,
        fds = new Map();
      let nextFd = 3;
      const openFd = (path, flags) => {
        if (path == null) return (errnoSet(22), -1n);
        const acc = flags & 3,
          creat = flags & 256,
          trunc = flags & 512,
          app = flags & 8,
          exists = () => {
            const w = allocW(path),
              r = callShim(K + "GetFileAttributesW", w);
            return (this.releaseBlock(w), (r & 0xffffffffn) !== 0xffffffffn);
          };
        if (flags & 1024 && creat && exists()) return (errnoSet(17), -1n);
        if (!creat && acc !== 0 && !exists()) return (errnoSet(2), -1n);
        const md =
            acc === 0
              ? "rb"
              : trunc
                ? acc === 1
                  ? "wb"
                  : "w+b"
                : app
                  ? acc === 1
                    ? "ab"
                    : "a+b"
                  : acc === 1 && !exists()
                    ? "wb"
                    : "r+b",
          h = fio.openPath(path, md);
        if (!h) return (errnoSet(2), -1n);
        const fd = nextFd++;
        return (fds.set(fd, { h, append: !!app, text: !(flags & 32768) }), BigInt(fd));
      };
      (put(SD + "_open", (p, fl) => openFd(readA(P(p)), I(fl))),
        put(SD + "_wopen", (p, fl) => openFd(readW(P(p)), I(fl))),
        put(SD + "_sopen_s", (pfd, p, fl) => {
          const r = openFd(readA(P(p)), I(fl));
          return (P(pfd) && dv().setInt32(P(pfd), Number(r), !0), r < 0n ? 2n : 0n);
        }),
        put(SD + "_wsopen_s", (pfd, p, fl) => {
          const r = openFd(readW(P(p)), I(fl));
          return (P(pfd) && dv().setInt32(P(pfd), Number(r), !0), r < 0n ? 2n : 0n);
        }),
        put(SD + "_sopen", (p, fl) => openFd(readA(P(p)), I(fl))),
        put(SD + "_wsopen", (p, fl) => openFd(readW(P(p)), I(fl))));
      const fdOf = (fd) => fds.get(I(fd));
      (put(SD + "_close", (fd) => {
        const f = fdOf(fd);
        return f ? (fds.delete(I(fd)), fio.fclose(f.h), 0n) : (errnoSet(9), -1n);
      }),
        put(SD + "_read", (fd, buf, n) => {
          const f = fdOf(fd);
          return f ? fio.fread(buf, 1, P(n), f.h) : I(fd) === 0 ? 0n : (errnoSet(9), -1n);
        }),
        put(SD + "_write", (fd, buf, n) => {
          const k = I(fd);
          if (k === 1 || k === 2)
            return (this.conWrite(new TextDecoder().decode(u8().slice(P(buf), P(buf) + P(n)))), BigInt(P(n)));
          const f = fdOf(fd);
          if (!f) return (errnoSet(9), -1n);
          f.append && fio.fseek(f.h, 0, 2);
          const r = fio.fwrite(buf, 1, P(n), f.h);
          return big(r) > 0n || !P(n) ? BigInt(P(n)) : (errnoSet(9), -1n);
        }));
      const seek = (fd, off, how) => {
        const f = fdOf(fd);
        return f
          ? big(fio.fseek(f.h, Number(off), how)) !== 0n
            ? (errnoSet(22), -1n)
            : big(fio.ftell(f.h))
          : (errnoSet(9), -1n);
      };
      (put(SD + "_lseeki64", (fd, off, how) => seek(fd, BigInt.asIntN(64, big(off)), I(how))),
        put(SD + "_lseek", (fd, off, how) => seek(fd, I(off), I(how))),
        put(SD + "_filelengthi64", (fd) => {
          const f = fdOf(fd),
            h = f && fio.handles.get(Number(f.h));
          return h ? BigInt(h.len) : (errnoSet(9), -1n);
        }),
        put(SD + "_filelength", e[SD + "_filelengthi64"]),
        put(SD + "_setmode", (fd, mode) => {
          const f = fdOf(fd),
            k = I(fd);
          if (f) {
            const old = f.text ? 16384 : 32768;
            return ((f.text = (I(mode) & 32768) === 0), BigInt(old));
          }
          return k >= 0 && k <= 2 ? 0x4000n : (errnoSet(9), -1n);
        }),
        put(SD + "_isatty", () => 0n),
        put(SD + "_popen", () => (errnoSet(22), 0n)),
        put(SD + "_wpopen", () => (errnoSet(22), 0n)),
        put(SD + "_pclose", () => (errnoSet(22), -1n)));
      const statInto = (path, buf, big64) => {
        if (path == null || !buf) return (errnoSet(22), -1n);
        const wp = allocW(path),
          info = alloc(40),
          okA = callShim(K + "GetFileAttributesExW", wp, 0, info);
        if ((this.releaseBlock(wp), !okA)) return (this.releaseBlock(info), errnoSet(2), -1n);
        const d = dv(),
          at = d.getUint32(info, !0),
          size = (BigInt(d.getUint32(info + 28, !0)) << 32n) | BigInt(d.getUint32(info + 32, !0)),
          ft = (o) => {
            const v = (BigInt(d.getUint32(info + o + 4, !0)) << 32n) | BigInt(d.getUint32(info + o, !0));
            return v ? (v - 116444736000000000n) / 10000000n : 0n;
          },
          dir = !!(at & 16);
        let mode = (dir ? 16448 : 32768) | 256 | (at & 1 ? 0 : 128);
        (!dir && /\.(exe|com|bat|cmd)$/i.test(path) && (mode |= 64),
          (mode |= ((mode & 448) >> 3) | ((mode & 448) >> 6)));
        const p = P(buf),
          drive = /^[a-z]:/i.test(path) ? path.toUpperCase().charCodeAt(0) - 65 : 2;
        (zero(p, big64 ? 56 : 48),
          d.setUint32(p, drive, !0),
          d.setUint16(p + 6, mode, !0),
          d.setInt16(p + 8, 1, !0),
          d.setUint32(p + 16, drive, !0));
        const [a, m, c] = [ft(12), ft(20), ft(4)];
        return (
          big64
            ? (d.setBigInt64(p + 24, size, !0),
              d.setBigInt64(p + 32, a, !0),
              d.setBigInt64(p + 40, m, !0),
              d.setBigInt64(p + 48, c, !0))
            : (d.setInt32(p + 20, Number(size & 0x7fffffffn), !0),
              d.setBigInt64(p + 24, a, !0),
              d.setBigInt64(p + 32, m, !0),
              d.setBigInt64(p + 40, c, !0)),
          this.releaseBlock(info),
          0n
        );
      };
      (put(FS + "_stat64i32", (p, b) => statInto(readA(P(p)), P(b), !1)),
        put(FS + "_wstat64i32", (p, b) => statInto(readW(P(p)), P(b), !1)),
        put(FS + "_stat64", (p, b) => statInto(readA(P(p)), P(b), !0)),
        put(FS + "_wstat64", (p, b) => statInto(readW(P(p)), P(b), !0)),
        put(FS + "_fstat64", (fd, b) => {
          const k = I(fd),
            p = P(b);
          if (k >= 0 && k <= 2) return (zero(p, 56), dv().setUint16(p + 6, 8576, !0), dv().setInt16(p + 8, 1, !0), 0n);
          const f = fdOf(fd);
          return f
            ? (zero(p, 56),
              dv().setUint16(p + 6, 33206, !0),
              dv().setInt16(p + 8, 1, !0),
              dv().setUint32(p, 2, !0),
              dv().setUint32(p + 16, 2, !0),
              dv().setBigInt64(p + 24, BigInt(fio.handles.get(Number(f.h))?.len ?? 0), !0),
              0n)
            : (errnoSet(9), -1n);
        }),
        put(FS + "_fstat64i32", (fd, b) => {
          const k = I(fd),
            p = P(b);
          if (k >= 0 && k <= 2) return (zero(p, 48), dv().setUint16(p + 6, 8576, !0), dv().setInt16(p + 8, 1, !0), 0n);
          const f = fdOf(fd);
          return f
            ? (zero(p, 48),
              dv().setUint16(p + 6, 33206, !0),
              dv().setInt16(p + 8, 1, !0),
              dv().setUint32(p, 2, !0),
              dv().setUint32(p + 16, 2, !0),
              dv().setUint32(p + 20, Math.min(fio.handles.get(Number(f.h))?.len ?? 0, 0x7fffffff), !0),
              0n)
            : (errnoSet(9), -1n);
        }),
        put(FS + "_fullpath", (abs, rel, max) => {
          const r = readA(P(rel)) ?? ".",
            n = abs ? Number(max) : 1024,
            buf = abs ? P(abs) : alloc(1024),
            tmp = allocA(r),
            got = Number(callShim(K + "GetFullPathNameA", tmp, n, buf, 0));
          return (
            this.releaseBlock(tmp),
            !got || got >= n ? (abs || this.releaseBlock(buf), errnoSet(ERANGE), 0n) : BigInt(buf)
          );
        }),
        put(FS + "_unlink", (p) => (callShim(K + "DeleteFileA", p) ? 0n : (errnoSet(2), -1n))),
        put(FS + "_wunlink", (p) => (callShim(K + "DeleteFileW", p) ? 0n : (errnoSet(2), -1n))));
      const eof = new Set(),
        wrapRead = (k, isEof) => {
          const f = e[k];
          typeof f == "function" &&
            (e[k] = (...a) => {
              const r = f(...a);
              return (isEof(r, a) && eof.add(Number(a[a.length - 1] ?? 0)), r);
            });
        };
      for (const dll of ["api-ms-win-crt-stdio-l1-1-0.dll", "ucrtbase.dll"]) {
        const S = dll + "!";
        if (typeof e[S + "fread"] == "function") {
          const f = e[S + "fread"];
          e[S + "fread"] = (p, s, c, h) => {
            const r = f(p, s, c, h);
            return (big(r) < big(c) && eof.add(P(h)), r);
          };
        }
        if ((wrapRead(S + "fgetc", (r) => big(r) < 0n), typeof e[S + "fgets"] == "function")) {
          const f = e[S + "fgets"];
          e[S + "fgets"] = (p, n, h) => {
            const fh = fio.handles.get(P(h)),
              r = f(p, n, h);
            return ((!fh || fh.pos >= fh.len) && eof.add(P(h)), fh && fh.pos === fh.len && u8()[P(p)] === 0 ? 0n : r);
          };
        }
        for (const sk of ["fseek", "_fseeki64", "fsetpos"]) {
          const f = e[S + sk];
          typeof f == "function" && (e[S + sk] = (h, ...a) => (eof.delete(P(h)), f(h, ...a)));
        }
        (put(S + "feof", (h) => (eof.has(P(h)) ? 1n : 0n)),
          put(S + "clearerr", (h) => {
            eof.delete(P(h));
          }),
          put(S + "getc", (h) => callShim(S + "fgetc", h)),
          put(S + "fgetwc", (h) => {
            const r = BigInt.asIntN(32, callShim(S + "fgetc", h));
            return r < 0n ? 0xffffn : r & 0xffn;
          }),
          put(S + "getwc", (h) => callShim(S + "fgetwc", h)),
          put(S + "ungetwc", (c, h) =>
            (P(c) & 65535) === 65535 || BigInt.asIntN(32, callShim(S + "ungetc", BigInt(P(c) & 255), h)) < 0n
              ? 0xffffn
              : BigInt(P(c) & 65535),
          ),
          put(S + "fputwc", (c, h) => {
            const ch = P(c) & 65535;
            for (const b of new TextEncoder().encode(String.fromCharCode(ch)))
              if (BigInt.asIntN(32, callShim(S + "fputc", BigInt(b), h)) < 0n) return 0xffffn;
            return BigInt(ch);
          }),
          put(S + "putwc", (c, h) => callShim(S + "fputwc", c, h)),
          put(S + "setbuf", () => {}));
        const bufs = new Map();
        (def(S + "_get_stream_buffer_pointers", (h, pb, pn, pc) => {
          let c = bufs.get(P(h));
          return (
            c || ((c = alloc(24)), zero(c, 24), bufs.set(P(h), c)),
            P(pb) && dv().setBigUint64(P(pb), BigInt(c), !0),
            P(pn) && dv().setBigUint64(P(pn), BigInt(c + 8), !0),
            P(pc) && dv().setBigUint64(P(pc), BigInt(c + 16), !0),
            0n
          );
        }),
          put(S + "_wfopen_s", (pf, p, m) => {
            const r = e[S + "_wfopen"](p, m),
              h = Array.isArray(r) ? r[0] : big(r);
            return (pf && dv().setBigUint64(P(pf), BigInt(h), !0), h ? 0n : 2n);
          }));
        const reo = (wide) => (p, m, h) => {
          const s = (wide ? readW(P(p)) : readA(P(p))) ?? "";
          return /^(CONOUT\$|CONIN\$|CON|NUL)$/i.test(s) ? big(h) : (errnoSet(22), 0n);
        };
        (put(S + "freopen", reo(!1)),
          put(S + "_wfreopen", reo(!0)),
          def(S + "freopen_s", (pf, p, m, h) => {
            const r = reo(!1)(p, m, h);
            return (pf && dv().setBigUint64(P(pf), r, !0), r ? 0n : 22n);
          }),
          def(S + "_wfreopen_s", (pf, p, m, h) => {
            const r = reo(!0)(p, m, h);
            return (pf && dv().setBigUint64(P(pf), r, !0), r ? 0n : 22n);
          }),
          put(
            S + "puts",
            (s) => (
              this.conWrite(
                (readA(P(s)) ?? "") +
                  `
`,
              ),
              0n
            ),
          ));
        let tmpN = 0;
        const tmpName = () => `C:\\GD\\temp\\t${Date.now().toString(36)}${(tmpN++).toString(36)}.tmp`;
        (put(S + "tmpnam", (buf) => {
          const s = tmpName(),
            p = P(buf) || (this._w32tmpnam ||= alloc(260));
          return (putA1(p, s), BigInt(p));
        }),
          put(S + "tmpfile", () => {
            const pa = allocA(tmpName()),
              pm = allocA("w+b"),
              r = e[S + "fopen"](pa, pm);
            return (this.releaseBlock(pa), this.releaseBlock(pm), Array.isArray(r) ? r[0] : r);
          }),
          put(S + "_tempnam", (d, pf) => {
            const dir = readA(P(d)) || "C:\\GD\\temp",
              s = `${dir}${dir.endsWith("\\") ? "" : "\\"}${readA(P(pf)) ?? ""}t${Date.now().toString(36)}${(tmpN++).toString(36)}.tmp`;
            return BigInt(allocA(s));
          }));
      }
    }
    {
      const cur = () => (this._w32curEx || ((this._w32curEx = alloc(32)), zero(this._w32curEx, 32)), this._w32curEx);
      (put("vcruntime140.dll!__current_exception", () => BigInt(cur())),
        put("vcruntime140.dll!__current_exception_context", () => BigInt(cur() + 8)));
      const days = [
          "Sun:Sunday",
          "Mon:Monday",
          "Tue:Tuesday",
          "Wed:Wednesday",
          "Thu:Thursday",
          "Fri:Friday",
          "Sat:Saturday",
        ]
          .map((s) => ":" + s)
          .join(""),
        months = [
          "Jan:January",
          "Feb:February",
          "Mar:March",
          "Apr:April",
          "May:May",
          "Jun:June",
          "Jul:July",
          "Aug:August",
          "Sep:September",
          "Oct:October",
          "Nov:November",
          "Dec:December",
        ]
          .map((s) => ":" + s)
          .join("");
      for (const dll of ["api-ms-win-crt-time-l1-1-0.dll", "ucrtbase.dll"])
        (put(dll + "!_W_Getdays", () => BigInt(allocW(days))),
          put(dll + "!_W_Getmonths", () => BigInt(allocW(months))),
          put(dll + "!_Getdays", () => BigInt(allocA(days))),
          put(dll + "!_Getmonths", () => BigInt(allocA(months))));
      const tnames = () => {
        const D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          Mo = [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ],
          strs = [
            ...D.map((s) => s.slice(0, 3)),
            ...D,
            ...Mo.map((s) => s.slice(0, 3)),
            ...Mo,
            "AM",
            "PM",
            "MM/dd/yy",
            "dddd, MMMM dd, yyyy",
            "HH:mm:ss",
          ],
          head = strs.length * 8 + 8,
          whead = (strs.length + 1) * 8;
        let size = head + whead;
        for (const s of strs) size += s.length + 1 + (s.length + 1) * 2;
        size += 2;
        const p = alloc(size + 16);
        zero(p, size + 16);
        const d = dv();
        let o = p + head + whead;
        return (
          strs.forEach((s, i) => {
            d.setBigUint64(p + i * 8, BigInt(o), !0);
            for (let k = 0; k < s.length; k++) d.setUint8(o + k, s.charCodeAt(k));
            o += s.length + 1;
          }),
          d.setInt32(p + strs.length * 8, 1, !0),
          (o = (o + 1) & -2),
          strs.forEach((s, i) => {
            (d.setBigUint64(p + head + i * 8, BigInt(o), !0), putW(o, s), (o += (s.length + 1) * 2));
          }),
          d.setBigUint64(p + head + strs.length * 8, BigInt(o), !0),
          BigInt(p)
        );
      };
      for (const dll of ["api-ms-win-crt-time-l1-1-0.dll", "ucrtbase.dll"]) {
        (put(dll + "!_Gettnames", tnames),
          put(dll + "!_W_Gettnames", tnames),
          put(dll + "!_Strftime", (buf, max, fmt, tm) =>
            callShim("api-ms-win-crt-time-l1-1-0.dll!strftime", buf, max, fmt, tm),
          ));
        const wcs = (buf, max, fmt, tm) => {
          const n = P(max);
          if (!P(buf) || !n) return 0n;
          const fa = allocA(readW(P(fmt)) ?? ""),
            tmp = alloc(n + 1),
            r = Number(callShim("api-ms-win-crt-time-l1-1-0.dll!strftime", tmp, n, fa, tm)),
            s = r > 0 ? (readA(tmp, r) ?? "") : "";
          return (
            this.releaseBlock(fa),
            this.releaseBlock(tmp),
            !r || s.length >= n ? (dv().setUint16(P(buf), 0, !0), 0n) : (putW(P(buf), s), BigInt(s.length))
          );
        };
        (put(dll + "!_Wcsftime", wcs), put(dll + "!wcsftime", wcs));
      }
    }
    {
      let line = "";
      this.conWrite = (s) => {
        line += s;
        let i;
        for (
          ;
          (i = line.indexOf(`
`)) >= 0;
        ) {
          const l = line
            .slice(0, i)
            .replace(/\x1b\[[0-9;]*[A-Za-z]/g, "")
            .replace(/\r$/, "");
          ((line = line.slice(i + 1)), l.trim() && globalThis.__gdConLog && console.info("[con] " + l));
        }
      };
      const writeCon = (wide) => (h, buf, n, pw) => {
        const c = P(n),
          p = P(buf);
        return (
          this.conWrite(wide ? readWN(p, c) : new TextDecoder().decode(u8().slice(p, p + c))),
          P(pw) && dv().setUint32(P(pw), c, !0),
          ok()
        );
      };
      (put(K + "WriteConsoleW", writeCon(!0)),
        put(K + "WriteConsoleA", writeCon(!1)),
        put(K + "AllocConsole", () => ok()),
        put(K + "AttachConsole", () => fail(6)),
        put(K + "GetConsoleOutputCP", () => 65001n),
        put(K + "GetConsoleCP", () => 65001n),
        put(K + "SetConsoleMode", () => ok()),
        put(K + "SetConsoleCursorPosition", () => ok()),
        put(K + "SetConsoleTextAttribute", () => ok()),
        put(K + "SetStdHandle", () => ok()),
        put(K + "ReadConsoleW", () => fail(6)),
        put(K + "ReadConsoleA", () => fail(6)),
        put(K + "GetConsoleScreenBufferInfo", (h, p) => {
          const a = P(p);
          if (!a) return fail(998);
          const d = dv();
          return (
            zero(a, 22),
            d.setInt16(a, 120, !0),
            d.setInt16(a + 2, 9001, !0),
            d.setUint16(a + 8, 7, !0),
            d.setInt16(a + 14, 119, !0),
            d.setInt16(a + 16, 29, !0),
            d.setInt16(a + 18, 120, !0),
            d.setInt16(a + 20, 30, !0),
            ok()
          );
        }));
    }
    (put(K + "DeviceIoControl", (h, code) => fail(P(code) === 589992 ? 4390 : 1)),
      put(K + "RtlVirtualUnwind", () => 0n),
      put("ntdll.dll!RtlCaptureContext", e[K + "RtlCaptureContext"]),
      put("ntdll.dll!RtlLookupFunctionEntry", () => 0n),
      put("ntdll.dll!VerSetConditionMask", e[K + "VerSetConditionMask"]),
      put("ntdll.dll!NtQuerySystemTime", (p) => (P(p) && dv().setBigUint64(P(p), nowFt(), !0), 0n)),
      put("ntdll.dll!NtOpenFile", () => 0xc0000034n),
      put("ntdll.dll!NtCreateNamedPipeFile", () => 0xc00000bbn),
      put("ntdll.dll!RtlNtStatusToDosError", (st) => {
        const s = P(st);
        return BigInt(
          {
            0: 0,
            259: 997,
            3221225760: 995,
            3221225524: 2,
            3221225530: 3,
            3221225506: 5,
            3221225480: 6,
            3221225485: 87,
            3221225495: 8,
            3221226021: 1168,
            3221225659: 50,
            3221225474: 1,
            3221225525: 183,
            3221225539: 32,
            3221225489: 38,
            2147483653: 234,
            3221225507: 122,
          }[s] ?? 317,
        );
      }),
      put(K + "DebugBreak", () => {
        note("dbgbrk", "[win32] DebugBreak() ignored (no debugger)");
      }));
    {
      const veh = new Set();
      (put(K + "AddVectoredExceptionHandler", (first, fn) => {
        if (!big(fn)) return fail(87);
        const h = alloc(16);
        return (dv().setBigUint64(h, big(fn), !0), veh.add(h), ok(BigInt(h)));
      }),
        put(K + "RemoveVectoredExceptionHandler", (h) => (veh.delete(P(h)) ? 1n : 0n)),
        put(K + "AddVectoredContinueHandler", e[K + "AddVectoredExceptionHandler"]),
        put(K + "RemoveVectoredContinueHandler", e[K + "RemoveVectoredExceptionHandler"]));
    }
    {
      const LF = (p) => (P(p) && this.releaseBlock(P(p)), 0n);
      (def(K + "LocalFree", LF),
        def(K + "GlobalFree", LF),
        put(OLE + "CoTaskMemFree", (p) => {
          P(p) && this.releaseBlock(P(p));
        }),
        put("combase.dll!CoTaskMemFree", e[OLE + "CoTaskMemFree"]),
        put(OLE + "CoTaskMemAlloc", (n) => BigInt(alloc(Number(n)))),
        put(OLE + "CoTaskMemRealloc", (p, n) => {
          const q = alloc(Number(n));
          if (P(p)) {
            const old = this.heapSizes.get(P(p)) ?? 0;
            (u8().copyWithin(q, P(p), P(p) + Math.min(old, Number(n))), this.releaseBlock(P(p)));
          }
          return BigInt(q);
        }),
        put(K + "GlobalSize", (h) => BigInt(this.heapSizes.get(P(h)) ?? fail(6, 0))),
        put(K + "LocalSize", e[K + "GlobalSize"]),
        put(K + "GlobalReAlloc", (h, n) => {
          const q = alloc(Number(n));
          zero(q, Number(n));
          const old = this.heapSizes.get(P(h)) ?? 0;
          return (u8().copyWithin(q, P(h), P(h) + Math.min(old, Number(n))), this.releaseBlock(P(h)), BigInt(q));
        }),
        put(K + "HeapDestroy", () => ok()),
        put(K + "HeapValidate", () => 1n),
        put(K + "HeapCompact", () => 0x100000n),
        put(K + "IsBadReadPtr", (p, n) => BigInt(!P(p) || P(p) + Number(n) > this.memLen ? 1 : 0)),
        put(K + "IsBadWritePtr", e[K + "IsBadReadPtr"]),
        put(K + "IsBadCodePtr", (p) => BigInt(P(p) ? 0 : 1)),
        put(K + "VirtualLock", () => ok()),
        put(K + "VirtualUnlock", () => ok()),
        put(K + "SetThreadStackGuarantee", (p) => (P(p) && dv().setUint32(P(p), 0, !0), ok())),
        put(K + "SetHandleInformation", () => ok()),
        put(K + "SetPriorityClass", () => ok()),
        put(K + "GetPriorityClass", () => 0x20n),
        put(K + "SetProcessPriorityBoost", () => ok()));
    }
    {
      const T = () => this.threadApi,
        pseudo = (h) => neg(h) || P(h) >= 4294967294,
        threadDone = (h) => {
          const s = !pseudo(h) && T()?.status(h);
          return s ? !s.alive : null;
        };
      for (const n of ["WaitForSingleObject", "WaitForSingleObjectEx"]) {
        const w0 = e[K + n];
        typeof w0 == "function" &&
          (e[K + n] = (h, ms, alert) => {
            const done = threadDone(h);
            return done === !0
              ? 0n
              : done === !1 && P(ms) === 0
                ? (T().inThread() || T().runThreads(), threadDone(h) ? 0n : 258n)
                : w0(h, ms, alert);
          });
      }
      {
        const w0 = e[K + "WaitForMultipleObjects"];
        typeof w0 == "function" &&
          (e[K + "WaitForMultipleObjects"] = (n, hs, all, ms) => {
            const c = P(n),
              list = [];
            for (let i = 0; i < c && i < 64; i++) list.push(dv().getBigUint64(P(hs) + i * 8, !0));
            const st = list.map(threadDone);
            if (c && st.every((x) => x !== null)) {
              if (P(all) ? st.every(Boolean) : st.some(Boolean)) return BigInt(P(all) ? 0 : st.indexOf(!0));
              if (P(ms) === 0) return 258n;
            }
            return w0(n, hs, all, ms);
          });
      }
      (put(K + "GetExitCodeThread", (h, p) => {
        const s = pseudo(h) ? { code: 259 } : T()?.status(h);
        return s ? (P(p) && dv().setUint32(P(p), s.code, !0), ok()) : fail(6);
      }),
        put(K + "ResumeThread", (h) => {
          const r = T()?.resume(h) ?? -1;
          return r < 0 ? (pseudo(h) ? 0n : fail(6, 0xffffffffn)) : BigInt(r);
        }),
        put(K + "SuspendThread", (h) => {
          const r = T()?.suspend(h) ?? -1;
          return r < 0 ? fail(pseudo(h) ? 50 : 6, 0xffffffffn) : BigInt(r);
        }),
        put(K + "TerminateThread", (h, code) => (T()?.terminate(h, code) ? ok() : fail(6))),
        put(K + "ExitThread", (code) => {
          if (!T()?.exitCurrent(code)) {
            const err = new Error("GUEST TERMINATED: ExitThread on the main thread");
            throw ((err.guestCall = "ExitThread"), err);
          }
        }),
        put(K + "OpenThread", (acc, inh, tid) => {
          const id = P(tid) - 28672;
          return T()?.status(20480 + id) ? ok(BigInt(20480 + id)) : fail(87);
        }),
        put(K + "GetThreadId", (h) => {
          const id = pseudo(h) ? (T()?.current() ?? 0) - 20480 : P(h) - 20480;
          return id > 0 ? BigInt(28672 + id) : 1n;
        }),
        put(K + "GetThreadContext", () => fail(50)),
        put(K + "SetThreadContext", () => fail(50)),
        put(K + "SetThreadDescription", () => 0n),
        put(K + "GetThreadDescription", (h, pp) => (P(pp) && dv().setBigUint64(P(pp), BigInt(allocW("")), !0), 0n)),
        put(K + "GetThreadPriority", () => 0n),
        put(K + "GetThreadTimes", (h, c, x, k) => {
          for (const p of [c, x, k, this.stackArg(4)]) P(p) && dv().setBigUint64(P(p), 0n, !0);
          return ok();
        }),
        put(K + "QueueUserAPC", (fn, h, data) =>
          !big(fn) || !this.callGuest
            ? fail(87)
            : ((G.__frameQ ??= []).push(() => this.callGuest(big(fn), big(data))), ok()),
        ),
        put(K + "DuplicateHandle", (sp, h, tp, pNew) => {
          if (!P(pNew)) return fail(87);
          const v = pseudo(h) ? BigInt(T()?.current() || 20480) : big(h);
          return (dv().setBigUint64(P(pNew), v, !0), ok());
        }),
        put(K + "WaitForMultipleObjectsEx", (n, hs, all, ms) => callShim(K + "WaitForMultipleObjects", n, hs, all, ms)),
        put(
          K + "SignalObjectAndWait",
          (s, w, ms) => (callShim(K + "SetEvent", s), callShim(K + "WaitForSingleObject", w, ms)),
        ),
        put(K + "InitOnceInitialize", (p) => {
          P(p) && dv().setBigUint64(P(p), 0n, !0);
        }),
        put(K + "InitOnceExecuteOnce", (io, fn, param, pctx) => {
          const a = P(io),
            d = dv();
          let st = d.getBigUint64(a, !0);
          if ((st & 3n) !== 2n) {
            const c = alloc(8);
            if (
              (d.setBigUint64(c, 0n, !0),
              !((this.callGuest ? big(this.callGuest(big(fn), BigInt(a), big(param), BigInt(c))) : 0n) & 0xffffffffn))
            )
              return (this.releaseBlock(c), fail(31));
            ((st = (dv().getBigUint64(c, !0) & ~3n) | 2n), this.releaseBlock(c), dv().setBigUint64(a, st, !0));
          }
          return (P(pctx) && dv().setBigUint64(P(pctx), st & ~3n, !0), ok());
        }),
        put(K + "InitOnceBeginInitialize", (io, flags, pPending, pctx) => {
          const a = P(io),
            st = dv().getBigUint64(a, !0);
          return (st & 3n) === 2n
            ? (P(pPending) && dv().setUint32(P(pPending), 0, !0),
              P(pctx) && dv().setBigUint64(P(pctx), st & ~3n, !0),
              ok())
            : P(flags) & 1
              ? fail(31)
              : (dv().setBigUint64(a, 1n, !0), P(pPending) && dv().setUint32(P(pPending), 1, !0), ok());
        }),
        put(
          K + "InitOnceComplete",
          (io, flags, ctx) => (dv().setBigUint64(P(io), P(flags) & 4 ? 0n : (big(ctx) & ~3n) | 2n, !0), ok()),
        ));
    }
    {
      const named = new Map();
      let nextH = 16252928;
      const objs = new Map(),
        create = (kind, name, extra = {}) => {
          if (name) {
            const k = name.toLowerCase(),
              hit = named.get(k);
            if (hit) {
              if (hit.kind !== kind) return fail(6);
              const h2 = nextH;
              return ((nextH += 4), objs.set(h2, hit), (this.lastError = 183), BigInt(h2));
            }
          }
          const o = { kind, name, ...extra };
          name && named.set(name.toLowerCase(), o);
          const h = nextH;
          return ((nextH += 4), objs.set(h, o), (this.lastError = 0), BigInt(h));
        },
        open = (kind, name) => {
          const o = name && named.get(name.toLowerCase());
          if (!o) return fail(2);
          if (o.kind !== kind) return fail(6);
          const h = nextH;
          return ((nextH += 4), objs.set(h, o), ok(BigInt(h)));
        };
      (put(K + "CreateMutexA", (sec, own, n) => create("mutex", readA(P(n)))),
        put(K + "CreateMutexW", (sec, own, n) => create("mutex", readW(P(n)))),
        put(K + "CreateMutexExA", (sec, n) => create("mutex", readA(P(n)))),
        put(K + "CreateMutexExW", (sec, n) => create("mutex", readW(P(n)))),
        put(K + "OpenMutexA", (acc, inh, n) => open("mutex", readA(P(n)))),
        put(K + "OpenMutexW", (acc, inh, n) => open("mutex", readW(P(n)))),
        put(K + "ReleaseMutex", (h) => (objs.get(P(h))?.kind === "mutex" ? ok() : fail(288))),
        def(K + "CreateEventA", (sec, man, init, n) => create("event", readA(P(n)))),
        def(K + "CreateEventW", (sec, man, init, n) => create("event", readW(P(n)))),
        def(K + "CreateEventExA", (sec, n) => create("event", readA(P(n)))),
        def(K + "CreateEventExW", (sec, n) => create("event", readW(P(n)))),
        put(K + "OpenEventA", (acc, inh, n) => open("event", readA(P(n)))),
        put(K + "OpenEventW", (acc, inh, n) => open("event", readW(P(n)))),
        put(K + "CreateWaitableTimerA", (sec, man, n) => create("timer", readA(P(n)))),
        put(K + "CreateWaitableTimerW", (sec, man, n) => create("timer", readW(P(n)))),
        put(K + "CreateWaitableTimerExW", (sec, n) => create("timer", readW(P(n)))),
        put(K + "CreateWaitableTimerExA", (sec, n) => create("timer", readA(P(n)))),
        put(K + "SetWaitableTimer", (h, pDue, period, apc) => {
          const o = objs.get(P(h));
          if (o?.kind !== "timer") return fail(6);
          const due = P(pDue) ? dv().getBigInt64(P(pDue), !0) : 0n,
            ms = due < 0n ? Number(-due) / 1e4 : Math.max(0, Number((due - nowFt()) / 10000n)),
            arg = big(this.stackArg(4)),
            fn = big(apc),
            per = I(period);
          if (((o.gen = (o.gen ?? 0) + 1), fn && this.callGuest)) {
            const gen = o.gen;
            let at = performance.now() + ms;
            const tick = () => {
              if (o.gen !== gen) return;
              if (performance.now() < at) {
                (G.__frameQ ??= []).push(tick);
                return;
              }
              const ft = nowFt();
              (this.callGuest(fn, arg, ft & 0xffffffffn, ft >> 32n),
                per > 0 && ((at += per), (G.__frameQ ??= []).push(tick)));
            };
            (G.__frameQ ??= []).push(tick);
          }
          return ok();
        }),
        put(K + "CancelWaitableTimer", (h) => {
          const o = objs.get(P(h));
          return o?.kind !== "timer" ? fail(6) : ((o.gen = (o.gen ?? 0) + 1), ok());
        }));
    }
    (put(K + "GetSystemTime", (p) => {
      P(p) && putSystemTime(P(p), new Date(), !0);
    }),
      put(K + "GetLocalTime", (p) => {
        P(p) && putSystemTime(P(p), new Date(), !1);
      }));
    {
      const tzInfo = () => {
          const y = new Date().getFullYear(),
            jan = new Date(y, 0, 1).getTimezoneOffset(),
            jul = new Date(y, 6, 1).getTimezoneOffset(),
            std = Math.max(jan, jul),
            dst = Math.min(jan, jul);
          let stdName = "Coordinated Universal Time",
            dstName = stdName;
          try {
            const nm = (d) =>
                new Intl.DateTimeFormat("en-US", { timeZoneName: "long" })
                  .formatToParts(d)
                  .find((x) => x.type === "timeZoneName")?.value,
              a = nm(new Date(y, 0, 1)),
              b = nm(new Date(y, 6, 1));
            ((stdName = (jan >= jul ? a : b) ?? stdName), (dstName = (jan >= jul ? b : a) ?? stdName));
          } catch {}
          const trans = [];
          if (std !== dst) {
            let prev = new Date(y, 0, 1).getTimezoneOffset();
            for (let d = 1; d <= 366; d++) {
              const t = new Date(y, 0, 1 + d),
                o = t.getTimezoneOffset();
              if (o !== prev) {
                let lo = t.getTime() - 864e5,
                  hi = t.getTime();
                for (; hi - lo > 6e4;) {
                  const mid = Math.floor((lo + hi) / 2 / 6e4) * 6e4;
                  new Date(mid).getTimezoneOffset() === prev ? (lo = mid) : (hi = mid);
                }
                (trans.push({ at: new Date(hi), toDst: o === dst, before: prev }), (prev = o));
              }
            }
          }
          return { std, dst, stdName, dstName, trans };
        },
        putRule = (p, tr) => {
          if ((zero(p, 16), !tr)) return;
          const local = new Date(tr.at.getTime() - tr.before * 6e4),
            day = local.getUTCDate(),
            last = day + 7 > new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0)).getUTCDate();
          [
            0,
            local.getUTCMonth() + 1,
            local.getUTCDay(),
            last ? 5 : Math.ceil(day / 7),
            local.getUTCHours(),
            local.getUTCMinutes(),
            0,
            0,
          ].forEach((x, i) => dv().setUint16(p + i * 2, x, !0));
        },
        fillTzi = (p) => {
          const z = tzInfo(),
            d = dv();
          return (
            zero(p, 172),
            d.setInt32(p, z.std, !0),
            putW(p + 4, z.stdName.slice(0, 31)),
            putRule(
              p + 68,
              z.trans.find((t) => !t.toDst),
            ),
            d.setInt32(p + 84, 0, !0),
            putW(p + 88, z.dstName.slice(0, 31)),
            putRule(
              p + 152,
              z.trans.find((t) => t.toDst),
            ),
            d.setInt32(p + 168, z.dst - z.std, !0),
            z.std === z.dst ? 0n : new Date().getTimezoneOffset() === z.dst ? 2n : 1n
          );
        };
      (put(K + "GetTimeZoneInformation", (p) => (P(p) ? fillTzi(P(p)) : fail(87, 0xffffffffn))),
        put(K + "GetDynamicTimeZoneInformation", (p) =>
          P(p) ? (zero(P(p), 432), fillTzi(P(p))) : fail(87, 0xffffffffn),
        ));
      const stToMs = (p) => {
        const d = dv(),
          g = (i) => d.getUint16(p + i * 2, !0);
        return Date.UTC(g(0), g(1) - 1, g(3), g(4), g(5), g(6), g(7));
      };
      (put(K + "SystemTimeToTzSpecificLocalTime", (tz, pu, pl) => {
        if (!P(pu) || !P(pl)) return fail(87);
        const ms = stToMs(P(pu));
        if (!Number.isFinite(ms)) return fail(87);
        const bias = P(tz) ? dv().getInt32(P(tz), !0) : new Date(ms).getTimezoneOffset(),
          local = P(tz) ? new Date(ms - bias * 6e4) : new Date(ms - new Date(ms).getTimezoneOffset() * 6e4);
        return (putSystemTime(P(pl), local, !0), ok());
      }),
        put(K + "TzSpecificLocalTimeToSystemTime", (tz, pl, pu) => {
          if (!P(pu) || !P(pl)) return fail(87);
          const ms = stToMs(P(pl)),
            off = P(tz) ? dv().getInt32(P(tz), !0) : new Date(ms).getTimezoneOffset();
          return (putSystemTime(P(pu), new Date(ms + off * 6e4), !0), ok());
        }),
        put(K + "FileTimeToSystemTime", (pf, ps) => {
          if (!P(pf) || !P(ps)) return fail(87);
          const ft = dv().getBigUint64(P(pf), !0);
          return ft >= 0x8000000000000000n
            ? fail(87)
            : (putSystemTime(P(ps), new Date(Number((ft - 116444736000000000n) / 10000n)), !0), ok());
        }),
        put(K + "FileTimeToLocalFileTime", (pf, pl) => {
          const ft = dv().getBigUint64(P(pf), !0),
            ms = Number((ft - 116444736000000000n) / 10000n);
          return (dv().setBigUint64(P(pl), ft - BigInt(new Date(ms).getTimezoneOffset()) * 600000000n, !0), ok());
        }),
        put(K + "LocalFileTimeToFileTime", (pl, pf) => {
          const ft = dv().getBigUint64(P(pl), !0),
            ms = Number((ft - 116444736000000000n) / 10000n);
          return (dv().setBigUint64(P(pf), ft + BigInt(new Date(ms).getTimezoneOffset()) * 600000000n, !0), ok());
        }));
      const TZ = "msvcp140_atomic_wait.dll!",
        zoneName = () => {
          try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
          } catch {
            return "UTC";
          }
        };
      (put(TZ + "__std_tzdb_get_current_zone", () => {
        const p = alloc(16);
        return (zero(p, 16), dv().setBigUint64(p + 8, BigInt(allocA(zoneName())), !0), BigInt(p));
      }),
        put(TZ + "__std_tzdb_delete_current_zone", (p) => {
          P(p) && (this.releaseBlock(P(dv().getBigUint64(P(p) + 8, !0))), this.releaseBlock(P(p)));
        }),
        put(TZ + "__std_tzdb_get_time_zones", () => {
          let zones = [];
          try {
            zones = Intl.supportedValuesOf("timeZone");
          } catch {}
          const cur = zoneName();
          (zones.includes(cur) || zones.push(cur), zones.includes("UTC") || zones.push("UTC"), zones.sort());
          const p = alloc(40),
            names = alloc(zones.length * 8),
            links = alloc(zones.length * 8),
            d = dv();
          return (
            zero(p, 40),
            zero(links, zones.length * 8),
            zones.forEach((z, i) => d.setBigUint64(names + i * 8, BigInt(allocA(z)), !0)),
            d.setBigUint64(p + 8, BigInt(allocA("2024a")), !0),
            d.setBigUint64(p + 16, BigInt(zones.length), !0),
            d.setBigUint64(p + 24, BigInt(names), !0),
            d.setBigUint64(p + 32, BigInt(links), !0),
            BigInt(p)
          );
        }),
        put(TZ + "__std_tzdb_delete_time_zones", () => {}),
        put(TZ + "__std_tzdb_get_sys_info", (pz, len, _r8, _r9, _x0, _x1, x2) => {
          const f = new Float64Array(1),
            b = new BigUint64Array(f.buffer);
          b[0] = BigInt.asUintN(64, big(x2));
          const t = f[0],
            name = new TextDecoder().decode(u8().slice(P(pz), P(pz) + Number(len))),
            p = alloc(40),
            d = dv();
          zero(p, 40);
          let fmt = null;
          try {
            fmt = new Intl.DateTimeFormat("en-US", { timeZone: name, timeZoneName: "longOffset" });
          } catch {}
          const offAt = (ms) => {
              if (!fmt) return null;
              try {
                const s = fmt.formatToParts(new Date(ms)).find((x) => x.type === "timeZoneName")?.value ?? "GMT",
                  m = /GMT([+-])(\d\d):?(\d\d)?/.exec(s);
                return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) * 6e4 : 0;
              } catch {
                return null;
              }
            },
            off = offAt(t);
          if (off === null) return (d.setInt32(p, 1, !0), BigInt(p));
          const y = new Date(t).getUTCFullYear(),
            offs = [offAt(Date.UTC(y, 0, 1)), offAt(Date.UTC(y, 6, 1))],
            stdOff = Math.min(...offs);
          let lo = t,
            hi = t;
          const step = 864e5;
          for (; lo > t - 400 * step && offAt(lo - step) === off;) lo -= step;
          for (; hi < t + 400 * step && offAt(hi + step) === off;) hi += step;
          const edge = (a, bb) => {
              for (; bb - a > 1;) {
                const m = Math.floor((a + bb) / 2);
                offAt(m) === off ? (bb = m) : (a = m);
              }
              return bb;
            },
            edge2 = (a, bb) => {
              for (; bb - a > 1;) {
                const m = Math.floor((a + bb) / 2);
                offAt(m) === off ? (a = m) : (bb = m);
              }
              return bb;
            },
            begin = offAt(lo - step) === off ? -1e17 : edge(lo - step, lo),
            end = offAt(hi + step) === off ? 1e17 : edge2(hi, hi + step);
          ((f[0] = begin),
            d.setBigUint64(p + 8, b[0], !0),
            (f[0] = end),
            d.setBigUint64(p + 16, b[0], !0),
            d.setInt32(p + 24, off, !0),
            d.setInt32(p + 28, off - stdOff, !0));
          let ab = "UTC";
          try {
            ab =
              new Intl.DateTimeFormat("en-US", { timeZone: name, timeZoneName: "short" })
                .formatToParts(new Date(t))
                .find((x) => x.type === "timeZoneName")?.value ?? ab;
          } catch {}
          return (d.setBigUint64(p + 32, BigInt(allocA(ab)), !0), BigInt(p));
        }),
        put(TZ + "__std_tzdb_delete_sys_info", () => {}),
        put(TZ + "__std_tzdb_get_leap_seconds", (prev, pCur) => {
          const L = [
            [1972, 6, 30],
            [1972, 12, 31],
            [1973, 12, 31],
            [1974, 12, 31],
            [1975, 12, 31],
            [1976, 12, 31],
            [1977, 12, 31],
            [1978, 12, 31],
            [1979, 12, 31],
            [1981, 6, 30],
            [1982, 6, 30],
            [1983, 6, 30],
            [1985, 6, 30],
            [1987, 12, 31],
            [1989, 12, 31],
            [1990, 12, 31],
            [1992, 6, 30],
            [1993, 6, 30],
            [1994, 6, 30],
            [1995, 12, 31],
            [1997, 6, 30],
            [1998, 12, 31],
            [2005, 12, 31],
            [2008, 12, 31],
            [2012, 6, 30],
            [2015, 6, 30],
            [2016, 12, 31],
          ];
          if ((P(pCur) && dv().setBigUint64(P(pCur), BigInt(L.length), !0), Number(prev) >= L.length)) return 0n;
          const p = alloc(L.length * 12),
            d = dv();
          return (
            L.forEach(([yy, mm, dd], i) => {
              const a = p + i * 12;
              (d.setUint16(a, yy, !0),
                d.setUint16(a + 2, mm, !0),
                d.setUint16(a + 4, dd, !0),
                d.setUint16(a + 6, 23, !0),
                d.setUint16(a + 8, 0, !0),
                d.setUint16(a + 10, 0, !0));
            }),
            BigInt(p)
          );
        }),
        put(TZ + "__std_tzdb_delete_leap_seconds", (p) => {
          P(p) && this.releaseBlock(P(p));
        }));
    }
    {
      const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        months = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ],
        L = new Map([
          [1, "0409"],
          [2, "English (United States)"],
          [3, "ENU"],
          [4, "English"],
          [5, "1"],
          [6, "United States"],
          [7, "USA"],
          [8, "United States"],
          [9, "0409"],
          [10, "1"],
          [11, "437"],
          [12, ","],
          [13, "1"],
          [14, "."],
          [15, ","],
          [16, "3;0"],
          [17, "2"],
          [18, "1"],
          [19, "0123456789"],
          [20, "$"],
          [21, "USD"],
          [22, "."],
          [23, ","],
          [24, "3;0"],
          [25, "2"],
          [26, "2"],
          [27, "0"],
          [28, "0"],
          [29, "/"],
          [30, ":"],
          [31, "M/d/yyyy"],
          [32, "dddd, MMMM d, yyyy"],
          [33, "0"],
          [34, "0"],
          [35, "0"],
          [36, "1"],
          [37, "0"],
          [38, "0"],
          [39, "0"],
          [40, "AM"],
          [41, "PM"],
          [80, ""],
          [81, "-"],
          [82, "3"],
          [83, "1"],
          [84, "1"],
          [85, "0"],
          [86, "1"],
          [87, "0"],
          [89, "en"],
          [90, "US"],
          [92, "en-US"],
          [93, "h:mm:ss"],
          [103, "eng"],
          [104, "USA"],
          [105, "NaN"],
          [106, "Infinity"],
          [107, "-Infinity"],
          [108, "Latn;"],
          [109, "en"],
          [110, "en-US"],
          [111, "English"],
          [112, "0"],
          [113, "0"],
          [114, "English (United States)"],
          [115, "English (United States)"],
          [116, "1"],
          [117, "1"],
          [118, "%"],
          [119, "‰"],
          [120, "MMMM d"],
          [121, "h:mm tt"],
          [123, "en-US"],
          [125, "0"],
          [126, "a"],
          [127, "p"],
          [4097, "English"],
          [4098, "United States"],
          [4099, "h:mm:ss tt"],
          [4100, "1252"],
          [4101, "0"],
          [4102, "MMMM yyyy"],
          [4103, "US Dollar"],
          [4104, "US Dollar"],
          [4105, "1"],
          [4106, "1"],
          [4107, "0"],
          [4108, "6"],
          [4109, "0"],
          [4112, "1"],
          [4113, "10000"],
          [4114, "037"],
          [4116, "1"],
        ]);
      (days.forEach((dname, i) => {
        (L.set(42 + i, dname), L.set(49 + i, dname.slice(0, 3)), L.set(96 + i, dname.slice(0, 2)));
      }),
        months.forEach((m, i) => {
          (L.set(56 + i, m), L.set(68 + i, m.slice(0, 3)));
        }));
      const NUM = new Set([
          1, 5, 9, 10, 11, 13, 17, 18, 25, 26, 27, 28, 33, 34, 35, 36, 37, 38, 39, 82, 83, 84, 85, 86, 87, 112, 113,
          116, 117, 125, 4100, 4101, 4105, 4106, 4107, 4108, 4109, 4112, 4113, 4114, 4116,
        ]),
        info = (wide) => (lc, type, buf, cch) => {
          const t = P(type),
            base = t & 65535,
            v = L.get(base);
          if (v === void 0) return fail(1004);
          if (t & 536870912) {
            if (!NUM.has(base)) return fail(1004);
            const n = base === 1 || base === 9 ? 1033 : parseInt(v, 10) | 0,
              need = wide ? 2 : 4;
            return P(cch)
              ? P(cch) < need
                ? fail(122)
                : (dv().setUint32(P(buf), n, !0), ok(BigInt(need)))
              : ok(BigInt(need));
          }
          return P(cch)
            ? P(cch) < v.length + 1
              ? fail(122)
              : (wide ? putW(P(buf), v) : putA1(P(buf), v), ok(BigInt(v.length + 1)))
            : ok(BigInt(v.length + 1));
        };
      (put(K + "GetLocaleInfoEx", info(!0)),
        put(K + "GetLocaleInfoW", info(!0)),
        put(K + "GetLocaleInfoA", info(!1)),
        put(K + "GetUserDefaultLCID", () => 0x409n),
        put(K + "GetSystemDefaultLCID", () => 0x409n),
        put(K + "GetUserDefaultLangID", () => 0x409n),
        put(K + "GetSystemDefaultLangID", () => 0x409n),
        put(K + "GetUserDefaultUILanguage", () => 0x409n),
        put(K + "GetSystemDefaultUILanguage", () => 0x409n),
        put(K + "GetThreadLocale", () => 0x409n),
        put(K + "GetUserDefaultLocaleName", (buf, cch) => (P(cch) < 6 ? fail(122) : (putW(P(buf), "en-US"), 6n))),
        put(K + "GetSystemDefaultLocaleName", e[K + "GetUserDefaultLocaleName"]),
        put(K + "LCIDToLocaleName", (lcid, buf, cch) =>
          P(cch) ? (P(cch) < 6 ? fail(122) : (putW(P(buf), "en-US"), 6n)) : 6n,
        ),
        put(K + "LocaleNameToLCID", () => 0x409n),
        put(K + "IsValidLocaleName", () => 1n),
        put(K + "GetUserGeoID", () => 244n));
    }
    (put(K + "lstrlenW", (p) => BigInt(P(p) ? strlenW(P(p)) : 0)),
      put(K + "lstrlenA", (p) => BigInt(P(p) ? cstrlen(P(p)) : 0)),
      put(K + "lstrcpyW", (d, s) => (u8().copyWithin(P(d), P(s), P(s) + strlenW(P(s)) * 2 + 2), big(d))),
      put(K + "lstrcpyA", (d, s) => (u8().copyWithin(P(d), P(s), P(s) + cstrlen(P(s)) + 1), big(d))),
      put(K + "lstrcmpW", (a, b) => {
        const x = readW(P(a)) ?? "",
          y = readW(P(b)) ?? "";
        return x === y ? 0n : x < y ? -1n : 1n;
      }),
      put(K + "lstrcmpiW", (a, b) => {
        const x = (readW(P(a)) ?? "").toLowerCase(),
          y = (readW(P(b)) ?? "").toLowerCase();
        return x === y ? 0n : x < y ? -1n : 1n;
      }),
      put(K + "lstrcmpA", (a, b) => {
        const x = readA(P(a)) ?? "",
          y = readA(P(b)) ?? "";
        return x === y ? 0n : x < y ? -1n : 1n;
      }),
      put(K + "lstrcmpiA", (a, b) => {
        const x = (readA(P(a)) ?? "").toLowerCase(),
          y = (readA(P(b)) ?? "").toLowerCase();
        return x === y ? 0n : x < y ? -1n : 1n;
      }));
    {
      const rd = (p, n) => (I(n) < 0 ? (readW(P(p)) ?? "") : readWN(P(p), I(n)));
      put(K + "CompareStringOrdinal", (a, na, b, nb) => {
        let x = rd(a, na),
          y = rd(b, nb);
        return (P(this.stackArg(4)) && ((x = x.toUpperCase()), (y = y.toUpperCase())), x === y ? 2n : x < y ? 1n : 3n);
      });
      const cmp = (fl, a, na) => {
        const r = rd(a, na).localeCompare(rd(this.stackArg(4), this.stackArg(5)), "en-US", {
          sensitivity: P(fl) & 1 ? "accent" : "variant",
        });
        return r === 0 ? 2n : r < 0 ? 1n : 3n;
      };
      (put(K + "CompareStringEx", (loc, fl, a, na) => cmp(fl, a, na)),
        put(K + "CompareStringW", (lc, fl, a, na) => cmp(fl, a, na)));
      const lcmap = (wide) => (src, n, dst, cap, fl) => {
        const f = P(fl),
          cnt = I(n);
        let s = wide
          ? cnt < 0
            ? (readW(P(src)) ?? "")
            : readWN(P(src), cnt)
          : cnt < 0
            ? (readA(P(src)) ?? "")
            : new TextDecoder("latin1").decode(u8().slice(P(src), P(src) + cnt));
        const term = cnt < 0;
        if (f & 1024) {
          const key = [];
          for (const ch of f & 1 ? s.toLowerCase() : s) {
            const c = ch.charCodeAt(0);
            key.push(c >> 8, c & 255);
          }
          return (
            key.push(1, 1, 1, 1, 0),
            I(cap)
              ? I(cap) < key.length
                ? fail(122)
                : (u8().set(key, P(dst)), BigInt(key.length))
              : BigInt(key.length)
          );
        }
        f & 256 ? (s = s.toLowerCase()) : f & 512 && (s = s.toUpperCase());
        const len = s.length + (term ? 1 : 0);
        if (!I(cap)) return BigInt(len);
        if (I(cap) < len) return fail(122);
        if (wide) {
          const d = dv();
          for (let i = 0; i < s.length; i++) d.setUint16(P(dst) + i * 2, s.charCodeAt(i), !0);
          term && d.setUint16(P(dst) + s.length * 2, 0, !0);
        } else {
          for (let i = 0; i < s.length; i++) u8()[P(dst) + i] = s.charCodeAt(i) & 255;
          term && (u8()[P(dst) + s.length] = 0);
        }
        return BigInt(len);
      };
      (def(K + "LCMapStringW", (lc, fl, src, n) => lcmap(!0)(src, n, this.stackArg(4), this.stackArg(5), fl)),
        def(K + "LCMapStringA", (lc, fl, src, n) => lcmap(!1)(src, n, this.stackArg(4), this.stackArg(5), fl)),
        def(K + "LCMapStringEx", (loc, fl, src, n) => lcmap(!0)(src, n, this.stackArg(4), this.stackArg(5), fl)));
      const ctype1 = (c) => {
          const ch = String.fromCharCode(c);
          let t = 0;
          return (
            /\p{Lu}/u.test(ch) && (t |= 1),
            /\p{Ll}/u.test(ch) && (t |= 2),
            /\p{Nd}/u.test(ch) && (t |= 4),
            /\s/u.test(ch) && (t |= 8),
            /[\p{P}\p{S}]/u.test(ch) && (t |= 16),
            /\p{Cc}/u.test(ch) && (t |= 32),
            (c === 32 || c === 9) && (t |= 64),
            /[0-9A-Fa-f]/.test(ch) && (t |= 128),
            /\p{L}/u.test(ch) && (t |= 256),
            c !== 65535 && !(c >= 55296 && c <= 57343) && (t |= 512),
            t
          );
        },
        strType = (wide) => (type, src, n, out) => {
          const cnt = I(n),
            s = wide
              ? cnt < 0
                ? (readW(P(src)) ?? "")
                : readWN(P(src), cnt)
              : cnt < 0
                ? (readA(P(src)) ?? "")
                : new TextDecoder("latin1").decode(u8().slice(P(src), P(src) + cnt));
          if (!P(out)) return fail(87);
          const d = dv(),
            ty = P(type);
          for (let i = 0; i < s.length; i++) d.setUint16(P(out) + i * 2, ty === 1 ? ctype1(s.charCodeAt(i)) : 0, !0);
          return ok();
        };
      (def(K + "GetStringTypeW", strType(!0)),
        def(K + "GetStringTypeExW", (lc, type, src, n) => strType(!0)(type, src, n, this.stackArg(4))),
        def(K + "GetStringTypeA", (lc, type, src, n) => strType(!1)(type, src, n, this.stackArg(4))),
        def(K + "GetStringTypeExA", (lc, type, src, n) => strType(!1)(type, src, n, this.stackArg(4))),
        def(K + "GetCPInfo", (cp, p) => {
          const c = P(cp),
            a = P(p);
          if (!a) return fail(87);
          const d = dv();
          return (u8().fill(0, a, a + 20), d.setUint32(a, c === 65001 ? 4 : 1, !0), d.setUint8(a + 4, 63), ok());
        }),
        put(K + "GetCPInfoExW", (cp, fl, p) => {
          const r = callShim(K + "GetCPInfo", cp, p);
          if (r && P(p)) {
            const d = dv(),
              a = P(p);
            (d.setUint16(a + 20, 63, !0),
              d.setUint32(a + 22, P(cp) === 0 ? 1252 : P(cp), !0),
              u8().fill(0, a + 26, a + 26 + 520));
          }
          return r;
        }),
        put(K + "GetCurrentProcessorNumber", () => 0n));
    }
    {
      const env = new Map(
          Object.entries({
            ALLUSERSPROFILE: "C:\\ProgramData",
            APPDATA: "C:\\GD",
            LOCALAPPDATA: "C:\\GD",
            USERPROFILE: "C:\\GD",
            HOMEDRIVE: "C:",
            HOMEPATH: "\\GD",
            TEMP: "C:\\GD\\temp",
            TMP: "C:\\GD\\temp",
            USERNAME: "Player",
            USERDOMAIN: "GDWEB",
            COMPUTERNAME: "GDWEB",
            LOGONSERVER: "\\\\GDWEB",
            OS: "Windows_NT",
            SystemDrive: "C:",
            SystemRoot: "C:\\Windows",
            windir: "C:\\Windows",
            ComSpec: "C:\\Windows\\system32\\cmd.exe",
            ProgramData: "C:\\ProgramData",
            ProgramFiles: "C:\\Program Files",
            "ProgramFiles(x86)": "C:\\Program Files (x86)",
            ProgramW6432: "C:\\Program Files",
            CommonProgramFiles: "C:\\Program Files\\Common Files",
            PUBLIC: "C:\\Users\\Public",
            PATH: "C:\\Windows\\system32;C:\\Windows",
            PATHEXT: ".COM;.EXE;.BAT;.CMD",
            NUMBER_OF_PROCESSORS: "2",
            PROCESSOR_ARCHITECTURE: "AMD64",
            PROCESSOR_LEVEL: "6",
            PROCESSOR_IDENTIFIER: "Intel64 Family 6 Model 158 Stepping 10, GenuineIntel",
            SteamAppId: "322170",
            SteamGameId: "322170",
          }).map(([k, v]) => [k.toUpperCase(), { k, v }]),
        ),
        get = (n) => (n == null ? void 0 : env.get(n.toUpperCase())?.v),
        set = (n, v) => {
          n &&
            (v == null ? env.delete(n.toUpperCase()) : env.set(n.toUpperCase(), { k: n, v }),
            cache.delete(n.toUpperCase()));
        },
        cache = new Map(),
        getenvP = (n, wide) => {
          const v = get(n);
          if (v === void 0) return 0n;
          const ck = (wide ? "W:" : "A:") + n.toUpperCase();
          let c = cache.get(ck);
          return ((!c || c.v !== v) && ((c = { v, p: wide ? allocW(v) : allocA(v) }), cache.set(ck, c)), BigInt(c.p));
        },
        EV = "api-ms-win-crt-environment-l1-1-0.dll!";
      (def(EV + "getenv", (n) => getenvP(readA(P(n)), !1)),
        def(EV + "_wgetenv", (n) => getenvP(readW(P(n)), !0)),
        def(EV + "getenv_s", (pRet, buf, cnt, n) => {
          const v = get(readA(P(n)));
          return (
            P(pRet) && dv().setBigUint64(P(pRet), BigInt(v === void 0 ? 0 : v.length + 1), !0),
            v === void 0
              ? (P(buf) && Number(cnt) && (u8()[P(buf)] = 0), 0n)
              : P(buf)
                ? Number(cnt) < v.length + 1
                  ? BigInt(ERANGE)
                  : (putA1(P(buf), v), 0n)
                : 0n
          );
        }),
        put(EV + "_dupenv_s", (pp, pn, n) => {
          const v = get(readA(P(n)));
          return (
            P(pp) && dv().setBigUint64(P(pp), v === void 0 ? 0n : BigInt(allocA(v)), !0),
            P(pn) && dv().setBigUint64(P(pn), BigInt(v === void 0 ? 0 : v.length + 1), !0),
            0n
          );
        }),
        put(EV + "_putenv", (s) => {
          const t = readA(P(s)) ?? "",
            i = t.indexOf("=");
          return i <= 0 ? -1n : (set(t.slice(0, i), t.slice(i + 1) || null), 0n);
        }),
        put(EV + "_putenv_s", (n, v) => (set(readA(P(n)), readA(P(v)) || null), 0n)));
      const gev = (wide) => (n, buf, size) => {
        const v = get(wide ? readW(P(n)) : readA(P(n)));
        return v === void 0 ? fail(203) : outStr(wide, buf, size, v);
      };
      (def(K + "GetEnvironmentVariableW", gev(!0)),
        def(K + "GetEnvironmentVariableA", gev(!1)),
        def(K + "SetEnvironmentVariableW", (n, v) => (set(readW(P(n)), P(v) ? readW(P(v)) : null), ok())),
        def(K + "SetEnvironmentVariableA", (n, v) => (set(readA(P(n)), P(v) ? readA(P(v)) : null), ok())));
      const expand = (s) => s.replace(/%([^%]+)%/g, (m, k) => get(k) ?? m);
      (put(K + "ExpandEnvironmentStringsW", (src, dst, size) => {
        const r = expand(readW(P(src)) ?? "");
        return (P(dst) && P(size) >= r.length + 1 && putW(P(dst), r), BigInt(r.length + 1));
      }),
        put(K + "ExpandEnvironmentStringsA", (src, dst, size) => {
          const r = expand(readA(P(src)) ?? "");
          return (P(dst) && P(size) >= r.length + 1 && putA1(P(dst), r), BigInt(r.length + 1));
        }));
      const block = () =>
        [...env.values()]
          .sort((a, b) => (a.k.toUpperCase() < b.k.toUpperCase() ? -1 : 1))
          .map((x) => `${x.k}=${x.v}`)
          .join("\0") + "\0\0";
      (def(K + "GetEnvironmentStringsW", () => {
        const s = block(),
          p = alloc(s.length * 2 + 2);
        return (putW(p, s), BigInt(p));
      }),
        def(K + "GetEnvironmentStrings", () => {
          const s = block(),
            p = alloc(s.length + 1);
          return (putA1(p, s), BigInt(p));
        }),
        def(K + "GetEnvironmentStringsA", e[K + "GetEnvironmentStrings"]),
        def(K + "FreeEnvironmentStringsW", (p) => (P(p) && this.releaseBlock(P(p)), 1n)),
        def(K + "FreeEnvironmentStringsA", e[K + "FreeEnvironmentStringsW"]));
    }
    {
      const sysDir = (wide, s) => (buf, n) => outStr(wide, buf, n, s);
      (put(K + "GetSystemDirectoryW", sysDir(!0, "C:\\Windows\\system32")),
        put(K + "GetSystemDirectoryA", sysDir(!1, "C:\\Windows\\system32")),
        put(K + "GetWindowsDirectoryW", sysDir(!0, "C:\\Windows")),
        put(K + "GetWindowsDirectoryA", sysDir(!1, "C:\\Windows")),
        put(K + "GetSystemWindowsDirectoryW", sysDir(!0, "C:\\Windows")),
        put(K + "GetSystemWow64DirectoryW", () => fail(120)),
        put(K + "GetTempPathA", (n, buf) => outStr(!1, buf, n, "C:\\GD\\temp\\")),
        put(K + "GetTempPath2W", (n, buf) => callShim(K + "GetTempPathW", n, buf)),
        put(K + "GetComputerNameW", (buf, pn) => {
          const s = "GDWEB";
          return dv().getUint32(P(pn), !0) < s.length + 1
            ? (dv().setUint32(P(pn), s.length + 1, !0), fail(111))
            : (putW(P(buf), s), dv().setUint32(P(pn), s.length, !0), ok());
        }),
        put(K + "GetComputerNameA", (buf, pn) => {
          const s = "GDWEB";
          return dv().getUint32(P(pn), !0) < s.length + 1
            ? (dv().setUint32(P(pn), s.length + 1, !0), fail(111))
            : (putA1(P(buf), s), dv().setUint32(P(pn), s.length, !0), ok());
        }),
        put(ADV + "GetUserNameW", (buf, pn) => {
          const s = "Player",
            n = dv().getUint32(P(pn), !0);
          return (dv().setUint32(P(pn), s.length + 1, !0), n < s.length + 1 ? fail(122) : (putW(P(buf), s), ok()));
        }),
        put(ADV + "GetUserNameA", (buf, pn) => {
          const s = "Player",
            n = dv().getUint32(P(pn), !0);
          return (dv().setUint32(P(pn), s.length + 1, !0), n < s.length + 1 ? fail(122) : (putA1(P(buf), s), ok()));
        }));
      const vol = (wide) => (root, nameBuf, nameSize, pSerial) => {
        const r = (P(root) ? (wide ? readW(P(root)) : readA(P(root))) : "C:\\").toUpperCase();
        if (!/^C:\\?$/.test(r)) return fail(3);
        (P(nameBuf) && P(nameSize) && (wide ? putW(P(nameBuf), "") : (u8()[P(nameBuf)] = 0)),
          P(pSerial) && dv().setUint32(P(pSerial), seedHash("vol"), !0));
        const fb = P(this.stackArg(6)),
          fs = P(this.stackArg(7)),
          mx = P(this.stackArg(4)),
          fl = P(this.stackArg(5));
        return (
          mx && dv().setUint32(mx, 255, !0),
          fl && dv().setUint32(fl, 65472255, !0),
          fb && fs >= 5 && (wide ? putW(fb, "NTFS") : putA1(fb, "NTFS")),
          ok()
        );
      };
      (put(K + "GetVolumeInformationW", vol(!0)), put(K + "GetVolumeInformationA", vol(!1)));
      const space = (wide) => (root, pSpc, pBps, pFree) => {
        const d = dv(),
          tc = P(this.stackArg(4));
        return (
          P(pSpc) && d.setUint32(P(pSpc), 8, !0),
          P(pBps) && d.setUint32(P(pBps), 512, !0),
          P(pFree) && d.setUint32(P(pFree), 16 * 1024 * 1024, !0),
          tc && d.setUint32(tc, 32 * 1024 * 1024, !0),
          ok()
        );
      };
      (put(K + "GetDiskFreeSpaceW", space(!0)),
        put(K + "GetDiskFreeSpaceA", space(!1)),
        put(K + "GetLogicalDrives", () => 4n),
        put(K + "GetDriveTypeW", (r) => (/^c:/i.test(readW(P(r)) ?? "C:") ? 3n : 1n)),
        put(K + "GetDriveTypeA", (r) => (/^c:/i.test(readA(P(r)) ?? "C:") ? 3n : 1n)),
        put(K + "GetSystemFirmwareTable", () => fail(50)),
        put(K + "EnumSystemFirmwareTables", () => fail(50)));
      const verOk = (p) => {
        const d = dv(),
          a = P(p),
          maj = d.getUint32(a + 4, !0),
          min = d.getUint32(a + 8, !0),
          bld = d.getUint32(a + 12, !0);
        return maj < 10 || (maj === 10 && (min < 0 || (min === 0 && bld <= 19045)));
      };
      (put(K + "VerifyVersionInfoW", (p) => (verOk(p) ? ok() : fail(1150))),
        put(K + "VerifyVersionInfoA", (p) => (verOk(p) ? ok() : fail(1150))),
        put(ADV + "GetCurrentHwProfileA", (p) => {
          const a = P(p);
          return a ? (zero(a, 123), putA1(a + 4, "{" + guidOf() + "}"), putA1(a + 43, "Profile 1"), ok()) : fail(87);
        }),
        put(ADV + "GetCurrentHwProfileW", (p) => {
          const a = P(p);
          return a ? (zero(a, 242), putW(a + 4, "{" + guidOf() + "}"), putW(a + 82, "Profile 1"), ok()) : fail(87);
        }));
    }
    {
      const sidLen = (p) => 8 + 4 * u8()[p + 1],
        valid = (p) => !!p && u8()[p] === 1 && u8()[p + 1] <= 15;
      (put(ADV + "IsValidSid", (p) => BigInt(valid(P(p)) ? 1 : 0)),
        put(ADV + "GetLengthSid", (p) => BigInt(valid(P(p)) ? sidLen(P(p)) : 0)),
        put(ADV + "CopySid", (n, dst, src) => {
          const s = P(src),
            l = sidLen(s);
          return valid(s) ? (P(n) < l ? fail(122) : (u8().copyWithin(P(dst), s, s + l), ok())) : fail(1337);
        }),
        put(ADV + "EqualSid", (a, b) => {
          const x = P(a),
            y = P(b),
            l = sidLen(x);
          if (l !== sidLen(y)) return 0n;
          for (let i = 0; i < l; i++) if (u8()[x + i] !== u8()[y + i]) return 0n;
          return 1n;
        }),
        put(ADV + "ConvertSidToStringSidW", (sid, pp) => {
          const s = P(sid);
          if (!valid(s)) return fail(1337);
          const d = dv(),
            m = u8(),
            n = m[s + 1];
          let auth = 0;
          for (let i = 0; i < 6; i++) auth = auth * 256 + m[s + 2 + i];
          let str = `S-1-${auth}`;
          for (let i = 0; i < n; i++) str += "-" + d.getUint32(s + 8 + i * 4, !0);
          return (dv().setBigUint64(P(pp), BigInt(allocW(str)), !0), ok());
        }));
    }
    (put(ADV + "RegisterEventSourceW", (srv, src) => ((this._w32evsrc = readW(P(src)) ?? "app"), 0xe7e70000n)),
      put(ADV + "RegisterEventSourceA", (srv, src) => ((this._w32evsrc = readA(P(src)) ?? "app"), 0xe7e70000n)),
      put(ADV + "DeregisterEventSource", () => ok()),
      put(ADV + "ReportEventW", (h, type, cat, id) => {
        const n = P(this.stackArg(5)),
          arr = P(this.stackArg(7)),
          parts = [];
        for (let i = 0; i < n && arr; i++) parts.push(readW(P(dv().getBigUint64(arr + i * 8, !0))) ?? "");
        return (`${this._w32evsrc ?? "app"}${P(type)}`, P(id) & 65535, `${parts.join(" | ")}`, ok());
      }),
      put(ADV + "ReportEventA", (h, type, cat, id) => {
        const n = P(this.stackArg(5)),
          arr = P(this.stackArg(7)),
          parts = [];
        for (let i = 0; i < n && arr; i++) parts.push(readA(P(dv().getBigUint64(arr + i * 8, !0))) ?? "");
        return (`${this._w32evsrc ?? "app"}${P(type)}`, P(id) & 65535, `${parts.join(" | ")}`, ok());
      }));
    {
      const ROOTS = {
          2147483648: "HKCR",
          2147483649: "HKCU",
          2147483650: "HKLM",
          2147483651: "HKU",
          2147483653: "HKCC",
        },
        keys = new Map(),
        norm = (s) =>
          s
            .replace(/\//g, "\\")
            .replace(/\\+/g, "\\")
            .replace(/^\\|\\$/g, ""),
        mk = (path) => {
          let k = keys.get(path.toLowerCase());
          if (k) return k;
          const i = path.lastIndexOf("\\");
          return (
            i > 0 && mk(path.slice(0, i)),
            (k = { path, values: new Map(), ft: nowFt() }),
            keys.set(path.toLowerCase(), k),
            k
          );
        },
        sz = (s) => {
          const b = new Uint8Array(s.length * 2 + 2);
          for (let i = 0; i < s.length; i++)
            ((b[i * 2] = s.charCodeAt(i) & 255), (b[i * 2 + 1] = s.charCodeAt(i) >> 8));
          return { type: 1, data: b };
        },
        dw = (n) => {
          const b = new Uint8Array(4);
          return (new DataView(b.buffer).setUint32(0, n >>> 0, !0), { type: 4, data: b });
        },
        setV = (path, name, v) => {
          mk(path).values.set(name.toLowerCase(), { name, ...v });
        };
      for (const r of Object.values(ROOTS)) mk(r);
      for (const p of [
        "HKCU\\Software",
        "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion",
        "HKLM\\SOFTWARE",
        "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion",
        "HKLM\\SYSTEM\\CurrentControlSet\\Control",
      ])
        mk(p);
      const CV2 = "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion";
      (setV(CV2, "ProductName", sz("Windows 10 Pro")),
        setV(CV2, "EditionID", sz("Professional")),
        setV(CV2, "InstallationType", sz("Client")),
        setV(CV2, "CurrentVersion", sz("6.3")),
        setV(CV2, "CurrentBuild", sz("19045")),
        setV(CV2, "CurrentBuildNumber", sz("19045")),
        setV(CV2, "DisplayVersion", sz("22H2")),
        setV(CV2, "ReleaseId", sz("2009")),
        setV(CV2, "CurrentMajorVersionNumber", dw(10)),
        setV(CV2, "CurrentMinorVersionNumber", dw(0)),
        setV(CV2, "UBR", dw(3803)),
        mk("HKLM\\SOFTWARE\\Microsoft\\Cryptography").values.set("machineguid", {
          name: "MachineGuid",
          type: 1,
          get data() {
            return sz(guidOf()).data;
          },
        }));
      const CPU = "HKLM\\HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\0";
      (setV(CPU, "ProcessorNameString", sz("WebAssembly Virtual CPU")),
        setV(CPU, "VendorIdentifier", sz("GenuineIntel")),
        setV(CPU, "~MHz", dw(3e3)),
        mk("HKLM\\HARDWARE\\DESCRIPTION\\System\\CentralProcessor\\1"));
      const handles = new Map();
      let nextHk = 16318464;
      const pathOf = (h) => {
          const v = P(h);
          return ROOTS[v] ?? handles.get(v) ?? null;
        },
        sub = (h, s) => {
          const base = pathOf(h);
          if (base == null) return null;
          const t = norm(s ?? "");
          return t ? base + "\\" + t : base;
        },
        hOut = (pp, path) => {
          if (!P(pp)) return;
          const h = nextHk;
          ((nextHk += 4), handles.set(h, keys.get(path.toLowerCase()).path), dv().setBigUint64(P(pp), BigInt(h), !0));
        },
        rs = (wide, p) => (P(p) ? (wide ? readW(P(p)) : readA(P(p))) : ""),
        openK = (wide, h, s, pp) => {
          const path = sub(h, rs(wide, s));
          return path == null
            ? 6n
            : keys.has(path.toLowerCase())
              ? (hOut(pp, path), 0n)
              : (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 2n);
        };
      (def(ADV + "RegOpenKeyExW", (h, s) => openK(!0, h, s, this.stackArg(4))),
        def(ADV + "RegOpenKeyExA", (h, s) => openK(!1, h, s, this.stackArg(4))),
        def(ADV + "RegOpenKeyW", (h, s, pp) => openK(!0, h, s, pp)),
        def(ADV + "RegOpenKeyA", (h, s, pp) => openK(!1, h, s, pp)),
        def(ADV + "RegOpenCurrentUser", (sam, pp) => (hOut(pp, "HKCU"), 0n)));
      const create = (wide) => (h, s) => {
        const path = sub(h, rs(wide, s));
        if (path == null) return 6n;
        const existed = keys.has(path.toLowerCase());
        (mk(path), hOut(this.stackArg(7), path));
        const disp = P(this.stackArg(8));
        return (disp && dv().setUint32(disp, existed ? 2 : 1, !0), 0n);
      };
      (def(ADV + "RegCreateKeyExW", create(!0)),
        def(ADV + "RegCreateKeyExA", create(!1)),
        def(ADV + "RegCreateKeyW", (h, s, pp) => {
          const path = sub(h, readW(P(s)) ?? "");
          return path == null ? 6n : (mk(path), hOut(pp, path), 0n);
        }),
        def(ADV + "RegCreateKeyA", (h, s, pp) => {
          const path = sub(h, readA(P(s)) ?? "");
          return path == null ? 6n : (mk(path), hOut(pp, path), 0n);
        }),
        def(ADV + "RegCloseKey", (h) => (handles.delete(P(h)) || ROOTS[P(h)] ? 0n : 6n)));
      const toA = (v) => {
          if (v.type !== 1 && v.type !== 2 && v.type !== 7) return v.data;
          const s = new TextDecoder("utf-16le").decode(v.data),
            b = new Uint8Array(s.length);
          for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) < 256 ? s.charCodeAt(i) : 63;
          return b;
        },
        fromA = (type, b) => {
          if (type !== 1 && type !== 2 && type !== 7) return b;
          const o = new Uint8Array(b.length * 2);
          for (let i = 0; i < b.length; i++) o[i * 2] = b[i];
          return o;
        },
        deliver = (bytes, type, pType, pData, pcb) => {
          const d = dv();
          if ((P(pType) && d.setUint32(P(pType), type, !0), !P(pcb))) return P(pData) ? 87n : 0n;
          const cap = d.getUint32(P(pcb), !0);
          return (
            d.setUint32(P(pcb), bytes.length, !0),
            P(pData) ? (cap < bytes.length ? 234n : (u8().set(bytes, P(pData)), 0n)) : 0n
          );
        },
        query = (wide) => (h, name, res, pType) => {
          const path = pathOf(h);
          if (path == null) return 6n;
          const k = keys.get(path.toLowerCase()),
            v = k?.values.get((rs(wide, name) ?? "").toLowerCase());
          return v ? deliver(wide ? v.data : toA(v), v.type, pType, this.stackArg(4), this.stackArg(5)) : 2n;
        };
      (def(ADV + "RegQueryValueExW", query(!0)), def(ADV + "RegQueryValueExA", query(!1)));
      const getv = (wide) => (h, s, name, flags) => {
        const pType = this.stackArg(4),
          path = sub(h, rs(wide, s));
        if (path == null) return 6n;
        const k = keys.get(path.toLowerCase());
        if (!k) return 2n;
        const v = k.values.get((rs(wide, name) ?? "").toLowerCase());
        if (!v) return 2n;
        const want = P(flags) & 65535,
          bit = { 1: 2, 2: 4, 3: 8, 4: 16, 7: 32, 11: 64, 0: 1 }[v.type] ?? 0;
        return want && want !== 65535 && !(want & bit)
          ? 1630n
          : deliver(wide ? v.data : toA(v), v.type, pType, this.stackArg(5), this.stackArg(6));
      };
      (def(ADV + "RegGetValueW", getv(!0)), def(ADV + "RegGetValueA", getv(!1)));
      const setval = (wide) => (h, name, res, type) => {
        const path = pathOf(h);
        if (path == null) return 6n;
        const data = P(this.stackArg(4)),
          cb = P(this.stackArg(5)),
          raw = u8().slice(data, data + cb);
        return (setV(path, rs(wide, name) ?? "", { type: P(type), data: wide ? raw : fromA(P(type), raw) }), 0n);
      };
      (def(ADV + "RegSetValueExW", setval(!0)), def(ADV + "RegSetValueExA", setval(!1)));
      const setkv = (wide) => (h, s, name, type) => {
        const path = sub(h, rs(wide, s));
        if (path == null) return 6n;
        mk(path);
        const data = P(this.stackArg(4)),
          cb = P(this.stackArg(5)),
          raw = u8().slice(data, data + cb);
        return (setV(path, rs(wide, name) ?? "", { type: P(type), data: wide ? raw : fromA(P(type), raw) }), 0n);
      };
      (def(ADV + "RegSetKeyValueW", setkv(!0)), def(ADV + "RegSetKeyValueA", setkv(!1)));
      const delv = (wide) => (h, name) => {
        const path = pathOf(h);
        return path == null
          ? 6n
          : keys.get(path.toLowerCase())?.values.delete((rs(wide, name) ?? "").toLowerCase())
            ? 0n
            : 2n;
      };
      (def(ADV + "RegDeleteValueW", delv(!0)), def(ADV + "RegDeleteValueA", delv(!1)));
      const delTree = (path, self) => {
          const lp = path.toLowerCase();
          let n = 0;
          for (const k of [...keys.keys()]) (k.startsWith(lp + "\\") || (self && k === lp)) && (keys.delete(k), n++);
          return n;
        },
        delk = (wide, tree) => (h, s) => {
          const path = sub(h, rs(wide, s));
          if (path == null) return 6n;
          const lp = path.toLowerCase();
          return keys.has(lp)
            ? Object.values(ROOTS).some((r) => r.toLowerCase() === lp) ||
              (!tree && [...keys.keys()].some((k) => k.startsWith(lp + "\\")))
              ? 5n
              : (tree && P(s) && rs(wide, s)
                  ? delTree(path, !0)
                  : tree
                    ? (delTree(path, !1), keys.get(lp).values.clear())
                    : keys.delete(lp),
                0n)
            : 2n;
        };
      (def(ADV + "RegDeleteKeyW", delk(!0, !1)),
        def(ADV + "RegDeleteKeyA", delk(!1, !1)),
        def(ADV + "RegDeleteKeyExW", delk(!0, !1)),
        def(ADV + "RegDeleteKeyExA", delk(!1, !1)),
        def(ADV + "RegDeleteTreeW", delk(!0, !0)),
        def(ADV + "RegDeleteTreeA", delk(!1, !0)));
      const kids = (path) => {
          const lp = path.toLowerCase(),
            out = [];
          for (const k of keys.values()) {
            const kl = k.path.toLowerCase();
            kl.startsWith(lp + "\\") && !kl.slice(lp.length + 1).includes("\\") && out.push(k);
          }
          return out.sort((a, b) => (a.path.toLowerCase() < b.path.toLowerCase() ? -1 : 1));
        },
        enumKey = (wide) => (h, idx, buf, pcch) => {
          const path = pathOf(h);
          if (path == null) return 6n;
          const k = kids(path)[P(idx)];
          if (!k) return 259n;
          const name = k.path.slice(k.path.lastIndexOf("\\") + 1);
          if (dv().getUint32(P(pcch), !0) < name.length + 1) return 234n;
          (wide ? putW(P(buf), name) : putA1(P(buf), name), dv().setUint32(P(pcch), name.length, !0));
          const ft = P(this.stackArg(7));
          return (ft && dv().setBigUint64(ft, k.ft, !0), 0n);
        };
      (def(ADV + "RegEnumKeyExW", enumKey(!0)),
        def(ADV + "RegEnumKeyExA", enumKey(!1)),
        def(ADV + "RegEnumKeyW", (h, i, buf, n) => {
          const c = alloc(4);
          dv().setUint32(c, P(n), !0);
          const r = enumKey(!0)(h, i, buf, c);
          return (this.releaseBlock(c), r);
        }));
      const enumVal = (wide) => (h, idx, buf, pcch) => {
        const pType = this.stackArg(5),
          path = pathOf(h);
        if (path == null) return 6n;
        const v = [...(keys.get(path.toLowerCase())?.values.values() ?? [])][P(idx)];
        return v
          ? dv().getUint32(P(pcch), !0) < v.name.length + 1
            ? 234n
            : (wide ? putW(P(buf), v.name) : putA1(P(buf), v.name),
              dv().setUint32(P(pcch), v.name.length, !0),
              deliver(wide ? v.data : toA(v), v.type, pType, this.stackArg(6), this.stackArg(7)))
          : 259n;
      };
      (def(ADV + "RegEnumValueW", enumVal(!0)), def(ADV + "RegEnumValueA", enumVal(!1)));
      const qinfo = (h, cls, pcls) => {
        const pSub = this.stackArg(4),
          pMaxSub = this.stackArg(5),
          path = pathOf(h);
        if (path == null) return 6n;
        const k = keys.get(path.toLowerCase()),
          ks = kids(path),
          vs = [...(k?.values.values() ?? [])],
          d = dv(),
          w = (p, v) => {
            P(p) && d.setUint32(P(p), v, !0);
          };
        return (
          w(pSub, ks.length),
          w(pMaxSub, Math.max(0, ...ks.map((x) => x.path.length - x.path.lastIndexOf("\\") - 1))),
          w(this.stackArg(6), 0),
          w(this.stackArg(7), vs.length),
          w(this.stackArg(8), Math.max(0, ...vs.map((x) => x.name.length))),
          w(this.stackArg(9), Math.max(0, ...vs.map((x) => x.data.length))),
          w(this.stackArg(10), 0),
          P(this.stackArg(11)) && d.setBigUint64(P(this.stackArg(11)), k?.ft ?? 0n, !0),
          P(pcls) && d.setUint32(P(pcls), 0, !0),
          0n
        );
      };
      (def(ADV + "RegQueryInfoKeyW", qinfo),
        def(ADV + "RegQueryInfoKeyA", qinfo),
        def(ADV + "RegNotifyChangeKeyValue", () => 0n));
      {
        const REG = overlayKey("C:\\GD\\GeometryDash\\.web-registry.json"),
          builtin = new Map([...keys].map(([k, v]) => [k, new Set(v.values.keys())]));
        let loaded = !1,
          timer = null;
        const b64 = (u) => {
            let s = "";
            for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
            return btoa(s);
          },
          unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
          load = () => {
            if (loaded) return;
            loaded = !0;
            const raw = fileOverlay.get(REG);
            if (raw)
              try {
                const j = JSON.parse(new TextDecoder().decode(raw));
                for (const [path, vals] of Object.entries(j.keys ?? {})) {
                  mk(path);
                  for (const [name, type, data] of vals) setV(path, name, { type, data: unb64(data) });
                }
              } catch (err) {
                "" + ((err && err.message) || err);
              }
          },
          save = () => {
            timer = null;
            const out = {};
            for (const [lk, k] of keys) {
              const b = builtin.get(lk),
                vals = [...k.values.values()]
                  .filter((v) => !b || !b.has(v.name.toLowerCase()))
                  .map((v) => [v.name, v.type, b64(v.data)]);
              (!b || vals.length) && (out[k.path] = vals);
            }
            const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, keys: out }));
            fileOverlay.set(REG, bytes);
            try {
              FileIO.onPersist?.(REG, bytes);
            } catch {}
          },
          dirty = () => {
            timer === null && (timer = setTimeout(save, 300));
          },
          WRITES = /^Reg(SetValue|SetKeyValue|CreateKey|DeleteValue|DeleteKey|DeleteTree|CopyTree|RenameKey)/;
        for (const k of Object.keys(e)) {
          if (!k.startsWith(ADV + "Reg") || typeof e[k] != "function") continue;
          const f = e[k],
            w = WRITES.test(k.slice(ADV.length));
          e[k] = (...a) => {
            load();
            const r = f(...a);
            return (w && !r && dirty(), r);
          };
        }
      }
      def(ADV + "RegFlushKey", () => 0n);
    }
    {
      let coInit = 0;
      const ci = () => (coInit++ ? 1n : 0n),
        cu = () => {
          coInit > 0 && coInit--;
        };
      (put(OLE + "CoInitialize", ci),
        put(OLE + "CoInitializeEx", ci),
        put(OLE + "OleInitialize", ci),
        put(OLE + "CoUninitialize", cu),
        put(OLE + "OleUninitialize", cu),
        put("api-ms-win-core-com-l1-1-0.dll!CoInitializeEx", ci),
        put(OLE + "CoCreateInstance", (clsid, outer, ctx, iid) => {
          const pp = P(this.stackArg(4));
          return (pp && dv().setBigUint64(pp, 0n, !0), 0x80040154n);
        }),
        put(OLE + "CoCreateInstanceEx", () => 0x80040154n),
        put(OLE + "CoGetClassObject", () => {
          const pp = P(this.stackArg(4));
          return (pp && dv().setBigUint64(pp, 0n, !0), 0x80040154n);
        }),
        put(OLE + "CoCreateGuid", (p) => {
          if (!P(p)) return 0x80070057n;
          const b = new Uint8Array(16);
          return (
            crypto.getRandomValues(b),
            (b[7] = (b[7] & 15) | 64),
            (b[8] = (b[8] & 63) | 128),
            u8().set(b, P(p)),
            0n
          );
        }),
        put(OLE + "PropVariantClear", (p) => (P(p) && zero(P(p), 24), 0n)),
        put(OLE + "ReleaseStgMedium", () => {}),
        put(OLE + "RevokeDragDrop", () => 0n),
        put(OLE + "RegisterDragDrop", () => 0n),
        put(
          "api-ms-win-core-com-l1-1-0.dll!CoCreateFreeThreadedMarshaler",
          (o, pp) => (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 0x80004001n),
        ),
        put(
          "api-ms-win-core-winrt-l1-1-0.dll!RoGetActivationFactory",
          (c, iid, pp) => (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 0x80040154n),
        ),
        put("api-ms-win-core-winrt-error-l1-1-1.dll!RoOriginateLanguageException", () => 0n));
      const OA = "oleaut32.dll!",
        bstr = (src, n) => {
          const p = alloc(4 + n * 2 + 2);
          return (
            dv().setUint32(p, n * 2, !0),
            src && u8().copyWithin(p + 4, src, src + n * 2),
            dv().setUint16(p + 4 + n * 2, 0, !0),
            BigInt(p + 4)
          );
        };
      (put(OA + "#2", (s) => (P(s) ? bstr(P(s), strlenW(P(s))) : 0n)),
        put(OA + "#4", (s, n) => bstr(P(s), P(n))),
        put(OA + "#150", (s, n) => {
          const p = alloc(4 + P(n) + 2);
          return (
            dv().setUint32(p, P(n), !0),
            P(s) && u8().copyWithin(p + 4, P(s), P(s) + P(n)),
            dv().setUint16(p + 4 + P(n), 0, !0),
            BigInt(p + 4)
          );
        }),
        put(OA + "#6", (b) => {
          P(b) && this.releaseBlock(P(b) - 4);
        }),
        put(OA + "#7", (b) => BigInt(P(b) ? dv().getUint32(P(b) - 4, !0) >>> 1 : 0)),
        put(OA + "#149", (b) => BigInt(P(b) ? dv().getUint32(P(b) - 4, !0) : 0)),
        put(OA + "#8", (v) => {
          P(v) && zero(P(v), 24);
        }),
        put(OA + "#9", (v) => {
          const p = P(v);
          return p
            ? (dv().getUint16(p, !0) === 8 && e[OA + "#6"](dv().getBigUint64(p + 8, !0)), zero(p, 24), 0n)
            : 0x80070057n;
        }),
        put(OA + "#200", (r, pp) => (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 1n)),
        put(OA + "#201", () => 0n));
      for (const o of ["#16", "#23", "#24", "#26"]) put(OA + o, () => 0x80070057n);
      put(OA + "#411", () => 0n);
    }
    {
      const nul = (pp) => {
        P(pp) && dv().setBigUint64(P(pp), 0n, !0);
      };
      (put("dxgi.dll!CreateDXGIFactory", (iid, pp) => (nul(pp), 0x887a0004n)),
        put("dxgi.dll!CreateDXGIFactory1", (iid, pp) => (nul(pp), 0x887a0004n)),
        put("dxgi.dll!CreateDXGIFactory2", (f, iid, pp) => (nul(pp), 0x887a0004n)),
        put("d3d11.dll!D3D11CreateDevice", () => {
          for (const i of [7, 9]) nul(this.stackArg(i));
          return 0x887a0004n;
        }),
        put("d3d11.dll!D3D11CreateDeviceAndSwapChain", () => {
          for (const i of [8, 9, 11]) nul(this.stackArg(i));
          return 0x887a0004n;
        }),
        put("d2d1.dll!#1", (t, iid, opt, pp) => (nul(pp), 0x80004001n)),
        put("d2d1.dll!D2D1CreateFactory", (t, iid, opt, pp) => (nul(pp), 0x80004001n)),
        put("dcomp.dll!DCompositionCreateDevice", (d, iid, pp) => (nul(pp), 0x80004001n)),
        put("dwmapi.dll!DwmExtendFrameIntoClientArea", () => 0n),
        put("dwmapi.dll!DwmSetWindowAttribute", () => 0n),
        put("dwmapi.dll!DwmGetWindowAttribute", () => 0x80070057n));
    }
    {
      const C = "crypt32.dll!";
      (put(C + "CertOpenStore", () => ok(0xcafe1000n)),
        put(C + "CertFindCertificateInStore", () => fail(2148081668)),
        put(C + "CertFreeCertificateContext", () => 1n),
        put(C + "CertDuplicateCertificateContext", (c) => big(c)),
        put(C + "CertGetCertificateContextProperty", () => fail(2148081668)),
        put(C + "CertGetEnhancedKeyUsage", () => fail(2148081668)),
        put(C + "CertGetIntendedKeyUsage", () => ok(0n)),
        put(C + "CertGetCertificateChain", () => fail(2148204810)),
        put(C + "CertFreeCertificateChain", () => {}),
        put(C + "CertAddEncodedCertificateToStore", () => fail(2148086027)));
    }
    for (const n of [
      "SymInitialize",
      "SymInitializeW",
      "SymCleanup",
      "SymFromAddr",
      "SymFromAddrW",
      "SymGetLineFromAddr64",
      "SymGetLineFromAddrW64",
      "StackWalk64",
      "StackWalkEx",
      "SymGetSearchPathW",
      "SymSetSearchPathW",
      "SymRefreshModuleList",
      "SymLoadModuleExW",
      "MiniDumpWriteDump",
    ])
      put("dbghelp.dll!" + n, () => fail(50));
    (put("dbghelp.dll!SymSetOptions", (o) => big(o)),
      put("dbghelp.dll!SymGetOptions", () => 0n),
      put("dbghelp.dll!SymFunctionTableAccess64", () => 0n),
      put("dbghelp.dll!SymGetModuleBase64", () => 0n),
      put("dbghelp.dll!UnDecorateSymbolName", (n, out, size) => {
        const s = readA(P(n)) ?? "";
        if (!P(out) || !P(size)) return 0n;
        const t = s.slice(0, P(size) - 1);
        return (putA1(P(out), t), BigInt(t.length));
      }));
    {
      const IM = "imm32.dll!";
      for (const n of [
        "ImmGetContext",
        "ImmAssociateContext",
        "ImmGetDefaultIMEWnd",
        "ImmCreateContext",
        "ImmReleaseContext",
        "ImmSetCompositionWindow",
        "ImmSetCandidateWindow",
        "ImmNotifyIME",
        "ImmAssociateContextEx",
        "ImmSetOpenStatus",
        "ImmGetOpenStatus",
        "ImmSetCompositionStringW",
        "ImmDestroyContext",
        "ImmGetCompositionStringW",
        "ImmGetCandidateListW",
      ])
        put(IM + n, () => 0n);
    }
    {
      const ks = (this.keyState ??= new Uint8Array(256)),
        latched = (this.keyLatched ??= new Uint8Array(256));
      (def(U + "GetAsyncKeyState", (vk) => {
        const v = P(vk) & 255,
          down = ks[v] & 128,
          l = latched[v];
        return ((latched[v] = 0), BigInt((down ? 32768 : 0) | l));
      }),
        def(U + "GetKeyState", (vk) => {
          const v = ks[P(vk) & 255];
          return BigInt((v & 128 ? 65408 : 0) | (v & 1));
        }),
        def(U + "GetKeyboardState", (p) => (P(p) ? (u8().set(ks, P(p)), ok()) : fail(87))),
        put(U + "SetKeyboardState", (p) => (P(p) && ks.set(u8().subarray(P(p), P(p) + 256)), ok())),
        put(U + "GetLastInputInfo", (p) =>
          P(p)
            ? (dv().setUint32(P(p) + 4, Math.floor(this.lastInputAt ?? performance.now()) >>> 0, !0), ok())
            : fail(87),
        ),
        put(U + "GetMessageExtraInfo", () => 0n),
        put(U + "GetMessagePos", () => BigInt((((this.cursorY & 65535) << 16) | (this.cursorX & 65535)) >>> 0)),
        put(U + "VkKeyScanW", (c) => {
          const ch = String.fromCharCode(P(c) & 65535);
          return /[a-z0-9]/.test(ch)
            ? BigInt(ch.toUpperCase().charCodeAt(0))
            : /[A-Z]/.test(ch)
              ? BigInt(256 | ch.charCodeAt(0))
              : BigInt(
                  {
                    " ": 32,
                    "\r": 13,
                    "	": 9,
                    "\b": 8,
                    ";": 186,
                    "=": 187,
                    ",": 188,
                    "-": 189,
                    ".": 190,
                    "/": 191,
                    "`": 192,
                    "[": 219,
                    "\\": 220,
                    "]": 221,
                    "'": 222,
                    ":": 442,
                    "+": 443,
                    "<": 444,
                    _: 445,
                    ">": 446,
                    "?": 447,
                    "~": 448,
                    "{": 475,
                    "|": 476,
                    "}": 477,
                    '"': 478,
                    "!": 305,
                    "@": 306,
                    "#": 307,
                    $: 308,
                    "%": 309,
                    "^": 310,
                    "&": 311,
                    "*": 312,
                    "(": 313,
                    ")": 304,
                  }[ch] ?? 65535,
                );
        }),
        put(U + "VkKeyScanA", e[U + "VkKeyScanW"]),
        def(U + "SetCursorPos", (x, y) => ((this.cursorX = I(x)), (this.cursorY = I(y)), ok())));
      let shown = 0;
      def(U + "ShowCursor", (s) => {
        shown += P(s) ? 1 : -1;
        try {
          G.__gdWin?.({ cursor: shown >= 0 });
        } catch {}
        return BigInt(shown);
      });
      const CSS = {
          32512: "default",
          32513: "text",
          32514: "wait",
          32515: "crosshair",
          32516: "default",
          32640: "default",
          32641: "default",
          32642: "nwse-resize",
          32643: "nesw-resize",
          32644: "ew-resize",
          32645: "ns-resize",
          32646: "move",
          32648: "not-allowed",
          32649: "pointer",
          32650: "progress",
          32651: "help",
        },
        loadCur = (h, id) => {
          const v = P(id);
          return !P(h) && CSS[v] ? BigInt(8126464 + v) : 0x7c7f00n;
        };
      (def(U + "LoadCursorW", loadCur), def(U + "LoadCursorA", loadCur));
      let cursor = 0x7c7f00n;
      (def(U + "SetCursor", (h) => {
        const o = cursor,
          v = P(h);
        cursor = big(h);
        const css = v ? (CSS[v - 8126464] ?? "default") : "none";
        try {
          G.__gdWin?.({ css });
        } catch {}
        return o;
      }),
        put(U + "GetCursor", () => cursor),
        put(U + "DestroyCursor", () => 1n));
      let capture = 0n;
      (def(U + "SetCapture", (h) => {
        const o = capture;
        return ((capture = big(h)), o);
      }),
        def(U + "ReleaseCapture", () => ((capture = 0n), 1n)),
        put(U + "GetCapture", () => capture),
        put(U + "SendInput", () => fail(5)));
    }
    {
      const W = 1n,
        isWin = (h) => P(h) === 1 || (P(h) >= 256 && P(h) < 4096);
      (put(U + "WindowFromDC", () => W),
        put(U + "IsWindow", (h) => BigInt(isWin(h) ? 1 : 0)),
        put(U + "IsWindowEnabled", (h) => BigInt(isWin(h) ? 1 : 0)),
        put(U + "IsWindowUnicode", () => 1n),
        put(U + "IsIconic", () => 0n),
        put(U + "IsZoomed", () => 0n),
        put(U + "IsChild", () => 0n),
        put(U + "GetParent", () => fail(0, 0n)),
        put(U + "GetWindow", () => fail(0, 0n)),
        put(U + "GetTopWindow", () => W),
        put(U + "GetShellWindow", () => 0x10010n),
        put(U + "GetClassLongPtrA", () => 0n),
        put(U + "GetClassLongPtrW", () => 0n),
        put(U + "SetParent", () => 0x10010n),
        put(U + "AttachThreadInput", () => 1n),
        put(U + "EnumChildWindows", () => 1n),
        put(
          U + "EnumThreadWindows",
          (tid, cb, lp) => (this.callGuest && big(cb) && this.callGuest(big(cb), W, big(lp)), 1n),
        ),
        put(U + "EnumWindows", (cb, lp) => (this.callGuest && big(cb) && this.callGuest(big(cb), W, big(lp)), 1n)),
        put(U + "GetWindowInfo", (h, p) => {
          const a = P(p);
          if (!a) return fail(87);
          const [w, hh] = gdFrame(),
            d = dv();
          (zero(a, 60), d.setUint32(a, 60, !0));
          for (const o of [4, 20]) (d.setInt32(a + o + 8, w, !0), d.setInt32(a + o + 12, hh, !0));
          return (d.setUint32(a + 36, 382664704, !0), d.setUint32(a + 44, 1, !0), ok());
        }),
        put(U + "MapWindowPoints", () => 0n),
        put(U + "InvalidateRect", () => 1n),
        put(U + "ValidateRect", () => 1n),
        put(U + "ValidateRgn", () => 1n),
        put(U + "RedrawWindow", () => 1n),
        put(U + "GetUpdateRgn", () => 1n),
        put(U + "GetUpdateRect", (h, r) => (P(r) && zero(P(r), 16), 0n)),
        put(U + "BeginPaint", (h, ps) => (P(ps) && zero(P(ps), 72), P(ps) && dv().setBigUint64(P(ps), 1n, !0), 1n)),
        put(U + "EndPaint", () => 1n));
      for (const n of ["CreateCaret", "DestroyCaret", "SetCaretPos", "ShowCaret", "HideCaret"]) put(U + n, () => 1n);
      (put(U + "GetCaretPos", (p) => (P(p) && dv().setBigUint64(P(p), 0n, !0), 1n)),
        put(U + "MessageBeep", () => 1n),
        put(U + "SetLayeredWindowAttributes", () => 1n),
        put(U + "UpdateLayeredWindow", () => 1n),
        put(U + "SetWindowDisplayAffinity", () => 1n),
        put(U + "GetWindowDisplayAffinity", (h, p) => (P(p) && dv().setUint32(P(p), 0, !0), 1n)),
        put(U + "EnableMenuItem", () => 0xffffffffn),
        put(U + "GetDlgItem", () => fail(1421, 0n)),
        put(U + "LoadIconA", () => 0x10005n),
        put(U + "LoadIconW", () => 0x10005n),
        put(U + "LoadImageA", () => 0x10003n),
        put(U + "CreateIconIndirect", () => 0x10007n),
        put(U + "CreateIconFromResourceEx", () => 0x10007n),
        put(U + "CopyIcon", (h) => big(h)),
        put(U + "DestroyCursor", () => 1n),
        put(U + "GetIconInfo", () => fail(1402)),
        put(U + "MonitorFromRect", () => 0x20001n),
        put(U + "MonitorFromPoint", () => 0x20001n),
        put(U + "GetMonitorInfoA", (h, mi) => {
          const a = P(mi);
          if (!a) return fail(87);
          const d = dv(),
            cb = d.getUint32(a, !0),
            [w, hh] = gdFrame();
          for (const o of [4, 20])
            (d.setInt32(a + o, 0, !0),
              d.setInt32(a + o + 4, 0, !0),
              d.setInt32(a + o + 8, w, !0),
              d.setInt32(a + o + 12, hh, !0));
          return (d.setUint32(a + 36, 1, !0), cb >= 72 && putA1(a + 40, "\\\\.\\DISPLAY1"), ok());
        }));
      const post = (h, msg, wp, lp) =>
        !isWin(h) && P(h) !== 0
          ? fail(1400)
          : (this.inputQueue.push({ msg: P(msg), wParam: big(wp), lParam: big(lp) }), ok());
      (put(U + "PostMessageW", post),
        put(U + "PostMessageA", post),
        put(U + "SendNotifyMessageW", post),
        put(U + "PostThreadMessageW", (t, msg, wp, lp) => post(0, msg, wp, lp)));
      const send = (h, msg, wp, lp) => {
        if (!isWin(h)) return fail(1400);
        const proc = P(h) === 1 ? this.wndProc : big(callShim(U + "GetWindowLongPtrW", h, -4));
        return proc && this.callGuest ? big(this.callGuest(big(proc), big(h), big(msg), big(wp), big(lp)) ?? 0n) : 0n;
      };
      (put(U + "SendMessageW", send),
        put(U + "SendMessageA", send),
        put(U + "SendMessageTimeoutW", (h, msg, wp, lp) => {
          const r = send(h, msg, wp, lp),
            pr = P(this.stackArg(6));
          return (pr && dv().setBigUint64(pr, r, !0), 1n);
        }),
        put(U + "DispatchMessageA", (m) => callShim(U + "DispatchMessageW", m)),
        put(U + "IsDialogMessageW", () => 0n),
        put(U + "IsDialogMessageA", () => 0n));
    }
    {
      const LABELS = [
          ["OK"],
          ["OK", "Cancel"],
          ["Abort", "Retry", "Ignore"],
          ["Yes", "No", "Cancel"],
          ["Yes", "No"],
          ["Retry", "Cancel"],
          ["Cancel", "Try Again", "Continue"],
        ],
        IDS = [[1], [1, 2], [3, 4, 5], [6, 7, 2], [6, 7], [4, 2], [2, 10, 11]],
        box = (wide) => (h, text, cap, type) => {
          const t = P(type),
            kind = Math.min(t & 15, 6),
            def0 = Math.min((t >> 8) & 15, IDS[kind].length - 1),
            msg = (wide ? readW(P(text)) : readA(P(text))) ?? "",
            title = (P(cap) ? (wide ? readW(P(cap)) : readA(P(cap))) : null) ?? "Error";
          `${title}${msg.slice(0, 2e3)}`;
          const icon =
              (t & 240) === 16
                ? "error"
                : (t & 240) === 48
                  ? "warning"
                  : (t & 240) === 64
                    ? "info"
                    : (t & 240) === 32
                      ? "question"
                      : "",
            r =
              typeof G.__gdPageCall == "function"
                ? G.__gdPageCall("msgbox", { text: msg, title, buttons: LABELS[kind], def: def0, icon }, 0)
                : null,
            i = typeof r == "number" && r >= 0 && r < IDS[kind].length ? r : def0;
          return BigInt(IDS[kind][i]);
        };
      (def(U + "MessageBoxW", box(!0)),
        def(U + "MessageBoxA", box(!1)),
        def(U + "MessageBoxExW", box(!0)),
        def(U + "MessageBoxExA", box(!1)),
        put(U + "MessageBoxTimeoutW", box(!0)));
    }
    {
      const g0 = e[U + "GetClipboardData"],
        a0 = e[U + "IsClipboardFormatAvailable"],
        c0 = e[U + "CloseClipboard"],
        o0 = e[U + "OpenClipboard"];
      let fresh = !1;
      const refresh = () => {
        if (fresh || ((fresh = !0), typeof G.__gdPageCall != "function")) return;
        const r = G.__gdPageCall("clipread", null, 3e3);
        typeof r == "string" && (G.__gdClipboard = r);
      };
      (def(U + "OpenClipboard", (h) => ((fresh = !1), o0 ? o0(h) : 1n)),
        def(U + "GetClipboardData", (f) => (refresh(), g0(f))),
        def(U + "IsClipboardFormatAvailable", (f) => (refresh(), a0(f))),
        def(U + "CloseClipboard", () => {
          const before = G.__gdClipboard,
            r = c0();
          if (G.__gdClipboard !== before && typeof G.__gdClipboard == "string")
            try {
              G.__gdPageCall?.("clipwrite", G.__gdClipboard, -1);
            } catch {}
          return r;
        }),
        put(U + "CountClipboardFormats", () => (refresh(), G.__gdClipboard ? 2n : 0n)),
        put(U + "EnumClipboardFormats", (f) => {
          if ((refresh(), !G.__gdClipboard)) return 0n;
          const c = P(f);
          return c === 0 ? 13n : c === 13 ? 1n : 0n;
        }),
        put(U + "GetClipboardSequenceNumber", () => BigInt(G.__gdClipSeq ?? 1)),
        put(U + "GetClipboardOwner", () => 0n),
        put(U + "GetOpenClipboardWindow", () => 0n),
        put(U + "RegisterClipboardFormatW", () => 0xc100n),
        put(U + "RegisterClipboardFormatA", () => 0xc100n));
    }
    {
      const KF = {
          "3eb685db-65f9-4cf6-a03a-e3ef65729f3d": "C:\\GD",
          "f1b32785-6fba-4fcf-9d55-7b8e7f157091": "C:\\GD",
          "a520a1a4-1780-4ff6-bd18-167343c5af16": "C:\\GD",
          "5e6c858f-0e22-4760-9afe-ea3317b67173": "C:\\GD",
          "fdd39ad0-238f-46af-adb4-6c85480369c7": "C:\\GD\\Documents",
          "b4bfcc3a-db2c-424c-b029-7fe99a87c641": "C:\\GD\\Desktop",
          "374de290-123f-4565-9164-39c4925e467b": "C:\\GD\\Downloads",
          "33e28130-4e1e-4676-835a-98395c3bc3bb": "C:\\GD\\Pictures",
          "4bd8d571-6d19-48d3-be97-422220080e43": "C:\\GD\\Music",
          "18989b1d-99b5-455b-841c-ab7c74e4ddfc": "C:\\GD\\Videos",
          "4c5c32ff-bb9d-43b0-b5b4-2d72e54eaaa4": "C:\\GD\\Saved Games",
          "62ab5d82-fdc1-4dc3-a9dd-070d1d495d97": "C:\\ProgramData",
          "f38bf404-1d43-42f2-9305-67de0b28fc23": "C:\\Windows",
          "1ac14e77-02e7-4e5d-b744-2eb1ae5198b7": "C:\\Windows\\system32",
          "905e63b6-c1bf-494e-b29c-65b732d3d21a": "C:\\Program Files",
          "7c5a40ef-a0fb-4bfc-874a-c0f2e0b9fa8e": "C:\\Program Files (x86)",
          "fd228cb7-ae11-4ae3-864c-16f3910ab8fe": "C:\\Windows\\Fonts",
          "8983036c-27c0-404b-8f08-102d10dcfd74": "C:\\GD\\SendTo",
        },
        CSIDL = {
          0: "C:\\GD\\Desktop",
          5: "C:\\GD\\Documents",
          13: "C:\\GD\\Music",
          14: "C:\\GD\\Videos",
          16: "C:\\GD\\Desktop",
          20: "C:\\Windows\\Fonts",
          26: "C:\\GD",
          28: "C:\\GD",
          35: "C:\\ProgramData",
          36: "C:\\Windows",
          37: "C:\\Windows\\system32",
          38: "C:\\Program Files",
          39: "C:\\GD\\Pictures",
          40: "C:\\GD",
          42: "C:\\Program Files (x86)",
        },
        guidStr = (p) => {
          const d = dv(),
            b = u8(),
            h = (i) => b[p + i].toString(16).padStart(2, "0");
          return `${d.getUint32(p, !0).toString(16).padStart(8, "0")}-${d
            .getUint16(p + 4, !0)
            .toString(16)
            .padStart(4, "0")}-${d
            .getUint16(p + 6, !0)
            .toString(16)
            .padStart(4, "0")}-${h(8)}${h(9)}-${h(10)}${h(11)}${h(12)}${h(13)}${h(14)}${h(15)}`;
        },
        mkdirs = (path) => {
          const w = allocW(path);
          (callShim(SH + "SHCreateDirectoryExW", 0, w, 0), this.releaseBlock(w));
        };
      (put(SH + "SHGetKnownFolderPath", (rfid, flags, tok, pp) => {
        const path = P(rfid) ? KF[guidStr(P(rfid))] : void 0;
        return (
          P(pp) && dv().setBigUint64(P(pp), 0n, !0),
          path
            ? (P(flags) & 32768 && mkdirs(path), P(pp) && dv().setBigUint64(P(pp), BigInt(allocW(path)), !0), 0n)
            : 0x80070002n
        );
      }),
        put(SH + "SHGetSpecialFolderPathW", (h, buf, csidl, create) => {
          const path = CSIDL[I(csidl) & 255];
          return path ? (P(create) && mkdirs(path), putW(P(buf), path), 1n) : 0n;
        }),
        put(SH + "SHGetSpecialFolderPathA", (h, buf, csidl, create) => {
          const path = CSIDL[I(csidl) & 255];
          return path ? (P(create) && mkdirs(path), putA1(P(buf), path), 1n) : 0n;
        }),
        put(
          SH + "SHCreateItemFromParsingName",
          (p, bc, iid, pp) => (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 0x80004001n),
        ),
        put(SH + "#155", (p) => {
          P(p) && this.releaseBlock(P(p));
        }),
        put(SH + "#190", () => 0n),
        put(SH + "ILFree", e[SH + "#155"]),
        put(SH + "ILCreateFromPathW", () => 0n),
        put(SH + "SHOpenFolderAndSelectItems", () => 0x80004001n),
        put(SH + "ExtractAssociatedIconW", () => 0n),
        put(SH + "ExtractIconW", () => 0n),
        put(SH + "SHFileOperationW", () => 0x78n),
        put(SH + "SHGetFileInfoW", () => 0n),
        put(SH + "DragAcceptFiles", () => {}),
        put(SH + "DragFinish", (h) => {
          P(h) && this.releaseBlock(P(h));
        }));
      const dropNames = (h) => {
          const p = P(h),
            d = dv(),
            off = d.getUint32(p, !0),
            wide = d.getUint32(p + 16, !0) !== 0,
            out = [];
          for (let q = p + off; ;) {
            const s = wide ? readW(q) : readA(q);
            if (!s) break;
            (out.push(s), (q += wide ? (s.length + 1) * 2 : new TextEncoder().encode(s).length + 1));
          }
          return out;
        },
        dq = (wide) => (h, i, buf, cch) => {
          const names = P(h) ? dropNames(h) : [];
          if (P(i) === 4294967295) return BigInt(names.length);
          const s = names[P(i)];
          if (s === void 0) return 0n;
          if (!P(buf)) return BigInt(s.length);
          const t = s.slice(0, Math.max(0, P(cch) - 1));
          return (wide ? putW(P(buf), t) : putA1(P(buf), t), BigInt(t.length));
        };
      (put(SH + "DragQueryFileW", dq(!0)),
        put(SH + "DragQueryFileA", dq(!1)),
        put(
          SH + "DragQueryPoint",
          (h, pt) => (P(pt) && P(h) && dv().setBigUint64(P(pt), dv().getBigUint64(P(h) + 4, !0), !0), 0n),
        ));
    }
    {
      const M = "winmm.dll!";
      (put(M + "midiInGetNumDevs", () => 0n), put(M + "midiOutGetNumDevs", () => 0n));
      for (const n of [
        "midiInGetDevCapsW",
        "midiOutGetDevCapsW",
        "midiInGetDevCapsA",
        "midiOutGetDevCapsA",
        "midiInOpen",
        "midiOutOpen",
        "midiInMessage",
        "midiOutMessage",
        "midiOutShortMsg",
      ])
        put(M + n, () => 2n);
      (put(M + "PlaySoundA", (n) => (P(n) ? 0n : 1n)),
        put(M + "PlaySoundW", (n) => (P(n) ? 0n : 1n)),
        put(M + "waveOutGetNumDevs", () => 0n));
    }
    for (const dll of ["api-ms-win-crt-heap-l1-1-0.dll", "ucrtbase.dll"])
      (put(dll + "!_aligned_malloc", (size, align) => {
        const a = Math.max(16, P(align));
        if (a & (a - 1)) return (errnoSet(EINVAL), 0n);
        const raw = alloc(P(size) + a + 16),
          p = Math.ceil((raw + 16) / a) * a;
        return (dv().setBigUint64(p - 8, BigInt(raw), !0), dv().setBigUint64(p - 16, BigInt(P(size)), !0), BigInt(p));
      }),
        put(dll + "!_aligned_free", (p) => {
          P(p) && this.releaseBlock(Number(dv().getBigUint64(P(p) - 8, !0)));
        }),
        put(dll + "!_aligned_realloc", (p, size, align) => {
          const q = Number(callShim(dll + "!_aligned_malloc", size, align));
          if (P(p) && q) {
            const raw = Number(dv().getBigUint64(P(p) - 8, !0)),
              cap = Number(dv().getBigUint64(P(p) - 16, !0));
            (u8().copyWithin(q, P(p), P(p) + Math.max(0, Math.min(cap, P(size)))), this.releaseBlock(raw));
          }
          return BigInt(q);
        }));
    (put(RT + "_wassert", (msg, file, line) => {
      const err = new Error(
        `GUEST TERMINATED: assertion failed: ${readW(P(msg), 400)} (${readW(P(file), 260)}:${P(line)})`,
      );
      throw ((err.guestCall = "_wassert"), err);
    }),
      put(RT + "_assert", (msg, file, line) => {
        const err = new Error(
          `GUEST TERMINATED: assertion failed: ${readA(P(msg), 400)} (${readA(P(file), 260)}:${P(line)})`,
        );
        throw ((err.guestCall = "_assert"), err);
      }));
    {
      let th = 0n;
      (put(RT + "set_terminate", (f) => {
        const o = th;
        return ((th = big(f)), o);
      }),
        put(RT + "_get_terminate", () => th));
    }
    (put(U + "GetProcessWindowStation", () => 0x7e0n),
      put(U + "GetThreadDesktop", () => 0x7e4n),
      put(U + "GetUserObjectInformationW", (h, idx, buf, len) => {
        const need = P(this.stackArg(4)),
          i = P(idx),
          name = i === 2 ? (P(h) === 2016 ? "WinSta0" : "Default") : null,
          size = i === 1 ? 12 : name ? name.length * 2 + 2 : 0;
        return size
          ? (need && dv().setUint32(need, size, !0),
            P(len) < size || !P(buf)
              ? fail(122)
              : (i === 1 ? (zero(P(buf), 12), dv().setUint32(P(buf) + 8, 1, !0)) : putW(P(buf), name), ok()))
          : fail(87);
      }),
      put(U + "SetWindowTextW", (h, s) => {
        try {
          G.__gdSetTitle?.(readW(P(s), 400) ?? "");
        } catch {}
        return 1n;
      }),
      put("gdi32.dll!CreateFontW", (hgt, wid, esc, ori) => {
        const lf = alloc(92),
          d = dv(),
          s = (i) => P(this.stackArg(i));
        (zero(lf, 92), [I(hgt), I(wid), I(esc), I(ori), s(4)].forEach((v, i) => d.setInt32(lf + i * 4, v | 0, !0)));
        for (let i = 5; i <= 12; i++) u8()[lf + 20 + (i - 5)] = s(i) & 255;
        const face = readW(s(13), 31) ?? "";
        putW(lf + 28, face);
        const r = callShim("gdi32.dll!CreateFontIndirectW", lf);
        return (this.releaseBlock(lf), r);
      }));
    {
      const hashes = (() => {
          const rotl = (x, n) => (x << n) | (x >>> (32 - n)),
            rotr = (x, n) => (x >>> n) | (x << (32 - n)),
            pad = (m, le, lenBytes = 8) => {
              const bl = lenBytes === 16 ? 128 : 64,
                n = m.length,
                total = Math.ceil((n + 1 + lenBytes) / bl) * bl,
                b = new Uint8Array(total);
              (b.set(m), (b[n] = 128));
              const bits = BigInt(n) * 8n;
              for (let i = 0; i < 8; i++)
                b[le ? total - 8 + i : total - 1 - i] = Number((bits >> BigInt(8 * i)) & 0xffn);
              return b;
            },
            md5 = (m) => {
              const K2 = [],
                S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
              for (let i = 0; i < 64; i++) K2[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
              const b = pad(m, !0),
                d = new DataView(b.buffer);
              let a0 = 1732584193,
                b0 = -271733879,
                c0 = -1732584194,
                d0 = 271733878;
              for (let o = 0; o < b.length; o += 64) {
                let A = a0,
                  B = b0,
                  C = c0,
                  D = d0;
                for (let i = 0; i < 64; i++) {
                  let F, g;
                  (i < 16
                    ? ((F = (B & C) | (~B & D)), (g = i))
                    : i < 32
                      ? ((F = (D & B) | (~D & C)), (g = (5 * i + 1) % 16))
                      : i < 48
                        ? ((F = B ^ C ^ D), (g = (3 * i + 5) % 16))
                        : ((F = C ^ (B | ~D)), (g = (7 * i) % 16)),
                    (F = (F + A + K2[i] + d.getUint32(o + g * 4, !0)) | 0),
                    (A = D),
                    (D = C),
                    (C = B),
                    (B = (B + rotl(F, S[(i >> 4) * 4 + (i & 3)])) | 0));
                }
                ((a0 = (a0 + A) | 0), (b0 = (b0 + B) | 0), (c0 = (c0 + C) | 0), (d0 = (d0 + D) | 0));
              }
              const out = new Uint8Array(16),
                od = new DataView(out.buffer);
              return ([a0, b0, c0, d0].forEach((v, i) => od.setUint32(i * 4, v, !0)), out);
            },
            sha1 = (m) => {
              const b = pad(m, !1),
                d = new DataView(b.buffer),
                w = new Int32Array(80);
              let h = [1732584193, -271733879, -1732584194, 271733878, -1009589776];
              for (let o = 0; o < b.length; o += 64) {
                for (let i = 0; i < 16; i++) w[i] = d.getInt32(o + i * 4);
                for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
                let [A, B, C, D, E] = h;
                for (let i = 0; i < 80; i++) {
                  const f =
                      i < 20
                        ? (B & C) | (~B & D)
                        : i < 40
                          ? B ^ C ^ D
                          : i < 60
                            ? (B & C) | (B & D) | (C & D)
                            : B ^ C ^ D,
                    k = i < 20 ? 1518500249 : i < 40 ? 1859775393 : i < 60 ? -1894007588 : -899497514,
                    t = (rotl(A, 5) + f + E + k + w[i]) | 0;
                  ((E = D), (D = C), (C = rotl(B, 30)), (B = A), (A = t));
                }
                h = [h[0] + A, h[1] + B, h[2] + C, h[3] + D, h[4] + E].map((x) => x | 0);
              }
              const out = new Uint8Array(20),
                od = new DataView(out.buffer);
              return (h.forEach((v, i) => od.setInt32(i * 4, v)), out);
            },
            K256 = [
              1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080,
              310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774,
              264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808,
              3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291,
              1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771,
              3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571,
              1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474,
              2756734187, 3204031479, 3329325298,
            ],
            sha256 = (m) => {
              const b = pad(m, !1),
                d = new DataView(b.buffer),
                w = new Int32Array(64);
              let h = [
                1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225,
              ].map((x) => x | 0);
              for (let o = 0; o < b.length; o += 64) {
                for (let i = 0; i < 16; i++) w[i] = d.getInt32(o + i * 4);
                for (let i = 16; i < 64; i++) {
                  const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3),
                    s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
                  w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
                }
                let [A, B, C, D, E, F, G2, H] = h;
                for (let i = 0; i < 64; i++) {
                  const t1 =
                      (H + (rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25)) + ((E & F) ^ (~E & G2)) + K256[i] + w[i]) | 0,
                    t2 = ((rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
                  ((H = G2), (G2 = F), (F = E), (E = (D + t1) | 0), (D = C), (C = B), (B = A), (A = (t1 + t2) | 0));
                }
                h = [A, B, C, D, E, F, G2, H].map((x, i) => (h[i] + x) | 0);
              }
              const out = new Uint8Array(32),
                od = new DataView(out.buffer);
              return (h.forEach((v, i) => od.setInt32(i * 4, v)), out);
            },
            M64 = (1n << 64n) - 1n,
            r64 = (x, n) => ((x >> n) | (x << (64n - n))) & M64,
            K512 = [
              "428a2f98d728ae22",
              "7137449123ef65cd",
              "b5c0fbcfec4d3b2f",
              "e9b5dba58189dbbc",
              "3956c25bf348b538",
              "59f111f1b605d019",
              "923f82a4af194f9b",
              "ab1c5ed5da6d8118",
              "d807aa98a3030242",
              "12835b0145706fbe",
              "243185be4ee4b28c",
              "550c7dc3d5ffb4e2",
              "72be5d74f27b896f",
              "80deb1fe3b1696b1",
              "9bdc06a725c71235",
              "c19bf174cf692694",
              "e49b69c19ef14ad2",
              "efbe4786384f25e3",
              "0fc19dc68b8cd5b5",
              "240ca1cc77ac9c65",
              "2de92c6f592b0275",
              "4a7484aa6ea6e483",
              "5cb0a9dcbd41fbd4",
              "76f988da831153b5",
              "983e5152ee66dfab",
              "a831c66d2db43210",
              "b00327c898fb213f",
              "bf597fc7beef0ee4",
              "c6e00bf33da88fc2",
              "d5a79147930aa725",
              "06ca6351e003826f",
              "142929670a0e6e70",
              "27b70a8546d22ffc",
              "2e1b21385c26c926",
              "4d2c6dfc5ac42aed",
              "53380d139d95b3df",
              "650a73548baf63de",
              "766a0abb3c77b2a8",
              "81c2c92e47edaee6",
              "92722c851482353b",
              "a2bfe8a14cf10364",
              "a81a664bbc423001",
              "c24b8b70d0f89791",
              "c76c51a30654be30",
              "d192e819d6ef5218",
              "d69906245565a910",
              "f40e35855771202a",
              "106aa07032bbd1b8",
              "19a4c116b8d2d0c8",
              "1e376c085141ab53",
              "2748774cdf8eeb99",
              "34b0bcb5e19b48a8",
              "391c0cb3c5c95a63",
              "4ed8aa4ae3418acb",
              "5b9cca4f7763e373",
              "682e6ff3d6b2b8a3",
              "748f82ee5defb2fc",
              "78a5636f43172f60",
              "84c87814a1f0ab72",
              "8cc702081a6439ec",
              "90befffa23631e28",
              "a4506cebde82bde9",
              "bef9a3f7b2c67915",
              "c67178f2e372532b",
              "ca273eceea26619c",
              "d186b8c721c0c207",
              "eada7dd6cde0eb1e",
              "f57d4f7fee6ed178",
              "06f067aa72176fba",
              "0a637dc5a2c898a6",
              "113f9804bef90dae",
              "1b710b35131c471b",
              "28db77f523047d84",
              "32caab7b40c72493",
              "3c9ebe0a15c9bebc",
              "431d67c49c100d4c",
              "4cc5d4becb3e42b6",
              "597f299cfc657e2a",
              "5fcb6fab3ad6faec",
              "6c44198c4a475817",
            ].map((x) => BigInt("0x" + x)),
            sha512 = (m, init, outLen) => {
              const b = pad(m, !1, 16),
                d = new DataView(b.buffer),
                w = new Array(80);
              let h = init.map((x) => BigInt("0x" + x));
              for (let o = 0; o < b.length; o += 128) {
                for (let i = 0; i < 16; i++) w[i] = d.getBigUint64(o + i * 8);
                for (let i = 16; i < 80; i++) {
                  const s0 = r64(w[i - 15], 1n) ^ r64(w[i - 15], 8n) ^ (w[i - 15] >> 7n),
                    s1 = r64(w[i - 2], 19n) ^ r64(w[i - 2], 61n) ^ (w[i - 2] >> 6n);
                  w[i] = (w[i - 16] + s0 + w[i - 7] + s1) & M64;
                }
                let [A, B, C, D, E, F, G2, H] = h;
                for (let i = 0; i < 80; i++) {
                  const t1 =
                      (H + (r64(E, 14n) ^ r64(E, 18n) ^ r64(E, 41n)) + ((E & F) ^ (~E & M64 & G2)) + K512[i] + w[i]) &
                      M64,
                    t2 = ((r64(A, 28n) ^ r64(A, 34n) ^ r64(A, 39n)) + ((A & B) ^ (A & C) ^ (B & C))) & M64;
                  ((H = G2), (G2 = F), (F = E), (E = (D + t1) & M64), (D = C), (C = B), (B = A), (A = (t1 + t2) & M64));
                }
                h = [A, B, C, D, E, F, G2, H].map((x, i) => (h[i] + x) & M64);
              }
              const out = new Uint8Array(64),
                od = new DataView(out.buffer);
              return (h.forEach((v, i) => od.setBigUint64(i * 8, v)), out.slice(0, outLen));
            },
            I512 = [
              "6a09e667f3bcc908",
              "bb67ae8584caa73b",
              "3c6ef372fe94f82b",
              "a54ff53a5f1d36f1",
              "510e527fade682d1",
              "9b05688c2b3e6c1f",
              "1f83d9abfb41bd6b",
              "5be0cd19137e2179",
            ],
            I384 = [
              "cbbb9d5dc1059ed8",
              "629a292a367cd507",
              "9159015a3070dd17",
              "152fecd8f70e5939",
              "67332667ffc00b31",
              "8eb44a8768581511",
              "db0c2e0d64f98fa7",
              "47b5481dbefa4fa4",
            ];
          return {
            MD5: { fn: md5, len: 16, block: 64 },
            SHA1: { fn: sha1, len: 20, block: 64 },
            SHA256: { fn: sha256, len: 32, block: 64 },
            SHA384: { fn: (m) => sha512(m, I384, 48), len: 48, block: 128 },
            SHA512: { fn: (m) => sha512(m, I512, 64), len: 64, block: 128 },
          };
        })(),
        hmac = (H, key, msg) => {
          let k = key.length > H.block ? H.fn(key) : key;
          const kb = new Uint8Array(H.block);
          kb.set(k);
          const ip = kb.map((x) => x ^ 54),
            op = kb.map((x) => x ^ 92),
            inner = new Uint8Array(H.block + msg.length);
          (inner.set(ip), inner.set(msg, H.block));
          const ih = H.fn(inner),
            outer = new Uint8Array(H.block + ih.length);
          return (outer.set(op), outer.set(ih, H.block), H.fn(outer));
        },
        cat = (parts) => {
          const n = parts.reduce((a, p) => a + p.length, 0),
            o = new Uint8Array(n);
          let i = 0;
          for (const p of parts) (o.set(p, i), (i += p.length));
          return o;
        },
        objs = new Map();
      let nextH = 8060928;
      const newH = (o) => {
          const h = nextH;
          return ((nextH += 16), objs.set(h, o), BigInt(h));
        },
        BC = "bcrypt.dll!";
      (def(BC + "BCryptOpenAlgorithmProvider", (ph, id, impl, flags) => {
        const name = (readW(P(id)) ?? "").toUpperCase(),
          H = hashes[name];
        return !H || !P(ph)
          ? (P(ph) && dv().setBigUint64(P(ph), 0n, !0), 0xc0000225n)
          : (dv().setBigUint64(P(ph), newH({ kind: "alg", H, name, hmac: (P(flags) & 8) !== 0 }), !0), 0n);
      }),
        def(BC + "BCryptCloseAlgorithmProvider", (h) => (objs.delete(P(h)) ? 0n : 0xc0000008n)),
        def(BC + "BCryptCreateHash", (ha, ph) => {
          const a = objs.get(P(ha));
          if (a?.kind !== "alg" || !P(ph)) return 0xc0000008n;
          const key = P(this.stackArg(4)),
            kl = P(this.stackArg(5)),
            k = a.hmac && key ? u8().slice(key, key + kl) : null;
          return (dv().setBigUint64(P(ph), newH({ kind: "hash", a, key: k, parts: [] }), !0), 0n);
        }),
        def(BC + "BCryptDuplicateHash", (h, ph) => {
          const o = objs.get(P(h));
          return o?.kind !== "hash" || !P(ph)
            ? 0xc0000008n
            : (dv().setBigUint64(P(ph), newH({ ...o, parts: [...o.parts] }), !0), 0n);
        }),
        def(BC + "BCryptHashData", (h, p, n) => {
          const o = objs.get(P(h));
          return o?.kind !== "hash" ? 0xc0000008n : (o.parts.push(u8().slice(P(p), P(p) + P(n))), 0n);
        }),
        def(BC + "BCryptFinishHash", (h, out, n) => {
          const o = objs.get(P(h));
          if (o?.kind !== "hash") return 0xc0000008n;
          const msg = cat(o.parts),
            r = o.key ? hmac(o.a.H, o.key, msg) : o.a.H.fn(msg);
          return P(n) !== r.length ? 0xc000000dn : (u8().set(r, P(out)), (o.parts = []), 0n);
        }),
        def(BC + "BCryptDestroyHash", (h) => (objs.delete(P(h)) ? 0n : 0xc0000008n)),
        def(BC + "BCryptHash", (ha, key, kl, inp) => {
          const a = objs.get(P(ha));
          if (a?.kind !== "alg") return 0xc0000008n;
          const msg = u8().slice(P(inp), P(inp) + P(this.stackArg(4))),
            out = P(this.stackArg(5)),
            on = P(this.stackArg(6)),
            r = a.hmac ? hmac(a.H, u8().slice(P(key), P(key) + P(kl)), msg) : a.H.fn(msg);
          return on !== r.length ? 0xc000000dn : (u8().set(r, out), 0n);
        }),
        def(BC + "BCryptGetProperty", (h, prop, out, cb) => {
          const o = objs.get(P(h)),
            a = o?.kind === "hash" ? o.a : o;
          if (!a?.H) return 0xc0000008n;
          const p = readW(P(prop)) ?? "",
            v =
              p === "HashDigestLength"
                ? a.H.len
                : p === "ObjectLength"
                  ? 0
                  : p === "HashBlockLength"
                    ? a.H.block
                    : null;
          if (v === null) return 0xc00000bbn;
          const pr = P(this.stackArg(4));
          return (
            pr && dv().setUint32(pr, 4, !0),
            P(out) && P(cb) >= 4 && dv().setUint32(P(out), v, !0),
            P(out) && P(cb) < 4 ? 0xc0000023n : 0n
          );
        }));
      const CALG = { 32771: "MD5", 32772: "SHA1", 32780: "SHA256", 32781: "SHA384", 32782: "SHA512" };
      (def(ADV + "CryptCreateHash", (prov, alg, key, flags) => {
        const H = hashes[CALG[P(alg)]],
          ph = P(this.stackArg(4));
        return !H || P(key)
          ? fail(2148073480)
          : (dv().setBigUint64(ph, newH({ kind: "hash", a: { H }, key: null, parts: [] }), !0), ok());
      }),
        def(ADV + "CryptHashData", (h, p, n) => {
          const o = objs.get(P(h));
          return o?.kind !== "hash" ? fail(6) : (o.parts.push(u8().slice(P(p), P(p) + P(n))), ok());
        }),
        def(ADV + "CryptGetHashParam", (h, param, out, plen) => {
          const o = objs.get(P(h));
          if (o?.kind !== "hash") return fail(6);
          const pr = P(param),
            H = o.a.H,
            algId = Number(Object.keys(CALG).find((k) => hashes[CALG[k]] === H) ?? 0),
            val =
              pr === 2
                ? (o.done ??= H.fn(cat(o.parts)))
                : pr === 4
                  ? Uint8Array.of(H.len, 0, 0, 0)
                  : pr === 1
                    ? Uint8Array.of(algId & 255, algId >> 8, 0, 0)
                    : null;
          if (!val) return fail(2148073481);
          const have = P(plen) ? dv().getUint32(P(plen), !0) : 0;
          return (
            P(plen) && dv().setUint32(P(plen), val.length, !0),
            P(out) ? (have < val.length ? fail(234) : (u8().set(val, P(out)), ok())) : ok()
          );
        }),
        def(ADV + "CryptDestroyHash", (h) => (objs.delete(P(h)) ? ok() : fail(6))));
    }
    for (const n of [
      "BCryptOpenAlgorithmProvider",
      "BCryptImportKey",
      "BCryptGenerateSymmetricKey",
      "BCryptCreateHash",
      "BCryptDuplicateHash",
    ])
      put("bcrypt.dll!" + n, (pp) => (P(pp) && dv().setBigUint64(P(pp), 0n, !0), 0xc0000225n));
    for (const n of [
      "BCryptCloseAlgorithmProvider",
      "BCryptDestroyHash",
      "BCryptDestroyKey",
      "BCryptHashData",
      "BCryptFinishHash",
      "BCryptGetProperty",
      "BCryptSetProperty",
      "BCryptEncrypt",
      "BCryptDecrypt",
    ])
      put("bcrypt.dll!" + n, () => 0xc0000008n);
    for (const n of ["CryptCreateHash", "CryptDeriveKey", "CryptImportKey", "CryptGenKey", "CryptGetUserKey"])
      put(ADV + n, () => fail(2148073480));
    for (const n of [
      "CryptHashData",
      "CryptGetHashParam",
      "CryptSetHashParam",
      "CryptDestroyHash",
      "CryptDestroyKey",
      "CryptEncrypt",
      "CryptDecrypt",
      "CryptExportKey",
      "CryptSignHashW",
      "CryptGetProvParam",
    ])
      put(ADV + n, () => fail(6));
    (put(ADV + "CryptEnumProvidersW", () => fail(259)),
      put(K + "AddDllDirectory", (p) => (P(p) ? ok(BigInt(alloc(16))) : fail(87))),
      put(K + "RemoveDllDirectory", () => ok()),
      put(K + "SetDefaultDllDirectories", () => ok()),
      put(K + "SetDllDirectoryW", () => ok()),
      put(K + "SetDllDirectoryA", () => ok()),
      put(K + "LockFile", () => ok()),
      put(K + "UnlockFile", () => ok()),
      put(K + "LockFileEx", () => ok()),
      put(K + "UnlockFileEx", () => ok()),
      put(K + "ReadFileEx", () => fail(50)),
      put(K + "WriteFileEx", () => fail(50)),
      put(
        K + "ReplaceFileW",
        (a, b, bak) => (
          P(bak) && callShim(K + "CopyFileW", a, bak, 0),
          callShim(K + "MoveFileExW", b, a, 1) ? ok() : fail(this.lastError || 1176)
        ),
      ),
      put(
        K + "ReplaceFileA",
        (a, b, bak) => (
          P(bak) && callShim(K + "CopyFileA", a, bak, 0),
          callShim(K + "MoveFileExA", b, a, 1) ? ok() : fail(this.lastError || 1176)
        ),
      ),
      put(K + "GetOverlappedResult", (h, ov, pn) => {
        const a = P(ov);
        if (!a) return fail(87);
        const st = dv().getUint32(a, !0);
        return st === 259
          ? fail(996)
          : (P(pn) && dv().setUint32(P(pn), Number(dv().getBigUint64(a + 8, !0) & 0xffffffffn), !0),
            st ? fail(Number(callShim("ntdll.dll!RtlNtStatusToDosError", st))) : ok());
      }),
      put(K + "GetOverlappedResultEx", (h, ov, pn) => e[K + "GetOverlappedResult"](h, ov, pn)),
      put(K + "CreatePipe", () => fail(50)),
      put(K + "PeekNamedPipe", () => fail(6)),
      put(K + "WaitNamedPipeW", () => fail(2)),
      put(K + "WaitNamedPipeA", () => fail(2)),
      put(K + "ConnectNamedPipe", () => fail(6)),
      put(K + "DisconnectNamedPipe", () => fail(6)),
      put(K + "CallNamedPipeW", () => fail(2)),
      put(K + "GetCommState", () => fail(6)),
      put(K + "SetCommState", () => fail(6)),
      put(K + "SetCommTimeouts", () => fail(6)),
      put(K + "FlushViewOfFile", () => ok()));
    {
      const snaps = new Map();
      let nextS = 1011712;
      const modules = () => {
        const out = [],
          arr = alloc(2048),
          need = alloc(8);
        callShim(K + "K32EnumProcessModules", 4294967295, arr, 8 * 256, need);
        const n = Math.min(256, dv().getUint32(need, !0) / 8),
          nb = alloc(520),
          info = alloc(24);
        for (let i = 0; i < n; i++) {
          const b = dv().getBigUint64(arr + i * 8, !0);
          if (!b) continue;
          const len = Number(callShim(K + "K32GetModuleBaseNameW", 4294967295, b, nb, 260));
          callShim(K + "K32GetModuleInformation", 4294967295, b, info, 24);
          const name = readWN(nb, len),
            flen = Number(callShim(K + "GetModuleFileNameW", b, nb, 260));
          out.push({ base: b, size: dv().getUint32(info + 8, !0), name, path: readWN(nb, flen) || name });
        }
        return (
          [arr, need, nb, info].forEach((p) => this.releaseBlock(p)),
          out.length ||
            out.push({ base: 0x4000000n, size: 16777216, name: "GeometryDash.exe", path: "C:\\GD\\GeometryDash.exe" }),
          out
        );
      };
      put(K + "CreateToolhelp32Snapshot", (flags) => {
        const f = P(flags),
          h = nextS;
        return (
          (nextS += 4),
          snaps.set(h, {
            procs:
              f & 2
                ? [
                    { pid: 0, name: "[System Process]", threads: 4, parent: 0 },
                    { pid: 4, name: "System", threads: 100, parent: 0 },
                    { pid: 1234, name: "GeometryDash.exe", threads: 2, parent: 4 },
                  ]
                : [],
            mods: f & 24 ? modules() : [],
            pi: 0,
            mi: 0,
          }),
          ok(BigInt(h))
        );
      });
      const proc = (wide, first) => (h, p) => {
        const s = snaps.get(P(h));
        if (!s) return fail(6);
        first && (s.pi = 0);
        const r = s.procs[s.pi++];
        if (!r) return fail(18);
        const a = P(p),
          d = dv();
        return (
          zero(a + 4, wide ? 564 : 300),
          d.setUint32(a + 4, 0, !0),
          d.setUint32(a + 8, r.pid, !0),
          d.setUint32(a + 28, r.threads, !0),
          d.setUint32(a + 32, r.parent, !0),
          d.setInt32(a + 36, 8, !0),
          wide ? putW(a + 44, r.name) : putA1(a + 44, r.name),
          ok()
        );
      };
      (put(K + "Process32First", proc(!1, !0)),
        put(K + "Process32Next", proc(!1, !1)),
        put(K + "Process32FirstW", proc(!0, !0)),
        put(K + "Process32NextW", proc(!0, !1)));
      const mod = (wide, first) => (h, p) => {
        const s = snaps.get(P(h));
        if (!s) return fail(6);
        first && (s.mi = 0);
        const r = s.mods[s.mi++];
        if (!r) return fail(18);
        const a = P(p),
          d = dv();
        return (
          zero(a + 4, wide ? 1076 : 564),
          d.setUint32(a + 4, 1, !0),
          d.setUint32(a + 8, 1234, !0),
          d.setUint32(a + 12, 65535, !0),
          d.setUint32(a + 16, 65535, !0),
          d.setBigUint64(a + 24, r.base, !0),
          d.setUint32(a + 32, r.size, !0),
          d.setBigUint64(a + 40, r.base, !0),
          wide
            ? (putW(a + 48, r.name.slice(0, 255)), putW(a + 560, r.path.slice(0, 259)))
            : (putA1(a + 48, r.name.slice(0, 255)), putA1(a + 304, r.path.slice(0, 259))),
          ok()
        );
      };
      (put(K + "Module32FirstW", mod(!0, !0)),
        put(K + "Module32NextW", mod(!0, !1)),
        put(K + "Module32First", mod(!1, !0)),
        put(K + "Module32Next", mod(!1, !1)),
        put(K + "Thread32First", () => fail(18)),
        put(K + "Thread32Next", () => fail(18)));
      const close0 = e[K + "CloseHandle"];
      typeof close0 == "function" && (e[K + "CloseHandle"] = (h) => (snaps.delete(P(h)) ? 1n : close0(h)));
    }
  }
}
export function buildShimImports(mem) {
  return new Win32Shims(mem).buildImports();
}
