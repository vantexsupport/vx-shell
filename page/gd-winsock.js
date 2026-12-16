const MAXS = 64,
  RING = 262144,
  CTLW = 528,
  HBASE = 655360,
  E = {
    WOULDBLOCK: 10035,
    INVAL: 10022,
    NOTSOCK: 10038,
    ISCONN: 10056,
    NOTCONN: 10057,
    CONNREFUSED: 10061,
    CONNRESET: 10054,
    TIMEDOUT: 10060,
    AFNOSUPPORT: 10047,
    MSGSIZE: 10040,
    HOSTNOTFOUND: 11001,
    NOBUFS: 10055,
  };
export function installWinsock(sh, so, { log = () => {}, bridge = null, inThread = () => !1, yieldFor = null } = {}) {
  const WS = "ws2_32.dll!",
    sab = new SharedArrayBuffer(16779328),
    ctl = new Int32Array(sab, 0, 528),
    ring = new Uint8Array(sab, 528 * 4),
    socks = new Array(64).fill(null),
    B = (i) => 16 + i * 8;
  let worker = null,
    bridgeUrl = null;
  const dv = () => so.dv,
    u8 = () => so.u8,
    fail = (e, r = -1n) => ((so.lastError = e), r);
  let bridgeLoad = null;
  const loadBridge = () => {
    bridgeLoad ||
      (bridgeLoad = fetch(
        String(globalThis.__gdRelay || "https://gd-relay.gdport.workers.dev").replace(/\/+$/, "") + "/relays",
      )
        .then((r) => r.json())
        .then((l) => {
          const t = l.find((u) => /trycloudflare\.com$/.test(u));
          t && (bridgeUrl = t.replace(/^http/, "ws") + "/sock");
        })
        .catch(() => {}));
  };
  bridge || setTimeout(loadBridge, 0);
  const resolveBridge = () => bridgeUrl || (bridge ? (bridgeUrl = bridge) : (loadBridge(), bridgeUrl));
  try {
    ((worker = new Worker(new URL("./gd-netsock.js", import.meta.url), { type: "module" })),
      worker.postMessage({ op: "init", sab, ring: 262144, maxs: 64 }));
  } catch (e) {
    log(`[sock] net worker unavailable: ${(e && e.message) || e}`);
  }
  const parked = new Map(),
    canPark = () => !!yieldFor && inThread() && !!so.threadApi?.resumable?.(),
    park = (key, ms) => {
      const now = performance.now();
      let end = parked.get(key);
      if ((end === void 0 && parked.set(key, (end = ms < 0 ? 1 / 0 : now + ms)), now >= end))
        return (parked.delete(key), !1);
      return (yieldFor(Math.min(end - now, 100), key), !0);
    };
  const ready = () => Atomics.load(ctl, 1) === 1,
    ipName = new Map(),
    sockOf = (h) => {
      const v = Number(BigInt.asUintN(64, BigInt(h))) - 655360,
        i = v / 4;
      return v >= 0 && Number.isInteger(i) && i < 64 ? socks[i] : null;
    },
    state = (s) => Atomics.load(ctl, B(s.i)),
    avail = (s) => ((Atomics.load(ctl, B(s.i) + 2) >>> 0) - (Atomics.load(ctl, B(s.i) + 3) >>> 0)) >>> 0,
    peek = (s, n, off = 0) => {
      const tail = Atomics.load(ctl, B(s.i) + 3) >>> 0,
        out = new Uint8Array(n);
      for (let k = 0; k < n; k++) out[k] = ring[s.i * 262144 + ((tail + off + k) % 262144)];
      return out;
    },
    consume = (s, n) => Atomics.store(ctl, B(s.i) + 3, ((Atomics.load(ctl, B(s.i) + 3) >>> 0) + n) | 0),
    readable = (s) => avail(s) > 0 || state(s) >= 3,
    writable = (s) => s.udp || state(s) === 2,
    failed = (s) => state(s) === 4,
    note = (s) => {
      try {
        postMessage({ type: "log", lines: ["[sock] " + s] });
      } catch {}
    },
    waitUntil = (cond, ms, what = "wait") => {
      (ms < 0 || ms >= 200) &&
        note(
          `${what} up to ${ms < 0 ? "forever" : ms + " ms"}${inThread() ? " (thread)" : ""}: ${socks
            .filter(Boolean)
            .map((s) => `${s.i}:${state(s)}/${avail(s)}`)
            .join(" ")}`,
        );
      const end = performance.now() + (ms < 0 ? 3e4 : ms);
      for (;;) {
        const seq = Atomics.load(ctl, 0);
        if (cond()) return !0;
        const left = end - performance.now();
        if (left <= 0 || !ready()) return !1;
        Atomics.wait(ctl, 0, seq, left);
      }
    },
    readAddr = (p) => {
      const d = dv(),
        fam = d.getUint16(p, !0),
        port = d.getUint16(p + 2, !1);
      return fam === 2
        ? { fam: 4, port, bytes: u8().slice(p + 4, p + 8) }
        : fam === 23
          ? { fam: 6, port, bytes: u8().slice(p + 8, p + 24) }
          : null;
    },
    addrStr = (a) =>
      a.fam === 4
        ? [...a.bytes].join(".")
        : [...Array(8)].map((_, k) => ((a.bytes[k * 2] << 8) | a.bytes[k * 2 + 1]).toString(16)).join(":"),
    writeAddr = (p, plen, a) => {
      const d = dv(),
        need = a.fam === 4 ? 16 : 28;
      if (plen) {
        const cap = d.getInt32(plen, !0);
        if ((d.setInt32(plen, need, !0), cap < need)) return;
      }
      (u8().fill(0, p, p + need),
        d.setUint16(p, a.fam === 4 ? 2 : 23, !0),
        d.setUint16(p + 2, a.port, !1),
        u8().set(a.bytes, p + (a.fam === 4 ? 4 : 8)));
    },
    create = (af, type) => {
      const i = socks.indexOf(null);
      if (i < 0) return fail(E.NOBUFS, 0xffffffffffffffffn);
      const fam = Number(af) | 0,
        ty = Number(type) | 0;
      if (fam !== 2 && fam !== 23) return fail(E.AFNOSUPPORT, 0xffffffffffffffffn);
      for (let k = 0; k < 8; k++) Atomics.store(ctl, B(i) + k, 0);
      return (
        (socks[i] = {
          i,
          fam: fam === 2 ? 4 : 6,
          udp: ty === 2,
          nb: !1,
          peer: null,
          opened: !1,
          port: 49152 + i,
          err: 0,
        }),
        BigInt(655360 + i * 4)
      );
    },
    open = (s, peer) => {
      const b = resolveBridge();
      if (!worker || !b) return !1;
      (bridgeLogged || ((bridgeLogged = !0), log(`[sock] bridge ${b}`)), Atomics.store(ctl, B(s.i), 1));
      const ip = addrStr(peer);
      return (
        log(`[sock] ${s.udp ? "udp" : "tcp"} socket ${s.i} -> ${ipName.get(ip) ?? ip}:${peer.port}`),
        worker.postMessage(
          s.udp
            ? { op: "open", i: s.i, proto: "udp", bridge: b }
            : { op: "open", i: s.i, proto: "tcp", host: ipName.get(ip) ?? ip, port: peer.port, bridge: b },
        ),
        (s.opened = !0),
        !0
      );
    };
  let bridgeLogged = !1;
  const sendRaw = (s, bytes) => worker?.postMessage({ op: "send", i: s.i, data: bytes }, [bytes.buffer]),
    RESOLVER = { fam: 4, port: 53, bytes: new Uint8Array([1, 1, 1, 1]) },
    PUBLIC_DNS = new Set(["8.8.8.8", "8.8.4.4", "1.1.1.1", "1.0.0.1"]),
    dnsOut = (s, peer) =>
      peer.port !== 53 || (peer.fam === 4 && PUBLIC_DNS.has(peer.bytes.join(".")))
        ? peer
        : ((s.dnsAlias = peer), RESOLVER),
    dnsIn = (s, from) =>
      s.dnsAlias && from.port === 53 && from.fam === 4 && from.bytes.join(".") === "1.1.1.1" ? s.dnsAlias : from,
    udpFrame = (peer, payload) => {
      const h = new Uint8Array(3 + peer.bytes.length + payload.length);
      return (
        (h[0] = peer.fam),
        (h[1] = peer.port >> 8),
        (h[2] = peer.port & 255),
        h.set(peer.bytes, 3),
        h.set(payload, 3 + peer.bytes.length),
        h
      );
    },
    nextDatagram = (s) => {
      if (avail(s) < 2) return null;
      const hdr = peek(s, 2),
        len = hdr[0] | (hdr[1] << 8);
      if (avail(s) < 2 + len) return null;
      const rec = peek(s, len, 2);
      consume(s, 2 + len);
      const fam = rec[0],
        alen = fam === 4 ? 4 : 16;
      return {
        from: { fam, port: (rec[1] << 8) | rec[2], bytes: rec.slice(3, 3 + alen) },
        payload: rec.subarray(3 + alen),
      };
    };
  ((sh[WS + "#23"] = (af, type) => create(af, type)),
    (sh[WS + "WSASocketW"] = (af, type) => create(af, type)),
    (sh[WS + "WSASocketA"] = sh[WS + "WSASocketW"]),
    (sh[WS + "#3"] = (h) => {
      const s = sockOf(h);
      return s
        ? (s.opened && worker && worker.postMessage({ op: "close", i: s.i }), (socks[s.i] = null), 0n)
        : fail(E.NOTSOCK);
    }),
    (sh[WS + "#10"] = (h, cmd, argp) => {
      const s = sockOf(h);
      if (!s) return fail(E.NOTSOCK);
      const c = Number(cmd) >>> 0,
        p = Number(argp);
      return c === 2147772030
        ? ((s.nb = dv().getUint32(p, !0) !== 0), 0n)
        : (c === 1074030207 && dv().setUint32(p, s.udp ? Math.max(0, avail(s) - 2) : avail(s), !0), 0n);
    }),
    (sh[WS + "#4"] = (h, name) => {
      const s = sockOf(h);
      if (!s) return fail(E.NOTSOCK);
      const ck = "con:" + s.i,
        settle = () => (
          state(s) === 1 && park(ck, 2e4),
          parked.delete(ck),
          (s.cw = 0),
          state(s) === 2 ? 0n : state(s) === 1 ? fail(E.TIMEDOUT) : fail(Atomics.load(ctl, B(s.i) + 1) || E.CONNREFUSED)
        );
      if (s.cw) return settle();
      const peer = readAddr(Number(name));
      return peer
        ? s.udp
          ? ((s.peer = peer), !s.opened && !open(s, peer) ? fail(E.CONNREFUSED) : 0n)
          : s.opened
            ? fail(state(s) === 2 ? E.ISCONN : 10037)
            : ((s.peer = peer),
              open(s, peer)
                ? s.nb
                  ? fail(E.WOULDBLOCK)
                  : canPark()
                    ? ((s.cw = 1), settle())
                    : waitUntil(() => state(s) !== 1, 2e4, "connect")
                    ? state(s) === 2
                      ? 0n
                      : fail(Atomics.load(ctl, B(s.i) + 1) || E.CONNREFUSED)
                    : fail(E.TIMEDOUT)
                : fail(E.CONNREFUSED))
        : fail(E.AFNOSUPPORT);
    }));
  const doSend = (s, buf, len) => {
      if (s.udp)
        return s.peer
          ? (sendRaw(s, udpFrame(dnsOut(s, s.peer), u8().slice(buf, buf + len))), BigInt(len))
          : fail(E.NOTCONN);
      const st = state(s);
      return st === 1
        ? fail(E.WOULDBLOCK)
        : st !== 2
          ? fail(st === 0 ? E.NOTCONN : E.CONNRESET)
          : (sendRaw(s, u8().slice(buf, buf + len)), BigInt(len));
    },
    doRecv = (s, buf, len, from, fromlen) => {
      const rk = "rcv:" + s.i;
      if (
        (!s.nb &&
          !readable(s) &&
          (canPark() && !s.udp
            ? park(rk, s.rcvto || -1)
            : waitUntil(() => readable(s), inThread() ? 16 : s.rcvto || 5e3, "recv")),
        parked.delete(rk),
        !s.nb && !s.udp && s.rcvto && !readable(s) && state(s) === 2)
      )
        return fail(E.TIMEDOUT);
      if (s.udp) {
        const dg = nextDatagram(s);
        if (!dg) return fail(E.WOULDBLOCK);
        const n2 = Math.min(len, dg.payload.length);
        return (
          u8().set(dg.payload.subarray(0, n2), buf),
          from && writeAddr(from, fromlen, dnsIn(s, dg.from)),
          n2 < dg.payload.length ? fail(E.MSGSIZE) : BigInt(n2)
        );
      }
      const a = avail(s);
      if (!a) {
        const st = state(s);
        return st === 3 ? 0n : fail(st === 4 ? E.CONNRESET : st === 0 ? E.NOTCONN : E.WOULDBLOCK);
      }
      const n = Math.min(a, len);
      return (u8().set(peek(s, n), buf), consume(s, n), BigInt(n));
    };
  ((sh[WS + "#19"] = (h, buf, len) => {
    const s = sockOf(h);
    return s ? doSend(s, Number(buf), Number(len) >>> 0) : fail(E.NOTSOCK);
  }),
    (sh[WS + "#16"] = (h, buf, len) => {
      const s = sockOf(h);
      return s ? doRecv(s, Number(buf), Number(len) >>> 0, 0, 0) : fail(E.NOTSOCK);
    }),
    (sh[WS + "#20"] = (h, buf, len, flags) => {
      const s = sockOf(h),
        to = Number(so.stackArg(4)) >>> 0;
      if (!s) return fail(E.NOTSOCK);
      if (!s.udp || !to) return doSend(s, Number(buf), Number(len) >>> 0);
      const peer = readAddr(Number(to));
      if (!peer) return fail(E.AFNOSUPPORT);
      if (!s.opened && !open(s, peer)) return fail(E.CONNREFUSED);
      const n = Number(len) >>> 0;
      return (sendRaw(s, udpFrame(dnsOut(s, peer), u8().slice(Number(buf), Number(buf) + n))), BigInt(n));
    }),
    (sh[WS + "#17"] = (h, buf, len, flags) => {
      const s = sockOf(h);
      return s
        ? doRecv(s, Number(buf), Number(len) >>> 0, Number(so.stackArg(4)) >>> 0, Number(so.stackArg(5)) >>> 0)
        : fail(E.NOTSOCK);
    }),
    (sh[WS + "#2"] = (h, name) => {
      const s = sockOf(h);
      if (!s) return fail(E.NOTSOCK);
      const a = readAddr(Number(name));
      return (a?.port && (s.port = a.port), 0n);
    }),
    (sh[WS + "#13"] = () => fail(E.INVAL)),
    (sh[WS + "#1"] = () => fail(E.INVAL, 0xffffffffffffffffn)),
    (sh[WS + "#22"] = () => 0n),
    (sh[WS + "#21"] = (h, level, opt, val) => {
      const s = sockOf(h),
        p = Number(val) >>> 0;
      return (
        s &&
          p &&
          (Number(level) & 65535) === 65535 &&
          Number(opt) >>> 0 === 4102 &&
          (s.rcvto = dv().getUint32(p, !0)),
        0n
      );
    }),
    (sh[WS + "#7"] = (h, level, opt, val) => {
      const s = sockOf(h);
      if (!s) return fail(E.NOTSOCK);
      const d = dv(),
        p = Number(val) >>> 0,
        lp = Number(so.stackArg(4)) >>> 0,
        cap = lp ? d.getInt32(lp, !0) : 4;
      return (Number(level) & 65535) === 65535 && Number(opt) >>> 0 === 4103
        ? (d.setInt32(p, failed(s) ? Atomics.load(ctl, B(s.i) + 1) || E.CONNREFUSED : 0, !0),
          lp && d.setInt32(lp, 4, !0),
          0n)
        : (u8().fill(0, p, p + Math.max(0, Math.min(cap, 16))), 0n);
    }),
    (sh[WS + "#6"] = (h, name, plen) => {
      const s = sockOf(h);
      return s
        ? (writeAddr(Number(name), Number(plen), {
            fam: s.fam,
            port: s.port,
            bytes: new Uint8Array(s.fam === 4 ? 4 : 16),
          }),
          0n)
        : fail(E.NOTSOCK);
    }),
    (sh[WS + "#5"] = (h, name, plen) => {
      const s = sockOf(h);
      return s ? (s.peer ? (writeAddr(Number(name), Number(plen), s.peer), 0n) : fail(E.NOTCONN)) : fail(E.NOTSOCK);
    }));
  const fdSet = (p) => {
      if (!p) return null;
      const d = dv(),
        n = Math.min(64, d.getUint32(p, !0)),
        out = [];
      for (let k = 0; k < n; k++) out.push(d.getBigUint64(p + 8 + k * 8, !0));
      return out;
    },
    fdWrite = (p, list) => {
      if (!p) return;
      const d = dv();
      (d.setUint32(p, list.length, !0), list.forEach((h, k) => d.setBigUint64(p + 8 + k * 8, h, !0)));
    };
  ((sh[WS + "#18"] = (nfds, rp, wp, ep) => {
    const r = fdSet(Number(rp) >>> 0),
      w = fdSet(Number(wp) >>> 0),
      x = fdSet(Number(ep) >>> 0),
      t = Number(so.stackArg(4)) >>> 0,
      ms = t ? Math.max(0, dv().getInt32(t, !0) * 1e3 + Math.floor(dv().getInt32(t + 4, !0) / 1e3)) : -1,
      sk = `sel:${rp}:${wp}:${ep}:${t}`,
      scan = () => {
        const rr = (r ?? []).filter((h) => {
            const s = sockOf(h);
            return s && readable(s);
          }),
          ww = (w ?? []).filter((h) => {
            const s = sockOf(h);
            return s && writable(s);
          }),
          xx = (x ?? []).filter((h) => {
            const s = sockOf(h);
            return s && failed(s);
          });
        return [rr, ww, xx];
      };
    let res = scan();
    return (
      !res[0].length &&
        !res[1].length &&
        !res[2].length &&
        ms !== 0 &&
        (canPark()
          ? park(sk, ms)
          : waitUntil(() => ((res = scan()), res[0].length + res[1].length + res[2].length > 0), ms, "select")),
      parked.delete(sk),
      fdWrite(Number(rp) >>> 0, res[0]),
      fdWrite(Number(wp) >>> 0, res[1]),
      fdWrite(Number(ep) >>> 0, res[2]),
      BigInt(res[0].length + res[1].length + res[2].length)
    );
  }),
    (sh[WS + "#151"] = (h, p) => ((fdSet(Number(p)) ?? []).some((x) => x === BigInt.asUintN(64, BigInt(h))) ? 1n : 0n)),
    (sh[WS + "WSAPoll"] = (fds, n, timeout) => {
      const d = dv(),
        base = Number(fds),
        cnt = Number(n) >>> 0,
        ms = Number(BigInt.asIntN(32, BigInt(timeout))),
        scan = () => {
          let ready3 = 0;
          for (let k = 0; k < cnt; k++) {
            const p = base + k * 16,
              s = sockOf(d.getBigUint64(p, !0)),
              ev = d.getInt16(p + 8, !0);
            let re = 0;
            (s
              ? (ev & 768 && readable(s) && (re |= ev & 256 ? 256 : 512),
                ev & 16 && writable(s) && (re |= 16),
                failed(s) && (re |= 1),
                state(s) === 3 && (re |= 2))
              : (re = 4),
              d.setInt16(p + 10, re, !0),
              re && ready3++);
          }
          return ready3;
        };
      const pk = `poll:${base}:${cnt}`;
      let ready2 = scan();
      return (
        !ready2 &&
          ms !== 0 &&
          (canPark() ? park(pk, ms) : waitUntil(() => (ready2 = scan()) > 0, inThread() ? 0 : ms, "WSAPoll")),
        parked.delete(pk),
        BigInt(ready2)
      );
    }),
    (sh[WS + "WSAIoctl"] = (h, code, inb, inlen, outb, outlen, pret) => {
      if (!sockOf(h)) return fail(E.NOTSOCK);
      if (Number(code) >>> 0 === 1207959586 && Number(so.stackArg(4))) {
        dv().setBigUint64(Number(so.stackArg(4)), BigInt.asUintN(64, BigInt(h)), !0);
        const r = Number(so.stackArg(6));
        return (r && dv().setUint32(r, 8, !0), 0n);
      }
      return fail(E.INVAL);
    }));
  const sw16 = (v) => ((v & 255) << 8) | ((v >> 8) & 255),
    sw32 = (v) => (((v & 255) << 24) | ((v & 65280) << 8) | ((v >>> 8) & 65280) | (v >>> 24)) >>> 0;
  ((sh[WS + "#9"] = (v) => BigInt(sw16(Number(v) & 65535))),
    (sh[WS + "#15"] = sh[WS + "#9"]),
    (sh[WS + "#8"] = (v) => BigInt(sw32(Number(v) >>> 0))),
    (sh[WS + "#14"] = sh[WS + "#8"]),
    (sh[WS + "#11"] = (p) => {
      let s = "",
        m = u8();
      for (let k = Number(p); m[k] && s.length < 64; k++) s += String.fromCharCode(m[k]);
      const parts = s.split(".");
      return parts.length !== 4 || parts.some((x) => !/^\d+$/.test(x) || +x > 255)
        ? 0xffffffffn
        : BigInt(((+parts[3] << 24) | (+parts[2] << 16) | (+parts[1] << 8) | +parts[0]) >>> 0);
    }));
  let ntoa = 0;
  ((sh[WS + "#12"] = (v) => {
    const n = Number(v) >>> 0,
      s = `${n & 255}.${(n >> 8) & 255}.${(n >> 16) & 255}.${n >>> 24}`;
    ntoa ||= Number(so.alloc(32));
    const m = u8();
    for (let k = 0; k < s.length; k++) m[ntoa + k] = s.charCodeAt(k);
    return ((m[ntoa + s.length] = 0), BigInt(ntoa));
  }),
    (sh[WS + "#55"] = () => fail(11004, 0n)),
    (sh[WS + "#56"] = () => fail(11004, 0n)),
    (sh[WS + "#57"] = (p, n) => {
      const s = "gdweb",
        m = u8();
      if (Number(n) <= s.length) return fail(10014);
      for (let k = 0; k < s.length; k++) m[Number(p) + k] = s.charCodeAt(k);
      return ((m[Number(p) + s.length] = 0), 0n);
    }));
  const doh = (name, type) => {
      note(`DNS ${type} ${name}`);
      try {
        const x = new XMLHttpRequest();
        return (
          x.open("GET", `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, !1),
          x.setRequestHeader("Accept", "application/dns-json"),
          x.send(),
          (JSON.parse(x.responseText).Answer ?? []).filter((a) => a.type === (type === "A" ? 1 : 28)).map((a) => a.data)
        );
      } catch {
        return [];
      }
    },
    lookup = (name, fam) => {
      if (/^\d+\.\d+\.\d+\.\d+$/.test(name)) return [{ fam: 4, ip: name }];
      const out = [];
      if (fam !== 23) for (const ip of doh(name, "A")) out.push({ fam: 4, ip });
      if (fam !== 2 && !out.length) for (const ip of doh(name, "AAAA")) out.push({ fam: 6, ip });
      for (const r of out) ipName.set(r.fam === 4 ? r.ip : addrStr({ fam: 6, bytes: ipBytes(r) }), name);
      return out;
    },
    ipBytes = (r) =>
      r.fam === 4
        ? Uint8Array.from(r.ip.split(".").map(Number))
        : (() => {
            const [h, t = ""] = r.ip.split("::"),
              hs = h ? h.split(":") : [],
              ts = t ? t.split(":") : [],
              w = [...hs, ...Array(8 - hs.length - ts.length).fill("0"), ...ts].map((x) => parseInt(x, 16)),
              b = new Uint8Array(16);
            return (
              w.forEach((v, k) => {
                ((b[k * 2] = v >> 8), (b[k * 2 + 1] = v & 255));
              }),
              b
            );
          })(),
    readW = (p) => {
      let s = "";
      const d = dv();
      for (let k = 0; k < 512; k++) {
        const c = d.getUint16(p + k * 2, !0);
        if (!c) break;
        s += String.fromCharCode(c);
      }
      return s;
    },
    readA = (p) => {
      let s = "";
      const m = u8();
      for (let k = p; m[k] && s.length < 512; k++) s += String.fromCharCode(m[k]);
      return s;
    },
    buildChain = (recs, hints, ex, port) => {
      const d = dv(),
        socktype = hints ? d.getInt32(hints + 8, !0) : 0,
        proto = hints ? d.getInt32(hints + 12, !0) : 0;
      let first = 0,
        prev = 0;
      for (const r of recs) {
        const size = ex ? 72 : 48,
          ai = Number(so.alloc(size)),
          sa = Number(so.alloc(28));
        (u8().fill(0, ai, ai + size),
          writeAddr(sa, 0, { fam: r.fam, port, bytes: ipBytes(r) }),
          d.setInt32(ai + 4, r.fam === 4 ? 2 : 23, !0),
          d.setInt32(ai + 8, socktype, !0),
          d.setInt32(ai + 12, proto, !0),
          d.setBigUint64(ai + 16, BigInt(r.fam === 4 ? 16 : 28), !0),
          d.setBigUint64(ai + 32, BigInt(sa), !0),
          prev ? d.setBigUint64(prev + (ex ? 64 : 40), BigInt(ai), !0) : (first = ai),
          (prev = ai));
      }
      return first;
    },
    gai = (ex, wide) => (node, service, hints, res) => {
      const name = wide ? readW(Number(node)) : readA(Number(node)),
        svc = service ? (wide ? readW(Number(service)) : readA(Number(service))) : "",
        fam = hints ? dv().getInt32(Number(hints) + 4, !0) : 0,
        recs = lookup(name, fam);
      return recs.length
        ? (dv().setBigUint64(Number(res), BigInt(buildChain(recs, Number(hints), ex, Number(svc) || 0)), !0), 0n)
        : (log(`[sock] DNS ${name}: not found`), BigInt(E.HOSTNOTFOUND));
    };
  ((sh[WS + "GetAddrInfoExW"] = (name, svc, ns, nsid) => gai(!0, !0)(name, svc, so.stackArg(4), so.stackArg(5))),
    (sh[WS + "GetAddrInfoW"] = gai(!1, !0)),
    (sh[WS + "getaddrinfo"] = gai(!1, !1)));
  for (const k of ["FreeAddrInfoExW", "FreeAddrInfoW", "freeaddrinfo"]) sh[WS + k] = () => 0n;
  ((sh["iphlpapi.dll!GetAdaptersAddresses"] = () => 232n), (sh["iphlpapi.dll!GetAdaptersInfo"] = () => 232n));
  let hostent = 0;
  ((sh[WS + "#52"] = (np) => {
    const name = readA(Number(np)),
      recs = lookup(name, 2).filter((r) => r.fam === 4);
    if (!recs.length) return fail(E.HOSTNOTFOUND, 0n);
    hostent ||= Number(so.alloc(488));
    const d = dv(),
      list = hostent + 32,
      addrs = list + 136,
      nm = addrs + 64,
      n = Math.min(recs.length, 16);
    u8().fill(0, hostent, hostent + 32 + 136 + 64 + 256);
    for (let k = 0; k < Math.min(name.length, 255); k++) u8()[nm + k] = name.charCodeAt(k) & 255;
    (d.setBigUint64(hostent, BigInt(nm), !0),
      d.setBigUint64(hostent + 8, BigInt(list + 128), !0),
      d.setInt16(hostent + 16, 2, !0),
      d.setInt16(hostent + 18, 4, !0),
      d.setBigUint64(hostent + 24, BigInt(list), !0));
    for (let k = 0; k < n; k++)
      (u8().set(ipBytes(recs[k]), addrs + k * 4), d.setBigUint64(list + k * 8, BigInt(addrs + k * 4), !0));
    return BigInt(hostent);
  }),
    (sh[WS + "#51"] = () => fail(11004, 0n)),
    (sh[WS + "inet_ntop"] = (af, src, buf, size) => {
      const fam = Number(af) | 0;
      if (fam !== 2 && fam !== 23) return fail(E.AFNOSUPPORT, 0n);
      const s = addrStr({ fam: fam === 2 ? 4 : 6, bytes: u8().slice(Number(src), Number(src) + (fam === 2 ? 4 : 16)) });
      if (s.length + 1 > Number(size)) return fail(E.INVAL, 0n);
      for (let k = 0; k < s.length; k++) u8()[Number(buf) + k] = s.charCodeAt(k);
      return ((u8()[Number(buf) + s.length] = 0), BigInt(buf));
    }),
    (sh[WS + "getnameinfo"] = (sa, salen, host, hostlen) => {
      const a = readAddr(Number(sa));
      if (!a) return BigInt(E.AFNOSUPPORT);
      const serv = Number(so.stackArg(4)),
        servlen = Number(so.stackArg(5)),
        put = (p, cap, s) => {
          if (!p || !cap) return !0;
          if (s.length + 1 > cap) return !1;
          for (let k = 0; k < s.length; k++) u8()[p + k] = s.charCodeAt(k);
          return ((u8()[p + s.length] = 0), !0);
        };
      return !put(Number(host), Number(hostlen), addrStr(a)) || !put(serv, servlen, String(a.port)) ? 10055n : 0n;
    }),
    (sh[WS + "WSAAddressToStringW"] = (sa, salen, info, buf, plen) => {
      const a = readAddr(Number(sa));
      if (!a) return fail(E.INVAL);
      const s = (a.fam === 6 && a.port ? `[${addrStr(a)}]` : addrStr(a)) + (a.port ? ":" + a.port : ""),
        lp = Number(so.stackArg(4)),
        cap = dv().getUint32(lp, !0);
      if ((dv().setUint32(lp, s.length + 1, !0), cap < s.length + 1)) return fail(10014);
      for (let k = 0; k < s.length; k++) dv().setUint16(Number(buf) + k * 2, s.charCodeAt(k), !0);
      return (dv().setUint16(Number(buf) + s.length * 2, 0, !0), 0n);
    }));
  const wsaIo = (send) => (h, bufs, n, pDone, pFlags) => {
    const s = sockOf(h);
    if (!s) return fail(E.NOTSOCK);
    if (Number(so.stackArg(5)) || Number(so.stackArg(6))) return fail(10045);
    let total = 0;
    for (let k = 0; k < Number(n); k++) {
      const len = dv().getUint32(Number(bufs) + k * 16, !0),
        p = Number(dv().getBigUint64(Number(bufs) + k * 16 + 8, !0));
      if (!len) continue;
      const r = send ? doSend(s, p, len) : doRecv(s, p, len, 0, 0);
      if (r < 0n || BigInt.asIntN(64, r) < 0n) {
        if (total) break;
        return r;
      }
      if (((total += Number(r)), !send && Number(r) < len)) break;
    }
    return (
      Number(pDone) && dv().setUint32(Number(pDone), total, !0),
      !send && Number(pFlags) && dv().setUint32(Number(pFlags), 0, !0),
      0n
    );
  };
  ((sh[WS + "WSARecv"] = (h, bufs, n, pDone) => wsaIo(!1)(h, bufs, n, pDone, so.stackArg(4))),
    (sh[WS + "WSASend"] = (h, bufs, n, pDone) => wsaIo(!0)(h, bufs, n, pDone, 0)),
    (sh[WS + "WSAAccept"] = () => fail(10045, 0xffffffffffffffffn)),
    (sh[WS + "WSADuplicateSocketW"] = () => fail(10045)),
    (sh["mswsock.dll!AcceptEx"] = () => fail(10045, 0n)),
    (sh["mswsock.dll!GetAcceptExSockaddrs"] = () => {}));
  const evSel = new Map(),
    netEvents = (s, sel) => {
      let ev = 0;
      const st = state(s);
      return (
        sel.mask & 1 && readable(s) && avail(s) > 0 && (ev |= 1),
        sel.mask & 16 &&
          !sel.connected &&
          (st === 2 || st === 4) &&
          ((ev |= 16),
          (sel.connected = !0),
          (sel.connErr = st === 4 ? Atomics.load(ctl, B(s.i) + 1) || E.CONNREFUSED : 0)),
        sel.mask & 2 && !sel.wrote && writable(s) && ((ev |= 2), (sel.wrote = !0)),
        sel.mask & 32 && !sel.closed && st >= 3 && avail(s) === 0 && ((ev |= 32), (sel.closed = !0)),
        ev
      );
    };
  return (
    (sh[WS + "WSAEventSelect"] = (h, ev, mask) => {
      const s = sockOf(h);
      return s
        ? !Number(ev) && !Number(mask)
          ? (evSel.delete(s.i), 0n)
          : (evSel.set(s.i, {
              ev: Number(ev) >>> 0,
              mask: Number(mask) | 0,
              connected: s.opened && state(s) === 2,
              wrote: !1,
              closed: !1,
              pending: 0,
            }),
            (s.nb = !0),
            0n)
        : fail(E.NOTSOCK);
    }),
    (sh[WS + "WSAEnumNetworkEvents"] = (h, ev, out) => {
      const s = sockOf(h),
        sel = s && evSel.get(s.i);
      if (!s) return fail(E.NOTSOCK);
      const d = dv(),
        p = Number(out);
      if ((u8().fill(0, p, p + 44), !sel)) return 0n;
      const e = sel.pending | netEvents(s, sel);
      return (
        (sel.pending = 0),
        d.setInt32(p, e, !0),
        e & 16 && d.setInt32(p + 4 + 16, sel.connErr ?? 0, !0),
        e & 32 && d.setInt32(p + 4 + 20, state(s) === 4 ? E.CONNRESET : 0, !0),
        0n
      );
    }),
    (sh[WS + "WSAWaitForMultipleEvents"] = (n, evs, all, ms) => {
      const list = [];
      for (let k2 = 0; k2 < Number(n); k2++) list.push(Number(dv().getBigUint64(Number(evs) + k2 * 8, !0)) >>> 0);
      const scan = () => {
        for (const [i, sel] of evSel) {
          const s = socks[i];
          if (!s) continue;
          const k2 = list.indexOf(sel.ev);
          if (k2 < 0) continue;
          const e = netEvents(s, sel);
          if (e) return ((sel.pending |= e), k2);
        }
        return -1;
      };
      let k = scan();
      const t = Number(ms) >>> 0;
      return (
        k < 0 &&
          t !== 0 &&
          waitUntil(
            () => (k = scan()) >= 0,
            inThread() ? 0 : t === 4294967295 ? 5e3 : Math.min(t, 5e3),
            "WSAWaitForMultipleEvents",
          ),
        k >= 0 ? BigInt(k) : 258n
      );
    }),
    {
      readiness: (h) => {
        const s = sockOf(h);
        return s ? { readable: readable(s), writable: writable(s), failed: failed(s), closed: state(s) === 3 } : null;
      },
      waitEvent: (ms) => {
        if (!ready()) return;
        const seq = Atomics.load(ctl, 0);
        Atomics.wait(ctl, 0, seq, ms);
      },
      counters: () => [1, 2, 3, 4].map((k) => Atomics.load(ctl, k)),
      sockets: () =>
        socks
          .filter(Boolean)
          .map((s) => ({
            i: s.i,
            udp: s.udp,
            state: state(s),
            avail: avail(s),
            peer: s.peer && `${addrStr(s.peer)}:${s.peer.port}`,
          })),
    }
  );
}
