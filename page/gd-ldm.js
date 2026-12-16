const BASE = 1409286144;
const GD = 67108864;
const LEVEL_ID = 0x150;
const TABLES = {
  "2.2081": {
    info: 0x2f7340,
    play: 0x3a5a50,
    toggle: 0x2a0c60,
    alert: 0,
    optLevel: 0x3f0,
    has: 0x2d4,
    on: 0x2d5,
    sig: [
      [0x2f7340, "488bc448895818555657415441554156"],
      [0x3a5a50, "48895c240848896c2410565741564883"],
      [0x2a0c60, "83ea01741d83fa01752f488b89f00300"],
    ],
  },
  "2.2091": {
    info: 0x41be90,
    play: 0x503930,
    toggle: 0x3aa720,
    alert: 0x3aa9b0,
    optLevel: 0x478,
    has: 0x348,
    on: 0x349,
    sig: [
      [0x41be90, "488bc448895818555657415441554156"],
      [0x503930, "48895c240848896c2410488974242057"],
      [0x3aa720, "48895c2408574881ec90000000488bf9"],
      [0x3aa9b0, "4584c0744b534883ec20488bd9488b49"],
    ],
  },
};
export function createLdm({ log = () => {}, on = !1, off = [], post = () => {} } = {}) {
  let so = null,
    exp = null,
    buf = null,
    dv = null,
    u8 = null,
    T = null;
  const fns = [],
    hooks = [],
    offSet = new Set(off.map(Number).filter((x) => x > 0)),
    seen = new Set(),
    st = { on: !!on, ver: null, hooks: 0, applied: 0, optOut: 0, rechained: 0, calls: [0, 0, 0, 0], last: null },
    mem = () => {
      const b = so.mem.buffer;
      return (b !== buf && ((buf = b), (dv = new DataView(b)), (u8 = new Uint8Array(b))), dv);
    },
    R8 = (a) => (mem(), u8[a]),
    W8 = (a, v) => {
      (mem(), (u8[a] = v));
    },
    R32 = (a) => mem().getUint32(a, !0),
    W32 = (a, v) => {
      mem().setUint32(a, v >>> 0, !0);
    },
    lvlId = (lvl) => {
      const v = mem().getInt32(lvl + LEVEL_ID, !0);
      return v > 0 && v < 1e9 ? v : 0;
    },
    slotOf = (va) => {
      const dir = R32(536870912 + ((va >>> 22) & 1023) * 4);
      return dir ? R32(dir + ((va >>> 2) & 1048575) * 4) : 0;
    },
    sigOk = (t) =>
      t.sig.every(([rva, hex]) => {
        const at = GD + rva;
        mem();
        for (let i = 0; i < hex.length / 2; i++) if (u8[at + i] !== parseInt(hex.substr(i * 2, 2), 16)) return !1;
        return !0;
      }),
    wrap = (va, fn) => {
      const hp = exp?.c_hp ? exp.c_hp() : 0,
        slot = hp ? slotOf(va) : 0;
      if (!slot || !exp.callfn_at || !so.rspGlobal) return !1;
      const at = hp + slot * 4,
        id = fns.push(null) - 1,
        rec = Number(so.alloc(32)),
        h = { at, rec, prev: R32(at) };
      return (
        hooks.push(h),
        [4, va, 0, 0, 0, 0, BASE + id, 0].forEach((v, i) => W32(rec + i * 4, v)),
        (fns[id] = (a, b, c, d, f0, f1, f2) => {
          const rsp = so.rspGlobal.value,
            args = [a, b, c, d, f0, f1, f2].map((v) => BigInt.asUintN(64, BigInt(v ?? 0)));
          return fn(args, () => {
            W32(at, h.prev);
            try {
              return BigInt.asUintN(64, exp.callfn_at(BigInt(va), rsp, ...args)[0]);
            } finally {
              W32(at, rec);
            }
          });
        }),
        W32(at, rec),
        st.hooks++,
        !0
      );
    },
    ptr = (v) => Number(BigInt.asUintN(32, v)),
    remember = (id, isOff) => {
      if (!id) return;
      const had = offSet.has(id);
      if (isOff === had) return;
      (isOff ? (offSet.add(id), st.optOut++) : offSet.delete(id), post({ type: "ldm", id, off: isOff }));
      log(`[ldm] level ${id}: player turned low detail ${isOff ? "off, it stays off" : "back on"}`);
    },
    apply = (lvl, where) => {
      if (!lvl || !R8(lvl + T.has)) return;
      const id = lvlId(lvl),
        cur = R8(lvl + T.on);
      if (!id) return;
      if (cur) return void seen.add(id);
      if (seen.has(id)) return void remember(id, !0);
      if (!st.on || offSet.has(id)) return;
      (W8(lvl + T.on, 1), seen.add(id), st.applied++, (st.last = { id, where }));
      log(`[ldm] level ${id}: low detail on (${where})`);
    },
    afterToggle = (lvl) => {
      if (!lvl || !R8(lvl + T.has)) return;
      const id = lvlId(lvl),
        v = R8(lvl + T.on);
      id && (seen.add(id), remember(id, !v));
    },
    install = () => {
      const k = Object.keys(TABLES).find((v) => sigOk(TABLES[v]));
      if (!k) return log("[ldm] unknown game build, low detail default off");
      ((T = TABLES[k]), (st.ver = k));
      (wrap(GD + T.info, (a, orig) => {
        st.calls[0]++;
        try {
          apply(ptr(a[1]), "level page");
        } catch (e) {
          log(`[ldm] ${(e && e.message) || e}`);
        }
        return orig();
      }),
        wrap(GD + T.play, (a, orig) => {
          st.calls[1]++;
          try {
            apply(ptr(a[0]), "play");
          } catch (e) {
            log(`[ldm] ${(e && e.message) || e}`);
          }
          return orig();
        }),
        wrap(GD + T.toggle, (a, orig) => {
          st.calls[2]++;
          const r = orig();
          try {
            Number(a[1] & 0xffffffffn) === 1 && afterToggle(R32(ptr(a[0]) + T.optLevel));
          } catch (e) {
            log(`[ldm] ${(e && e.message) || e}`);
          }
          return r;
        }),
        T.alert &&
          wrap(GD + T.alert, (a, orig) => {
            st.calls[3]++;
            const r = orig();
            try {
              Number(a[2] & 0xffn) && afterToggle(R32(ptr(a[0]) + 8));
            } catch (e) {
              log(`[ldm] ${(e && e.message) || e}`);
            }
            return r;
          }),
        log(`[ldm] ${k}: low detail by default ${st.on ? "on" : "off"}, ${st.hooks} hooks, ${offSet.size} levels kept off by the player`),
        setInterval(() => {
          try {
            for (const h of hooks) {
              const cur = R32(h.at);
              cur !== h.rec && cur !== h.prev && cur && R32(cur) !== 4 && ((h.prev = cur), W32(h.at, h.rec), st.rechained++);
            }
          } catch {}
        }, 2e3));
    };
  return {
    st,
    set: (v) => {
      ((st.on = !!v), log(`[ldm] low detail by default ${st.on ? "on" : "off"}`));
    },
    onImports: (sh, s) => {
      so = s;
      const prev = sh.__jscall;
      sh.__jscall = (id, a, b, c, d, f0, f1, f2) => {
        const n = Number(id) - BASE,
          f = n >= 0 ? fns[n] : null;
        return f ? (f(a, b, c, d, f0, f1, f2) ?? 0n) : prev ? prev(id, a, b, c, d, f0, f1, f2) : 0n;
      };
    },
    preEntry: ({ exp: e } = {}) => {
      e && (exp = e);
    },
    onReady: (state) => {
      try {
        (state?.exp && (exp = state.exp), install());
      } catch (e) {
        log(`[ldm] install failed: ${(e && e.message) || e}`);
      }
    },
  };
}
