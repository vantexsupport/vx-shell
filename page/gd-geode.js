const PAGE = 4096,
  PAGE_DIR = 536870912,
  MEM_COMMIT = 4096,
  MEM_IMAGE = 16777216,
  MEM_PRIVATE = 131072,
  PROT_RX = 32,
  PROT_RW = 4,
  writable = (p) => (p & 204) !== 0,
  BASIC = {
    C: "signed char",
    D: "char",
    E: "unsigned char",
    F: "short",
    G: "unsigned short",
    H: "int",
    I: "unsigned int",
    J: "long",
    K: "unsigned long",
    M: "float",
    N: "double",
    O: "long double",
    X: "void",
  },
  BASIC_ = {
    N: "bool",
    J: "__int64",
    K: "unsigned __int64",
    W: "wchar_t",
    S: "char16_t",
    U: "char32_t",
    Q: "char8_t",
    D: "__int8",
    E: "unsigned __int8",
    F: "__int16",
    G: "unsigned __int16",
    H: "__int32",
    I: "unsigned __int32",
  },
  CV = { A: "", B: " const", C: " volatile", D: " const volatile" };
export function undname(dec) {
  if (!dec.startsWith(".?A")) return dec;
  const s = dec;
  let i = 3;
  const fail = () => {
      throw new Error("undname");
    },
    word = () => {
      const e = s.indexOf("@", i);
      e < 0 && fail();
      const w = s.slice(i, e);
      return ((i = e + 1), w);
    },
    num = () => {
      let neg = !1;
      s[i] === "?" && ((neg = !0), i++);
      let v = 0;
      if (s[i] >= "0" && s[i] <= "9") v = s.charCodeAt(i++) - 47;
      else {
        for (; s[i] !== "@";) (i >= s.length && fail(), (v = v * 16 + (s.charCodeAt(i++) - 65)));
        i++;
      }
      return neg ? -v : v;
    },
    fragment = (ctx) => {
      const c = s[i];
      if (c >= "0" && c <= "9") return (i++, ctx.names[c.charCodeAt(0) - 48] ?? fail());
      if (c === "?" && s[i + 1] === "$") {
        i += 2;
        const inner = { names: [], types: [] },
          tn = word();
        inner.names.push(tn);
        const args = argList(inner),
          full = `${tn}<${args}${args.endsWith(">") ? " " : ""}>`;
        return (ctx.names.push(full), full);
      }
      if (c === "?" && s[i + 1] === "A") {
        (i++, word());
        const n2 = "`anonymous namespace'";
        return (ctx.names.push(n2), n2);
      }
      const n = word();
      return (ctx.names.push(n), n);
    },
    qual = (ctx) => {
      const parts = [];
      for (; s[i] !== "@";) (i >= s.length && fail(), parts.push(fragment(ctx)));
      return (i++, parts.reverse().join("::"));
    },
    type = (ctx) => {
      const c = s[i++];
      if (BASIC[c]) return BASIC[c];
      if (c === "_") return BASIC_[s[i++]] ?? fail();
      if (c === "V") return "class " + qual(ctx);
      if (c === "U") return "struct " + qual(ctx);
      if (c === "T") return "union " + qual(ctx);
      if (c === "W") return (i++, "enum " + qual(ctx));
      if (c === "P" || c === "Q" || c === "R" || c === "S" || c === "A") {
        let p64 = !1;
        s[i] === "E" && ((p64 = !0), i++);
        const cv = CV[s[i++]] ?? fail();
        return `${type(ctx)}${cv} ${c === "A" ? "&" : "*"}${c === "Q" ? " const" : c === "R" ? " volatile" : c === "S" ? " const volatile" : ""}${p64 ? " __ptr64" : ""}`;
      }
      if (c === "$") {
        if (s[i] === "0") return (i++, String(num()));
        if (s[i] === "$" && s[i + 1] === "Q") {
          i += 2;
          let p64 = !1;
          s[i] === "E" && ((p64 = !0), i++);
          const cv = CV[s[i++]] ?? fail();
          return `${type(ctx)}${cv} &&${p64 ? " __ptr64" : ""}`;
        }
        if (s[i] === "$" && (s[i + 1] === "V" || s[i + 1] === "Z")) return ((i += 2), null);
        if (s[i] === "$" && s[i + 1] === "C") {
          i += 2;
          const cv = CV[s[i++]] ?? fail();
          return `${type(ctx)}${cv}`;
        }
        fail();
      }
      return c >= "0" && c <= "9" ? (ctx.types[c.charCodeAt(0) - 48] ?? fail()) : fail();
    },
    argList = (ctx) => {
      const out = [];
      for (; s[i] !== "@";) {
        i >= s.length && fail();
        const st = i,
          t = type(ctx);
        t !== null && (i - st > 1 && ctx.types.push(t), out.push(t));
      }
      return (i++, out.join(","));
    };
  try {
    return type({ names: [], types: [] }) ?? dec.slice(1);
  } catch {
    return dec.slice(1);
  }
}
import { installVfs } from "./gd-vfs.js";
import { installWinsock } from "./gd-winsock.js";
import { geodeModInfo } from "./gd-zip.js";
export const GEODE_PROFILES = {
  "2.2081": {
    gd: "2.2081",
    loader: [5, 11, 2],
    minorRule: !1,
    mainMods: ["geode.node-ids", "legowiifun.cheat_api", "dankmeme.globed2"],
    defaultMods: ["hjfod.gdshare", "hjfod.gmd-api", "geode.custom-keybinds"],
    defaultModsDir: "./defaultmods/",
    defaultModsMark: "C:/GD/gdweb/defaultmods.json",
    geodeStore: null,
  },
  "2.2091": {
    gd: "2.2091",
    loader: [6, 1, 0],
    minorRule: !0,
    mainMods: ["geode.node-ids", "legowiifun.cheat_api"],
    defaultMods: [
      "alphalaneous.alphas_geode_utils",
      "dankmeme.async-load-api",
      "dankmeme.argon",
      "cvolton.level-id-api",
      "geode.texture-loader",
      "zilko.more_menu_icons",
      "axiom.voicecontrol",
      "anatom3000.bettercolorpicker",
      "memeking16.chatgd",
      "fleym.nongd",
      "alphalaneous.alphas-ui-pack",
      "raydeeux_hjfod.fodsmenuanimations",
      "saritahhh.youtubeshortsedit",
      "blueblock6.cleanstartpos",
      "uproxide.happy_textures",
      "eclipse.eclipse-menu",
      "prevter.imageplus",
      "capeling.soggy-mod",
      "dankmeme.globed2",
      "thesillydoggo.qolmod",
    ],
    defaultModsDir: "./defaultmods91/",
    defaultModsMark: "C:/GD/gdweb/defaultmods91.json",
    geodeStore: "c:/gd/geode6",
  },
};
let PROFILE = GEODE_PROFILES["2.2081"];
export const MAIN_MODS = new Set(PROFILE.mainMods);
export const geodeProfile = () => PROFILE;
export function setGeodeProfile(gd, loader = null) {
  PROFILE = GEODE_PROFILES[gd] ?? GEODE_PROFILES["2.2081"];
  const lv = loader ? String(loader).split(".").map(Number) : null;
  lv && lv.length === 3 && lv.every((x) => Number.isInteger(x)) && lv.join(".") !== PROFILE.loader.join(".") && (PROFILE = { ...PROFILE, loader: lv });
  MAIN_MODS.clear();
  for (const id of PROFILE.mainMods) MAIN_MODS.add(id);
  return PROFILE;
}
export const loaderFits = (g, p = PROFILE) => {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(g));
  if (!m) return !0;
  const v = [+m[1], +m[2], +m[3]],
    L = p.loader;
  if (v[0] !== L[0]) return !1;
  if (p.minorRule) return v[1] <= L[1];
  for (let i = 1; i < 3; i++) if (v[i] !== L[i]) return v[i] < L[i];
  return !0;
};
export function geodeStoreKeys(store) {
  if (!store) return null;
  const from = "c:/gd/geode",
    to = String(store).toLowerCase().replace(/\/+$/, "");
  return {
    remap: (k) => (k === from || k.startsWith(from + "/") ? to + k.slice(from.length) : k),
    unkey: (raw) =>
      raw === to || raw.startsWith(to + "/")
        ? from + raw.slice(to.length)
        : raw === from || raw.startsWith(from + "/")
          ? null
          : raw,
  };
}
const modsPrefix = (ovKey) => {
    const k = ovKey ? ovKey("C:/GD/geode/mods/x.geode") : "c:/gd/geode/mods/x.geode";
    return k.slice(0, k.length - 7);
  },
  SITE_LOADER_TEXT = () => PROFILE.loader.join(".");
import { createCxxEh } from "./gd-cxxeh.js";
export async function prepareUserMods({
  sideIndex,
  fileOverlay,
  log,
  status,
  builder,
  updater = null,
  background = null,
  overlayKey = null,
}) {
  if (!sideIndex?.mods) return [];
  const results = [],
    wanted = [],
    pre = modsPrefix(overlayKey);
  for (const [key, bytes] of fileOverlay) {
    if (typeof key != "string" || !key.startsWith(pre) || !/^[^/]+\.geode$/.test(key.slice(pre.length))) continue;
    let meta = null;
    try {
      meta = await geodeModInfo(bytes);
    } catch {}
    if (meta?.id && meta.hasDll && meta.geode && !loaderFits(meta.geode)) {
      (log(`[mods] ${meta.id} ${meta.version}: needs Geode ${meta.geode}, this site runs ${SITE_LOADER_TEXT()}; not translating it`),
        results.push({ id: meta.id, version: meta.version, name: meta.name, ok: !1, incompatible: !0 }));
      continue;
    }
    !meta?.id ||
      !meta.hasDll ||
      MAIN_MODS.has(meta.id) ||
      sideIndex.mods[meta.id]?.[meta.version] ||
      wanted.push({ id: meta.id, version: meta.version, name: meta.name, bytes });
  }
  for (const m of wanted) {
    if (!builder) {
      (log(`[mods] ${m.id} ${m.version}: no browser build and no mod builder on this site`),
        results.push({ ...m, ok: !1 }));
      continue;
    }
    status?.(`Preparing ${m.name} ${m.version === "*" ? "" : m.version + " "}for the browser…`);
    try {
      const entry = await builder({
        id: m.id,
        version: m.version,
        bytes: m.bytes,
        sideIndex,
        quick: !!background,
        progress: (text) =>
          text && status?.(`Preparing ${m.name} ${m.version === "*" ? "" : m.version + " "}for the browser: ${text}`),
      });
      if (!entry) throw new Error("no artifact");
      (((sideIndex.mods[m.id] ??= {})[m.version] = entry),
        log(`[mods] ${m.id} ${m.version}: side module ready (${entry.source ?? entry.url})`),
        results.push({ ...m, ok: !0 }));
    } catch (e) {
      if (e?.needsBuild && background) {
        (log(`[mods] ${m.id} ${m.version}: no prebuilt module, building it in the background`),
          background(m),
          results.push({ ...m, ok: !1, deferred: !0 }));
        continue;
      }
      log(`[mods] ${m.id} ${m.version}: build failed: ${(e && e.message) || e}`);
      const back = await updater?.revertFailed(m.id, e);
      if (back !== void 0 && back !== !1) {
        (results.push({ ...m, ok: !1, reverted: !0 }),
          back && !sideIndex.mods[back.id]?.[back.version] && wanted.push(back));
        continue;
      }
      results.push({ ...m, ok: !1, error: String((e && e.message) || e) });
    }
  }
  const bad = results.filter((r) => !r.ok && !r.reverted && !r.deferred && !r.incompatible),
    old = results.filter((r) => r.incompatible),
    label = (r) => (r.version === "*" ? r.name : `${r.name} ${r.version}`);
  return (
    old.length && !bad.length
      ? status?.(
          `${old.map(label).join(", ")} ${old.length > 1 ? "need" : "needs"} a different Geode version than this site runs (${SITE_LOADER_TEXT()}), so ${old.length > 1 ? "they were" : "it was"} skipped. Install an older version from Geode's mod list. The rest of the game starts normally.`,
          !0,
        )
      : bad.length
      ? status?.(
          `${bad.map(label).join(", ")} can't run in the browser yet${builder ? ` (${bad[0].error ?? "build failed"})` : " (in-browser mod building is not available on this site yet)"}. The rest of the game starts normally.`,
          !0,
        )
      : results.length && status?.("", !0),
    results
  );
}
export function createGeodeRuntime({
  log,
  map,
  gameDir = "C:\\GD",
  vfs = null,
  sockBridge = null,
  sideIndex = null,
  modbuild = null,
  onSide = null,
}) {
  const mods = map.modules,
    byName = new Map(mods.map((m) => [m.name.toLowerCase(), m])),
    exe = mods[0],
    geode = byName.get("geode.dll");
  let so = null,
    exp = null;
  const regions = [],
    prot = new Map(),
    snap = new Map(),
    pending = new Map(),
    patched = new Map(),
    handlers = new Map(),
    inited = new Set(),
    warned = new Set();
  let hpBase = 0,
    cxxDebug = null;
  const dv = () => so.dv,
    u8 = () => so.u8,
    hex = (v) => "0x" + (v >>> 0).toString(16),
    q32 = (d, a) => Number(d.getBigUint64(a, !0) & 0xffffffffn),
    once = (k, s) => {
      warned.has(k) || (warned.add(k), log(s));
    },
    readA = (p) => {
      if (!p) return "";
      const m = u8();
      let s = "";
      for (let i = 0; i < 1024 && m[p + i]; i++) s += String.fromCharCode(m[p + i]);
      return s;
    },
    readW = (p) => {
      if (!p) return "";
      const d = dv();
      let s = "";
      for (let i = 0; i < 1024; i++) {
        const c = d.getUint16(p + i * 2, !0);
        if (!c) break;
        s += String.fromCharCode(c);
      }
      return s;
    },
    writeW = (p, s, cap) => {
      const d = dv(),
        n = Math.min(s.length, Math.max(0, cap - 1));
      for (let i = 0; i < n; i++) d.setUint16(p + i * 2, s.charCodeAt(i), !0);
      return (d.setUint16(p + n * 2, 0, !0), n);
    },
    writeA = (p, s, cap) => {
      const m = u8(),
        n = Math.min(s.length, Math.max(0, cap - 1));
      for (let i = 0; i < n; i++) m[p + i] = s.charCodeAt(i) & 255;
      return ((m[p + n] = 0), n);
    },
    base = (s) => s.split(/[\\/]/).pop().toLowerCase(),
    modByName = (s) => {
      if (!s) return null;
      let b = base(s);
      return (b.includes(".") || (b += ".dll"), byName.get(b) ?? null);
    },
    modAt = (va) => mods.find((m) => va >= m.base && va < m.base + m.size) ?? null,
    modByBase = (h) => mods.find((m) => m.base === h) ?? null,
    isGeodeSide = (m) => !!geode && mods.indexOf(m) >= mods.indexOf(geode),
    inCode = (va) => mods.some((m) => m.exec.some(([lo, hi]) => va >= lo && va < hi)),
    regionAt = (va) => regions.find((r) => va >= r.base && va < r.base + r.size) ?? null,
    modPath = (m) => {
      if (m === exe) return gameDir + "\\GeometryDash.exe";
      if (m.name === "geode.dll") return gameDir + "\\Geode.dll";
      const id = m.name.replace(/\.dll$/, "");
      return `${gameDir}\\geode\\unzipped\\${id}\\${m.name}`;
    },
    slotOf = (va) => {
      const d = dv(),
        dir = d.getUint32(PAGE_DIR + ((va >>> 22) & 1023) * 4, !0);
      return dir ? d.getUint32(dir + ((va >>> 2) & 1048575) * 4, !0) : 0;
    },
    setHP = (slot, rec) => {
      (hpBase || (hpBase = exp.c_hp()), dv().setUint32(hpBase + slot * 4, rec >>> 0, !0));
    },
    newRec = (kind, orig, content = 0, pre = 0, post = 0, flags = 0, target = 0) => {
      const r = Number(so.alloc(32)),
        d = dv();
      return (
        [kind, orig, content, pre, post, flags, target, 0].forEach((v, i) => d.setUint32(r + i * 4, v >>> 0, !0)),
        r
      );
    },
    jumpTarget = (a) => {
      const m = u8(),
        d = dv();
      return m[a] === 233
        ? (a + 5 + d.getInt32(a + 1, !0)) >>> 0
        : m[a] === 255 && m[a + 1] === 37
          ? q32(d, a + 6 + d.getInt32(a + 2, !0))
          : (m[a] === 72 && m[a + 1] === 184 && m[a + 10] === 255 && m[a + 11] === 224) ||
              (m[a] === 73 && m[a + 1] === 187 && m[a + 10] === 65 && m[a + 11] === 255 && m[a + 12] === 227)
            ? q32(d, a + 2)
            : m[a] === 104 && m[a + 5] === 195
              ? d.getUint32(a + 1, !0)
              : null;
    },
    handlerRec = (h) => {
      if (handlers.has(h)) return handlers.get(h);
      const m = u8(),
        d = dv(),
        framed = (a) => m[a] === 85 && m[a + 1] === 72 && m[a + 2] === 137 && m[a + 3] === 229;
      if (!framed(h)) return 0;
      for (let o = 8; o < 2048; o++) {
        if (framed(h + o)) return 0;
        if (q32(d, h + o) !== geode.pre || q32(d, h + o + 8) !== geode.post) continue;
        const content = q32(d, h + o + 16),
          orig = q32(d, h + o + 24);
        let swap = 0;
        for (let k = 0; k + 2 < o; k++)
          if (m[h + k] === 72 && m[h + k + 1] === 135 && (m[h + k + 2] === 202 || m[h + k + 2] === 209)) {
            swap = 1;
            break;
          }
        const rec = newRec(1, orig, content, geode.pre, geode.post, swap);
        return (exp.c_jitset(h, rec), handlers.set(h, rec), rec);
      }
      return 0;
    },
    retr = new Map(),
    retrSites = new Map(),
    retrJobs = new Map();
  let retrBuilder = null,
    seeded = null;
  const sameAsSnap = (a) => {
      const o = snap.get(a);
      return !!o && o.every((b, i) => u8()[a + i] === b);
    },
    toast = (text) => {
      try {
        globalThis.postMessage?.({ type: "toast", text });
      } catch {}
    },
    retranslate = async (m, addr, size) => {
      const lib = modbuild ? await modbuild.lib().catch(() => null) : null,
        kitBase = modbuild?.kitBase || lib?.DEFAULT_KIT;
      if (!lib || !kitBase) {
        once(
          "patch:" + addr,
          `[geode] code patch at ${hex(addr)} (+${size}) inside a function: not applied (no mod build kit on this site)`,
        );
        return;
      }
      const image = u8().slice(m.base, m.base + (m.sizeOfImage ?? m.size)),
        rva = lib.functionAt(image, addr - m.base);
      if (rva == null) {
        once("patch:" + addr, `[geode] code patch at ${hex(addr)} (+${size}): no function in .pdata`);
        return;
      }
      const va = m.base + rva;
      (retrSites.has(va) || retrSites.set(va, new Set()), retrSites.get(va).add(addr));
      const job = (retrJobs.get(va) ?? 0) + 1;
      if ((retrJobs.set(va, job), [...retrSites.get(va)].every(sameAsSnap))) {
        const cur = retr.get(va);
        cur &&
          (globalThis.__frameQ ??= []).push(() => {
            retrJobs.get(va) === job &&
              (cur.uninstall(), retr.delete(va), log(`[geode] ${hex(va)}: patch removed, original code back`));
          });
        return;
      }
      const unhook = patched.has(va) && snap.has(va) ? [[va, snap.get(va)]] : [];
      ((seeded ??= sideIndex?.baseUrl
        ? fetch(sideIndex.baseUrl + "retr-seeds.json")
            .then((r) => (r.ok ? r.json() : []))
            .then((l) => lib.seedArt?.(l))
            .catch(() => {})
        : Promise.resolve()),
        await seeded);
      const t0 = performance.now();
      try {
        retrBuilder ??= lib.spawnBuilder();
        let shown = 0;
        const art = await retrBuilder.run("retranslateFn", [va, image, { base: m.base, unhook, kitBase }], (p) => {
          !p?.text ||
            performance.now() - shown < 1e3 ||
            ((shown = performance.now()), toast(`Applying a mod's game patch: ${p.text}`));
        });
        if (retrJobs.get(va) !== job) return;
        (globalThis.__frameQ ??= []).push(() => {
          retrJobs.get(va) === job &&
            (retr.get(va)?.uninstall(),
            retr.set(va, lib.installRetranslated({ exp, so, slotOf }, art)),
            log(
              `[geode] patch at ${hex(addr)}: ${hex(va)} translated again (${art.cached ? "cached" : Math.round(performance.now() - t0) + " ms"})`,
            ),
            shown && toast(""));
        });
      } catch (e) {
        (log(`[geode] patch at ${hex(addr)}: translating ${hex(va)} again failed: ${(e && e.message) || e}`),
          toast(""));
      }
    },
    analyze = (addr, size) => {
      if (inCode(addr)) {
        const slot = slotOf(addr);
        if (!slot) {
          const m = modAt(addr);
          m && !m.side
            ? retranslate(m, addr, size)
            : once(
                "patch:" + addr,
                `[geode] code patch at ${hex(addr)} (+${size}) inside a function: not applied (ahead-of-time code)`,
              );
          return;
        }
        const sr = sideRowAt(addr);
        if (sr && sr.side.abi < 2) {
          once(
            "shook:" + addr,
            `[side] hook on ${sideRva(sr, addr)} ignored (artifact ABI ${sr.side.abi} has no hook prologue)`,
          );
          return;
        }
        const orig = snap.get(addr);
        if (orig && orig.every((b, i) => u8()[addr + i] === b)) {
          (setHP(slot, retr.get(addr)?.rec ?? 0), patched.delete(addr));
          return;
        }
        const t = jumpTarget(addr);
        if (t === null) {
          once("fpatch:" + addr, `[geode] unrecognized patch at function ${hex(addr)}`);
          return;
        }
        const hr = handlerRec(t),
          rec = hr || newRec(2, addr, 0, 0, 0, 0, t);
        (setHP(slot, rec), patched.set(addr, { target: t, rec, handler: !!hr }));
        return;
      }
      regionAt(addr) && handlerRec(addr);
    },
    wrapperRec = (v) => {
      const m = u8(),
        d = dv();
      if (!(m[v] === 85 && m[v + 1] === 72 && m[v + 2] === 137 && m[v + 3] === 229)) return 0;
      let o = 4,
        swap = 0;
      if (m[v + o] === 72 && m[v + o + 1] === 129 && m[v + o + 2] === 236) o += 7;
      else if (m[v + o] === 72 && m[v + o + 1] === 131 && m[v + o + 2] === 236) o += 4;
      else return 0;
      for (
        m[v + o] === 72 &&
        m[v + o + 1] === 135 &&
        (m[v + o + 2] === 209 || m[v + o + 2] === 202) &&
        ((swap = 1), (o += 3));
        ;
      ) {
        const ld =
            m[v + o] === 72 && m[v + o + 1] === 139 ? (m[v + o + 2] === 69 ? 4 : m[v + o + 2] === 133 ? 7 : 0) : 0,
          p = v + o + ld,
          st =
            ld && m[p] === 72 && m[p + 1] === 137 && m[p + 3] === 36
              ? m[p + 2] === 68
                ? 5
                : m[p + 2] === 132
                  ? 8
                  : 0
              : 0;
        if (!st) break;
        o += ld + st;
      }
      let target;
      if (m[v + o] === 232) target = (v + o + 5 + d.getInt32(v + o + 1, !0)) >>> 0;
      else if (m[v + o] === 255 && m[v + o + 1] === 21) target = q32(d, v + o + 6 + d.getInt32(v + o + 2, !0));
      else return 0;
      const rec = newRec(2, v, 0, 0, 0, swap, target);
      return (exp.c_jitset(v, rec), rec);
    },
    jitmiss = (v) => {
      const pr = jsProcRec.get(v);
      if (pr) return ((pr.rec ||= newRec(4, v, 0, 0, 0, 0, pr.id)), exp.c_jitset(v, pr.rec), pr.rec);
      const wr = regionAt(v) ? wrapperRec(v) : 0;
      if (wr) return wr;
      const hr = handlerRec(v);
      if (hr) return hr;
      const r = regionAt(v);
      if (r)
        for (let o = 0; o < 64; o++) {
          const t = jumpTarget(v + o);
          if (t !== null) {
            for (const [s] of patched)
              if (t > s && t - s <= 32) {
                const rec = newRec(3, s);
                return (exp.c_jitset(v, rec), rec);
              }
          }
        }
      const sr = r ? null : sideRowAt(v);
      if (sr) return (once("smiss:" + v, `[side] miss ${sideRva(sr, v)}`), 0);
      const from =
        !r && !modAt(v)
          ? " from " +
            String(new Error().stack)
              .split(
                `
`,
              )
              .slice(2, 9)
              .map((s) =>
                s
                  .trim()
                  .replace(/^at /, "")
                  .replace(/ \(.*$/, ""),
              )
              .join(" < ")
          : "";
      return (
        once(
          "miss:" + v,
          `[geode] call to unknown non-translated code ${hex(v)}${r ? " (allocated region)" : ""}${from}`,
        ),
        0
      );
    },
    callGuest = (fp, ...a) => so.callGuest(BigInt(fp), ...a.map((x) => BigInt(x))),
    jsfns = [],
    jsProcs = new Map(),
    jsProcRec = new Map(),
    jsProc = (name, fn) => {
      const id = jsfns.push(fn) - 1,
        va = 1056964608 + id * 16;
      return (jsProcs.set(name, va), jsProcRec.set(va, { id, rec: 0 }), va);
    },
    replaceFn = (va, fn) => {
      const slot = slotOf(va);
      if (!slot) return (log(`[geode] cannot replace ${hex(va)}: not a translated function`), !1);
      const id = jsfns.push(fn) - 1;
      return (setHP(slot, newRec(4, va, 0, 0, 0, 0, id)), !0);
    },
    wrapFn = (va, fn) => {
      const slot = slotOf(va);
      if (!slot) return !1;
      hpBase || (hpBase = exp.c_hp());
      const prev = dv().getUint32(hpBase + slot * 4, !0),
        id =
          jsfns.push((a, b, c, d, f0, f1, f2) => {
            const rsp = so.rspGlobal.value,
              mine = dv().getUint32(hpBase + slot * 4, !0);
            return fn(
              [a, b, c, d],
              (x = [a, b, c, d], fl = null) => {
                const ints = [0, 1, 2, 3].map((k) => BigInt.asUintN(64, BigInt(x[k] ?? 0))),
                  fls = [0, 1, 2].map((k) => BigInt.asUintN(64, BigInt((fl ?? [f0, f1, f2])[k] ?? 0)));
                setHP(slot, prev);
                try {
                  return exp.callfn_at?.length >= 9
                    ? BigInt.asUintN(64, exp.callfn_at(BigInt(va), rsp, ...ints, ...fls)[0])
                    : fl || !exp.callfn_at
                      ? BigInt.asUintN(64, exp.callfn(BigInt(va), ...ints, ...fls)[0])
                      : BigInt.asUintN(64, exp.callfn_at(BigInt(va), rsp, ...ints)[0]);
                } finally {
                  setHP(slot, mine);
                }
              },
              (i) => q32(dv(), Number(rsp) + 8 + 8 * i),
              [f0, f1, f2],
            );
          }) - 1;
      return (setHP(slot, newRec(4, va, 0, 0, 0, 0, id)), () => setHP(slot, prev));
    },
    eclipseRecorderFix = (row) => {
      const elog = (m) => (log(m), console.info(m)),
        B = row.base,
        hexAt = (va, n) => Array.from(u8().subarray(va, va + n), (x) => x.toString(16).padStart(2, "0")).join(""),
        SIG =
          "5541574156415541545657534881ec68010000488dac248000000048c785e0000000feffffff4889ce48c745b000000000b920000000e815273500488945a848";
      if (hexAt(B + 0x62130, 64) !== SIG) return elog(`[eclrec] eclipse ${row.side?.version ?? "?"}: recorder layout unknown, not patched`);
      const FF = {
        init: [0x5e7940, "5657534883ec204c89c74889d64889cbb990000000e85a6d"],
        write: [0x5e79d0, "564883ec304889d6488b09410f10000f294424204c8d4424"],
        stop: [0x5e79c0, "488b09e9682b0000cccccccccccccccc564883ec304889d6"],
        dtor: [0x5e7a70, "488b094885c9740aba90000000e9826c0300c3cccccccccc"],
        mix: [0x5e3140, "5541574156415541545657534881ece8010000488dac2480"],
        fsi: [0x5f7620, "48895c241855565741544155415641574881ec4002000048"],
      };
      let ff = null,
        ffBad = !1;
      const ffm = () => {
          if (ff || ffBad) return ff;
          const m = side?.rows.find((r) => r.side.id === "eclipse.ffmpeg-api");
          if (!m) return null;
          const o = {};
          for (const [k, [rva, sig]] of Object.entries(FF)) {
            if (hexAt(m.base + rva, sig.length / 2) !== sig)
              return ((ffBad = !0), elog(`[eclrec] ffmpeg-api ${m.side.version}: export ${k} differs, recorder fix off`), null);
            o[k] = m.base + rva;
          }
          return ((ff = o), x264Fix(m), ff);
        },
        x264Fix = (m) => {
          const X = {
            detect: [0x13908c0, "40554155488d6c24b14881ec980000000f57c0488d45034c"],
            def: [0xf19950, "40534883ec2033d241b800040000488bd9e8aa4ac500e855"],
            chk8: [0x1393a19, "e8a2ceffffa80475304c8d0507bd190133d2488bcfe8ed21"],
            chk10: [0x13a14b9, "e802f4feffa80475304c8d0567e2180133d2488bcfe84d47"],
            ncpu: [0x171a380, "48895c2418574883ec30488d0def12df0048c74424400000"],
            val8: [0x13939e0, "89542410574881ec000100004883b90002000000488bf975"],
            val10: [0x13a1480, "89542410574881ec100100004883b90002000000488bf975"],
            preset: [0xf1dd30, "48895c2408574883ec20488bfa488bd9488bcf488d54244041b80a000000"],
            ultrafast: [0x244de70, "756c74726166617374"],
          };
          for (const [k, [rva, sig]] of Object.entries(X))
            if (hexAt(m.base + rva, sig.length / 2) !== sig) return elog(`[eclrec] x264 ${k} differs, cpu fix off`);
          const a = wrapFn(m.base + X.detect[0], () => 4n),
            b =
              a &&
              wrapFn(m.base + X.def[0], (args, orig) => {
                const r = orig();
                return (dv().setUint32(Number(BigInt.asUintN(32, BigInt(args[0]))), 0, !0), r);
              });
          if (!b) return (a && a(), elog(`[eclrec] x264 cpu fix not installed`));
          const c = wrapFn(m.base + X.ncpu[0], () => 1n),
            noTrellis = (args, orig) => {
              const h = Number(BigInt.asUintN(32, BigInt(args[0])));
              if (h) {
                const d = dv();
                (d.setInt32(h + 0x258, 0, !0), d.setBigUint64(h + 0x2d4, 0n, !0), d.setInt32(h + 0x18, 0, !0), d.setInt32(h + 0x74, 0, !0), d.setInt32(h + 0x390, 0, !0));
              }
              return orig();
            },
            t = [X.val8, X.val10].map(([rva]) => wrapFn(m.base + rva, noTrellis)).every(Boolean),
            u = wrapFn(m.base + X.preset[0], (args, orig) => orig([args[0], BigInt(m.base + X.ultrafast[0]), args[2], args[3]]));
          elog(`[eclrec] x264 set to plain C code paths${c ? ", one encoder thread" : ""}${t ? ", trellis off, zero-latency tune" : ""}${u ? ", ultrafast preset" : ""}`);
        },
        dec = new TextDecoder(),
        rd = (a) => Number(dv().getBigUint64(a, !0)),
        wr = (a, v) => dv().setBigUint64(a, BigInt(v), !0),
        alloc = (n) => {
          const p = Number(so.alloc(n));
          return (u8().fill(0, p, p + n), p);
        },
        isErr = (r) => u8()[r + 32] === 1,
        stdStr = (p) => {
          const n = Math.min(rd(p + 16), 4096),
            s = rd(p + 24) >= 16 ? rd(p) : p;
          return dec.decode(u8().slice(s, s + n));
        },
        mkStr = (t) => {
          const b = new TextEncoder().encode(t),
            o = alloc(32),
            s = b.length >= 16 ? alloc(b.length + 1) : o;
          return (u8().set(b, s), s !== o && wr(o, s), wr(o + 16, b.length), wr(o + 24, Math.max(15, b.length)), o);
        },
        wstr = (p) => {
          const n = Math.min(rd(p + 16), 4096),
            s = rd(p + 24) >= 8 ? rd(p) : p,
            d = dv();
          let r = "";
          for (let i = 0; i < n; i++) r += String.fromCharCode(d.getUint16(s + i * 2, !0));
          return r;
        },
        mkWstr = (t) => {
          const o = alloc(32),
            s = t.length >= 8 ? alloc(t.length * 2 + 2) : o,
            d = dv();
          for (let i = 0; i < t.length; i++) d.setUint16(s + i * 2, t.charCodeAt(i), !0);
          return (s !== o && wr(o, s), wr(o + 16, t.length), wr(o + 24, Math.max(7, t.length)), o);
        },
        wtxt = (o) => (rd(o + 24) > 7 ? rd(o) : o),
        state = new Map(),
        recording = (self) => (u8()[self + 0x88] & 1) === 1,
        notify = (self, strp) => {
          const p = rd(self + 0xc8);
          if (p) callGuest(rd(p), self + 0xc8, strp);
        },
        imp = (name, ...a) => {
          const f = so.importProxy?.["kernel32.dll!" + name];
          if (!f) return 0;
          const r = f(...a.map((x) => BigInt(x)));
          return Number(BigInt.asUintN(32, BigInt((Array.isArray(r) ? r[0] : r) ?? 0)));
        },
        offer = (path) => {
          const key = vfs?.overlayKey?.(path),
            bytes = key ? vfs.fileOverlay?.get(key) : null,
            name = path.split(/[\\/]/).pop() || "recording.mp4";
          if (!bytes?.length) return elog(`[eclrec] ${path}: not found in the file overlay, no download offered`);
          (elog(`[eclrec] ${name}: ${bytes.length} bytes -> browser`),
            globalThis.__gdPageCall?.("download", { name, bytes: bytes.slice() }, -1));
        },
        finish = (self, s, f) => {
          const lk = globalThis.__gdCapLock;
          (state.delete(self), s.t0 && wr(self + 0xc0, Math.round((performance.now() - s.t0) * 1e6)));
          globalThis.__gdCapLock === lk && delete globalThis.__gdCapLock;
          lk && elog(`[eclrec] audio blocks made in lockstep: ${lk.made}`);
          (callGuest(f.stop, s.rec), callGuest(B + 0x61720), callGuest(B + 0x61990, B + 0x5a87d8));
          const vb = rd(B + 0x5a87e8),
            ve = rd(B + 0x5a87f0),
            out = wstr(self + 0x68),
            cut = Math.max(out.lastIndexOf("\\"), out.lastIndexOf("/")),
            tmp = (cut >= 0 ? out.slice(0, cut) + "\\" : "") + "music.mp4",
            tp = mkWstr(tmp);
          (wr(s.span, vb), wr(s.span + 8, Math.max(0, ve - vb) >>> 2));
          elog(`[eclrec] stopped after ${s.frames} frames, ${(Math.max(0, ve - vb) >>> 2)} audio samples; muxing ${out}`);
          const uf = wrapFn(f.fsi, (args, orig) => {
            const c = Number(BigInt.asUintN(32, BigInt(args[0]))), r = orig(), du = c ? dv().getBigInt64(c + 0x68, !0) : 0n;
            if (c && du <= 0n && s.frames) {
              const fix = BigInt(Math.round((s.frames / (s.fps || 60)) * 1e6));
              (dv().setBigInt64(c + 0x68, fix, !0), elog(`[eclrec] video length unknown to the probe, using ${fix} us from the frame count`));
            }
            return r;
          });
          (callGuest(f.mix, s.res, self + 0x68, s.span, tp), uf && uf(), vb && wr(B + 0x5a87f0, vb), callGuest(f.dtor, s.rec));
          if (isErr(s.res)) {
            elog(`[eclrec] audio mix failed: ${stdStr(s.res)}`);
            return (notify(self, s.res), offer(out), 0n);
          }
          const op = mkWstr(out);
          imp("DeleteFileW", wtxt(op));
          if (!imp("MoveFileExW", wtxt(tp), wtxt(op), 1)) {
            const code = imp("GetLastError"),
              kt = vfs?.overlayKey?.(tmp),
              ko = vfs?.overlayKey?.(out),
              mb = kt && ko ? vfs.fileOverlay?.get(kt) : null;
            if (!mb?.length) {
              elog(`[eclrec] rename ${tmp} -> ${out} failed (error ${code})`);
              return (notify(self, mkStr("Rename failed")), offer(tmp), 0n);
            }
            (vfs.fileOverlay.set(ko, mb), imp("DeleteFileW", wtxt(tp)), vfs.fileOverlay.delete(kt), elog(`[eclrec] rename failed (error ${code}), copied the mixed file over the video instead`));
          }
          return (offer(out), 0n);
        };
      const undo = wrapFn(B + 0x62130, (args, orig) => {
        const T = so.threadApi,
          f = ffm();
        if (!f || !T?.inThread?.())
          return (elog(`[eclrec] recorder thread left to Eclipse (${f ? "not in a cooperative thread" : "ffmpeg-api not usable"})`), orig());
        const self = Number(BigInt.asUintN(32, BigInt(args[0]))),
          flag = self + 0x8c,
          d = dv(),
          park = () => {
            throw (T.sleepFor(1e9, flag >>> 0), T.YIELD);
          };
        let s = state.get(self);
        try {
          if (!s) {
            ((s = { rec: alloc(16), res: alloc(48), span: alloc(16), t0: 0, frames: 0 }), state.set(self, s));
            globalThis.__gdCapLock = { due: 0, made: 0 };
            ((globalThis.__gdConLog = !0), elog(`[eclrec] recorder thread started (memory ${(so.memLen ?? 0) >>> 20} MB)`), callGuest(f.init, s.rec, s.res, self));
            
            if (isErr(s.res)) {
              (elog(`[eclrec] ffmpeg init failed: ${stdStr(s.res)}`), state.delete(self), delete globalThis.__gdCapLock);
              (callGuest(B + 0x63780, self), notify(self, s.res));
              return (d.setInt32(flag, 0, !0), T.wake(flag >>> 0), 0n);
            }
            const fw = d.getUint32(self + 0x58, !0), fh = d.getUint32(self + 0x5c, !0), fr = d.getUint32(self + 0x60, !0);
            s.fps = fr >= 1 && fr <= 1000 ? fr : 60;
            elog(`[eclrec] settings ${fw}x${fh} @ ${fr} fps, audio locked to ${s.fps} fps`);
            ((s.t0 = performance.now()), d.setInt32(flag, 0, !0), T.wake(flag >>> 0), park());
          }
          if (d.getInt32(flag, !0) === 0) park();
          if (!recording(self)) return finish(self, s, f);
          (wr(s.span, rd(self + 0x90)), wr(s.span + 8, rd(self + 0x98) - rd(self + 0x90)));
          callGuest(f.write, s.rec, s.res, s.span);
          
          if (isErr(s.res)) {
            (elog(`[eclrec] writeFrame failed at frame ${s.frames}: ${stdStr(s.res)} (heap 0x${(so.heapPtr ?? 0).toString(16)}, memory ${(so.memLen ?? 0) >>> 20} MB)`), notify(self, s.res));
            return (callGuest(B + 0x63780, self), finish(self, s, f));
          }
          globalThis.__gdCapLock && (globalThis.__gdCapLock.due += 1 / s.fps);
          if ((++s.frames % 300 === 0 && elog(`[eclrec] ${s.frames} frames (heap 0x${(so.heapPtr ?? 0).toString(16)})`), !recording(self))) return finish(self, s, f);
          (dv().setInt32(flag, 0, !0), T.wake(flag >>> 0), park());
        } catch (err) {
          if (err === T.YIELD) throw err;
          
          (state.delete(self), delete globalThis.__gdCapLock, elog(`[eclrec] recorder thread failed: ${(err && err.message) || err} ${String(err?.stack ?? "").split(/\n/).slice(1, 9).map((l) => l.trim().replace(/^at /, "").replace(/\(.*\//, "(")).join(" | ")}`));
          try {
            recording(self) && callGuest(B + 0x63780, self);
          } catch {}
          return 0n;
        }
      });
      return (elog(undo ? `[eclrec] eclipse ${row.side?.version ?? ""} recorder thread hooked` : `[eclrec] recorder thread is not a translated function, not patched`), undo);
    },
    setupTls = (m) => {
      const d = dv();
      let arr = Number(d.getBigUint64(4184, !0));
      arr || ((arr = Number(so.alloc(1024))), d.setBigUint64(4184, BigInt(arr), !0));
      let idx = 0;
      for (; idx < 128 && d.getBigUint64(arr + idx * 8, !0) !== 0n;) idx++;
      const blk = Number(so.alloc(m.tls.size + m.tls.zf + 16)),
        mm = u8();
      (mm.set(mm.subarray(m.tls.tpl, m.tls.tpl + m.tls.size), blk),
        mm.fill(0, blk + m.tls.size, blk + m.tls.size + m.tls.zf),
        d.setBigUint64(arr + idx * 8, BigInt(blk), !0),
        d.setUint32(m.tls.idx, idx, !0),
        so.threadApi?.addTls({ idx, tpl: m.tls.tpl, size: m.tls.size, zf: m.tls.zf }),
        log(`[geode] ${m.name}: TLS index ${idx}, block ${hex(blk)} (${m.tls.size} bytes)`));
    },
    initModule = (m) => {
      if (inited.has(m.name)) return !0;
      inited.add(m.name);
      for (const d of m.imports ?? []) {
        const dm = byName.get(d);
        dm && dm !== m && isGeodeSide(dm) && initModule(dm);
      }
      m.tls && setupTls(m);
      for (const cb of m.tls?.callbacks ?? []) callGuest(cb, m.base, 1, 0);
      if (!m.entry) return !0;
      if (!m.entryTranslated) return (log(`[geode] ${m.name}: entry point not translated`), !1);
      const t0 = performance.now(),
        r = Number(callGuest(m.entry, m.base, 1, 0) & 0xffffffffn);
      return (
        log(`[geode] ${m.name}: DllMain(PROCESS_ATTACH) = ${r} in ${(performance.now() - t0).toFixed(0)} ms`),
        r !== 0
      );
    },
    sideAbis = () =>
      typeof exp.hook_run == "function" && typeof exp.c_hbyp_addr == "function"
        ? typeof exp.c_eharg == "function"
          ? [1, 2, 3]
          : [1, 2]
        : [1],
    PROC_TABLE = 687865856,
    side = sideIndex?.mods
      ? {
          index: sideIndex,
          rows: [],
          failed: new Set(),
          loading: new Set(),
          leaves: new Map(),
          modules: new Map(),
          metas: new Map(),
          pre: new Map(),
          done: new Set(),
          fns: null,
          bind: null,
          used: 0,
        }
      : null,
    sideRowAt = (va) => side?.rows.find((r) => va >= r.base && va < r.base + r.size) ?? null,
    sideRva = (r, va) => `${r.side.id}+0x${(va - r.base).toString(16)}`;
  let tokMap = null,
    tokCount = 0;
  const tokens = () => {
      if (tokMap || ((tokMap = new Map()), typeof exp.c_impnames != "function")) return tokMap;
      const p = exp.c_impnames() >>> 0,
        n = exp.c_impnames_len() >>> 0,
        names = new TextDecoder()
          .decode(u8().slice(p, p + n))
          .split(
            `
`,
          )
          .filter(Boolean);
      return (
        (tokCount = names.length),
        names.forEach((k, i) => {
          tokMap.has(k) || tokMap.set(k, i + 1);
        }),
        tokMap
      );
    },
    mainFns = () => {
      if (side.fns) return side.fns;
      if (typeof exp.c_fns == "function")
        side.fns = { ok: !0, addr: exp.c_fns() >>> 0, tbl: exp.c_tbl() >>> 0, free: exp.c_used() >>> 0 };
      else {
        const w = new Uint32Array(exp.m.buffer, 65011712, 524288);
        tokens();
        const nimp = tokCount,
          L = exp.__indirect_function_table.length,
          entry = slotOf(exe.entry),
          runs = [],
          hits = [];
        for (let i = 0; i < w.length;) {
          const v = w[i];
          let j = i + 1;
          if (v) for (; j < w.length && w[j] === v;) j++;
          (v && j - i >= 1024 && runs.push([j, v]), (i = j));
        }
        for (const [re, v] of runs)
          for (const tbl of [1 << 17, 65536, 1 << 18, 1 << 19]) {
            const a = re - tbl;
            if (a < 0 || w[a] !== v) continue;
            const seen = new Set();
            let ok = nimp > 0;
            for (let k = 1; k <= nimp && ok; k++) {
              const x = w[a + k];
              ((x === v || x >= L || seen.has(x)) && (ok = !1), seen.add(x));
            }
            if (!ok) continue;
            let last = tbl - 1;
            for (; last > 0 && w[a + last] === v;) last--;
            entry > nimp &&
              entry <= last &&
              w[a + entry] !== v &&
              hits.push({ ok: !0, addr: 65011712 + a * 4, tbl, free: last + 1, trap: v });
          }
        side.fns =
          hits.length === 1
            ? hits[0]
            : { ok: !1, why: `${hits.length} dispatch-array candidates in ${runs.length} runs` };
      }
      const f = side.fns;
      return (
        (side.used = f.free ?? 0),
        log(
          f.ok
            ? `[side] mainFns: FNS @${hex(f.addr)} TBL ${f.tbl} free ${f.free}..${f.tbl - 1}`
            : `[side] mainFns: ${f.why}: side modules refused`,
        ),
        f
      );
    },
    aliasKeys = (dll, name) => {
      const out = [];
      if (/^(api-ms-win-core-|api-ms-win-eventing-|ext-ms-win-|kernelbase\.dll)/.test(dll))
        (/^api-ms-win-core-com/.test(dll) && out.push("ole32.dll!" + name, "combase.dll!" + name),
          /^api-ms-win-core-(registry|security|eventing)/.test(dll) && out.push("advapi32.dll!" + name),
          out.push("kernel32.dll!" + name, "ntdll.dll!" + name));
      else if (dll === "wsock32.dll") out.push("ws2_32.dll!" + name);
      else if (dll === "combase.dll") out.push("ole32.dll!" + name);
      else if (dll === "ntdll.dll") out.push("kernel32.dll!" + name);
      else if (/^api-ms-win-crt-/.test(dll) || dll === "ucrtbase.dll") {
        for (const d of [
          "runtime",
          "stdio",
          "string",
          "math",
          "convert",
          "heap",
          "time",
          "locale",
          "filesystem",
          "environment",
          "utility",
        ])
          out.push(`api-ms-win-crt-${d}-l1-1-0.dll!${name}`);
        out.push("ucrtbase.dll!" + name, "vcruntime140.dll!" + name);
      }
      return out.filter((k) => k !== dll + "!" + name);
    },
    failValue = (dll, name) =>
      (/^(ole32|combase|oleaut32|propsys|d3d\d+|dxgi|d2d1|dwrite|dcomp|dwmapi|uxtheme|shcore|windowscodecs|mfplat|mfreadwrite|mf)\.dll$|^api-ms-win-core-(com|winrt)/.test(
        dll,
      ) &&
        !(dll === "oleaut32.dll" && name.startsWith("#")) &&
        !/^(Sys(Alloc|ReAlloc|String|Free)|CoTaskMem(Alloc|Realloc)|CoGetCurrentProcess|Variant(Init|TimeTo)|SafeArray(Create|GetDim|GetElemsize)|Ole(Duplicate|Create.*Data)|DragQuery|CoTaskMemFree|Get|Is|Ro(Originate|Transform))/.test(
          name,
        )) ||
      (dll === "shell32.dll" &&
        /^SH(Get|Create|Open|Parse|Bind|Load|Assoc)|^SHCreateItem/.test(name) &&
        !/^SHGet(FileInfo|SpecialFolderPath|PathFromIDList)|^SHCreateDirectory/.test(name))
        ? 0x80004001n
        : (dll === "ntdll.dll" && /^(Nt|Zw)/.test(name)) || (dll === "bcrypt.dll" && /^BCrypt/.test(name))
          ? 0xc0000002n
          : dll === "advapi32.dll" && /^Reg/.test(name)
            ? 120n
            : (dll === "ws2_32.dll" || dll === "wsock32.dll") &&
                !/^(inet_ntop|inet_ntoa|gethost|getserv|getproto|WSACreateEvent|#(51|52|53|54|55|56|12))$/.test(name)
              ? 0xffffffffffffffffn
              : /^api-ms-win-crt-|^ucrtbase\.dll$/.test(dll) && /_s$/.test(name)
                ? 22n
                : 0n,
    mainBindings = () => {
      if (side.bind) return side.bind;
      tokens();
      const bind = new Map(),
        d = dv(),
        nimp = BigInt(tokCount),
        bound = (v) => (v > 0n && v <= nimp) || (v >= 0x4000000n && v < 0x100000000n);
      for (const r of mods) {
        if (r.side || u8()[r.base] !== 77) continue;
        const b = r.base,
          irva = d.getUint32(b + d.getUint32(b + 60, !0) + 24 + 112 + 8, !0);
        if (irva)
          for (let e = b + irva; ; e += 20) {
            const oft = d.getUint32(e, !0),
              nameRva = d.getUint32(e + 12, !0),
              ft = d.getUint32(e + 16, !0);
            if (!nameRva && !ft) break;
            const dll = readA(b + nameRva).toLowerCase(),
              walk = oft || ft;
            for (let i = 0; i < 65536; i++) {
              const th = d.getBigUint64(b + walk + i * 8, !0);
              if (!th) break;
              const name = th >> 63n ? "#" + (th & 0xffffn) : readA(b + Number(th & 0x7fffffffn) + 2),
                v = d.getBigUint64(b + ft + i * 8, !0),
                k = dll + "!" + name;
              bound(v) && !bind.has(k) && bind.set(k, v);
            }
          }
      }
      return (log(`[side] main IAT mirror: ${bind.size} bound imports`), (side.bind = bind));
    };
  let vfsApi = null;
  const installedVersion = (id) => {
      try {
        const b = vfsApi?.read(`${gameDir}\\geode\\unzipped\\${id}\\mod.json`);
        if (b) return JSON.parse(new TextDecoder().decode(b)).version ?? null;
      } catch {}
      return null;
    },
    syncGet = (url, bin) => {
      const x = new XMLHttpRequest();
      if ((x.open("GET", url, !1), bin && (x.responseType = "arraybuffer"), x.send(), x.status !== 200))
        throw new Error(`HTTP ${x.status} ${url}`);
      return bin ? new Uint8Array(x.response) : x.responseText;
    },
    sideKey = (id, ver) => id + "@" + ver,
    sideMeta = (id, ver, e) => {
      const k = sideKey(id, ver);
      return (
        side.metas.has(k) ||
          side.metas.set(k, JSON.parse(syncGet(new URL(e.url, side.index.baseUrl).href + "mod.json", !1))),
        side.metas.get(k)
      );
    },
    sidePick = (id) => {
      const vers = side.index.mods[id],
        ver = installedVersion(id) ?? (Object.keys(vers).length === 1 ? Object.keys(vers)[0] : null),
        v = ver ? (vers[ver] ?? vers["*"] ?? null) : (vers["*"] ?? null),
        ok = sideAbis(),
        e = v
          ? ((v.byAbi ? Object.values(v.byAbi) : [v])
              .filter((x) => ok.includes(x.abi))
              .sort((a, b) => b.abi - a.abi)[0] ?? null)
          : null;
      return { ver, e, have: Object.keys(vers), abis: v ? (v.byAbi ? Object.keys(v.byAbi) : [String(v.abi)]) : [] };
    },
    sidePrecompile = () => {
      for (const id of Object.keys(side.index.mods)) {
        const { ver, e } = sidePick(id);
        if (!e || e.module) continue;
        const url = new URL(e.url, side.index.baseUrl).href,
          k = sideKey(id, ver);
        fetch(url + "mod.json")
          .then((r) => r.json())
          .then(async (meta) => {
            side.metas.has(k) || side.metas.set(k, meta);
            const mod =
              meta.parts.length === 1
                ? await WebAssembly.compileStreaming(fetch(url + meta.parts[0]))
                : await WebAssembly.compile(
                    new Uint8Array(
                      await new Blob(
                        await Promise.all(meta.parts.map((p) => fetch(url + p).then((r) => r.blob()))),
                      ).arrayBuffer(),
                    ),
                  );
            side.modules.has(k) || side.modules.set(k, mod);
          })
          .catch((err) => log(`[side] ${id} ${ver} precompile failed: ${(err && err.message) || err}`));
      }
    };
  let booted = !1;
  const prefetched = new Set(),
    sidePrefetch = async () => {
      const PK = vfs?.pack?.PACK;
      for (let i2 = 0; i2 < 200 && PK && !PK.files; i2++) await new Promise((r) => setTimeout(r, 50));
      for (let i2 = 0; i2 < 200 && !self.__gdSavesIn; i2++) await new Promise((r) => setTimeout(r, 50));
      let installed = null;
      if (PK?.files) {
        installed = new Set();
        for (const k of PK.files.keys()) {
          const m = /[\\/]geode[\\/]mods[\\/]([^\\/]+)\.geode$/i.exec(k);
          m && installed.add(m[1].toLowerCase());
        }
        const mpre = modsPrefix(vfs.overlayKey);
        for (const k of vfs.fileOverlay?.keys?.() ?? []) {
          const r = String(k),
            m = r.startsWith(mpre) ? /^([^/]+)\.geode$/.exec(r.slice(mpre.length)) : null;
          m && installed.add(m[1]);
        }
        try {
          for (const sp of ["c:/gd/geometrydash/geode/mods/geode.loader/saved.json", mpre + "geode.loader/saved.json"]) {
            const sb = vfs.fileOverlay?.get?.(sp);
            if (!sb) continue;
            const sv = JSON.parse(new TextDecoder().decode(sb)),
              off = [];
            for (const [k, v] of Object.entries(sv))
              v === !1 && k.startsWith("should-load-") && installed.delete(k.slice(12).toLowerCase()) && off.push(k.slice(12));
            off.length && log(`[side] skipping ${off.length} disabled mod(s): ${off.join(", ")}`);
          }
        } catch {}
      }
      const jobs = [];
      for (const [id, vers] of Object.entries(side.index.mods)) {
        if (installed && !installed.has(id.toLowerCase())) continue;
        const ver = installedVersion(id) ?? (Object.keys(vers).length === 1 ? Object.keys(vers)[0] : null),
          v = ver ? (vers[ver] ?? vers["*"] ?? null) : (vers["*"] ?? null);
        if (v)
          for (const e of v.byAbi ? Object.values(v.byAbi) : [v]) {
            if (!e || e.module || e.meta || !e.url) continue;
            const url = new URL(e.url, side.index.baseUrl).href;
            prefetched.has(url) ||
              (prefetched.add(url),
              jobs.push(async () => {
                const meta = await (await fetch(url + "mod.json")).json();
                side.pre.set(url, { meta });
                const parts = await Promise.all(
                  meta.parts.map((p) =>
                    fetch(url + p).then((r) => {
                      if (!r.ok) throw new Error("HTTP " + r.status);
                      return r.arrayBuffer();
                    }),
                  ),
                );
                if (side.done.has(url)) return;
                const bytes = new Uint8Array(parts.reduce((a, b) => a + b.byteLength, 0));
                let o = 0;
                for (const b of parts) (bytes.set(new Uint8Array(b), o), (o += b.byteLength));
                const mod = booted ? null : await WebAssembly.compile(bytes);
                side.done.has(url) || side.pre.set(url, mod ? { meta, mod } : { meta, bytes });
              }));
          }
      }
      let i = 0,
        left = jobs.length;
      return new Promise((done) => {
        if (!left) {
          done();
          return;
        }
        const next = () => {
          const j = jobs[i++];
          j &&
            j()
              .catch(() => {})
              .finally(() => {
                (--left === 0 && done(), next());
              });
        };
        for (let n = 0; n < 6; n++) next();
      });
    },
    sideLoad = (id) => {
      if (side.failed.has(id)) return ((so.lastError = 126), 0n);
      if (side.loading.has(id)) return (log(`[side] ${id}: dependency cycle`), (so.lastError = 1114), 0n);
      const refuse = (code, why) => (
          side.failed.add(id),
          log(`[side] ${id}: ${why}`),
          (so.lastError = code),
          onSide?.(id, ver, !1, why),
          0n
        ),
        { ver, e, have, abis } = sidePick(id);
      if (!e)
        return refuse(
          126,
          abis.length
            ? `${ver}: artifact ABI ${abis.join(",")} needs a main with ABI ${sideAbis().join(",")} support`
            : `no artifact for installed version ${ver ?? "?"} (artifacts: ${have.join(", ")})`,
        );
      const F = mainFns();
      if (!F.ok) return refuse(126, `${ver}: ${F.why}`);
      side.loading.add(id);
      try {
        const url = new URL(e.url, side.index.baseUrl).href,
          k = sideKey(id, ver),
          t0 = performance.now(),
          got = side.pre.get(url);
        (side.pre.delete(url), side.done.add(url));
        const pre = side.modules.has(k) || !!e.module || !!got?.mod;
        let meta,
          mod = side.modules.get(k) ?? e.module ?? got?.mod ?? null;
        try {
          if (((meta = e.meta ?? got?.meta ?? sideMeta(id, ver, e)), !mod)) {
            let bytes = got?.bytes;
            if (!bytes) {
              const parts = meta.parts.map((p) => syncGet(url + p, !0));
              bytes = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
              let o = 0;
              for (const p of parts) (bytes.set(p, o), (o += p.length));
            }
            mod = new WebAssembly.Module(bytes);
          }
        } catch (err) {
          return refuse(126, `${ver}: fetch/compile failed: ${(err && err.message) || err}`);
        }
        log(
          `[side] ${id} ${ver} ${pre ? "precompiled" : "fetched"} ${(meta.bytes / 1048576).toFixed(2)} MB (${meta.nFns} fns) in ${(performance.now() - t0).toFixed(0)} ms`,
        );
        const { base: base2, resEnd, dataBase, imageTop } = meta,
          n = meta.nFns,
          bad = (
            side.index.zones ?? [
              [809500672, 1056964608],
              [1073741824, 1879048192],
            ]
          ).some(([lo, hi]) => base2 >= lo && resEnd <= hi)
            ? base2 < 1073741824 && resEnd > 1056964608
              ? "overlaps the jsProc band"
              : side.rows.some((r) => base2 < r.side.resEnd && resEnd > r.base)
                ? "overlaps a loaded side module"
                : (so.skipHi ?? 0) < resEnd
                  ? `heap skip ends at ${hex(so.skipHi ?? 0)}`
                  : side.used + n > F.tbl
                    ? `needs ${n} slots, ${F.tbl - side.used} free`
                    : null
            : "outside the side zones";
        if (bad) return refuse(1114, `reservation ${hex(base2)}..${hex(resEnd)} refused: ${bad}`);
        const need = Math.max(meta.initialMemory ?? 0, resEnd);
        (exp.m.buffer.byteLength < need &&
          (exp.m.grow(Math.ceil((need - exp.m.buffer.byteLength) / 65536)), so.memGen++),
          u8().fill(0, base2, resEnd));
        let inst;
        const shared = WebAssembly.Module.imports(mod).some((i) => i.module === "env" && i.name === "__stack_pointer");
        try {
          inst = new WebAssembly.Instance(mod, {
            env: {
              memory: exp.m,
              c_dispatch: exp.c_dispatch,
              ...(meta.abi >= 2 ? { hook_run: exp.hook_run } : {}),
              ...(shared ? { __stack_pointer: exp.__stack_pointer } : {}),
              ...(exp.__wasm_setjmp
                ? {
                    __c_longjmp: so.ehTag,
                    __wasm_setjmp: exp.__wasm_setjmp,
                    __wasm_setjmp_test: exp.__wasm_setjmp_test,
                    __wasm_longjmp: exp.__wasm_longjmp,
                    eh_cont: exp.eh_cont,
                    eh_rax: exp.eh_rax,
                    eh_fpnote: exp.eh_fpnote,
                  }
                : {}),
            },
            e: { polytrap: so.importProxy.polytrap },
          });
        } catch (err) {
          return refuse(1114, `${ver}: instantiate failed: ${(err && err.message) || err}`);
        }
        const x = inst.exports,
          sp0 = x.__stack_pointer.value >>> 0,
          vasP = x.side_vas() >>> 0,
          fnsP = x.side_fns() >>> 0,
          U = new Uint32Array(exp.m.buffer);
        let why =
          x.side_abi() !== meta.abi
            ? `ABI ${x.side_abi()} != ${meta.abi}`
            : x.side_n() !== n
              ? `side_n ${x.side_n()} != ${n}`
              : !shared && !(sp0 > dataBase && sp0 <= resEnd)
                ? `stack ${hex(sp0)} outside (${hex(dataBase)}, ${hex(resEnd)}]`
                : null;
        for (let i = 0; i < n && !why; i++) {
          const va = U[(vasP >>> 2) + i];
          (va < base2 || va >= base2 + imageTop || (i && va <= U[(vasP >>> 2) + i - 1])) &&
            (why = `function VA ${hex(va)} (#${i}) invalid`);
        }
        if (why) return refuse(1114, `${ver}: validation failed: ${why}`);
        log(`[side] ${id}: instantiate ok, ${shared ? "shared C stack" : "sp " + hex(sp0)}`);
        const S0 = side.used;
        ((side.used += n),
          meta.abi >= 2 &&
            (dv().setBigUint64(x.side_hps() >>> 0, BigInt((exp.c_hp() >>> 0) + 4 * S0), !0),
            dv().setBigUint64(x.side_hbypa() >>> 0, BigInt(exp.c_hbyp_addr() >>> 0), !0)));
        const bind = mainBindings(),
          toks = tokens(),
          cnt = { mirror: 0, export: 0, token: 0, js: 0, unresolved: 0 },
          unresolved = [];
        for (const [iatRva, dll, name, glew] of meta.imports) {
          const key = dll + "!" + name;
          let v = bind.get(key),
            how = "mirror";
          if (v === void 0) {
            let r = byName.get(dll);
            const depId = dll.replace(/\.dll$/, "");
            (!r && side.index.mods[depId] && (sideLoad(depId), (r = byName.get(dll))),
              r && r.exports[name] !== void 0 && ((v = BigInt(r.exports[name])), (how = "export")));
          }
          if (v === void 0) {
            const t = glew ? toks.get("opengl32.dll!gl" + name.slice(6)) : toks.get(key);
            t && ((v = BigInt(glew ? PROC_TABLE + 8 * t : t)), (how = "token"));
          }
          const cellOf = (va) => {
              const c = Number(so.alloc(8));
              return (dv().setBigUint64(c, BigInt(va), !0), BigInt(c));
            },
            shimKey = glew ? "opengl32.dll!gl" + name.slice(6) : key;
          if (v === void 0 && so.hasShim(shimKey)) {
            const f = so.importProxy[shimKey],
              va = jsProc(key, (...a) => f(...a));
            ((v = glew ? cellOf(va) : BigInt(va)), (how = "js"));
          }
          if (v === void 0 && !glew)
            for (const ak of aliasKeys(dll, name)) {
              const mv = bind.get(ak);
              if (mv !== void 0) {
                ((v = mv), (how = "mirror"));
                break;
              }
              if (so.hasShim(ak)) {
                const f = so.importProxy[ak];
                ((v = BigInt(jsProc(key, (...a) => f(...a)))), (how = "js"));
                break;
              }
            }
          if (v === void 0 && !glew && /^\?.*@@[0-4][A-Z]/.test(name)) {
            const c = Number(so.alloc(64));
            (u8().fill(0, c, c + 64), (v = BigInt(c)), (how = "unresolved"), unresolved.push(key + " (data)"));
          }
          if (v === void 0) {
            const r = failValue(dll, name),
              va = jsProc(
                key,
                () => (
                  once(
                    "sideun:" + key,
                    `[side] unresolved import ${id}: ${key} called (returns 0x${r.toString(16)}, last error 120)`,
                  ),
                  (so.lastError = 120),
                  r
                ),
              );
            ((v = glew ? cellOf(va) : BigInt(va)), (how = "unresolved"), unresolved.push(key));
          }
          (cnt[how]++, dv().setBigUint64(base2 + iatRva, v, !0));
        }
        log(
          `[side] ${id}: IAT ${meta.imports.length} bound (mirror ${cnt.mirror}, export ${cnt.export}, token ${cnt.token}, js ${cnt.js}, unresolved ${cnt.unresolved})${unresolved.length ? ": " + unresolved.join(" ") : ""}`,
        );
        const table = exp.__indirect_function_table,
          st = x.__indirect_function_table,
          T0 = table.grow(n);
        let W = new Uint32Array(exp.m.buffer);
        for (let i = 0; i < n; i++)
          (table.set(T0 + i, st.get(W[(fnsP >>> 2) + i])), (W[(F.addr >>> 2) + S0 + i] = T0 + i));
        log(`[side] ${id}: slots ${S0}..${S0 + n - 1}, table ${T0}..${T0 + n - 1}`);
        for (let i = 0; i < n; i++) {
          const va = W[(vasP >>> 2) + i],
            di = (va >>> 22) & 1023;
          let leaf = side.leaves.get(di);
          (leaf ||
            ((leaf = Number(so.alloc(4194304))),
            u8().fill(0, leaf, leaf + 4194304),
            (W = new Uint32Array(exp.m.buffer)),
            (W[(PAGE_DIR >>> 2) + di] = leaf),
            side.leaves.set(di, leaf),
            log(`[side] leaf for superpage ${hex(di << 22)} allocated at ${hex(leaf)}`)),
            (W[(leaf >>> 2) + ((va >>> 2) & 1048575)] = S0 + i));
        }
        shared || (so.cStacks?.push(x.__stack_pointer), so.cStackTops?.push(sp0));
        const row = {
          name: meta.name ?? `${id}.dll`,
          base: base2,
          size: imageTop,
          sizeOfImage: meta.sizeOfImage,
          origBase: "0x180000000",
          entry: meta.entry,
          entryTranslated: meta.entryTranslated,
          exec: meta.exec,
          tls: meta.tls,
          exports: meta.exports,
          imports: meta.importDlls,
          side: {
            id,
            version: ver,
            abi: meta.abi,
            S0,
            n,
            T0,
            resEnd,
            dataBase,
            sp: x.__stack_pointer,
            sp0,
            shared,
            inst,
          },
        };
        (mods.push(row), byName.set(row.name.toLowerCase(), row), side.rows.push(row));
        let ok = !1;
        try {
          ok = initModule(row);
        } catch (err) {
          log(`[side] ${id}: init threw ${(err && err.message) || err}`);
        }
        if (ok && id === "eclipse.eclipse-menu")
          try {
            eclipseRecorderFix(row);
          } catch (err) {
            log(`[eclrec] install failed: ${(err && err.message) || err}`);
          }
        return ok ? (onSide?.(id, ver, !0), BigInt(base2)) : refuse(1114, `DllMain failed (slots ${S0}.. stay used)`);
      } finally {
        side.loading.delete(id);
      }
    },
    loadLib = (name, old, args) => {
      const m = modByName(name);
      if (!m) {
        const sid = side && /[\\/]/.test(name) ? base(name).replace(/\.dll$/, "") : null;
        return sid && side.index.mods[sid]
          ? sideLoad(sid)
          : /[\\/]/.test(name)
            ? ((so.lastError = 126), log(`[geode] LoadLibrary(${name}): not translated into this build`), 0n)
            : old
              ? old(...args)
              : 0n;
      }
      return isGeodeSide(m) && !initModule(m) ? ((so.lastError = 1114), 0n) : BigInt(m.base);
    },
    installFileDialogs = (sh) => {
      const OLE = "ole32.dll!",
        d8 = () => dv(),
        S_OK = 0n,
        E_NOINTERFACE = 0x80004002n,
        E_NOTIMPL = 0x80004001n,
        E_UNEXPECTED = 0x8000ffffn,
        CANCELLED = 0x800704c7n,
        guid = (p) => {
          const d = d8(),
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
        CLSID_OPEN = "dc1c5a9c-e88a-4dde-a5a1-60f82a20aef7",
        CLSID_SAVE = "c0b4e2f3-ba21-4773-8dba-335ec946eb8b",
        IUNK = "00000000-0000-0000-c000-000000000046",
        DLG_IIDS = new Set([
          IUNK,
          "b4db1657-70d7-485e-8e3e-6fcb5a5c1802",
          "42f85136-db7e-439c-85f1-e4075d135fc8",
          "d57c7288-d4ad-4768-be02-9d969532d960",
          "84bccd23-5fde-4cdb-aea4-af64b83d78ab",
        ]),
        ITEM_IIDS = new Set([IUNK, "43826d1e-e718-42ee-bc55-a1e261c37bfe", "7e9fb0d3-919f-4307-ab2e-9b1860310c93"]),
        ARR_IIDS = new Set([IUNK, "b63ea76d-1f85-456f-a19c-48159efa858b"]),
        objs = new Map(),
        N = (x) => Number(BigInt.asUintN(32, BigInt(x))),
        out = (pp, v) => {
          N(pp) && d8().setBigUint64(N(pp), BigInt(v), !0);
        },
        taskStr = (s) => {
          const p = Number(so.alloc(s.length * 2 + 2));
          return (writeW(p, s, s.length + 1), p);
        },
        newObj = (vt, st) => {
          const p = Number(so.alloc(16));
          return (d8().setBigUint64(p, BigInt(vt), !0), (st.ref = 1), objs.set(p, st), p);
        },
        vtable = (name, fns) => {
          let t = 0;
          return () => (
            t ||
              ((t = Number(so.alloc(fns.length * 8))),
              fns.forEach((f, i) => d8().setBigUint64(t + i * 8, BigInt(jsProc(`${name}#${i}`, f)), !0))),
            t
          );
        },
        unk = (iids) => [
          (self, riid, pp) => {
            const st = objs.get(N(self));
            return st && iids.has(guid(N(riid))) ? (st.ref++, out(pp, self), S_OK) : (out(pp, 0), E_NOINTERFACE);
          },
          (self) => {
            const st = objs.get(N(self));
            return st ? BigInt(++st.ref) : 1n;
          },
          (self) => {
            const st = objs.get(N(self));
            return st ? (--st.ref > 0 ? BigInt(st.ref) : (objs.delete(N(self)), so.releaseBlock?.(N(self)), 0n)) : 0n;
          },
        ],
        isDir = (p) => !!vfsApi?.stat(p)?.dir,
        itemVt = vtable("IShellItem", [
          ...unk(ITEM_IIDS),
          () => E_NOTIMPL,
          () => E_NOTIMPL,
          (self, sigdn, pp) => {
            const st = objs.get(N(self));
            if (!st) return E_UNEXPECTED;
            const s = N(sigdn) === 0 ? st.path.split("\\").pop() : st.path;
            return (out(pp, taskStr(s)), S_OK);
          },
          (self, mask, pAttr) => {
            const st = objs.get(N(self)),
              m = N(mask),
              have = 1077936128 | (st && isDir(st.path) ? 536870912 : 4194304);
            return (N(pAttr) && d8().setUint32(N(pAttr), m & have, !0), (m & have) === m ? S_OK : 1n);
          },
          (self, other, hint, pOrder) => (
            N(pOrder) && d8().setInt32(N(pOrder), objs.get(N(self))?.path === objs.get(N(other))?.path ? 0 : 1, !0),
            objs.get(N(self))?.path === objs.get(N(other))?.path ? S_OK : 1n
          ),
        ]),
        newItem = (path) => newObj(itemVt(), { kind: "item", path }),
        arrVt = vtable("IShellItemArray", [
          ...unk(ARR_IIDS),
          () => E_NOTIMPL,
          () => E_NOTIMPL,
          () => E_NOTIMPL,
          () => E_NOTIMPL,
          (self, pn) => {
            const st = objs.get(N(self));
            return (N(pn) && d8().setUint32(N(pn), st?.paths.length ?? 0, !0), S_OK);
          },
          (self, i, pp) => {
            const st = objs.get(N(self)),
              p = st?.paths[N(i)];
            return p === void 0 ? (out(pp, 0), 0x80070057n) : (out(pp, newItem(p)), S_OK);
          },
          () => E_NOTIMPL,
        ]),
        dlg = (self) => objs.get(N(self)),
        pick = (st) => {
          const mode = st.save ? "save" : st.opts & 32 ? "folder" : st.opts & 512 ? "multi" : "open",
            req = { mode, filters: st.filters, name: st.fileName ?? "", title: st.title ?? "", ext: st.ext ?? "" },
            r = typeof globalThis.__gdPageCall == "function" ? globalThis.__gdPageCall("pick", req, 0) : null;
          if (!r?.ok) return (log(`[filedlg] ${mode}: cancelled`), CANCELLED);
          if (st.save) {
            const path = `${gameDir}\\saved\\${String(r.name).replace(/[\\/:*?"<>|]/g, "_")}`;
            return (watchSave(path, r.id, r.name), (st.results = [path]), log(`[filedlg] save -> ${path}`), S_OK);
          }
          const paths = [];
          let total = 0;
          for (const f of r.files ?? []) {
            const rel = String(f.rel || f.name)
                .split(/[\\/]+/)
                .filter((x) => x && x !== "." && x !== "..")
                .map((x) => x.replace(/[:*?"<>|]/g, "_"))
                .join("\\"),
              path = `${gameDir}\\picked\\${rel}`;
            let bytes;
            try {
              bytes = syncGet(f.url, !0);
            } catch (err) {
              log(`[filedlg] ${f.name}: ${err.message}`);
              continue;
            }
            const code = vfsApi.write(path, bytes);
            if (code) {
              log(`[filedlg] ${path}: write failed (${code})`);
              continue;
            }
            ((total += bytes.length), paths.push(path));
          }
          return (
            mode === "folder"
              ? (st.results = [`${gameDir}\\picked\\${String(r.folder || "folder").replace(/[\\/:*?"<>|]/g, "_")}`])
              : (st.results = paths),
            log(`[filedlg] ${mode}: ${paths.length} file(s), ${total} bytes -> ${st.results.join(", ")}`),
            st.results.length ? S_OK : CANCELLED
          );
        },
        saveWatch = new Map();
      let saveHooked = !1;
      const watchSave = (path, id, name) => {
          if ((saveWatch.set(vfs.overlayKey(path), { id, name }), saveHooked || !vfs.FileIO)) return;
          saveHooked = !0;
          const F = vfs.FileIO,
            prev = F.onPersist;
          F.onPersist = (key, bytes) => {
            const w = saveWatch.get(key);
            if (!w) return prev?.(key, bytes);
            (log(`[filedlg] saved ${w.name} (${bytes.length} bytes) -> browser`),
              globalThis.__gdPageCall?.("savefile", { id: w.id, name: w.name, bytes: bytes.slice() }, -1));
          };
        },
        dlgVt = vtable("IFileDialog", [
          ...unk(DLG_IIDS),
          (self) => {
            const st = dlg(self);
            return st ? pick(st) : E_UNEXPECTED;
          },
          (self, n, specs) => {
            const st = dlg(self);
            if (!st) return E_UNEXPECTED;
            st.filters = [];
            for (let i = 0; i < N(n); i++) {
              const a = N(specs) + i * 16;
              st.filters.push({ name: readW(q32(d8(), a)), spec: readW(q32(d8(), a + 8)) });
            }
            return S_OK;
          },
          () => S_OK,
          (self, p) => (N(p) && d8().setUint32(N(p), 1, !0), S_OK),
          (self, sink, pc) => (N(pc) && d8().setUint32(N(pc), 1, !0), S_OK),
          () => S_OK,
          (self, f) => {
            const st = dlg(self);
            return (st && (st.opts = N(f)), S_OK);
          },
          (self, p) => {
            const st = dlg(self);
            return (N(p) && d8().setUint32(N(p), st?.opts ?? 0, !0), S_OK);
          },
          () => S_OK,
          () => S_OK,
          (self, pp) => (out(pp, newItem(`${gameDir}\\picked`)), S_OK),
          (self, pp) => (out(pp, 0), E_NOTIMPL),
          (self, name) => {
            const st = dlg(self);
            return (st && (st.fileName = readW(N(name))), S_OK);
          },
          (self, pp) => {
            const st = dlg(self);
            return (out(pp, taskStr(st?.fileName ?? "")), S_OK);
          },
          (self, t) => {
            const st = dlg(self);
            return (st && (st.title = readW(N(t))), S_OK);
          },
          () => S_OK,
          () => S_OK,
          (self, pp) => {
            const st = dlg(self);
            return st?.results?.length ? (out(pp, newItem(st.results[0])), S_OK) : (out(pp, 0), E_UNEXPECTED);
          },
          () => S_OK,
          (self, ext) => {
            const st = dlg(self);
            return (st && (st.ext = readW(N(ext))), S_OK);
          },
          () => S_OK,
          () => S_OK,
          () => S_OK,
          () => S_OK,
          (self, pp) => {
            const st = dlg(self);
            return st?.save
              ? S_OK
              : st?.results?.length
                ? (out(pp, newObj(arrVt(), { kind: "arr", paths: st.results })), S_OK)
                : (out(pp, 0), E_UNEXPECTED);
          },
          (self, pp) => (dlg(self)?.save ? S_OK : (out(pp, 0), E_NOTIMPL)),
          () => S_OK,
          (self, pp) => (out(pp, 0), E_NOTIMPL),
          () => S_OK,
        ]),
        prevCreate = sh[OLE + "CoCreateInstance"];
      ((sh[OLE + "CoCreateInstance"] = (clsid, outer, ctx, iid) => {
        const pp = Number(so.stackArg(4)),
          c = clsid ? guid(Number(clsid)) : "";
        if (c === CLSID_OPEN || c === CLSID_SAVE) {
          if (!DLG_IIDS.has(guid(Number(iid)))) return (out(pp, 0), E_NOINTERFACE);
          const save = c === CLSID_SAVE;
          return (out(pp, newObj(dlgVt(), { kind: "dlg", save, opts: save ? 2058 : 6152, filters: [] })), S_OK);
        }
        return prevCreate ? prevCreate(clsid, outer, ctx, iid) : (out(pp, 0), 0x80040154n);
      }),
        (sh["shell32.dll!SHCreateItemFromParsingName"] = (p, bc, iid, pp) => {
          const path = readW(Number(p));
          return !path || !ITEM_IIDS.has(guid(Number(iid)))
            ? (out(pp, 0), path ? E_NOINTERFACE : 0x80070057n)
            : (out(pp, newItem(path)), S_OK);
        }));
      let dlgErr = 0;
      const multiStr = (p, wide) => {
          const list = [],
            d = d8(),
            m = u8();
          let a = p;
          for (let k = 0; p && k < 128; k++) {
            let s = "";
            for (let i = 0; i < 4096; i++) {
              const c = wide ? d.getUint16(a, !0) : m[a];
              if (((a += wide ? 2 : 1), !c)) break;
              s += String.fromCharCode(c);
            }
            if (!s) break;
            list.push(s);
          }
          return list;
        },
        putStr = (p, s, wide) => {
          const d = d8(),
            m = u8();
          for (let i = 0; i < s.length; i++) wide ? d.setUint16(p + i * 2, s.charCodeAt(i), !0) : (m[p + i] = s.charCodeAt(i) & 255);
          wide ? d.setUint16(p + s.length * 2, 0, !0) : (m[p + s.length] = 0);
        },
        ofn = (wide, save) => (pOfn) => {
          const a = N(pOfn),
            d = d8(),
            rd = wide ? readW : readA;
          if (!a || d.getUint32(a, !0) < 136) return ((dlgErr = 1), 0n);
          const pairs = multiStr(q32(d, a + 24), wide),
            filters = [];
          for (let i = 0; i + 1 < pairs.length; i += 2) filters.push({ name: pairs[i], spec: pairs[i + 1] });
          const fileP = q32(d, a + 48),
            max = d.getUint32(a + 56, !0),
            flags = d.getUint32(a + 96, !0),
            defExt = rd(q32(d, a + 104)),
            st = {
              save,
              opts: flags & 512,
              filters,
              fileName: fileP ? rd(fileP).split(/[\\/]/).pop() : "",
              title: rd(q32(d, a + 88)),
              ext: defExt,
            };
          save && defExt && st.fileName && !/\.[^\\.]+$/.test(st.fileName) && (st.fileName += "." + defExt);
          if (((dlgErr = 0), pick(st) !== S_OK || !st.results?.length)) return 0n;
          const res = st.results;
          let text, off, ext, tail;
          if (res.length > 1) {
            const parts = res.map((r) => r.split("\\")),
              dirParts = [];
            for (let i = 0; i < parts[0].length - 1 && parts.every((x) => x.length - 1 > i && x[i] === parts[0][i]); i++)
              dirParts.push(parts[0][i]);
            const dir = dirParts.join("\\"),
              names = parts.map((x) => x.slice(dirParts.length).join("\\"));
            ((text = [dir, ...names].join("\0") + "\0"), (off = dir.length + 1), (ext = 0), (tail = names[0]));
          } else {
            text = res[0];
            const b = text.lastIndexOf("\\") + 1,
              dot = text.lastIndexOf(".");
            ((off = b), (ext = dot >= b ? dot + 1 : text.length), (tail = text.slice(b)));
          }
          if (!fileP || text.length + 1 > max)
            return (
              fileP && max >= 1 && d.setUint16(fileP, Math.min(65535, text.length + 1), !0),
              (dlgErr = 12291),
              log(`[filedlg] buffer too small (${max} < ${text.length + 1})`),
              0n
            );
          putStr(fileP, text, wide);
          (d.setUint16(a + 100, Math.min(65535, off), !0), d.setUint16(a + 102, Math.min(65535, ext), !0));
          const titleP = q32(d, a + 64),
            titleMax = d.getUint32(a + 72, !0);
          titleP && titleMax > tail.length && putStr(titleP, tail, wide);
          return 1n;
        };
      ((sh["comdlg32.dll!GetOpenFileNameW"] = ofn(!0, !1)),
        (sh["comdlg32.dll!GetOpenFileNameA"] = ofn(!1, !1)),
        (sh["comdlg32.dll!GetSaveFileNameW"] = ofn(!0, !0)),
        (sh["comdlg32.dll!GetSaveFileNameA"] = ofn(!1, !0)),
        (sh["comdlg32.dll!CommDlgExtendedError"] = () => BigInt(dlgErr)));
    },
    onImports = (sh, shimObj) => {
      so = shimObj;
      const old = {},
        keep = (k) => (old[k] = sh[k]),
        K = "kernel32.dll!";
      for (const k of [
        "GetModuleHandleA",
        "GetModuleHandleW",
        "GetModuleHandleExA",
        "GetModuleHandleExW",
        "LoadLibraryA",
        "LoadLibraryW",
        "LoadLibraryExA",
        "LoadLibraryExW",
        "GetProcAddress",
        "GetModuleFileNameA",
        "GetModuleFileNameW",
        "VirtualProtect",
        "VirtualQuery",
        "VirtualAlloc",
        "VirtualFree",
        "FreeLibrary",
      ])
        keep(K + k);
      ((sh[K + "GetModuleHandleW"] = (n) => {
        if (!n) return BigInt(exe.base);
        const m = modByName(readW(n));
        return m ? BigInt(m.base) : old[K + "GetModuleHandleW"](n);
      }),
        (sh[K + "GetModuleHandleA"] = (n) => {
          if (!n) return BigInt(exe.base);
          const m = modByName(readA(n));
          return m ? BigInt(m.base) : old[K + "GetModuleHandleA"](n);
        }));
      const handleEx = (wide) => (flags, n, out) => {
        let m = null;
        return (
          flags & 4 ? (m = modAt(Number(n) >>> 0)) : (m = n ? modByName(wide ? readW(n) : readA(n)) : exe),
          m ? (out && dv().setBigUint64(out, BigInt(m.base), !0), 1n) : (out && dv().setBigUint64(out, 0n, !0), 0n)
        );
      };
      ((sh[K + "GetModuleHandleExW"] = handleEx(!0)),
        (sh[K + "GetModuleHandleExA"] = handleEx(!1)),
        (sh[K + "LoadLibraryW"] = (n) => loadLib(readW(n), old[K + "LoadLibraryW"], [n])),
        (sh[K + "LoadLibraryA"] = (n) => loadLib(readA(n), old[K + "LoadLibraryA"], [n])),
        (sh[K + "LoadLibraryExW"] = (n, f, fl) =>
          loadLib(readW(n), old[K + "LoadLibraryExW"] ?? old[K + "LoadLibraryW"], [n, f, fl])),
        (sh[K + "LoadLibraryExA"] = (n, f, fl) =>
          loadLib(readA(n), old[K + "LoadLibraryExA"] ?? old[K + "LoadLibraryA"], [n, f, fl])),
        (sh[K + "FreeLibrary"] = () => 1n),
        (sh[K + "GetProcAddress"] = (h, n) => {
          if (Number(n) >= 65536) {
            const nm2 = readA(Number(n)),
              jp = jsProcs.get(nm2);
            if (jp) return (once("gpa-js:" + nm2, `[geode] GetProcAddress(${nm2}) -> JS`), BigInt(jp));
          }
          const m = modByBase(Number(h) >>> 0);
          if (m) {
            const nm2 = Number(n) < 65536 ? "#" + Number(n) : readA(Number(n)),
              va = m.exports[nm2];
            if (va)
              return (
                m.side && once("gpa-side:" + m.name + nm2, `[side] GetProcAddress(${m.name}, ${nm2}) = ${hex(va)}`),
                BigInt(va)
              );
            if (m !== exe)
              return (once("gpa:" + m.name + nm2, `[geode] GetProcAddress(${m.name}, ${nm2}) not found`), 0n);
          }
          const r = old[K + "GetProcAddress"](h, n);
          if (r || Number(n) < 65536) return r;
          const nm = readA(Number(n)),
            key = shimByName(nm);
          if (!key) return 0n;
          const f = so.importProxy[key];
          return (
            once("gpa-shim:" + key, `[geode] GetProcAddress(${nm}) -> shim ${key}`),
            BigInt(jsProc(nm, (...a) => f(...a)))
          );
        }));
      let shimNames = null;
      const SYS_ORDER = [
          "kernel32.dll",
          "kernelbase.dll",
          "ntdll.dll",
          "user32.dll",
          "advapi32.dll",
          "gdi32.dll",
          "shell32.dll",
          "ole32.dll",
          "combase.dll",
          "oleaut32.dll",
          "ws2_32.dll",
          "bcrypt.dll",
          "crypt32.dll",
          "dwmapi.dll",
          "shcore.dll",
          "winmm.dll",
          "dbghelp.dll",
          "psapi.dll",
          "iphlpapi.dll",
          "xinput1_4.dll",
          "dinput8.dll",
          "opengl32.dll",
        ],
        shimByName = (nm) => {
          if (!nm) return null;
          if (!shimNames) {
            shimNames = new Map();
            const keys = Object.keys(sh).filter((k) => k.includes("!") && typeof sh[k] == "function"),
              rank = (k) => {
                const i = SYS_ORDER.indexOf(k.slice(0, k.indexOf("!")));
                return i < 0 ? 99 : i;
              };
            keys.sort((a, b) => rank(a) - rank(b));
            for (const k of keys) {
              const s = k.slice(k.indexOf("!") + 1);
              !shimNames.has(s) && rank(k) < 99 && shimNames.set(s, k);
            }
          }
          return shimNames.get(nm) ?? null;
        },
        fileName = (wide) => (h, buf, len) => {
          const m = h ? modByBase(Number(h) >>> 0) : exe;
          if (!m || m === exe) return old[K + (wide ? "GetModuleFileNameW" : "GetModuleFileNameA")](h, buf, len);
          const p = modPath(m);
          return BigInt(wide ? writeW(Number(buf), p, Number(len)) : writeA(Number(buf), p, Number(len)));
        };
      ((sh[K + "GetModuleFileNameW"] = fileName(!0)), (sh[K + "GetModuleFileNameA"] = fileName(!1)));
      {
        let vt = 0,
          ref = 0;
        const S_OK = 0n,
          E_NOTIMPL = 0x80004001n,
          DIERR_DEVICENOTREG = 0x80040154n,
          DI_NOTATTACHED = 1n,
          table = () => {
            if (vt) return vt;
            const fns = [
              (self, riid, pp) => (Number(pp) && dv().setBigUint64(Number(pp), BigInt(self), !0), ref++, S_OK),
              () => BigInt(++ref),
              () => BigInt(ref > 0 ? --ref : 0),
              (self, guid, pp) => (Number(pp) && dv().setBigUint64(Number(pp), 0n, !0), DIERR_DEVICENOTREG),
              () => S_OK,
              () => DI_NOTATTACHED,
              () => S_OK,
              () => S_OK,
              () => DIERR_DEVICENOTREG,
              () => S_OK,
              () => E_NOTIMPL,
            ];
            return (
              (vt = Number(so.alloc(fns.length * 8))),
              fns.forEach((f, i) => dv().setBigUint64(vt + i * 8, BigInt(jsProc(`IDirectInput8#${i}`, f)), !0)),
              vt
            );
          };
        sh["dinput8.dll!DirectInput8Create"] = (h, ver, iid, out) => {
          if (!Number(out)) return 0x80070057n;
          const p = Number(so.alloc(16));
          return (
            dv().setBigUint64(p, BigInt(table()), !0),
            ref++,
            dv().setBigUint64(Number(out), BigInt(p), !0),
            S_OK
          );
        };
      }
      {
        const U = "user32.dll!",
          hooks = [];
        let nextHook = 8323072;
        const setHook = (id, fn) => {
          if (!Number(fn)) return ((so.lastError = 1427), 0n);
          const h = nextHook;
          return ((nextHook += 4), hooks.unshift({ h, id: Number(id) | 0, fn }), BigInt(h));
        };
        ((sh[U + "SetWindowsHookExW"] = (id, fn) => setHook(id, fn)),
          (sh[U + "SetWindowsHookExA"] = (id, fn) => setHook(id, fn)),
          (sh[U + "UnhookWindowsHookEx"] = (h) => {
            const i = hooks.findIndex((x) => x.h === Number(h) >>> 0);
            return i < 0 ? ((so.lastError = 1404), 0n) : (hooks.splice(i, 1), 1n);
          }));
        const callFrom = (type, i, code, wp, lp) => {
          const hk = hooks.filter((x) => x.id === type)[i];
          return hk ? BigInt.asUintN(64, callGuest(hk.fn, BigInt(code), BigInt(wp), BigInt(lp))) : 0n;
        };
        sh[U + "CallNextHookEx"] = (hhk, code, wp, lp) => {
          const me = hooks.find((x) => x.h === Number(hhk) >>> 0);
          if (!me) return 0n;
          const list = hooks.filter((x) => x.id === me.id);
          return callFrom(me.id, list.indexOf(me) + 1, Number(code) | 0, wp, lp);
        };
        const disp = sh[U + "DispatchMessageW"];
        typeof disp == "function" &&
          (sh[U + "DispatchMessageW"] = (p) => {
            if (hooks.length && Number(p)) {
              const d = dv(),
                a = Number(p),
                msg = d.getUint32(a + 8, !0),
                wp = d.getBigUint64(a + 16, !0),
                lp = d.getBigUint64(a + 24, !0),
                kb = msg >= 256 && msg <= 261,
                ms = msg >= 512 && msg <= 526,
                s = kb || ms ? Number(so.alloc(32)) : 0;
              let eat = 0n;
              if (
                (kb &&
                  hooks.some((x) => x.id === 13) &&
                  (u8().fill(0, s, s + 32),
                  d.setUint32(s, Number(wp) & 255, !0),
                  d.setUint32(s + 4, (Number(lp) >>> 16) & 255, !0),
                  d.setUint32(s + 8, ((Number(lp) >>> 24) & 1) | (msg & 1 ? 128 : 0), !0),
                  d.setUint32(s + 12, performance.now() >>> 0, !0),
                  (eat = callFrom(13, 0, 0, msg, s))),
                !eat && kb && hooks.some((x) => x.id === 2) && (eat = callFrom(2, 0, 0, wp, lp)),
                !eat &&
                  ms &&
                  hooks.some((x) => x.id === 14) &&
                  (u8().fill(0, s, s + 32),
                  d.setInt32(s, Number(lp) & 65535, !0),
                  d.setInt32(s + 4, (Number(lp) >>> 16) & 65535, !0),
                  d.setUint32(s + 8, msg === 522 ? (Number(wp) >>> 16) << 16 : 0, !0),
                  d.setUint32(s + 16, performance.now() >>> 0, !0),
                  (eat = callFrom(14, 0, 0, msg, s))),
                s && so.releaseBlock?.(s),
                eat)
              )
                return 0n;
            }
            return disp(p);
          });
      }
      {
        const rsrcOf = (h) => {
            const b = Number(h) ? Number(h) >>> 0 : exe.base,
              d = dv();
            if (u8()[b] !== 77 || u8()[b + 1] !== 90) return null;
            const pe = b + d.getUint32(b + 60, !0),
              rva = d.getUint32(pe + 24 + 112 + 16, !0);
            return rva ? { b, root: b + rva } : null;
          },
          key = (p, wide) => {
            const v = Number(BigInt.asUintN(64, BigInt(p)));
            if (v <= 65535) return v;
            const s = wide ? readW(v) : readA(v);
            return s.startsWith("#") ? Number(s.slice(1)) : s.toUpperCase();
          },
          find = (r, dir, k) => {
            const d = dv(),
              n = d.getUint16(dir + 12, !0) + d.getUint16(dir + 14, !0);
            for (let i = 0; i < n; i++) {
              const e = dir + 16 + i * 8,
                nm = d.getUint32(e, !0),
                off = d.getUint32(e + 4, !0);
              let match;
              if (k === null) match = !0;
              else if (nm & 2147483648) {
                if (typeof k != "string") continue;
                const sp = r.root + (nm & 2147483647),
                  len = d.getUint16(sp, !0);
                let s = "";
                for (let j = 0; j < len; j++) s += String.fromCharCode(d.getUint16(sp + 2 + j * 2, !0));
                match = s.toUpperCase() === k;
              } else match = typeof k == "number" && nm === k;
              if (match) return { sub: (off & 2147483648) !== 0, at: r.root + (off & 2147483647) };
            }
            return null;
          },
          findRes = (h, type, name, lang) => {
            const r = rsrcOf(h);
            if (!r) return ((so.lastError = 1812), 0n);
            const t = find(r, r.root, type);
            if (!t?.sub) return ((so.lastError = 1813), 0n);
            const n = find(r, t.at, name);
            if (!n?.sub) return ((so.lastError = 1814), 0n);
            const l = (lang ? find(r, n.at, lang) : null) ?? find(r, n.at, null);
            return !l || l.sub ? ((so.lastError = 1815), 0n) : BigInt(l.at);
          };
        ((sh[K + "FindResourceW"] = (h, name, type) => findRes(h, key(type, !0), key(name, !0), 0)),
          (sh[K + "FindResourceA"] = (h, name, type) => findRes(h, key(type, !1), key(name, !1), 0)),
          (sh[K + "FindResourceExW"] = (h, type, name, lang) =>
            findRes(h, key(type, !0), key(name, !0), Number(lang) & 65535)),
          (sh[K + "FindResourceExA"] = (h, type, name, lang) =>
            findRes(h, key(type, !1), key(name, !1), Number(lang) & 65535)),
          (sh[K + "LoadResource"] = (h, res) => {
            const r = rsrcOf(h);
            return !r || !res ? ((so.lastError = 6), 0n) : BigInt(r.b + dv().getUint32(Number(res), !0));
          }),
          (sh[K + "LockResource"] = (g) => BigInt(g)),
          (sh[K + "SizeofResource"] = (h, res) =>
            res ? BigInt(dv().getUint32(Number(res) + 4, !0)) : ((so.lastError = 6), 0n)),
          (sh[K + "FreeResource"] = () => 0n));
        const pcHeader = (pc, out) => {
          const m = modAt(Number(pc) >>> 0),
            b = m ? BigInt(m.base) : 0n;
          return (Number(out) && dv().setBigUint64(Number(out), b, !0), b);
        };
        ((sh[K + "RtlPcToFileHeader"] = pcHeader), (sh["ntdll.dll!RtlPcToFileHeader"] = pcHeader));
      }
      ((sh[K + "VirtualAlloc"] = (addr, size, type, p) => {
        const r = Number(old[K + "VirtualAlloc"](addr, size, type, p));
        return (r && regions.push({ base: r, size: Number(size), prot: Number(p) }), BigInt(r));
      }),
        (sh[K + "VirtualFree"] = () => 1n));
      const protOf = (va) => {
        const pg = va & ~(PAGE - 1);
        if (prot.has(pg)) return prot.get(pg);
        const r = regionAt(va);
        return r ? r.prot : inCode(va) ? PROT_RX : PROT_RW;
      };
      ((sh[K + "VirtualQuery"] = (addr, mbi, len) => {
        const va = Number(addr) >>> 0;
        if (!mbi || Number(len) < 48) return 0n;
        const d = dv(),
          p = Number(mbi),
          m = modAt(va),
          r = regionAt(va),
          pg = va & ~(PAGE - 1);
        return (
          d.setBigUint64(p, BigInt(pg), !0),
          d.setBigUint64(p + 8, BigInt(m ? m.base : r ? r.base : pg), !0),
          d.setUint32(p + 16, m ? 128 : r ? r.prot : PROT_RW, !0),
          d.setUint32(p + 20, 0, !0),
          d.setBigUint64(p + 24, BigInt(PAGE), !0),
          d.setUint32(p + 32, MEM_COMMIT, !0),
          d.setUint32(p + 36, protOf(va), !0),
          d.setUint32(p + 40, m ? MEM_IMAGE : MEM_PRIVATE, !0),
          d.setUint32(p + 44, 0, !0),
          48n
        );
      }),
        (sh[K + "VirtualProtect"] = (addr, size, np, pOld) => {
          const va = Number(addr) >>> 0,
            n = Number(size) >>> 0,
            p = Number(np) >>> 0;
          pOld && dv().setUint32(Number(pOld), protOf(va), !0);
          for (let pg = va & ~(PAGE - 1); pg < va + Math.max(1, n); pg += PAGE) prot.set(pg, p);
          return (
            writable(p)
              ? (inCode(va) || regionAt(va)) &&
                (!snap.has(va) && inCode(va) && snap.set(va, u8().slice(va, va + Math.max(16, n))), pending.set(va, n))
              : pending.has(va) && (pending.delete(va), analyze(va, n)),
            1n
          );
        }),
        (sh[K + "VirtualProtectEx"] = (hp, addr, size, np) => sh[K + "VirtualProtect"](addr, size, np, so.stackArg(4))),
        (sh[K + "FlushInstructionCache"] = (h, addr, size) => {
          const va = Number(addr) >>> 0;
          return (pending.has(va) && (pending.delete(va), analyze(va, Number(size))), 1n);
        }),
        (sh[K + "RtlInstallFunctionTableCallback"] = () => 1n),
        (sh[K + "RtlAddFunctionTable"] = () => 1n),
        (sh[K + "RtlDeleteFunctionTable"] = () => 1n),
        (sh.__jitmiss = (v) => BigInt(jitmiss(Number(v) >>> 0))),
        (sh.__jscall = (id, a, b, c, d, f0, f1, f2) => {
          const fn = jsfns[Number(id)];
          return fn ? (fn(a, b, c, d, f0, f1, f2) ?? 0n) : 0n;
        }),
        (sh["vcruntime140.dll!_CxxThrowException"] = (obj, info) => {
          const o = Number(obj) >>> 0,
            ti = Number(info) >>> 0;
          let type = "?",
            what = "";
          try {
            const d = dv(),
              m = modAt(ti),
              rb = m ? m.base : 0,
              cta = rb + d.getInt32(ti + 12, !0),
              ct = rb + d.getInt32(cta + 4, !0),
              td = rb + d.getInt32(ct + 4, !0);
            if (((type = readA(td + 16)), o)) {
              const w = q32(d, o + 8);
              w && (what = readA(w));
            }
            const caller = q32(d, Number(so.rspGlobal?.value ?? 0n) >>> 0),
              cm = modAt(caller);
            log(
              `[geode] C++ throw ${type}${what ? ": " + what : ""} from ${cm ? cm.name + "+0x" + (caller - cm.base).toString(16) : hex(caller)}`,
            );
          } catch (e) {
            log(`[geode] C++ throw (undecodable): ${e.message}`);
          }
          const err = new Error(`GUEST C++ EXCEPTION ${type}${what ? ": " + what : ""}`);
          throw ((err.guestCall = "_CxxThrowException"), err);
        }));
      const cxx = createCxxEh({ log, so, getExp: () => exp, getMods: () => mods });
      for (const [k, f] of Object.entries(cxx.shims)) {
        const prev = sh[k];
        sh[k] = (a0, a1, a2, a3) => (exp?.c_eharg ? f(a0, a1, a2, a3) : prev ? prev(a0, a1, a2, a3) : 0n);
      }
      const rtlLfe = (pc, imageBase) => {
        const r = cxx.lookupFunctionEntry(pc, imageBase);
        return (once("rtllfe:" + (r ? "hit" : "miss"), `[geode] RtlLookupFunctionEntry(${hex(Number(pc))}) -> ${hex(Number(r))}`), r);
      };
      sh["kernel32.dll!RtlLookupFunctionEntry"] = sh["ntdll.dll!RtlLookupFunctionEntry"] = rtlLfe;
      cxxDebug = cxx.debug;
      const fullPath = (p) => {
        ((p = p.replace(/\//g, "\\")),
          p.startsWith("\\\\?\\") && (p = p.slice(4)),
          /^[A-Za-z]:\\/.test(p) ||
            (p = p.startsWith("\\") ? "C:" + p : /^[A-Za-z]:$/.test(p) ? p + "\\" : gameDir + "\\" + p));
        const trail = /\\$/.test(p),
          [drive, ...rest] = p.split("\\"),
          parts = [];
        for (const seg of rest) !seg || seg === "." || (seg === ".." ? parts.pop() : parts.push(seg));
        let out = drive + "\\" + parts.join("\\");
        return (trail && !out.endsWith("\\") && (out += "\\"), out);
      };
      ((sh[K + "GetFullPathNameW"] = (name, len, buf, filePart) => {
        const out = fullPath(readW(Number(name))),
          n = Number(len);
        if (out.length + 1 > n) return BigInt(out.length + 1);
        if ((writeW(Number(buf), out, n), filePart)) {
          const i = out.lastIndexOf("\\");
          dv().setBigUint64(
            Number(filePart),
            i >= 0 && i < out.length - 1 ? BigInt(Number(buf) + (i + 1) * 2) : 0n,
            !0,
          );
        }
        return BigInt(out.length);
      }),
        (sh[K + "GetFullPathNameA"] = (name, len, buf, filePart) => {
          const out = fullPath(readA(Number(name))),
            n = Number(len);
          if (out.length + 1 > n) return BigInt(out.length + 1);
          if ((writeA(Number(buf), out, n), filePart)) {
            const i = out.lastIndexOf("\\");
            dv().setBigUint64(Number(filePart), i >= 0 && i < out.length - 1 ? BigInt(Number(buf) + i + 1) : 0n, !0);
          }
          return BigInt(out.length);
        }));
      const CON = 30583;
      let conBuf = "";
      const oldStd = sh[K + "GetStdHandle"],
        oldWrite = sh[K + "WriteFile"],
        oldMode = sh[K + "GetConsoleMode"];
      ((sh[K + "GetStdHandle"] = (n) => {
        const v = Number(n) >>> 0;
        return v === 4294967285 || v === 4294967284 ? BigInt(CON) : oldStd ? oldStd(n) : 0n;
      }),
        (sh[K + "GetConsoleMode"] = (h, pm) =>
          Number(h) >>> 0 === CON ? (pm && dv().setUint32(Number(pm), 3, !0), 1n) : oldMode ? oldMode(h, pm) : 0n),
        (sh[K + "WriteFile"] = (h, buf, n, pw, ov) => {
          if (Number(h) >>> 0 !== CON) return oldWrite(h, buf, n, pw, ov);
          const len = Number(n) >>> 0;
          conBuf += new TextDecoder().decode(u8().slice(Number(buf), Number(buf) + len));
          let i;
          for (
            ;
            (i = conBuf.indexOf(`
`)) >= 0;
          ) {
            const line = conBuf.slice(0, i).replace(/\x1b\[[0-9;]*m/g, "");
            ((conBuf = conBuf.slice(i + 1)), line.trim() && log("[geode-log] " + line));
          }
          return (pw && dv().setUint32(Number(pw), len, !0), 1n);
        }));
      for (const k of ["GetFileAttributesExW", "GetFileAttributesExA"]) {
        const f0 = sh[K + k];
        f0 &&
          (sh[K + k] = (p, lvl, out) => {
            const r = f0(p, lvl, out);
            return (r || (so.lastError = 2), r);
          });
      }
      for (const k of ["GetFileAttributesW", "GetFileAttributesA"]) {
        const f0 = sh[K + k];
        f0 &&
          (sh[K + k] = (p) => {
            const r = f0(p);
            return (BigInt(r) === 0xffffffffn && (so.lastError = 2), r);
          });
      }
      ((sh[K + "GetTempPathW"] = (len, buf) => {
        const t = gameDir + "\\temp\\";
        return t.length + 1 > Number(len)
          ? BigInt(t.length + 1)
          : (writeW(Number(buf), t, Number(len)), BigInt(t.length));
      }),
        (sh[K + "GetFinalPathNameByHandleW"] = (h, buf, len) => {
          const st = (globalThis.__filesTable ?? [])[Number(h) - 4096];
          if (!st?.name) return ((so.lastError = 6), 0n);
          const out = "\\\\?\\" + fullPath(st.name);
          return out.length + 1 > Number(len)
            ? BigInt(out.length + 1)
            : (writeW(Number(buf), out, Number(len)), BigInt(out.length));
        }),
        (sh[K + "RaiseException"] = (code, flags, nargs, args) => {
          if (exp?.c_eharg && cxx.raiseException(code, flags, nargs, args)) return 0n;
          const c = Number(code) >>> 0;
          if (c === 1080890248) return 0n;
          let msg = "";
          ((c === 16384 || c === 16385) && Number(nargs) >= 1 && args && (msg = readA(q32(dv(), Number(args)))),
            log(`[geode] RaiseException 0x${c.toString(16)}${msg ? ": " + msg : ""}`));
          const err = new Error(`GUEST TERMINATED: RaiseException 0x${c.toString(16)}${msg ? " " + msg : ""}`);
          throw ((err.guestCall = "RaiseException"), err);
        }),
        (sh[K + "DisableThreadLibraryCalls"] = () => 1n),
        (sh[K + "AreFileApisANSI"] = () => 1n));
      const sysInfo = (p) => {
        if (!p) return;
        const d = dv(),
          a = Number(p);
        (d.setUint16(a, 9, !0),
          d.setUint16(a + 2, 0, !0),
          d.setUint32(a + 4, PAGE, !0),
          d.setBigUint64(a + 8, 0x10000n, !0),
          d.setBigUint64(a + 16, 0x7ffffffeffffn, !0),
          d.setBigUint64(a + 24, 3n, !0),
          d.setUint32(a + 32, 2, !0),
          d.setUint32(a + 36, 8664, !0),
          d.setUint32(a + 40, 65536, !0),
          d.setUint16(a + 44, 6, !0),
          d.setUint16(a + 46, 0, !0));
      };
      ((sh[K + "GetSystemInfo"] = sysInfo),
        (sh[K + "GetNativeSystemInfo"] = sysInfo),
        (sh["ntdll.dll!RtlGetVersion"] = (p) => {
          const d = dv(),
            a = Number(p);
          return (
            d.setUint32(a + 4, 10, !0),
            d.setUint32(a + 8, 0, !0),
            d.setUint32(a + 12, 19045, !0),
            d.setUint32(a + 16, 2, !0),
            d.setUint16(a + 20, 0, !0),
            0n
          );
        }));
      for (const dll of ["api-ms-win-crt-runtime-l1-1-0.dll", "ucrtbase.dll"])
        ((sh[dll + "!_initialize_onexit_table"] = (t) => {
          if (t) {
            const d = dv();
            for (let i = 0; i < 3; i++) d.setBigUint64(Number(t) + i * 8, 0n, !0);
          }
          return 0n;
        }),
          (sh[dll + "!_register_onexit_function"] ??= () => 0n),
          (sh[dll + "!_execute_onexit_table"] ??= () => 0n));
      const T = so.threadApi;
      T?.setDeferred(!0);
      const wake = (key) => T?.wake(key),
        inThread = () => !!T?.inThread();
      ((sh[K + "TryAcquireSRWLockExclusive"] = () => 1n),
        (sh[K + "TryAcquireSRWLockShared"] = () => 1n),
        (sh[K + "TryEnterCriticalSection"] = () => 1n),
        (sh[K + "InitializeCriticalSectionEx"] = () => 1n),
        (sh[K + "InitializeCriticalSectionAndSpinCount"] = () => 1n));
      let nextSync = 851968;
      const syncObjs = new Map(),
        newSync = (kind, state) => {
          const h = nextSync;
          return ((nextSync += 4), syncObjs.set(h, { kind, state }), BigInt(h));
        };
      ((sh[K + "CreateSemaphoreA"] = (sec, init) => newSync("sem", Number(init) | 0)),
        (sh[K + "CreateSemaphoreW"] = sh[K + "CreateSemaphoreA"]),
        (sh[K + "CreateSemaphoreExW"] = sh[K + "CreateSemaphoreA"]),
        (sh[K + "ReleaseSemaphore"] = (h, n, prev) => {
          const o = syncObjs.get(Number(h) >>> 0);
          return (o && (prev && dv().setInt32(Number(prev), o.state, !0), (o.state += Number(n) | 0)), wake(), 1n);
        }));
      const AW = "msvcp140_atomic_wait.dll!";
      ((sh[AW + "__std_atomic_wait_direct"] = (addr, cmp, size, ms) => {
        const a = Number(addr),
          c = Number(cmp),
          n = Number(size),
          m = u8();
        let same = !0;
        for (let i = 0; i < n; i++)
          if (m[a + i] !== m[c + i]) {
            same = !1;
            break;
          }
        if (inThread()) {
          if (same) throw (T.sleepFor?.(Number(ms) >>> 0, a >>> 0), T.YIELD);
          return 1n;
        }
        return (same && T?.runThreads(), 1n);
      }),
        (sh[AW + "__std_atomic_notify_one_direct"] = (addr) => {
          wake(Number(addr) >>> 0);
        }),
        (sh[AW + "__std_atomic_notify_all_direct"] = (addr) => {
          wake(Number(addr) >>> 0);
        }),
        (sh[AW + "__std_atomic_wait_get_deadline"] = (ms) => {
          const t = BigInt.asUintN(64, BigInt(ms));
          return t === 0xffffffffffffffffn ? t : BigInt(Math.floor(performance.now())) + t;
        }),
        (sh[AW + "__std_atomic_wait_get_remaining_timeout"] = (deadline) => {
          const d = BigInt.asUintN(64, BigInt(deadline));
          if (d === 0xffffffffffffffffn) return 0xffffffffn;
          const now = BigInt(Math.floor(performance.now()));
          return d > now ? d - now : 0n;
        }),
        (sh[AW + "__std_calloc_crt"] = (n, sz) => {
          const len = Number(n) * Number(sz),
            p = Number(so.alloc(len));
          return (u8().fill(0, p, p + len), BigInt(p));
        }),
        (sh[AW + "__std_free_crt"] = () => {}));
      const WS = "ws2_32.dll!";
      ((sh[WS + "#115"] = (ver, data) => {
        if (data) {
          const d = dv(),
            p = Number(data);
          (u8().fill(0, p, p + 408), d.setUint16(p, 514, !0), d.setUint16(p + 2, 514, !0));
        }
        return 0n;
      }),
        (sh[WS + "#116"] = () => 0n),
        (sh[WS + "#111"] = () => BigInt(so.lastError >>> 0)),
        (sh[WS + "#112"] = (e) => {
          so.lastError = Number(e) >>> 0;
        }));
      for (const k of ["#23", "WSASocketW", "WSASocketA"])
        sh[WS + k] = () => ((so.lastError = 10047), 0xffffffffffffffffn);
      ((sh[WS + "#3"] = () => 0n),
        (sh[WS + "WSACreateEvent"] = () => newSync("event", 0)),
        (sh[WS + "WSACloseEvent"] = () => 1n),
        (sh[WS + "WSASetEvent"] = () => (wake(), 1n)),
        (sh[WS + "WSAResetEvent"] = () => 1n),
        (sh[WS + "inet_pton"] = (af, src, dst) => {
          const s = readA(Number(src)),
            d = Number(dst),
            m = u8();
          if ((Number(af) | 0) === 2) {
            const p = s.split(".");
            return p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || +x > 255)
              ? 0n
              : (p.forEach((x, i) => {
                  m[d + i] = +x;
                }),
                1n);
          }
          if ((Number(af) | 0) === 23) {
            if (!/^[0-9a-fA-F:.]+$/.test(s) || !s.includes(":")) return 0n;
            const [head, tail = null] = s.split("::"),
              hs = head ? head.split(":") : [],
              ts = tail !== null && tail ? tail.split(":") : [];
            if (tail === null && hs.length !== 8) return 0n;
            const words = [...hs, ...Array(8 - hs.length - ts.length).fill("0"), ...ts].map((w) =>
              parseInt(w || "0", 16),
            );
            return words.length !== 8 || words.some((w) => !(w >= 0 && w <= 65535))
              ? 0n
              : (words.forEach((w, i) => {
                  ((m[d + i * 2] = w >> 8), (m[d + i * 2 + 1] = w & 255));
                }),
                1n);
          }
          return -1n;
        }));
      const ADV = "advapi32.dll!",
        fillRandom = (p, n) => {
          const buf = new Uint8Array(65536);
          for (let o = 0; o < n; o += 65536) {
            const k = Math.min(65536, n - o),
              part = buf.subarray(0, k);
            (crypto.getRandomValues(part), u8().set(part, p + o));
          }
        };
      ((sh[ADV + "SystemFunction036"] = (p, n) => (fillRandom(Number(p), Number(n) >>> 0), 1n)),
        (sh[ADV + "CryptAcquireContextW"] = (ph) => (ph && dv().setBigUint64(Number(ph), 0x5eedn, !0), 1n)),
        (sh[ADV + "CryptAcquireContextA"] = sh[ADV + "CryptAcquireContextW"]),
        (sh[ADV + "CryptGenRandom"] = (h, n, p) => (fillRandom(Number(p), Number(n) >>> 0), 1n)),
        (sh[ADV + "CryptReleaseContext"] = () => 1n),
        (sh["bcrypt.dll!BCryptGenRandom"] = (alg, p, n) => (fillRandom(Number(p), Number(n) >>> 0), 0n)),
        (sh["bcryptprimitives.dll!ProcessPrng"] = (p, n) => (fillRandom(Number(p), Number(n) >>> 0), 1n)));
      const SY = "api-ms-win-core-synch-l1-2-0.dll!";
      ((sh[SY + "WaitOnAddress"] = (addr, cmp, size, ms) => {
        const a = Number(addr),
          c = Number(cmp),
          n = Number(size),
          m = u8();
        let same = !0;
        for (let i = 0; i < n; i++)
          if (m[a + i] !== m[c + i]) {
            same = !1;
            break;
          }
        if (!same) return 1n;
        if (inThread()) throw (T.sleepFor?.(Number(ms) >>> 0, a >>> 0), T.YIELD);
        return (T?.runThreads(), 1n);
      }),
        (sh[SY + "WakeByAddressAll"] = (addr) => {
          wake(Number(addr) >>> 0);
        }),
        (sh[SY + "WakeByAddressSingle"] = (addr) => {
          wake(Number(addr) >>> 0);
        }));
      const IP = "iphlpapi.dll!";
      for (const k of [
        "GetBestRoute2",
        "GetUnicastIpAddressTable",
        "ConvertInterfaceIndexToLuid",
        "ConvertInterfaceLuidToNameA",
      ])
        sh[IP + k] = () => 1168n;
      ((sh[IP + "NotifyIpInterfaceChange"] = (fam, cb, ctx, initial, ph) => {
        const p = Number(so.stackArg(4));
        return (p && dv().setBigUint64(p, 0x6e1n, !0), 0n);
      }),
        (sh[IP + "CancelMibChangeNotify2"] = () => 0n),
        (sh[IP + "FreeMibTable"] = () => {}),
        (sh[IP + "if_indextoname"] = () => 0n),
        (sh[IP + "if_nametoindex"] = () => 0n),
        (sh[K + "SetConsoleCP"] = () => 1n),
        (sh[K + "SetConsoleOutputCP"] = () => 1n),
        (sh[K + "CreateNamedPipeW"] = () => ((so.lastError = 50), 0xffffffffffffffffn)),
        (sh[K + "CreateNamedPipeA"] = () => ((so.lastError = 50), 0xffffffffffffffffn)),
        (sh[K + "CancelIoEx"] = () => ((so.lastError = 1168), 0n)),
        (sh[K + "CancelIo"] = () => ((so.lastError = 1168), 0n)));
      for (const k of [
        "QueryActCtxW",
        "CreateActCtxW",
        "CreateActCtxA",
        "ActivateActCtx",
        "DeactivateActCtx",
        "GetCurrentActCtx",
        "FindActCtxSectionStringW",
      ])
        sh[K + k] = () => ((so.lastError = 120), 0n);
      sh[K + "ReleaseActCtx"] = () => {};
      const ports = new Map(),
        portOf = new Map();
      let nextPort = 786432;
      const INVALID = 0xffffffffffffffffn;
      ((sh[K + "CreateIoCompletionPort"] = (fh, existing, key) => {
        const f = BigInt.asUintN(64, BigInt(fh));
        let port = Number(existing) >>> 0;
        if (!port) ((port = nextPort), (nextPort += 4), ports.set(port, []));
        else if (!ports.has(port) || f === INVALID) return ((so.lastError = f === INVALID ? 87 : 6), 0n);
        return (f !== INVALID && portOf.set(Number(f) >>> 0, { port, key: BigInt(key) }), BigInt(port));
      }),
        (sh[K + "PostQueuedCompletionStatus"] = (port, bytes, key, ov) => {
          const q = ports.get(Number(port) >>> 0);
          return q
            ? (q.push({ bytes: Number(bytes) >>> 0, key: BigInt(key), ov: BigInt(ov) }), 1n)
            : ((so.lastError = 6), 0n);
        }));
      const afdPolls = [];
      let nextAfd = 716800;
      const afdHandles = new Set(),
        STATUS_PENDING = 259,
        STATUS_CANCELLED = 3221225760,
        finishPoll = (p, status, handles) => {
          const d = dv();
          afdPolls.splice(afdPolls.indexOf(p), 1);
          let info = 0;
          (status === 0 &&
            p.out &&
            (d.setBigInt64(p.out, p.timeout, !0),
            d.setUint32(p.out + 8, handles.length, !0),
            d.setUint32(p.out + 12, 0, !0),
            handles.forEach((h, i) => {
              const a = p.out + 16 + i * 16;
              (d.setBigUint64(a, h.h, !0), d.setUint32(a + 8, h.ev, !0), d.setInt32(a + 12, 0, !0));
            }),
            (info = 16 + handles.length * 16)),
            p.iosb &&
              (d.setUint32(p.iosb, status >>> 0, !0),
              d.setUint32(p.iosb + 4, 0, !0),
              d.setBigUint64(p.iosb + 8, BigInt(info), !0)));
          const pk = portOf.get(p.afd);
          pk && ports.get(pk.port)?.push({ bytes: info, key: pk.key, ov: p.apc });
        },
        pumpAfd = () => {
          const ws = globalThis.__winsock;
          if (ws)
            for (const p of afdPolls.slice()) {
              const hit = [];
              for (const h of p.handles) {
                const r = ws.readiness(h.h);
                let ev = 0;
                (r
                  ? (r.readable && (ev |= 1), r.writable && (ev |= 4), r.closed && (ev |= 8), r.failed && (ev |= 272))
                  : (ev = 32),
                  (ev &= h.ev | 32),
                  ev && hit.push({ h: h.h, ev }));
              }
              hit.length && finishPoll(p, 0, hit);
            }
        },
        NT = {
          NtCreateFile: (ph, access, oa) => {
            const d = dv(),
              us = q32(d, Number(oa) + 16),
              name = us ? readW(q32(d, us + 8)).slice(0, d.getUint16(us, !0) / 2) : "";
            if (!/\\Device\\Afd/i.test(name)) return 0xc0000034n;
            const h = nextAfd;
            return ((nextAfd += 4), afdHandles.add(h), d.setBigUint64(Number(ph), BigInt(h), !0), 0n);
          },
          NtDeviceIoControlFile: (fh, event, apcRoutine, apcCtx) => {
            const d = dv(),
              afd = Number(fh) >>> 0,
              iosb = Number(so.stackArg(4)),
              code = Number(so.stackArg(5)) >>> 0,
              inb = Number(so.stackArg(6)),
              outb = Number(so.stackArg(8));
            if (code !== 73764 || !afdHandles.has(afd)) return 0xc00000bbn;
            const n = d.getUint32(inb + 8, !0),
              handles = [];
            for (let i = 0; i < n; i++)
              handles.push({ h: d.getBigUint64(inb + 16 + i * 16, !0), ev: d.getUint32(inb + 16 + i * 16 + 8, !0) });
            return (
              iosb && d.setUint32(iosb, STATUS_PENDING, !0),
              afdPolls.push({ afd, apc: BigInt(apcCtx), iosb, out: outb, timeout: d.getBigInt64(inb, !0), handles }),
              pumpAfd(),
              BigInt(STATUS_PENDING)
            );
          },
          NtCancelIoFileEx: (fh, req, iosbOut) => {
            const p = afdPolls.find((x) => x.afd === Number(fh) >>> 0 && (!Number(req) || x.iosb === Number(req)));
            return (
              iosbOut && (dv().setUint32(Number(iosbOut), 0, !0), dv().setBigUint64(Number(iosbOut) + 8, 0n, !0)),
              p ? (finishPoll(p, STATUS_CANCELLED, []), 0n) : 0xc0000225n
            );
          },
          RtlNtStatusToDosError: (st) => {
            const s = Number(st) >>> 0;
            return BigInt(
              s === 0
                ? 0
                : s === STATUS_PENDING
                  ? 997
                  : s === STATUS_CANCELLED
                    ? 995
                    : s === 3221225524
                      ? 2
                      : s === 3221226021
                        ? 1168
                        : 317,
            );
          },
        };
      for (const [k, fn] of Object.entries(NT))
        jsProc(k, (...a) => {
          const r = fn(...a);
          return (once("nt:" + k, `[geode] ${k} -> 0x${(Number(r) >>> 0).toString(16)}`), r);
        });
      sh[K + "SetFileCompletionNotificationModes"] = () => 1n;
      let ntCnt = 0;
      const ntRw = (fn) => (h, ev, apc, apcCtx) => {
        const iosb = Number(so.stackArg(4)),
          buf = so.stackArg(5),
          len = so.stackArg(6),
          cnt = (ntCnt ||= Number(so.alloc(8)));
        dv().setUint32(cnt, 0, !0);
        const ok = Number(sh[K + fn](h, buf, len, BigInt(cnt), 0n)) !== 0,
          n = dv().getUint32(cnt, !0),
          st = ok ? (fn === "ReadFile" && n === 0 && Number(len) > 0 ? 3221225489 : 0) : 3221225480;
        return (
          iosb && (dv().setBigUint64(iosb, BigInt(st), !0), dv().setBigUint64(iosb + 8, BigInt(n), !0)),
          BigInt(st)
        );
      };
      ((sh["ntdll.dll!NtReadFile"] = ntRw("ReadFile")),
        (sh["ntdll.dll!NtWriteFile"] = ntRw("WriteFile")),
        (sh["ntdll.dll!RtlCaptureStackBackTrace"] = () => 0n),
        (sh["kernel32.dll!RtlCaptureStackBackTrace"] = () => 0n),
        (sh["ntdll.dll!RtlVirtualUnwind"] = () => 0n));
      const certStores = new Set();
      ((sh["crypt32.dll!CertOpenSystemStoreA"] = () => {
        const h = BigInt(3405643776 + certStores.size * 16);
        return (
          certStores.add(h),
          once("certstore", "[geode] CertOpenSystemStore: empty store (no system certificates)"),
          h
        );
      }),
        (sh["crypt32.dll!CertOpenSystemStoreW"] = sh["crypt32.dll!CertOpenSystemStoreA"]),
        (sh["crypt32.dll!CertEnumCertificatesInStore"] = () => ((so.lastError = 2148081668), 0n)),
        (sh["crypt32.dll!CertCloseStore"] = () => 1n),
        (sh[K + "GetLogicalProcessorInformationEx"] = (rel, buf, plen) => (
          plen && dv().setUint32(Number(plen), 0, !0),
          (so.lastError = 1),
          0n
        )),
        (sh[K + "GetLogicalProcessorInformation"] = (buf, plen) => (
          plen && dv().setUint32(Number(plen), 0, !0),
          (so.lastError = 1),
          0n
        )));
      {
        const P32 = (x) => Number(BigInt.asUintN(32, BigInt(x ?? 0))),
          arg = (i) => P32(so.stackArg(i)),
          put64 = (p, v) => p && dv().setBigUint64(p, BigInt(v), !0),
          put32 = (p, v) => p && dv().setUint32(p, v >>> 0, !0),
          peSigned = (b) => {
            if (!b || b.length < 512 || b[0] !== 77 || b[1] !== 90) return !1;
            const d = new DataView(b.buffer, b.byteOffset, b.byteLength),
              pe = d.getUint32(60, !0);
            if (pe + 24 + 240 > b.length) return !1;
            const opt = pe + 24,
              dd = opt + (d.getUint16(opt, !0) === 523 ? 112 : 96);
            return d.getUint32(dd + 36, !0) > 0;
          },
          signedCache = new Map(),
          isSigned = (path) => {
            const k = path.toLowerCase();
            if (signedCache.has(k)) return signedCache.get(k);
            const m = modByName(path);
            let r = !1;
            if (m && m !== exe) r = !0;
            else if (!m) {
              try {
                r = peSigned(vfsApi?.read(path));
              } catch {}
            }
            return (signedCache.set(k, r), r);
          };
        let msgN = 0;
        ((sh["crypt32.dll!CryptQueryObject"] = (type, obj, cflags, fflags) => {
          const t = Number(type),
            cf = Number(cflags);
          if (t !== 1 || !(cf & 1024)) return ((so.lastError = 2148081673), 0n);
          const path = readW(P32(obj));
          if (!path || !isSigned(path))
            return (once("cqo:" + path, `[geode] CryptQueryObject: ${path || "?"} has no embedded signature`), (so.lastError = 2148081673), 0n);
          const hs = BigInt(3405643776 + certStores.size * 16);
          return (
            certStores.add(hs),
            put32(arg(5), 65537),
            put32(arg(6), 10),
            put32(arg(7), 1),
            put64(arg(8), hs),
            put64(arg(9), 3234725888 + ++msgN * 16),
            put64(arg(10), 0),
            once("cqo-ok:" + path, `[geode] CryptQueryObject: ${path.split("\\").pop()} signed (embedded PKCS#7)`),
            1n
          );
        }),
          (sh["crypt32.dll!CryptMsgClose"] = () => 1n));
        const sdNew = (owner, group) => {
            const n = 20 + (owner ? 12 : 0) + (group ? 12 : 0),
              p = P32(sh[K + "LocalAlloc"](64n, BigInt(n))),
              d = dv();
            (u8().fill(0, p, p + n), d.setUint8(p, 1), d.setUint16(p + 2, 32772, !0));
            let o = 20;
            const sid = (field) => {
              const at = p + o;
              return (u8().set([1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], at), d.setUint32(p + field, o, !0), (o += 12), at);
            };
            return { p, n, owner: owner ? sid(4) : 0, group: group ? sid(8) : 0 };
          },
          secInfo = (info, pOwner) => {
            const i = Number(info) >>> 0,
              pSD = arg(7),
              sd = sdNew(!!(i & 1), !!(i & 2));
            return (
              put64(P32(pOwner), sd.owner),
              put64(arg(4), sd.group),
              put64(arg(5), 0),
              put64(arg(6), 0),
              pSD ? put64(pSD, sd.p) : sh[K + "LocalFree"]?.(BigInt(sd.p)),
              0n
            );
          },
          ADV = "advapi32.dll!";
        ((sh[ADV + "GetSecurityInfo"] = (h, type, info, pOwner) => secInfo(info, pOwner)),
          (sh[ADV + "GetNamedSecurityInfoW"] ??= (name, type, info, pOwner) => secInfo(info, pOwner)),
          (sh[ADV + "GetNamedSecurityInfoA"] ??= (name, type, info, pOwner) => secInfo(info, pOwner)),
          (sh[ADV + "SetSecurityInfo"] ??= () => 0n),
          (sh[ADV + "SetNamedSecurityInfoW"] ??= () => 0n),
          (sh[ADV + "SetNamedSecurityInfoA"] ??= () => 0n),
          (sh[ADV + "InitializeSecurityDescriptor"] ??= (p) => {
            const a = P32(p);
            return a ? (u8().fill(0, a, a + 40), dv().setUint8(a, 1), 1n) : ((so.lastError = 87), 0n);
          }),
          (sh[ADV + "SetSecurityDescriptorDacl"] ??= (p, present, dacl, def) => {
            const a = P32(p);
            if (!a) return ((so.lastError = 87), 0n);
            const c = dv().getUint16(a + 2, !0) & ~12;
            return (dv().setUint16(a + 2, c | (Number(present) ? 4 : 0) | (Number(def) ? 8 : 0), !0), put64(a + 32, P32(dacl)), 1n);
          }),
          (sh[ADV + "IsValidSecurityDescriptor"] ??= (p) => (P32(p) && dv().getUint8(P32(p)) === 1 ? 1n : 0n)));
        for (const w of ["W", "A"])
          sh[ADV + "ConvertStringSecurityDescriptorToSecurityDescriptor" + w] ??= (s, rev, ppSD, pLen) => {
            const sd = sdNew(!1, !1);
            return (put64(P32(ppSD), sd.p), pLen && put32(P32(pLen), sd.n), 1n);
          };
      }
      {
        const U = "user32.dll!",
          VSC = new Map([
            [27, 1], [189, 12], [187, 13], [8, 14], [9, 15], [219, 26], [221, 27], [13, 28], [17, 29], [162, 29],
            [186, 39], [222, 40], [192, 41], [16, 42], [160, 42], [220, 43], [188, 51], [190, 52], [191, 53], [161, 54],
            [106, 55], [18, 56], [164, 56], [32, 57], [20, 58], [144, 69], [145, 70], [103, 71], [104, 72], [105, 73],
            [109, 74], [100, 75], [101, 76], [102, 77], [107, 78], [97, 79], [98, 80], [99, 81], [96, 82], [110, 83],
            [226, 86], [122, 87], [123, 88], [19, 69], [44, 55], [12, 76],
            [163, 57373], [165, 57400], [111, 57397], [36, 57415], [38, 57416], [33, 57417], [37, 57419], [39, 57421],
            [35, 57423], [40, 57424], [34, 57425], [45, 57426], [46, 57427], [91, 57435], [92, 57436], [93, 57437],
          ]);
        [..."1234567890"].forEach((c, i) => VSC.set(c.charCodeAt(0), 2 + i));
        [..."QWERTYUIOP"].forEach((c, i) => VSC.set(c.charCodeAt(0), 16 + i));
        [..."ASDFGHJKL"].forEach((c, i) => VSC.set(c.charCodeAt(0), 30 + i));
        [..."ZXCVBNM"].forEach((c, i) => VSC.set(c.charCodeAt(0), 44 + i));
        for (let i = 0; i < 10; i++) VSC.set(112 + i, 59 + i);
        const VK_EX = new Map(),
          VK_PLAIN = new Map();
        for (const [vk, sc] of VSC) {
          if ([16, 17, 18, 19, 44].includes(vk)) continue;
          VK_EX.has(sc) || VK_EX.set(sc, vk);
        }
        for (const [sc, vk] of [[71, 36], [72, 38], [73, 33], [75, 37], [76, 12], [77, 39], [79, 35], [80, 40], [81, 34], [82, 45], [83, 46]])
          VK_EX.set(sc, vk);
        for (const [sc, vk] of VK_EX)
          VK_PLAIN.set(sc, { 160: 16, 161: 16, 162: 17, 163: 17, 164: 18, 165: 18 }[vk] ?? vk);
        const CHAR = { 186: 59, 187: 61, 188: 44, 189: 45, 190: 46, 191: 47, 192: 96, 219: 91, 220: 92, 221: 93, 222: 39, 32: 32, 13: 13, 8: 8, 9: 9, 27: 27, 106: 42, 107: 43, 109: 45, 110: 46, 111: 47 },
          vkChar = (vk) =>
            (vk >= 48 && vk <= 57) || (vk >= 65 && vk <= 90) ? vk : vk >= 96 && vk <= 105 ? vk - 48 : (CHAR[vk] ?? 0),
          NAMES = {
            1: "Esc", 14: "Backspace", 15: "Tab", 28: "Enter", 29: "Ctrl", 42: "Shift", 54: "Right Shift", 55: "Num *",
            56: "Alt", 57: "Space", 58: "Caps Lock", 69: "Pause", 70: "Scroll Lock", 71: "Num 7", 72: "Num 8", 73: "Num 9",
            74: "Num -", 75: "Num 4", 76: "Num 5", 77: "Num 6", 78: "Num +", 79: "Num 1", 80: "Num 2", 81: "Num 3", 82: "Num 0",
            83: "Num Del", 86: "\\", 87: "F11", 88: "F12",
          },
          EXNAMES = {
            28: "Num Enter", 29: "Right Ctrl", 53: "Num /", 55: "Prnt Scrn", 56: "Right Alt", 69: "Num Lock", 71: "Home",
            72: "Up", 73: "Page Up", 75: "Left", 77: "Right", 79: "End", 80: "Down", 81: "Page Down", 82: "Insert",
            83: "Delete", 91: "Left Windows", 92: "Right Windows", 93: "Application",
          },
          keyName = (sc, ext) => {
            if (ext) return EXNAMES[sc] ?? "";
            if (NAMES[sc]) return NAMES[sc];
            if (sc >= 59 && sc <= 68) return "F" + (sc - 58);
            const vk = VK_EX.get(sc),
              c = vk ? vkChar(vk) : 0;
            return c ? String.fromCharCode(c) : "";
          },
          mapVk = (code, type) => {
            const c = Number(code) >>> 0;
            switch (Number(type) >>> 0) {
              case 0:
                return (VSC.get(c) ?? 0) & 255;
              case 4:
                return VSC.get(c) ?? 0;
              case 1:
                return VK_PLAIN.get(c & 255) ?? 0;
              case 3:
                return VK_EX.get(c) ?? VK_EX.get(c & 255) ?? 0;
              case 2:
                return vkChar(c);
            }
            return 0;
          };
        for (const n of ["MapVirtualKeyW", "MapVirtualKeyA", "MapVirtualKeyExW", "MapVirtualKeyExA"])
          sh[U + n] = (code, type) => BigInt(mapVk(code, type));
        for (const [n, wide] of [["GetKeyNameTextW", !0], ["GetKeyNameTextA", !1]])
          sh[U + n] = (lp, buf, cch) => {
            const l = Number(BigInt.asUintN(32, BigInt(lp))),
              s = keyName((l >>> 16) & 255, (l >>> 24) & 1),
              b = P32(buf),
              n = Number(cch);
            return !b || n <= 0 ? 0n : BigInt(wide ? writeW(b, s, n) : writeA(b, s, n));
          };
        ((sh[U + "GetKeyboardState"] = (p) => {
          const a = P32(p),
            ks = (so.keyState ??= new Uint8Array(256));
          return a ? (u8().set(ks, a), 1n) : ((so.lastError = 87), 0n);
        }),
          (sh[U + "GetKeyboardLayout"] ??= () => 0x4090409n),
          (sh[U + "GetKeyboardLayoutNameW"] ??= (p) => (P32(p) ? (writeW(P32(p), "00000409", 9), 1n) : 0n)),
          (sh[U + "GetKeyboardLayoutNameA"] ??= (p) => (P32(p) ? (writeA(P32(p), "00000409", 9), 1n) : 0n)));
        const later = (f) => (globalThis.__frameQ ??= []).push(f),
          synthKey = (vk, scan, flags) => {
            const up = !!(flags & 2);
            if (flags & 4) return void (up || later(() => so.queueInput(258, scan & 65535, 0, 0)));
            const v = (flags & 8 ? mapVk(scan | (flags & 1 ? 57344 : 0), 3) : 0) || vk & 255,
              sc = scan || (VSC.get(v) ?? 0) & 255;
            v && later(() => so.deliverRaw(so.rawKey(v, !up, sc)));
          },
          screen = () => {
            const m = sh[U + "GetSystemMetrics"] ?? sh[U + "GetSystemMetricsForDpi"],
              w = m ? Number(m(0n, 96n)) : 0,
              h = m ? Number(m(1n, 96n)) : 0;
            return [w || 1280, h || 720];
          },
          rawBtn = (flags, data = 0) => {
            const b = so.rawMouse(flags);
            return (data && new DataView(b.buffer).setInt16(30, data, !0), so.deliverRaw(b));
          },
          synthMouse = (dx, dy, data, flags) =>
            later(() => {
              let x = so.cursorX,
                y = so.cursorY;
              if (flags & 1) {
                if (flags & 32768) {
                  const [w, h] = screen();
                  ((x = Math.round((dx * w) / 65536)), (y = Math.round((dy * h) / 65536)));
                } else ((x += dx), (y += dy));
                ((so.cursorX = x), (so.cursorY = y), so.queueInput(512, 0, x, y));
              }
              (flags & 2 && (so.queueClick(x, y), so.rawClickDown(x, y)),
                flags & 4 && (so.queueRelease(x, y), so.rawClickUp(x, y)),
                flags & 8 && (so.noteKey(2, !0), so.queueInput(516, 2, x, y), rawBtn(4)),
                flags & 16 && (so.noteKey(2, !1), so.queueInput(517, 0, x, y), rawBtn(8)),
                flags & 32 && (so.noteKey(4, !0), so.queueInput(519, 16, x, y), rawBtn(16)),
                flags & 64 && (so.noteKey(4, !1), so.queueInput(520, 0, x, y), rawBtn(32)),
                flags & 2048 && (so.queueInput(522, ((data & 65535) << 16) >>> 0, x, y), rawBtn(1024, data)),
                flags & 4096 && (so.queueInput(526, ((data & 65535) << 16) >>> 0, x, y), rawBtn(2048, data)));
            });
        ((sh[U + "keybd_event"] = (vk, scan, flags) => (synthKey(Number(vk) & 255, Number(scan) & 255, Number(flags) >>> 0), 0n)),
          (sh[U + "mouse_event"] = (flags, dx, dy, data) =>
            (synthMouse(Number(BigInt.asIntN(32, BigInt(dx))), Number(BigInt.asIntN(32, BigInt(dy))), Number(BigInt.asIntN(32, BigInt(data))), Number(flags) >>> 0), 0n)),
          (sh[U + "SendInput"] = (n, p, cb) => {
            const cnt = Number(n) >>> 0,
              a = P32(p),
              size = Number(cb) >>> 0 || 40,
              d = dv();
            if (!a || size < 28) return ((so.lastError = 87), 0n);
            for (let i = 0; i < cnt; i++) {
              const e = a + i * size,
                t = d.getUint32(e, !0);
              t === 1
                ? synthKey(d.getUint16(e + 8, !0), d.getUint16(e + 10, !0), d.getUint32(e + 12, !0))
                : t === 0 && synthMouse(d.getInt32(e + 8, !0), d.getInt32(e + 12, !0), d.getInt32(e + 16, !0), d.getUint32(e + 20, !0));
            }
            return (once("sendinput", `[geode] SendInput: synthesizing ${cnt} input event(s) on the next frame`), BigInt(cnt));
          }));
      }
      for (const k of ["CreateEventA", "CreateEventW", "CreateEventExA", "CreateEventExW"])
        sh[K + k] ??= () => newSync("event", 0);
      const waits = new Map();
      let nextWait = 917504,
        waitTick = !1;
      const queueWait = (w, timedOut) => {
          (w.flags & 8 && waits.delete(w.id),
            (w.due = w.ms === 4294967295 ? 1 / 0 : performance.now() + w.ms),
            (globalThis.__frameQ ??= []).push(() => {
              w.dead || callGuest(w.cb, w.ctx, timedOut ? 1 : 0);
            }));
        },
        tickWaits = () => {
          waitTick = !1;
          const now = performance.now();
          for (const w of waits.values()) w.due <= now && queueWait(w, !0);
          [...waits.values()].some((w) => w.due !== 1 / 0) &&
            ((waitTick = !0), (globalThis.__frameQ ??= []).push(tickWaits));
        };
      sh[K + "RegisterWaitForSingleObject"] = (ph, h, cb, ctx) => {
        const id = nextWait,
          flags = so.stackArg(5);
        nextWait += 4;
        const t = Number(so.stackArg(4)) >>> 0;
        return (
          waits.set(id, {
            id,
            h: Number(h) >>> 0,
            cb,
            ctx,
            ms: t,
            flags: Number(flags) >>> 0,
            due: t === 4294967295 ? 1 / 0 : performance.now() + t,
          }),
          ph && dv().setBigUint64(Number(ph), BigInt(id), !0),
          t !== 4294967295 && !waitTick && ((waitTick = !0), (globalThis.__frameQ ??= []).push(tickWaits)),
          1n
        );
      };
      const unregWait = (id) => {
        const w = waits.get(Number(id) >>> 0);
        return (w && ((w.dead = !0), waits.delete(w.id)), 1n);
      };
      ((sh[K + "UnregisterWait"] = unregWait), (sh[K + "UnregisterWaitEx"] = unregWait));
      const evs = new Map(),
        evNames = new Map(),
        evCreate = (k, wide, args) => {
          const f = sh[K + k];
          sh[K + k] = (...a) => {
            const h = Number(f(...a)) >>> 0;
            if (!h) return 0n;
            const ex = /Ex/.test(k),
              nameP = Number(ex ? a[1] : a[3]),
              fl = ex ? Number(a[2]) >>> 0 : 0,
              manual = ex ? (fl & 1) !== 0 : (Number(a[1]) & 255) !== 0,
              init = ex ? (fl & 2) !== 0 : (Number(a[2]) & 255) !== 0,
              name = nameP ? (wide ? readW(nameP) : readA(nameP))?.toLowerCase() : null;
            let o = name ? evNames.get(name) : null;
            return (
              o || ((o = { kind: "event", manual, signaled: init }), name && evNames.set(name, o)),
              evs.set(h, o),
              BigInt(h)
            );
          };
        };
      (evCreate("CreateEventA", !1),
        evCreate("CreateEventW", !0),
        evCreate("CreateEventExA", !1),
        evCreate("CreateEventExW", !0));
      for (const [k, wide] of [
        ["OpenEventA", !1],
        ["OpenEventW", !0],
      ]) {
        const f = sh[K + k];
        typeof f == "function" &&
          (sh[K + k] = (acc, inh, n) => {
            const h = Number(f(acc, inh, n)) >>> 0,
              o = h && evNames.get((wide ? readW(Number(n)) : readA(Number(n)))?.toLowerCase());
            return (o && evs.set(h, o), BigInt(h));
          });
      }
      ((sh[K + "SetEvent"] = (h) => {
        const hv = Number(h) >>> 0,
          o = evs.get(hv);
        o && (o.signaled = !0);
        for (const w of waits.values()) w.h === hv && queueWait(w, !1);
        return (wake(), 1n);
      }),
        (sh[K + "ResetEvent"] = (h) => {
          const o = evs.get(Number(h) >>> 0);
          return (o && (o.signaled = !1), 1n);
        }),
        (sh[K + "PulseEvent"] = (h) => {
          sh[K + "SetEvent"](h);
          const o = evs.get(Number(h) >>> 0);
          return (o && (o.signaled = !1), 1n);
        }));
      const syncOf = (h) => {
          const v = Number(h) >>> 0;
          return evs.get(v) ?? (syncObjs.get(v)?.kind === "sem" ? syncObjs.get(v) : null);
        },
        ready = (o) => (o.kind === "event" ? o.signaled : o.state > 0),
        take = (o) => {
          o.kind === "event" ? o.manual || (o.signaled = !1) : o.state--;
        },
        blockOn = (test, ms, label) => {
          if (test()) return !0;
          if (ms === 0) return !1;
          if (inThread()) throw (T.sleepFor?.(Math.min(ms, 100)), T.YIELD);
          if ((T?.runThreads?.(), test())) return !0;
          if (ms === 4294967295)
            return (
              once(
                "waitinf:" + label,
                `[geode] main thread INFINITE wait on ${label}: nothing can signal it while the game thread blocks, reported signaled`,
              ),
              null
            );
          const end = performance.now() + ms,
            cell = new Int32Array(new SharedArrayBuffer(4));
          for (; performance.now() < end;)
            if (
              (Atomics.wait(cell, 0, 0, Math.min(2, Math.max(0, end - performance.now()))), T?.runThreads?.(), test())
            )
              return !0;
          return !1;
        };
      for (const k of ["WaitForSingleObject", "WaitForSingleObjectEx"]) {
        const f = sh[K + k];
        sh[K + k] = (h, ms, alert) => {
          const o = syncOf(h);
          if (!o) return f(h, ms, alert);
          const r = blockOn(() => ready(o), Number(ms) >>> 0, `0x${(Number(h) >>> 0).toString(16)}`);
          return r === !1 ? 258n : (r && take(o), 0n);
        };
      }
      {
        const tp = new Map(),
          subs = new Map();
        let nextTp = 8192e3,
          nextSub = 1;
        const run = jsProc("__tp_run", (id) => {
            const s = subs.get(Number(id) >>> 0);
            return (
              s &&
                (callGuest(
                  s.o.cb,
                  BigInt(s.id),
                  s.o.ctx,
                  ...(s.o.kind === "cb" ? [] : [BigInt(s.o.id)]),
                  ...(s.o.kind === "wait" ? [BigInt(s.res)] : []),
                ),
                subs.delete(s.id),
                s.o.pending--),
              0n
            );
          }),
          submit = (o, res = 0) => {
            if (!T?.spawn) return !1;
            const s = { id: nextSub++, o, res };
            return (subs.set(s.id, s), o.pending++, T.spawn(BigInt(run), BigInt(s.id), 0n), !0);
          },
          make = (kind) => (cb, ctx) => {
            const id = nextTp;
            return (
              (nextTp += 16),
              tp.set(id, { id, kind, cb, ctx, pending: 0, due: 1 / 0, period: 0, h: 0 }),
              BigInt(id)
            );
          },
          obj = (p, kind) => {
            const o = tp.get(Number(p) >>> 0);
            return o && o.kind === kind ? o : null;
          },
          drain = (o, cancel) => {
            if (cancel) for (const [id, s] of subs) s.o === o && (subs.delete(id), o.pending--);
            blockOn(() => o.pending <= 0, 4294967294, "thread pool callbacks");
          };
        let ticking = !1;
        const tick = () => {
            ticking = !1;
            const now = performance.now();
            for (const o of tp.values())
              if (
                (o.kind === "timer" && o.due <= now && (submit(o), (o.due = o.period ? now + o.period : 1 / 0)),
                o.kind === "wait" && o.h)
              ) {
                const s = syncOf(o.h),
                  st = !s && T?.status?.(BigInt(o.h));
                (s ? ready(s) : st ? !st.alive : !1)
                  ? (s && take(s), (o.h = 0), (o.due = 1 / 0), submit(o, 0))
                  : o.due <= now && ((o.h = 0), (o.due = 1 / 0), submit(o, 258));
              }
            [...tp.values()].some((o) => o.due !== 1 / 0 || (o.kind === "wait" && o.h)) &&
              ((ticking = !0), (globalThis.__frameQ ??= []).push(tick));
          },
          arm = () => {
            ticking || ((ticking = !0), (globalThis.__frameQ ??= []).push(tick));
          },
          dueOf = (pft) => {
            if (!pft) return null;
            const v = dv().getBigInt64(Number(pft), !0);
            if (v < 0n) return performance.now() + Number(-v) / 1e4;
            const abs = Number(v / 10000n) - 116444736e5;
            return performance.now() + Math.max(0, abs - Date.now());
          };
        ((sh[K + "CreateThreadpoolWork"] = make("work")),
          (sh[K + "SubmitThreadpoolWork"] = (w) => {
            const o = obj(w, "work");
            o && submit(o);
          }),
          (sh[K + "WaitForThreadpoolWorkCallbacks"] = (w, cancel) => {
            const o = obj(w, "work");
            o && drain(o, (Number(cancel) & 255) !== 0);
          }),
          (sh[K + "CloseThreadpoolWork"] = (w) => {
            tp.delete(Number(w) >>> 0);
          }),
          (sh[K + "TrySubmitThreadpoolCallback"] = (cb, ctx) => {
            const id = make("cb")(cb, ctx),
              o = tp.get(Number(id));
            return ((o.oneShot = !0), submit(o) ? 1n : 0n);
          }),
          (sh[K + "CreateThreadpoolTimer"] = make("timer")),
          (sh[K + "SetThreadpoolTimer"] = (t, pft, period) => {
            const o = obj(t, "timer");
            if (!o) return;
            const due = dueOf(Number(pft));
            ((o.due = due ?? 1 / 0), (o.period = due === null ? 0 : Number(period) >>> 0), due !== null && arm());
          }),
          (sh[K + "SetThreadpoolTimerEx"] = (t, pft, period, win) => {
            const o = obj(t, "timer"),
              was = o ? o.due !== 1 / 0 : !1;
            return (sh[K + "SetThreadpoolTimer"](t, pft, period, win), was ? 1n : 0n);
          }),
          (sh[K + "IsThreadpoolTimerSet"] = (t) => {
            const o = obj(t, "timer");
            return o && o.due !== 1 / 0 ? 1n : 0n;
          }),
          (sh[K + "WaitForThreadpoolTimerCallbacks"] = (t, cancel) => {
            const o = obj(t, "timer");
            o && (Number(cancel) & 255 && (o.due = 1 / 0), drain(o, (Number(cancel) & 255) !== 0));
          }),
          (sh[K + "CloseThreadpoolTimer"] = (t) => {
            tp.delete(Number(t) >>> 0);
          }),
          (sh[K + "CreateThreadpoolWait"] = make("wait")),
          (sh[K + "SetThreadpoolWait"] = (w, h, pft) => {
            const o = obj(w, "wait");
            o && ((o.h = Number(h) >>> 0), (o.due = o.h ? (dueOf(Number(pft)) ?? 1 / 0) : 1 / 0), o.h && arm());
          }),
          (sh[K + "SetThreadpoolWaitEx"] = (w, h, pft) => {
            const o = obj(w, "wait"),
              was = !!o?.h;
            return (sh[K + "SetThreadpoolWait"](w, h, pft), was ? 1n : 0n);
          }),
          (sh[K + "WaitForThreadpoolWaitCallbacks"] = (w, cancel) => {
            const o = obj(w, "wait");
            o && (Number(cancel) & 255 && (o.h = 0), drain(o, (Number(cancel) & 255) !== 0));
          }),
          (sh[K + "CloseThreadpoolWait"] = (w) => {
            tp.delete(Number(w) >>> 0);
          }),
          (sh[K + "FreeLibraryWhenCallbackReturns"] = () => {}),
          (sh[K + "CallbackMayRunLong"] = () => 1n),
          (sh[K + "DisassociateCurrentThreadFromCallback"] = () => {}),
          (sh[K + "CreateThreadpool"] = () => {
            const id = nextTp;
            return ((nextTp += 16), BigInt(id));
          }),
          (sh[K + "CloseThreadpool"] = () => {}),
          (sh[K + "SetThreadpoolThreadMaximum"] = () => {}),
          (sh[K + "SetThreadpoolThreadMinimum"] = () => 1n));
      }
      {
        const maps = new Map(),
          named = new Map(),
          views = new Map();
        let nextMap = 8257536;
        const create = (wide) => (hFile, sec, prot2, hiSize) => {
            const loSize = Number(so.stackArg(4)) >>> 0,
              nameP = Number(so.stackArg(5)),
              size = Number(hiSize) * 4294967296 + loSize,
              hf = BigInt.asUintN(64, BigInt(hFile)),
              name = nameP ? (wide ? readW(nameP) : readA(nameP)) : "";
            if (name && named.has(name.toLowerCase())) {
              const id2 = nextMap;
              return ((nextMap += 4), maps.set(id2, named.get(name.toLowerCase())), (so.lastError = 183), BigInt(id2));
            }
            let m;
            if (hf === 0xffffffffffffffffn) {
              if (!size) return ((so.lastError = 87), 0n);
              const at = Number(so.alloc(size + 16));
              if (!at) return ((so.lastError = 8), 0n);
              (u8().fill(0, at, at + size), (m = { at, size, file: null, writable: (Number(prot2) & 204) !== 0 }));
            } else {
              const fsz = dv(),
                szp = Number(so.alloc(8)),
                flen = sh[K + "GetFileSizeEx"]?.(hFile, BigInt(szp)) ? Number(dv().getBigUint64(szp, !0)) : 0;
              so.releaseBlock?.(szp);
              const len = size || flen;
              if (!len) return ((so.lastError = 1006), 0n);
              const at = Number(so.alloc(len + 16));
              u8().fill(0, at, at + len);
              const pos = Number(so.alloc(16)),
                rd = Number(so.alloc(8));
              (sh[K + "SetFilePointerEx"]?.(hFile, 0n, BigInt(pos), 0n),
                sh[K + "ReadFile"]?.(hFile, BigInt(at), BigInt(Math.min(len, flen)), BigInt(rd), 0n),
                (m = { at, size: len, file: hf, writable: (Number(prot2) & 204) !== 0 }));
            }
            const id = nextMap;
            return (
              (nextMap += 4),
              maps.set(id, m),
              name && named.set(name.toLowerCase(), m),
              (so.lastError = 0),
              BigInt(id)
            );
          },
          writeBack = (v) => {
            const m = v.m;
            if (!m.file || !m.writable) return;
            const pos = Number(so.alloc(16)),
              wr = Number(so.alloc(8));
            (sh[K + "SetFilePointerEx"]?.(m.file, BigInt(v.off), BigInt(pos), 0n),
              sh[K + "WriteFile"]?.(m.file, BigInt(m.at + v.off), BigInt(v.len), BigInt(wr), 0n));
          },
          map2 = (h, acc, offHi, offLo, n) => {
            const m = maps.get(Number(h) >>> 0);
            if (!m) return ((so.lastError = 6), 0n);
            const off = Number(offHi) * 4294967296 + (Number(offLo) >>> 0),
              len = Number(n) || m.size - off;
            return off > m.size || off + len > m.size
              ? ((so.lastError = 8), 0n)
              : (views.set(m.at + off, { m, off, len }), BigInt(m.at + off));
          };
        ((sh[K + "CreateFileMappingA"] = create(!1)),
          (sh[K + "CreateFileMappingW"] = create(!0)),
          (sh[K + "CreateFileMappingFromApp"] = (hFile, sec, prot2, size, name) =>
            create(!0)(hFile, sec, prot2, BigInt(Number(BigInt.asUintN(64, BigInt(size)) >> 32n)))));
        const open = (wide) => (acc, inh, n) => {
          const nm = (wide ? readW(Number(n)) : readA(Number(n)))?.toLowerCase(),
            m = nm && named.get(nm);
          if (!m) return ((so.lastError = 2), 0n);
          const id = nextMap;
          return ((nextMap += 4), maps.set(id, m), BigInt(id));
        };
        ((sh[K + "OpenFileMappingA"] = open(!1)),
          (sh[K + "OpenFileMappingW"] = open(!0)),
          (sh[K + "MapViewOfFile"] = (h, acc, hi, lo) => map2(h, acc, hi, lo, so.stackArg(4))),
          (sh[K + "MapViewOfFileEx"] = (h, acc, hi, lo) => map2(h, acc, hi, lo, so.stackArg(4))),
          (sh[K + "MapViewOfFileFromApp"] = (h, acc, off, n) => {
            const o = BigInt.asUintN(64, BigInt(off));
            return map2(h, acc, o >> 32n, o & 0xffffffffn, n);
          }),
          (sh[K + "FlushViewOfFile"] = (p) => {
            const v = views.get(Number(p) >>> 0);
            return (v && writeBack(v), 1n);
          }),
          (sh[K + "UnmapViewOfFile"] = (p) => {
            const v = views.get(Number(p) >>> 0);
            return v ? (writeBack(v), views.delete(Number(p) >>> 0), 1n) : ((so.lastError = 487), 0n);
          }),
          (sh[K + "UnmapViewOfFileEx"] = (p) => sh[K + "UnmapViewOfFile"](p)));
        const close = sh[K + "CloseHandle"];
        sh[K + "CloseHandle"] = (h) => (maps.delete(Number(h) >>> 0) ? 1n : close(h));
      }
      {
        const H = (p) => Number(p);
        ((sh[K + "InitializeSListHead"] = (p) => {
          u8().fill(0, H(p), H(p) + 16);
        }),
          (sh[K + "InterlockedPushEntrySList"] = (head, e) => {
            const d = dv(),
              h = H(head),
              old2 = d.getBigUint64(h + 8, !0);
            return (
              d.setBigUint64(H(e), old2, !0),
              d.setBigUint64(h + 8, BigInt(H(e)), !0),
              d.setUint16(h, (d.getUint16(h, !0) + 1) & 65535, !0),
              old2
            );
          }),
          (sh[K + "InterlockedPopEntrySList"] = (head) => {
            const d = dv(),
              h = H(head),
              top = d.getBigUint64(h + 8, !0);
            return top
              ? (d.setBigUint64(h + 8, d.getBigUint64(Number(top), !0), !0),
                d.setUint16(h, Math.max(0, d.getUint16(h, !0) - 1), !0),
                top)
              : 0n;
          }),
          (sh[K + "InterlockedFlushSList"] = (head) => {
            const d = dv(),
              h = H(head),
              top = d.getBigUint64(h + 8, !0);
            return (d.setBigUint64(h + 8, 0n, !0), d.setUint16(h, 0, !0), top);
          }),
          (sh[K + "QueryDepthSList"] = (head) => BigInt(dv().getUint16(H(head), !0))),
          (sh[K + "InterlockedPushListSListEx"] = (head, list, end, n) => {
            const d = dv(),
              h = H(head),
              old2 = d.getBigUint64(h + 8, !0);
            return (
              d.setBigUint64(H(end), old2, !0),
              d.setBigUint64(h + 8, BigInt(H(list)), !0),
              d.setUint16(h, (d.getUint16(h, !0) + (Number(n) >>> 0)) & 65535, !0),
              old2
            );
          }),
          (sh["ntdll.dll!RtlFirstEntrySList"] = (head) => dv().getBigUint64(H(head) + 8, !0)));
      }
      for (const k of ["WaitForMultipleObjects", "WaitForMultipleObjectsEx"]) {
        const f = sh[K + k];
        typeof f == "function" &&
          (sh[K + k] = (n, hs, all, ms) => {
            const c = Math.min(64, Number(n) >>> 0),
              list = [];
            for (let i = 0; i < c; i++) list.push(syncOf(dv().getBigUint64(Number(hs) + i * 8, !0)));
            if (!c || list.some((o) => !o)) return f(n, hs, all, ms);
            const every = (Number(all) & 255) !== 0;
            let hit = -1;
            const r = blockOn(
              () => (every ? list.every(ready) : ((hit = list.findIndex(ready)), hit >= 0)),
              Number(ms) >>> 0,
              `${c} objects`,
            );
            return r === !1 ? 258n : every ? (list.forEach(take), 0n) : r ? (take(list[hit]), BigInt(hit)) : 0n;
          });
      }
      ((sh["vcruntime140.dll!__RTCastToVoid"] ??= (p) => {
        const o = Number(p) >>> 0;
        if (!o) return 0n;
        try {
          const d = dv(),
            col = q32(d, q32(d, o) - 8);
          if (d.getUint32(col, !0) !== 1) return 0n;
          let r = o - d.getUint32(col + 4, !0);
          const cd = d.getUint32(col + 8, !0);
          return (cd && (r -= d.getInt32(o - cd, !0)), BigInt(r >>> 0));
        } catch {
          return 0n;
        }
      }),
        (sh["vcruntime140.dll!__RTtypeid"] = (p) => {
          const o = Number(p) >>> 0;
          if (!o) return 0n;
          try {
            const d = dv(),
              col = q32(d, q32(d, o) - 8);
            return d.getUint32(col, !0) !== 1
              ? 0n
              : BigInt(col - d.getUint32(col + 20, !0) + d.getUint32(col + 12, !0));
          } catch {
            return 0n;
          }
        }));
      const loadedMods = () => mods.filter((m) => u8()[m.base] === 77),
        enumMods = (hp, arr, cb, need) => {
          const list = loadedMods(),
            d = dv(),
            n = Math.min(list.length, Math.floor((Number(cb) >>> 0) / 8));
          for (let i = 0; i < n; i++) d.setBigUint64(Number(arr) + i * 8, BigInt(list[i].base), !0);
          return (need && d.setUint32(Number(need), list.length * 8, !0), 1n);
        },
        modInfo = (hp, hm, out, cb) => {
          const m = hm ? modByBase(Number(hm) >>> 0) : exe;
          if (!m || Number(cb) >>> 0 < 24) return ((so.lastError = 87), 0n);
          const d = dv(),
            o = Number(out);
          return (
            d.setBigUint64(o, BigInt(m.base), !0),
            d.setUint32(o + 8, m.sizeOfImage ?? m.size, !0),
            d.setBigUint64(o + 16, BigInt(m.entry ?? 0), !0),
            1n
          );
        },
        baseName = (wide) => (hp, hm, buf, len) => {
          const m = hm ? modByBase(Number(hm) >>> 0) : exe;
          return m
            ? BigInt(wide ? writeW(Number(buf), m.name, Number(len)) : writeA(Number(buf), m.name, Number(len)))
            : ((so.lastError = 126), 0n);
        };
      for (const pre of [K + "K32", "psapi.dll!"])
        ((sh[pre + "EnumProcessModules"] = enumMods),
          (sh[pre + "EnumProcessModulesEx"] = (hp, arr, cb, need) => enumMods(hp, arr, cb, need)),
          (sh[pre + "GetModuleInformation"] = modInfo),
          (sh[pre + "GetModuleBaseNameW"] = baseName(!0)),
          (sh[pre + "GetModuleBaseNameA"] = baseName(!1)),
          (sh[pre + "GetModuleFileNameExW"] = (hp, hm, buf, len) => sh[K + "GetModuleFileNameW"](hm, buf, len)),
          (sh[pre + "GetModuleFileNameExA"] = (hp, hm, buf, len) => sh[K + "GetModuleFileNameA"](hm, buf, len)));
      const MEM_MAX = 4 * 1024 * 1024 * 1024,
        memNow = () => {
          const used = exp.m.buffer.byteLength;
          return { used, avail: Math.max(0, MEM_MAX - used), load: Math.min(100, Math.round((used * 100) / MEM_MAX)) };
        };
      ((sh[K + "GlobalMemoryStatusEx"] = (p) => {
        const a = Number(p);
        if (!a || dv().getUint32(a, !0) !== 64) return ((so.lastError = 87), 0n);
        const d = dv(),
          m = memNow();
        d.setUint32(a + 4, m.load, !0);
        for (const o of [8, 24, 40]) d.setBigUint64(a + o, BigInt(MEM_MAX), !0);
        for (const o of [16, 32, 48]) d.setBigUint64(a + o, BigInt(m.avail), !0);
        return (d.setBigUint64(a + 56, 0n, !0), 1n);
      }),
        (sh[K + "GlobalMemoryStatus"] = (p) => {
          const a = Number(p);
          if (!a) return;
          const d = dv(),
            m = memNow(),
            cap = (v) => Math.min(v, 4294967295);
          (d.setUint32(a, 32, !0), d.setUint32(a + 4, m.load, !0));
          for (const o of [8, 16, 24]) d.setUint32(a + o, cap(MEM_MAX), !0);
          for (const o of [12, 20, 28]) d.setUint32(a + o, cap(m.avail), !0);
        }),
        (sh[K + "GetPhysicallyInstalledSystemMemory"] = (p) =>
          p ? (dv().setBigUint64(Number(p), BigInt(MEM_MAX / 1024), !0), 1n) : ((so.lastError = 87), 0n)));
      const pmc = (hp, p, cb) => {
        const a = Number(p),
          n = Number(cb) >>> 0;
        if (!a || n < 72) return ((so.lastError = 24), 0n);
        const d = dv(),
          used = BigInt(exp.m.buffer.byteLength);
        (d.setUint32(a, Math.min(n, 80), !0), d.setUint32(a + 4, 0, !0));
        for (const o of [8, 16, 64]) d.setBigUint64(a + o, used, !0);
        for (const o of [24, 32, 40, 48, 56]) d.setBigUint64(a + o, 0n, !0);
        return (n >= 80 && d.setBigUint64(a + 72, used, !0), 1n);
      };
      for (const pre of [K + "K32", "psapi.dll!"]) sh[pre + "GetProcessMemoryInfo"] = pmc;
      const NCPU = 2;
      ((sh[K + "GetActiveProcessorCount"] = () => BigInt(NCPU)),
        (sh[K + "GetMaximumProcessorCount"] = () => BigInt(NCPU)));
      const waitMs = () => Number(BigInt.asIntN(32, BigInt(so.stackArg(4) ?? 0n)));
      ((sh[K + "GetQueuedCompletionStatusEx"] = (port, entries, count, pNum) => {
        pumpAfd();
        const q = ports.get(Number(port) >>> 0),
          n = Math.min(Number(count) >>> 0, q ? q.length : 0),
          d = dv();
        if ((pNum && d.setUint32(Number(pNum), n, !0), !n && waitMs() !== 0 && inThread())) throw T.YIELD;
        if (!n) return ((so.lastError = 258), 0n);
        for (let i = 0; i < n; i++) {
          const e = q.shift(),
            a = Number(entries) + i * 32;
          (d.setBigUint64(a, e.key, !0),
            d.setBigUint64(a + 8, e.ov, !0),
            d.setBigUint64(a + 16, 0n, !0),
            d.setUint32(a + 24, e.bytes, !0));
        }
        return 1n;
      }),
        (sh[K + "GetQueuedCompletionStatus"] = (port, pBytes, pKey, pOv) => {
          pumpAfd();
          const q = ports.get(Number(port) >>> 0);
          if (!q?.length && waitMs() !== 0 && inThread()) throw T.YIELD;
          const e = q?.shift(),
            d = dv();
          return e
            ? (pBytes && d.setUint32(Number(pBytes), e.bytes, !0),
              pKey && d.setBigUint64(Number(pKey), e.key, !0),
              pOv && d.setBigUint64(Number(pOv), e.ov, !0),
              1n)
            : (pOv && d.setBigUint64(Number(pOv), 0n, !0), (so.lastError = 258), 0n);
        }));
      const SD = "api-ms-win-crt-stdio-l1-1-0.dll!",
        TD = "api-ms-win-crt-time-l1-1-0.dll!";
      ((sh[SD + "_wfsopen"] = (p, m) => sh[SD + "_wfopen"](p, m)),
        (sh[SD + "_fsopen"] = (p, m) => sh[SD + "fopen"](p, m)),
        (sh[SD + "_fileno"] = () => -1n),
        (sh[SD + "_dup"] = () => -1n),
        (sh[SD + "_get_osfhandle"] = () => INVALID),
        (sh["api-ms-win-crt-math-l1-1-0.dll!_fdopen"] = () => 0n),
        (sh[SD + "_fdopen"] = () => 0n));
      for (const [k, src] of [
        ["_localtime64_s", "_localtime64"],
        ["_gmtime64_s", "_gmtime64"],
      ]) {
        const raw = sh[TD + src];
        sh[TD + k] = (dst, tp) => {
          if (!dst || !tp) return 22n;
          const rr = raw(tp),
            r = Number(Array.isArray(rr) ? rr[0] : rr);
          return r ? (u8().copyWithin(Number(dst), r, r + 36), 0n) : 22n;
        };
      }
      for (const [k, utc] of [
        ["_mktime64", !1],
        ["_mkgmtime64", !0],
        ["_mktime32", !1],
        ["_mkgmtime32", !0],
      ])
        sh[TD + k] = (tmp) => {
          const d = dv(),
            p = Number(tmp);
          if (!p) return -1n;
          const f = (i) => d.getInt32(p + i * 4, !0),
            ms = utc
              ? Date.UTC(f(5) + 1900, f(4), f(3), f(2), f(1), f(0))
              : new Date(f(5) + 1900, f(4), f(3), f(2), f(1), f(0)).getTime();
          if (!Number.isFinite(ms)) return -1n;
          const t = new Date(ms),
            g = utc
              ? [
                  t.getUTCSeconds(),
                  t.getUTCMinutes(),
                  t.getUTCHours(),
                  t.getUTCDate(),
                  t.getUTCMonth(),
                  t.getUTCFullYear() - 1900,
                  t.getUTCDay(),
                ]
              : [
                  t.getSeconds(),
                  t.getMinutes(),
                  t.getHours(),
                  t.getDate(),
                  t.getMonth(),
                  t.getFullYear() - 1900,
                  t.getDay(),
                ],
            y0 = utc ? Date.UTC(t.getUTCFullYear(), 0, 1) : new Date(t.getFullYear(), 0, 1).getTime();
          return (
            [...g, Math.floor((ms - y0) / 864e5)].forEach((v, i) => d.setInt32(p + i * 4, v, !0)),
            BigInt(Math.floor(ms / 1e3))
          );
        };
      ((sh["vcruntime140.dll!__std_exception_copy"] = (from, to) => {
        const d = dv(),
          f = Number(from),
          t = Number(to),
          what = q32(d, f);
        if (!u8()[f + 8] || !what) {
          (d.setBigUint64(t, BigInt(what), !0), (u8()[t + 8] = 0));
          return;
        }
        const m = u8();
        let n = 0;
        for (; m[what + n];) n++;
        const p = Number(so.alloc(n + 1));
        (u8().copyWithin(p, what, what + n), (u8()[p + n] = 0), d.setBigUint64(t, BigInt(p), !0), (u8()[t + 8] = 1));
      }),
        (sh["vcruntime140.dll!__std_exception_destroy"] = (data) => {
          const d = dv(),
            a = Number(data);
          (d.setBigUint64(a, 0n, !0), (u8()[a + 8] = 0));
        }));
      for (const dll of ["api-ms-win-crt-string-l1-1-0.dll", "ucrtbase.dll"])
        sh[dll + "!_strdup"] = (s) => {
          const p = Number(s);
          if (!p) return 0n;
          const m = u8();
          let n = 0;
          for (; m[p + n];) n++;
          const d = Number(so.alloc(n + 1));
          return (u8().copyWithin(d, p, p + n + 1), BigInt(d));
        };
      const SYSMSG = {
          2: "The system cannot find the file specified.",
          3: "The system cannot find the path specified.",
          5: "Access is denied.",
          6: "The handle is invalid.",
          8: "Not enough memory resources are available to process this command.",
          32: "The process cannot access the file because it is being used by another process.",
          50: "The request is not supported.",
          80: "The file exists.",
          87: "The parameter is incorrect.",
          120: "This function is not supported on this system.",
          122: "The data area passed to a system call is too small.",
          126: "The specified module could not be found.",
          127: "The specified procedure could not be found.",
          145: "The directory is not empty.",
          183: "Cannot create a file when that file already exists.",
          193: "%1 is not a valid Win32 application.",
          1114: "A dynamic link library (DLL) initialization routine failed.",
          1168: "Element not found.",
          10047: "An address incompatible with the requested protocol was used.",
        },
        formatMessage = (wide) => (flags, src, id) => {
          const f = Number(flags) >>> 0,
            text = f & 4096 ? SYSMSG[Number(id) >>> 0] : null;
          if (!text) return ((so.lastError = 317), 0n);
          const s =
              text +
              `\r
`,
            buf = Number(so.stackArg(4)),
            cap = Number(so.stackArg(5)) >>> 0,
            bytes = (s.length + 1) * (wide ? 2 : 1);
          let dst = buf;
          if (f & 256) ((dst = Number(so.alloc(bytes))), dv().setBigUint64(buf, BigInt(dst), !0));
          else if (s.length + 1 > cap) return ((so.lastError = 122), 0n);
          return (wide ? writeW(dst, s, s.length + 1) : writeA(dst, s, s.length + 1), BigInt(s.length));
        };
      ((sh[K + "FormatMessageA"] = formatMessage(!1)),
        (sh[K + "FormatMessageW"] = formatMessage(!0)),
        (sh[K + "LocalFree"] ??= () => 0n),
        (sh["vcruntime140.dll!__std_type_info_name"] = (data) => {
          const d = dv(),
            a = Number(data),
            cached = q32(d, a);
          if (cached) return BigInt(cached);
          const dec = readA(a + 8),
            s = undname(dec),
            p = Number(so.alloc(s.length + 1));
          return (writeA(p, s, s.length + 1), d.setBigUint64(a, BigInt(p), !0), BigInt(p));
        }));
      {
        const ABORT = "api-ms-win-crt-runtime-l1-1-0.dll!abort",
          cs = byName.get("libcocos2d.dll")?.exports["?compileShader@CCGLProgram@cocos2d@@AEAA_NPEAIIPEBD@Z"],
          prev = sh[ABORT];
        cs &&
          (sh[ABORT] = (...a) => {
            const ret = q32(dv(), Number(so.rspGlobal?.value ?? 0n) >>> 0),
              m = u8();
            if (
              [
                [187, 193],
                [209, 215],
              ].some(
                ([at, back]) =>
                  ret === cs + back &&
                  ((m[cs + at] === 255 && m[cs + at + 1] === 21) || (m[cs + at] === 49 && m[cs + at + 1] === 192)),
              )
            )
              return (
                once(
                  "csabort",
                  "[geode] shader compile failed: abort() skipped, compileShader returns false (Geode CompileShaderFix)",
                ),
                0n
              );
            if (prev) return prev(...a);
            const err = new Error(`GUEST TERMINATED: ${ABORT} (return address ${hex(ret)})`);
            throw ((err.guestCall = ABORT), err);
          });
      }
      {
        const f64b = new Float64Array(1),
          u64b = new BigUint64Array(f64b.buffer),
          f32b = new Float32Array(1),
          u32b = new Uint32Array(f32b.buffer),
          D = (x) => ((u64b[0] = BigInt.asUintN(64, BigInt(x))), f64b[0]),
          F = (x) => ((u32b[0] = Number(BigInt.asUintN(32, BigInt(x)))), f32b[0]),
          rD = (v) => ((f64b[0] = v), [0n, u64b[0]]),
          rF = (v) => ((f32b[0] = v), [0n, BigInt(u32b[0])]),
          I = (x) => Number(BigInt.asIntN(32, BigInt(x))),
          rem = (x, y) => {
            if (!isFinite(x) || y === 0 || isNaN(y)) return NaN;
            if (!isFinite(y)) return x;
            const q = x / y;
            let n = Math.round(q);
            return (Math.abs(q - Math.trunc(q)) === 0.5 && (n = 2 * Math.round(q / 2)), x - n * y);
          },
          cls = (v) =>
            isNaN(v) ? 2 : isFinite(v) ? (v === 0 ? 0 : Math.abs(v) < 22250738585072014e-324 ? -2 : -1) : 1,
          CM = "api-ms-win-crt-math-l1-1-0.dll!",
          put = (k, f) => {
            sh[k] ??= f;
          };
        (put(CM + "_hypotf", (a, b, c, d, x0, x1) => rF(Math.hypot(F(x0), F(x1)))),
          put(CM + "_ldclass", (a, b, c, d, x0) => BigInt(cls(D(x0)))),
          put(CM + "_dclass", (a, b, c, d, x0) => BigInt(cls(D(x0)))),
          put(CM + "ilogb", (a, b, c, d, x0) => {
            const v = D(x0);
            return BigInt(v === 0 ? -2147483648 : isFinite(v) ? Math.floor(Math.log2(Math.abs(v))) : 2147483647);
          }),
          put(CM + "modff", (a, b, c, d, x0) => {
            const v = F(x0),
              ip = Math.trunc(v);
            return (b && ((f32b[0] = ip), dv().setUint32(Number(b), u32b[0], !0)), rF(v - ip));
          }),
          put(CM + "remainder", (a, b, c, d, x0, x1) => rD(rem(D(x0), D(x1)))),
          put(CM + "remainderf", (a, b, c, d, x0, x1) => rF(rem(F(x0), F(x1)))),
          put(CM + "scalbn", (a, b, c, d, x0) => rD(D(x0) * 2 ** I(b))),
          put(CM + "fma", (a, b, c, d, x0, x1, x2) => rD(D(x0) * D(x1) + D(x2))),
          put(CM + "fmaf", (a, b, c, d, x0, x1, x2) => rF(Math.fround(F(x0) * F(x1) + F(x2)))),
          put("api-ms-win-crt-stdio-l1-1-0.dll!putchar", (ch) => BigInt(Number(ch) & 255)),
          put("api-ms-win-crt-runtime-l1-1-0.dll!system", () => -1n),
          put(CM + "nextafterf", (a, b, c, d, x0, x1) => {
            const x = F(x0),
              y = F(x1);
            if (isNaN(x) || isNaN(y)) return rF(NaN);
            if (x === y) return rF(y);
            if (x === 0) return ((u32b[0] = y > 0 ? 1 : 2147483649), [0n, BigInt(u32b[0])]);
            f32b[0] = x;
            const u = u32b[0] + ((x < y) === (x > 0) ? 1 : -1);
            return [0n, BigInt(u >>> 0)];
          }),
          put(CM + "nextafter", (a, b, c, d, x0, x1) => {
            const x = D(x0),
              y = D(x1);
            if (isNaN(x) || isNaN(y)) return rD(NaN);
            if (x === y) return rD(y);
            if (x === 0) return [0n, y > 0 ? 1n : 0x8000000000000001n];
            f64b[0] = x;
            return [0n, BigInt.asUintN(64, u64b[0] + ((x < y) === (x > 0) ? 1n : -1n))];
          }),
          put("msvcp140.dll!_Thrd_hardware_concurrency", () => 2n),
          put("msvcp140.dll!_Cnd_register_at_thread_exit", () => 0n),
          put("msvcp140.dll!_Cnd_unregister_at_thread_exit", () => 0n),
          put(K + "GetConsoleWindow", () => 0n),
          put(K + "FreeConsole", () => 1n),
          put(K + "SetConsoleTitleA", () => 1n),
          put(K + "SetConsoleTitleW", () => 1n));
        for (const k of ["FillConsoleOutputAttribute", "FillConsoleOutputCharacterA", "FillConsoleOutputCharacterW"])
          put(K + k, (h, v, n, xy, pw) => (pw && dv().setUint32(Number(pw), Number(n) >>> 0, !0), 1n));
        for (const k of [
          "CreateProcessW",
          "CreateProcessA",
          "CreateJobObjectW",
          "AssignProcessToJobObject",
          "SetInformationJobObject",
          "GetExitCodeProcess",
        ])
          put(K + k, () => ((so.lastError = 50), 0n));
        const U = "user32.dll!";
        (put(U + "GetSystemMenu", () => 0n),
          put(U + "DeleteMenu", () => 0n),
          put(U + "IsWindowVisible", () => 1n),
          put(U + "GetWindowThreadProcessId", (h, pid) => (pid && dv().setUint32(Number(pid), 4660, !0), 0x1000n)),
          put(U + "GetCursorInfo", (p) => {
            if (!p) return 0n;
            const d = dv(),
              a = Number(p);
            return (d.setUint32(a + 4, 1, !0), d.setBigUint64(a + 8, 0x10003n, !0), 1n);
          }));
      }
      ((sh["vcruntime140.dll!__std_type_info_hash"] ??= (data) => {
        const m = u8();
        let h = 0xcbf29ce484222325n;
        for (let p = Number(data) + 9; m[p]; p++) h = BigInt.asUintN(64, (h ^ BigInt(m[p])) * 0x100000001b3n);
        return h;
      }),
        (sh["vcruntime140.dll!__std_type_info_compare"] ??= (a, b) => {
          if (Number(a) === Number(b)) return 0n;
          const m = u8();
          for (let p = Number(a) + 9, q = Number(b) + 9; ; p++, q++)
            if (m[p] !== m[q] || !m[p]) return m[p] === m[q] ? 0n : m[p] < m[q] ? -1n : 1n;
        }),
        (globalThis.__winsock = installWinsock(sh, shimObj, {
          log,
          bridge: sockBridge,
          inThread,
          yieldFor: (ms, key) => {
            const ta = shimObj.threadApi;
            if (ta?.YIELD && ta.inThread?.()) throw (ta.sleepFor(ms, key), ta.YIELD);
          },
        })),
        vfs && (vfsApi = installVfs(sh, shimObj, { log, gameDir, ...vfs })),
        vfsApi && installFileDialogs(sh),
        side &&
          ((so.skipHi = Math.max(so.skipHi ?? 0, Number(side.index.skipHi) || 1073741824)),
          log(
            `[side] ${Object.keys(side.index.mods).length} side-module ids, heap skips 0x20000000..${hex(so.skipHi)} (heap at ${hex(so.heapPtr ?? 0)})`,
          )));
    },
    utf8 = new TextDecoder(),
    readStd = (p) => {
      const d = dv(),
        n = Number(d.getBigUint64(p + 16, !0)),
        at = Number(d.getBigUint64(p + 24, !0)) > 15 ? q32(d, p) : p;
      return utf8.decode(u8().slice(at, at + Math.min(n, 1 << 20)));
    },
    listNodes = (map2) => {
      const d = dv(),
        head = q32(d, map2 + 8),
        out = [];
      for (let n = q32(d, head), k = 0; n && n !== head && k < 4096; n = q32(d, n), k++) out.push(n + 16);
      return out;
    },
    installWeb = () => {
      const s = geode.syms ?? {};
      if (!s.webAddRequest || !s.webOnError || !s.opNew || !s.opDelete) {
        log("[geode-web] symbols missing: Geode web requests stay on cURL");
        return;
      }
      const sv = Number(so.alloc(16)),
        relayHosts = new Set(),
        failures = new Map(),
        waiting = [],
        directApi = new Map();
      let inflight = 0;
      const webSlots = (task) => {
          if (inflight >= 16) {
            waiting.push(task);
            return;
          }
          (inflight++,
            task().finally(() => {
              (inflight--, waiting.length && webSlots(waiting.shift()));
            }));
        },
        NO_CORS =
          /^https:\/\/(cdn\.geode-sdk\.org\/|api\.geode-sdk\.org\/v1\/mods\/[^/?]+\/(logo|versions\/[^/?]+\/download)|github\.com\/)/i,
        GEODE_API = /(^|\.)geode-sdk\.org$/i,
        FORBIDDEN =
          /^(host|connection|content-length|accept-encoding|cookie|origin|referer|user-agent|keep-alive|transfer-encoding|te|upgrade|expect)$/i,
        RELAY_RETRY = new Set([301, 302, 303, 307, 308, 429]),
        logged = new Map(),
        note = (url, t0, status, n) => {
          const k = status > 0 && status < 400 ? "" : url,
            c = (logged.get(k) ?? 0) + 1;
          (k && logged.set(k, c),
            (c <= 3 || c % 100 === 0) &&
              log(
                `[geode-web] ${url} -> ${status} (${n} bytes, ${Math.round(performance.now() - t0)} ms)${c > 3 ? `, failed ${c} times` : ""}`,
              ));
        },
        finish = (rd, url, t0, status, body) => {
          const n = body.length,
            buf = n ? Number(callGuest(s.opNew, n) & 0xffffffffn) : 0;
          (n && u8().set(body, buf),
            dv().setBigUint64(sv, BigInt(buf), !0),
            dv().setBigUint64(sv + 8, BigInt(n), !0),
            callGuest(s.webOnError, rd, status >>> 0, sv),
            buf && callGuest(s.opDelete, buf, n),
            note(url, t0, status, n));
        },
        readRequest = (impl, method, url) => {
          !/^[a-z][a-z0-9+.-]*:/i.test(url) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]|$)/i.test(url) && (url = "https://" + url);
          const d = dv(),
            params = listNodes(impl + 128).map(
              (v) => encodeURIComponent(readStd(v)) + "=" + encodeURIComponent(readStd(v + 32)),
            );
          params.length && (url += (url.includes("?") ? "&" : "?") + params.join("&"));
          const headers = {};
          for (const v of listNodes(impl + 64)) {
            const name = readStd(v);
            if (FORBIDDEN.test(name)) continue;
            const first = q32(d, v + 32),
              last = q32(d, v + 40),
              vals = [];
            for (let e = first; e < last && vals.length < 64; e += 32) vals.push(readStd(e));
            vals.length && (headers[name] = vals.join(", "));
          }
          let body;
          if (u8()[impl + 296]) {
            const b = q32(d, impl + 272),
              e = q32(d, impl + 280);
            e > b && (body = u8().slice(b, e));
          }
          return (
            (method ||= "GET"),
            method === "GET" && body && (method = "POST"),
            { method, url, headers, payload: method === "HEAD" ? void 0 : body }
          );
        },
        badUrl = (url) =>
          /^https?:\/\//i.test(url)
            ? !1
            : (log(`[geode-web] unexpected request layout (url "${url.slice(0, 80)}")`), !0),
        SFH_INDEX = "auto-nong-indexes/v2/sfh-index.min.json",
        SFH_TTL = 7 * 24 * 36e5,
        sfhSlim = (bytes) => {
      try {
        const v = JSON.parse(new TextDecoder().decode(bytes));
        const hosted = {};
        for (const [id, e] of Object.entries(v.nongs?.hosted ?? {}))
          if (e && e.name && e.artist && Array.isArray(e.songs))
            hosted[id] =
              e.url || e.startOffset
                ? {
                    name: e.name,
                    artist: e.artist,
                    songs: e.songs,
                    ...(e.url ? { url: e.url } : {}),
                    ...(e.startOffset ? { startOffset: e.startOffset } : {}),
                  }
                : { name: e.name, artist: e.artist, songs: e.songs };
        if (!Object.keys(hosted).length) return null;
        return new TextEncoder().encode(
          JSON.stringify({
            manifest: 1,
            name: v.name,
            id: v.id,
            url: v.url,
            description: v.description,
            nongs: { hosted },
          }),
        );
      } catch {
        return null;
      }
    },
        sfhCache = async (url, put) => {
      try {
        const c = await caches.open("gd-sfh-index");
        if (put) return void (await c.put(url, new Response(put, { headers: { "x-gd-at": String(Date.now()) } })));
        const r = await c.match(url);
        if (!r) return null;
        return Date.now() - Number(r.headers.get("x-gd-at") || 0) > SFH_TTL
          ? null
          : new Uint8Array(await r.arrayBuffer());
      } catch {
        return null;
      }
    },
        sfhIdle = async () => {
      const t0 = Date.now();
      while (Date.now() - t0 < 3e4) {
        if (globalThis.__menuReadyAt && Date.now() - globalThis.__menuReadyAt > 3e3) return true;
        await new Promise((r) => setTimeout(r, 250));
      }
      return false;
    },
        sfhIndex = async (url, queue) => {
      log(`[geode-web] sfh index requested: ${url}`);
      const cached = await sfhCache(url);
      if (cached) {
        await sfhIdle();
        log(`[geode-web] sfh index served slim from cache (${cached.length} bytes)`);
        return queue(200, cached);
      }
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const raw = new Uint8Array(await r.arrayBuffer());
        const slim = sfhSlim(raw) ?? raw;
        await sfhCache(url, slim);
        log(`[geode-web] sfh index slimmed ${raw.length} -> ${slim.length} bytes`);
        await sfhIdle();
        queue(200, slim);
      } catch (e) {
        const cached2 = await sfhCache(url);
        if (cached2) return queue(200, cached2);
        queue(-7, new TextEncoder().encode("Curl failed: Couldn't connect to server (" + (e?.message || e) + ")"));
      }
    },
        send = ({ method, url, headers, payload }, queue) => {
          if (method === "GET" && url.includes(SFH_INDEX)) return void sfhIndex(url, queue);
          const host = new URL(url).hostname,
            viaRelay = async () => {
              if (typeof globalThis.__gdRelayFetch == "function") {
                let res = null,
                  at = url;
                for (let i = 0, hops = 0; i < 4; i++) {
                  const r2 = await globalThis.__gdRelayFetch({
                    method,
                    url: at,
                    headers: Object.entries(headers),
                    body: payload ?? null,
                  });
                  if (!r2 || ((res = r2), !RELAY_RETRY.has(r2.status))) break;
                  const loc = r2.status >= 300 && r2.status < 400 && /(?:^|\s)location:\s*(\S+)/i.exec(String(r2.headers || ""));
                  if (loc && hops < 5) {
                    try {
                      ((at = new URL(loc[1], at).href), hops++, i--);
                    } catch {}
                  }
                }
                if (res) {
                  (NO_CORS.test(url) || relayHosts.add(host), queue(res.status, res.body));
                  return;
                }
              }
              const relay = String(globalThis.__gdRelay || "https://gd-relay.gdport.workers.dev").replace(/\/+$/, ""),
                r = await fetch(relay + "/gdhttp?u=" + encodeURIComponent(url), {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/octet-stream",
                    "X-GD-Method": method,
                    "X-GD-Headers": JSON.stringify(Object.entries(headers)),
                  },
                  body: payload ?? new Uint8Array(0),
                }),
                st = Number(r.headers.get("x-gd-status") || 0);
              if (r.status !== 200 || !st) throw new Error("relay HTTP " + r.status);
              (NO_CORS.test(url) || relayHosts.add(host), queue(st, new Uint8Array(await r.arrayBuffer())));
            },
            direct = (ms = 12e3) => {
              const ac = new AbortController(),
                t = setTimeout(() => ac.abort(), ms);
              return fetch(url, { method, headers, body: payload, redirect: "follow", signal: ac.signal }).then(
                async (r) => {
                  clearTimeout(t);
                  const rd = r.body?.getReader?.();
                  if (!rd) return void queue(r.status, new Uint8Array(await r.arrayBuffer()));
                  const parts = [],
                    cap = setTimeout(() => ac.abort(), 18e4);
                  let n = 0,
                    idle = 0;
                  const arm = () => (clearTimeout(idle), (idle = setTimeout(() => ac.abort(), 2e4)));
                  try {
                    for (arm(); ; ) {
                      const { done, value } = await rd.read();
                      if (done) break;
                      (parts.push(value), (n += value.length), arm());
                    }
                  } finally {
                    (clearTimeout(idle), clearTimeout(cap));
                  }
                  const out = new Uint8Array(n);
                  let o = 0;
                  for (const x of parts) (out.set(x, o), (o += x.length));
                  queue(r.status, out);
                },
                (e) => {
                  throw (clearTimeout(t), e);
                },
              );
            },
            apiFirst = () => {
              const ok = directApi.get(host);
              return ok === !1
                ? viaRelay().catch(direct)
                : direct(ok ? 12e3 : 4e3).then(
                    () => {
                      directApi.set(host, !0);
                    },
                    () => (directApi.set(host, !1), viaRelay()),
                  );
            },
            failLater = (ms, why) =>
              setTimeout(
                () => queue(-7, new TextEncoder().encode(`Curl failed: Couldn't connect to server (${why})`)),
                ms,
              ),
            blocked = () => {
              const f = failures.get(host);
              return !f || f.n < 3 || performance.now() >= f.until
                ? !1
                : (failLater(f.until - performance.now(), "retry later"), !0);
            };
          blocked() ||
            webSlots(() =>
              blocked()
                ? Promise.resolve()
                : (NO_CORS.test(url)
                    ? viaRelay().catch(direct)
                    : GEODE_API.test(host)
                      ? apiFirst()
                      : relayHosts.has(host)
                        ? viaRelay().catch(direct)
                        : direct().catch(viaRelay)
                  ).then(
                    () => failures.delete(host),
                    (e) => {
                      const n = (failures.get(host)?.n ?? 0) + 1,
                        ms = n <= 2 ? 0 : Math.min(3e4, 250 * 2 ** (n - 3));
                      (failures.set(host, { n, until: performance.now() + ms }),
                        n === 3 && log(`[geode-web] ${host} keeps failing: errors now delivered with a growing delay`),
                        failLater(ms, (e && e.message) || e));
                    },
                  ),
            );
        },
        shared = new Map(),
        sendShared = (req, queue) => {
          if (req.method !== "GET") {
            send(req, queue);
            return;
          }
          const k = req.url + " " + JSON.stringify(req.headers),
            now = performance.now(),
            e = shared.get(k);
          if (e?.waiting) {
            e.waiting.push(queue);
            return;
          }
          if (e && now - e.at < 1e3) {
            queue(e.status, e.bytes);
            return;
          }
          if (shared.size > 256) for (const [key, v] of shared) !v.waiting && now - v.at >= 1e3 && shared.delete(key);
          const entry = { waiting: [queue] };
          (shared.set(k, entry),
            send(req, (status, bytes) => {
              status >= 200 && status < 300
                ? shared.set(k, { at: performance.now(), status, bytes })
                : shared.delete(k);
              for (const q of entry.waiting) q(status, bytes);
            }));
        };
      (replaceFn(s.webAddRequest, (self, reqArg) => {
        const d = dv(),
          rd = q32(d, Number(reqArg)),
          impl = q32(d, rd + 16),
          req = readRequest(impl, readStd(impl), readStd(impl + 32)),
          t0 = performance.now();
        return (
          badUrl(req.url)
            ? (globalThis.__frameQ ??= []).push(() =>
                finish(rd, req.url, t0, -3, new TextEncoder().encode("Curl failed: URL using bad/illegal format or missing URL")),
              )
            : sendShared(req, (status, bytes) =>
                (globalThis.__frameQ ??= []).push(() => finish(rd, req.url, t0, status, bytes)),
              ),
          0n
        );
      }),
        installSyncWeb(s, readRequest, badUrl, sendShared, note),
        log("[geode-web] Geode web requests go through fetch"));
    },
    installSyncWeb = (s, readRequest, badUrl, send, note) => {
      const T = so.threadApi,
        ex = geode.exports ?? {},
        sendSync =
          ex[
            "?sendSync@WebRequest@web@utils@geode@@QEAA?AVWebResponse@234@V?$basic_string@DU?$char_traits@D@std@@V?$allocator@D@2@@std@@0PEAVMod@4@@Z"
          ],
        newResponse = ex["??0WebResponse@web@utils@geode@@QEAA@XZ"];
      if (!T?.inThread || !T.sleepFor || !sendSync || !newResponse || !exp.callfn_at) return;
      const answers = new Map();
      let nextKey = 0;
      const fnv = (b) => {
          let h = 2166136261;
          for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619);
          return (h >>> 0).toString(16) + ":" + b.length;
        },
        respond = (ret, status, body) => {
          callGuest(newResponse, ret);
          const n = body.length;
          let p = 0;
          if (n >= 4096) {
            const raw = Number(callGuest(s.opNew, n + 39) & 0xffffffffn);
            ((p = ((raw + 39) & 4294967264) >>> 0), dv().setBigUint64(p - 8, BigInt(raw), !0));
          } else n && (p = Number(callGuest(s.opNew, n) & 0xffffffffn));
          const d = dv(),
            impl = q32(d, ret);
          (d.setInt32(impl, status | 0, !0),
            n &&
              (u8().set(body, p),
              d.setBigUint64(impl + 8, BigInt(p), !0),
              d.setBigUint64(impl + 16, BigInt(p + n), !0),
              d.setBigUint64(impl + 24, BigInt(p + n), !0)));
        },
        dropStd = (p) => {
          const d = dv(),
            cap = Number(d.getBigUint64(p + 24, !0));
          if (cap >= 16) {
            let buf = q32(d, p),
              size = cap + 1;
            (size >= 4096 && ((buf = q32(d, buf - 8)), (size += 39)), callGuest(s.opDelete, buf, size));
          }
          const e = dv();
          (e.setBigUint64(p + 16, 0n, !0), e.setBigUint64(p + 24, 15n, !0), (u8()[p] = 0));
        };
      wrapFn(sendSync, (args, orig) => {
        if (!T.inThread()) return orig(args);
        const [self, ret, mp, up] = args.map((v) => Number(v) >>> 0),
          req = readRequest(q32(dv(), self), readStd(mp), readStd(up)),
          id = `${req.method} ${req.url} ${JSON.stringify(req.headers)} ${req.payload ? fnv(req.payload) : ""}`;
        let a = answers.get(id);
        if (!a) {
          const now = performance.now();
          for (const [k, v] of answers) v.res && now - v.at > 6e4 && answers.delete(k);
          ((a = { key: (4293918720 + (nextKey++ & 1048575)) >>> 0, at: now, res: null }), answers.set(id, a));
          const done = (status, bytes) => {
            ((a.res = [status, bytes]), (a.at = performance.now()), T.wake(a.key));
          };
          badUrl(req.url)
            ? done(-3, new TextEncoder().encode("Curl failed: URL using bad/illegal format or missing URL"))
            : send(req, (status, bytes) => {
                (note(req.url, now, status, bytes.length), done(status, bytes));
              });
        }
        if (!a.res) throw (T.sleepFor(1 / 0, a.key), T.YIELD);
        return (answers.delete(id), respond(ret, a.res[0], a.res[1]), dropStd(mp), dropStd(up), BigInt(ret));
      });
    },
    rttiName = (obj) => {
      try {
        const d = dv(),
          vt = q32(d, obj),
          col = q32(d, vt - 8),
          td = col - d.getUint32(col + 20, !0) + d.getUint32(col + 12, !0);
        return readA(td + 16);
      } catch {
        return "?";
      }
    },
    installGetPrio = () => {
      const m = u8(),
        va = [67585872, 67663616].find((a) => [72, 137, 92, 36, 24, 87, 72, 131, 236, 48, 72, 139, 5].every((b, i) => m[a + i] === b));
      if (!va) return;
      const ofk =
        byName.get("libcocos2d.dll")?.exports[
          "?objectForKey@CCDictionary@cocos2d@@QEAAPEAVCCObject@2@AEBV?$basic_string@DU?$char_traits@D@std@@V?$allocator@D@2@@std@@@Z"
        ];
      if (!ofk) return;
      let bad = 0;
      replaceFn(va, (self, key) => {
        const d = dv(),
          obj = Number(callGuest(ofk, q32(d, Number(self) + 328), key) & 0xffffffffn);
        if (!obj) return 99n;
        const size = Number(d.getBigUint64(obj + 72, !0)),
          cap = Number(d.getBigUint64(obj + 80, !0)),
          p = cap >= 16 ? q32(d, obj + 56) : obj + 56;
        if (size > 64 || cap < size || p < 4096 || p + size > d.byteLength)
          return (
            bad++ < 3 &&
              log(
                `[geode] getPrio: value for "${readStdAt(Number(key))}" is ${rttiName(obj)} @${hex(obj)} (size ${size}, cap ${cap})`,
              ),
            99n
          );
        const n = parseInt(utf8.decode(u8().slice(p, p + size)), 10);
        return BigInt.asUintN(64, BigInt(Number.isFinite(n) ? n | 0 : 0));
      });
    },
    readStdAt = (p) => {
      try {
        return readStd(p);
      } catch {
        return "?";
      }
    },
    installSetGuard = () => {
      const va = byName.get("libcocos2d.dll")?.exports["?addObject@CCSet@cocos2d@@QEAAXPEAVCCObject@2@@Z"];
      if (!va || !exp.callfn_at) return;
      const m = u8();
      if ([72, 137, 92, 36, 8, 72, 137, 116, 36, 16].some((b, i) => m[va + i] !== b)) return;
      let reported = 0;
      wrapFn(va, (args, orig) => {
        const self = Number(args[0]) >>> 0,
          obj = Number(args[1]) >>> 0,
          d = dv(),
          lim = d.byteLength - 40,
          ok = (p) => p > 4096 && p < lim;
        let bad = "";
        try {
          const set = ok(self) ? q32(d, self + 56) : 0,
            head = ok(set) ? q32(d, set) : 0;
          if (!ok(head) || d.getUint8(head + 25) !== 1) bad = "header";
          else {
            let n = q32(d, head + 8),
              steps = 0;
            for (ok(n) || (bad = "root"); !bad && !d.getUint8(n + 25);)
              ((n = q32(d, n + (q32(d, n + 32) < obj ? 16 : 0))),
                ok(n) ? ++steps > 64 && (bad = "cycle") : (bad = "node"));
          }
        } catch {
          bad = "read";
        }
        return bad
          ? (reported++ < 3 && log(`[geode] CCSet @${hex(self)} is corrupt (${bad}); insert skipped`), 0n)
          : orig(args);
      });
    },
    installThunkFix = () => {
      const va = geode.exports?.["?followThunkFunction@Addresser@addresser@geode@@CA_J_J@Z"];
      if (!va || !exp.callfn_at) return log("[geode] followThunkFunction not found: hook address fix off");
      const valid = (a) => a > 4096 && a < dv().byteLength - 4096,
        isHandler = (a) => valid(a) && !!handlerRec(a),
        nearJump = (c) => (valid(c) && u8()[c] === 233 ? (c + 5 + dv().getInt32(c + 1, !0)) >>> 0 : -1);
      let kept = 0;
      wrapFn(va, (args, orig) => {
        const r = orig(args),
          t = Number(BigInt.asUintN(32, r)) >>> 0;
        if (!isHandler(t)) return r;
        const a = Number(args[0]) >>> 0,
          m = u8(),
          d = dv(),
          from = [a];
        valid(a) && m[a] === 255 && m[a + 1] === 37 && from.push(q32(d, a + 6 + d.getInt32(a + 2, !0)));
        for (const c of from)
          if (nearJump(c) === t)
            return (kept++ < 4 && log(`[geode] hook address ${hex(c)} kept off hook handler ${hex(t)}`), BigInt(c));
        return (once("thunkfix:" + t, `[geode] followThunkFunction(${hex(a)}) led to hook handler ${hex(t)}`), r);
      });
    },
    installFlipReset = () => {
      const m = u8(),
        sig = [72, 137, 92, 36, 32, 85, 86, 87, 65, 84, 65, 85, 65, 86, 65, 87],
        at = [
          [69447744, 69512240],
          [70537120, 70602880],
        ].find(([a]) => sig.every((b, i) => m[a + i] === b));
      if (!exp.callfn_at || !at) return;
      const key = Number(so.alloc(16));
      (dv().setInt32(key, 7, !0),
        wrapFn(at[0], (args, orig) => {
          const r = orig(args),
            lay = Number(args[0]) >>> 0;
          try {
            (callGuest(at[1], lay + 1064, key), dv().setUint16(lay + 1056, 0, !0));
          } catch {}
          return r;
        }));
    },
    WEB_DEFAULTS = [
      ["dankmeme.globed2\\settings.json", { "force-no-preload": !0 }],
      ["dankmeme.globed2\\save-slots-v2\\0.json", { "_saveslot-name": "Slot 1", "setting.core.preload.enabled": !1 }],
    ],
    seedSettings = () => {
      if (!(!vfs?.fileOverlay || !vfs.overlayKey)) {
        for (const [rel, vals] of WEB_DEFAULTS) {
          const k = vfs.overlayKey(`${gameDir}\\GeometryDash\\geode\\mods\\${rel}`);
          let cur = {};
          try {
            const old = vfs.fileOverlay.get(k);
            old && (cur = JSON.parse(new TextDecoder().decode(old)));
          } catch {
            cur = {};
          }
          const add = Object.entries(vals).filter(([key]) => !(key in cur));
          if (add.length) {
            for (const [key, v] of add) cur[key] = v;
            vfs.fileOverlay.set(k, new TextEncoder().encode(JSON.stringify(cur, null, 4)));
          }
        }
        if (side?.index?.mods?.["eclipse.eclipse-menu"] && side.index.mods["thesillydoggo.qolmod"]) {
          const k = vfs.overlayKey(`${gameDir}\\GeometryDash\\geode\\mods\\thesillydoggo.qolmod\\settings.json`);
          let cur = {};
          try {
            const old = vfs.fileOverlay.get(k);
            old && (cur = JSON.parse(new TextDecoder().decode(old)));
          } catch {
            cur = {};
          }
          const bind = cur["open-menu-keybind"];
          (bind === void 0 || JSON.stringify(bind) === JSON.stringify([{ key: 9, modifiers: 0 }])) &&
            ((cur["open-menu-keybind"] = [{ key: 192, modifiers: 0 }]),
            vfs.fileOverlay.set(k, new TextEncoder().encode(JSON.stringify(cur, null, 4))));
        }
      }
    },
    preEntry = ({ exp: e }) => {
      if (((booted = !0), seedSettings(), (exp = e), (hpBase = exp.c_hp ? exp.c_hp() : 0), !hpBase)) {
        log("[geode] build has no hook table (GDW_HOOKS=0): Geode disabled");
        return;
      }
      if (!geode) {
        log("[geode] geode.dll is not part of this build");
        return;
      }
      {
        const m8 = u8();
        for (const m of mods) {
          if (!m.hdr || m8[m.base] === 77) continue;
          const b = Uint8Array.from(atob(m.hdr), (c) => c.charCodeAt(0));
          m8.set(b, m.base);
        }
      }
      (log(
        `[geode] runtime: ${mods.length} modules, hook table ${hex(hpBase)}, preHandler ${hex(geode.pre)} postHandler ${hex(geode.post)}`,
      ),
        side && side.index.precompile === !0 && sidePrecompile(),
        initModule(geode),
        installWeb(),
        installGetPrio(),
        installSetGuard(),
        installThunkFix(),
        installFlipReset(),
        so.quarantineMax < 32768 && (so.quarantineMax = 32768));
      for (const [va, n] of pending) analyze(va, n);
      (pending.clear(),
        log(`[geode] after Geode DllMain: ${patched.size} patched functions, ${handlers.size} handlers`));
    },
    sideStacks = () => [
      { id: "main", sp: exp?.__stack_pointer?.value >>> 0 },
      ...(side?.rows ?? [])
        .filter((r) => !r.side.shared)
        .map((r) => ({ id: r.side.id, sp: r.side.sp.value >>> 0, sp0: r.side.sp0 })),
      ...(side?.rows.some((r) => r.side.shared)
        ? [{ id: "shared", mods: side.rows.filter((r) => r.side.shared).length }]
        : []),
    ];
  let sidesReady = side && typeof fetch == "function" ? sidePrefetch() : Promise.resolve();
  return {
    onImports,
    preEntry,
    sidesReady: (ms = 12e4) => (
      side && typeof fetch == "function" && (sidesReady = Promise.all([sidesReady, sidePrefetch()])),
      Promise.race([sidesReady, new Promise((r) => setTimeout(r, ms))])
    ),
    debug: {
      map,
      modAt,
      so: () => so,
      exp: () => exp,
      patched,
      handlers,
      wrapFn,
      replaceFn,
      side: () => side,
      sideStacks,
      mainFns: () => side && mainFns(),
      cxx: () => cxxDebug,
      sideLoad: (id) => sideLoad(id),
    },
    stats: () => ({
      patched: patched.size,
      handlers: handlers.size,
      regions: regions.length,
      inited: [...inited],
      side: (side?.rows ?? []).map((r) => r.side.id),
    }),
  };
}
