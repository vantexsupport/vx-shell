export function isCModule(exp) {
  return typeof exp?.c_rsp_addr == "function";
}
export function adaptExports(raw) {
  if (!isCModule(raw)) return raw;
  const mem = raw.memory,
    cell = (addr) => {
      let v = new BigUint64Array(mem.buffer, addr, 1);
      const view = () => (v.length ? v : (v = new BigUint64Array(mem.buffer, addr, 1)));
      return {
        get value() {
          return view()[0];
        },
        set value(x) {
          view()[0] = BigInt.asUintN(64, BigInt(x));
        },
      };
    },
    out = {};
  for (const k of Object.keys(raw)) out[k] = raw[k];
  return ((out.m = mem), (out.g_rsp = cell(raw.c_rsp_addr() >>> 0)), (out.g_tls = cell(raw.c_tls_addr() >>> 0)), out);
}
export function tokenImportNames(module, exp) {
  if (!isCModule(exp))
    return WebAssembly.Module.imports(module)
      .filter((i) => i.kind === "function")
      .map((i) => i.name);
  const p = exp.c_impnames() >>> 0,
    n = exp.c_impnames_len() >>> 0,
    bytes = new Uint8Array((exp.memory ?? exp.m).buffer, p, n);
  let s = "";
  for (let i = 0; i < n; i += 32768) s += String.fromCharCode(...bytes.subarray(i, Math.min(n, i + 32768)));
  return s
    .split(
      `
`,
    )
    .filter((x) => x.length);
}
