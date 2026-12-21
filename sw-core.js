const V = "85ef1db8739f";
const SHELL = "td-shell-" + V;
const SRC = ["https://cdn.jsdelivr.net/gh/vantexsupport/vx-shell@aa5aafab23f0d02ec3362671472597fd88f3c570","https://raw.githubusercontent.com/vantexsupport/vx-shell/aa5aafab23f0d02ec3362671472597fd88f3c570"];
const M = new Set(["/LICENSES.txt","/brand/inkcrane-white.svg","/brand/inkcrane-white.webp","/brand/mojheh-white.svg","/cloak/sc-180.png","/cloak/sc-192.png","/cloak/sc-512.png","/cloak/schoology.ico","/favicon.ico","/gh-fetch.js","/icon-180.png","/icon-192.png","/icon-32.png","/icon-512.png","/lifter/dist2/src/audio-backends.js","/lifter/dist2/src/cload.js","/lifter/dist2/src/fmod.js","/lifter/dist2/src/gdi.js","/lifter/dist2/src/gles1.js","/lifter/dist2/src/pako-inflate.js","/lifter/dist2/src/shimsrt.js","/lifter/dist2/src/webgl.js","/lifter/test/addr.json","/liquid-mask.png","/logo-512.webp","/logo-ring.png","/manifest-sc.webmanifest","/manifest.webmanifest","/page/asset-pack.js","/page/crypt.js","/page/defaultmods/geode.custom-keybinds.geode","/page/env-init.js","/page/gamepad-map.js","/page/gd-bismuth.js","/page/gd-boot.js","/page/gd-cxxeh.js","/page/gd-diag-ui.js","/page/gd-diag.js","/page/gd-discord.js","/page/gd-fastlevel.js","/page/gd-geode.js","/page/gd-httpq.js","/page/gd-ldm.js","/page/gd-mirror.js","/page/gd-modbuild.js","/page/gd-modbuild.js.bak-mhsrv","/page/gd-modupdate.js","/page/gd-net.js","/page/gd-netsock.js","/page/gd-status.js","/page/gd-tweaks.js","/page/gd-vfs.js","/page/gd-winsock.js","/page/gd-worker2.js","/page/gd-zip.js","/page/main2.js","/page/onG.log","/page/onGS.log","/page/onNS.log","/page/td-cloak.js","/page/td-live.js","/page/td-save.js","/page/td-stats.js","/page/touch.js","/relays.json","/robots.txt","/sidemods/alphalaneous.alphas_geode_utils/v1.2.5/3/mod.json","/sidemods/alphalaneous.happy_textures/v2.1.11/3/mod.json","/sidemods/anatom3000.bettercolorpicker/v1.2.5/3/mod.json","/sidemods/axiom.voicecontrol/v1.3.3/3/mod.json","/sidemods/bitz.darkmode_v4/v2.0.4/3/mod.json","/sidemods/camila314.pathfinder/v1.0.0-beta.243/3/mod.json","/sidemods/capeling.soggy-mod/v1.1.8/3/mod.json","/sidemods/capeling.startpos_switcher/v1.0.10/3/mod.json","/sidemods/cvolton.level-id-api/v2.0.0/3/mod.json","/sidemods/geode.custom-keybinds/v2.2.2/3/mod.json","/sidemods/geode.texture-loader/1.10.2/3/mod.json","/sidemods/hjfod.gdshare/1.6.0/3/mod.json","/sidemods/hjfod.gmd-api/1.5.0/3/mod.json","/sidemods/index.json","/sidemods/jackz.click-indicators/v1.0.99/3/mod.json","/sidemods/km7dev.gdps-switcher/2.0.0/3/mod.json","/sidemods/km7dev.server_api/v4.0.0/3/mod.json","/sidemods/lblazen.gdps_hub/v1.0.5/3/mod.json","/sidemods/memeking16.chatgd/v1.4.0/3/mod.json","/sidemods/pulse.input-buffer-custom/v2.89.3/3/mod.json","/sidemods/retr-seeds.json","/sidemods/saritahhh.youtubeshortsedit/v1.1.0/3/mod.json","/sidemods/tipp7.tutorial/v1.0.2/3/mod.json","/sidemods/uproxide.happy_textures/v2.1.14/3/mod.json","/sidemods/uproxide.textures/v2.1.4/3/mod.json","/sidemods/zakus.predictive-buffer/v1.6.0/3/mod.json","/sidemods91/index.json","/sidemods91/retr-seeds.json"]);
const PRE = ["/LICENSES.txt","/brand/inkcrane-white.svg","/brand/inkcrane-white.webp","/brand/mojheh-white.svg","/cloak/sc-180.png","/cloak/sc-192.png","/cloak/sc-512.png","/cloak/schoology.ico","/favicon.ico","/gh-fetch.js","/icon-180.png","/icon-192.png","/icon-32.png","/icon-512.png","/lifter/dist2/src/audio-backends.js","/lifter/dist2/src/cload.js","/lifter/dist2/src/fmod.js","/lifter/dist2/src/gdi.js","/lifter/dist2/src/gles1.js","/lifter/dist2/src/pako-inflate.js","/lifter/dist2/src/shimsrt.js","/lifter/dist2/src/webgl.js","/lifter/test/addr.json","/liquid-mask.png","/logo-512.webp","/logo-ring.png","/manifest-sc.webmanifest","/manifest.webmanifest","/page/asset-pack.js","/page/crypt.js","/page/defaultmods/geode.custom-keybinds.geode","/page/env-init.js","/page/gamepad-map.js","/page/gd-bismuth.js","/page/gd-boot.js","/page/gd-cxxeh.js","/page/gd-diag-ui.js","/page/gd-diag.js","/page/gd-discord.js","/page/gd-fastlevel.js","/page/gd-geode.js","/page/gd-httpq.js","/page/gd-ldm.js","/page/gd-mirror.js","/page/gd-modbuild.js","/page/gd-modbuild.js.bak-mhsrv","/page/gd-modupdate.js","/page/gd-net.js","/page/gd-netsock.js","/page/gd-status.js","/page/gd-tweaks.js","/page/gd-vfs.js","/page/gd-winsock.js","/page/gd-worker2.js","/page/gd-zip.js","/page/main2.js","/page/onG.log","/page/onGS.log","/page/onNS.log","/page/td-cloak.js","/page/td-live.js","/page/td-save.js","/page/td-stats.js","/page/touch.js","/relays.json","/robots.txt","/sidemods91/index.json","/sidemods91/retr-seeds.json","/index.html","/safari.html"];
const CACHEABLE = /\.(js|json|html|css|png|webp|ico|webmanifest|geode|txt|svg|woff2)$/;
const KEEP = ["td-wasm", "gh-v1", "gdweb-pack-v1", "gh-net", "td-bc-1", "gd-sfh-index"];
let B = "/";
try { B = new URL(self.registration.scope).pathname.replace(/[^/]*$/, "") || "/"; } catch {}
const K = (p) => B.slice(0, -1) + p;
const TYPES = { js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", json: "application/json", wasm: "application/wasm", css: "text/css", png: "image/png", webp: "image/webp", ico: "image/x-icon", svg: "image/svg+xml", txt: "text/plain; charset=utf-8", webmanifest: "application/manifest+json", woff2: "font/woff2", geode: "application/octet-stream" };
const hdrs = (p, src) => {
  const ext = ((/\.([a-z0-9]+)$/i.exec(p) || [])[1] || "").toLowerCase();
  return {
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Embedder-Policy": ext === "js" || ext === "mjs" ? "require-corp" : "credentialless",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Td-Src": String(src),
  };
};
const sig = (ms) => {
  const ac = new AbortController();
  setTimeout(() => ac.abort(), ms);
  return ac.signal;
};
const fromMirror = async (p) => {
  for (let i = 0; i < SRC.length; i++) {
    try {
      const r = await fetch(SRC[i] + p, { mode: "cors", credentials: "omit", signal: sig(i ? 12000 : 7000) });
      if (r.ok) return new Response(await r.arrayBuffer(), { status: 200, headers: hdrs(p, i) });
    } catch {}
  }
  return null;
};
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SHELL && !KEEP.includes(k) && (B === "/" || /^(td-|gd|gh-)/.test(k))) await caches.delete(k);
    await self.clients.claim();
  })());
});
let preDone = null;
const precache = () =>
  (preDone ??= (async () => {
    const c = await caches.open(SHELL);
    for (let i = 0; i < PRE.length; i += 6)
      await Promise.all(PRE.slice(i, i + 6).map(async (k) => {
        try {
          if (await c.match(K(k))) return;
          if (M.has(k)) {
            const m = await fromMirror(k);
            m && (await c.put(K(k), m));
          } else {
            const r = await fetch(K(k), { cache: "no-cache" });
            r.ok && r.type === "basic" && (await c.put(K(k), r));
          }
        } catch {}
      }));
  })().catch(() => (preDone = null)));
self.addEventListener("message", (e) => {
  e.data === "precache" && e.waitUntil(precache());
});
const wasm = async (r) => {
  const c = await caches.open("td-wasm");
  return (await c.match(r.url)) || new Response(null, { status: 404, headers: { "x-td-miss": "1" } });
};
const shell = async (r, nav) => {
  const c = await caches.open(SHELL);
  const hit = () => c.match(nav ? K(new URL(r.url).pathname === K("/safari.html") ? "/safari.html" : "/index.html") : r.url, { ignoreSearch: true });
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 8000);
  try {
    const n = await fetch(r, { signal: ac.signal });
    clearTimeout(t);
    if (n.status >= 500) { const h = await hit(); if (h) return h; }
    if (nav && n.status === 200 && n.type === "basic" && !n.headers.get("cross-origin-embedder-policy")) {
      const h = new Headers(n.headers);
      (h.set("Cross-Origin-Opener-Policy", "same-origin"), h.set("Cross-Origin-Embedder-Policy", "credentialless"));
      const body = await n.arrayBuffer();
      const u = new URL(r.url), k = u.pathname === K("/safari.html") ? "/safari.html" : u.pathname === B || u.pathname === K("/index.html") ? "/index.html" : null;
      const out = new Response(body, { status: 200, headers: h });
      k && c.put(K(k), out.clone()).catch(() => {});
      return out;
    }
    if (n.status === 200 && n.type === "basic") {
      const u = new URL(r.url);
      u.search = "";
      if (nav) {
        const k = u.pathname === K("/safari.html") ? "/safari.html" : u.pathname === B || u.pathname === K("/index.html") ? "/index.html" : null;
        k && c.put(K(k), n.clone()).catch(() => {});
      } else if (CACHEABLE.test(u.pathname) && u.pathname !== K("/sw.js")) c.put(u.href, n.clone()).catch(() => {});
    }
    return n;
  } catch (err) {
    clearTimeout(t);
    const h = await hit();
    if (h) return h;
    throw err;
  }
};
const mirrored = async (r, p) => {
  const c = await caches.open(SHELL);
  const hit = await c.match(K(p));
  if (hit) return hit;
  const m = await fromMirror(p);
  if (m) {
    c.put(K(p), m.clone()).catch(() => {});
    return m;
  }
  return shell(r, !1);
};
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  if (B !== "/" && !u.pathname.startsWith(B)) return;
  const p = B === "/" ? u.pathname : "/" + u.pathname.slice(B.length);
  if (u.searchParams.has("td") && /\.wasm$/.test(u.pathname)) { e.respondWith(wasm(r)); return; }
  if (r.headers.has("range")) return;
  if (r.mode !== "navigate" && M.has(p)) { e.respondWith(mirrored(r, p)); return; }
  e.respondWith(shell(r, r.mode === "navigate"));
});
