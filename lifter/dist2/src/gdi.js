export function installGDI(e, H) {
  const objs = new Map();
  let nextH = 24576;
  const add = (o) => {
      const h = nextH++;
      return (objs.set(h, o), h);
    },
    STOCK_FONT = add({ kind: "font", height: -12, weight: 400, italic: !1, face: "Arial" }),
    STOCK = new Map([
      [13, STOCK_FONT],
      [12, STOCK_FONT],
      [17, STOCK_FONT],
      [16, STOCK_FONT],
      [0, add({ kind: "brush", color: 16777215 })],
      [4, add({ kind: "brush", color: 0 })],
    ]),
    S = (v) => Number(BigInt.asIntN(64, BigInt(v))),
    P = (v) => Number(BigInt.asUintN(32, BigInt(v))),
    wstr = (p, n) => {
      const dv = H.dv();
      let s = "";
      for (let i = 0; n < 0 || i < n; i++) {
        const c = dv.getUint16(p + i * 2, !0);
        if ((n < 0 && !c) || ((s += String.fromCharCode(c)), i > 65536)) break;
      }
      return s;
    },
    astr = (p, max = 260) => {
      const u = H.u8();
      let s = "";
      for (let i = 0; i < max && u[p + i]; i++) s += String.fromCharCode(u[p + i]);
      return s;
    },
    OC = globalThis.OffscreenCanvas,
    mctx = OC ? new OC(4, 4).getContext("2d") : null,
    css = (f) => {
      const px = f.height < 0 ? -f.height : Math.max(1, Math.round(f.height * 0.86));
      return {
        px,
        css: `${f.italic ? "italic " : ""}${f.weight >= 600 ? "bold " : ""}${px}px "${f.face}", Arial, sans-serif`,
      };
    },
    measure = (f, s) => {
      const { px, css: c } = css(f);
      if (!mctx) return { w: Math.ceil(s.length * px * 0.55), asc: Math.round(px * 0.9), lh: Math.round(px * 1.15) };
      mctx.font = c;
      const m = mctx.measureText(s),
        asc = Math.ceil(m.fontBoundingBoxAscent ?? px * 0.9),
        desc = Math.ceil(m.fontBoundingBoxDescent ?? px * 0.25);
      return { w: Math.ceil(m.width), asc, lh: asc + desc };
    },
    layout = (f, text, width, fmt) => {
      const paras =
          fmt & 32
            ? [text.replace(/\r?\n/g, " ")]
            : text.replace(/\r/g, "").split(`
`),
        lines = [];
      for (const para of paras) {
        if (!(fmt & 16) || width <= 0) {
          lines.push(para);
          continue;
        }
        let cur = "";
        for (const word of para.split(/(\s+)/)) {
          const t = cur + word;
          cur && measure(f, t.trimEnd()).w > width ? (lines.push(cur.trimEnd()), (cur = word.trimStart())) : (cur = t);
        }
        lines.push(cur);
      }
      const m0 = measure(f, "Ag");
      return { lines, lh: m0.lh, asc: m0.asc, w: Math.max(0, ...lines.map((l) => measure(f, l).w)) };
    },
    dcOf = (h) => {
      const o = objs.get(P(h));
      return o && o.kind === "dc" ? o : null;
    },
    fontOf = (dc) => {
      const o = objs.get(dc.font);
      return o && o.kind === "font" ? o : objs.get(STOCK_FONT);
    };
  ((e["gdi32.dll!CreateCompatibleDC"] = () =>
    BigInt(add({ kind: "dc", font: STOCK_FONT, bmp: 0, color: 0, bk: 16777215, bkMode: 2 }))),
    (e["gdi32.dll!CreateDCW"] = e["gdi32.dll!CreateCompatibleDC"]),
    (e["gdi32.dll!CreateDCA"] = e["gdi32.dll!CreateCompatibleDC"]),
    (e["gdi32.dll!DeleteDC"] = (h) => (objs.delete(P(h)), 1n)),
    (e["gdi32.dll!GetDeviceCaps"] = (_h, idx) => {
      const i = S(idx);
      return BigInt(i === 88 || i === 90 ? 96 : i === 8 ? 1920 : i === 10 ? 1080 : i === 12 ? 32 : i === 116 ? 60 : 0);
    }),
    (e["gdi32.dll!GetStockObject"] = (i) => BigInt(STOCK.get(S(i)) ?? STOCK_FONT)),
    (e["gdi32.dll!GetObjectA"] = (h, cb, p) => {
      const o = objs.get(P(h)),
        ptr = P(p),
        n = S(cb);
      if (!o) return 0n;
      if (o.kind === "font") {
        if (!ptr) return 60n;
        const dv = H.dv(),
          u = H.u8();
        (u.fill(0, ptr, ptr + Math.min(n, 60)),
          dv.setInt32(ptr, o.height, !0),
          dv.setInt32(ptr + 16, o.weight, !0),
          (u[ptr + 20] = o.italic ? 1 : 0));
        for (let i = 0; i < Math.min(31, o.face.length); i++) u[ptr + 28 + i] = o.face.charCodeAt(i);
        return BigInt(Math.min(n, 60));
      }
      if (o.kind === "bmp") {
        if (!ptr) return 32n;
        const dv = H.dv();
        return (
          H.u8().fill(0, ptr, ptr + 32),
          dv.setInt32(ptr + 4, o.w, !0),
          dv.setInt32(ptr + 8, o.h, !0),
          dv.setInt32(ptr + 12, o.w * 4, !0),
          dv.setUint16(ptr + 16, 1, !0),
          dv.setUint16(ptr + 18, 32, !0),
          32n
        );
      }
      return 0n;
    }),
    (e["gdi32.dll!GetObjectW"] = e["gdi32.dll!GetObjectA"]));
  const fontFrom = (p, wide) => {
    const dv = H.dv(),
      face = wide ? wstr(p + 28, -1).slice(0, 32) : astr(p + 28, 32);
    return {
      kind: "font",
      height: dv.getInt32(p, !0) || -12,
      weight: dv.getInt32(p + 16, !0) || 400,
      italic: !!H.u8()[p + 20],
      face: face || "Arial",
    };
  };
  ((e["gdi32.dll!CreateFontIndirectA"] = (p) => BigInt(add(fontFrom(P(p), !1)))),
    (e["gdi32.dll!CreateFontIndirectW"] = (p) => BigInt(add(fontFrom(P(p), !0)))));
  const loadedFonts = new Set();
  ((e["gdi32.dll!AddFontResourceW"] = (p) => {
    const path = wstr(P(p), -1),
      name = path
        .split(/[\\/]/)
        .pop()
        .replace(/\.(ttf|otf)$/i, "");
    if (loadedFonts.has(name)) return 1n;
    loadedFonts.add(name);
    try {
      const FF = globalThis.FontFace,
        fonts = globalThis.fonts ?? globalThis.self?.fonts,
        data = H.readFile(path);
      if (FF && fonts && data) {
        const ff = new FF(name, data);
        (fonts.add(ff), ff.load().catch(() => {}));
      }
    } catch (err) {
      H.log(`[gdi] font ${name}: ${err.message}`);
    }
    return 1n;
  }),
    (e["gdi32.dll!AddFontResourceExW"] = e["gdi32.dll!AddFontResourceW"]),
    (e["gdi32.dll!RemoveFontResourceW"] = () => 1n),
    (e["gdi32.dll!RemoveFontResourceExW"] = () => 1n),
    (e["gdi32.dll!SelectObject"] = (hdc, ho) => {
      const dc = dcOf(hdc),
        h = P(ho),
        o = objs.get(h);
      if (!dc || !o) return 0n;
      if (o.kind === "font") {
        const old = dc.font;
        return ((dc.font = h), BigInt(old));
      }
      if (o.kind === "bmp") {
        const old = dc.bmp;
        return ((dc.bmp = h), BigInt(old || 24575));
      }
      return BigInt(h);
    }),
    (e["gdi32.dll!SetBkMode"] = (hdc, m) => {
      const dc = dcOf(hdc);
      if (!dc) return 0n;
      const o = dc.bkMode;
      return ((dc.bkMode = S(m)), BigInt(o));
    }),
    (e["gdi32.dll!SetTextColor"] = (hdc, c) => {
      const dc = dcOf(hdc);
      if (!dc) return 0n;
      const o = dc.color;
      return ((dc.color = P(c) & 16777215), BigInt(o));
    }),
    (e["gdi32.dll!SetBkColor"] = (hdc, c) => {
      const dc = dcOf(hdc);
      if (!dc) return 0n;
      const o = dc.bk;
      return ((dc.bk = P(c) & 16777215), BigInt(o));
    }),
    (e["gdi32.dll!SetTextAlign"] = () => 0n));
  const newBmp = (w, h) =>
    BigInt(
      add({
        kind: "bmp",
        w: Math.max(1, w),
        h: Math.max(1, h),
        px: new Uint8ClampedArray(Math.max(1, w) * Math.max(1, h) * 4),
      }),
    );
  ((e["gdi32.dll!CreateBitmap"] = (w, h) => newBmp(S(w), S(h))),
    (e["gdi32.dll!CreateCompatibleBitmap"] = (_dc, w, h) => newBmp(S(w), S(h))),
    (e["gdi32.dll!DeleteObject"] = (h) => {
      const k = P(h);
      return ([...STOCK.values()].includes(k) || objs.delete(k), 1n);
    }),
    (e["gdi32.dll!GetTextExtentPoint32W"] = (hdc, s, n, sz) => {
      const dc = dcOf(hdc);
      if (!dc) return 0n;
      const m = measure(fontOf(dc), wstr(P(s), S(n))),
        dv = H.dv();
      return (dv.setInt32(P(sz), m.w, !0), dv.setInt32(P(sz) + 4, m.lh, !0), 1n);
    }),
    (e["user32.dll!DrawTextW"] = (hdc, s, n, r) => drawText(hdc, s, n, r, H.stackArg(4))));
  const drawText = (hdc, s, n, r, fmt) => {
    const dc = dcOf(hdc);
    if (!dc) return 0n;
    const f = fontOf(dc),
      F = S(fmt),
      rp = P(r),
      dv = H.dv(),
      text = wstr(P(s), S(n)).replace(/&(.)/g, F & 2048 ? "&$1" : "$1"),
      L = dv.getInt32(rp, !0),
      T = dv.getInt32(rp + 4, !0),
      R = dv.getInt32(rp + 8, !0),
      B = dv.getInt32(rp + 12, !0),
      lay = layout(f, text, R - L, F);
    globalThis.process?.env?.GDW_GDILOG &&
      H.log(
        `[gdi] DrawText ${F & 1024 ? "measure" : "draw"} "${text.slice(0, 60)}" font=${f.face} ${f.height} rect=${R - L}x${B - T} -> ${lay.w}x${lay.lines.length * lay.lh}`,
      );
    const height = lay.lines.length * lay.lh;
    if (F & 1024) return (dv.setInt32(rp + 8, L + lay.w, !0), dv.setInt32(rp + 12, T + height, !0), BigInt(height));
    const bo = objs.get(dc.bmp);
    if (!bo || bo.kind !== "bmp" || !OC) return BigInt(height);
    const cv = new OC(bo.w, bo.h),
      cx = cv.getContext("2d");
    ((cx.font = css(f).css), (cx.fillStyle = "#fff"), (cx.textBaseline = "alphabetic"));
    let y = T + ((F & 36) === 36 ? Math.round((B - T - height) / 2) : (F & 40) === 40 ? B - T - height : 0);
    for (const line of lay.lines) {
      const w = measure(f, line).w,
        x = F & 1 ? L + Math.round((R - L - w) / 2) : F & 2 ? R - w : L;
      (cx.fillText(line, x, y + lay.asc), (y += lay.lh));
    }
    const img = cx.getImageData(0, 0, bo.w, bo.h).data,
      cr = dc.color & 255,
      cg = (dc.color >> 8) & 255,
      cb = (dc.color >> 16) & 255;
    for (let i = 0; i < img.length; i += 4) {
      const a = img[i + 3];
      if (!a) continue;
      const k = a / 255,
        px = bo.px;
      ((px[i] = Math.max(px[i], cb * k)),
        (px[i + 1] = Math.max(px[i + 1], cg * k)),
        (px[i + 2] = Math.max(px[i + 2], cr * k)));
    }
    return BigInt(height);
  };
  ((e["user32.dll!DrawTextA"] = (hdc, s, n, r) => {
    const fmt = H.stackArg(4),
      t = S(n) < 0 ? astr(P(s), 65536) : astr(P(s), S(n)),
      p = H.alloc(t.length * 2 + 2),
      dv = H.dv();
    for (let i = 0; i < t.length; i++) dv.setUint16(p + i * 2, t.charCodeAt(i), !0);
    return (dv.setUint16(p + t.length * 2, 0, !0), drawText(hdc, BigInt(p), BigInt(t.length), r, fmt));
  }),
    (e["user32.dll!FillRect"] = (hdc, r, br) => {
      const dc = dcOf(hdc),
        bo = dc && objs.get(dc.bmp),
        b = objs.get(P(br));
      if (!bo || bo.kind !== "bmp") return 1n;
      const dv = H.dv(),
        rp = P(r),
        col = b && b.kind === "brush" ? b.color : 0,
        L = Math.max(0, dv.getInt32(rp, !0)),
        T = Math.max(0, dv.getInt32(rp + 4, !0)),
        R = Math.min(bo.w, dv.getInt32(rp + 8, !0)),
        B = Math.min(bo.h, dv.getInt32(rp + 12, !0));
      for (let y = T; y < B; y++)
        for (let x = L; x < R; x++) {
          const i = (y * bo.w + x) * 4;
          ((bo.px[i] = (col >> 16) & 255), (bo.px[i + 1] = (col >> 8) & 255), (bo.px[i + 2] = col & 255));
        }
      return 1n;
    }),
    (e["gdi32.dll!GetDIBits"] = (_hdc, hbm, start, lines) => {
      const bits = H.stackArg(4),
        bi = H.stackArg(5),
        bo = objs.get(P(hbm));
      if (!bo || bo.kind !== "bmp") return 0n;
      const dv = H.dv(),
        bip = P(bi),
        bp = P(bits);
      if (!bp)
        return (
          dv.setUint32(bip, 40, !0),
          dv.setInt32(bip + 4, bo.w, !0),
          dv.setInt32(bip + 8, bo.h, !0),
          dv.setUint16(bip + 12, 1, !0),
          dv.setUint16(bip + 14, 32, !0),
          dv.setUint32(bip + 16, 0, !0),
          dv.setUint32(bip + 20, bo.w * bo.h * 4, !0),
          1n
        );
      const topDown = dv.getInt32(bip + 8, !0) < 0,
        u = H.u8(),
        s0 = S(start),
        n = Math.min(S(lines), bo.h - s0);
      for (let k = 0; k < n; k++) {
        const row = s0 + k,
          srcY = topDown ? row : bo.h - 1 - row;
        u.set(bo.px.subarray(srcY * bo.w * 4, (srcY + 1) * bo.w * 4), bp + k * bo.w * 4);
      }
      return BigInt(Math.max(0, n));
    }));
  let clipOpen = !1,
    pending = null;
  const G = globalThis;
  ((e["user32.dll!OpenClipboard"] = () => ((clipOpen = !0), 1n)),
    (e["user32.dll!CloseClipboard"] = () => {
      if (((clipOpen = !1), pending !== null)) {
        G.__gdClipboard = pending;
        try {
          G.__gdClipboardOut?.(pending);
        } catch {}
        pending = null;
      }
      return 1n;
    }),
    (e["user32.dll!EmptyClipboard"] = () => ((pending = ""), 1n)),
    (e["user32.dll!IsClipboardFormatAvailable"] = (fmt) =>
      BigInt((S(fmt) === 1 || S(fmt) === 13) && G.__gdClipboard ? 1 : 0)),
    (e["user32.dll!GetClipboardData"] = (fmt) => {
      const t = G.__gdClipboard ?? "";
      if (!t) return 0n;
      const wide = S(fmt) === 13,
        p = H.alloc(t.length * (wide ? 2 : 1) + 2),
        dv = H.dv(),
        u = H.u8();
      for (let i = 0; i < t.length; i++)
        wide ? dv.setUint16(p + i * 2, t.charCodeAt(i), !0) : (u[p + i] = t.charCodeAt(i) & 255);
      return (wide ? dv.setUint16(p + t.length * 2, 0, !0) : (u[p + t.length] = 0), clipMem.set(p, !0), BigInt(p));
    }));
  const clipMem = new Map();
  ((e["user32.dll!SetClipboardData"] = (fmt, h) => {
    const p = P(h);
    return p
      ? ((pending = S(fmt) === 13 ? wstr(p, -1) : astr(p, 1 << 20)),
        clipOpen || e["user32.dll!CloseClipboard"](),
        BigInt(p))
      : 0n;
  }),
    (e["vcruntime140.dll!__intrinsic_setjmp"] = () => 0n),
    (e["vcruntime140.dll!_setjmp"] = () => 0n),
    (e["vcruntime140.dll!longjmp"] = () => {
      throw new Error("longjmp: image/data decode error inside a library (corrupt file?)");
    }));
  const SC = { 27: 1, 8: 14, 9: 15, 13: 28, 32: 57, 16: 42, 17: 29, 18: 56, 37: 75, 38: 72, 39: 77, 40: 80 };
  ("QWERTYUIOP".split("").forEach((c, i) => (SC[c.charCodeAt(0)] = 16 + i)),
    "ASDFGHJKL".split("").forEach((c, i) => (SC[c.charCodeAt(0)] = 30 + i)),
    "ZXCVBNM".split("").forEach((c, i) => (SC[c.charCodeAt(0)] = 44 + i)),
    "1234567890".split("").forEach((c, i) => (SC[c.charCodeAt(0)] = 2 + i)));
  const VK_OF_SC = {};
  for (const [vk, sc] of Object.entries(SC)) VK_OF_SC[sc] = Number(vk);
  ((e["user32.dll!GetKeyboardLayout"] = () => 0x04090409n),
    (e["user32.dll!MapVirtualKeyExA"] = (code, type) => {
      const c = S(code),
        t = S(type);
      return t === 0 || t === 4
        ? BigInt(SC[c] ?? 0)
        : t === 1 || t === 3
          ? BigInt(VK_OF_SC[c] ?? 0)
          : t === 2
            ? BigInt((c >= 65 && c <= 90) || (c >= 48 && c <= 57) ? c : c === 32 ? 32 : 0)
            : 0n;
    }),
    (e["user32.dll!MapVirtualKeyExW"] = e["user32.dll!MapVirtualKeyExA"]),
    (e["user32.dll!ToUnicodeEx"] = (vk, _sc, ks, buf) => {
      const n = H.stackArg(4),
        v = S(vk),
        u = H.u8(),
        shift = !!(u[P(ks) + 16] & 128);
      let ch = v >= 65 && v <= 90 ? (shift ? v : v + 32) : v >= 48 && v <= 57 && !shift ? v : v === 32 ? 32 : 0;
      return !ch || S(n) < 1 ? 0n : (H.dv().setUint16(P(buf), ch, !0), 1n);
    }),
    (e["user32.dll!SetRect"] = (r, l, t, rr) => {
      const b = H.stackArg(4),
        dv = H.dv(),
        p = P(r);
      return (
        dv.setInt32(p, S(l), !0),
        dv.setInt32(p + 4, S(t), !0),
        dv.setInt32(p + 8, S(rr), !0),
        dv.setInt32(p + 12, S(b), !0),
        1n
      );
    }),
    (e["user32.dll!GetMessageTime"] = () => BigInt(Math.floor(performance.now()) >>> 0)),
    (e["user32.dll!GetAncestor"] = (h) => BigInt(P(h))),
    (e["user32.dll!SetWindowTextA"] = (_h, s) => {
      try {
        G.__gdSetTitle?.(astr(P(s)));
      } catch {}
      return 1n;
    }),
    (e["user32.dll!GetWindowTextA"] = (_h, s, n) => {
      const t = "Geometry Dash",
        p = P(s),
        u = H.u8(),
        m = Math.min(t.length, S(n) - 1);
      for (let i = 0; i < m; i++) u[p + i] = t.charCodeAt(i);
      return (m >= 0 && (u[p + m] = 0), BigInt(Math.max(0, m)));
    }),
    (e["user32.dll!MessageBoxA"] = (_h, txt, cap) => (H.log(`[messagebox] ${astr(P(cap))}: ${astr(P(txt), 2e3)}`), 1n)),
    (e["user32.dll!MessageBoxW"] = (_h, txt, cap) => (
      H.log(`[messagebox] ${wstr(P(cap), -1)}: ${wstr(P(txt), -1)}`),
      1n
    )),
    (e["user32.dll!DestroyIcon"] = () => 1n),
    (e["user32.dll!SetProcessDPIAware"] = () => 1n));
}
