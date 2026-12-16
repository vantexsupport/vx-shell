const FASTMATH =
    "AGFzbQEAAAABGQNgCH5+fn5+fn5+An5+YAF8AXxgAnx8AXwDIiEAAAAAAAAAAAAAAAAAAQAAAgAAAgAAAAAAAAAAAAAAAAAEBQFwAQEBBQMBAAIGCAF/AUGAgAQLB4kCHwZtZW1vcnkCAAZmbG9vcmYAAAVmbG9vcgABBWNlaWxmAAIEY2VpbAADBnRydW5jZgAEBXRydW5jAAUFc3FydGYABgRzcXJ0AAcFZmFic2YACARmYWJzAAkGcm91bmRmAAoFcm91bmQACwVhdGFuZgAMBGF0YW4ADgZhdGFuMmYADwVhdGFuMgARBWZtb2RmABIEZm1vZAAUBWZtaW5mABUEZm1pbgAWBWZtYXhmABcEZm1heAAYCWNvcHlzaWduZgAZCGNvcHlzaWduABoHbGxyb3VuZAAbCGxscm91bmRmABwGbHJvdW5kAB0HbHJvdW5kZgAeBl9pc25hbgAfB19maW5pdGUAIAqqFSELAEIAIASnvo68rQsJAEIAIAS/nL0LCwBCACAEp76NvK0LCQBCACAEv5u9CwsAQgAgBKe+j7ytCwkAQgAgBL+dvQsNAEIAIASnvruftrytCwkAQgAgBL+fvQsNAEIAIARC/////weDCxIAQgAgBEL///////////8AgwtPBAF9AXwBfwF8QgAgBKe+Igi7IgmaIAkgCEMAAAAAXSIKGyILnCIJRAAAAAAAAPA/oCAJIAsgCaFEAAAAAAAA4D9mGyIJmiAJIAobtrytC0sDAXwBfwF8QgAgBL8iCJogCCAIRAAAAAAAAAAAYyIJGyIKnCIIRAAAAAAAAPA/oCAIIAogCKFEAAAAAAAA4D9mGyIImiAIIAkbvQsSAEIAIASnvrsQjYCAgAC2vK0LpwQDAX4CfwN8AkAgAL0iAUIgiKciAkH/////B3EiA0GAgMCgBEkNAAJAAkAgA0GAgMD/B0sNACABp0UNASADQYCAwP8HRw0BCyAAIACgDwtEGC1EVPsh+T9EGC1EVPsh+b8gAkEAShsPCwJAAkACQCADQf//7/4DSw0AQX8hAiADQYCAgPIDTw0BDAILIACZIQACQCADQf//y/8DSw0AAkAgA0H//5f/A0sNACAAIACgRAAAAAAAAPC/oCAARAAAAAAAAABAoKMhAEEAIQIMAgsgAEQAAAAAAADwv6AgAEQAAAAAAADwP6CjIQBBASECDAELAkAgA0H//42ABEsNACAARAAAAAAAAPi/oCAARAAAAAAAAPg/okQAAAAAAADwP6CjIQBBAiECDAELRAAAAAAAAPC/IACjIQBBAyECCyAAIACiIgQgBKIiBSAFIAUgBSAFRC9saixEtKK/okSa/d5SLd6tv6CiRG2adK/ysLO/oKJEcRYj/sZxvL+gokTE65iZmZnJv6CiIQYgBCAFIAUgBSAFIAVEEdoi4zqtkD+iROsNdiRLe6k/oKJEUT3QoGYNsT+gokRuIEzFzUW3P6CiRP+DAJIkScI/oKJEDVVVVVVV1T+goiEFAkAgA0H//+/+A0sNACAAIAAgBiAFoKKhDwsgAkEDdCIDKwOAgISAACAAIAYgBaCiIAMrA6CAhIAAoSAAoaEiAJogACABQgBTGyEACyAACw4AQgAgBL8QjYCAgAC9CxcAQgAgBKe+uyAFp767EJCAgIAAtrytC74DBAF+A38BfgN/AkACQCABvSICQiCIpyIDQf////8HcSIEIAKnIgVBAEdyQYCAwP8HSw0AIAC9IgZCIIinIgdB/////wdxIgggBqciCUEAR3JBgYDA/wdJDQELIAAgAaAPCwJAIANBgIDAgHxqIAVyDQAgABCNgICAAA8LIANBHnZBAnEgB0EfdiIHciEDAkACQCAIIAlyDQACQAJAIAMOBAMDAAEDC0QYLURU+yEJQA8LRBgtRFT7IQnADwsCQCAEIAVyDQBEGC1EVPsh+T8gAKYPCwJAAkAgBEGAgMD/B0cNACAIQYCAwP8HRw0BIANBA3QrA8CAhIAADwsCQCAIQYCAwP8HRw0ARBgtRFT7Ifk/IACmDwsCQAJAIAggBGtBFHUiBUE8TA0ARBgtRFT7Ifk/IQAgByEDDAELAkAgAkJ/VQ0AIAVBRE4NAEQAAAAAAAAAACEADAELIAAgAaOZEI2AgIAAIQALAkACQAJAIAMOAwQAAQILIACaDwtEGC1EVPshCUAgAEQHXBQzJqahvKChDwsgAEQHXBQzJqahvKBEGC1EVPshCcCgDwsgA0EDdCsD4ICEgAAhAAsgAAsRAEIAIAS/IAW/EJCAgIAAvQsXAEIAIASnvrsgBae+uxCTgICAALa8rQuNBAQDfgF/AX4BfwJAAkAgAb0iAkIBhiIDUA0AIAEgAWINACAAvSIEQjSIp0H/D3EiBUH/D0cNAQsgACABoiIBIAGjDwsCQCAEQgGGIgYgA1YNACAARAAAAAAAAAAAoiAAIAYgA1EbDwsgAkI0iKdB/w9xIQcCQAJAIAUNAEEAIQUCQCAEQgyGIgNCAFMNAANAIAVBf2ohBSADQgGGIgNCf1UNAAsLIARBASAFa62GIQMMAQsgBEL/////////B4NCgICAgICAgAiEIQMLAkACQCAHDQBBACEHAkAgAkIMhiIGQgBTDQADQCAHQX9qIQcgBkIBhiIGQn9VDQALCyACQQEgB2uthiECDAELIAJC/////////weDQoCAgICAgIAIhCECCwJAIAUgB0wNAANAAkAgAyACfSIGQgBTDQAgBiEDIAZCAFINACAARAAAAAAAAAAAog8LIANCAYYhAyAFQX9qIgUgB0oNAAsgByEFCwJAIAMgAn0iBkIAUw0AIAYhAyAGQgBSDQAgAEQAAAAAAAAAAKIPCwJAIANC/////////wdWDQADQCAFQX9qIQUgAyIGQgGGIQMgBkKAgICAgICABFQNAAsLIARCgICAgICAgICAf4MhBgJAAkAgBUEBSA0AIAWtQjSGIANCgICAgICAgHh8hCEDDAELIANBASAFa62IIQMLIAMgBoS/CxEAQgAgBL8gBb8Qk4CAgAC9CyUBAn1CACAEp74iCCAFp74iCZYgCCAJIAlbGyAJIAggCFsbvK0LIgECfEIAIAS/IgggBb8iCaQgCCAJIAlhGyAJIAggCGEbvQslAQJ9QgAgBKe+IgggBae+IgmXIAggCSAJWxsgCSAIIAhbG7ytCyIBAnxCACAEvyIIIAW/IgmlIAggCSAJYRsgCSAIIAhhG70LRwMBfQF/AX0gBKdB/////wdxviEIAkACQCAFpyIJviIKQwAAAABdDQAgCUF/Sg0BIApDAAAAAFwNAQsgCIwhCAtCACAIvK0LSwECfCAEQv///////////wCDvyEIAkACQCAFvyIJRAAAAAAAAAAAYw0AIAVCf1UNASAJRAAAAAAAAAAAYg0BCyAImiEIC0IAIAi9C3gDAXwBfwF8QoCAgICAgICAgH8gBL8iCJogCCAIRAAAAAAAAAAAYyIJGyIKnCIIRAAAAAAAAPA/oCAIIAogCKFEAAAAAAAA4D9mGyIImiAIIAkbIgr8BiAImUQAAAAAAADgQ2YbQoCAgICAgICAgH8gCiAKYRtCAAt6BAF9AXwBfwF8QoCAgICAgICAgH8gBKe+Igi7IgmaIAkgCEMAAAAAXSIKGyILnCIJRAAAAAAAAPA/oCAJIAsgCaFEAAAAAAAA4D9mGyIJmiAJIAobIgv8BiAJmUQAAAAAAADgQ2YbQoCAgICAgICAgH8gCyALYRtCAAtuAwF8AX8BfEKAgICACCAEvyIImiAIIAhEAAAAAAAAAABjIgkbIgqcIghEAAAAAAAA8D+gIAggCiAIoUQAAAAAAADgP2YbIgiaIAggCRsiCvwGIAiZRAAAAAAAAOBBZhtCgICAgAggCiAKYRtCAAtwBAF9AXwBfwF8QoCAgIAIIASnviIIuyIJmiAJIAhDAAAAAF0iChsiC5wiCUQAAAAAAADwP6AgCSALIAmhRAAAAAAAAOA/ZhsiCZogCSAKGyIL/AYgCZlEAAAAAAAA4EFmG0KAgICACCALIAthG0IACw8BAXwgBL8iCCAIYq1CAAsZAQF8IAS/IgggCKFEAAAAAAAAAABhrUIACwuJAQEAQYCABAuAAU+7YQVnrN0/GC1EVPsh6T+b9oHSC3PvPxgtRFT7Ifk/4mUvIn8rejwHXBQzJqaBPL3L8HqIB3A8B1wUMyamkTwYLURU+yHpPxgtRFT7Iem/0iEzf3zZAkDSITN/fNkCwAAAAAAAAAAAAAAAAAAAAIAYLURU+yEJQBgtRFT7IQnA",
  MATH_DLL = /^(api-ms-win-crt-math-l1-1-0|ucrtbase)\.dll!(.+)$/,
  MATH_JS = new Set(["atan", "atan2"]),
  GL_KEY = /^opengl32\.dll!(gl\w+)$/,
  GL_SKIP = new Set(["glDepthRange", "glClearDepth"]),
  GL_RET = /^gl(Get|Is|Create|Check|Map|Unmap|FenceSync|ClientWaitSync|TestFence|GenLists|RenderMode)/,
  uleb = (n) => {
    const o = [];
    do {
      let b = n & 127;
      ((n >>>= 7), n && (b |= 128), o.push(b));
    } while (n);
    return o;
  },
  sect = (id, body) => [id, ...uleb(body.length), ...body],
  name = (s) => [...uleb(s.length), ...[...s].map((c) => c.charCodeAt(0))],
  MATH_RAW = /api-ms-win-crt-math|ucrtbase\.dll!|^opengl32\.dll!gl|^fmod\.dll!|stdio-l1-1-0\.dll!(fseek|_fseeki64)$/,
  JS_MATH_1 = [
    "sin",
    "cos",
    "tan",
    "asin",
    "acos",
    "atan",
    "sinh",
    "cosh",
    "tanh",
    "asinh",
    "acosh",
    "atanh",
    "log",
    "log2",
    "log10",
    "log1p",
    "exp",
    "expm1",
    "cbrt",
    "exp2",
  ],
  JS_MATH_2 = ["pow", "atan2", "hypot"],
  JS_MATH_F_SKIP = new Set(["atan", "atan2"]),
  f64Const = (v) => [68, ...new Uint8Array(new Float64Array([v]).buffer)];
export function mathJsModule() {
  const imps = [...JS_MATH_1.filter((n) => n !== "exp2"), ...JS_MATH_2],
    types = [3, 96, 1, 124, 1, 124, 96, 2, 124, 124, 1, 124, 96, 8, ...Array(8).fill(126), 2, 126, 126],
    importSec = [imps.length, ...imps.flatMap((n) => [...name("m"), ...name(n), 0, JS_MATH_2.includes(n) ? 1 : 0])],
    idx = (n) => imps.indexOf(n),
    fns = [],
    add = (exportName, call, two, single, constFirst) => {
      const f32 = single,
        load = (i) => (f32 ? [32, i, 167, 190, 187] : [32, i, 191]),
        body = [0, 66, 0];
      (constFirst !== void 0
        ? body.push(...f64Const(constFirst), ...load(4))
        : body.push(...load(4), ...(two ? load(5) : [])),
        body.push(16, call),
        body.push(...(f32 ? [182, 188, 173] : [189]), 11),
        fns.push({ exportName, body }));
    };
  for (const n of [...JS_MATH_1, ...JS_MATH_2]) {
    const two = JS_MATH_2.includes(n),
      call = idx(n === "exp2" ? "pow" : n),
      cf = n === "exp2" ? 2 : void 0;
    (add(n, call, two, !1, cf), JS_MATH_F_SKIP.has(n) || add(n + "f", call, two, !0, cf));
  }
  const funcSec = [fns.length, ...fns.map(() => 2)],
    expSec = [fns.length, ...fns.flatMap((f, i) => [...name(f.exportName), 0, imps.length + i])],
    code = [fns.length, ...fns.flatMap((f) => [...uleb(f.body.length), ...f.body])];
  return new WebAssembly.Module(
    new Uint8Array([
      0,
      97,
      115,
      109,
      1,
      0,
      0,
      0,
      ...sect(1, types),
      ...sect(2, importSec),
      ...sect(3, funcSec),
      ...sect(7, expSec),
      ...sect(10, code),
    ]),
  );
}
const MATH_ENV = (() => {
    const o = {};
    for (const n of [...JS_MATH_1, ...JS_MATH_2]) n !== "exp2" && (o[n] = Math[n]);
    return o;
  })(),
  adapterCache = new Map();
function scalarAdapter(n, num) {
  const ck = n * 2 + (num ? 1 : 0);
  let mod = adapterCache.get(ck);
  if (!mod) {
    const types = [2, 96, n, ...Array(n).fill(124), 1, num ? 124 : 126, 96, 8, ...Array(8).fill(126), 2, 126, 126],
      imports = num
        ? [1, ...name("j"), ...name("f"), 0, 0]
        : [2, ...name("j"), ...name("f"), 0, 0, ...name("j"), ...name("h"), 3, 126, 1],
      body = [0];
    for (let i = 0; i < n; i++) body.push(32, i, 185);
    (body.push(16, 0), num ? body.push(176, 66, 0, 11) : body.push(35, 0, 11));
    const code = [1, ...uleb(body.length), ...body];
    ((mod = new WebAssembly.Module(
      new Uint8Array([
        0,
        97,
        115,
        109,
        1,
        0,
        0,
        0,
        ...sect(1, types),
        ...sect(2, imports),
        ...sect(3, [1, 1]),
        ...sect(7, [1, ...name("f"), 0, 1]),
        ...sect(10, code),
      ]),
    )),
      adapterCache.set(ck, mod));
  }
  return mod;
}
const NUM_KEY =
    /!(malloc|calloc|realloc|free|memchr|__RTDynamicCast|QueryPerformanceCounter|isspace|isalnum|isalpha|isdigit|atoi|rand|tolower|toupper|GetKeyState|GetLastError)$/,
  toNum = (r) =>
    typeof r == "number"
      ? r === r
        ? r
        : 0
      : typeof r == "bigint"
        ? r < 9223372036854775808n
          ? Number(r)
          : Number(BigInt.asIntN(64, r))
        : r == null
          ? 0
          : Math.round(Number(r)) || 0;
export async function createFastRuntime({ log = () => {}, gl = null, gpu = !1, mathOnly = !1 } = {}) {
  let math = null;
  try {
    FASTMATH &&
      (math = new WebAssembly.Instance(
        new WebAssembly.Module(Uint8Array.from(atob(FASTMATH), (c) => c.charCodeAt(0))),
        {},
      ).exports);
  } catch (e) {
    log(`[fast] math module unavailable: ${(e && e.message) || e}`);
  }
  let glVoid = null,
    glRet = null;
  if (!mathOnly)
    try {
      ((glVoid = adapterModule(!1)), (glRet = adapterModule(!0)));
    } catch (e) {
      log(`[fast] GL adapter unavailable: ${(e && e.message) || e}`);
    }
  let mathJs = null;
  try {
    mathJs = new WebAssembly.Instance(mathJsModule(), { m: MATH_ENV }).exports;
  } catch (e) {
    log(`[fast] JS math module unavailable: ${(e && e.message) || e}`);
  }
  let so = null;
  const hostFns = {
      "kernel32.dll!QueryPerformanceCounter": (p) => {
        if (((p >>>= 0), !p)) return 1;
        const t = Math.floor(performance.now() * 1e4),
          d = so.dv;
        return (d.setUint32(p, t % 4294967296, !0), d.setUint32(p + 4, Math.floor(t / 4294967296), !0), 1);
      },
    },
    used = { math: [], gl: 0, host: 0, scalar: 0 },
    mixRetry = new Set(),
    scalarImport = (key, shim) => {
      const n = shim.length >= 1 && shim.length <= 7 ? shim.length : 8,
        num = NUM_KEY.test(key),
        hi = new WebAssembly.Global({ value: "i64", mutable: !0 }, 0n);
      let dirty = !1;
      const conv = num
          ? toNum
          : (r) =>
              typeof r == "bigint"
                ? (dirty && ((hi.value = 0n), (dirty = !1)), r)
                : Array.isArray(r)
                  ? ((hi.value = typeof r[1] == "bigint" ? r[1] : 0n),
                    (dirty = !0),
                    typeof r[0] == "bigint" ? r[0] : BigInt(Math.round(Number(r[0])) || 0))
                  : (dirty && ((hi.value = 0n), (dirty = !1)),
                    r == null || Number.isNaN(r) ? 0n : BigInt(Math.round(r))),
        fail = (x, args) => {
          if (x && (x.threadYield || x.guestUnwind)) throw x;
          if (x instanceof TypeError && /BigInt/.test(String(x.message))) {
            mixRetry.has(key) ||
              (mixRetry.add(key), log(`[shim-retry] ${key}: ${x.message} -> retrying with BigInt args`));
            try {
              return conv(shim(...args.map((v) => BigInt(v ?? 0))));
            } catch (e1) {
              throw (
                (e1 && e1.threadYield) ||
                  (e1 && e1.smokeStop) ||
                  log(`[SHIM-ERR] ${key}: ${String(e1 && e1.message).slice(0, 140)}`),
                e1
              );
            }
          }
          throw ((x && x.smokeStop) || log(`[SHIM-ERR] ${key}: ${String(x && x.message).slice(0, 140)}`), x);
        },
        f = (a, b, c, d, e, g, h, i) => {
          try {
            return conv(shim(a, b, c, d, e, g, h, i));
          } catch (x) {
            return fail(x, [a, b, c, d, e, g, h, i]);
          }
        };
      return (
        used.scalar++,
        new WebAssembly.Instance(scalarAdapter(n, num), { j: num ? { f } : { f, h: hi } }).exports.f
      );
    };
  let bound = !1;
  const fastImport = (key, shim) => {
    if (bound) return null;
    let m = MATH_DLL.exec(key);
    if (m) {
      const nm = m[2],
        fn = MATH_JS.has(nm) ? mathJs?.[nm] : (math?.[nm] ?? mathJs?.[nm]);
      if (typeof fn == "function") return (used.math.push(nm), fn);
    }
    return (
      (m = GL_KEY.exec(key)),
      m && glVoid && typeof shim == "function" && !GL_SKIP.has(m[1])
        ? (used.gl++, new WebAssembly.Instance(GL_RET.test(m[1]) ? glRet : glVoid, { j: { f: shim } }).exports.f)
        : typeof shim != "function" || MATH_RAW.test(key) || key === "__jscall"
          ? null
          : hostFns[key]
            ? (used.host++, scalarImport(key, hostFns[key]))
            : scalarImport(key, shim)
    );
  };
  let gpuRt = null;
  if (gpu && gl)
    try {
      const { createBismuth } = await import("./gd-bismuth.js");
      gpuRt = createBismuth({ log, gl });
    } catch (e) {
      log(`[fast] GPU renderer unavailable: ${(e && e.message) || e}`);
    }
  return {
    fastImport,
    onImports: (sh, s) => {
      ((so = s), gpuRt?.onImports(sh, s));
    },
    preEntry: (a) => {
      ((bound = !0), gpuRt?.preEntry(a));
    },
    onReady: (st) => {
      (mathOnly ||
        log(`[fast] wasm imports: ${used.math.length} math (${used.math.join(" ")}), ${used.gl} GL, ${used.host} host`),
        gpuRt?.onReady(st));
    },
    gpu: gpuRt,
    stats: () => ({ ...used, math: used.math.length }),
  };
}
