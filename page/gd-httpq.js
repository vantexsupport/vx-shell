const A_ = (x) => globalThis.__gdAddr?.get(x) ?? x,
  X = "libextensions.dll!",
  SEND = X + "?send@CCHttpClient@extension@cocos2d@@QEAAXPEAVCCHttpRequest@23@@Z",
  SET_URL = X + "?setUrl@CCHttpRequest@extension@cocos2d@@QEAAXPEBD@Z",
  SET_DATA = X + "?setRequestData@CCHttpRequest@extension@cocos2d@@QEAAXPEBDI@Z",
  DTOR = X + "??1CCHttpRequest@extension@cocos2d@@UEAA@XZ",
  RETAIN_ = () => BigInt(A_(80407504)),
  RELEASE_ = () => BigInt(A_(80407472)),
  METHODS = ["GET", "POST", "PUT", "DELETE"];
export function installHttpQueue({ log = () => {} } = {}) {
  const reqs = new Map(),
    ready = [];
  let waiting = 0;
  const mem = (exp) => new Uint8Array(exp.m?.buffer ?? exp.memory.buffer),
    cstr = (exp, p) => {
      const u8 = mem(exp);
      let e = p;
      for (; u8[e];) e++;
      return new TextDecoder().decode(u8.slice(p, e));
    };
  return (
    (globalThis.__gdImportHooks = {
      [SET_URL]: (a, orig, exp) => {
        const req = Number(a[0]),
          p = Number(a[1]);
        return (p && ((reqs.get(req) ?? reqs.set(req, {}).get(req)).url = cstr(exp, p)), orig(...a));
      },
      [SET_DATA]: (a, orig, exp) => {
        const req = Number(a[0]),
          p = Number(a[1]),
          n = Number(a[2] & 0xffffffffn);
        return (
          ((reqs.get(req) ?? reqs.set(req, {}).get(req)).data = p && n ? mem(exp).slice(p, p + n) : null),
          orig(...a)
        );
      },
      [DTOR]: (a, orig) => (reqs.delete(Number(a[0])), orig(...a)),
      [SEND]: (a, orig, exp) => {
        const req = Number(a[1]),
          info = { ...reqs.get(req) };
        try {
          const dv = new DataView(mem(exp).buffer),
            q = (o) => Number(dv.getBigUint64(req + o, !0)),
            str = q(88) > 15 ? q(64) : req + 64,
            len = q(80);
          len > 0 && len < 8192 && (info.url = new TextDecoder().decode(mem(exp).slice(str, str + len)));
          const p = q(96),
            end = q(104);
          (p && end > p && end - p < 32 << 20 && (info.data = mem(exp).slice(p, end)),
            (info.method = METHODS[dv.getInt32(req + 56, !0)] ?? (info.data ? "POST" : "GET")));
        } catch (e) {
          log("[httpq] read request failed: " + (e?.message ?? e));
        }
        if (!globalThis.__gdPrefetch || !info?.url || !/^https?:\/\//i.test(info.url)) return orig(...a);
        (exp.callfn(RETAIN_(), a[1], 0n, 0n, 0n, 0n, 0n, 0n), waiting++);
        const headers = info.data
          ? [
              ["Content-Type", "application/x-www-form-urlencoded"],
              ["Accept", "*/*"],
            ]
          : [["Accept", "*/*"]];
        return (
          globalThis
            .__gdPrefetch({
              method: info.method ?? (info.data ? "POST" : "GET"),
              url: info.url,
              headers,
              body: info.data ?? null,
            })
            .catch(() => {})
            .finally(() => {
              (waiting--, ready.push([a[0], a[1]]));
            }),
          [0n, 0n]
        );
      },
    }),
    {
      pending: () => waiting + ready.length,
      pump: (so) => {
        for (; ready.length;) {
          const a = ready.shift();
          try {
            so.callGuest(BigInt(A_(82344336)), a[0], a[1]);
          } catch (e) {
            if (e && e.threadYield) throw e;
            log("[httpq] send failed: " + (e?.message ?? e));
          }
          try {
            so.callGuest(RELEASE_(), a[1]);
          } catch (e) {
            if (e && e.threadYield) throw e;
          }
        }
      },
    }
  );
}
