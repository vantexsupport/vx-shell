export const EH_NONE = 0,
  EH_FH3 = 3,
  EH_FH4 = 4,
  EH_SEH = 5;
const CXX_CODE = 3765269347,
  EH_MAGIC1 = 429065504;
export function readU(r, p) {
  const b0 = r.u8(p);
  return (b0 & 1) === 0
    ? [b0 >>> 1, p + 1]
    : (b0 & 3) === 1
      ? [(b0 | (r.u8(p + 1) << 8)) >>> 2, p + 2]
      : (b0 & 7) === 3
        ? [(b0 | (r.u8(p + 1) << 8) | (r.u8(p + 2) << 16)) >>> 3, p + 3]
        : (b0 & 15) === 7
          ? [((b0 | (r.u8(p + 1) << 8) | (r.u8(p + 2) << 16) | (r.u8(p + 3) << 24)) >>> 0) >>> 4, p + 4]
          : [r.u32(p + 1), p + 5];
}
export function unwindOf(r, unw) {
  const vf = r.u8(unw),
    flags = vf >> 3,
    count = r.u8(unw + 2),
    fr = r.u8(unw + 3),
    tail = unw + 4 + ((count + 1) & -2) * 2,
    ui = {
      flags,
      prolog: r.u8(unw + 1),
      count,
      frameReg: fr & 15,
      frameOff: fr >> 4,
      codes: unw + 4,
      handler: 0,
      data: 0,
      chain: null,
    };
  return (
    flags & 4
      ? (ui.chain = { begin: r.u32(tail), end: r.u32(tail + 4), unw: r.u32(tail + 8) })
      : flags & 3 && ((ui.handler = r.u32(tail)), (ui.data = tail + 4)),
    ui
  );
}
export function unwindFrame(r, entry, ipRva, rsp, fp) {
  let cur = rsp,
    frame = rsp,
    fn = entry,
    info = entry.unw,
    handler = 0,
    data = 0,
    frameReg = 0,
    root = entry;
  for (let depth = 0; depth < 16; depth++) {
    const ui = unwindOf(r, info);
    (ui.frameReg && fp != null && (frame = fp - ui.frameOff * 16), ui.frameReg && (frameReg = ui.frameReg));
    const pro = ipRva >= fn.begin && ipRva < fn.begin + ui.prolog ? ipRva - fn.begin : 1 / 0;
    for (let i = 0; i < ui.count;) {
      const c = ui.codes + i * 2,
        off = r.u8(c),
        op = r.u8(c + 1) & 15,
        inf = r.u8(c + 1) >> 4;
      let n = 1;
      (op === 1
        ? (n = inf ? 3 : 2)
        : op === 4 || op === 6 || op === 8
          ? (n = 2)
          : (op === 5 || op === 7 || op === 9) && (n = 3),
        off <= pro &&
          (op === 0
            ? (cur += 8)
            : op === 1
              ? (cur += inf ? r.u32(c + 2) : (r.u8(c + 2) | (r.u8(c + 3) << 8)) * 8)
              : op === 2
                ? (cur += inf * 8 + 8)
                : op === 3 && (fp == null && (frame = cur), (cur = frame))),
        (i += n));
    }
    if (!ui.chain) {
      ui.flags & 3 && ((handler = ui.handler), (data = ui.data));
      break;
    }
    ((fn = ui.chain), (info = fn.unw), (root = fn));
  }
  return { entryRsp: cur, frame, handler, data, frameReg, root };
}
export function parseFH3(r, fi) {
  const magic = r.u32(fi) & 536870911,
    maxState = r.i32(fi + 4),
    uw = r.u32(fi + 8),
    nTry = r.u32(fi + 12),
    tb = r.u32(fi + 16),
    nIp = r.u32(fi + 20),
    ip = r.u32(fi + 24),
    flags = magic >= 429065506 ? r.u32(fi + 36) : 0,
    unwind = [];
  for (let i = 0; i < maxState && i < 65536; i++)
    unwind.push({ toState: r.i32(uw + i * 8), type: 3, action: r.u32(uw + i * 8 + 4), object: 0 });
  const tries = [];
  for (let i = 0; i < nTry && i < 4096; i++) {
    const e = tb + i * 20,
      n = r.u32(e + 12),
      arr = r.u32(e + 16),
      handlers = [];
    for (let j = 0; j < n && j < 256; j++) {
      const h = arr + j * 20;
      handlers.push({
        adj: r.u32(h),
        type: r.i32(h + 4),
        catchObj: r.i32(h + 8),
        handler: r.u32(h + 12),
        dispFrame: r.i32(h + 16),
        conts: [],
      });
    }
    tries.push({ tryLow: r.i32(e), tryHigh: r.i32(e + 4), catchHigh: r.i32(e + 8), handlers });
  }
  const ipmap = [];
  for (let i = 0; i < nIp && i < 262144; i++) ipmap.push([r.u32(ip + i * 8), r.i32(ip + i * 8 + 4)]);
  return { fh: 3, magic, isCatch: !1, dispFrame: 0, noexcept: !!(flags & 4), ehs: !!(flags & 1), unwind, tries, ipmap };
}
export function parseFH4(r, fi, funcStart) {
  let p = fi;
  const hdr = r.u8(p++);
  let uw = 0,
    tb = 0,
    ip = 0,
    frame = 0,
    v;
  if (
    (hdr & 4 && ([v, p] = readU(r, p)),
    hdr & 8 && ((uw = r.u32(p)), (p += 4)),
    hdr & 16 && ((tb = r.u32(p)), (p += 4)),
    hdr & 2)
  ) {
    const seg = r.u32(p);
    if (((p += 4), seg)) {
      let [n, q] = readU(r, seg);
      for (let i = 0; i < n && i < 4096; i++, q += 8)
        if (r.i32(q) === funcStart) {
          ip = r.u32(q + 4);
          break;
        }
    }
  } else ((ip = r.u32(p)), (p += 4));
  hdr & 1 && ([frame, p] = readU(r, p));
  const unwind = [];
  if (uw) {
    let [n, q] = readU(r, uw);
    const start = q,
      offs = new Map();
    for (let i = 0; i < n && i < 65536; i++) {
      const at = q;
      [v, q] = readU(r, q);
      const e = { toState: -1, type: v & 3, next: v >>> 2, action: 0, object: 0, at };
      (e.type === 1 || e.type === 2
        ? ((e.action = r.u32(q)), (q += 4), ([e.object, q] = readU(r, q)))
        : e.type === 3 && ((e.action = r.u32(q)), (q += 4)),
        offs.set(at, i),
        unwind.push(e));
    }
    for (const e of unwind) {
      const t = e.at - e.next;
      e.toState = t >= start && offs.has(t) && e.next ? offs.get(t) : -1;
    }
  }
  const tries = [];
  if (tb) {
    let [n, q] = readU(r, tb);
    for (let i = 0; i < n && i < 4096; i++) {
      const t = { tryLow: 0, tryHigh: 0, catchHigh: 0, handlers: [] };
      (([t.tryLow, q] = readU(r, q)), ([t.tryHigh, q] = readU(r, q)), ([t.catchHigh, q] = readU(r, q)));
      const arr = r.u32(q);
      q += 4;
      let [m, h] = readU(r, arr);
      for (let j = 0; j < m && j < 256; j++) {
        const hh = r.u8(h++),
          x = { adj: 0, type: 0, catchObj: 0, handler: 0, dispFrame: 0, conts: [] };
        (hh & 1 && ([x.adj, h] = readU(r, h)),
          hh & 2 && ((x.type = r.i32(h)), (h += 4)),
          hh & 4 && ([x.catchObj, h] = readU(r, h)),
          (x.handler = r.u32(h)),
          (h += 4));
        const nc = (hh >> 4) & 3;
        for (let k = 0; k < nc && k < 2; k++)
          hh & 8 ? (x.conts.push(r.u32(h)), (h += 4)) : (([v, h] = readU(r, h)), x.conts.push(funcStart + v));
        t.handlers.push(x);
      }
      tries.push(t);
    }
  }
  const ipmap = [];
  if (ip) {
    let [n, q] = readU(r, ip),
      rel = 0,
      d,
      s;
    for (let i = 0; i < n && i < 262144; i++)
      (([d, q] = readU(r, q)), ([s, q] = readU(r, q)), (rel += d), ipmap.push([funcStart + rel, s - 1]));
  }
  return {
    fh: 4,
    isCatch: !!(hdr & 1),
    dispFrame: frame,
    noexcept: !!(hdr & 64),
    ehs: !!(hdr & 32),
    unwind,
    tries,
    ipmap,
  };
}
export function parseScope(r, data) {
  const n = r.u32(data),
    out = [];
  for (let i = 0; i < n && i < 4096; i++) {
    const e = data + 4 + i * 16;
    out.push({ begin: r.u32(e), end: r.u32(e + 4), handler: r.u32(e + 8), jump: r.u32(e + 12) });
  }
  return out;
}
export function stateAt(fi, ipRva) {
  let s = -1;
  for (const [a, st] of fi.ipmap) {
    if (ipRva < a) break;
    s = st;
  }
  return s;
}
export function catchEntryOf(fi, state) {
  for (let i = fi.tries.length - 1; i >= 0; i--) {
    const t = fi.tries[i];
    if (state > t.tryHigh && state <= t.catchHigh) return t;
  }
  return null;
}
export function triesFor(fi, state, ipState) {
  const ce = catchEntryOf(fi, ipState);
  return fi.tries.filter(
    (t) => (!ce || (t.tryLow > ce.tryHigh && t.tryHigh <= ce.catchHigh)) && state >= t.tryLow && state <= t.tryHigh,
  );
}
export function createCxxEh({ log, so, getExp, getMods }) {
  const dv = () => so.dv,
    u8m = () => so.u8,
    q = (a) => Number(dv().getBigUint64(a >>> 0, !0) & 0xffffffffn),
    q64 = (a) => dv().getBigUint64(a >>> 0, !0),
    hex = (v) => "0x" + (v >>> 0).toString(16),
    cstr = (p, max = 512) => {
      if (!p) return "";
      const m = u8m();
      let s = "";
      for (let i = 0; i < max && m[p + i]; i++) s += String.fromCharCode(m[p + i]);
      return s;
    };
  let ehMods = [],
    seenRows = 0,
    mainDone = !1;
  const readTable = (ptr, baseOverride) => {
      const d = dv(),
        n = d.getUint32(ptr, !0),
        out = [];
      let p = ptr + 4;
      for (let i = 0; i < n; i++) {
        const base = baseOverride ?? d.getUint32(p, !0),
          size = d.getUint32(p + 4, !0),
          pdata = d.getUint32(p + 8, !0),
          psize = d.getUint32(p + 12, !0),
          nh = d.getUint32(p + 16, !0);
        p += 20;
        const kinds = new Map();
        for (let k = 0; k < nh; k++, p += 8) kinds.set(d.getUint32(p, !0), d.getUint32(p + 4, !0));
        const r = {
          u8: (a) => u8m()[base + a],
          u32: (a) => dv().getUint32(base + a, !0),
          i32: (a) => dv().getInt32(base + a, !0),
        };
        out.push({ base, size, pdata, n: (psize / 12) | 0, kinds, r, fi: new Map(), scopes: new Map(), name: "" });
      }
      return out;
    },
    refresh = () => {
      const exp = getExp();
      !mainDone && exp?.c_ehmods && (ehMods.push(...readTable(exp.c_ehmods())), (mainDone = !0));
      const rows = getMods();
      for (; seenRows < rows.length; seenRows++) {
        const row = rows[seenRows],
          x = row.side?.inst?.exports;
        x?.side_ehmods && ehMods.push(...readTable(x.side_ehmods(), row.base));
      }
      for (const m of ehMods) m.name || (m.name = rows.find((rw) => rw.base === m.base)?.name ?? hex(m.base));
    },
    modOf = (va) => {
      let m = ehMods.find((x) => va >= x.base && va < x.base + x.size);
      return (m || (refresh(), (m = ehMods.find((x) => va >= x.base && va < x.base + x.size))), m ?? null);
    },
    entryAt = (m, rva) => {
      const d = dv(),
        pb = m.base + m.pdata;
      let lo = 0,
        hi = m.n - 1;
      for (; lo <= hi;) {
        const mid = (lo + hi) >> 1,
          e = pb + mid * 12,
          b = d.getUint32(e, !0);
        if (rva < b) hi = mid - 1;
        else if (rva >= d.getUint32(e + 4, !0)) lo = mid + 1;
        else return { begin: b, end: d.getUint32(e + 4, !0), unw: d.getUint32(e + 8, !0) };
      }
      return null;
    },
    funcInfo = (m, kind, dataRva, funcStart) => {
      const fiRva = m.r.u32(dataRva),
        key = kind === 4 ? fiRva + ":" + funcStart : fiRva;
      let fi = m.fi.get(key);
      return (
        fi || ((fi = kind === 4 ? parseFH4(m.r, fiRva, funcStart) : parseFH3(m.r, fiRva)), m.fi.set(key, fi)),
        fi
      );
    },
    fpOf = (rsp) => {
      const exp = getExp();
      if (!exp?.c_ehfp) return null;
      const t = exp.c_ehfp(),
        i = (rsp >>> 3) & 4095,
        d = dv();
      return Number(d.getBigUint64(t + i * 16, !0)) === rsp
        ? Number(d.getBigUint64(t + i * 16 + 8, !0) & 0xffffffffn)
        : null;
    },
    active = [];
  let processing = 0,
    curSlot = 0;
  const slot = () => (
      curSlot ||
        ((curSlot = Number(so.alloc(16))), dv().setBigUint64(curSlot, 0n, !0), dv().setBigUint64(curSlot + 8, 0n, !0)),
      curSlot
    ),
    setCurrent = (ex) => {
      (dv().setBigUint64(slot(), BigInt(ex ? ex.rec : 0), !0),
        dv().setBigUint64(slot() + 8, BigInt(ex ? ex.ctx : 0), !0));
    },
    newRecord = (obj, ti, tib, code = 3765269347, flags = 1, params = null) => {
      const rec = Number(so.alloc(152)),
        ctx = Number(so.alloc(1232)),
        d = dv();
      (u8m().fill(0, rec, rec + 152),
        u8m().fill(0, ctx, ctx + 1232),
        d.setUint32(rec, code >>> 0, !0),
        d.setUint32(rec + 4, flags >>> 0, !0));
      const ps = params ?? [BigInt(429065504), BigInt(obj), BigInt(ti), BigInt(tib)];
      return (
        d.setUint32(rec + 24, ps.length, !0),
        ps.forEach((v, i) => d.setBigUint64(rec + 32 + i * 8, BigInt.asUintN(64, BigInt(v)), !0)),
        { obj, ti, tib, rec, ctx, code }
      );
    },
    freeRecord = (ex) => {
      ex.freed || ((ex.freed = !0), so.releaseBlock?.(ex.rec), so.releaseBlock?.(ex.ctx));
    },
    gRsp = () => Number(BigInt.asUintN(32, BigInt(so.rspGlobal.value))),
    callAt = (kind, extra, fp, ...args) => {
      const rec = { kind, boundary: (gRsp() - 48) >>> 0, ...extra };
      active.push(rec);
      try {
        return so.callGuest(BigInt(fp >>> 0), ...args.map((a) => BigInt.asUintN(64, BigInt(a))));
      } finally {
        const i = active.lastIndexOf(rec);
        i >= 0 && active.splice(i, 1);
      }
    },
    throwInfo = (ex) => {
      if (ex.tinfo) return ex.tinfo;
      const d = dv(),
        ti = ex.ti,
        b = ex.tib,
        cta = b + d.getInt32(ti + 12, !0),
        n = d.getInt32(cta, !0),
        cts = [];
      for (let i = 0; i < n && i < 256; i++) {
        const ct = b + d.getInt32(cta + 4 + i * 4, !0);
        cts.push({
          props: d.getUint32(ct, !0),
          td: b + d.getInt32(ct + 4, !0),
          mdisp: d.getInt32(ct + 8, !0),
          pdisp: d.getInt32(ct + 12, !0),
          vdisp: d.getInt32(ct + 16, !0),
          size: d.getInt32(ct + 20, !0),
          copy: d.getInt32(ct + 24, !0) ? b + d.getInt32(ct + 24, !0) : 0,
        });
      }
      const unwind = d.getInt32(ti + 4, !0);
      return (ex.tinfo = { attr: d.getUint32(ti, !0), unwind: unwind ? b + unwind : 0, cts });
    },
    typeName = (ex) => {
      try {
        return cstr(throwInfo(ex).cts[0].td + 16);
      } catch {
        return "?";
      }
    },
    what = (ex) => {
      try {
        if (!ex.obj || !throwInfo(ex).cts.some((c) => cstr(c.td + 16) === ".?AVexception@std@@")) return "";
        const w = q(ex.obj + 8);
        return w ? cstr(w, 300) : "";
      } catch {
        return "";
      }
    },
    adjust = (p, ct) => {
      let r = (p + ct.mdisp) >>> 0;
      return (ct.pdisp >= 0 && (r = (r + dv().getInt32((q(p + ct.pdisp) + ct.vdisp) >>> 0, !0) + ct.pdisp) >>> 0), r);
    },
    typeMatch = (m, h, ct, ex) => {
      const htd = h.type ? m.base + h.type : 0;
      if (!htd || !u8m()[htd + 16] || (h.adj & 128 && ct.props & 16)) return !0;
      if (htd !== ct.td && cstr(htd + 16) !== cstr(ct.td + 16)) return !1;
      const a = throwInfo(ex).attr;
      return (
        (!(ct.props & 2) || h.adj & 8) && (!(a & 1) || h.adj & 1) && (!(a & 4) || h.adj & 4) && (!(a & 2) || h.adj & 2)
      );
    },
    destroyObject = (ex) => {
      if (
        ex.destroyed ||
        ex.code !== 3765269347 ||
        !ex.ti ||
        active.some((a) => a.kind === "catch" && a.ex !== ex && a.ex.obj === ex.obj)
      )
        return;
      ex.destroyed = !0;
      const fn = throwInfo(ex).unwind;
      fn && ex.obj && callAt("dtor", {}, fn, ex.obj);
    },
    frameAt = (slotAddr, over) => {
      const ip = q(slotAddr),
        rsp = (slotAddr + 8) >>> 0,
        m = modOf(ip),
        f = { ip, rsp, slot: slotAddr, m, over, kind: 0, entry: null };
      if (!m) return ((f.next = rsp), (f.frame = rsp), f);
      const rva = ip - m.base,
        e = entryAt(m, rva);
      if (!e) return ((f.next = rsp), (f.frame = rsp), f);
      const fp = fpOf(rsp),
        u = unwindFrame(m.r, e, rva, rsp, fp);
      if (
        ((f.entry = e),
        (f.frame = u.frame >>> 0),
        (f.next = (u.entryRsp + 8) >>> 0),
        (f.entrySlot = u.entryRsp >>> 0),
        u.handler)
      ) {
        const kind = m.kinds.get(u.handler) ?? 0;
        if (((f.kind = kind), kind === 3 || kind === 4)) {
          if (
            ((f.fi = funcInfo(m, kind, u.data, e.begin)),
            (f.ipState = stateAt(f.fi, rva)),
            (f.est = f.frame),
            f.fi.fh === 4 && f.fi.isCatch)
          )
            f.est = q(f.frame + f.fi.dispFrame);
          else if (f.fi.fh === 3) {
            const ce = catchEntryOf(f.fi, f.ipState),
              h = ce?.handlers.find((x) => x.handler === e.begin);
            (h && (f.est = q(f.frame + h.dispFrame)), (f.inCatch = !!ce), (f.catchEntry = ce));
          }
        } else if (kind === 5) {
          let sc = m.scopes.get(u.data);
          (sc || ((sc = parseScope(m.r, u.data)), m.scopes.set(u.data, sc)), (f.scopes = sc));
        }
      }
      return f;
    },
    sehRecords = (f) => f.scopes.filter((s) => f.ip - f.m.base >= s.begin && f.ip - f.m.base < s.end),
    terminate = (ex, why) => {
      const site = ex.site
          ? (() => {
              const sm = modOf(ex.site);
              return sm ? `${sm.name}+0x${(ex.site - sm.base).toString(16)}` : hex(ex.site);
            })()
          : "?",
        w = what(ex);
      log(`[geode] C++ throw ${typeName(ex)}${w ? ": " + w : ""} from ${site}: ${why} -> std::terminate`);
      const err = new Error(`GUEST C++ EXCEPTION ${typeName(ex)}${w ? ": " + w : ""} (${why})`);
      throw ((err.guestCall = "_CxxThrowException"), err);
    },
    search = (ex, startSlot) => {
      const frames = [];
      let s = startSlot,
        over = null;
      for (let n = 0; n < 8192 && !(!s || s >= 4294967280); n++) {
        if (!q(s)) {
          const ac = active.findLast((a) => a.boundary === s);
          if (!ac) break;
          (ac.kind !== "catch" &&
            terminate(ex, `exception escaped a ${ac.kind === "unwind" ? "destructor during unwinding" : ac.kind}`),
            frames.push({ cross: ac }),
            (s = ac.parentSlot),
            (over = { search: ac.catchHigh, unwind: ac.tryLow }));
          continue;
        }
        const f = frameAt(s, over);
        if (((over = null), frames.push(f), f.kind === 3 || f.kind === 4)) {
          if (ex.code === 3765269347 && ex.ti) {
            const st = f.over ? f.over.search : f.ipState;
            for (const t of triesFor(f.fi, st, f.ipState))
              for (const h of t.handlers) {
                const ct = throwInfo(ex).cts.find((c) => typeMatch(f.m, h, c, ex));
                if (ct) return { frames, target: f, t, h, ct };
              }
          }
          const inCatch = f.fi.fh === 4 ? f.fi.isCatch : !!f.inCatch;
          f.fi.noexcept && !inCatch && terminate(ex, "noexcept function");
        } else if (f.kind === 5)
          for (const sc of sehRecords(f)) {
            if (!sc.jump) continue;
            let v = 1;
            if (sc.handler !== 1) {
              const ptrs = Number(so.alloc(16));
              (dv().setBigUint64(ptrs, BigInt(ex.rec), !0), dv().setBigUint64(ptrs + 8, BigInt(ex.ctx), !0));
              try {
                v = Number(BigInt.asIntN(32, BigInt(callAt("filter", {}, f.m.base + sc.handler, ptrs, f.frame))));
              } finally {
                so.releaseBlock?.(ptrs);
              }
            }
            if (v > 0) return { frames, target: f, seh: sc };
          }
        const ns = f.entry ? f.entrySlot : f.rsp;
        if (ns <= s) break;
        s = ns;
      }
      return { frames, target: null };
    },
    unwindTo = (f, from, to) => {
      const fi = f.fi;
      let cur = from;
      processing++;
      try {
        for (; cur > to && cur >= 0 && cur < fi.unwind.length;) {
          const u = fi.unwind[cur],
            next = u.toState;
          if (u.type && u.action) {
            const fn = f.m.base + u.action;
            u.type === 3
              ? callAt("unwind", {}, fn, fn, f.est, 259)
              : callAt("unwind", {}, fn, u.type === 1 ? (f.est + u.object) >>> 0 : q(f.est + u.object), f.est, 259);
          }
          if (next >= cur) break;
          cur = next;
        }
      } finally {
        processing--;
      }
    },
    frameUnwind = (f) => {
      if (f.kind === 3 || f.kind === 4) {
        const from = f.over ? f.over.unwind : f.ipState,
          to = f.fi.fh === 3 && f.catchEntry ? f.catchEntry.tryHigh : -1;
        unwindTo(f, from, to);
      } else if (f.kind === 5) {
        for (const sc of sehRecords(f))
          if (!sc.jump) {
            processing++;
            try {
              callAt("unwind", {}, f.m.base + sc.handler, 1, f.frame);
            } finally {
              processing--;
            }
          }
      }
    },
    leaveCatch = (ac, ex) => {
      const i = active.indexOf(ac);
      (i >= 0 && active.splice(i),
        ac.ex !== ex && !(ac.ex.obj && ac.ex.obj === ex.obj) ? destroyObject(ac.ex) : (ac.ex.handedOn = !0),
        ac.ex.handedOn || freeRecord(ac.ex));
    },
    buildCatchObject = (target, h, ct, ex) => {
      if (!h.type || !u8m()[target.m.base + h.type + 16] || !h.catchObj) return;
      const buf = (target.est + h.catchObj) >>> 0,
        d = dv();
      if (h.adj & 8) {
        d.setBigUint64(buf, BigInt(adjust(ex.obj, ct)), !0);
        return;
      }
      if (ct.props & 1) {
        (u8m().copyWithin(buf, ex.obj, ex.obj + ct.size),
          ct.size === 8 && q64(buf) && d.setBigUint64(buf, BigInt(adjust(q(buf), ct)), !0));
        return;
      }
      const src = adjust(ex.obj, ct);
      if (!ct.copy) {
        u8m().copyWithin(buf, src, src + ct.size);
        return;
      }
      callAt("copy", {}, ct.copy, buf, src, ct.props & 4 ? 1 : 0);
    },
    transfer = (rsp, cont, rax) => {
      const exp = getExp(),
        ex = new WebAssembly.Exception(so.ehTag, [
          exp.c_eharg(BigInt(rsp), BigInt(cont), BigInt.asUintN(64, BigInt(rax))),
        ]);
      throw ((ex.guestUnwind = !0), ex);
    },
    recent = [];
  let thrown = 0;
  const raise = (ex) => {
      ex.site = q(gRsp());
      const found = search(ex, gRsp());
      found.target || terminate(ex, "no handler");
      const { frames, target } = found;
      (thrown++,
        recent.push({
          type: typeName(ex),
          what: what(ex),
          site: ex.site,
          catcher: target.ip,
          frames: frames.length,
          seh: !!found.seh,
        }),
        recent.length > 64 && recent.shift(),
        found.h && buildCatchObject(target, found.h, found.ct, ex));
      for (const f of frames) {
        if (f === target) break;
        f.cross ? leaveCatch(f.cross, ex) : frameUnwind(f);
      }
      if (found.seh) {
        ex.code === 3765269347 && destroyObject(ex);
        for (const sc of sehRecords(target)) {
          if (sc === found.seh) break;
          if (!sc.jump) {
            processing++;
            try {
              callAt("unwind", {}, target.m.base + sc.handler, 1, target.frame);
            } finally {
              processing--;
            }
          }
        }
        (freeRecord(ex), transfer(target.rsp, target.m.base + found.seh.jump, ex.code));
      }
      const { t, h } = found;
      unwindTo(target, target.over ? target.over.unwind : target.ipState, t.tryLow);
      const prev = active.findLast((a) => a.kind === "catch")?.ex ?? null,
        funclet = target.m.base + h.handler;
      setCurrent(ex);
      let rax;
      const ac = { ex, parentSlot: target.slot, catchHigh: t.catchHigh, tryLow: t.tryLow };
      try {
        rax = Number(BigInt.asUintN(32, callAt("catch", ac, funclet, funclet, target.est, 256)));
      } finally {
        setCurrent(prev);
      }
      let cont = rax;
      (target.fi.fh === 4 && rax < 2 && h.conts.length > rax && (cont = target.m.base + h.conts[rax]),
        destroyObject(ex),
        freeRecord(ex),
        transfer(target.rsp, cont, cont));
    },
    throwCxx = (obj, ti) => {
      const o = Number(obj) >>> 0,
        t = Number(ti) >>> 0;
      let ex;
      if (t) {
        const m = modOf(t);
        ex = newRecord(o, t, m ? m.base : 0);
      } else {
        const ac = active.findLast((a) => a.kind === "catch");
        if (!ac) {
          log("[geode] C++ rethrow with no active exception -> std::terminate");
          const err = new Error("GUEST C++ rethrow without an active exception");
          throw ((err.guestCall = "_CxxThrowException"), err);
        }
        ((ex = ac.ex), (ex.destroyed = !1));
      }
      raise(ex);
    };
  return {
    lookupFunctionEntry: (pc, imageBase) => {
      const a = Number(pc) >>> 0,
        m = a ? modOf(a) : null;
      if (!m || !m.pdata || !m.n) return 0n;
      const d = dv(),
        pb = m.base + m.pdata,
        rva = a - m.base;
      let lo = 0,
        hi = m.n - 1;
      for (; lo <= hi; ) {
        const mid = (lo + hi) >> 1,
          e = pb + mid * 12;
        if (rva < d.getUint32(e, !0)) hi = mid - 1;
        else if (rva >= d.getUint32(e + 4, !0)) lo = mid + 1;
        else return (imageBase && d.setBigUint64(Number(imageBase) >>> 0, BigInt(m.base), !0), BigInt(e));
      }
      return 0n;
    },
    shims: {
      "vcruntime140.dll!_CxxThrowException": (obj, ti) => throwCxx(obj, ti),
      "vcruntime140.dll!__current_exception": () => BigInt(slot()),
      "vcruntime140.dll!__current_exception_context": () => BigInt(slot() + 8),
      "vcruntime140.dll!__uncaught_exceptions": () => BigInt(processing),
      "vcruntime140.dll!__uncaught_exception": () => (processing ? 1n : 0n),
      "vcruntime140.dll!__AdjustPointer": (p, pmd) => {
        const d = dv(),
          a = Number(pmd) >>> 0;
        return BigInt(
          adjust(Number(p) >>> 0, {
            mdisp: d.getInt32(a, !0),
            pdisp: d.getInt32(a + 4, !0),
            vdisp: d.getInt32(a + 8, !0),
          }),
        );
      },
    },
    raiseException: (code, flags, nargs, args) => {
      const c = Number(code) >>> 0,
        n = Math.min(15, Number(nargs) >>> 0),
        a = Number(args) >>> 0;
      if (c !== 3765269347 || n < 3 || !a) return !1;
      const ps = Array.from({ length: n }, (_, i) => q64(a + i * 8));
      if (Number(ps[0]) !== 429065504 && Number(ps[0]) !== 429065505 && Number(ps[0]) !== 429065506) return !1;
      const ti = Number(ps[2] & 0xffffffffn);
      if (!ti) return (throwCxx(0n, 0n), !0);
      const ex = newRecord(
        Number(ps[1] & 0xffffffffn),
        ti,
        Number(ps[3] ?? 0n) || modOf(ti)?.base || 0,
        c,
        Number(flags) >>> 0,
        ps,
      );
      return (raise(ex), !0);
    },
    debug: {
      active,
      recent,
      count: () => thrown,
      throwHere: (ti, obj = 0) => throwCxx(obj, ti),
      mods: () => (refresh(), ehMods),
      frameAt,
      search,
    },
  };
}
