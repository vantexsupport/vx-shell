export async function zipEntry(bytes, wanted) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--)
    if (dv.getUint32(i, !0) === 101010256) {
      eocd = i;
      break;
    }
  if (eocd < 0) return null;
  const count = dv.getUint16(eocd + 10, !0);
  let p = dv.getUint32(eocd + 16, !0);
  const dec = new TextDecoder();
  for (let n = 0; n < count && p + 46 <= bytes.length; n++) {
    if (dv.getUint32(p, !0) !== 33639248) return null;
    const method = dv.getUint16(p + 10, !0),
      csize = dv.getUint32(p + 20, !0),
      nameLen = dv.getUint16(p + 28, !0),
      extraLen = dv.getUint16(p + 30, !0),
      commentLen = dv.getUint16(p + 32, !0),
      local = dv.getUint32(p + 42, !0);
    if (dec.decode(bytes.subarray(p + 46, p + 46 + nameLen)) === wanted) {
      const start = local + 30 + dv.getUint16(local + 26, !0) + dv.getUint16(local + 28, !0),
        data = bytes.slice(start, start + csize);
      if (method === 0) return data;
      if (method !== 8) return null;
      const out = await new Response(
        new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw")),
      ).arrayBuffer();
      return new Uint8Array(out);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}
export function zipNames(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--)
    if (dv.getUint32(i, !0) === 101010256) {
      eocd = i;
      break;
    }
  if (eocd < 0) return [];
  const count = dv.getUint16(eocd + 10, !0),
    dec = new TextDecoder(),
    out = [];
  let p = dv.getUint32(eocd + 16, !0);
  for (let n = 0; n < count && p + 46 <= bytes.length && dv.getUint32(p, !0) === 33639248; n++) {
    const nameLen = dv.getUint16(p + 28, !0);
    (out.push(dec.decode(bytes.subarray(p + 46, p + 46 + nameLen))),
      (p += 46 + nameLen + dv.getUint16(p + 30, !0) + dv.getUint16(p + 32, !0)));
  }
  return out;
}
export async function geodeModInfo(bytes) {
  const j = await geodeModJson(bytes);
  if (j?.id)
    return {
      id: j.id,
      version: j.version ?? "*",
      name: j.name ?? j.id,
      geode: j.geode ?? null,
      hasDll: zipNames(bytes).includes(`${j.id}.dll`),
    };
  const names = zipNames(bytes);
  if (!names.includes("mod.json")) return null;
  const dll = names.find((n) => /^[a-z0-9_-]+\.[a-z0-9_.-]+\.dll$/i.test(n)),
    id = dll ? dll.replace(/\.dll$/i, "") : null;
  return id ? { id, version: "*", name: id, hasDll: !0 } : null;
}
export async function geodeModJson(bytes) {
  try {
    const b = await zipEntry(bytes, "mod.json");
    return b ? JSON.parse(new TextDecoder().decode(b)) : null;
  } catch {
    return null;
  }
}
