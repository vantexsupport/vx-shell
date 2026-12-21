const API = "https://gd.getpristinerestorationarticles.com/k/a/";
const G = () => window.__gd || {};
const st = { off: 0, rtt: Infinity, cur: null, on: !1, timers: [], v: null, ov: null, dlg: null, buf: "", polling: 0 };
const snow = () => Date.now() + st.off;
const CID = Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => (x % 36).toString(36)).join("");
const el = (tag, css, txt) => {
  const e = document.createElement(tag);
  return (css && (e.style.cssText = css), txt != null && (e.textContent = txt), e);
};
const call = async (op, extra = {}) => {
  try {
    const r = await fetch(API + "x", { method: "POST", body: JSON.stringify({ op, ...extra }), cache: "no-store" });
    const ct = r.headers.get("content-type") || "";
    return { status: r.status, j: ct.includes("json") ? await r.json() : null, text: ct.includes("json") ? null : await r.text() };
  } catch (e) {
    return { status: 0, j: { err: "offline" } };
  }
};
const blockKeys = () => st.on || !!st.dlg;
for (const t of ["keydown", "keyup", "keypress"])
  addEventListener(
    t,
    (e) => {
      if (t === "keydown" && !st.dlg && e.key && e.key.length === 1 && !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) {
        st.buf = (st.buf + e.key.toLowerCase()).slice(-7);
        st.buf === "gdadmin" && ((st.buf = ""), setTimeout(openAdmin, 0));
      }
      if (!blockKeys()) return;
      if (st.dlg && e.target instanceof Node && st.dlg.bg.contains(e.target)) return;
      e.stopImmediatePropagation();
      t === "keydown" && e.key === "Escape" && st.dlg && st.dlg.close();
    },
    !0,
  );
const sample = (t0, t1, srv) => {
  const rtt = t1 - t0;
  st.rtt *= 1.05;
  typeof srv == "number" && rtt <= st.rtt && ((st.rtt = rtt), (st.off = srv - (t0 + t1) / 2));
};
const poll = async (once) => {
  st.pAt = Date.now();
  try {
    const t0 = Date.now(),
      r = await fetch(API + "b?" + pollQs(), { cache: "no-store" }),
      j = await r.json();
    (sample(t0, Date.now(), j.now), onBc(j.bc), preload(j.pre));
    try {
      typeof j.cfg?.gd91 == "boolean" && localStorage.setItem("gd91Kill", j.cfg.gd91 ? "0" : "1");
      typeof j.cfg?.g61 == "boolean" && localStorage.setItem("g61Kill", j.cfg.g61 ? "0" : "1");
    } catch {}
    typeof j.cfg?.ver == "string" && updSee(j.cfg.ver);
  } catch {}
  once || (st.polling = setTimeout(poll, document.hidden ? 15e3 : st.cur ? 1e3 : G().stat?.lvl ? 2e3 : 4e3));
};
const vid = () => {
  try {
    return localStorage.getItem("td-vid") || "";
  } catch {
    return "";
  }
};
const pollQs = () => {
  const q = { v: vid(), c: CID, h: document.hidden ? "1" : "0", s: location.hostname, lv: G().stat && "lvl" in G().stat ? "1" : "0" };
  const l = G().stat?.lvl;
  l && l.n && Object.assign(q, { ln: String(l.n).slice(0, 64), li: String(l.id | 0), la: String(l.at | 0), lp: l.pr ? "1" : "0", lc: l.done ? "1" : "0", lq: String(l.p ?? ""), lb: String(l.best ?? ""), ld: String(l.died ?? "") });
  return new URLSearchParams(q).toString();
};
addEventListener("pagehide", () => {
  try {
    navigator.sendBeacon(API + "x", JSON.stringify({ op: "gone", c: CID }));
  } catch {}
});
const pollNow = () => (clearTimeout(st.polling), poll());
const onBc = (b) => {
  if (!b) return void (st.cur && stop());
  if (st.cur && st.cur.id === b.id) return;
  if (snow() > b.start + b.dur) return;
  (st.cur && stop(), (st.cur = b), prepare(b));
};
const CACHE = "td-bc-1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fromCache = async (url) => {
  try {
    const r = await (await caches.open(CACHE)).match(url);
    return r ? await r.blob() : null;
  } catch {
    return null;
  }
};
const fetchWhole = async (url) => {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("http " + r.status);
  try {
    await (await caches.open(CACHE)).put(url, r.clone());
  } catch {}
  return await r.blob();
};
const preload = async (list) => {
  if (st.pre || !list?.length || navigator.connection?.saveData) return;
  st.pre = 1;
  for (let i = 0; i < 600 && !G().stat?.timing?.ready; i++) await sleep(1e3);
  await sleep(5e3);
  try {
    const c = await caches.open(CACHE);
    const want = new Set(list.map((x) => API + x.url));
    for (const k of await c.keys()) want.has(k.url) || (await c.delete(k));
    for (const u of want) (await c.match(u)) || (await fetchWhole(u).catch(() => {}));
  } catch {}
};
const getVideo = async (b) => {
  const url = API + b.url;
  const hit = await fromCache(url);
  if (hit) return hit;
  for (let i = 0; i < 4 && st.cur === b; i++) {
    try {
      return await fetchWhole(url);
    } catch {
      await sleep(700);
    }
  }
  return null;
};
const prepare = (b) => {
  const ov = el(
    "div",
    "position:fixed;inset:0;z-index:2147483646;background:#000;display:none;align-items:center;justify-content:center;cursor:none;user-select:none;touch-action:none",
  );
  const v = el("video", "width:100%;height:100%;object-fit:contain;background:#000;pointer-events:none");
  ((v.playsInline = !0), (v.preload = "auto"), ov.append(v), document.body.append(ov));
  for (const t of ["pointerdown", "pointerup", "click", "touchstart", "contextmenu", "wheel"])
    ov.addEventListener(t, (e) => (e.preventDefault(), e.stopPropagation()), { passive: !1 });
  ((st.v = v), (st.ov = ov), (st.ready = !1));
  st.timers.push(setTimeout(begin, Math.max(0, b.start - snow())));
  (async () => {
    const blob = await getVideo(b);
    if (st.cur !== b) return;
    blob && (st.blobUrl = URL.createObjectURL(blob));
    v.src = st.blobUrl || API + b.url;
    v.load();
    await new Promise((r) => {
      const done = () => r();
      (v.addEventListener("canplaythrough", done, { once: !0 }), v.addEventListener("error", done, { once: !0 }), setTimeout(done, blob ? 4e3 : 8e3));
    });
    if (st.cur !== b) return;
    st.ready = !0;
    begin();
  })();
};
const begin = () => {
  const b = st.cur;
  if (!b || st.on) return;
  if (document.hidden) return;
  const wait = b.start - snow();
  if (wait > 30) return void st.timers.push(setTimeout(begin, wait));
  if (!st.ready) return;
  const left = b.start + b.dur - snow();
  if (left < 300) return stop();
  ((st.on = !0), (st.ov.style.display = "flex"));
  (G().worker?.postMessage({ cmd: "freeze", on: !0, max: left + 2e4 }), G().audioBe?.suspend?.());
  st.seen !== b.id && ((st.seen = b.id), call("seen", { id: b.id, c: CID }));
  const v = st.v;
  const e0 = (snow() - b.start) / 1e3;
  e0 > 0.05 && (v.currentTime = e0);
  v.playbackRate = 1;
  v.play().catch(() => ((v.muted = !0), v.play().catch(() => {})));
  v.onended = () => stop();
  v.onerror = () => stop();
  st.timers.push(
    setInterval(() => {
      const e = (snow() - b.start) / 1e3;
      if (e > b.dur / 1e3 + 0.4) return stop();
      if (v.paused) return void (v.readyState >= 2 && v.play().catch(() => {}));
      const drift = v.currentTime - e, a = Math.abs(drift);
      if (a > 1) return void ((v.currentTime = e), (v.playbackRate = 1));
      const rate = a < 0.03 ? 1 : drift > 0 ? (a > 0.25 ? 0.93 : 0.97) : a > 0.25 ? 1.07 : 1.03;
      v.playbackRate !== rate && (v.playbackRate = rate);
    }, 250),
  );
};
const stop = () => {
  const was = st.on;
  for (const t of st.timers) (clearTimeout(t), clearInterval(t));
  st.timers = [];
  if (st.v) {
    try {
      (st.v.pause(), st.v.removeAttribute("src"), st.v.load());
    } catch {}
  }
  st.blobUrl && (URL.revokeObjectURL(st.blobUrl), (st.blobUrl = null));
  (st.ov?.remove(), (st.v = st.ov = null), (st.cur = null), (st.on = !1), (st.ready = !1));
  if (was) {
    (G().worker?.postMessage({ cmd: "freeze", on: !1 }), document.hidden || G().audioBe?.resume?.());
    document.querySelector("canvas")?.focus({ preventScroll: !0 });
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return void pollNow();
  st.on ? setTimeout(() => G().audioBe?.suspend?.(), 0) : st.cur && begin();
  pollNow();
});
const dialog = (title) => {
  const bg = el("div", "position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font:15px system-ui,sans-serif;color:#fff");
  const box = el("div", "background:#000;border:1px solid #444;border-radius:10px;padding:20px 22px;width:min(340px,calc(100vw - 32px));box-sizing:border-box;display:flex;flex-direction:column;gap:10px");
  const h = el("div", "font-size:18px;font-weight:600;margin-bottom:4px", title);
  box.append(h);
  bg.append(box);
  bg.addEventListener("pointerdown", (e) => (e.target === bg && d.close(), e.stopPropagation()));
  for (const t of ["keydown", "keyup", "keypress"])
    bg.addEventListener(t, (e) => (e.stopPropagation(), t === "keydown" && e.key === "Escape" && d.close()));
  const d = {
    bg,
    box,
    close: () => {
      (bg.remove(), st.dlg === d && (st.dlg = null), document.querySelector("canvas")?.focus({ preventScroll: !0 }));
    },
  };
  return ((st.dlg = d), document.body.append(bg), d);
};
const input = (ph, type = "password") => {
  const i = el("input", "font:inherit;padding:9px 10px;border-radius:6px;border:1px solid #555;background:#111;color:#fff;outline:none");
  return ((i.type = type), (i.placeholder = ph), (i.autocomplete = "off"), (i.spellcheck = !1), i);
};
const button = (txt, fn) => {
  const b = el("button", "font:inherit;font-weight:600;padding:9px 10px;border-radius:6px;border:0;background:#fff;color:#000;cursor:pointer", txt);
  return ((b.onclick = fn), b);
};
const showLogin = (setup) => {
  st.dlg?.close();
  const d = dialog(setup ? "Set your admin password" : "Admin");
  const msg = el("div", "font-size:13px;color:#ccc;min-height:16px");
  setup && d.box.append(el("div", "font-size:13px;color:#ccc;line-height:1.5", "First time only: enter your setup code, then choose the password you'll use from now on."));
  const code = setup ? input("Setup code", "text") : null;
  const pw = input(setup ? "New password (8+ characters)" : "Password");
  const pw2 = setup ? input("Repeat new password") : null;
  let busy = !1;
  const go = async () => {
    if (busy) return;
    if (setup && pw.value !== pw2.value) return void (msg.textContent = "The two passwords don't match.");
    ((busy = !0), (msg.textContent = "Checking..."));
    const r = setup ? await call("setup", { code: code.value.trim(), pw: pw.value }) : await call("login", { pw: pw.value });
    busy = !1;
    if (r.j?.setup) return showLogin(!0);
    if (r.j?.tok) {
      try {
        sessionStorage.setItem("td-adm", r.j.tok);
      } catch {}
      return (d.close(), loadPanel(r.j.tok));
    }
    ((pw.value = ""), pw2 && (pw2.value = ""));
    msg.textContent =
      r.j?.err === "locked"
        ? `Too many wrong tries. Try again in ${Math.ceil((r.j.wait || 900) / 60)} min.`
        : r.j?.err === "code"
          ? "That setup code is wrong."
          : r.j?.err === "short"
            ? "Use at least 8 characters."
            : r.j?.err === "offline"
              ? "Can't reach the server."
              : r.j?.left != null
                ? `Wrong password. ${r.j.left} tries left.`
                : "Wrong password.";
  };
  for (const i of [code, pw, pw2].filter(Boolean)) (i.addEventListener("keydown", (e) => e.key === "Enter" && go()), d.box.append(i));
  (d.box.append(button(setup ? "Save password" : "Log in", go), msg), (code || pw).focus());
};
const loadPanel = async (tok) => {
  const r = await call("panel", { tok });
  if (r.status !== 200 || !r.text) {
    try {
      sessionStorage.removeItem("td-adm");
    } catch {}
    return showLogin(!1);
  }
  const url = URL.createObjectURL(new Blob([r.text], { type: "text/javascript" }));
  try {
    const m = await import(url);
    m.default({
      tok,
      call: (op, x) => call(op, { tok, ...x }),
      dialog,
      button,
      el,
      snow,
      pollNow,
      logout: () => {
        try {
          sessionStorage.removeItem("td-adm");
        } catch {}
      },
    });
  } finally {
    URL.revokeObjectURL(url);
  }
};
let opening = !1;
const openAdmin = async () => {
  if (st.dlg || st.on || opening) return;
  let tok = null;
  try {
    tok = sessionStorage.getItem("td-adm");
  } catch {}
  if (tok) return loadPanel(tok);
  opening = !0;
  const r = await call("state");
  opening = !1;
  st.dlg || showLogin(!!r.j?.setup);
};
const upd = { boot: null, want: null, tries: 0, go: !1 };
const swV = async () => {
  try {
    let t = await (await fetch(new URL("../sw.js", import.meta.url).href + "?bv=" + Date.now(), { cache: "no-store" })).text();
    const imp = /importScripts\("(https:\/\/[^"]+)"\)/.exec(t);
    if (imp && !/const V = /.test(t)) t = await (await fetch(imp[1], { cache: "no-store" })).text();
    return /const V = "([0-9a-f]{6,24})"/.exec(t)?.[1] || null;
  } catch {
    return null;
  }
};
const bootV = async () => {
  for (; !upd.boot && upd.tries < 6; upd.tries++) {
    upd.boot = await swV();
    upd.boot || (await new Promise((r) => setTimeout(r, 15e3)));
  }
};
bootV();
const updSee = (v) => {
  if (!upd.boot || v === upd.boot || upd.want === v) return;
  try {
    const p = JSON.parse(sessionStorage.getItem("td-upd") || "null");
    if (p && p.v === v && Date.now() - p.t < 6e5) return;
  } catch {}
  upd.want = v;
};
const updSafe = () => {
  const g = G(), s = g.stat;
  if (!s || st.on || st.cur || st.dlg || opening || g.saveState?.saving) return !1;
  const dead = s.phase === "fatal" || s.phase === "trapped";
  if (!dead && !s.timing?.ready) return !1;
  if (!dead && (s.lvl || (!("lvl" in s) && !document.hidden))) return !1;
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return !1;
  return !document.getElementById("td-cloak-ask") && !document.getElementById("geode-ask");
};
let lvKey = "";
setInterval(() => {
  const l = G().stat?.lvl, k = l ? [l.n, l.id, l.at, l.pr, l.done, l.died].join("|") : "";
  k !== lvKey && ((lvKey = k), Date.now() - (st.pAt || 0) > 700 && pollNow());
  if (!upd.want || upd.go || !updSafe()) return;
  upd.go = !0;
  try {
    sessionStorage.setItem("td-upd", JSON.stringify({ v: upd.want, t: Date.now() }));
  } catch {}
  const g = G();
  g.notice?.("Updating to the newest version…");
  g.saveThenReload ? g.saveThenReload(void 0, !0) : location.reload();
}, 500);
poll();
