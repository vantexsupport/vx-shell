import { Win32Shims } from "../lifter/dist2/src/shimsrt.js";
import { installWebGL } from "../lifter/dist2/src/webgl.js";
import { installFMOD } from "../lifter/dist2/src/fmod.js";
import { adaptExports, tokenImportNames } from "../lifter/dist2/src/cload.js";
const A_ = (x) => globalThis.__gdAddr?.get(x) ?? x,
  SWAP = "gdi32.dll!SwapBuffers",
  N_ = (x) => Number(typeof x == "bigint" ? x : (x ?? 0)),
  B_ = (x) => (typeof x == "bigint" ? x : BigInt(x ?? 0)),
  MATH_K = /api-ms-win-crt-math|ucrtbase\.dll!|^opengl32\.dll!gl|^fmod\.dll!|stdio-l1-1-0\.dll!(fseek|_fseeki64)$/,
  COUNTED = [
    "drawArrays",
    "drawElements",
    "texImage2D",
    "useProgram",
    "bindTexture",
    "compileShader",
    "linkProgram",
    "texSubImage2D",
    "clear",
  ];
export async function bootGD(o) {
  const log = o.log ?? ((s) => console.log(s));
  (typeof globalThis.process > "u" &&
    (globalThis.process = {
      env: {},
      exit: (c) => {
        throw new Error("ExitProcess " + c);
      },
    }),
    o.env &&
      (globalThis.process.env && Object.assign(globalThis.process.env, o.env),
      Object.assign((globalThis.__gdEnv ??= {}), o.env)));
  const gl = o.gl,
    callN = new Float64Array(COUNTED.length);
  (COUNTED.forEach((m, i) => {
    const f = gl[m];
    typeof f == "function" &&
      (gl[m] = function (...a) {
        return (callN[i]++, f.apply(this, a));
      });
  }),
    o.fs && ((globalThis.__fs = o.fs), (globalThis.__fsRoots = o.fsRoots ?? [])));
  const shimObj = new Win32Shims(new WebAssembly.Memory({ initial: 1 })),
    shimmed = shimObj.buildImports().e;
  if (
    ((shimObj.hasShim = (k) =>
      typeof shimmed[k] == "function" ||
      (k.startsWith("opengl32.dll!gl") && typeof shimObj.glGeneric == "function") ||
      (k.startsWith("fmod.dll!?") && typeof shimObj.fmodGeneric == "function")),
    o.msvcRand === !0)
  ) {
    let holdrand = 1;
    ((shimmed["api-ms-win-crt-utility-l1-1-0.dll!srand"] = (seed) => (
      (holdrand = Number(BigInt.asUintN(32, BigInt(seed ?? 0)))),
      0n
    )),
      (shimmed["api-ms-win-crt-utility-l1-1-0.dll!rand"] = () => (
        (holdrand = (Math.imul(holdrand, 214013) + 2531011) >>> 0),
        BigInt((holdrand >>> 16) & 32767)
      )));
  }
  let fmod = null;
  (o.audio &&
    ((fmod = installFMOD(
      shimmed,
      {
        u8: () => shimObj.u8,
        dv: () => shimObj.dv,
        stackArg: (i) => shimObj.stackArg(i),
        readFile: o.readFile ?? (() => null),
        alloc: (n) => Number(shimObj.alloc(n)),
        get callGuest() {
          return shimObj.callGuest;
        },
        get callGuestN() {
          return shimObj.callGuestN;
        },
      },
      o.audio,
      { log },
    )),
    log(`[boot] FMOD installed: ${fmod.installed.length} imports on ${o.audio.kind}`)),
    o.onImports && o.onImports(shimmed, shimObj));
  let exp = null;
  const u8 = () => new Uint8Array(exp.m.buffer),
    dvM = () => new DataView(exp.m.buffer);
  installWebGL(
    shimmed,
    {
      u8: () => shimObj.u8,
      dv: () => shimObj.dv,
      stackArg: (i) => shimObj.stackArg(i),
      alloc: (n) => Number(shimObj.alloc(n)),
      free: (p) => shimObj.releaseBlock(p),
    },
    gl,
    { log, sharedViews: o.sharedViews ?? !!o.fastImport },
  );
  const swap0 = shimmed[SWAP];
  let frames = 0;
  const last = new Float64Array(COUNTED.length),
    frameStats = () => {
      const d = {};
      return (
        COUNTED.forEach((k, i) => {
          const dv = callN[i] - last[i];
          (dv && (d[k] = dv), (last[i] = callN[i]));
        }),
        d
      );
    };
  let resumedAt = 0;
  const swapBody = (args) => {
    frames++;
    const st = frameStats();
    if (
      (resumedAt && (st.busyMs = +(performance.now() - resumedAt).toFixed(2)),
      frames <= 3 || frames === 60 || frames === 600 || frames % 3600 === 0)
    ) {
      const s = Object.entries(st)
        .filter(([k]) => /draw|TexImage|useProgram|bindTexture|compileShader|linkProgram/i.test(k))
        .map(([k, v]) => `${k}=${v}`)
        .join(" ");
      log(`[gl] frame ${frames}: ${s || "(no draws)"}`);
    }
    try {
      swap0(...args);
    } catch {}
    if (o.onSwap)
      try {
        o.onSwap(frames, shimObj);
      } catch (eS) {
        if (eS && (eS.threadYield || eS.smokeStop)) throw eS;
        log("[onSwap-ERR] " + String((eS && eS.message) || eS).slice(0, 200));
      }
    o.onFrame && o.onFrame(frames, st);
  };
  let swapImport,
    loopFrameReady = !1;
  const LOOP_YIELD = { loopYield: !0 };
  if (o.swap === "jspi") {
    if (typeof WebAssembly.Suspending != "function" || typeof WebAssembly.promising != "function")
      throw new Error("JSPI unavailable: WebAssembly.Suspending/promising missing");
    swapImport = new WebAssembly.Suspending(
      async (...args) => (swapBody(args), await o.present(), (resumedAt = performance.now()), [1n, 0n]),
    );
  } else
    o.swap === "loop"
      ? (swapImport = (...args) => {
          if ((swapBody(args), o.stopAfter && frames >= o.stopAfter)) {
            const e2 = new Error("SMOKE STOP");
            throw ((e2.smokeStop = !0), e2);
          }
          return ((loopFrameReady = !0), [1n, 0n]);
        })
      : (swapImport = (...args) => {
          if ((swapBody(args), o.stopAfter && frames >= o.stopAfter)) {
            const e2 = new Error("SMOKE STOP");
            throw ((e2.smokeStop = !0), e2);
          }
          return (o.syncHook && o.syncHook(frames), [1n, 0n]);
        });
  const calls = new Map(),
    missing = new Set(),
    mixRetry = new Set(),
    importVa = o.importVa ?? {},
    cstrAt = (p, max = 200) => {
      let t = "";
      const m = u8(),
        q = Number(p);
      for (let i = 0; i < max && m[q + i]; i++) t += String.fromCharCode(m[q + i]);
      return t;
    },
    allocStr = (s) => {
      const b = new TextEncoder().encode(s),
        p = Number(shimObj.alloc(b.length + 1)),
        m = u8();
      return (m.set(b, p), (m[p + b.length] = 0), p);
    },
    RET = [0n, 0n],
    ret2 = (r) =>
      typeof r == "bigint"
        ? ((RET[0] = r), (RET[1] = 0n), RET)
        : Array.isArray(r)
          ? (r.length < 2 && r.push(0n),
            typeof r[0] != "bigint" && (r[0] = BigInt(Math.round(Number(r[0])) || 0)),
            typeof r[1] != "bigint" && (r[1] = 0n),
            r)
          : ((RET[0] = r == null || Number.isNaN(r) ? 0n : BigInt(Math.round(r))), (RET[1] = 0n), RET),
    e = new Proxy(shimmed, {
      get(t, k) {
        if (typeof k != "string") return;
        if (k === SWAP) return swapImport;
        if (k === "c_loophead")
          return () =>
            o.swap === "loop" && (loopFrameReady || performance.now() - resumedAt > 100)
              ? ((loopFrameReady = !1), [1n, 0n])
              : [0n, 0n];
        if (k === "c_yield")
          return () => {
            throw LOOP_YIELD;
          };
        if (o.fastImport) {
          const fi = o.fastImport(k, t[k]);
          if (fi) return fi;
        }
        if (typeof t[k] == "function") {
          const orig = t[k];
          if (!(MATH_K.test(k) || k === "__jscall")) {
            const arity = orig.length >= 1 && orig.length <= 7 ? orig.length : 8;
            return (
              (t[k] = (a0, a1, a2, a3, a4, a5, a6, a7) => {
                let r;
                try {
                  switch (arity) {
                    case 0:
                      r = orig();
                      break;
                    case 1:
                      r = orig(N_(a0));
                      break;
                    case 2:
                      r = orig(N_(a0), N_(a1));
                      break;
                    case 3:
                      r = orig(N_(a0), N_(a1), N_(a2));
                      break;
                    case 4:
                      r = orig(N_(a0), N_(a1), N_(a2), N_(a3));
                      break;
                    case 5:
                      r = orig(N_(a0), N_(a1), N_(a2), N_(a3), N_(a4));
                      break;
                    case 6:
                      r = orig(N_(a0), N_(a1), N_(a2), N_(a3), N_(a4), N_(a5));
                      break;
                    case 7:
                      r = orig(N_(a0), N_(a1), N_(a2), N_(a3), N_(a4), N_(a5), N_(a6));
                      break;
                    default:
                      r = orig(N_(a0), N_(a1), N_(a2), N_(a3), N_(a4), N_(a5), N_(a6), N_(a7));
                  }
                } catch (e0) {
                  if (e0 && (e0.threadYield || e0.guestUnwind)) throw e0;
                  if (e0 instanceof TypeError && /BigInt/.test(String(e0.message))) {
                    mixRetry.has(k) ||
                      (mixRetry.add(k), log(`[shim-retry] ${k}: ${e0.message} → retrying with BigInt args`));
                    try {
                      r = orig(B_(a0), B_(a1), B_(a2), B_(a3), B_(a4), B_(a5), B_(a6), B_(a7));
                    } catch (e1) {
                      throw (
                        (e1 && e1.threadYield) ||
                          (e1 && e1.smokeStop) ||
                          log(`[SHIM-ERR] ${k}: ${String(e1 && e1.message).slice(0, 140)}`),
                        e1
                      );
                    }
                  } else
                    throw (
                      (e0 && e0.smokeStop) || log(`[SHIM-ERR] ${k}: ${String(e0 && e0.message).slice(0, 140)}`),
                      e0
                    );
                }
                return ret2(r);
              }),
              t[k]
            );
          }
          return (
            (t[k] = (a0, a1, a2, a3, a4, a5, a6, a7) => {
              let r;
              try {
                r = orig(B_(a0), B_(a1), B_(a2), B_(a3), B_(a4), B_(a5), B_(a6), B_(a7));
              } catch (err) {
                throw (
                  (err && (err.threadYield || err.guestUnwind)) ||
                    (err && err.smokeStop) ||
                    log(`[SHIM-ERR] ${k}: ${String(err && err.message).slice(0, 140)}`),
                  err
                );
              }
              return ret2(r);
            }),
            t[k]
          );
        }
        if (typeof importVa[k] == "number" && globalThis.__gdImportHooks?.[k]) {
          const va = importVa[k],
            hook = globalThis.__gdImportHooks[k],
            orig = (...a) => {
              const a3 = a.slice(0, 7).map((x) => (typeof x == "bigint" ? x : BigInt(x ?? 0)));
              for (; a3.length < 7;) a3.push(0n);
              return exp.callfn(BigInt(va), ...a3);
            };
          return (
            (t[k] = (...a2) => {
              try {
                return hook(a2, orig, exp);
              } catch (e3) {
                if (e3 && (e3.threadYield || e3.smokeStop)) throw e3;
                return (log(`[HOOK-ERR] ${k}: ${String(e3 && e3.message).slice(0, 120)}`), [0n, 0n]);
              }
            }),
            t[k]
          );
        }
        if (typeof importVa[k] == "number") {
          const va = importVa[k],
            bridge = (...a2) => {
              const n2 = (calls.get(k) ?? 0) + 1;
              (calls.set(k, n2), n2 <= 3 && log(`[TRANSLATED] ${k}`));
              try {
                const a3 = a2.slice(0, 7).map((x) => (typeof x == "bigint" ? x : 0n));
                for (; a3.length < 7;) a3.push(0n);
                return exp.callfn(BigInt(va), ...a3);
              } catch (e3) {
                if (e3 && (e3.threadYield || e3.smokeStop)) throw e3;
                return (log(`[BRIDGE-ERR] ${k}: ${String(e3 && e3.message).slice(0, 120)}`), [0n, 0n]);
              }
            };
          return ((t[k] = bridge), bridge);
        }
        if (k.startsWith("opengl32.dll!gl") && typeof shimObj.glGeneric == "function") {
          const g3 = shimObj.glGeneric(k);
          return ((t[k] = (...a) => [g3(...a.map((x) => (typeof x == "bigint" ? x : BigInt(x ?? 0)))), 0n]), t[k]);
        }
        if (k.startsWith("fmod.dll!?") && typeof shimObj.fmodGeneric == "function") {
          const g2 = shimObj.fmodGeneric(k);
          return ((t[k] = (...a) => [g2(...a.map((x) => (typeof x == "bigint" ? x : BigInt(x ?? 0)))), 0n]), t[k]);
        }
        missing.add(k);
        const fname = k.includes("!") ? k.split("!").pop() : k,
          fdll = ((k.includes("!") ? k.split("!") : [k])[0] || "").toLowerCase(),
          fn = (...args) => {
            const n = (calls.get(k) ?? 0) + 1;
            if (
              (calls.set(k, n),
              n <= 3 && log(`[MISSING] ${k}`),
              /^(abort|_abort|terminate|__std_terminate)/.test(fname))
            ) {
              const err = new Error(
                `GUEST TERMINATED: ${k}(${args.map((a) => "0x" + BigInt.asUintN(64, BigInt(a ?? 0)).toString(16)).join(", ")})`,
              );
              throw ((err.guestCall = k), err);
            }
            if (fname === "_invoke_watson") throw new Error(`GUEST TERMINATED (watson): ${k}`);
            if (fname === "polytrap") {
              const site = Number(args[0] ?? 0) >>> 0,
                va = Number(args[1] ?? 0) >>> 0;
              if (site >>> 16 === 254 && globalThis.__trace)
                return (globalThis.__trace.push(site & 65535, va), [0n, 0n]);
              if (site >>> 16 === 253 || site >>> 16 === 254) return [0n, 0n];
              if (site >>> 16 === 221)
                throw new Error(
                  `GUEST TERMINATED: dead vector kernel 0x${va.toString(16)} called (cpuid reports no SSE4/AVX)`,
                );
              if (site >>> 16 === 170) log(`[stub-hit] fn#${site & 65535} va=0x${va.toString(16)}`);
              else if (site >>> 16 === 255) {
                const nM = (calls.get("__miss") ?? 0) + 1;
                (calls.set("__miss", nM),
                  nM <= 4 && log(`[lookup-miss] target=0x${va.toString(16)} site=0x${site.toString(16)}`),
                  nM <= 4 && o.onMiss && o.onMiss(va, site, exp));
              } else log(`[poly] site=0x${site.toString(16)} addr=0x${va.toString(16)}`);
              return;
            }
            if (fname === "wglGetProcAddress") {
              try {
                const gn = cstrAt(args[0] ?? 0, 128),
                  slots = procSlots;
                if (
                  (log("[wgl] " + gn + (slots.has(gn.toLowerCase()) ? " RESOLVED" : " NULL")),
                  slots.has(gn.toLowerCase()))
                )
                  return [BigInt(slots.get(gn.toLowerCase())), 0n];
              } catch {}
              return [0n, 0n];
            }
            if (fname === "glGetString") {
              const id = Number(args[0] ?? 0);
              return id === 7939
                ? [
                    BigInt(
                      (glStr.ext ??= allocStr(
                        "GL_ARB_multitexture GL_ARB_texture_rectangle GL_EXT_texture_compression_s3tc GL_ARB_texture_compression GL_ARB_vertex_buffer_object GL_ARB_shader_objects GL_ARB_vertex_shader GL_ARB_fragment_shader GL_ARB_shading_language_100 GL_ARB_texture_non_power_of_two GL_ARB_framebuffer_object GL_EXT_framebuffer_object GL_ARB_pixel_buffer_object GL_ARB_draw_buffers GL_ARB_multisample GL_ARB_point_parameters GL_ARB_point_sprite GL_ARB_shader_texture_lod GL_EXT_texture_filter_anisotropic GL_EXT_framebuffer_blit GL_OES_packed_depth_stencil",
                      )),
                    ),
                    0n,
                  ]
                : id === 7937
                  ? [BigInt((glStr.ren ??= allocStr("WebGL2-Binary-Translator"))), 0n]
                  : id === 7936
                    ? [BigInt((glStr.ven ??= allocStr("Mojheh"))), 0n]
                    : [0n, 0n];
            }
            return fname === "glGetStringi"
              ? [BigInt(glStr.ext ?? 0), 0n]
              : fdll === "fmod.dll"
                ? [0n, 0n]
                : fdll === "glew32.dll"
                  ? [fname === "glewIsSupported" || fname === "glewGetExtension" ? 1n : 0n, 0n]
                  : /^gl[A-Z]/.test(fname)
                    ? [0n, 0n]
                    : fname === "wglGetIntegerv"
                      ? [0x1234n, 0n]
                      : fdll === "steam_api64.dll"
                        ? [1n, 0n]
                        : [0n, 0n];
          };
        return ((t[k] = fn), fn);
      },
    });
  ((shimObj.importProxy = e), (shimObj.shimOrig = { ...shimmed }));
  const glStr = {};
  let procSlots = new Map();
  const t0 = performance.now();
  shimObj.ehTag = new WebAssembly.Tag({ parameters: ["i32"] });
  const instance = await WebAssembly.instantiate(o.module, { e, env: { __c_longjmp: shimObj.ehTag } });
  ((exp = adaptExports(instance.exports)),
    log(
      `[boot] instantiated in ${((performance.now() - t0) / 1e3).toFixed(1)}s, exports=${Object.keys(exp).length}, memory=${exp.m.buffer.byteLength} shared=${typeof SharedArrayBuffer < "u" && exp.m.buffer instanceof SharedArrayBuffer}`,
    ),
    shimObj.setExports(exp),
    shimObj.setMemory(exp.m));
  {
    const imps = tokenImportNames(o.module, instance.exports).map((name) => ({ name })),
      dv = dvM();
    (imps.forEach((im, i) => {
      const key = (im.name.includes("!") ? im.name.split("!").pop() : im.name).toLowerCase();
      (procSlots.has(key) || procSlots.set(key, i + 1), dv.setUint32(687865856 + (i + 1) * 8, i + 1, !0));
    }),
      (globalThis.__procSlots = procSlots),
      (globalThis.__procTableBase = 687865856),
      log(`[proc-table] ${procSlots.size} dynamic procs addressable (${imps.length} function imports)`));
  }
  const entry =
      Object.keys(exp).find((k) => k === "entry_geometrydash.exe") ??
      Object.keys(exp).find((k) => k.startsWith("entry_")),
    g = exp.g_rsp;
  shimObj.rspGlobal = exp.g_rsp;
  const cs = exp.__stack_pointer ?? null;
  shimObj.cStack = cs;
  const cStacks = (shimObj.cStacks = [cs]);
  shimObj.cStackTops = [cs ? cs.value : 0];
  const resetSideStacks = () => {
      for (let i = 1; i < cStacks.length; i++) cStacks[i].value = shimObj.cStackTops[i];
    },
    noCodeWarned = new Set(),
    hasCode = (va) => {
      const u32 = new Uint32Array(exp.m.buffer),
        dir = u32[(536870912 + ((va >>> 22) & 1023) * 4) >>> 2];
      return dir ? u32[(dir + ((va >>> 2) & 1048575) * 4) >>> 2] !== 0 : !1;
    };
  shimObj.callGuest = (fp, ...a) => {
    const va = Number(BigInt.asUintN(32, BigInt(fp)));
    !noCodeWarned.has(va) &&
      va >= 4194304 &&
      !hasCode(va) &&
      (noCodeWarned.add(va),
      log(`[callGuest] 0x${va.toString(16)} has NO translated code - the call runs the trap stub and returns 0`));
    const a7 = a.slice(0, 7);
    for (; a7.length < 7;) a7.push(0n);
    const sp = cs ? cs.value : 0,
      sv = cStacks.length > 1 ? cStacks.map((s) => s && s.value) : null;
    try {
      return BigInt.asUintN(64, exp.callfn(fp, ...a7)[0]);
    } finally {
      if ((cs && (cs.value = sp), sv)) for (let i = 1; i < sv.length; i++) cStacks[i].value = sv[i];
    }
  };
  shimObj.callGuestN = (fp, ...a) => {
    if (a.length <= 4 || !(exp.callfn_at?.length >= 9) || !exp.g_rsp) return shimObj.callGuest(fp, ...a);
    const extra = a.length - 4,
      saved = BigInt.asUintN(64, BigInt(exp.g_rsp.value)),
      base = saved - 0x30n - BigInt((extra * 8 + 15) & -16),
      dv = dvM(),
      b = Number(base);
    dv.setBigUint64(b, 0n, !0);
    for (let i = 0; i < extra; i++) dv.setBigUint64(b + 0x28 + 8 * i, BigInt.asUintN(64, BigInt(a[4 + i] ?? 0)), !0);
    const ints = [0, 1, 2, 3].map((k) => BigInt.asUintN(64, BigInt(a[k] ?? 0))),
      sp = cs ? cs.value : 0,
      sv = cStacks.length > 1 ? cStacks.map((s) => s && s.value) : null;
    try {
      return BigInt.asUintN(64, exp.callfn_at(BigInt(fp), base, ...ints, 0n, 0n, 0n)[0]);
    } finally {
      if (((exp.g_rsp.value = saved), cs && (cs.value = sp), sv)) for (let i = 1; i < sv.length; i++) cStacks[i].value = sv[i];
    }
  };
  {
    const dv = dvM();
    for (let a = 262304; a <= 262328; a += 4) dv.setUint32(a, 2882343476, !0);
    dv.setUint32(262368, 0, !0);
    const TRIO = [A_(76537792), A_(82109120), A_(82546752)],
      saved = TRIO.map((a) => dv.getBigUint64(a, !0));
    for (const a of TRIO) dv.setBigUint64(a, 0n, !0);
    try {
      (exp.walkctors(BigInt(A_(81441216)), BigInt(A_(81441256))),
        o.realCtors !== !1 &&
          (exp.walkctors(BigInt(A_(81310208)), BigInt(A_(81310584))),
          log("[pre-entry] cocos .CRT$XCU table (47) walked")),
        log("[pre-entry] cocos ctor walk done"));
    } catch (eW) {
      log("[pre-entry] cocos ctor walk FAILED: " + String(eW.message ?? eW).slice(0, 100));
    }
    if ((TRIO.forEach((a, i) => dv.setBigUint64(a, saved[i], !0)), dv.getBigUint64(A_(82126456), !0) !== 0n))
      log("[pre-entry] cocos map @0x4e52670 built by its real ctor - hand-build skipped");
    else {
      (dv.setUint32(100663552, 100663552, !0),
        dv.setUint32(100663560, 100663560, !0),
        dv.setBigUint64(A_(82126456), 0x6000100n, !0),
        dv.setUint32(A_(82126448), 1065353216, !0));
      for (let i = 0; i < 16; i++) dv.setBigUint64(100663808 + i * 8, 0n, !0);
      (dv.setBigUint64(A_(82126472), 0x6000200n, !0),
        dv.setBigUint64(A_(82126480), 0x6000280n, !0),
        dv.setBigUint64(A_(82126488), 0x6000280n, !0),
        dv.setBigUint64(A_(82126496), 7n, !0));
    }
    if (o.tls !== !1) {
      const TLS_MODS = globalThis.__gdTls ?? [
        { name: "gd", tpl: 76017728, size: 8, zf: 0, idxVar: 76584788 },
        { name: "cocos", tpl: 81631680, size: 8, zf: 0, idxVar: 82143024 },
        { name: "ext", tpl: 82440896, size: 312, zf: 0, idxVar: 82552144 },
      ];
      let arr = Number(dv.getBigUint64(4184, !0));
      arr || ((arr = Number(shimObj.alloc(1024))), dv.setBigUint64(4184, BigInt(arr), !0));
      const u8m = u8(),
        rows = [];
      (TLS_MODS.forEach((m, i) => {
        const blk = Number(shimObj.alloc(m.size + m.zf + 16));
        (u8m.set(u8m.subarray(m.tpl, m.tpl + m.size), blk),
          u8m.fill(0, blk + m.size, blk + m.size + m.zf),
          dv.setBigUint64(arr + i * 8, BigInt(blk), !0));
        const old = dv.getUint32(m.idxVar, !0);
        (dv.setUint32(m.idxVar, i, !0),
          shimObj.threadApi?.addTls({ idx: i, tpl: m.tpl, size: m.size, zf: m.zf }),
          rows.push(
            `${m.name}: idx ${old}→${i} block 0x${blk.toString(16)} tpl[0..8]=${Array.from(u8m.subarray(m.tpl, m.tpl + 8), (x) => x.toString(16).padStart(2, "0")).join("")}`,
          ));
      }),
        log(`[pre-entry] PE TLS set up (array 0x${arr.toString(16)}): ${rows.join(" | ")}`));
    }
    if (o.rawCtor !== !1 && dv.getUint32(A_(82126336), !0) === 0)
      try {
        (exp.callfn(BigInt(A_(80839472)), BigInt(A_(82126160)), 0n, 0n, 0n, 0n, 0n, 0n),
          log(
            `[pre-entry] raw-input handler ctor 0x4d18330(0x4e52550) ran: map maxlf=${dv.getFloat32(A_(82126336), !0)} buckets=${dv.getBigUint64(A_(82126392), !0)} +0x38=${dv.getInt32(A_(82126216), !0)} +0x80=${dv.getInt32(A_(82126288), !0)}`,
          ));
      } catch (eC) {
        log("[pre-entry] raw-input handler ctor FAILED: " + String(eC.message ?? eC).slice(0, 120));
      }
    if (o.fixKeyMap !== !1 && dv.getUint32(A_(82126336), !0) === 0) {
      (dv.setBigUint64(100664064, BigInt(100664064), !0), dv.setBigUint64(100664072, BigInt(100664064), !0));
      for (let i = 0; i < 16; i++) dv.setBigUint64(100664320 + i * 8, BigInt(100664064), !0);
      (dv.setUint32(A_(82126336), 1065353216, !0),
        dv.setBigUint64(A_(82126344), BigInt(100664064), !0),
        dv.setBigUint64(A_(82126352), 0n, !0),
        dv.setBigUint64(A_(82126360), BigInt(100664320), !0),
        dv.setBigUint64(A_(82126368), BigInt(100664448), !0),
        dv.setBigUint64(A_(82126376), BigInt(100664448), !0),
        dv.setBigUint64(A_(82126384), 7n, !0),
        dv.setBigUint64(A_(82126392), 8n, !0),
        log("[pre-entry] raw-input held-keys map @0x4e52600 constructed (8 buckets)"));
    }
    const MAGIC = 0x2b992ddfa232n;
    for (const A of [A_(76537792), A_(82109120), A_(82546752), A_(82145280)]) {
      const v = dv.getBigUint64(A, !0);
      v !== MAGIC &&
        (dv.setBigUint64(A, A === A_(82145280) ? 0n : MAGIC, !0),
        log(`[encslot] 0x${A.toString(16)}: 0x${v.toString(16)} → ${A === A_(82145280) ? "0" : "sentinel"}`));
    }
  }
  if (o.preEntry)
    try {
      o.preEntry({ exp, shimObj });
    } catch (eP) {
      if (eP && eP.threadYield) throw eP;
      log("[pre-entry] FAILED: " + String((eP && eP.message) || eP).slice(0, 300));
    }
  log(`[boot] entry: ${entry} (swap=${o.swap})`);
  const state = {
    exp,
    shimObj,
    calls,
    missing,
    fmod,
    get frames() {
      return frames;
    },
  };
  (o.onReady && o.onReady(state), (g.value -= 8n));
  const tE = performance.now();
  let result;
  try {
    const args = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
    let raw;
    if (o.swap === "jspi") raw = await WebAssembly.promising(exp[entry])(...args);
    else if (o.swap === "loop") {
      const sp0 = cs ? cs.value : 0;
      resumedAt = performance.now();
      try {
        raw = exp[entry](...args);
      } catch (eY) {
        if (eY !== LOOP_YIELD) throw eY;
        for (
          cs && (cs.value = sp0),
            resetSideStacks(),
            log(
              `[boot] frame loop: main loop yielded at frame ${frames} after ${((performance.now() - tE) / 1e3).toFixed(1)}s`,
            );
          ;
        ) {
          (await o.present(), (resumedAt = performance.now()));
          try {
            (exp.c_resume(), (raw = [0n, 0n]));
            break;
          } catch (eY2) {
            if (eY2 !== LOOP_YIELD) throw eY2;
            (cs && (cs.value = sp0), resetSideStacks());
          }
        }
      }
    } else raw = exp[entry](...args);
    (log(
      `[boot] entry RETURNED ${Array.isArray(raw) ? raw[0] : raw} after ${((performance.now() - tE) / 1e3).toFixed(1)}s, frames=${frames}`,
    ),
      (result = { returned: raw, frames }));
  } catch (err) {
    if (err && err.smokeStop)
      (log(`[boot] smoke stop after ${frames} frames, ${((performance.now() - tE) / 1e3).toFixed(1)}s`),
        (result = { stopped: !0, frames }));
    else {
      const dv = dvM();
      log(
        `[boot] TRAP after ${((performance.now() - tE) / 1e3).toFixed(1)}s, frames=${frames}: ${String((err && err.message) || err).slice(0, 300)}`,
      );
      try {
        log(
          `[trap] last load=0x${(dv.getUint32(262352, !0) >>> 0).toString(16)} tblIdx=0x${(dv.getUint32(262336, !0) >>> 0).toString(16)} lastTarget=0x${(dv.getUint32(262376, !0) >>> 0).toString(16)}`,
        );
      } catch {}
      (err &&
        err.stack &&
        log(
          `[trap] stack:
` +
            String(err.stack)
              .split(
                `
`,
              )
              .slice(0, 25).join(`
`),
        ),
        (result = { error: String((err && err.message) || err), stack: String((err && err.stack) || ""), frames }));
    }
  }
  return ((g.value += 8n), result);
}
