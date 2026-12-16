export function probeAudio(b) {
  try {
    if (b.length < 12) return { format: "unknown" };
    const tag = String.fromCharCode(b[0], b[1], b[2], b[3]);
    return tag === "OggS"
      ? probeOgg(b)
      : tag === "RIFF" && String.fromCharCode(b[8], b[9], b[10], b[11]) === "WAVE"
        ? probeWav(b)
        : tag === "fLaC"
          ? probeFlac(b)
          : probeMp3(b);
  } catch {
    return { format: "unknown" };
  }
}
const u32le = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0,
  u32be = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
function finish(format, sampleRate, channels, frames) {
  const lengthPcm = Math.max(0, Math.round(frames));
  return {
    format,
    sampleRate,
    channels,
    lengthPcm,
    lengthMs: sampleRate ? Math.round((lengthPcm * 1e3) / sampleRate) : 0,
  };
}
function probeOgg(b) {
  const nseg = b[26],
    data = 27 + nseg;
  let rate = 0,
    ch = 0,
    preskip = 0,
    fmt = "ogg";
  b[data] === 1 && String.fromCharCode(...b.subarray(data + 1, data + 7)) === "vorbis"
    ? ((ch = b[data + 11]), (rate = u32le(b, data + 12)), (fmt = "ogg/vorbis"))
    : String.fromCharCode(...b.subarray(data, data + 8)) === "OpusHead" &&
      ((ch = b[data + 9]), (preskip = b[data + 10] | (b[data + 11] << 8)), (rate = 48e3), (fmt = "ogg/opus"));
  let granule = 0;
  for (let i = b.length - 27; i >= 0; i--)
    if (b[i] === 79 && b[i + 1] === 103 && b[i + 2] === 103 && b[i + 3] === 83 && b[i + 4] === 0) {
      const lo = u32le(b, i + 6),
        hi = u32le(b, i + 10);
      if (hi !== 4294967295) {
        granule = hi * 4294967296 + lo;
        break;
      }
    }
  return finish(fmt, rate, ch, Math.max(0, granule - preskip));
}
function probeWav(b) {
  let o = 12,
    rate = 0,
    ch = 0,
    blockAlign = 0,
    dataLen = 0;
  for (; o + 8 <= b.length;) {
    const id = String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]),
      len = u32le(b, o + 4);
    if (id === "fmt ")
      ((ch = b[o + 10] | (b[o + 11] << 8)), (rate = u32le(b, o + 12)), (blockAlign = b[o + 20] | (b[o + 21] << 8)));
    else if (id === "data") {
      dataLen = Math.min(len, b.length - o - 8);
      break;
    }
    o += 8 + len + (len & 1);
  }
  return finish("wav", rate, ch, blockAlign ? dataLen / blockAlign : 0);
}
function probeFlac(b) {
  const rate = (b[18] << 12) | (b[19] << 4) | (b[20] >> 4),
    ch = ((b[20] >> 1) & 7) + 1,
    total = (b[21] & 15) * 4294967296 + u32be(b, 22);
  return finish("flac", rate, ch, total);
}
const MP3_BR = [
    [
      [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
      [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
      [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    ],
    [
      [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
      [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
      [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
    ],
  ],
  MP3_SR = [
    [44100, 48e3, 32e3],
    [22050, 24e3, 16e3],
    [11025, 12e3, 8e3],
  ];
function mp3Header(b, o) {
  if (o + 4 > b.length || b[o] !== 255 || (b[o + 1] & 224) !== 224) return null;
  const ver = (b[o + 1] >> 3) & 3,
    layer = (b[o + 1] >> 1) & 3,
    bri = b[o + 2] >> 4,
    sri = (b[o + 2] >> 2) & 3,
    pad = (b[o + 2] >> 1) & 1;
  if (ver === 1 || layer === 0 || bri === 0 || bri === 15 || sri === 3) return null;
  const v = ver === 3 ? 0 : ver === 2 ? 1 : 2,
    L = 3 - layer,
    kbps = MP3_BR[v === 0 ? 0 : 1][L][bri],
    rate = MP3_SR[v][sri],
    spf = L === 0 ? 384 : L === 1 || v === 0 ? 1152 : 576,
    size = L === 0 ? (Math.floor((12e3 * kbps) / rate) + pad) * 4 : Math.floor(((spf / 8) * 1e3 * kbps) / rate) + pad,
    ch = b[o + 3] >> 6 === 3 ? 1 : 2;
  return { rate, spf, size, ch, v, L };
}
function probeMp3(b) {
  let o = 0;
  b[0] === 73 &&
    b[1] === 68 &&
    b[2] === 51 &&
    (o =
      10 + (((b[6] & 127) << 21) | ((b[7] & 127) << 14) | ((b[8] & 127) << 7) | (b[9] & 127)) + (b[5] & 16 ? 10 : 0));
  let h = null;
  for (
    const lim = Math.min(b.length, o + 65536);
    o < lim && ((h = mp3Header(b, o)), !(h && h.size > 4 && mp3Header(b, o + h.size)));
    o++
  )
    h = null;
  if (!h) return { format: "unknown" };
  const side = h.v === 0 ? (h.ch === 1 ? 17 : 32) : h.ch === 1 ? 9 : 17,
    xo = o + 4 + side,
    xtag = String.fromCharCode(b[xo], b[xo + 1], b[xo + 2], b[xo + 3]);
  if ((xtag === "Xing" || xtag === "Info") && b[xo + 7] & 1)
    return finish("mp3", h.rate, h.ch, u32be(b, xo + 8) * h.spf);
  if (String.fromCharCode(b[o + 36], b[o + 37], b[o + 38], b[o + 39]) === "VBRI")
    return finish("mp3", h.rate, h.ch, u32be(b, o + 36 + 14) * h.spf);
  let frames = 0;
  for (let p = o, guard = 0; p < b.length && guard < 2e6; guard++) {
    const f = mp3Header(b, p);
    if (!f || f.size <= 4) {
      if (p + 128 >= b.length) break;
      p++;
      continue;
    }
    (frames++, (p += f.size));
  }
  return finish("mp3", h.rate, h.ch, frames * h.spf);
}
const defaultClock =
  typeof performance < "u" && performance.now ? () => performance.now() / 1e3 : () => Date.now() / 1e3;
export class ModelBackend {
  kind = "model";
  sounds = new Map();
  voices = new Map();
  wall;
  suspendedAt = null;
  suspendedTotal = 0;
  holdWhileLoading = (s) => !s.stream;
  constructor(clock = defaultClock) {
    this.wall = clock;
  }
  now() {
    return (this.suspendedAt ?? this.wall()) - this.suspendedTotal;
  }
  get suspended() {
    return this.suspendedAt !== null;
  }
  loadSound(id, bytes, hint) {
    const p = hint.probe ?? probeAudio(bytes);
    this.sounds.set(id, {
      state: "loading",
      name: hint.name,
      stream: hint.stream,
      lengthMs: p.lengthMs ?? 0,
      lengthPcm: p.lengthPcm ?? 0,
      sampleRate: p.sampleRate || 44100,
      channels: p.channels || 2,
    });
  }
  getSound(id) {
    return this.sounds.get(id);
  }
  markSound(id, state, info) {
    const s = this.sounds.get(id);
    if (s) {
      for (const v of this.voices.values()) v.soundId === id && this.advance(v);
      ((s.state = state),
        info &&
          (info.lengthMs && !s.lengthMs && (s.lengthMs = info.lengthMs),
          info.lengthPcm && !s.lengthPcm && (s.lengthPcm = info.lengthPcm),
          info.sampleRate && !s.lengthPcm && (s.sampleRate = info.sampleRate),
          info.channels && (s.channels = info.channels)));
      for (const v of this.voices.values())
        v.soundId === id &&
          (state === "error" && this.holdWhileLoading(s) && (v.state = "ended"), this.sync(v, "sound"));
    }
  }
  releaseSound(id) {
    for (const v of [...this.voices.values()]) v.soundId === id && this.stop(v.id);
    this.sounds.delete(id);
  }
  play(voiceId, p) {
    const t = this.now(),
      v = {
        ...p,
        meters: [...p.meters],
        id: voiceId,
        state: "playing",
        anchorT: t,
        anchorPos: Math.max(0, p.positionMs || 0),
        loopsLeft: p.loopCount,
        dirty: !1,
      };
    (this.voices.set(voiceId, v), this.sync(v, "play"));
  }
  update(voiceId, patch) {
    const v = this.voices.get(voiceId);
    if (!v || v.state !== "playing") return;
    this.advance(v);
    const seek = patch.positionMs !== void 0,
      loopChanged =
        (patch.loopCount !== void 0 && patch.loopCount !== v.loopCount) ||
        (patch.loop !== void 0 && patch.loop !== v.loop);
    for (const k of Object.keys(patch))
      patch[k] !== void 0 && k !== "positionMs" && (v[k] = k === "meters" ? [...patch.meters] : patch[k]);
    (loopChanged && (v.loopsLeft = v.loopCount),
      seek && ((v.anchorPos = Math.max(0, patch.positionMs)), (v.anchorT = this.now())),
      this.sync(v, seek ? "seek" : "params"));
  }
  stop(voiceId) {
    const v = this.voices.get(voiceId);
    v &&
      (v.state === "playing" && (this.advance(v), (v.state = "stopped"), this.sync(v, "stop")),
      this.voices.delete(voiceId));
  }
  voice(voiceId) {
    const v = this.voices.get(voiceId);
    if (v)
      return (
        this.advance(v),
        v.dirty && ((v.dirty = !1), this.sync(v, "auto")),
        { state: v.state, positionMs: v.anchorPos, loopsLeft: v.loopsLeft, audible: this.isRunning(v, this.now()) }
      );
  }
  levels(meter) {
    const cl = this.capLevels(meter);
    if (cl) return cl;
    const t = this.now();
    let g = 0;
    for (const v of this.voices.values())
      (meter === 0 || v.meters.includes(meter)) && this.isRunning(v, t) && (g += v.gain);
    const rms = Math.min(1, 0.25 * g * (0.6 + 0.4 * Math.abs(Math.sin(t * Math.PI * 2)))),
      peak = Math.min(1, rms * 1.41);
    return { peak: [peak, peak], rms: [rms, rms], numChannels: 2 };
  }
  suspend() {
    if (this.suspendedAt === null) {
      for (const v of this.voices.values()) this.advance(v);
      ((this.suspendedAt = this.wall()), this.onSuspend(!0));
    }
  }
  resume() {
    if (this.suspendedAt !== null) {
      ((this.suspendedTotal += this.wall() - this.suspendedAt), (this.suspendedAt = null));
      for (const v of this.voices.values()) v.anchorT = Math.max(v.anchorT, this.now());
      this.onSuspend(!1);
    }
  }
  close() {
    for (const id of [...this.voices.keys()]) this.stop(id);
    this.sounds.clear();
  }
  isRunning(v, t) {
    if (v.state !== "playing" || v.paused || this.suspended || t < v.startAt) return !1;
    const s = this.sounds.get(v.soundId);
    return !(!s || (s.state !== "ready" && this.holdWhileLoading(s)));
  }
  advance(v) {
    const t = this.now();
    if (v.state !== "playing") {
      v.anchorT = t;
      return;
    }
    const s = this.sounds.get(v.soundId);
    let from = v.anchorT;
    v.startAt > from && (from = Math.min(t, v.startAt));
    const running = !v.paused && !this.suspended && !!s && !(s.state !== "ready" && this.holdWhileLoading(s));
    let pos = v.anchorPos + (running && t > from ? (t - from) * v.rate * 1e3 : 0);
    v.anchorT = t;
    const len = s?.lengthMs ?? 0;
    if (len > 0) {
      const lEnd = v.loopEndMs > 0 && v.loopEndMs <= len ? v.loopEndMs : len,
        lStart = Math.min(Math.max(0, v.loopStartMs), lEnd),
        span = lEnd - lStart;
      if (v.loop && span > 0 && pos >= lEnd && v.loopsLeft !== 0) {
        const wraps = Math.floor((pos - lStart) / span);
        v.loopsLeft < 0 || wraps <= v.loopsLeft
          ? ((pos = lStart + ((pos - lStart) % span)),
            v.loopsLeft > 0 && ((v.loopsLeft -= wraps), v.loopsLeft === 0 && (v.dirty = !0)))
          : ((pos = lEnd + (pos - lStart) - (v.loopsLeft + 1) * span), (v.loopsLeft = 0), (v.dirty = !0));
      }
      pos >= len && (!v.loop || v.loopsLeft === 0 || span <= 0) && ((pos = len), (v.state = "ended"), (v.dirty = !0));
    }
    v.anchorPos = pos;
  }
  sync(_v, _why) {}
  onSuspend(_s) {}
  cap = null;
  captureBegin() {
    if (this.cap) return this.cap;
    for (const v of this.voices.values()) this.advance(v);
    const real = this.wall;
    return ((this.cap = { real, t: real(), muted: !1, lv: new Map(), out: null, tagBufs: new Map() }), (this.wall = () => this.cap.t), this.cap);
  }
  captureStep(dt) {
    this.cap && dt > 0 && (this.cap.t += dt);
  }
  captureEnd() {
    const c = this.cap;
    if (!c) return null;
    for (const v of this.voices.values()) this.advance(v);
    const off = c.t - c.real();
    return ((this.cap = null), (this.wall = off ? () => c.real() + off : c.real), c);
  }
  capLevels(meter) {
    return this.cap?.muted ? (this.cap.lv.get(meter) ?? { peak: [0, 0], rms: [0, 0], numChannels: 2 }) : null;
  }
  renderMix(n, outRate, pick, pcmFor, tags = []) {
    const c = this.cap ?? this.captureBegin(),
      t0 = this.now(),
      out = c.out && c.out.length === n * 2 ? c.out.fill(0) : (c.out = new Float32Array(n * 2)),
      bufs = new Map();
    for (const tag of tags)
      if (tag !== 0) {
        let b = c.tagBufs.get(tag);
        (b && b.length === n * 2 ? b.fill(0) : c.tagBufs.set(tag, (b = new Float32Array(n * 2))), bufs.set(tag, b));
      }
    for (const v of this.voices.values()) {
      if (pick && !pick(v.id)) continue;
      if ((this.advance(v), v.state !== "playing" || v.paused || this.suspended)) {
        v.capGain = void 0;
        continue;
      }
      const s = this.sounds.get(v.soundId);
      if (!s || (s.state !== "ready" && this.holdWhileLoading(s))) continue;
      const p = pcmFor(v.soundId);
      if (!p || !(p.frames > 1)) continue;
      const k0 = v.startAt > t0 ? Math.ceil((v.startAt - t0) * outRate) : 0;
      if (k0 >= n) continue;
      const pr = p.rate,
        ch = p.channels,
        d = p.data,
        len = p.frames,
        lenMs = s.lengthMs > 0 ? s.lengthMs : (len * 1e3) / pr,
        step = (v.rate * pr) / outRate;
      let lEnd = len,
        lStart = 0;
      if (v.loop) {
        const le = v.loopEndMs > 0 && v.loopEndMs <= lenMs ? (v.loopEndMs * pr) / 1e3 : len;
        ((lEnd = Math.min(le, len)), (lStart = Math.min(Math.max(0, (v.loopStartMs * pr) / 1e3), lEnd)));
      }
      const span = lEnd - lStart,
        g1 = v.gain * p.scale,
        g0 = v.capGain === void 0 ? g1 : v.capGain * p.scale,
        dsts = [out];
      v.capGain = v.gain;
      for (const tag of v.meters) bufs.has(tag) && dsts.push(bufs.get(tag));
      let pos = (v.anchorPos * pr) / 1e3,
        left = v.loopsLeft;
      for (let k = k0; k < n; k++) {
        if (v.loop && span > 0)
          for (; pos >= lEnd && left !== 0; ) ((pos -= span), left > 0 && left--);
        if (pos >= len - 1) break;
        const i = pos | 0,
          f = pos - i,
          g = g0 + ((g1 - g0) * k) / n;
        let l, r;
        if (ch === 1) l = r = (d[i] + (d[i + 1] - d[i]) * f) * g;
        else {
          const a = i * ch,
            b = a + ch;
          ((l = (d[a] + (d[b] - d[a]) * f) * g), (r = (d[a + 1] + (d[b + 1] - d[a + 1]) * f) * g));
        }
        for (const o of dsts) ((o[2 * k] += l), (o[2 * k + 1] += r));
        pos += step;
      }
    }
    const meter = (b) => {
      let pl = 0,
        pr2 = 0,
        sl = 0,
        sr = 0;
      for (let k = 0; k < n; k++) {
        const l = b[2 * k],
          r = b[2 * k + 1];
        ((sl += l * l), (sr += r * r), (l > pl || -l > pl) && (pl = Math.abs(l)), (r > pr2 || -r > pr2) && (pr2 = Math.abs(r)));
      }
      return { peak: [Math.min(1, pl), Math.min(1, pr2)], rms: [Math.min(1, Math.sqrt(sl / n)), Math.min(1, Math.sqrt(sr / n))], numChannels: 2 };
    };
    for (const tag of tags) c.lv.set(tag, meter(tag === 0 ? out : bufs.get(tag)));
    return out;
  }
}
export class NullAudioBackend extends ModelBackend {
  kind = "null";
  loadSound(id, bytes, hint) {
    super.loadSound(id, bytes, hint);
    const s = this.sounds.get(id);
    s.state = bytes.length ? "ready" : "error";
  }
}
const PITCHSHIFT_WORKLET = "class FmodPitchShift extends AudioWorkletProcessor {\n  static get parameterDescriptors() {\n    return [{ name: \"pitch\", defaultValue: 1, minValue: 0.25, maxValue: 4, automationRate: \"k-rate\" }];\n  }\n  constructor(opts) {\n    super();\n    const n = (opts && opts.processorOptions && opts.processorOptions.fftSize) || 1024;\n    const h = n >> 1;\n    this.n = n;\n    this.os = 4;\n    this.step = n / this.os;\n    this.lat = n - this.step;\n    this.dead = false;\n    this.port.onmessage = (e) => {\n      if (e.data === \"end\") this.dead = true;\n    };\n    this.win = new Float32Array(n);\n    for (let k = 0; k < n; k++) this.win[k] = 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / n);\n    let bits = 0;\n    while (1 << bits < n) bits++;\n    this.rev = new Uint32Array(n);\n    for (let i = 0; i < n; i++) {\n      let r = 0;\n      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);\n      this.rev[i] = r;\n    }\n    this.cs = new Float64Array(h);\n    this.sn = new Float64Array(h);\n    for (let i = 0; i < h; i++) {\n      this.cs[i] = Math.cos((2 * Math.PI * i) / n);\n      this.sn[i] = Math.sin((2 * Math.PI * i) / n);\n    }\n    this.re = new Float64Array(n);\n    this.im = new Float64Array(n);\n    this.am = new Float64Array(h + 1);\n    this.af = new Float64Array(h + 1);\n    this.sm = new Float64Array(h + 1);\n    this.sf = new Float64Array(h + 1);\n    this.ch = [];\n  }\n  state(i) {\n    let s = this.ch[i];\n    if (!s) {\n      const n = this.n;\n      s = this.ch[i] = {\n        fin: new Float32Array(n),\n        fout: new Float32Array(n),\n        acc: new Float64Array(2 * n),\n        lp: new Float64Array((n >> 1) + 1),\n        sp: new Float64Array((n >> 1) + 1),\n        rover: this.lat,\n      };\n    }\n    return s;\n  }\n  fft(sign) {\n    const n = this.n,\n      re = this.re,\n      im = this.im,\n      rev = this.rev,\n      cs = this.cs,\n      sn = this.sn;\n    for (let i = 0; i < n; i++) {\n      const j = rev[i];\n      if (j > i) {\n        let t = re[i];\n        re[i] = re[j];\n        re[j] = t;\n        t = im[i];\n        im[i] = im[j];\n        im[j] = t;\n      }\n    }\n    for (let size = 2; size <= n; size <<= 1) {\n      const half = size >> 1,\n        stride = n / size;\n      for (let i = 0; i < n; i += size)\n        for (let j = 0, k = 0; j < half; j++, k += stride) {\n          const wr = cs[k],\n            wi = sign * sn[k],\n            a = i + j,\n            b = a + half,\n            tr = re[b] * wr - im[b] * wi,\n            ti = re[b] * wi + im[b] * wr;\n          re[b] = re[a] - tr;\n          im[b] = im[a] - ti;\n          re[a] += tr;\n          im[a] += ti;\n        }\n    }\n  }\n  frame(s, pitch) {\n    const n = this.n,\n      h = n >> 1,\n      os = this.os,\n      step = this.step,\n      re = this.re,\n      im = this.im,\n      win = this.win,\n      am = this.am,\n      af = this.af,\n      sm = this.sm,\n      sf = this.sf,\n      expct = (2 * Math.PI * step) / n,\n      twoPi = 2 * Math.PI;\n    for (let k = 0; k < n; k++) {\n      re[k] = s.fin[k] * win[k];\n      im[k] = 0;\n    }\n    this.fft(-1);\n    for (let k = 0; k <= h; k++) {\n      const r = re[k],\n        i = im[k],\n        ph = Math.atan2(i, r);\n      let d = ph - s.lp[k];\n      s.lp[k] = ph;\n      d -= k * expct;\n      let q = Math.trunc(d / Math.PI);\n      if (q >= 0) q += q & 1;\n      else q -= q & 1;\n      d -= Math.PI * q;\n      am[k] = 2 * Math.sqrt(r * r + i * i);\n      af[k] = k + (os * d) / twoPi;\n    }\n    sm.fill(0);\n    sf.fill(0);\n    for (let k = 0; k <= h; k++) {\n      const j = Math.floor(k * pitch);\n      if (j <= h) {\n        sm[j] += am[k];\n        sf[j] = af[k] * pitch;\n      }\n    }\n    for (let k = 0; k <= h; k++) {\n      const d = (twoPi * (sf[k] - k)) / os + k * expct;\n      s.sp[k] += d;\n      const ph = s.sp[k],\n        m = sm[k];\n      re[k] = m * Math.cos(ph);\n      im[k] = m * Math.sin(ph);\n    }\n    for (let k = h + 1; k < n; k++) {\n      re[k] = 0;\n      im[k] = 0;\n    }\n    this.fft(1);\n    const g = (2 / (h * os * 1.5)) * (pitch > 1 ? Math.pow(pitch, 0.75) : 1),\n      acc = s.acc;\n    for (let k = 0; k < n; k++) acc[k] += g * win[k] * re[k];\n    for (let k = 0; k < step; k++) s.fout[k] = acc[k];\n    acc.copyWithin(0, step, step + n);\n    s.fin.copyWithin(0, step, n);\n  }\n  process(inputs, outputs, params) {\n    const out = outputs[0];\n    if (!out || !out.length) return !this.dead;\n    const inp = inputs[0],\n      nin = inp ? inp.length : 0,\n      pitch = params.pitch[0],\n      len = out[0].length,\n      lat = this.lat,\n      n = this.n;\n    for (let c = 0; c < out.length; c++) {\n      const src = nin ? inp[Math.min(c, nin - 1)] : null,\n        dst = out[c],\n        s = this.state(c);\n      for (let i = 0; i < len; i++) {\n        s.fin[s.rover] = src ? src[i] : 0;\n        dst[i] = s.fout[s.rover - lat];\n        if (++s.rover >= n) {\n          s.rover = lat;\n          this.frame(s, pitch);\n        }\n      }\n    }\n    return !this.dead;\n  }\n}\nregisterProcessor(\"fmod-pitchshift\", FmodPitchShift);\n";
const psFftSize = (n) => {
  const v = Number.isFinite(n) && n > 0 ? n : 1024;
  return Math.min(4096, Math.max(256, 1 << Math.round(Math.log2(v))));
};
export class WebAudioBackend extends ModelBackend {
  psState = "idle";
  kind = "webaudio";
  ctx;
  master;
  buffers = new Map();
  cache = new Map();
  wa = new Map();
  meters = new Map();
  log;
  onSound;
  constructor(opts = {}) {
    super();
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!opts.context && !AC)
      throw new Error("WebAudioBackend: no AudioContext in this realm (use WorkerAudioProxy + serveWorkerAudio)");
    if (
      ((this.ctx = opts.context ?? new AC({ latencyHint: "interactive" })),
      (this.log = opts.log ?? (() => {})),
      (this.onSound = opts.onSound),
      (this.master = this.ctx.createGain()),
      this.master.connect(this.ctx.destination),
      this.ctx.addEventListener?.("statechange", () => {
        if (this.ctx.state === "running") for (const v of this.voices.values()) this.restart(v);
      }),
      opts.autoUnlock !== !1 && typeof globalThis.addEventListener == "function" && typeof globalThis.document < "u")
    ) {
      const unlock = () => {
        if ((this.unlock(), this.ctx.state === "running"))
          for (const ev of ["pointerdown", "keydown", "touchend"]) globalThis.removeEventListener(ev, unlock, !0);
      };
      for (const ev of ["pointerdown", "keydown", "touchend"]) globalThis.addEventListener(ev, unlock, !0);
    }
  }
  unlock() {
    this.ctx.state === "suspended" && !this.suspended && this.ctx.resume().catch(() => {});
  }
  loadSound(id, bytes, hint) {
    if ((super.loadSound(id, bytes, hint), !bytes.length)) {
      this.markSound(id, "error");
      return;
    }
    const key = `${hint.name}|${bytes.length}|${bytes[bytes.length >> 1] ?? 0}|${bytes[bytes.length - 1] ?? 0}`;
    let pr = this.cache.get(key);
    if (!pr) {
      const copy = bytes.slice().buffer;
      ((pr = this.ctx.decodeAudioData(copy)), this.cache.set(key, pr), pr.catch(() => this.cache.delete(key)));
    }
    pr.then(
      (buf) => {
        if (!this.sounds.has(id)) return;
        this.buffers.set(id, buf);
        const s = this.sounds.get(id);
        (this.markSound(id, "ready", {
          lengthMs: Math.round(buf.duration * 1e3),
          lengthPcm: Math.round(buf.duration * (s.sampleRate || buf.sampleRate)),
          channels: buf.numberOfChannels,
        }),
          this.onSound?.(id, this.sounds.get(id)));
      },
      (err) => {
        (this.log(`[fmod/webaudio] decode failed for ${hint.name}: ${(err && err.message) || err}`),
          this.markSound(id, "error"));
        const s = this.sounds.get(id);
        s && this.onSound?.(id, s);
      },
    );
  }
  releaseSound(id) {
    (super.releaseSound(id), this.buffers.delete(id));
  }
  levels(meter) {
    let m = this.meters.get(meter);
    if (!m) {
      const an = this.ctx.createAnalyser();
      if (
        ((an.fftSize = 1024), (m = { an, buf: new Float32Array(an.fftSize) }), this.meters.set(meter, m), meter === 0)
      )
        this.master.connect(an);
      else
        for (const [id, w] of this.wa) {
          const v = this.voices.get(id);
          v && v.meters.includes(meter) && (w.gain.connect(an), w.connected.add(meter));
        }
    }
    m.an.getFloatTimeDomainData(m.buf);
    let peak = 0,
      sum = 0;
    for (const x of m.buf) {
      const a = Math.abs(x);
      (a > peak && (peak = a), (sum += x * x));
    }
    const rms = Math.sqrt(sum / m.buf.length);
    return { peak: [peak, peak], rms: [rms, rms], numChannels: 2 };
  }
  spectrum(meter, size) {
    this.levels(meter);
    const m = this.meters.get(meter),
      n = Math.max(32, Math.min(32768, 1 << Math.round(Math.log2(size || 2048))));
    (m.an.fftSize !== n && ((m.an.fftSize = n), (m.buf = new Float32Array(n))), (m.an.smoothingTimeConstant = 0));
    const out = m.fbuf && m.fbuf.length === n / 2 ? m.fbuf : (m.fbuf = new Float32Array(n / 2));
    m.an.getFloatFrequencyData(out);
    const r = new Float32Array(out.length);
    for (let i = 0; i < out.length; i++) r[i] = Number.isFinite(out[i]) ? Math.pow(10, out[i] / 20) : 0;
    return r;
  }
  close() {
    (super.close(), this.ctx.close?.().catch(() => {}));
  }
  onSuspend(s) {
    (s ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
  }
  ensure(v) {
    let w = this.wa.get(v.id);
    if (!w) {
      const gain = this.ctx.createGain();
      ((gain.gain.value = v.gain), gain.connect(this.master), (w = { src: null, gain, connected: new Set(), key: "" }));
      for (const [tag, m] of this.meters)
        tag !== 0 && v.meters.includes(tag) && (gain.connect(m.an), w.connected.add(tag));
      this.wa.set(v.id, w);
    }
    return w;
  }
  loadPitchShift() {
    if (this.psState !== "idle") return;
    const wk = this.ctx.audioWorklet;
    if (!wk || typeof AudioWorkletNode === "undefined") {
      this.psState = "failed";
      this.log("pitch shift: AudioWorklet unavailable, DSP pitch shift is skipped");
      return;
    }
    this.psState = "loading";
    const blobUrl = URL.createObjectURL(new Blob([PITCHSHIFT_WORKLET], { type: "text/javascript" }));
    wk.addModule(blobUrl)
      .catch(() => wk.addModule("data:text/javascript;charset=utf-8," + encodeURIComponent(PITCHSHIFT_WORKLET)))
      .then(
        () => {
          this.psState = "ready";
          for (const v of this.voices.values()) Math.abs((v.shift ?? 1) - 1) >= 1e-3 && this.sync(v, "params");
        },
        (e) => {
          this.psState = "failed";
          this.log("pitch shift: worklet load failed: " + (e && e.message));
        },
      )
      .finally(() => URL.revokeObjectURL(blobUrl));
  }
  dropShifter(w) {
    if (!w.ps) return;
    try {
      w.ps.port.postMessage("end");
    } catch {}
    try {
      w.ps.disconnect();
    } catch {}
    w.ps = null;
  }
  routeFor(v, w) {
    const shift = Number.isFinite(v.shift) ? v.shift : 1;
    if (Math.abs(shift - 1) < 1e-3) return w.gain;
    if (this.psState !== "ready") return (this.loadPitchShift(), w.gain);
    const n = psFftSize(v.fft);
    w.ps && w.psN !== n && this.dropShifter(w);
    if (!w.ps)
      try {
        ((w.ps = new AudioWorkletNode(this.ctx, "fmod-pitchshift", {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          outputChannelCount: [2],
          processorOptions: { fftSize: n },
        })),
          (w.psN = n),
          w.ps.connect(w.gain));
      } catch (e) {
        return ((w.ps = null), (this.psState = "failed"), this.log("pitch shift: node failed: " + (e && e.message)), w.gain);
      }
    return (w.ps.parameters.get("pitch").setValueAtTime(shift, this.ctx.currentTime), w.ps);
  }
  connectSrc(v, w, src) {
    const to = this.routeFor(v, w);
    if (w.src === src && w.to === to) return;
    if (w.src === src)
      try {
        src.disconnect();
      } catch {}
    (src.connect(to), (w.to = to), to === w.gain && this.dropShifter(w));
  }
  kill(w) {
    if (w.src) {
      try {
        ((w.src.onended = null), w.src.stop());
      } catch {}
      try {
        w.src.disconnect();
      } catch {}
      w.src = null;
    }
  }
  restart(v) {
    const w = this.wa.get(v.id);
    (w && (this.kill(w), (w.key = "")), this.sync(v, "seek"));
  }
  sync(v, why) {
    if (v.state !== "playing") {
      const w2 = this.wa.get(v.id);
      if (w2) {
        (this.kill(w2), this.dropShifter(w2));
        try {
          w2.gain.disconnect();
        } catch {}
        this.wa.delete(v.id);
      }
      return;
    }
    const w = this.ensure(v),
      t = this.ctx.currentTime;
    w.gain.gain.setTargetAtTime(v.gain, t, 0.008);
    const buf = this.buffers.get(v.soundId);
    if (!(!!buf && !v.paused && !this.suspended)) {
      (this.kill(w), (w.key = ""));
      return;
    }
    if ((this.advance(v), v.state !== "playing")) {
      this.sync(v, why);
      return;
    }
    const loopOn = v.loop && v.loopsLeft !== 0,
      key = `${v.loopStartMs}|${v.loopEndMs}|${v.startAt}`;
    if (w.src && why !== "seek" && why !== "play" && why !== "sound" && key === w.key) {
      (w.src.playbackRate.setValueAtTime(v.rate, t), (w.src.loop = loopOn), this.connectSrc(v, w, w.src));
      return;
    }
    this.kill(w);
    const src = this.ctx.createBufferSource();
    ((src.buffer = buf), (src.playbackRate.value = v.rate), (src.loop = loopOn));
    const len = buf.duration,
      lEnd = v.loopEndMs > 0 ? Math.min(len, v.loopEndMs / 1e3) : len;
    ((src.loopStart = Math.min(Math.max(0, v.loopStartMs / 1e3), lEnd)), (src.loopEnd = lEnd), this.connectSrc(v, w, src));
    const delay = Math.max(0, v.startAt - this.now()),
      offset = Math.min(Math.max(0, v.anchorPos / 1e3), Math.max(0, len - 1e-4));
    (src.start(t + delay, offset),
      (src.onended = () => {
        w.src === src && (w.src = null);
      }),
      (w.src = src),
      (w.key = key));
  }
}
const TAG = "__fmodAudio";
export class WorkerAudioProxy extends ModelBackend {
  port;
  kind = "worker-proxy";
  lv = new Map();
  wanted = new Set();
  lastAsk = 0;
  constructor(port) {
    (super(), (this.port = port));
    const onMsg = (ev) => {
      const d = ev.data;
      if (!(!d || d[TAG] !== 1)) {
        if (d.t === "levels") {
          for (const [tag, l] of d.levels) this.lv.set(tag, l);
          for (const [tag, s] of d.spectra ?? []) this.sp.set(tag, s);
        } else if (d.t === "sound") {
          const s = this.sounds.get(d.id);
          (s && d.info.lengthMs && !s.lengthMs && this.markSound(d.id, s.state, d.info),
            s && d.info.state === "error" && this.markSound(d.id, "error"));
        }
      }
    };
    port.addEventListener ? port.addEventListener("message", onMsg) : (port.onmessage = onMsg);
  }
  send(c, tr) {
    this.port.postMessage({ [TAG]: 1, ...c }, tr);
  }
  loadSound(id, bytes, hint) {
    const probe = hint.probe ?? probeAudio(bytes);
    (super.loadSound(id, bytes, { ...hint, probe }), (this.sounds.get(id).state = bytes.length ? "ready" : "error"));
    const copy = bytes.slice();
    this.send({ t: "load", id, bytes: copy, name: hint.name, stream: hint.stream, probe }, [copy.buffer]);
  }
  releaseSound(id) {
    (super.releaseSound(id), this.send({ t: "release", id }));
  }
  play(id, p) {
    (super.play(id, p), this.send({ t: "play", id, p }));
  }
  update(id, patch) {
    (super.update(id, patch), this.send({ t: "update", id, patch }));
  }
  stop(id) {
    const had = this.voices.has(id);
    (super.stop(id), had && this.send({ t: "stop", id }));
  }
  suspend() {
    (super.suspend(), this.send({ t: "suspend" }));
  }
  resume() {
    (super.resume(), this.cap?.muted || this.send({ t: "resume" }));
  }
  close() {
    (super.close(), this.send({ t: "close" }));
  }
  captureMute() {
    this.cap && !this.cap.muted && ((this.cap.muted = !0), this.send({ t: "suspend" }));
  }
  captureEnd() {
    const c = super.captureEnd();
    if (c?.muted) {
      for (const v of this.voices.values())
        v.state === "playing" && this.send({ t: "update", id: v.id, patch: { positionMs: v.anchorPos } });
      this.suspended || this.send({ t: "resume" });
    }
    return c;
  }
  levels(meter) {
    this.wanted.add(meter);
    const cl = this.capLevels(meter);
    if (cl) return cl;
    const t = this.now();
    return (
      t - this.lastAsk > 0.03 &&
        ((this.lastAsk = t), this.send({ t: "meters", tags: [...this.wanted], fft: [...this.wantedFft] })),
      this.lv.get(meter) ?? { peak: [0, 0], rms: [0, 0], numChannels: 2 }
    );
  }
  sp = new Map();
  wantedFft = new Map();
  spectrum(meter, size) {
    return (this.wantedFft.set(meter, size), this.levels(meter), this.sp.get(meter) ?? null);
  }
}
export function serveWorkerAudio(port, backend, opts = {}) {
  const report = (id, info) => port.postMessage({ [TAG]: 1, t: "sound", id, info }),
    be = backend ?? new WebAudioBackend({ ...opts, onSound: report });
  be.onSound || (be.onSound = report);
  const onMsg = (ev) => {
    const c = ev.data;
    if (!(!c || c[TAG] !== 1))
      switch (c.t) {
        case "load":
          be.loadSound(c.id, c.bytes, { name: c.name, stream: c.stream, probe: c.probe });
          break;
        case "release":
          be.releaseSound(c.id);
          break;
        case "play":
          be.play(c.id, c.p);
          break;
        case "update":
          be.update(c.id, c.patch);
          break;
        case "stop":
          be.stop(c.id);
          break;
        case "suspend":
          be.suspend();
          break;
        case "resume":
          be.resume();
          break;
        case "close":
          be.close();
          break;
        case "meters":
          port.postMessage({
            [TAG]: 1,
            t: "levels",
            levels: c.tags.map((tag) => [tag, be.levels(tag)]),
            spectra: (c.fft ?? []).map(([tag, n]) => [tag, be.spectrum ? be.spectrum(tag, n) : null]),
          });
          break;
      }
  };
  return (
    port.addEventListener ? port.addEventListener("message", onMsg) : (port.onmessage = onMsg),
    setInterval(() => {
      for (const id of [...be.voices.keys()]) be.voice(id);
    }, 50).unref?.(),
    be
  );
}
