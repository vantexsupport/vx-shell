const VK = { left: 37, up: 38, right: 39, space: 32, esc: 27, back: 8, enter: 13 },
  ICON = {
    left: '<path d="M15 5 8 12l7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    jump: '<path d="m5 15 7-7 7 7"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    unfull: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
    keys: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
    move: '<path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
    rotate: '<path d="M4 12a8 8 0 0 1 14-5.3M20 4v5h-5M20 12a8 8 0 0 1-14 5.3M4 20v-5h5"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  },
  svg = (name, size = 28) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
export function setupTouch({ cv, send, inLevel }) {
  const phone = matchMedia("(pointer: coarse)").matches,
    hasTouch = phone || navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches,
    st = document.createElement("style");
  ((st.textContent = `
    html, body, #gl { touch-action: none; overscroll-behavior: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; }
    #tc { position: fixed; inset: 0; pointer-events: none; z-index: 6; --u: clamp(46px, 11vmin, 92px); --g: clamp(8px, 2.4vmin, 22px); }
    #tc, #tc *, #tc-show, #tc-show * { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-user-drag: none; }
    #tc svg, #tc-show svg { pointer-events: none; width: 56%; height: 56%; }
    #tc[hidden] { display: none; }
    #tc .b { position: absolute; pointer-events: auto; display: flex; align-items: center; justify-content: center; box-sizing: border-box;
             width: var(--u); height: var(--u); border-radius: calc(var(--u) * .28); background: rgba(0,0,0,.42); border: 1.5px solid rgba(255,255,255,.32);
             color: rgba(255,255,255,.92); touch-action: none; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
             transition: background .08s, transform .08s; }
    #tc .b.on { background: rgba(255,255,255,.34); transform: scale(.94); }
    #tc .s { width: calc(var(--u) * .66); height: calc(var(--u) * .66); border-radius: calc(var(--u) * .2); }
    #tc .big { width: calc(var(--u) * 1.3); height: calc(var(--u) * 1.3); border-radius: calc(var(--u) * .36); }
    #tc.hide-move .m, #tc.menu .m { display: none; }
    #tc:not(.open) .x { display: none; }
    #tc-show { position: fixed; z-index: 6; right: calc(12px + env(safe-area-inset-right, 0px)); top: calc(12px + env(safe-area-inset-top, 0px)); width: clamp(32px, 6vmin, 48px); height: clamp(32px, 6vmin, 48px); border-radius: 10px;
               display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.25); border: 1px solid rgba(255,255,255,.2); color: rgba(255,255,255,.55); }
    #tc-show[hidden] { display: none; }
    #tc-kb { position: fixed; left: -1000px; top: 0; opacity: 0; }
    #tc-rot { position: fixed; inset: 0; z-index: 20; display: none; align-items: center; justify-content: center; flex-direction: column; gap: 14px;
              background: #000; color: #fff; font: 600 17px system-ui, sans-serif; text-align: center; }
    @media (orientation: portrait) and (pointer: coarse) { #tc-rot { display: flex; } }
  `),
    document.head.appendChild(st));
  const vp = document.querySelector('meta[name="viewport"]');
  vp && (vp.content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
  const extra = new Set();
  cv.addEventListener(
    "pointerdown",
    (e) => {
      e.pointerType !== "touch" ||
        e.isPrimary ||
        (e.stopImmediatePropagation(),
        e.preventDefault(),
        extra.size || send({ t: "key", vk: VK.space, down: !0 }),
        extra.add(e.pointerId));
    },
    !0,
  );
  const extraUp = (e) => {
    extra.has(e.pointerId) &&
      (e.stopImmediatePropagation(),
      extra.delete(e.pointerId),
      extra.size || send({ t: "key", vk: VK.space, down: !1 }));
  };
  for (const ev of ["pointerup", "pointercancel"]) cv.addEventListener(ev, extraUp, !0);
  (cv.addEventListener(
    "pointermove",
    (e) => {
      extra.has(e.pointerId) && e.stopImmediatePropagation();
    },
    !0,
  ),
    document.addEventListener("gesturestart", (e) => e.preventDefault()),
    document.addEventListener("dblclick", (e) => e.preventDefault()),
    document.addEventListener("contextmenu", (e) => e.preventDefault()),
    document.addEventListener("selectstart", (e) => {
      e.target?.id !== "tc-kb" && e.preventDefault();
    }));
  const rot = document.createElement("div");
  if (
    ((rot.id = "tc-rot"),
    (rot.innerHTML = `${svg("rotate", 52)}<div>Rotate your device to play</div>`),
    document.body.appendChild(rot),
    !hasTouch)
  )
    return { shown: !1 };
  const tc = document.createElement("div");
  ((tc.id = "tc"), document.body.appendChild(tc));
  const store = (k, v) => {
      try {
        v === void 0 ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch {}
    },
    load = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
  let hideMove = load("gdweb.touchMove") === "off",
    forced = load("gdweb.touchControls"),
    auto = phone;
  const show = document.createElement("div");
  ((show.id = "tc-show"),
    (show.innerHTML = svg("eye", 20)),
    (show.title = "Show touch controls (Ctrl+Shift+H)"),
    document.body.appendChild(show));
  const apply = () => {
    ((tc.hidden = forced === "off" ? !0 : forced === "on" ? !1 : !auto),
      (show.hidden = !(forced === "off" && (phone || auto))),
      tc.classList.toggle("hide-move", hideMove));
  };
  (show.addEventListener("pointerdown", (e) => {
    (e.preventDefault(), e.stopPropagation(), (forced = "on"), store("gdweb.touchControls", "on"), apply());
  }),
    apply());
  const allUp = new Set(),
    keyBtn = (icon, vk, css, cls = "") => {
      const b = document.createElement("div");
      ((b.className = "b " + cls), (b.innerHTML = svg(icon)), (b.style.cssText = css));
      let held = 0;
      const down = (e) => {
          (e.preventDefault(),
            e.stopPropagation(),
            b.setPointerCapture?.(e.pointerId),
            held++ || (send({ t: "key", vk, down: !0 }), b.classList.add("on")));
        },
        up = (e) => {
          (e?.stopPropagation(), held && !--held && (send({ t: "key", vk, down: !1 }), b.classList.remove("on")));
        };
      return (
        b.addEventListener("pointerdown", down),
        b.addEventListener("pointerup", up),
        b.addEventListener("pointercancel", up),
        b.addEventListener("lostpointercapture", () => {
          held && ((held = 1), up());
        }),
        allUp.add(() => {
          held && ((held = 1), up());
        }),
        tc.appendChild(b),
        b
      );
    },
    tapBtn = (icon, css, fn, cls = "s x") => {
      const b = document.createElement("div");
      return (
        (b.className = "b " + cls),
        (b.innerHTML = svg(icon)),
        (b.style.cssText = css),
        b.addEventListener("pointerdown", (e) => {
          (e.preventDefault(), e.stopPropagation(), fn(b));
        }),
        tc.appendChild(b),
        b
      );
    },
    L = "env(safe-area-inset-left, 0px)",
    R = "env(safe-area-inset-right, 0px)",
    T = "env(safe-area-inset-top, 0px)",
    B = "env(safe-area-inset-bottom, 0px)";
  (keyBtn("left", VK.left, `left:calc(var(--g) + ${L}); bottom:calc(var(--g) * 1.4 + ${B})`, "m"),
    keyBtn("right", VK.right, `left:calc(var(--g) * 2 + var(--u) + ${L}); bottom:calc(var(--g) * 1.4 + ${B})`, "m"),
    keyBtn("jump", VK.up, `right:calc(var(--g) + ${R}); bottom:calc(var(--g) * 1.4 + ${B})`, "m big"),
    keyBtn("pause", VK.esc, `right:calc(var(--g) * 1.0 + var(--u) * 0.00 + ${R}); top:calc(var(--g) + ${T})`, "s"));
  tapBtn("more", `right:calc(var(--g) * 1.5 + var(--u) * 0.66 + ${R}); top:calc(var(--g) + ${T})`, () => tc.classList.toggle("open"), "s");
  cv.addEventListener("pointerdown", () => tc.classList.remove("open"), !0);
  if (inLevel) {
    const sync = () => tc.classList.toggle("menu", !inLevel());
    (sync(), setInterval(sync, 200));
  }
  const fs = tapBtn(
    "full",
    `right:calc(var(--g) * 2.0 + var(--u) * 1.32 + ${R}); top:calc(var(--g) + ${T})`,
    async () => {
      try {
        document.fullscreenElement
          ? await document.exitFullscreen()
          : (await document.documentElement.requestFullscreen({ navigationUI: "hide" }),
            await screen.orientation?.lock?.("landscape").catch(() => {}));
      } catch {}
    },
  );
  (document.addEventListener("fullscreenchange", () => {
    fs.innerHTML = svg(document.fullscreenElement ? "unfull" : "full");
  }),
    tapBtn("move", `right:calc(var(--g) * 2.5 + var(--u) * 1.98 + ${R}); top:calc(var(--g) + ${T})`, () => {
      ((hideMove = !hideMove), store("gdweb.touchMove", hideMove ? "off" : "on"), apply());
    }),
    tapBtn("eye", `right:calc(var(--g) * 3.5 + var(--u) * 3.3 + ${R}); top:calc(var(--g) + ${T})`, () => {
      ((forced = "off"), store("gdweb.touchControls", "off"), apply());
    }));
  const kb = document.createElement("input");
  ((kb.id = "tc-kb"),
    (kb.type = "text"),
    (kb.autocapitalize = "off"),
    (kb.autocomplete = "off"),
    (kb.spellcheck = !1),
    document.body.appendChild(kb));
  const press = (vk) => {
      (send({ t: "key", vk, down: !0 }), send({ t: "key", vk, down: !1 }));
    },
    physical = (e) =>
      e.isTrusted && !e.isComposing && e.key && e.key !== "Unidentified" && e.key !== "Process" && e.keyCode !== 229;
  (kb.addEventListener("keydown", (e) => {
    physical(e) &&
      (e.preventDefault(),
      !e.repeat &&
        (send({ t: "key", vk: e.keyCode, down: !0 }),
        e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey && send({ t: "char", code: e.key.charCodeAt(0) }),
        e.key === "Enter" && kb.blur()));
  }),
    kb.addEventListener("keyup", (e) => {
      physical(e) && (e.preventDefault(), send({ t: "key", vk: e.keyCode, down: !1 }));
    }),
    kb.addEventListener("beforeinput", (e) => {
      if ((e.preventDefault(), e.inputType === "deleteContentBackward")) {
        press(VK.back);
        return;
      }
      if (e.inputType === "insertLineBreak") {
        (press(VK.enter), kb.blur());
        return;
      }
      for (const ch of e.data ?? "") {
        const up = ch.toUpperCase(),
          vk = /[A-Z0-9]/.test(up) ? up.charCodeAt(0) : ch === " " ? VK.space : 0;
        (vk && send({ t: "key", vk, down: !0 }),
          send({ t: "char", code: ch.charCodeAt(0) }),
          vk && send({ t: "key", vk, down: !1 }));
      }
    }),
    tapBtn("keys", `right:calc(var(--g) * 3.0 + var(--u) * 2.64 + ${R}); top:calc(var(--g) + ${T})`, () => {
      document.activeElement === kb ? kb.blur() : kb.focus();
    }));
  let imeOn = !1;
  (cv.addEventListener(
    "pointerdown",
    () => {
      document.activeElement === kb && !imeOn && kb.blur();
    },
    !0,
  ),
    addEventListener(
      "pointerdown",
      (e) => {
        e.pointerType === "touch" && !auto && ((auto = !0), apply());
      },
      !0,
    ),
    addEventListener(
      "keydown",
      (e) => {
        if (e.ctrlKey && e.shiftKey && e.code === "KeyH") {
          (e.preventDefault(), (forced = tc.hidden ? "on" : "off"), store("gdweb.touchControls", forced), apply());
          return;
        }
        physical(e) && e.target !== kb && auto && !phone && ((auto = !1), apply());
      },
      !0,
    ),
    addEventListener("blur", () => {
      for (const f of allUp) f();
    }),
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) for (const f of allUp) f();
    }));
  let lastTouch = 0;
  addEventListener(
    "pointerdown",
    (e) => {
      e.pointerType === "touch" && (lastTouch = Date.now());
    },
    !0,
  );
  const ime = (on) => {
    ((imeOn = on),
      on && (phone || Date.now() - lastTouch < 5e3)
        ? document.activeElement !== kb && kb.focus({ preventScroll: !0 })
        : !on && document.activeElement === kb && kb.blur());
  };
  return { shown: !tc.hidden, ime };
}
