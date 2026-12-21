const KEY = "tdCloak";
const BASE = new URL("../", import.meta.url).href;
const LOOK = {
  on: { title: "Home | Schoology", icon: BASE + "cloak/schoology.ico", big: BASE + "cloak/sc-192.png", touch: BASE + "cloak/sc-180.png", manifest: BASE + "manifest-sc.webmanifest" },
  off: { title: "Tabdash", icon: BASE + "favicon.ico", big: BASE + "icon-192.png", touch: BASE + "icon-180.png", manifest: BASE + "manifest.webmanifest" },
};
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const write = (v) => {
  try {
    localStorage.setItem(KEY, v);
  } catch {}
};
const HKEY = "tdHide",
  TKEY = "tdHideTo",
  DECOY = "https://app.schoology.com/home";
const get = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const put = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const hideOn = () => get(HKEY) === "1";
const fixUrl = (v) => {
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(v) ? v : "https://" + v);
    return u.protocol === "https:" && u.hostname.includes(".") ? u.href : null;
  } catch {
    return null;
  }
};
const decoy = () => fixUrl(get(TKEY) || "") || DECOY;
let shellTop = null;
try {
  shellTop = window.top !== window && window.top.__tdShell === 1 ? window.top : null;
} catch {}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const swapLink = (sel, href) => {
  for (const l of document.querySelectorAll(sel)) {
    if (l.getAttribute("href") === href) continue;
    const n = l.cloneNode();
    ((n.href = href), l.replaceWith(n));
  }
};
const apply = (on) => {
  const c = on ? LOOK.on : LOOK.off;
  document.title = c.title;
  swapLink('link[rel="icon"]:not([sizes="192x192"])', c.icon);
  swapLink('link[rel="icon"][sizes="192x192"]', c.big);
  swapLink('link[rel="apple-touch-icon"]', c.touch);
  swapLink('link[rel="manifest"]', c.manifest);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? "#ffffff" : "#000000");
  if (shellTop)
    try {
      const d = shellTop.document,
        n = d.createElement("link"),
        l = d.querySelector('link[rel="icon"]');
      ((d.title = c.title), (n.rel = "icon"), (n.href = c.icon), l ? l.replaceWith(n) : d.head.append(n));
    } catch {}
};
const openShell = (src) => {
  let w = null;
  try {
    w = window.open("about:blank", "_blank");
  } catch {}
  if (!w) return null;
  try {
    const c = read() === "1" ? LOOK.on : LOOK.off,
      d = w.document;
    (d.open(),
      d.write(
        '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title></title><link rel="icon"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{border:0;width:100vw;height:100vh;display:block}</style></head><body><iframe id="f" allow="cross-origin-isolated; fullscreen; autoplay; gamepad; clipboard-read; clipboard-write; screen-wake-lock" allowfullscreen></iframe></body></html>',
      ),
      d.close());
    ((d.title = c.title), (d.querySelector("link").href = c.icon), (w.__tdShell = 1));
    src && (d.getElementById("f").src = src);
  } catch {
    try {
      w.close();
    } catch {}
    return null;
  }
  return w;
};
const moveNow = () => {
  const w = openShell(null);
  if (!w) return !1;
  (async () => {
    const G = window.__gd || {},
      t = Date.now();
    try {
      if (G.tabRelease) {
        new BroadcastChannel("gdweb-tabs").postMessage({ t: "yield" });
        while (!G.leaving && Date.now() - t < 12e3) await sleep(100);
      } else if (G.save && G.stat?.phase === "running") {
        G.save(!0, "hide");
        while (G.saveState?.saving && Date.now() - t < 8e3) await sleep(100);
      }
    } catch {}
    try {
      w.document.getElementById("f").src = location.href;
    } catch {}
    location.replace(decoy());
  })();
  return !0;
};
const hideToggle = () => {
  if (hideOn()) return (put(HKEY, "0"), "off");
  (put(HKEY, "1"), read() !== "1" && set(!0));
  if (window.top !== window) return "on";
  return moveNow() ? "moving" : (put(HKEY, "0"), "blocked");
};
const hidePick = () => {
  const v = prompt("When the game moves to a blank tab, the old tab opens this address:", decoy());
  if (v === null) return;
  const u = fixUrl(v.trim());
  u ? put(TKEY, u) : alert("That address did not work. Use one like schoology.com or classroom.google.com");
};
const set = (on) => (write(on ? "1" : "0"), apply(on));
const PKEY = "tdPanic";
const panicGet = () => {
  const v = (get(PKEY) || "").split("|");
  return v[0] ? { code: v[0], name: v[1] || v[0] } : null;
};
let gone = !1,
  picking = !1;
const panic = () => {
  if (gone) return;
  gone = !0;
  const G = window.__gd || {},
    c = LOOK.on;
  try {
    G.audioBe?.suspend?.();
  } catch {}
  for (const w of [window, shellTop])
    try {
      if (!w) continue;
      const d = w.document,
        v = d.createElement("div");
      ((v.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff"), d.documentElement.append(v), (d.title = c.title));
    } catch {}
  try {
    apply(!0);
  } catch {}
  const t = Date.now(),
    to = decoy();
  let saving = !1;
  try {
    saving = !!(G.save && G.save(!0, "panic"));
  } catch {}
  const go = () => {
    try {
      (shellTop || window).location.replace(to);
    } catch {
      location.replace(to);
    }
  };
  if (!saving) return void go();
  const iv = setInterval(() => {
    (!G.saveState?.saving || Date.now() - t > 1200) && (clearInterval(iv), go());
  }, 40);
};
const panicKey = (e) => {
  if (picking || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const p = panicGet();
  if (!p || e.code !== p.code) return;
  const tg = e.target;
  if (tg && /^(INPUT|TEXTAREA)$/.test(tg.tagName || "") && (e.key || "").length === 1) return;
  (e.preventDefault(), e.stopImmediatePropagation(), panic());
};
addEventListener("keydown", panicKey, !0);
if (shellTop)
  try {
    shellTop.addEventListener("keydown", panicKey, !0);
  } catch {}
const panicPick = () =>
  new Promise((done) => {
    if (picking) return done(panicGet());
    picking = !0;
    const bg = document.createElement("div");
    bg.style.cssText = "position:fixed;inset:0;z-index:2147483500;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font:15px system-ui,sans-serif;color:#fff;text-align:center;padding:16px;box-sizing:border-box";
    const box = document.createElement("div");
    box.style.cssText = "background:#000;border:1px solid #444;border-radius:10px;padding:20px 22px;width:min(380px,calc(100vw - 32px));box-sizing:border-box;display:flex;flex-direction:column;gap:10px";
    const h = document.createElement("div"),
      p = document.createElement("div"),
      row = document.createElement("div");
    ((h.style.cssText = "font-size:18px;font-weight:600"), (h.textContent = "Press the key to use as the panic key"));
    p.style.cssText = "font-size:13px;color:#ccc;line-height:1.5";
    let host = "the cover site";
    try {
      host = new URL(decoy()).hostname.replace(/^www./, "");
    } catch {}
    p.textContent = `Pressing it later mutes the game, saves, and sends this tab to ${host} right away. Pick a key the game does not use.`;
    row.style.cssText = "display:flex;gap:8px;margin-top:4px";
    const end = (v) => {
      (removeEventListener("keydown", key, !0), bg.remove(), (picking = !1));
      v !== void 0 && put(PKEY, v);
      (document.querySelector("canvas")?.focus({ preventScroll: !0 }), done(panicGet()));
    };
    const key = (e) => {
      (e.preventDefault(), e.stopImmediatePropagation());
      if (e.repeat || /^(Shift|Control|Alt|Meta)/.test(e.code)) return;
      if (e.code === "Escape") return end();
      const k = e.key || "";
      end(e.code + "|" + (e.code === "Space" ? "Space" : k.length === 1 ? k.toUpperCase() : k || e.code));
    };
    const button = (text, fn) => {
      const b = document.createElement("button");
      ((b.textContent = text), (b.style.cssText = "font:inherit;font-weight:600;padding:9px 14px;border-radius:6px;border:0;cursor:pointer;flex:1;background:#222;color:#fff"), (b.onclick = fn));
      return b;
    };
    row.append(button("Turn off", () => end("")), button("Cancel", () => end()));
    box.append(h, p, row);
    bg.append(box);
    for (const t of ["pointerdown", "pointerup", "click", "wheel", "contextmenu"]) bg.addEventListener(t, (e) => e.stopPropagation());
    (addEventListener("keydown", key, !0), document.body.append(bg));
  });
window.__tdCloak = { on: () => read() === "1", set, apply, hideOn, hideToggle, hidePick, hidden: () => !!shellTop, decoy, panic, panicGet, panicPick };
apply(read() === "1");
if (shellTop) {
  const grab = () => {
    try {
      window.focus();
    } catch {}
  };
  (grab(), addEventListener("load", grab));
  const again = (e) => {
    if (!(e.key === "F5" || e.key === "BrowserRefresh" || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === "r" || e.key === "R")))) return;
    (e.preventDefault(), e.stopPropagation());
    const G = window.__gd;
    G?.saveThenReload ? G.saveThenReload() : location.reload();
  };
  addEventListener("keydown", again, !0);
  try {
    (shellTop.addEventListener("focus", grab), shellTop.addEventListener("keydown", again, !0));
  } catch {}
}
const standalone = () => {
  try {
    return matchMedia("(display-mode: standalone)").matches || navigator.standalone === !0;
  } catch {
    return !1;
  }
};
if (hideOn() && window.top === window && !standalone() && new URLSearchParams(location.search).get("hide") !== "0") {
  window.__tdHideGate = 1;
  window.__tdGate = new Promise((go) => {
    const bg = document.createElement("div");
    bg.id = "td-hide-gate";
    bg.style.cssText = "position:fixed;inset:0;z-index:2147483600;background:#000;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;font:15px system-ui,sans-serif;color:#fff;cursor:pointer;text-align:center;padding:16px;box-sizing:border-box";
    const h = document.createElement("div"),
      p = document.createElement("div"),
      here = document.createElement("button");
    ((h.style.cssText = "font-size:22px;font-weight:600"), (h.textContent = "Click anywhere to start"));
    p.style.cssText = "font-size:13px;color:#bbb;line-height:1.5;max-width:380px";
    let host = "another site";
    try {
      host = new URL(decoy()).hostname.replace(/^www\./, "");
    } catch {}
    p.textContent = `Blank tab mode is on. The game opens in a new tab with a blank address, and this tab goes to ${host}.`;
    ((here.textContent = "Play in this tab instead"), (here.style.cssText = "font:inherit;font-size:13px;padding:7px 12px;border-radius:6px;border:1px solid #555;background:#111;color:#ccc;cursor:pointer"));
    const start = () => {
      if (openShell(location.href)) return void location.replace(decoy());
      p.textContent = "Your browser blocked the new tab. Allow pop-ups for this site and click again, or play in this tab.";
    };
    const key = (e) => {
      (e.key === "Enter" || e.key === " ") && start();
    };
    ((here.onclick = (e) => {
      (e.stopPropagation(), removeEventListener("keydown", key), (window.__tdHideGate = 0), bg.remove(), go());
    }),
      bg.addEventListener("click", start),
      addEventListener("keydown", key),
      bg.append(h, p, here),
      document.body.append(bg));
  });
}
const ask = () => {
  if (read() !== null || document.getElementById("td-cloak-ask")) return;
  const bg = document.createElement("div");
  bg.id = "td-cloak-ask";
  bg.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:15px system-ui,sans-serif;color:#fff";
  const box = document.createElement("div");
  box.style.cssText = "background:#000;border:1px solid #444;border-radius:10px;padding:20px 22px;width:min(360px,calc(100vw - 32px));box-sizing:border-box;display:flex;flex-direction:column;gap:10px";
  const h = document.createElement("div");
  ((h.style.cssText = "font-size:18px;font-weight:600"), (h.textContent = "Make this tab look like Schoology?"));
  const p = document.createElement("div");
  ((p.style.cssText = "font-size:13px;color:#ccc;line-height:1.5"), (p.textContent = "The tab name and icon will look like Schoology. The game keeps loading while you choose. You can change this any time in Settings & Save (top left)."));
  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:8px;margin-top:4px";
  const button = (text, dark, fn) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.style.cssText = `font:inherit;font-weight:600;padding:9px 14px;border-radius:6px;border:0;cursor:pointer;flex:1;background:${dark ? "#222" : "#fff"};color:${dark ? "#fff" : "#000"}`;
    b.onclick = () => (fn(), bg.remove(), document.querySelector("canvas")?.focus({ preventScroll: !0 }), window.__tdCloakBtn?.refresh?.());
    return b;
  };
  row.append(button("Yes", !1, () => set(!0)), button("No thanks", !0, () => set(!1)));
  box.append(h, p, row);
  bg.append(box);
  for (const t of ["pointerdown", "pointerup", "click", "wheel", "contextmenu"]) bg.addEventListener(t, (e) => e.stopPropagation());
  document.body.append(bg);
};
const wait = setInterval(() => {
  const st = window.__gd?.stat;
  if (read() !== null) return clearInterval(wait);
  if (window.__tdModeChosen && !document.getElementById("geode-ask")) return void (clearInterval(wait), setTimeout(ask, 250));
  if (st && st.frames > 30) (clearInterval(wait), setTimeout(ask, 1500));
}, 250);
