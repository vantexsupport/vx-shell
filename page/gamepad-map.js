export const XI_BUTTONS = [
  [0, 4096],
  [1, 8192],
  [2, 16384],
  [3, 32768],
  [4, 256],
  [5, 512],
  [8, 32],
  [9, 16],
  [10, 64],
  [11, 128],
  [12, 1],
  [13, 2],
  [14, 4],
  [15, 8],
];
const clampI16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767))),
  pressed = (b) => !!b && (b.pressed || b.value > 0.5);
export function toXInput(gp) {
  if (!gp || !gp.connected) return { connected: !1, buttons: 0, lt: 0, rt: 0, lx: 0, ly: 0, rx: 0, ry: 0 };
  const B = gp.buttons ?? [],
    A = gp.axes ?? [];
  let buttons = 0;
  for (const [i, bit] of XI_BUTTONS) pressed(B[i]) && (buttons |= bit);
  const trig = (b) => (b ? Math.max(0, Math.min(255, Math.round((b.value ?? (b.pressed ? 1 : 0)) * 255))) : 0);
  return {
    connected: !0,
    buttons,
    lt: trig(B[6]),
    rt: trig(B[7]),
    lx: clampI16(A[0] ?? 0),
    ly: clampI16(-(A[1] ?? 0)),
    rx: clampI16(A[2] ?? 0),
    ry: clampI16(-(A[3] ?? 0)),
  };
}
export function padsToXInput(list) {
  const slots = [];
  for (const gp of Array.from(list ?? []))
    !gp || !gp.connected || (gp.mapping && gp.mapping !== "standard") || (slots.length < 4 && slots.push(toXInput(gp)));
  for (; slots.length < 4;) slots.push(toXInput(null));
  return slots;
}
export const sameXInput = (a, b) =>
  a.connected === b.connected &&
  a.buttons === b.buttons &&
  a.lt === b.lt &&
  a.rt === b.rt &&
  a.lx === b.lx &&
  a.ly === b.ly &&
  a.rx === b.rx &&
  a.ry === b.ry;
