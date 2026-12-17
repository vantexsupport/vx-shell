const API = "https://gd.getpristinerestorationarticles.com/k/a/sv";
const KEY = "tdSave";
const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const G = () => window.__gd || {};
const te = new TextEncoder(), td = new TextDecoder();
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
};
let S = load();
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
};
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => ABC[b & 31]).join("");
const clean = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const GEN = /^[2-9A-HJ-NP-Z]{10}$/;
const norm = (s) => {
  const raw = String(s || "").trim(), t = clean(raw);
  return /^[\sA-Za-z0-9-]+$/.test(raw) && GEN.test(t) ? t : raw.toLowerCase().replace(/\s+/g, " ");
};
const pretty = (c) => (GEN.test(c) ? c.slice(0, 4) + "-" + c.slice(4, 8) + "-" + c.slice(8) : c);
const COMMON = new Set("password passwort pass qwerty qwertyuiop asdfgh asdfghjkl zxcvbnm abc abcd abcdef abcdefgh letmein iloveyou welcome admin login monkey dragon football baseball soccer minecraft roblox fortnite geometry geometrydash dash gd tabdash gdonline school student chromebook test testing hello savecode mycode code".split(" "));
const weak = (c) => {
  if (c.length < 8) return "Use at least 8 characters.";
  if (c.length > 64) return "Keep it under 64 characters.";
  const a = c.replace(/[^a-z0-9]/g, ""), letters = a.replace(/[0-9]/g, "");
  if (new Set(a).size < 4) return "That's too easy to guess. Use more different characters.";
  if (!letters) return "Add some letters, numbers alone are too easy to guess.";
  if (COMMON.has(letters) || COMMON.has(a)) return "That's one of the first things people guess. Pick something more personal.";
  return "";
};
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
const idOf = async (code) => hex(await crypto.subtle.digest("SHA-256", te.encode("tdsave1|" + code))).slice(0, 40);
const keys = new Map();
const keyOf = async (code) => {
  if (keys.has(code)) return keys.get(code);
  const base = await crypto.subtle.importKey("raw", te.encode(code), "PBKDF2", !1, ["deriveKey"]);
  const k = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("tdsave1-key"), iterations: 150000 }, base, { name: "AES-GCM", length: 256 }, !1, ["encrypt", "decrypt"]);
  return (keys.set(code, k), k);
};
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
const pack = (files) => {
  const head = te.encode(JSON.stringify(files.map((f) => [f.name, f.bytes.length])));
  const out = new Uint8Array(4 + head.length + files.reduce((a, f) => a + f.bytes.length, 0));
  new DataView(out.buffer).setUint32(0, head.length, !0);
  out.set(head, 4);
  let o = 4 + head.length;
  for (const f of files) (out.set(f.bytes, o), (o += f.bytes.length));
  return out;
};
const unpack = (b) => {
  const n = new DataView(b.buffer, b.byteOffset).getUint32(0, !0);
  let o = 4 + n;
  return JSON.parse(td.decode(b.subarray(4, 4 + n))).map(([name, size]) => {
    const f = { name: String(name).split(/[\\/]/).pop(), bytes: b.slice(o, o + size) };
    return ((o += size), f);
  });
};
const seal = async (code, plain) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyOf(code), await pipe(plain, new CompressionStream("gzip"))));
  const out = new Uint8Array(13 + ct.length);
  return ((out[0] = 1), out.set(iv, 1), out.set(ct, 13), out);
};
const open = async (code, b) => {
  if (b[0] !== 1) throw new Error("unknown backup format");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(1, 13) }, await keyOf(code), b.subarray(13));
  return pipe(new Uint8Array(pt), new DecompressionStream("gzip"));
};
const saveFiles = async () => (await G().exportSave?.(!1, "dat")) || [];
const ago = (t) => {
  const s = Math.max(0, (Date.now() - t) / 1e3);
  return s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " days ago";
};
let busy = null, timer = 0, liveStatus = null;
const backup = (force, empty) =>
  (busy ??= (async () => {
    try {
      if (!S.code) return;
      const files = await saveFiles();
      if (!files.length && !empty) return;
      const plain = pack(files), h = hex(await crypto.subtle.digest("SHA-256", plain));
      if (!force && h === S.hash) return;
      const r = await fetch(API + "?id=" + (await idOf(S.code)), { method: "POST", headers: { "Content-Type": "text/plain" }, body: await seal(S.code, plain) });
      if (!r.ok) throw new Error("server " + r.status);
      ((S.hash = h), (S.last = Date.now()), (S.err = null), store());
    } catch (e) {
      ((S.err = String((e && e.message) || e).slice(0, 80)), store(), clearTimeout(timer), (timer = setTimeout(() => backup(), 120e3)));
    } finally {
      ((busy = null), refreshBtn(), liveStatus?.());
    }
  })());
const soon = () => {
  if (!S.code) return;
  clearTimeout(timer);
  const wait = Math.max(8e3, (S.last || 0) + 90e3 - Date.now());
  timer = setTimeout(() => backup(), wait);
};
const hook = setInterval(() => {
  const L = G().log;
  if (!L || L.__tdSave) return;
  clearInterval(hook);
  const push = L.push;
  ((L.__tdSave = !0),
    (L.push = function (...a) {
      for (const l of a) typeof l == "string" && /\[save\] GD wrote \S+\.dat /i.test(l) && soon();
      return push.apply(this, a);
    }));
}, 500);
const box = (title) => {
  const bg = document.createElement("div");
  bg.className = "td-save-dlg";
  bg.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:15px system-ui,sans-serif;color:#fff";
  const b = document.createElement("div");
  b.style.cssText = "background:#000;border:1px solid #444;border-radius:10px;padding:20px 22px;width:min(380px,calc(100vw - 32px));box-sizing:border-box;display:flex;flex-direction:column;gap:10px";
  const h = document.createElement("div");
  ((h.style.cssText = "font-size:18px;font-weight:600"), (h.textContent = title));
  b.append(h);
  bg.append(b);
  for (const t of ["pointerdown", "pointerup", "click", "wheel", "contextmenu"]) bg.addEventListener(t, (e) => e.stopPropagation());
  for (const t of ["keydown", "keyup", "keypress"]) bg.addEventListener(t, (e) => e.stopPropagation());
  document.body.append(bg);
  const close = () => (bg.remove(), document.querySelector("canvas")?.focus({ preventScroll: !0 }));
  return { b, close };
};
const text = (s, css = "") => {
  const d = document.createElement("div");
  return ((d.style.cssText = "font-size:13px;color:#ccc;line-height:1.5;" + css), (d.textContent = s), d);
};
const btn = (label, dark, fn) => {
  const b = document.createElement("button");
  b.textContent = label;
  b.style.cssText = `font:inherit;font-weight:600;padding:9px 12px;border-radius:6px;border:0;cursor:pointer;flex:1;background:${dark ? "#222" : "#fff"};color:${dark ? "#fff" : "#000"}`;
  return ((b.onclick = fn), b);
};
const row = (...k) => {
  const r = document.createElement("div");
  return ((r.style.cssText = "display:flex;gap:8px;flex-wrap:wrap"), r.append(...k), r);
};
const downloadCurrent = async () => {
  for (const f of await saveFiles()) {
    const a = document.createElement("a");
    ((a.href = URL.createObjectURL(new Blob([f.bytes], { type: "application/octet-stream" }))), (a.download = f.name), document.body.append(a), a.click(), a.remove());
    setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  }
};
const showCode = () => {
  const d = box("Your save code");
  const code = document.createElement("div");
  ((code.style.cssText = `font:600 ${GEN.test(S.code) ? 28 : S.code.length > 18 ? 17 : 22}px ui-monospace,Consolas,monospace;letter-spacing:${GEN.test(S.code) ? 2 : 0.5}px;text-align:center;padding:10px;border:1px solid #444;border-radius:8px;user-select:all;overflow-wrap:anywhere`), (code.textContent = pretty(S.code)));
  const status = text("", "font-size:12px;color:#9c9c9c");
  const paint = () => (status.textContent = busy ? "Backing up now..." : S.last ? "Last backup: " + ago(S.last) + (S.err ? " (last try failed, retrying)" : "") : S.err ? "Backup failed, retrying soon." : "Backing up now...");
  ((liveStatus = paint), paint());
  const copy = btn("Copy code", !0, async () => {
    try {
      (await navigator.clipboard.writeText(pretty(S.code)), (copy.textContent = "Copied"));
    } catch {
      copy.textContent = "Select it above";
    }
  });
  d.b.append(
    text("Write it down or take a photo. Enter it on any Chromebook, on tabdash or gdonline, to get your progress back. Your save backs up by itself while you play."),
    code,
    text("Keep it to yourself: anyone with this code can load your save.", "font-size:12px;color:#9c9c9c"),
    status,
    row(copy, btn("Download save file", !0, () => G().exportSave?.())),
    row(btn("Choose my own code", !0, () => ((liveStatus = null), d.close(), choose()))),
    row(btn("Done", !1, () => ((liveStatus = null), d.close()))),
    row(btn("Turn off cloud save", !0, () => ((S.code = null), (S.hash = null), store(), refreshBtn(), d.close()))),
  );
};
const choose = () => {
  const d = box("Choose your own save code");
  const inp = document.createElement("input");
  ((inp.placeholder = "Something only you know"), (inp.autocomplete = "off"), (inp.spellcheck = !1), (inp.maxLength = 64));
  inp.style.cssText = "font:600 18px ui-monospace,Consolas,monospace;text-align:center;padding:10px;border-radius:6px;border:1px solid #555;background:#111;color:#fff;outline:none";
  const msg = text("", "min-height:1.5em");
  let working = !1;
  const go = async () => {
    if (working) return;
    const c = norm(inp.value);
    if (GEN.test(c) || c === S.code) return void (msg.textContent = c === S.code ? "That's already your code." : "That looks like an automatic code. Type your own words.");
    const w = weak(c);
    if (w) return void (msg.textContent = w);
    ((working = !0), (msg.textContent = "Checking..."));
    try {
      const r = await fetch(API + "?id=" + (await idOf(c)) + "&list=1", { cache: "no-store" });
      if (r.ok) return void (msg.textContent = "Someone already uses that code. Pick a different one.");
      if (r.status !== 404) return void (msg.textContent = r.status === 429 ? "Too many tries. Wait a few minutes." : "Couldn't reach the save server (" + r.status + ").");
      ((S.code = c), (S.hash = null), (S.last = null), (S.err = null), store(), refreshBtn());
      msg.textContent = "Saving your progress under the new code...";
      for (let i = 0; i < 3 && !S.last; i++) (busy && (await busy), await backup(!0, !0));
      if (!S.last) return void (msg.textContent = "Your code is set, but the first backup didn't go through yet. It will retry by itself.");
      (d.close(), showCode());
    } catch {
      msg.textContent = "Couldn't reach the save server. Check your connection.";
    } finally {
      working = !1;
    }
  };
  inp.addEventListener("keydown", (e) => e.key === "Enter" && go());
  d.b.append(
    text("Pick a code that's easy for you to remember, like a short sentence. At least 8 characters. Capital letters don't matter."),
    inp,
    text("Anyone who guesses it can load your save, so don't use your name or anything obvious. Your old code keeps the last backup made with it.", "font-size:12px;color:#9c9c9c"),
    msg,
    row(btn("Use this code", !1, go), btn("Cancel", !0, () => (d.close(), S.code && showCode()))),
  );
  setTimeout(() => inp.focus(), 50);
};
const enable = () => {
  if (!S.code) ((S.code = newCode()), (S.hash = null), (S.off = !1), store());
  (backup(!0), refreshBtn(), showCode());
};
const restore = () => {
  const d = box("Restore from a save code");
  const inp = document.createElement("input");
  ((inp.placeholder = "Your save code"), (inp.autocomplete = "off"), (inp.spellcheck = !1), (inp.maxLength = 64));
  inp.style.cssText = "font:600 20px ui-monospace,Consolas,monospace;letter-spacing:1px;text-align:center;padding:10px;border-radius:6px;border:1px solid #555;background:#111;color:#fff;outline:none";
  const msg = text("");
  const go = async () => {
    const c = norm(inp.value);
    if (!GEN.test(c) && c.length < 8) return void (msg.textContent = "Type the whole code: 10 letters and numbers, or the code you chose (8 characters or more).");
    msg.textContent = "Looking for your save...";
    try {
      const r = await fetch(API + "?id=" + (await idOf(c)), { cache: "no-store" });
      if (r.status === 404) return void (msg.textContent = "No save found for that code. Check it and try again.");
      if (!r.ok) return void (msg.textContent = r.status === 429 ? "Too many tries. Wait a few minutes." : "Couldn't reach the save server (" + r.status + ").");
      const t = +(r.headers.get("X-Save-Time") || 0);
      const files = unpack(await open(c, new Uint8Array(await r.arrayBuffer())));
      if (!files.length) return void (msg.textContent = "That code doesn't have any progress saved yet. Play a little on the device that uses it first.");
      d.b.replaceChildren();
      const h = document.createElement("div");
      ((h.style.cssText = "font-size:18px;font-weight:600"), (h.textContent = "Replace your save?"));
      d.b.append(
        h,
        text(`Found a backup from ${t ? new Date(t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "earlier"}. It will replace the progress on this device. Your current save downloads as a file first, just in case.`),
        row(
          btn("Replace my save", !1, async () => {
            await downloadCurrent();
            const res = await G().importSave?.(files);
            if (res?.error) return void d.b.append(text("Restore failed: " + res.error, "color:#f88"));
            ((S.code = c), (S.hash = null), store());
            (d.b.append(text("Restored. Reloading...")), setTimeout(() => (G().reload ? G().reload() : location.reload()), 900));
          }),
          btn("Cancel", !0, d.close),
        ),
      );
    } catch (e) {
      msg.textContent = /decrypt|operation/i.test(String(e && e.name) + String(e && e.message)) ? "That code doesn't match this save." : "Something went wrong: " + ((e && e.message) || e);
    }
  };
  inp.addEventListener("keydown", (e) => e.key === "Enter" && go());
  d.b.append(text("Enter the code you got when you turned on cloud save, or the one you chose yourself."), inp, msg, row(btn("Restore", !1, go), btn("Cancel", !0, d.close)));
  setTimeout(() => inp.focus(), 50);
};
const refreshBtn = () => window.__tdSaveBtn?.refresh?.();
const offer = () => {
  if (S.code || S.declined || document.querySelector(".td-save-dlg,#td-cloak-ask")) return;
  const d = box("Back up your progress?");
  d.b.append(
    text("Get a save code that brings your progress back on any Chromebook, on tabdash or gdonline. Your save is locked with the code, so only someone who has it can open it."),
    row(btn("Yes, back it up", !1, () => (d.close(), enable())), btn("No thanks", !0, () => ((S.declined = Date.now()), store(), d.close()))),
  );
};
let played = 0, lastFrames = 0;
setInterval(() => {
  const st = G().stat;
  if (!st || document.hidden) return;
  st.frames > lastFrames && st.frames > 100 && (played += 5);
  lastFrames = st.frames;
  if (!S.code && !S.declined && played >= 480) {
    let cloak = null;
    try {
      cloak = localStorage.getItem("tdCloak");
    } catch {}
    cloak !== null && offer();
  }
}, 5e3);
S.code && setTimeout(() => backup(), 30e3);
window.__tdSave = {
  state: () => ({ on: !!S.code, code: S.code ? pretty(S.code) : null, last: S.last || null, err: S.err || null }),
  open: () => (S.code ? showCode() : enable()),
  restore,
  backup: () => backup(!0),
};
