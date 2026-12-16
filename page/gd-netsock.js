let ctl, data, RING;
const socks = new Map(),
  B = (i) => 16 + i * 8,
  bump = () => {
    (Atomics.add(ctl, 0, 1), Atomics.notify(ctl, 0));
  },
  write = (i, bytes) => {
    const head = Atomics.load(ctl, B(i) + 2) >>> 0,
      tail = Atomics.load(ctl, B(i) + 3) >>> 0;
    if (RING - ((head - tail) >>> 0) < bytes.length) return !1;
    const base = i * RING,
      at = head % RING,
      first = Math.min(bytes.length, RING - at);
    return (
      data.set(bytes.subarray(0, first), base + at),
      first < bytes.length && data.set(bytes.subarray(first), base),
      Atomics.store(ctl, B(i) + 2, (head + bytes.length) | 0),
      !0
    );
  },
  flush = (i, s) => {
    let n = 0;
    for (; s.pend.length && write(i, s.pend[0]);) (s.pend.shift(), n++);
    return n;
  };
onmessage = (e) => {
  const m = e.data;
  if (m.op === "init") {
    ((RING = m.ring),
      (ctl = new Int32Array(m.sab, 0, 16 + m.maxs * 8)),
      (data = new Uint8Array(m.sab, (16 + m.maxs * 8) * 4)),
      setInterval(() => {
        let n = 0;
        for (const [i, s2] of socks) n += flush(i, s2);
        n && bump();
      }, 4),
      Atomics.store(ctl, 1, 1),
      bump());
    return;
  }
  if (m.op === "open") {
    Atomics.add(ctl, 2, 1);
    const q = m.proto === "tcp" ? `?t=tcp&h=${encodeURIComponent(m.host)}&p=${m.port}` : "?t=udp";
    let ws;
    try {
      ws = new WebSocket(m.bridge + q);
    } catch {
      (Atomics.store(ctl, B(m.i) + 1, 10061), Atomics.store(ctl, B(m.i), 4), bump());
      return;
    }
    ws.binaryType = "arraybuffer";
    const s2 = { ws, pend: [], out: [], udp: m.proto === "udp" };
    (socks.set(m.i, s2),
      (ws.onopen = () => {
        (Atomics.add(ctl, 3, 1), Atomics.store(ctl, B(m.i), 2));
        for (const d of s2.out.splice(0)) ws.send(d);
        bump();
      }),
      (ws.onmessage = (ev) => {
        const b = new Uint8Array(ev.data);
        if (s2.udp) {
          const r = new Uint8Array(b.length + 2);
          ((r[0] = b.length & 255), (r[1] = b.length >> 8), r.set(b, 2), s2.pend.push(r));
        } else s2.pend.push(b);
        (flush(m.i, s2), bump());
      }),
      (ws.onclose = () => {
        (Atomics.add(ctl, 4, 1),
          socks.get(m.i) === s2 &&
            (Atomics.load(ctl, B(m.i)) === 1
              ? (Atomics.store(ctl, B(m.i) + 1, 10061), Atomics.store(ctl, B(m.i), 4))
              : Atomics.store(ctl, B(m.i), 3),
            bump()));
      }),
      (ws.onerror = () => {}));
    return;
  }
  const s = socks.get(m.i);
  if (s) {
    if (m.op === "send") s.ws.readyState === 1 ? s.ws.send(m.data) : s.ws.readyState === 0 && s.out.push(m.data);
    else if (m.op === "close") {
      socks.delete(m.i);
      try {
        s.ws.close();
      } catch {}
    }
  }
};
