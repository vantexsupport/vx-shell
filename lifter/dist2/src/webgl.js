const GL_ARRAY_BUFFER = 34962,
  GL_ELEMENT_ARRAY_BUFFER = 34963,
  GL_STREAM_DRAW = 35040,
  GL_FRAGMENT_SHADER = 35632,
  GL_VERTEX_SHADER = 35633,
  GL_TEXTURE_2D = 3553,
  GL_TEXTURE_CUBE_MAP = 34067,
  GL_TEXTURE0 = 33984,
  GL_FRAMEBUFFER = 36160,
  GL_READ_FRAMEBUFFER = 36008,
  GL_DRAW_FRAMEBUFFER = 36009,
  GL_RENDERBUFFER = 36161,
  GL_UNSIGNED_BYTE = 5121,
  GL_BYTE = 5120,
  GL_SHORT = 5122,
  GL_UNSIGNED_SHORT = 5123,
  GL_INT = 5124,
  GL_UNSIGNED_INT = 5125,
  GL_FLOAT = 5126,
  GL_DOUBLE = 5130,
  GL_HALF_FLOAT = 5131,
  GL_UNSIGNED_SHORT_4_4_4_4 = 32819,
  GL_UNSIGNED_SHORT_5_5_5_1 = 32820,
  GL_UNSIGNED_SHORT_5_6_5 = 33635,
  GL_UNSIGNED_INT_8_8_8_8 = 32821,
  GL_UNSIGNED_INT_8_8_8_8_REV = 33639,
  GL_ALPHA = 6406,
  GL_RGB = 6407,
  GL_RGBA = 6408,
  GL_LUMINANCE = 6409,
  GL_LUMINANCE_ALPHA = 6410,
  GL_BGR = 32992,
  GL_BGRA = 32993,
  GL_RED = 6403,
  GL_RG = 33319,
  GL_DEPTH_COMPONENT = 6402,
  GL_DEPTH_STENCIL = 34041,
  GL_UNPACK_ALIGNMENT = 3317,
  GL_PACK_ALIGNMENT = 3333,
  GL_UNPACK_ROW_LENGTH = 3314,
  GL_COMPILE_STATUS = 35713,
  GL_LINK_STATUS = 35714,
  GL_INFO_LOG_LENGTH = 35716,
  GL_SHADER_SOURCE_LENGTH = 35720,
  GL_ACTIVE_UNIFORM_MAX_LENGTH = 35719,
  GL_ACTIVE_ATTRIBUTE_MAX_LENGTH = 35722,
  GL_ACTIVE_UNIFORMS = 35718,
  GL_ACTIVE_ATTRIBUTES = 35721,
  GL_INVALID_ENUM = 1280,
  GL_INVALID_VALUE = 1281,
  GL_INVALID_OPERATION = 1282,
  GL_FRAMEBUFFER_ATTACHMENT_OBJECT_NAME = 36049,
  GL_FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE = 36048,
  WEBGL_CAPS = new Set([3042, 2884, 2929, 3024, 32823, 32926, 32928, 3089, 2960, 35977]),
  WEBGL_PNAMES = new Set([
    33902, 33901, 3413, 3042, 32773, 32970, 32968, 34877, 32777, 32971, 32969, 3412, 3106, 3107, 2884, 2885, 3414, 2931,
    2932, 2928, 2929, 2930, 3024, 2886, 33170, 3411, 2849, 35661, 34076, 36349, 34024, 34930, 3379, 36348, 34921, 35660,
    36347, 3386, 3333, 32824, 32823, 10752, 3410, 32936, 32937, 32939, 32938, 3088, 3089, 34817, 34816, 34818, 34819,
    36003, 36004, 36005, 3415, 2961, 2964, 2962, 2965, 2966, 2967, 2960, 2963, 2968, 3408, 3317, 2978, 32883, 35071,
    36063, 34852, 36183, 35658, 35657, 36203, 33001, 33e3, 3314, 3330, 3315, 3316, 3331, 3332, 34045, 35977, 35738,
    35739,
  ]),
  DESKTOP_PNAMES = {
    34018: [8],
    33307: [2],
    33308: [1],
    33309: [0],
    33310: [0],
    37158: [0],
    3009: [519],
    3010: [0],
    2850: [1, 1],
    2851: [1],
    2834: [1, 1],
    2835: [1],
    3378: [16],
    3377: [8],
    3382: [32],
    3384: [2],
    35659: [60],
    34929: [8],
    3122: [1],
    3344: [0],
    3345: [0],
  },
  f32buf = new Float32Array(1),
  u32buf = new Uint32Array(f32buf.buffer),
  f64buf = new Float64Array(1),
  u64buf = new BigUint64Array(f64buf.buffer),
  TWO32 = 4294967296;
export function argI(x) {
  return typeof x == "bigint" ? Number(BigInt.asIntN(32, x)) : Number(x) | 0;
}
export function argU(x) {
  return typeof x == "bigint" ? Number(BigInt.asUintN(32, x)) : Number(x) >>> 0;
}
export function argF(x) {
  return x == null
    ? 0
    : typeof x == "bigint"
      ? ((u32buf[0] = Number(BigInt.asUintN(32, x))), f32buf[0])
      : Number.isInteger(x)
        ? ((u32buf[0] = ((x % TWO32) + TWO32) % TWO32), f32buf[0])
        : x;
}
export function argD(x) {
  if (x == null) return 0;
  if (typeof x == "number" && !Number.isInteger(x)) return x;
  const b = BigInt.asUintN(64, typeof x == "bigint" ? x : BigInt(x));
  return b < 0x100000000n && b !== 0n ? ((u32buf[0] = Number(b)), f32buf[0]) : ((u64buf[0] = b), f64buf[0]);
}
export function f32bits(v) {
  return ((f32buf[0] = v), BigInt(u32buf[0]));
}
export function fixShaderSource(src, type) {
  const lines = src.replace(
    /\r\n?/g,
    `
`,
  ).split(`
`);
  let esVersion = null;
  const out = [];
  for (const l of lines) {
    const t = l.trim(),
      mv = /^#\s*version\s+(\d+)(\s+es)?/.exec(t);
    if (mv) {
      mv[2] && mv[1] === "300" && (esVersion = "#version 300 es");
      continue;
    }
    /^#\s*(define|undef)\s+(lowp|mediump|highp)\b/.test(t) ||
      (type === 35632
        ? out.push(l.replace(/\bprecision\s+(lowp|mediump)\s+float\s*;/g, "precision highp float;"))
        : out.push(l));
  }
  if (type === 35632) {
    let at = 0,
      depth = 0,
      lastExtDepth = -1;
    for (let i = 0; i < out.length; i++) {
      const t = out[i].trim();
      /^#\s*if/.test(t)
        ? depth++
        : /^#\s*endif/.test(t)
          ? (depth--, lastExtDepth > 0 && depth === 0 && ((at = i + 1), (lastExtDepth = -1)))
          : /^#\s*extension\b/.test(t) && (depth === 0 ? (at = i + 1) : (lastExtDepth = depth));
    }
    out.splice(at, 0, "precision highp float;");
  }
  return (
    esVersion && out.unshift(esVersion),
    out.join(`
`)
  );
}
function typeSize(t) {
  switch (t) {
    case 5120:
    case 5121:
      return 1;
    case 5122:
    case 5123:
    case 5131:
      return 2;
    case 5130:
      return 8;
    default:
      return 4;
  }
}
export function installWebGL(e, host, gl, opts = {}) {
  const log = opts.log ?? ((s) => console.warn(s)),
    once = new Set(),
    logOnce = (k, s) => {
      once.has(k) || (once.add(k), log("[webgl] " + (s ?? k)));
    },
    sa = (i) => host.stackArg(i),
    P = (name) => "opengl32.dll!" + name,
    implemented = new Set(),
    def = (name, f) => {
      (implemented.add(name),
        (e[P(name)] = (a0, a1, a2, a3, a4, a5, a6, a7) => {
          const r = f(a0, a1, a2, a3, a4, a5, a6, a7);
          return typeof r == "bigint"
            ? r
            : typeof r == "number"
              ? Number.isFinite(r)
                ? BigInt(Math.trunc(r))
                : 0n
              : typeof r == "boolean" && r
                ? 1n
                : 0n;
        }));
    },
    isShared = (u) => typeof SharedArrayBuffer < "u" && u.buffer instanceof SharedArrayBuffer,
    bytes = (p, n) => {
      const u = host.u8();
      if (p <= 0 || n <= 0) return new Uint8Array(0);
      const end = Math.min(u.length, p + n),
        v = u.subarray(p, Math.max(p, end));
      return isShared(u) ? v.slice() : v;
    },
    sharedViews =
      !!opts.sharedViews &&
      typeof SharedArrayBuffer < "u" &&
      (() => {
        try {
          const b = gl.createBuffer();
          return (
            gl.bindBuffer(34962, b),
            gl.bufferData(34962, new Uint8Array(new SharedArrayBuffer(16)), 35040),
            gl.bindBuffer(34962, null),
            gl.deleteBuffer(b),
            !0
          );
        } catch {
          return !1;
        }
      })(),
    bufBytes = (p, n) => {
      if (!sharedViews || p <= 0 || n <= 0) return bytes(p, n);
      const u = host.u8();
      return u.subarray(p, Math.max(p, Math.min(u.length, p + n)));
    },
    copyBytes = (p, n) => {
      const u = host.u8();
      return u.slice(p, Math.min(u.length, p + n));
    },
    cstr = (p, max = 1 << 20) => {
      if (!p) return "";
      const u = host.u8();
      let end = p;
      const lim = Math.min(u.length, p + max);
      for (; end < lim && u[end] !== 0;) end++;
      return utf8.decode(u.slice(p, end));
    },
    utf8 = new TextDecoder(),
    okPtr = (p, n) => p > 0 && p + n <= host.u8().length,
    w32 = (p, v) => {
      okPtr(p, 4) && host.dv().setInt32(p, v | 0, !0);
    },
    wF = (p, v) => {
      okPtr(p, 4) && host.dv().setFloat32(p, v, !0);
    },
    w8 = (p, v) => {
      okPtr(p, 1) && (host.u8()[p] = v & 255);
    },
    readF32s = (p, n) => {
      const out = new Float32Array(n);
      if (!okPtr(p, n * 4)) return out;
      const dv = host.dv();
      for (let i = 0; i < n; i++) out[i] = dv.getFloat32(p + 4 * i, !0);
      return out;
    },
    readI32s = (p, n) => {
      const out = new Int32Array(n);
      if (!okPtr(p, n * 4)) return out;
      const dv = host.dv();
      for (let i = 0; i < n; i++) out[i] = dv.getInt32(p + 4 * i, !0);
      return out;
    },
    writeStr = (s, bufSize, lenP, bufP) => {
      const b = new TextEncoder().encode(s),
        n = bufSize > 0 ? Math.min(b.length, bufSize - 1) : 0;
      if (bufP && bufSize > 0 && okPtr(bufP, n + 1)) {
        const u = host.u8();
        (u.set(b.subarray(0, n), bufP), (u[bufP + n] = 0));
      }
      lenP && w32(lenP, n);
    },
    textures = new Map(),
    buffers = new Map(),
    framebuffers = new Map(),
    renderbuffers = new Map(),
    shaders = new Map(),
    programs = new Map(),
    vaos = new Map();
  let nextTex = 1,
    nextBuf = 1,
    nextFb = 1,
    nextRb = 1,
    nextSo = 1,
    nextVao = 1;
  const reverse = (m, obj, pick = (v) => v) => {
      if (!obj) return 0;
      for (const [k, v] of m) if (pick(v) === obj) return k;
      return 0;
    },
    genNames = (n, p, make) => {
      for (let i = 0; i < n && i < 65536; i++) w32(p + 4 * i, make());
    },
    readNames = (n, p) => Array.from(readI32s(p, Math.max(0, Math.min(n, 65536)))).map((x) => x >>> 0),
    getTex = (n) => {
      if (!n) return null;
      let t = textures.get(n);
      return (t || ((t = gl.createTexture()), textures.set(n, t), n >= nextTex && (nextTex = n + 1)), t);
    },
    getBuf = (n) => {
      if (!n) return null;
      let b = buffers.get(n);
      return (
        b || ((b = { obj: gl.createBuffer(), shadow: null }), buffers.set(n, b), n >= nextBuf && (nextBuf = n + 1)),
        b
      );
    },
    getFb = (n) => {
      if (!n) return null;
      let f = framebuffers.get(n);
      return (f || ((f = gl.createFramebuffer()), framebuffers.set(n, f), n >= nextFb && (nextFb = n + 1)), f);
    },
    getRb = (n) => {
      if (!n) return null;
      let r = renderbuffers.get(n);
      return (r || ((r = gl.createRenderbuffer()), renderbuffers.set(n, r), n >= nextRb && (nextRb = n + 1)), r);
    },
    maxAttribs = Math.max(8, Math.min(32, Number(gl.getParameter(34921)) || 16)),
    newVAO = (obj) => ({
      obj,
      element: 0,
      attribs: Array.from({ length: maxAttribs }, () => ({
        enabled: !1,
        size: 4,
        type: 5126,
        norm: !1,
        stride: 0,
        ptr: 0,
        buffer: 0,
        glOn: !1,
      })),
    }),
    defaultVAO = newVAO(null);
  let vao = defaultVAO,
    vaoName = 0,
    arrayBuffer = 0,
    curProgram = 0,
    activeUnit = 0,
    drawFb = 0,
    readFb = 0,
    curRb = 0;
  const texUnits = Array.from({ length: 32 }, () => ({ t2d: 0, cube: 0 })),
    caps = new Map([[3024, !0]]);
  let unpackAlign = 4,
    packAlign = 4,
    unpackRowLen = 0,
    unpackSkipRows = 0,
    unpackSkipPixels = 0,
    pendingError = 0;
  const setErr = (code) => {
      pendingError || (pendingError = code);
    },
    streamVB = gl.createBuffer(),
    streamIB = gl.createBuffer();
  let scratch = new Uint8Array(65536);
  const ensureScratch = (n) => {
      if (scratch.length < n) {
        let s = scratch.length;
        for (; s < n;) s *= 2;
        scratch = new Uint8Array(s);
      }
    },
    capFn = (on) => (cap) => {
      const c = argU(cap);
      (caps.set(c, on),
        WEBGL_CAPS.has(c)
          ? on
            ? gl.enable(c)
            : gl.disable(c)
          : logOnce(
              "cap" + c.toString(16),
              `gl${on ? "En" : "Dis"}able(0x${c.toString(16)}) is desktop-only - shadowed`,
            ));
    };
  (def("glEnable", capFn(!0)),
    def("glDisable", capFn(!1)),
    def("glIsEnabled", (cap) => (caps.get(argU(cap)) ? 1 : 0)),
    def("glBlendFunc", (s, d) => gl.blendFunc(argU(s), argU(d))),
    def("glBlendFuncSeparate", (a, b, c, d) => gl.blendFuncSeparate(argU(a), argU(b), argU(c), argU(d))),
    def("glBlendEquation", (m) => gl.blendEquation(argU(m))),
    def("glBlendEquationSeparate", (m, n) => gl.blendEquationSeparate(argU(m), argU(n))),
    def("glBlendColor", (_0, _1, _2, _3, r, g, b, a) => gl.blendColor(argF(r), argF(g), argF(b), argF(a))),
    def("glDepthFunc", (f) => gl.depthFunc(argU(f))));
  const ds = {
      func: gl.getParameter(2962),
      ref: gl.getParameter(2967),
      vmask: gl.getParameter(2963),
      fail: gl.getParameter(2964),
      zfail: gl.getParameter(2965),
      zpass: gl.getParameter(2966),
      wmask: gl.getParameter(2968),
      depth: gl.getParameter(2930) ? 1 : 0,
    },
    front = (fc) => fc !== 1029;
  (def("glDepthMask", (f) => {
    ((ds.depth = argU(f) & 255 ? 1 : 0), gl.depthMask(!!ds.depth));
  }),
    def("glDepthRange", (_0, _1, _2, _3, n, f) => gl.depthRange(argD(n), argD(f))),
    def("glDepthRangef", (_0, _1, _2, _3, n, f) => gl.depthRange(argF(n), argF(f))));
  let vs = 1;
  const vsr = (a) => (drawFb || vs === 1 ? a : a.map((v) => Math.round(v * vs)));
  globalThis.__gdSetViewScale = (s) => {
    ((vs = s > 0 ? s : 1), gl.viewport(...vsr(clearState.viewport)), gl.scissor(...vsr(clearState.scissor)));
  };
  const clearState = {
    color: [0, 0, 0, 0],
    depth: [1],
    stencil: [0],
    viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
    scissor: Array.from(gl.getParameter(gl.SCISSOR_BOX)),
  };
  (def("glClearDepth", (_0, _1, _2, _3, d) => {
    ((clearState.depth = [argD(d)]), gl.clearDepth(clearState.depth[0]));
  }),
    def("glClearDepthf", (_0, _1, _2, _3, d) => {
      ((clearState.depth = [argF(d)]), gl.clearDepth(clearState.depth[0]));
    }),
    def("glClearColor", (_0, _1, _2, _3, r, g, b, a) => {
      ((clearState.color = [argF(r), argF(g), argF(b), argF(a)]), gl.clearColor(...clearState.color));
    }),
    def("glClearStencil", (s) => {
      ((clearState.stencil = [argI(s)]), gl.clearStencil(clearState.stencil[0]));
    }),
    def("glClear", (m) => gl.clear(argU(m) & 17664)),
    def("glColorMask", (r, g, b, a) =>
      gl.colorMask(!!(argU(r) & 255), !!(argU(g) & 255), !!(argU(b) & 255), !!(argU(a) & 255)),
    ),
    def("glStencilFunc", (f, r, m) => {
      ((ds.func = argU(f)), (ds.ref = argI(r)), (ds.vmask = argU(m)), gl.stencilFunc(ds.func, ds.ref, ds.vmask));
    }),
    def("glStencilFuncSeparate", (fc, f, r, m) => {
      (front(argU(fc)) && ((ds.func = argU(f)), (ds.ref = argI(r)), (ds.vmask = argU(m))),
        gl.stencilFuncSeparate(argU(fc), argU(f), argI(r), argU(m)));
    }),
    def("glStencilOp", (a, b, c) => {
      ((ds.fail = argU(a)), (ds.zfail = argU(b)), (ds.zpass = argU(c)), gl.stencilOp(ds.fail, ds.zfail, ds.zpass));
    }),
    def("glStencilOpSeparate", (fc, a, b, c) => {
      (front(argU(fc)) && ((ds.fail = argU(a)), (ds.zfail = argU(b)), (ds.zpass = argU(c))),
        gl.stencilOpSeparate(argU(fc), argU(a), argU(b), argU(c)));
    }),
    def("glStencilMask", (m) => {
      ((ds.wmask = argU(m)), gl.stencilMask(ds.wmask));
    }),
    def("glStencilMaskSeparate", (fc, m) => {
      (front(argU(fc)) && (ds.wmask = argU(m)), gl.stencilMaskSeparate(argU(fc), argU(m)));
    }),
    def("glViewport", (x, y, w, h) => {
      ((clearState.viewport = [argI(x), argI(y), argI(w), argI(h)]), gl.viewport(...vsr(clearState.viewport)));
    }),
    def("glScissor", (x, y, w, h) => {
      ((clearState.scissor = [argI(x), argI(y), argI(w), argI(h)]), gl.scissor(...vsr(clearState.scissor)));
    }),
    def("glLineWidth", (_0, _1, _2, _3, w) => gl.lineWidth(argF(w))),
    def("glCullFace", (m) => gl.cullFace(argU(m))),
    def("glFrontFace", (m) => gl.frontFace(argU(m))),
    def("glPolygonOffset", (_0, _1, _2, _3, f, u) => gl.polygonOffset(argF(f), argF(u))),
    def("glHint", (t, m) => {
      const tt = argU(t);
      (tt === 33170 || tt === 35723) && gl.hint(tt, argU(m));
    }),
    def("glFlush", () => gl.flush()),
    def("glFinish", () => gl.finish()),
    def("glPixelStorei", (p, v) => {
      const pn = argU(p),
        val = argI(v);
      (pn === 3317 ? (unpackAlign = val) : pn === 3333 ? (packAlign = val) : pn === 3314 ? (unpackRowLen = val) : pn === 3315 ? (unpackSkipRows = val) : pn === 3316 && (unpackSkipPixels = val),
        pn === 3317 || pn === 3333 || (pn >= 3314 && pn <= 3316) || (pn >= 3330 && pn <= 3332)
          ? gl.pixelStorei(pn, val)
          : logOnce("pixelStore" + pn.toString(16), `glPixelStorei(0x${pn.toString(16)}) ignored`));
    }));
  let errQueryAt = -1e9;
  def("glGetError", () => {
    if (pendingError) {
      const r = pendingError;
      return ((pendingError = 0), r);
    }
    const now = performance.now();
    return now - errQueryAt < 250 ? 0 : ((errQueryAt = now), gl.getError());
  });
  const shadowQuery = (pn) => {
      switch (pn) {
        case 34964:
          return [arrayBuffer];
        case 34965:
          return [vao.element];
        case 35725:
          return [curProgram];
        case 36006:
          return [drawFb];
        case 36010:
          return [readFb];
        case 36007:
          return [curRb];
        case 32873:
          return [texUnits[activeUnit].t2d];
        case 34068:
          return [texUnits[activeUnit].cube];
        case 34016:
          return [33984 + activeUnit];
        case 34229:
          return [vaoName];
        case 3317:
          return [unpackAlign];
        case 3333:
          return [packAlign];
        case 3106:
          return clearState.color;
        case 2931:
          return clearState.depth;
        case 2961:
          return clearState.stencil;
        case 2978:
          return clearState.viewport;
        case 3088:
          return clearState.scissor;
        case 2962:
          return [ds.func];
        case 2967:
          return [ds.ref];
        case 2963:
          return [ds.vmask];
        case 2964:
          return [ds.fail];
        case 2965:
          return [ds.zfail];
        case 2966:
          return [ds.zpass];
        case 2968:
          return [ds.wmask];
        case 2930:
          return [ds.depth];
        case 2960:
          return [caps.get(2960) ? 1 : 0];
      }
      return DESKTOP_PNAMES[pn]
        ? DESKTOP_PNAMES[pn]
        : !WEBGL_PNAMES.has(pn) && caps.has(pn)
          ? [caps.get(pn) ? 1 : 0]
          : null;
    },
    query = (pn) => {
      const s = shadowQuery(pn);
      if (s) return s;
      if (!WEBGL_PNAMES.has(pn))
        return (logOnce("pname" + pn.toString(16), `glGet*(0x${pn.toString(16)}) unknown pname → 0`), [0]);
      const v = gl.getParameter(pn);
      return v == null
        ? [0]
        : typeof v == "boolean"
          ? [v ? 1 : 0]
          : typeof v == "number"
            ? [v]
            : typeof v == "object" && typeof v.length == "number"
              ? Array.from(v, (x) => (typeof x == "boolean" ? (x ? 1 : 0) : Number(x)))
              : [0];
    };
  if (
    (def("glGetIntegerv", (p, out) => {
      const o = argU(out);
      query(argU(p)).forEach((v, i) => w32(o + 4 * i, Math.round(v)));
    }),
    def("glGetFloatv", (p, out) => {
      const o = argU(out);
      query(argU(p)).forEach((v, i) => wF(o + 4 * i, v));
    }),
    def("glGetBooleanv", (p, out) => {
      const o = argU(out);
      query(argU(p)).forEach((v, i) => w8(o + i, v ? 1 : 0));
    }),
    host.alloc)
  ) {
    const strCache = new Map(),
      strings = {
        7936: "WebWasm",
        7937: "WebGL2",
        7938: "2.1.0 WebGL",
        35724: "1.20",
        7939: "GL_ARB_framebuffer_object GL_EXT_framebuffer_object GL_ARB_vertex_buffer_object GL_ARB_shader_objects GL_ARB_texture_non_power_of_two GL_EXT_bgra GL_OES_packed_depth_stencil GL_EXT_packed_depth_stencil GL_ARB_vertex_array_object GL_ARB_draw_elements_base_vertex",
        ...(opts.strings ?? {}),
      },
      gstr = (s) => {
        let p = strCache.get(s);
        if (p) return p;
        const b = new TextEncoder().encode(s);
        p = Number(host.alloc(b.length + 1));
        const u = host.u8();
        return (u.set(b, p), (u[p + b.length] = 0), strCache.set(s, p), p);
      };
    (def("glGetString", (n) => {
      const s = strings[argU(n)];
      return s === void 0 ? 0 : gstr(s);
    }),
      def("glGetStringi", (n, i) => {
        if (argU(n) !== 7939) return 0;
        const l = strings[7939].split(" "),
          k = argU(i);
        return k < l.length ? gstr(l[k]) : 0;
      }));
  }
  (def("glGenTextures", (n, p) =>
    genNames(argI(n), argU(p), () => {
      const k = nextTex++;
      return (textures.set(k, gl.createTexture()), k);
    }),
  ),
    def("glDeleteTextures", (n, p) => {
      for (const k of readNames(argI(n), argU(p))) {
        const t = textures.get(k);
        if (t) {
          (gl.deleteTexture(t), textures.delete(k));
          for (const u of texUnits) (u.t2d === k && (u.t2d = 0), u.cube === k && (u.cube = 0));
        }
      }
    }),
    def("glIsTexture", (n) => (textures.has(argU(n)) ? 1 : 0)),
    def("glActiveTexture", (u) => {
      ((activeUnit = Math.max(0, Math.min(31, argU(u) - 33984))), gl.activeTexture(33984 + activeUnit));
    }),
    def("glBindTexture", (t, n) => {
      const tg = argU(t),
        k = argU(n);
      if (tg === 3553) texUnits[activeUnit].t2d = k;
      else if (tg === 34067) texUnits[activeUnit].cube = k;
      else {
        logOnce("bindtex" + tg.toString(16), `glBindTexture target 0x${tg.toString(16)} unsupported`);
        return;
      }
      gl.bindTexture(tg, getTex(k));
    }),
    def("glTexParameteri", (t, p, v) => {
      const pn = argU(p);
      let val = argI(v);
      if (pn !== 33169) {
        if (((val === 10496 || val === 33069) && (val = 33071), pn === 34046)) {
          logOnce("aniso", "TEXTURE_MAX_ANISOTROPY ignored");
          return;
        }
        gl.texParameteri(argU(t), pn, val);
      }
    }),
    def("glTexParameterf", (t, p, _2, _3, _4, _5, v) => {
      const pn = argU(p);
      pn === 33169 || pn === 34046 || gl.texParameterf(argU(t), pn, argF(v));
    }),
    def("glGenerateMipmap", (t) => gl.generateMipmap(argU(t))));
  const pixFmt = (format, type) => {
      let swz = !1;
      if (
        (format === 32993 && ((format = 6408), (swz = !0)),
        format === 32992 && ((format = 6407), (swz = !0)),
        type === 33639 && (type = 5121),
        type === 32821)
      )
        return (logOnce("8888", "UNSIGNED_INT_8_8_8_8 (byte-reversed) textures unsupported"), null);
      let comps = 0;
      switch (format) {
        case 6406:
        case 6409:
        case 6403:
        case 6402:
          comps = 1;
          break;
        case 6410:
        case 33319:
          comps = 2;
          break;
        case 6407:
          comps = 3;
          break;
        case 6408:
          comps = 4;
          break;
        case 34041:
          comps = 1;
          break;
        default:
          return null;
      }
      let bpp;
      switch (type) {
        case 5121:
        case 5120:
          bpp = comps;
          break;
        case 32819:
        case 32820:
        case 33635:
          bpp = 2;
          break;
        case 5126:
          bpp = comps * 4;
          break;
        case 5131:
        case 36193:
          ((bpp = comps * 2), (type = 5131));
          break;
        case 5123:
        case 5122:
          bpp = comps * 2;
          break;
        case 5125:
        case 5124:
        case 34042:
          bpp = comps * 4;
          break;
        default:
          return null;
      }
      return { fmt: format, type, bpp, swizzleBGR: swz };
    },
    pixelView = (ptr, w, h, pf) => {
      if (!ptr) return null;
      const rowBytes = (unpackRowLen > 0 ? unpackRowLen : w) * pf.bpp,
        stride = Math.ceil(rowBytes / unpackAlign) * unpackAlign,
        total = h > 0 ? stride * (h - 1 + unpackSkipRows) + (w + unpackSkipPixels) * pf.bpp : 0;
      let b = pf.swizzleBGR || ptr & 3 ? copyBytes(ptr, total) : bytes(ptr, total);
      if (b.length < total) {
        const c = new Uint8Array(total);
        (c.set(b), (b = c));
      }
      if (pf.swizzleBGR) {
        const comps = pf.bpp;
        for (let y = 0; y < h; y++)
          for (let x = 0, o = (y + unpackSkipRows) * stride + unpackSkipPixels * comps; x < w; x++, o += comps) {
            const t = b[o];
            ((b[o] = b[o + 2]), (b[o + 2] = t));
          }
      }
      switch (pf.type) {
        case 32819:
        case 32820:
        case 33635:
        case 5123:
        case 5131:
          return new Uint16Array(b.buffer, b.byteOffset, total >> 1);
        case 5122:
          return new Int16Array(b.buffer, b.byteOffset, total >> 1);
        case 5126:
          return new Float32Array(b.buffer, b.byteOffset, total >> 2);
        case 5125:
        case 34042:
          return new Uint32Array(b.buffer, b.byteOffset, total >> 2);
        case 5124:
          return new Int32Array(b.buffer, b.byteOffset, total >> 2);
        case 5120:
          return new Int8Array(b.buffer, b.byteOffset, total);
        default:
          return b;
      }
    },
    internalFor = (ifmt, pf) => {
      if (pf.type === 5121 || pf.type === 32819 || pf.type === 32820 || pf.type === 33635) {
        if ([6408, 6407, 6406, 6409, 6410].includes(pf.fmt)) return pf.fmt;
        if (pf.fmt === 6403) return 33321;
        if (pf.fmt === 33319) return 33323;
      }
      return pf.fmt === 6402
        ? pf.type === 5126
          ? 36012
          : pf.type === 5123
            ? 33189
            : 33190
        : pf.fmt === 34041
          ? 35056
          : pf.type === 5126
            ? pf.fmt === 6408
              ? 34836
              : pf.fmt === 6407
                ? 34837
                : 33326
            : pf.type === 5131
              ? pf.fmt === 6408
                ? 34842
                : pf.fmt === 6407
                  ? 34843
                  : 33325
              : ifmt;
    };
  let texNotes = 0,
    texNotesC = 0;
  const texNote = (fn, w, h, format, type, pf, pv, ifmt) => {
    if (!pv || !(pv instanceof Uint8Array)) return;
    if (pf.fmt === 6408 || pf.fmt === 6407) {
      if (texNotesC >= 10) return;
      texNotesC++;
    } else if (texNotes >= 40) return;
    else texNotes++;
    let nz = 0;
    for (let i = 0; i < pv.length; i++) pv[i] && nz++;
    log(`[webgl] ${fn} ${w}x${h} fmt 0x${format.toString(16)} type 0x${type.toString(16)} ifmt 0x${(ifmt >>> 0).toString(16)} bytes ${pv.length} nonzero ${nz}`);
  };
  (def("glTexImage2D", (t, l, ifmt, w) => {
    const target = argU(t),
      level = argI(l),
      width = argI(w),
      height = argI(sa(4)),
      border = argI(sa(5)),
      format = argU(sa(6)),
      type = argU(sa(7)),
      ptr = argU(sa(8)),
      pf = pixFmt(format, type);
    if (!pf) {
      (logOnce(
        `teximg${format}/${type}`,
        `glTexImage2D format 0x${format.toString(16)}/type 0x${type.toString(16)} unsupported`,
      ),
        setErr(1280));
      return;
    }
    const pv = pixelView(ptr, width, height, pf);
    texNote("texImage2D", width, height, format, type, pf, pv, argI(ifmt));
    gl.texImage2D(target, level, internalFor(argI(ifmt), pf), width, height, border, pf.fmt, pf.type, pv);
  }),
    def("glTexSubImage2D", (t, l, x, y) => {
      const width = argI(sa(4)),
        height = argI(sa(5)),
        format = argU(sa(6)),
        type = argU(sa(7)),
        ptr = argU(sa(8)),
        pf = pixFmt(format, type);
      if (!pf || !ptr) {
        pf ||
          logOnce(
            `texsub${format}/${type}`,
            `glTexSubImage2D format 0x${format.toString(16)}/0x${type.toString(16)} unsupported`,
          );
        return;
      }
      const pv = pixelView(ptr, width, height, pf);
      texNote("texSubImage2D", width, height, format, type, pf, pv, 0);
      gl.texSubImage2D(argU(t), argI(l), argI(x), argI(y), width, height, pf.fmt, pf.type, pv);
    }),
    def("glCompressedTexImage2D", (t, l, ifmt) => {
      logOnce(
        "compressed",
        `glCompressedTexImage2D(0x${argU(ifmt).toString(16)}) skipped - compressed textures unsupported`,
      );
    }),
    def("glCompressedTexSubImage2D", () => logOnce("compressedsub", "glCompressedTexSubImage2D skipped")),
    def("glCopyTexImage2D", (t, l, ifmt, x) => {
      gl.copyTexImage2D(
        argU(t),
        argI(l),
        argU(ifmt) === 4 ? 6408 : argU(ifmt) === 3 ? 6407 : argU(ifmt),
        argI(x),
        argI(sa(4)),
        argI(sa(5)),
        argI(sa(6)),
        argI(sa(7)),
      );
    }),
    def("glCopyTexSubImage2D", (t, l, xo, yo) =>
      gl.copyTexSubImage2D(argU(t), argI(l), argI(xo), argI(yo), argI(sa(4)), argI(sa(5)), argI(sa(6)), argI(sa(7))),
    ),
    def("glReadPixels", (x, y, w, h) => {
      const width = argI(w),
        height = argI(h),
        format = argU(sa(4)),
        type = argU(sa(5)),
        ptr = argU(sa(6));
      if (width <= 0 || height <= 0 || !ptr) return;
      const rgba = new Uint8Array(width * height * 4);
      gl.readPixels(argI(x), argI(y), width, height, 6408, 5121, rgba);
      const pf = pixFmt(format, type);
      (!pf || pf.type !== 5121) &&
        logOnce(
          "readpx" + format + "/" + type,
          `glReadPixels format 0x${format.toString(16)}/0x${type.toString(16)} → zeros`,
        );
      const comps = pf && pf.type === 5121 ? pf.bpp : 4,
        stride = Math.ceil((width * comps) / packAlign) * packAlign;
      if (!okPtr(ptr, stride * (height - 1) + width * comps)) return;
      const u = host.u8();
      for (let r = 0; r < height; r++)
        for (let c = 0; c < width; c++) {
          const s = (r * width + c) * 4,
            d = ptr + r * stride + c * comps;
          if (!pf || pf.type !== 5121) {
            for (let k = 0; k < comps; k++) u[d + k] = 0;
            continue;
          }
          const R = pf.swizzleBGR ? rgba[s + 2] : rgba[s],
            G = rgba[s + 1],
            B = pf.swizzleBGR ? rgba[s] : rgba[s + 2],
            A = rgba[s + 3];
          switch (pf.fmt) {
            case 6408:
              ((u[d] = R), (u[d + 1] = G), (u[d + 2] = B), (u[d + 3] = A));
              break;
            case 6407:
              ((u[d] = R), (u[d + 1] = G), (u[d + 2] = B));
              break;
            case 6406:
              u[d] = A;
              break;
            case 6409:
            case 6403:
              u[d] = R;
              break;
            case 6410:
              ((u[d] = R), (u[d + 1] = A));
              break;
            default:
              for (let k = 0; k < comps; k++) u[d + k] = 0;
          }
        }
    }),
    def("glGenBuffers", (n, p) =>
      genNames(argI(n), argU(p), () => {
        const k = nextBuf++;
        return (buffers.set(k, { obj: gl.createBuffer(), shadow: null }), k);
      }),
    ),
    def("glDeleteBuffers", (n, p) => {
      for (const k of readNames(argI(n), argU(p))) {
        const b = buffers.get(k);
        if (b) {
          (gl.deleteBuffer(b.obj),
            buffers.delete(k),
            arrayBuffer === k && (arrayBuffer = 0),
            vao.element === k && (vao.element = 0));
          for (const at of vao.attribs) at.buffer === k && (at.buffer = 0);
        }
      }
    }),
    def("glIsBuffer", (n) => (buffers.has(argU(n)) ? 1 : 0)));
  const bindBuf = (target, k) => {
    (target === 34962 ? (arrayBuffer = k) : target === 34963 && (vao.element = k),
      gl.bindBuffer(target, getBuf(k)?.obj ?? null));
  };
  def("glBindBuffer", (t, n) => bindBuf(argU(t), argU(n)));
  const attribStack = [],
    clientStack = [];
  (def("glPushAttrib", () => {
    if (attribStack.length >= 16) return;
    attribStack.push({
      caps: new Map(caps),
      blend: [32969, 32968, 32971, 32970].map((p) => gl.getParameter(p)),
      beq: [gl.getParameter(32777), gl.getParameter(34877)],
      dfunc: gl.getParameter(2932),
      ds: { ...ds },
      viewport: [...clearState.viewport],
      scissor: [...clearState.scissor],
      cmask: Array.from(gl.getParameter(3107)),
      color: [...clearState.color],
      unit: activeUnit,
      tex: texUnits.slice(0, 8).map((u) => ({ ...u })),
    });
  }),
    def("glPopAttrib", () => {
      const s = attribStack.pop();
      if (!s) return;
      for (const [c, on] of s.caps) caps.get(c) !== on && (caps.set(c, on), WEBGL_CAPS.has(c) && (on ? gl.enable(c) : gl.disable(c)));
      for (const [c] of caps) s.caps.has(c) || (caps.delete(c), WEBGL_CAPS.has(c) && gl.disable(c));
      (gl.blendFuncSeparate(...s.blend),
        gl.blendEquationSeparate(...s.beq),
        gl.depthFunc(s.dfunc),
        Object.assign(ds, s.ds),
        gl.depthMask(!!ds.depth),
        gl.stencilFunc(ds.func, ds.ref, ds.vmask),
        gl.stencilOp(ds.fail, ds.zfail, ds.zpass),
        gl.stencilMask(ds.wmask),
        (clearState.viewport = s.viewport),
        gl.viewport(...vsr(s.viewport)),
        (clearState.scissor = s.scissor),
        gl.scissor(...vsr(s.scissor)),
        gl.colorMask(...s.cmask),
        (clearState.color = s.color),
        gl.clearColor(...s.color));
      for (let u = 0; u < 8; u++) {
        const t = s.tex[u],
          cur = texUnits[u];
        if (t.t2d === cur.t2d && t.cube === cur.cube) continue;
        (gl.activeTexture(33984 + u),
          t.t2d !== cur.t2d && ((cur.t2d = t.t2d), gl.bindTexture(3553, getTex(t.t2d))),
          t.cube !== cur.cube && ((cur.cube = t.cube), gl.bindTexture(34067, getTex(t.cube))));
      }
      ((activeUnit = s.unit), gl.activeTexture(33984 + activeUnit));
    }),
    def("glPushClientAttrib", () => {
      clientStack.length < 16 && clientStack.push({ buf: arrayBuffer, on: vao.attribs.map((a) => a && a.enabled), px: [unpackAlign, unpackRowLen, unpackSkipRows, unpackSkipPixels, packAlign] });
    }),
    def("glPopClientAttrib", () => {
      const s = clientStack.pop();
      if (!s) return;
      ([unpackAlign, unpackRowLen, unpackSkipRows, unpackSkipPixels, packAlign] = s.px),
        gl.pixelStorei(3317, unpackAlign),
        gl.pixelStorei(3314, unpackRowLen),
        gl.pixelStorei(3315, unpackSkipRows),
        gl.pixelStorei(3316, unpackSkipPixels),
        gl.pixelStorei(3333, packAlign),
        (s.buf !== arrayBuffer && bindBuf(34962, s.buf)),
        s.on.forEach((on, i) => {
          const at = vao.attribs[i];
          at && !on && at.enabled && ((at.enabled = !1), at.glOn && (gl.disableVertexAttribArray(i), (at.glOn = !1)));
          at && on && (at.enabled = !0);
        });
    }));
  const boundBuf = (target) => {
    const k = target === 34962 ? arrayBuffer : target === 34963 ? vao.element : -1;
    return k === -1 ? null : k ? (buffers.get(k) ?? null) : null;
  };
  (def("glBufferData", (t, s, d, u) => {
    const target = argU(t),
      size = argU(s),
      ptr = argU(d),
      usage = argU(u),
      b = boundBuf(target);
    (b && (b.shadow = target !== 34963 ? null : ptr ? copyBytes(ptr, size) : new Uint8Array(size)),
      ptr ? gl.bufferData(target, b?.shadow ?? bufBytes(ptr, size), usage) : gl.bufferData(target, size, usage));
  }),
    def("glBufferSubData", (t, o, s, d) => {
      const target = argU(t),
        off = argU(o),
        size = argU(s),
        ptr = argU(d);
      if (!ptr || !size) return;
      const data = bufBytes(ptr, size),
        b = boundBuf(target);
      (b?.shadow && off + data.length <= b.shadow.length && b.shadow.set(data, off),
        gl.bufferSubData(target, off, data));
    }),
    def("glEnableVertexAttribArray", (i) => {
      const at = vao.attribs[argU(i)];
      at && (at.enabled = !0);
    }),
    def("glDisableVertexAttribArray", (i) => {
      const k = argU(i),
        at = vao.attribs[k];
      at && ((at.enabled = !1), at.glOn && (gl.disableVertexAttribArray(k), (at.glOn = !1)));
    }),
    def("glVertexAttribPointer", (i, s, t, n) => {
      const idx = argU(i),
        at = vao.attribs[idx];
      if (!at) {
        setErr(1281);
        return;
      }
      ((at.size = argI(s)),
        (at.type = argU(t)),
        (at.norm = !!(argU(n) & 255)),
        (at.stride = argI(sa(4))),
        (at.ptr = argU(sa(5))),
        (at.buffer = arrayBuffer),
        at.size === 32993 &&
          (logOnce("bgra-attr", "glVertexAttribPointer size=GL_BGRA unsupported → 4"), (at.size = 4)),
        at.type === 5130 && logOnce("double-attr", "GL_DOUBLE vertex attributes unsupported"),
        arrayBuffer && gl.vertexAttribPointer(idx, at.size, at.type, at.norm, at.stride, at.ptr));
    }),
    def("glVertexAttrib1f", (i, _1, _2, _3, _4, x) => gl.vertexAttrib1f(argU(i), argF(x))),
    def("glVertexAttrib2f", (i, _1, _2, _3, _4, x, y) => gl.vertexAttrib2f(argU(i), argF(x), argF(y))),
    def("glVertexAttrib3f", (i, _1, _2, _3, _4, x, y, z) => gl.vertexAttrib3f(argU(i), argF(x), argF(y), argF(z))),
    def("glVertexAttrib4f", (i, _1, _2, _3, _4, x, y, z) =>
      gl.vertexAttrib4f(argU(i), argF(x), argF(y), argF(z), argF(sa(4))),
    ),
    def("glVertexAttrib4fv", (i, p) => gl.vertexAttrib4fv(argU(i), readF32s(argU(p), 4))),
    def("glGenVertexArrays", (n, p) =>
      genNames(argI(n), argU(p), () => {
        const k = nextVao++;
        return (vaos.set(k, newVAO(gl.createVertexArray())), k);
      }),
    ),
    def("glBindVertexArray", (n) => {
      const k = argU(n);
      if (!k) {
        ((vao = defaultVAO), (vaoName = 0), gl.bindVertexArray(null));
        return;
      }
      let v = vaos.get(k);
      (v || ((v = newVAO(gl.createVertexArray())), vaos.set(k, v)),
        (vao = v),
        (vaoName = k),
        gl.bindVertexArray(v.obj));
    }),
    def("glDeleteVertexArrays", (n, p) => {
      for (const k of readNames(argI(n), argU(p))) {
        const v = vaos.get(k);
        v && (vao === v && ((vao = defaultVAO), (vaoName = 0)), gl.deleteVertexArray(v.obj), vaos.delete(k));
      }
    }),
    def("glIsVertexArray", (n) => (vaos.has(argU(n)) ? 1 : 0)));
  const prepareAttribs = (lo, hi) => {
    let anyClient = !1;
    const ranges = [];
    if (
      (vao.attribs.forEach((at, idx) => {
        const want = at.enabled && (at.buffer !== 0 || at.ptr !== 0);
        if (
          (want !== at.glOn &&
            (want ? gl.enableVertexAttribArray(idx) : gl.disableVertexAttribArray(idx), (at.glOn = want)),
          !want || at.buffer)
        )
          return;
        anyClient = !0;
        const es = at.size * typeSize(at.type),
          st = at.stride || es;
        ranges.push({ s: at.ptr + lo * st, e: at.ptr + hi * st + es, at, idx });
      }),
      !anyClient)
    )
      return !1;
    const sorted = [...ranges].sort((a, b) => a.s - b.s),
      groups = [];
    for (const r of sorted) {
      const g = groups[groups.length - 1];
      g && r.s <= g.e + 65536 ? (g.e = Math.max(g.e, r.e)) : groups.push({ s: r.s - (r.s % 4), e: r.e, off: 0 });
    }
    let total = 0;
    for (const g of groups) ((g.off = total), (total += (g.e - g.s + 3) & -4));
    ensureScratch(total);
    const u = host.u8();
    for (const g of groups) {
      const s = Math.max(0, g.s),
        e2 = Math.min(u.length, g.e);
      (e2 > s && scratch.set(u.subarray(s, e2), g.off + (s - g.s)),
        (g.s < 0 || g.e > u.length) &&
          logOnce(
            "oob-attr",
            `client vertex array out of guest memory bounds (0x${g.s.toString(16)}..0x${g.e.toString(16)})`,
          ));
    }
    (gl.bindBuffer(34962, streamVB), gl.bufferData(34962, scratch.subarray(0, total), 35040));
    for (const r of ranges) {
      const g = groups.find((gg) => r.s >= gg.s && r.e <= gg.e),
        es = r.at.size * typeSize(r.at.type),
        st = r.at.stride || es;
      gl.vertexAttribPointer(r.idx, r.at.size, r.at.type, r.at.norm, st, g.off + (r.s - g.s));
    }
    return (gl.bindBuffer(34962, getBuf(arrayBuffer)?.obj ?? null), !0);
  };
  def("glDrawArrays", (m, f, c) => {
    const mode = argU(m),
      first = argI(f),
      count = argI(c);
    count <= 0 ||
      (prepareAttribs(first, first + count - 1) ? gl.drawArrays(mode, 0, count) : gl.drawArrays(mode, first, count));
  });
  const drawElements = (m, c, t, p, bv = 0) => {
    const mode = argU(m),
      count = argI(c),
      ptr = argU(p);
    let type = argU(t);
    if (count <= 0) return;
    const isz = type === 5121 ? 1 : type === 5123 ? 2 : 4,
      hasClient = vao.attribs.some((at) => at.enabled && !at.buffer && at.ptr),
      eb = vao.element ? buffers.get(vao.element) : void 0;
    if (!hasClient && eb && !bv) {
      (prepareAttribs(0, 0), gl.drawElements(mode, count, type, ptr));
      return;
    }
    let src;
    eb
      ? ((src = eb.shadow ? eb.shadow.subarray(ptr, ptr + count * isz) : new Uint8Array(0)),
        src.length < count * isz && logOnce("ebshadow", "element buffer without shadow data"))
      : (src = host.u8().subarray(ptr, ptr + count * isz));
    let lo = 2147483647,
      hi = 0;
    bv && (type = 5125);
    const idx = bv
      ? new Uint32Array(count)
      : isz === 1
        ? new Uint8Array(count)
        : isz === 2
          ? new Uint16Array(count)
          : new Uint32Array(count);
    for (let i = 0, o = 0; i < count; i++, o += isz) {
      const v =
        bv +
        (isz === 1
          ? src[o]
          : isz === 2
            ? src[o] | (src[o + 1] << 8)
            : (src[o] | (src[o + 1] << 8) | (src[o + 2] << 16) | (src[o + 3] << 24)) >>> 0);
      ((idx[i] = v ?? 0), v < lo && (lo = v), v > hi && (hi = v));
    }
    if ((lo > hi && ((lo = 0), (hi = 0)), prepareAttribs(lo, hi) && lo)) for (let i = 0; i < count; i++) idx[i] -= lo;
    (gl.bindBuffer(34963, streamIB),
      gl.bufferData(34963, idx, 35040),
      gl.drawElements(mode, count, type, 0),
      gl.bindBuffer(34963, eb?.obj ?? null));
  };
  (def("glDrawElements", (m, c, t, p) => drawElements(m, c, t, p)),
    def("glDrawElementsBaseVertex", (m, c, t, p) => drawElements(m, c, t, p, argI(sa(4)))),
    def("glCreateShader", (t) => {
      const type = argU(t),
        k = nextSo++;
      return (shaders.set(k, { obj: gl.createShader(type), type, source: "", deleted: !1 }), k);
    }),
    def("glDeleteShader", (n) => {
      const s = shaders.get(argU(n));
      s && (gl.deleteShader(s.obj), shaders.delete(argU(n)));
    }),
    def("glIsShader", (n) => (shaders.has(argU(n)) ? 1 : 0)),
    def("glShaderSource", (n, c, strs, lens) => {
      const s = shaders.get(argU(n));
      if (!s) {
        setErr(1281);
        return;
      }
      const count = argI(c),
        sp = argU(strs),
        lp = argU(lens),
        dv = host.dv();
      let src = "";
      for (let i = 0; i < count; i++) {
        const p = Number(dv.getBigUint64(sp + 8 * i, !0) & 0xffffffffn),
          len = lp ? dv.getInt32(lp + 4 * i, !0) : -1;
        if (len >= 0) {
          const b = copyBytes(p, len);
          src += new TextDecoder().decode(b);
        } else src += cstr(p);
      }
      ((s.source = src), gl.shaderSource(s.obj, fixShaderSource(src, s.type)));
    }),
    def("glCompileShader", (n) => {
      const s = shaders.get(argU(n));
      s && gl.compileShader(s.obj);
    }),
    def("glGetShaderiv", (n, p, out) => {
      const s = shaders.get(argU(n)),
        pn = argU(p),
        o = argU(out);
      if (!s) {
        setErr(1281);
        return;
      }
      let v = 0;
      if (pn === 35713) v = gl.getShaderParameter(s.obj, 35713) ? 1 : 0;
      else if (pn === 35716) {
        const l = gl.getShaderInfoLog(s.obj) ?? "";
        v = l.length ? new TextEncoder().encode(l).length + 1 : 0;
      } else if (pn === 35720) v = s.source.length ? new TextEncoder().encode(s.source).length + 1 : 0;
      else if (pn === 35663) v = s.type;
      else if (pn === 35712) v = s.deleted ? 1 : 0;
      else {
        const r = gl.getShaderParameter(s.obj, pn);
        v = typeof r == "boolean" ? (r ? 1 : 0) : Number(r) || 0;
      }
      w32(o, v);
    }),
    def("glGetShaderInfoLog", (n, bs, len, buf) => {
      const s = shaders.get(argU(n));
      writeStr(s ? (gl.getShaderInfoLog(s.obj) ?? "") : "", argI(bs), argU(len), argU(buf));
    }),
    def("glGetShaderSource", (n, bs, len, buf) => {
      const s = shaders.get(argU(n));
      writeStr(s ? s.source : "", argI(bs), argU(len), argU(buf));
    }),
    def("glCreateProgram", () => {
      const k = nextSo++;
      return (
        programs.set(k, {
          obj: gl.createProgram(),
          shaders: new Set(),
          uniformNames: [],
          uniformIds: new Map(),
          uniformLocs: [],
          linked: !1,
          deleted: !1,
        }),
        k
      );
    }),
    def("glDeleteProgram", (n) => {
      const k = argU(n),
        p = programs.get(k);
      p && (gl.deleteProgram(p.obj), programs.delete(k));
    }),
    def("glIsProgram", (n) => (programs.has(argU(n)) ? 1 : 0)),
    def("glAttachShader", (pn, sn) => {
      const p = programs.get(argU(pn)),
        s = shaders.get(argU(sn));
      if (!p || !s) {
        setErr(1281);
        return;
      }
      (p.shaders.add(argU(sn)), gl.attachShader(p.obj, s.obj));
    }),
    def("glDetachShader", (pn, sn) => {
      const p = programs.get(argU(pn)),
        s = shaders.get(argU(sn));
      !p || !s || (p.shaders.delete(argU(sn)), gl.detachShader(p.obj, s.obj));
    }),
    def("glBindAttribLocation", (pn, i, name) => {
      const p = programs.get(argU(pn));
      p && gl.bindAttribLocation(p.obj, argU(i), cstr(argU(name)));
    }),
    def("glLinkProgram", (pn) => {
      const p = programs.get(argU(pn));
      p && (gl.linkProgram(p.obj), (p.linked = !!gl.getProgramParameter(p.obj, 35714)), (p.uniformLocs = []));
    }),
    def("glValidateProgram", (pn) => {
      const p = programs.get(argU(pn));
      p && gl.validateProgram(p.obj);
    }),
    def("glUseProgram", (pn) => {
      const k = argU(pn);
      ((curProgram = k), gl.useProgram(k ? (programs.get(k)?.obj ?? null) : null));
    }),
    def("glGetProgramiv", (pn, p, out) => {
      const pr = programs.get(argU(pn)),
        q = argU(p),
        o = argU(out);
      if (!pr) {
        setErr(1281);
        return;
      }
      let v = 0;
      if (q === 35716) {
        const l = gl.getProgramInfoLog(pr.obj) ?? "";
        v = l.length ? new TextEncoder().encode(l).length + 1 : 0;
      } else if (q === 35719 || q === 35722) {
        const isU = q === 35719,
          n = Number(gl.getProgramParameter(pr.obj, isU ? 35718 : 35721)) || 0;
        for (let i = 0; i < n; i++) {
          const info = isU ? gl.getActiveUniform(pr.obj, i) : gl.getActiveAttrib(pr.obj, i);
          info && (v = Math.max(v, info.name.length + 1));
        }
      } else if (q === 35712) v = pr.deleted ? 1 : 0;
      else {
        const r = gl.getProgramParameter(pr.obj, q);
        v = typeof r == "boolean" ? (r ? 1 : 0) : Number(r) || 0;
      }
      w32(o, v);
    }),
    def("glGetProgramInfoLog", (n, bs, len, buf) => {
      const p = programs.get(argU(n));
      writeStr(p ? (gl.getProgramInfoLog(p.obj) ?? "") : "", argI(bs), argU(len), argU(buf));
    }),
    def("glGetAttribLocation", (pn, name) => {
      const p = programs.get(argU(pn));
      return p ? BigInt(gl.getAttribLocation(p.obj, cstr(argU(name)))) : -1n;
    }),
    def("glGetUniformLocation", (pn, name) => {
      const p = programs.get(argU(pn));
      if (!p) return -1n;
      const nm = cstr(argU(name));
      if (!gl.getUniformLocation(p.obj, nm)) return -1n;
      let id = p.uniformIds.get(nm);
      return (
        id === void 0 && ((id = p.uniformNames.length), p.uniformNames.push(nm), p.uniformIds.set(nm, id)),
        BigInt(id)
      );
    }),
    def("glGetActiveUniform", (pn, i, bs, len) => {
      const p = programs.get(argU(pn)),
        info = p ? gl.getActiveUniform(p.obj, argU(i)) : null;
      (writeStr(info?.name ?? "", argI(bs), argU(len), argU(sa(6))),
        w32(argU(sa(4)), info?.size ?? 0),
        w32(argU(sa(5)), info?.type ?? 0));
    }),
    def("glGetActiveAttrib", (pn, i, bs, len) => {
      const p = programs.get(argU(pn)),
        info = p ? gl.getActiveAttrib(p.obj, argU(i)) : null;
      (writeStr(info?.name ?? "", argI(bs), argU(len), argU(sa(6))),
        w32(argU(sa(4)), info?.size ?? 0),
        w32(argU(sa(5)), info?.type ?? 0));
    }));
  const loc = (l) => {
    const id = argI(l);
    if (id < 0 || !curProgram) return null;
    const p = programs.get(curProgram);
    if (!p || id >= p.uniformNames.length) return null;
    let u = p.uniformLocs[id];
    return (
      u === void 0 && ((u = gl.getUniformLocation(p.obj, p.uniformNames[id]) ?? null), (p.uniformLocs[id] = u)),
      u
    );
  };
  (def("glUniform1f", (l, _1, _2, _3, _4, x) => {
    const u = loc(l);
    u && gl.uniform1f(u, argF(x));
  }),
    def("glUniform2f", (l, _1, _2, _3, _4, x, y) => {
      const u = loc(l);
      u && gl.uniform2f(u, argF(x), argF(y));
    }),
    def("glUniform3f", (l, _1, _2, _3, _4, x, y, z) => {
      const u = loc(l);
      u && gl.uniform3f(u, argF(x), argF(y), argF(z));
    }),
    def("glUniform4f", (l, _1, _2, _3, _4, x, y, z) => {
      const u = loc(l);
      u && gl.uniform4f(u, argF(x), argF(y), argF(z), argF(sa(4)));
    }),
    def("glUniform1i", (l, x) => {
      const u = loc(l);
      u && gl.uniform1i(u, argI(x));
    }),
    def("glUniform2i", (l, x, y) => {
      const u = loc(l);
      u && gl.uniform2i(u, argI(x), argI(y));
    }),
    def("glUniform3i", (l, x, y, z) => {
      const u = loc(l);
      u && gl.uniform3i(u, argI(x), argI(y), argI(z));
    }),
    def("glUniform4i", (l, x, y, z) => {
      const u = loc(l);
      u && gl.uniform4i(u, argI(x), argI(y), argI(z), argI(sa(4)));
    }));
  for (const n of [1, 2, 3, 4])
    (def(`glUniform${n}fv`, (l, c, p) => {
      const u = loc(l),
        cnt = argI(c);
      u && cnt > 0 && gl[`uniform${n}fv`](u, readF32s(argU(p), n * cnt));
    }),
      def(`glUniform${n}iv`, (l, c, p) => {
        const u = loc(l),
          cnt = argI(c);
        u && cnt > 0 && gl[`uniform${n}iv`](u, readI32s(argU(p), n * cnt));
      }));
  for (const n of [2, 3, 4])
    def(`glUniformMatrix${n}fv`, (l, c, t, p) => {
      const u = loc(l),
        cnt = argI(c);
      if (!u || cnt <= 0) return;
      const m = readF32s(argU(p), n * n * cnt);
      if (argU(t) & 255) {
        const src = m.slice();
        for (let k = 0; k < cnt; k++)
          for (let r = 0; r < n; r++)
            for (let c2 = 0; c2 < n; c2++) m[k * n * n + c2 * n + r] = src[k * n * n + r * n + c2];
      }
      gl[`uniformMatrix${n}fv`](u, !1, m);
    });
  (def("glGenFramebuffers", (n, p) =>
    genNames(argI(n), argU(p), () => {
      const k = nextFb++;
      return (framebuffers.set(k, gl.createFramebuffer()), k);
    }),
  ),
    def("glDeleteFramebuffers", (n, p) => {
      for (const k of readNames(argI(n), argU(p))) {
        const f = framebuffers.get(k);
        f &&
          (gl.deleteFramebuffer(f), framebuffers.delete(k), drawFb === k && (drawFb = 0), readFb === k && (readFb = 0));
      }
    }),
    def("glIsFramebuffer", (n) => (framebuffers.has(argU(n)) ? 1 : 0)),
    def("glBindFramebuffer", (t, n) => {
      const tg = argU(t),
        k = argU(n);
      const was = drawFb;
      ((tg === 36160 || tg === 36009) && (drawFb = k),
        (tg === 36160 || tg === 36008) && (readFb = k),
        gl.bindFramebuffer(tg, getFb(k)),
        vs !== 1 && !was != !drawFb && (gl.viewport(...vsr(clearState.viewport)), gl.scissor(...vsr(clearState.scissor))));
    }),
    def("glCheckFramebufferStatus", (t) => gl.checkFramebufferStatus(argU(t))),
    def("glFramebufferTexture2D", (t, a, tt, n) =>
      gl.framebufferTexture2D(argU(t), argU(a), argU(tt), getTex(argU(n)), argI(sa(4))),
    ),
    def("glFramebufferTexture1D", () => logOnce("fbtex1d", "glFramebufferTexture1D unsupported in WebGL - ignored")),
    def("glFramebufferTexture3D", (t, a, tt, n) => {
      (logOnce("fbtex3d", "glFramebufferTexture3D → framebufferTextureLayer (best effort)"),
        gl.framebufferTextureLayer(argU(t), argU(a), getTex(argU(n)), argI(sa(4)), argI(sa(5))));
    }),
    def("glFramebufferRenderbuffer", (t, a, rt, n) =>
      gl.framebufferRenderbuffer(argU(t), argU(a), argU(rt), getRb(argU(n))),
    ),
    def("glGetFramebufferAttachmentParameteriv", (t, a, p, out) => {
      const pn = argU(p),
        o = argU(out);
      let r = null;
      try {
        r = gl.getFramebufferAttachmentParameter(argU(t), argU(a), pn);
      } catch {
        r = null;
      }
      pn === 36049
        ? w32(o, reverse(textures, r) || reverse(renderbuffers, r))
        : pn === 36048
          ? w32(o, Number(r) || 0)
          : w32(o, typeof r == "boolean" ? (r ? 1 : 0) : Number(r) || 0);
    }),
    def("glGenRenderbuffers", (n, p) =>
      genNames(argI(n), argU(p), () => {
        const k = nextRb++;
        return (renderbuffers.set(k, gl.createRenderbuffer()), k);
      }),
    ),
    def("glDeleteRenderbuffers", (n, p) => {
      for (const k of readNames(argI(n), argU(p))) {
        const r = renderbuffers.get(k);
        r && (gl.deleteRenderbuffer(r), renderbuffers.delete(k), curRb === k && (curRb = 0));
      }
    }),
    def("glIsRenderbuffer", (n) => (renderbuffers.has(argU(n)) ? 1 : 0)),
    def("glBindRenderbuffer", (t, n) => {
      ((curRb = argU(n)), gl.bindRenderbuffer(argU(t), getRb(curRb)));
    }));
  const rbFormat = (f) => {
    switch (f) {
      case 6402:
        return 33190;
      case 33191:
        return 33190;
      case 34041:
        return 35056;
      case 6408:
        return 32856;
      case 6407:
        return 32849;
      case 6401:
        return 36168;
      default:
        return f;
    }
  };
  (def("glRenderbufferStorage", (t, f, w, h) => gl.renderbufferStorage(argU(t), rbFormat(argU(f)), argI(w), argI(h))),
    def("glRenderbufferStorageMultisample", (t, s, f, w) =>
      gl.renderbufferStorageMultisample(argU(t), argI(s), rbFormat(argU(f)), argI(w), argI(sa(4))),
    ),
    def("glGetRenderbufferParameteriv", (t, p, out) => {
      let r = 0;
      try {
        r = gl.getRenderbufferParameter(argU(t), argU(p));
      } catch {
        r = 0;
      }
      w32(argU(out), Number(r) || 0);
    }),
    def("glBlitFramebuffer", (x0, y0, x1, y1) =>
      gl.blitFramebuffer(
        argI(x0),
        argI(y0),
        argI(x1),
        argI(y1),
        argI(sa(4)),
        argI(sa(5)),
        argI(sa(6)),
        argI(sa(7)),
        argU(sa(8)),
        argU(sa(9)),
      ),
    ));
  {
    const mapped = new Map(),
      BUFFER_SIZE = 34660,
      BUFFER_MAPPED = 35004,
      BUFFER_ACCESS_FLAGS = 37151,
      BUFFER_MAP_LENGTH = 37152,
      BUFFER_MAP_OFFSET = 37153,
      mapRange = (target, off, len, access) => {
        if (mapped.has(target) || !host.alloc || len <= 0) return 0n;
        const at = Number(host.alloc(len + 16));
        if (!at) return 0n;
        if (access & 1) {
          const tmp = new Uint8Array(len);
          try {
            gl.getBufferSubData(target, off, tmp);
          } catch {}
          host.u8().set(tmp, at);
        } else host.u8().fill(0, at, at + len);
        return (mapped.set(target, { at, off, len, access }), BigInt(at));
      },
      upload = (target, m, from, n) => {
        const data = bytes(m.at + from, n);
        gl.bufferSubData(target, m.off + from, data);
        const b = boundBuf(target);
        b?.shadow && m.off + from + n <= b.shadow.length && b.shadow.set(data, m.off + from);
      };
    (def("glMapBufferRange", (t, o, l, a) => mapRange(argU(t), argU(o), argU(l), argU(a))),
      def("glMapBuffer", (t, a) => {
        const target = argU(t),
          acc = argU(a),
          size = Number(gl.getBufferParameter(target, BUFFER_SIZE)) || 0;
        return mapRange(target, 0, size, acc === 35e3 ? 1 : acc === 35001 ? 2 : 3);
      }),
      def("glFlushMappedBufferRange", (t, o, l) => {
        const target = argU(t),
          m = mapped.get(target);
        m && m.access & 2 && upload(target, m, argU(o), Math.min(argU(l), m.len - argU(o)));
      }),
      def("glUnmapBuffer", (t) => {
        const target = argU(t),
          m = mapped.get(target);
        return m
          ? (mapped.delete(target),
            m.access & 2 && !(m.access & 16) && upload(target, m, 0, m.len),
            host.free?.(m.at),
            1)
          : 0;
      }),
      def("glGetBufferParameteriv", (t, p, out) => {
        const target = argU(t),
          pn = argU(p),
          m = mapped.get(target);
        let v = 0;
        if (pn === BUFFER_MAPPED) v = m ? 1 : 0;
        else if (pn === BUFFER_ACCESS_FLAGS) v = m?.access ?? 0;
        else if (pn === BUFFER_MAP_LENGTH) v = m?.len ?? 0;
        else if (pn === BUFFER_MAP_OFFSET) v = m?.off ?? 0;
        else
          try {
            v = Number(gl.getBufferParameter(target, pn)) || 0;
          } catch {
            v = 0;
          }
        w32(argU(out), v);
      }));
  }
  {
    const syncs = new Map();
    let nextSync = 1;
    (def("glFenceSync", (c, f) => {
      const s = gl.fenceSync(argU(c), argU(f));
      if (!s) return 0;
      const k = nextSync++;
      return (syncs.set(k, s), k);
    }),
      def("glIsSync", (s) => (syncs.has(argU(s)) ? 1 : 0)),
      def("glDeleteSync", (s) => {
        const o = syncs.get(argU(s));
        o && (gl.deleteSync(o), syncs.delete(argU(s)));
      }),
      def("glClientWaitSync", (s, f, t) => {
        const o = syncs.get(argU(s));
        if (!o) return 37149;
        let r = gl.clientWaitSync(o, argU(f) & 1, 0);
        return (
          r === 37147 &&
            BigInt.asUintN(64, BigInt(t ?? 0)) > 0n &&
            (gl.finish(), (r = gl.clientWaitSync(o, 0, 0)), r === 37146 && (r = 37148)),
          r
        );
      }),
      def("glWaitSync", (s) => {
        const o = syncs.get(argU(s));
        o && gl.waitSync(o, 0, -1);
      }),
      def("glGetSynciv", (s, p, n, len) => {
        const o = syncs.get(argU(s)),
          out = argU(sa(4)),
          v = (o && Number(gl.getSyncParameter(o, argU(p)))) || 0;
        (argU(len) && w32(argU(len), 1), out && argI(n) > 0 && w32(out, v));
      }));
  }
  {
    const isDefaultFb = (binding) => !gl.getParameter(binding);
    (def("glReadBuffer", (m) => {
      const v = argU(m);
      gl.readBuffer(isDefaultFb(36010) ? (v === 0 ? 0 : 1029) : v);
    }),
      def("glDrawBuffer", (m) => {
        const v = argU(m);
        gl.drawBuffers([isDefaultFb(36006) ? (v === 0 ? 0 : 1029) : v]);
      }));
    const pm = gl.getExtension?.("WEBGL_polygon_mode");
    def("glPolygonMode", (f, m) => {
      pm
        ? pm.polygonModeWEBGL(argU(f), argU(m))
        : argU(m) !== 6914 &&
          !once.has("polymode") &&
          (once.add("polymode"), log("[webgl] glPolygonMode: WEBGL_polygon_mode unavailable, fill only"));
    });
  }
  def("glTexStorage2D", (t, l, f, w) => gl.texStorage2D(argU(t), argI(l), argU(f), argI(w), argI(sa(4))));
  for (const k of Object.keys(e)) {
    if (!k.startsWith("opengl32.dll!gl")) continue;
    const name = k.slice(13);
    implemented.has(name) ||
      name === "glGetString" ||
      name === "glGetStringi" ||
      (e[k] = makeUnknownGL(name, log, once));
  }
}
export function makeUnknownGL(name, log = (s) => console.warn(s), seen = new Set()) {
  return () => (
    seen.has("unk:" + name) || (seen.add("unk:" + name), log(`[webgl] unimplemented ${name} - returning 0`)),
    0n
  );
}
