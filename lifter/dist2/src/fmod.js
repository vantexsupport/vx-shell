import { fileOverlay, overlayKey } from "./gles1.js";
const OK = 0n,
  ERR_FILE_NOTFOUND = 18n,
  ERR_FORMAT = 19n,
  ERR_INVALID_HANDLE = 30n,
  ERR_INVALID_PARAM = 31n,
  MODE_LOOP_OFF = 1,
  MODE_LOOP_NORMAL = 2,
  MODE_LOOP_BIDI = 4,
  MODE_CREATESTREAM = 128,
  MODE_OPENUSER = 1024,
  MODE_OPENMEMORY = 2048,
  MODE_NONBLOCKING = 65536,
  MODE_UNICODE = 16777216,
  MODE_OPENMEMORY_POINT = 268435456,
  TU_MS = 1,
  TU_PCM = 2,
  TU_PCMBYTES = 4,
  OPENSTATE_READY = 0,
  OPENSTATE_LOADING = 1,
  OPENSTATE_ERROR = 2,
  CC_CHANNEL = 0n,
  CC_GROUP = 1n,
  CB_END = 0n,
  DSP_HEAD = -1,
  DSP_FADER = -2,
  DSP_TAIL = -3,
  DSP_PITCHSHIFT = 13,
  M = (fn, cls, params) => `?${fn}@${cls}@FMOD@@QEAA?AW4FMOD_RESULT@@${params === "X" ? "X" : params + "@"}Z`;
export const FMOD_NAMES = {
  sysCreate: "FMOD_System_Create",
  sysLockC: "FMOD_System_LockDSP",
  sysUnlockC: "FMOD_System_UnlockDSP",
  debugInit: "FMOD_Debug_Initialize",
  lockDSP: "?lockDSP@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  unlockDSP: "?unlockDSP@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  playSound: M("playSound", "System", "PEAVSound@2@PEAVChannelGroup@2@_NPEAPEAVChannel@2@"),
  createChannelGroup: M("createChannelGroup", "System", "PEBDPEAPEAVChannelGroup@2@"),
  getMasterChannelGroup: M("getMasterChannelGroup", "System", "PEAPEAVChannelGroup@2@"),
  soundGetTag: M("getTag", "Sound", "PEBDHPEAUFMOD_TAG@@"),
  createDSPByType: M("createDSPByType", "System", "W4FMOD_DSP_TYPE@@PEAPEAVDSP@2@"),
  createSound: M("createSound", "System", "PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@"),
  createStream: M("createStream", "System", "PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@"),
  getVersion: M("getVersion", "System", "PEAI"),
  mixerResume: "?mixerResume@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  mixerSuspend: "?mixerSuspend@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  getStreamBufferSize: M("getStreamBufferSize", "System", "PEAI0"),
  setStreamBufferSize: M("setStreamBufferSize", "System", "II"),
  update: "?update@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  close: "?close@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  init: M("init", "System", "HIPEAX"),
  getDSPBufferSize: M("getDSPBufferSize", "System", "PEAIPEAH"),
  setDSPBufferSize: M("setDSPBufferSize", "System", "IH"),
  getSoftwareFormat: M("getSoftwareFormat", "System", "PEAHPEAW4FMOD_SPEAKERMODE@@0"),
  setSoftwareFormat: M("setSoftwareFormat", "System", "HW4FMOD_SPEAKERMODE@@H"),
  sysRelease: "?release@System@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  chGetFadePointsC: "FMOD_Channel_GetFadePoints",
  chGetDSPClockC: "FMOD_Channel_GetDSPClock",
  chGetDelayC: "FMOD_Channel_GetDelay",
  chRemoveFadePointsC: "FMOD_Channel_RemoveFadePoints",
  chSetPosition: M("setPosition", "Channel", "II"),
  chGetPosition: M("getPosition", "Channel", "PEAII"),
  chSetLoopCount: M("setLoopCount", "Channel", "H"),
  chSetLoopPoints: M("setLoopPoints", "Channel", "IIII"),
  chGetLoopPoints: M("getLoopPoints", "Channel", "PEAII0I"),
  chGetCurrentSound: M("getCurrentSound", "Channel", "PEAPEAVSound@2@"),
  cgRelease: "?release@ChannelGroup@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  cgAddGroup: M("addGroup", "ChannelGroup", "PEAV12@_NPEAPEAVDSPConnection@2@"),
  cgGetNumChannels: M("getNumChannels", "ChannelGroup", "PEAH"),
  cgGetChannel: M("getChannel", "ChannelGroup", "HPEAPEAVChannel@2@"),
  dspRelease: "?release@DSP@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  dspSetParameterFloat: M("setParameterFloat", "DSP", "HM"),
  dspSetParameterBool: M("setParameterBool", "DSP", "H_N"),
  dspSetMeteringEnabled: M("setMeteringEnabled", "DSP", "_N0"),
  dspGetMeteringInfo: M("getMeteringInfo", "DSP", "PEAUFMOD_DSP_METERING_INFO@@0"),
  ccStop: "?stop@ChannelControl@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  ccSetPaused: M("setPaused", "ChannelControl", "_N"),
  ccGetPaused: M("getPaused", "ChannelControl", "PEA_N"),
  ccSetVolume: M("setVolume", "ChannelControl", "M"),
  ccGetVolume: M("getVolume", "ChannelControl", "PEAM"),
  ccSetVolumeRamp: M("setVolumeRamp", "ChannelControl", "_N"),
  ccSetPitch: M("setPitch", "ChannelControl", "M"),
  ccGetPitch: M("getPitch", "ChannelControl", "PEAM"),
  ccSetCallback: M(
    "setCallback",
    "ChannelControl",
    "P6A?AW43@PEAUFMOD_CHANNELCONTROL@@W4FMOD_CHANNELCONTROL_TYPE@@W4FMOD_CHANNELCONTROL_CALLBACK_TYPE@@PEAX3@Z",
  ),
  ccGetDSPClock: M("getDSPClock", "ChannelControl", "PEA_K0"),
  ccSetDelay: M("setDelay", "ChannelControl", "_K0_N"),
  ccAddFadePoint: M("addFadePoint", "ChannelControl", "_KM"),
  ccGetDSP: M("getDSP", "ChannelControl", "HPEAPEAVDSP@2@"),
  ccAddDSP: M("addDSP", "ChannelControl", "HPEAVDSP@2@"),
  ccRemoveDSP: M("removeDSP", "ChannelControl", "PEAVDSP@2@"),
  ccGetNumDSPs: M("getNumDSPs", "ChannelControl", "PEAH"),
  ccSetUserData: M("setUserData", "ChannelControl", "PEAX"),
  ccGetUserData: M("getUserData", "ChannelControl", "PEAPEAX"),
  sndRelease: "?release@Sound@FMOD@@QEAA?AW4FMOD_RESULT@@XZ",
  sndGetLength: M("getLength", "Sound", "PEAII"),
  sndGetOpenState: M("getOpenState", "Sound", "PEAW4FMOD_OPENSTATE@@PEAIPEA_N2"),
  sndSetLoopCount: M("setLoopCount", "Sound", "H"),
};
const f32buf = new Float32Array(1),
  u32buf = new Uint32Array(f32buf.buffer),
  TWO53 = 9007199254740992;
export function installFMOD(e, host, backend, opts = {}) {
  const log = opts.log ?? ((s) => console.log(s)),
    once = new Set(),
    logOnce = (k, s) => {
      once.has(k) || (once.add(k), log("[fmod] " + (s ?? k)));
    },
    useCallbacks = opts.callbacks ?? !0,
    stats = { sounds: 0, channels: 0, callbacks: 0, errors: {} },
    big = (x) => (typeof x == "bigint" ? x : typeof x == "number" && Number.isFinite(x) ? BigInt(Math.trunc(x)) : 0n),
    u32 = (x) => Number(BigInt.asUintN(32, big(x))),
    i32 = (x) => Number(BigInt.asIntN(32, big(x))),
    ptr = u32,
    bool = (x) => (u32(x) & 255) !== 0,
    u64 = (x) => BigInt.asUintN(64, big(x)),
    f32 = (x) => (
      typeof x == "number" &&
        Math.abs(x) >= TWO53 &&
        logOnce(
          "lossy-xmm",
          "float arg arrived as an imprecise Number (> 2^53): route fmod.dll!* imports with raw BigInt args (add to MATH_K)",
        ),
      (u32buf[0] = u32(x)),
      f32buf[0]
    ),
    inb = (p, n) => p > 0 && p + n <= host.u8().length,
    w8 = (p, v) => {
      inb(p, 1) && (host.u8()[p] = v & 255);
    },
    w32 = (p, v) => {
      inb(p, 4) && host.dv().setUint32(p, v >>> 0, !0);
    },
    wi32 = (p, v) => {
      inb(p, 4) && host.dv().setInt32(p, v | 0, !0);
    },
    wf32 = (p, v) => {
      inb(p, 4) && host.dv().setFloat32(p, v, !0);
    },
    w64 = (p, v) => {
      inb(p, 8) && host.dv().setBigUint64(p, BigInt.asUintN(64, v), !0);
    },
    r32 = (p) => (inb(p, 4) ? host.dv().getUint32(p, !0) : 0),
    cstr = (p, wide) => {
      const u = host.u8();
      if (wide) {
        let s = "";
        for (let i = 0; p + i * 2 + 1 < u.length && i < 4096; i++) {
          const c = u[p + i * 2] | (u[p + i * 2 + 1] << 8);
          if (!c) break;
          s += String.fromCharCode(c);
        }
        return s;
      }
      let n = 0;
      for (; p + n < u.length && u[p + n] && n < 4096;) n++;
      try {
        return new TextDecoder("utf-8").decode(u.slice(p, p + n));
      } catch {
        let s = "";
        for (let i = 0; i < n; i++) s += String.fromCharCode(u[p + i]);
        return s;
      }
    },
    handles = new Map();
  let nextH = 0;
  const base = opts.handleBase ?? 2046820352,
    newHandle = () => {
      if (opts.realHandles && host.alloc) {
        const p = Number(host.alloc(16));
        if (p) return p;
      }
      return base + 16 * ++nextH;
    },
    get = (h, k) => {
      const o = handles.get(ptr(h));
      return o && o.k === k ? o : null;
    },
    control = (h) => {
      const o = handles.get(ptr(h));
      return o && (o.k === "channel" || o.k === "group") ? o : null;
    },
    newControl = (h) => ({
      h,
      volume: 1,
      pitch: 1,
      paused: !1,
      volumeRamp: !0,
      userData: 0n,
      callback: 0n,
      fades: [],
      delayStart: 0n,
      delayEnd: 0n,
      delayStop: !0,
      dsps: new Map(),
      added: [],
    });
  let sys = null;
  const hooks = {};
  const dspClock = () => BigInt(Math.max(0, Math.floor(backend.now() * (sys?.sampleRate ?? 48e3)))),
    clockSec = (c) => Number(c) / (sys?.sampleRate ?? 48e3),
    master = () => (sys ? handles.get(sys.master) : null),
    delayedGroups = new Set(),
    makeGroup = (name, parent, isMaster = !1) => {
      const h = newHandle(),
        g = { ...newControl(h), k: "group", name, parent, children: new Set(), channels: new Set(), isMaster };
      handles.set(h, g);
      const p = handles.get(parent);
      return (p && p.k === "group" && p.children.add(h), g);
    };
  let secondary = null;
  const ensureSystem = () => {
      if (sys) return sys;
      const h = newHandle();
      return (
        (sys = {
          k: "system",
          h,
          headerVersion: 0,
          initialized: !1,
          maxChannels: 512,
          sampleRate: 48e3,
          speakerMode: 3,
          numRaw: 0,
          dspBufLen: 1024,
          dspBufNum: 4,
          master: 0,
        }),
        handles.set(h, sys),
        (sys.master = makeGroup("ChannelGroup", 0, !0).h),
        sys
      );
    },
    fadeAt = (c, clock) => {
      const f = c.fades;
      if (!f.length) return 1;
      if (clock <= f[0].clock) return f[0].vol;
      for (let i = 1; i < f.length; i++)
        if (clock <= f[i].clock) {
          const a = f[i - 1],
            b = f[i],
            span = Number(b.clock - a.clock);
          return span > 0 ? a.vol + (b.vol - a.vol) * (Number(clock - a.clock) / span) : b.vol;
        }
      return f[f.length - 1].vol;
    },
    chainOf = (ch) => {
      const out = [];
      let g = handles.get(ch.group);
      for (let guard = 0; g && g.k === "group" && guard < 64; guard++) (out.push(g), (g = handles.get(g.parent)));
      return out;
    },
    delayPaused = (c, clock) => c.delayEnd > 0n && clock >= c.delayEnd && !c.delayStop,
    pitchShiftDsps = (c, into) => {
      for (const h of c.added) {
        const d = handles.get(h);
        d && d.k === "dsp" && d.type === DSP_PITCHSHIFT && into.push(d);
      }
      return into;
    },
    shiftOf = (list) => {
      let shift = 1,
        fft = 0;
      for (const d of list) {
        const p = d.params.get(0),
          n = d.params.get(1);
        typeof p === "number" && Number.isFinite(p) && (shift *= Math.min(2, Math.max(0.5, p)));
        !fft && typeof n === "number" && Number.isFinite(n) && n > 0 && (fft = n);
      }
      return { shift, fft: fft || 1024 };
    },
    effective = (ch) => {
      const clock = dspClock();
      const shifters = pitchShiftDsps(ch, []);
      let gain = ch.volume * fadeAt(ch, clock),
        rate = ch.pitch,
        paused = ch.paused || delayPaused(ch, clock),
        startAt = ch.delayStart > 0n ? clockSec(ch.delayStart) : 0;
      const meters = [ch.h];
      for (const g of chainOf(ch))
        ((gain *= g.volume * fadeAt(g, clock)),
          (rate *= g.pitch),
          (paused ||= g.paused || delayPaused(g, clock)),
          g.delayStart > 0n && (startAt = Math.max(startAt, clockSec(g.delayStart))),
          pitchShiftDsps(g, shifters),
          meters.push(g.isMaster ? 0 : g.h));
      const ps = shiftOf(shifters);
      return {
        gain: Math.max(0, gain),
        rate: rate > 0 ? rate : 1e-4,
        paused,
        startAt,
        meters,
        shift: ps.shift,
        fft: ps.fft,
      };
    },
    push = (ch) => {
      if (ch.dead) return;
      const ef = effective(ch),
        p = ch.pushed;
      (Math.abs(ef.gain - p.gain) < 1e-6 &&
        ef.rate === p.rate &&
        ef.paused === p.paused &&
        ef.startAt === p.startAt &&
        ef.shift === p.shift &&
        ef.fft === p.fft) ||
        ((ch.pushed = {
          gain: ef.gain,
          rate: ef.rate,
          paused: ef.paused,
          startAt: ef.startAt,
          shift: ef.shift,
          fft: ef.fft,
        }),
        backend.update(ch.h, {
          gain: ef.gain,
          rate: ef.rate,
          paused: ef.paused,
          startAt: ef.startAt,
          shift: ef.shift,
          fft: ef.fft,
        }));
    },
    forChannelsUnder = (c, f) => {
      if (c.k === "channel") {
        f(c);
        return;
      }
      const walk = (g, depth) => {
        if (!(depth > 64)) {
          for (const h of [...g.channels]) {
            const ch = handles.get(h);
            ch && ch.k === "channel" && f(ch);
          }
          for (const h of [...g.children]) {
            const cg = handles.get(h);
            cg && cg.k === "group" && walk(cg, depth + 1);
          }
        }
      };
      walk(c, 0);
    },
    pushUnder = (c) => forChannelsUnder(c, push),
    hasFadesOrDelays = (ch) =>
      ch.fades.length > 0 || ch.delayEnd > 0n || chainOf(ch).some((g) => g.fades.length > 0 || g.delayEnd > 0n),
    pendingCallbacks = [],
    liveChannels = new Set(),
    deadChannels = [],
    killChannel = (ch, viaBackendEnd) => {
      if (ch.dead) return;
      ((ch.dead = !0), liveChannels.delete(ch.h), deadChannels.push(ch.h), backend.stop(ch.h));
      const g = handles.get(ch.group);
      g && g.k === "group" && g.channels.delete(ch.h);
      const s = handles.get(ch.sound);
      (s && s.k === "sound" && s.channels.delete(ch.h),
        ch.callback && pendingCallbacks.push({ fp: ch.callback, h: ch.h, type: CC_CHANNEL }));
    },
    pruneDead = () => {
      if (!pendingCallbacks.length) for (const h of deadChannels.splice(0)) handles.delete(h);
    };
  let inCallback = 0;
  const liveChannel = (h) => {
      const ch = get(h, "channel");
      return ch && (!ch.dead || ch.h === inCallback) ? ch : null;
    },
    liveControl = (h) => {
      const c = control(h);
      return c && !(c.k === "channel" && c.dead && c.h !== inCallback) ? c : null;
    },
    fireCallbacks = () => {
      if (!pendingCallbacks.length) return;
      const list = pendingCallbacks.splice(0);
      if (!useCallbacks || !host.callGuest) {
        list.length && logOnce("cb-skip", "channel END callbacks not invoked (no host.callGuest)");
        return;
      }
      for (const c of list) {
        inCallback = c.h;
        try {
          (host.callGuest(c.fp, BigInt(c.h), c.type, CB_END, 0n, 0n), stats.callbacks++);
        } catch (err) {
          if (err && err.threadYield) throw err;
          logOnce("cb-err", `callback 0x${c.fp.toString(16)} threw: ${(err && err.message) || err}`);
        } finally {
          inCallback = 0;
        }
      }
    },
    soundInfo = (s) => (s ? backend.getSound(s.h) : void 0),
    toMs = (v, unit, s) => {
      const si = soundInfo(s),
        rate = si?.sampleRate || 44100,
        chs = si?.channels || 2;
      return unit === TU_PCM
        ? (v * 1e3) / rate
        : unit === TU_PCMBYTES
          ? ((v / (chs * 2)) * 1e3) / rate
          : (unit !== TU_MS && logOnce("unit" + unit, `time unit 0x${unit.toString(16)} treated as ms`), v);
    },
    fromMs = (ms, unit, s) => {
      const si = soundInfo(s),
        rate = si?.sampleRate || 44100,
        chs = si?.channels || 2;
      return unit === TU_PCM
        ? Math.floor((ms * rate) / 1e3)
        : unit === TU_PCMBYTES
          ? Math.floor((ms * rate) / 1e3) * chs * 2
          : Math.floor(ms);
    },
    installed = [],
    callCounts = new Map(),
    def = (name, f) => {
      const key = "fmod.dll!" + name;
      (installed.push(key),
        (e[key] = (...a) => {
          if (opts.traceCalls) {
            const n = (callCounts.get(name) ?? 0) + 1;
            (callCounts.set(name, n),
              n <= opts.traceCalls &&
                log(
                  `[fmod] ${name.slice(0, name.indexOf("@FMOD") > 0 ? name.indexOf("@FMOD") : 40)}(${a
                    .slice(0, 4)
                    .map((x) => "0x" + big(x).toString(16))
                    .join(",")})`,
                ));
          }
          const r = f(a),
            rv = typeof r == "bigint" ? r : typeof r == "number" ? BigInt(r) : OK;
          return (rv !== OK && (stats.errors[name] = (stats.errors[name] ?? 0) + 1), rv);
        }));
    },
    N = FMOD_NAMES,
    arg = (a, i) => (i < 4 ? a[i] : host.stackArg(i));
  (def(N.sysCreate, (a) => {
    const out = ptr(a[0]);
    if (!out) return ERR_INVALID_PARAM;
    let s;
    if (sys && sys.initialized) {
      if (!secondary) {
        const h = newHandle();
        ((secondary = { ...sys, k: "system", h, secondary: !0, initialized: !1 }), handles.set(h, secondary));
      }
      s = secondary;
    } else ((sys = null), (s = ensureSystem()));
    return ((s.headerVersion = u32(a[1])), w64(out, BigInt(s.h)), OK);
  }),
    def(N.debugInit, () => OK),
    def(N.sysLockC, () => OK),
    def(N.sysUnlockC, () => OK),
    def(N.lockDSP, () => OK),
    def(N.unlockDSP, () => OK),
    def(N.init, (a) => {
      const s = get(a[0], "system") ?? ensureSystem();
      return (
        (s.maxChannels = i32(a[1]) || 512),
        (s.initialized = !0),
        logOnce(
          "init",
          `System::init(maxchannels=${i32(a[1])}, flags=0x${u32(a[2]).toString(16)}) backend=${backend.kind} rate=${s.sampleRate}`,
        ),
        OK
      );
    }),
    def(N.getVersion, (a) => {
      const p = ptr(a[1]);
      if (!p) return ERR_INVALID_PARAM;
      const s = get(a[0], "system");
      return (w32(p, Math.max(s?.headerVersion ?? 0, opts.version ?? 131633)), OK);
    }));
  let lastUpdate = -1e9;
  (def(N.update, (a) => {
    if (!sys) return OK;
    const now = performance.now();
    if (now - lastUpdate < 8) return (hooks.capture?.(), OK);
    lastUpdate = now;
    const clock = dspClock();
    for (const h of [...liveChannels]) {
      const o = handles.get(h);
      if (!o || o.k !== "channel" || o.dead) {
        liveChannels.delete(h);
        continue;
      }
      if ([o, ...chainOf(o)].find((c) => c.delayEnd > 0n && c.delayStop && clock >= c.delayEnd)) {
        killChannel(o, !1);
        continue;
      }
      const v = backend.voice(o.h);
      if (!v || v.state !== "playing") {
        killChannel(o, !0);
        continue;
      }
      hasFadesOrDelays(o) && push(o);
    }
    for (const o of delayedGroups)
      o.delayEnd > 0n && o.delayStop
        ? clock >= o.delayEnd &&
          (delayedGroups.delete(o), (o.delayEnd = 0n), forChannelsUnder(o, (ch) => killChannel(ch, !1)))
        : delayedGroups.delete(o);
    return (hooks.capture?.(), fireCallbacks(), pruneDead(), OK);
  }),
    def(N.mixerSuspend, () => (backend.suspend(), OK)),
    def(N.mixerResume, () => (backend.resume(), OK)),
    def(N.close, () => {
      for (const o of [...handles.values()]) o.k === "channel" && !o.dead && killChannel(o, !1);
      return ((pendingCallbacks.length = 0), pruneDead(), sys && (sys.initialized = !1), OK);
    }),
    def(N.sysRelease, (a) => {
      if (get(a[0], "system")?.secondary) return OK;
      for (const o of [...handles.values()])
        (o.k === "channel" && !o.dead && killChannel(o, !1), o.k === "sound" && backend.releaseSound(o.h));
      return (
        (pendingCallbacks.length = 0),
        get(a[0], "system") &&
          (handles.clear(),
          delayedGroups.clear(),
          liveChannels.clear(),
          (deadChannels.length = 0),
          (sys = null),
          (secondary = null)),
        OK
      );
    }),
    def(N.getStreamBufferSize, (a) => {
      const s = get(a[0], "system") ?? ensureSystem(),
        p1 = ptr(a[1]),
        p2 = ptr(a[2]);
      return (p1 && w32(p1, s.streamBufSize ?? 16384), p2 && w32(p2, s.streamBufType ?? 8), OK);
    }),
    def(N.setStreamBufferSize, (a) => {
      const s = get(a[0], "system") ?? ensureSystem();
      return ((s.streamBufSize = u32(a[1]) || 16384), (s.streamBufType = u32(a[2]) || 8), OK);
    }),
    def(N.setDSPBufferSize, (a) => {
      const s = get(a[0], "system") ?? ensureSystem();
      return ((s.dspBufLen = u32(a[1]) || 1024), (s.dspBufNum = i32(a[2]) || 4), OK);
    }),
    def(N.getDSPBufferSize, (a) => {
      const s = get(a[0], "system") ?? ensureSystem();
      return (w32(ptr(a[1]), s.dspBufLen), wi32(ptr(a[2]), s.dspBufNum), OK);
    }),
    def(N.setSoftwareFormat, (a) => {
      const s = get(a[0], "system") ?? ensureSystem(),
        r = i32(a[1]);
      return (r >= 8e3 && r <= 384e3 && (s.sampleRate = r), (s.speakerMode = i32(a[2])), (s.numRaw = i32(a[3])), OK);
    }),
    def(N.getSoftwareFormat, (a) => {
      const s = get(a[0], "system") ?? ensureSystem();
      return (
        wi32(ptr(a[1]), s.sampleRate),
        wi32(ptr(a[2]), s.speakerMode),
        wi32(ptr(a[3]), s.speakerMode === 1 ? s.numRaw : ([2, 2, 1, 2, 4, 5, 6, 8, 12][s.speakerMode] ?? 2)),
        OK
      );
    }),
    def(N.soundGetTag, () => 63n),
    def(N.getMasterChannelGroup, (a) => {
      const out = ptr(a[1]);
      return out ? (w64(out, BigInt((get(a[0], "system") ?? ensureSystem()).master)), OK) : ERR_INVALID_PARAM;
    }),
    def(N.createChannelGroup, (a) => {
      const out = ptr(a[2]);
      if (!out) return ERR_INVALID_PARAM;
      const s = get(a[0], "system") ?? ensureSystem(),
        g = makeGroup(ptr(a[1]) ? cstr(ptr(a[1]), !1) : "", s.master);
      return (w64(out, BigInt(g.h)), OK);
    }),
    def(N.createDSPByType, (a) => {
      const out = ptr(a[2]);
      if (!out) return ERR_INVALID_PARAM;
      const h = newHandle();
      return (
        handles.set(h, {
          k: "dsp",
          h,
          type: i32(a[1]),
          owner: 0,
          builtin: null,
          params: new Map(),
          meterIn: !1,
          meterOut: !1,
        }),
        logOnce(
          "dsptype" + i32(a[1]),
          i32(a[1]) === DSP_PITCHSHIFT
            ? "createDSPByType(PITCHSHIFT): applied by the browser mixer"
            : `createDSPByType(type=${i32(a[1])}): parameters are stored, not applied`,
        ),
        w64(out, BigInt(h)),
        OK
      );
    }));
  const create = (a, streamApi) => {
    const s = get(a[0], "system") ?? ensureSystem(),
      nameP = ptr(a[1]),
      mode = u32(a[2]),
      ex = ptr(a[3]),
      out = ptr(arg(a, 4));
    if (!out) return ERR_INVALID_PARAM;
    w64(out, 0n);
    const exLen = ex ? r32(ex + 4) : 0,
      exOff = ex ? r32(ex + 8) : 0;
    let bytes = null,
      name,
      probe;
    if (mode & (MODE_OPENMEMORY | MODE_OPENMEMORY_POINT)) {
      if (((name = `<memory 0x${nameP.toString(16)}+${exLen}>`), !nameP || !exLen || !inb(nameP, exLen)))
        return ERR_INVALID_PARAM;
      bytes = host.u8().slice(nameP, nameP + exLen);
    } else if (mode & MODE_OPENUSER) {
      ((name = "<openuser>"), (bytes = new Uint8Array(0)));
      const chs = (ex && r32(ex + 12)) || 2,
        rate = (ex && r32(ex + 16)) || 44100,
        frames = Math.floor(exLen / (chs * 2));
      ((probe = { sampleRate: rate, channels: chs, lengthPcm: frames, lengthMs: Math.round((frames * 1e3) / rate) }),
        logOnce("openuser", "FMOD_OPENUSER sound: silent"));
    } else {
      if (!nameP) return ERR_INVALID_PARAM;
      ((name = cstr(nameP, !!(mode & MODE_UNICODE))),
        (bytes = fileOverlay.get(overlayKey(name)) ?? host.readFile(name)),
        bytes &&
          (exOff || exLen) &&
          (bytes = bytes.subarray(
            Math.min(exOff, bytes.length),
            exLen ? Math.min(bytes.length, exOff + exLen) : bytes.length,
          )));
    }
    const nS = ++stats.sounds;
    opts.logSounds !== !1 &&
      nS <= 400 &&
      log(
        `[sound] ${streamApi ? "createStream" : "createSound"} "${name}" mode=0x${mode.toString(16)}${bytes ? ` ${bytes.length}B` : " NOT FOUND"}`,
      );
    let dummy = !1;
    if (!bytes) {
      if (!opts.silentOnMissing) return ERR_FILE_NOTFOUND;
      ((bytes = new Uint8Array(0)), (dummy = !0));
    }
    const h = newHandle(),
      loop = !!(mode & (MODE_LOOP_NORMAL | MODE_LOOP_BIDI));
    mode & MODE_LOOP_BIDI && logOnce("bidi", "FMOD_LOOP_BIDI played as LOOP_NORMAL");
    const snd = {
      k: "sound",
      h,
      name,
      mode,
      stream: streamApi || !!(mode & MODE_CREATESTREAM),
      loop,
      loopCount: -1,
      nonblocking: !!(mode & MODE_NONBLOCKING),
      channels: new Set(),
      dummy,
    };
    (handles.set(h, snd),
      (snd.src = bytes),
      (snd.user =
        mode & MODE_OPENUSER
          ? {
              channels: probe.channels,
              rate: probe.sampleRate,
              format: (ex && r32(ex + 20)) || 2,
              bytes: exLen,
              readCb: ex && inb(ex + 56, 8) ? host.dv().getBigUint64(ex + 56, !0) : 0n,
              buf: 0,
              dirty: !1,
            }
          : null),
      backend.loadSound(h, bytes, { name, stream: snd.stream, ...(probe ? { probe } : {}) }));
    const si = backend.getSound(h);
    return si && si.state === "error" && !dummy && !snd.nonblocking && bytes.length
      ? (handles.delete(h), backend.releaseSound(h), ERR_FORMAT)
      : (w64(out, BigInt(h)), OK);
  };
  (def(N.createSound, (a) => create(a, !1)),
    def(N.createStream, (a) => create(a, !0)),
    def(N.playSound, (a) => {
      const s = get(a[0], "system") ?? ensureSystem(),
        snd = get(a[1], "sound"),
        out = ptr(arg(a, 4));
      if ((out && w64(out, 0n), !snd)) return ptr(a[1]) ? ERR_INVALID_HANDLE : ERR_INVALID_PARAM;
      const grp = get(a[2], "group") ?? handles.get(s.master),
        h = newHandle(),
        ch = {
          ...newControl(h),
          k: "channel",
          sound: snd.h,
          group: grp.h,
          loopCount: snd.loop ? snd.loopCount : 0,
          loopStartMs: 0,
          loopEndMs: 0,
          dead: !1,
          pushed: { gain: -1, rate: -1, paused: !1, startAt: -1, shift: 1, fft: 1024 },
        };
      ((ch.paused = bool(a[3])),
        handles.set(h, ch),
        liveChannels.add(h),
        grp.channels.add(h),
        snd.channels.add(h),
        stats.channels++);
      const ef = effective(ch),
        p = {
          soundId: snd.h,
          loop: snd.loop,
          loopCount: ch.loopCount,
          loopStartMs: 0,
          loopEndMs: 0,
          gain: ef.gain,
          rate: ef.rate,
          paused: ef.paused,
          positionMs: 0,
          startAt: ef.startAt,
          meters: ef.meters,
          shift: ef.shift,
          fft: ef.fft,
        };
      return (
        (ch.pushed = {
          gain: ef.gain,
          rate: ef.rate,
          paused: ef.paused,
          startAt: ef.startAt,
          shift: ef.shift,
          fft: ef.fft,
        }),
        backend.play(h, p),
        out && w64(out, BigInt(h)),
        OK
      );
    }),
    def(N.chSetPosition, (a) => {
      const ch = liveChannel(a[0]);
      return ch
        ? (backend.update(ch.h, { positionMs: toMs(u32(a[1]), u32(a[2]), get(ch.sound, "sound")) }), OK)
        : ERR_INVALID_HANDLE;
    }),
    def(N.chGetPosition, (a) => {
      const p = ptr(a[1]),
        ch = liveChannel(a[0]);
      if (!ch) return (w32(p, 0), ERR_INVALID_HANDLE);
      if (!p) return ERR_INVALID_PARAM;
      const v = backend.voice(ch.h);
      return (w32(p, fromMs(v ? v.positionMs : 0, u32(a[2]), get(ch.sound, "sound"))), OK);
    }),
    def(N.chSetLoopCount, (a) => {
      const ch = liveChannel(a[0]);
      return ch
        ? ((ch.loopCount = i32(a[1])), backend.update(ch.h, { loopCount: ch.loopCount }), OK)
        : ERR_INVALID_HANDLE;
    }),
    def(N.chSetLoopPoints, (a) => {
      const ch = liveChannel(a[0]);
      if (!ch) return ERR_INVALID_HANDLE;
      const snd = get(ch.sound, "sound");
      return (
        (ch.loopStartMs = toMs(u32(a[1]), u32(a[2]), snd)),
        (ch.loopEndMs = toMs(u32(a[3]), u32(arg(a, 4)), snd)),
        backend.update(ch.h, { loopStartMs: ch.loopStartMs, loopEndMs: ch.loopEndMs }),
        OK
      );
    }),
    def(N.chGetLoopPoints, (a) => {
      const ch = liveChannel(a[0]);
      if (!ch) return ERR_INVALID_HANDLE;
      const snd = get(ch.sound, "sound"),
        si = soundInfo(snd),
        end = ch.loopEndMs || si?.lengthMs || 0;
      return (
        w32(ptr(a[1]), fromMs(ch.loopStartMs, u32(a[2]), snd)),
        w32(ptr(a[3]), fromMs(end, u32(arg(a, 4)), snd)),
        OK
      );
    }),
    def(N.chGetCurrentSound, (a) => {
      const p = ptr(a[1]),
        ch = liveChannel(a[0]);
      return ch ? (w64(p, handles.has(ch.sound) ? BigInt(ch.sound) : 0n), OK) : (w64(p, 0n), ERR_INVALID_HANDLE);
    }),
    def(N.chGetDSPClockC, (a) => {
      if (!liveControl(a[0])) return ERR_INVALID_HANDLE;
      const t = dspClock();
      return (w64(ptr(a[1]), t), w64(ptr(a[2]), t), OK);
    }),
    def(N.chGetDelayC, (a) => {
      const c = liveControl(a[0]);
      return c
        ? (w64(ptr(a[1]), c.delayStart), w64(ptr(a[2]), c.delayEnd), wi32(ptr(a[3]), c.delayStop ? 1 : 0), OK)
        : ERR_INVALID_HANDLE;
    }),
    def(N.chGetFadePointsC, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const np = ptr(a[1]),
        cp = ptr(a[2]),
        vp = ptr(a[3]);
      return np
        ? (w32(np, c.fades.length),
          c.fades.forEach((f, i) => {
            (cp && w64(cp + 8 * i, f.clock), vp && wf32(vp + 4 * i, f.vol));
          }),
          OK)
        : ERR_INVALID_PARAM;
    }),
    def(N.chRemoveFadePointsC, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const s = u64(a[1]),
        en = u64(a[2]);
      return ((c.fades = c.fades.filter((f) => f.clock < s || f.clock > en)), pushUnder(c), OK);
    }),
    def(N.cgRelease, (a) => {
      const g = get(a[0], "group");
      if (!g) return ERR_INVALID_HANDLE;
      if (g.isMaster) return OK;
      const parent = handles.get(g.parent),
        target = parent && parent.k === "group" ? parent : master();
      for (const h of g.channels) {
        const ch = handles.get(h);
        ch && target && ((ch.group = target.h), target.channels.add(h));
      }
      for (const h of g.children) {
        const cg = handles.get(h);
        cg && target && ((cg.parent = target.h), target.children.add(h));
      }
      parent && parent.k === "group" && parent.children.delete(g.h);
      const moved = [];
      (forChannelsUnder(g, (ch) => moved.push(ch)), handles.delete(g.h), delayedGroups.delete(g));
      for (const ch of moved) ((ch.pushed.gain = -1), push(ch), backend.update(ch.h, { meters: effective(ch).meters }));
      return OK;
    }),
    def(N.cgAddGroup, (a) => {
      const g = get(a[0], "group"),
        child = get(a[1], "group");
      if (!g || !child) return ERR_INVALID_HANDLE;
      if (child === g) return ERR_INVALID_PARAM;
      const old = handles.get(child.parent);
      (old && old.k === "group" && old.children.delete(child.h), (child.parent = g.h), g.children.add(child.h));
      const outp = ptr(arg(a, 3));
      if (outp) {
        const h = newHandle();
        (handles.set(h, { k: "conn", h }), w64(outp, BigInt(h)));
      }
      return (
        forChannelsUnder(child, (ch) => {
          ((ch.pushed.gain = -1), push(ch), backend.update(ch.h, { meters: effective(ch).meters }));
        }),
        OK
      );
    }),
    def(N.cgGetNumChannels, (a) => {
      const g = get(a[0], "group");
      return g
        ? (wi32(ptr(a[1]), [...g.channels].filter((h) => !handles.get(h)?.dead).length), OK)
        : ERR_INVALID_HANDLE;
    }),
    def(N.cgGetChannel, (a) => {
      const g = get(a[0], "group"),
        p = ptr(a[2]);
      if (!g) return ERR_INVALID_HANDLE;
      const live = [...g.channels].filter((h) => !handles.get(h)?.dead),
        i = i32(a[1]);
      return i < 0 || i >= live.length ? (w64(p, 0n), ERR_INVALID_PARAM) : (w64(p, BigInt(live[i])), OK);
    }));
  const builtinDsp = (c, index) => {
    let h = c.dsps.get(index);
    return (
      h === void 0 &&
        ((h = newHandle()),
        handles.set(h, {
          k: "dsp",
          h,
          type: index === DSP_FADER ? 7 : 0,
          owner: c.h,
          builtin: index,
          params: new Map(),
          meterIn: !1,
          meterOut: !1,
        }),
        c.dsps.set(index, h)),
      h
    );
  };
  const dspOwnerChanged = (d) => {
    const o = d.owner ? handles.get(d.owner) : void 0;
    o && (o.k === "channel" || o.k === "group") && pushUnder(o);
  };
  (def(N.dspRelease, (a) => {
    const d = get(a[0], "dsp");
    if (!d) return ERR_INVALID_HANDLE;
    if (d.builtin === null) {
      hooks.release?.(d);
      const o = d.owner ? handles.get(d.owner) : void 0;
      o && Array.isArray(o.added) && ((o.added = o.added.filter((h) => h !== d.h)), dspOwnerChanged(d));
      handles.delete(d.h);
    }
    return OK;
  }),
    def(N.dspSetParameterFloat, (a) => {
      const d = get(a[0], "dsp");
      return d ? (d.params.set(i32(a[1]), f32(a[6])), dspOwnerChanged(d), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.dspSetParameterBool, (a) => {
      const d = get(a[0], "dsp");
      return d ? (d.params.set(i32(a[1]), bool(a[2])), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.dspSetMeteringEnabled, (a) => {
      const d = get(a[0], "dsp");
      return d ? ((d.meterIn = bool(a[1])), (d.meterOut = bool(a[2])), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.dspGetMeteringInfo, (a) => {
      const d = get(a[0], "dsp");
      if (!d) return ERR_INVALID_HANDLE;
      const owner = d.owner ? handles.get(d.owner) : void 0,
        tag = owner ? (owner.k === "group" && owner.isMaster ? 0 : owner.h) : -1,
        lv = tag < 0 ? { peak: [0, 0], rms: [0, 0], numChannels: 2 } : backend.levels(tag),
        fill = (p) => {
          if (!inb(p, 262)) return;
          wi32(p, sys?.dspBufLen ?? 1024);
          for (let i = 0; i < 32; i++)
            (wf32(p + 4 + 4 * i, i < lv.numChannels ? (lv.peak[i] ?? 0) : 0),
              wf32(p + 132 + 4 * i, i < lv.numChannels ? (lv.rms[i] ?? 0) : 0));
          host.dv().setInt16(p + 260, lv.numChannels, !0);
        };
      return (fill(ptr(a[1])), fill(ptr(a[2])), OK);
    }),
    def(N.ccStop, (a) => {
      const c = liveControl(a[0]);
      return c ? (forChannelsUnder(c, (ch) => killChannel(ch, !1)), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.ccSetPaused, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const on = bool(a[1]);
      return on && hooks.deferPause?.(c) ? OK : (hooks.undeferPause?.(c), (c.paused = on), pushUnder(c), OK);
    }),
    def(N.ccGetPaused, (a) => {
      const p = ptr(a[1]),
        c = liveControl(a[0]);
      return c ? (w8(p, c.paused || hooks.pausePending?.(c) ? 1 : 0), OK) : (w8(p, 0), ERR_INVALID_HANDLE);
    }),
    def(N.ccSetVolume, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const v = f32(a[5]);
      return ((c.volume = Number.isFinite(v) ? v : 0), pushUnder(c), OK);
    }),
    def(N.ccGetVolume, (a) => {
      const p = ptr(a[1]),
        c = liveControl(a[0]);
      return c ? (wf32(p, c.volume), OK) : (wf32(p, 0), ERR_INVALID_HANDLE);
    }),
    def(N.ccSetVolumeRamp, (a) => {
      const c = liveControl(a[0]);
      return c ? ((c.volumeRamp = bool(a[1])), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.ccSetPitch, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const v = f32(a[5]);
      return ((c.pitch = Number.isFinite(v) && v > 0 ? v : c.pitch), pushUnder(c), OK);
    }),
    def(N.ccGetPitch, (a) => {
      const p = ptr(a[1]),
        c = liveControl(a[0]);
      return c ? (wf32(p, c.pitch), OK) : (wf32(p, 0), ERR_INVALID_HANDLE);
    }),
    def(N.ccSetCallback, (a) => {
      const c = liveControl(a[0]);
      return c ? ((c.callback = ptr(a[1]) ? u64(a[1]) : 0n), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.ccGetDSPClock, (a) => {
      if (!liveControl(a[0])) return ERR_INVALID_HANDLE;
      const t = dspClock();
      return (w64(ptr(a[1]), t), w64(ptr(a[2]), t), OK);
    }),
    def(N.ccSetDelay, (a) => {
      const c = liveControl(a[0]);
      return c
        ? ((c.delayStart = u64(a[1])),
          (c.delayEnd = u64(a[2])),
          (c.delayStop = bool(a[3])),
          c.k === "group" && c.delayEnd > 0n && c.delayStop && delayedGroups.add(c),
          pushUnder(c),
          OK)
        : ERR_INVALID_HANDLE;
    }),
    def(N.ccAddFadePoint, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const clock = u64(a[1]),
        vol = f32(a[6]);
      return (
        (c.fades = c.fades.filter((f) => f.clock !== clock)),
        c.fades.push({ clock, vol: Number.isFinite(vol) ? vol : 0 }),
        c.fades.sort((x, y) => (x.clock < y.clock ? -1 : x.clock > y.clock ? 1 : 0)),
        pushUnder(c),
        OK
      );
    }),
    def(N.ccGetDSP, (a) => {
      const p = ptr(a[2]),
        c = liveControl(a[0]);
      if (!c) return (w64(p, 0n), ERR_INVALID_HANDLE);
      const i = i32(a[1]);
      let h;
      return (
        i === DSP_HEAD || i === DSP_FADER || i === DSP_TAIL
          ? (h = builtinDsp(c, i))
          : i >= 0 && i < c.added.length
            ? (h = c.added[i])
            : i === c.added.length && (h = builtinDsp(c, DSP_FADER)),
        h === void 0 ? (w64(p, 0n), ERR_INVALID_PARAM) : (w64(p, BigInt(h)), OK)
      );
    }),
    def(N.ccAddDSP, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const d = get(a[2], "dsp");
      if (!d) return ERR_INVALID_PARAM;
      const i = i32(a[1]);
      return (
        (d.owner = c.h),
        (c.added = c.added.filter((h) => h !== d.h)),
        i < 0 || i >= c.added.length ? c.added.push(d.h) : c.added.splice(i, 0, d.h),
        pushUnder(c),
        OK
      );
    }),
    def(N.ccRemoveDSP, (a) => {
      const c = liveControl(a[0]);
      if (!c) return ERR_INVALID_HANDLE;
      const d = get(a[1], "dsp");
      return d
        ? ((c.added = c.added.filter((h) => h !== d.h)),
          d.owner === c.h && d.builtin === null && (d.owner = 0),
          pushUnder(c),
          OK)
        : ERR_INVALID_PARAM;
    }),
    def(N.ccGetNumDSPs, (a) => {
      const p = ptr(a[1]),
        c = liveControl(a[0]);
      return c ? (wi32(p, c.added.length + 1), OK) : (wi32(p, 0), ERR_INVALID_HANDLE);
    }),
    def(N.ccSetUserData, (a) => {
      const c = liveControl(a[0]);
      return c ? ((c.userData = u64(a[1])), OK) : ERR_INVALID_HANDLE;
    }),
    def(N.ccGetUserData, (a) => {
      const p = ptr(a[1]),
        c = liveControl(a[0]);
      return c ? (w64(p, c.userData), OK) : (w64(p, 0n), ERR_INVALID_HANDLE);
    }),
    def(N.sndRelease, (a) => {
      const s = get(a[0], "sound");
      if (!s) return ERR_INVALID_HANDLE;
      for (const h of [...s.channels]) {
        const ch = handles.get(h);
        ch && ch.k === "channel" && killChannel(ch, !1);
      }
      return (backend.releaseSound(s.h), handles.delete(s.h), OK);
    }),
    def(N.sndGetLength, (a) => {
      const s = get(a[0], "sound"),
        p = ptr(a[1]);
      if (!s) return (w32(p, 0), ERR_INVALID_HANDLE);
      if (!p) return ERR_INVALID_PARAM;
      const si = backend.getSound(s.h),
        unit = u32(a[2]);
      (!si || (!si.lengthMs && si.state === "loading")) &&
        logOnce("len-unknown", `Sound::getLength before the length is known (${s.name})`);
      const len = si
        ? unit === TU_PCM
          ? si.lengthPcm
          : unit === TU_PCMBYTES
            ? si.lengthPcm * si.channels * 2
            : si.lengthMs
        : 0;
      return (w32(p, len), OK);
    }),
    def(N.sndGetOpenState, (a) => {
      const s = get(a[0], "sound"),
        ps = ptr(a[1]),
        pb = ptr(a[2]),
        pst = ptr(a[3]),
        pdb = ptr(arg(a, 4));
      if (!s) return (wi32(ps, OPENSTATE_ERROR), ERR_INVALID_HANDLE);
      const si = backend.getSound(s.h),
        st = s.nonblocking
          ? !si || si.state === "error"
            ? OPENSTATE_ERROR
            : si.state === "loading"
              ? OPENSTATE_LOADING
              : OPENSTATE_READY
          : OPENSTATE_READY;
      return (
        wi32(ps, st),
        w32(pb, st === OPENSTATE_LOADING ? 0 : 100),
        w8(pst, 0),
        w8(pdb, 0),
        st === OPENSTATE_ERROR ? ERR_FORMAT : OK
      );
    }),
    def(N.sndSetLoopCount, (a) => {
      const s = get(a[0], "sound");
      return s ? ((s.loopCount = i32(a[1])), OK) : ERR_INVALID_HANDLE;
    }),
    installFMODExtras({
      def,
      get,
      handles,
      host,
      backend,
      sys: () => sys ?? ensureSystem(),
      liveControl,
      liveChannel,
      effective,
      push,
      master,
      arg,
      log,
      logOnce,
      ptr,
      u32,
      i32,
      f32,
      bool,
      u64,
      w8,
      w32,
      wi32,
      wf32,
      w64,
      r32,
      inb,
      cstr,
      newHandle,
      soundInfo,
      hooks,
      forChannelsUnder,
      stats,
    }));
  for (const [c, cpp] of FMOD_C_ALIASES) {
    const f = e["fmod.dll!" + cpp];
    typeof f == "function" && ((e["fmod.dll!" + c] = f), installed.push("fmod.dll!" + c));
  }
  return { installed, handles, dspClock, stats };
}
const FMOD_C_ALIASES = [
  ["FMOD_System_CreateSound", M("createSound", "System", "PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@")],
  ["FMOD_System_CreateStream", M("createStream", "System", "PEBDIPEAUFMOD_CREATESOUNDEXINFO@@PEAPEAVSound@2@")],
  ["FMOD_System_PlaySound", M("playSound", "System", "PEAVSound@2@PEAVChannelGroup@2@_NPEAPEAVChannel@2@")],
  ["FMOD_System_Update", M("update", "System", "X")],
  ["FMOD_System_Close", M("close", "System", "X")],
  ["FMOD_System_Init", M("init", "System", "HIPEAX")],
  ["FMOD_System_GetMasterChannelGroup", M("getMasterChannelGroup", "System", "PEAPEAVChannelGroup@2@")],
  ["FMOD_System_SetDSPBufferSize", M("setDSPBufferSize", "System", "IH")],
  ["FMOD_System_GetDSPBufferSize", M("getDSPBufferSize", "System", "PEAIPEAH")],
  ["FMOD_System_SetSoftwareFormat", M("setSoftwareFormat", "System", "HW4FMOD_SPEAKERMODE@@H")],
  ["FMOD_System_GetSoftwareFormat", M("getSoftwareFormat", "System", "PEAHPEAW4FMOD_SPEAKERMODE@@0")],
  ["FMOD_System_SetStreamBufferSize", M("setStreamBufferSize", "System", "II")],
  ["FMOD_System_GetStreamBufferSize", M("getStreamBufferSize", "System", "PEAI0")],
  ["FMOD_System_GetVersion", M("getVersion", "System", "PEAI")],
  ["FMOD_Sound_Release", M("release", "Sound", "X")],
  ["FMOD_Sound_SetLoopCount", M("setLoopCount", "Sound", "H")],
  ["FMOD_Sound_GetLength", M("getLength", "Sound", "PEAII")],
  ["FMOD_Channel_Stop", M("stop", "ChannelControl", "X")],
  ["FMOD_Channel_SetPaused", M("setPaused", "ChannelControl", "_N")],
  ["FMOD_Channel_GetPaused", M("getPaused", "ChannelControl", "PEA_N")],
  ["FMOD_Channel_SetVolume", M("setVolume", "ChannelControl", "M")],
  ["FMOD_Channel_GetVolume", M("getVolume", "ChannelControl", "PEAM")],
  ["FMOD_Channel_SetPitch", M("setPitch", "ChannelControl", "M")],
  ["FMOD_Channel_IsPlaying", M("isPlaying", "ChannelControl", "PEA_N")],
  ["FMOD_Channel_SetLoopCount", M("setLoopCount", "Channel", "H")],
  ["FMOD_Channel_SetPosition", M("setPosition", "Channel", "II")],
  ["FMOD_Channel_GetPosition", M("getPosition", "Channel", "PEAII")],
];
function parseAudioTags(b) {
  const tags = [];
  if (!b || b.length < 4) return tags;
  const latin = (u) => {
      let s = "";
      for (const c of u) s += String.fromCharCode(c);
      return s;
    },
    utf8 = new TextEncoder(),
    text = (type, name, s) => tags.push({ type, name, datatype: 6, data: utf8.encode(s.replace(/\0+$/, "") + "\0") }),
    decodeText = (enc, u) => {
      try {
        if (enc === 1 || enc === 2) return new TextDecoder(enc === 2 ? "utf-16be" : "utf-16").decode(u).split("\0")[0];
        if (enc === 3) return new TextDecoder("utf-8").decode(u).split("\0")[0];
      } catch {}
      return latin(u).split("\0")[0];
    };
  if (b[0] === 73 && b[1] === 68 && b[2] === 51 && b.length >= 10) {
    const ver = b[3],
      size = ((b[6] & 127) << 21) | ((b[7] & 127) << 14) | ((b[8] & 127) << 7) | (b[9] & 127);
    let p = 10;
    b[5] & 64 &&
      ver >= 3 &&
      (p +=
        ver === 4
          ? ((b[10] & 127) << 21) | ((b[11] & 127) << 14) | ((b[12] & 127) << 7) | (b[13] & 127)
          : 4 + ((b[10] << 24) | (b[11] << 16) | (b[12] << 8) | b[13]));
    const end = Math.min(b.length, 10 + size),
      idLen = ver === 2 ? 3 : 4,
      hdr = ver === 2 ? 6 : 10;
    for (; p + hdr <= end;) {
      const id = latin(b.subarray(p, p + idLen));
      if (!/^[A-Z0-9]+$/.test(id)) break;
      const n =
          ver === 2
            ? (b[p + 3] << 16) | (b[p + 4] << 8) | b[p + 5]
            : ver === 4
              ? ((b[p + 4] & 127) << 21) | ((b[p + 5] & 127) << 14) | ((b[p + 6] & 127) << 7) | (b[p + 7] & 127)
              : ((b[p + 4] << 24) | (b[p + 5] << 16) | (b[p + 6] << 8) | b[p + 7]) >>> 0,
        body = b.subarray(p + hdr, Math.min(end, p + hdr + n));
      if (
        (id[0] === "T" && id !== "TXXX" && body.length
          ? text(2, id, decodeText(body[0], body.subarray(1)))
          : tags.push({ type: 2, name: id, datatype: 0, data: body.slice() }),
        (p += hdr + n),
        !n)
      )
        break;
    }
  }
  if (b.length >= 128) {
    const t = b.subarray(b.length - 128);
    if (t[0] === 84 && t[1] === 65 && t[2] === 71) {
      const f = (o, n) => latin(t.subarray(o, o + n)).replace(/[\0 ]+$/, "");
      for (const [name, o, n] of [
        ["TITLE", 3, 30],
        ["ARTIST", 33, 30],
        ["ALBUM", 63, 30],
        ["YEAR", 93, 4],
        ["COMMENT", 97, 30],
      ])
        f(o, n) && text(1, name, f(o, n));
    }
  }
  const vorbis = (o, lim) => {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (o + 4 > lim) return;
    let p = o + 4 + dv.getUint32(o, !0);
    if (p + 4 > lim) return;
    const cnt = dv.getUint32(p, !0);
    p += 4;
    for (let i = 0; i < cnt && p + 4 <= lim; i++) {
      const n = dv.getUint32(p, !0),
        s = new TextDecoder("utf-8").decode(b.subarray(p + 4, Math.min(lim, p + 4 + n))),
        eq = s.indexOf("=");
      (eq > 0 && text(3, s.slice(0, eq).toUpperCase(), s.slice(eq + 1)), (p += 4 + n));
    }
  };
  if (b[0] === 79 && b[1] === 103 && b[2] === 103 && b[3] === 83) {
    const lim = Math.min(b.length, 1048576);
    for (let i = 0; i + 8 < lim; i++) {
      if (
        b[i] === 3 &&
        b[i + 1] === 118 &&
        b[i + 2] === 111 &&
        b[i + 3] === 114 &&
        b[i + 4] === 98 &&
        b[i + 5] === 105 &&
        b[i + 6] === 115
      ) {
        vorbis(i + 7, lim);
        break;
      }
      if (latin(b.subarray(i, i + 8)) === "OpusTags") {
        vorbis(i + 8, lim);
        break;
      }
    }
  }
  if (b[0] === 102 && b[1] === 76 && b[2] === 97 && b[3] === 67)
    for (let p = 4; p + 4 <= b.length;) {
      const last = b[p] & 128,
        type = b[p] & 127,
        n = (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3];
      if (type === 4) {
        vorbis(p + 4, Math.min(b.length, p + 4 + n));
        break;
      }
      if (((p += 4 + n), last)) break;
    }
  return tags;
}
function installFMODExtras(x) {
  const {
      def,
      get,
      handles,
      host,
      backend,
      liveControl,
      liveChannel,
      ptr,
      u32,
      i32,
      f32,
      bool,
      u64,
      w8,
      w32,
      wi32,
      wf32,
      w64,
      r32,
      inb,
      cstr,
      newHandle,
      hooks,
      forChannelsUnder,
    } = x,
    OK2 = 0n,
    ERR_INVALID_HANDLE2 = 30n,
    ERR_INVALID_PARAM2 = 31n,
    ERR_TAG_NOTFOUND = 63n,
    ERR_FILE_EOF = 22n,
    ERR_UNSUPPORTED = 67n,
    ERR_NOTREADY = 46n,
    alloc = (n) => {
      const p = Number(host.alloc(n));
      return (p && host.u8().fill(0, p, p + n), p);
    };
  (def(M("isPlaying", "ChannelControl", "PEA_N"), (a) => {
    const p = ptr(a[1]),
      c = liveControl(a[0]);
    if (!c) return (w8(p, 0), ERR_INVALID_HANDLE2);
    let on = !1;
    if (c.k === "channel") on = !c.dead;
    else {
      const walk = (g, d) => {
        if (!(d > 64 || on)) {
          for (const h of g.channels) {
            const ch = handles.get(h);
            if (ch && !ch.dead) {
              on = !0;
              return;
            }
          }
          for (const h of g.children) {
            const cg = handles.get(h);
            cg && walk(cg, d + 1);
          }
        }
      };
      walk(c, 0);
    }
    return (w8(p, on ? 1 : 0), OK2);
  }),
    def(M("setChannelGroup", "Channel", "PEAVChannelGroup@2@"), (a) => {
      const ch = liveChannel(a[0]);
      if (!ch) return ERR_INVALID_HANDLE2;
      const g = get(a[1], "group") ?? handles.get(x.sys().master),
        old = handles.get(ch.group);
      return (
        old && old.k === "group" && old.channels.delete(ch.h),
        (ch.group = g.h),
        g.channels.add(ch.h),
        x.push(ch),
        OK2
      );
    }),
    def(M("getChannelGroup", "Channel", "PEAPEAVChannelGroup@2@"), (a) => {
      const ch = liveChannel(a[0]);
      return ch ? (w64(ptr(a[1]), BigInt(ch.group)), OK2) : (w64(ptr(a[1]), 0n), ERR_INVALID_HANDLE2);
    }),
    def(M("getLoopCount", "Channel", "PEAH"), (a) => {
      const ch = liveChannel(a[0]);
      return ch ? (wi32(ptr(a[1]), ch.loopCount ?? 0), OK2) : (wi32(ptr(a[1]), 0), ERR_INVALID_HANDLE2);
    }),
    def(M("setUserData", "Sound", "PEAX"), (a) => {
      const s = get(a[0], "sound");
      return s ? ((s.userData = u64(a[1])), OK2) : ERR_INVALID_HANDLE2;
    }),
    def(M("getUserData", "Sound", "PEAPEAX"), (a) => {
      const s = get(a[0], "sound");
      return s ? (w64(ptr(a[1]), s.userData ?? 0n), OK2) : (w64(ptr(a[1]), 0n), ERR_INVALID_HANDLE2);
    }),
    def(M("setMode", "Sound", "I"), (a) => {
      const s = get(a[0], "sound");
      if (!s) return ERR_INVALID_HANDLE2;
      const m = u32(a[1]);
      return ((s.mode = (s.mode & -8) | (m & 7)), (s.loop = !!(m & 6)), OK2);
    }),
    def(M("getMode", "Sound", "PEAI"), (a) => {
      const s = get(a[0], "sound");
      return s ? (w32(ptr(a[1]), s.mode | (s.loop ? 2 : 1)), OK2) : ERR_INVALID_HANDLE2;
    }));
  const typeOf = (s) => {
    if (s.user) return 18;
    const b = s.src;
    if (!b || b.length < 4) return 0;
    const t = String.fromCharCode(b[0], b[1], b[2], b[3]);
    return t === "OggS" ? 15 : t === "RIFF" ? 19 : t === "fLaC" ? 6 : 10;
  };
  def(M("getFormat", "Sound", "PEAW4FMOD_SOUND_TYPE@@PEAW4FMOD_SOUND_FORMAT@@PEAH2"), (a) => {
    const s = get(a[0], "sound");
    if (!s) return ERR_INVALID_HANDLE2;
    const si = x.soundInfo(s);
    return (
      wi32(ptr(a[1]), typeOf(s)),
      wi32(ptr(a[2]), s.user ? s.user.format : 2),
      wi32(ptr(a[3]), s.user ? s.user.channels : si?.channels || 2),
      wi32(ptr(x.arg(a, 4)), s.user && s.user.format === 5 ? 32 : 16),
      OK2
    );
  });
  const tagsOf = (s) => (s.tags ??= parseAudioTags(s.src));
  (def(M("getNumTags", "Sound", "PEAH0"), (a) => {
    const s = get(a[0], "sound");
    return s ? (wi32(ptr(a[1]), tagsOf(s).length), wi32(ptr(a[2]), 0), OK2) : ERR_INVALID_HANDLE2;
  }),
    def(M("getTag", "Sound", "PEBDHPEAUFMOD_TAG@@"), (a) => {
      const s = get(a[0], "sound");
      if (!s) return ERR_INVALID_HANDLE2;
      const name = ptr(a[1]) ? cstr(ptr(a[1]), !1) : null,
        idx = i32(a[2]),
        out = ptr(a[3]);
      if (!out) return ERR_INVALID_PARAM2;
      const list = tagsOf(s).filter((t2) => name === null || t2.name === name),
        t = idx >= 0 ? list[idx] : list[0];
      return t
        ? ((t.namePtr ||= (() => {
            const n = new TextEncoder().encode(t.name + "\0"),
              p = alloc(n.length);
            return (host.u8().set(n, p), p);
          })()),
          (t.dataPtr ||= (() => {
            const p = alloc(t.data.length + 1);
            return (host.u8().set(t.data, p), p);
          })()),
          wi32(out, t.type),
          wi32(out + 4, t.datatype),
          w64(out + 8, BigInt(t.namePtr)),
          w64(out + 16, BigInt(t.dataPtr)),
          w32(out + 24, t.datatype === 6 ? t.data.length - 1 : t.data.length),
          wi32(out + 28, 0),
          OK2)
        : ERR_TAG_NOTFOUND;
    }));
  const capDsps = new Set(),
    capPcm = new Map(),
    capSt = { last: 0, acc: 0, inCb: !1, pend: new Set(), streak: 0 },
    big = (r) => BigInt.asUintN(32, BigInt(Array.isArray(r) ? (r[0] ?? 0) : (r ?? 0))),
    dspCall = (d, fn, args) => {
      if (!host.callGuest || !fn || d.cbDead) return null;
      try {
        return big((args.length > 4 && host.callGuestN ? host.callGuestN : host.callGuest)(fn, ...args));
      } catch (err) {
        if (err && err.threadYield) throw err;
        return (
          x.logOnce("dspcb-err" + d.h, `custom DSP "${d.custom?.name}" callback threw: ${(err && err.message) || err}`),
          ++d.cbErrs > 8 && (d.cbDead = !0),
          null
        );
      }
    },
    capPcmFor = (sh) => {
      if (capPcm.has(sh)) return capPcm.get(sh);
      let p = null;
      const s = handles.get(sh),
        pc = globalThis.__gdPageCall;
      try {
        if (s && s.k === "sound")
          if (s.user || s.pcm) {
            const m = pcmOf(s),
              ch = Math.max(1, m?.channels || 1),
              fl = !!s.user && (s.user.format ?? 2) === 5,
              frames = m ? Math.floor(m.bytes / (ch * (fl ? 4 : 2))) : 0;
            m &&
              frames > 1 &&
              (m.at & (fl ? 3 : 1)) === 0 &&
              (p = {
                data: fl
                  ? new Float32Array(host.u8().buffer, m.at, frames * ch)
                  : new Int16Array(host.u8().buffer, m.at, frames * ch),
                channels: ch,
                rate: m.rate || 48e3,
                frames,
                scale: fl ? 1 : 1 / 32768,
              });
          } else if (s.src?.length && typeof pc == "function") {
            const info = pc("decodepcm", { id: s.h, bytes: s.src.slice() }, 3e4);
            if (info && info.frames > 1 && info.frames * info.channels * 2 <= 768 << 20) {
              const sab = new SharedArrayBuffer(info.frames * info.channels * 2);
              pc("pcmcopy", { id: s.h, buf: sab, at: 0 }, 3e4) &&
                (p = {
                  data: new Int16Array(sab),
                  channels: info.channels,
                  rate: info.rate || 48e3,
                  frames: info.frames,
                  scale: 1 / 32768,
                });
            }
          }
      } catch (err) {
        x.logOnce("cappcm", `capture decode failed: ${(err && err.message) || err}`);
      }
      return (capPcm.set(sh, p), p);
    },
    ownerPaused = (o) => {
      for (let g = o, i = 0; g && i < 66; i++) {
        if (g.paused) return !0;
        g = handles.get(g.k === "channel" ? g.group : g.parent);
        if (g && g.k !== "group") break;
      }
      return !1;
    },
    pendOn = (o) => {
      if (!capSt.pend.size) return !1;
      for (let g = o, i = 0; g && i < 66; i++) {
        if (capSt.pend.has(g)) return !0;
        g = handles.get(g.k === "channel" ? g.group : g.parent);
        if (g && g.k !== "group") break;
      }
      return !1;
    },
    flushPend = () => {
      capSt.inCb = !1;
      for (const c of capSt.pend) c.dead || ((c.paused = !0), forChannelsUnder(c, x.push));
      capSt.pend.clear();
    },
    bufArr = (buf) => {
      const p = alloc(64);
      return (
        p &&
          (wi32(p, 1),
          w64(p + 8, BigInt(p + 40)),
          w64(p + 16, BigInt(p + 44)),
          w64(p + 24, BigInt(p + 48)),
          wi32(p + 32, 3),
          wi32(p + 40, 2),
          w32(p + 44, 3),
          w64(p + 48, BigInt(buf))),
        p
      );
    },
    dspBufs = (d, n) => {
      const c = d.cb;
      if (c.n === n) return c;
      const ib = alloc(n * 2 * 4 + 16),
        ob = alloc(n * 8 * 4 + 16),
        oc = alloc(16);
      return !ib || !ob || !oc || !c.state ? null : Object.assign(c, { n, ib, ob, oc, ia: bufArr(ib), oa: bufArr(ob) });
    },
    capStop = () => {
      capPcm.clear();
      backend.cap && (backend.captureEnd(), x.log?.("[fmod] custom DSP capture ended"));
    };
  hooks.deferPause = (c) => capSt.inCb && (c.paused || capSt.pend.add(c), !0);
  hooks.undeferPause = (c) => capSt.pend.size && capSt.pend.delete(c);
  hooks.pausePending = (c) => capSt.pend.has(c);
  hooks.release = (d) => {
    d.cb && (capDsps.delete(d.h), d.cb.release && d.cb.state && dspCall(d, d.cb.release, [BigInt(d.cb.state)]));
  };
  hooks.capture = () => {
    let list = null;
    for (const h of capDsps) {
      const d = handles.get(h);
      if (!d || d.k !== "dsp") {
        capDsps.delete(h);
        continue;
      }
      if (!d.owner || d.active === !1 || d.bypass || d.cbDead) continue;
      const o = handles.get(d.owner);
      !o || (o.k !== "group" && o.k !== "channel") || o.dead || (list ??= []).push([d, o]);
    }
    if (!list || !backend.renderMix || !backend.captureBegin) return void (backend.cap && capStop());
    const sy = x.sys(),
      rate = sy.sampleRate || 48e3,
      n = Math.min(8192, Math.max(64, sy.dspBufLen | 0 || 1024)),
      blk = n / rate,
      wall = performance.now() / 1e3;
    backend.cap ||
      (backend.captureBegin(),
      (capSt.last = wall),
      (capSt.acc = 0),
      x.log?.(`[fmod] custom DSP capture started (${list.map(([d]) => d.custom?.name).join(", ")})`));
    const lock = globalThis.__gdCapLock;
    if (lock) {
      capSt.acc += Math.max(0, +lock.due || 0);
      lock.due = 0;
      capSt.last = wall;
      const lt = Math.floor(capSt.acc / blk);
      capSt.acc -= lt * blk;
      lock.made = (lock.made || 0) + lt;
      if (!lt) return;
      try {
        capLoop(list, lt, lt + 1, n, rate, blk);
      } finally {
        flushPend();
      }
      return;
    }
    capSt.acc += Math.min(30, Math.max(0, wall - capSt.last));
    capSt.last = wall;
    const gate = list.filter(([d]) => d.pauser),
      granted = gate.some(([, o]) => !ownerPaused(o));
    gate.length &&
      (granted
        ? (capSt.streak++, (capSt.acc = Math.min(capSt.acc, 3 * blk)))
        : ((capSt.streak = 0), (capSt.acc = Math.min(capSt.acc, blk))));
    let ticks = Math.floor(capSt.acc / blk),
      budget = 64;
    capSt.acc -= ticks * blk;
    !ticks && list.some(([d, o]) => (d.pauser || !d.capRan) && !ownerPaused(o)) && (ticks = 1);
    granted && capSt.streak > 2 && (ticks += Math.min(8, capSt.streak - 2));
    try {
      capLoop(list, ticks, budget, n, rate, blk);
    } finally {
      flushPend();
    }
  };
  const capLoop = (list, ticks, budget, n, rate, blk) => {
    for (; ticks > 0; ticks--) {
      const live = list.filter(
        ([d, o]) => d.owner === o.h && d.active !== !1 && !d.bypass && !d.cbDead && !o.dead && !ownerPaused(o),
      );
      if (!live.length || budget-- <= 0) {
        backend.captureStep(ticks * blk);
        break;
      }
      const ran = [];
      for (const [d, o] of live) {
        const c = dspBufs(d, n);
        if (!c) continue;
        let pick = null;
        if (!(o.k === "group" && o.isMaster)) {
          const set = new Set();
          forChannelsUnder(o, (ch) => set.add(ch.h));
          pick = (id) => set.has(id);
        }
        const mix = backend.renderMix(n, rate, pick, capPcmFor, pick ? [] : [...(backend.wanted ?? [0])]);
        new Float32Array(host.u8().buffer, c.ib, n * 2).set(mix);
        ran.push([d, o, c]);
      }
      backend.captureStep(blk);
      for (const [d, o, c] of ran) {
        const wasPaused = ownerPaused(o) || pendOn(o);
        capSt.inCb = !0;
        if (c.read) {
          wi32(c.oc, 2);
          dspCall(d, c.read, [BigInt(c.state), BigInt(c.ib), BigInt(c.ob), BigInt(n), 2n, BigInt(c.oc)]);
        } else if (c.process) {
          const q = dspCall(d, c.process, [BigInt(c.state), BigInt(n), BigInt(c.ia), BigInt(c.oa), 0n, 1n]);
          q === 0n && dspCall(d, c.process, [BigInt(c.state), BigInt(n), BigInt(c.ia), BigInt(c.oa), 0n, 0n]);
        }
        capSt.inCb = !1;
        d.capRan = !0;
        x.stats && (x.stats.dspBlocks = (x.stats.dspBlocks ?? 0) + 1);
        !wasPaused && (ownerPaused(o) || pendOn(o)) && ((d.pauser = !0), backend.captureMute?.());
      }
    }
  };
  const pcmOf = (s) => {
    if (s.pcm !== void 0) return s.pcm;
    if (((s.pcm = null), s.user)) {
      const n = Math.max(2, s.user.bytes | 0);
      return ((s.pcm = { at: alloc(n), bytes: n, channels: s.user.channels, rate: s.user.rate }), s.pcm);
    }
    const pc = globalThis.__gdPageCall;
    if (!s.src?.length || typeof pc != "function") return null;
    const info = pc("decodepcm", { id: s.h, bytes: s.src.slice() }, 2e4);
    if (!info || !(info.frames > 0)) return null;
    const bytes = info.frames * info.channels * 2,
      at = alloc(bytes + 2);
    return at && pc("pcmcopy", { id: s.h, buf: host.u8().buffer, at }, 2e4)
      ? ((s.pcm = { at, bytes, channels: info.channels, rate: info.rate }), s.pcm)
      : null;
  };
  (def(M("seekData", "Sound", "I"), (a) => {
    const s = get(a[0], "sound");
    if (!s) return ERR_INVALID_HANDLE2;
    const pcm = pcmOf(s);
    return pcm ? ((s.readPos = Math.min(pcm.bytes, u32(a[1]) * pcm.channels * 2)), OK2) : ERR_NOTREADY;
  }),
    def(M("readData", "Sound", "PEAXIPEAI"), (a) => {
      const s = get(a[0], "sound"),
        buf = ptr(a[1]),
        len = u32(a[2]),
        pr = ptr(a[3]);
      if ((w32(pr, 0), !s)) return ERR_INVALID_HANDLE2;
      const pcm = pcmOf(s);
      if (!pcm) return ERR_NOTREADY;
      const pos = s.readPos ?? 0,
        n = Math.min(len, pcm.bytes - pos);
      return n <= 0
        ? ERR_FILE_EOF
        : inb(buf, n)
          ? (host.u8().copyWithin(buf, pcm.at + pos, pcm.at + pos + n), (s.readPos = pos + n), w32(pr, n), OK2)
          : ERR_INVALID_PARAM2;
    }),
    def(M("lock", "Sound", "IIPEAPEAX0PEAI1"), (a) => {
      const s = get(a[0], "sound");
      if (!s) return ERR_INVALID_HANDLE2;
      const off = u32(a[1]),
        len = u32(a[2]),
        p1 = ptr(a[3]),
        p2 = ptr(x.arg(a, 4)),
        l1 = ptr(x.arg(a, 5)),
        l2 = ptr(x.arg(a, 6));
      s === rec.snd && pump();
      const pcm = pcmOf(s);
      if (!pcm) return ERR_NOTREADY;
      const o = off % pcm.bytes,
        n1 = Math.min(len, pcm.bytes - o),
        n2 = Math.min(len - n1, o);
      return (
        w64(p1, BigInt(pcm.at + o)),
        w32(l1, n1),
        w64(p2, n2 > 0 ? BigInt(pcm.at) : 0n),
        w32(l2, Math.max(0, n2)),
        OK2
      );
    }));
  const wav = (pcm) => {
    const b = new Uint8Array(44 + pcm.bytes),
      d = new DataView(b.buffer),
      s = (o, t) => {
        for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i);
      };
    return (
      s(0, "RIFF"),
      d.setUint32(4, 36 + pcm.bytes, !0),
      s(8, "WAVE"),
      s(12, "fmt "),
      d.setUint32(16, 16, !0),
      d.setUint16(20, 1, !0),
      d.setUint16(22, pcm.channels, !0),
      d.setUint32(24, pcm.rate, !0),
      d.setUint32(28, pcm.rate * pcm.channels * 2, !0),
      d.setUint16(32, pcm.channels * 2, !0),
      d.setUint16(34, 16, !0),
      s(36, "data"),
      d.setUint32(40, pcm.bytes, !0),
      b.set(host.u8().subarray(pcm.at, pcm.at + pcm.bytes), 44),
      b
    );
  };
  def(M("unlock", "Sound", "PEAX0II"), (a) => {
    const s = get(a[0], "sound");
    return s
      ? (s.user &&
          s.pcm &&
          !s.recording &&
          (backend.releaseSound(s.h), backend.loadSound(s.h, wav(s.pcm), { name: s.name, stream: !1 })),
        OK2)
      : ERR_INVALID_HANDLE2;
  });
  const drv = { output: 0, driver: 0, adv: null, swch: 64 };
  (def(M("getNumDrivers", "System", "PEAH"), (a) => (wi32(ptr(a[1]), 1), OK2)),
    def(M("getDriver", "System", "PEAH"), (a) => (wi32(ptr(a[1]), drv.driver), OK2)),
    def(M("setDriver", "System", "H"), (a) => {
      const d = i32(a[1]);
      return d !== 0 && d !== -1 ? ERR_INVALID_PARAM2 : ((drv.driver = 0), OK2);
    }),
    def(M("getDriverInfo", "System", "HPEADHPEAUFMOD_GUID@@PEAHPEAW4FMOD_SPEAKERMODE@@2"), (a) => {
      if (i32(a[1]) !== 0) return ERR_INVALID_PARAM2;
      const name = ptr(a[2]),
        nlen = i32(a[3]),
        guid = ptr(x.arg(a, 4)),
        rate = ptr(x.arg(a, 5)),
        mode = ptr(x.arg(a, 6)),
        chs = ptr(x.arg(a, 7));
      if (name && nlen > 0) {
        const t = new TextEncoder().encode("Default Audio Device").subarray(0, nlen - 1);
        inb(name, t.length + 1) && (host.u8().set(t, name), (host.u8()[name + t.length] = 0));
      }
      return (
        guid && inb(guid, 16) && host.u8().fill(0, guid, guid + 16),
        wi32(rate, x.sys().sampleRate ?? 48e3),
        wi32(mode, 3),
        wi32(chs, 2),
        OK2
      );
    }),
    def(M("setOutput", "System", "W4FMOD_OUTPUTTYPE@@"), (a) => ((drv.output = i32(a[1])), OK2)),
    def(M("getOutput", "System", "PEAW4FMOD_OUTPUTTYPE@@"), (a) => (wi32(ptr(a[1]), drv.output || 0), OK2)),
    def(M("setAdvancedSettings", "System", "PEAUFMOD_ADVANCEDSETTINGS@@"), (a) => {
      const p = ptr(a[1]);
      if (!p) return ERR_INVALID_PARAM2;
      const n = Math.min(512, r32(p));
      return ((drv.adv = host.u8().slice(p, p + n)), OK2);
    }),
    def(M("getAdvancedSettings", "System", "PEAUFMOD_ADVANCEDSETTINGS@@"), (a) => {
      const p = ptr(a[1]);
      if (!p) return ERR_INVALID_PARAM2;
      const n = Math.min(512, r32(p));
      return n < 4 || !inb(p, n)
        ? ERR_INVALID_PARAM2
        : (host.u8().fill(0, p + 4, p + n), drv.adv && host.u8().set(drv.adv.subarray(4, n), p + 4), OK2);
    }),
    def(M("setSoftwareChannels", "System", "H"), (a) => ((drv.swch = Math.max(0, i32(a[1]))), OK2)),
    def(M("getSoftwareChannels", "System", "PEAH"), (a) => (wi32(ptr(a[1]), drv.swch), OK2)),
    def(M("getChannelsPlaying", "System", "PEAH0"), (a) => {
      let n = 0;
      for (const o of handles.values()) o.k === "channel" && !o.dead && n++;
      return (wi32(ptr(a[1]), n), wi32(ptr(a[2]), n), OK2);
    }),
    def(M("getCPUUsage", "System", "PEAUFMOD_CPU_USAGE@@"), (a) => {
      const p = ptr(a[1]);
      return (inb(p, 24) && host.u8().fill(0, p, p + 24), OK2);
    }),
    def("FMOD_Memory_GetStats", (a) => {
      let n = 0;
      for (const o of handles.values()) o.k === "sound" && (n += (o.src?.length ?? 0) + (o.pcm?.bytes ?? 0));
      return (wi32(ptr(a[0]), n), wi32(ptr(a[1]), n), OK2);
    }));
  const dsp = (h) => get(h, "dsp");
  (def(M("setActive", "DSP", "_N"), (a) => {
    const d = dsp(a[0]);
    return d ? ((d.active = bool(a[1])), OK2) : ERR_INVALID_HANDLE2;
  }),
    def(M("getActive", "DSP", "PEA_N"), (a) => {
      const d = dsp(a[0]);
      return d ? (w8(ptr(a[1]), d.active === !1 ? 0 : 1), OK2) : ERR_INVALID_HANDLE2;
    }),
    def(M("setBypass", "DSP", "_N"), (a) => {
      const d = dsp(a[0]);
      return d ? ((d.bypass = bool(a[1])), OK2) : ERR_INVALID_HANDLE2;
    }),
    def(M("getBypass", "DSP", "PEA_N"), (a) => {
      const d = dsp(a[0]);
      return d ? (w8(ptr(a[1]), d.bypass ? 1 : 0), OK2) : ERR_INVALID_HANDLE2;
    }),
    def(M("setParameterInt", "DSP", "HH"), (a) => {
      const d = dsp(a[0]);
      return d ? (d.params.set(i32(a[1]), i32(a[2])), OK2) : ERR_INVALID_HANDLE2;
    }));
  const getParam = (kind) => (a) => {
    const d = dsp(a[0]);
    if (!d) return ERR_INVALID_HANDLE2;
    const v = d.params.get(i32(a[1])),
      p = ptr(a[2]);
    kind === "f"
      ? wf32(p, typeof v == "number" ? v : 0)
      : kind === "b"
        ? w8(p, v ? 1 : 0)
        : wi32(p, typeof v == "number" ? v | 0 : 0);
    const vs = ptr(a[3]),
      vl = i32(x.arg(a, 4));
    return (vs && vl > 0 && w8(vs, 0), OK2);
  };
  (def(M("getParameterFloat", "DSP", "HPEAMPEADH"), getParam("f")),
    def(M("getParameterInt", "DSP", "HPEAHPEADH"), getParam("i")),
    def(M("getParameterBool", "DSP", "HPEA_NPEADH"), getParam("b")),
    def(M("getType", "DSP", "PEAW4FMOD_DSP_TYPE@@"), (a) => {
      const d = dsp(a[0]);
      return d ? (wi32(ptr(a[1]), d.type ?? 0), OK2) : ERR_INVALID_HANDLE2;
    }));
  const DSP_NAMES = {
    0: "Unknown",
    1: "Mixer",
    3: "Lowpass",
    5: "Highpass",
    6: "Echo",
    7: "Fader",
    11: "Limiter",
    12: "ParamEQ",
    13: "Pitch Shifter",
    18: "Compressor",
    19: "SFX Reverb",
    29: "FFT",
  };
  (def(M("getInfo", "DSP", "PEADPEAIPEAH22"), (a) => {
    const d = dsp(a[0]);
    if (!d) return ERR_INVALID_HANDLE2;
    const name = ptr(a[1]);
    if (name && inb(name, 32)) {
      const t = new TextEncoder().encode((d.custom?.name ?? DSP_NAMES[d.type] ?? "DSP").slice(0, 31));
      (host.u8().fill(0, name, name + 32), host.u8().set(t, name));
    }
    return (
      w32(ptr(a[2]), d.custom?.version ?? 131584),
      wi32(ptr(a[3]), 2),
      wi32(ptr(x.arg(a, 4)), 0),
      wi32(ptr(x.arg(a, 5)), 0),
      OK2
    );
  }),
    def(M("getNumParameters", "DSP", "PEAH"), (a) => {
      const d = dsp(a[0]);
      return d
        ? (wi32(ptr(a[1]), d.type === 29 ? 4 : (d.custom?.numParameters ?? d.params.size)), OK2)
        : ERR_INVALID_HANDLE2;
    }),
    def(M("getParameterData", "DSP", "HPEAPEAXPEAIPEADH"), (a) => {
      const d = dsp(a[0]);
      if (!d) return ERR_INVALID_HANDLE2;
      const idx = i32(a[1]),
        pp = ptr(a[2]),
        pl = ptr(a[3]);
      if (d.type !== 29 || idx !== 2) return (w64(pp, 0n), w32(pl, 0), ERR_INVALID_PARAM2);
      const win = Math.max(128, Math.min(32768, d.params.get(0) | 0 || 2048)),
        len = win / 2,
        owner = d.owner ? handles.get(d.owner) : void 0,
        tag = owner ? (owner.k === "group" && owner.isMaster ? 0 : owner.h) : -1,
        spec = tag < 0 ? null : (backend.spectrum?.(tag, win) ?? null);
      (!d.fft || d.fft.len !== len) && (d.fft = { len, at: alloc(264 + 2 * len * 4) });
      const at = d.fft.at,
        dvw = host.dv();
      (dvw.setInt32(at, len, !0), dvw.setInt32(at + 4, 2, !0));
      for (let c = 0; c < 2; c++) {
        const arr = at + 8 + 256 + c * len * 4;
        dvw.setBigUint64(at + 8 + c * 8, BigInt(arr), !0);
        for (let i = 0; i < len; i++) dvw.setFloat32(arr + i * 4, spec && i < spec.length ? spec[i] : 0, !0);
      }
      return (w64(pp, BigInt(at)), w32(pl, 264), OK2);
    }));
  const RING = 1 << 18,
    rec = { on: !1, snd: null, loop: !1, pos: 0, read: 0, frac: 0, ring: null, ctl: null },
    micStart = () => {
      (rec.ring ||
        ((rec.ring = new Float32Array(new SharedArrayBuffer(RING * 4))),
        (rec.ctl = new Int32Array(new SharedArrayBuffer(16)))),
        Atomics.store(rec.ctl, 2, 0),
        (rec.read = Atomics.load(rec.ctl, 0)),
        globalThis.__gdPageCall?.("micstart", { ring: rec.ring.buffer, ctl: rec.ctl.buffer, size: RING }, -1));
    },
    pump = () => {
      if (!rec.on || !rec.ctl) return;
      const s = rec.snd,
        pcm = s && pcmOf(s);
      if (!pcm) return;
      const total = Atomics.load(rec.ctl, 0),
        micRate = Atomics.load(rec.ctl, 1) || 48e3;
      let avail = Math.min(total - rec.read, RING);
      if (avail <= 0) return;
      total - rec.read > RING && (rec.read = total - RING);
      const rate = s.user?.rate || 48e3,
        ch = pcm.channels || 1,
        fmt = s.user?.format ?? 2,
        bps = fmt === 5 ? 4 : 2,
        frames = Math.floor(pcm.bytes / (ch * bps)),
        step = micRate / rate,
        dvw = host.dv();
      let t = rec.frac;
      for (; t < avail - 1;) {
        const i = Math.floor(t),
          f = t - i,
          a = rec.ring[(rec.read + i) % RING],
          b = rec.ring[(rec.read + i + 1) % RING],
          v = Math.max(-1, Math.min(1, a + (b - a) * f)),
          at = pcm.at + rec.pos * ch * bps;
        for (let c = 0; c < ch; c++)
          bps === 4 ? dvw.setFloat32(at + c * 4, v, !0) : dvw.setInt16(at + c * 2, Math.round(v * 32767), !0);
        if ((rec.pos++, rec.pos >= frames))
          if (rec.loop) rec.pos = 0;
          else {
            rec.on = !1;
            break;
          }
        t += step;
      }
      const used = Math.floor(t);
      ((rec.read += used), (rec.frac = t - used));
    };
  (def(M("getRecordNumDrivers", "System", "PEAH0"), (a) => {
    const has = typeof globalThis.navigator?.mediaDevices < "u" || typeof globalThis.__gdPageCall == "function";
    return (wi32(ptr(a[1]), has ? 1 : 0), wi32(ptr(a[2]), has ? 1 : 0), OK2);
  }),
    def(M("getRecordDriverInfo", "System", "HPEADHPEAUFMOD_GUID@@PEAHPEAW4FMOD_SPEAKERMODE@@2PEAI"), (a) => {
      if (i32(a[1]) !== 0) return ERR_INVALID_PARAM2;
      const name = ptr(a[2]),
        nlen = i32(a[3]),
        guid = ptr(x.arg(a, 4)),
        rate = ptr(x.arg(a, 5)),
        mode = ptr(x.arg(a, 6)),
        chs = ptr(x.arg(a, 7)),
        st = ptr(x.arg(a, 8));
      if (name && nlen > 0) {
        const t = new TextEncoder().encode("Default Microphone").subarray(0, nlen - 1);
        inb(name, t.length + 1) && (host.u8().set(t, name), (host.u8()[name + t.length] = 0));
      }
      return (
        guid && inb(guid, 16) && host.u8().fill(0, guid, guid + 16),
        wi32(rate, (rec.ctl && Atomics.load(rec.ctl, 1)) || 48e3),
        wi32(mode, 2),
        wi32(chs, 1),
        w32(st, 3),
        OK2
      );
    }),
    def(M("recordStart", "System", "HPEAVSound@2@_N"), (a) => {
      const s = get(a[2], "sound");
      return s
        ? s.user
          ? ((s.recording = !0),
            Object.assign(rec, { on: !0, snd: s, loop: bool(a[3]), pos: 0, frac: 0 }),
            micStart(),
            OK2)
          : ERR_INVALID_PARAM2
        : ERR_INVALID_HANDLE2;
    }),
    def(
      M("recordStop", "System", "H"),
      () => (
        pump(),
        (rec.on = !1),
        rec.snd && (rec.snd.recording = !1),
        globalThis.__gdPageCall?.("micstop", null, -1),
        OK2
      ),
    ),
    def(M("getRecordPosition", "System", "HPEAI"), (a) => (pump(), w32(ptr(a[2]), rec.pos), OK2)),
    def(
      M("isRecording", "System", "HPEA_N"),
      (a) => (pump(), w8(ptr(a[2]), rec.on && Atomics.load(rec.ctl, 2) !== 2 ? 1 : 0), OK2),
    ),
    def(M("createDSP", "System", "PEBUFMOD_DSP_DESCRIPTION@@PEAPEAVDSP@2@"), (a) => {
      const desc = ptr(a[1]),
        out = ptr(a[2]);
      if (!desc || !out) return ERR_INVALID_PARAM2;
      const nm = inb(desc + 4, 32) ? cstr(desc + 4, !1).slice(0, 31) : "custom",
        h = newHandle(),
        fp = (o) => (inb(desc + o, 8) ? host.dv().getBigUint64(desc + o, !0) : 0n),
        cb = { create: fp(48), release: fp(56), read: fp(72), process: fp(80), state: 0 },
        d = {
          k: "dsp",
          h,
          type: 0,
          owner: 0,
          builtin: null,
          params: new Map(),
          meterIn: !1,
          meterOut: !1,
          userData: fp(184),
          custom: { name: nm, version: r32(desc + 36), numParameters: inb(desc + 96, 4) ? r32(desc + 96) : 0 },
          cb,
          cbErrs: 0,
        };
      handles.set(h, d);
      (cb.read || cb.process) && capDsps.add(h);
      if (cb.create || cb.read || cb.process || cb.release) {
        const st = alloc(64);
        st &&
          ((cb.state = st),
          w64(st, BigInt(h)),
          w32(st + 16, 3),
          wi32(st + 20, 3),
          cb.create && dspCall(d, cb.create, [BigInt(st)]));
      }
      return (
        x.logOnce(
          "customdsp" + nm,
          `createDSP("${nm}"): custom DSP created (${cb.read ? "read" : cb.process ? "process" : "no"} callback)`,
        ),
        w64(out, BigInt(h)),
        OK2
      );
    }),
    def(M("setUserData", "DSP", "PEAX"), (a) => {
      const d = get(a[0], "dsp");
      return d ? ((d.userData = u64(a[1])), OK2) : ERR_INVALID_HANDLE2;
    }),
    def(M("getUserData", "DSP", "PEAPEAX"), (a) => {
      const d = get(a[0], "dsp"),
        p = ptr(a[1]);
      return p ? (w64(p, d?.userData ?? 0n), d ? OK2 : ERR_INVALID_HANDLE2) : ERR_INVALID_PARAM2;
    }));
}
