const KEY = "gdCbRun",
  errStr = (e) => {
    try {
      return (e && (e.name ? e.name + ": " : "") + (e.message ?? e)).toString().slice(0, 200);
    } catch {
      return "?";
    }
  },
  css = `
.gdbg{position:fixed;right:8px;top:8px;z-index:30;font:13px system-ui,sans-serif;color:#fff;max-width:min(360px,calc(100vw - 16px))}
.gdbg *{box-sizing:border-box}
.gdbg button{font:inherit;color:#fff;background:#111;border:1px solid #555;border-radius:8px;padding:9px 12px;min-height:40px;cursor:pointer;margin:2px}
.gdbg button:focus-visible,.gdbg input:focus-visible{outline:2px solid #fff}
.gdbg button.p{background:#fff;color:#000;border-color:#fff}
.gdbg button.g{background:#1f8a4c;border-color:#47c47f}
.gdbg button.r{background:#a3342c;border-color:#e0655c}
.gdbg button:disabled{opacity:.5}
.gdbg .pill{display:flex;align-items:center;gap:6px;float:right;background:rgba(0,0,0,.7);border-radius:16px;padding:0 4px 0 10px;min-height:32px}
.gdbg .pill button{min-height:28px;padding:3px 10px;margin:0;border-radius:14px}
.gdbg .dot{width:10px;height:10px;border-radius:50%;background:#888;display:inline-block}
.gdbg .panel{clear:both;margin-top:6px;background:rgba(0,0,0,.96);border:1px solid #fff;border-radius:10px;padding:10px;max-height:calc(100vh - 70px);overflow:auto}
.gdbg h4{margin:8px 0 4px;font-size:13px;color:#fff}
.gdbg .code{font:700 22px ui-monospace,monospace;letter-spacing:2px;color:#fff}
.gdbg .row{display:flex;flex-wrap:wrap;align-items:center}
.gdbg .small{font-size:12px;color:#aaa}
.gdbg .res{font:11px ui-monospace,monospace;white-space:pre-wrap;color:#ddd;background:#0d0d0d;border-radius:6px;padding:6px;margin:4px 0;max-height:200px;overflow:auto}
.gdbg input[type=text]{width:100%;font:inherit;padding:8px;border-radius:6px;border:1px solid #555;background:#0d0d0d;color:#fff;margin:4px 0}
.gdbg .step{border-left:3px solid #555;padding-left:8px;margin:6px 0}
.gdbg .ok{color:#6e6}.gdbg .bad{color:#f88}
`,
  h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    if (props)
      for (const [k, v] of Object.entries(props))
        k === "class"
          ? (e.className = v)
          : k.startsWith("on")
            ? e.addEventListener(k.slice(2), v)
            : k === "style"
              ? (e.style.cssText = v)
              : (e[k] = v);
    for (const c of kids.flat()) c != null && e.append(c);
    return e;
  },
  fmtMB = (b) => (b / 1048576).toFixed(2) + " MB";
export function mountPanel(A) {
  const { G } = A,
    st = document.createElement("style");
  ((st.textContent = css), document.head.appendChild(st));
  const root = h("div", { class: "gdbg" }),
    dot = h("span", { class: "dot" }),
    toggle = h("button", { onclick: () => setOpen(!open), title: "Chromebook debug panel (Alt+D)" }, "Debug"),
    pill = h(
      "div",
      { class: "pill" },
      dot,
      h("span", { class: "small", style: "color:#fff;font-family:ui-monospace,monospace" }, A.code),
      toggle,
    ),
    panel = h("div", { class: "panel", style: "display:none" });
  root.append(pill, panel);
  for (const t of ["keydown", "keyup", "keypress"]) root.addEventListener(t, (e) => e.stopPropagation());
  document.body.appendChild(root);
  let open = !1;
  const setOpen = (v) => {
    ((open = v), (panel.style.display = v ? "block" : "none"), v && render());
  };
  addEventListener(
    "keydown",
    (e) => {
      e.altKey && (e.key === "d" || e.key === "D") && (e.preventDefault(), setOpen(!open));
    },
    !0,
  );
  const ls = {
    get: (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    },
  };
  let run = null;
  try {
    run = JSON.parse(ls.get(KEY) || "null");
  } catch {}
  const saveRun = () => ls.set(KEY, JSON.stringify(run));
  run &&
    Array.isArray(run.results) &&
    ((A.steps = run.results.map((r) => ({ id: r.id, res: r.res, note: r.note }))),
    A.ev("step", { ev: "resume", idx: run.idx, phase: run.phase }));
  const stats = () => {
      const s = A.status0(),
        now = Date.now(),
        chs = Object.values(A.channels).filter((c) => c.name !== "vps8443" || c.ok || c.fails);
      return { s, chs, now };
    },
    statusDot = () => {
      const { s, chs } = stats(),
        anyOk = chs.some((c) => c.ok > 0),
        allBad = chs.length && chs.every((c) => c.fails > 0 && !c.ok);
      ((dot.style.background = allBad ? "#e44" : s.unsent ? "#fb3" : anyOk ? "#4d4" : "#999"),
        (dot.title = allBad
          ? "Cannot upload yet. Use Export log."
          : s.unsent
            ? "Waiting to upload"
            : anyOk
              ? "Uploaded"
              : "Starting"));
    },
    win = (t0) => {
      const ring = A.ring,
        out2 = {
          sec: 0,
          fps: [],
          net: 0,
          netFail: 0,
          relay: 0,
          relayFail: 0,
          relayMs: 0,
          bySrc: {},
          songs: [],
          mods: 0,
          modFail: 0,
          errs: 0,
          lt: 0,
          slow: 0,
          hist: null,
          trap: 0,
        },
        now = Math.round(performance.now());
      out2.sec = Math.round((now - t0) / 1e3);
      for (let i = ring.length - 1; i >= 0 && ring[i].t >= t0; i--) {
        const e = ring[i];
        if (e.k === "s" && e.ph === "running" && e.vis === "v" && e.fps > 0) out2.fps.push(e.fps);
        else if (e.k === "fh")
          ((out2.hist ??= new Array(e.h.length).fill(0)),
            e.h.forEach((v, j) => {
              out2.hist[j] += v;
            }));
        else if (e.k === "net") {
          out2.net++;
          const bad = e.err || e.st >= 400;
          (bad && out2.netFail++, e.rl && (out2.relay++, bad && out2.relayFail++, (out2.relayMs += e.ms || 0)));
          const k = e.rl ? "relay:" + (e.rs || "?") : e.s;
          ((out2.bySrc[k] = (out2.bySrc[k] || 0) + 1),
            e.rl &&
              /ngfiles|newgrounds|b-cdn|songs/.test(e.h + e.p) &&
              out2.songs.push({ h: e.h, p: e.p, b: e.b, ms: e.ms, st: e.st, err: e.err }));
        } else
          e.k === "res" && /\/songs\/|ngfiles|newgrounds/.test(e.p + e.h)
            ? out2.songs.push({ h: e.h, p: e.p, b: e.eb, ms: e.ms, st: e.st })
            : e.k === "err"
              ? out2.errs++
              : e.k === "lt"
                ? out2.lt++
                : e.k === "slow"
                  ? out2.slow++
                  : e.k === "trap"
                    ? out2.trap++
                    : e.k === "log" &&
                      (e.tag === "mods" || e.tag === "side" || e.tag === "geode") &&
                      (out2.mods++, /fail|error|cannot|unavailable|refus/i.test(e.s) && out2.modFail++);
      }
      const f = out2.fps.sort((a, b) => a - b);
      return (
        (out2.fpsAvg = f.length ? +(f.reduce((a, b) => a + b, 0) / f.length).toFixed(1) : null),
        (out2.fpsMin = f.length ? f[0] : null),
        (out2.fpsP10 = f.length ? f[Math.floor(f.length * 0.1)] : null),
        (out2.fpsN = f.length),
        delete out2.fps,
        (out2.relayAvgMs = out2.relay ? Math.round(out2.relayMs / out2.relay) : null),
        delete out2.relayMs,
        out2
      );
    },
    needGeode = () => !!G.geodeOn,
    defs = [
      { id: "boot", title: "Boot", auto: !0, how: "Waiting for the game menu. Nothing to do." },
      {
        id: "online",
        title: "Online levels",
        how: "Tap the globe/online button, open Featured or Search so a list of levels appears. Did the list load?",
      },
      {
        id: "play",
        title: "Play a level",
        timer: 30,
        how: "Open any level, press Start timer, then play it for 30 seconds. Did it run smoothly?",
      },
      {
        id: "song",
        title: "Level song",
        how: "Open a level with a custom song (search any level, tap download/play) and wait for its music. Did the music play?",
      },
      {
        id: "gbrowse",
        title: "Geode mod browser",
        geode: !0,
        how: "Tap the Geode button, then Mods, then the Browse tab. Did the mod list load?",
      },
      {
        id: "ginstall",
        title: "Install a mod",
        geode: !0,
        how: "Install any small mod from Browse (follow the game's prompts). Did it install?",
      },
      {
        id: "gicons",
        title: "Mod icons",
        geode: !0,
        how: "Look at the mod list: do the mod icons/logos show (not blank squares)?",
      },
      {
        id: "save",
        title: "Restart keeps save",
        phases: !0,
        how: "Press Save and restart. The game reloads, then this panel asks if your progress is still there.",
      },
      {
        id: "fast",
        title: "Fast renderer",
        phases: !0,
        timer: 30,
        how: "Press Turn on and restart. After it reloads, open a level, press Start timer and play 30 seconds.",
      },
    ],
    steps = () => defs.filter((d) => !d.geode || needGeode());
  let timerEnd = 0,
    timerH = 0,
    noteVal = "",
    stressOut = {};
  const record = (d, res, note, metrics) => {
      const r = { id: d.id, res, note, metrics, at: Date.now() };
      (run.results.push(r),
        (A.steps = run.results.map((x) => ({ id: x.id, res: x.res, note: x.note, m: x.metrics }))),
        A.ev("step", { id: d.id, res, note, m: metrics }),
        (A.sumDirty = !0),
        A.flush(!1));
    },
    next = () => {
      (run.idx++,
        (run.phase = null),
        (run.t0 = Math.round(performance.now())),
        (run.timer = 0),
        (noteVal = ""),
        saveRun(),
        render());
    },
    startRun = () => {
      ((run = {
        id: A.sid,
        idx: 0,
        phase: null,
        t0: Math.round(performance.now()),
        results: [],
        started: Date.now(),
        prior: { fast: ls.get("gdFast") },
      }),
        saveRun(),
        A.ev("step", { ev: "start" }),
        render());
    },
    endRun = (cancel) => {
      (A.ev("step", { ev: cancel ? "cancel" : "end" }),
        cancel || ((A.sumDirty = !0), A.flush(!0)),
        (run.done = !0),
        (run.idx = 999),
        saveRun(),
        render());
    },
    metricsText = (m) => {
      const o = { ...m };
      return (o.hist || delete o.hist, JSON.stringify(o));
    },
    stepCard = () => {
      const list = steps();
      if (!run)
        return h(
          "div",
          null,
          h(
            "div",
            { class: "small" },
            "A short checklist (about 10 minutes). Each step records timing and errors automatically.",
          ),
          h("button", { class: "p", onclick: startRun }, "Start test run"),
        );
      if (run.done || run.idx >= list.length)
        return h(
          "div",
          null,
          h("div", { class: "ok" }, "Test run finished. Thank you."),
          h("div", { class: "small" }, "Everything is uploading. Please tell us this code:"),
          h("div", { class: "code" }, A.code),
          h(
            "div",
            { class: "row" },
            h(
              "button",
              {
                onclick: () => {
                  ((run = null), ls.set(KEY, "null"), (A.steps = []), render());
                },
              },
              "Start over",
            ),
            h("button", { onclick: () => A.flush(!0) }, "Send again"),
          ),
        );
      const d = list[run.idx],
        box = h(
          "div",
          { class: "step" },
          h("div", null, h("b", null, `Step ${run.idx + 1} of ${list.length}: ${d.title}`)),
          h("div", { class: "small" }, d.how),
        ),
        finish = (res) => {
          const m = win(run.t0);
          (record(d, res, noteVal, m), next());
        },
        noteIn = h("input", {
          type: "text",
          placeholder: "Optional note: what you saw",
          value: noteVal,
          oninput: (e) => {
            noteVal = e.target.value;
          },
        }),
        resBtns = () =>
          h(
            "div",
            { class: "row" },
            h("button", { class: "g", onclick: () => finish("pass") }, "Worked"),
            h("button", { class: "r", onclick: () => finish("fail") }, "Problem"),
            h("button", { onclick: () => finish("skip") }, "Skip"),
          );
      if (d.auto) {
        const tm = G.stat && G.stat.timing,
          ready = tm && tm.ready,
          waited = (performance.now() - run.t0) / 1e3;
        return ready
          ? (run.rec ||
              ((run.rec = 1),
              setTimeout(() => {
                (record(d, "pass", "auto", { ...win(0), timing: tm }), delete run.rec, next());
              }, 0)),
            h("div", null, "Menu ready"))
          : (box.append(
              h("div", null, `Waiting for the menu... ${Math.round(waited)} s`),
              h("div", { class: "small" }, `phase ${G.stat ? G.stat.phase : "?"}`),
            ),
            waited > 240 &&
              box.append(
                h(
                  "button",
                  {
                    class: "r",
                    onclick: () => {
                      (record(d, "fail", "menu not ready after " + Math.round(waited) + " s", win(0)), next());
                    },
                  },
                  "Menu never showed (continue)",
                ),
              ),
            box);
      }
      if (d.phases) {
        if (!run.phase) {
          const label = d.id === "save" ? "Save and restart now" : "Turn Fast renderer on and restart";
          return (
            box.append(
              h(
                "button",
                {
                  class: "p",
                  onclick: () => {
                    ((run.phase = "after"),
                      (run.t0 = Math.round(performance.now())),
                      saveRun(),
                      A.ev("step", { ev: "restart", id: d.id }),
                      d.id === "fast" && ls.set("gdFast", "1"),
                      A.flush(!0),
                      setTimeout(() => G.saveThenReload && G.saveThenReload(), 400));
                  },
                },
                label,
              ),
              h("button", { onclick: () => finish("skip") }, "Skip"),
            ),
            box
          );
        }
        box.append(
          h(
            "div",
            { class: "small" },
            d.id === "save"
              ? "The game restarted. Is your progress (stars, icons, levels) still there?"
              : "Fast renderer is on. " + (G.fastOn ? "" : "(It does not look active; tell us in the note.) "),
          ),
        );
      }
      if (d.timer) {
        const left = timerEnd ? Math.max(0, Math.round((timerEnd - Date.now()) / 1e3)) : null;
        if (!timerEnd || run.timerFor !== run.idx + ":" + run.phase)
          return (
            box.append(
              h(
                "button",
                {
                  class: "p",
                  onclick: () => {
                    ((timerEnd = Date.now() + d.timer * 1e3),
                      (run.timerFor = run.idx + ":" + run.phase),
                      (run.t0 = Math.round(performance.now())),
                      render());
                  },
                },
                `Start ${d.timer} s timer`,
              ),
            ),
            box
          );
        if (
          (box.append(h("div", null, left > 0 ? `Keep playing: ${left} s left` : "Time is up. How did it go?")),
          left > 0)
        )
          return box;
      }
      return (box.append(noteIn, resBtns()), box);
    },
    kv = (o) =>
      Object.entries(o).map(([k, v]) => `${k}: ${typeof v == "object" ? JSON.stringify(v) : v}`).join(`
`),
    out = (name) => h("div", { class: "res", id: "gdbg-" + name }, stressOut[name] || ""),
    setOut = (name, text) => {
      stressOut[name] = text;
      const e = panel.querySelector("#gdbg-" + name);
      e && (e.textContent = text);
    },
    busy = new Set(),
    task = (name, fn) => async () => {
      if (busy.has(name)) return;
      (busy.add(name), setOut(name, "Running..."), render());
      const t0 = performance.now();
      try {
        const r = await fn();
        ((r.totalMs = Math.round(performance.now() - t0)),
          (A.stress[name] = r),
          A.ev("stress", { n: name, r }),
          (A.sumDirty = !0),
          setOut(name, kv(r)));
      } catch (e) {
        const r = { err: errStr(e) };
        ((A.stress[name] = r), A.ev("stress", { n: name, r }), setOut(name, "Failed: " + r.err));
      }
      (busy.delete(name), A.flush(!1), render());
    },
    netCheck = async () => {
      const r = await A.probe();
      return Object.fromEntries(
        Object.entries(r).map(([k, v]) => [k, v.ok ? `ok ${v.ms} ms` : `FAIL ${v.err} ${v.ms} ms`]),
      );
    },
    timed = async (url, init, to = 2e4) => {
      const t0 = performance.now();
      try {
        const r = await fetch(url, {
            cache: "no-store",
            credentials: "omit",
            signal: AbortSignal.timeout(to),
            ...init,
          }),
          b = (await r.arrayBuffer()).byteLength;
        return { ok: r.ok, st: r.status, b, ms: Math.round(performance.now() - t0) };
      } catch (e) {
        return { ok: !1, err: errStr(e), ms: Math.round(performance.now() - t0) };
      }
    },
    speed = (r) =>
      r.ok
        ? `${fmtMB(r.b)} in ${r.ms} ms = ${(r.b / 1048576 / (r.ms / 1e3)).toFixed(2)} MB/s`
        : `FAIL ${r.st || r.err} after ${r.ms} ms`,
    dlSpeed = async () => {
      const o = {},
        q = "?cb=" + Date.now();
      ((o.firebase = speed(await timed(new URL("./gd-geode.js", import.meta.url).href + q))),
        (o.firebase2 = speed(await timed(new URL("./main2.js", import.meta.url).href + q))));
      const D = self.__ghDbg;
      if (D) {
        const pick = Object.entries(D.F)
          .filter(([, e]) => e[3] >= 1048576 && e[3] <= D.SL && e[6])
          .sort((a, b) => a[1][3] - b[1][3])[0];
        if (pick) {
          const [p, e] = pick;
          o.file = `${p} ${fmtMB(e[3])}`;
          for (const [name, P] of Object.entries(D.pools)) {
            if (!P.on || !P.get) {
              o[name] = "not available";
              continue;
            }
            const t0 = performance.now();
            try {
              const b = await Promise.race([
                  P.get(p, e, 0),
                  new Promise((_, rj) => setTimeout(() => rj(new Error("timeout 40s")), 4e4)),
                ]),
                ms = performance.now() - t0;
              o[name] = speed({ ok: !0, b: b.length, ms: Math.round(ms) });
            } catch (err) {
              o[name] = "FAIL " + errStr(err) + " after " + Math.round(performance.now() - t0) + " ms";
            }
          }
        } else o.pieces = "no single-piece file found";
      } else o.pieces = "gh-fetch not active (local build)";
      return o;
    },
    relayRoutes = () => {
      const s = self.__gdSite || {};
      return [...new Set([s.relay, ...(s.relays || []), "https://159.195.14.232"].filter(Boolean))];
    },
    relaySpeed = async () => {
      const o = {},
        target = "https://api.geode-sdk.org/v1/loader/versions/latest";
      return (
        await Promise.all(
          relayRoutes().map(async (base) => {
            const name = base.replace(/^https:\/\//, "").slice(0, 40),
              script = /script\.google/.test(base),
              times = [];
            let fail = "";
            for (let i = 0; i < 3; i++) {
              const r = script
                ? await timed(
                    base,
                    {
                      method: "POST",
                      headers: { "Content-Type": "text/plain;charset=utf-8" },
                      body: JSON.stringify({ u: target, m: "GET", h: [], b: "" }),
                    },
                    2e4,
                  )
                : await timed(
                    base + "/gdhttp?u=" + encodeURIComponent(target),
                    { method: "POST", headers: { "X-GD-Method": "GET", "X-GD-Headers": "[]" } },
                    15e3,
                  );
              r.ok ? times.push(r.ms) : (fail = r.err || r.st);
            }
            (times.sort((a, b) => a - b),
              (o[name] = times.length
                ? `median ${times[Math.floor(times.length / 2)]} ms (${times.length}/3 ok)${fail ? " last fail " + fail : ""}`
                : "FAIL " + fail));
          }),
        ),
        o
      );
    },
    worker = (src) => new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" }))),
    gfx = () =>
      new Promise((res) => {
        const code = `
      self.onmessage = () => {
        const out = {};
        try {
          const c = new OffscreenCanvas(1280, 720), gl = c.getContext("webgl2", { antialias: false, alpha: false });
          if (!gl) { postMessage({ err: "no webgl2" }); return; }
          const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
          const p = gl.createProgram();
          gl.attachShader(p, sh(gl.VERTEX_SHADER, "#version 300 es\\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}"));
          gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "#version 300 es\\nprecision highp float;in vec2 v;out vec4 o;uniform float t;void main(){vec3 c=vec3(v,sin(t));for(int i=0;i<24;i++)c=fract(c*1.7+sin(c.yzx*3.1+t));o=vec4(c,.5);}"));
          gl.linkProgram(p); gl.useProgram(p);
          const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          const u = gl.getUniformLocation(p, "t"), px = new Uint8Array(4);
          for (const layers of [1, 4, 12]) {
            let n = 0; const t0 = performance.now();
            while (performance.now() - t0 < 1800) { for (let i = 0; i < layers; i++) { gl.uniform1f(u, n * .01 + i); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); n++; }
            out["fps_x" + layers] = +(n / ((performance.now() - t0) / 1000)).toFixed(1);
          }
          const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
          const img = new Uint8Array(2048 * 2048 * 4); let n = 0; const t1 = performance.now();
          while (performance.now() - t1 < 1200) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2048, 2048, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); n++; }
          out.upload_MBps = Math.round(n * 16 / ((performance.now() - t1) / 1000));
          const d = gl.getExtension("WEBGL_debug_renderer_info"); out.renderer = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?";
        } catch (e) { out.err = String(e); }
        postMessage(out);
      };`;
        let w;
        try {
          w = worker(code);
        } catch (e) {
          res({ err: errStr(e) });
          return;
        }
        const to = setTimeout(() => {
          (w.terminate(), res({ err: "timeout" }));
        }, 3e4);
        ((w.onmessage = (e) => {
          (clearTimeout(to),
            w.terminate(),
            res({ note: "1280x720 offscreen, measured while the game keeps running", ...e.data }));
        }),
          (w.onerror = (e) => {
            (clearTimeout(to), res({ err: String(e.message) }));
          }),
          w.postMessage(1));
      }),
    cpuMem = async () => {
      const o = {},
        loop = () => {
          let best = 1e9;
          for (let r = 0; r < 5; r++) {
            const t = performance.now();
            let x = 0;
            for (let i = 0; i < 1e6; i++) x += Math.sqrt(i ^ (x & 1023));
            best = Math.min(best, performance.now() - t + (x < 0 ? 1 : 0));
          }
          return +best.toFixed(1);
        };
      ((o.mainLoopMs = loop()),
        (o.workerLoopMs = await new Promise((r) => {
          try {
            const w = worker(
              "self.onmessage=()=>{let best=1e9;for(let k=0;k<5;k++){const t=performance.now();let x=0;for(let i=0;i<1e6;i++)x+=Math.sqrt(i^(x&1023));best=Math.min(best,performance.now()-t+(x<0?1:0));}postMessage(best)}",
            );
            ((w.onmessage = (e) => {
              (w.terminate(), r(+e.data.toFixed(1)));
            }),
              (w.onerror = () => r("err")),
              w.postMessage(1),
              setTimeout(() => r("timeout"), 15e3));
          } catch (e) {
            r(errStr(e));
          }
        })),
        (o.cores = navigator.hardwareConcurrency),
        (o.deviceMemoryGB = navigator.deviceMemory),
        await new Promise((r) => {
          let n = 0,
            sum = 0,
            last = performance.now();
          const f = () => {
            const now = performance.now();
            ((sum += now - last - 4),
              (last = now),
              ++n < 50 ? setTimeout(f, 4) : ((o.timerLateAvgMs = +(sum / n).toFixed(1)), r()));
          };
          setTimeout(f, 4);
        }));
      const keep = [];
      let mb = 0;
      try {
        for (; mb < 384; mb += 32) {
          const a = new Uint8Array(33554432);
          (a.fill(1), keep.push(a));
        }
        o.allocOk = "384 MB";
      } catch (e) {
        o.allocOk = mb + " MB, then " + errStr(e);
      }
      keep.length = 0;
      try {
        const m = new WebAssembly.Memory({ initial: 1, maximum: 16384, shared: !0 }),
          t = performance.now();
        (m.grow(4096), (o.sharedWasmGrow256MB = Math.round(performance.now() - t) + " ms"));
      } catch (e) {
        o.sharedWasmGrow256MB = "FAIL " + errStr(e);
      }
      try {
        const m = new WebAssembly.Memory({ initial: 1, maximum: 65536, shared: !0 });
        o.sharedWasmMax4GB = "ok";
      } catch (e) {
        o.sharedWasmMax4GB = "FAIL " + errStr(e);
      }
      const s = G.stat;
      return (
        s && (o.gameWasmMB = s.wasmMB),
        performance.memory &&
          (o.jsHeapMB =
            Math.round(performance.memory.usedJSHeapSize / 1048576) +
            "/" +
            Math.round(performance.memory.jsHeapSizeLimit / 1048576)),
        o
      );
    },
    audioTest = () =>
      new Promise((res) => {
        const o = {};
        (async () => {
          const ctx = new (self.AudioContext || self.webkitAudioContext)();
          try {
            await ctx.resume();
          } catch {}
          ((o.state = ctx.state),
            (o.sampleRate = ctx.sampleRate),
            (o.baseLatency = ctx.baseLatency),
            (o.outputLatency = ctx.outputLatency));
          const t0 = ctx.currentTime,
            w0 = performance.now(),
            osc = ctx.createOscillator(),
            g = ctx.createGain();
          ((g.gain.value = 0.15),
            (osc.frequency.value = 440),
            osc.connect(g).connect(ctx.destination),
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.5),
            osc.start(),
            osc.stop(ctx.currentTime + 1),
            await new Promise((r) => setTimeout(r, 1100)),
            (o.clockRatio = +((ctx.currentTime - t0) / ((performance.now() - w0) / 1e3)).toFixed(3)));
          try {
            const r = await fetch(new URL("../songs/5642149.mp3", import.meta.url).href, { cache: "no-store" });
            if (r.ok) {
              const b = await r.arrayBuffer(),
                t = performance.now(),
                buf = await ctx.decodeAudioData(b.slice(0));
              ((o.decodeMs = Math.round(performance.now() - t)),
                (o.decodedSec = +buf.duration.toFixed(1)),
                (o.mp3MB = +(b.byteLength / 1048576).toFixed(2)));
            } else o.decode = "HTTP " + r.status;
          } catch (e) {
            o.decode = errStr(e);
          }
          try {
            const ps = ctx.playbackStats;
            ps && (o.underruns = ps.underrunEvents);
          } catch {}
          ctx.close().catch(() => {});
          const ask = h(
            "div",
            { class: "row" },
            h("span", null, "Did you hear a beep? "),
            h(
              "button",
              {
                class: "g",
                onclick: () => {
                  ((o.heard = "yes"), ask.remove(), res(o));
                },
              },
              "Yes",
            ),
            h(
              "button",
              {
                class: "r",
                onclick: () => {
                  ((o.heard = "no"), ask.remove(), res(o));
                },
              },
              "No",
            ),
          );
          (panel.append(ask),
            setTimeout(() => {
              o.heard || ((o.heard = "no answer"), ask.remove(), res(o));
            }, 2e4));
        })().catch((e) => {
          ((o.err = errStr(e)), res(o));
        });
      }),
    runAll = async () => {
      for (const [n, f] of [
        ["network", netCheck],
        ["relays", relaySpeed],
        ["download", dlSpeed],
        ["cpu", cpuMem],
        ["graphics", gfx],
      ])
        await task(n, f)();
    },
    tasks = {
      network: task("network", netCheck),
      download: task("download", dlSpeed),
      relays: task("relays", relaySpeed),
      graphics: task("graphics", gfx),
      cpu: task("cpu", cpuMem),
      audio: task("audio", audioTest),
    },
    NAMES = { vps: "our server", vps8443: "our server (8443)", fs: "Firebase", extra: "extra" },
    chLine = () =>
      Object.values(A.channels)
        .map(
          (c) =>
            `${NAMES[c.name] || c.name}: ${c.ok ? c.ok + " sent" : c.fails ? "failing" : c.reach === !1 ? "blocked" : "idle"}`,
        )
        .join(" | "),
    upLine = () => {
      const { s } = stats();
      return `Upload: ${s.unsent ? s.unsent + " waiting" : s.status === "ok" ? "all sent" : s.status} ${A.publicIp ? "(your IP " + A.publicIp + ")" : ""}`;
    },
    render = () => {
      if ((statusDot(), !open)) return;
      const { s } = stats(),
        top = h(
          "div",
          null,
          h(
            "div",
            { class: "row", style: "justify-content:space-between" },
            h(
              "div",
              null,
              h("div", { class: "small" }, "Session code (tell us this)"),
              h("div", { class: "code" }, A.code),
            ),
            h(
              "button",
              {
                onclick: () => {
                  try {
                    navigator.clipboard.writeText(A.code);
                  } catch {}
                  A.ev("ui", { fn: "copycode" });
                },
              },
              "Copy",
            ),
          ),
          h("div", { class: "small", id: "gdbg-up" }, upLine()),
          h("div", { class: "small", id: "gdbg-ch" }, chLine()),
          h(
            "div",
            { class: "row" },
            h(
              "button",
              {
                class: "p",
                onclick: () => {
                  (A.flush(!0), render());
                },
              },
              "Send now",
            ),
            h("button", { onclick: () => A.exportLog(!1) }, "Export log file"),
            h(
              "button",
              {
                onclick: () => {
                  const t = A.report();
                  try {
                    navigator.clipboard.writeText(t);
                  } catch {}
                  setOut("report", t);
                },
              },
              "Copy summary",
            ),
          ),
          out("report"),
        ),
        tests = h(
          "div",
          null,
          h("h4", null, "Quick tests (one tap each)"),
          h(
            "div",
            { class: "row" },
            ...[
              ["Network check", "network"],
              ["Download speed", "download"],
              ["Relay speed", "relays"],
              ["Graphics test", "graphics"],
              ["CPU and memory", "cpu"],
              ["Audio test", "audio"],
            ].map(([l, k]) => h("button", { disabled: busy.has(k), onclick: tasks[k] }, l)),
            h("button", { class: "p", onclick: runAll }, "Run all (not audio)"),
          ),
          ...["network", "download", "relays", "graphics", "cpu", "audio"]
            .map((k) => (stressOut[k] ? [h("div", { class: "small" }, k), out(k)] : []))
            .flat(),
        );
      panel.replaceChildren(
        top,
        h("h4", null, "Test run"),
        stepCard(),
        tests,
        h(
          "div",
          { class: "small", style: "margin-top:8px" },
          "Alt+D hides this panel. Turn debug off in Save > Chromebook debug.",
        ),
      );
    };
  (A.listeners.add((o) => {
    (o.k === "status" || o.k === "up") && statusDot();
  }),
    setInterval(() => {
      if ((statusDot(), open)) {
        const u = panel.querySelector("#gdbg-up"),
          c = panel.querySelector("#gdbg-ch");
        (u && (u.textContent = upLine()), c && (c.textContent = chLine()));
      }
      if (open && run && !run.done) {
        const d = steps()[run.idx];
        d && (d.auto || d.timer) && render();
      }
    }, 1e3),
    statusDot(),
    run && !run.done && run.idx < steps().length
      ? setOpen(!0)
      : !run && ls.get("gdCbSeen") !== "1" && (ls.set("gdCbSeen", "1"), setOpen(!0)),
    (A.ui = { open: setOpen, run: () => run, startRun, tasks, win }),
    new URLSearchParams(location.search).get("dbgopen") === "1" && setOpen(!0));
}
