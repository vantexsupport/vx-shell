const GD = 67108864,
  PAGE_DIR = 536870912,
  ID0 = 1073741824,
  OBJ = {
    id: 1036,
    classType: 1256,
    isTrigger: 1260,
    isStartPos: 1266,
    isHide: 1316,
    objectType: 928,
    isUI: 1353,
    parentMode: 1026,
    dontDraw: 559,
    cornerWarp: 560,
    syncAnim: 1402,
    animChild: 895,
    hasParticles: 816,
    particle: 776,
    objectLabel: 1840,
    enterType: 1016,
    exitType: 1018,
    enterChannel: 1020,
    mainKey: 1328,
    detailKey: 1332,
    customSpriteColor: 1046,
    mainColorID: 660,
    detailColorID: 664,
    baseHSV: 668,
    detailHSV: 669,
    colorGroups: 1184,
    colorGroupCount: 1192,
    opacityGroups: 1200,
    opacityGroupCount: 1208,
    quad: 460,
    atlasIndex: 360,
    colorSprite: 896,
    active: 773,
    occluded: 1006,
    visible: 286,
    batchNode: 368,
    zOrder: 44,
    arrival: 48,
    groupColor: 641,
    actionSprite: 1272,
    opacityMod2: 1100,
    isDisabled2: 774,
    colorType: 888,
    shouldBlendBase: 892,
    isObjectBlack: 645,
    ignoreFade: 1043,
    intrinsicDontFade: 1041,
    isSolidColorBlock: 1044,
    baseOrDetailBlending: 1120,
    fadeMargin: 852,
    forceActive: 904,
    groupDisabled: 654,
    glow: 752,
    customChild: 894,
    dirty: 377,
    dirty2: 1024,
    isInvisibleBlock: 1080,
    audioScale: 976,
    audioScaleOff: 977,
    audioCustom: 1062,
    audioMin: 1064,
    audioMax: 1068,
    pos: 76,
  },
  PL81 = {
    objects: 3512,
    anticheatSpike: 14216,
    endPortal: 12840,
    sections: 13720,
    sectionSizes: 13888,
    activeObjects: 12928,
    activeEnd: 12936,
    activeCount: 12952,
    activeIndex: 12956,
    cameraLastX: 1292,
    batchNodes: 4136,
    zoom: 424,
    cameraWidth: 12892,
    cameraHeight: 12896,
    halfCameraWidth: 12904,
    cameraUnzoomedX: 12900,
    cameraLastY: 1296,
    cameraRotX: 804,
    rotPadX: 12808,
    rotPadY: 12812,
    secScalarX: 13984,
    secScalarY: 13988,
    flipProgress: 1052,
    keyDict: 14864,
    keyColors: 14872,
    keyOpacities: 14896,
    keyPulses: 14920,
    nextColorKey: 14944,
    player1: 3488,
    player2: 3496,
    objectLayer: 4072,
    audioEffectsLayer: 12912,
    skipAudioStep: 14632,
  },
  PL91 = {
    objects: 3536,
    anticheatSpike: 14560,
    endPortal: 13088,
    sections: 13976,
    sectionSizes: 14144,
    activeObjects: 13184,
    activeEnd: 13192,
    activeCount: 13208,
    activeIndex: 13212,
    cameraLastX: 1292,
    batchNodes: 4360,
    zoom: 424,
    cameraWidth: 13148,
    cameraHeight: 13152,
    halfCameraWidth: 13160,
    cameraUnzoomedX: 13156,
    cameraLastY: 1296,
    cameraRotX: 804,
    rotPadX: 13048,
    rotPadY: 13052,
    secScalarX: 14240,
    secScalarY: 14244,
    flipProgress: 1052,
    keyDict: 15464,
    keyColors: 15472,
    keyOpacities: 15496,
    keyPulses: 15520,
    nextColorKey: 15544,
    player1: 3512,
    player2: 3520,
    objectLayer: 4296,
    audioEffectsLayer: 13168,
    skipAudioStep: 15064,
  },
  VERSIONS = {
    "2.2081": {
      VA: {
        setupHasCompleted: 0x3a66d0,
        preUpdateVisibility: 0x236200,
        updateVisibility: 0x3af3a0,
        resetLevel: 0x3b8eb0,
        loadFromCheckpoint: 0x3b7640,
        createCheckpoint: 0x3b4fc0,
        deactivateObject: 0x190b90,
        activateObject: 0x190ae0,
        setVisible: 0x198c50,
        colorForMode: 0x1a1f90,
        groupOpacityMod: 0x19ccb0,
        toggleFlipped: 0x2467d0,
        destroyPlayer: 0x3b39d0,
        update: 0x237850,
      },
      CC_BATCH_DRAW: 0x8e3a0,
      CC_ATLAS_DRAW: 0xa6350,
      CC_NOOP: 0x1fb0,
      VT: { rotateAction: 0x620, textureRect: 0x4a0, realPos: 0x4a8 },
      FMOD: 0x6c2e88,
      PLAYER: { pos: [76, 1232, 2552, 2704], real: 952 },
      PL: PL81,
      SIG: [
        [0x3a66d0, "488bc448895810488970185557415541"],
        [0x3af3a0, "488bc448895810555657415441554156"],
        [0x236200, "488bc4f30f1148105553565741544155"],
        [0x3b8eb0, "488bc448895810488970185557415441"],
        [0x3b7640, "4885d20f84ac08000048895c24084889"],
        [0x3b4fc0, "48895c241048896c2418488974242057"],
        [-0xa6350, "85d20f845601000048895c2408488974"],
      ],
    },
    "2.2091": {
      VA: {
        setupHasCompleted: 0x504710,
        preUpdateVisibility: 0x33f0f0,
        updateVisibility: 0x50de00,
        resetLevel: 0x518c00,
        loadFromCheckpoint: 0x516820,
        createCheckpoint: 0x5141a0,
        deactivateObject: 0x28dd80,
        activateObject: 0x28dcd0,
        setVisible: 0x295d10,
        colorForMode: 0x29ef40,
        groupOpacityMod: 0x299d30,
        toggleFlipped: 0x350b00,
        destroyPlayer: 0x512390,
        update: 0x3406d0,
      },
      CC_BATCH_DRAW: 0x915d0,
      CC_ATLAS_DRAW: 0xa9e70,
      CC_NOOP: 0x1f70,
      VT: { rotateAction: 0x630, textureRect: 0x4b0, realPos: 0x4b8 },
      FMOD: 0x90bf60,
      PLAYER: { pos: [76, 1232, 2560, 2712], real: 952 },
      PL: PL91,
      SIG: [
        [0x504710, "488bc448895810488970184889782055"],
        [0x50de00, "488bc448895810555657415441554156"],
        [0x33f0f0, "488bc448895808f30f11481055565741"],
        [0x518c00, "488bc448895810488970185557415441"],
        [0x516820, "4885d20f84a008000048895c24084889"],
        [0x5141a0, "48895c241048896c2418565741544156"],
        [-0xa9e70, "85d20f847901000048895c2408488974"],
      ],
    },
  },
  VANILLA_TYPES = new Set([
    3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 24, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37, 38, 41,
    42, 43, 44, 46,
  ]),
  TEXT_IDS = new Set([914, 915, 916]),
  ENTER_TRIGGER_IDS = new Set([
    22, 23, 24, 25, 26, 27, 28, 55, 56, 57, 58, 59, 1915, 3017, 3018, 3019, 3020, 3021, 3023,
  ]),
  CLASSES = { NONE: 0, VANILLA: 1, GPU: 2 },
  SWEEP_SLICE = 4096;
export function createBismuth({ log = () => {}, gl = null, gdver = "" } = {}) {
  const A_ = (x) => globalThis.__gdAddr?.get(x) ?? x;
  let ver = null,
    VA = null,
    PL = null,
    VT = null,
    CC_BATCH_DRAW = 0,
    CC_ATLAS_DRAW = 0,
    NC_FROM = 0,
    NC_TO = 0;
  let so = null,
    exp = null,
    hpBase = 0,
    CC = 0;
  const fns = [];
  let buf = null,
    dv = null,
    u8 = null,
    i32 = null,
    u32 = null,
    f32 = null;
  const mem = () => {
      const b = exp.m.buffer;
      b !== buf &&
        ((buf = b),
        (dv = new DataView(b)),
        (u8 = new Uint8Array(b)),
        (i32 = new Int32Array(b)),
        (u32 = new Uint32Array(b)),
        (f32 = new Float32Array(b)));
    },
    R8 = (a) => u8[a],
    R32 = (a) => (a & 3 ? dv.getUint32(a, !0) : u32[a >>> 2]),
    RI32 = (a) => (a & 3 ? dv.getInt32(a, !0) : i32[a >>> 2]),
    RF32 = (a) => (a & 3 ? dv.getFloat32(a, !0) : f32[a >>> 2]),
    RI16 = (a) => dv.getInt16(a, !0),
    P = (a) => R32(a),
    W32 = (a, v) => {
      dv.setUint32(a, v >>> 0, !0);
    },
    WI32 = (a, v) => {
      dv.setInt32(a, v, !0);
    },
    WP = (a, v) => {
      (dv.setUint32(a, v >>> 0, !0), dv.setUint32(a + 4, 0, !0));
    },
    call = (va, ...a) =>
      so.callGuest(BigInt(va >>> 0), ...a.map((x) => (typeof x == "bigint" ? x : BigInt.asUintN(64, BigInt(x))))),
    fbits = new Uint32Array(1),
    callF = (va, ...a) => {
      const args = a.map((x) => (typeof x == "bigint" ? x : BigInt.asUintN(64, BigInt(x))));
      for (; args.length < 7;) args.push(0n);
      const r = exp.callfn(BigInt(va >>> 0), ...args);
      return (
        (fbits[0] = Number(BigInt.asUintN(32, r[1]))),
        { rax: Number(BigInt.asUintN(64, r[0])), f: fbits[0] ? new Float32Array(fbits.buffer)[0] : 0 }
      );
    },
    arrN = (ccarr) => (ccarr ? R32(P(ccarr + 56)) : 0),
    arrAt = (ccarr, i) => P(P(P(ccarr + 56) + 16) + i * 8),
    vcallB = (o, slot) => {
      try {
        const fn = P(P(o) + slot);
        return fn ? Number(call(fn, o)) | 0 : 0;
      } catch {
        return 0;
      }
    },
    ptDv = new DataView(new ArrayBuffer(8)),
    f32lo = (v) => (ptDv.setUint32(0, v >>> 0, !0), ptDv.getFloat32(0, !0)),
    f32hi = (v) => (ptDv.setUint32(0, Math.floor(v / 4294967296) >>> 0, !0), ptDv.getFloat32(0, !0)),
    slotOf = (va) => {
      mem();
      const dir = R32(536870912 + ((va >>> 22) & 1023) * 4);
      return dir ? R32(dir + ((va >>> 2) & 1048575) * 4) : 0;
    },
    getHP = (slot) => (mem(), R32(hpBase + slot * 4)),
    setHP = (slot, rec) => {
      (mem(), dv.setUint32(hpBase + slot * 4, rec >>> 0, !0));
    },
    newRec = (kind, orig, target) => {
      const r = Number(so.alloc(32));
      return (mem(), [kind, orig, 0, 0, 0, 0, target, 0].forEach((v, i) => dv.setUint32(r + i * 4, v >>> 0, !0)), r);
    },
    wrap = (va, fn, name = "") => {
      const slot = slotOf(va);
      if (!slot) return (log(`[bismuth] cannot hook ${name} 0x${va.toString(16)}`), null);
      const prev = getHP(slot),
        id = fns.push(null) - 1,
        rec = newRec(4, va, 1073741824 + id);
      return (
        (fns[id] = (a, b, c, d, f0, f1, f2) => {
          const rsp = so.rspGlobal.value;
          return fn(
            [a, b, c, d],
            (x = null, fl = null) => {
              const ints = (x ?? [a, b, c, d]).map((v) => BigInt.asUintN(64, BigInt(v ?? 0))),
                fls = (fl ?? [f0, f1, f2]).map((v) => BigInt.asUintN(64, BigInt(v ?? 0)));
              setHP(slot, prev);
              try {
                return BigInt.asUintN(64, exp.callfn_at(BigInt(va), rsp, ...ints, ...fls)[0]);
              } finally {
                setHP(slot, rec);
              }
            },
            rsp,
            [f0, f1, f2],
          );
        }),
        setHP(slot, rec),
        { slot, rec, undo: () => setHP(slot, prev) }
      );
    },
    onImports = (sh, s) => {
      ((so = s), (draw.shimTab = sh || null));
      const prev = sh.__jscall;
      sh.__jscall = (id, a, b, c, d, f0, f1, f2) => {
        const n = Number(id);
        const f = n >= 1073741824 ? fns[n - 1073741824] : null;
        if (f) return f(a, b, c, d, f0, f1, f2) ?? 0n;
        return prev ? prev(id, a, b, c, d, f0, f1, f2) : 0n;
      };
    },
    st = { on: !1, ver: null, pl: 0, frame: 0, hooks: 0, err: null, census: null, wantCensus: !1, ownOn: !0 },
    evt = { preVis: 0, batchDraws: 0, atlasDraws: 0, resets: 0, checkpoints: 0, loads: 0 };
  let glInfo = null;
  const draw = {
      on: !0,
      ok: !1,
      err: null,
      canary: 0,
      shim: null,
      prog: null,
      vao: null,
      loc: null,
      geoTex: null,
      colTex: null,
      cap: 0,
      geoW: 128,
      geoF32: null,
      colU8: null,
      inst: 0,
      gpuRuns: 0,
      vanRuns: 0,
      uploads: 0,
      keys: 0,
      frames: 0,
      uniFrame: -1,
      mvpFrame: -1,
      runs: null,
      probe: 0,
      probeDone: 0,
      probeData: null,
      probeRuns: [],
      texMode: 0,
      colFreeze: 0,
      keyCache: new Map(),
    },
    frz = { on: !1, x: 0, y: null, camX: null, camY: null };
  let zoomV = null;
  const hookNs = { total: 0, frames: 0 },
    own = {
      mirror: null,
      mirrorDirty: !0,
      swapped: !1,
      swapSave: null,
      sweepPos: 0,
      sweepDemoted: 0,
      sweepChecked: 0,
      sweepPasses: 0,
      sweepMs: 0,
      sweepSkip: 0,
      sweepWord: new Int32Array(24),
      activeRawSum: 0,
      activeKeptSum: 0,
      activeSamples: 0,
      droppedTotal: 0,
      lastRaw: 0,
      lastKept: 0,
      visFixes: 0,
      deactivateMs: 0,
      rebakes: 0,
      mirrorBuilds: 0,
      mirrorMs: 0,
      validFails: 0,
      flipHold: !1,
      adopted: 0,
    };
  let clsCache = new Map(),
    bake = null,
    plVt = 0,
    xfadeForce = !1,
    lostHooked = !1;
  const CTXLOST = new Error("webgl context lost"),
    reactivateAll = () => {
      if (!bake || !bake.gpuSet.size) return;
      let n = 0;
      try {
        mem();
        for (const o of bake.gpuList)
          !o ||
            R8(o + OBJ.active) !== 0 ||
            (call(GD + VA.activateObject, o),
            R8(o + OBJ.active) === 0 && R8(o + OBJ.visible) === 0 && call(GD + VA.setVisible, o, 1),
            n++);
        log(`[bismuth] failover: reactivated ${n} owned objects, vanilla rendering only`);
      } catch (e) {
        log(`[bismuth] failover reactivation incomplete: ${(e && e.message) || e}`);
      }
      (bake.gpuList.fill(0), bake.gpuSet.clear(), (bake.captured = !1), (draw.runs = null));
    },
    fail = (where, e) => {
      st.err || log(`[bismuth] disabled after error in ${where}: ${(e && e.stack) || e}`);
      const wasOn = st.on;
      ((st.err = String((e && e.message) || e)), (st.on = !1), wasOn && reactivateAll());
    },
    scanEnterChannels = (objs, n) => {
      const enterDyn = new Uint8Array(101),
        exitDyn = new Uint8Array(101);
      let trig = 0;
      for (let i = 0; i < n; i++) {
        const o = arrAt(objs, i);
        if (!R8(o + OBJ.isTrigger) || (trig++, !ENTER_TRIGGER_IDS.has(RI32(o + OBJ.id)))) continue;
        const ch = RI32(o + 2048);
        if (ch < 0 || ch > 100) continue;
        const mode = RI32(o + 1856);
        ((mode === 0 || mode === 1) && (enterDyn[ch] = 1), (mode === 0 || mode === 2) && (exitDyn[ch] = 1));
      }
      return { enterDyn, exitDyn, trig };
    },
    groupSig = (ptrOff, cntOff) => {
      const p = P(ptrOff),
        n = RI16(cntOff);
      if (!p || n <= 0) return "0";
      const a = [];
      for (let i = 0; i < n && i < 10; i++) a.push(RI16(p + i * 2));
      return a.join(",");
    },
    classify = (o, pl, dyn) => {
      if (
        R8(o + OBJ.isHide) ||
        R8(o + OBJ.dontDraw) ||
        o === P(pl + PL.anticheatSpike) ||
        RI32(o + OBJ.id) === 2016 ||
        R8(o + OBJ.isStartPos)
      )
        return CLASSES.NONE;
      const type = RI32(o + OBJ.objectType);
      if (R8(o + OBJ.isTrigger) || (RI32(o + OBJ.classType) === 1 && !VANILLA_TYPES.has(type))) return CLASSES.NONE;
      if (
        R8(o + OBJ.cornerWarp) ||
        TEXT_IDS.has(RI32(o + OBJ.id)) ||
        R8(o + OBJ.isUI) ||
        R8(o + OBJ.parentMode) === 4 ||
        VANILLA_TYPES.has(type) ||
        o === P(pl + PL.endPortal) ||
        RI32(o + OBJ.id) === 143 ||
        R8(o + OBJ.syncAnim) ||
        RI32(o + OBJ.classType) === 2 ||
        R8(o + OBJ.animChild) ||
        R8(o + OBJ.hasParticles) ||
        P(o + OBJ.particle) ||
        P(o + OBJ.colorSprite) ||
        P(o + OBJ.glow) ||
        R8(o + OBJ.customChild) ||
        R8(o + OBJ.isInvisibleBlock)
      )
        return CLASSES.VANILLA;
      const e = RI16(o + OBJ.enterType),
        x = RI16(o + OBJ.exitType);
      if (e !== -1 || x !== -1) return CLASSES.VANILLA;
      const ch = RI16(o + OBJ.enterChannel);
      if (ch >= 0 && ch <= 100) {
        if (e !== -1) {
          if (dyn.enterDyn[ch]) return CLASSES.VANILLA;
        } else if (x !== -1) {
          if (dyn.exitDyn[ch]) return CLASSES.VANILLA;
        } else if (dyn.enterDyn[ch] || dyn.exitDyn[ch]) return CLASSES.VANILLA;
      }
      return pl && vcallB(o, VT.rotateAction) ? CLASSES.VANILLA : CLASSES.GPU;
    },
    bakeLevel = (pl) => {
      const t0 = performance.now();
      (mem(), (!bake || bake.pl !== pl) && (clsCache = new Map()));
      const objs = P(pl + PL.objects),
        n = arrN(objs),
        dyn = scanEnterChannels(objs, n),
        cls = new Uint8Array(n),
        count = [0, 0, 0],
        keySig = new Map(),
        keySharers = new Map(),
        hetKeys = new Set(),
        reg = (idx, role, sig) => {
          const k = idx * 2 + role,
            prev = keySig.get(k);
          prev === void 0 ? (keySig.set(k, sig), keySharers.set(k, [])) : prev !== sig && hetKeys.add(k);
        };
      for (let i = 0; i < n; i++) {
        const o = arrAt(objs, i);
        let c = clsCache.get(o);
        if (
          (c === void 0 && ((c = classify(o, pl, dyn)), clsCache.set(o, c)),
          (cls[i] = c),
          count[c]++,
          c === CLASSES.NONE)
        )
          continue;
        const mainIdx = RI32(o + OBJ.mainKey),
          detailIdx = RI32(o + OBJ.detailKey),
          groups =
            groupSig(o + OBJ.colorGroups, o + OBJ.colorGroupCount) +
            "|" +
            groupSig(o + OBJ.opacityGroups, o + OBJ.opacityGroupCount);
        mainIdx > 0 && reg(mainIdx, 0, RI32(o + OBJ.mainColorID) + "," + R8(o + OBJ.baseHSV) + "," + groups);
        const custom = R8(o + OBJ.customSpriteColor);
        !custom &&
          detailIdx > 0 &&
          detailIdx !== mainIdx &&
          reg(detailIdx, 1, RI32(o + OBJ.detailColorID) + "," + R8(o + OBJ.detailHSV) + "," + groups);
        const k0 = mainIdx > 0 ? mainIdx * 2 + 0 : -1,
          k1 = !custom && detailIdx > 0 && detailIdx !== mainIdx ? detailIdx * 2 + 1 : -1;
        c === CLASSES.GPU && (k0 >= 0 && keySharers.get(k0)?.push(i), k1 >= 0 && keySharers.get(k1)?.push(i));
      }
      let demoted = 0;
      for (const k of hetKeys)
        for (const i of keySharers.get(k) ?? [])
          cls[i] === CLASSES.GPU &&
            ((cls[i] = CLASSES.VANILLA), count[CLASSES.GPU]--, count[CLASSES.VANILLA]++, demoted++);
      const gpuList = [];
      for (let i = 0; i < n; i++) cls[i] === CLASSES.GPU && gpuList.push(arrAt(objs, i));
      const gpuSet = new Set(),
        ms = +(performance.now() - t0).toFixed(1),
        dynChannels = Array.from(dyn.enterDyn).filter(Number).length + Array.from(dyn.exitDyn).filter(Number).length;
      return (
        bake && own.rebakes++,
        (bake = {
          pl,
          n,
          cls,
          count,
          gpuList,
          gpuSet,
          gpu: gpuList.length,
          pending: gpuList.length,
          keys: keySig.size,
          hetKeys: [...hetKeys],
          demoted,
          dyn,
          dynChannels,
          ms,
          captured: !1,
          caps: bake && bake.pl === pl ? bake.caps : null,
          quads: null,
          quadU32: null,
          frame0: st.frame,
          when: Date.now(),
        }),
        (own.mirrorDirty = !0),
        (st.on = !0),
        log(
          `[bismuth] bake ${ms} ms: ${n} objects, none ${count[0]}, vanilla ${count[1]}, gpu ${count[2]}, keys ${keySig.size} (hetero ${hetKeys.size}), demoted ${demoted}, dynChannels ${dynChannels}`,
        ),
        bake
      );
    },
    quadFits = (fa, rx, ry, rw, rh) => {
      if (!(rw > 0) || !(rh > 0)) return !1;
      const M = 8 + 0.25 * Math.hypot(rw, rh);
      for (let v = 0; v < 4; v++) {
        const x = fa[v * 6],
          y = fa[v * 6 + 1];
        if (!(x >= rx - M && x <= rx + rw + M && y >= ry - M && y <= ry + rh + M)) return !1;
      }
      return !0;
    },
    backToVanillaAt = (i, o, caps) => {
      ((caps.o[i] = 0),
        (caps.own[i] = 0),
        (caps.had[i] = 0),
        (caps.slot[i] = -1),
        (bake.gpuList[i] = 0),
        bake.gpuSet.delete(o),
        clsCache.set(o, CLASSES.VANILLA),
        (own.mirrorDirty = !0));
    },
    captureFields = (i, o, node, slot, caps, ls0, prev, pj, tally) => {
      caps.slot[i] = slot;
      const atlas = P(node + 328);
      if (!atlas) return (backToVanillaAt(i, o, caps), tally.vanilla++, 0);
      ((caps.had[i] = 1),
        (caps.o[i] = o),
        (caps.atlas[i] = atlas),
        (caps.z[i] = RI32(o + OBJ.zOrder)),
        (caps.arr[i] = R32(o + OBJ.arrival) >>> 0),
        (caps.tex[i] = P(atlas + 88)),
        caps.quad.set(u8.subarray(o + OBJ.quad, o + OBJ.quad + 96), i * 96),
        (caps.key[i] = RI32(o + OBJ.mainKey)),
        (caps.ch[i] = RI32(o + OBJ.mainColorID)),
        (caps.as[i] = P(o + OBJ.actionSprite)),
        (caps.black[i] = R8(o + OBJ.isObjectBlack) ? 1 : 0),
        (caps.opGroups[i] = RI16(o + OBJ.opacityGroupCount) > 0 ? 1 : 0),
        (caps.mod2[i] = RF32(o + OBJ.opacityMod2)),
        (caps.dis2[i] = R8(o + OBJ.isDisabled2) ? 1 : 0),
        (caps.fadeOn[i] =
          !R8(o + OBJ.ignoreFade) &&
          !(
            R8(o + OBJ.intrinsicDontFade) &&
            (R8(o + OBJ.isSolidColorBlock) === 0 || R8(o + OBJ.baseOrDetailBlending) === 0)
          )
            ? 1
            : 0),
        (caps.margin[i] = RF32(o + OBJ.fadeMargin)));
      let rx = 0,
        ry = 0;
      try {
        const fn = P(P(o) + VT.realPos),
          r = Number(call(fn, o));
        r > 65536 && r < exp.m.buffer.byteLength
          ? ((rx = RF32(r)), (ry = RF32(r + 4)))
          : r && ((rx = f32lo(r)), (ry = f32hi(r)));
      } catch {}
      (!rx && !ry && ((rx = RF32(o + OBJ.pos)), (ry = RF32(o + OBJ.pos + 4))),
        (caps.realX[i] = rx),
        (caps.realY[i] = ry),
        R8(o + OBJ.audioScale) &&
          !R8(o + OBJ.audioScaleOff) &&
          ((caps.aud[i] = 1),
          (caps.audCustom[i] = R8(o + OBJ.audioCustom) ? 1 : 0),
          (caps.aMin[i] = RF32(o + OBJ.audioMin)),
          (caps.aMax[i] = RF32(o + OBJ.audioMax)),
          (caps.s0[i] = caps.audCustom[i] ? caps.aMin[i] + (caps.aMax[i] - caps.aMin[i]) * (ls0 - 0.1) : ls0)));
      try {
        const fn = P(P(o) + VT.textureRect),
          r = Number(call(fn, o));
        fn &&
          r > 65536 &&
          r < exp.m.buffer.byteLength &&
          ((caps.rect[i * 4] = RF32(r)),
          (caps.rect[i * 4 + 1] = RF32(r + 4)),
          (caps.rect[i * 4 + 2] = RF32(r + 8)),
          (caps.rect[i * 4 + 3] = RF32(r + 12)),
          (caps.rect[i * 4] !== 0 || caps.rect[i * 4 + 1] !== 0 || caps.rect[i * 4 + 3] !== 0) && tally.rectOk++);
      } catch {}
      const qf = new Float32Array(caps.quad.buffer, i * 96, 24);
      if (!quadFits(qf, caps.rect[i * 4], caps.rect[i * 4 + 1], caps.rect[i * 4 + 2], caps.rect[i * 4 + 3])) {
        let fixed = !1;
        if (pj !== void 0 && prev) {
          const pf = new Float32Array(prev.quad.buffer, pj * 96, 24);
          quadFits(pf, caps.rect[i * 4], caps.rect[i * 4 + 1], caps.rect[i * 4 + 2], caps.rect[i * 4 + 3]) &&
            (caps.quad.set(prev.quad.subarray(pj * 96, pj * 96 + 96), i * 96), (fixed = !0), tally.geomFix++);
        }
        if (!fixed) return (backToVanillaAt(i, o, caps), tally.vanilla++, 0);
      }
      if (
        caps.fadeOn[i] &&
        !(caps.key[i] > 0 && !caps.black[i]) &&
        (caps.opGroups[i] || (caps.mod2[i] > 0 && caps.mod2[i] !== 1) || caps.dis2[i])
      )
        return (backToVanillaAt(i, o, caps), tally.vanilla++, 0);
      if (caps.fadeOn[i] && !(caps.key[i] > 0 && !caps.black[i])) {
        const a0 = caps.quad[i * 96 + 15];
        if (a0 > 0) {
          const s = 255 / a0;
          ((caps.baseR[i] = Math.min(255, caps.quad[i * 96 + 12] * s)),
            (caps.baseG[i] = Math.min(255, caps.quad[i * 96 + 13] * s)),
            (caps.baseB[i] = Math.min(255, caps.quad[i * 96 + 14] * s)));
        }
      }
      return ((caps.own[i] = 1), 1);
    },
    captureAndDeactivate = (pl) => {
      const t0 = performance.now();
      mem();
      const list = bake.gpuList,
        n = list.length;
      let any = bake.caps ? bake.caps.ownCount > 0 : !1;
      for (let i = 0; i < n && !any; i++) {
        const o = list[i];
        o && P(o + OBJ.batchNode) && RI32(o + OBJ.atlasIndex) >= 0 && (any = !0);
      }
      if (!any) return null;
      const caps = {
          n,
          o: new Int32Array(n),
          atlas: new Int32Array(n),
          tex: new Int32Array(n),
          slot: new Int32Array(n),
          quad: new Uint8Array(n * 96),
          rect: new Float32Array(n * 4),
          key: new Int32Array(n),
          ch: new Int32Array(n),
          as: new Int32Array(n),
          black: new Uint8Array(n),
          opGroups: new Uint8Array(n),
          had: new Uint8Array(n),
          own: new Uint8Array(n),
          z: new Int32Array(n),
          arr: new Uint32Array(n),
          fadeOn: new Uint8Array(n),
          realX: new Float32Array(n),
          realY: new Float32Array(n),
          margin: new Float32Array(n),
          aud: new Uint8Array(n),
          audCustom: new Uint8Array(n),
          aMin: new Float32Array(n),
          aMax: new Float32Array(n),
          s0: new Float32Array(n),
          baseR: new Float32Array(n),
          baseG: new Float32Array(n),
          baseB: new Float32Array(n),
          mod2: new Float32Array(n),
          dis2: new Uint8Array(n),
        },
        ls0 = layerScaleNow(pl),
        prev = bake.caps && bake.caps !== caps ? bake.caps : null,
        prevIdx = prev ? new Map() : null;
      if (prev) for (let j = 0; j < prev.n; j++) prev.o[j] && prev.slot[j] >= 0 && prevIdx.set(prev.o[j], j);
      let got = 0,
        carried = 0;
      const tally = { rectOk: 0, geomFix: 0, vanilla: 0 },
        c0 = performance.now();
      for (let i = 0; i < n; i++) {
        const o = list[i];
        if (!o) continue;
        const node = P(o + OBJ.batchNode),
          slot = RI32(o + OBJ.atlasIndex),
          pj = prevIdx ? prevIdx.get(o) : void 0;
        if (!node || slot < 0) {
          pj !== void 0 &&
            ((caps.o[i] = o),
            (caps.atlas[i] = prev.atlas[pj]),
            (caps.tex[i] = prev.tex[pj]),
            (caps.slot[i] = prev.slot[pj]),
            caps.quad.set(prev.quad.subarray(pj * 96, pj * 96 + 96), i * 96),
            caps.rect.set(prev.rect.subarray(pj * 4, pj * 4 + 4), i * 4),
            (caps.key[i] = prev.key[pj]),
            (caps.ch[i] = prev.ch[pj]),
            (caps.as[i] = prev.as[pj]),
            (caps.black[i] = prev.black[pj]),
            (caps.opGroups[i] = prev.opGroups[pj]),
            (caps.z[i] = prev.z[pj]),
            (caps.arr[i] = prev.arr[pj]),
            (caps.fadeOn[i] = prev.fadeOn[pj]),
            (caps.realX[i] = prev.realX[pj]),
            (caps.realY[i] = prev.realY[pj]),
            (caps.margin[i] = prev.margin[pj]),
            (caps.aud[i] = prev.aud[pj]),
            (caps.audCustom[i] = prev.audCustom[pj]),
            (caps.aMin[i] = prev.aMin[pj]),
            (caps.aMax[i] = prev.aMax[pj]),
            (caps.s0[i] = prev.s0[pj]),
            (caps.baseR[i] = prev.baseR[pj]),
            (caps.baseG[i] = prev.baseG[pj]),
            (caps.baseB[i] = prev.baseB[pj]),
            (caps.mod2[i] = prev.mod2[pj]),
            (caps.dis2[i] = prev.dis2[pj]),
            (caps.had[i] = 1),
            (caps.own[i] = 1),
            carried++);
          continue;
        }
        captureFields(i, o, node, slot, caps, ls0, prev, pj, tally) && got++;
      }
      const capMs = +(performance.now() - c0).toFixed(1);
      if (!got && !carried) return null;
      let act = 0,
        visFix = 0;
      const d0 = performance.now();
      for (let i = 0; i < n; i++) {
        const o = list[i];
        !o ||
          !caps.own[i] ||
          (R8(o + OBJ.active) && act++,
          call(GD + VA.deactivateObject, o, 1),
          R8(o + OBJ.active) === 0 && R8(o + OBJ.visible) !== 0 && (call(GD + VA.setVisible, o, 0), visFix++));
      }
      const deactMs = +(performance.now() - d0).toFixed(1);
      ((bake.caps = caps),
        (bake.captured = !0),
        (bake.quads = caps.quad),
        (bake.quadU32 = new Uint32Array(caps.quad.buffer)),
        (bake.act = act),
        (bake.visFix = visFix),
        (own.visFixes = visFix),
        (own.deactivateMs = deactMs),
        (own.mirrorDirty = !0),
        (draw.runs = null),
        bake.gpuSet.clear());
      let pend = 0,
        ownCount = 0;
      for (let i = 0; i < n; i++) list[i] && (caps.own[i] ? (bake.gpuSet.add(caps.o[i]), ownCount++) : pend++);
      ((caps.ownCount = ownCount), (bake.pending = pend));
      const ms = +(performance.now() - t0).toFixed(1);
      return (
        log(
          `[bismuth] capture ${ms} ms: ${got}/${n} placed (rect ${tally.rectOk}, geomFix ${tally.geomFix}, carried ${carried}, vanilla ${tally.vanilla}), wasActive ${act}, visFix ${visFix}, deact ${deactMs} ms (capture pass ${capMs} ms), pending ${pend}`,
        ),
        caps
      );
    },
    adoptPlaced = (pl) => {
      const caps = bake.caps,
        list = bake.gpuList;
      if (!caps || caps.n !== list.length || !bake.captured) return 0;
      const ls0 = layerScaleNow(pl),
        tally = { rectOk: 0, geomFix: 0, vanilla: 0 };
      let got = 0;
      for (let i = 0; i < list.length && bake.pending > 0; i++) {
        const o = list[i];
        if (!o || caps.own[i]) continue;
        const node = P(o + OBJ.batchNode),
          slot = RI32(o + OBJ.atlasIndex);
        !node ||
          slot < 0 ||
          (bake.pending--,
          captureFields(i, o, node, slot, caps, ls0, null, void 0, tally) &&
            (bake.gpuSet.add(o),
            caps.ownCount++,
            got++,
            call(GD + VA.deactivateObject, o, 1),
            R8(o + OBJ.active) === 0 && R8(o + OBJ.visible) !== 0 && call(GD + VA.setVisible, o, 0)));
      }
      return (
        got &&
          ((own.mirrorDirty = !0),
          (draw.runs = null),
          (own.adopted += got),
          log(`[bismuth] adopted ${got} pending objects (pending ${bake.pending}, vanilla ${tally.vanilla})`)),
        got
      );
    },
    buildMirror = (pl) => {
      const t0 = performance.now(),
        secB = P(pl + PL.sections),
        secE = P(pl + PL.sections + 8),
        szB = P(pl + PL.sectionSizes),
        szE = P(pl + PL.sectionSizes + 8),
        N = (secE - secB) / 8;
      if (N <= 0 || (szE - szB) / 8 !== N)
        return ((own.mirror = { ok: !1, pl, why: N <= 0 ? "empty" : "shape", N }), own.mirror);
      const gpuSet = bake.gpuSet,
        colRows = new Int32Array(N),
        keptPer = [];
      let rowsTotal = 0,
        keptTotal = 0,
        bytes = 16 * N + 32;
      for (let c = 0; c < N; c++) {
        const colPtr = P(secB + c * 8),
          rb = colPtr ? P(colPtr) : 0,
          R = ((colPtr ? P(colPtr + 8) : 0) - rb) / 8;
        colRows[c] = R;
        const kp = new Int32Array(R);
        let colBytes = 8 * R + 24 + 4 * R + 24 + 8;
        for (let r = 0; r < R; r++) {
          const rowPtr = P(rb + r * 8);
          let k = 0;
          if (rowPtr) {
            const ob = P(rowPtr),
              oe = P(rowPtr + 8);
            for (let q = ob; q < oe; q += 8) gpuSet.has(P(q)) || k++;
          }
          ((kp[r] = k), rowsTotal++, (keptTotal += k), k > 0 && (colBytes += 8 * k + 24 + 8));
        }
        (keptPer.push(kp), (bytes += colBytes));
      }
      const base = Number(so.alloc(bytes, 16));
      mem();
      let p = base;
      const colArr = p;
      p += 8 * N;
      const cntArr = p;
      p += 8 * N;
      const emptyRow = p;
      p += 24;
      const emptyScratch = p;
      ((p += 8), WP(emptyRow, emptyScratch), WP(emptyRow + 8, emptyScratch), WP(emptyRow + 16, emptyScratch));
      for (let c = 0; c < N; c++) {
        const R = colRows[c],
          rowsArr = p;
        ((p += 8 * R), (p = (p + 7) & -8));
        const cntData = p;
        p += 4 * R;
        const cntHdr = p;
        p += 24;
        const colPtr = P(secB + c * 8),
          rb = colPtr ? P(colPtr) : 0,
          re = colPtr ? P(colPtr + 8) : 0;
        for (let r = 0; r < R; r++) {
          const rowPtr = P(rb + r * 8),
            k = keptPer[c][r];
          let dst = 0;
          if (rowPtr && k > 0) {
            const pay = p;
            ((p += 8 * k), (p = (p + 7) & -8));
            const hdr = p;
            ((p += 24), WP(hdr, pay), WP(hdr + 8, pay + 8 * k), WP(hdr + 16, pay + 8 * k));
            let wi = 0;
            const ob = P(rowPtr),
              oe = P(rowPtr + 8);
            for (let q = ob; q < oe; q += 8) {
              const o = P(q);
              gpuSet.has(o) || WP(pay + 8 * wi++, o);
            }
            dst = hdr;
          } else dst = rowPtr ? emptyRow : 0;
          (WP(rowsArr + 8 * r, dst), WI32(cntData + 4 * r, k));
        }
        const colHdr = p;
        ((p += 24),
          WP(colArr + 8 * c, colHdr),
          WP(colHdr, rowsArr),
          WP(colHdr + 8, rowsArr + 8 * R),
          WP(colHdr + 16, rowsArr + 8 * R),
          WP(cntArr + 8 * c, cntHdr),
          WP(cntHdr, cntData),
          WP(cntHdr + 8, cntData + 4 * R),
          WP(cntHdr + 16, cntData + 4 * R));
      }
      return (
        (own.mirror = {
          ok: !0,
          pl,
          N,
          colRows,
          keptPer,
          rows: rowsTotal,
          kept: keptTotal,
          base,
          bytes,
          colArr,
          cntArr,
          realSec: [P(pl + PL.sections), P(pl + PL.sections + 8), P(pl + PL.sections + 16)],
          realSz: [P(pl + PL.sectionSizes), P(pl + PL.sectionSizes + 8), P(pl + PL.sectionSizes + 16)],
        }),
        (own.mirrorDirty = !1),
        own.mirrorBuilds++,
        (own.mirrorMs = +(performance.now() - t0).toFixed(1)),
        own.mirror
      );
    },
    swapIn = (pl) => {
      const m = own.mirror;
      ((own.swapSave = [
        P(pl + PL.sections),
        P(pl + PL.sections + 8),
        P(pl + PL.sections + 16),
        P(pl + PL.sectionSizes),
        P(pl + PL.sectionSizes + 8),
        P(pl + PL.sectionSizes + 16),
      ]),
        (own.swapped = !0),
        WP(pl + PL.sections, m.colArr),
        WP(pl + PL.sections + 8, m.colArr + 8 * m.N),
        WP(pl + PL.sections + 16, m.colArr + 8 * m.N),
        WP(pl + PL.sectionSizes, m.cntArr),
        WP(pl + PL.sectionSizes + 8, m.cntArr + 8 * m.N),
        WP(pl + PL.sectionSizes + 16, m.cntArr + 8 * m.N));
    },
    swapOut = (pl) => {
      const s = own.swapSave;
      s &&
        (WP(pl + PL.sections, s[0]),
        WP(pl + PL.sections + 8, s[1]),
        WP(pl + PL.sections + 16, s[2]),
        WP(pl + PL.sectionSizes, s[3]),
        WP(pl + PL.sectionSizes + 8, s[4]),
        WP(pl + PL.sectionSizes + 16, s[5]),
        (own.swapSave = null),
        (own.swapped = !1));
    },
    validateMirror = (pl) => {
      const m = own.mirror;
      if (!m || !m.ok || m.pl !== pl) return;
      const secB = P(pl + PL.sections);
      if ((P(pl + PL.sections + 8) - secB) / 8 !== m.N) {
        (own.validFails++, buildMirror(pl));
        return;
      }
      const gpuSet = bake.gpuSet;
      let bad = !1;
      for (let c = 0; c < m.N && !bad; c++) {
        const colPtr = P(secB + c * 8),
          rb = colPtr ? P(colPtr) : 0;
        if (((colPtr ? P(colPtr + 8) : 0) - rb) / 8 !== m.colRows[c]) {
          bad = !0;
          break;
        }
        for (let r = 0; r < m.colRows[c]; r++) {
          const rowPtr = P(rb + r * 8);
          let k = 0;
          if (rowPtr) {
            const ob = P(rowPtr),
              oe = P(rowPtr + 8);
            for (let q = ob; q < oe; q += 8) gpuSet.has(P(q)) || k++;
          }
          if (k !== m.keptPer[c][r]) {
            bad = !0;
            break;
          }
        }
      }
      bad && (own.validFails++, buildMirror(pl));
    },
    compactActive = (pl) => {
      const cnt = RI32(pl + PL.activeCount);
      if (cnt <= 0) {
        ((own.activeRawSum += cnt < 0 ? 0 : cnt),
          (own.activeKeptSum += cnt < 0 ? 0 : cnt),
          own.activeSamples++,
          (own.lastRaw = cnt < 0 ? 0 : cnt),
          (own.lastKept = own.lastRaw));
        return;
      }
      const begin = P(pl + PL.activeObjects),
        gpuSet = bake.gpuSet;
      let w = 0;
      if (gpuSet.size)
        for (let r = 0; r < cnt; r++) {
          const o = P(begin + 8 * r);
          gpuSet.has(o) || (w !== r && WP(begin + 8 * w, o), w++);
        }
      else w = cnt;
      ((own.activeRawSum += cnt),
        (own.activeKeptSum += w),
        own.activeSamples++,
        (own.lastRaw = cnt),
        (own.lastKept = w),
        w !== cnt &&
          ((own.droppedTotal += cnt - w),
          WI32(pl + PL.activeCount, w),
          WI32(pl + PL.activeIndex, w),
          WP(pl + PL.activeEnd, begin + 8 * w)));
    },
    sweep = () => {
      const list = bake.gpuList;
      if (!list.length) return;
      const t0 = performance.now(),
        qu = bake.quadU32;
      if (!qu) return;
      let pos = own.sweepPos,
        checked = 0,
        demoted = 0,
        skip = 0;
      const end = Math.min(pos + SWEEP_SLICE, list.length);
      for (let i = pos; i < end; i++) {
        const o = list[i];
        if (!o) continue;
        if (!bake.caps || !bake.caps.own[i]) {
          skip++;
          continue;
        }
        if (!P(o + OBJ.batchNode) || RI32(o + OBJ.atlasIndex) < 0) {
          skip++;
          continue;
        }
        checked++;
        const qa = o + OBJ.quad,
          qb = i * 24;
        let diff = !1;
        for (let w = 0; w < 24; w++)
          if (!(w % 6 < 3) && R32(qa + w * 4) !== qu[qb + w]) {
            ((diff = !0), own.sweepWord[w]++);
            break;
          }
        diff &&
          ((list[i] = 0),
          bake.caps && (bake.caps.o[i] = 0),
          bake.gpuSet.delete(o),
          clsCache.set(o, CLASSES.VANILLA),
          (own.mirrorDirty = !0),
          demoted++);
      }
      (end >= list.length ? ((own.sweepPos = 0), own.sweepPasses++) : (own.sweepPos = end),
        (own.sweepChecked += checked),
        (own.sweepSkip += skip),
        (own.sweepDemoted += demoted),
        (own.sweepMs = +(own.sweepMs + (performance.now() - t0)).toFixed(2)));
    },
    reDeactivate = (pl) => {
      if (!st.on || !st.ownOn || !bake || bake.pl !== pl || !bake.captured || !bake.gpuSet.size) return;
      mem();
      let n = 0;
      for (const o of bake.gpuSet) {
        if (!o || R8(o + OBJ.active) === 0) continue;
        const node = P(o + OBJ.batchNode),
          slot = RI32(o + OBJ.atlasIndex);
        if ((call(GD + VA.deactivateObject, o, 1), node && slot >= 0)) {
          const atlas = P(node + 328),
            qp = atlas ? P(atlas + 96) : 0;
          qp && (u8.fill(0, qp + 96 * slot, qp + 96 * slot + 96), (u8[atlas + 72] = 1));
        }
        n++;
      }
      n && log(`[bismuth] re-deactivated ${n} owned objects after reset/load`);
    },
    layerScaleNow = (pl) => {
      try {
        if (R8(pl + PL.skipAudioStep)) {
          const g = P(GD + ver.FMOD);
          if (g) return RF32(g + 528);
        }
        const ael = P(pl + PL.audioEffectsLayer);
        if (ael) return RF32(ael + 580);
      } catch {}
      return 1;
    },
    setOwnership = (on) => (
      (st.ownOn = on),
      bake
        ? (mem(),
          on
            ? (bake.pl === st.pl && st.pl && captureAndDeactivate(st.pl),
              (own.mirrorDirty = !0),
              `ownership on (recaptured, visFix ${bake.visFix ?? 0})`)
            : ((draw.runs = null), "ownership off"))
        : "ownership " + (on ? "on" : "off") + " (no bake yet)"
    ),
    VS_SRC = `#version 300 es
precision highp float;
uniform mat4 uMvp;
uniform sampler2D uGeo;
uniform sampler2D uCol;
uniform int uBase;
uniform vec2 uNudge;
uniform vec2 uVp;
in vec2 aCorner;
out vec2 vUv;
out vec4 vColor;
void main() {
  int id = uBase + gl_InstanceID;
  int g0 = id * 3;
  int gw = textureSize(uGeo, 0).x;
  int cw = textureSize(uCol, 0).x;
  vec4 t0 = texelFetch(uGeo, ivec2(g0 % gw, g0 / gw), 0);
  vec4 t1 = texelFetch(uGeo, ivec2((g0 + 1) % gw, (g0 + 1) / gw), 0);
  vec4 t2 = texelFetch(uGeo, ivec2((g0 + 2) % gw, (g0 + 2) / gw), 0);
  vColor = texelFetch(uCol, ivec2(id % cw, id / cw), 0);
  vec2 pos = t0.xy + aCorner.x * t1.xy + aCorner.y * t1.zw;
  vUv = t0.zw + aCorner.x * t2.xy + aCorner.y * t2.zw;
  vec4 cp = uMvp * vec4(pos, 0.0, 1.0);
  gl_Position = cp + vec4(uNudge * cp.w * 2.0 / uVp, 0.0, 0.0);
}`,
    FS_SRC = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
uniform int uTexMode;
in vec2 vUv;
in vec4 vColor;
out vec4 o;
void main() {
  o = uTexMode == 1 ? vec4(vColor.rgb * vColor.a, vColor.a)
    : uTexMode == 2 ? vec4(1.0, 0.25, 0.25, 1.0)
    : uTexMode == 3 ? vec4(vUv, 0.0, 1.0)
    : texture(uTex, vUv) * vColor;
}`,
    drawInit = () => {
      if (draw.ok || draw.err) return draw.ok;
      if (!gl) return ((draw.err = "no gl"), !1);
      if (!draw.shim) {
        const t = draw.shimTab,
          bb = t && t["opengl32.dll!glBindBuffer"],
          bt = t && t["opengl32.dll!glBindTexture"];
        typeof bb == "function" && typeof bt == "function" && (draw.shim = { bindBuffer: bb, bindTexture: bt });
      }
      if (!draw.shim) return ((draw.err = "no gl shims"), !1);
      try {
        draw.extCBF = gl.getExtension("EXT_color_buffer_float");
        const svProg = gl.getParameter(gl.CURRENT_PROGRAM),
          svVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
        try {
          const sh = (t, s) => {
              const c = gl.createShader(t);
              return (gl.shaderSource(c, s), gl.compileShader(c), c);
            },
            vs = sh(gl.VERTEX_SHADER, VS_SRC),
            fs = sh(gl.FRAGMENT_SHADER, FS_SRC),
            prog = gl.createProgram();
          if (
            (gl.attachShader(prog, vs),
            gl.attachShader(prog, fs),
            gl.bindAttribLocation(prog, 0, "aCorner"),
            gl.linkProgram(prog),
            !gl.getProgramParameter(prog, gl.LINK_STATUS))
          )
            throw new Error("link: " + gl.getProgramInfoLog(prog));
          ((draw.prog = prog),
            (draw.loc = {
              mvp: gl.getUniformLocation(prog, "uMvp"),
              base: gl.getUniformLocation(prog, "uBase"),
              nudge: gl.getUniformLocation(prog, "uNudge"),
              vp: gl.getUniformLocation(prog, "uVp"),
              texMode: gl.getUniformLocation(prog, "uTexMode"),
            }),
            gl.useProgram(prog),
            gl.uniform1i(gl.getUniformLocation(prog, "uGeo"), 1),
            gl.uniform1i(gl.getUniformLocation(prog, "uCol"), 2),
            gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0),
            gl.uniform1i(draw.loc.texMode, 0));
          const vao = gl.createVertexArray();
          gl.bindVertexArray(vao);
          const vb = gl.createBuffer();
          (gl.bindBuffer(gl.ARRAY_BUFFER, vb),
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW),
            gl.enableVertexAttribArray(0),
            gl.vertexAttribPointer(0, 2, gl.FLOAT, !1, 0, 0));
          const ib = gl.createBuffer();
          (gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib),
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 2, 1, 3]), gl.STATIC_DRAW),
            (draw.vao = vao),
            (draw.cap = 4096),
            (draw.geoF32 = new Float32Array(draw.cap * 12)),
            (draw.colU8 = new Uint8Array(draw.cap * 4)),
            (draw.geoTex = gl.createTexture()),
            (draw.colTex = gl.createTexture()),
            allocInstanceTextures(),
            (draw.ok = !0));
        } finally {
          (gl.useProgram(svProg), gl.bindVertexArray(svVao));
        }
      } catch (e) {
        ((draw.err = String((e && e.message) || e)), log("[bismuth] draw renderer unavailable: " + draw.err));
      }
      return draw.ok;
    },
    allocInstanceTextures = () => {
      const rows = (h) => Math.max(1, Math.ceil(h / draw.geoW)),
        svUnit = gl.getParameter(gl.ACTIVE_TEXTURE);
      (gl.activeTexture(gl.TEXTURE1),
        gl.bindTexture(gl.TEXTURE_2D, draw.geoTex),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE),
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, draw.geoW, rows(draw.cap * 3), 0, gl.RGBA, gl.FLOAT, null),
        gl.activeTexture(gl.TEXTURE2),
        gl.bindTexture(gl.TEXTURE_2D, draw.colTex),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE),
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE),
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, draw.geoW, rows(draw.cap), 0, gl.RGBA, gl.UNSIGNED_BYTE, null),
        gl.activeTexture(svUnit));
    },
    ensureCap = (n) => {
      if (!(n <= draw.cap)) {
        for (; n > draw.cap;) draw.cap *= 2;
        ((draw.geoF32 = new Float32Array(draw.cap * 12)),
          (draw.colU8 = new Uint8Array(draw.cap * 4)),
          allocInstanceTextures());
      }
    },
    mvpLocs = new WeakMap(),
    mvpVals = new WeakMap(),
    mvpGuestLoc = new WeakMap();
  let mvpMat = null,
    mvpHooked = !1,
    origGetLoc = (p, n) => gl.getUniformLocation(p, n);
  const hookMvp = () => {
      if (mvpHooked || !gl || typeof gl.uniformMatrix4fv != "function" || typeof gl.getUniformLocation != "function")
        return;
      mvpHooked = !0;
      const origLoc = gl.getUniformLocation,
        origMat = gl.uniformMatrix4fv;
      ((origGetLoc = (p, n) => origLoc.call(gl, p, n)),
        (gl.getUniformLocation = function (prog, name) {
          const l = origLoc.call(this, prog, name);
          return (l && name === "CC_MVPMatrix" && mvpGuestLoc.set(prog, l), l);
        }),
        (gl.uniformMatrix4fv = function (loc, transpose, v, ...rest) {
          return (
            loc &&
              (!transpose && v && v.length === 16 && rest.length === 0
                ? mvpVals.set(loc, Float32Array.from(v))
                : mvpVals.delete(loc)),
            origMat.call(this, loc, transpose, v, ...rest)
          );
        }));
    },
    readMvp = () => {
      const prog = gl.getParameter(gl.CURRENT_PROGRAM);
      if (!prog) return null;
      const gl0 = mvpGuestLoc.get(prog),
        c = gl0 && mvpVals.get(gl0);
      if (c) return c;
      let loc = mvpLocs.get(prog);
      if ((loc === void 0 && ((loc = origGetLoc(prog, "CC_MVPMatrix")), mvpLocs.set(prog, loc)), !loc)) return null;
      const m = gl.getUniform(prog, loc);
      return m && m.length === 16 ? m : null;
    },
    evalKey = (keys, key, i) => {
      const caps = bake.caps,
        o = caps.o[i];
      let r = 255,
        g = 255,
        b = 255,
        f = 1;
      try {
        const p = Number(call(GD + VA.colorForMode, o, caps.ch[i], 1));
        p > 65536 && p < exp.m.buffer.byteLength && ((r = R8(p)), (g = R8(p + 1)), (b = R8(p + 2)));
      } catch {}
      const as = caps.as[i];
      if (as) {
        const v = (RF32(as + 320) | 0) & 255;
        f = v < 250 ? v * 0.0040000002 : 1;
      }
      try {
        const pl = st.pl;
        if (pl) {
          const kb = P(pl + PL.keyOpacities),
            ke = P(pl + PL.keyOpacities + 8);
          if (kb && ke - kb > 4 * key) {
            const tf = RF32(kb + 4 * key);
            tf > 0 && (f = tf);
          }
        }
      } catch {}
      keys.set(key, { r, g, b, f });
    },
    buildFrameRuns = () => {
      const fr = { frame: st.frame, byAtlas: new Map() };
      if (
        ((draw.runs = fr),
        (draw.inst = 0),
        (draw.gpuRuns = 0),
        (draw.vanRuns = 0),
        !bake || !bake.captured || !bake.caps || !bake.gpuSet.size || !draw.on)
      )
        return fr;
      mem();
      const pl = st.pl,
        caps = bake.caps;
      try {
        const objs = P(pl + PL.objects);
        if (!objs || arrN(objs) !== bake.n) return fr;
      } catch {
        return fr;
      }
      let cx = RF32(pl + PL.cameraLastX),
        cy = RF32(pl + PL.cameraLastY),
        cw = RF32(pl + PL.cameraWidth),
        chH = RF32(pl + PL.cameraHeight);
      if (RF32(pl + PL.cameraRotX) !== 0) {
        const z = RF32(pl + PL.zoom) || 1,
          px = RF32(pl + PL.rotPadX) / z,
          py = RF32(pl + PL.rotPadY) / z;
        ((cx -= px * 0.5), (cy -= py * 0.5), (cw += px), (chH += py));
      }
      const camR = cx + cw,
        camT = cy + chH,
        rect = caps.rect,
        halfW = RF32(pl + PL.halfCameraWidth),
        enterX = cx + halfW,
        lsNow = layerScaleNow(pl),
        per = new Map();
      let total = 0;
      for (let i = 0; i < caps.n; i++) {
        const o = caps.o[i];
        if (!o || R8(o + OBJ.groupDisabled) || caps.slot[i] < 0) continue;
        const r = i * 4,
          rx = rect[r],
          ry = rect[r + 1];
        if (!(rx <= camR && cx <= rx + rect[r + 2] && ry <= camT && cy <= ry + rect[r + 3])) continue;
        let a = per.get(caps.atlas[i]);
        (a || per.set(caps.atlas[i], (a = [])), a.push(i), total++);
      }
      const keys = new Map();
      if (!total || !drawInit()) return fr;
      ensureCap(total);
      const nodes = new Map();
      try {
        const bnCC = P(pl + PL.batchNodes),
          bnN = arrN(bnCC);
        for (let k = 0; k < bnN; k++) {
          const nd = arrAt(bnCC, k),
            at = nd ? P(nd + 328) : 0;
          at && !nodes.has(at) && nodes.set(at, nd);
        }
      } catch {}
      const liveOrder = (atlas) => {
          const nd = nodes.get(atlas);
          if (!nd) return null;
          try {
            const kids = P(nd + 208),
              kn = kids ? arrN(kids) : 0,
              zs = new Int32Array(kn),
              as = new Uint32Array(kn);
            for (let k = 0; k < kn; k++) {
              const c = arrAt(kids, k);
              if (!c) return null;
              ((zs[k] = RI32(c + OBJ.zOrder)), (as[k] = R32(c + OBJ.arrival) >>> 0));
            }
            return { zs, as };
          } catch {
            return null;
          }
        },
        zaLess = (z1, a1, z2, a2) => (z1 !== z2 ? z1 < z2 : a1 < a2),
        qf = new Float32Array(caps.quad.buffer),
        geo = draw.geoF32,
        col = draw.colU8;
      let id = 0;
      for (const [atlas, arr] of per) {
        const es = arr.map((i) => ({ i, z: caps.z[i], a: caps.arr[i] }));
        es.sort((x, y) => (x.z !== y.z ? x.z - y.z : x.a - y.a));
        const live = liveOrder(atlas),
          groups = [];
        let g = null,
          j = 0;
        for (const e of es) {
          const i = e.i,
            q = i * 96,
            f = id * 12,
            v = i * 24;
          let x0 = qf[v],
            y0 = qf[v + 1],
            x1 = qf[v + 6],
            y1 = qf[v + 7],
            x2 = qf[v + 12],
            y2 = qf[v + 13];
          const u0 = qf[v + 4],
            w0 = qf[v + 5],
            u1 = qf[v + 10],
            w1 = qf[v + 11],
            u2 = qf[v + 16],
            w2 = qf[v + 17];
          if (caps.aud[i]) {
            const sN = caps.audCustom[i] ? caps.aMin[i] + (caps.aMax[i] - caps.aMin[i]) * (lsNow - 0.1) : lsNow,
              rt = caps.s0[i] !== 0 ? sN / caps.s0[i] : 1;
            if (rt !== 1) {
              const px = caps.realX[i],
                py = caps.realY[i];
              ((x0 = px + (x0 - px) * rt),
                (y0 = py + (y0 - py) * rt),
                (x1 = px + (x1 - px) * rt),
                (y1 = py + (y1 - py) * rt),
                (x2 = px + (x2 - px) * rt),
                (y2 = py + (y2 - py) * rt));
            }
          }
          ((geo[f] = x0),
            (geo[f + 1] = y0),
            (geo[f + 2] = u0),
            (geo[f + 3] = w0),
            (geo[f + 4] = x2 - x0),
            (geo[f + 5] = y2 - y0),
            (geo[f + 6] = x1 - x0),
            (geo[f + 7] = y1 - y0),
            (geo[f + 8] = u2 - u0),
            (geo[f + 9] = w2 - w0),
            (geo[f + 10] = u1 - u0),
            (geo[f + 11] = w1 - w0));
          let B = 255;
          if (caps.fadeOn[i] && !xfadeForce) {
            const rx = caps.realX[i],
              num = rx > enterX ? camR - (rx - caps.margin[i]) : rx + caps.margin[i] - cx;
            B = num <= 0 ? 0 : num >= 70 ? 255 : ((num * 255) / 70) | 0;
          }
          const o = caps.o[i];
          let r, gg, bb, al;
          const key = caps.key[i];
          if (key > 0 && !caps.black[i]) {
            let k = draw.colFreeze ? draw.keyCache.get(key) : null;
            k ||
              (keys.has(key) || evalKey(keys, key, i),
              (k = keys.get(key)),
              draw.colFreeze && draw.keyCache.set(key, k));
            let op = B;
            if (
              (caps.mod2[i] > 0 && (op = (op * caps.mod2[i]) | 0),
              caps.dis2[i] && (op = 0),
              (al = Math.min(255, (op * k.f) | 0)),
              al === 255)
            )
              ((r = k.r), (gg = k.g), (bb = k.b));
            else {
              const fa = al * 0.0039215689;
              ((r = Math.min(255, (k.r * fa) | 0)),
                (gg = Math.min(255, (k.g * fa) | 0)),
                (bb = Math.min(255, (k.b * fa) | 0)));
            }
          } else if (caps.fadeOn[i]) {
            al = B;
            const fa = B * 0.0039215689;
            ((r = (caps.baseR[i] * fa) | 0), (gg = (caps.baseG[i] * fa) | 0), (bb = (caps.baseB[i] * fa) | 0));
          } else {
            const qa = o + OBJ.quad;
            ((r = R8(qa + 12)), (gg = R8(qa + 13)), (bb = R8(qa + 14)), (al = R8(qa + 15)));
          }
          const cb = id * 4;
          if (((col[cb] = r), (col[cb + 1] = gg), (col[cb + 2] = bb), (col[cb + 3] = al), live))
            for (; j < live.zs.length && zaLess(live.zs[j], live.as[j], e.z, e.a);) j++;
          const at = live ? j : 2147483647;
          (g && g.at === at ? g.n++ : ((g = { at, base: id, n: 1 }), groups.push(g)), id++);
        }
        fr.byAtlas.set(atlas, { tex: caps.tex[arr[0]], groups });
      }
      ((draw.inst = id), (draw.keys = keys.size));
      const rows = (h) => Math.ceil(h / draw.geoW),
        svUnit = gl.getParameter(gl.ACTIVE_TEXTURE);
      gl.activeTexture(gl.TEXTURE1);
      const svT1 = gl.getParameter(gl.TEXTURE_BINDING_2D);
      (gl.bindTexture(gl.TEXTURE_2D, draw.geoTex), gl.activeTexture(gl.TEXTURE2));
      const svT2 = gl.getParameter(gl.TEXTURE_BINDING_2D);
      (gl.bindTexture(gl.TEXTURE_2D, draw.colTex), gl.activeTexture(gl.TEXTURE1));
      const u1ok = gl.getParameter(gl.TEXTURE_BINDING_2D) === draw.geoTex;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, draw.geoW, rows(id * 3), gl.RGBA, gl.FLOAT, geo, 0);
      const e1 = draw.probe ? gl.getError() : 0;
      gl.activeTexture(gl.TEXTURE2);
      const u2ok = gl.getParameter(gl.TEXTURE_BINDING_2D) === draw.colTex;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, draw.geoW, rows(id), gl.RGBA, gl.UNSIGNED_BYTE, col, 0);
      const e2 = draw.probe ? gl.getError() : 0;
      return (
        draw.probe && (draw.uploadInfo = { frame: st.frame, inst: id, u1: u1ok ? 1 : 0, u2: u2ok ? 1 : 0, e1, e2 }),
        gl.bindTexture(gl.TEXTURE_2D, svT2),
        gl.activeTexture(gl.TEXTURE1),
        gl.bindTexture(gl.TEXTURE_2D, svT1),
        gl.activeTexture(svUnit),
        draw.frames++,
        fr
      );
    },
    gpuRun = (base, n, svUnit) => {
      try {
        if (
          (gl.useProgram(draw.prog),
          gl.bindVertexArray(draw.vao),
          gl.activeTexture(gl.TEXTURE1),
          gl.bindTexture(gl.TEXTURE_2D, draw.geoTex),
          gl.activeTexture(gl.TEXTURE2),
          gl.bindTexture(gl.TEXTURE_2D, draw.colTex),
          gl.activeTexture(svUnit),
          mvpMat && gl.uniformMatrix4fv(draw.loc.mvp, !1, mvpMat),
          draw.uniFrame !== st.frame)
        ) {
          const vp = gl.getParameter(gl.VIEWPORT);
          (gl.uniform2f(draw.loc.vp, vp[2], vp[3]),
            gl.uniform2f(draw.loc.nudge, draw.canary, draw.canary),
            (draw.uniFrame = st.frame));
        }
        if ((gl.uniform1i(draw.loc.base, base), gl.uniform1i(draw.loc.texMode, draw.texMode), draw.probe && mvpMat))
          try {
            const vp = gl.getParameter(gl.VIEWPORT),
              m = mvpMat,
              f = base * 12,
              g32 = draw.geoF32,
              px = g32[f] + (g32[f + 4] + g32[f + 6]) * 0.5,
              py = g32[f + 1] + (g32[f + 5] + g32[f + 7]) * 0.5,
              cw = m[3] * px + m[7] * py + m[15] || 1,
              nx = (m[0] * px + m[4] * py + m[12]) / cw,
              ny = (m[1] * px + m[5] * py + m[13]) / cw,
              W = vp[2],
              H = vp[3];
            if (
              (draw.probeRuns.length < 64 &&
                draw.probeRuns.push({
                  base,
                  n,
                  pos: [+g32[f].toFixed(1), +g32[f + 1].toFixed(1)],
                  ndc: [+nx.toFixed(3), +ny.toFixed(3)],
                  m: [m[0], m[5], m[12], m[13]],
                }),
              !draw.probeDone && Math.abs(nx) <= 1 && Math.abs(ny) <= 1)
            ) {
              draw.probeDone = 1;
              const st2 = () => ({
                  rasterDiscard: gl.isEnabled(gl.RASTERIZER_DISCARD),
                  scissor: gl.isEnabled(gl.SCISSOR_TEST),
                  scissorBox: gl.getParameter(gl.SCISSOR_BOX),
                  stencil: gl.isEnabled(gl.STENCIL_TEST),
                  depth: gl.isEnabled(gl.DEPTH_TEST),
                  depthFunc: gl.getParameter(gl.DEPTH_FUNC),
                  blend: gl.isEnabled(gl.BLEND),
                  blendFunc: [gl.getParameter(gl.BLEND_SRC_RGB), gl.getParameter(gl.BLEND_DST_RGB)],
                  fbo: gl.getParameter(gl.FRAMEBUFFER_BINDING)?.name ?? 0,
                  viewport: gl.getParameter(gl.VIEWPORT),
                  cull: gl.isEnabled(gl.CULL_FACE),
                }),
                errs = [];
              for (;;) {
                const e = gl.getError();
                if (e === gl.NO_ERROR) break;
                errs.length < 8 && errs.push(e);
              }
              const state = st2(),
                v0 = Array.from(g32.subarray(f, f + 12), (v) => +v.toFixed(1));
              let texel = null;
              try {
                const svUnit0 = gl.getParameter(gl.ACTIVE_TEXTURE),
                  svFbo = gl.getParameter(gl.FRAMEBUFFER_BINDING);
                try {
                  gl.activeTexture(gl.TEXTURE0);
                  const tex = gl.getParameter(gl.TEXTURE_BINDING_2D),
                    fbo = gl.createFramebuffer();
                  (gl.bindFramebuffer(gl.FRAMEBUFFER, fbo),
                    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0));
                  const reads = {};
                  for (const sz of [2048, 1024]) {
                    if (reads[sz]) continue;
                    const uc = g32[f + 2] + 0.5 * (g32[f + 8] + g32[f + 10]),
                      vc = g32[f + 3] + 0.5 * (g32[f + 9] + g32[f + 11]),
                      uvx = Math.min(sz - 1, Math.max(0, Math.round(uc * sz))),
                      uvy = Math.min(sz - 1, Math.max(0, Math.round(vc * sz))),
                      tbuf = new Uint8Array(4);
                    (gl.readPixels(uvx, uvy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, tbuf),
                      (reads[sz] = { at: [uvx, uvy], rgba: Array.from(tbuf) }));
                  }
                  let geoGpu = null;
                  try {
                    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, draw.geoTex, 0);
                    const st22 = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
                    if (st22 === gl.FRAMEBUFFER_COMPLETE) {
                      const fb = new Float32Array(8);
                      (gl.readPixels(0, 0, 2, 1, gl.RGBA, gl.FLOAT, fb),
                        (geoGpu = {
                          st: st22,
                          cpu: [+g32[0].toFixed(1), +g32[1].toFixed(1), +g32[2].toFixed(3), +g32[3].toFixed(3)],
                          gpu: Array.from(fb.subarray(0, 4), (v) => +v.toFixed(1)),
                        }));
                    } else geoGpu = { st: st22 };
                  } catch (e2) {
                    geoGpu = { err: String((e2 && e2.message) || e2) };
                  }
                  (gl.bindFramebuffer(gl.FRAMEBUFFER, svFbo),
                    gl.deleteFramebuffer(fbo),
                    gl.activeTexture(svUnit0),
                    (texel = {
                      uv: [+g32[f + 2].toFixed(3), +g32[f + 3].toFixed(3)],
                      reads,
                      geoGpu,
                      fbErr: gl.getError(),
                    }));
                } finally {
                  (gl.bindFramebuffer(gl.FRAMEBUFFER, svFbo), gl.activeTexture(svUnit0));
                }
              } catch (e) {
                texel = { err: String((e && e.message) || e) };
              }
              const before = new Uint8Array(W * H * 4);
              (gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, before),
                gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, n),
                draw.gpuRuns++);
              const err2 = gl.getError(),
                after = new Uint8Array(W * H * 4);
              gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, after);
              let changed = 0,
                maxDelta = 0,
                x0 = 1e9,
                y0 = 1e9,
                x1 = -1,
                y1 = -1;
              for (let y = 0; y < H; y++)
                for (let x = 0; x < W; x++) {
                  const i = (y * W + x) * 4,
                    d = Math.max(
                      Math.abs(after[i] - before[i]),
                      Math.abs(after[i + 1] - before[i + 1]),
                      Math.abs(after[i + 2] - before[i + 2]),
                    );
                  d > 0 &&
                    (changed++,
                    d > maxDelta && (maxDelta = d),
                    x < x0 && (x0 = x),
                    y < y0 && (y0 = y),
                    x > x1 && (x1 = x),
                    y > y1 && (y1 = y));
                }
              draw.probeData = {
                base,
                n,
                pos: [+g32[f].toFixed(1), +g32[f + 1].toFixed(1)],
                cw: +cw.toFixed(3),
                verts: v0,
                ndc: [+nx.toFixed(3), +ny.toFixed(3)],
                win: [Math.round((nx * 0.5 + 0.5) * W), Math.round((ny * 0.5 + 0.5) * H)],
                m: Array.from(m, (v) => +v.toFixed(4)),
                alpha: draw.colU8[base * 4 + 3],
                changed,
                maxDelta,
                bbox: changed ? [x0, y0, x1, y1] : null,
                prog: gl.getParameter(gl.CURRENT_PROGRAM) === draw.prog ? 1 : 0,
                state,
                errs,
                drawErr: err2,
                texel,
              };
              return;
            }
          } catch (e) {
            draw.probeData = { err: String((e && e.message) || e) };
          }
        (gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, n), draw.gpuRuns++);
      } finally {
        gl.activeTexture(svUnit);
      }
    },
    drawAtlas = (atlas, count, start, orig) => {
      const oOrig = (n, s) => orig([BigInt(atlas), BigInt(n), BigInt(s), 0n]);
      draw.runs?.frame !== st.frame && buildFrameRuns();
      const e = draw.runs?.byAtlas.get(atlas);
      if (!e || !e.groups.length || P(atlas + 88) !== e.tex) return oOrig(count, start);
      if (u8[atlas + 72]) {
        const vbo = R32(atlas + 64),
          qp = P(atlas + 96);
        vbo &&
          qp &&
          (draw.shim.bindBuffer(gl.ARRAY_BUFFER, vbo),
          gl.bufferSubData(gl.ARRAY_BUFFER, 96 * start, new Uint8Array(exp.m.buffer, qp + 96 * start, 96 * count)),
          (u8[atlas + 72] = 0),
          draw.uploads++);
      }
      if (((mvpMat = readMvp() || mvpMat), !mvpMat)) return oOrig(count, start);
      const svProg = gl.getParameter(gl.CURRENT_PROGRAM),
        svVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING),
        svUnit = gl.getParameter(gl.ACTIVE_TEXTURE);
      let last = 0n,
        cursor = start,
        ours = !1;
      const give = () => {
        ours && (gl.useProgram(svProg), gl.bindVertexArray(svVao), (ours = !1));
      };
      try {
        const end = start + count;
        for (const g of e.groups) {
          const at = Math.min(end, start + g.at);
          (at > cursor && (give(), (last = oOrig(at - cursor, cursor)), draw.vanRuns++),
            (ours = !0),
            gpuRun(g.base, g.n, svUnit),
            (cursor = at));
        }
        cursor < end && (give(), (last = oOrig(end - cursor, cursor)), draw.vanRuns++);
      } finally {
        give();
      }
      return last;
    },
    census = (pl) => {
      mem();
      const objs = P(pl + PL.objects),
        n = arrN(objs),
        c = {},
        inc = (k, v = 1) => {
          c[k] = (c[k] ?? 0) + v;
        };
      for (let i = 0; i < n; i++) {
        const o = arrAt(objs, i);
        if ((inc("total"), R8(o + 1260))) {
          inc("trigger");
          continue;
        }
        if (R8(o + OBJ.isHide)) {
          inc("hide");
          continue;
        }
        RI16(o + 1176) > 0 && inc("hasGroups");
        const t = RI32(o + 928);
        (inc("type" + t),
          (RI16(o + 1016) !== -1 || RI16(o + 1018) !== -1) && inc("enterExitType"),
          R8(o + 894) && inc("customChild"),
          P(o + 896) && (inc("colorSprite"), R8(o + 892) !== R8(o + 893) && inc("detailBlendDiff")),
          P(o + 752) && inc("glow"),
          R8(o + 1080) && inc("invisBlock"),
          R8(o + 976) && !R8(o + 977) && inc("audioScale"),
          R8(o + 895) && inc("animChild"),
          (R8(o + 816) || P(o + 776)) && inc("particles"),
          R8(o + 1081) && inc("customGlow"),
          R8(o + 1040) && inc("noEffects3F8"),
          R8(o + 1353) && inc("ui"),
          R8(o + 645) && inc("objBlack"),
          R8(o + 644) && inc("colorSpriteBlack"),
          R8(o + 1083) && inc("cantColorGlow"),
          RI32(o + 1328) <= 0 && inc("noMainKey"));
      }
      return c;
    },
    probe = () => {
      mem();
      const pl = st.pl;
      if (!pl) return { error: "not in a level" };
      const objs = P(pl + PL.objects),
        n = arrN(objs),
        dist = (add, max = 4e5) => {
          const m = new Map();
          for (let i = 0; i < n && i < max; i++) {
            const v = add(arrAt(objs, i));
            m.set(v, (m.get(v) ?? 0) + 1);
          }
          return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
        },
        vec = (a) => ({ begin: P(a), end: P(a + 8), cap: P(a + 16) }),
        sections = vec(pl + PL.sections),
        sizes = vec(pl + PL.sectionSizes),
        active = vec(pl + PL.activeObjects),
        secEach = [],
        secN = (sections.end - sections.begin) / 8;
      for (let s = 0; s < Math.min(secN, 5); s++) {
        const col = P(sections.begin + s * 8);
        let count = 0,
          rows = 0;
        if (col) {
          const cb = P(col);
          rows = (P(col + 8) - cb) / 8;
          for (let r = 0; r < Math.min(rows, 200); r++) {
            const v = P(cb + r * 8);
            v && (count += (P(v + 8) - P(v)) / 8);
          }
        }
        secEach.push({ rows, count });
      }
      const sizeInts = [];
      if (sizes.begin && sizes.end > sizes.begin) {
        const cnt = Math.min((sizes.end - sizes.begin) / 8, 5);
        for (let s = 0; s < cnt; s++) {
          const v = P(sizes.begin + s * 8);
          sizeInts.push(v ? { ints: (P(v + 8) - P(v)) / 4, first: RI32(v) } : null);
        }
      }
      let quadSample = null,
        colorSpriteSample = null;
      for (let i = 0; i < n && (!quadSample || !colorSpriteSample); i++) {
        const o = arrAt(objs, i);
        if (
          (P(o + OBJ.colorSprite) &&
            (colorSpriteSample ||
              (colorSpriteSample = {
                ptr: P(o + OBJ.colorSprite),
                bytes: Array.from(u8.subarray(P(o + OBJ.colorSprite), P(o + OBJ.colorSprite) + 64), (x) =>
                  x.toString(16).padStart(2, "0"),
                ).join(""),
              })),
          !quadSample)
        ) {
          const q = o + OBJ.quad;
          quadSample = {
            obj: o,
            atlasIndex: RI32(o + OBJ.atlasIndex),
            verts: [0, 1, 2, 3].map((v) => [+RF32(q + v * 24).toFixed(2), +RF32(q + v * 24 + 4).toFixed(2)]),
            rgba: [0, 1, 2, 3].map((v) => R32(q + v * 24 + 12) >>> 0),
            uv: [0, 1].map((v) => [+RF32(q + v * 24 + 16).toFixed(4), +RF32(q + v * 24 + 20).toFixed(4)]),
          };
        }
      }
      let csCount = 0;
      for (let i = 0; i < n; i++) P(arrAt(objs, i) + OBJ.colorSprite) && csCount++;
      return {
        pl,
        objects: n,
        classType: dist((o) => RI32(o + OBJ.classType)),
        objectType: dist((o) => RI32(o + OBJ.objectType)),
        objectID: {
          min: Math.min(...Array.from({ length: Math.min(n, 3e3) }, (_, i) => RI32(arrAt(objs, i) + OBJ.id))),
          max: Math.max(...Array.from({ length: Math.min(n, 3e3) }, (_, i) => RI32(arrAt(objs, i) + OBJ.id))),
        },
        isTrigger: dist((o) => R8(o + OBJ.isTrigger)),
        isHide: dist((o) => R8(o + OBJ.isHide)),
        isUI: dist((o) => R8(o + OBJ.isUI)),
        enterType: dist((o) => RI16(o + OBJ.enterType)),
        keys: dist((o) => RI32(o + OBJ.mainKey)),
        sections: {
          begin: sections.begin,
          end: sections.end,
          count: (sections.end - sections.begin) / 8,
          firstCounts: secEach,
        },
        sectionSizes: { begin: sizes.begin, end: sizes.end, count: (sizes.end - sizes.begin) / 8, ints: sizeInts },
        activeObjects: {
          ...active,
          count: (active.end - active.begin) / 8,
          activeObjectsCount: RI32(pl + PL.activeCount),
          activeObjectsIndex: RI32(pl + PL.activeIndex),
        },
        cameraLastX: +RF32(pl + PL.cameraLastX).toFixed(1),
        colorSprites: csCount,
        colorSpriteSample,
        quadSample,
        bake: bake
          ? {
              n: bake.n,
              count: bake.count,
              gpu: bake.gpu,
              keys: bake.keys,
              het: bake.hetKeys.length,
              demoted: bake.demoted,
              ms: bake.ms,
            }
          : null,
        own: {
          mirror: own.mirror
            ? { ok: own.mirror.ok, N: own.mirror.N, rows: own.mirror.rows, kept: own.mirror.kept }
            : null,
          owned: bake ? bake.gpuSet.size : 0,
          sweepDemoted: own.sweepDemoted,
          droppedTotal: own.droppedTotal,
          activeRaw: own.activeSamples ? Math.round(own.activeRawSum / own.activeSamples) : 0,
          activeKept: own.activeSamples ? Math.round(own.activeKeptSum / own.activeSamples) : 0,
        },
        checks: {
          classTypeSane: dist((o) => RI32(o + OBJ.classType)).every(([v]) => [0, 1, 2, 4, 5].includes(v)),
          sectionsMatchSizes:
            sizes.end > sizes.begin ? (sizes.end - sizes.begin) / 8 === (sections.end - sections.begin) / 8 : !1,
          quadUvSane: quadSample
            ? quadSample.uv.every(([a, b]) => a >= -0.01 && a <= 1.01 && b >= -0.01 && b <= 1.01)
            : null,
        },
      };
    },
    sigScore = (v) => {
      let n = 0,
        cc = !1;
      for (const [rva, hex] of v.SIG) {
        const at = rva < 0 ? CC - rva : GD + rva;
        let ok = at + hex.length / 2 <= u8.length;
        for (let i = 0; ok && i < hex.length / 2; i++) ok = u8[at + i] === parseInt(hex.substr(i * 2, 2), 16);
        ok && (rva < 0 ? (cc = !0) : n++);
      }
      return [n, cc];
    },
    pickVersion = () => {
      const scores = Object.entries(VERSIONS).map(([k, v]) => [k, ...sigScore(v)]),
        best = scores.reduce((a, b) => (b[1] > a[1] ? b : a), ["", 0, !1]),
        tag = scores.map(([k, n, cc]) => k + " " + n + "/" + (VERSIONS[k].SIG.length - 1) + (cc ? "+cc" : "")).join(", ");
      if (best[1] >= 4 && scores.filter(([, n]) => n === best[1]).length === 1)
        return best[2] ? [best[0], "code " + tag] : [null, `cocos code not found at 0x${CC.toString(16)} (${tag})`];
      let blank = !0;
      for (let i = 0; blank && i < 64; i++) blank = u8[GD + 4096 + i] === 0;
      const hint = VERSIONS[gdver] ? gdver : globalThis.__gdAddr?.size ? "2.2081" : "";
      return blank && hint ? [hint, "hint (code not mapped)"] : [null, "unknown game code (" + tag + ")"];
    },
    install = () => {
      if (((hpBase = exp.c_hp()), (CC = A_(80347136)), mem(), !exp.callfn_at || !hpBase)) {
        log("[bismuth] runtime lacks hook support, staying off");
        return;
      }
      const [vk, why] = pickVersion();
      if (!vk) {
        log(`[bismuth] no address table for this game build, staying off: ${why}`);
        return;
      }
      ((st.ver = vk),
        (ver = VERSIONS[vk]),
        (VA = ver.VA),
        (PL = ver.PL),
        (VT = ver.VT),
        (CC_BATCH_DRAW = ver.CC_BATCH_DRAW),
        (CC_ATLAS_DRAW = ver.CC_ATLAS_DRAW),
        (NC_FROM = GD + VA.destroyPlayer),
        (NC_TO = CC + ver.CC_NOOP),
        log(`[bismuth] game ${vk} (${why})`));
      const miss = [
        ["setupHasCompleted", GD + VA.setupHasCompleted],
        ["preUpdateVisibility", GD + VA.preUpdateVisibility],
        ["updateVisibility", GD + VA.updateVisibility],
        ["drawNumberOfQuads", CC + CC_ATLAS_DRAW],
      ].filter(([, va]) => !slotOf(va));
      if (miss.length) {
        ((ver = null), (st.ver = null), log(`[bismuth] cannot hook ${miss.map(([n]) => n).join(", ")}, staying off`));
        return;
      }
      (gl &&
        gl.canvas &&
        gl.canvas.addEventListener &&
        !lostHooked &&
        ((lostHooked = !0),
        gl.canvas.addEventListener("webglcontextlost", (e) => {
          (e.preventDefault(), fail("ctxloss", CTXLOST));
        })),
        hookMvp());
      let hooks = 0;
      (wrap(
        GD + VA.setupHasCompleted,
        (a, orig) => {
          const r = orig();
          try {
            (mem(),
              (st.pl = Number(a[0]) >>> 0),
              (plVt = RI32(st.pl)),
              (!bake || bake.pl !== st.pl) && bakeLevel(st.pl));
          } catch (e) {
            fail("setupHasCompleted", e);
          }
          return r;
        },
        "PlayLayer::setupHasCompleted",
      ) && hooks++,
        wrap(
          GD + VA.updateVisibility,
          (a, orig) => {
            const t0 = performance.now(),
              pl = Number(a[0]) >>> 0,
              r = orig();
            try {
              (mem(),
                (st.pl = pl),
                (plVt = RI32(pl)),
                st.frame++,
                (hookNs.total += performance.now() - t0),
                hookNs.frames++,
                st.wantCensus && ((st.wantCensus = !1), (st.census = census(pl))));
            } catch (e) {
              fail("updateVisibility", e);
            }
            return r;
          },
          "PlayLayer::updateVisibility",
        ) && hooks++,
        wrap(
          GD + VA.preUpdateVisibility,
          (a, orig) => {
            const t0 = performance.now(),
              pl = Number(a[0]) >>> 0;
            let didSwap = !1;
            try {
              if (pl && (mem(), plVt && RI32(pl) === plVt)) {
                st.pl = pl;
                const flip = RF32(pl + PL.flipProgress),
                  flipping = !(flip === 0 || flip === 1);
                if (flipping && st.ownOn && !own.flipHold) {
                  own.flipHold = !0;
                  try {
                    setOwnership(!1);
                  } catch (e) {
                    fail("flipOff", e);
                  }
                } else if (!flipping && own.flipHold) {
                  own.flipHold = !1;
                  try {
                    setOwnership(!0);
                  } catch (e) {
                    fail("flipOn", e);
                  }
                }
                if (frz.on) {
                  const pp = P(pl + PL.player1);
                  if (pp) {
                    for (const o of ver.PLAYER.pos)
                      (dv.setFloat32(pp + o, frz.x, !0), frz.y !== null && dv.setFloat32(pp + o + 4, frz.y, !0));
                    (dv.setFloat64(pp + ver.PLAYER.real, frz.x, !0),
                      frz.y !== null && dv.setFloat64(pp + ver.PLAYER.real + 8, frz.y, !0));
                  }
                  frz.camX !== null &&
                    (dv.setFloat32(pl + PL.cameraLastX, frz.camX, !0),
                    dv.setFloat32(pl + PL.cameraLastY, frz.camY, !0));
                }
                zoomV !== null && dv.setFloat32(pl + PL.zoom, zoomV, !0);
                const n = arrN(P(pl + PL.objects));
                ((!bake || bake.pl !== pl || bake.n !== n) && bakeLevel(pl),
                  st.on &&
                    st.ownOn &&
                    !st.err &&
                    bake.pl === pl &&
                    bake.gpuList.length > 0 &&
                    (!bake.captured && st.frame > bake.frame0 + 1
                      ? captureAndDeactivate(pl)
                      : bake.captured && bake.pending > 0 && (st.frame & 63) === 0 && adoptPlaced(pl),
                    bake.captured &&
                      ((own.mirrorDirty || !own.mirror || own.mirror.pl !== pl) && buildMirror(pl),
                      own.mirror &&
                        own.mirror.ok &&
                        (P(pl + PL.sections + 8) - P(pl + PL.sections)) / 8 !== own.mirror.N &&
                        buildMirror(pl),
                      own.mirror && own.mirror.ok && (swapIn(pl), (didSwap = !0)))));
              }
            } catch (e) {
              fail("preVis.pre", e);
            }
            let r;
            if (own.swapped)
              try {
                r = orig();
              } finally {
                try {
                  swapOut(pl);
                } catch (e) {
                  fail("swapOut", e);
                }
              }
            else r = orig();
            evt.preVis++;
            try {
              (pl &&
                frz.on &&
                frz.camX !== null &&
                (dv.setFloat32(pl + PL.cameraLastX, frz.camX, !0), dv.setFloat32(pl + PL.cameraLastY, frz.camY, !0)),
                pl &&
                  st.on &&
                  st.ownOn &&
                  !st.err &&
                  bake &&
                  bake.pl === pl &&
                  didSwap &&
                  (compactActive(pl), sweep(), (evt.preVis & 255) === 0 && validateMirror(pl)));
            } catch (e) {
              fail("preVis.post", e);
            }
            return ((hookNs.total += performance.now() - t0), r);
          },
          "GJBaseGameLayer::preUpdateVisibility",
        ) && hooks++,
        wrap(
          CC + CC_BATCH_DRAW,
          (a, orig) => {
            const t0 = performance.now();
            if (!glInfo && gl && bake)
              try {
                const prog = gl.getParameter(gl.CURRENT_PROGRAM),
                  nu = prog ? gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) : -1,
                  us = [];
                for (let i = 0; i < nu; i++) {
                  const u = gl.getActiveUniform(prog, i);
                  us.push(u.name);
                }
                const na = prog ? gl.getProgramParameter(prog, gl.ACTIVE_ATTRIBUTES) : -1,
                  at = [];
                for (let i = 0; i < na; i++) {
                  const x = gl.getActiveAttrib(prog, i);
                  at.push(x.name);
                }
                glInfo = {
                  uniforms: us,
                  attribs: at,
                  vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING),
                  maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE),
                };
              } catch (e) {
                glInfo = { err: String((e && e.message) || e) };
              }
            const r = orig();
            return (evt.batchDraws++, (hookNs.total += performance.now() - t0), r);
          },
          "CCSpriteBatchNode::draw",
        ) && hooks++,
        wrap(
          CC + CC_ATLAS_DRAW,
          (a, orig) => {
            evt.atlasDraws++;
            const count = Number(a[1]),
              start = Number(a[2]);
            if (
              ((draw.args ??= []).push([count, start]),
              draw.args.length > 12 && draw.args.shift(),
              gl && gl.isContextLost())
            )
              return (fail("ctxloss", CTXLOST), orig());
            if (!st.on || st.err || !st.ownOn || !draw.on || !bake || !bake.captured || bake.pl !== st.pl || !count)
              return orig();
            try {
              return drawAtlas(Number(a[0]) >>> 0, count, start, orig);
            } catch (e) {
              return (fail("atlasDraw", e), orig());
            }
          },
          "CCTextureAtlas::drawNumberOfQuads",
        ) && hooks++,
        wrap(
          GD + VA.resetLevel,
          (a, orig) => {
            const r = orig();
            evt.resets++;
            try {
              reDeactivate(Number(a[0]) >>> 0);
            } catch (e) {
              fail("resetLevel", e);
            }
            return r;
          },
          "PlayLayer::resetLevel",
        ) && hooks++,
        wrap(
          GD + VA.loadFromCheckpoint,
          (a, orig) => {
            const r = orig();
            evt.loads++;
            try {
              reDeactivate(Number(a[0]) >>> 0);
            } catch (e) {
              fail("loadFromCheckpoint", e);
            }
            return r;
          },
          "PlayLayer::loadFromCheckpoint",
        ) && hooks++,
        wrap(
          GD + VA.createCheckpoint,
          (a, orig) => {
            const r = orig();
            return (evt.checkpoints++, r);
          },
          "PlayLayer::createCheckpoint",
        ) && hooks++,
        (st.hooks = hooks),
        log(`[bismuth] ${hooks} hooks ready (cocos at 0x${CC.toString(16)})`));
    },
    noclip = (on) => {
      if ((mem(), on)) {
        if (st.noclipRec) return "already on";
        const rec = newRec(2, NC_FROM, NC_TO),
          slot = slotOf(NC_FROM);
        if (slot) ((st.noclipPrev = getHP(slot)), setHP(slot, rec), (st.noclipJit = 0));
        else if (exp.c_jitset && exp.c_jitset(NC_FROM, rec)) st.noclipJit = 1;
        else return "no slot";
        return ((st.noclipRec = rec), "noclip on");
      }
      return st.noclipRec
        ? (st.noclipJit ? exp.c_jitset(NC_FROM, 0) : setHP(slotOf(NC_FROM), st.noclipPrev),
          (st.noclipRec = 0),
          "noclip off")
        : "already off";
    },
    ownStats = () => ({
      on: st.ownOn,
      owned: bake ? bake.gpuSet.size : 0,
      ownedAtBake: bake ? bake.gpu : 0,
      pending: bake ? bake.pending : 0,
      adopted: own.adopted,
      lastRaw: own.lastRaw,
      lastKept: own.lastKept,
      activeRaw: own.activeSamples ? Math.round(own.activeRawSum / own.activeSamples) : 0,
      activeKept: own.activeSamples ? Math.round(own.activeKeptSum / own.activeSamples) : 0,
      activeSamples: own.activeSamples,
      droppedTotal: own.droppedTotal,
      sweep: {
        pos: own.sweepPos,
        checked: own.sweepChecked,
        demoted: own.sweepDemoted,
        skip: own.sweepSkip,
        passes: own.sweepPasses,
        ms: own.sweepMs,
        words: Array.from(own.sweepWord),
      },
      mirror: own.mirror
        ? {
            ok: own.mirror.ok,
            N: own.mirror.N,
            rows: own.mirror.rows,
            kept: own.mirror.kept,
            builds: own.mirrorBuilds,
            ms: own.mirrorMs,
            validFails: own.validFails,
          }
        : null,
      deact: { ms: own.deactivateMs, wasActive: bake ? bake.act : 0, visFixes: own.visFixes },
      rebakes: own.rebakes,
      flipHold: own.flipHold ? 1 : 0,
    }),
    stats = () => ({
      on: st.on && !st.err,
      ver: st.ver,
      hooks: st.hooks,
      frames: st.frame,
      cam: st.pl ? [+RF32(st.pl + PL.cameraLastX).toFixed(1), +RF32(st.pl + PL.cameraLastY).toFixed(1)] : null,
      owned: bake ? bake.gpuSet.size : 0,
      drawn: draw.inst,
      demoted: bake ? bake.demoted : 0,
      activeRaw: own.activeSamples ? Math.round(own.activeRawSum / own.activeSamples) : 0,
      activeKept: own.activeSamples ? Math.round(own.activeKeptSum / own.activeSamples) : 0,
      sweepDemoted: own.sweepDemoted,
      droppedTotal: own.droppedTotal,
      draw: {
        on: draw.on && st.ownOn,
        ok: draw.ok,
        err: draw.err,
        canary: draw.canary,
        inst: draw.inst,
        gpuRuns: draw.gpuRuns,
        vanRuns: draw.vanRuns,
        uploads: draw.uploads,
        keys: draw.keys,
        frames: draw.frames,
        args: draw.args ?? null,
        probeData: draw.probeData ?? null,
        probeRuns: draw.probeRuns ?? null,
        uploadInfo: draw.uploadInfo ?? null,
      },
      events: { ...evt },
      hookMs: hookNs.frames ? +(hookNs.total / hookNs.frames).toFixed(3) : 0,
    }),
    quadsDump = () => {
      mem();
      const pl = st.pl;
      if (!pl || !bake) return "not in a level / no bake";
      const out = {
          frame: st.frame,
          atlasDraws: evt.atlasDraws,
          draw: { ...draw, runs: null, shim: null, geoF32: null, colU8: null },
        },
        objs = P(pl + PL.objects),
        n = arrN(objs),
        bnCC = P(pl + PL.batchNodes),
        bnN = arrN(bnCC),
        atlasToNode = new Map();
      let kidsTotal = 0;
      for (let i = 0; i < bnN; i++) {
        const nd = arrAt(bnCC, i);
        if (!nd) continue;
        const at = P(nd + 328);
        !at ||
          atlasToNode.has(at) ||
          atlasToNode.set(at, { node: nd, atlas: at, src: R32(nd + 336), dst: R32(nd + 340), kids: arrN(P(nd + 208)) });
      }
      for (const r of atlasToNode.values()) kidsTotal += r.kids;
      out.batchNodes = {
        ccArray: bnCC,
        entries: bnN,
        uniqueAtlases: atlasToNode.size,
        kidsTotal,
        sample: [...atlasToNode.values()].slice(0, 5),
      };
      const span = (q) => {
          let minx = 1e30,
            maxx = -1e30,
            miny = 1e30,
            maxy = -1e30,
            z = 0;
          for (let v = 0; v < 4; v++) {
            const x = RF32(q + v * 24),
              y = RF32(q + v * 24 + 4);
            (x < minx && (minx = x),
              x > maxx && (maxx = x),
              y < miny && (miny = y),
              y > maxy && (maxy = y),
              RF32(q + v * 24 + 8) !== 0 && z++);
          }
          return { w: maxx - minx, h: maxy - miny, z };
        },
        dumpQuad = (q) => ({
          verts: [0, 1, 2, 3].map((v) => [
            Math.round(RF32(q + v * 24) * 100) / 100,
            Math.round(RF32(q + v * 24 + 4) * 100) / 100,
          ]),
          rgba: [R8(q + 12), R8(q + 13), R8(q + 14), R8(q + 15)],
          uv: [0, 1].map((v) => [
            Math.round(RF32(q + v * 24 + 16) * 1e4) / 1e4,
            Math.round(RF32(q + v * 24 + 20) * 1e4) / 1e4,
          ]),
        }),
        list = bake.gpuList,
        c = {
          full: 0,
          point: 0,
          mid: 0,
          colorSprite: 0,
          opGroups: 0,
          noKey: 0,
          objBlack: 0,
          disabled2: 0,
          blendZero: 0,
          fadeObj: 0,
          forceActive: 0,
          grpDisabled: 0,
          inBatchNodes: 0,
          slotMinus1: 0,
        },
        samples = [];
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (!o) continue;
        const q = o + OBJ.quad,
          s = span(q);
        (s.w >= 1 && s.h >= 1 ? c.full++ : s.w < 0.01 && s.h < 0.01 ? c.point++ : c.mid++,
          P(o + OBJ.colorSprite) && c.colorSprite++,
          RI16(o + OBJ.opacityGroupCount) > 0 && c.opGroups++,
          RI32(o + OBJ.mainKey) <= 0 && c.noKey++,
          R8(o + OBJ.isObjectBlack) && c.objBlack++,
          R8(o + OBJ.isDisabled2) && c.disabled2++,
          RI16(o + OBJ.colorType) === 2 && R8(o + OBJ.shouldBlendBase) && c.blendZero++,
          !R8(o + OBJ.ignoreFade) &&
            !(
              R8(o + OBJ.intrinsicDontFade) &&
              (R8(o + OBJ.isSolidColorBlock) === 0 || R8(o + OBJ.baseOrDetailBlending) === 0)
            ) &&
            c.fadeObj++,
          R8(o + OBJ.forceActive) && c.forceActive++,
          R8(o + OBJ.groupDisabled) && c.grpDisabled++,
          RI32(o + OBJ.atlasIndex) === -1 && c.slotMinus1++);
        const nd = P(o + OBJ.batchNode);
        (nd && atlasToNode.has(P(nd + 328)) && c.inBatchNodes++,
          samples.length < 6 &&
            s.w >= 1 &&
            s.h >= 1 &&
            samples.push({
              i,
              obj: o,
              id: RI32(o + OBJ.id),
              node: nd,
              atlasIdx: RI32(o + OBJ.atlasIndex),
              z: RI32(o + OBJ.zOrder),
              arrival: R32(o + OBJ.arrival) >>> 0,
              quad: dumpQuad(q),
              opMod2: +RF32(o + OBJ.opacityMod2).toFixed(3),
              mainKey: RI32(o + OBJ.mainKey),
              ch: RI32(o + OBJ.mainColorID),
            }));
      }
      ((c.owned = bake.gpuSet.size), (out.owned = c), (out.ownedSamples = samples));
      let probe2 = null;
      for (let i = 0; i < n && !probe2; i++) {
        const o = arrAt(objs, i);
        if (!o || !R8(o + OBJ.active)) continue;
        const idx = RI32(o + OBJ.atlasIndex);
        if (idx < 0) continue;
        const s = span(o + OBJ.quad);
        if (s.w < 1 || s.h < 1) continue;
        const nd = P(o + OBJ.batchNode),
          at = nd ? P(nd + 328) : 0;
        !nd || !at || !atlasToNode.has(at) || (probe2 = { obj: o, idx, atlas: at, quad: dumpQuad(o + OBJ.quad) });
      }
      if (probe2) {
        const offs = [];
        for (let off = 8; off <= 96; off += 8) {
          const qp2 = P(probe2.atlas + off);
          if (!qp2 || qp2 < 65536 || qp2 > exp.m.buffer.byteLength) continue;
          let ok = !0;
          for (let w = 0; w < 24 && ok; w++)
            ok = R32(qp2 + 96 * probe2.idx + w * 4) === R32(probe2.obj + OBJ.quad + w * 4);
          ok && offs.push({ off, quadsPtr: qp2 });
        }
        out.atlasProbe = { ...probe2, quadsOffsets: offs };
        const qp = offs.length ? offs[0].quadsPtr : 0;
        if (qp) {
          const slots = [];
          for (const s of samples.slice(0, 4)) {
            if (s.atlasIdx < 0) continue;
            const q = qp + 96 * s.atlasIdx,
              sp = span(q);
            slots.push({
              i: s.i,
              atlasIdx: s.atlasIdx,
              kind: sp.w < 0.01 && sp.h < 0.01 ? "point" : sp.w >= 1 && sp.h >= 1 ? "full" : "mid",
              pos: [Math.round(RF32(q) * 10) / 10, Math.round(RF32(q + 4) * 10) / 10],
              sameAsBaked: (() => {
                for (let w = 0; w < 24; w++) if (R32(q + w * 4) !== R32(s.obj + OBJ.quad + w * 4)) return !1;
                return !0;
              })(),
            });
          }
          out.ownedSlots = slots;
        }
      }
      const vc = { b: P(pl + PL.keyColors), e: P(pl + PL.keyColors + 8) },
        vo = { b: P(pl + PL.keyOpacities), e: P(pl + PL.keyOpacities + 8) },
        next = RI32(pl + PL.nextColorKey),
        colors6 = [];
      for (let k = 1; k <= 6 && k < next; k++) {
        const sz = next > 1 ? (vc.e - vc.b) / next : 0;
        colors6.push([
          R8(vc.b + k * sz),
          R8(vc.b + k * sz + 1),
          R8(vc.b + k * sz + 2),
          +(RF32(vo.b + k * 4) || 0).toFixed(3),
        ]);
      }
      out.keyTable = {
        nextColorKey: next,
        colorsBytes: vc.e - vc.b,
        opacitiesBytes: vo.e - vo.b,
        dict: P(pl + PL.keyDict),
        pulsesRaw: Array.from(u8.subarray(pl + PL.keyPulses, pl + PL.keyPulses + 24), (x) =>
          x.toString(16).padStart(2, "0"),
        ).join(""),
        sample: colors6,
      };
      const rep = samples.find((s) => s.mainKey > 0 && !R8(s.obj + OBJ.isObjectBlack));
      if (rep) {
        const o = rep.obj,
          before = [R8(o + OBJ.groupColor), R8(o + OBJ.groupColor + 1), R8(o + OBJ.groupColor + 2)],
          rax = call(GD + VA.colorForMode, o, rep.ch, 1),
          p = Number(rax),
          after = [R8(o + OBJ.groupColor), R8(o + OBJ.groupColor + 1), R8(o + OBJ.groupColor + 2)],
          atPtr = p > 65536 && p < exp.m.buffer.byteLength ? [R8(p), R8(p + 1), R8(p + 2)] : null,
          as = P(o + OBJ.actionSprite),
          gom = callF(GD + VA.groupOpacityMod, o);
        out.colorCalls = {
          rep: o,
          ch: rep.ch,
          rax: p,
          before,
          after,
          atPtr,
          actionSprite: as,
          actionOpF: as ? +RF32(as + 320).toFixed(2) : null,
          groupOpacityMod: Math.round(gom.f * 1e4) / 1e4,
        };
      }
      if (rep)
        try {
          const o = rep.obj,
            fn = P(P(o) + VT.textureRect),
            r = Number(call(fn, o));
          out.rectCall =
            fn && r > 65536 && r < exp.m.buffer.byteLength
              ? {
                  fn,
                  rect: [
                    +RF32(r).toFixed(1),
                    +RF32(r + 4).toFixed(1),
                    +RF32(r + 8).toFixed(1),
                    +RF32(r + 12).toFixed(1),
                  ],
                }
              : { fn, r };
        } catch (e) {
          out.rectCall = { err: String((e && e.message) || e) };
        }
      return ((out.gl = glInfo), out);
    },
    colorsDump = () => {
      mem();
      const pl = st.pl;
      if (!pl || !bake || !bake.caps) return "not in a level / no capture";
      const caps = bake.caps;
      let cx = RF32(pl + PL.cameraLastX),
        cy = RF32(pl + PL.cameraLastY),
        cw = RF32(pl + PL.cameraWidth),
        chH = RF32(pl + PL.cameraHeight);
      if (RF32(pl + PL.cameraRotX) !== 0) {
        const z = RF32(pl + PL.zoom) || 1,
          px = RF32(pl + PL.rotPadX) / z,
          py = RF32(pl + PL.rotPadY) / z;
        ((cx -= px * 0.5), (cy -= py * 0.5), (cw += px), (chH += py));
      }
      const camR = cx + cw,
        camT = cy + chH,
        rows = [],
        keys = new Map();
      for (let i = 0; i < caps.n; i++) {
        const o = caps.o[i];
        if (!o) continue;
        const slot = caps.slot[i];
        if (slot < 0) continue;
        const r = i * 4,
          rx = caps.rect[r],
          ry = caps.rect[r + 1];
        if (!(rx <= camR && cx <= rx + caps.rect[r + 2] && ry <= camT && cy <= ry + caps.rect[r + 3])) continue;
        const key = caps.key[i];
        let k = null;
        key > 0 && !caps.black[i] && (keys.has(key) || evalKey(keys, key, i), (k = keys.get(key)));
        const qb = i * 96,
          capA = caps.quad[qb + 15],
          a2 = R8(o + OBJ.quad + 15);
        rows.push({
          i,
          id: RI32(o + OBJ.id),
          slot,
          key,
          ch: caps.ch[i],
          cap: [caps.quad[qb + 12], caps.quad[qb + 13], caps.quad[qb + 14], capA],
          live: [R8(o + OBJ.quad + 12), R8(o + OBJ.quad + 13), R8(o + OBJ.quad + 14), R8(o + OBJ.quad + 15)],
          k: k ? [k.r, k.g, k.b, +k.f.toFixed(3)] : null,
          asF: caps.as[i] ? +RF32(caps.as[i] + 320).toFixed(1) : null,
          om2: +RF32(o + OBJ.opacityMod2).toFixed(2),
          dis2: R8(o + OBJ.isDisabled2),
          opGrp: caps.opGroups[i],
          gom: caps.opGroups[i]
            ? (() => {
                try {
                  return +callF(GD + VA.groupOpacityMod, o).f.toFixed(3);
                } catch {
                  return null;
                }
              })()
            : null,
          blend0: RI16(o + OBJ.colorType) === 2 && R8(o + OBJ.shouldBlendBase),
          a2,
          black: caps.black[i],
          rect: [
            +caps.rect[r].toFixed(0),
            +caps.rect[r + 1].toFixed(0),
            +caps.rect[r + 2].toFixed(0),
            +caps.rect[r + 3].toFixed(0),
          ],
          qv: [
            +caps.quad[qb].toFixed(1),
            +caps.quad[qb + 4].toFixed(1),
            +caps.quad[qb + 24].toFixed(1),
            +caps.quad[qb + 28].toFixed(1),
          ],
          lv: [
            +RF32(o + OBJ.quad).toFixed(1),
            +RF32(o + OBJ.quad + 4).toFixed(1),
            +RF32(o + OBJ.quad + 24).toFixed(1),
            +RF32(o + OBJ.quad + 28).toFixed(1),
          ],
          act: R8(o + OBJ.active),
          vis: R8(o + OBJ.visible),
          nd: P(o + OBJ.batchNode) ? 1 : 0,
          ai: RI32(o + OBJ.atlasIndex),
        });
      }
      return {
        frame: st.frame,
        cam: [+cx.toFixed(1), +cy.toFixed(1), +cw.toFixed(1), +chH.toFixed(1)],
        total: rows.length,
        rows,
      };
    },
    wb = (op) => {
      if (op === "stat")
        return {
          ...stats(),
          own: ownStats(),
          bake: bake
            ? {
                n: bake.n,
                count: bake.count,
                gpu: bake.gpu,
                keys: bake.keys,
                hetKeys: bake.hetKeys.length,
                demoted: bake.demoted,
                dynChannels: bake.dynChannels,
                ms: bake.ms,
              }
            : null,
          err: st.err,
        };
      if (op === "probe") return probe();
      if (op === "census") return ((st.wantCensus = !0), "census armed");
      if (op === "censusNow") return census(st.pl);
      if (op === "keys") return bake ? { keys: bake.keys, het: bake.hetKeys, demoted: bake.demoted } : "no bake";
      if (op === "quads") return quadsDump();
      if (op === "colors") return colorsDump();
      if (!ver) return "bismuth is off (no address table for this game build)";
      if (op === "noclip_on") return noclip(!0);
      if (op === "noclip_off") return noclip(!1);
      if (op === "chk")
        return st.pl ? (call(GD + VA.createCheckpoint, st.pl), "checkpoint " + evt.checkpoints) : "no layer";
      if (op === "load") {
        if (!st.pl) return "no layer";
        const before = evt.loads;
        return (call(GD + VA.loadFromCheckpoint, st.pl), "loadFromCheckpoint " + before + "->" + evt.loads);
      }
      if (op === "reset") {
        if (!st.pl) return "no layer";
        const before = evt.resets;
        return (call(GD + VA.resetLevel, st.pl), "resetLevel " + before + "->" + evt.resets);
      }
      if (op === "flip") return st.pl ? (call(GD + VA.toggleFlipped, st.pl, 1, 0), "toggleFlipped") : "no layer";
      if (op.startsWith("zoom"))
        return (
          (zoomV = op.length > 5 ? +op.slice(5) : null),
          zoomV !== null && !isFinite(zoomV) && (zoomV = null),
          zoomV === null ? "zoom vanilla" : "zoom hold " + zoomV
        );
      if (op.startsWith("freeze_on")) {
        const t = op.split(" ");
        return (
          (frz.on = !0),
          (frz.x = +t[1] || 0),
          (frz.y = t.length > 2 && t[2] !== "" ? +t[2] : null),
          (frz.camX = null),
          (frz.camY = null),
          frz.y !== null &&
            t[3] !== "live" &&
            st.pl &&
            (mem(), (frz.camX = RF32(st.pl + PL.cameraLastX)), (frz.camY = RF32(st.pl + PL.cameraLastY))),
          "freeze " +
            frz.x +
            "," +
            frz.y +
            (t[3] === "live"
              ? " live-cam"
              : frz.camX === null
                ? ""
                : " cam " + frz.camX.toFixed(1) + "," + frz.camY.toFixed(1))
        );
      }
      if (op === "freeze_off") return ((frz.on = !1), (frz.camX = null), (frz.camY = null), "freeze off");
      if (op === "rebake")
        return st.pl ? ((clsCache = new Map()), bakeLevel(st.pl), "rebaked " + bake.gpu) : "no level";
      if (op === "own") return ownStats();
      if (op === "own_on") return setOwnership(!0);
      if (op === "own_off") return setOwnership(!1);
      if (op === "xfade")
        return ((xfadeForce = !xfadeForce), (draw.runs = null), "xfade " + (xfadeForce ? "forced 255" : "formula"));
      if (op === "colprobe") {
        if (!bake || !bake.caps || !st.pl) return "no capture";
        mem();
        const pl = st.pl,
          caps = bake.caps;
        let cx = RF32(pl + PL.cameraLastX),
          cy = RF32(pl + PL.cameraLastY);
        const cw = RF32(pl + PL.cameraWidth),
          chH = RF32(pl + PL.cameraHeight),
          camR = cx + cw,
          camT = cy + chH,
          enterX = cx + RF32(pl + PL.halfCameraWidth),
          rows = [];
        for (let i = 0; i < caps.n && rows.length < 160; i++) {
          if (!caps.own[i]) continue;
          const r = i * 4,
            rx = caps.rect[r],
            ry = caps.rect[r + 1];
          if (!(rx <= camR && cx <= rx + caps.rect[r + 2] && ry <= camT && cy <= ry + caps.rect[r + 3])) continue;
          const o = caps.o[i];
          let cf = null;
          try {
            const p = Number(call(GD + VA.colorForMode, o, caps.ch[i], 1));
            p > 65536 && p < exp.m.buffer.byteLength && (cf = [R8(p), R8(p + 1), R8(p + 2)]);
          } catch {}
          const as = caps.as[i],
            m = caps.margin[i],
            num = caps.realX[i] > enterX ? camR - (caps.realX[i] - m) : caps.realX[i] + m - cx,
            B = caps.fadeOn[i] ? (num <= 0 ? 0 : num >= 70 ? 255 : ((num * 255) / 70) | 0) : 255;
          let tf = null;
          try {
            const kb = P(pl + PL.keyOpacities),
              ke = P(pl + PL.keyOpacities + 8);
            kb && ke - kb > 4 * caps.key[i] && (tf = +RF32(kb + 4 * caps.key[i]).toFixed(4));
          } catch {}
          rows.push([
            i,
            RI32(o + OBJ.id),
            caps.key[i],
            caps.ch[i],
            caps.black[i],
            caps.opGroups[i],
            caps.fadeOn[i],
            as ? +RF32(as + 320).toFixed(1) : -1,
            tf,
            +caps.realX[i].toFixed(1),
            B,
            +caps.mod2[i].toFixed(4),
            caps.dis2[i],
            caps.quad[i * 96 + 12],
            caps.quad[i * 96 + 13],
            caps.quad[i * 96 + 14],
            caps.quad[i * 96 + 15],
            R8(o + OBJ.quad + 12),
            R8(o + OBJ.quad + 13),
            R8(o + OBJ.quad + 14),
            R8(o + OBJ.quad + 15),
            cf ? cf.join(",") : null,
          ]);
        }
        return JSON.stringify({
          frame: st.frame,
          ownOn: st.ownOn,
          cam: [+cx.toFixed(1), +cy.toFixed(1), +camR.toFixed(1), +camT.toFixed(1)],
          xfade: xfadeForce ? 1 : 0,
          n: rows.length,
          rows,
        });
      }
      if (op === "fadeprobe") {
        if (!bake || !bake.caps || !st.pl) return "no capture";
        mem();
        const pl = st.pl,
          caps = bake.caps,
          cx = RF32(pl + PL.cameraLastX),
          cw = RF32(pl + PL.cameraWidth),
          halfW = RF32(pl + PL.halfCameraWidth),
          camR = cx + cw,
          enterX = cx + halfW,
          rows = [];
        for (let i = 0; i < caps.n && rows.length < 250; i++) {
          if (!caps.fadeOn[i] || !caps.own[i]) continue;
          const o = caps.o[i],
            rx = caps.realX[i],
            num = rx > enterX ? camR - (rx - caps.margin[i]) : rx + caps.margin[i] - cx,
            B = num <= 0 ? 0 : num >= 70 ? 255 : ((num * 255) / 70) | 0;
          rows.push([
            i,
            RI32(o + OBJ.id),
            +rx.toFixed(1),
            +caps.realY[i].toFixed(1),
            +caps.margin[i].toFixed(1),
            +num.toFixed(1),
            B,
            caps.key[i],
            caps.black[i],
            R8(o + OBJ.quad + 12),
            R8(o + OBJ.quad + 13),
            R8(o + OBJ.quad + 14),
            R8(o + OBJ.quad + 15),
            caps.quad[i * 96 + 15],
            +caps.rect[i * 4].toFixed(1),
          ]);
        }
        return JSON.stringify({
          frame: st.frame,
          cx: +cx.toFixed(1),
          cw: +cw.toFixed(1),
          halfW: +halfW.toFixed(1),
          enterX: +enterX.toFixed(1),
          ownOn: st.ownOn,
          xfade: xfadeForce ? 1 : 0,
          n: rows.length,
          rows,
        });
      }
      if (op === "draw_on") return ((draw.on = !0), "draw on");
      if (op === "draw_off") return ((draw.on = !1), (draw.runs = null), "draw off");
      if (op === "canary_on") return ((draw.canary = 1), (draw.uniFrame = -1), "canary on (1px offset)");
      if (op === "canary_off") return ((draw.canary = 0), (draw.uniFrame = -1), "canary off");
      if (op === "colfreeze_on") return ((draw.colFreeze = 1), draw.keyCache.clear(), "color cache frozen");
      if (op === "colfreeze_off") return ((draw.colFreeze = 0), draw.keyCache.clear(), "color cache live");
      if (op.startsWith("canary_px"))
        return ((draw.canary = +op.split(" ")[1] || 0), (draw.uniFrame = -1), "canary " + draw.canary + "px");
      if (op === "probe_on")
        return ((draw.probe = 1), (draw.probeDone = 0), (draw.probeData = null), (draw.probeRuns = []), "probe armed");
      if (op === "probe_off") return ((draw.probe = 0), "probe off");
      if (op.startsWith("texmode")) return ((draw.texMode = +op.split(" ")[1] || 0), "texmode " + draw.texMode);
      if (op === "drawdump") {
        const n = draw.inst,
          geo = draw.geoF32,
          col = draw.colU8,
          rows = [];
        for (let id = 0; id < n; id++) {
          const f = id * 12,
            c = id * 4,
            du = Math.abs(geo[f + 8]) + Math.abs(geo[f + 10]),
            dv2 = Math.abs(geo[f + 9]) + Math.abs(geo[f + 11]);
          rows.push([
            id,
            +geo[f].toFixed(1),
            +geo[f + 1].toFixed(1),
            +geo[f + 2].toFixed(3),
            +geo[f + 3].toFixed(3),
            +du.toFixed(3),
            +dv2.toFixed(3),
            col[c],
            col[c + 1],
            col[c + 2],
            col[c + 3],
          ]);
        }
        return JSON.stringify({ inst: n, frame: st.frame, rows });
      }
      if (op === "geocheck") {
        if (!draw.ok) return "draw not init: " + draw.err;
        const out = {},
          drain = () => {
            const es = [];
            for (;;) {
              const e = gl.getError();
              if (!e || es.length >= 8) break;
              es.push(e);
            }
            return es;
          };
        out.pre = drain();
        const svUnit = gl.getParameter(gl.ACTIVE_TEXTURE),
          svFbo = gl.getParameter(gl.FRAMEBUFFER_BINDING),
          row = draw.geoF32.subarray(0, 512);
        let e1 = 0;
        try {
          (gl.activeTexture(gl.TEXTURE1),
            gl.bindTexture(gl.TEXTURE_2D, draw.geoTex),
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, draw.geoW, 1, gl.RGBA, gl.FLOAT, row, 0),
            (e1 = gl.getError()));
        } catch (e) {
          out.throw1 = String((e && e.message) || e);
        }
        ((out.e1 = e1),
          (out.cpu = [
            +draw.geoF32[0].toFixed(2),
            +draw.geoF32[1].toFixed(2),
            +draw.geoF32[2].toFixed(4),
            +draw.geoF32[3].toFixed(4),
          ]));
        try {
          const src = new Uint8Array(draw.geoF32.buffer, 0, 64),
            tex = gl.createTexture();
          (gl.bindTexture(gl.TEXTURE_2D, tex),
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST),
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST),
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, src));
          const fbo = gl.createFramebuffer();
          (gl.bindFramebuffer(gl.FRAMEBUFFER, fbo),
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0));
          const stq = gl.checkFramebufferStatus(gl.FRAMEBUFFER),
            buf2 = new Uint8Array(64);
          (stq === gl.FRAMEBUFFER_COMPLETE && gl.readPixels(0, 0, 16, 1, gl.RGBA, gl.UNSIGNED_BYTE, buf2),
            gl.bindFramebuffer(gl.FRAMEBUFFER, svFbo),
            gl.deleteFramebuffer(fbo),
            gl.deleteTexture(tex));
          let same = stq === gl.FRAMEBUFFER_COMPLETE;
          for (let i = 0; i < 64; i++) buf2[i] !== src[i] && (same = !1);
          ((out.gpuBytes = Array.from(buf2.subarray(0, 16))),
            (out.expectBytes = Array.from(src.subarray(0, 16))),
            (out.same = same),
            (out.st = stq),
            (out.e2 = gl.getError()));
        } catch (e) {
          out.throw2 = String((e && e.message) || e);
        }
        return (gl.activeTexture(svUnit), JSON.stringify(out));
      }
      if (op === "drawcheck") {
        if (!draw.ok) return "draw not init: " + draw.err;
        const out = {},
          drain = () => {
            const es = [];
            for (;;) {
              const e = gl.getError();
              if (!e) break;
              es.length < 8 && es.push(e);
            }
            return es;
          };
        out.pre = drain();
        const svProg = gl.getParameter(gl.CURRENT_PROGRAM),
          svVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING),
          svUnit = gl.getParameter(gl.ACTIVE_TEXTURE);
        try {
          (gl.useProgram(draw.prog),
            gl.uniformMatrix4fv(
              draw.loc.mvp,
              !1,
              mvpMat || new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
            ),
            gl.uniform1i(draw.loc.base, 0),
            gl.uniform2f(draw.loc.vp, 1920, 1080),
            gl.uniform2f(draw.loc.nudge, 0, 0),
            (out.uniforms = drain()),
            gl.activeTexture(gl.TEXTURE0),
            gl.bindTexture(gl.TEXTURE_2D, draw.geoTex),
            (out.u0 = { err: drain() }),
            gl.activeTexture(gl.TEXTURE1),
            gl.bindTexture(gl.TEXTURE_2D, draw.geoTex),
            (out.u1 = { err: drain() }),
            gl.activeTexture(gl.TEXTURE2),
            gl.bindTexture(gl.TEXTURE_2D, draw.colTex),
            (out.u2 = { err: drain() }),
            gl.bindVertexArray(draw.vao),
            (out.attrib0 = {
              enabled: gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_ENABLED),
              buf: gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)?.name ?? 0,
              size: gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_SIZE),
              err: drain(),
            }),
            (out.elem = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING)?.name ?? 0),
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1),
            (out.drawArrays = drain()),
            gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, 1),
            (out.drawElements = drain()));
        } finally {
          (gl.useProgram(svProg), gl.bindVertexArray(svVao), gl.activeTexture(svUnit));
        }
        try {
          const drain2 = () => {
              const es = [];
              for (;;) {
                const e = gl.getError();
                if (!e) break;
                es.length < 8 && es.push(e);
              }
              return es;
            },
            cn = (o) => (o ? (o.constructor && o.constructor.name) || "obj" : "null");
          ((out.glType = cn(gl)),
            (out.vaoObj = cn(draw.vao)),
            (out.progObj = cn(draw.prog)),
            (out.texObj = cn(draw.geoTex)),
            (out.vaoBound = cn(gl.getParameter(gl.VERTEX_ARRAY_BINDING))),
            (out.a0 = {
              size: gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_SIZE),
              stride: gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_STRIDE),
              buf: cn(gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)),
            }));
          const sh = (t, s) => {
              const c = gl.createShader(t);
              return (gl.shaderSource(c, s), gl.compileShader(c), c);
            },
            vs = sh(
              gl.VERTEX_SHADER,
              `#version 300 es
void main(){ gl_Position = vec4(float(gl_InstanceID) * 0.1 - 0.5, 0.0, 0.0, 1.0); }`,
            ),
            fs2 = sh(
              gl.FRAGMENT_SHADER,
              `#version 300 es
precision mediump float; out vec4 o; void main(){ o = vec4(1.0, 0.0, 0.0, 1.0); }`,
            ),
            pr = gl.createProgram();
          (gl.attachShader(pr, vs),
            gl.attachShader(pr, fs2),
            gl.linkProgram(pr),
            (out.freshLink = gl.getProgramParameter(pr, gl.LINK_STATUS)),
            gl.useProgram(pr),
            gl.disable(gl.BLEND),
            (out.freshDrawArrays = gl.getError()),
            gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, 1),
            (out.freshArrays = drain2()),
            gl.drawElementsInstanced(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0, 1),
            (out.freshElements = drain2()),
            gl.enable(gl.BLEND));
        } catch (e) {
          out.freshErr = String((e && e.message) || e);
        }
        return JSON.stringify(out);
      }
      if (op === "runs")
        return draw.runs
          ? {
              frame: draw.runs.frame,
              atlases: draw.runs.byAtlas.size,
              groups: [...draw.runs.byAtlas.values()].reduce((a, e) => a + e.groups.length, 0),
              inst: draw.inst,
            }
          : "no runs";
      if (op === "why") {
        mem();
        const pl = st.pl;
        if (!pl) return "not in a level";
        const objs = P(pl + PL.objects),
          n = arrN(objs),
          dyn = bake ? bake.dyn : { enterDyn: new Uint8Array(101), exitDyn: new Uint8Array(101) },
          out = [];
        for (let i = 0; i < n && out.length < 8; i++) {
          const o = arrAt(objs, i),
            f = {
              id: RI32(o + OBJ.id),
              type: RI32(o + OBJ.objectType),
              classType: RI32(o + OBJ.classType),
              isTrigger: R8(o + OBJ.isTrigger),
              hide: R8(o + OBJ.isHide),
              dontDraw: R8(o + OBJ.dontDraw),
              cornerWarp: R8(o + OBJ.cornerWarp),
              syncAnim: R8(o + OBJ.syncAnim),
              animChild: R8(o + OBJ.animChild),
              hasParticles: R8(o + OBJ.hasParticles),
              particle: P(o + OBJ.particle),
              label: P(o + OBJ.objectLabel),
              parentMode: RI32(o + OBJ.parentMode),
              isUI: R8(o + OBJ.isUI),
              enter: RI16(o + OBJ.enterType),
              exit: RI16(o + OBJ.exitType),
              chan: RI16(o + OBJ.enterChannel),
              atlas: RI32(o + OBJ.atlasIndex),
            };
          let why = "gpu";
          (f.hide
            ? (why = "hide")
            : f.dontDraw
              ? (why = "dontDraw")
              : RI32(o + OBJ.id) === 2016
                ? (why = "id2016")
                : R8(o + OBJ.isStartPos)
                  ? (why = "startPos")
                  : f.isTrigger
                    ? (why = "trigger")
                    : f.classType === 1 && !VANILLA_TYPES.has(f.type)
                      ? (why = "triggerFallback")
                      : f.cornerWarp
                        ? (why = "cornerWarp")
                        : TEXT_IDS.has(f.id)
                          ? (why = "text")
                          : f.isUI || f.parentMode === 4
                            ? (why = "ui")
                            : VANILLA_TYPES.has(f.type)
                              ? (why = "vanillaType")
                              : f.syncAnim || f.classType === 2 || f.animChild || f.hasParticles || f.particle
                                ? (why = f.syncAnim
                                    ? "syncAnim"
                                    : f.classType === 2
                                      ? "class2"
                                      : f.animChild
                                        ? "animChild"
                                        : f.hasParticles
                                          ? "hasParticles"
                                          : "particlePtr")
                                : f.enter !== -1 || f.exit !== -1
                                  ? (why = "enterExit")
                                  : f.chan >= 0 &&
                                    f.chan <= 100 &&
                                    (dyn.enterDyn[f.chan] || dyn.exitDyn[f.chan]) &&
                                    (why = "dynChan"),
            out.push({ i, why, ...f }));
        }
        const tally = {};
        for (let i = 0; i < n; i++) {
          const o = arrAt(objs, i);
          let why = "gpu";
          (R8(o + OBJ.isHide) || R8(o + OBJ.dontDraw) || R8(o + OBJ.isStartPos) || R8(o + OBJ.isTrigger)
            ? (why = "none")
            : R8(o + OBJ.cornerWarp)
              ? (why = "cornerWarp")
              : TEXT_IDS.has(RI32(o + OBJ.id))
                ? (why = "text")
                : R8(o + OBJ.isUI) || R8(o + OBJ.parentMode) === 4
                  ? (why = "ui")
                  : VANILLA_TYPES.has(RI32(o + OBJ.objectType))
                    ? (why = "vanillaType")
                    : o === P(pl + PL.endPortal) || RI32(o + OBJ.id) === 143
                      ? (why = "endPortal/143")
                      : R8(o + OBJ.syncAnim) ||
                          RI32(o + OBJ.classType) === 2 ||
                          R8(o + OBJ.animChild) ||
                          R8(o + OBJ.hasParticles) ||
                          P(o + OBJ.particle)
                        ? (why = "anim/particles")
                        : (RI16(o + OBJ.enterType) !== -1 || RI16(o + OBJ.exitType) !== -1) && (why = "enterExit"),
            (tally[why] = (tally[why] ?? 0) + 1));
        }
        const dynList = [],
          chanDist = {};
        for (let i = 0; i < n; i++) {
          const o = arrAt(objs, i),
            ch = RI16(o + OBJ.enterChannel);
          ((chanDist[ch] = (chanDist[ch] ?? 0) + 1),
            R8(o + OBJ.isTrigger) &&
              ENTER_TRIGGER_IDS.has(RI32(o + OBJ.id)) &&
              dynList.push({ id: RI32(o + OBJ.id), ch: RI32(o + 2048), mode: RI32(o + 1856) }));
        }
        return {
          samples: out,
          tally,
          dynList,
          chanDist,
          dynMarks: {
            enter: Array.from(dyn.enterDyn)
              .map((v, i) => (v ? i : -1))
              .filter((v) => v >= 0),
            exit: Array.from(dyn.exitDyn)
              .map((v, i) => (v ? i : -1))
              .filter((v) => v >= 0),
          },
        };
      }
      if (op === "whyhist") {
        mem();
        const pl = st.pl;
        if (!pl) return "not in a level";
        const objs = P(pl + PL.objects),
          n = arrN(objs),
          dyn = scanEnterChannels(objs, n),
          t = {},
          types = {},
          hit = (w, o) => {
            t[w] = (t[w] ?? 0) + 1;
            const k = w + ":" + RI32(o + OBJ.objectType);
            types[k] = (types[k] ?? 0) + 1;
          };
        for (let i = 0; i < n; i++) {
          const o = arrAt(objs, i),
            type = RI32(o + OBJ.objectType);
          if (R8(o + OBJ.isHide)) {
            hit("isHide", o);
            continue;
          }
          if (R8(o + OBJ.dontDraw)) {
            hit("dontDraw", o);
            continue;
          }
          if (o === P(pl + PL.anticheatSpike)) {
            hit("anticheat", o);
            continue;
          }
          if (RI32(o + OBJ.id) === 2016) {
            hit("id2016", o);
            continue;
          }
          if (R8(o + OBJ.isStartPos)) {
            hit("startPos", o);
            continue;
          }
          if (R8(o + OBJ.isTrigger)) {
            hit("isTrigger", o);
            continue;
          }
          if (RI32(o + OBJ.classType) === 1 && !VANILLA_TYPES.has(type)) {
            hit("classTypeFallback", o);
            continue;
          }
          if (R8(o + OBJ.cornerWarp)) {
            hit("cornerWarp", o);
            continue;
          }
          if (TEXT_IDS.has(RI32(o + OBJ.id))) {
            hit("text", o);
            continue;
          }
          if (R8(o + OBJ.isUI) || R8(o + OBJ.parentMode) === 4) {
            hit("ui", o);
            continue;
          }
          if (VANILLA_TYPES.has(type)) {
            hit("vanillaType", o);
            continue;
          }
          if (o === P(pl + PL.endPortal)) {
            hit("endPortal", o);
            continue;
          }
          if (RI32(o + OBJ.id) === 143) {
            hit("id143", o);
            continue;
          }
          if (R8(o + OBJ.syncAnim)) {
            hit("syncAnim", o);
            continue;
          }
          if (RI32(o + OBJ.classType) === 2) {
            hit("class2", o);
            continue;
          }
          if (R8(o + OBJ.animChild)) {
            hit("animChild", o);
            continue;
          }
          if (R8(o + OBJ.hasParticles)) {
            hit("hasParticles", o);
            continue;
          }
          if (P(o + OBJ.particle)) {
            hit("particlePtr", o);
            continue;
          }
          if (P(o + OBJ.colorSprite)) {
            hit("colorSprite", o);
            continue;
          }
          if (P(o + OBJ.glow)) {
            hit("glow", o);
            continue;
          }
          if (R8(o + OBJ.customChild)) {
            hit("customChild", o);
            continue;
          }
          if (
            !R8(o + OBJ.ignoreFade) &&
            !(
              R8(o + OBJ.intrinsicDontFade) &&
              (R8(o + OBJ.isSolidColorBlock) === 0 || R8(o + OBJ.baseOrDetailBlending) === 0)
            )
          ) {
            hit("fadeRule", o);
            continue;
          }
          const e = RI16(o + OBJ.enterType),
            x = RI16(o + OBJ.exitType);
          if (e !== -1 || x !== -1) {
            hit("enterExit", o);
            continue;
          }
          const ch = RI16(o + OBJ.enterChannel);
          if (ch >= 0 && ch <= 100) {
            if (e !== -1) {
              if (dyn.enterDyn[ch]) {
                hit("dynEnter", o);
                continue;
              }
            } else if (x !== -1) {
              if (dyn.exitDyn[ch]) {
                hit("dynExit", o);
                continue;
              }
            } else if (dyn.enterDyn[ch] || dyn.exitDyn[ch]) {
              hit("dynChan", o);
              continue;
            }
          }
          hit("gpu", o);
        }
        return JSON.stringify({
          n,
          tally: t,
          topTypes: Object.entries(types)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 12),
        });
      }
      if (op === "trace") {
        if (st.trace) return { trace: st.trace, updates: evt.updates ?? 0, vis: st.frame };
        const h = wrap(
          GD + VA.update,
          (a, orig) => ((evt.updates = (evt.updates ?? 0) + 1), orig()),
          "GJBaseGameLayer::update",
        );
        return h
          ? ((st.trace = h),
            {
              slots: {
                update: slotOf(GD + VA.update),
                updateVisibility: slotOf(GD + VA.updateVisibility),
                setup: slotOf(GD + VA.setupHasCompleted),
                preVis: slotOf(GD + VA.preUpdateVisibility),
                batch: slotOf(CC + CC_BATCH_DRAW),
              },
              recs: {
                updateVisibility: R32(getHP(slotOf(GD + VA.updateVisibility))),
                setup: R32(getHP(slotOf(GD + VA.setupHasCompleted))),
                batch: R32(getHP(slotOf(CC + CC_BATCH_DRAW))),
              },
            })
          : "cannot wrap update";
      }
      return "unknown op " + op;
    },
    preEntry = ({ exp: e } = {}) => {
      e && (exp = e);
    },
    onReady = (state) => {
      try {
        (state?.exp && (exp = state.exp), install());
      } catch (e) {
        fail("install", e);
      }
    },
    debug = {
      st,
      gl,
      mem: () => (mem(), { dv, u8, i32, u32, f32 }),
      R8,
      R32,
      RI32,
      RF32,
      RI16,
      P,
      call,
      arrN,
      arrAt,
      wrap,
      slotOf,
      census,
      probe,
      wb,
      noclip,
      stats,
    };
  return ((globalThis.__wb = debug), { onImports, preEntry, onReady, debug, stats, wb });
}
