export const DISCORD_APP = "1573848632719966361";

const enc = new TextEncoder(),
  dec = new TextDecoder();

export function discordPipe(post) {
  return (name) => {
    if (!/^discord-ipc-\d$/i.test(name)) return null;
    let out = new Uint8Array(0),
      inBuf = new Uint8Array(0),
      clientId = null,
      open = !0;
    const queue = (op, obj) => {
        const body = typeof obj == "string" ? enc.encode(obj) : enc.encode(JSON.stringify(obj)),
          f = new Uint8Array(out.length + 8 + body.length),
          v = new DataView(f.buffer);
        (f.set(out), v.setUint32(out.length, op, !0), v.setUint32(out.length + 4, body.length, !0), f.set(body, out.length + 8), (out = f));
      },
      frame = (op, text) => {
        let m = null;
        try {
          m = JSON.parse(text);
        } catch {}
        if (op === 0) {
          ((clientId = String(m?.client_id ?? "")),
            post({ kind: "hello", clientId }),
            queue(1, {
              cmd: "DISPATCH",
              evt: "READY",
              nonce: null,
              data: {
                v: 1,
                config: { cdn_host: "cdn.discordapp.com", api_endpoint: "//discord.com/api", environment: "production" },
                user: { id: "0", username: "player", discriminator: "0", global_name: "Player", avatar: null, bot: !1, flags: 0, premium_type: 0 },
              },
            }));
          return;
        }
        if (op === 3) return queue(4, text);
        if (op === 2) return ((open = !1), post({ kind: "activity", clientId, activity: null }));
        if (op !== 1 || !m) return;
        if (m.cmd === "SET_ACTIVITY") {
          const a = m.args?.activity ?? null;
          (post({ kind: "activity", clientId, activity: a }), queue(1, { cmd: "SET_ACTIVITY", data: a, evt: null, nonce: m.nonce ?? null }));
        } else queue(1, { cmd: m.cmd, data: m.args?.evt ? { evt: m.args.evt } : {}, evt: null, nonce: m.nonce ?? null });
      };
    return {
      write(bytes) {
        if (!open) return !1;
        const b = new Uint8Array(inBuf.length + bytes.length);
        (b.set(inBuf), b.set(bytes, inBuf.length), (inBuf = b));
        for (;;) {
          if (inBuf.length < 8) break;
          const v = new DataView(inBuf.buffer, inBuf.byteOffset),
            op = v.getUint32(0, !0),
            len = v.getUint32(4, !0);
          if (inBuf.length < 8 + len) break;
          const text = dec.decode(inBuf.subarray(8, 8 + len));
          ((inBuf = inBuf.slice(8 + len)), frame(op, text));
        }
        return !0;
      },
      avail: () => out.length,
      peek: (n) => out.slice(0, n),
      read(n) {
        const r = out.slice(0, n);
        return ((out = out.slice(r.length)), r);
      },
      close() {
        open && ((open = !1), post({ kind: "activity", clientId, activity: null }));
      },
    };
  };
}

const KEY = "gdweb.discord",
  b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  rnd = (n) => b64u(crypto.getRandomValues(new Uint8Array(n))),
  sha = async (s) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(s)));

export function createDiscordPresence({ log = () => {}, onChange = () => {} } = {}) {
  let tok = null;
  try {
    tok = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {}
  const save = () => {
      try {
        tok ? localStorage.setItem(KEY, JSON.stringify(tok)) : localStorage.removeItem(KEY);
      } catch {}
      onChange(!!tok);
    },
    redirect = new URL("../discord.html", import.meta.url).href,
    started = Date.now();
  let ws = null,
    hb = null,
    acked = !0,
    seq = null,
    ready = !1,
    backoff = 2e3,
    retryT = 0,
    modAct = null,
    modClient = null,
    lastSent = 0,
    sendT = 0,
    assetCache = new Map();
  const tokenCall = async (body) => {
      const r = await fetch("https://discord.com/api/v10/oauth2/token", {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: DISCORD_APP, ...body }),
        }),
        j = await r.json().catch(() => ({}));
      if (!j.access_token) throw new Error(`token HTTP ${r.status} ${j.error ?? ""}`);
      return { access: j.access_token, refresh: j.refresh_token ?? tok?.refresh ?? null, exp: Date.now() + (j.expires_in ?? 604800) * 1e3 };
    },
    fresh = async () => {
      if (!tok) return null;
      if (tok.exp - Date.now() > 36e5) return tok.access;
      if (!tok.refresh) return ((tok = null), save(), null);
      try {
        return ((tok = await tokenCall({ grant_type: "refresh_token", refresh_token: tok.refresh })), save(), tok.access);
      } catch (e) {
        return (log(`[discord] token refresh failed: ${e.message}`), (tok = null), save(), null);
      }
    },
    assets = async (cid) => {
      if (!cid || cid === DISCORD_APP) return null;
      if (!assetCache.has(cid))
        assetCache.set(
          cid,
          fetch(`https://discord.com/api/v10/oauth2/applications/${cid}/assets`)
            .then((r) => (r.ok ? r.json() : []))
            .then((a) => new Map((Array.isArray(a) ? a : []).map((x) => [String(x.name).toLowerCase(), x.id])))
            .catch(() => new Map()),
        );
      return assetCache.get(cid);
    },
    img = (key, map, cid) => {
      if (!key) return void 0;
      const k = String(key);
      if (/^(https?:|mp:)/.test(k)) return k;
      const id = map?.get(k.toLowerCase());
      return id ? `https://cdn.discordapp.com/app-assets/${cid}/${id}.png` : void 0;
    },
    ms = (t) => (t == null ? void 0 : Number(t) < 1e12 ? Number(t) * 1e3 : Number(t)),
    build = async () => {
      const base = { name: "Geometry Dash", type: 0, application_id: DISCORD_APP };
      if (!modAct) return { ...base, details: "Playing in the browser", timestamps: { start: started } };
      const a = modAct,
        map = await assets(modClient),
        out = { ...base };
      (a.details && (out.details = String(a.details).slice(0, 128)), a.state && (out.state = String(a.state).slice(0, 128)));
      const ts = a.timestamps ?? {};
      (ts.start || ts.end) && (out.timestamps = { ...(ts.start ? { start: ms(ts.start) } : {}), ...(ts.end ? { end: ms(ts.end) } : {}) });
      const as = a.assets ?? {},
        li = img(as.large_image, map, modClient),
        si = img(as.small_image, map, modClient);
      (li || si || as.large_text || as.small_text) &&
        (out.assets = {
          ...(li ? { large_image: li } : {}),
          ...(as.large_text ? { large_text: String(as.large_text).slice(0, 128) } : {}),
          ...(si ? { small_image: si } : {}),
          ...(as.small_text ? { small_text: String(as.small_text).slice(0, 128) } : {}),
        });
      a.party?.size && (out.party = { id: String(a.party.id ?? "p"), size: a.party.size });
      const btns = Array.isArray(a.buttons) ? a.buttons.filter((b) => b?.label && b?.url).slice(0, 2) : [];
      btns.length && ((out.buttons = btns.map((b) => String(b.label).slice(0, 32))), (out.metadata = { button_urls: btns.map((b) => String(b.url)) }));
      return out;
    },
    send = () => {
      if (!ready || !ws) return;
      const wait = lastSent + 4e3 - Date.now();
      if (wait > 0) return void (sendT || (sendT = setTimeout(() => ((sendT = 0), send()), wait)));
      ((lastSent = Date.now()),
        build().then((act) => {
          ready && ws && ws.send(JSON.stringify({ op: 3, d: { since: 0, afk: !1, status: "online", activities: [act] } }));
        }));
    },
    drop = () => {
      (clearInterval(hb), (hb = null), (ready = !1));
      if (ws) {
        const w = ws;
        ((ws = null), (w.onclose = null));
        try {
          w.close();
        } catch {}
      }
    },
    later = () => {
      (clearTimeout(retryT), tok && (retryT = setTimeout(connectWs, backoff)), (backoff = Math.min(backoff * 2, 3e5)));
    },
    connectWs = async () => {
      drop();
      const access = await fresh();
      if (!access) return;
      const w = (ws = new WebSocket("wss://gateway.discord.gg/?v=9&encoding=json"));
      ((w.onmessage = (ev) => {
        if (ws !== w) return;
        let m;
        try {
          m = JSON.parse(ev.data);
        } catch {
          return;
        }
        if ((m.s != null && (seq = m.s), m.op === 10))
          ((acked = !0),
            (hb = setInterval(() => {
              if (!acked) return (log("[discord] connection stalled, reconnecting"), drop(), later());
              ((acked = !1), w.send(JSON.stringify({ op: 1, d: seq })));
            }, m.d.heartbeat_interval)),
            w.send(JSON.stringify({ op: 2, d: { token: "Bearer " + access, properties: { os: "Windows", browser: "Discord Social SDK", device: "" }, intents: 0 } })));
        else if (m.op === 11) acked = !0;
        else if (m.op === 1) w.send(JSON.stringify({ op: 1, d: seq }));
        else if (m.op === 0 && m.t === "READY") ((ready = !0), (backoff = 2e3), log(`[discord] connected as ${m.d?.user?.username ?? "?"}`), (lastSent = 0), send());
        else if (m.op === 7 || m.op === 9) (drop(), later());
      }),
        (w.onclose = (e) => {
          if (ws !== w) return;
          (drop(), log(`[discord] connection closed (${e.code})`));
          if (e.code === 4004) return ((tok = tok ? { ...tok, exp: 0 } : null), save(), later());
          later();
        }));
    };
  addEventListener("online", () => tok && !ws && connectWs());
  const seen = new Set(),
    finish = async (search) => {
    if (seen.has(search)) return;
    seen.add(search);
    try {
      localStorage.removeItem(KEY + ".cb");
    } catch {}
    const p = new URLSearchParams(search),
      want = sessionStorage.getItem(KEY + ".state"),
      ver = sessionStorage.getItem(KEY + ".verifier");
    if (!p.get("code") || !want || p.get("state") !== want) return log(`[discord] sign-in cancelled (${p.get("error") ?? "no code"})`);
    (sessionStorage.removeItem(KEY + ".state"), sessionStorage.removeItem(KEY + ".verifier"));
    try {
      ((tok = await tokenCall({ grant_type: "authorization_code", code: p.get("code"), redirect_uri: redirect, code_verifier: ver })), save(), (backoff = 2e3), connectWs());
    } catch (e) {
      log(`[discord] sign-in failed: ${e.message}`);
    }
  };
  try {
    const bc = new BroadcastChannel("gd-discord");
    bc.onmessage = (e) => e.data?.search && finish(e.data.search);
  } catch {}
  addEventListener("storage", (e) => {
    if (e.key !== KEY + ".cb" || !e.newValue) return;
    try {
      localStorage.removeItem(KEY + ".cb");
    } catch {}
    finish(e.newValue);
  });
  try {
    const pending = localStorage.getItem(KEY + ".cb");
    pending && (localStorage.removeItem(KEY + ".cb"), finish(pending));
  } catch {}
  tok && connectWs();
  return {
    get connected() {
      return !!tok;
    },
    async connect() {
      const state = rnd(12),
        verifier = rnd(48);
      (sessionStorage.setItem(KEY + ".state", state), sessionStorage.setItem(KEY + ".verifier", verifier));
      const u = new URL("https://discord.com/oauth2/authorize");
      for (const [k, v] of Object.entries({
        response_type: "code",
        client_id: DISCORD_APP,
        scope: "openid sdk.social_layer_presence",
        redirect_uri: redirect,
        code_challenge: await sha(verifier),
        code_challenge_method: "S256",
        state,
      }))
        u.searchParams.set(k, v);
      open(u.toString(), "gd-discord", "width=520,height=760") || (location.href = u.toString());
    },
    disconnect() {
      (clearTimeout(retryT), drop());
      const t = tok;
      ((tok = null), save());
      t?.access &&
        fetch("https://discord.com/api/v10/oauth2/token/revoke", {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: DISCORD_APP, token: t.access }),
        }).catch(() => {});
    },
    fromGame(m) {
      if (m?.kind === "hello") return void (modClient = m.clientId || modClient);
      m?.kind === "activity" && ((modClient = m.clientId || modClient), (modAct = m.activity ?? null), send());
    },
  };
}
