import { gunzip as gunzipSync } from "../lifter/dist2/src/gles1.js";
export const npath = (p) => String(p).replace(/\\/g, "/").replace(/\/+/g, "/").toLowerCase(),
  PACK = {
    on: !1,
    full: !1,
    files: new Map(),
    groups: {},
    resolve: new Map(),
    stat: new Map(),
    hits: 0,
    fallbacks: 0,
    lazyChunks: 0,
    info: null,
  },
  REC = { on: !1, resolve: {}, stat: {}, read: {} };
const CACHE = "gdweb-pack-v1",
  PAR = 10;
let cache = null,
  baseUrl = "",
  decrypt = null;
export function setDecrypt(fn) {
  decrypt = fn;
}
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
async function gunzip(u8) {
  const ds = new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(ds).arrayBuffer());
}
const chunkUrl = (c) => new URL(baseUrl + c.url, self.location.href).href;
async function loadChunk(c) {
  if (c.data) return 0;
  const url = chunkUrl(c);
  let raw = null,
    cached = 0;
  if (cache)
    try {
      const hit = await cache.match(url);
      hit && ((raw = new Uint8Array(await hit.arrayBuffer())), (cached = raw.length));
    } catch {}
  let fresh = !1;
  if (!raw) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(`pack chunk ${c.url}: HTTP ${r.status}`);
    ((raw = new Uint8Array(await r.arrayBuffer())), (fresh = !0));
  }
  let plain = decrypt ? decrypt(raw) : raw;
  if (hex(await crypto.subtle.digest("SHA-256", plain)) !== c.sha256) {
    if (fresh) throw new Error(`pack chunk ${c.url}: sha256 mismatch`);
    cache && (await cache.delete(url).catch(() => {}));
    const r = await fetch(url, { cache: "reload" });
    if (!r.ok) throw new Error(`pack chunk ${c.url}: HTTP ${r.status}`);
    if (
      ((raw = new Uint8Array(await r.arrayBuffer())),
      (cached = 0),
      (fresh = !0),
      (plain = decrypt ? decrypt(raw) : raw),
      hex(await crypto.subtle.digest("SHA-256", plain)) !== c.sha256)
    )
      throw new Error(`pack chunk ${c.url}: sha256 mismatch`);
  }
  fresh &&
    cache &&
    (await cache
      .put(url, new Response(raw, { headers: { "Content-Type": "application/octet-stream" } }))
      .catch(() => {}));
  const data = c.gz ? await gunzip(plain) : plain;
  if (data.length !== c.size) throw new Error(`pack chunk ${c.url}: size ${data.length} != ${c.size}`);
  return (c.data || (c.data = data), cached);
}
export async function loadGroups(names, onProgress = () => {}) {
  const cs = names.flatMap((g) => PACK.groups[g]?.chunks ?? []).filter((c) => c && !c.data),
    q = [...cs];
  let done = 0;
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (; q.length;) {
        const c = q.shift();
        try {
          await loadChunk(c);
        } catch {}
        onProgress(++done, cs.length);
      }
    }),
  );
  return cs.length;
}
function loadChunkSync(c) {
  const x = new XMLHttpRequest();
  if ((x.open("GET", chunkUrl(c), !1), (x.responseType = "arraybuffer"), x.send(), x.status !== 200))
    throw new Error(`pack chunk ${c.url}: HTTP ${x.status}`);
  const raw = new Uint8Array(x.response),
    plain = decrypt ? decrypt(raw) : raw,
    data = c.gz ? gunzipSync(plain) : plain;
  if (!data || data.length !== c.size) throw new Error(`pack chunk ${c.url}: bad data`);
  ((c.data = data),
    PACK.lazyChunks++,
    PACK.info && (PACK.info.lazy = PACK.lazyChunks),
    cache &&
      cache
        .put(chunkUrl(c), new Response(raw, { headers: { "Content-Type": "application/octet-stream" } }))
        .catch(() => {}));
}
export async function loadPack(
  base,
  { groups = ["core"], background = [], onProgress = () => {}, manifest = "manifest.json", gate = Promise.resolve() } = {},
) {
  const t0 = performance.now();
  baseUrl = base;
  const mres = await fetch(base + manifest, { cache: "no-store" });
  if (!mres.ok) throw new Error("no pack manifest (" + mres.status + ")");
  const man = decrypt
    ? JSON.parse(new TextDecoder().decode(decrypt(new Uint8Array(await mres.arrayBuffer()))))
    : await mres.json();
  if (man.format !== 3)
    throw new Error("pack manifest format " + man.format + " (expected 3 - rerun tools/pack-full.mjs)");
  try {
    cache = typeof caches < "u" ? await caches.open(CACHE) : null;
  } catch {
    cache = null;
  }
  ((PACK.chunkSize = man.chunkSize), (PACK.groups = {}));
  for (const g of Object.keys(man.groups)) PACK.groups[g] = { size: man.groups[g], chunks: [] };
  for (const c of man.chunks) PACK.groups[c.group].chunks[Math.floor(c.off / man.chunkSize)] = { ...c, data: null };
  ((PACK.files = new Map(Object.entries(man.files))),
    (PACK.roots = man.roots),
    (PACK.names = man.names ?? null),
    (PACK.namesAt = man.namesAt ?? null),
    (PACK.indexed = man.indexed.map((d) => winKey(d) + "\\")),
    (PACK.projRoot = winKey(man.roots[man.roots.length - 1]) + "\\"),
    (PACK.full = !0));
  const early = man.early ?? {},
    mine = groups.filter((g) => PACK.groups[g]),
    head = (g) => (early[g] > 0 ? PACK.groups[g].chunks.slice(0, early[g]) : PACK.groups[g].chunks),
    eager = mine.flatMap(head),
    bg = background.filter((g) => PACK.groups[g] && !groups.includes(g)),
    later = [
      ...bg.flatMap((g) => (early[g] > 0 ? PACK.groups[g].chunks.slice(0, early[g]) : [])),
      ...mine.flatMap((g) => (early[g] > 0 ? PACK.groups[g].chunks.slice(early[g]) : [])),
      ...bg.flatMap((g) => (early[g] > 0 ? PACK.groups[g].chunks.slice(early[g]) : PACK.groups[g].chunks)),
    ],
    total = eager.reduce((a, c) => a + c.stored, 0),
    first = new Set(eager);
  let loaded = 0,
    fromCache = 0,
    done = 0,
    eagerDone;
  const eagerP = new Promise((r) => {
      ((eagerDone = r), eager.length || r());
    }),
    queue = [...eager, ...later],
    pool = Promise.all(
      Array.from({ length: PAR }, async () => {
        for (; queue.length;) {
          const c = queue.shift();
          if (!first.has(c)) {
            try {
              await gate;
              await loadChunk(c);
            } catch (e) {
              "" + c.url + ((e && e.message) || e);
            }
            continue;
          }
          ((fromCache += await loadChunk(c)),
            (loaded += c.stored),
            done++,
            onProgress({ loaded, total, cached: fromCache, chunks: eager.length, done }),
            done === eager.length && eagerDone());
        }
      }),
    );
  return (
    await Promise.race([eagerP, pool]),
    (PACK.on = !0),
    (PACK.info = {
      version: man.version,
      groups: groups.join("+"),
      files: PACK.files.size,
      MB: +(eager.reduce((a, c) => a + c.size, 0) / 1048576).toFixed(1),
      storedMB: +(total / 1048576).toFixed(1),
      fromCacheMB: +(fromCache / 1048576).toFixed(1),
      ms: Math.round(performance.now() - t0),
    }),
    pool
      .then(async () => {
        if (cache) {
          const keep = new Set(man.chunks.map(chunkUrl));
          try {
            for (const req of await cache.keys()) keep.has(req.url) || (await cache.delete(req));
          } catch {}
        }
        PACK.info.background = background.join("+") + " done";
      })
      .catch(() => {}),
    PACK.info
  );
}
function winNorm(p) {
  p = String(p).replace(/\//g, "\\");
  const m = /^([A-Za-z]:)?(\\)?/.exec(p),
    dev = m[1] ?? "",
    abs = !!m[2],
    out = [];
  for (const seg of p.slice(m[0].length).split("\\"))
    if (!(!seg || seg === ".")) {
      if (seg === "..") {
        out.length && out[out.length - 1] !== ".." ? out.pop() : abs || out.push("..");
        continue;
      }
      out.push(seg);
    }
  return dev + (abs ? "\\" : "") + out.join("\\");
}
export const winKey = (p) => winNorm(p).toLowerCase();
const winJoin = (a, b) => winNorm(a + "\\" + b),
  winBase = (p) => {
    const s = String(p).split(/[\\/]/);
    return s[s.length - 1];
  },
  isFile = (full) => PACK.files.has(winKey(full));
function res0(p) {
  const clean = p.replace(/\//g, "\\").replace(/^\\+/, "");
  for (const r of PACK.roots) {
    const full = winJoin(r, clean);
    if (isFile(full)) return full;
    const base = winJoin(r, winBase(clean));
    if (isFile(base)) return base;
  }
  return null;
}
export function packResolve(p) {
  const r = res0(p);
  if (r) return r;
  const parts = p.split(/[\\/]+/).filter(Boolean);
  if (/^[A-Za-z]:$/.test(parts[0] ?? ""))
    for (let i = 1; i < parts.length - 1; i++) {
      const r2 = res0(parts.slice(i).join("\\"));
      if (r2) return r2;
    }
  return null;
}
export function packStat(p) {
  const k = winKey(p),
    e = PACK.files.get(k);
  if (e) return e[e.length - 1];
  if (!(
    k.startsWith(PACK.projRoot) &&
    !PACK.indexed.some((d) => k.startsWith(d)) &&
    k.slice(PACK.projRoot.length).includes("\\")
  ))
    return -1;
}
export function packRead(p) {
  if (!PACK.on) return null;
  const e = PACK.files.get(winKey(p));
  if (!e || e[0] === -1) return null;
  const [g, off, size] = e,
    grp = PACK.groups[g],
    CS = PACK.chunkSize,
    out = new Uint8Array(size);
  for (let pos = off; pos < off + size;) {
    const c = grp.chunks[Math.floor(pos / CS)];
    if (!c.data)
      try {
        loadChunkSync(c);
      } catch {
        try {
          loadChunkSync(c);
        } catch (e22) {
          return ("" + ((e22 && e22.message) || e22), null);
        }
      }
    const inC = pos - c.off,
      n = Math.min(c.size - inC, off + size - pos);
    (out.set(c.data.subarray(inC, inC + n), pos - off), (pos += n));
  }
  return (PACK.hits++, out);
}
