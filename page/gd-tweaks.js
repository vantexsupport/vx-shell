const BASE = 1342177280;
const START_POS_LIST = 70357232;
const PL_LEVEL = 2168;
const LEVEL_TYPE = 1220;
export function createTweaks({ log }) {
  let so = null,
    exp = null,
    buf = null,
    dv = null;
  const fns = [],
    st = { startPos: !1, calls: 0 },
    mem = () => {
      const b = so.mem.buffer;
      return (b !== buf && ((buf = b), (dv = new DataView(b))), dv);
    },
    R32 = (a) => mem().getUint32(a, !0),
    W32 = (a, v) => {
      mem().setUint32(a, v >>> 0, !0);
    },
    slotOf = (va) => {
      const dir = R32(536870912 + ((va >>> 22) & 1023) * 4);
      return dir ? R32(dir + ((va >>> 2) & 1048575) * 4) : 0;
    },
    wrap = (va, fn) => {
      const hp = exp?.c_hp ? exp.c_hp() : 0,
        slot = hp ? slotOf(va) : 0;
      if (!slot || !exp.callfn_at || !so.rspGlobal) return !1;
      const at = hp + slot * 4,
        prev = R32(at),
        id = fns.push(null) - 1,
        rec = Number(so.alloc(32));
      return (
        [4, va, 0, 0, 0, 0, BASE + id, 0].forEach((v, i) => W32(rec + i * 4, v)),
        (fns[id] = (a, b, c, d, f0, f1, f2) => {
          const rsp = so.rspGlobal.value,
            args = [a, b, c, d, f0, f1, f2].map((v) => BigInt.asUintN(64, BigInt(v ?? 0)));
          return fn(args, () => {
            W32(at, prev);
            try {
              return BigInt.asUintN(64, exp.callfn_at(BigInt(va), rsp, ...args)[0]);
            } finally {
              W32(at, rec);
            }
          });
        }),
        W32(at, rec),
        !0
      );
    },
    install = () => {
      ((st.startPos = wrap(START_POS_LIST, ([pl], orig) => {
        const p = Number(BigInt.asUintN(32, pl)),
          lvl = p ? R32(p + PL_LEVEL) : 0,
          type = lvl ? R32(lvl + LEVEL_TYPE) : 2;
        if ((st.calls++, type === 2)) return orig();
        W32(lvl + LEVEL_TYPE, 2);
        try {
          return orig();
        } finally {
          W32(lvl + LEVEL_TYPE, type);
        }
      })),
        log(`[tweaks] StartPos switcher on every level: ${st.startPos ? "on" : "unavailable"}`));
    };
  return {
    st,
    onImports: (sh, s) => {
      so = s;
      const prev = sh.__jscall;
      sh.__jscall = (id, a, b, c, d, f0, f1, f2) => {
        const f = fns[Number(id) - BASE];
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
        log(`[tweaks] install failed: ${(e && e.message) || e}`);
      }
    },
  };
}
