import { geodeModInfo, geodeModJson } from "./gd-zip.js";
import { MAIN_MODS, geodeProfile, loaderFits } from "./gd-geode.js";
const DEFAULT_API = "https://api.geode-sdk.org",
  SKIP_MS = 3 * 864e5,
  SETTLE_MS = 15e3,
  CHECK_DELAY_MS = 2e4,
  TRIAL_BOOTS = 3,
  MODS_DIR = "C:\\GD\\geode\\mods\\",
  UNZIPPED = "C:\\GD\\geode\\unzipped\\",
  STATE_PATH = "C:\\GD\\geode\\modupdate\\state.json",
  semver = (s) => {
    const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([\w.]+))?/.exec(String(s ?? ""));
    return m ? [+m[1], +m[2], +m[3], m[4] ?? null] : null;
  },
  cmp = (a, b) => {
    for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
    return a[3] === b[3] ? 0 : a[3] === null ? 1 : b[3] === null || a[3] < b[3] ? -1 : 1;
  },
  satisfies = (version, spec) => {
    const m = /^(>=|<=|=|>|<|\^|~)?\s*v?(.+)$/.exec(String(spec ?? "").trim()),
      have = semver(version),
      need = m && semver(m[2]);
    if (!have || !need) return !0;
    const c = cmp(have, need);
    switch (m[1]) {
      case "=":
        return c === 0;
      case "<":
        return c < 0;
      case "<=":
        return c <= 0;
      case ">":
        return c > 0;
      case "^":
        return have[0] === need[0] && c >= 0;
      case "~":
        return have[0] === need[0] && have[1] === need[1] && c >= 0;
      default:
        return c >= 0;
    }
  },
  depsOf = (j) => {
    const d = j?.dependencies,
      out = [];
    if (Array.isArray(d))
      for (const x of d)
        out.push({
          id: x.id,
          version: x.version,
          req: x.importance === void 0 ? x.required !== !1 : x.importance === "required",
        });
    else if (d && typeof d == "object")
      for (const [id, x] of Object.entries(d))
        out.push(
          typeof x == "string"
            ? { id, version: x, req: !0 }
            : { id, version: x.version, req: (x.importance ?? "required") === "required" && x.required !== !1 },
        );
    return out;
  },
  sha256 = async (b) =>
    Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)), (x) => x.toString(16).padStart(2, "0")).join(
      "",
    );
export function createModUpdater({
  fileOverlay,
  overlayKey,
  put,
  del,
  packRead,
  sideIndex,
  log,
  post,
  getBuilder,
  menuReady,
  kitBase,
  catalog,
  api = DEFAULT_API,
  enabled = !0,
  test = "",
  buildWorkers = 1,
  profile = geodeProfile(),
  replaceMisfits = !0,
}) {
  const GD_VERSION = profile.gd,
    LOADER = profile.loader,
    loaderOk = (g) => !!semver(g) && loaderFits(g, profile),
    modsPre = (() => {
      const k = overlayKey(MODS_DIR + "x.geode");
      return k.slice(0, k.length - 7);
    })(),
    base = String(api || DEFAULT_API).replace(/\/+$/, ""),
    forced = api && base !== DEFAULT_API ? new Set(String(test).split(",")) : new Set(),
    modKey = (id) => overlayKey(MODS_DIR + id + ".geode"),
    bakKey = (id) => overlayKey(`C:\\GD\\geode\\modupdate\\${id}.previous.geode`),
    stateKey = overlayKey(STATE_PATH),
    settle = forced.has("fast") ? 1500 : SETTLE_MS,
    checkDelay = forced.has("fast") ? 3e3 : CHECK_DELAY_MS;
  let state = { v: 1, mods: {} },
    on = !!enabled,
    checking = !1,
    settled = !1,
    disposed = !1;
  const slot = (id) => (state.mods[id] ??= {}),
    save = async () => {
      try {
        await put(stateKey, new TextEncoder().encode(JSON.stringify(state)));
      } catch (e) {
        log(`[modupdate] state not saved: ${(e && e.message) || e}`);
      }
    },
    load = () => {
      const b = fileOverlay.get(stateKey);
      if (b)
        try {
          const j = JSON.parse(new TextDecoder().decode(b));
          j?.v === 1 && j.mods && (state = j);
        } catch {}
    },
    readPack = (id) => {
      try {
        return packRead?.(MODS_DIR + id + ".geode") ?? null;
      } catch {
        return null;
      }
    },
    unzippedJson = (id) => {
      const b = fileOverlay.get(overlayKey(`${UNZIPPED}${id}\\mod.json`));
      if (!b) return null;
      try {
        return JSON.parse(new TextDecoder().decode(b));
      } catch {
        return null;
      }
    },
    listInstalled = async () => {
      const ids = new Set([...Object.keys(sideIndex?.mods ?? {}), ...MAIN_MODS]);
      for (const k of fileOverlay.keys()) {
        const r = String(k);
        if (!r.startsWith(modsPre)) continue;
        const m = /^([^/]+)\.geode$/.exec(r.slice(modsPre.length));
        m && ids.add(m[1]);
      }
      const out = new Map();
      for (const id of ids) {
        const own = fileOverlay.get(modKey(id)) ?? null,
          bytes = own ?? readPack(id);
        if (!bytes) continue;
        let info = null,
          json = null;
        try {
          ((info = await geodeModInfo(bytes)), (json = await geodeModJson(bytes)));
        } catch {}
        if (!info?.id || !info.hasDll) continue;
        let version = info.version !== "*" ? info.version : (unzippedJson(id)?.version ?? null);
        if (!version) {
          const k = Object.keys(sideIndex?.mods?.[id] ?? {});
          k.length === 1 && k[0] !== "*" && (version = k[0]);
        }
        out.set(id, {
          id,
          bytes,
          fromPack: !own,
          version,
          name: info.name,
          deps: depsOf(json),
          misfit:
            !!json &&
            ((json.geode != null && !loaderOk(json.geode)) ||
              (typeof json.gd === "object" && json.gd?.win != null && json.gd.win !== "*" && json.gd.win !== GD_VERSION) ||
              (typeof json.gd === "string" && json.gd !== "*" && json.gd !== GD_VERSION)),
          sha: await sha256(bytes),
        });
      }
      return out;
    },
    purge = async (id) => {
      const pre = overlayKey(`${UNZIPPED}${id}\\`);
      for (const k of [...fileOverlay.keys()])
        if (String(k).startsWith(pre)) {
          fileOverlay.delete(k);
          try {
            await del(k);
          } catch {}
        }
      fileOverlay.set(overlayKey(`${UNZIPPED}${id}\\modified-at`), new TextEncoder().encode("0"));
    },
    toast = (text) => {
      try {
        post({ type: "toast", text });
      } catch {}
    },
    revert = async (id, why) => {
      const s = slot(id),
        t = s.trial;
      if (!t) return null;
      let back = null;
      if (
        (t.hadBackup &&
          ((back = fileOverlay.get(bakKey(id)) ?? null),
          back && (fileOverlay.set(modKey(id), back), await put(modKey(id), back))),
        !back)
      ) {
        fileOverlay.delete(modKey(id));
        try {
          await del(modKey(id));
        } catch {}
      }
      if (back) {
        fileOverlay.delete(bakKey(id));
        try {
          await del(bakKey(id));
        } catch {}
      }
      if (
        ((s.skip = { version: t.version, until: Date.now() + SKIP_MS, why: String(why).split(/\n/)[0].slice(0, 200) }),
        (s.version = t.prev),
        (s.sha = back ? await sha256(back) : null),
        delete s.trial,
        (s.purge = !0),
        await save(),
        log(`[modupdate] ${id} ${t.version} rolled back to ${t.prev}: ${why}`),
        toast(`A mod update (${id} ${t.version}) did not work and was rolled back`),
        !back)
      )
        return null;
      const info = await geodeModInfo(back).catch(() => null);
      return { id, version: info?.version ?? t.prev, name: info?.name ?? id, bytes: back };
    },
    beginBoot = async () => {
      load();
      let installed;
      try {
        installed = await listInstalled();
      } catch (e) {
        log(`[modupdate] scan failed: ${(e && e.message) || e}`);
        return;
      }
      for (const [id, cur] of installed) {
        if (MAIN_MODS.has(id)) continue;
        const s = slot(id);
        if (s.sha && s.sha !== cur.sha && !(s.trial && s.trial.sha === cur.sha)) {
          const was = semver(s.version),
            now = semver(cur.version);
          (was && now && cmp(now, was) < 0 ? (s.pin = cur.version) : delete s.pin,
            delete s.trial,
            delete s.skip,
            delete s.purge);
        }
        ((s.sha = cur.sha), (s.version = cur.version ?? s.version));
      }
      for (const [id, s] of Object.entries(state.mods))
        s.trial &&
          (s.trial.failed || s.trial.boots >= TRIAL_BOOTS
            ? await revert(id, s.trial.failed ? s.trial.why : "never settled")
            : s.trial.boots++);
      for (const [id, s] of Object.entries(state.mods)) s.purge && (await purge(id), delete s.purge);
      await save();
    },
    manualInstall = async (id, version, bytes) => {
      const s = slot(id);
      (version ? (s.pin = version) : delete s.pin,
        (s.sha = await sha256(bytes)),
        (s.version = version || s.version),
        delete s.trial,
        delete s.skip,
        (s.purge = !0),
        await save());
    },
    onSide = async (id, version, ok, why) => {
      const s = state.mods[id];
      if (s?.trial) {
        if ((ok && forced.has("loadfail") && ((ok = !1), (why = "forced load failure")), ok)) {
          s.trial.loaded = !0;
          return;
        }
        ((s.trial.failed = !0), (s.trial.why = why), await revert(id, `load failed: ${why}`));
      }
    },
    crashed = async (why) => {
      if (!settled)
        for (const [id, s] of Object.entries(state.mods))
          s.trial &&
            ((s.trial.failed = !0),
            (s.trial.why = "crash"),
            await revert(id, `the game crashed while starting (${why})`));
    },
    confirmTrials = async () => {
      settled = !0;
      let n = 0;
      for (const s of Object.values(state.mods)) s.trial && !s.trial.failed && (delete s.trial, n++);
      n && (await save(), log(`[modupdate] ${n} updated mod(s) loaded fine`));
    },
    netGet = async (url, { relayFirst = !1 } = {}) => {
      const direct = async () => {
          const r = await fetch(url, {
            redirect: "follow",
            cache: "no-store",
            signal: AbortSignal.timeout(relayFirst ? 9e4 : 12e3),
          });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return new Uint8Array(await r.arrayBuffer());
        },
        relay = async () => {
          const r = await globalThis.__gdRelayFetch?.({ method: "GET", url, headers: [] });
          if (!r || r.status !== 200) throw new Error(r ? `relay HTTP ${r.status}` : "no relay answered");
          return new Uint8Array(r.body);
        },
        order = relayFirst || url.startsWith(DEFAULT_API) ? [relay, direct] : [direct, relay];
      let err;
      for (const f of order)
        try {
          return await f();
        } catch (e) {
          err = e;
        }
      throw err;
    },
    netJson = async (url) => JSON.parse(new TextDecoder().decode(await netGet(url))),
    build = async (id, version, bytes) => {
      const b = getBuilder();
      if (!b) throw new Error("no mod builder");
      return (await b.run("readySide", [{ id, version, bytes, kitBase, catalog, workers: buildWorkers }])).source;
    },
    swap = async (cur, version, bytes, newSha) => {
      const s = slot(cur.id),
        now = fileOverlay.get(modKey(cur.id)) ?? readPack(cur.id);
      if (!now || (await sha256(now)) !== cur.sha) throw new Error("the mod changed while the update was prepared");
      const hadBackup = !cur.fromPack;
      (hadBackup && (fileOverlay.set(bakKey(cur.id), cur.bytes), await put(bakKey(cur.id), cur.bytes)),
        (s.trial = { version, prev: cur.version, hadBackup, sha: newSha, boots: 0 }),
        (s.sha = newSha),
        (s.version = version),
        (s.purge = !0),
        delete s.skip,
        await save(),
        fileOverlay.set(modKey(cur.id), bytes),
        await put(modKey(cur.id), bytes));
    },
    check = async () => {
      if (!on || checking || disposed) return 0;
      checking = !0;
      let applied = 0;
      try {
        const installed = await listInstalled(),
          ids = [...installed.values()]
            .filter((m) => !MAIN_MODS.has(m.id) && m.version && semver(m.version))
            .map((m) => m.id);
        if (!ids.length) return 0;
        const updates = [];
        for (let i = 0; i < ids.length; i += 40) {
          const q = `${base}/v1/mods/updates?platform=win&gd=${GD_VERSION}&geode=${LOADER.join(".")}&ids=${ids.slice(i, i + 40).join(";")}`;
          updates.push(...((await netJson(q)).payload?.updates ?? []));
        }
        log(`[modupdate] checked ${ids.length} mods, ${updates.length} listed`);
        for (const u of updates) {
          if (!on || disposed) break;
          const cur = installed.get(u.id),
            s = state.mods[u.id] ?? {},
            have = cur && semver(cur.version),
            want = semver(u.version);
          if (
            !cur ||
            !have ||
            !want ||
            (cmp(want, have) <= 0 && !(replaceMisfits && cur.misfit && cmp(want, have) !== 0)) ||
            s.pin ||
            s.trial ||
            (s.skip && s.skip.version === u.version && s.skip.until > Date.now())
          )
            continue;
          let stage = "fetch";
          try {
            const d = (await netJson(`${base}/v1/mods/${u.id}/versions/${u.version}`)).payload;
            if (!d || (d.gd?.win !== GD_VERSION && d.gd?.win !== "*") || !loaderOk(d.geode))
              throw new Error("not for this game or loader version");
            for (const dep of d.dependencies ?? []) {
              if (dep.required === !1 || (dep.importance && dep.importance !== "required")) continue;
              const di = installed.get(dep.mod_id);
              if (!di) throw new Error(`needs ${dep.mod_id}, which is not installed`);
              if (di.version && !satisfies(di.version, dep.version))
                throw new Error(`needs ${dep.mod_id} ${dep.version}, have ${di.version}`);
            }
            for (const o of installed.values())
              for (const dep of o.deps)
                if (dep.id === u.id && dep.req && o.id !== u.id && !satisfies(u.version, dep.version))
                  throw new Error(`${o.id} needs ${u.id} ${dep.version}`);
            const bytes = await netGet(`${base}/v1/mods/${u.id}/versions/${u.version}/download`, {
              relayFirst: base === DEFAULT_API,
            });
            if (((stage = "verify"), d.hash && (await sha256(bytes)) !== d.hash))
              throw new Error("download checksum mismatch");
            const info = await geodeModInfo(bytes);
            if (
              info?.id !== u.id ||
              !info.hasDll ||
              (info.version !== "*" && semver(info.version) && cmp(semver(info.version), want) !== 0)
            )
              throw new Error("the download is not the expected mod version");
            stage = "build";
            const source = await build(u.id, u.version, bytes);
            ((stage = "swap"),
              await swap(cur, u.version, bytes, await sha256(bytes)),
              applied++,
              log(`[modupdate] ${u.id} ${cur.version} -> ${u.version} ready (${source})${cur.misfit ? ", replacing a version made for a different Geode or GD" : ""}, applies on restart`),
              post({
                type: "modupdate",
                ready: Object.values(state.mods).filter((x) => x.trial && x.trial.boots === 0).length,
              }));
          } catch (e) {
            const why = String((e && e.message) || e)
              .split(
                `
`,
              )[0]
              .replace(/^(Error: )+/, "");
            (log(`[modupdate] ${u.id} ${u.version}: staying on ${cur.version} (${why})`),
              (stage === "build" || stage === "verify") &&
                ((slot(u.id).skip = { version: u.version, until: Date.now() + SKIP_MS, why: why.slice(0, 200) }),
                await save()));
          }
        }
      } catch (e) {
        log(`[modupdate] check failed: ${(e && e.message) || e}`);
      } finally {
        checking = !1;
        try {
          getBuilder(!0);
        } catch {}
      }
      return applied;
    },
    tick = async () => {
      disposed || (await confirmTrials(), setTimeout(() => check().catch(() => {}), checkDelay));
    };
  return {
    beginBoot,
    start: () => {
      const t0 = Date.now(),
        poll = () => {
          disposed ||
            (menuReady() || Date.now() - t0 > 9e4
              ? setTimeout(() => tick().catch(() => {}), settle)
              : setTimeout(poll, 500));
        };
      poll();
    },
    onSide,
    crashed,
    revertFailed: async (id, e) => (state.mods[id]?.trial ? revert(id, `build failed: ${(e && e.message) || e}`) : !1),
    manualInstall,
    setEnabled: (v) => {
      const was = on;
      ((on = !!v), on && !was && settled && setTimeout(() => check().catch(() => {}), 1e3));
    },
    check,
    state: () => state,
    dispose: () => {
      disposed = !0;
    },
  };
}
