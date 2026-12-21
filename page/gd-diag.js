const VPS_BASES = ["https://159.195.14.232/dbg/", "https://159.195.14.232:8443/dbg/"],
  HOSTS = ["https://gd.159.195.14.232.sslip.io/dbg/", "https://gd.159-195-14-232.nip.io/dbg/"],
  GAS = [
    "https://script.google.com/macros/s/AKfycbzKMPwYu1kl5xo2mMgVmvkXUzz8OJ81j9OCFEoDXE-mVdEVqDEmq6b_mCqZAIJ1kz3Q/exec",
    "https://script.google.com/macros/s/AKfycbwAIxFwaUf8qm_JsC4qeylj6q84wQZ7SXrqZwXHU9crsUX0fDkFZ31C-8PuNDzWAAHb/exec",
  ],
  CF = [
    "https://gd-relay.gdport.workers.dev",
    "https://gd-relay-2.gdport.workers.dev",
    "https://gd-relay-pages.pages.dev",
  ],
  CHAN = {
    vps: ["vps", 0, "ip"],
    vpsh1: ["vpsh1", 1, "ip"],
    vpsh2: ["vpsh2", 1, "ip"],
    vps8443: ["vps8443", 2, "ip"],
    fs: ["fs", 3, "fs"],
    cf: ["cf", 4, "cf"],
    gas: ["gas", 5, "gas"],
  },
  FS_URL = "https://firestore.googleapis.com/v1/projects/gdport2/databases/(default)/documents/dbg",
  FS_KEY = "AIzaSyAZ871wups8yPTEqVbQ1mJupyJ1DZFqARg",
  SRC = [
    [/(^|\.)raw\.githubusercontent\.com$/, "raw"],
    [/(^|\.)(objects|release-assets)\.githubusercontent\.com$|^github\.com$/, "rel"],
    [/^159\.195\.14\.232$/, "vps"],
    [/(^|\.)(workers\.dev|pages\.dev|trycloudflare\.com)$/, "cf"],
    [/(^|\.)script\.google(usercontent)?\.com$/, "gas"],
    [/(^|\.)(googleapis\.com|gstatic\.com|google\.com)$/, "google"],
    [/(^|\.)(geode-sdk\.org|hiimjasmine00\.com)$/, "geode"],
    [/(^|\.)(boomlings\.com|geometrydash\.com)$/, "gd"],
    [/(^|\.)(ngfiles\.com|newgrounds\.com)$/, "ng"],
    [/(^|\.)b-cdn\.net$/, "cdn"],
    [/(^|\.)(web\.app|firebaseapp\.com)$/, "fb"],
  ],
  hostSrc = (h) => {
    for (const [re, n] of SRC) if (re.test(h)) return n;
    return h === self.location.hostname ? "origin" : "other";
  },
  absNow = () => performance.timeOrigin + performance.now(),
  errStr = (e) => {
    try {
      return (e && (e.name ? e.name + ": " : "") + (e.message ?? e)).toString().slice(0, 240);
    } catch {
      return "?";
    }
  },
  redact = (s) => String(s).replace(/\b(gjp2?|password|passwd|udid|uuid|secret|token|chk)=[^&\s"']+/gi, "$1=<x>"),
  isOwn = (u) =>
    typeof u == "string" &&
    (u.startsWith(FS_URL) ||
      VPS_BASES.some((b) => u.startsWith(b)) ||
      HOSTS.some((b) => u.startsWith(b)) ||
      GAS.some((b) => u.startsWith(b)) ||
      CF.some((b) => u.startsWith(b + "/gdhttp?u=https%3A%2F%2Fgd.159")) ||
      (self.__dbgExtra && u.startsWith(self.__dbgExtra))),
  pathShort = (p) => String(p ?? "").slice(0, 90),
  bodyIds = (b) => {
    try {
      let s = typeof b == "string" ? b : b && b.byteLength < 4e3 ? new TextDecoder().decode(b) : "";
      if (!s) return {};
      if (s.startsWith('{"u"'))
        try {
          const j = JSON.parse(s);
          j.b && (s = atob(j.b));
        } catch {}
      const o = {},
        lv = /(?:^|&)levelID=(-?\d+)/.exec(s),
        sg = /(?:^|&)songID=(\d+)/.exec(s);
      return (lv && (o.lv = lv[1]), sg && (o.sg = sg[1]), o);
    } catch {
      return {};
    }
  },
  describe = (url, body) => {
    let u;
    try {
      u = new URL(url, self.location.href);
    } catch {
      return { h: "?", p: pathShort(url), s: "?" };
    }
    if (u.pathname === "/gdhttp" && u.searchParams.has("u")) {
      let t = null;
      try {
        t = new URL(u.searchParams.get("u"));
      } catch {}
      return {
        rl: 1,
        r: u.host,
        rs: hostSrc(u.hostname),
        h: t ? t.host : "?",
        p: pathShort(t && t.pathname),
        s: t ? hostSrc(t.hostname) : "?",
        ...bodyIds(body),
      };
    }
    if (/^script\.google(usercontent)?\.com$/.test(u.hostname) && typeof body == "string" && body.startsWith('{"u"')) {
      let t = null;
      try {
        t = new URL(JSON.parse(body).u);
      } catch {}
      return {
        rl: 1,
        r: u.host,
        rs: "gas",
        h: t ? t.host : "?",
        p: pathShort(t && t.pathname),
        s: t ? hostSrc(t.hostname) : "?",
        ...bodyIds(body),
      };
    }
    return { h: u.host, p: pathShort(u.pathname), s: hostSrc(u.hostname) };
  };
let emitFn = () => {};
const emit = (o) => {
  try {
    emitFn(o);
  } catch {}
};
function installNetHooks() {
  const f0 = self.fetch;
  typeof f0 == "function" &&
    (self.fetch = function (input, init) {
      let url = "";
      try {
        url = typeof input == "string" ? input : input instanceof URL ? input.href : input.url;
      } catch {}
      if (!url || isOwn(url) || url.startsWith("data:") || url.startsWith("blob:")) return f0.apply(this, arguments);
      const t0 = performance.now(),
        m = String((init && init.method) || (typeof input == "object" && input.method) || "GET").toUpperCase(),
        d = describe(url, init && init.body);
      return f0.apply(this, arguments).then(
        (r) => {
          try {
            const base = { k: "net", via: "fetch", m, ...d, st: r.status, ms: Math.round(performance.now() - t0) },
              g = r.headers.get("X-GD-Status");
            (g && (base.gst = g),
              d.rl && r.ok
                ? r
                    .clone()
                    .arrayBuffer()
                    .then(
                      (b) => emit({ ...base, b: b.byteLength, ms: Math.round(performance.now() - t0), done: 1 }),
                      (e) => emit({ ...base, err: "body " + errStr(e) }),
                    )
                : (d.rl || !r.ok) && emit(base));
          } catch {}
          return r;
        },
        (e) => {
          throw (
            emit({
              k: "net",
              via: "fetch",
              m,
              ...d,
              err: errStr(e),
              ms: Math.round(performance.now() - t0),
              ab: e && e.name === "AbortError" ? 1 : 0,
            }),
            e
          );
        },
      );
    });
  const X = self.XMLHttpRequest;
  if (typeof X == "function") {
    const xo = X.prototype.open,
      xs = X.prototype.send;
    ((X.prototype.open = function (m, u) {
      try {
        this.__d = { m: String(m).toUpperCase(), u: String(u), a: arguments[2] !== !1 };
      } catch {}
      return xo.apply(this, arguments);
    }),
      (X.prototype.send = function (body) {
        const d = this.__d;
        if (!d || isOwn(d.u) || d.u.startsWith("data:") || d.u.startsWith("blob:")) return xs.apply(this, arguments);
        d.t0 = performance.now();
        const x = this;
        let why = "";
        const done = (thrown) => {
          try {
            const o = {
              k: "net",
              via: d.a ? "xhr" : "xhr-sync",
              m: d.m,
              ...describe(d.u, body),
              st: x.status,
              ms: Math.round(performance.now() - d.t0),
            };
            let g = null;
            try {
              g = x.getResponseHeader("X-GD-Status");
            } catch {}
            g && (o.gst = g);
            try {
              o.b =
                x.responseType === "arraybuffer" || x.responseType === "blob"
                  ? x.response && (x.response.byteLength ?? x.response.size)
                  : x.responseText.length;
            } catch {}
            (thrown ? (o.err = errStr(thrown)) : x.status || (o.err = why || "status 0"),
              (o.rl || o.err || x.status >= 400) && emit(o));
          } catch {}
        };
        if (d.a) {
          for (const ev of ["error", "timeout", "abort"])
            x.addEventListener(ev, () => {
              why = ev;
            });
          return (x.addEventListener("loadend", () => done(null)), xs.apply(this, arguments));
        }
        try {
          const r = xs.apply(this, arguments);
          return (done(null), r);
        } catch (e) {
          throw (done(e), e);
        }
      }));
  }
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (isOwn(e.name) || e.name.startsWith("data:") || e.name.startsWith("blob:")) continue;
        const d = describe(e.name),
          o = { k: "res", i: e.initiatorType, ...d, ms: Math.round(e.duration) };
        (e.responseStatus && (o.st = e.responseStatus),
          e.transferSize && (o.tx = e.transferSize),
          e.encodedBodySize && (o.eb = e.encodedBodySize),
          e.decodedBodySize && e.decodedBodySize !== e.encodedBodySize && (o.db = e.decodedBodySize));
        const w = e.responseStart && e.requestStart ? Math.round(e.responseStart - e.requestStart) : 0;
        (w && (o.ttfb = w),
          e.domainLookupEnd - e.domainLookupStart > 1 && (o.dns = Math.round(e.domainLookupEnd - e.domainLookupStart)),
          e.connectEnd - e.connectStart > 1 && (o.con = Math.round(e.connectEnd - e.connectStart)),
          e.secureConnectionStart &&
            e.connectEnd - e.secureConnectionStart > 1 &&
            (o.tls = Math.round(e.connectEnd - e.secureConnectionStart)),
          e.nextHopProtocol && (o.pr = e.nextHopProtocol),
          (o.st0 = Math.round(performance.timeOrigin + e.startTime)),
          emit(o));
      }
    }).observe({ type: "resource", buffered: !0 });
  } catch {}
}
function installWasmHooks() {
  const W = self.WebAssembly;
  if (W) {
    for (const op of ["compile", "compileStreaming", "instantiate", "instantiateStreaming"]) {
      const f = W[op];
      typeof f == "function" &&
        (W[op] = function (src) {
          const t0 = performance.now();
          let b = 0;
          try {
            b = src && (src.byteLength ?? 0);
          } catch {}
          const done = (err) =>
            emit({ k: "wasm", op, ms: Math.round(performance.now() - t0), b, err: err ? errStr(err) : void 0 });
          let p;
          try {
            p = f.apply(this, arguments);
          } catch (e) {
            throw (done(e), e);
          }
          return p.then(
            (r) => (done(), r),
            (e) => {
              throw (done(e), e);
            },
          );
        });
    }
    try {
      const g0 = W.Memory.prototype.grow;
      W.Memory.prototype.grow = function (n) {
        const t0 = performance.now(),
          before = this.buffer.byteLength;
        try {
          const r = g0.call(this, n),
            ms = Math.round(performance.now() - t0);
          return ((ms > 20 || n > 256) && emit({ k: "wgrow", from: before >> 16, add: n, ms }), r);
        } catch (e) {
          throw (emit({ k: "wgrow", from: before >> 16, add: n, err: errStr(e) }), e);
        }
      };
    } catch {}
  }
}
function installErrorHooks() {
  (self.addEventListener(
    "error",
    (e) => {
      if (e.target && e.target !== self && e.target.tagName) {
        emit({
          k: "err",
          w: "resource",
          tag: e.target.tagName,
          src: String(e.target.src || e.target.href || "").slice(0, 160),
        });
        return;
      }
      emit({
        k: "err",
        w: "error",
        msg: redact(e.message),
        file: String(e.filename || "").slice(-80),
        ln: e.lineno,
        col: e.colno,
        stack: e.error && e.error.stack ? redact(String(e.error.stack)).slice(0, 1500) : void 0,
      });
    },
    !0,
  ),
    self.addEventListener("unhandledrejection", (e) => {
      const r = e.reason;
      emit({
        k: "err",
        w: "reject",
        msg: redact(errStr(r)),
        stack: r && r.stack ? redact(String(r.stack)).slice(0, 1500) : void 0,
      });
    }),
    self.addEventListener("securitypolicyviolation", (e) =>
      emit({ k: "err", w: "csp", dir: e.violatedDirective, uri: String(e.blockedURI).slice(0, 160) }),
    ),
    self.addEventListener("messageerror", () => emit({ k: "err", w: "messageerror" })));
}
const BINS = [8, 12, 17, 20, 25, 34, 50, 100, 250];
export function startWorker() {
  let bufQ = [],
    last = 0,
    hist = new Array(BINS.length + 1).fill(0),
    fmax = 0,
    fcount = 0,
    secStart = performance.now(),
    inQ = { n: 0, sum: 0, max: 0, tr: 0, trMax: 0 };
  ((emitFn = (o) => {
    ((o.t = absNow()), bufQ.push(o), bufQ.length > 400 && bufQ.splice(0, 100));
  }),
    setInterval(() => {
      if (bufQ.length) {
        const ev = bufQ;
        bufQ = [];
        try {
          self.postMessage({ type: "diag", to: performance.timeOrigin, ev });
        } catch {}
      }
    }, 250),
    installNetHooks(),
    installWasmHooks(),
    installErrorHooks(),
    ((q) => {
      if (q && q.length) for (const e of q.splice(0)) emitFn(e);
    })(self.__gdTr),
    (self.__gdTr = { push: (e) => emitFn(e) }));
  const W0 = self.Worker;
  return (
    W0 &&
      (self.Worker = class extends W0 {
        constructor(url, o) {
          (super(url, o),
            emit({ k: "worker", ev: "new", url: String(url).slice(0, 120), type: o && o.type }),
            this.addEventListener("error", (e) =>
              emit({ k: "err", w: "subworker", url: String(url).slice(-60), msg: errStr(e.message ?? e) }),
            ));
        }
      }),
    emit({
      k: "worker",
      ev: "start",
      ua: navigator.userAgent.slice(0, 160),
      coi: self.crossOriginIsolated,
      cores: navigator.hardwareConcurrency,
      sab: typeof SharedArrayBuffer,
      jspi: typeof WebAssembly.Suspending == "function",
    }),
    {
      params(p) {
        try {
          const o = {};
          for (const k of Object.keys(p))
            o[k] = typeof p[k] == "string" ? p[k].slice(0, 100) : typeof p[k] == "object" ? "[obj]" : p[k];
          (delete o.key, delete o.udidSeed, emit({ k: "boot", ev: "params", p: o }));
        } catch {}
      },
      frame(now, n) {
        if (last) {
          const dt = now - last;
          let i = 0;
          for (; i < BINS.length && dt >= BINS[i];) i++;
          (hist[i]++, fcount++, dt > fmax && (fmax = dt), dt > 100 && emit({ k: "slow", n, ms: Math.round(dt) }));
        }
        ((last = now),
          now - secStart >= 1e3 &&
            (emit({
              k: "fh",
              n,
              f: fcount,
              h: hist,
              max: Math.round(fmax),
              iq: inQ.n
                ? { n: inQ.n, avg: +(inQ.sum / inQ.n).toFixed(1), max: Math.round(inQ.max), tr: Math.round(inQ.trMax) }
                : void 0,
            }),
            (hist = new Array(BINS.length + 1).fill(0)),
            (fmax = 0),
            (fcount = 0),
            (secStart = now),
            (inQ = { n: 0, sum: 0, max: 0, tr: 0, trMax: 0 })));
      },
      inq(ev, ts) {
        try {
          const n = performance.now();
          if (((ev.__q = n), ts)) {
            const tr = absNow() - ts;
            tr > inQ.trMax && (inQ.trMax = tr);
          }
        } catch {}
      },
      drain(q) {
        try {
          const n = performance.now();
          for (const ev of q)
            if (ev.__q) {
              const a = n - ev.__q;
              (inQ.n++, (inQ.sum += a), a > inQ.max && (inQ.max = a));
            }
        } catch {}
      },
      gl(canvas, gl) {
        try {
          (canvas.addEventListener("webglcontextlost", (e) =>
            emit({ k: "gl", ev: "lost", prevented: e.defaultPrevented }),
          ),
            canvas.addEventListener("webglcontextrestored", () => emit({ k: "gl", ev: "restored" })));
          const dbg = gl.getExtension("WEBGL_debug_renderer_info");
          emit({
            k: "gl",
            ev: "ctx",
            ver: gl.getParameter(gl.VERSION),
            vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : null,
            renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null,
            attrs: gl.getContextAttributes(),
            w: gl.drawingBufferWidth,
            h: gl.drawingBufferHeight,
          });
        } catch {}
      },
      ev: emit,
    }
  );
}
const DB_NAME = "gdweb-diag",
  idb = (() => {
    let p = null;
    const open = () =>
        (p ??= new Promise((res, rej) => {
          const r = indexedDB.open(DB_NAME, 1);
          ((r.onupgradeneeded = () => {
            const d = r.result;
            (d.createObjectStore("sess", { keyPath: "sid" }),
              d.createObjectStore("pend"),
              d.createObjectStore("chunk"));
          }),
            (r.onsuccess = () => res(r.result)),
            (r.onerror = () => rej(r.error)),
            (r.onblocked = () => rej(new Error("blocked"))));
        })),
      tx = async (store, mode, fn) => {
        const db = await open();
        return new Promise((res, rej) => {
          const t = db.transaction(store, mode);
          let out;
          try {
            out = fn(t.objectStore(store));
          } catch (e) {
            rej(e);
            return;
          }
          ((t.oncomplete = () => res(out && "result" in out ? out.result : void 0)),
            (t.onerror = t.onabort = () => rej(t.error || new Error("tx"))));
        });
      };
    return {
      get: (s, k) => tx(s, "readonly", (o) => o.get(k)),
      put: (s, k, v) => tx(s, "readwrite", (o) => (s === "sess" ? o.put(v) : o.put(v, k))),
      del: (s, k) => tx(s, "readwrite", (o) => o.delete(k)),
      all: (s) => tx(s, "readonly", (o) => o.getAll()),
      keys: (s) => tx(s, "readonly", (o) => o.getAllKeys()),
      range: (s, lo, hi) => tx(s, "readonly", (o) => o.getAll(IDBKeyRange.bound(lo, hi))),
      clearRange: (s, lo, hi) => tx(s, "readwrite", (o) => o.delete(IDBKeyRange.bound(lo, hi))),
    };
  })(),
  b64 = (u8) => {
    let s = "";
    for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(s);
  },
  gz = async (text) => {
    const raw = new TextEncoder().encode(text);
    if (typeof CompressionStream != "function") return raw;
    try {
      const s = new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"));
      return new Uint8Array(await new Response(s).arrayBuffer());
    } catch {
      return raw;
    }
  },
  ALPHA = "abcdefghjkmnpqrstuvwxyz23456789",
  newSid = () => {
    const a = crypto.getRandomValues(new Uint8Array(8));
    return Array.from(a, (x) => ALPHA[x % ALPHA.length]).join("");
  };
export async function startMain(G, opts = {}) {
  const T0 = performance.timeOrigin,
    sid = newSid(),
    code = sid.slice(0, 4) + "-" + sid.slice(4),
    ring = [];
  let pending = [],
    persistFrom = 0,
    n = 0,
    dropped = 0,
    secCount = 0,
    secAt = 0;
  const RING_MAX = 12e4,
    counters = { log: 0, err: 0, net: 0, netFail: 0, res: 0, drop: 0 },
    lastErr = [],
    lastLog = [],
    A = {
      sid,
      code,
      ring,
      G,
      counters,
      channels: {},
      acks: {},
      steps: [],
      stress: {},
      status: "starting",
      t0: T0,
      listeners: new Set(),
    },
    urgentRe = new Set(["err", "trap", "gl"]),
    rec = (o) => {
      typeof o.t == "number" && o.t > 1e12
        ? (o.t = Math.round(o.t - T0))
        : o.t === void 0 && (o.t = Math.round(performance.now()));
      const sec = o.t >> 10;
      if ((sec !== secAt && ((secAt = sec), (secCount = 0)), ++secCount > 500 && o.k !== "err" && o.k !== "sum")) {
        (dropped++, counters.drop++);
        return;
      }
      ((o.q = n++),
        ring.push(o),
        pending.push(o),
        ring.length > RING_MAX && ring.splice(0, 2e4),
        o.k === "err"
          ? (counters.err++, lastErr.push(o), lastErr.length > 30 && lastErr.shift(), urgent())
          : o.k === "log"
            ? (counters.log++, lastLog.push(o.s), lastLog.length > 40 && lastLog.shift())
            : o.k === "net"
              ? (o.lv && (A.level = o.lv), counters.net++, (o.err || o.st >= 400) && counters.netFail++)
              : o.k === "res" && counters.res++,
        o.k === "gl" && o.ev === "lost" && urgent());
      for (const f of A.listeners)
        try {
          f(o);
        } catch {}
    };
  ((emitFn = rec), (A.rec = rec));
  const ev = (k, o) => rec({ k, ...o });
  ((A.ev = ev), installNetHooks(), installWasmHooks(), installErrorHooks());
  const origCon = {};
  for (const lv of ["log", "info", "warn", "error", "debug"])
    ((origCon[lv] = console[lv].bind(console)),
      (console[lv] = (...a) => {
        origCon[lv](...a);
        try {
          rec({
            k: "log",
            th: "m",
            lv,
            s: redact(
              a
                .map((x) =>
                  typeof x == "string"
                    ? x
                    : x instanceof Error
                      ? x.stack || x.message
                      : (() => {
                          try {
                            return JSON.stringify(x);
                          } catch {
                            return String(x);
                          }
                        })(),
                )
                .join(" "),
            ).slice(0, 600),
          });
        } catch {}
      }));
  (((q) => {
    if (q && q.length) for (const e of q.splice(0)) rec({ ...e, t: e.t });
  })(self.__gdTr),
    (self.__gdTr = { push: (e) => rec({ ...e }) }));
  const W = G.worker,
    logTag = (s) => {
      const m = /^\[([a-zA-Z0-9_\-]{1,16})\]/.exec(s);
      return m ? m[1] : "";
    },
    onWorkerMsg = (e) => {
      const d = e.data;
      if (d)
        if (d.type === "diag") for (const o of d.ev) ((o.th = "w"), (o.t = Math.round(o.t - T0)), rec(o));
        else if (d.type === "log")
          for (const s of d.lines) {
            const line = redact(s).slice(0, 600),
              o = { k: "log", th: "w", s: line },
              tg = logTag(line);
            (tg && (o.tag = tg),
              rec(o),
              /trap|unreachable|RuntimeError|out of memory|Aborted\(|FATAL/i.test(line) && rec({ k: "trap", s: line }));
          }
        else if (d.type === "pack") {
          const now = performance.now();
          (!A.packAt || now - A.packAt > 2e3 || d.done === d.chunks) &&
            ((A.packAt = now),
            rec({ k: "pack", loaded: d.loaded, total: d.total, cached: d.cached, done: d.done, chunks: d.chunks }));
        } else d.type === "saved" && rec({ k: "save", ev: "saved", ok: d.ok, err: d.error });
    };
  if (W) {
    (W.addEventListener("message", onWorkerMsg),
      W.addEventListener("error", (e) =>
        rec({
          k: "err",
          w: "worker",
          msg: errStr(e.message ?? e),
          file: String(e.filename || "").slice(-60),
          ln: e.lineno,
        }),
      ),
      W.addEventListener("messageerror", () => rec({ k: "err", w: "workermessageerror" })));
    const pm = W.postMessage.bind(W);
    W.postMessage = (m, t) => {
      try {
        m && m.cmd === "input" && m.ev && (m.ev.ts = absNow());
      } catch {}
      return t ? pm(m, t) : pm(m);
    };
  }
  const W0 = self.Worker;
  self.Worker = class extends W0 {
    constructor(url, o) {
      (super(url, o),
        rec({ k: "worker", ev: "new", url: String(url).slice(0, 120), type: o && o.type }),
        this.addEventListener("error", (e) =>
          rec({ k: "err", w: "subworker", url: String(url).slice(-60), msg: errStr(e.message ?? e) }),
        ));
    }
  };
  const ACs = [],
    AC = self.AudioContext || self.webkitAudioContext;
  if (AC) {
    const Wrapped = class extends AC {
      constructor(...a) {
        (super(...a),
          ACs.push(this),
          rec({
            k: "aud",
            ev: "new",
            sr: this.sampleRate,
            st: this.state,
            bl: this.baseLatency,
            ol: this.outputLatency,
            opt: JSON.stringify(a[0] ?? null),
          }),
          this.addEventListener("statechange", () =>
            rec({ k: "aud", ev: "state", st: this.state, ct: +this.currentTime.toFixed(2) }),
          ));
        try {
          this.addEventListener("sinkchange", () => rec({ k: "aud", ev: "sink", sink: JSON.stringify(this.sinkId) }));
        } catch {}
      }
    };
    ((self.AudioContext = Wrapped), self.webkitAudioContext && (self.webkitAudioContext = Wrapped));
  }
  const wasmFeat = () => {
      const t = (b) => {
        try {
          return WebAssembly.validate(new Uint8Array(b));
        } catch {
          return !1;
        }
      };
      return {
        simd: t([
          0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11,
        ]),
        threads: t([
          0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 4, 1, 3, 1, 1, 10, 11, 1, 9, 0, 65, 0, 254, 16,
          2, 0, 26, 11,
        ]),
        bulk: t([
          0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 3, 1, 0, 1, 10, 14, 1, 12, 0, 65, 0, 65, 0, 65,
          0, 252, 10, 0, 0, 11,
        ]),
        eh: t([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 8, 1, 6, 0, 6, 64, 25, 11, 11]),
        tail: t([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 6, 1, 4, 0, 18, 0, 11]),
        tag: typeof WebAssembly.Tag,
        jspi: typeof WebAssembly.Suspending == "function" && typeof WebAssembly.promising == "function",
      };
    },
    glProbe = () => {
      const out = {};
      try {
        const c = new OffscreenCanvas(8, 8),
          gl = c.getContext("webgl2");
        if (!gl) return { err: "no webgl2" };
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        ((out.vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : null),
          (out.renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null),
          (out.ver = gl.getParameter(gl.VERSION)),
          (out.glsl = gl.getParameter(gl.SHADING_LANGUAGE_VERSION)),
          (out.v0 = gl.getParameter(gl.VENDOR)),
          (out.r0 = gl.getParameter(gl.RENDERER)));
        const P = {};
        for (const k of [
          "MAX_TEXTURE_SIZE",
          "MAX_RENDERBUFFER_SIZE",
          "MAX_VERTEX_ATTRIBS",
          "MAX_VARYING_VECTORS",
          "MAX_VERTEX_UNIFORM_VECTORS",
          "MAX_FRAGMENT_UNIFORM_VECTORS",
          "MAX_TEXTURE_IMAGE_UNITS",
          "MAX_COMBINED_TEXTURE_IMAGE_UNITS",
          "MAX_VERTEX_TEXTURE_IMAGE_UNITS",
          "MAX_DRAW_BUFFERS",
          "MAX_COLOR_ATTACHMENTS",
          "MAX_SAMPLES",
          "MAX_3D_TEXTURE_SIZE",
          "MAX_ARRAY_TEXTURE_LAYERS",
          "MAX_UNIFORM_BLOCK_SIZE",
          "MAX_UNIFORM_BUFFER_BINDINGS",
          "MAX_ELEMENTS_VERTICES",
          "MAX_TEXTURE_LOD_BIAS",
          "MAX_CUBE_MAP_TEXTURE_SIZE",
        ])
          P[k] = gl.getParameter(gl[k]);
        ((P.viewport = Array.from(gl.getParameter(gl.MAX_VIEWPORT_DIMS))),
          (P.line = Array.from(gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE))),
          (P.point = Array.from(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE))),
          (out.params = P),
          (out.ext = gl.getSupportedExtensions()));
        try {
          const f = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
          out.fragHighp = f ? [f.rangeMin, f.rangeMax, f.precision] : null;
        } catch {}
        const a = gl.getContextAttributes();
        ((out.attrs = a), gl.getExtension("WEBGL_lose_context")?.loseContext());
      } catch (e) {
        out.err = errStr(e);
      }
      return out;
    },
    collectEnv = async () => {
      const nav = navigator,
        sc = screen;
      ev("env", {
        sec: "page",
        href: location.href.replace(/[#].*$/, "").slice(0, 200),
        ref: document.referrer.slice(0, 120),
        ua: nav.userAgent,
        lang: nav.language,
        langs: nav.languages && nav.languages.slice(0, 5),
        tz: (() => {
          try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone;
          } catch {
            return null;
          }
        })(),
        cores: nav.hardwareConcurrency,
        mem: nav.deviceMemory,
        touch: nav.maxTouchPoints,
        plat: nav.platform,
        vendor: nav.vendor,
        onLine: nav.onLine,
        cookies: nav.cookieEnabled,
        scr: [sc.width, sc.height, sc.availWidth, sc.availHeight, sc.colorDepth],
        dpr: devicePixelRatio,
        inner: [innerWidth, innerHeight],
        outer: [outerWidth, outerHeight],
        orient: sc.orientation && sc.orientation.type,
        vv: self.visualViewport && [
          Math.round(visualViewport.width),
          Math.round(visualViewport.height),
          visualViewport.scale,
        ],
        coi: self.crossOriginIsolated,
        sab: typeof SharedArrayBuffer,
        secure: self.isSecureContext,
        hdr: matchMedia("(dynamic-range: high)").matches,
        p3: matchMedia("(color-gamut: p3)").matches,
        mq: {
          coarse: matchMedia("(pointer: coarse)").matches,
          hover: matchMedia("(hover: hover)").matches,
          reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
          dark: matchMedia("(prefers-color-scheme: dark)").matches,
          standalone: matchMedia("(display-mode: standalone)").matches,
        },
        pageT0: Math.round(T0),
        nowEpoch: Date.now(),
      });
      const c = nav.connection;
      c &&
        ev("env", {
          sec: "conn",
          type: c.type,
          eff: c.effectiveType,
          down: c.downlink,
          rtt: c.rtt,
          save: c.saveData,
          max: c.downlinkMax,
        });
      try {
        const ud = nav.userAgentData;
        if (ud) {
          const hi = await ud
            .getHighEntropyValues([
              "architecture",
              "bitness",
              "model",
              "platformVersion",
              "uaFullVersion",
              "fullVersionList",
              "wow64",
              "formFactors",
            ])
            .catch(() => ({}));
          ev("env", { sec: "uad", brands: ud.brands, mobile: ud.mobile, platform: ud.platform, hi });
        }
      } catch {}
      (ev("env", {
        sec: "wasm",
        ...wasmFeat(),
        cs: typeof CompressionStream,
        ds: typeof DecompressionStream,
        off: typeof OffscreenCanvas,
        cib: typeof createImageBitmap,
        wc: typeof VideoDecoder,
        ac: typeof AudioContext,
        mc: typeof MediaCapabilities,
        gp: typeof navigator.getGamepads,
        lock: typeof navigator.locks,
      }),
        ev("env", { sec: "gl", ...glProbe() }));
      try {
        if (nav.gpu) {
          const ad = await Promise.race([nav.gpu.requestAdapter(), new Promise((r) => setTimeout(() => r(null), 3e3))]);
          if (ad) {
            const info = ad.info || (ad.requestAdapterInfo && (await ad.requestAdapterInfo()));
            ev("env", {
              sec: "webgpu",
              info: info && {
                vendor: info.vendor,
                arch: info.architecture,
                device: info.device,
                desc: info.description,
              },
              feat: [...ad.features].slice(0, 30),
              lim: { buf: ad.limits.maxBufferSize, tex: ad.limits.maxTextureDimension2D },
            });
          } else ev("env", { sec: "webgpu", none: 1 });
        }
      } catch (e) {
        ev("env", { sec: "webgpu", err: errStr(e) });
      }
      try {
        const est = nav.storage && (await nav.storage.estimate()),
          per = nav.storage && nav.storage.persisted && (await nav.storage.persisted());
        ev("env", {
          sec: "storage",
          usage: est && est.usage,
          quota: est && est.quota,
          det: est && est.usageDetails,
          persisted: per,
        });
      } catch (e) {
        ev("env", { sec: "storage", err: errStr(e) });
      }
      try {
        const dbs = indexedDB.databases ? await indexedDB.databases() : [],
          cn = self.caches ? await caches.keys() : [],
          cs = [];
        for (const k of cn.slice(0, 8))
          try {
            const cc = await caches.open(k);
            cs.push([k, (await cc.keys()).length]);
          } catch {}
        const sw = nav.serviceWorker ? (await nav.serviceWorker.getRegistrations()).map((r) => r.scope) : null,
          ls = {};
        try {
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            ls[k] = /seed|udid|key|token/i.test(k) ? "<x>" : String(localStorage.getItem(k)).slice(0, 60);
          }
        } catch (e) {
          ls.err = errStr(e);
        }
        let ss = {};
        try {
          for (let i = 0; i < sessionStorage.length; i++) {
            const k = sessionStorage.key(i);
            ss[k] = String(sessionStorage.getItem(k)).slice(0, 40);
          }
        } catch {}
        ev("env", { sec: "state", idb: dbs.map((d) => d.name + "@" + d.version), caches: cs, sw, ls, ss });
      } catch (e) {
        ev("env", { sec: "state", err: errStr(e) });
      }
      try {
        const nv = performance.getEntriesByType("navigation")[0];
        nv &&
          ev("env", {
            sec: "nav",
            type: nv.type,
            dns: Math.round(nv.domainLookupEnd - nv.domainLookupStart),
            con: Math.round(nv.connectEnd - nv.connectStart),
            ttfb: Math.round(nv.responseStart),
            dcl: Math.round(nv.domContentLoadedEventEnd),
            load: Math.round(nv.loadEventEnd),
            pr: nv.nextHopProtocol,
            tx: nv.transferSize,
            redirects: nv.redirectCount,
          });
        for (const p of performance.getEntriesByType("paint")) ev("mile", { n: p.name, at: Math.round(p.startTime) });
      } catch {}
      try {
        if (nav.getBattery) {
          const b = await nav.getBattery();
          (ev("env", { sec: "battery", level: b.level, charging: b.charging }),
            b.addEventListener("chargingchange", () => ev("batt", { level: b.level, charging: b.charging })),
            b.addEventListener("levelchange", () => ev("batt", { level: b.level, charging: b.charging })));
        }
      } catch {}
      try {
        const probe = {};
        for (const [k, v] of Object.entries({
          mp3: "audio/mpeg",
          ogg: 'audio/ogg; codecs="vorbis"',
          wav: "audio/wav",
          aac: "audio/aac",
        }))
          probe[k] = document.createElement("audio").canPlayType(v);
        ev("env", { sec: "media", ...probe });
      } catch {}
      try {
        const gp = nav.getGamepads ? [...nav.getGamepads()].filter(Boolean).map((g) => g.id.slice(0, 60)) : [];
        ev("env", { sec: "pads", pads: gp });
      } catch {}
      try {
        const flags = {};
        for (const k of ["fast", "gdFast", "gdFastGpu", "gdGeode", "gdModUpdate", "gdweb.quality"])
          try {
            flags[k] = localStorage.getItem(k);
          } catch {}
        ev("env", {
          sec: "flags",
          flags,
          tier: G.tier,
          tierInfo: G.tierInfo,
          geodeOn: G.geodeOn,
          fastOn: G.fastOn,
          jspi: G.jspi,
          ver: G.ver,
          site: self.__gdSite
            ? {
                relay: self.__gdSite.relay,
                relays: self.__gdSite.relays,
                wasm: self.__gdSite.wasm,
                geode: self.__gdSite.geode,
                sidemods: self.__gdSite.sidemods,
                geodeOptional: self.__gdSite.geodeOptional,
              }
            : null,
        });
      } catch {}
      try {
        const gh = await fetch(new URL("../gh-fetch.js", import.meta.url).href, { cache: "force-cache" }).then((r) => r.text()),
          m = /raw\.githubusercontent\.com\/([^/"]+\/[^/"]+)\/([0-9a-f]{40})/.exec(gh),
          rl = /releases\/download\/([^/"]+)/.exec(gh),
          idx = await fetch(location.pathname, { method: "HEAD", cache: "no-store" }).catch(() => null),
          mj = await fetch(new URL("./main2.js", import.meta.url).href, { method: "HEAD", cache: "no-store" }).catch(() => null);
        ev("env", {
          sec: "build",
          gh: m && m[2].slice(0, 12),
          repo: m && m[1],
          rel: rl && rl[1],
          vps: /159\.195\.14\.232\/p\//.test(gh),
          ghHash: Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(gh))), (x) =>
            x.toString(16).padStart(2, "0"),
          )
            .join("")
            .slice(0, 10),
          idxLM: idx && idx.headers.get("last-modified"),
          mainLM: mj && mj.headers.get("last-modified"),
          mainEtag: mj && mj.headers.get("etag"),
          mainLen: mj && mj.headers.get("content-length"),
        });
      } catch (e) {
        ev("env", { sec: "build", err: errStr(e) });
      }
    },
    cpuCal = () => {
      let best = 1 / 0;
      for (let r = 0; r < 5; r++) {
        const t = performance.now();
        let x = 0;
        for (let i = 0; i < 1e6; i++) x += Math.sqrt(i ^ (x & 1023));
        best = Math.min(best, performance.now() - t + (x < 0 ? 1 : 0));
      }
      return +best.toFixed(1);
    },
    timers = [],
    cnt = { ptr: 0, key: 0, touch: 0, wheel: 0, types: {}, delaySum: 0, delayN: 0, delayMax: 0, maxTouches: 0 },
    evt = (e) => {
      const d = performance.now() - e.timeStamp;
      d >= 0 && d < 5e3 && ((cnt.delaySum += d), cnt.delayN++, d > cnt.delayMax && (cnt.delayMax = d));
    };
  for (const t of ["pointerdown", "pointerup"])
    addEventListener(
      t,
      (e) => {
        (cnt.ptr++, (cnt.types[e.pointerType] = (cnt.types[e.pointerType] || 0) + 1), evt(e));
      },
      { capture: !0, passive: !0 },
    );
  for (const t of ["keydown", "keyup"])
    addEventListener(
      t,
      (e) => {
        (cnt.key++, evt(e));
      },
      { capture: !0, passive: !0 },
    );
  (addEventListener(
    "touchstart",
    (e) => {
      (cnt.touch++, e.touches.length > cnt.maxTouches && (cnt.maxTouches = e.touches.length));
    },
    { capture: !0, passive: !0 },
  ),
    addEventListener(
      "wheel",
      () => {
        cnt.wheel++;
      },
      { capture: !0, passive: !0 },
    ));
  let rafN = 0,
    rafLast = 0,
    rafMax = 0,
    rafSum = 0;
  const raf = (t) => {
    if (rafLast) {
      const d = t - rafLast;
      (rafN++, (rafSum += d), d > rafMax && (rafMax = d));
    }
    ((rafLast = t), requestAnimationFrame(raf));
  };
  requestAnimationFrame(raf);
  let ltCount = 0,
    ltMs = 0;
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        (ltCount++,
          (ltMs += e.duration),
          e.duration > 120 && rec({ k: "lt", ms: Math.round(e.duration), at: Math.round(e.startTime) }));
    }).observe({ type: "longtask", buffered: !0 });
  } catch {}
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        (e.blockingDuration > 100 || e.duration > 250) &&
          rec({
            k: "loaf",
            ms: Math.round(e.duration),
            block: Math.round(e.blockingDuration),
            render: Math.round(e.renderStart ? e.startTime + e.duration - e.renderStart : 0),
            sc: (e.scripts || [])
              .slice(0, 3)
              .map((s) => [s.invoker, String(s.sourceURL).slice(-50), Math.round(s.duration)]),
          });
    }).observe({ type: "long-animation-frame", buffered: !0 });
  } catch {}
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        rec({
          k: "evt",
          name: e.name,
          ms: Math.round(e.duration),
          delay: Math.round(e.processingStart - e.startTime),
          tgt: e.target && e.target.tagName,
        });
    }).observe({ type: "event", durationThreshold: 100, buffered: !1 });
  } catch {}
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) rec({ k: "mile", n: "lcp", at: Math.round(e.startTime) });
    }).observe({ type: "largest-contentful-paint", buffered: !0 });
  } catch {}
  try {
    self.PressureObserver &&
      new PressureObserver((rs) => {
        for (const r of rs) rec({ k: "press", src: r.source, st: r.state });
      })
        .observe("cpu", { sampleInterval: 2e3 })
        .catch(() => {});
  } catch {}
  const vis = () =>
    rec({
      k: "life",
      ev: "vis",
      v: document.visibilityState,
      focus: document.hasFocus(),
      fs: !!document.fullscreenElement,
    });
  (document.addEventListener("visibilitychange", vis),
    addEventListener("focus", () => rec({ k: "life", ev: "focus" })),
    addEventListener("blur", () => rec({ k: "life", ev: "blur" })),
    document.addEventListener("fullscreenchange", () =>
      rec({ k: "life", ev: "fs", on: !!document.fullscreenElement }),
    ));
  let rz = 0;
  (addEventListener("resize", () => {
    (clearTimeout(rz),
      (rz = setTimeout(
        () =>
          rec({
            k: "life",
            ev: "resize",
            inner: [innerWidth, innerHeight],
            dpr: devicePixelRatio,
            outer: [outerWidth, outerHeight],
          }),
        300,
      )));
  }),
    addEventListener("online", () => rec({ k: "life", ev: "online" })),
    addEventListener("offline", () => rec({ k: "life", ev: "offline" })));
  try {
    navigator.connection &&
      navigator.connection.addEventListener("change", () =>
        rec({
          k: "life",
          ev: "conn",
          eff: navigator.connection.effectiveType,
          down: navigator.connection.downlink,
          rtt: navigator.connection.rtt,
        }),
      );
  } catch {}
  (document.addEventListener("freeze", () => rec({ k: "life", ev: "freeze" })),
    document.addEventListener("resume", () => rec({ k: "life", ev: "resume" })),
    addEventListener("pageshow", (e) => rec({ k: "life", ev: "pageshow", persisted: e.persisted })),
    addEventListener("gamepadconnected", (e) => rec({ k: "life", ev: "pad+", id: e.gamepad.id.slice(0, 50) })),
    addEventListener("gamepaddisconnected", (e) => rec({ k: "life", ev: "pad-", id: e.gamepad.id.slice(0, 50) })));
  try {
    screen.orientation.addEventListener("change", () => rec({ k: "life", ev: "orient", o: screen.orientation.type }));
  } catch {}
  rec({ k: "life", ev: "boot", v: document.visibilityState, focus: document.hasFocus() });
  const wrapped = new Set(),
    wrapG = () => {
      for (const name of [
        "save",
        "saveThenReload",
        "restart",
        "reload",
        "importSave",
        "exportSave",
        "clearSave",
        "addMods",
        "notice",
      ]) {
        const f = G[name];
        if (typeof f != "function" || wrapped.has(name) || f.__dg) continue;
        wrapped.add(name);
        const w = function (...a) {
          const o = { k: "ui", fn: name };
          (name === "notice"
            ? (o.text = String(a[0] ?? "").slice(0, 200))
            : name === "save"
              ? ((o.force = a[0]), (o.why = a[1]))
              : (name === "reload" || name === "saveThenReload") &&
                (o.url = a[0] ? String(a[0]).slice(0, 100) : void 0),
            rec(o),
            (name === "reload" || name === "restart") && flushNow(!0, name));
          const r = f.apply(this, a);
          return (name === "save" && rec({ k: "save", ev: "call", started: r !== !1 }), r);
        };
        ((w.__dg = 1), (G[name] = w));
      }
    };
  let lastPhase = "",
    lastEx = "",
    lastTiming = "",
    lastSecAt = performance.now(),
    prevRaf = 0,
    phaseT = {};
  const sample = () => {
    wrapG();
    const s = G.stat,
      now = performance.now(),
      dtS = (now - lastSecAt) / 1e3;
    lastSecAt = now;
    const o = {
      k: "s",
      vis: document.visibilityState[0],
      rafN,
      rafAvg: rafN ? +(rafSum / rafN).toFixed(1) : 0,
      rafMax: Math.round(rafMax),
      lt: ltCount,
      ltMs: Math.round(ltMs),
      ptr: cnt.ptr,
      key: cnt.key,
      tch: cnt.touch,
      whl: cnt.wheel,
      mt: cnt.maxTouches,
      id: cnt.delayN ? +(cnt.delaySum / cnt.delayN).toFixed(1) : 0,
      idMax: Math.round(cnt.delayMax),
      dt: +dtS.toFixed(2),
    };
    (Object.keys(cnt.types).length && (o.pt = { ...cnt.types }),
      (rafN = 0),
      (rafSum = 0),
      (rafMax = 0),
      (ltCount = 0),
      (ltMs = 0),
      (cnt.ptr = cnt.key = cnt.touch = cnt.wheel = cnt.delayN = 0),
      (cnt.delaySum = cnt.delayMax = 0),
      (cnt.types = {}),
      dropped && ((o.drop = dropped), (dropped = 0)));
    const pm = performance.memory;
    if (
      (pm &&
        ((o.heap = Math.round(pm.usedJSHeapSize / 1048576)),
        (o.heapT = Math.round(pm.totalJSHeapSize / 1048576)),
        (o.heapL = Math.round(pm.jsHeapSizeLimit / 1048576))),
      s)
    ) {
      ((o.ph = s.phase),
        (o.fps = s.fps),
        (o.fr = s.frames),
        (o.fm = s.frameMs),
        (o.bz = s.busyAvg),
        (o.bzMax = s.busyMax),
        (o.wmb = s.wasmMB),
        (o.iq = s.inputQ),
        (o.worst = s.worstMs),
        s.phase !== lastPhase &&
          (rec({ k: "phase", from: lastPhase, to: s.phase, err: s.error ? String(s.error).slice(0, 300) : void 0 }),
          (lastPhase = s.phase),
          (s.phase === "trapped" || s.phase === "fatal") && rec({ k: "trap", s: String(s.error).slice(0, 600) })));
      const tm = s.timing ? JSON.stringify(s.timing) : "";
      tm &&
        tm !== lastTiming &&
        ((lastTiming = tm),
        rec({ k: "timing", ...s.timing }),
        s.timing.ready && !A.reachDone && ((A.reachDone = 1), setTimeout(reach, 6e3)));
      const ex = JSON.stringify({
        pack: s.pack,
        save: s.save && {
          w: s.save.writes,
          e: s.save.error,
          ro: s.save.readonly,
          skip: s.save.skipReason,
          loaded: s.save.loaded && s.save.loaded.length,
        },
        bis: s.bismuth,
        ph: s.packHits,
        pad: s.padReads,
        input: s.input,
      });
      ex !== lastEx &&
        (!lastExAt || now - lastExAt > 5e3) &&
        ((lastEx = ex),
        (lastExAt = now),
        rec({
          k: "stat",
          pack: s.pack,
          save: s.save && {
            writes: s.save.writes,
            error: s.save.error,
            readonly: s.save.readonly,
            skip: s.save.skipReason,
            loaded: s.save.loaded && s.save.loaded.length,
          },
          bismuth: s.bismuth,
          packHits: s.packHits,
          padReads: s.padReads,
          input: s.input,
          draws:
            s.draws && typeof s.draws == "object"
              ? Object.fromEntries(
                  Object.entries(s.draws)
                    .filter(([, v]) => typeof v == "number")
                    .slice(0, 20),
                )
              : void 0,
        }));
    }
    rec(o);
  };
  let lastExAt = 0;
  (timers.push(setInterval(sample, 1e3)),
    setTimeout(() => {
      A.reachDone || ((A.reachDone = 1), reach());
    }, 12e4));
  const audioSample = () => {
    for (const c of ACs) {
      const o = {
          k: "aud",
          ev: "s",
          st: c.state,
          ct: +c.currentTime.toFixed(2),
          bl: c.baseLatency,
          ol: c.outputLatency,
        },
        now = performance.now();
      (c.__lt !== void 0 &&
        c.state === "running" &&
        (o.drift = +((c.currentTime - c.__ct) / ((now - c.__lt) / 1e3)).toFixed(3)),
        (c.__lt = now),
        (c.__ct = c.currentTime));
      try {
        const ps = c.playbackStats;
        if (ps) {
          const q = {};
          for (const k of [
            "underrunDuration",
            "underrunEvents",
            "totalDuration",
            "averageLatency",
            "minimumLatency",
            "maximumLatency",
            "totalFrames",
          ])
            k in ps && (q[k] = ps[k]);
          o.ps = q;
        }
      } catch {}
      rec(o);
    }
    G.audio &&
      G.audio()
        .then((a) => {
          const p = a && a.page;
          p &&
            rec({
              k: "aud",
              ev: "page",
              ctx: p.ctx,
              decoded: p.decoded,
              live: p.liveSources,
              voices: p.voices && p.voices.length,
              master: p.master,
              wk: a.worker && JSON.stringify(a.worker).slice(0, 300),
            });
        })
        .catch(() => {});
  };
  (timers.push(setInterval(audioSample, 5e3)),
    timers.push(
      setInterval(() => {
        navigator.storage &&
          navigator.storage.estimate().then(
            (e) => rec({ k: "stor", usage: e.usage, quota: e.quota }),
            () => {},
          );
      }, 3e4),
    ));
  const chNames = Object.keys(CHAN),
    chan = Object.fromEntries(
      chNames.map((k) => [
        k,
        { name: k, pri: CHAN[k][1], grp: CHAN[k][2], fails: 0, ok: 0, last: 0, until: 0, ms: 0, reach: null },
      ]),
    );
  A.channels = chan;
  const extra = self.__dbgExtra;
  extra &&
    ((chan.extra = { name: "extra", fails: 0, ok: 0, last: 0, until: 0, ms: 0, reach: null }), chNames.push("extra"));
  const timeoutSig = (ms) => AbortSignal.timeout(ms),
    sendVia = async (name, id, bytes, o = {}) => {
      const t0 = performance.now(),
        seq = String(id.seq),
        sidv = id.sid,
        to = o.timeout ?? (name === "fs" ? 12e3 : 9e3);
      let r, base;
      if (name === "fs") {
        const body = JSON.stringify({
            fields: {
              d: { stringValue: b64(bytes) },
              t: { timestampValue: new Date(Date.now() + 12096e5).toISOString() },
            },
          }),
          docId = sidv + "_" + (seq === "sum" ? "s" + id.sn : seq);
        if (
          ((r = await fetch(`${FS_URL}?documentId=${docId}&key=${FS_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "text/plain" },
            body,
            signal: timeoutSig(to),
            credentials: "omit",
            keepalive: !!o.keepalive && body.length < 6e4,
          })),
          r.status === 409)
        )
          return { ok: !0, dup: !0, ms: Math.round(performance.now() - t0) };
        if (!r.ok) throw new Error("HTTP " + r.status);
        return { ok: !0, ms: Math.round(performance.now() - t0) };
      }
      if (name === "gas" || name === "cf") {
        const c = chan[name],
          list = name === "gas" ? GAS : CF.slice(0, 2),
          tail = HOSTS[0].replace(/^https:\/\//, "") + sidv + "/" + seq;
        let last = "no route";
        for (let k = 0; k < list.length; k++) {
          const b = list[(k + (c.pick ?? 0)) % list.length];
          try {
            const rr =
              name === "gas"
                ? await fetch(b, {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                      u: "https://www.boomlings.com/__gd/" + tail,
                      m: "POST",
                      h: [],
                      b: b64(bytes),
                    }),
                    signal: timeoutSig(o.timeout ?? 2e4),
                    credentials: "omit",
                  })
                : await fetch(b + "/gdhttp?u=" + encodeURIComponent("https://" + tail), {
                    method: "POST",
                    headers: { "X-GD-Method": "POST", "X-GD-Headers": "[]" },
                    body: bytes,
                    signal: timeoutSig(o.timeout ?? 12e3),
                    credentials: "omit",
                  });
            if (!rr.ok) throw new Error("HTTP " + rr.status);
            let j2;
            if (name === "gas") {
              const w = await rr.json();
              if (w.s !== 200) throw new Error("gas " + (w.error || w.s));
              j2 = JSON.parse(atob(w.b || ""));
            } else {
              if (rr.headers.get("X-GD-Status") !== "200") throw new Error("relay " + rr.headers.get("X-GD-Status"));
              j2 = await rr.json();
            }
            if (!j2.ok) throw new Error("bad ack");
            return ((c.pick = (k + (c.pick ?? 0)) % list.length), { ok: !0, ms: Math.round(performance.now() - t0) });
          } catch (e) {
            last = errStr(e);
          }
        }
        throw new Error(last);
      }
      if (
        ((base =
          name === "extra"
            ? extra
            : name === "vpsh1"
              ? HOSTS[0]
              : name === "vpsh2"
                ? HOSTS[1]
                : VPS_BASES[name === "vps8443" ? 1 : 0]),
        (r = await fetch(base + sidv + "/" + seq, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: bytes,
          signal: timeoutSig(to),
          credentials: "omit",
          keepalive: !!o.keepalive && bytes.length < 6e4,
        })),
        !r.ok)
      )
        throw new Error("HTTP " + r.status);
      const j = await r.json().catch(() => ({}));
      if (!j.ok) throw new Error("bad ack");
      return (j.ip && (A.publicIp = j.ip), { ok: !0, ms: Math.round(performance.now() - t0) });
    },
    chCmp = (a, b) =>
      (a.reach === !1) - (b.reach === !1) ||
      (a.fails > 0) - (b.fails > 0) ||
      (a.pri ?? 9) - (b.pri ?? 9) ||
      (b.ok > 0) - (a.ok > 0) ||
      a.ms - b.ms,
    chOrder = () => {
      const now = Date.now();
      return chNames
        .map((k) => chan[k])
        .filter((c) => now >= c.until)
        .sort(chCmp);
    },
    attempt = async (c, id, bytes, o) => {
      try {
        const r = await sendVia(c.name, id, bytes, o);
        return (
          c.ok++,
          (c.fails = 0),
          (c.last = Date.now()),
          (c.ms = r.ms),
          (c.until = 0),
          (c.reach = !0),
          (c.lastErr = null),
          rec({ k: "up", ch: c.name, seq: id.seq, ok: 1, ms: r.ms, b: bytes.length, dup: r.dup ? 1 : void 0 }),
          !0
        );
      } catch (e) {
        return (
          c.fails++,
          (c.lastErr = errStr(e)),
          (c.until = o.force ? 0 : Date.now() + Math.min(3e5, 4e3 * 2 ** Math.min(c.fails, 6))),
          rec({ k: "up", ch: c.name, seq: id.seq, ok: 0, err: errStr(e), fails: c.fails, b: bytes.length }),
          !1
        );
      }
    },
    meta = { sid, t0: T0, nextSeq: 0, alive: Date.now(), bye: !1, ua: navigator.userAgent.slice(0, 120) };
  let idbOk = !0;
  const metaSave = () =>
      idb.put("sess", sid, meta).catch(() => {
        idbOk = !1;
      }),
    queue = [];
  let sumN = 0;
  const cutChunks = async () => {
      if (!pending.length) return;
      const evs = pending;
      pending = [];
      const hi = n,
        lines = evs.map((e) => JSON.stringify(e));
      let i = 0;
      for (; i < evs.length;) {
        let size = 0,
          j = i;
        for (; j < evs.length && size < 4e5;) ((size += lines[j].length + 1), j++);
        const part = evs.slice(i, j),
          pl = lines.slice(i, j);
        i = j;
        const seq = meta.nextSeq++,
          text =
            JSON.stringify({
              v: 1,
              sid,
              seq,
              t0: Math.round(T0),
              n0: part[0].q,
              n1: part[part.length - 1].q,
              cnt: part.length,
              sent: Date.now(),
            }) +
            `
` +
            pl.join(`
`),
          bytes = await gz(text),
          c = { sid, seq, bytes, err: part.some((e) => e.k === "err" || e.k === "trap"), t: Date.now(), tries: 0 };
        (queue.push(c), idb.put("chunk", sid + "/" + seq, c).catch(() => {}));
      }
      let tot = 0;
      for (const c of queue) tot += c.bytes.length;
      for (; tot > 3e7 && queue.length > 1;) {
        const d = queue.shift();
        ((tot -= d.bytes.length),
          idb.del("chunk", d.sid + "/" + d.seq).catch(() => {}),
          rec({ k: "err", w: "queuecap", dropped: d.sid + "/" + d.seq }));
      }
      (metaSave(), idb.clearRange("pend", [sid, 0], [sid, 1e12]).catch(() => {}), (persistFrom = hi));
    },
    persistPending = () => {
      pending.length &&
        (idb.put("pend", [sid, n], { sid, evs: pending.slice(-2e3) }).catch(() => {}), (meta.alive = Date.now()));
    };
  timers.push(setInterval(persistPending, 5e3));
  const sendChunk = async (c, force) => {
      const done = (A.acks[c.sid + "/" + c.seq] ??= []),
        order = chOrder();
      if (!order.length && force) for (const k of chNames) chan[k].until = 0;
      const list = order.length ? order : chOrder();
      for (const ch of list)
        if (await attempt(ch, { sid: c.sid, seq: c.seq }, c.bytes, { force })) {
          if ((done.push(ch.name), c.err || c.seq < 2)) {
            const other = chOrder().find((x) => x.grp !== ch.grp);
            other && (await attempt(other, { sid: c.sid, seq: c.seq }, c.bytes, { force })) && done.push(other.name);
          }
          return !0;
        }
      return !1;
    },
    summary = () => {
      const get = (k) => ring.filter((e) => e.k === "env" && e.sec === k).slice(-1)[0];
      return {
        k: "sum",
        sid,
        code,
        t: Math.round(performance.now()),
        nextSeq: meta.nextSeq,
        counters,
        ip: A.publicIp,
        level: A.level,
        env: {
          page: get("page"),
          gl: get("gl") && { vendor: get("gl").vendor, renderer: get("gl").renderer, ver: get("gl").ver },
          build: get("build"),
          conn: get("conn"),
          uad: get("uad"),
          storage: get("storage"),
          wasm: get("wasm"),
          flags: get("flags"),
        },
        channels: Object.fromEntries(
          Object.entries(chan).map(([k, c]) => [
            k,
            { ok: c.ok, fails: c.fails, ms: c.ms, last: c.last, err: c.lastErr, reach: c.reach },
          ]),
        ),
        acks: A.acks,
        unsent: queue.filter((c) => !(A.acks[c.sid + "/" + c.seq] || []).length).map((c) => c.sid + "/" + c.seq),
        steps: A.steps,
        stress: A.stress,
        lastErr: lastErr.slice(-12),
        lastLog: lastLog.slice(-25),
        reach: A.reach,
        timing: G.stat && G.stat.timing,
        phase: G.stat && G.stat.phase,
        fps: G.stat && G.stat.fps,
      };
    },
    sendSummary = async (force) => {
      const o = summary(),
        bytes = await gz(JSON.stringify(o)),
        sn = ++sumN,
        seenGrp = new Set(),
        jobs = chNames
          .map((k) => chan[k])
          .filter((c) => force || Date.now() >= c.until)
          .sort(chCmp)
          .filter((c) => !seenGrp.has(c.grp) && seenGrp.add(c.grp));
      (await Promise.all(
        jobs.map(async (c) => {
          try {
            (await sendVia(c.name, { sid, seq: "sum", sn }, bytes, { force }),
              c.ok++,
              (c.fails = 0),
              (c.until = 0),
              (c.last = Date.now()),
              (c.reach = !0));
          } catch (e) {
            (c.fails++,
              (c.lastErr = errStr(e)),
              (c.until = force ? 0 : Date.now() + Math.min(3e5, 4e3 * 2 ** Math.min(c.fails, 6))));
          }
        }),
      ),
        (A.lastSummary = Date.now()));
    };
  let busy = !1,
    again = !1,
    lastCycle = 0;
  const cycle = async (force = !1, why = "") => {
    if (busy) {
      again = !0;
      return;
    }
    ((busy = !0), (A.status = "sending"));
    try {
      await cutChunks();
      const unsent = queue.filter((c) => !(A.acks[c.sid + "/" + c.seq] || []).length);
      for (const c of unsent) {
        if (!(await sendChunk(c, force))) break;
        const i = queue.indexOf(c);
        (i >= 0 && queue.splice(i, 1), idb.del("chunk", c.sid + "/" + c.seq).catch(() => {}));
      }
      (force || Date.now() - (A.lastSummary || 0) > 1e5 || A.sumDirty) && ((A.sumDirty = !1), await sendSummary(force));
    } catch (e) {
      rec({ k: "err", w: "diag", msg: errStr(e) });
    }
    ((busy = !1), (lastCycle = Date.now()));
    const left = queue.filter((c) => !(A.acks[c.sid + "/" + c.seq] || []).length).length;
    A.status = left ? "pending" : "ok";
    for (const f of A.listeners)
      try {
        f({ k: "status" });
      } catch {}
    again && ((again = !1), setTimeout(() => cycle(!1), 1500));
  };
  let urgentT = 0;
  const urgent = () => {
      urgentT ||
        (urgentT = setTimeout(() => {
          ((urgentT = 0), (A.sumDirty = !0), cycle(!1, "urgent"));
        }, 3e3));
    },
    flushNow = (force, why) => cycle(!!force, why);
  ((A.flush = (force = !0) => cycle(force, "manual")),
    timers.push(
      setInterval(() => {
        navigator.onLine !== !1 && cycle(!1, "timer");
      }, 3e4),
    ));
  const bye = (why) => {
    ((meta.bye = !0), (meta.alive = Date.now()), rec({ k: "life", ev: "bye", why, vis: document.visibilityState }));
    const evs = pending.slice(-400),
      text =
        JSON.stringify({ v: 1, sid, seq: 0, t0: Math.round(T0), cnt: evs.length, beacon: 1 }) +
        `
` +
        evs.map((e) => JSON.stringify(e)).join(`
`);
    (persistPending(), metaSave());
    try {
      const seq = meta.nextSeq++,
        body = text.length > 56e3 ? text.slice(-56e3) : text;
      A.beaconOk ||
        (chan.vps.reach !== !1 || chan.vps8443.reach !== !1
          ? navigator.sendBeacon(VPS_BASES[0] + sid + "/" + seq, new Blob([body], { type: "text/plain" }))
          : chan.vpsh1.reach !== !1 &&
            navigator.sendBeacon(HOSTS[0] + sid + "/" + seq, new Blob([body], { type: "text/plain" })),
        chan.fs.reach !== !1 &&
          navigator.sendBeacon(
            `${FS_URL}?documentId=${sid}_${seq}&key=${FS_KEY}`,
            new Blob(
              [
                JSON.stringify({
                  fields: {
                    d: { stringValue: b64(new TextEncoder().encode(body)) },
                    t: { timestampValue: new Date(Date.now() + 14 * 864e5).toISOString() },
                  },
                }),
              ],
              { type: "text/plain" },
            ),
          ));
    } catch {}
  };
  (addEventListener("pagehide", () => bye("pagehide")),
    document.addEventListener("visibilitychange", () => {
      document.visibilityState === "hidden" && (persistPending(), cycle(!0, "hidden"));
    }));
  const reach = async () => {
      const targets = [
          ["fb", new URL("../robots.txt", import.meta.url).href],
          ["raw", "https://raw.githubusercontent.com/"],
          ["github", "https://github.com/"],
          ["ghobj", "https://objects.githubusercontent.com/"],
          ["vps", VPS_BASES[0] + "ping"],
          ["vps8443", VPS_BASES[1] + "ping"],
          ["vpsh1", HOSTS[0] + "ping"],
          ["vpsh2", HOSTS[1] + "ping"],
          ["firestore", `${FS_URL}/ping?key=${FS_KEY}`],
          ["google", "https://www.google.com/generate_204"],
          ["gstatic", "https://www.gstatic.com/generate_204"],
          ["script", "https://script.google.com/"],
          ["workers", "https://gd-relay.gdport.workers.dev/health"],
          ["pages", "https://gd-relay-pages.pages.dev/health"],
          ["trycf", "https://tail-fitted-popularity-eternal.trycloudflare.com/health"],
          ["geode", "https://api.geode-sdk.org/v1/loader/versions/latest"],
          ["geodesite", "https://geode-sdk.org/"],
          ["boomlings", "https://www.boomlings.com/"],
          ["ngfiles", "https://audio.ngfiles.com/"],
          ["bunny", "https://geometrydashfiles.b-cdn.net/"],
          ["jsdelivr", "https://cdn.jsdelivr.net/npm/pako@2.1.0/package.json"],
          ["cdnjs", "https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js"],
          ["rtdb", "https://procces-3efd9-default-rtdb.firebaseio.com/.json"],
        ],
        stun = (url) =>
          new Promise((res) => {
            const t0 = performance.now();
            if (typeof RTCPeerConnection != "function") return res({ ok: 0, err: "no RTCPeerConnection" });
            let pc,
              fin = !1;
            const done = (o) => {
              if (!fin) {
                fin = !0;
                try {
                  pc.close();
                } catch {}
                res({ ...o, ms: Math.round(performance.now() - t0) });
              }
            };
            try {
              ((pc = new RTCPeerConnection({ iceServers: [{ urls: url }] })),
                pc.createDataChannel("p"),
                (pc.onicecandidate = (e) => {
                  e.candidate && / typ srflx /.test(e.candidate.candidate)
                    ? done({ ok: 1, srflx: e.candidate.candidate.split(" ")[4] || "" })
                    : e.candidate || done({ ok: 0, err: "gathering done, no srflx" });
                }),
                pc
                  .createOffer()
                  .then((o) => pc.setLocalDescription(o))
                  .catch((e) => done({ ok: 0, err: errStr(e) })),
                setTimeout(() => done({ ok: 0, err: "timeout 8s" }), 8e3));
            } catch (e) {
              done({ ok: 0, err: errStr(e) });
            }
          }),
        out = {};
      await Promise.all(
        targets.map(async ([k, u]) => {
          const t0 = performance.now();
          try {
            const r = await fetch(u, {
              mode: "no-cors",
              cache: "no-store",
              credentials: "omit",
              signal: AbortSignal.timeout(7e3),
            });
            out[k] = { ok: 1, ms: Math.round(performance.now() - t0), st: r.type === "opaque" ? "opaque" : r.status };
          } catch (e) {
            out[k] = { ok: 0, ms: Math.round(performance.now() - t0), err: errStr(e) };
          }
        }),
      );
      const [sv, sg] = await Promise.all([stun("stun:159.195.14.232:8178"), stun("stun:stun.l.google.com:19302")]);
      ((out.stunVps = sv), (out.stunGoogle = sg));
      for (const [k, ck] of [
        ["vps", "vps"],
        ["vps8443", "vps8443"],
        ["vpsh1", "vpsh1"],
        ["vpsh2", "vpsh2"],
        ["firestore", "fs"],
        ["workers", "cf"],
        ["script", "gas"],
      ]) {
        const c = chan[ck];
        c && ((c.reach = out[k].ok === 1), c.reach && (c.until = 0));
      }
      return ((A.reach = out), ev("reach", { r: out }), out);
    },
    reachCh = async () => {
      await Promise.all(
        ["vps", "vps8443", "vpsh1", "vpsh2", "fs", "cf", "gas"].map(async (k) => {
          const u =
              k === "fs"
                ? `${FS_URL}/ping?key=${FS_KEY}`
                : k === "cf"
                  ? CF[0] + "/health"
                  : k === "gas"
                    ? "https://script.google.com/"
                    : k === "vpsh1"
                      ? HOSTS[0] + "ping"
                      : k === "vpsh2"
                        ? HOSTS[1] + "ping"
                        : VPS_BASES[k === "vps" ? 0 : 1] + "ping",
            t0 = performance.now();
          try {
            (await fetch(u, {
              mode: "no-cors",
              cache: "no-store",
              credentials: "omit",
              signal: AbortSignal.timeout(6e3),
            }),
              (chan[k].reach = !0),
              (chan[k].ms = Math.round(performance.now() - t0)));
          } catch (e) {
            ((chan[k].reach = !1), (chan[k].lastErr = errStr(e)));
          }
          rec({
            k: "probe",
            ch: k,
            ok: chan[k].reach ? 1 : 0,
            ms: Math.round(performance.now() - t0),
            err: chan[k].lastErr,
          });
        }),
      );
    };
  ((A.reach = null),
    (A.probe = reach),
    (A.exportLog = async (asGz = !1) => {
      const lines = [
        JSON.stringify({ v: 1, sid, code, t0: Math.round(T0), exported: Date.now(), events: ring.length }),
      ].concat(ring.map((e) => JSON.stringify(e)));
      lines.push(JSON.stringify({ k: "summary", ...summary() }));
      const text = lines.join(`
`),
        blob = asGz
          ? new Blob([await gz(text)], { type: "application/gzip" })
          : new Blob([text], { type: "text/plain" }),
        a = document.createElement("a");
      return (
        (a.href = URL.createObjectURL(blob)),
        (a.download = `gd-debug-${code}.${asGz ? "jsonl.gz" : "jsonl"}`),
        document.body.appendChild(a),
        a.click(),
        a.remove(),
        setTimeout(() => URL.revokeObjectURL(a.href), 6e4),
        rec({ k: "ui", fn: "export", bytes: blob.size }),
        blob.size
      );
    }),
    (A.report = () => {
      const s = summary(),
        g = s.env.gl || {},
        ch = Object.entries(s.channels)
          .map(([k, c]) => `${k}:${c.ok}ok/${c.fails}f`)
          .join(" ");
      return [
        `GD debug ${code}`,
        `UA ${((s.env.page && s.env.page.ua) || "").slice(0, 150)}`,
        `GPU ${g.renderer || "?"}`,
        `cores ${s.env.page && s.env.page.cores} mem ${s.env.page && s.env.page.mem} fps ${s.fps} phase ${s.phase}`,
        `timing ${JSON.stringify(s.timing)}`,
        `upload ${ch}`,
        `errors ${counters.err} netfail ${counters.netFail}`,
        `last ${JSON.stringify(s.lastErr.slice(-2).map((e) => e.msg || e.w))}`,
      ].join(`
`);
    }),
    (A.stop = () => {
      for (const t of timers) clearInterval(t);
    }),
    (A.status0 = () => ({
      status: A.status,
      queued: queue.length,
      unsent: queue.filter((c) => !(A.acks[c.sid + "/" + c.seq] || []).length).length,
    })),
    rec({ k: "boot", ev: "diag", sid, v: 1, t0: Math.round(T0), idb: typeof indexedDB }),
    rec({ k: "boot", ev: "cpu", ms: cpuCal() }),
    metaSave());
  const recover = async () => {
      try {
        const sess = await idb.all("sess"),
          chunks = await idb.all("chunk"),
          keys = await idb.keys("chunk"),
          now = Date.now();
        chunks.forEach((c, i) => {
          if (c.sid !== sid) {
            if (now - c.t > 3 * 864e5) {
              idb.del("chunk", keys[i]).catch(() => {});
              return;
            }
            queue.push(c);
          }
        });
        for (const s of sess) {
          if (s.sid === sid) continue;
          const pends = (await idb.range("pend", [s.sid, 0], [s.sid, 1e12])) || [],
            seen = new Set(),
            evs = [];
          for (const p of pends) for (const e of p.evs) seen.has(e.q) || (seen.add(e.q), evs.push(e));
          if (
            (rec({
              k: "prev",
              sid: s.sid,
              unclean: !s.bye,
              aliveAgo: Math.round((now - s.alive) / 1e3),
              ageMin: Math.round((now - s.t0) / 6e4),
              pend: evs.length,
              chunks: chunks.filter((c) => c.sid === s.sid).length,
            }),
            evs.length)
          ) {
            const seq = s.nextSeq++,
              text =
                JSON.stringify({ v: 1, sid: s.sid, seq, t0: Math.round(s.t0), cnt: evs.length, recovered: 1 }) +
                `
` +
                evs.map((e) => JSON.stringify(e)).join(`
`),
              c = { sid: s.sid, seq, bytes: await gz(text), err: !0, t: now, tries: 0 };
            (queue.push(c),
              await idb.put("chunk", s.sid + "/" + seq, c),
              await idb.clearRange("pend", [s.sid, 0], [s.sid, 1e12]));
          }
          if (now - s.t0 > 3 * 864e5) {
            await idb.del("sess", s.sid);
            continue;
          }
          await idb.put("sess", s.sid, s);
        }
      } catch (e) {
        rec({ k: "err", w: "recover", msg: errStr(e) });
      }
    },
    startUp = async () => {
      (await Promise.all([recover(), reachCh(), collectEnv()]), await cycle(!0, "boot"));
    };
  return (
    (A.ready = startUp().catch((e) => rec({ k: "err", w: "diagstart", msg: errStr(e) }))),
    (A.milestone = (name, o) => rec({ k: "mile", n: name, ...o })),
    opts.ui !== !1 &&
      import("./gd-diag-ui.js")
        .then((m) => m.mountPanel(A))
        .catch((e) => rec({ k: "err", w: "diagui", msg: errStr(e) })),
    A
  );
}
