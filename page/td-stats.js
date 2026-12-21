(() => {
  try {
    if (navigator.webdriver) return;
    const URL_ = "https://gd.getpristinerestorationarticles.com/k/a/e";
    const rid = () => { const a = new Uint32Array(3); crypto.getRandomValues(a); return Array.from(a, (x) => x.toString(36)).join("").slice(0, 20).padEnd(10, "0"); };
    let v = null, ret = false;
    try { v = localStorage.getItem("td-vid"); } catch {}
    if (v && /^[a-z0-9]{8,32}$/.test(v)) ret = true;
    else { v = rid(); try { localStorage.setItem("td-vid", v); } catch {} }
    const s = rid();
    let t0 = performance.now();
    const dir = location.pathname.replace(/[^/]*$/, ""),
    site = (location.hostname.replace(/\.web\.app$|\.firebaseapp\.com$/, "") + (dir === "/" ? "" : dir.slice(0, -1))).slice(0, 48);
    const G = () => window.__gd || {};
    const mode = () => (G().geodeOn === true ? "geode" : G().geodeOn === false ? "plain" : undefined);
    const net = () => { const n = window.__ghStat; if (!n) return {}; const mb = (b) => Math.round(b / 1048576 * 10) / 10; return { mr: mb(n.raw), ml: mb(n.rel), mv: mb(n.vps), mc: mb(n.cache), pf: n.fail, fr: n.fraw | 0, fl: n.frel | 0, fv: n.fvps | 0, pe: n.err ? String(n.err).slice(0, 80) : undefined }; };
    const send = (e, x, beacon) => {
      try {
        const body = JSON.stringify({ e, v, s, site, mode: mode(), gv: G().gdver, ret, ...net(), ...x });
        if (beacon && navigator.sendBeacon) { navigator.sendBeacon(URL_, new Blob([body], { type: "text/plain" })); return; }
        fetch(URL_, { method: "POST", body, headers: { "Content-Type": "text/plain" }, keepalive: true, credentials: "omit", mode: "cors" }).catch(() => {});
      } catch {}
    };
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      let pwa = false;
      try { pwa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch {}
      send("open", { scr: screen.width + "x" + screen.height, lang: navigator.language, mob: /Android|iPhone|iPad|iPod|Mobile/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)), pwa });
    };
    let ready = false, failed = false, lastBeat = 0, slowAt = 60000;
    let lagF = 0, lagT = 0, lagVis = false, lagRun = null, lagSent = 0;
    const lagCtx = (st) => {
      const gh = self.__ghStat, ph = st.packHits, heap = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : -1;
      return "busy " + (st.busyAvg ?? "?") + "/" + (st.busyMax ?? "?") + " ms" + (ph ? " lazy " + ph[2] : "") + " wasm " + (st.wasmMB ?? "?") + " heap " + heap + (gh && gh.act && Date.now() - gh.act < 3000 ? " dl" : "") + (document.getElementById("modbuild-note") ? " build" : "") + (st.inputQ ? " inq " + st.inputQ : "");
    };
    const fail = (err) => { if (failed) return; failed = true; open(); send("fail", { err: String(err || "unknown").slice(0, 240), up: performance.now() - t0 }); };
    addEventListener("td-fail", (ev) => fail(ev.detail));
    const tick = () => {
      try {
        const st = G().stat;
        if (window.__tdHideGate === 1) { t0 = performance.now(); return; }
        if (!opened && (G().geodeOn !== undefined || performance.now() - t0 > 15000)) open();
        if (st) {
          if (!ready && st.frames > 0) { ready = true; open(); lastBeat = performance.now(); send("ready", { ms: performance.now() - t0 }); }
          if ((st.phase === "fatal" || st.phase === "trapped") && !failed) fail(st.phase + (st.error ? ": " + st.error : ""));
        }
        if (!ready && document.getElementById("geode-ask")) t0 = performance.now();
        else if (!ready && !failed && performance.now() - t0 >= slowAt) {
          slowAt *= 2;
          open();
          let hud = "";
          try { const lg = G().log || []; hud = ((document.getElementById("hud") || {}).textContent || "") + " / " + lg.slice(-2).join(" / "); } catch {}
          send("slow", { up: performance.now() - t0, hud: (st ? "phase " + st.phase + " frames " + st.frames + " | " : "") + hud.replace(/\s+/g, " ").trim().slice(-120) + (document.visibilityState === "hidden" ? " [tab hidden]" : "") });
        }
        if (ready && !failed && document.visibilityState === "visible" && performance.now() - lastBeat >= 60000) {
          lastBeat = performance.now();
          send("beat", { fps: st && st.fps, up: performance.now() - t0 });
        }
        if (ready && !failed && st) {
          const now = performance.now(), vis = document.visibilityState === "visible";
          const rate = lagT && vis && lagVis ? ((st.frames - lagF) * 1000) / (now - lagT) : 99;
          if (rate < 10) {
            if (!lagRun) lagRun = { at: lagT, up: lagT - t0, min: rate, ctx: lagCtx(st) };
            lagRun.min = Math.min(lagRun.min, rate);
          } else if (lagRun) {
            const ms = lagT - lagRun.at;
            if (ms >= 1900 && lagSent < 6) { lagSent++; send("lag", { up: lagRun.up, ms, fps: lagRun.min, hud: (lagRun.ctx + " > " + lagCtx(st)).slice(0, 160) }); }
            lagRun = null;
          }
          lagF = st.frames; lagT = now; lagVis = vis;
        }
      } catch {}
    };
    setInterval(tick, 1000);
    addEventListener("pagehide", () => { if (opened) send("bye", { up: performance.now() - t0 }, true); });
  } catch {}
})();
