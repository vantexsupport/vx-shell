import "../gh-fetch.js";
import "./env-init.js";
import { bootGD } from "./gd-boot.js";
import { installNet } from "./gd-net.js";
import { installHttpQueue } from "./gd-httpq.js";
import { PACK, REC, npath, loadPack, loadGroups, packRead, packResolve, packStat, setDecrypt } from "./asset-pack.js";
const QFN = {
  "2.2091": { gm: 0x2762c0, reload: 0x2877b0, dir: 0x6cffe8, ucs: 0x6cf5d0 },
  "2.2081": { gm: 0x17b4a0, reload: 0x18a410, dir: 0x516cc8, ucs: 0x516758 },
};
let texSeq = 0;
import { fileDecryptor } from "./crypt.js";
import { setHostFS, getHostFS, FileIO, fileOverlay, overlayKey } from "../lifter/dist2/src/gles1.js";
import * as gles1ns from "../lifter/dist2/src/gles1.js";
import { WorkerAudioProxy } from "../lifter/dist2/src/audio-backends.js";
import { geodeModInfo } from "./gd-zip.js";
import { discordPipe } from "./gd-discord.js";
const A_ = (x) => globalThis.__gdAddr?.get(x) ?? x;
{
  const dec0 = TextDecoder.prototype.decode;
  TextDecoder.prototype.decode = function (v, o) {
    return (
      v && typeof SharedArrayBuffer < "u" && v.buffer instanceof SharedArrayBuffer && (v = v.slice()),
      dec0.call(this, v, o)
    );
  };
}
let dg = null;
const DIAG = /[?&]cbdebug=1/.test(self.location.search)
    ? import("./gd-diag.js")
        .then((m) => {
          dg = m.startWorker();
        })
        .catch(() => {})
    : null,
  RING = [];
globalThis.__ring = RING;
let pending = [];
const log = (s) => {
  ((s = String(s)),
    RING.push(s),
    RING.length > 3e3 && RING.splice(0, 1e3),
    pending.push(s),
    pending.length > 2e3 && pending.splice(0, 1e3));
};
for (const lvl of ["log", "warn", "error", "info"]) {
  const orig = console[lvl].bind(console);
  console[lvl] = (...a) => {
    (log(
      a
        .map((x) =>
          typeof x == "string"
            ? x
            : (() => {
                try {
                  return String(x);
                } catch {
                  return "?";
                }
              })(),
        )
        .join(" "),
    ),
      orig(...a));
  };
}
setInterval(() => {
  pending.length && (postMessage({ type: "log", lines: pending }), (pending = []));
}, 250);
function xhr(url, binary) {
  const x = new XMLHttpRequest();
  return (x.open("GET", url, !1), binary && (x.responseType = "arraybuffer"), x.send(), x);
}
const LOCAL_DEV = /^(localhost|127.0.0.1)$/.test(self.location.hostname),
  resolveCache = new Map();
let RES_VER = "";
setHostFS({
  resolve(p) {
    if (!p || (/^c:\/gd\/geometrydash\//.test(overlayKey(p)) && !/\.(mp3|ogg|wav)$/i.test(p))) return null;
    if (resolveCache.has(p)) return resolveCache.get(p);
    if (PACK.on && PACK.full) {
      const a = packResolve(p);
      return (resolveCache.set(p, a), PACK.hits++, a);
    }
    const np = npath(p);
    if (PACK.on && PACK.resolve.has(np)) {
      const a = PACK.resolve.get(np);
      return (resolveCache.set(p, a), PACK.hits++, a);
    }
    let r = null;
    try {
      const x = xhr("/fsresolve?p=" + encodeURIComponent(p) + RES_VER, !1);
      x.status === 200 && x.responseText && (r = x.responseText);
    } catch {}
    return (PACK.on && PACK.fallbacks++, REC.on && (REC.resolve[np] = { p, r }), resolveCache.set(p, r), r);
  },
  read(key) {
    const pk = packRead(key);
    if (pk) return pk;
    (REC.on && (REC.read[npath(key)] = key), PACK.on && PACK.fallbacks++);
    const x = xhr("/fsread?f=" + encodeURIComponent(key), !0);
    if (x.status !== 200) throw new Error("hostfs: read failed " + key + " status " + x.status);
    return new Uint8Array(x.response);
  },
});
const GD_BASE = "C:/GDWeb",
  FS_ROOTS = [GD_BASE + "/target", GD_BASE + "/gd_backup_full", GD_BASE],
  statCache = new Map(),
  fdTable = [],
  enoent = (p) => Object.assign(new Error("ENOENT: " + p), { code: "ENOENT" }),
  xfs = {
    statSize(p) {
      if (statCache.has(p)) return statCache.get(p);
      if (PACK.on && PACK.full) {
        const s = packStat(p) ?? (LOCAL_DEV ? void 0 : -1);
        if (s !== void 0) return (statCache.set(p, s), PACK.hits++, s);
      }
      const np = npath(p);
      if (PACK.on && PACK.stat.has(np)) {
        const s = PACK.stat.get(np);
        return (statCache.set(p, s), PACK.hits++, s);
      }
      let r = -1;
      try {
        const x = xhr("/fsstat?f=" + encodeURIComponent(p), !1);
        x.status === 200 && (r = Number(x.responseText));
      } catch {}
      return (PACK.on && PACK.fallbacks++, REC.on && (REC.stat[np] = { p, r }), statCache.set(p, r), r);
    },
    accessSync(p) {
      if (xfs.statSize(String(p)) < 0) throw enoent(p);
    },
    existsSync(p) {
      return xfs.statSize(String(p)) >= 0;
    },
    openSync(p) {
      if (xfs.statSize(String(p)) < 0) throw enoent(p);
      const pk = packRead(p);
      if (pk) return (fdTable.push(pk), fdTable.length + 99);
      (REC.on && (REC.read[npath(p)] = String(p)), PACK.on && PACK.fallbacks++);
      const x = xhr("/fsread?f=" + encodeURIComponent(p), !0);
      if (x.status !== 200) throw enoent(p);
      return (fdTable.push(new Uint8Array(x.response)), fdTable.length + 99);
    },
    readSync(fd, buf, off, len, pos) {
      const d = fdTable[fd - 100];
      if (!d) throw new Error("EBADF");
      const p = pos ?? 0,
        n = Math.max(0, Math.min(len, d.length - p));
      return (buf.set(d.subarray(p, p + n), off), n);
    },
    fstatSync(fd) {
      const d = fdTable[fd - 100];
      if (!d) throw new Error("EBADF");
      return { size: d.length };
    },
    closeSync(fd) {
      fdTable[fd - 100] = null;
    },
    writeSync(_fd, buf, _off, len) {
      return len ?? buf.length;
    },
    unlinkSync() {},
  };
typeof globalThis.Buffer > "u" &&
  (globalThis.Buffer = { alloc: (n) => new Uint8Array(n), from: (x) => Uint8Array.from(x) });
const STAT = { phase: "init", frames: 0, fps: 0, draws: null, error: null, shots: 0, t0: performance.now() };
let gl = null,
  canvas = null;
const shotQ = [];
let fpsWin = [];
function postStat() {
  postMessage({ type: "stat", stat: { ...STAT, uptime: (performance.now() - STAT.t0) / 1e3 } });
}
setInterval(postStat, 500);
function capture() {
  const w = gl.drawingBufferWidth,
    h = gl.drawingBufferHeight,
    px = new Uint8Array(w * h * 4),
    prevRead = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),
    prevPack = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING),
    prevAlign = gl.getParameter(gl.PACK_ALIGNMENT);
  return (
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null),
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null),
    gl.pixelStorei(gl.PACK_ALIGNMENT, 4),
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px),
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, prevRead),
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, prevPack),
    gl.pixelStorei(gl.PACK_ALIGNMENT, prevAlign),
    { w, h, px }
  );
}
async function encodeAndUpload({ w, h, px }, name, dir = "") {
  const flipped = new Uint8ClampedArray(w * h * 4);
  let nonBlack = 0;
  const colors = new Set();
  for (let y = 0; y < h; y++) {
    const src = (h - 1 - y) * w * 4;
    flipped.set(px.subarray(src, src + w * 4), y * w * 4);
  }
  for (let i = 0; i < flipped.length; i += 4)
    ((flipped[i + 3] = 255),
      flipped[i] | flipped[i + 1] | flipped[i + 2] && nonBlack++,
      (i & 252) === 0 && colors.size < 5e3 && colors.add((flipped[i] << 16) | (flipped[i + 1] << 8) | flipped[i + 2]));
  const oc = new OffscreenCanvas(w, h);
  oc.getContext("2d").putImageData(new ImageData(flipped, w, h), 0, 0);
  const blob = await oc.convertToBlob({ type: "image/png" }),
    r = await fetch("/upload?name=" + encodeURIComponent(name) + (dir ? "&dir=" + encodeURIComponent(dir) : ""), {
      method: "POST",
      body: blob,
    });
  return {
    name,
    w,
    h,
    bytes: blob.size,
    nonBlackPct: +((100 * nonBlack) / (w * h)).toFixed(1),
    sampledColors: colors.size,
    upload: r.status + " " + (await r.text()),
  };
}
const inputQ = [];
let inputStats = { down: 0, up: 0, keys: 0, moves: 0 },
  focusSent = !1;
const W2 = { so: null };
let padRescan = !1;
function drainInput(n, so) {
  W2.so = so;
  try {
    const dv = new DataView(so.mem.buffer),
      impl = Number(dv.getBigUint64(A_(82131816), !0)),
      on = impl > 0 && impl < dv.byteLength - 24 && dv.getBigUint64(impl + 16, !0) !== 0n;
    on !== W2.ime && ((W2.ime = on), postMessage({ type: "ime", on }));
  } catch {}
  if (!W2.app && so.callGuest && n > 30)
    try {
      W2.app = Number(so.callGuest(BigInt(A_(80833200))));
    } catch {
      W2.app = 0;
    }
  if (padRescan && so.callGuest && n > 30) {
    padRescan = !1;
    try {
      const app = Number(so.callGuest(BigInt(A_(80833200))));
      ((new Uint8Array(so.mem.buffer)[app + 120] = 1),
        log(`[pad] frame ${n}: controller change → app[+0x78] re-check flag set (app 0x${app.toString(16)})`));
    } catch (e) {
      log("[pad] updateController failed: " + ((e && e.message) || e));
    }
  }
  !focusSent &&
    so.wndProc &&
    n >= 2 &&
    (so.queueInput(7, 0, 0, 0), (focusSent = !0), log(`[input] frame ${n}: WM_SETFOCUS → GLFW window`));
  let moved = null,
    transitions = 0;
  for (dg?.drain(inputQ); inputQ.length;) {
    const ev = inputQ[0];
    if (ev.t === "move") {
      ((moved = ev), inputQ.shift());
      continue;
    }
    if (transitions >= 1) break;
    if ((inputQ.shift(), transitions++, ev.t === "down"))
      (so.queueClick(ev.x, ev.y),
        so.rawClickDown(ev.x, ev.y),
        inputStats.down++,
        log(`[input] frame ${n}: down (${ev.x},${ev.y})`));
    else if (ev.t === "up")
      (so.queueRelease(ev.x, ev.y),
        so.rawClickUp(ev.x, ev.y),
        inputStats.up++,
        log(`[input] frame ${n}: up (${ev.x},${ev.y})`));
    else if (ev.t === "tex") {
      try {
        const Q = QFN[params.gdver || "2.2081"],
          dv = new DataView(so.mem.buffer),
          GDB = 67108864,
          dir = so.callGuest(dv.getBigUint64(GDB + Q.dir, !0));
        so.callGuest(dv.getBigUint64(GDB + Q.ucs, !0), dir, BigInt(ev.q));
        so.callGuest(BigInt(GDB + Q.reload), so.callGuest(BigInt(GDB + Q.gm)), 0n, 0n, 0n, 0n);
        (log(`[quality] frame ${n}: textures -> ${ev.q}, reloadAll`), postMessage({ type: "qual", stage: "tex", q: ev.q, ok: !0 }));
      } catch (e) {
        (log("[quality] texture switch failed: " + ((e && e.message) || e)), postMessage({ type: "qual", stage: "tex", q: ev.q, ok: !1, error: String((e && e.message) || e) }));
      }
    } else if (ev.t === "save") {
      postMessage({ type: "saving" });
      const heapMB = Math.round(Number(so.heapPtr) / 1048576);
      if (heapMB > SAVE_HEAP_LIMIT_MB && !ev.force) {
        ((SAVE.skipped = (SAVE.skipped ?? 0) + 1),
          (SAVE.skipReason = `heap ${heapMB} MB > ${SAVE_HEAP_LIMIT_MB} MB - saving could exhaust the guest heap (cap 3.75 GB) and corrupt the save`),
          log(`[save] frame ${n}: SKIPPED (${SAVE.skipReason})`),
          postMessage({ type: "saved", ok: !1, skipped: !0, reason: SAVE.skipReason, why: ev.why }));
        continue;
      }
      try {
        const dv = new DataView(so.mem.buffer),
          app = so.callGuest(BigInt(A_(80833200))),
          vt = dv.getBigUint64(Number(app), !0),
          w0 = SAVE.writes,
          t0 = performance.now();
        so.callGuest(dv.getBigUint64(Number(vt) + 48, !0), app, 1n);
        const ms = Math.round(performance.now() - t0);
        ((SAVE.lastSaveMs = ms),
          globalThis.__gdVfsFlush?.(),
          log(
            `[save] frame ${n}: trySaveGame(true) on app 0x${app.toString(16)} → GD wrote ${SAVE.writes - w0} file(s) in ${ms} ms`,
          ),
          postMessage({ type: "saved", ok: !0, files: SAVE.writes - w0, ms, why: ev.why, readonly: SAVE_READONLY, pending: pendingPuts.size }));
        if (pendingPuts.size) {
          const f0 = SAVE.putFail ?? 0;
          Promise.allSettled([...pendingPuts]).then(() => postMessage({ type: "stored", ok: (SAVE.putFail ?? 0) === f0, why: ev.why }));
        }
      } catch (e) {
        (log("[save] background-save call failed: " + ((e && e.message) || e)),
          postMessage({ type: "saved", ok: !1, error: String((e && e.message) || e), why: ev.why }));
      }
    } else
      ev.t === "char"
        ? (so.queueInput(258, ev.code, 0, 0), (inputStats.chars = (inputStats.chars ?? 0) + 1))
        : ev.t === "wheel"
          ? (so.queueInput(522, ((ev.delta & 65535) << 16) >>> 0, ev.x, ev.y),
            log(`[input] frame ${n}: wheel ${ev.delta}`))
          : ev.t === "focus"
            ? (so.queueInput(ev.on === !1 ? 8 : 7, 0, 0, 0),
              log(`[input] frame ${n}: ${ev.on === !1 ? "WM_KILLFOCUS" : "WM_SETFOCUS"}`))
            : ev.t === "key" &&
              (so.deliverRaw(so.rawKey(ev.vk, ev.down)),
              inputStats.keys++,
              log(`[input] frame ${n}: key 0x${ev.vk.toString(16)} ${ev.down ? "down" : "up"}`));
  }
  moved &&
    ((so.cursorX = moved.x), (so.cursorY = moved.y), so.queueInput(512, 0, moved.x, moved.y), inputStats.moves++);
}
const SAVE_DIR = "C:\\GD\\GeometryDash\\";
let SAVE_HEAP_LIMIT_MB = 3300;
const SAVE = { loaded: [], writes: 0, lastWrite: null, db: !1, error: null };
let idbDb = null;
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open("gdweb", 1);
    ((r.onupgradeneeded = () => {
      r.result.objectStoreNames.contains("files") || r.result.createObjectStore("files");
    }),
      (r.onsuccess = () => res(r.result)),
      (r.onerror = () => rej(r.error)));
  });
}
function idbDo(mode, fn) {
  return new Promise((res, rej) => {
    const tx = mode === "readwrite" ? idbDb.transaction("files", mode, { durability: "strict" }) : idbDb.transaction("files", mode),
      req = fn(tx.objectStore("files"));
    ((tx.oncomplete = () => res(req ? req.result : void 0)),
      (tx.onerror = () => rej(tx.error)),
      (tx.onabort = () => rej(tx.error)));
  });
}
async function seedDefaultMods() {
  const prof = W2.gdProfile ?? { defaultMods: ["hjfod.gdshare", "hjfod.gmd-api", "geode.custom-keybinds"], defaultModsDir: "./defaultmods/", defaultModsMark: "C:/GD/gdweb/defaultmods.json" },
    DEFAULT_MODS = prof.defaultMods;
  if (!DEFAULT_MODS.length) return;
  const mk = overlayKey(prof.defaultModsMark);
  let offered = [];
  try {
    const b = fileOverlay.get(mk);
    b && (offered = JSON.parse(new TextDecoder().decode(b)));
  } catch {}
  const todo = DEFAULT_MODS.filter((id) => !offered.includes(id));
  if (!todo.length) return;
  const added = [];
  for (const id of todo) {
    const key = overlayKey(`C:/GD/geode/mods/${id}.geode`);
    if (!fileOverlay.has(key))
      try {
        const r = await fetch(new URL(`${prof.defaultModsDir}${id}.geode`, import.meta.url), {
          signal: AbortSignal.timeout(3e4),
        });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const b = new Uint8Array(await r.arrayBuffer()),
          mod = overlayKey(`C:/GD/geode/unzipped/${id}/modified-at`),
          stale = new TextEncoder().encode("0");
        (fileOverlay.set(key, b),
          fileOverlay.set(mod, stale),
          idbDb && (await idbDo("readwrite", (s) => s.put(b, key)), await idbDo("readwrite", (s) => s.put(stale, mod))),
          added.push(id));
      } catch (e) {
        log(`[mods] default mod ${id} not added: ${(e && e.message) || e}`);
        continue;
      }
    offered.push(id);
  }
  const rec = new TextEncoder().encode(JSON.stringify(offered));
  (fileOverlay.set(mk, rec),
    idbDb && (await idbDo("readwrite", (s) => s.put(rec, mk))),
    added.length && log(`[mods] default mods added: ${added.join(", ")}`));
}
let SAVE_READONLY = !1;
async function loadSaves() {
  try {
    for (let i = 0; ; i++)
      try {
        idbDb = await idbOpen();
        break;
      } catch (e) {
        if (i >= 3) throw e;
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    SAVE.db = !0;
    const keys = await idbDo("readonly", (s) => s.getAllKeys()),
      vals = await idbDo("readonly", (s) => s.getAll());
    (keys.forEach((k, i) => {
      const v = vals[i],
        b = v instanceof Uint8Array ? v : new Uint8Array(v);
      (fileOverlay.set(String(k), b), SAVE.loaded.push(`${k} (${b.length})`));
    }),
      log(
        `[save] IndexedDB gdweb/files: ${keys.length} file(s) restored into the overlay${keys.length ? ": " + SAVE.loaded.join(", ") : " (fresh start)"}`,
      ));
  } catch (e) {
    ((SAVE.error = String((e && e.message) || e)),
      log("[save] IndexedDB unavailable - progress will NOT persist: " + SAVE.error),
      postMessage({ type: "savewarn", text: "Your browser refused to store saves (" + SAVE.error + "). Progress from this session will NOT be kept. Free up disk space or close other tabs, then reload." }));
  }
  const lastPut = new Map(),
    digest = (b) => {
      let h = 2166136261;
      for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619);
      return `${b.length}:${h >>> 0}`;
    };
  ((FileIO.onRemove = (key) => {
    (log(`[save] GD removed ${key} at frame ${STAT.frames}`),
      lastPut.delete(key),
      idbDb &&
        !SAVE_READONLY &&
        idbDo("readwrite", (s) => s.delete(key)).catch((e) =>
          log("[save] IndexedDB delete failed: " + ((e && e.message) || e)),
        ));
  }),
    (FileIO.onPersist = (key, bytes) => {
      if (/\/geode\/logs\//i.test(key)) return;
      SAVE.writes++;
      const dg2 = digest(bytes);
      if (
        lastPut.get(key) === dg2 ||
        (lastPut.set(key, dg2),
        (SAVE.lastWrite = { key, bytes: bytes.length, at: STAT.frames }),
        log(`[save] GD wrote ${key} (${bytes.length} bytes) at frame ${STAT.frames}`),
        !idbDb || SAVE_READONLY)
      )
        return;
      const copy = bytes.slice(),
        put = () => idbDo("readwrite", (s) => s.put(copy, key)),
        p = put()
          .catch(() => new Promise((r) => setTimeout(r, 1500)).then(put))
          .catch((e) => {
            const m = (e && e.message) || e;
            (lastPut.delete(key), (SAVE.putFail = (SAVE.putFail ?? 0) + 1), log("[save] IndexedDB put failed: " + m));
            postMessage({ type: "savewarn", text: "Saving to the browser failed (" + m + "). Free up disk space, then press Save now." });
          });
      (pendingPuts.add(p), p.finally(() => pendingPuts.delete(p)));
    }));
}
const pendingPuts = new Set();
let exited = !1;
globalThis.__gdExit = (code) => {
  if (exited) return;
  exited = !0;
  const restart = !!globalThis.__gdRelaunch;
  (log(`[exit] game exited (code ${code})${restart ? ", restart requested" : ""}`),
    (STAT.phase = "exited"),
    globalThis.__gdVfsFlush?.(),
    Promise.allSettled([...pendingPuts]).then(() => postMessage({ type: "exit", code, restart })));
};
{
  let pads = [];
  const wasmIdx = (l) => (/wasm-function\[(\d+)\]/.exec(l) || [])[1];
  Object.defineProperty(globalThis, "__gdGamepads", {
    configurable: !0,
    get() {
      return (
        padReads++,
        padReads <= 4 &&
          log(
            "[pad-read] " +
              padReads +
              " " +
              new Error().stack
                .split(
                  `
`,
                )
                .filter((l) => l.includes("wasm-function"))
                .slice(0, 6)
                .map(wasmIdx)
                .join("<"),
          ),
        pads
      );
    },
    set(v) {
      pads = v;
    },
  });
}
var padReads = 0;
globalThis.__gdPadReads = () => padReads;
const WIN = { style: 0, x: 0, y: 0, w: 0, h: 0 };
let winQ = !1;
((globalThis.__gdWin = (o) => {
  (Object.assign(WIN, o),
    !winQ &&
      ((winQ = !0),
      setTimeout(() => {
        winQ = !1;
        const [fw, fh] = globalThis.__gdFrameSize ?? [1920, 1080];
        postMessage({ type: "win", ...WIN, fw, fh });
      }, 50)));
}),
  (globalThis.__gdOpenURL = (url) => (
    log("[link] open " + url),
    postMessage({ type: "openurl", url: String(url) }),
    !0
  )));
globalThis.__gdPipeOpen = discordPipe((m) => globalThis.__gdPageCall?.("discord", m, -1));
const PC = { ctl: null, data: null, seq: 0 };
globalThis.__gdPageCall = (op, data, ms) => {
  if (ms < 0) {
    postMessage({ type: "pagecall", op, data });
    return;
  }
  if (!PC.ctl) return null;
  const seq = ++PC.seq;
  (Atomics.store(PC.ctl, 1, seq), Atomics.store(PC.ctl, 0, 1), postMessage({ type: "pagecall", op, data, seq }));
  const t0 = performance.now();
  for (; Atomics.load(PC.ctl, 0) === 1;) {
    const left = ms > 0 ? ms - (performance.now() - t0) : 1e3;
    if (left <= 0) break;
    Atomics.wait(PC.ctl, 0, 1, Math.min(left, 1e3));
  }
  const done = Atomics.load(PC.ctl, 0) === 2 && Atomics.load(PC.ctl, 1) === seq,
    n = Atomics.load(PC.ctl, 2);
  if ((Atomics.store(PC.ctl, 0, 0), !done)) return (log(`[pagecall] ${op}: no answer in ${ms} ms`), null);
  try {
    return JSON.parse(new TextDecoder().decode(PC.data.slice(0, n)));
  } catch {
    return null;
  }
};
let bgOpen;
const bgGate = new Promise((r) => (bgOpen = r));
function startDownloads(p) {
  setTimeout(() => bgOpen(), 180000);
  const siteDecrypt = p.key ? fileDecryptor(p.key) : null;
  siteDecrypt && setDecrypt(siteDecrypt);
  const wasmUrl = p.wasm ?? "/lifter/test/wild14.wasm",
    tC = performance.now(),
    w = p.width ?? 1920,
    h = p.height ?? 1080,
    tex = w >= 1440 || h >= 960 ? "uhd" : w >= 720 || h >= 480 ? "hd" : "sd";
  p.packrec === "1" && ((REC.on = !0), log("[pack] RECORDING file requests (pack disabled)"));
  const packP =
      p.packrec === "1" || p.pack === "0"
        ? Promise.resolve(null)
        : loadPack("/page/pack/", {
            manifest: p.manifest ?? "manifest.json",
            groups: ["core", tex, ...(p.geode ? ["geode"] : [])],
            background: ["audio", tex + "x"],
            onProgress: (pr) => postMessage({ type: "pack", ...pr }),
            gate: bgGate,
          })
            .then((info) => (log("[pack] loaded: " + JSON.stringify(info)), (STAT.pack = info), info))
            .catch(
              (e) => (
                log("[pack] not used: " + ((e && e.message) || e)),
                (STAT.pack = { error: String((e && e.message) || e) }),
                postMessage({ type: "dlerr", what: "asset pack", error: String((e && e.message) || e) }),
                null
              ),
            ),
    modP = siteDecrypt
      ? fetch(wasmUrl)
          .then((r) => r.arrayBuffer())
          .then((b) => {
            const d = siteDecrypt(new Uint8Array(b));
            return d[0] === 31 && d[1] === 139
              ? WebAssembly.compileStreaming(
                  new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("gzip")), {
                    headers: { "Content-Type": "application/wasm" },
                  }),
                )
              : WebAssembly.compile(d);
          })
      : WebAssembly.compileStreaming(fetch(wasmUrl)),
    ivaP = fetch(wasmUrl.replace(/[^/]+$/, "") + "importva.json").then((r) => r.json());
  return (
    modP.then(
      () => {
        STAT.wasmMs = Math.round(performance.now() - tC);
      },
      (e) =>
        postMessage({
          type: "dlerr",
          what: "engine (wasm)",
          cap: e instanceof WebAssembly.CompileError ? 1 : 0,
          error: String((e && e.message) || e),
        }),
    ),
    ivaP.catch((e) => postMessage({ type: "dlerr", what: "import table", error: String((e && e.message) || e) })),
    { wasmUrl, tC, packP, modP, ivaP }
  );
}
const params = {};
async function boot(p) {
  (DIAG && (await DIAG, dg?.params(p)), Object.assign(params, p));
  try {
    new WebAssembly.Module(
      new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 6, 1, 96, 0, 2, 126, 123, 3, 2, 1, 0, 10, 24, 1, 22, 0, 66, 0, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11]),
    );
  } catch (e) {
    postMessage({ type: "dlerr", what: "engine (wasm)", cap: 1, error: String((e && e.message) || e) });
    return;
  }
  const dl = startDownloads(p);
  if ((/2081/.test(String(p.addr ?? "")) && (RES_VER = "&ver=2081"), p.addr)) {
    const j = await (await fetch(p.addr, { cache: "no-store" })).json();
    ((globalThis.__gdAddr = new Map(Object.entries(j.map).map(([k, v]) => [parseInt(k, 16), parseInt(v, 16)]))),
      j.tls &&
        (globalThis.__gdTls = Object.entries(j.tls)
          .filter(([, v]) => v)
          .map(([name, v]) => ({ name, tpl: parseInt(v.tpl, 16), size: v.size, zf: 0, idxVar: parseInt(v.idx, 16) }))),
      log(`[worker] address map ${j.version}: ${globalThis.__gdAddr.size} entries`));
  }
  let geodeRt = null;
  if (p.geode) {
    const { createGeodeRuntime, setGeodeProfile, geodeStoreKeys } = await import("./gd-geode.js"),
      prof = (W2.gdProfile = setGeodeProfile?.(p.gdver || "2.2081", p.geodever) ?? null),
      sk = prof && geodeStoreKeys?.(prof.geodeStore);
    (p.geodever && (globalThis.__gdGeodeLoader = p.geodever), p.gdver && (globalThis.__gdGeodeGd = p.gdver));
    ((W2.geodeStoreSplit = !1),
      sk &&
        (typeof gles1ns.setOverlayRemap == "function"
          ? (gles1ns.setOverlayRemap(sk.remap),
            (W2.geodeUnkey = sk.unkey),
            (W2.geodeStoreSplit = !0),
            log(`[mods] Geode ${prof.loader.join(".")} files kept apart under ${prof.geodeStore}`))
          : log("[mods] this engine cannot keep Geode files apart per version; sharing C:/GD/geode")));
    const gm = await (await fetch(p.geode, { cache: "no-store" })).json();
    let sideIndex = null;
    if (p.sidemods)
      try {
        const u = new URL(String(p.sidemods).replace(/^\//, ""), new URL("../", self.location.href)).href;
        ((sideIndex = await (await fetch(u, { cache: "no-store" })).json()),
          (sideIndex.baseUrl = u.replace(/[^/]*$/, "")),
          log(`[worker] side modules: ${Object.keys(sideIndex.mods ?? {}).length} mod ids in ${p.sidemods}`));
      } catch (e) {
        (log(`[worker] side module index ${p.sidemods} unavailable: ${(e && e.message) || e}`), (sideIndex = null));
      }
    W2.sideIndex = sideIndex;
    const modbuild = {
      kitBase: p.modkit ? new URL(p.modkit, self.location.href).href : null,
      catalog: p.modcat ? new URL(p.modcat, self.location.href).href : null,
      lib: () => import("./gd-modbuild.js"),
    };
    ((W2.modbuild = modbuild),
      (geodeRt = createGeodeRuntime({
        log,
        map: gm,
        vfs: { fileOverlay, overlayKey, FileIO, pack: { PACK, packRead }, devServer: LOCAL_DEV, ...(W2.geodeUnkey ? { overlayUnkey: W2.geodeUnkey } : {}) },
        sockBridge: p.sock ?? null,
        sideIndex,
        modbuild,
        onSide: (...a) => {
          W2.modupdate?.onSide(...a)?.catch?.(() => {});
        },
      })),
      (W2.geode = geodeRt),
      (globalThis.__geodeRt = geodeRt),
      (globalThis.__overlay = fileOverlay),
      log(`[worker] geode map: ${gm.modules.length} modules, ${gm.translatedCount} translated functions`));
  }
  const jspi = typeof WebAssembly.Suspending == "function" && typeof WebAssembly.promising == "function";
  if (
    (log(`[worker] crossOriginIsolated=${self.crossOriginIsolated} JSPI=${jspi} UA=${navigator.userAgent}`),
    self.crossOriginIsolated ||
      log(
        "[worker] WARNING: not crossOriginIsolated - the module's SHARED memory may fail to instantiate (serve with COOP/COEP)",
      ),
    (canvas.width = p.width ?? 1920),
    (canvas.height = p.height ?? 1080),
    (globalThis.__gdFrameSize = [canvas.width, canvas.height]),
    (gl = canvas.getContext("webgl2", {
      alpha: !1,
      antialias: !1,
      depth: !0,
      stencil: !0,
      premultipliedAlpha: !1,
      preserveDrawingBuffer: !1,
      powerPreference: "high-performance",
    })),
    !gl)
  )
    throw new Error("webgl2 context unavailable on the OffscreenCanvas");
  (dg?.gl(canvas, gl),
    log(
      `[worker] WebGL2 ${gl.getParameter(gl.VERSION)} | ${gl.getParameter(gl.SHADING_LANGUAGE_VERSION)} | drawingBuffer ${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`,
    ),
    (STAT.phase = "fetch"),
    p.relay && (globalThis.__gdRelay = p.relay),
    p.net !== "0" &&
      (await installNet({
        relays: String(p.relays ?? "")
          .split(",")
          .filter(Boolean),
        log,
        async: p.netasync === "1",
      })));
  const httpq = p.net !== "0" && p.httpq !== "0" ? installHttpQueue({ log }) : null,
    { wasmUrl, tC } = dl,
    [module, importVa] = await Promise.all([dl.modP, dl.ivaP, dl.packP]);
  if (
    (log(`[worker] compiled ${wasmUrl} in ${((performance.now() - tC) / 1e3).toFixed(1)}s`),
    (STAT.timing = {
      wasm: wasmUrl,
      fetchCompile: +((performance.now() - tC) / 1e3).toFixed(2),
      wasmMs: STAT.wasmMs,
      compiledAt: +((performance.now() - STAT.t0) / 1e3).toFixed(2),
    }),
    (STAT.phase = "boot"),
    p.saveguard && (SAVE_HEAP_LIMIT_MB = Number(p.saveguard)),
    p.udidSeed && ((globalThis.__gdUDIDSeed = p.udidSeed), log(`[boot] UDID seed ${p.udidSeed.slice(0, 8)}…`)),
    p.persist === "ro" &&
      ((SAVE_READONLY = !0),
      (SAVE.readonly = !0),
      log("[save] READ-ONLY: IndexedDB restored, GD's writes stay in memory only")),
    p.persist !== "0" && (await loadSaves()),
    (self.__gdSavesIn = !0),
    geodeRt &&
      W2.sideIndex &&
      idbDb &&
      !SAVE_READONLY &&
      (await seedDefaultMods().catch((e) => log(`[mods] default mods: ${(e && e.message) || e}`))),
    geodeRt && W2.sideIndex)
  ) {
    const { prepareUserMods } = await import("./gd-geode.js");
    let builder = null,
      mb = null;
    try {
      mb = await W2.modbuild.lib();
      const kitBase = W2.modbuild.kitBase || mb.DEFAULT_KIT,
        catalog = W2.modbuild.catalog || (W2.gdProfile && mb.catalogFor ? mb.catalogFor(W2.gdProfile.gd) : mb.DEFAULT_CATALOG);
      (kitBase || catalog) && (builder = (o) => mb.sideModuleFor({ ...o, kitBase, catalog }));
    } catch (e) {
      log(`[mods] mod builder unavailable: ${(e && e.message) || e}`);
    }
    let updater = null;
    if (builder && idbDb && !SAVE_READONLY)
      try {
        const { createModUpdater } = await import("./gd-modupdate.js");
        let ub = null;
        const kitBase = W2.modbuild.kitBase || mb.DEFAULT_KIT,
          catalog = W2.modbuild.catalog || (W2.gdProfile && mb.catalogFor ? mb.catalogFor(W2.gdProfile.gd) : mb.DEFAULT_CATALOG);
        ((updater = W2.modupdate =
          createModUpdater({
            fileOverlay,
            overlayKey,
            packRead: (q2) => {
              const r = packResolve(q2);
              return r ? packRead(r) : null;
            },
            sideIndex: W2.sideIndex,
            log,
            post: (m) => postMessage(m),
            kitBase,
            catalog,
            put: (k, b) => idbDo("readwrite", (s) => s.put(b, k)),
            del: (k) => idbDo("readwrite", (s) => s.delete(k)),
            menuReady: () => !!STAT.timing?.ready,
            getBuilder: (release) => (release ? (ub?.terminate(), (ub = null), null) : (ub ??= mb.spawnBuilder())),
            buildWorkers: Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 4) >> 2)),
            enabled: p.modupdate !== "0",
            api: p.modupdateapi ?? null,
            test: p.modupdatetest ?? "",
            ...(W2.gdProfile ? { profile: W2.gdProfile, replaceMisfits: W2.gdProfile.gd === "2.2081" || W2.geodeStoreSplit } : {}),
          })),
          await updater.beginBoot());
      } catch (e) {
        (log(`[modupdate] unavailable: ${(e && e.message) || e}`), (updater = W2.modupdate = null));
      }
    const bgQ = [];
    let bgOn = !1;
    const background = builder
      ? (m) => {
          const note = (m2, o) => postMessage({ type: "modbuild", id: m2.id, name: m2.name || m2.id, ...o });
          (bgQ.push(m), note(m, { text: "starts once the menu is up" }));
          bgOn ||
            ((bgOn = !0),
            (async () => {
              for (; !STAT.timing?.ready; ) await new Promise((r) => setTimeout(r, 1e3));
              await new Promise((r) => setTimeout(r, 3e3));
              for (let m2; (m2 = bgQ.shift()); ) {
                const w = mb.spawnBuilder(),
                  t0 = performance.now();
                try {
                  const r = await w.run(
                    "readySide",
                    [
                      {
                        id: m2.id,
                        version: m2.version,
                        bytes: m2.bytes,
                        kitBase: W2.modbuild.kitBase || mb.DEFAULT_KIT,
                        catalog: W2.modbuild.catalog || (W2.gdProfile && mb.catalogFor ? mb.catalogFor(W2.gdProfile.gd) : mb.DEFAULT_CATALOG),
                        workers: mb.defaultWorkers(),
                      },
                    ],
                    (p) => p?.text && note(m2, { text: p.text }),
                  );
                  (log(
                    `[mods] ${m2.id} ${m2.version}: background build done (${r?.source}) in ${((performance.now() - t0) / 1e3).toFixed(0)} s ${r?.timing ? JSON.stringify(r.timing) : ""}`,
                  ),
                    note(m2, { ready: !0 }));
                } catch (e) {
                  const msg = String((e && e.message) || e).split("\n")[0];
                  (log(`[mods] ${m2.id} ${m2.version}: background build failed: ${msg}`), note(m2, { error: msg }));
                } finally {
                  w.terminate();
                }
              }
              bgOn = !1;
            })());
        }
      : null;
    if (
      (await prepareUserMods({
        sideIndex: W2.sideIndex,
        fileOverlay,
        overlayKey,
        log,
        builder,
        updater,
        background,
        status: (text, done) => postMessage({ type: "modstatus", text, done: !!done }),
      }),
      updater?.start(),
      geodeRt.sidesReady)
    ) {
      const t0 = performance.now();
      (await geodeRt.sidesReady(),
        log(`[mods] mod downloads finished ${((performance.now() - t0) / 1e3).toFixed(1)} s after the pack`));
    }
  }
  const pace = p.pace ?? "raf",
    mc = new MessageChannel(),
    q = [];
  mc.port1.onmessage = () => {
    const f = q.shift();
    f && f();
  };
  let fpsCap = Number(p.fps ?? 60),
    lastPresentT = 0,
    vsyncGap = 1e3 / 60,
    extra = 0;
  const gdFps = () => {
      const so = W2.so;
      if (!so || !W2.app) return 0;
      try {
        const iv = new DataView(so.mem.buffer).getFloat32(W2.app + 188, !0);
        return iv > 5e-4 && iv < 1 ? Math.round(1 / iv) : 0;
      } catch {
        return 0;
      }
    },
    skip = () =>
      new Promise((res2) => {
        const c = new MessageChannel();
        ((c.port1.onmessage = () => res2()), c.port2.postMessage(0));
      }),
    present =
      pace === "raf" && typeof self.requestAnimationFrame == "function"
        ? () => {
            if (p.fps == null) {
              const g = gdFps();
              g && (fpsCap = g);
            }
            return extra > 0
              ? (extra--, skip())
              : new Promise((res2) => {
                  let done = !1,
                    prevT = 0;
                  const go = (t) => {
                    if (!done) {
                      if (typeof t == "number") {
                        if (
                          (prevT && (vsyncGap = Math.max(4, Math.min(34, t - prevT))),
                          fpsCap > 0 && lastPresentT && t - lastPresentT < 1e3 / fpsCap - vsyncGap / 2)
                        ) {
                          ((prevT = t), self.requestAnimationFrame(go));
                          return;
                        }
                        ((lastPresentT = t),
                          fpsCap > 0 &&
                            !(globalThis.__gdSwapInterval > 0) &&
                            (extra = Math.max(0, Math.min(15, Math.round((fpsCap * vsyncGap) / 1e3) - 1))));
                      }
                      ((done = !0), res2());
                    }
                  };
                  (self.requestAnimationFrame(go), setTimeout(go, 250));
                });
          }
        : pace === "raf"
          ? () =>
              new Promise((res2) => {
                const iv = 1e3 / (fpsCap > 0 ? fpsCap : 60),
                  now = performance.now(),
                  t = Math.max(lastPresentT + iv, now);
                ((lastPresentT = t), setTimeout(res2, t - now));
              })
          : pace === "timeout"
            ? () => new Promise((res2) => setTimeout(res2, 0))
            : () =>
                new Promise((res2) => {
                  (q.push(res2), mc.port2.postMessage(0));
                });
  let lastT = performance.now(),
    fastRun = 0;
  const busyWin = [],
    audio = p.audio === "0" ? null : (W2.audio = new WorkerAudioProxy(self)),
    readFile = (path) => {
      const h = getHostFS(),
        k = h.resolve(path);
      return k ? h.read(k) : (log("[audio] not found: " + path), null);
    },
    swapMode =
      WebAssembly.Module.exports(module).some((x) => x.name === "c_resume") && p.jspi !== "1" ? "loop" : "jspi";
  if (swapMode === "jspi" && !jspi) {
    const ver = (navigator.userAgent.match(/Chrom(?:e|ium)\/([\d.]+)/) || [])[1] ?? "unknown";
    throw new Error(
      `This build needs WebAssembly JSPI, which this browser lacks (Chrome ${ver}). Use a C build (?wasm=/lifter/test/c2.wasm) or Chrome 137+.`,
    );
  }
  (log(`[worker] frame driver: ${swapMode}`), (STAT.swap = swapMode));
  let fastRt = null;
  if (p.fast === "1")
    try {
      const { createFastRuntime } = await import("./gd-fastlevel.js");
      fastRt = W2.fast = await createFastRuntime({ log, gl, gpu: p.fastgpu === "1" });
    } catch (eF) {
      log(`[fast] unavailable: ${(eF && eF.message) || eF}`);
    }
  let impRt = fastRt;
  if (!impRt)
    try {
      const { createFastRuntime } = await import("./gd-fastlevel.js");
      impRt = await createFastRuntime({ log, mathOnly: !0 });
    } catch (eM) {
      log(`[fast] math imports unavailable: ${(eM && eM.message) || eM}`);
    }
  let tweakRt = null;
  if (p.gdver === "2.2091" && p.tweaks !== "0")
    try {
      const { createTweaks } = await import("./gd-tweaks.js");
      tweakRt = W2.tweaks = createTweaks({ log });
    } catch (eT) {
      log(`[tweaks] unavailable: ${(eT && eT.message) || eT}`);
    }
  let ldmRt = null;
  if (p.ldm === "1" || p.ldm === "0")
    try {
      const { createLdm } = await import("./gd-ldm.js");
      ldmRt = W2.ldm = createLdm({
        log,
        on: p.ldm === "1",
        off: String(p.ldmoff || "").split(",").filter(Boolean),
        post: (m) => postMessage(m),
      });
    } catch (eL) {
      log(`[ldm] unavailable: ${(eL && eL.message) || eL}`);
    }
  let statRt = null;
  if (p.status !== "0" && (p.gdver === "2.2091" || p.gdver === "2.2081" || !p.gdver))
    try {
      const { createStatus } = await import("./gd-status.js");
      statRt = W2.status = createStatus({ log, stat: STAT, gdver: p.gdver || "2.2081" });
    } catch (eS) {
      log(`[status] unavailable: ${(eS && eS.message) || eS}`);
    }
  const res = await bootGD({
    audio,
    readFile,
    fastImport: impRt?.fastImport,
    sharedViews: !!fastRt,
    module,
    importVa,
    gl,
    swap: swapMode,
    present: () => (W2.frz ? W2.frz.then(present) : present()),
    log,
    fs: p.realfs === "0" ? void 0 : xfs,
    fsRoots: FS_ROOTS,
    msvcRand: p.msvcrand === "1",
    env: p.env ?? {},
    onSwap: (n, so) => {
      if (
        (globalThis.__gdNetWake && ((globalThis.__gdNetWake = !1), globalThis.__gdRunThreads?.()),
        globalThis.__gdThreadTick?.(),
        globalThis.__frameQ?.length)
      )
        for (const f of globalThis.__frameQ.splice(0))
          try {
            f(so);
          } catch (eD) {
            log("[dbg] " + ((eD && eD.message) || eD));
          }
      (httpq?.pump(so), drainInput(n, so));
    },
    onImports:
      impRt?.onImports || tweakRt || ldmRt || statRt
        ? (sh, so) => {
            (geodeRt?.onImports?.(sh, so),
              impRt?.onImports?.(sh, so),
              tweakRt?.onImports(sh, so),
              ldmRt?.onImports(sh, so),
              statRt?.onImports(sh, so));
          }
        : geodeRt?.onImports,
    preEntry:
      impRt?.preEntry || tweakRt || ldmRt || statRt
        ? (a) => {
            (impRt?.preEntry?.(a), geodeRt?.preEntry?.(a), tweakRt?.preEntry(a), ldmRt?.preEntry(a), statRt?.preEntry(a));
          }
        : geodeRt?.preEntry,
    onReady: (st) => {
      ((STAT.phase = "entry"), (W2.fmod = st.fmod), impRt?.onReady?.(st), tweakRt?.onReady(st), ldmRt?.onReady(st), statRt?.onReady(st));
    },
    onFrame: (n, st) => {
      ((STAT.frames = n), (STAT.phase = "running"), n > 0 && bgOpen());
      const now = performance.now();
      for (fpsWin.push(now); fpsWin.length && now - fpsWin[0] > 1e3;) fpsWin.shift();
      if (
        (dg?.frame(now, n),
        st.busyMs !== void 0 &&
          (busyWin.push(st.busyMs),
          busyWin.length > 60 && busyWin.shift(),
          (STAT.busyAvg = +(busyWin.reduce((x, y) => x + y, 0) / busyWin.length).toFixed(2)),
          (STAT.busyMax = Math.max(...busyWin))),
        (n & 31) === 0 && W2.so && (STAT.wasmMB = Math.round(W2.so.mem.buffer.byteLength / 1048576)),
        (n & 63) === 0 && (STAT.padReads = padReads),
        (n & 63) === 0 && PACK.on && (STAT.packHits = [PACK.hits, PACK.fallbacks, PACK.lazyChunks]),
        (STAT.fps = fpsWin.length),
        (STAT.draws = st),
        (STAT.save = SAVE),
        (STAT.input = inputStats),
        (STAT.inputQ = inputQ.length),
        (STAT.frameMs = +(now - lastT).toFixed(1)),
        (lastT = now),
        (n & 15) === 0 && (STAT.bismuth = W2.fast?.gpu ? W2.fast.gpu.stats() : null),
        STAT.timing)
      ) {
        const up = +((now - STAT.t0) / 1e3).toFixed(2);
        (n === 1 && (STAT.timing.firstFrame = up),
          STAT.timing.ready ||
            (n > 10 && STAT.frameMs < 50
              ? ++fastRun >= 30 &&
                ((STAT.timing.ready = up),
                (STAT.timing.readyFrame = n),
                (globalThis.__menuReadyAt = Date.now()),
                log(`[timing] menu ready at ${up}s (frame ${n})`))
              : (fastRun = 0)));
      }
      for (
        STAT.frameMs > 100 && STAT.frameMs > (STAT.worstMs ?? 0) && ((STAT.worstMs = STAT.frameMs), (STAT.worstAt = n)),
          STAT.frameMs > 250 && log(`[perf] frame ${n}: ${STAT.frameMs} ms`);
        shotQ.length && n >= shotQ[0].atFrame;
      ) {
        const req = shotQ.shift();
        try {
          const cap = capture();
          encodeAndUpload(cap, req.name, req.dir).then(
            (r) => {
              (STAT.shots++, postMessage({ type: "shot", id: req.id, frame: n, tag: req.tag, ...r }));
            },
            (e) => postMessage({ type: "shot", id: req.id, tag: req.tag, error: String(e) }),
          );
        } catch (e) {
          postMessage({ type: "shot", id: req.id, tag: req.tag, error: String((e && e.message) || e) });
        }
      }
    },
  });
  ((STAT.phase = res.error ? "trapped" : "returned"),
    res.error && W2.modupdate?.crashed(String(res.error).slice(0, 120)),
    (STAT.error = res.error ? res.error + trapStack(res.stack) : null),
    postStat());
}
function trapStack(s) {
  const o = [];
  for (const l of String(s || "").split("\n").slice(1)) {
    const m = l.trim().replace(/^at\s+/, "").replace(/\(?\w+:\/\/[^\s)]*\/([^\/\s)]+)\)?/g, "$1").trim().slice(0, 40);
    if ((m && !o.includes(m) && o.push(m), o.length >= 6)) break;
  }
  return o.length ? " @ " + o.join(" < ") : "";
}
((onmessage = (ev) => {
  const d = ev.data;
  if (d.cmd === "boot")
    ((canvas = d.canvas),
      boot(d.params ?? {}).catch((e) => {
        ((STAT.phase = "fatal"),
          (STAT.error = String((e && e.message) || e)),
          log("[worker] FATAL: " + String((e && e.stack) || e)),
          postStat());
      }));
  else if (d.cmd === "pagecall") ((PC.ctl = new Int32Array(d.sab, 0, 4)), (PC.data = new Uint8Array(d.sab, 16)));
  else if (d.cmd === "freeze") {
    const F = (W2.frzSt ??= { off: 0, pn: null, dn: null, at: 0, timer: 0, r: null });
    const thaw = () => {
      if (!W2.frz) return;
      (clearTimeout(F.timer), (F.off += F.pn() - F.at));
      const r = F.r;
      ((W2.frz = null), (F.r = null), r());
      log(`[freeze] resumed after ${((F.pn() - F.at) / 1e3).toFixed(1)} s`);
    };
    if (d.on && !W2.frz) {
      F.pn ||
        ((F.pn = performance.now.bind(performance)),
        (F.dn = Date.now),
        (performance.now = () => F.pn() - F.off),
        (Date.now = () => F.dn() - F.off));
      ((F.at = F.pn()), (W2.frz = new Promise((r) => (F.r = r))));
      F.timer = setTimeout(thaw, Math.min(Math.max(+d.max || 6e4, 5e3), 3e5));
      log("[freeze] game paused");
    } else d.on || thaw();
  }
  else if (d.cmd === "shot") {
    const atFrame = d.at === 0 && shotQ.length ? shotQ[shotQ.length - 1].atFrame : STAT.frames + (d.at ?? 1);
    shotQ.push({ id: d.id, name: d.name ?? "menu.png", tag: d.tag ?? "", dir: d.dir ?? "", atFrame });
  } else if (d.cmd === "input") {
    const ev2 = d.ev;
    (ev2.t === "move" && inputQ.length && inputQ[inputQ.length - 1].t === "move"
      ? (inputQ[inputQ.length - 1] = ev2)
      : inputQ.push(ev2),
      dg?.inq(ev2, ev2.ts));
  } else if (d.cmd === "ldm") W2.ldm?.set(d.on);
  else if (d.cmd === "quality") {
    if (d.w > 0 && d.h > 0 && canvas && (canvas.width !== d.w || canvas.height !== d.h)) {
      const fw = (globalThis.__gdFrameSize ?? [d.w])[0];
      ((canvas.width = d.w), (canvas.height = d.h), globalThis.__gdSetViewScale?.(d.w / fw), log(`[quality] render size ${d.w}x${d.h} (frame ${fw})`));
    }
    if (d.tex) {
      const seq = ++texSeq,
        g = { 1: "sd", 2: "hd", 3: "uhd" }[d.tex];
      loadGroups([g], (done, total) => seq === texSeq && postMessage({ type: "qual", stage: "load", done, total }))
        .catch(() => 0)
        .then(() => {
          seq === texSeq && (inputQ.push({ t: "tex", q: d.tex }), loadGroups([g + "x"]).catch(() => 0));
        });
    }
  } else if (d.cmd === "exportSave") {
    const files = [...fileOverlay]
      .filter(([key]) => !d.only || /^c:\/gd\/geometrydash\/[^/]+\.dat$/i.test(key))
      .map(([key, b]) => ({ key, name: key.split("/").pop(), bytes: b.slice() }));
    postMessage(
      { type: "exportSave", id: d.id, files },
      files.map((f) => f.bytes.buffer),
    );
  } else if (d.cmd === "importSave")
    (async () => {
      const done = [];
      for (const f of d.files) {
        const key = overlayKey(SAVE_DIR + String(f.name).split(/[\\/]/).pop()),
          b = new Uint8Array(f.bytes);
        (fileOverlay.set(key, b),
          idbDb && (await idbDo("readwrite", (s) => s.put(b, key))),
          done.push(`${key} (${b.length})`));
      }
      (log("[save] imported: " + done.join(", ")),
        postMessage({ type: "importSave", id: d.id, done, note: "reload the page - GD reads its save at boot" }));
    })().catch((e) => postMessage({ type: "importSave", id: d.id, error: String((e && e.message) || e) }));
  else if (d.cmd === "addMod")
    (async () => {
      const done = [];
      for (const f of d.files) {
        const b = new Uint8Array(f.bytes),
          meta = await geodeModInfo(b);
        if (!meta?.id) throw new Error(`${f.name}: not a Geode mod (no mod.json inside)`);
        const key = overlayKey(`C:\\GD\\geode\\mods\\${meta.id}.geode`);
        (fileOverlay.set(key, b), idbDb && !SAVE_READONLY && (await idbDo("readwrite", (s) => s.put(b, key))));
        const mk = overlayKey(`C:\\GD\\geode\\unzipped\\${meta.id}\\modified-at`),
          stale = new TextEncoder().encode("0");
        (fileOverlay.set(mk, stale),
          idbDb && !SAVE_READONLY && (await idbDo("readwrite", (s) => s.put(stale, mk))),
          await W2.modupdate?.manualInstall(meta.id, meta.version === "*" ? "" : meta.version, b),
          done.push({ id: meta.id, version: meta.version === "*" ? "" : meta.version, name: meta.name ?? meta.id }));
      }
      (log("[mods] added: " + done.map((m) => `${m.id} ${m.version}`).join(", ")),
        postMessage({ type: "addMod", id: d.id, done }));
    })().catch((e) => postMessage({ type: "addMod", id: d.id, error: String((e && e.message) || e) }));
  else if (d.cmd === "modupdate") W2.modupdate?.setEnabled(d.on);
  else if (d.cmd === "clearSave")
    (async () => {
      (idbDb && (await idbDo("readwrite", (s) => s.clear())),
        log("[save] IndexedDB cleared"),
        postMessage({ type: "clearSave", id: d.id, ok: !0 }));
    })().catch((e) => postMessage({ type: "clearSave", id: d.id, error: String(e) }));
  else if (d.cmd === "audio") {
    const a = W2.audio,
      out = {
        kind: a ? a.kind : "none",
        suspended: a ? a.suspended : null,
        t: a ? +a.now().toFixed(2) : 0,
        stats: W2.fmod ? W2.fmod.stats : null,
        sounds: [],
        voices: [],
      };
    if (a) {
      for (const [id, s] of a.sounds)
        out.sounds.push({
          id,
          name: String(s.name).split(/[\\/]/).pop(),
          state: s.state,
          lengthMs: s.lengthMs,
          stream: s.stream,
        });
      for (const [id, v] of a.voices) {
        const vi = a.voice(id),
          s = a.sounds.get(v.soundId);
        out.voices.push({
          id,
          sound: s ? String(s.name).split(/[\\/]/).pop() : v.soundId,
          state: vi.state,
          posMs: Math.round(vi.positionMs),
          gain: +v.gain.toFixed(3),
          paused: v.paused,
          loop: v.loop,
          audible: vi.audible,
        });
      }
    }
    postMessage({ type: "audio", id: d.id, audio: out });
  } else if (d.cmd === "peek") {
    let hex = null;
    try {
      const u = new Uint8Array(W2.so.mem.buffer, d.addr, d.n ?? 16);
      hex = Array.from(u, (x) => x.toString(16).padStart(2, "0")).join(" ");
    } catch (e) {
      hex = "ERR " + e.message;
    }
    postMessage({ type: "peek", id: d.id, hex });
  } else if (d.cmd === "pads") {
    const prev = globalThis.__gdGamepads ?? [];
    ((globalThis.__gdGamepads = d.pads.map((p, i) => ({ ...p, packet: ((prev[i]?.packet ?? 0) + 1) >>> 0 }))),
      d.pads.map((p) => p.connected).join() !== prev.map((p) => !!p?.connected).join() && (padRescan = !0),
      (STAT.pads = d.pads.filter((p) => p.connected).length),
      (STAT.padReads = padReads));
  } else if (d.cmd === "wb") {
    let r;
    try {
      const g = W2.fast && W2.fast.gpu;
      r = g ? JSON.stringify(g.debug.wb(d.op)) : "no bismuth runtime (need ?fast=1&fastgpu=1)";
    } catch (e) {
      r = "ERR " + ((e && e.message) || e);
    }
    postMessage({ type: "wb", id: d.id, r });
  } else if (d.cmd === "weval") {
    let r;
    try {
      r = String(new Function("W2", "STAT", "return (" + d.code + ")")(W2, STAT));
    } catch (e) {
      r = "ERR " + (e && e.message);
    }
    postMessage({ type: "weval", id: d.id, r });
  } else if (d.cmd === "packrec") {
    const body = JSON.stringify({
      when: new Date().toISOString(),
      resolve: REC.resolve,
      stat: REC.stat,
      read: REC.read,
    });
    fetch("/upload?name=" + encodeURIComponent(d.name ?? "packrec.json"), { method: "POST", body })
      .then((r) => r.text())
      .then((t) =>
        postMessage({
          type: "packrec",
          id: d.id,
          ok: !0,
          t,
          counts: [Object.keys(REC.resolve).length, Object.keys(REC.stat).length, Object.keys(REC.read).length],
        }),
      );
  } else d.cmd === "ring" && postMessage({ type: "ring", id: d.id, lines: RING.slice(-(d.n ?? 400)) });
}),
  postMessage({ type: "hello" }));
