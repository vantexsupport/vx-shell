import { serveWorkerAudio } from "../lifter/dist2/src/audio-backends.js";
import { padsToXInput, sameXInput } from "./gamepad-map.js";
import { createDiscordPresence } from "./gd-discord.js";
window.__tdGate && (await window.__tdGate);
const TD_CFG = fetch("https://gd.getpristinerestorationarticles.com/k/a/cfg", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null);
const hud = document.getElementById("hud"),
  qs = new URLSearchParams(location.search),
  ver = (navigator.userAgent.match(/Chrom(?:e|ium)\/([\d.]+)/) || [])[1] ?? "unknown",
  G = (window.__gd = { stat: null, log: [], shots: [], errors: [], ver, jspi: !1, coi: self.crossOriginIsolated });
((G.leaving = !1),
  (G.reload = (url) => {
    G.leaving = !0;
    try {
      (sessionStorage.setItem("gdGeodeSkipAsk", "1"), localStorage.removeItem("gdGeodeBoot"));
    } catch {}
    url ? location.replace(url) : location.reload();
  }));
{
  const miss = [];
  if (typeof HTMLCanvasElement.prototype.transferControlToOffscreen !== "function") miss.push("OffscreenCanvas");
  if (typeof (globalThis.AudioContext ?? globalThis.webkitAudioContext) === "undefined") miss.push("Web Audio");
  if (miss.length) {
    const m = document.createElement("div");
    m.style.cssText = "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#000;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:24px;z-index:50";
    m.textContent = "This browser cannot run the game (missing: " + miss.join(", ") + "). Update your browser or try Chrome, Edge or Firefox.";
    document.body.appendChild(m);
    try { dispatchEvent(new CustomEvent("td-fail", { detail: "unsupported browser: " + miss.join(", ") })); } catch {}
    throw new Error("browser-unsupported");
  }
}
const fail = (msg) => {
  ((hud.className = "err"), (hud.textContent = msg), G.errors.push(msg));
};
((G.jspi = typeof WebAssembly.Suspending == "function" && typeof WebAssembly.promising == "function"),
  G.jspi || console.warn("no WebAssembly JSPI in this browser: only C builds (frame-loop mode) can run"));
let cbOn = !1;
try {
  const q = qs.get("cbdebug");
  (q === "1" ? localStorage.setItem("gdCbDebug", "1") : q === "0" && localStorage.removeItem("gdCbDebug"),
    (cbOn = localStorage.getItem("gdCbDebug") === "1"));
} catch {
  cbOn = qs.get("cbdebug") === "1";
}
G.cbDebug = cbOn;
const discordLabel = (on) => G.discordBtn && (G.discordBtn.textContent = on ? "Discord status: ON (disconnect)" : "Show status on Discord");
try {
  G.discord = createDiscordPresence({ log: (s) => (G.log.push(s), console.log(s)), onChange: discordLabel });
} catch (e) {
  console.warn("discord", e);
}
const PWA = (G.pwa = { evt: null, ready: null });
(addEventListener("beforeinstallprompt", (e) => {
  (e.preventDefault(), (PWA.evt = e), PWA.ready?.());
}),
  addEventListener("appinstalled", () => {
    ((PWA.evt = null), PWA.ready?.());
  }),
  navigator.storage?.persist?.().catch(() => {}),
  qs.get("nosw") !== "1" &&
    "serviceWorker" in navigator &&
    window.isSecureContext &&
    navigator.serviceWorker.register(new URL("../sw.js", import.meta.url).href, { scope: new URL("../", import.meta.url).pathname, updateViaCache: "none" }).catch(() => {}));
{
  const worker = new Worker(
    new URL("./gd-worker2.js", import.meta.url).href +
      location.search +
      (cbOn && qs.get("cbdebug") !== "1" ? (location.search ? "&" : "?") + "cbdebug=1" : ""),
    { type: "module" },
  );
  if (((G.worker = worker), cbOn))
    try {
      G.diag = await (await import("./gd-diag.js")).startMain(G);
    } catch (e) {
      console.warn("[diag] unavailable", e);
    }
  (qs.get("audio") !== "0" && (G.audioBe = serveWorkerAudio(worker, void 0, { log: (s) => G.log.push(s) })),
    (worker.onerror = (e) => (G.workerErr = 1, fail("[worker error] " + (e.message ?? e)))));
  const waiters = new Map();
  let nextId = 1;
  const ask = (msg) =>
    new Promise((res) => {
      const id = nextId++;
      (waiters.set(id, res), worker.postMessage({ ...msg, id }));
    });
  worker.onmessage = (ev) => {
    const d = ev.data;
    (d && d.__fmodAudio) ||
      (d.type === "log"
        ? (G.log.push(...d.lines), G.log.length > 3e3 && G.log.splice(0, G.log.length - 2e3))
        : d.type === "stat"
          ? (G.stat = d.stat)
          : d.type === "ime"
            ? ((G.ime = d.on), G.touch?.ime?.(d.on))
            : d.type === "qual"
              ? G.qual?.(d)
              : d.type === "win"
              ? G.win?.(d)
              : d.type === "ldm"
              ? G.ldmMsg?.(d)
              : d.type === "shot" && G.shots.push(d),
      d.id && waiters.has(d.id) && (waiters.get(d.id)(d), waiters.delete(d.id)));
  };
  {
    const pc = { ctl: null, data: null };
    if (self.crossOriginIsolated && typeof SharedArrayBuffer == "function") {
      const sab = new SharedArrayBuffer(262160);
      ((pc.ctl = new Int32Array(sab, 0, 4)),
        (pc.data = new Uint8Array(sab, 16)),
        worker.postMessage({ cmd: "pagecall", sab }));
    }
    const answer = (seq, v) => {
        if (!pc.ctl || Atomics.load(pc.ctl, 1) !== seq || Atomics.load(pc.ctl, 0) !== 1) return;
        let b = new TextEncoder().encode(JSON.stringify(v ?? null));
        (b.length > pc.data.length && (b = new TextEncoder().encode("null")),
          pc.data.set(b),
          Atomics.store(pc.ctl, 2, b.length),
          Atomics.store(pc.ctl, 0, 2),
          Atomics.notify(pc.ctl, 0));
      },
      clip = (G.clip = { text: null, at: 0, readAt: 0, pasteAt: 0 }),
      modal = (title, text, buttons, def = 0) =>
        new Promise((res) => {
          const bg = document.createElement("div");
          bg.style.cssText =
            "position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center";
          const box = document.createElement("div");
          (box.setAttribute("role", "dialog"),
            (box.style.cssText =
              "max-width:min(560px,90vw);max-height:80vh;overflow:auto;padding:16px 18px;border-radius:10px;background:#000;color:#fff;border:2px solid #fff;font:15px system-ui,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.6)"));
          const h = document.createElement("div");
          ((h.textContent = title), (h.style.cssText = "font-weight:600;margin-bottom:8px"));
          const p = document.createElement("div");
          ((p.textContent = text), (p.style.cssText = "white-space:pre-wrap;word-break:break-word;line-height:1.35"));
          const row = document.createElement("div");
          row.style.cssText = "margin-top:14px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap";
          const done = (i) => {
              (bg.remove(), removeEventListener("keydown", onKey, !0), res(i));
            },
            btns = buttons.map((label, i) => {
              const b = document.createElement("button");
              return (
                (b.textContent = label),
                (b.style.cssText = `padding:6px 14px;border:0;border-radius:6px;background:${i === def ? "#fff" : "#1a1a1a"};color:${i === def ? "#000" : "#fff"};font:inherit;cursor:pointer`),
                (b.onclick = (ev) => {
                  (ev.stopPropagation(), done(i));
                }),
                row.appendChild(b),
                b
              );
            }),
            onKey = (ev) => {
              if ((ev.stopPropagation(), ev.key === "Enter")) (ev.preventDefault(), btns[def]?.click());
              else if (ev.key === "Escape") {
                ev.preventDefault();
                const c = buttons.findIndex((l) => /^(Cancel|No)$/i.test(l));
                done(c >= 0 ? c : def);
              }
            };
          (addEventListener("keydown", onKey, !0),
            box.append(h, p, row),
            bg.appendChild(box),
            document.body.appendChild(bg),
            btns[def]?.focus());
        }),
      acceptOf = (filters) => {
        const ex = new Set();
        for (const f of filters ?? [])
          for (const s of String(f.spec ?? "").split(/[;,\s]+/)) {
            const m = /^\*\.([^*?.]+)$/.exec(s.trim());
            m && ex.add("." + m[1].toLowerCase());
          }
        return [...ex].join(",");
      },
      saves = new Map();
    let saveId = 0;
    const pickFiles = (req) =>
        new Promise((res) => {
          const inp = document.createElement("input");
          if (((inp.type = "file"), req.mode === "multi" && (inp.multiple = !0), req.mode === "folder"))
            inp.webkitdirectory = !0;
          else {
            const a = acceptOf(req.filters);
            a && (inp.accept = a);
          }
          ((inp.style.display = "none"), document.body.appendChild(inp));
          const finish = (v) => {
            (inp.remove(), res(v));
          };
          ((inp.onchange = () => {
            const files = [...inp.files];
            if (!files.length) return finish({ ok: !1 });
            const folder = req.mode === "folder" ? (files[0].webkitRelativePath || files[0].name).split("/")[0] : "";
            finish({
              ok: !0,
              folder,
              files: files.map((f) => {
                const url = URL.createObjectURL(f);
                return (
                  setTimeout(() => URL.revokeObjectURL(url), 12e4),
                  { name: f.name, rel: f.webkitRelativePath || f.name, url, size: f.size }
                );
              }),
            });
          }),
            inp.addEventListener("cancel", () => finish({ ok: !1 })),
            inp.click());
        }),
      pickSave = async (req) => {
        const name = req.name || "file" + (req.ext ? "." + req.ext : "");
        if (typeof showSaveFilePicker == "function")
          try {
            const types = (req.filters ?? [])
                .map((f) => ({
                  description: f.name,
                  accept: { "application/octet-stream": acceptOf([f]).split(",").filter(Boolean) },
                }))
                .filter((t) => t.accept["application/octet-stream"].length),
              h = await showSaveFilePicker({ suggestedName: name, ...(types.length ? { types } : {}) }),
              id2 = ++saveId;
            return (saves.set(id2, { handle: h, name: h.name }), { ok: !0, id: id2, name: h.name });
          } catch (e) {
            if (e?.name === "AbortError") return { ok: !1 };
          }
        const id = ++saveId;
        return (saves.set(id, { handle: null, name }), { ok: !0, id, name });
      },
      needsGesture = () => !(navigator.userActivation?.isActive ?? !1),
      decoded = new Map(),
      mic = { stream: null, ctx: null, node: null },
      micStop = () => {
        try {
          (mic.node?.disconnect(), mic.stream?.getTracks().forEach((t) => t.stop()), mic.ctx?.close());
        } catch {}
        mic.stream = mic.ctx = mic.node = null;
      },
      handlers = {
        discord: (d) => G.discord?.fromGame(d),
        micstart: async (d) => {
          micStop();
          const ring = new Float32Array(d.ring),
            ctl = new Int32Array(d.ctl),
            n = d.size;
          try {
            ((mic.stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: !0, noiseSuppression: !0 },
            })),
              (mic.ctx = new AudioContext()),
              await mic.ctx.resume().catch(() => {}));
            const src = mic.ctx.createMediaStreamSource(mic.stream);
            ((mic.node = mic.ctx.createScriptProcessor(2048, 1, 1)),
              Atomics.store(ctl, 1, mic.ctx.sampleRate),
              (mic.node.onaudioprocess = (ev) => {
                const x = ev.inputBuffer.getChannelData(0),
                  w = Atomics.load(ctl, 0);
                for (let i = 0; i < x.length; i++) ring[(w + i) % n] = x[i];
                Atomics.store(ctl, 0, w + x.length);
              }),
              src.connect(mic.node),
              mic.node.connect(mic.ctx.destination),
              Atomics.store(ctl, 2, 1));
          } catch (e) {
            (Atomics.store(ctl, 2, 2), console.warn("microphone", e));
          }
        },
        micstop: () => micStop(),
        decodepcm: async (d) => {
          const ab = await new OfflineAudioContext(2, 1, 48e3).decodeAudioData(
            d.bytes.buffer.slice(d.bytes.byteOffset, d.bytes.byteOffset + d.bytes.byteLength),
          );
          return (
            decoded.set(d.id, ab),
            setTimeout(() => decoded.delete(d.id), 6e4),
            { frames: ab.length, channels: ab.numberOfChannels, rate: ab.sampleRate }
          );
        },
        pcmcopy: (d) => {
          const ab = decoded.get(d.id);
          if (!ab || d.at & 1) return !1;
          decoded.delete(d.id);
          const n = ab.length,
            c = ab.numberOfChannels,
            out = new Int16Array(d.buf, d.at, n * c),
            ch = [];
          for (let k = 0; k < c; k++) ch.push(ab.getChannelData(k));
          for (let i = 0; i < n; i++)
            for (let k = 0; k < c; k++) {
              const v = Math.max(-1, Math.min(1, ch[k][i]));
              out[i * c + k] = v < 0 ? v * 32768 : v * 32767;
            }
          return !0;
        },
        msgbox: (d) => modal(d.title || "Message", d.text ?? "", d.buttons?.length ? d.buttons : ["OK"], d.def ?? 0),
        clipread: async () => {
          if (((clip.readAt = performance.now()), performance.now() - clip.pasteAt < 3e3 && clip.text != null))
            return clip.text;
          try {
            const t = await navigator.clipboard.readText();
            return ((clip.text = t), t);
          } catch {
            return clip.text;
          }
        },
        clipwrite: (text) => {
          ((clip.text = String(text ?? "")),
            navigator.clipboard?.writeText(clip.text).catch(() => {
              const ta = document.createElement("textarea");
              ((ta.value = clip.text),
                (ta.style.cssText = "position:fixed;opacity:0"),
                document.body.appendChild(ta),
                ta.select());
              try {
                document.execCommand("copy");
              } catch {}
              ta.remove();
            }));
        },
        pick: async (req) => {
          const what =
            req.mode === "save"
              ? "save a file"
              : req.mode === "folder"
                ? "open a folder"
                : req.mode === "multi"
                  ? "open files"
                  : "open a file";
          return needsGesture() &&
            (await modal(req.title || "Choose a file", `A mod wants to ${what}.`, ["Choose…", "Cancel"], 0)) !== 0
            ? { ok: !1 }
            : req.mode === "save"
              ? pickSave(req)
              : pickFiles(req);
        },
        savefile: async (d) => {
          const s = saves.get(d.id);
          if (!s) return;
          const bytes = d.bytes instanceof Uint8Array ? d.bytes : new Uint8Array(d.bytes);
          if (s.handle)
            try {
              const w = await s.handle.createWritable();
              (await w.write(bytes), await w.close(), G.toast?.(`Saved ${s.name}`));
              return;
            } catch (e) {
              console.warn("save failed", e);
            }
          (clearTimeout(s.t),
            (s.t = setTimeout(() => {
              const a = document.createElement("a");
              ((a.href = URL.createObjectURL(new Blob([bytes]))),
                (a.download = s.name),
                document.body.appendChild(a),
                a.click(),
                a.remove(),
                setTimeout(() => URL.revokeObjectURL(a.href), 1e4));
            }, 1200)));
        },
        download: (d) => {
          const bytes = d.bytes instanceof Uint8Array ? d.bytes : new Uint8Array(d.bytes),
            name = String(d.name || "recording.mp4").replace(/[\\/:*?"<>|]/g, "_"),
            url = URL.createObjectURL(new Blob([bytes], { type: /\.mp4$/i.test(name) ? "video/mp4" : "application/octet-stream" })),
            save = () => {
              const a = document.createElement("a");
              ((a.href = url), (a.download = name), document.body.appendChild(a), a.click(), a.remove());
            };
          (G.lastDownload && URL.revokeObjectURL(G.lastDownload.url), (G.lastDownload = { name, size: bytes.length, url }));
          G.notice?.(`Recording ready: ${name} (${(bytes.length / 1048576).toFixed(1)} MB)`, [
            ["Download", () => (save(), G.notice(""))],
            ["Close", () => G.notice("")],
          ]);
        },
      };
    worker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (!d || d.type !== "pagecall") return;
      const h = handlers[d.op];
      Promise.resolve()
        .then(() => (h ? h(d.data) : null))
        .then(
          (v) => {
            d.seq && answer(d.seq, v);
          },
          (e) => {
            (console.warn("pagecall", d.op, e), d.seq && answer(d.seq, null));
          },
        );
    });
  }
  ((G.shot = (name = "menu.png") => ask({ cmd: "shot", name })),
    (G.ring = (n = 400) => ask({ cmd: "ring", n }).then((d) => d.lines)),
    (G.exportSave = async (download = !0, only = null) => {
      const r = await ask({ cmd: "exportSave", only });
      if (only) return r.files;
      if (download)
        for (const f of r.files) {
          const a = document.createElement("a");
          ((a.href = URL.createObjectURL(new Blob([f.bytes], { type: "application/octet-stream" }))),
            (a.download = f.name),
            document.body.appendChild(a),
            a.click(),
            a.remove(),
            setTimeout(() => URL.revokeObjectURL(a.href), 1e4));
        }
      return r.files.map((f) => ({ key: f.key, bytes: f.bytes.length }));
    }),
    (G.importSave = async (files) => {
      const list = [];
      for (const f of files instanceof FileList ? [...files] : Array.isArray(files) ? files : [files])
        typeof Blob < "u" && f instanceof Blob
          ? list.push({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) })
          : list.push({ name: f.name, bytes: new Uint8Array(f.bytes) });
      return await new Promise((res) => {
        const id = nextId++;
        (waiters.set(id, res),
          worker.postMessage(
            { cmd: "importSave", id, files: list },
            list.map((x) => x.bytes.buffer),
          ));
      });
    }),
    (G.clearSave = () => ask({ cmd: "clearSave" })),
    (G.addMods = async (files) => {
      const list = [];
      for (const f of files)
        /\.geode$/i.test(f.name) && list.push({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) });
      if (!list.length)
        return (G.notice?.("Drop a .geode file to add a Geode mod.", [["OK", () => G.notice("")]]), null);
      G.notice?.(`Adding ${list.map((x) => x.name).join(", ")}…`);
      const r = await new Promise((res) => {
        const id = nextId++;
        (waiters.set(id, res),
          worker.postMessage(
            { cmd: "addMod", id, files: list },
            list.map((x) => x.bytes.buffer),
          ));
      });
      return (
        r.error
          ? G.notice?.("Could not add the mod: " + r.error, [["OK", () => G.notice("")]])
          : G.notice?.(
              `Added ${r.done.map((m) => `${m.name} ${m.version}`.trim()).join(", ")}. Restart the game to load it.`,
              [
                ["Restart now", () => G.restart()],
                ["Later", () => G.notice("")],
              ],
            ),
        r
      );
    }),
    (G.saveThenReload = (url, force = !1) => {
      G.save(force, "reload");
      const t0 = Date.now(),
        iv = setInterval(() => {
          (!G.saveState.saving || Date.now() - t0 > 3e4) && (clearInterval(iv), G.reload(url));
        }, 200);
    }),
    (G.restart = () => {
      (G.notice?.("Saving and restarting…"), G.saveThenReload(void 0, !0));
    }),
    (G.saveState = { saving: !1, last: null }));
  const saveInd = document.createElement("div");
  ((saveInd.style.cssText =
    "position:fixed;left:50%;top:8px;transform:translateX(-50%);padding:4px 12px;border-radius:6px;background:rgba(0,0,0,.65);color:#fff;font:13px sans-serif;z-index:6;display:none;pointer-events:none"),
    document.body.appendChild(saveInd));
  let saveHideT = 0;
  const showSave = (txt, ms) => {
    ((saveInd.textContent = txt),
      (saveInd.style.display = "block"),
      clearTimeout(saveHideT),
      ms && (saveHideT = setTimeout(() => (saveInd.style.display = "none"), ms)));
  };
  G.save = (force = !1, why = "button") => {
    if (G.saveState.saving || G.stat?.phase !== "running") return !1;
    const started = Date.now();
    return (
      (G.saveState.saving = !0),
      (G.saveState.acked = !1),
      (G.saveState.started = started),
      showSave("Saving…"),
      send({ t: "save", force, why }),
      setTimeout(() => {
        G.saveState.saving &&
          !G.saveState.acked &&
          G.saveState.started === started &&
          ((G.saveState.saving = !1), (saveInd.style.display = "none"));
      }, 5e3),
      !0
    );
  };
  const linkToast = document.createElement("div");
  ((linkToast.style.cssText =
    "position:fixed;left:50%;bottom:48px;transform:translateX(-50%);max-width:80vw;padding:8px 14px;border-radius:8px;background:rgba(0,0,0,.9);border:1px solid #fff;color:#fff;font:14px sans-serif;z-index:7;display:none;box-shadow:0 2px 10px rgba(0,0,0,.5)"),
    document.body.appendChild(linkToast));
  let linkT = 0;
  ((G.links = []),
    worker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (!d || d.type !== "openurl" || !/^https?:\/\//i.test(d.url)) return;
      (G.links.push(d.url), (linkToast.textContent = ""), linkToast.append("Geometry Dash wants to open: "));
      const a = document.createElement("a");
      ((a.href = d.url),
        (a.target = "_blank"),
        (a.rel = "noopener noreferrer"),
        (a.textContent = d.url),
        (a.style.cssText = "color:#7cf;word-break:break-all"),
        (a.onclick = () => {
          linkToast.style.display = "none";
        }));
      const x = document.createElement("span");
      ((x.textContent = "  ✕"),
        (x.style.cssText = "cursor:pointer;opacity:.7;margin-left:8px"),
        (x.onclick = () => {
          linkToast.style.display = "none";
        }),
        linkToast.append(a, x),
        (linkToast.style.display = "block"),
        clearTimeout(linkT),
        (linkT = setTimeout(() => (linkToast.style.display = "none"), 15e3)));
    }));
  const notice = document.createElement("div");
  ((notice.style.cssText =
    "position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);max-width:80vw;padding:14px 18px;border-radius:10px;background:rgba(0,0,0,.92);border:2px solid #fff;color:#fff;font:15px sans-serif;z-index:8;display:none;text-align:center;box-shadow:0 2px 14px rgba(0,0,0,.6)"),
    document.body.appendChild(notice),
    (G.notice = (text, buttons = []) => {
      notice.textContent = "";
      const p = document.createElement("div");
      if (((p.textContent = text), notice.appendChild(p), buttons.length)) {
        const row = document.createElement("div");
        row.style.cssText = "margin-top:10px;display:flex;gap:8px;justify-content:center";
        for (const [label, fn] of buttons) {
          const b = document.createElement("button");
          ((b.textContent = label),
            (b.style.cssText =
              "padding:6px 12px;border:0;border-radius:6px;background:#fff;color:#000;font:inherit;cursor:pointer"),
            (b.onclick = () => fn()),
            row.appendChild(b));
        }
        notice.appendChild(row);
      }
      notice.style.display = text ? "block" : "none";
    }));
  const toast = document.createElement("div");
  ((toast.style.cssText =
    "position:fixed;left:12px;bottom:12px;max-width:70vw;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.85);color:#fff;font:13px sans-serif;z-index:8;display:none;pointer-events:none"),
    document.body.appendChild(toast));
  let toastT = 0;
  ((G.toast = (text) => {
    ((toast.textContent = text),
      (toast.style.display = text ? "block" : "none"),
      clearTimeout(toastT),
      text &&
        (toastT = setTimeout(() => {
          toast.style.display = "none";
        }, 2e4)));
  }),
    worker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (d) {
        if (d.type === "toast") return G.toast(d.text ?? "");
        d.type === "exit"
          ? d.restart
            ? (G.notice("Restarting…"), setTimeout(() => G.reload(), 300))
            : G.notice("Geometry Dash closed.", [["Start again", () => location.reload()]])
          : d.type === "modstatus"
            ? G.notice(d.text ?? "", d.done ? [["OK", () => G.notice("")]] : [])
            : d.type === "modbuild"
              ? G.modBuildNote(d)
              : d.type === "modupdate" && G.modUpdateNote(d.ready);
      }
    }),
    (G.modBuildNote = (d) => {
      console.log(`[modbuild] ${d.id} ${d.ready ? "ready" : d.error ? "error: " + d.error : (d.text ?? "")}`);
      const done = !!(d.ready || d.error);
      if (G.modBuildHidden && !done) return;
      G.modBuildHidden = !1;
      let el = document.getElementById("modbuild-note");
      el ||
        ((el = document.createElement("div")),
        (el.id = "modbuild-note"),
        (el.style.cssText =
          "position:fixed;right:8px;bottom:44px;z-index:6;display:flex;gap:8px;align-items:center;max-width:calc(100vw - 16px);box-sizing:border-box;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.6);color:#fff;font:13px system-ui,sans-serif"),
        document.body.appendChild(el));
      el.textContent = "";
      const t = document.createElement("span"),
        b = (label, fn) => {
          const x = document.createElement("button");
          return (
            (x.textContent = label),
            (x.style.cssText =
              "padding:3px 8px;border:0;border-radius:4px;background:#fff;color:#000;font:inherit;cursor:pointer"),
            (x.onclick = fn),
            x
          );
        };
      ((t.textContent = d.ready
        ? `${d.name} is ready. Restart to load it.`
        : d.error
          ? `${d.name} can't run in the browser yet: ${d.error}`
          : `Preparing ${d.name} (one time only)${d.text ? ": " + d.text : "…"}`),
        el.append(
          t,
          ...(d.ready ? [b("Restart", () => G.restart())] : []),
          b("×", () => (el.remove(), done || (G.modBuildHidden = !0))),
        ));
    }),
    (G.modUpdateNote = (n) => {
      let el = document.getElementById("modupdate-note");
      if (!n) {
        el?.remove();
        return;
      }
      (el ||
        ((el = document.createElement("div")),
        (el.id = "modupdate-note"),
        (el.style.cssText =
          "position:fixed;right:8px;bottom:8px;z-index:6;display:flex;gap:8px;align-items:center;padding:6px 10px;border-radius:6px;background:rgba(0,0,0,.6);color:#fff;font:13px system-ui,sans-serif"),
        document.body.appendChild(el)),
        (el.textContent = ""));
      const t = document.createElement("span");
      t.textContent = `${n} mod update${n === 1 ? "" : "s"} ready, restart to apply`;
      const b = (label, fn) => {
        const x = document.createElement("button");
        return (
          (x.textContent = label),
          (x.style.cssText =
            "padding:3px 8px;border:0;border-radius:4px;background:#fff;color:#000;font:inherit;cursor:pointer"),
          (x.onclick = fn),
          x
        );
      };
      el.append(
        t,
        b("Restart", () => G.restart()),
        b("×", () => el.remove()),
      );
    }),
    worker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (d?.type === "saving") {
        G.saveState.acked = !0;
        return;
      }
      if (d?.type === "savewarn") {
        (G.errors.push(d.text), showSave(d.text, 2e4));
        return;
      }
      if (d?.type === "stored") {
        (clearTimeout(G.saveState.st), (G.saveState.saving = !1), showSave(d.ok ? "Saved" : "Save not stored - see the warning", d.ok ? 2e3 : 8e3));
        return;
      }
      if (d?.type === "saved" && d.ok && d.pending) {
        ((G.saveState.last = { ...d, at: Date.now() }), showSave("Saving…"));
        G.saveState.st = setTimeout(() => ((G.saveState.saving = !1), (saveInd.style.display = "none")), 15e3);
        return;
      }
      !d ||
        d.type !== "saved" ||
        ((G.saveState.saving = !1),
        (G.saveState.last = { ...d, at: Date.now() }),
        d.ok
          ? showSave(
              `Saved${d.readonly ? " (read-only session: not stored)" : ""} - ${d.files} file(s), ${(d.ms / 1e3).toFixed(1)} s`,
              2500,
            )
          : showSave(d.skipped ? "Save skipped: " + d.reason : "Save failed: " + (d.error ?? "?"), 6e3));
    }),
    document.addEventListener("visibilitychange", () => {
      document.visibilityState === "hidden" ? (G.audioBe?.suspend?.(), G.save(!1, "hidden")) : G.audioBe?.resume?.();
    }),
    window.addEventListener("beforeunload", (e) => {
      G.saveState.saving &&
        !G.leaving &&
        (e.preventDefault(), (e.returnValue = "Geometry Dash is still saving - leave anyway?"));
    }));
  {
    const sec = Number(qs.get("autosave") ?? 120);
    let lastIn = 0, lastAuto = Date.now();
    for (const t of ["pointerdown", "keydown", "touchstart"]) addEventListener(t, () => (lastIn = Date.now()), { capture: !0, passive: !0 });
    addEventListener("pagehide", () => G.save(!1, "pagehide"));
    sec > 0 &&
      setInterval(() => {
        const now = Date.now();
        const idle = now - lastIn,
          quick = G.saveState.last && G.saveState.last.ok && G.saveState.last.ms < 12;
        now - lastAuto >= sec * 1e3 &&
          (idle > 4e3 || (quick && idle > 400) || (now - lastAuto >= sec * 2500 && idle > 1500)) &&
          G.stat && G.stat.phase === "running" && document.visibilityState === "visible" &&
          G.save(!1, "timer") &&
          (lastAuto = now);
      }, 2e3);
  }
  const geodeOptional = !!window.__gdSite?.geodeOptional;
  let geodeOn = !geodeOptional,
    geode91 = !1,
    geodeMode = "1";
  const askGeode = (current, warn) =>
    new Promise((resolve) => {
      const box = document.createElement("div");
      box.id = "geode-ask";
      box.style.cssText =
        "position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.65);font:15px system-ui,sans-serif;color:#fff";
      const card = document.createElement("div");
      card.style.cssText =
        "background:#000;border:2px solid #fff;padding:20px 22px;border-radius:10px;width:min(340px,86vw);text-align:center;box-shadow:0 6px 30px rgba(0,0,0,.5)";
      const title = document.createElement("div");
      ((title.textContent = "How do you want to play?"),
        (title.style.cssText = "font-size:18px;font-weight:600;margin-bottom:14px"));
      const note = document.createElement("div");
      ((note.textContent =
        "Geode mods did not finish loading last time. This device may not have enough memory for them, so Normal is recommended."),
        (note.style.cssText = "font-size:13px;color:#bbb;margin:-6px 0 10px"));
      const keep = document.createElement("input");
      keep.type = "checkbox";
      const choose = (val) => {
          try {
            (localStorage.setItem("gdGeode", val), keep.checked && localStorage.setItem("gdGeodeAsk", "0"));
          } catch {}
          (box.remove(), resolve(val));
        },
        option = (label, sub, val) => {
          const b = document.createElement("button");
          b.style.cssText = `display:block;width:100%;margin:8px 0;padding:10px 12px;border:2px solid ${val === current ? "#fff" : "#333"};border-radius:8px;background:#0d0d0d;color:#fff;font:inherit;cursor:pointer;text-align:left`;
          const l = document.createElement("div");
          ((l.textContent = label), (l.style.fontWeight = "600"));
          const s = document.createElement("div");
          return (
            (s.textContent = sub),
            (s.style.cssText = "font-size:12px;opacity:.75;margin-top:2px"),
            b.append(l, s),
            (b.onclick = () => choose(val)),
            b
          );
        },
        row = document.createElement("label");
      ((row.style.cssText =
        "display:flex;gap:6px;align-items:center;justify-content:center;margin-top:10px;font-size:13px;opacity:.85;cursor:pointer"),
        row.append(keep, "Don't ask again (change it later in Settings & Save)"),
        card.append(
          title,
          ...(warn ? [note] : []),
          option(
            "Normal Geometry Dash",
            window.__gdSite?.plain?.version
              ? `Newest version (${window.__gdSite.plain.version}), loads fastest, best for Chromebooks`
              : "Loads fastest, best for Chromebooks",
            "0",
          ),
          option(
            "Geode mods (experimental)",
            window.__gdSite?.plain?.version
              ? `Play with Geode mods on version ${window.__gdSite.version ?? "2.2081"}; slower to load, uses more memory`
              : "Play with Geode mods; slower to load, uses more memory",
            "1",
          ),
          ...(window.__gdSite?.geode91 && localStorage.getItem("g61Kill") !== "1"
            ? [
                option(
                  "Geode 6.1 on 2.2091 (beta)",
                  `Play with Geode 6 mods on version ${window.__gdSite.geode91.version ?? "2.2091"}; newest, fewer mods have a build for it yet, slower to load, uses more memory`,
                  "91",
                ),
              ]
            : []),
          row,
        ),
        box.appendChild(card),
        document.body.appendChild(box));
    });
  if (geodeOptional) {
    let f = null,
      ask2 = !0,
      skip = !1,
      crashed = !1;
    try {
      ((f = localStorage.getItem("gdGeode")),
        (ask2 = localStorage.getItem("gdGeodeAsk") !== "0"),
        (skip = sessionStorage.getItem("gdGeodeSkipAsk") === "1"),
        sessionStorage.removeItem("gdGeodeSkipAsk"),
        (crashed = !!localStorage.getItem("gdGeodeBoot")));
      if (f === "91" && (crashed || localStorage.getItem("g61Kill") === "1")) {
        ((f = "1"), (crashed = !1), (skip = !0));
        try { localStorage.setItem("gdGeode", "1"); localStorage.setItem("g61Failed", String(Date.now())); localStorage.removeItem("gdGeodeBoot"); } catch {}
      }
    } catch {}
    ((geodeMode = f === null ? (/geode/i.test(location.hostname) ? "1" : "0") : f === "1" || f === "91" ? f : "0"),
      (geode91 = geodeMode === "91"),
      (geodeOn = geodeMode !== "0"),
      (crashed &&= geodeOn),
      (crashed || (ask2 && !skip)) &&
        qs.get("ui") !== "0" &&
        !qs.get("geode") &&
        ((geodeMode = await askGeode(crashed ? "0" : geodeMode, crashed)), (geode91 = geodeMode === "91"), (geodeOn = geodeMode !== "0")));
    try {
      geodeOn ? localStorage.setItem("gdGeodeBoot", String(Date.now())) : localStorage.removeItem("gdGeodeBoot");
    } catch {}
  }
  (G.geodeOn = geodeOn), (G.geode91 = geode91);
  window.__tdModeChosen = !0;
  let fastOn = !1;
  try {
    fastOn = localStorage.getItem("gdFast") === "1";
  } catch {}
  (qs.get("fast") && (fastOn = qs.get("fast") === "1"), (G.fastOn = fastOn));
  const r91 = (() => {
    try {
      return JSON.parse(localStorage.getItem("gd91") || "{}") || {};
    } catch {
      return {};
    }
  })();
  const w91 = (o) => {
    try {
      localStorage.setItem("gd91", JSON.stringify(o));
    } catch {}
  };
  const L91 = (m) => (console.log(m), G.log?.push?.(m));
  let off91 = !1;
  if (!geodeOn && window.__gdSite?.plain && !qs.get("plain")) {
    const cfg = await Promise.race([TD_CFG, new Promise((r) => setTimeout(() => r(null), 800))]);
    let kill = null;
    try {
      cfg && typeof cfg.gd91 == "boolean" ? localStorage.setItem("gd91Kill", cfg.gd91 ? "0" : "1") : 0;
      kill = localStorage.getItem("gd91Kill") === "1";
    } catch {}
    off91 = !!kill || (r91.off > Date.now());
    off91 && L91(`[gd91] using 2.2081: ${kill ? "turned off on the server" : "this browser had problems with 2.2091 (" + (r91.why || "?") + ")"}`);
  }
  G.off91 = off91;
  const plainCfg = !geodeOn && qs.get("plain") !== "0" && !off91 ? window.__gdSite?.plain : null;
  if (plainCfg && plainCfg.version === "2.2091") {
    const t91 = performance.now();
    let done91 = !1,
      ready91 = !1;
    const bad91 = (why, during) => {
      if (done91) return;
      done91 = !0;
      const now = Date.now(),
        recent = r91.at && now - r91.at < 3 * 864e5 ? r91.fails | 0 : 0,
        fails = recent + 1,
        off = during === "boot" || fails >= 2;
      w91({ fails, at: now, why: String(why).slice(0, 120), off: off ? now + 3 * 864e5 : 0 });
      L91(`[gd91] problem on 2.2091 (${during}): ${why}${off ? "; this browser switches to 2.2081" : ""}`);
      off && during === "boot" && (G.toast?.("Loading the stable version instead..."), setTimeout(() => location.reload(), 1800));
    };
    addEventListener("td-fail", (ev) => bad91(ev.detail || "load failed", ready91 ? "play" : "boot"));
    const iv91 = setInterval(() => {
      const st = G.stat;
      st && st.frames > 0 && !ready91 && ((ready91 = !0), r91.fails && w91({ ...r91, off: 0 }));
      st && (st.phase === "fatal" || st.phase === "trapped") && bad91(st.phase + (st.error ? ": " + st.error : ""), ready91 ? "play" : "boot");
      !ready91 && !done91 && performance.now() - t91 > 300e3 && bad91("not ready after 5 minutes", "boot");
      done91 && clearInterval(iv91);
    }, 1e3);
  }
  plainCfg && plainCfg.fast === !1 && ((fastOn = !1), (G.fastOn = !1));
  let fastGpu = !1;
  try {
    fastGpu = localStorage.getItem("gdFastGpu") === "1";
  } catch {}
  const ldmRead = () => {
      const q = qs.get("ldm");
      if (q === "auto" || q === "on" || q === "off") return q;
      try {
        return localStorage.getItem("gdLdm") || "auto";
      } catch {
        return "auto";
      }
    },
    ldmOffList = () => {
      try {
        return (JSON.parse(localStorage.getItem("gdLdmOff") || "[]") || []).map(Number).filter((x) => x > 0);
      } catch {
        return [];
      }
    },
    ldmSlow = () => {
      const t = G.tierInfo?.tier;
      return t === "low" || t === "medium" || /\bCrOS\b/.test(navigator.userAgent) || navigator.userAgentData?.platform === "Chrome OS";
    },
    ldmOn = (m = ldmRead()) => (m === "on" ? !0 : m === "off" ? !1 : ldmSlow()),
    ldmLabel = () => {
      const m = ldmRead();
      return "Low detail by default: " + (m === "auto" ? `Auto (${ldmOn(m) ? "on" : "off"})` : m === "on" ? "On" : "Off");
    };
  G.ldmMsg = (d) => {
    const s = new Set(ldmOffList());
    d.off ? s.add(d.id) : s.delete(d.id);
    try {
      localStorage.setItem("gdLdmOff", JSON.stringify([...s].slice(-2000)));
    } catch {}
  };
  if ((qs.get("fastgpu") && (fastGpu = qs.get("fastgpu") === "1"), qs.get("ui") !== "0")) {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;left:8px;top:8px;z-index:7;font:13px system-ui,sans-serif";
    const toggle = document.createElement("button");
    toggle.textContent = "⚙ Settings & Save ▾";
    const css =
      "padding:6px 10px;border:0;border-radius:6px;background:rgba(0,0,0,.55);color:#fff;font:inherit;cursor:pointer";
    toggle.style.cssText = css + ";opacity:.9;border:1px solid rgba(255,255,255,.35);font-weight:600";
    const bar = document.createElement("div");
    ((bar.style.cssText = "display:none;flex-direction:column;gap:4px;margin-top:4px"),
      (toggle.onclick = () => {
        const open = bar.style.display === "none";
        ((bar.style.display = open ? "flex" : "none"), (toggle.style.opacity = open ? "1" : ".9"));
      }),
      wrap.append(toggle, bar));
    const btn = (label, fn) => {
        const b = document.createElement("button");
        return (
          (b.textContent = label),
          (b.style.cssText = css),
          (b.onclick = (e) => {
            fn(e);
          }),
          bar.appendChild(b),
          b
        );
      },
      pick = document.createElement("input");
    ((pick.type = "file"),
      (pick.multiple = !0),
      /iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) || (pick.accept = ".dat"),
      (pick.style.display = "none"),
      (pick.onchange = async () => {
        const r = await G.importSave(pick.files);
        ((hud.textContent = r.error ? "import failed: " + r.error : "imported " + r.done.join(", ") + " - reloading…"),
          r.error || setTimeout(() => G.reload(), 800));
      }),
      bar.appendChild(pick),
      btn("Save now", () => G.save()));
    const note = document.createElement("div");
    ((note.textContent = "Progress saves when you switch tabs or press Save now."),
      (note.style.cssText = "max-width:220px;color:#ddd;font-size:12px;text-shadow:0 0 3px #000;padding:2px 4px"),
      btn("Export save", () => G.exportSave()),
      (G.discordBtn = btn("", () => (G.discord?.connected ? G.discord.disconnect() : G.discord?.connect()))),
      discordLabel(G.discord?.connected),
      btn("Import save…", () => pick.click()),
      btn("Reset save", async () => {
        confirm("Delete the browser save (IndexedDB) and reload?") && (await G.clearSave(), G.reload());
      }));
    const modPick = document.createElement("input");
    if (
      ((modPick.type = "file"),
      (modPick.multiple = !0),
      (modPick.accept = ".geode"),
      (modPick.style.display = "none"),
      (modPick.onchange = () => {
        (G.addMods([...modPick.files]), (modPick.value = ""));
      }),
      bar.appendChild(modPick),
      geodeOn && btn("Add mod (.geode)…", () => modPick.click()),
      geodeOn)
    ) {
      let autoUp = !0;
      try {
        autoUp = localStorage.getItem("gdModUpdate") !== "0";
      } catch {}
      const ub = btn("", () => {
        autoUp = !autoUp;
        try {
          localStorage.setItem("gdModUpdate", autoUp ? "1" : "0");
        } catch {}
        ((ub.textContent = `Auto-update mods: ${autoUp ? "ON" : "OFF"}`),
          worker.postMessage({ cmd: "modupdate", on: autoUp }));
      });
      ub.textContent = `Auto-update mods: ${autoUp ? "ON" : "OFF"}`;
    }
    ((G.qualityBtn = btn("Quality", async () => {
      const order = ["auto", "high", "medium", "low"];
      let cur = "auto";
      try {
        cur = localStorage.getItem("gdweb.quality") || "auto";
      } catch {}
      const next = order[(order.indexOf(cur) + 1) % order.length];
      if (G.setQuality) return void G.setQuality(next);
      try {
        localStorage.setItem("gdweb.quality", next);
      } catch {}
      const u = new URL(location.href);
      (u.searchParams.delete("quality"), G.saveThenReload(u.href));
    })),
      geodeOptional &&
        btn(geodeOn ? (geode91 ? "Geode mods (experimental): Geode 6.1 beta" : "Geode mods (experimental): ON") : "Geode mods (experimental): OFF", () => {
          try {
            localStorage.setItem("gdGeode", geodeOn ? "0" : "1");
          } catch {}
          G.saveThenReload();
        }),
      geodeOptional &&
        geodeOn &&
        window.__gdSite?.geode91 &&
        btn(geode91 ? "Geode version: 2.2091 beta (Geode 6.1)" : "Geode version: 2.2081 (Geode 5.11.2)", () => {
          try {
            localStorage.setItem("gdGeode", geode91 ? "1" : "91");
          } catch {}
          G.saveThenReload();
        }),
      (plainCfg && plainCfg.fast === !1) ||
        btn(fastOn ? "Fast renderer (experimental): ON" : "Fast renderer (experimental): OFF", () => {
        try {
          localStorage.setItem("gdFast", fastOn ? "0" : "1");
        } catch {}
        G.saveThenReload();
      }),
      fastOn &&
        btn(fastGpu ? "GPU level renderer (experimental): ON" : "GPU level renderer (experimental): OFF", () => {
          try {
            localStorage.setItem("gdFastGpu", fastGpu ? "0" : "1");
          } catch {}
          G.saveThenReload();
        }),
      (G.ldmBtn = btn(ldmLabel(), () => {
        const order = ["auto", "on", "off"],
          m = order[(order.indexOf(ldmRead()) + 1) % 3];
        try {
          localStorage.setItem("gdLdm", m);
        } catch {}
        ((G.ldmBtn.textContent = ldmLabel()), G.worker?.postMessage({ cmd: "ldm", on: ldmOn(m) }));
      })),
      btn(cbOn ? "Chromebook debug: ON" : "Chromebook debug: OFF", () => {
        const u = new URL(location.href);
        u.searchParams.delete("cbdebug");
        try {
          cbOn ? localStorage.removeItem("gdCbDebug") : localStorage.setItem("gdCbDebug", "1");
        } catch {}
        G.saveThenReload(u.href);
      }));
    {
      const lab = () => {
        try {
          return `Tab looks like Schoology: ${localStorage.getItem("tdCloak") === "1" ? "ON" : "OFF"}`;
        } catch {
          return "Tab looks like Schoology";
        }
      };
      const cb = btn("", () => {
        window.__tdCloak?.set(!window.__tdCloak.on());
        cb.textContent = lab();
      });
      ((cb.textContent = lab()), (window.__tdCloakBtn = { refresh: () => (cb.textContent = lab()) }));
      const hl = () => `Hide in a blank tab: ${window.__tdCloak?.hideOn?.() ? "ON" : "OFF"}`;
      const hb = btn("", () => {
        const r = window.__tdCloak?.hideToggle?.();
        (r === "blocked" && G.toast?.("Your browser blocked the new tab. Allow pop-ups for this site and try again."),
          r === "moving" && G.toast?.("Moving the game to a blank tab..."),
          (hb.textContent = hl()),
          (cb.textContent = lab()));
      });
      ((hb.textContent = hl()),
        (hb.title = "The game opens in a new tab with a blank address and the old tab goes to another site, so the game is not in that tab's history."),
        btn("Blank tab: site the old tab opens…", () => window.__tdCloak?.hidePick?.()));
      const pl = () => `Panic key: ${window.__tdCloak?.panicGet?.()?.name ?? "OFF"}`;
      const pb = btn("", () => window.__tdCloak?.panicPick?.().then(() => (pb.textContent = pl())));
      ((pb.textContent = pl()), (pb.title = "One key that mutes the game, saves, and sends the tab to the cover site right away."));
    }
    {
      const sl = () => {
        const s = window.__tdSave?.state?.();
        return s?.on ? `Cloud save: ON (${s.code})` : "Cloud save: OFF";
      };
      const sb = btn("", () => window.__tdSave?.open());
      btn("Restore from code…", () => window.__tdSave?.restore());
      ((sb.textContent = sl()), (window.__tdSaveBtn = { refresh: () => (sb.textContent = sl()) }), setTimeout(() => (sb.textContent = sl()), 1500));
    }
    const ib = btn("Install Tabdash", async () => {
      const e = PWA.evt;
      if (e) {
        ((PWA.evt = null), (ib.style.display = "none"));
        try {
          (await e.prompt(), await e.userChoice);
        } catch {}
      }
    });
    ((PWA.ready = () => {
      ib.style.display = PWA.evt ? "" : "none";
    }),
      PWA.ready(),
      bar.appendChild(note),
      document.body.appendChild(wrap));
  }
  ((G.audio = async () => {
    const w = (await ask({ cmd: "audio" })).audio,
      be = G.audioBe,
      page = be
        ? {
            ctx: be.ctx.state,
            ctxTime: +be.ctx.currentTime.toFixed(2),
            decoded: be.buffers.size,
            liveSources: [...be.wa.values()].filter((x) => x.src).length,
            voices: [...be.voices.values()].map((v) => {
              const vi = be.voice(v.id),
                s = be.sounds.get(v.soundId);
              return {
                id: v.id,
                sound: s ? String(s.name).split(/[\\/]/).pop() : v.soundId,
                state: vi.state,
                posMs: Math.round(vi.positionMs),
                audible: vi.audible,
                gain: +v.gain.toFixed(3),
              };
            }),
            master: (() => {
              const l = be.levels(0);
              return { peak: +l.peak[0].toFixed(3), rms: +l.rms[0].toFixed(4) };
            })(),
          }
        : null;
    return { worker: w, page };
  }),
    (G.packrec = (name = "packrec.json") => ask({ cmd: "packrec", name })));
  {
    const ov = document.createElement("div");
    ((ov.style.cssText =
      "position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:#000;color:#fff;font:600 15px system-ui,sans-serif;transition:opacity .45s"),
      (ov.innerHTML = `<div id="ld-grid" style="position:absolute;inset:-60px;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:56px 56px;pointer-events:none"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 0%,rgba(0,0,0,.55) 55%,#000 85%);pointer-events:none"></div>
      <div style="position:relative;width:min(48vmin,380px);aspect-ratio:1;filter:drop-shadow(0 0 28px rgba(255,255,255,.14))">
        <img src="${new URL("../logo-512.webp", import.meta.url).href}" alt="" style="position:absolute;inset:0;width:100%;height:100%;user-select:none" draggable="false">
        <img id="ld-liquid" src="${new URL("../logo-512.webp", import.meta.url).href}" alt="" style="position:absolute;inset:0;width:100%;height:100%;filter:invert(1);-webkit-mask:url(liquid-mask.png?v=2) center/100% 100% no-repeat;mask:url(liquid-mask.png?v=2) center/100% 100% no-repeat;clip-path:inset(100% 0 0 0);user-select:none" draggable="false">
        <img src="${new URL("../logo-ring.png?v=2", import.meta.url).href}" alt="" style="position:absolute;inset:0;width:100%;height:100%;user-select:none" draggable="false">
      </div>
      <div id="ld-text" style="font:700 clamp(17px,2.6vmin,22px) system-ui,sans-serif;min-height:1.3em;text-align:center">Getting ready</div>
      <div id="ld-sub" style="margin-top:-14px;color:#8a8a8a;font-weight:400;font-size:13px;min-height:1.3em;text-align:center;font-variant-numeric:tabular-nums"></div>
      <div id="ld-bar" style="position:relative;width:min(340px,70vw);height:4px;background:#1d1d1d;border-radius:2px;margin-top:-6px"><i style="position:absolute;left:0;top:0;bottom:0;width:0;background:#fff;border-radius:2px;box-shadow:0 0 10px rgba(255,255,255,.4)"></i></div>
      <div id="ld-splash" style="position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,3vmin,30px);background:#000;color:#fff;pointer-events:none;user-select:none"><div style="font:600 clamp(16px,3.2vmin,30px) system-ui,sans-serif;letter-spacing:.45em;text-indent:.45em;text-transform:uppercase">Ported by</div><svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="mojheh" style="width:min(70.6vw,688px);height:auto" viewBox="0 0 1774 380"><path fill="#fff" fill-rule="evenodd" d="M1174.2 142.5L1171.5 142L1159.8 141.8L1143.8 142L1139 144.2L1136 147.2L1134 151.2L1133 154.5L1133 301.8L1132 307.8L1130.2 313.8L1127.2 319.5L1122 325.2L1119.5 327.2L1115.8 329.2L1110.5 331L1104 332.2L1098.5 332.2L1088.8 330.2L1082.8 327.8L1078.8 327.8L1076.5 328.8L1074.5 330.8L1073.2 333.8L1073.5 360L1074.5 362L1076.8 364.2L1086.2 368.8L1090 370L1092.2 370.2L1093.8 371L1095.2 371L1098.8 372L1111.5 373.2L1122.5 372.2L1130.5 371L1133.5 370L1135.2 370L1143.5 367.2L1153.2 362.5L1157.8 359.8L1162.2 356L1168.5 349.8L1174.8 341.2L1179.5 330.8L1182.5 320.5L1184.2 308.8L1184.2 156.2L1183.2 152L1181.2 148L1177.5 144.2ZM655 148.8L653.2 152.5L652.5 155.8L652.5 296.8L653 299.5L654.8 303.5L656.8 306.2L660 308.8L662.8 310L665.2 310.5L691.5 310.2L694.5 309.2L697 307.8L700.2 304.2L701.8 301.2L702.8 297.2L702.8 211.2L703.8 207.5L703.8 205.8L706.5 198.5L708.8 194L711.5 190L715.2 186.2L718.8 183.8L723.8 181.5L729.2 180.2L733 180.2L738 181.5L744.5 185L747.8 188.5L750.2 192.2L752 196L753.8 202L755.2 210.8L755.2 297.8L757.8 304.2L760.2 307.2L764 309.5L767.2 310.5L795 310.2L800 307.8L804 303.5L805.5 300.2L806.5 296L806.5 211.2L807.5 207.5L807.5 205.8L810.2 198.5L812.5 194L815.2 190L819 186.2L822.5 183.8L827.5 181.5L833 180.2L836.8 180.2L841.8 181.5L848.2 185L851.5 188.5L854 192.2L855.8 196L857.5 202L859 210.8L859 297.8L861.5 304.2L864 307.2L869 310L871 310.5L885.8 310.5L899.8 310L905 306.8L907.8 303.5L909.2 300.2L910.2 296L910.2 203.8L909.2 196L907.5 187.8L903.5 176.8L899.5 169.2L894.5 162.8L888 156.2L883.8 152.8L880.2 150.5L870.8 145.8L862 142.8L850.8 140.5L845.2 140.2L844 139.8L840.8 139.5L827.5 139.8L824 140.5L821.8 140.5L818.5 141.5L816.8 141.5L809.5 143.5L803.2 145.8L796.5 149.2L790.2 153.8L787.5 156.2L785.8 157L784 156.2L781 153.5L776.5 150.5L767 145.8L758.2 142.8L751.8 141.5L748.8 140.5L742.5 139.5L733 139.8L728.2 140.8L721 143.2L717.8 144.8L713.5 147.5L711 149.5L705.8 155.2L704.2 156.2L703.5 156.2L702.5 155L701.8 150.2L699.8 146.5L696.5 143.8L694.5 142.8L690.8 141.8L665.8 141.8L660.2 143.8L657.8 145.5ZM1485.8 139.5L1481.8 140.5L1479.2 140.5L1477.5 141.2L1475 141.5L1467.5 143.5L1459 146.8L1450.8 150.8L1446.2 153.5L1437 160.5L1429 168.5L1422.5 176.8L1418 184L1414.8 190.2L1411.5 198.5L1408.5 211L1407.5 217.5L1407.5 221L1407 222L1407 225.8L1407.5 227L1408 235.2L1409.2 242.2L1412 252.5L1415.5 260.8L1420 269.5L1429.8 282.8L1436 289L1441.2 293.2L1448.2 298L1455.5 302L1464.8 306.2L1472.5 309L1481 311L1486.5 311.5L1487.8 312L1497.8 312.5L1507.2 312.2L1520.5 310L1530.5 307L1540 303L1551.2 296L1558.2 290.2L1562.2 285.5L1563 283L1563 280.8L1562.5 278L1561.2 276L1544.2 259.2L1540.5 257.2L1536 257.5L1533.8 258.8L1528.5 263.2L1523.8 266.2L1516.5 269.5L1509.8 271.2L1502.5 272L1498 272L1490 271L1481 268.2L1473.5 264.2L1469.8 261.5L1466.8 258.5L1463.5 254.5L1460.5 249.5L1458.5 244.2L1457.5 239.8L1458.8 238.8L1566 238.8L1568 238.2L1570.5 237L1572.5 235.2L1574 233.2L1575.8 229.5L1576.2 222.2L1576.2 210.5L1575.8 209.5L1575.5 203.8L1574.8 201.8L1574.8 199.5L1573.8 197L1573.8 195.5L1571.5 188.2L1568.5 181.5L1564.5 174.5L1560.5 168.8L1549.2 157.5L1544.2 153.8L1531.8 146.8L1520.5 142.5L1518.8 142.5L1516.2 141.5L1514.2 141.5L1512.2 140.8L1508.8 140.5L1504.5 139.5L1500.5 139.5L1497.5 139ZM1458.5 204.8L1460.8 198.5L1463.8 193.5L1470.2 186.5L1473 184.5L1477 182.2L1484.5 179.2L1488.8 178.2L1497.8 177.8L1502.5 178.2L1509.8 180.2L1514.8 182.5L1520 186.2L1523.5 189.8L1526.5 194L1529.5 200.5L1530.5 205.2L1529.2 206.5L1459.5 206.5L1458.8 206ZM1015 139L1005.8 139.8L1003.5 140.5L1001.2 140.5L999.2 141.2L996.8 141.5L988.8 143.8L981.2 146.8L973.2 150.8L965.8 155.5L959.2 160.8L953.2 166.5L946.2 174.8L941.2 182.5L937 190.8L934.2 197.8L932 205.2L931 209.8L930.8 213.2L930.2 214.2L930 230.5L931 240.8L932.2 246.5L937 260.8L941.5 269.5L946.2 277L956.2 288.5L964.2 295.2L973 301L980.8 305L988.2 308L994.5 310L1004 312L1015.5 313L1023.2 313L1029.2 312.2L1033 312.2L1040.2 311L1047.8 309L1058 305L1065.8 301L1074.5 295.2L1085.2 285.8L1092.5 277L1099.2 265.8L1103.5 256.2L1105.8 249.2L1107.8 240.8L1108.8 230.5L1108.8 218.5L1107.8 209.8L1105.8 201.5L1102.5 192.5L1099.2 185.5L1092.5 174.8L1085.5 166.5L1079.5 160.8L1073 155.5L1067.2 151.8L1057.5 146.8L1050 143.8L1042 141.5L1039.5 141.2L1037.5 140.5L1035.2 140.5L1033 139.8L1023.8 139ZM1018.2 180.2L1026.8 181.2L1034 183.2L1042.2 187.5L1048 192.2L1053.2 198.2L1057.8 205.8L1060.8 214.2L1060.8 216.2L1061.8 221L1061.8 230L1059.8 239.8L1056.5 247.5L1052.8 253.5L1045.5 261.2L1039.8 265.2L1035 267.8L1029 270L1020.5 271.5L1015.5 271.2L1009.8 270L1005.5 268.5L999 265.2L993.2 261.2L986 253.5L982.2 247.5L979 239.8L977 230L977 221L978 216.2L978 214.2L978.8 212.8L979 210.8L982.2 203.2L987.2 196L994.2 189.2L999 186L1004.8 183.2L1005.8 183.2L1008 182.2ZM1604.2 68.2L1600.2 72.5L1599 75L1597.8 79.5L1597.5 296.8L1598 299.8L1600 304L1602.8 307.2L1605.2 309L1610.2 310.5L1636.8 310.2L1641.8 308L1645.5 304L1646.5 302L1647.8 297.5L1647.8 211.2L1648.8 207.5L1648.8 205.5L1649.8 203.5L1650 201.8L1652 197.8L1656.8 191.5L1660 188.5L1664.5 185.5L1669 183.2L1675.5 181.2L1677.2 181.2L1681.5 180.2L1687 180.2L1696.8 182.5L1701.2 184.5L1703.5 186L1708 190.2L1710.2 193L1712.2 196.5L1714 200.8L1716 210.8L1716 297.8L1717 301.2L1718.5 304.2L1722 308L1724.8 309.5L1728 310.5L1756 310.2L1759 309L1762 306.8L1764.8 303.5L1766.2 300.2L1767.2 296.2L1767.2 203.8L1765.5 191.8L1763.5 184.5L1760.5 176.8L1756.5 169.2L1752.8 164.2L1747.8 158.8L1743 154.5L1737.8 150.8L1727.2 145.5L1721.8 143.5L1708.2 140.5L1694.5 139.2L1686.8 139.8L1676.8 141.5L1675.2 142.2L1673 142.5L1669.2 143.8L1662.2 146.8L1657.2 149.8L1650.5 155.5L1649.2 156L1648.8 155.5L1648.8 78.8L1647.8 75.2L1646.5 72.8L1643 68.5L1639 66.2L1635.5 65.2L1611 65.2L1608.5 66ZM1224.8 68.2L1220.8 72.5L1219.5 75L1218.2 79.5L1218 296.8L1218.5 299.8L1220.5 304L1223.2 307.2L1225.8 309L1230.8 310.5L1257.2 310.2L1262.2 308L1266 304L1267 302L1268.2 297.5L1268.2 211.2L1269.2 207.5L1269.2 205.5L1270.2 203.5L1270.5 201.8L1272.5 197.8L1277.2 191.5L1280.5 188.5L1285 185.5L1289.5 183.2L1296 181.2L1297.8 181.2L1302 180.2L1307.5 180.2L1317.2 182.5L1321.8 184.5L1324 186L1328.5 190.2L1330.8 193L1332.8 196.5L1334.5 200.8L1336.5 210.8L1336.5 297.8L1337.5 301.2L1339 304.2L1342.5 308L1345.2 309.5L1348.5 310.5L1376.5 310.2L1379.5 309L1382.5 306.8L1385.2 303.5L1386.8 300.2L1387.8 296.2L1387.8 203.8L1386 191.8L1384 184.5L1381 176.8L1377 169.2L1373.2 164.2L1368.2 158.8L1363.5 154.5L1358.2 150.8L1347.8 145.5L1342.2 143.5L1328.8 140.5L1315 139.2L1307.2 139.8L1297.2 141.5L1295.8 142.2L1293.5 142.5L1289.8 143.8L1282.8 146.8L1277.8 149.8L1271 155.5L1269.8 156L1269.2 155.5L1269.2 78.8L1268.2 75.2L1267 72.8L1263.5 68.5L1259.5 66.2L1256 65.2L1231.5 65.2L1229 66ZM1156.5 64.2L1150.5 65.5L1145.5 67.8L1141.5 70.5L1137.2 74.8L1134.5 79L1132.5 84.2L1131.5 89L1131.5 94.2L1132.2 96L1132.5 99L1134.5 103.8L1137.2 108L1140.8 111.5L1145.5 114.8L1150.8 117L1155.2 118L1161.2 118L1166 117L1170.8 115L1176 111.5L1180 107.5L1182.8 103.5L1185.2 97.2L1185.8 95L1185.8 87L1184.5 82.2L1181.8 76.8L1180 74.2L1175.8 70.2L1171.5 67.5L1167.5 65.8L1161 64.2ZM608 70L608 68.8L607.2 68L598.2 63.2L588.2 57.2L546 33.8L533.5 27.2L527.8 23.8L517 18.2L515 16.8L511.8 15.2L495.8 6L494.8 6L493.5 7.5L483.2 25.5L478.5 32.8L467 52.2L464.2 56L450 79.8L444.5 87.8L428 114.8L424.5 119.5L417.2 131.8L413.2 137.2L402 155.8L393.2 168.8L386 181L382.5 185.8L366 212.5L364.8 214L363.5 214.2L316 187.2L314 185.8L301.8 179.2L280.5 166.8L279 166.2L224.2 134.8L215.8 130.2L200 120.8L183 111.2L174 105.5L165.8 101.2L145.5 89L124.5 77.2L114 70.8L73 47.2L66 42.8L54.2 36.2L49 32.8L46.2 31.5L21.8 16.8L15.2 13.2L6.8 7.8L6 7.8L6 8.8L15 23.8L18.5 30.8L20 32.8L27.5 46.8L39 66.5L45 77.8L47.5 81.5L52.5 91L61 105.5L61.5 107L65 112.5L69.5 121.2L106 185.2L106.5 186.8L113 197.5L116.5 204.5L129 226.2L133.5 235L143 251L172.2 304.5L176.5 311.8L177.5 312.2L434.5 312.2L435.8 310.8L436 308.5L436.8 307L437 304.2L438 302L438 300.2L439 297.5L439 296L440 293.5L440 292L441 289.5L441 288L442 285.5L442 284L443 281.5L443.2 279L444 277.5L444 275.8L445 273.5L445 271.8L446 269.5L446 267.8L447 265.2L447 263.5L448 261.2L448 259.5L449 257.2L449.2 254.8L450 253.2L451.2 247L452 245.5L452 244L453 241.2L453 239.5L454 237L455 231.2L456 229L456 227.2L458 221.2L458 219.5L460 213.2L460 211.8L461 209.2L461 207.5L462 205.2L463 199.8L464 197.5L464 196L469 177.5L469 176L471 169L472 163L476 148.8L481.2 126.2L482.2 123.8L482.2 122.2L483 120.5L484.2 113.8L485.2 111L485.2 109.5L486.2 106.8L486.2 105.2L487.2 102.5L487.2 101L490 91.2L490.2 88.8L491 87.2L491.2 84.8L493.2 78.2L493.2 76.8L494 75L494.2 72.2L495.2 69.5L495.2 68L496.2 65.2L498.2 55.8L499.2 54.8L509 55.8L521.8 58L587.2 67.5L602.8 70.5L607 71Z"/></svg></div>`),
      document.body.appendChild(ov));
    const liquid = ov.querySelector("#ld-liquid"),
      text = ov.querySelector("#ld-text"),
      sub = ov.querySelector("#ld-sub"),
      barFill = ov.querySelector("#ld-bar i");
    ov.querySelector("#ld-grid").animate([{ transform: "translateX(0)" }, { transform: "translateX(-56px)" }], { duration: 5000, iterations: Infinity });
    const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
    const timeLeft = (sec) => (sec < 1.5 ? "about 1 second left" : sec < 90 ? "about " + plural(Math.round(sec), "second") + " left" : "about " + plural(Math.round(sec / 60), "minute") + " left");
    let stepName = "";
    const setStep = (name) => {
      if (name === stepName) return;
      stepName = name;
      text.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
      text.textContent = name;
    };
    {
      const bar = ov.querySelector("#ld-bar");
      for (const at of [85, 98]) {
        const b = document.createElement("b");
        b.style.cssText = "position:absolute;top:-3px;width:2px;height:10px;background:#000;left:" + at + "%";
        bar.appendChild(b);
      }
    }
    {
      const sp = ov.querySelector("#ld-splash");
      let seen = false;
      try {
        seen = localStorage.ldSplashSeen === "1";
        localStorage.ldSplashSeen = "1";
      } catch {}
      if (seen) sp.remove();
      else for (const el of sp.children) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: "ease-in-out", fill: "both" });
      if (!seen) sp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 3100, easing: "ease-in-out", fill: "forwards" }).onfinish = () => sp.remove();
    }
    let target = 0.02,
      shown = 0;
    const fill = {
      style: {
        set width(v) {
          target = Math.max(target, parseFloat(v) / 100);
        },
      },
    };
    let lastT = 0,
      rate = 0;
    const wave = (t) => {
      const dt = lastT ? Math.min(0.1, (t - lastT) / 1e3) : 0;
      lastT = t;
      const gap = Math.max(0, target - shown),
        want = gap > 0 ? Math.min(Math.max(gap * 1.6, 0.05), target >= 1 ? 1.5 : 0.35) : 0;
      ((rate += (want - rate) * Math.min(1, dt * 4)), (shown = Math.min(target, shown + rate * dt)));
      const level = (1 - shown) * 104 - 4,
        amp = 0.8 + Math.min(1, shown * 8) * 2.4,
        tilt = Math.sin(t / 1700) * amp * 0.7,
        pts = [];
      for (let x = 0; x <= 100; x += 2) {
        const y =
          level +
          tilt * (x / 50 - 1) +
          amp * (0.65 * Math.sin(t / 520 + x * 0.12) + 0.35 * Math.sin(t / 380 - x * 0.21));
        pts.push(`${x}% ${y.toFixed(2)}%`);
      }
      ((liquid.style.clipPath = `polygon(${pts.join(",")},100% 100%,0% 100%)`),
        (barFill.style.width = Math.min(100, shown * 100).toFixed(2) + "%"),
        ov.isConnected && requestAnimationFrame(wave));
    };
    requestAnimationFrame(wave);
    let packPct = 0,
      packDone = !1;
    let dErr = !1,
      doneAt = 0,
      slowShown = !1,
      lastPack = 0,
      dlLast = null,
      dlRate = 0,
      dlT0 = Date.now(),
      modText = "";
    const dlFail = (what, err, cap) => {
      if (dErr || !ov.isConnected) return;
      dErr = !0;
      try { dispatchEvent(new CustomEvent("td-fail", { detail: what + ": " + String(err).slice(0, 200) })); } catch {}
      const p = document.createElement("div");
      p.style.cssText =
        "max-width:420px;padding:16px 22px;border:1px solid #b33;border-radius:8px;background:#200;color:#fff;text-align:center;z-index:2";
      if (cap) {
        p.innerHTML =
          '<div style="margin-bottom:10px;font-size:17px">This browser is too old for the game engine</div><div style="color:#ccc;font-weight:400;font-size:13px;margin-bottom:12px">The WebAssembly engine needs a browser from 2024 or newer (it uses SIMD values in multi-value function signatures, which older Safari versions cannot parse). Update Safari to 18.2 or later (iOS 18.2 / iPadOS 18.2 / macOS Safari 18.2), or use a current version of Chrome, Edge or Firefox.</div><div style="color:#999;font-weight:400;font-size:11px;margin-bottom:12px">' +
          String(err).slice(0, 120) +
          "</div>";
        ov.appendChild(p);
        return;
      }
      p.innerHTML = `<div style="margin-bottom:10px">Download failed: ${what}</div><div style="color:#999;font-weight:400;font-size:12px;margin-bottom:12px">${String(err).slice(0, 120)}</div>`;
      const b = document.createElement("button");
      ((b.textContent = "Retry"), (b.style.cssText = "padding:8px 26px;border:1px solid #888;border-radius:6px;background:#333;color:#fff;font:600 14px system-ui;cursor:pointer"));
      b.onclick = () => location.reload();
      p.appendChild(b);
      ov.appendChild(p);
      let auto = !1;
      try {
        const t = +sessionStorage.getItem("td-autore") || 0;
        if (Date.now() - t > 300000 && navigator.onLine !== false) { sessionStorage.setItem("td-autore", String(Date.now())); auto = !0; }
      } catch {}
      if (auto) { b.textContent = "Reconnecting..."; setTimeout(() => location.reload(), 2500); }
      else if (navigator.onLine === false) addEventListener("online", () => location.reload(), { once: !0 });
    };
    let visAt = 0;
    document.addEventListener("visibilitychange", () => { document.visibilityState === "visible" && (visAt = Date.now()); });
    const memWait = () => {
      if (dErr || !ov.isConnected) return;
      let n = 0;
      try { n = +sessionStorage.getItem("td-oom") || 0; } catch {}
      if (n >= 4) { dlFail("memory", "This device has no free memory left. Close other tabs and apps, then press Retry."); return; }
      dErr = !0;
      try { sessionStorage.setItem("td-oom", String(n + 1)); } catch {}
      try { worker.terminate(); } catch {}
      let left = [8, 15, 25, 40][n];
      const tick = () => { setStep("Freeing up memory"); sub.textContent = "Starting again in " + plural(left, "second"); left-- <= 0 ? location.reload() : setTimeout(tick, 1e3); };
      tick();
    };
    worker.addEventListener("error", (e) => { packDone || dlFail("game engine", "the game worker failed to start " + (e.message ?? "")); });
    G.workerErr && dlFail("game engine", "the game worker failed to start");
    worker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (d && d.type === "dlerr") { dlFail(d.what, d.error, d.cap); return; }
      if (d && d.type === "modstatus") { modText = d.done ? "" : String(d.text ?? ""); modText && setStep("Getting your mods ready"); sub.textContent = modText; return; }
      if (d && d.type === "pack") {
        ((lastPack = Date.now()), (packPct = d.total ? d.loaded / d.total : 1), (packDone = d.done === d.chunks));
        const fresh = d.loaded - d.cached, now = Date.now();
        if (dlLast && now > dlLast.t) {
          const inst = (fresh - dlLast.b) / ((now - dlLast.t) / 1e3);
          inst >= 0 && (dlRate = dlRate ? dlRate * 0.8 + inst * 0.2 : inst);
        }
        dlLast = { t: now, b: fresh };
        const mb = (x) => Math.max(0, Math.round(x / 1048576));
        if (!modText && !packDone) {
          if (fresh > 1048576 && !(dlRate > 52428800)) {
            setStep("Downloading game files");
            sub.textContent = mb(d.loaded) + " of " + mb(d.total) + " MB" + (dlRate > 65536 ? " · " + (dlRate / 1048576).toFixed(1) + " MB/s · " + timeLeft((d.total - d.loaded) / dlRate) : "");
          } else {
            setStep("Loading game files");
            sub.textContent = "From this device";
          }
        } else if (modText) sub.textContent = modText;
        fill.style.width = Math.max(6, Math.round(packPct * 85)) + "%";
      }
    });
    const done = setInterval(() => {
      if (geode91 && doneAt && Date.now() - doneAt > 150000 && !(G.stat && G.stat.frames)) {
        try { localStorage.setItem("gdGeode", "1"); localStorage.setItem("g61Failed", String(Date.now())); localStorage.removeItem("gdGeodeBoot"); } catch {}
        location.reload();
        return;
      }
      const gs = self.__ghStat;
      if (!dErr && !lastPack && !packDone && !modText && Date.now() - dlT0 > 12000) {
        if (navigator.onLine === false) sub.textContent = "You're offline. Waiting for the connection to come back";
        else if (gs && gs.fail >= 12 && gs.raw + gs.rel + gs.vps + gs.cache === 0) sub.textContent = "Can't reach the download servers yet. Still trying";
      }
      if (!dErr && !lastPack && !packDone && Date.now() - Math.max(dlT0, visAt, (self.__ghStat && self.__ghStat.act) || 0) > 180000 && navigator.onLine !== false && document.visibilityState === "visible") dlFail("asset pack", "no data for 180 s");
      if (!dErr && lastPack && !packDone) {
        const quiet = Date.now() - Math.max(lastPack, (self.__ghStat && self.__ghStat.act) || 0);
        if (quiet > 180000 && navigator.onLine !== false) dlFail("asset pack", "stalled - no data for 180 s");
        else if (quiet > 20000 && !modText) { sub.textContent = navigator.onLine === false ? "You're offline. Waiting for the connection to come back" : "Slow connection. Still downloading"; slowShown = !0; }
        else if (slowShown && quiet < 5000 && !modText) { slowShown = !1; sub.textContent = ""; }
      }
      const s = G.stat;
      if (s) {
        if (
          (packDone &&
            s.phase !== "running" &&
            ((doneAt = doneAt || Date.now()),
            (fill.style.width = (86 + 12 * (1 - Math.exp(-(Date.now() - doneAt) / 12e3))).toFixed(1) + "%"),
            dErr ||
              modText ||
              (s.phase === "boot" || s.phase === "entry"
                ? (setStep(G.geodeOn ? "Loading Geode and your mods" : "Starting the game"), (sub.textContent = G.geodeOn ? "This takes a little longer with mods" : "Almost there"))
                : (setStep("Starting the game engine"), (sub.textContent = "Getting everything ready")))),
          s.phase === "fatal" || s.phase === "trapped")
        ) {
          if (!s.frames && geode91) {
            try { localStorage.setItem("gdGeode", "1"); localStorage.setItem("g61Failed", String(Date.now())); localStorage.removeItem("gdGeodeBoot"); } catch {}
            location.reload();
            return;
          }
          if (!s.frames) {
            if (/out of memory|could not allocate|allocation failed/i.test(String(s.error))) { memWait(); return; }
            dlFail("boot (" + s.phase + ")", String(s.error || "").slice(0, 120) || document.getElementById("hud")?.textContent.slice(0, 120) || "fatal");
            return;
          }
          (ov.remove(), clearInterval(done));
          return;
        }
        if (s.frames > 0) {
          try { sessionStorage.removeItem("td-oom"); } catch {}
          (setStep("Opening the main menu"), (sub.textContent = ""));
          ((fill.style.width = "100%"), clearInterval(done));
          const fade = () => {
            if (shown < 0.999) return setTimeout(fade, 50);
            ((ov.style.opacity = "0"), setTimeout(() => ov.remove(), 500));
          };
          fade();
        }
      }
    }, 200);
    try {
      new WebAssembly.Module(
        new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 6, 1, 96, 0, 2, 126, 123, 3, 2, 1, 0, 10, 24, 1, 22, 0, 66, 0, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 11]),
      );
    } catch (e) {
      dlFail("engine (wasm)", String((e && e.message) || e), 1);
      throw new Error("browser-unsupported");
    }
  }
  ((G.weval = (code) => ask({ cmd: "weval", code }).then((d) => d.r)),
    (G.peek = (addr, n = 16) => ask({ cmd: "peek", addr, n }).then((d) => d.hex)),
    (G.tail = (n = 40, re) => (re ? G.log.filter((l) => new RegExp(re).test(l)) : G.log).slice(-n)));
  const cv = document.getElementById("gl"),
    off = cv.transferControlToOffscreen();
  let winSeen = null;
  const winFit = () => {
    const d = winSeen;
    if (!d || d.full) {
      cv.style.width = cv.style.height = cv.style.margin = "";
      return;
    }
    const s = Math.min(innerWidth / d.fw, innerHeight / d.fh);
    ((cv.style.width = Math.round(d.w * s) + "px"),
      (cv.style.height = Math.round(d.h * s) + "px"),
      (cv.style.margin = Math.round((innerHeight - d.h * s) / 2) + "px auto 0"));
  };
  ((G.win = (d) => {
    if (
      (d.cursor !== void 0 && (cv.dataset.hidden = d.cursor === !1 ? "1" : ""),
      d.css !== void 0 && (cv.dataset.css = d.css === "default" ? "" : d.css),
      (d.cursor !== void 0 || d.css !== void 0) &&
        (cv.style.cursor = cv.dataset.hidden === "1" ? "none" : cv.dataset.css || ""),
      !(d.w > 0 && d.h > 0))
    )
      return;
    const full = d.w >= d.fw && d.h >= d.fh && !(d.style & 12582912),
      first = !winSeen,
      was = winSeen?.full;
    ((winSeen = { w: d.w, h: d.h, fw: d.fw, fh: d.fh, full }),
      winFit(),
      !(first || was === full) &&
        (full && !document.fullscreenElement
          ? document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {})
          : !full && document.fullscreenElement && document.exitFullscreen().catch(() => {})));
  }),
    addEventListener("resize", winFit));
  const TIERS = { low: [704, 396], medium: [1280, 720], high: [1920, 1080] },
    autoTier = () => {
      let ms = 1 / 0;
      for (let r = 0; r < 5; r++) {
        const t2 = performance.now();
        let x = 0;
        for (let i = 0; i < 1e6; i++) x += Math.sqrt(i ^ (x & 1023));
        ms = Math.min(ms, performance.now() - t2 + (x < 0 ? 1 : 0));
      }
      let maxTex = 16384;
      try {
        const g = document.createElement("canvas").getContext("webgl2");
        ((maxTex = g.getParameter(g.MAX_TEXTURE_SIZE)), g.getExtension("WEBGL_lose_context")?.loseContext());
      } catch {}
      const faked = !!navigator.brave,
        mem = faked ? 8 : (navigator.deviceMemory ?? 8),
        cores = faked ? 8 : (navigator.hardwareConcurrency ?? 8),
        ios = /iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)),
        mobile = ios || (navigator.userAgentData?.mobile ?? /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)),
        screenPx = Math.min(screen.width, screen.height) * (devicePixelRatio || 1),
        t =
          ms > 40 || maxTex < 2048 || (ios && G.geodeOn)
            ? "low"
            : mem <= 4 || cores <= 2 || mobile || maxTex < 4096 || screenPx < 900
              ? "medium"
              : "high";
      return ((G.tierInfo = { speedMs: +ms.toFixed(1), maxTex, mem, cores, mobile, screenPx, tier: t }), t);
    };
  let quality = (qs.get("quality") || "").toLowerCase();
  try {
    quality
      ? localStorage.setItem("gdweb.quality", quality)
      : (quality = localStorage.getItem("gdweb.quality") || "auto");
  } catch {
    quality ||= "auto";
  }
  let tier = TIERS[quality] ? quality : autoTier();
  const autoWas = quality === "auto" ? tier : null,
    TEXQ = { low: 1, medium: 2, high: 3 };
  let texNow = tier,
    texT = 0,
    texWait = 0;
  const texGo = () => {
    if (texNow === tier) return;
    if (G.stat?.lvl) {
      (G.toast?.(`Textures switch to ${tier} when you leave the level.`), clearInterval(texWait));
      texWait = setInterval(() => {
        G.stat?.lvl || (clearInterval(texWait), texGo());
      }, 500);
      return;
    }
    ((texNow = tier), G.toast?.(`Loading ${tier} textures…`), worker.postMessage({ cmd: "quality", tex: TEXQ[tier] }));
  };
  ((G.setQuality = (q) => {
    if (G.stat?.phase !== "running") return !1;
    quality = q;
    try {
      localStorage.setItem("gdweb.quality", q);
    } catch {}
    tier = TIERS[q] ? q : (autoWas ?? autoTier());
    G.tier = tier;
    G.qualityBtn && (G.qualityBtn.textContent = `Quality: ${q === "auto" ? `Auto (${tier})` : tier}`);
    const [w, h] = TIERS[tier];
    (worker.postMessage({ cmd: "quality", w, h }), clearTimeout(texT), clearInterval(texWait), (texT = setTimeout(texGo, 1500)));
    return !0;
  }),
    (G.qual = (d) => {
      d.stage === "load" && d.total > 0 && G.toast?.(`Loading ${tier} textures… ${Math.round((d.done / d.total) * 100)}%`);
      d.stage === "tex" && G.toast?.(d.ok ? "" : "Textures could not be switched here. They will change on the next start.");
    }));
  ((G.tier = tier),
    G.qualityBtn && (G.qualityBtn.textContent = `Quality: ${quality === "auto" ? `Auto (${tier})` : tier}`),
    quality === tier || JSON.stringify(G.tierInfo));
  const [GW, GH] = TIERS[tier],
    params = { pace: qs.get("pace") ?? "raf", width: GW, height: GH };
  (qs.get("wasm") && (params.wasm = qs.get("wasm")),
    window.__gdSite &&
      ((params.key = window.__gdSite.key),
      (params.wasm = window.__gdSite.wasm),
      (params.manifest = window.__gdSite.manifest),
      window.__gdSite.relay && (params.relay = window.__gdSite.relay),
      window.__gdSite.relays?.length && (params.relays = window.__gdSite.relays.join(","))),
    window.__gdSite?.addr && (params.addr = window.__gdSite.addr),
    qs.get("addr") && (params.addr = qs.get("addr")),
    window.__gdSite?.geode && geodeOn && (params.geode = window.__gdSite.geode),
    qs.get("geode") && qs.get("geode") !== "0" && qs.get("geode") !== "1" && (params.geode = qs.get("geode")),
    fastOn && (params.fast = "1"),
    fastOn && fastGpu && (params.fastgpu = "1"),
    qs.get("ldm") !== "none" &&
      (G.tierInfo || autoTier(),
      (params.ldm = ldmOn() ? "1" : "0"),
      (params.ldmoff = ldmOffList().join(",")),
      G.ldmBtn && (G.ldmBtn.textContent = ldmLabel())),
    window.__gdSite?.sidemods && geodeOn && (params.sidemods = window.__gdSite.sidemods),
    qs.get("sidemods") && (params.sidemods = qs.get("sidemods")));
  plainCfg &&
    ((params.wasm = qs.get("wasm") ?? plainCfg.wasm),
    (params.manifest = qs.get("manifest") ?? plainCfg.manifest ?? params.manifest),
    qs.get("addr") ? (params.addr = qs.get("addr")) : plainCfg.addr ? (params.addr = plainCfg.addr) : delete params.addr,
    (params.gdver = plainCfg.version));
  const g91Cfg = geodeOn && qs.get("g91") !== "0" && (geode91 || qs.get("g91") === "1") ? window.__gdSite?.geode91 : null;
  g91Cfg &&
    ((params.wasm = qs.get("wasm") ?? g91Cfg.wasm),
    (params.manifest = qs.get("manifest") ?? g91Cfg.manifest ?? params.manifest),
    qs.get("addr") ? (params.addr = qs.get("addr")) : g91Cfg.addr ? (params.addr = g91Cfg.addr) : delete params.addr,
    g91Cfg.geode && !(qs.get("geode") && qs.get("geode") !== "0" && qs.get("geode") !== "1") && (params.geode = g91Cfg.geode),
    "sidemods" in g91Cfg && !qs.get("sidemods") && (g91Cfg.sidemods ? (params.sidemods = g91Cfg.sidemods) : delete params.sidemods),
    g91Cfg.loader && (params.geodever = g91Cfg.loader),
    (params.gdver = g91Cfg.version));
  ((params.gdver ??= window.__gdSite?.version ?? "2.2081"), (G.gdver = params.gdver));
  try {
    localStorage.getItem("gdModUpdate") === "0" && (params.modupdate = "0");
  } catch {}
  for (const k of ["modupdateapi", "modupdatetest"]) qs.get(k) && (params[k] = qs.get(k));
  for (const k of ["modkit", "modcat"]) {
    const v = qs.get(k) ?? window.__gdSite?.[k];
    v && (params[k] = v);
  }
  (qs.get("sock") && (params.sock = qs.get("sock")),
    qs.get("relay") && (params.relay = qs.get("relay")),
    qs.get("relays") && (params.relays = qs.get("relays")),
    qs.get("net") && (params.net = qs.get("net")),
    qs.get("netasync") && (params.netasync = qs.get("netasync")),
    qs.get("httpq") && (params.httpq = qs.get("httpq")),
    qs.get("realfs") && (params.realfs = qs.get("realfs")),
    qs.get("persist") && (params.persist = qs.get("persist")),
    qs.get("fps") && (params.fps = qs.get("fps")),
    qs.get("pack") && (params.pack = qs.get("pack")),
    qs.get("packrec") && (params.packrec = qs.get("packrec")),
    qs.get("saveguard") && (params.saveguard = qs.get("saveguard")));
  if (!params.persist && navigator.locks && navigator.locks.request) {
    const LOCK = "gdweb-saves",
      bc = typeof BroadcastChannel === "function" ? new BroadcastChannel("gdweb-tabs") : null,
      card = (title, text, btn, act) => {
        const box = document.createElement("div");
        box.style.cssText = "position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.8);font:15px system-ui,sans-serif;color:#fff";
        const c = document.createElement("div");
        c.style.cssText = "max-width:420px;margin:16px;padding:20px 24px;border:1px solid #666;border-radius:10px;background:#111;text-align:center";
        const h = document.createElement("div"), t = document.createElement("div");
        ((h.textContent = title), (h.style.cssText = "font-size:18px;font-weight:600;margin-bottom:10px"));
        ((t.textContent = text), (t.style.cssText = "color:#ccc;margin-bottom:16px;line-height:1.4"));
        c.append(h, t);
        if (btn) {
          const b = document.createElement("button");
          ((b.textContent = btn), (b.style.cssText = "padding:9px 24px;border:0;border-radius:8px;background:#fff;color:#000;font:600 15px system-ui;cursor:pointer"));
          b.onclick = () => act(b, t);
          c.appendChild(b);
        }
        (box.appendChild(c), document.body.appendChild(box));
        return box;
      },
      hold = () =>
        new Promise((got) => {
          navigator.locks
            .request(LOCK, () => (got(), new Promise((release) => (G.tabRelease = release))))
            .catch(() => got());
        }),
      tryNow = () =>
        new Promise((res) => {
          let settled = !1;
          const fin = (v) => settled || ((settled = !0), res(v));
          navigator.locks
            .request(LOCK, { ifAvailable: !0 }, (lock) => (lock ? (fin(!0), new Promise((release) => (G.tabRelease = release))) : (fin(!1), null)))
            .catch(() => fin(!0));
          setTimeout(() => fin(!0), 3e3);
        });
    if (!(await tryNow())) {
      await new Promise((go) => {
        const box = card(
          "Already open in another tab",
          "Geometry Dash is running in another tab or window. It can only save in one place at a time, so playing in two would lose progress.",
          "Play here instead",
          async (b, t) => {
            ((b.disabled = !0), (b.textContent = "Saving the other tab..."));
            try { bc && bc.postMessage({ t: "yield" }); } catch {}
            await hold();
            (box.remove(), go());
          },
        );
      });
    }
    bc &&
      (bc.onmessage = async (ev) => {
        if (!ev.data || ev.data.t !== "yield" || !G.tabRelease) return;
        const release = G.tabRelease;
        G.tabRelease = null;
        try {
          if (G.stat && G.stat.phase === "running") {
            await new Promise((res) => {
              const on = (e2) => {
                const d = e2.data;
                d && (d.type === "stored" || (d.type === "saved" && !(d.ok && d.pending))) && (worker.removeEventListener("message", on), res());
              };
              (worker.addEventListener("message", on), setTimeout(res, 8e3));
              (G.saveState.saving = !1), G.save(!0, "yield") || res();
            });
          }
        } catch {}
        ((G.leaving = !0), (G.save = () => !1));
        try { G.audioBe?.suspend?.(); } catch {}
        try { worker.terminate(); } catch {}
        (release(), card("Moved to another tab", "The game continued in your other tab. Your progress was saved first.", "Play here again", () => location.reload()));
      });
  }
  try {
    let seed = localStorage.getItem("gdweb.udidSeed");
    (seed ||
      ((seed = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")),
      localStorage.setItem("gdweb.udidSeed", seed)),
      (params.udidSeed = seed));
  } catch (e) {
    console.warn("no localStorage - UDID seed not persisted", e);
  }
  (qs.get("msvcrand") && (params.msvcrand = qs.get("msvcrand")),
    qs.get("env") &&
      (params.env = Object.fromEntries(
        qs
          .get("env")
          .split(",")
          .map((kv) => kv.split("="))
          .map(([k, v]) => [k, v ?? "1"]),
      )),
    worker.postMessage({ cmd: "boot", canvas: off, params }, [off]));
  const toGame = (ev) => {
      const r = cv.getBoundingClientRect(),
        s = Math.min(r.width / GW, r.height / GH),
        ox = r.left + (r.width - GW * s) / 2,
        oy = r.top + (r.height - GH * s) / 2;
      return {
        x: Math.max(0, Math.min(GW - 1, Math.round((ev.clientX - ox) / s))),
        y: Math.max(0, Math.min(GH - 1, Math.round((ev.clientY - oy) / s))),
      };
    },
    send = (ev) => worker.postMessage({ cmd: "input", ev });
  ((G.input = send),
    (G.toPage = (x, y) => {
      const r = cv.getBoundingClientRect(),
        s = Math.min(r.width / GW, r.height / GH);
      return { x: r.left + (r.width - GW * s) / 2 + x * s, y: r.top + (r.height - GH * s) / 2 + y * s };
    }),
    cv.addEventListener("pointerdown", (e) => {
      e.button === 0 && (cv.setPointerCapture?.(e.pointerId), send({ t: "down", ...toGame(e) }), e.preventDefault());
    }),
    cv.addEventListener("pointerup", (e) => {
      e.button === 0 && (send({ t: "up", ...toGame(e) }), e.preventDefault());
    }),
    cv.addEventListener("pointermove", (e) => send({ t: "move", ...toGame(e) })),
    cv.addEventListener("contextmenu", (e) => e.preventDefault()),
    window.addEventListener("dragover", (e) => {
      [...(e.dataTransfer?.items ?? [])].some((i) => i.kind === "file") && e.preventDefault();
    }),
    window.addEventListener("drop", (e) => {
      const files = [...(e.dataTransfer?.files ?? [])];
      files.length && (e.preventDefault(), G.addMods?.(files));
    }),
    cv.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const px = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * 800 : e.deltaY,
          delta = Math.max(-1200, Math.min(1200, Math.round(-px * 1.2)));
        delta && send({ t: "wheel", delta, ...toGame(e) });
      },
      { passive: !1 },
    ));
  const held = new Set(),
    MODS = [[17, "ctrlKey"], [16, "shiftKey"], [18, "altKey"], [91, "metaKey"]],
    releaseKeys = () => {
      for (const vk of held) send({ t: "key", vk, down: !1 });
      held.clear();
    },
    syncMods = (e) => {
      for (const [vk, flag] of MODS) held.has(vk) && e[flag] === !1 && e.keyCode !== vk && (held.delete(vk), send({ t: "key", vk, down: !1 }));
    },
    refocus = (e) => {
      const t = e && e.target,
        a = document.activeElement;
      if (t && t !== cv && t !== document.body && t !== document.documentElement && t.closest && t.closest("input,textarea,select,button,a,[contenteditable]")) return;
      if (a && a !== cv && a !== document.body && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.id !== "tc-kb") return;
      if (a && a.id === "tc-kb") return;
      try {
        (document.hasFocus() || window.focus(), a === cv || cv.focus({ preventScroll: !0 }));
      } catch {}
    };
  (window.addEventListener("blur", releaseKeys),
    window.addEventListener("pagehide", releaseKeys),
    document.addEventListener("visibilitychange", () => (document.hidden ? releaseKeys() : refocus())),
    window.addEventListener("focus", () => refocus()),
    window.addEventListener("pageshow", () => refocus()),
    window.addEventListener("pointerdown", (e) => (syncMods(e), refocus(e)), !0),
    (G.heldKeys = () => [...held]));
  const keyHandler = (down) => (e) => {
    if (e.target && e.target.id === "tc-kb") return;
    syncMods(e);
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    const vk = e.keyCode;
    vk &&
      (down ? held.add(vk) : held.delete(vk),
      send({ t: "key", vk, down }),
      down &&
        e.key &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        send({ t: "char", code: e.key.charCodeAt(0) }),
      [9, 32, 37, 38, 39, 40, 27, 13].includes(vk) && e.preventDefault());
  };
  (window.addEventListener("keydown", keyHandler(!0)),
    window.addEventListener("keyup", keyHandler(!1)),
    window.addEventListener("paste", (e) => {
      if (e.target && e.target.id === "tc-kb") return;
      const text = (e.clipboardData && e.clipboardData.getData("text")) || "";
      if (!text) return;
      e.preventDefault();
      const clip = G.clip,
        at = performance.now();
      (clip && ((clip.text = text), (clip.pasteAt = at)),
        setTimeout(
          () => {
            if (!(clip && clip.readAt > at))
              for (const ch of text.replace(/[\r\n\t]+/g, " ").slice(0, 2e3)) {
                const code = ch.codePointAt(0);
                code >= 32 && code < 65536 && send({ t: "char", code });
              }
          },
          clip ? 250 : 0,
        ));
    }),
    (cv.tabIndex = 0),
    (cv.style.outline = "none"),
    cv.focus(),
    import("./touch.js")
      .then((m) => {
        G.touch = m.setupTouch({ cv, send, inLevel: () => !!G.stat?.lvl });
      })
      .catch((e) => console.warn("touch controls:", e)));
  {
    let lastPads = padsToXInput([]);
    G.pads = () => lastPads;
    const poll = () => {
      try {
        const now = padsToXInput(navigator.getGamepads ? navigator.getGamepads() : []);
        now.some((p, i) => !sameXInput(p, lastPads[i])) &&
          ((lastPads = now), worker.postMessage({ cmd: "pads", pads: now }));
      } catch {}
      requestAnimationFrame(poll);
    };
    (requestAnimationFrame(poll),
      window.addEventListener("gamepadconnected", (e) =>
        showSave(
          `Controller connected: ${e.gamepad.id}${e.gamepad.mapping === "standard" ? "" : " (non-standard mapping - not used)"}`,
          4e3,
        ),
      ));
  }
  (cv.addEventListener("focus", () => send({ t: "focus" })),
    qs.get("hud") !== "1" && (hud.style.display = "none"),
    setInterval(() => {
      const s = G.stat;
      if (!s) return;
      if (s.phase === "fatal" || s.phase === "trapped") {
        if (
          (fail(
            `[${s.phase}] ${s.error}
` +
              G.tail(12).join(`
`),
          ),
          G.geodeOn && !G.noModsShown)
        ) {
          G.noModsShown = !0;
          const b = document.createElement("button");
          ((b.textContent = "Play without mods"),
            (b.style.cssText =
              "position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:21;font:18px system-ui,sans-serif;padding:10px 22px;border:0;border-radius:8px;background:#fff;color:#000;cursor:pointer"),
            (b.onclick = () => {
              try {
                localStorage.setItem("gdGeode", "0");
              } catch {}
              G.reload();
            }),
            document.body.appendChild(b));
        }
        return;
      }
      if (G.geodeOn && s.phase === "running" && s.frames > 1800 && !G.geodeBootOk) {
        G.geodeBootOk = !0;
        try {
          localStorage.removeItem("gdGeodeBoot");
        } catch {}
      }
      if (
        quality === "auto" &&
        tier !== "low" &&
        !G.slowAsked &&
        s.phase === "running" &&
        s.frames > 1800 &&
        document.visibilityState === "visible" &&
        ((G.slowRun = s.fps > 0 && s.fps < 45 ? (G.slowRun ?? 0) + 1 : 0), G.slowRun >= 40)
      ) {
        G.slowAsked = !0;
        const lower = tier === "high" ? "medium" : "low";
        G.notice?.(`The game is running slowly here. Switch quality to ${lower}?`, [
          [
            "Lower quality",
            () => {
              if (G.setQuality?.(lower)) return void G.notice("");
              try {
                localStorage.setItem("gdweb.quality", lower);
              } catch {}
              G.saveThenReload();
            },
          ],
          ["Keep", () => G.notice("")],
        ]);
      }
      if (s.phase === "returned" && !G.quitShown) {
        G.quitShown = !0;
        const q = document.createElement("div");
        ((q.style.cssText =
          "position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.7);color:#fff;font:20px sans-serif;z-index:8;flex-direction:column;gap:14px"),
          (q.textContent = "Geometry Dash was closed (progress saved)."));
        const b = document.createElement("button");
        ((b.textContent = "Start again"),
          (b.style.cssText = "font:18px sans-serif;padding:6px 18px"),
          (b.onclick = () => location.reload()),
          q.appendChild(b),
          document.body.appendChild(q));
      }
      const d = s.draws
        ? Object.entries(s.draws)
            .map(([k, v]) => `${k}=${v}`)
            .join(" ")
        : "";
      hud.textContent =
        `GD web port · ${s.swap ?? "…"} · Chrome ${ver} · COI=${G.coi} · quality=${G.tier} ${GW}x${GH}
phase=${s.phase} frame=${s.frames} fps=${s.fps} (${s.frameMs ?? "?"} ms) t=${s.uptime.toFixed(0)}s
${d}` +
        (s.input
          ? `
input down=${s.input.down} up=${s.input.up} keys=${s.input.keys} q=${s.inputQ}`
          : "") +
        (s.save
          ? `
save: restored ${s.save.loaded.length} file(s), GD writes ${s.save.writes}${s.save.lastWrite ? " (last " + s.save.lastWrite.key.split("/").pop() + " " + s.save.lastWrite.bytes + "B)" : ""}${s.save.error ? " - NO PERSISTENCE: " + s.save.error : ""}`
          : "");
    }, 500));
}
