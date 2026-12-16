const FT_EPOCH = 116444736000000000n,
  FIND_BASE = 15794176,
  VOL_SERIAL = 1195681150,
  VOL_GUID = "{4744a57e-0000-4000-8000-000047445653}",
  INVALID = 0xffffffffffffffffn,
  DWMAX = 0xffffffffn,
  DEVICES = /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9])$/i,
  ATTR_MASK = 12583,
  EMPTY = new Uint8Array(0),
  msToFt = (ms) => BigInt(Math.round(Number(ms) * 1e4)) + FT_EPOCH,
  nowFt = () => BigInt(Date.now()) * 10000n + FT_EPOCH,
  baseOf = (p) => {
    const s = String(p),
      i = s.lastIndexOf("\\");
    return i < 0 ? s : s.slice(i + 1);
  },
  parentOf = (k) => {
    const i = k.lastIndexOf("\\");
    return i < 0 ? null : i === 2 ? (k.length > 3 ? k.slice(0, 3) : null) : k.slice(0, i);
  },
  joinK = (d, n) => (d.endsWith("\\") ? d + n : d + "\\" + n),
  cmpName = (a, b) => {
    const x = a.toUpperCase(),
      y = b.toUpperCase();
    return x < y ? -1 : x > y ? 1 : 0;
  },
  setAdd = (m, k, v) => {
    let s = m.get(k);
    (s || m.set(k, (s = new Set())), s.add(v));
  },
  setDel = (m, k, v) => {
    const s = m.get(k);
    s && (s.delete(v), s.size || m.delete(k));
  };
function syncHttp(url, binary) {
  if (typeof XMLHttpRequest > "u") return null;
  const x = new XMLHttpRequest();
  return (
    x.open("GET", url, !1),
    binary && (x.responseType = "arraybuffer"),
    x.send(),
    binary
      ? { status: x.status, body: x.status === 200 && x.response ? new Uint8Array(x.response) : null }
      : { status: x.status, body: x.responseText }
  );
}
function compilePat(p, cs) {
  const s = cs ? p : p.toLowerCase();
  if (s === "*" || s === "*.*") return null;
  const a = [...s];
  for (let i = 0; i < a.length; i++)
    (i && a[i] === "." && a[i - 1] === "*" && (a[i - 1] = "<"),
      (a[i] === "?" || a[i] === "*") && (a[i] === "?" && (a[i] = ">"), i && a[i - 1] === "." && (a[i - 1] = '"')));
  return (a.length && a[a.length - 1] === "." && (a[a.length - 1] = '"'), a);
}
function dosMatch(pat, name0, cs) {
  if (!pat) return !0;
  const name = cs ? name0 : name0.toLowerCase(),
    m = pat.length,
    n = name.length,
    last = name.lastIndexOf("."),
    memo = new Uint8Array((m + 1) * (n + 1)),
    go = (i, j) => {
      const at = i * (n + 1) + j;
      if (memo[at]) return memo[at] === 1;
      let r = !1;
      if (i === m) r = j === n;
      else {
        const c = pat[i];
        if (c === "*") for (let k = j; k <= n && !r; k++) r = go(i + 1, k);
        else if (c === "<") {
          const lim = last >= j ? last : n;
          for (let k = j; k <= lim && !r; k++) r = go(i + 1, k);
        } else if (c === ">")
          if (j === n || name[j] === ".") {
            let i2 = i;
            for (; i2 < m && pat[i2] === ">";) i2++;
            r = go(i2, j);
          } else r = go(i + 1, j + 1);
        else
          c === '"'
            ? (r = j < n && name[j] === "." ? go(i + 1, j + 1) : j === n ? go(i + 1, j) : !1)
            : (r = j < n && name[j] === c && go(i + 1, j + 1));
      }
      return ((memo[at] = r ? 1 : 2), r);
    };
  return go(0, 0);
}
export function installVfs(sh, so, opts = {}) {
  const K = "kernel32.dll!",
    log = typeof opts.log == "function" ? opts.log : () => {},
    overlay = opts.fileOverlay ?? new Map(),
    ovKey =
      typeof opts.overlayKey == "function"
        ? opts.overlayKey
        : (p) => String(p).replace(/\\/g, "/").replace(/\/+/g, "/").toLowerCase(),
    pack = opts.pack ?? null,
    http = typeof opts.http == "function" ? opts.http : syncHttp,
    dev = !!opts.devServer,
    fsx = () => opts.fs ?? globalThis.__fs ?? null,
    fsRoots = () => opts.fsRoots ?? globalThis.__fsRoots ?? [],
    persist = (raw, bytes) => {
      try {
        opts.persist ? opts.persist(raw, bytes) : opts.FileIO?.onPersist?.(raw, bytes);
      } catch {}
    },
    unpersist = (raw) => {
      try {
        opts.unpersist ? opts.unpersist(raw) : opts.FileIO?.onRemove?.(raw);
      } catch {}
    },
    DV = () => so.dv ?? new DataView(so.mem.buffer),
    U8 = () => so.u8 ?? new Uint8Array(so.mem.buffer),
    needBig = () => {
      throw new TypeError("gd-vfs: exact BigInt arguments required");
    },
    P = (x) => (typeof x == "bigint" ? Number(x & 0xffffffffn) : (Number(x) || 0) >>> 0),
    D = (x) =>
      typeof x == "bigint" ? Number(x & 0xffffffffn) : x == null ? 0 : Number.isSafeInteger(x) ? x >>> 0 : needBig(),
    L = (x) =>
      typeof x == "bigint" ? Number(BigInt.asIntN(32, x)) : x == null ? 0 : Number.isSafeInteger(x) ? x | 0 : needBig(),
    Q = (x) =>
      typeof x == "bigint" ? BigInt.asIntN(64, x) : x == null ? 0n : Number.isSafeInteger(x) ? BigInt(x) : needBig(),
    HN = (x) => {
      const v = typeof x == "bigint" ? BigInt.asUintN(64, x) : Number.isSafeInteger(x) && x >= 0 ? BigInt(x) : -1n;
      return v >= 0n && v < 0x100000000n ? Number(v) : -1;
    },
    SA = (i) => {
      try {
        return so.stackArg ? so.stackArg(i) : 0n;
      } catch {
        return 0n;
      }
    },
    fail = (e, r = 0n) => ((so.lastError = e >>> 0), r),
    inMem = (p, n) => p > 0 && p + n <= DV().byteLength,
    w32 = (p, v) => DV().setUint32(p, Number(v) >>> 0, !0),
    w64 = (p, v) => DV().setBigUint64(p, BigInt.asUintN(64, BigInt(v)), !0),
    r32 = (p) => DV().getUint32(p, !0),
    r64 = (p) => DV().getBigUint64(p, !0),
    zero = (p, n) => U8().fill(0, p, p + n),
    readW = (p) => {
      if (!p) return null;
      const d = DV(),
        lim = Math.max(0, Math.min(32767, Math.floor((d.byteLength - p) / 2))),
        out = [];
      let s = "";
      for (let i = 0; i < lim; i++) {
        const c = d.getUint16(p + i * 2, !0);
        if (!c) break;
        (out.push(c), out.length >= 8192 && ((s += String.fromCharCode.apply(null, out)), (out.length = 0)));
      }
      return s + String.fromCharCode.apply(null, out);
    },
    readWN = (p, n) => {
      const d = DV(),
        out = [];
      for (let i = 0; i < n && p + i * 2 + 2 <= d.byteLength; i++) out.push(d.getUint16(p + i * 2, !0));
      let s = "";
      for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode.apply(null, out.slice(i, i + 8192));
      return s;
    },
    readA = (p) => {
      if (!p) return null;
      const m = U8();
      let e = p;
      const lim = Math.min(m.length, p + 32767);
      let ascii = !0;
      for (; e < lim && m[e];) (m[e] >= 128 && (ascii = !1), e++);
      if (ascii && e - p <= 4096) return String.fromCharCode.apply(null, m.subarray(p, e));
      const b = m.slice(p, e);
      if (ascii) {
        let s = "";
        for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode.apply(null, b.subarray(i, i + 4096));
        return s;
      }
      try {
        return new TextDecoder("utf-8", { fatal: !0 }).decode(b);
      } catch {
        let s = "";
        for (const x of b) s += String.fromCharCode(x);
        return s;
      }
    },
    encA = (s) => {
      let ascii = !0;
      for (let i = 0; i < s.length; i++)
        if (s.charCodeAt(i) >= 128) {
          ascii = !1;
          break;
        }
      if (!ascii) return new TextEncoder().encode(s);
      const b = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
      return b;
    },
    writeW = (p, s, cap) => {
      const d = DV(),
        n = Math.max(0, Math.min(s.length, cap - 1));
      for (let i = 0; i < n; i++) d.setUint16(p + i * 2, s.charCodeAt(i), !0);
      return (d.setUint16(p + n * 2, 0, !0), n);
    },
    writeA = (p, s, cap) => {
      const b = encA(s),
        n = Math.max(0, Math.min(b.length, cap - 1)),
        m = U8();
      return (m.set(b.subarray(0, n), p), (m[p + n] = 0), n);
    },
    strLen = (s, wide) => (wide ? s.length : encA(s).length);
  let cwdDrive = "c:",
    cwdRest = "\\GD";
  const parse = (input, lax = !1) => {
      let t = String(input ?? "").replace(/\//g, "\\"),
        lit = !1;
      if (/^\\\\[?.]\\/.test(t)) {
        const rest2 = t.slice(4);
        const pm = /^pipe\\([^\\]+)$/i.exec(rest2);
        if (pm) return { device: "pipe", pipe: pm[1].toLowerCase() };
        if (/^[a-zA-Z]:(\\|$)/.test(rest2)) ((lit = t[2] === "?"), (t = rest2));
        else return DEVICES.test(rest2) ? { device: rest2.toLowerCase() } : { err: /^unc(\\|$)/i.test(rest2) ? 53 : 3 };
      }
      if (!t) return { err: 3 };
      if (t.length < 16) {
        const dn = t.replace(/[ .]+$/, "");
        if (DEVICES.test(dn)) return { device: dn.toLowerCase() };
      }
      if (t.startsWith("\\\\")) return { err: 53 };
      let drive, rest;
      if (/^[a-zA-Z]:/.test(t)) {
        if (((drive = t[0].toLowerCase() + ":"), (rest = t.slice(2)), !rest.startsWith("\\"))) {
          const base = drive === cwdDrive ? cwdRest : "";
          rest = rest ? base + "\\" + rest : base || "\\";
        }
      } else t.startsWith("\\") ? ((drive = cwdDrive), (rest = t)) : ((drive = cwdDrive), (rest = cwdRest + "\\" + t));
      if (!lax && /[<>:"|?*\x00-\x1f]/.test(rest)) return { err: 123 };
      const trailing = rest.endsWith("\\"),
        comps = rest.split("\\"),
        parts = [];
      for (let i = 0; i < comps.length; i++) {
        let c = comps[i];
        if (!c || c === ".") continue;
        if (c === "..") {
          parts.pop();
          continue;
        }
        const last = i === comps.length - 1;
        (!lit && (last ? (c = c.replace(/[ .]+$/, "")) : /[^.]\.$/.test(c) && (c = c.slice(0, -1)), !c)) ||
          parts.push(c);
      }
      const display = drive.toUpperCase() + "\\" + parts.join("\\");
      return { drive, parts, display, key: display.toLowerCase(), trailing: trailing && parts.length > 0 };
    },
    cfg = (s) => {
      const pp = parse(s, !0);
      if (pp.err || pp.device) throw new Error("gd-vfs: bad configured path " + s);
      return pp;
    },
    gamePP = cfg(opts.gameDir ?? "C:\\GD");
  {
    const c = cfg(opts.cwd ?? gamePP.display);
    ((cwdDrive = c.drive), (cwdRest = c.parts.length ? "\\" + c.parts.join("\\") : ""));
  }
  const cwdDisp = cwdDrive.toUpperCase() + (cwdRest || "\\"),
    gameKey = gamePP.key,
    gameDisp = gamePP.display,
    savePP = cfg(opts.saveDir ?? gameDisp + "\\GeometryDash"),
    saveKey = savePP.key,
    tempPP = cfg(opts.tempDir ?? gameDisp + "\\temp"),
    strictKeys = [
      gameKey + "\\geode",
      saveKey + "\\geode",
      saveKey + "\\geode-persistent",
      ...(opts.strictDirs ?? []).map((s) => cfg(s).key),
    ],
    META_RAW = opts.metaKey ?? ovKey(gameDisp + "\\.vfs-meta.json"),
    META_KEY = cfg(String(META_RAW).replace(/\//g, "\\")).key,
    roFt = msToFt(opts.roTime ?? Date.UTC(2025, 0, 1)),
    bootFt = nowFt(),
    known = new Map(),
    knownKids = new Map(),
    addKnown = (disp) => {
      const pp = cfg(disp);
      let k = pp.drive + "\\",
        d = pp.drive.toUpperCase() + "\\";
      known.set(k, d);
      for (const c of pp.parts) {
        const nk = joinK(k, c.toLowerCase()),
          nd = joinK(d, c);
        (known.has(nk) || (known.set(nk, nd), setAdd(knownKids, k, nk)), (k = nk), (d = nd));
      }
    };
  for (const d of [gameDisp, gameDisp + "\\geode", savePP.display, tempPP.display, ...(opts.knownDirs ?? [])])
    addKnown(d);
  let healed = 0;
  const isStrict = (k) => strictKeys.some((r) => k === r || k.startsWith(r + "\\")),
    inSave = (k) => k === saveKey || k.startsWith(saveKey + "\\"),
    roRel = (k) =>
      k === gameKey ? "" : k.startsWith(gameKey + "\\") && !inSave(k) ? k.slice(gameKey.length + 1) : null,
    info = new Map(),
    infoOf = (k) => {
      let m = info.get(k);
      return (m || info.set(k, (m = {})), m);
    },
    created = new Map(),
    createdKids = new Map(),
    createdAdd = (k, d) => {
      created.set(k, d);
      const p = parentOf(k);
      p && setAdd(createdKids, p, k);
    },
    createdDel = (k) => {
      if (!created.delete(k)) return;
      const p = parentOf(k);
      p && setDel(createdKids, p, k);
    },
    tomb = new Set(),
    masked = (k) => {
      if (!tomb.size) return !1;
      for (let a = k; a; a = parentOf(a)) if (tomb.has(a)) return !0;
      return !1;
    },
    MP = Map.prototype,
    ovFiles = new Map(),
    ovKids = new Map(),
    dirRefs = new Map(),
    rawToKey = (raw) => {
      if (typeof opts.overlayUnkey == "function" && (raw = opts.overlayUnkey(String(raw))) == null) return null;
      const pp = parse(String(raw).replace(/\//g, "\\"), !0);
      return pp.err || pp.device || !pp.parts.length ? null : pp.key;
    },
    indexAdd = (raw) => {
      const k = rawToKey(raw);
      if (!k || k === META_KEY) return;
      const prev = ovFiles.get(k);
      if ((ovFiles.set(k, raw), prev !== void 0)) return;
      const p = parentOf(k);
      if (p) {
        setAdd(ovKids, p, k);
        for (let a = p; a; a = parentOf(a)) {
          const c = (dirRefs.get(a) ?? 0) + 1;
          if ((dirRefs.set(a, c), c === 1)) {
            const pa = parentOf(a);
            pa && setAdd(ovKids, pa, a);
          }
        }
      }
    },
    indexDel = (raw) => {
      const k = rawToKey(raw);
      if (!k || ovFiles.get(k) !== raw) return;
      ovFiles.delete(k);
      const p = parentOf(k);
      if (p) {
        dirRefs.get(k) > 0 || setDel(ovKids, p, k);
        for (let a = p; a; a = parentOf(a)) {
          const c = (dirRefs.get(a) ?? 0) - 1;
          if (c > 0) dirRefs.set(a, c);
          else {
            dirRefs.delete(a);
            const pa = parentOf(a);
            pa && !ovFiles.has(a) && setDel(ovKids, pa, a);
          }
        }
      }
    },
    rebuild = () => {
      (ovFiles.clear(), ovKids.clear(), dirRefs.clear());
      for (const raw of MP.keys.call(overlay)) raw !== META_RAW && indexAdd(raw);
    },
    ovPut = (raw, bytes) => {
      const had = MP.has.call(overlay, raw);
      (MP.set.call(overlay, raw, bytes), had || indexAdd(raw));
    },
    ovDrop = (raw) => {
      MP.delete.call(overlay, raw) && indexDel(raw);
    },
    ovBytes = (k) => {
      const raw = ovFiles.get(k);
      return raw === void 0 ? null : (MP.get.call(overlay, raw) ?? null);
    };
  let metaTimer = null;
  const saveMeta = () => {
      metaTimer !== null && (clearTimeout(metaTimer), (metaTimer = null));
      const i = {};
      for (const [k, v] of info)
        i[k] = [
          v.n ?? null,
          v.c != null ? String(v.c) : null,
          v.w != null ? String(v.w) : null,
          v.a != null ? String(v.a) : null,
          v.at ?? null,
        ];
      const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, d: [...created], t: [...tomb], i }));
      (MP.set.call(overlay, META_RAW, bytes), persist(META_RAW, bytes));
    },
    metaDelay = Number.isFinite(opts.metaDelay) ? opts.metaDelay : 1e3;
  let metaDue = 1 / 0;
  const metaSoon = (timesOnly = !1) => {
    const due = performance.now() + (timesOnly ? metaDelay * 10 : metaDelay);
    if (metaTimer !== null) {
      if (due >= metaDue) return;
      clearTimeout(metaTimer);
    }
    ((metaDue = due),
      (metaTimer = setTimeout(
        () => {
          ((metaDue = 1 / 0), saveMeta());
        },
        Math.min(2147483647, due - performance.now()),
      )),
      typeof metaTimer?.unref == "function" && metaTimer.unref());
  };
  globalThis.__gdVfsFlush = () => {
    metaTimer !== null && ((metaDue = 1 / 0), saveMeta());
  };
  const HOOK = Symbol.for("gd.vfs.overlay");
  typeof overlay[HOOK] == "function" && overlay[HOOK]();
  const extTouch = (raw) => {
      const k = rawToKey(raw);
      if (!k) return;
      const m = infoOf(k),
        t = nowFt();
      (m.c == null && (m.c = t), (m.w = t), (m.a = t), metaSoon(!0));
    },
    extGone = (raw) => {
      const k = rawToKey(raw);
      k && !ovFiles.has(k) && (info.delete(k), metaSoon());
    };
  ((overlay.set = function (k, v) {
    const had = MP.has.call(this, k);
    return (MP.set.call(this, k, v), k !== META_RAW && (had || indexAdd(k), extTouch(k)), this);
  }),
    (overlay.delete = function (k) {
      const r = MP.delete.call(this, k);
      return (r && k !== META_RAW && (indexDel(k), extGone(k)), r);
    }),
    (overlay.clear = function () {
      (MP.clear.call(this), rebuild());
    }),
    (overlay[HOOK] = () => {
      (delete overlay.set, delete overlay.delete, delete overlay.clear, delete overlay[HOOK]);
    }),
    rebuild());
  {
    const b = MP.get.call(overlay, META_RAW);
    if (b)
      try {
        const j = JSON.parse(new TextDecoder().decode(b instanceof Uint8Array ? b.slice() : new Uint8Array(b)));
        for (const [k, d] of j.d ?? []) createdAdd(k, d);
        for (const k of j.t ?? []) tomb.add(k);
        for (const [k, v] of Object.entries(j.i ?? {})) {
          const m = {};
          (v[0] != null && (m.n = v[0]),
            v[1] != null && (m.c = BigInt(v[1])),
            v[2] != null && (m.w = BigInt(v[2])),
            v[3] != null && (m.a = BigInt(v[3])),
            v[4] != null && (m.at = v[4]),
            info.set(k, m));
        }
      } catch {}
    let fresh = !1;
    for (const k of ovFiles.keys()) info.has(k) || (info.set(k, { c: bootFt, w: bootFt, a: bootFt }), (fresh = !0));
    fresh && metaSoon();
  }
  let pidx = null;
  const packIdx = () => {
      const PK = pack?.PACK;
      if (!PK || !PK.on || !PK.full || !PK.files) return null;
      if (pidx && pidx.src === PK.files) return pidx;
      const hk = (r) => {
          let s = String(r).replace(/\//g, "\\").replace(/\\+/g, "\\").toLowerCase();
          return (s.endsWith("\\") || (s += "\\"), s);
        },
        roots = pack.roots
          ? pack.roots.map(hk)
          : (PK.indexed ?? []).map(hk).filter((r) => !/\\(geometrydash|resources)\\$/.test(r)),
        tops = roots.map(() => new Set());
      for (const k of PK.files.keys())
        for (let i = 0; i < roots.length; i++) {
          if (!k.startsWith(roots[i])) continue;
          const rel = k.slice(roots[i].length),
            j = rel.indexOf("\\");
          rel && tops[i].add(j < 0 ? rel : rel.slice(0, j));
        }
      const mount = new Map();
      for (let i = 0; i < roots.length; i++) for (const t of tops[i]) mount.has(t) || mount.set(t, i);
      const dirs = new Map([["", new Map()]]),
        cased = !!PK.names;
      for (const [k, e] of PK.files)
        for (let i = 0; i < roots.length; i++) {
          if (!k.startsWith(roots[i])) continue;
          const rel = k.slice(roots[i].length);
          if (!rel) continue;
          const parts = rel.split("\\");
          if (mount.get(parts[0]) !== i) continue;
          let dk = "";
          for (let n = 0; n < parts.length; n++) {
            const last = n === parts.length - 1,
              nm = parts[n];
            let m = dirs.get(dk);
            if ((m || dirs.set(dk, (m = new Map())), !m.has(nm))) {
              const real = cased ? (PK.namesAt?.[roots[i] + (dk ? dk + "\\" : "") + nm] ?? PK.names[nm] ?? nm) : nm;
              m.set(
                nm,
                last
                  ? { name: real, dir: !1, size: Number(e[e.length - 1]) || 0, host: k, ft: null, lc: !cased }
                  : { name: real, dir: !0, size: 0, host: null, ft: null, lc: !cased },
              );
            }
            dk = dk ? dk + "\\" + nm : nm;
          }
        }
      return ((pidx = { src: PK.files, dirs }), pidx);
    },
    devCache = new Map(),
    roList = (rel) => {
      const pi = packIdx();
      if (pi) return pi.dirs.get(rel) ?? null;
      if (!dev) return null;
      if (devCache.has(rel)) return devCache.get(rel);
      const i = rel.lastIndexOf("\\");
      if (i > 0) {
        const e = roList(rel.slice(0, i))?.get(rel.slice(i + 1));
        if (!e || !e.dir) return (devCache.set(rel, null), null);
      }
      let out = null;
      try {
        const r = http("/fslist?d=" + encodeURIComponent(rel), !1);
        if (r && r.status === 200 && r.body) {
          out = new Map();
          for (const e of JSON.parse(r.body)) {
            const ln = String(e.name).toLowerCase();
            out.has(ln) ||
              out.set(ln, {
                name: String(e.name),
                dir: !!e.dir,
                size: Number(e.size) || 0,
                host: e.path ?? null,
                ft: e.ft != null ? BigInt(e.ft) : e.mtimeMs != null ? msToFt(e.mtimeMs) : null,
                lc: !1,
              });
          }
        }
      } catch {}
      return (devCache.set(rel, out), out);
    },
    roGet = (rel) => {
      if (rel === "") return null;
      const i = rel.lastIndexOf("\\");
      return roList(i < 0 ? "" : rel.slice(0, i))?.get(rel.slice(i + 1)) ?? null;
    },
    readHost = (host) => {
      if (!host) return null;
      if (pack?.PACK?.on && typeof pack.packRead == "function")
        try {
          const b = pack.packRead(host);
          if (b) return b;
        } catch {}
      const f = fsx();
      if (f?.openSync)
        try {
          const fd = f.openSync(host, "r");
          try {
            const size = f.fstatSync(fd).size,
              buf = new Uint8Array(size);
            let off = 0;
            for (; off < size;) {
              const n = f.readSync(fd, buf, off, size - off, off);
              if (!n) break;
              off += n;
            }
            return off === size ? buf : buf.subarray(0, off);
          } finally {
            try {
              f.closeSync(fd);
            } catch {}
          }
        } catch {}
      if (dev)
        try {
          const r = http("/fsread?f=" + encodeURIComponent(host), !0);
          if (r && r.status === 200 && r.body) return r.body;
        } catch {}
      return null;
    },
    gamePrefix = new RegExp("^" + gameDisp.replace(/\\/g, "/").replace(/[.*+?^${}()|[\]]/g, "\\$&") + "/", "i"),
    legacy = (disp) => {
      const f = fsx();
      if (!f?.accessSync && !f?.statSize) return null;
      const tryy = f.statSize
        ? (c) => {
            try {
              return f.statSize(c) >= 0 ? c : null;
            } catch {
              return null;
            }
          }
        : (c) => {
            try {
              return (f.accessSync(c), c);
            } catch {
              return null;
            }
          };
      let n = String(disp).replace(/\\/g, "/").replace(/^\//, "");
      if (((n = n.replace(gamePrefix, "")), /^[a-zA-Z]:\//.test(n) || n.startsWith("//"))) return tryy(n);
      for (const r0 of fsRoots()) {
        const r = String(r0).replace(/[\\/]+$/, ""),
          hit = tryy(r + "/" + n) || tryy(r + "/Resources/" + n);
        if (hit) return hit;
      }
      return null;
    },
    stat = (k, disp, dirOnly = !1) => {
      if (!k || k === META_KEY) return null;
      const kd = known.get(k);
      if (kd !== void 0) return { key: k, dir: !0, kind: "known", name: baseOf(kd), caseKnown: !0 };
      let raw = ovFiles.get(k);
      if (raw === void 0 && disp) {
        const r2 = ovKey(disp);
        if (r2 !== META_RAW && MP.has.call(overlay, r2)) {
          (indexAdd(r2), ovFiles.has(k) || ovFiles.set(k, r2), (raw = ovFiles.get(k)));
          healed < 8 && (healed++, (globalThis.__gdLog ?? console.log)(`[vfs] re-indexed ${disp} (stored but missing from the file list)`));
        }
      }
      if (raw !== void 0) {
        const m = info.get(k);
        return { key: k, dir: !1, kind: "overlay", raw, name: m?.n ?? baseOf(k), caseKnown: m?.n != null };
      }
      const cd = created.get(k);
      if (cd !== void 0) return { key: k, dir: !0, kind: "created", name: baseOf(cd), caseKnown: !0 };
      if (dirRefs.get(k) > 0) {
        const m = info.get(k);
        return { key: k, dir: !0, kind: "implicit", name: m?.n ?? baseOf(k), caseKnown: m?.n != null };
      }
      if (masked(k)) return null;
      const rel = roRel(k),
        ro = rel !== null ? roGet(rel) : null;
      if (ro && ro.dir) return { key: k, dir: !0, kind: "ro", ro, name: ro.name, caseKnown: !ro.lc };
      if (dirOnly) return null;
      if (!isStrict(k)) {
        const host = legacy(disp ?? k);
        if (host) return { key: k, dir: !1, kind: "legacy", host, name: baseOf(disp ?? k), caseKnown: !1 };
      }
      return ro ? { key: k, dir: !1, kind: "ro", ro, name: ro.name, caseKnown: !ro.lc } : null;
    },
    statP = (pp) => stat(pp.key, pp.display),
    dirAt = (k) => {
      const n = k ? stat(k, null, !0) : null;
      return n && n.dir ? n : null;
    },
    missErr = (k) => (dirAt(parentOf(k)) ? 2 : 3),
    listDir = (dk) => {
      const out = new Map(),
        rel = roRel(dk);
      if (rel !== null && !masked(dk)) {
        const m = roList(rel);
        if (m)
          for (const [ln, e] of m) {
            const ck = joinK(dk, ln);
            !tomb.has(ck) && ck !== META_KEY && out.set(ln, { key: ck, dir: e.dir, kind: "ro", ro: e, name: e.name });
          }
      }
      for (const ck of knownKids.get(dk) ?? [])
        out.set(baseOf(ck), { key: ck, dir: !0, kind: "known", name: baseOf(known.get(ck)) });
      for (const ck of createdKids.get(dk) ?? [])
        out.set(baseOf(ck), { key: ck, dir: !0, kind: "created", name: baseOf(created.get(ck)) });
      for (const ck of ovKids.get(dk) ?? []) {
        const ln = baseOf(ck),
          m = info.get(ck);
        ovFiles.has(ck)
          ? out.set(ln, { key: ck, dir: !1, kind: "overlay", raw: ovFiles.get(ck), name: m?.n ?? ln })
          : dirRefs.get(ck) > 0 &&
            !out.get(ln)?.dir &&
            out.set(ln, { key: ck, dir: !0, kind: "implicit", name: m?.n ?? ln });
      }
      return out;
    },
    isEmptyDir = (k) => listDir(k).size === 0,
    inodes = new Map(),
    sizeOf = (n) => {
      if (n.dir) return 0;
      const ino = inodes.get(n.key);
      if (ino && ino.buf) return ino.len;
      if (n.kind === "overlay") return ovBytes(n.key)?.length ?? 0;
      if (n.kind === "ro") return n.ro.size ?? 0;
      if (n.kind === "legacy") {
        const f = fsx();
        try {
          if (f?.statSize) {
            const s = f.statSize(n.host);
            if (s >= 0) return s;
          }
          if (f?.statSync) return Number(f.statSync(n.host).size) || 0;
        } catch {}
      }
      return 0;
    },
    ftOf = (n) => {
      let c, w;
      n.kind === "ro"
        ? (c = w = n.ro.ft ?? roFt)
        : n.kind === "known" || n.kind === "legacy"
          ? (c = w = roFt)
          : (c = w = bootFt);
      const m = info.get(n.key);
      return (m && (m.c != null && (c = m.c), m.w != null && (w = m.w)), { c, a: m?.a ?? w, w });
    },
    attrOf = (n) => {
      const st = info.get(n.key)?.at;
      if (n.dir) return (16 | ((st ?? 0) & 12583)) >>> 0;
      const v = (st ?? 32) & 12583;
      return v || 128;
    },
    isRO = (n) => (attrOf(n) & 1) !== 0,
    bytesOf = (ino) => {
      if (ino.buf) return ino.buf.subarray(0, ino.len);
      if (!ino.gone) {
        const raw = ovFiles.get(ino.key);
        if (raw !== void 0) {
          const b = MP.get.call(overlay, raw);
          if (b) return b;
        }
      }
      if (ino.src) {
        if (!ino.srcBytes) {
          const b = readHost(ino.src);
          ((ino.bad = !b), (ino.srcBytes = b ?? EMPTY));
        }
        return ino.srcBytes;
      }
      return EMPTY;
    },
    lenOf = (ino) => {
      if (ino.buf) return ino.len;
      if (!ino.gone) {
        const raw = ovFiles.get(ino.key);
        if (raw !== void 0) {
          const b = MP.get.call(overlay, raw);
          if (b) return b.length;
        }
      }
      return ino.src
        ? ino.srcBytes
          ? ino.srcBytes.length
          : ino.srcSize != null
            ? ino.srcSize
            : bytesOf(ino).length
        : 0;
    },
    own = (ino, keep = !0) => {
      if (ino.buf) return;
      const cur = keep ? bytesOf(ino) : EMPTY,
        b = new Uint8Array(Math.max(4096, cur.length + (cur.length >> 2)));
      (b.set(cur), (ino.buf = b), (ino.len = cur.length), (ino.srcBytes = null));
    },
    ensureCap = (ino, n) => {
      if (n <= ino.buf.length) return;
      const b = new Uint8Array(Math.max(n, ino.buf.length * 2));
      (b.set(ino.buf.subarray(0, ino.len)), (ino.buf = b));
    },
    touchW = (ino) => {
      if (ino.keepW) return;
      const m = infoOf(ino.key),
        t = nowFt();
      ((m.w = t), (m.a = t), metaSoon(!0));
    },
    publish = (ino) => {
      ino.gone || (ovPut(ino.raw, ino.buf.subarray(0, ino.len)), touchW(ino));
    },
    writeAt = (ino, pos, src2) => {
      own(ino);
      const end = pos + src2.length;
      (ensureCap(ino, end),
        pos > ino.len && ino.buf.fill(0, ino.len, pos),
        ino.buf.set(src2, pos),
        end > ino.len && (ino.len = end),
        (ino.dirty = !0),
        publish(ino));
    },
    setLen = (ino, n) => {
      (own(ino, n > 0),
        ensureCap(ino, n),
        n > ino.len && ino.buf.fill(0, ino.len, n),
        (ino.len = n),
        (ino.dirty = !0),
        publish(ino));
    },
    commit = (ino) => {
      if (!ino.dirty || ino.gone) {
        ino.dirty = !1;
        return;
      }
      const bytes = ino.buf ? ino.buf.slice(0, ino.len) : bytesOf(ino).slice();
      (ovPut(ino.raw, bytes), (ino.buf = null), (ino.dirty = !1), persist(ino.raw, bytes));
    },
    inoFor = (n, disp) => {
      let ino = inodes.get(n.key);
      return (
        ino ||
          ((ino = {
            key: n.key,
            raw: ovFiles.get(n.key) ?? ovKey(disp),
            refs: 0,
            buf: null,
            len: 0,
            dirty: !1,
            src: n.kind === "ro" ? n.ro.host : n.kind === "legacy" ? n.host : null,
            srcSize: n.kind === "ro" || n.kind === "legacy" ? sizeOf(n) : null,
            srcBytes: null,
            del: !1,
            gone: !1,
            keepW: !1,
          }),
          inodes.set(n.key, ino)),
        ino.refs++,
        ino
      );
    },
    newFile = (pp, attrs) => {
      const ino = {
        key: pp.key,
        raw: ovFiles.get(pp.key) ?? ovKey(pp.display),
        refs: 1,
        buf: new Uint8Array(4096),
        len: 0,
        dirty: !0,
        src: null,
        srcSize: null,
        srcBytes: null,
        del: !1,
        gone: !1,
        keepW: !1,
      };
      inodes.set(pp.key, ino);
      const t = nowFt();
      return (
        info.set(pp.key, { n: pp.parts[pp.parts.length - 1], c: t, w: t, a: t, at: attrs }),
        publish(ino),
        metaSoon(),
        ino
      );
    },
    ids = new Map();
  let nextId = 65536;
  const idOf = (k) => {
      let v = ids.get(k);
      return (v === void 0 && ids.set(k, (v = nextId++)), v);
    },
    roHas = (k, disp) => {
      if (masked(k)) return !1;
      const rel = roRel(k);
      return rel !== null && roGet(rel) ? !0 : !isStrict(k) && !!legacy(disp ?? k);
    },
    keepParent = (k, disp) => {
      let d = String(disp ?? ""),
        kept = 0;
      for (let p = parentOf(k); p && !created.has(p) && dirRefs.get(p) === 1; p = parentOf(p)) {
        d = d.replace(/[\\/]+$/, "").replace(/[\\/][^\\/]*$/, "");
        const n = stat(p, null, !0);
        if (!n || n.kind !== "implicit") break;
        (createdAdd(p, d || p), kept++);
      }
      kept && metaSoon();
    },
    removeFileK = (k, disp) => {
      keepParent(k, disp);
      const ino = inodes.get(k);
      ino && (ino.refs > 0 && !ino.buf && own(ino), (ino.gone = !0), inodes.delete(k));
      const raw = ovFiles.get(k);
      (raw !== void 0 && (ovDrop(raw), unpersist(raw)), roHas(k, disp) && tomb.add(k), info.delete(k), metaSoon());
    },
    removeDirK = (k, disp) => {
      (createdDel(k), roHas(k, disp) && tomb.add(k), info.delete(k), metaSoon());
    },
    FT = (globalThis.__filesTable ??= []),
    freeSlots = [],
    newH = (o) => {
      ((o.fd = -3), (o.pos = 0), (o.vfs = !0), (o.closed = !1));
      const i = freeSlots.length ? freeSlots.pop() : FT.length;
      return ((FT[i] = o), (o.slot = i), BigInt(4096 + i));
    },
    ent = (h) => {
      const n = HN(h),
        i = n - 4096;
      return n >= 4096 && i < FT.length ? (FT[i] ?? null) : null;
    },
    getH = (h) => {
      const e = ent(h);
      return e && e.vfs === !0 && !e.closed ? e : null;
    },
    liveHandles = () => FT.filter((e) => e && e.vfs === !0 && !e.closed),
    rekey = (fromK, toPP) => {
      for (const e of liveHandles()) {
        if (e.key !== fromK && !e.key.startsWith(fromK + "\\")) continue;
        const tail = e.display.slice(e.key === fromK ? e.display.length : fromK.length);
        ((e.key = toPP.key + e.key.slice(fromK.length)), (e.display = toPP.display + tail), (e.name = e.display));
      }
    },
    GENERIC_READ = 2147483648,
    GENERIC_WRITE = 1073741824,
    GENERIC_ALL = 268435456,
    MAX_ALLOWED = 33554432,
    canRead = (a) => (a & (GENERIC_READ | GENERIC_ALL | MAX_ALLOWED | 1)) !== 0,
    canWrite = (a) => (a & (GENERIC_WRITE | GENERIC_ALL | MAX_ALLOWED | 2 | 4)) !== 0,
    appendOnly = (a) => (a & 4) !== 0 && (a & (GENERIC_WRITE | GENERIC_ALL | MAX_ALLOWED | 2)) === 0,
    canDelete = (a) => (a & (65536 | GENERIC_ALL | MAX_ALLOWED)) !== 0,
    canAttr = (a) => (a & (256 | GENERIC_WRITE | GENERIC_ALL | MAX_ALLOWED)) !== 0,
    openFile = (s, access, disp, flags, compatOk = !0) => {
      const pp = parse(s);
      if (pp.device) {
        if (pp.pipe) {
          const po = (opts.pipeOpen ?? globalThis.__gdPipeOpen)?.(pp.pipe);
          if (!po) return fail(2, INVALID);
          const nm = "\\\\.\\pipe\\" + pp.pipe;
          return ((so.lastError = 0), newH({ kind: "pipe", pipe: po, key: nm, display: nm, name: nm, access, flags }));
        }
        if (pp.device === "nul" || /^con/.test(pp.device)) {
          const nm = "\\\\.\\" + pp.device.toUpperCase(),
            h2 = newH({
              kind: pp.device === "nul" ? "null" : "con",
              key: nm.toLowerCase(),
              display: nm,
              name: nm,
              access,
              flags,
            });
          return ((so.lastError = 0), h2);
        }
        return fail(2, INVALID);
      }
      if (pp.err) return fail(pp.err, INVALID);
      if (disp < 1 || disp > 5) return fail(87, INVALID);
      const k = pp.key,
        strict = isStrict(k),
        backup = (flags & 33554432) !== 0,
        wantW = canWrite(access),
        delClose = (flags & 67108864) !== 0,
        node = statP(pp);
      if (node && node.dir) {
        if (!backup) return fail(5, INVALID);
        if (disp === 1) return fail(80, INVALID);
        if (disp === 2 || disp === 5) return fail(5, INVALID);
        const h2 = newH({ kind: "dir", key: k, display: pp.display, name: pp.display, access, flags, del: delClose });
        return ((so.lastError = disp === 4 ? 183 : 0), h2);
      }
      if (node) {
        if (pp.trailing) return fail(123, INVALID);
        if (disp === 1) return fail(80, INVALID);
        if (isRO(node) && (wantW || disp === 2 || disp === 5 || delClose)) return fail(5, INVALID);
        const ino2 = inoFor(node, pp.display),
          hd = {
            kind: "file",
            key: k,
            display: pp.display,
            name: pp.display,
            access,
            flags,
            ino: ino2,
            append: appendOnly(access),
            del: delClose,
            wrote: !1,
          },
          h2 = newH(hd);
        return (
          (disp === 2 || disp === 5) &&
            (setLen(ino2, 0), (hd.wrote = !0), disp === 2 && (infoOf(k).at = (flags & 12551) | 32)),
          (so.lastError = disp === 2 || disp === 4 ? 183 : 0),
          h2
        );
      }
      if (compatOk && !strict && !backup && (disp === 3 || (disp === 4 && !wantW))) {
        const h2 = newH({ kind: "empty", key: k, display: pp.display, name: pp.display, access, flags });
        return ((so.lastError = 0), h2);
      }
      if (disp === 3 || disp === 5) return fail(missErr(k), INVALID);
      if (pp.trailing) return fail(123, INVALID);
      if (!dirAt(parentOf(k))) return fail(3, INVALID);
      if (k === META_KEY) return fail(5, INVALID);
      const ino = newFile(pp, (flags & 12551) | 32),
        h = newH({
          kind: "file",
          key: k,
          display: pp.display,
          name: pp.display,
          access,
          flags,
          ino,
          append: appendOnly(access),
          del: delClose,
          wrote: !0,
        });
      return ((so.lastError = 0), h);
    },
    closeVfs = (e) => {
      if (e.kind === "pipe") e.pipe.close?.();
      else if (e.kind === "file") {
        const ino = e.ino;
        (e.del && (ino.del = !0),
          ino.refs--,
          ino.refs <= 0
            ? (ino.del && !ino.gone ? removeFileK(ino.key, e.display) : commit(ino),
              inodes.get(ino.key) === ino && inodes.delete(ino.key))
            : e.wrote && commit(ino));
      } else if (e.kind === "dir" && e.del) {
        const n = stat(e.key, e.display);
        n && n.dir && n.kind !== "known" && isEmptyDir(e.key) && removeDirK(e.key, e.display);
      }
      ((e.closed = !0), (e.ino = null), freeSlots.push(e.slot));
    },
    hnode = (e) => {
      if (e.kind !== "file" && e.kind !== "dir")
        return { key: e.key, dir: !1, kind: "empty", name: baseOf(e.display), caseKnown: !1 };
      const n = stat(e.key, e.display);
      return n && (e.kind === "dir") === n.dir
        ? n
        : e.kind === "dir"
          ? { key: e.key, dir: !0, kind: "created", name: baseOf(e.display), caseKnown: !1 }
          : { key: e.key, dir: !1, kind: e.kind === "file" ? "gone" : "empty", name: baseOf(e.display), caseKnown: !1 };
    },
    hsize = (e, n) => (e.kind === "file" && e.ino ? lenOf(e.ino) : n.dir ? 0 : sizeOf(n)),
    canonDisp = (disp) => {
      const pp = parse(disp, !0);
      if (pp.err || pp.device) return disp;
      let k = pp.drive + "\\",
        out = pp.drive.toUpperCase() + "\\",
        d = out;
      return (
        pp.parts.forEach((c, i) => {
          ((k = joinK(k, c.toLowerCase())), (d = joinK(d, c)));
          const n = stat(k, d, i < pp.parts.length - 1);
          out += (i ? "\\" : "") + (n ? n.name : c);
        }),
        out
      );
    },
    mkdir = (pp) => {
      if (pp.err) return pp.err;
      if (pp.device || !pp.parts.length) return 5;
      if (statP(pp)) return 183;
      if (!dirAt(parentOf(pp.key))) return 3;
      if (pp.key === META_KEY) return 5;
      createdAdd(pp.key, pp.display);
      const t = nowFt();
      return (info.set(pp.key, { n: pp.parts[pp.parts.length - 1], c: t, w: t, a: t }), metaSoon(), 0);
    },
    rmdir = (pp) => {
      if (pp.err) return pp.err;
      if (pp.device) return 267;
      const n = statP(pp);
      return n
        ? n.dir
          ? n.kind === "known"
            ? 5
            : isEmptyDir(n.key)
              ? (removeDirK(n.key, pp.display), 0)
              : 145
          : 267
        : missErr(pp.key);
    },
    unlink = (pp) => {
      if (pp.err) return pp.err;
      if (pp.device) return 5;
      const n = statP(pp);
      return n ? (n.dir || isRO(n) ? 5 : (removeFileK(n.key, pp.display), 0)) : missErr(pp.key);
    },
    fileBytes = (n) => {
      const ino = inodes.get(n.key);
      if (ino && ino.buf) return ino.buf.slice(0, ino.len);
      if (n.kind === "overlay") return ovBytes(n.key)?.slice() ?? new Uint8Array(0);
      const b = readHost(n.kind === "ro" ? n.ro.host : n.host);
      return b ? b.slice() : new Uint8Array(0);
    },
    moveFile = (s, sdisp, dpp) => {
      const bytes = fileBytes(s),
        t = ftOf(s),
        at = info.get(s.key)?.at,
        draw = ovFiles.get(dpp.key) ?? ovKey(dpp.display);
      (ovPut(draw, bytes), persist(draw, bytes));
      const sraw = ovFiles.get(s.key);
      (keepParent(s.key, sdisp),
        sraw !== void 0 && (ovDrop(sraw), unpersist(sraw)), roHas(s.key, sdisp) && tomb.add(s.key), info.delete(s.key));
      const m = { n: dpp.parts[dpp.parts.length - 1], c: t.c, w: t.w, a: t.a };
      (at != null && (m.at = at), info.set(dpp.key, m));
      const ino = inodes.get(s.key);
      ino &&
        (inodes.delete(s.key),
        (ino.key = dpp.key),
        (ino.raw = draw),
        (ino.src = null),
        (ino.srcBytes = null),
        ino.buf && ((ino.dirty = !1), (ino.buf = null)),
        inodes.set(dpp.key, ino));
      const id = ids.get(s.key);
      id !== void 0 && (ids.delete(s.key), ids.set(dpp.key, id));
    },
    moveDir = (s, sdisp, dpp) => {
      const t = ftOf(s),
        items = [],
        walk = (k, disp, dk, ddisp) => {
          for (const c of listDir(k).values()) {
            const ck = c.key,
              cdisp = disp + "\\" + c.name,
              nk = joinK(dk, c.key.slice(k.length + 1)),
              nd = ddisp + "\\" + c.name;
            (items.push({ c, cdisp, nk, nd }), c.dir && walk(ck, cdisp, nk, nd));
          }
        };
      (walk(s.key, sdisp, dpp.key, dpp.display),
        createdAdd(dpp.key, dpp.display),
        info.set(dpp.key, { n: dpp.parts[dpp.parts.length - 1], c: t.c, w: t.w, a: t.a }));
      for (const it of items) {
        const npp = { key: it.nk, display: it.nd, parts: it.nd.split("\\").slice(1) };
        if (it.c.dir) {
          const ct = ftOf(it.c);
          (createdAdd(it.nk, it.nd), info.set(it.nk, { n: it.c.name, c: ct.c, w: ct.w, a: ct.a }));
        } else moveFile(it.c, it.cdisp, npp);
      }
      for (let i = items.length - 1; i >= 0; i--) items[i].c.dir && removeDirK(items[i].c.key, items[i].cdisp);
      removeDirK(s.key, sdisp);
    },
    moveNode = (spp, dpp, replace) => {
      if (spp.err) return spp.err;
      if (dpp.err) return dpp.err;
      if (spp.device || dpp.device) return 5;
      const s = statP(spp);
      if (!s) return missErr(spp.key);
      if (s.kind === "known") return 5;
      if (s.key === dpp.key)
        return (dpp.parts.length && ((infoOf(s.key).n = dpp.parts[dpp.parts.length - 1]), metaSoon()), 0);
      if (s.dir && dpp.key.startsWith(s.key + "\\")) return 32;
      if (!dpp.parts.length) return 5;
      if (!dirAt(parentOf(dpp.key))) return 3;
      if (dpp.key === META_KEY) return 5;
      const d = statP(dpp);
      if (d) {
        if (!replace) return 183;
        if (d.dir || s.dir || d.kind === "known" || isRO(d)) return 5;
        removeFileK(d.key, dpp.display);
      }
      return (s.dir ? moveDir(s, spp.display, dpp) : moveFile(s, spp.display, dpp), rekey(s.key, dpp), metaSoon(), 0);
    },
    copyNode = (spp, dpp, failIfExists) => {
      if (spp.err) return spp.err;
      if (dpp.err) return dpp.err;
      if (spp.device || dpp.device) return 5;
      const s = statP(spp);
      if (!s) return missErr(spp.key);
      if (s.dir || !dpp.parts.length) return 5;
      if (!dirAt(parentOf(dpp.key))) return 3;
      if (dpp.key === META_KEY) return 5;
      const d = statP(dpp);
      if (d) {
        if (d.dir || d.kind === "known") return 5;
        if (d.key === s.key) return 32;
        if (failIfExists) return 80;
        if (isRO(d)) return 5;
      }
      const bytes = fileBytes(s),
        st = ftOf(s),
        sat = attrOf(s),
        t = nowFt(),
        draw = ovFiles.get(dpp.key) ?? ovKey(dpp.display);
      (ovPut(draw, bytes),
        persist(draw, bytes),
        info.set(dpp.key, {
          n: dpp.parts[dpp.parts.length - 1],
          c: d ? ftOf(d).c : t,
          w: st.w,
          a: t,
          at: sat === 128 ? 0 : sat,
        }));
      const ino = inodes.get(dpp.key);
      return (
        ino && ((ino.buf = null), (ino.dirty = !1), (ino.src = null), (ino.srcBytes = null), (ino.raw = draw)),
        metaSoon(),
        0
      );
    },
    finds = new Map(),
    findFree = [];
  let findNext = 1;
  const fillFind = (p, r, wide) => {
      const size = wide ? 592 : 320;
      if (!inMem(p, size)) return !1;
      zero(p, size);
      const d = DV();
      return (
        d.setUint32(p, r.attrs >>> 0, !0),
        d.setBigUint64(p + 4, r.c, !0),
        d.setBigUint64(p + 12, r.a, !0),
        d.setBigUint64(p + 20, r.w, !0),
        d.setUint32(p + 28, Math.floor(r.size / 4294967296) >>> 0, !0),
        d.setUint32(p + 32, r.size >>> 0, !0),
        wide ? writeW(p + 44, r.name, 260) : writeA(p + 44, r.name, 260),
        !0
      );
    },
    rec = (n, name) => {
      const t = ftOf(n);
      return { name, attrs: attrOf(n), c: t.c, a: t.a, w: t.w, size: sizeOf(n) };
    },
    findFirst = (s, lvl, out, op, filter, xflags, wide) => {
      if ((lvl !== 0 && lvl !== 1) || (op !== 0 && op !== 1) || filter || s == null) return fail(87, INVALID);
      const cs = (xflags & 1) !== 0,
        t = String(s).replace(/\//g, "\\"),
        i = t.lastIndexOf("\\");
      let dir, pat;
      if (
        (i >= 0
          ? ((dir = t.slice(0, i + 1)), (pat = t.slice(i + 1)))
          : /^[a-zA-Z]:/.test(t)
            ? ((dir = t.slice(0, 2)), (pat = t.slice(2)))
            : ((dir = ""), (pat = t)),
        !pat)
      )
        return fail(2, INVALID);
      if (/[|:\x00-\x1f]/.test(pat)) return fail(123, INVALID);
      const list = [];
      if (/[*?<>"]/.test(pat)) {
        const dpp = parse(dir === "" ? cwdDrive.toUpperCase() + (cwdRest || "\\") : dir);
        if (dpp.err) return fail(dpp.err, INVALID);
        if (dpp.device) return fail(267, INVALID);
        const dn = statP(dpp);
        if (!dn) return fail(3, INVALID);
        if (!dn.dir) return fail(267, INVALID);
        const m = compilePat(pat, cs);
        if (dpp.parts.length) {
          dosMatch(m, ".", cs) && list.push(rec(dn, "."));
          const pn = dirAt(parentOf(dpp.key)) || dn;
          dosMatch(m, "..", cs) && list.push(rec(pn, ".."));
        }
        const kids = [...listDir(dpp.key).values()].sort((a, b) => cmpName(a.name, b.name));
        for (const c of kids) dosMatch(m, c.name, cs) && list.push(rec(c, c.name));
        if (!list.length) return fail(2, INVALID);
      } else {
        const pp = parse(t);
        if (pp.err) return fail(pp.err, INVALID);
        if (pp.device) return fail(2, INVALID);
        const n = statP(pp);
        if (!n) return fail(missErr(pp.key), INVALID);
        if (!pp.parts.length) return fail(2, INVALID);
        list.push(rec(n, n.caseKnown ? n.name : pp.parts[pp.parts.length - 1]));
      }
      if (!fillFind(out, list[0], wide)) return fail(998, INVALID);
      const id = findFree.length ? findFree.pop() : findNext++,
        hv = 15794176 + id * 4;
      return (finds.set(hv, { id, list, i: 1 }), (so.lastError = 0), BigInt(hv));
    },
    findNextFile = (h, out, wide) => {
      const f = finds.get(HN(h));
      return f
        ? f.i >= f.list.length
          ? fail(18)
          : fillFind(out, f.list[f.i], wide)
            ? (f.i++, 1n)
            : fail(998)
        : fail(6);
    },
    findClose = (h) => {
      const hv = HN(h),
        f = finds.get(hv);
      return f ? (finds.delete(hv), findFree.push(f.id), 1n) : fail(6);
    },
    attrsApi = (s) => {
      const pp = parse(s);
      if (pp.device) return 0x20n;
      if (pp.err) return fail(pp.err, DWMAX);
      const n = statP(pp);
      return n ? (pp.trailing && !n.dir ? fail(123, DWMAX) : BigInt(attrOf(n))) : fail(missErr(pp.key), DWMAX);
    },
    attrsExApi = (s, lvl, out) => {
      if (lvl !== 0) return fail(87);
      const pp = parse(s);
      if (pp.err) return fail(pp.err);
      let n = null;
      if (!pp.device) {
        if (((n = statP(pp)), !n)) return fail(missErr(pp.key));
        if (pp.trailing && !n.dir) return fail(123);
      }
      if (!inMem(out, 36)) return fail(998);
      const t = n ? ftOf(n) : { c: bootFt, a: bootFt, w: bootFt },
        size = n ? sizeOf(n) : 0,
        d = DV();
      return (
        d.setUint32(out, n ? attrOf(n) : 32, !0),
        d.setBigUint64(out + 4, t.c, !0),
        d.setBigUint64(out + 12, t.a, !0),
        d.setBigUint64(out + 20, t.w, !0),
        d.setUint32(out + 28, Math.floor(size / 4294967296) >>> 0, !0),
        d.setUint32(out + 32, size >>> 0, !0),
        1n
      );
    },
    setAttrsApi = (s, a) => {
      const pp = parse(s);
      if (pp.device) return 1n;
      if (pp.err) return fail(pp.err);
      const n = statP(pp);
      return n
        ? n.kind === "known" && a & 1
          ? fail(5)
          : ((infoOf(n.key).at = a & 12583 & -17), metaSoon(), 1n)
        : fail(missErr(pp.key));
    },
    err0 = (e) => (e ? fail(e) : 1n),
    compatAnsi = opts.compatAnsi !== !1,
    compatA = (...ss) =>
      compatAnsi &&
      ss.every((s) => {
        if (s == null) return !0;
        const pp = parse(s, !0);
        return !pp.err && !pp.device && !isStrict(pp.key);
      }),
    moveApi = (a, b, flags) =>
      a == null
        ? fail(87)
        : flags & 4
          ? 1n
          : b == null
            ? fail(87)
            : err0(moveNode(parse(a), parse(b), (flags & 1) !== 0)),
    copyApi = (a, b, failIfExists) =>
      a == null || b == null ? fail(87) : err0(copyNode(parse(a), parse(b), failIfExists)),
    fullApi = (s, len, buf, filePart, wide) => {
      if (s == null) return fail(87, 0n);
      if (s === "") return fail(123, 0n);
      let out;
      if (/^\\\\\?\\/.test(s)) out = s;
      else {
        const pp = parse(s, !0);
        if (pp.device) out = "\\\\.\\" + pp.device.toUpperCase();
        else if (pp.err === 53) out = s.replace(/\//g, "\\");
        else {
          if (pp.err) return fail(pp.err, 0n);
          out = pp.display + (pp.trailing ? "\\" : "");
        }
      }
      const need = strLen(out, wide);
      if (need + 1 > len || !buf) return BigInt(need + 1);
      if (!inMem(buf, (need + 1) * (wide ? 2 : 1))) return fail(998, 0n);
      if ((wide ? writeW(buf, out, len) : writeA(buf, out, len), filePart)) {
        const i = out.lastIndexOf("\\"),
          at = i >= 0 && i < out.length - 1 ? buf + (wide ? (i + 1) * 2 : strLen(out.slice(0, i + 1), !1)) : 0;
        inMem(filePart, 8) && w64(filePart, at);
      }
      return BigInt(need);
    },
    finalApi = (h, buf, cch, flags, wide) => {
      const e = ent(h);
      let path;
      if (e && e.vfs === !0 && !e.closed) {
        if (e.kind === "null" || e.kind === "con") return fail(1, 0n);
        path = canonDisp(e.display);
      } else if (e && !e.vfs && e.name) {
        const pp = parse(e.name, !0);
        if (pp.err || pp.device) return fail(6, 0n);
        path = pp.display;
      } else return fail(6, 0n);
      const rest = path.slice(2),
        v = flags & 7;
      let out;
      if (v === 0) out = "\\\\?\\" + path;
      else if (v === 1) out = "\\\\?\\Volume" + VOL_GUID + rest;
      else if (v === 2) out = "\\Device\\HarddiskVolume3" + rest;
      else if (v === 4) out = rest;
      else return fail(87, 0n);
      const need = strLen(out, wide);
      return cch < need + 1 || !buf
        ? BigInt(need + 1)
        : inMem(buf, (need + 1) * (wide ? 2 : 1))
          ? (wide ? writeW(buf, out, cch) : writeA(buf, out, cch), BigInt(need))
          : fail(998, 0n);
    },
    tempNameApi = (dirS, preS, uniq, out, wide) => {
      if (dirS == null || !out) return fail(87, 0n);
      const pp = parse(dirS);
      if (pp.err) return fail(pp.err, 0n);
      const dn = pp.device ? null : statP(pp);
      if (!dn || !dn.dir) return fail(267, 0n);
      const pre = String(preS ?? "").slice(0, 3),
        mk = (u2) =>
          (pp.parts.length ? pp.display + "\\" : pp.display) +
          pre +
          u2.toString(16).toUpperCase().padStart(4, "0") +
          ".TMP",
        emit = (name) =>
          strLen(name, wide) + 1 > 260 ? !1 : (wide ? writeW(out, name, 260) : writeA(out, name, 260), !0);
      if (uniq) return emit(mk(uniq & 65535)) ? ((so.lastError = 0), BigInt(uniq >>> 0)) : fail(206, 0n);
      let u = Date.now() & 65535 || 1;
      for (let i = 0; i < 65535; i++, u = (u % 65535) + 1) {
        const name = mk(u),
          npp = parse(name);
        if (npp.err || statP(npp)) continue;
        if (!emit(name)) return fail(206, 0n);
        const ino = newFile(npp, 32);
        return ((ino.refs = 0), commit(ino), inodes.delete(npp.key), (so.lastError = 0), BigInt(u));
      }
      return fail(80, 0n);
    },
    shMkdirs = (s) => {
      const ret = (e) => ((so.lastError = e), BigInt(e));
      if (s == null || !/^([a-zA-Z]:[\\/]|\\\\)/.test(s)) return ret(161);
      const pp = parse(s);
      if (pp.err) return ret(pp.err);
      if (pp.device) return ret(161);
      const n = statP(pp);
      if (n) return ret(n.dir ? 183 : 80);
      let cur = pp.drive.toUpperCase() + "\\";
      for (const c of pp.parts) {
        cur = joinK(cur, c);
        const cp = parse(cur),
          cn = statP(cp);
        if (cn) {
          if (!cn.dir) return ret(3);
          continue;
        }
        const r = mkdir(cp);
        if (r) return ret(r);
      }
      return ret(0);
    },
    freeSpaceApi = (s, pFree, pTotal, pTotalFree) => {
      if (s != null) {
        const pp = parse(s);
        if (pp.err) return fail(pp.err);
        const n = pp.device ? null : statP(pp);
        if (!n) return fail(3);
        if (!n.dir) return fail(267);
      }
      const FREE = 64n << 30n,
        TOTAL = 256n << 30n;
      return (
        pFree && inMem(pFree, 8) && w64(pFree, FREE),
        pTotal && inMem(pTotal, 8) && w64(pTotal, TOTAL),
        pTotalFree && inMem(pTotalFree, 8) && w64(pTotalFree, FREE),
        1n
      );
    },
    old = {},
    installed = [],
    put = (name, fn) => {
      const key = name.includes("!") ? name : K + name;
      ((old[key] = sh[key]), (sh[key] = fn), installed.push(key));
    },
    callOld = (name, args, dflt) => {
      const f = old[K + name];
      return typeof f == "function" ? f(...args) : dflt();
    };
  (put("CreateFileW", (name, acc, share, sec) => openFile(readW(P(name)), D(acc), D(SA(4)), D(SA(5)))),
    put("CreateFileA", (name, acc, share, sec) => openFile(readA(P(name)), D(acc), D(SA(4)), D(SA(5)))),
    put("CreateFile2", (name, acc, share, disp) => {
      const ex = P(SA(4)),
        fl = ex && inMem(ex, 12) ? (r32(ex + 4) | r32(ex + 8)) >>> 0 : 0;
      return openFile(readW(P(name)), D(acc), D(disp), fl, !1);
    }),
    put("ReadFile", (h, buf, n, pRead) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("ReadFile", [h, buf, n, pRead], () => fail(6)) : fail(6);
      }
      const b = P(buf),
        cnt = D(n),
        pr = P(pRead),
        ov = P(SA(4)),
        setRead = (v) => {
          pr && inMem(pr, 4) && w32(pr, v);
        };
      if (e.kind === "empty") return (setRead(0), fail(38));
      if (e.kind === "null" || e.kind === "con") return (setRead(0), 1n);
      if (e.kind === "pipe") {
        if (cnt > 0 && !inMem(b, cnt)) return (setRead(0), fail(998));
        const got = e.pipe.read(cnt);
        return (got.length && U8().set(got, b), setRead(got.length), got.length || !cnt ? 1n : fail(232));
      }
      if (e.kind === "dir") return (setRead(0), fail(1));
      if (!canRead(e.access)) return (setRead(0), fail(5));
      let pos = e.pos;
      ov && inMem(ov, 32) && (pos = r32(ov + 16) + r32(ov + 20) * 4294967296);
      const data = bytesOf(e.ino);
      if (e.ino.bad && data === e.ino.srcBytes) return (setRead(0), fail(30));
      const got = Math.max(0, Math.min(cnt, data.length - pos));
      if (got > 0) {
        if (!inMem(b, got)) return (setRead(0), fail(998));
        U8().set(data.subarray(pos, pos + got), b);
      }
      return (
        (e.pos = pos + got),
        setRead(got),
        ov && inMem(ov, 32) && (w64(ov, 0n), w64(ov + 8, BigInt(got)), got === 0 && cnt > 0) ? fail(38) : 1n
      );
    }),
    put("WriteFile", (h, buf, n, pWritten) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("WriteFile", [h, buf, n, pWritten], () => fail(6)) : fail(6);
      }
      const b = P(buf),
        cnt = D(n),
        pw = P(pWritten),
        ov = P(SA(4)),
        setW = (v) => {
          pw && inMem(pw, 4) && w32(pw, v);
        };
      if (e.kind === "empty" || e.kind === "null" || e.kind === "con") return (setW(cnt), 1n);
      if (e.kind === "pipe") {
        if (cnt > 0 && !inMem(b, cnt)) return (setW(0), fail(998));
        return e.pipe.write(U8().slice(b, b + cnt)) ? (setW(cnt), 1n) : (setW(0), fail(232));
      }
      if (e.kind === "dir") return (setW(0), fail(1));
      if (!canWrite(e.access)) return (setW(0), fail(5));
      if (cnt > 0 && !inMem(b, cnt)) return (setW(0), fail(998));
      let pos = e.append ? lenOf(e.ino) : e.pos;
      if (ov && inMem(ov, 32)) {
        const lo = r32(ov + 16),
          hi = r32(ov + 20);
        pos = lo === 4294967295 && hi === 4294967295 ? lenOf(e.ino) : lo + hi * 4294967296;
      }
      return (
        cnt > 0 && writeAt(e.ino, pos, U8().subarray(b, b + cnt)),
        (e.pos = pos + cnt),
        (e.wrote = !0),
        setW(cnt),
        ov && inMem(ov, 32) && (w64(ov, 0n), w64(ov + 8, BigInt(cnt))),
        1n
      );
    }));
  const seekBase = (e, how) => (how === 0 ? 0n : BigInt(how === 1 ? e.pos : e.kind === "file" ? lenOf(e.ino) : 0));
  (put("SetFilePointer", (h, lo, pHi, how) => {
    const e = getH(h);
    if (!e) {
      const x = ent(h);
      return (x ? !x.vfs : HN(h) >= 0)
        ? callOld("SetFilePointer", [h, lo, pHi, how], () => fail(6, DWMAX))
        : fail(6, DWMAX);
    }
    const m = D(how),
      ph = P(pHi),
      l = L(lo);
    if (m > 2) return fail(87, DWMAX);
    const dist = ph && inMem(ph, 4) ? (BigInt(DV().getInt32(ph, !0)) << 32n) | BigInt(l >>> 0) : BigInt(l),
      np = seekBase(e, m) + dist;
    return np < 0n
      ? fail(131, DWMAX)
      : !(ph && inMem(ph, 4)) && np > 0xffffffffn
        ? fail(87, DWMAX)
        : ((e.pos = Number(np)),
          ph && inMem(ph, 4) && DV().setInt32(ph, Number(np >> 32n), !0),
          (so.lastError = 0),
          np & 0xffffffffn);
  }),
    put("SetFilePointerEx", (h, dist, pNew, how) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("SetFilePointerEx", [h, dist, pNew, how], () => fail(6)) : fail(6);
      }
      const m = D(how),
        d = Q(dist),
        pn = P(pNew);
      if (m > 2) return fail(87);
      const np = seekBase(e, m) + d;
      return np < 0n ? fail(131) : ((e.pos = Number(np)), pn && inMem(pn, 8) && w64(pn, np), 1n);
    }),
    put("GetFileSize", (h, pHi) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("GetFileSize", [h, pHi], () => fail(6, DWMAX)) : fail(6, DWMAX);
      }
      const sz = e.kind === "file" ? lenOf(e.ino) : 0,
        ph = P(pHi);
      return (ph && inMem(ph, 4) && w32(ph, Math.floor(sz / 4294967296)), (so.lastError = 0), BigInt(sz >>> 0));
    }),
    put("GetFileSizeEx", (h, pSize) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("GetFileSizeEx", [h, pSize], () => fail(6)) : fail(6);
      }
      const ps = P(pSize);
      return inMem(ps, 8) ? (w64(ps, e.kind === "file" ? lenOf(e.ino) : 0), 1n) : fail(998);
    }),
    put("SetEndOfFile", (h) => {
      const e = getH(h);
      if (!e) {
        const x = ent(h);
        return (x ? !x.vfs : HN(h) >= 0) ? callOld("SetEndOfFile", [h], () => fail(6)) : fail(6);
      }
      return e.kind === "empty" || e.kind === "null" || e.kind === "con"
        ? 1n
        : e.kind !== "file" || !canWrite(e.access)
          ? fail(5)
          : (setLen(e.ino, e.pos), (e.wrote = !0), 1n);
    }),
    put("FlushFileBuffers", (h) => {
      const e = getH(h);
      return e ? (e.kind === "file" && commit(e.ino), 1n) : callOld("FlushFileBuffers", [h], () => 1n);
    }),
    put("CloseHandle", (h) => {
      const x = ent(h);
      return x && x.vfs === !0 ? (x.closed ? fail(6) : (closeVfs(x), 1n)) : callOld("CloseHandle", [h], () => 1n);
    }),
    put("GetFileType", (h) => {
      const e = getH(h);
      return e
        ? ((so.lastError = 0), e.kind === "pipe" ? 3n : e.kind === "null" || e.kind === "con" ? 2n : 1n)
        : callOld("GetFileType", [h], () => 0n);
    }),
    put("PeekNamedPipe", (h, buf, size, pRead) => {
      const e = getH(h);
      if (!e) return callOld("PeekNamedPipe", [h, buf, size, pRead], () => fail(6));
      if (e.kind !== "pipe") return fail(1);
      const n = e.pipe.avail(),
        b = P(buf),
        want = b ? Math.min(D(size), n) : 0,
        pAvail = P(SA(4)),
        pLeft = P(SA(5)),
        pr = P(pRead);
      want > 0 && inMem(b, want) && U8().set(e.pipe.peek(want), b);
      return (pr && inMem(pr, 4) && w32(pr, want), pAvail && inMem(pAvail, 4) && w32(pAvail, n), pLeft && inMem(pLeft, 4) && w32(pLeft, 0), 1n);
    }),
    put("GetFileTime", (h, pc, pa, pw) => {
      const e = getH(h);
      if (!e) return fail(6);
      const t = ftOf(hnode(e));
      for (const [p, v] of [
        [P(pc), t.c],
        [P(pa), t.a],
        [P(pw), t.w],
      ])
        p && inMem(p, 8) && w64(p, v);
      return 1n;
    }),
    put("SetFileTime", (h, pc, pa, pw) => {
      const e = getH(h);
      if (!e) return fail(6);
      if (e.kind === "null" || e.kind === "con" || e.kind === "empty") return 1n;
      if (!canAttr(e.access)) return fail(5);
      const m = infoOf(e.key);
      for (const [p, f] of [
        [P(pc), "c"],
        [P(pa), "a"],
        [P(pw), "w"],
      ]) {
        if (!p || !inMem(p, 8)) continue;
        const v = r64(p);
        v === 0n || v === 0xffffffffffffffffn || ((m[f] = v), f === "w" && e.ino && (e.ino.keepW = !0));
      }
      return (metaSoon(), 1n);
    }),
    put("GetFileInformationByHandle", (h, p) => {
      const e = getH(h);
      if (!e) return fail(6);
      const out = P(p);
      if (!inMem(out, 52)) return fail(998);
      const n = hnode(e),
        t = ftOf(n),
        sz = hsize(e, n),
        id = idOf(e.key),
        d = DV();
      return (
        zero(out, 52),
        d.setUint32(out, attrOf(n), !0),
        d.setBigUint64(out + 4, t.c, !0),
        d.setBigUint64(out + 12, t.a, !0),
        d.setBigUint64(out + 20, t.w, !0),
        d.setUint32(out + 28, 1195681150, !0),
        d.setUint32(out + 32, Math.floor(sz / 4294967296) >>> 0, !0),
        d.setUint32(out + 36, sz >>> 0, !0),
        d.setUint32(out + 40, 1, !0),
        d.setUint32(out + 44, Math.floor(id / 4294967296) >>> 0, !0),
        d.setUint32(out + 48, id >>> 0, !0),
        1n
      );
    }),
    put("GetFileInformationByHandleEx", (h, cls, p, size) => {
      const e = getH(h);
      if (!e) return fail(6);
      const c = D(cls),
        out = P(p),
        bs = D(size);
      if (!out || !inMem(out, Math.max(1, bs))) return fail(998);
      const n = hnode(e),
        d = DV();
      if (c === 0) {
        if (bs < 40) return fail(24);
        const t = ftOf(n);
        return (
          zero(out, 40),
          d.setBigUint64(out, t.c, !0),
          d.setBigUint64(out + 8, t.a, !0),
          d.setBigUint64(out + 16, t.w, !0),
          d.setBigUint64(out + 24, t.w, !0),
          d.setUint32(out + 32, attrOf(n), !0),
          1n
        );
      }
      if (c === 1) {
        if (bs < 24) return fail(24);
        const sz = hsize(e, n);
        return (
          zero(out, 24),
          d.setBigUint64(out, n.dir ? 0n : BigInt(Math.ceil(sz / 4096) * 4096), !0),
          d.setBigUint64(out + 8, BigInt(sz), !0),
          d.setUint32(out + 16, 1, !0),
          d.setUint8(out + 20, e.del || e.ino?.del ? 1 : 0),
          d.setUint8(out + 21, n.dir ? 1 : 0),
          1n
        );
      }
      if (c === 2) {
        if (bs < 8) return fail(24);
        const nm = canonDisp(e.display).slice(2),
          room = Math.floor((bs - 4) / 2);
        d.setUint32(out, nm.length * 2, !0);
        for (let i = 0; i < Math.min(room, nm.length); i++) d.setUint16(out + 4 + i * 2, nm.charCodeAt(i), !0);
        return room < nm.length ? fail(234) : 1n;
      }
      return c === 9
        ? bs < 8
          ? fail(24)
          : (d.setUint32(out, attrOf(n), !0), d.setUint32(out + 4, 0, !0), 1n)
        : c === 18
          ? bs < 24
            ? fail(24)
            : (zero(out, 24),
              d.setBigUint64(out, BigInt(1195681150), !0),
              d.setBigUint64(out + 8, BigInt(idOf(e.key)), !0),
              1n)
          : fail(87);
    }),
    put("SetFileInformationByHandle", (h, cls, p, size) => {
      const e = getH(h);
      if (!e) return fail(6);
      const c = D(cls),
        q = P(p),
        bs = D(size);
      if (!q || !inMem(q, Math.max(1, bs))) return fail(998);
      const d = DV();
      if (c === 0) {
        if (bs < 40) return fail(24);
        if (!canAttr(e.access)) return fail(5);
        if (e.kind !== "file" && e.kind !== "dir") return 1n;
        const m = infoOf(e.key);
        for (const [off, f] of [
          [0, "c"],
          [8, "a"],
          [16, "w"],
        ]) {
          const v = d.getBigInt64(q + off, !0);
          v !== 0n && v !== -1n && ((m[f] = BigInt.asUintN(64, v)), f === "w" && e.ino && (e.ino.keepW = !0));
        }
        const at = d.getUint32(q + 32, !0);
        return (at && (m.at = at === 128 ? 0 : at & 12583 & -17), metaSoon(), 1n);
      }
      if (c === 4 || c === 21) {
        if (bs < (c === 4 ? 1 : 4)) return fail(24);
        if (!canDelete(e.access)) return fail(5);
        const fl = c === 4 ? (d.getUint8(q) ? 1 : 0) : d.getUint32(q, !0),
          del = (fl & 1) !== 0;
        if (e.kind !== "file" && e.kind !== "dir") return fail(5);
        if (del) {
          const n = hnode(e);
          if (n.kind === "known") return fail(5);
          if (n.dir && !isEmptyDir(e.key)) return fail(145);
          if (!n.dir && isRO(n) && !(c === 21 && fl & 16)) return fail(5);
        }
        return ((e.del = del), !del && e.ino && (e.ino.del = !1), 1n);
      }
      if (c === 3 || c === 22) {
        if (bs < 20) return fail(24);
        if (!canDelete(e.access) || (e.kind !== "file" && e.kind !== "dir")) return fail(5);
        const fl = c === 3 ? (d.getUint8(q) ? 1 : 0) : d.getUint32(q, !0),
          root = HN(r64(q + 8)),
          nl = d.getUint32(q + 16, !0);
        let name = readWN(q + 20, Math.floor(Math.min(nl, Math.max(0, bs - 20)) / 2));
        name.startsWith("\\??\\") && (name = name.slice(4));
        let target;
        if (root > 0) {
          const r2 = getH(root);
          if (!r2) return fail(6);
          target = r2.display + "\\" + name;
        } else
          /[\\/]/.test(name)
            ? (target = name)
            : (target = (parentOf(e.key) ? e.display.slice(0, e.display.lastIndexOf("\\")) : e.display) + "\\" + name);
        const spp = parse(e.display),
          dpp = parse(target),
          r = moveNode(spp, dpp, (fl & 1) !== 0);
        return r ? fail(r) : 1n;
      }
      if (c === 5 || c === 12) return 1n;
      if (c === 6) {
        if (bs < 8) return fail(24);
        if (e.kind !== "file" || !canWrite(e.access)) return fail(5);
        const v = d.getBigInt64(q, !0);
        return v < 0n ? fail(87) : (setLen(e.ino, Number(v)), (e.wrote = !0), 1n);
      }
      return fail(87);
    }),
    put("GetFinalPathNameByHandleW", (h, buf, cch, flags) => finalApi(h, P(buf), D(cch), D(flags), !0)),
    put("GetFinalPathNameByHandleA", (h, buf, cch, flags) => finalApi(h, P(buf), D(cch), D(flags), !1)),
    put("GetFileAttributesW", (p) => attrsApi(readW(P(p)))),
    put("GetFileAttributesA", (p) => attrsApi(readA(P(p)))),
    put("GetFileAttributesExW", (p, lvl, out) => attrsExApi(readW(P(p)), D(lvl), P(out))),
    put("GetFileAttributesExA", (p, lvl, out) => attrsExApi(readA(P(p)), D(lvl), P(out))),
    put("SetFileAttributesW", (p, a) => setAttrsApi(readW(P(p)), D(a))),
    put("SetFileAttributesA", (p, a) => setAttrsApi(readA(P(p)), D(a))),
    put("FindFirstFileW", (p, out) => findFirst(readW(P(p)), 0, P(out), 0, 0, 0, !0)),
    put("FindFirstFileA", (p, out) => findFirst(readA(P(p)), 0, P(out), 0, 0, 0, !1)),
    put("FindFirstFileExW", (p, lvl, out, op) => findFirst(readW(P(p)), D(lvl), P(out), D(op), P(SA(4)), D(SA(5)), !0)),
    put("FindFirstFileExA", (p, lvl, out, op) => findFirst(readA(P(p)), D(lvl), P(out), D(op), P(SA(4)), D(SA(5)), !1)),
    put("FindNextFileW", (h, out) => findNextFile(h, P(out), !0)),
    put("FindNextFileA", (h, out) => findNextFile(h, P(out), !1)),
    put("FindClose", (h) => findClose(h)),
    put("CreateDirectoryW", (p, sec) => err0(mkdir(parse(readW(P(p)))))),
    put("CreateDirectoryA", (p, sec) => {
      const s = readA(P(p));
      if (compatA(s)) {
        const pp = parse(s);
        return (!pp.err && !pp.device && pp.parts.length && !statP(pp) && mkdir(pp), 1n);
      }
      return err0(mkdir(parse(s)));
    }),
    put("CreateDirectoryExW", (t, p, sec) => err0(mkdir(parse(readW(P(p)))))),
    put("CreateDirectoryExA", (t, p, sec) => err0(mkdir(parse(readA(P(p)))))),
    put("RemoveDirectoryW", (p) => err0(rmdir(parse(readW(P(p)))))),
    put("RemoveDirectoryA", (p) => err0(rmdir(parse(readA(P(p)))))),
    put("DeleteFileW", (p) => err0(unlink(parse(readW(P(p)))))),
    put("DeleteFileA", (p) => {
      const s = readA(P(p));
      return compatA(s) ? 1n : err0(unlink(parse(s)));
    }),
    put("MoveFileW", (a, b) => moveApi(readW(P(a)), readW(P(b)), 2)),
    put("MoveFileA", (a, b) => {
      const sa = readA(P(a)),
        sb = readA(P(b));
      return compatA(sa, sb) ? 1n : moveApi(sa, sb, 2);
    }),
    put("MoveFileExW", (a, b, f) => moveApi(readW(P(a)), readW(P(b)), D(f))),
    put("MoveFileExA", (a, b, f) => {
      const sa = readA(P(a)),
        sb = readA(P(b));
      return compatA(sa, sb) ? 1n : moveApi(sa, sb, D(f));
    }),
    put("MoveFileWithProgressW", (a, b, prog, data) => moveApi(readW(P(a)), readW(P(b)), D(SA(4)))),
    put("MoveFileWithProgressA", (a, b, prog, data) => moveApi(readA(P(a)), readA(P(b)), D(SA(4)))),
    put("CopyFileW", (a, b, f) => copyApi(readW(P(a)), readW(P(b)), D(f) !== 0)),
    put("CopyFileA", (a, b, f) => {
      const sa = readA(P(a)),
        sb = readA(P(b));
      return compatA(sa, sb) ? 1n : copyApi(sa, sb, D(f) !== 0);
    }),
    put("CopyFileExW", (a, b, prog, data) => copyApi(readW(P(a)), readW(P(b)), (D(SA(5)) & 1) !== 0)),
    put("CopyFileExA", (a, b, prog, data) => copyApi(readA(P(a)), readA(P(b)), (D(SA(5)) & 1) !== 0)),
    put("CopyFile2", (a, b, params) => {
      const pe = P(params),
        fl = pe && inMem(pe, 8) ? r32(pe + 4) : 0,
        sa = readW(P(a)),
        sb = readW(P(b));
      if (sa == null || sb == null) return ((so.lastError = 87), 0x80070057n);
      const r = copyNode(parse(sa), parse(sb), (fl & 1) !== 0);
      return ((so.lastError = r), r ? BigInt((2147942400 | r) >>> 0) : 0n);
    }),
    put("CreateHardLinkW", (a, b, sec) => fail(50)),
    put("CreateHardLinkA", (a, b, sec) => fail(50)),
    put("CreateSymbolicLinkW", (a, b, f) => fail(1314)),
    put("CreateSymbolicLinkA", (a, b, f) => fail(1314)),
    put("GetFullPathNameW", (name, len, buf, part) => fullApi(readW(P(name)), D(len), P(buf), P(part), !0)),
    put("GetFullPathNameA", (name, len, buf, part) => fullApi(readA(P(name)), D(len), P(buf), P(part), !1)),
    put("GetTempFileNameW", (dir, pre, uniq, out) => tempNameApi(readW(P(dir)), readW(P(pre)), D(uniq), P(out), !0)),
    put("GetTempFileNameA", (dir, pre, uniq, out) => tempNameApi(readA(P(dir)), readA(P(pre)), D(uniq), P(out), !1)),
    put("GetDiskFreeSpaceExW", (dir, a, b, c) => freeSpaceApi(readW(P(dir)), P(a), P(b), P(c))),
    put("GetDiskFreeSpaceExA", (dir, a, b, c) => freeSpaceApi(readA(P(dir)), P(a), P(b), P(c))),
    put("CompareFileTime", (a, b) => {
      const pa = P(a),
        pb = P(b);
      if (!inMem(pa, 8) || !inMem(pb, 8)) return 0n;
      const x = r64(pa),
        y = r64(pb);
      return x < y ? 0xffffffffffffffffn : x > y ? 1n : 0n;
    }),
    put("SystemTimeToFileTime", (st, ft) => {
      const ps = P(st),
        pf = P(ft);
      if (!inMem(ps, 16) || !inMem(pf, 8)) return fail(998);
      const d = DV(),
        y = d.getUint16(ps, !0),
        mo = d.getUint16(ps + 2, !0),
        dd = d.getUint16(ps + 6, !0),
        hh = d.getUint16(ps + 8, !0),
        mi = d.getUint16(ps + 10, !0),
        ss = d.getUint16(ps + 12, !0),
        ms = d.getUint16(ps + 14, !0);
      if (y < 1601 || y > 30827 || mo < 1 || mo > 12 || dd < 1 || dd > 31 || hh > 23 || mi > 59 || ss > 59 || ms > 999)
        return fail(87);
      const t = Date.UTC(y, mo - 1, dd, hh, mi, ss, ms);
      return new Date(t).getUTCDate() !== dd ? fail(87) : (w64(pf, (BigInt(t) + 11644473600000n) * 10000n), 1n);
    }),
    put("shell32.dll!SHCreateDirectoryExW", (hwnd, p, sec) => shMkdirs(readW(P(p)))));
  const cwdNow = () => cwdDrive.toUpperCase() + (cwdRest || "\\"),
    getCwd = (len, buf, wide) => {
      const s = cwdNow(),
        need = strLen(s, wide);
      return !buf || need + 1 > len
        ? BigInt(need + 1)
        : inMem(buf, (need + 1) * (wide ? 2 : 1))
          ? (wide ? writeW(buf, s, len) : writeA(buf, s, len), (so.lastError = 0), BigInt(need))
          : fail(998, 0n);
    },
    setCwd = (s) => {
      if (s == null) return 87;
      const pp = parse(s);
      if (pp.err || pp.device) return pp.err || 123;
      const n = statP(pp);
      return n
        ? n.dir
          ? ((cwdDrive = pp.drive), (cwdRest = pp.parts.length ? "\\" + pp.parts.join("\\") : ""), 0)
          : 267
        : 2;
    };
  (put("GetCurrentDirectoryW", (len, buf) => getCwd(D(len), P(buf), !0)),
    put("GetCurrentDirectoryA", (len, buf) => getCwd(D(len), P(buf), !1)),
    put("SetCurrentDirectoryW", (p) => err0(setCwd(readW(P(p))))),
    put("SetCurrentDirectoryA", (p) => err0(setCwd(readA(P(p))))));
  const ERRNO = { 2: 2, 3: 2, 5: 13, 145: 41, 183: 17, 80: 17, 267: 20, 123: 22, 87: 22, 32: 13 },
    crtRet = (err) => {
      if (!err) return 0n;
      const ep = sh["api-ms-win-crt-runtime-l1-1-0.dll!_errno"]?.(),
        p = Number(Array.isArray(ep) ? ep[0] : (ep ?? 0));
      return (p && inMem(p, 4) && DV().setInt32(p, ERRNO[err] ?? 22, !0), (so.lastError = err), 0xffffffffn);
    },
    crtCwd = (wide) => (buf, size) => {
      const s = cwdNow(),
        need = strLen(s, wide) + 1,
        cap = D(size) | 0;
      let p = P(buf);
      if (p) {
        if (cap < need) {
          crtRet(123);
          const ep = sh["api-ms-win-crt-runtime-l1-1-0.dll!_errno"]?.(),
            q = Number(Array.isArray(ep) ? ep[0] : (ep ?? 0));
          return (q && inMem(q, 4) && DV().setInt32(q, 34, !0), 0n);
        }
      } else if (((p = Number(so.alloc(Math.max(cap, need) * (wide ? 2 : 1)))), !p)) return (crtRet(8), 0n);
      return (wide ? writeW(p, s, need) : writeA(p, s, need), BigInt(p));
    };
  for (const dll of [
    "api-ms-win-crt-environment-l1-1-0.dll!",
    "api-ms-win-crt-filesystem-l1-1-0.dll!",
    "ucrtbase.dll!",
  ])
    (put(dll + "_getcwd", crtCwd(!1)),
      put(dll + "_wgetcwd", crtCwd(!0)),
      put(dll + "_chdir", (p) => crtRet(setCwd(readA(P(p))))),
      put(dll + "_wchdir", (p) => crtRet(setCwd(readW(P(p))))),
      put(dll + "_rmdir", (p) => crtRet(rmdir(parse(readA(P(p)))))),
      put(dll + "_wrmdir", (p) => crtRet(rmdir(parse(readW(P(p)))))),
      put(dll + "_mkdir", (p) => crtRet(mkdir(parse(readA(P(p)))))),
      put(dll + "_wmkdir", (p) => crtRet(mkdir(parse(readW(P(p)))))));
  const src = pack?.PACK?.on && pack.PACK.full ? "pack index" : dev ? "dev server" : "overlay only";
  return (
    log(
      `[vfs] ${installed.length} file-system imports installed (game dir ${gameDisp}, read-only layer: ${src}, overlay ${ovFiles.size} files, ${created.size} dirs, ${tomb.size} tombstones)`,
    ),
    {
      keys: installed,
      stat: (s) => {
        const pp = parse(s);
        if (pp.err || pp.device) return null;
        const n = statP(pp);
        return n ? { ...n, size: sizeOf(n), attrs: attrOf(n), times: ftOf(n) } : null;
      },
      list: (s) => {
        const pp = parse(s);
        return pp.err || pp.device
          ? null
          : [...listDir(pp.key).values()].map((c) => ({ name: c.name, dir: c.dir, kind: c.kind }));
      },
      read: (s) => {
        const pp = parse(s);
        if (pp.err || pp.device) return null;
        const n = statP(pp);
        if (!n || n.dir) return null;
        const ino = inodes.get(n.key);
        return ino
          ? bytesOf(ino).slice()
          : n.kind === "overlay"
            ? ovBytes(n.key)
            : readHost(n.kind === "ro" ? n.ro.host : n.kind === "legacy" ? n.host : null);
      },
      write: (s, bytes) => {
        const pp = parse(s);
        if (pp.err || pp.device || !pp.parts.length) return 123;
        if (pp.parts.length > 1) {
          const r = Number(shMkdirs(pp.drive.toUpperCase() + "\\" + pp.parts.slice(0, -1).join("\\")));
          if (r && r !== 183) return r;
        }
        if (statP(pp)?.dir) return 5;
        const ino = inodes.get(pp.key);
        return ino?.refs > 0
          ? 32
          : (ino && inodes.delete(pp.key),
            tomb.delete(pp.key),
            ovPut(ovFiles.get(pp.key) ?? ovKey(pp.display), bytes),
            0);
      },
      flush: () => saveMeta(),
      handles: () => liveHandles().length,
      finds: () => finds.size,
    }
  );
}
