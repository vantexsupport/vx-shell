const BASE = 1476395008;
const GD = 67108864;
const TABLES = {
  "2.2081": { init: 0x3a5b00, onQuit: 0x3babb0, resetLevel: 0x3b8eb0, practice: 0x3b9e50, complete: 0x3a7a80, pct: 0x3b3950, post: 0x3b4ba0 },
  "2.2091": { init: 0x5039e0, onQuit: 0x51b0b0, resetLevel: 0x518c00, practice: 0x519ff0, complete: 0x5061b0, pct: 0x512300, post: 0x513ca0 },
};
const NAME_AT = [0x148, 0x150, 0x140, 0x158, 0x138, 0x160];
export function createStatus({ log, stat, gdver }) {
  let so = null,
    exp = null,
    buf = null,
    dv = null,
    nameAt = 0,
    attAt = 0,
    attSnap = null,
    attCand = null,
    attRounds = 0,
    frames = 0;
  const f32 = new DataView(new ArrayBuffer(4));
  stat.lvl = null;
  const T = TABLES[gdver] || TABLES["2.2081"],
    fns = [],
    hooks = [],
    st = { hooks: 0, retakes: 0, missing: [] },
    dec = new TextDecoder(),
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
    str = (at, max = 4096) => {
      const size = R32(at + 16),
        cap = R32(at + 24);
      if (R32(at + 20) || R32(at + 28) || cap < 15 || size > cap || size > max) return null;
      const p = cap === 15 ? at : R32(at);
      if (!p || (cap > 15 && R32(at + 4)) || p + size >= mem().byteLength || mem().getUint8(p + size) !== 0) return null;
      return new Uint8Array(mem().buffer, p, size);
    },
    nameOf = (lvl) => {
      const tryAt = (o) => {
        const n = str(lvl + o, 128);
        if (!n || !n.length || n.some((c) => c < 32)) return null;
        return str(lvl + o + 32, 1 << 20) && str(lvl + o + 64, 1 << 30) ? dec.decode(n.slice()) : null;
      };
      if (nameAt) return tryAt(nameAt);
      for (const o of NAME_AT) {
        const n = tryAt(o);
        if (n) return ((nameAt = o), log(`[status] level name at +0x${o.toString(16)}`), n);
      }
      return null;
    },
    idOf = (lvl) => {
      const v = mem().getInt32(lvl + nameAt - 8, !0);
      return v > 0 && v < 1e9 ? v : 0;
    },
    wrap = (rva, fn) => {
      const va = GD + rva,
        hp = exp?.c_hp ? exp.c_hp() : 0,
        slot = hp ? slotOf(va) : 0;
      if (!slot || !exp.callfn_at || !so.rspGlobal) return (st.missing.push("0x" + rva.toString(16)), !1);
      const at = hp + slot * 4,
        id = fns.push(null) - 1,
        rec = Number(so.alloc(32)),
        h = { at, rec, prev: R32(at) };
      hooks.push(h);
      return (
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
    safe = (f) => {
      try {
        f();
      } catch (e) {
        log(`[status] ${(e && e.message) || e}`);
      }
    },
    pctOf = (pl, rsp) => {
      const r = exp.callfn_at(BigInt(GD + T.pct), rsp, BigInt(pl), 0n, 0n, 0n, 0n, 0n, 0n);
      f32.setUint32(0, Number(BigInt.asUintN(32, BigInt(r[1]))), !0);
      const v = f32.getFloat32(0, !0);
      return Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v * 10) / 10)) : null;
    },
    plOf = (a) => Number(BigInt.asUintN(32, a[0])),
    findAttempts = (pl) => {
      if (attAt) return void (stat.lvl.at = R32(pl + attAt));
      const now = new Int32Array(mem().buffer.slice(pl + 256, pl + 16384));
      if (attSnap) {
        const c = [];
        for (const i of attCand ?? now.keys()) now[i] === attSnap[i] + 1 && now[i] >= 1 && now[i] < 1e6 && c.push(i);
        attCand = c;
        c.length && c.every((i) => now[i] === now[c[0]]) && ++attRounds >= 2 && ((attAt = 256 + c[0] * 4), (stat.lvl.at = now[c[0]]), log(`[status] attempt counter at +0x${attAt.toString(16)}`));
      }
      attSnap = now;
    },
    install = () => {
      wrap(T.init, (a, orig) => {
        const r = orig();
        safe(() => {
          const lvl = Number(BigInt.asUintN(32, a[1]));
          const n = lvl ? nameOf(lvl) : null;
          stat.lvl = n ? { n: n.slice(0, 64), id: idOf(lvl), at: 1, pr: 0, done: 0, k: Date.now(), p: 0, best: 0, died: null } : null;
          ((attSnap = null), (attCand = null), (attRounds = 0));
        });
        return r;
      });
      wrap(T.onQuit, (a, orig) => ((stat.lvl = null), orig()));
      wrap(T.resetLevel, (a, orig) => {
        if (stat.lvl && !stat.lvl.first) stat.lvl.first = 1;
        else if (stat.lvl) {
          (stat.lvl.at++, (stat.lvl.done = 0));
          safe(() => {
            const p = pctOf(plOf(a), so.rspGlobal.value);
            p != null && p > 0 && (stat.lvl.died = p);
          });
        }
        const r = orig();
        stat.lvl && safe(() => findAttempts(plOf(a)));
        return r;
      });
      wrap(T.practice, (a, orig) => (stat.lvl && (stat.lvl.pr = Number(a[1] & 1n)), orig()));
      wrap(T.complete, (a, orig) => (stat.lvl && ((stat.lvl.done = 1), (stat.lvl.p = 100), (stat.lvl.best = 100)), orig()));
      wrap(T.post, (a, orig) => {
        const r = orig();
        if (stat.lvl && ++frames % 10 === 0)
          safe(() => {
            const p = pctOf(plOf(a), so.rspGlobal.value);
            p != null && ((stat.lvl.p = p), stat.lvl.pr || stat.lvl.done || (stat.lvl.best = Math.max(stat.lvl.best || 0, p)));
          });
        return r;
      });
      log(`[status] level status hooks: ${st.hooks}/8${st.missing.length ? " (missing " + st.missing.join(", ") + ")" : ""}`);
      setInterval(() => {
        try {
          for (const h of hooks) {
            const cur = R32(h.at);
            if (cur !== h.rec && cur !== h.prev) ((h.prev = cur), W32(h.at, h.rec), st.retakes++ < 10 && log(`[status] re-chained a hook after another loader replaced it`));
          }
        } catch {}
      }, 2e3);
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
      safe(() => (state?.exp && (exp = state.exp), install()));
    },
  };
}
