import { createMirror } from "./gd-mirror.js";
const DB = "gdweb-net",
  STORE = "cache",
  CACHEABLE =
    /\/(getGJLevels21|getGJGauntlets21|getGJMapPacks21|getGJDailyLevel|downloadGJLevel22|getGJSongInfo|getGJLevelLists|getGJUserInfo20|getGJScores20|getGJComments21|getGJCommentHistory|getGJLevelScores211|getGJLevelScoresPlat|getCustomContentURL|getGJTopArtists|getGJRewards|getGJChallenges|getGJSecretReward|getGJUsers20|getAccountURL)\.php$/i,
  STABLE = /\/(getGJGauntlets21|getGJMapPacks21|getCustomContentURL|getGJTopArtists)\.php$/i,
  FRESH = /\/getGJDailyLevel\.php$/i,
  LISTY = /\/(getGJLevels21|getGJLevelLists|getGJScores20|getGJComments21|getGJCommentHistory|getGJLevelScores211|getGJLevelScoresPlat|getGJUserInfo20)\.php$/i,
  DLOAD = /\/downloadGJLevel22\.php$/i,
  shown = new Map(),
  VOLATILE = /^(udid|uuid|gjp|gjp2|chk|rs|accountID|secret|binaryVersion|gameVersion|dvs)$/i,
  keyOf = (url, body) => {
    const u = url.replace(/^https?:\/\/(www\.)?/i, ""),
      q = body
        ? new TextDecoder()
            .decode(body)
            .split("&")
            .filter((kv) => !VOLATILE.test(kv.split("=")[0]))
            .sort()
            .join("&")
        : "";
    return u + "?" + q;
  },
  lastKey = (req) => {
    const t =
      ((req.body ? new TextDecoder().decode(req.body) : "").match(/(?:^|&)(type|special|weekly)=([^&]*)/) ?? [])[2] ??
      "";
    return "last:" + endpoint(req.url) + ":" + t;
  },
  SONGS = { 5642149: ["Year of Complextro", "Dexarson", "11.88"] },
  songFix = (req) => {
    if (endpoint(req.url) !== "getGJSongInfo") return null;
    const id = ((req.body ? new TextDecoder().decode(req.body) : "").match(/(?:^|&)songID=(\d+)/) ?? [])[1],
      s = id && SONGS[id];
    if (!s) return null;
    const url = encodeURIComponent(new URL("../songs/" + id + ".mp3", import.meta.url).href);
    return {
      status: 200,
      body: new TextEncoder().encode(
        `1~|~${id}~|~2~|~${s[0]}~|~3~|~0~|~4~|~${s[1]}~|~5~|~${s[2]}~|~6~|~~|~10~|~${url}~|~7~|~~|~8~|~1`,
      ),
      headers: "",
    };
  },
  isOwn = (req) => req.url.startsWith(new URL("../songs/", import.meta.url).href),
  ownSync = (req) => {
    try {
      const x = new XMLHttpRequest();
      return (
        x.open("GET", req.url, !1),
        (x.responseType = "arraybuffer"),
        x.send(null),
        { status: x.status, body: new Uint8Array(x.response || new ArrayBuffer(0)), headers: "" }
      );
    } catch {
      return null;
    }
  },
  ownAsync = (req) =>
    fetch(req.url)
      .then(async (r) => ({ status: r.status, body: new Uint8Array(await r.arrayBuffer()), headers: "" }))
      .catch(() => null),
  PUBLIC_HOST = /^([a-z0-9-]+\.)+[a-z][a-z0-9-]*[a-z]$/i,
  PRIVATE_HOST = /(^|\.)(localhost|local|internal|lan|home|arpa|test|invalid)$/i,
  relayable = (url) => {
    try {
      const u = new URL(url),
        h = u.hostname;
      return /^https?:$/.test(u.protocol) && PUBLIC_HOST.test(h) && !PRIVATE_HOST.test(h);
    } catch {
      return !1;
    }
  },
  SCRIPT_HOSTS =
    /(^|\.)(boomlings\.com|geometrydash\.com|robtopgames\.(com|net|org)|ngfiles\.com|newgrounds\.com|geometrydashfiles\.b-cdn\.net)$/i,
  viaAlias = (url) => {
    try {
      const u = new URL(url);
      return u.protocol !== "https:" || u.hostname === "www.google.com" || SCRIPT_HOSTS.test(u.hostname)
        ? url
        : "https://www.boomlings.com/__gd/" + u.host + u.pathname + u.search;
    } catch {
      return url;
    }
  },
  FS = "https://firestore.googleapis.com/v1/projects/gdport2/databases/(default)/documents",
  FS_KEY = "AIzaSyAZ871wups8yPTEqVbQ1mJupyJ1DZFqARg",
  FS_BASE = "firestore://gdport2",
  randHex = (n) =>
    Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join(""),
  sleep = (ms, signal) =>
    new Promise((res, rej) => {
      if (signal?.aborted) return rej(signal.reason);
      const t = setTimeout(res, ms);
      signal?.addEventListener(
        "abort",
        () => {
          (clearTimeout(t), rej(signal.reason));
        },
        { once: !0 },
      );
    }),
  groupOf = (b) =>
    /^https:\/\/script\.google(usercontent)?\.com\//.test(b)
      ? "gas"
      : b === FS_BASE
        ? "fs"
        : /159\.195\.14\.232|sslip\.io|nip\.io/.test(b)
          ? "vps"
          : /workers\.dev|pages\.dev|trycloudflare\.com/.test(b)
            ? "cf"
            : b,
  rank = (r) => (r.ms || 9e9) + (r.pen || 0),
  diverse = (list) => {
    const seen = new Set(),
      first = [],
      rest = [];
    for (const r of list.slice().sort((x, y) => rank(x) - rank(y)))
      ((seen.has(r.grp) ? rest : first).push(r), seen.add(r.grp));
    return [...first, ...rest];
  },
  rangeTotal = (raw) => {
    const m = /content-range[:\s]+bytes\s+\d+-\d+\/(\d+)/i.exec(raw || "");
    return m ? Number(m[1]) : 0;
  },
  endpoint = (url) => (url.match(/\/([A-Za-z0-9]+)\.php$/) ?? [])[1] ?? "",
  idb = () =>
    new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      ((r.onupgradeneeded = () => r.result.createObjectStore(STORE)),
        (r.onsuccess = () => res(r.result)),
        (r.onerror = () => rej(r.error)));
    });
export async function installNet({ relays = [], log = () => {}, async: asyncMode = !1 } = {}) {
  const mem = new Map();
  let db = null;
  try {
    ((db = await idb()),
      await new Promise((res) => {
        const t = db.transaction(STORE).objectStore(STORE).openCursor();
        ((t.onsuccess = () => {
          const c = t.result;
          if (!c) return res();
          (mem.set(c.key, c.value), c.continue());
        }),
          (t.onerror = () => res()));
      }));
  } catch {}
  const save = (k, v) => {
      if ((mem.set(k, v), db))
        try {
          db.transaction(STORE, "readwrite").objectStore(STORE).put(v, k);
        } catch {}
    },
    main = globalThis.__gdRelay ?? "",
    known = mem.get("__relays")?.list ?? [],
    isScript = (u) =>
      u.startsWith("https://script.google.com/") || u.startsWith("https://script.googleusercontent.com/"),
    ask = async (url) => {
      try {
        const j = await (await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4e3) })).json();
        return (Array.isArray(j) ? j : (j.relays ?? [])).filter(
          (u) => typeof u == "string" && u.startsWith("https://"),
        );
      } catch {
        return [];
      }
    },
    scripts = [...new Set([...relays, ...known].filter(isScript))],
    routes = [],
    seenBase = new Set(),
    lastProbe = mem.get("__probe")?.r ?? {},
    addRoute = (base, fs = !1) => {
      if (!base || seenBase.has(base)) return null;
      seenBase.add(base);
      const grp = fs ? "fs" : groupOf(base),
        was = lastProbe[base],
        r = { base, grp, pen: fs ? 2500 : grp === "gas" ? 800 : 0, dead: !1, fails: 0, ms: (was && !was[0] && was[1]) || 0 };
      return (fs && (r.fs = !0), routes.push(r), r);
    },
    resort = () => routes.sort((x, y) => x.dead - y.dead || rank(x) - rank(y)),
    probe = async (r) => {
      const t0 = performance.now();
      try {
        if (r.fs) {
          const res2 = await fetch(FS + "/gdrs/ping?key=" + FS_KEY, {
            cache: "no-store",
            signal: AbortSignal.timeout(5e3),
          });
          if (res2.status >= 500) throw new Error(String(res2.status));
        } else {
          const res = await fetch(isScript(r.base) ? r.base : r.base + "/health", {
            cache: "no-store",
            mode: isScript(r.base) ? "cors" : "no-cors",
            signal: AbortSignal.timeout(5e3),
          });
          if (isScript(r.base) && !res.ok) throw new Error(String(res.status));
          await res.text();
        }
        ((r.ms = performance.now() - t0), (r.dead = !1));
      } catch {
        r.dead = !0;
      }
      (resort(), r.dead || firstUp());
    };
  let firstUp = () => {};
  const anyUp = new Promise((res) => (firstUp = res));
  for (const base of [main, ...relays, ...known]) addRoute(base);
  (addRoute(FS_BASE, !0), resort());
  const probing = (async () => {
      const first = routes.map(probe),
        lists = await Promise.all([
          ask(new URL("../relays.json", import.meta.url).href),
          main ? ask(main + "/relays") : [],
          ...scripts.map(ask),
        ]),
        fresh = [...new Set(lists.flat())];
      fresh.length && ((known.length = 0), known.push(...fresh), save("__relays", { list: fresh, t: Date.now() }));
      const more = fresh.map((base) => addRoute(base)).filter(Boolean).map(probe);
      (await Promise.all([...first, ...more]),
        save("__probe", { t: Date.now(), r: Object.fromEntries(routes.map((r) => [r.base, [r.dead ? 1 : 0, Math.round(r.ms)]])) }),
        log(
          `[net] routes: ${routes.map((r) => (r.dead ? "x " : Math.round(r.ms) + "ms ") + r.base.replace(/^[a-z]+:\/\//, "").slice(0, 40)).join(", ")}`,
        ));
    })()
      .catch(() => {})
      .finally(() => firstUp()),
    netReady = Promise.race([anyUp, probing]);
  globalThis.__gdNetReady = probing;
  let allDeadAt = 0;
  const order = () => {
      const alive = diverse(routes.filter((r) => !r.dead));
      if (alive.length) return alive;
      if ((allDeadAt || (allDeadAt = Date.now()), Date.now() - allDeadAt < 3e4)) return [];
      allDeadAt = 0;
      for (const r of routes) r.dead = !1;
      return routes.slice();
    },
    b64 = (u8) => {
      let s = "";
      for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      return btoa(s);
    },
    unb64 = (s) => {
      const t = atob(s),
        o = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i);
      return o;
    },
    viaScript = (r, req, timeout) => {
      const x = new XMLHttpRequest();
      (x.open("POST", r.base, !1),
        (x.timeout = timeout),
        x.setRequestHeader("Content-Type", "text/plain;charset=utf-8"));
      const t0 = performance.now();
      try {
        x.send(
          JSON.stringify({ u: viaAlias(req.url), m: req.method, h: req.headers, b: req.body ? b64(req.body) : "" }),
        );
      } catch {
        return null;
      }
      if (((r.ms = performance.now() - t0), x.status !== 200)) return null;
      let j;
      try {
        j = JSON.parse(x.responseText);
      } catch {
        return null;
      }
      return !j || j.error || !j.s || j.s >= 500 ? null : { status: j.s, body: unb64(j.b ?? ""), headers: "" };
    },
    viaRoute = (r, req, timeout) => {
      if (/^https:\/\/script\.google(usercontent)?\.com\//.test(r.base))
        return viaScript(r, req, Math.max(timeout, 15e3));
      const x = new XMLHttpRequest();
      (x.open("POST", r.base + "/gdhttp?u=" + encodeURIComponent(req.url), !1),
        (x.timeout = timeout),
        x.setRequestHeader("X-GD-Method", req.method),
        x.setRequestHeader("X-GD-Headers", JSON.stringify(req.headers)),
        (x.responseType = "arraybuffer"));
      const t0 = performance.now();
      try {
        x.send(req.body ? req.body.slice() : null);
      } catch {
        return null;
      }
      if (((r.ms = performance.now() - t0), x.status !== 200)) return null;
      const status = Number(x.getResponseHeader("X-GD-Status") ?? 0);
      if (status >= 500 || status === 0) return null;
      let headers = "";
      try {
        headers = decodeURIComponent(x.getResponseHeader("X-GD-RawHeaders") ?? "");
      } catch {}
      return { status, body: new Uint8Array(x.response), headers };
    },
    fromCache = (req, k) => {
      const hit =
        mem.get(k) ??
        (/getGJDailyLevel|getGJGauntlets21|getGJMapPacks21/i.test(req.url) ? mem.get(lastKey(req)) : null);
      return hit ? { status: 200, body: new Uint8Array(hit.body), headers: "" } : null;
    },
    refreshAsync = (req, k) => {
      const r = order().find((x) => !x.fs && !/script.google/.test(x.base));
      r &&
        fetch(r.base + "/gdhttp?u=" + encodeURIComponent(req.url), {
          method: "POST",
          headers: { "X-GD-Method": req.method, "X-GD-Headers": JSON.stringify(req.headers) },
          body: req.body ? req.body.slice() : null,
        })
          .then(async (res) => {
            const st = Number(res.headers.get("X-GD-Status") ?? 0),
              b = new Uint8Array(await res.arrayBuffer());
            res.ok && st === 200 && b.length && b[0] !== 45 && save(k, { body: b, t: Date.now() });
          })
          .catch(() => {});
    };
  let fsActive = 0;
  const fsSid = "v2" + randHex(6),
    FS_DOCS = "projects/gdport2/databases/(default)/documents",
    viaFirestore = async (r, req, timeout, stop, prog) => {
      const signal = stop ? AbortSignal.any([stop, AbortSignal.timeout(timeout)]) : AbortSignal.timeout(timeout),
        t0 = performance.now();
      try {
        for (; fsActive >= 6;) await sleep(200, signal);
        fsActive++;
        try {
          const id = randHex(16),
            str = (v) => ({ stringValue: v });
          if (
            !(
              await fetch(`${FS}/gdrq?documentId=${id}&key=${FS_KEY}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal,
                body: JSON.stringify({
                  fields: {
                    u: str(req.url),
                    m: str(req.method),
                    h: str(JSON.stringify(req.headers)),
                    b: str(req.body ? b64(req.body) : ""),
                    s: str(fsSid),
                    t: { timestampValue: new Date().toISOString() },
                  },
                }),
              })
            ).ok
          )
            return null;
          let wait = 150,
            meta = null;
          for (; !meta;) {
            (await sleep(wait, signal), (wait = Math.min(400, Math.round(wait * 1.3))));
            const g = await fetch(`${FS}/gdrs/${id}?key=${FS_KEY}`, { cache: "no-store", signal });
            if (g.status !== 404) {
              if (!g.ok) return null;
              meta = (await g.json()).fields;
            }
          }
          const st = Number(meta.st?.integerValue ?? 0),
            n = Number(meta.n?.integerValue ?? 0);
          if (meta.e?.stringValue || !st || st >= 500) return null;
          let body;
          if (!n) body = unb64(meta.d?.bytesValue ?? "");
          else {
            const z = Number(meta.z?.integerValue ?? 0);
            prog && (prog.z = z);
            const have = new Array(n).fill(null),
              busy = new Set();
            let got = 0,
              bad = !1;
            const batch = async (idx) => {
              const g = await fetch(`${FS}:batchGet?key=${FS_KEY}`, {
                method: "POST",
                signal,
                body: JSON.stringify({ documents: idx.map((i) => `${FS_DOCS}/gdrs/${id}_${i}`) }),
              });
              if (!g.ok) throw new Error(String(g.status));
              for (const e of await g.json()) {
                if (!e.found) continue;
                const i = Number(e.found.name.slice(e.found.name.lastIndexOf("_") + 1));
                have[i] ||
                  ((have[i] = unb64(e.found.fields.d.bytesValue)), got++, prog && (prog.got += have[i].length));
              }
            };
            if (
              (await Promise.all(
                Array.from({ length: Math.min(4, n) }, async () => {
                  let errs = 0;
                  for (; got < n && !bad;) {
                    const low = have.findIndex((x) => !x),
                      pick = [];
                    for (let i = low; i < n && i < low + 24 && pick.length < 5; i++)
                      !have[i] && !busy.has(i) && pick.push(i);
                    if (!pick.length) {
                      await sleep(80, signal);
                      continue;
                    }
                    pick.forEach((i) => busy.add(i));
                    const before = got;
                    try {
                      await batch(pick);
                    } catch {
                      (signal.aborted || ++errs > 4) && (bad = !0);
                    }
                    (pick.forEach((i) => busy.delete(i)), got === before && !bad && (await sleep(150, signal)));
                  }
                }),
              ),
              bad || have.some((p) => !p))
            )
              return null;
            body = new Uint8Array(have.reduce((x, p) => x + p.length, 0));
            let o = 0;
            for (const p of have) (body.set(p, o), (o += p.length));
          }
          return ((r.ms = performance.now() - t0), { status: st, body, headers: meta.rh?.stringValue ?? "" });
        } finally {
          fsActive--;
        }
      } catch {
        return null;
      }
    },
    viaRouteAsync = async (r, req, timeout, stop, short = !1, prog = null) => {
      if (r.fs) return viaFirestore(r, req, timeout, stop, prog);
      const script = isScript(r.base),
        t0 = performance.now(),
        limit = script && !short ? Math.max(timeout, 15e3) : timeout,
        signal = stop ? AbortSignal.any([stop, AbortSignal.timeout(limit)]) : AbortSignal.timeout(limit);
      try {
        const res = script
          ? await fetch(r.base, {
              method: "POST",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({
                u: viaAlias(req.url),
                m: req.method,
                h: req.headers,
                b: req.body ? b64(req.body) : "",
              }),
              signal,
            })
          : await fetch(r.base + "/gdhttp?u=" + encodeURIComponent(req.url), {
              method: "POST",
              headers: { "X-GD-Method": req.method, "X-GD-Headers": JSON.stringify(req.headers) },
              body: req.body ? req.body.slice() : null,
              signal,
            });
        if (((r.ms = performance.now() - t0), res.status !== 200))
          return (
            res.status === 403 &&
              /host not allowed/.test(await res.text().catch(() => "")) &&
              (r.denied ??= new Set()).add(hostOf(req.url)),
            null
          );
        if (script) {
          const j = await res.json();
          return (
            j?.error === "host not allowed" && (r.denied ??= new Set()).add(new URL(req.url).hostname),
            !j || j.error || !j.s || j.s >= 500 ? null : { status: j.s, body: unb64(j.b ?? ""), headers: "" }
          );
        }
        const status = Number(res.headers.get("X-GD-Status") ?? 0);
        if (status >= 500 || status === 0) return null;
        let headers = "";
        try {
          headers = decodeURIComponent(res.headers.get("X-GD-RawHeaders") ?? "");
        } catch {}
        return { status, body: new Uint8Array(await res.arrayBuffer()), headers };
      } catch {
        return null;
      }
    },
    keyFor = (req) => (req.method !== "HEAD" && CACHEABLE.test(req.url) ? keyOf(req.url, req.body) : null),
    quick = (req, k, refresh) => {
      if (!k) return null;
      const fixed = STABLE.test(req.url) || FRESH.test(req.url),
        mins = FRESH.test(req.url) || DLOAD.test(req.url) ? 60 : STABLE.test(req.url) ? 30 : LISTY.test(req.url) ? 10 : 0;
      if (!mins) return null;
      const hit = mem.get(k), now = Date.now();
      if (!hit || now - hit.t >= mins * 6e4) return null;
      if (!fixed && now - (shown.get(k) || 0) < 3e4) return null;
      return (shown.set(k, now), refresh(), { status: 200, body: new Uint8Array(hit.body), headers: "" });
    },
    accept = (req, k, r, res) => {
      r.fails = 0;
      const bad = res.body.length < 3 && res.body[0] === 45;
      if (k && res.status === 200 && res.body.length && !bad) {
        const v = { body: res.body.slice(), t: Date.now() };
        (save(k, v), save(lastKey(req), v));
      }
      if (bad) {
        const f = songFix(req);
        if (f) return f;
      }
      if (k && bad) {
        const c = fromCache(req, k);
        if (c)
          return (
            log(`[net] ${endpoint(req.url)} answered ${new TextDecoder().decode(res.body)}, using saved copy`),
            c
          );
      }
      return res;
    },
    reject = (r) => {
      (r.fails++, (r.dead = !0), log(`[net] route ${r.base || "same-origin"} failed (${r.fails})`));
    },
    offline = (req, k) => {
      const c = k ? fromCache(req, k) : null;
      return (c && log(`[net] offline: ${endpoint(req.url)} from saved copy`), c);
    },
    ASSET =
      /geometrydash(files|content)\.b-cdn\.net\/(?!news\/)|ngfiles\.com\/|newgrounds\.com\/audio\/download|\/(sync|backup)GJAccount[A-Za-z0-9]*\.php/i,
    slotPool = (n) => {
      let running = 0;
      const wait = [];
      return {
        take: () =>
          new Promise((r) => {
            running < n ? (running++, r()) : wait.push(r);
          }),
        free: () => {
          const w = wait.shift();
          w ? w() : running--;
        },
      };
    },
    gameSlots = slotPool(8),
    modSlots = slotPool(6),
    hostOf = (url) => {
      try {
        return new URL(url).hostname;
      } catch {
        return "";
      }
    },
    pathOf = (url) => {
      try {
        return new URL(url).pathname;
      } catch {
        return "";
      }
    },
    DOWNLOAD =
      /\.(geode|zip|7z|rar|dll|so|dylib|exe|wasm|bin|pak|mp3|ogg|wav|flac|m4a|mp4|webm|mkv|gz|tgz|tar|xz|zst)$|\/(downloads?|files|releases\/download)(\/|$)|\/(song|file)\/[^/]+$/i,
    slowAfter = (r) => (r.fs ? 0 : Math.min(8e3, Math.max(2500, (r.ms || 0) * 2.5))),
    fetchAsset = async (req, slots = gameSlots, limit = 6e4) => {
      await slots.take();
      try {
        const h = hostOf(req.url);
        for (let round = 0; round < 2; round++) {
          const now = Date.now(),
            usable = routes.filter((r) => !r.denied?.has(h)),
            shaky = (r) => r.dead || (r.badAt && now - r.badAt < 45e3),
            alive = diverse(usable.filter((r) => !shaky(r))),
            rest = diverse(usable.filter(shaky)),
            list = [...alive, ...((round && alive.length) || !alive.length ? rest : [])],
            res = await hedge(list, req, (r) => (shaky(r) ? Math.min(limit, 12e3) : limit), slowAfter, !1);
          if (res) return res;
          await new Promise((t) => setTimeout(t, 1500));
        }
        return null;
      } finally {
        slots.free();
      }
    },
    CHUNK = 3 << 20,
    piece = async (req, from, slots, limit) => {
      for (let tries = 0; tries < 3; tries++) {
        const res = await fetchAsset(
          { ...req, headers: [...req.headers, ["Range", `bytes=${from}-${from + CHUNK - 1}`]] },
          slots,
          limit,
        );
        if (res) return res;
        await new Promise((t) => setTimeout(t, 2e3));
      }
      return null;
    },
    fetchChunked = async (req, slots = gameSlots, limit = 6e4) => {
      if (req.method !== "GET" || req.body || req.headers.some(([k]) => /^range$/i.test(k)))
        return fetchAsset(req, slots, limit);
      const first = await piece(req, 0, slots, limit);
      if (first?.status === 416) return fetchAsset(req, slots, limit);
      if (!first || first.status !== 206)
        return first && first.status === 200 ? first : first && first.status < 300 ? null : first;
      const start = first.body.length,
        span = (t) => Math.max(0, Math.ceil((t - start) / CHUNK)),
        out = [];
      let whole = rangeTotal(first.headers),
        end = whole ? span(whole) : start < CHUNK ? 0 : 256,
        known = !!whole || start < CHUNK,
        next = 0,
        failed = !1;
      await Promise.all(
        Array.from({ length: 3 }, async () => {
          for (; !failed && next < end;) {
            const i = next++,
              res = await piece(req, start + i * CHUNK, slots, limit);
            if (i >= end) continue;
            if (res?.status === 416) {
              ((end = i), (known = !0));
              continue;
            }
            if (!res || res.status !== 206) {
              failed = !0;
              return;
            }
            out[i] = res.body;
            const t = rangeTotal(res.headers);
            (t && ((whole ||= t), (end = Math.min(end, span(t))), (known = !0)),
              res.body.length < CHUNK && ((end = Math.min(end, i + 1)), (known = !0)));
          }
        }),
      );
      if (failed || !known) return null;
      const parts = [first.body];
      for (let i = 0; i < end; i++) {
        if (!out[i]) return null;
        parts.push(out[i]);
      }
      const size = parts.reduce((x, p) => x + p.length, 0);
      if (whole && size !== whole) return null;
      const body = new Uint8Array(size);
      let o = 0;
      for (const p of parts) (body.set(p, o), (o += p.length));
      return { status: 200, body, headers: "" };
    },
    mirror = createMirror(),
    SONG_REPO = "https://raw.githubusercontent.com/vantexsupport/vx-songs/main/f/",
    SONG_PART = 15e5,
    songKey = async (url) => {
      const u = new URL(url),
        d = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(`https://${u.hostname.toLowerCase()}${u.pathname}`),
        );
      return Array.from(new Uint8Array(d).subarray(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
    },
    readExactly = async (res, n, prog) => {
      const out = new Uint8Array(n),
        rd = res.body.getReader();
      let o = 0;
      for (; o < n;) {
        const { done, value } = await rd.read();
        if (done) break;
        const take = Math.min(value.length, n - o);
        (out.set(value.subarray(0, take), o), (o += take), prog && (prog.got += take));
      }
      return (rd.cancel().catch(() => {}), o === n ? out : null);
    },
    cfSong = async (url, signal) => {
      try {
        const u = new URL(url);
        if (!/^(audio\.ngfiles\.com|geometrydashfiles\.b-cdn\.net)$/i.test(u.hostname)) return null;
        const r = await fetch("https://gd.getpristinerestorationarticles.com/p/s/" + u.hostname + u.pathname + u.search, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
        if (r.status !== 200) return null;
        const b = new Uint8Array(await r.arrayBuffer());
        return b.length > 41796 ? { status: 200, body: b, headers: "" } : null;
      } catch {
        return null;
      }
    },
    ghSong = async (url, signal, prog, onHit) => {
      try {
        const k = await songKey(url),
          href = SONG_REPO + k.slice(0, 2) + "/" + k,
          r0 = await fetch(href, { signal });
        if (!r0.ok) return (r0.body?.cancel().catch(() => {}), null);
        const len = Number(r0.headers.get("content-length") ?? 0);
        if (!len) return null;
        ((prog.len = len), onHit());
        const parts = len <= SONG_PART * 1.3 ? 1 : Math.min(6, Math.ceil(len / SONG_PART)),
          size = Math.ceil(len / parts),
          got = await Promise.all(
            Array.from({ length: parts }, async (_, i) => {
              if (!i) return readExactly(r0, Math.min(size, len), prog);
              const from = i * size,
                to = Math.min(len, from + size) - 1,
                r = await fetch(href, { signal, headers: { Range: `bytes=${from}-${to}` } });
              return r.status !== 206 ? (r.body?.cancel().catch(() => {}), null) : readExactly(r, to - from + 1, prog);
            }),
          );
        if (got.some((x) => !x)) return null;
        const body = new Uint8Array(len);
        return (got.forEach((x, i) => body.set(x, i * size)), { status: 200, body, headers: "" });
      } catch {
        return null;
      }
    },
    relaySong = (req, outer, noGas) =>
      new Promise((resolve) => {
        const h = hostOf(req.url),
          now0 = Date.now(),
          usable = routes.filter((r) => !r.dead && !r.denied?.has(h)),
          direct = diverse(usable.filter((r) => !r.fs && r.grp !== "gas")),
          fs = usable.filter((r) => r.fs),
          gas = noGas ? [] : diverse(usable.filter((r) => r.grp === "gas")),
          plan = [
            ...direct.map((r, i) => ({ r, at: i * 800 })),
            ...fs.map((r) => ({ r, at: direct.length ? 1200 : 0 })),
            ...gas.map((r) => ({ r, at: direct.length || fs.length ? 2500 : 0 })),
          ];
        if (!plan.length) return resolve(null);
        const stop = new AbortController(),
          prog = { z: 0, got: 0 };
        let done = !1,
          running = 0;
        const timers = [],
          finish = (v) => {
            done || ((done = !0), timers.forEach(clearTimeout), stop.abort(), resolve(v));
          };
        outer.addEventListener("abort", () => finish(null), { once: !0 });
        const launch = (e) => {
          if (!(done || e.started)) {
            if (e.r.grp === "gas" && prog.z && Date.now() - now0 < 7e3) {
              timers.push(setTimeout(() => launch(e), 7e3 - (Date.now() - now0)));
              return;
            }
            ((e.started = !0),
              running++,
              viaRouteAsync(e.r, req, 6e4, stop.signal, !1, e.r.fs ? prog : null).then((res) => {
                if ((running--, done)) return;
                if (res && res.status < 500) return ((e.r.dead = !1), (e.r.badAt = 0), finish(res));
                e.r.badAt = Date.now();
                const nx = plan.find((x) => !x.started);
                nx ? launch(nx) : running || finish(null);
              }));
          }
        };
        for (const e of plan) e.at ? timers.push(setTimeout(() => launch(e), e.at)) : launch(e);
      }),
    songRace = (req) =>
      new Promise((resolve) => {
        const stop = new AbortController(),
          gp = { len: 0, got: 0 };
        let done = !1,
          relays2 = !1,
          relayDone = !1,
          ghDone = !1,
          hit = !1;
        const timers = [],
          finish = (v) => {
            done || ((done = !0), timers.forEach(clearTimeout), stop.abort(), resolve(v));
          },
          startRelays = () => {
            relays2 ||
              done ||
              ((relays2 = !0),
              relaySong(req, stop.signal, hit).then((res) => {
                ((relayDone = !0), res ? finish(res) : ghDone && finish(null));
              }));
          };
        routes.some((r) => !r.dead && !r.fs && r.grp !== "gas" && r.grp !== "fs") && startRelays();
        const probe = setTimeout(startRelays, 1200);
        cfSong(req.url, stop.signal).then((res) => res && finish(res));
        (timers.push(probe),
          ghSong(req.url, stop.signal, gp, () => {
            ((hit = !0), clearTimeout(probe));
            const t0 = performance.now();
            timers.push(
              setTimeout(() => {
                const rate = gp.got / Math.max(1, performance.now() - t0);
                (!gp.got || (gp.len - gp.got) / rate > 3800) && startRelays();
              }, 1e3),
              setTimeout(startRelays, 12e3),
            );
          }).then((res) => {
            if (((ghDone = !0), res)) return finish(res);
            (relays2 || (hit = !1), startRelays(), relayDone && finish(null));
          }));
      }),
    isSong = (req) =>
      req.method === "GET" && !req.body && !req.headers.some(([k]) => /^range$/i.test(k)) && !mirror.has(req.url),
    withMirror = async (req) => {
      let res = null;
      if (isSong(req)) {
        await gameSlots.take();
        try {
          res = await songRace(req);
        } finally {
          gameSlots.free();
        }
      }
      if (((res ??= await fetchChunked(req)), res || req.method !== "GET" || !mirror.has(req.url))) return res;
      try {
        return await mirror.answer(req.url);
      } catch {
        return null;
      }
    },
    hedge = (list, req, limit, stagger = () => 1500, short = !0) =>
      new Promise((resolve) => {
        if (!list.length) return resolve(null);
        const stop = new AbortController();
        let next = 0,
          running = 0,
          done = !1,
          timer = 0;
        const finish = (v) => {
            done || ((done = !0), clearTimeout(timer), stop.abort(), resolve(v));
          },
          launch = () => {
            if (done || next >= list.length) return;
            const r = list[next++];
            (running++,
              clearTimeout(timer),
              next < list.length && (timer = setTimeout(launch, stagger(r))),
              viaRouteAsync(r, req, limit(r), stop.signal, short).then((res) => {
                if ((running--, !done)) {
                  if (res) return ((r.dead = !1), (r.badAt = 0), finish(res));
                  (r.denied?.has(hostOf(req.url)) || (r.badAt = Date.now()),
                    next < list.length ? launch() : running || finish(null));
                }
              }));
          };
        launch();
      });
  let liveFails = 0,
    liveDownUntil = 0;
  const liveApi = async (req) => {
      const h = hostOf(req.url),
        res = await hedge(
          diverse(routes.filter((r) => !r.dead && !r.fs && !r.denied?.has(h))).slice(0, 3),
          req,
          () => 9e3,
        );
      return (res ? (liveFails = 0) : ++liveFails >= 2 && (liveDownUntil = Date.now() + 9e4), res);
    },
    geodeFetch = async (req) => {
      const c = mirror.classify(req.url),
        snap = () => mirror.answer(req.url, { timeout: c.fn === "geode" ? 12e4 : 15e3 }).catch(() => null);
      if (c.kind === "static") return (await snap()) ?? fetchChunked(req, modSlots, 3e4);
      let tried = !1;
      if (Date.now() >= liveDownUntil) {
        tried = !0;
        const res = await liveApi(req);
        if (res) return res;
      }
      return (await snap()) ?? (tried ? null : liveApi(req));
    };
  let netSettled = !1;
  netReady.then(() => (netSettled = !0));
  globalThis.__gdRelayFetch = (req) => {
    if (!relayable(req.url)) return Promise.resolve(null);
    if (!netSettled) return netReady.then(() => globalThis.__gdRelayFetch(req));
    const r = { method: req.method ?? "GET", url: req.url, headers: req.headers ?? [], body: req.body ?? null };
    return r.method === "GET" && mirror.has(r.url)
      ? geodeFetch(r)
      : r.method === "GET" && (DOWNLOAD.test(pathOf(r.url)) || /[?&]download=(true|1)/i.test(r.url))
        ? fetchChunked(r, modSlots, 6e4)
        : fetchAsset(r, modSlots, 25e3);
  };
  const race = (req, k) =>
      ASSET.test(req.url)
        ? withMirror(req)
        : new Promise((resolve) => {
            const list = order();
            if (!list.length) return resolve(offline(req, k));
            const stop = new AbortController();
            let next = 0,
              running = 0,
              done = !1,
              timer = 0;
            const finish = (v) => {
                done || ((done = !0), clearTimeout(timer), stop.abort(), resolve(v));
              },
              launch = () => {
                if (done || next >= list.length) return;
                const r = list[next++];
                (running++,
                  clearTimeout(timer),
                  (timer = setTimeout(launch, Math.min(2500, Math.max(900, (r.ms || 600) * 2.5)))),
                  viaRouteAsync(r, req, r.fails ? 4e3 : 9e3, stop.signal).then((res) => {
                    if ((running--, !done)) {
                      if (res) return finish(accept(req, k, r, res));
                      (reject(r), next < list.length ? launch() : running || finish(offline(req, k)));
                    }
                  }));
              };
            launch();
          }),
    syncTry = (req, k) => {
      if (typeof XMLHttpRequest != "function" || typeof document != "undefined" || !/^https:\/\/(www\.)?boomlings\.com\/database\//i.test(req.url)) return null;
      const r = order().find((x) => !x.dead && !x.fs && !isScript(x.base) && x.grp !== "gas" && x.grp !== "fs" && (x.ms || 9e9) < 400 && !x.denied?.size);
      if (!r) return null;
      const t0 = performance.now();
      try {
        const x = new XMLHttpRequest();
        (x.open("POST", r.base + "/gdhttp?u=" + encodeURIComponent(req.url), !1),
          (x.timeout = 450),
          (x.responseType = "arraybuffer"),
          x.setRequestHeader("X-GD-Method", req.method),
          x.setRequestHeader("X-GD-Headers", JSON.stringify(req.headers)),
          x.send(req.body ? req.body.slice() : null));
        const st = Number(x.getResponseHeader("X-GD-Status") || 0);
        if (x.status !== 200 || !st || st >= 500) return null;
        r.ms = performance.now() - t0;
        return accept(req, k, r, { status: st, body: new Uint8Array(x.response), headers: "" });
      } catch {
        return null;
      }
    },
    fetchAsync = async (req) => {
      if (isOwn(req)) return ownAsync(req);
      const k = keyFor(req),
        q = quick(req, k, () => refreshAsync(req, k));
      if (q) return q;
      const s = netSettled ? syncTry(req, k) : null;
      return s || (await netReady, race(req, k));
    },
    pre = new Map(),
    preKey = (url, body) => url + " " + (body?.length ? b64(body) : "");
  ((globalThis.__gdPrefetch = async (req) => {
    const res = await fetchAsync(req);
    return (res && pre.set(preKey(req.url, req.body), res), res);
  }),
    (globalThis.__gdHttpSync = (req) => {
      const pk = preKey(req.url, req.body);
      if (pre.has(pk)) {
        const r = pre.get(pk);
        return (pre.delete(pk), r);
      }
      if (isOwn(req)) return ownSync(req);
      const k = keyFor(req),
        q = quick(req, k, () => refreshAsync(req, k));
      if (q) return q;
      for (const r of order().filter((x) => !x.fs)) {
        const big = ASSET.test(req.url),
          res = viaRoute(r, req, big ? 6e4 : r.fails ? 4e3 : 9e3);
        if (res) return accept(req, k, r, res);
        big || reject(r);
      }
      return offline(req, k);
    }));
  const inflight = new Map(),
    reqKey = (req) => req.method + " " + req.url + " " + (req.body ? b64(req.body) : "");
  (asyncMode &&
    (globalThis.__gdHttpAsync = (req) => {
      const id = reqKey(req),
        job = inflight.get(id);
      if (job) return job.done ? (inflight.delete(id), job.res) : void 0;
      const k = keyFor(req),
        q = quick(req, k, () => refreshAsync(req, k));
      if (q) return q;
      const j = { done: !1, res: null };
      (inflight.set(id, j),
        (isOwn(req) ? ownAsync(req) : netReady.then(() => race(req, k)))
          .then((res) => {
            j.res = res;
          })
          .finally(() => {
            ((j.done = !0), (globalThis.__gdNetWake = !0));
          }));
    }),
    log(`[net] ${routes.length} route(s), ${mem.size} saved responses`));
}
