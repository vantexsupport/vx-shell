export const MIRROR_BASE = "https://raw.githubusercontent.com/vantexsupport/vx-gmirror/main/";
const enc = new TextEncoder(),
  json = (payload) => ({ status: 200, body: enc.encode(JSON.stringify({ error: "", payload })), headers: "" }),
  GD_FILES = new Map([
    ["/music/musiclibrary_02.dat", "gd/music/musiclibrary_02.dat"],
    ["/music/musiclibrary_version_02.txt", "gd/music/musiclibrary_version_02.txt"],
    ["/sfx/sfxlibrary.dat", "gd/sfx/sfxlibrary.dat"],
    ["/sfx/sfxlibrary_version.txt", "gd/sfx/sfxlibrary_version.txt"],
  ]),
  haystack = (m) => {
    const v = m.versions?.[0] ?? {};
    return [m.id, v.name, v.description, ...(m.developers ?? []).flatMap((d) => [d.username, d.display_name])]
      .filter(Boolean)
      .join(
        `
`,
      )
      .toLowerCase();
  },
  SORTS = {
    downloads: (a, b) => b.download_count - a.download_count,
    recently_updated: (a, b) => (a.updated_at < b.updated_at ? 1 : -1),
    recently_published: (a, b) => (a.created_at < b.created_at ? 1 : -1),
    name: (a, b) => String(a.versions?.[0]?.name ?? a.id).localeCompare(String(b.versions?.[0]?.name ?? b.id)),
  };
export function createMirror({ base = MIRROR_BASE, fetchImpl = (u, o) => fetch(u, o) } = {}) {
  const memo = new Map(),
    once = (key, make) => (
      memo.has(key) ||
        memo.set(
          key,
          make().catch((e) => {
            throw (memo.delete(key), e);
          }),
        ),
      memo.get(key)
    ),
    raw = async (rel, timeout) => {
      const r = await fetchImpl(base + rel, { signal: AbortSignal.timeout(timeout) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("mirror HTTP " + r.status);
      return new Uint8Array(await r.arrayBuffer());
    },
    jsonOf = async (rel, timeout = 12e3) => {
      const b = await once(rel, async () => raw(rel, timeout));
      return b ? JSON.parse(new TextDecoder().decode(b)) : null;
    },
    manifest = () => jsonOf("manifest.json"),
    index = async () => (await jsonOf("api/mods.json", 2e4))?.data ?? null,
    classify = (url) => {
      let u;
      try {
        u = new URL(url);
      } catch {
        return null;
      }
      const h = u.hostname.toLowerCase(),
        p = u.pathname.replace(/\/+$/, "");
      if (h === "api.geode-sdk.org") {
        if (p === "" || p === "/v1") return { kind: "json", fn: "root" };
        if (p === "/v1/tags") return { kind: "json", fn: "tags" };
        if (p === "/v1/detailed-tags") return { kind: "json", fn: "dtags" };
        if (p === "/v1/loader/versions/latest") return { kind: "json", fn: "loader" };
        if (p === "/v1/mods") return { kind: "json", fn: "list", u };
        if (p === "/v1/mods/updates") return { kind: "json", fn: "updates", u };
        let m = /^\/v1\/mods\/([^/]+)$/.exec(p);
        return m
          ? { kind: "json", fn: "mod", id: decodeURIComponent(m[1]) }
          : ((m = /^\/v1\/mods\/([^/]+)\/versions\/([^/]+)$/.exec(p)),
            m
              ? { kind: "json", fn: "ver", id: decodeURIComponent(m[1]), ver: decodeURIComponent(m[2]) }
              : ((m = /^\/v1\/mods\/([^/]+)\/logo$/.exec(p)),
                m
                  ? { kind: "static", fn: "logo", id: decodeURIComponent(m[1]) }
                  : ((m = /^\/v1\/mods\/([^/]+)\/versions\/([^/]+)\/download$/.exec(p)),
                    m
                      ? { kind: "static", fn: "geode", id: decodeURIComponent(m[1]), ver: decodeURIComponent(m[2]) }
                      : null)));
      }
      if (h === "cdn.geode-sdk.org") {
        let m = /^\/mods\/([^/]+)\/logo\.[a-z]+$/.exec(p);
        return m
          ? { kind: "static", fn: "logo", id: decodeURIComponent(m[1]) }
          : ((m = /^\/mods\/([^/]+)\/([^/]+)\/[^/]+\.geode$/.exec(p)),
            m ? { kind: "static", fn: "geode", id: decodeURIComponent(m[1]), ver: decodeURIComponent(m[2]) } : null);
      }
      return /^geometrydashfiles\.b-cdn\.net$/i.test(h) && GD_FILES.has(p)
        ? { kind: "static", fn: "gd", rel: GD_FILES.get(p) }
        : null;
    },
    latest = async (id) => (await index())?.find((m) => m.id === id)?.versions?.[0]?.version ?? null,
    list = async (u) => {
      const data = await index();
      if (!data) return null;
      const q = u.searchParams;
      if (q.get("gd") && q.get("gd") !== (await manifest())?.gd) return null;
      let r = data;
      const text = (q.get("query") ?? "").trim().toLowerCase();
      text && (r = r.filter((m) => haystack(m).includes(text)));
      const tags = (q.get("tags") ?? "").split(",").filter(Boolean);
      tags.length && (r = r.filter((m) => tags.every((t) => m.tags?.includes(t))));
      const featured = q.get("featured");
      featured === "true"
        ? (r = r.filter((m) => m.featured))
        : featured === "false" && (r = r.filter((m) => !m.featured));
      const dev = q.get("developer");
      (dev && (r = r.filter((m) => m.developers?.some((d) => d.username === dev || String(d.id) === dev))),
        (r = r.slice().sort(SORTS[q.get("sort")] ?? SORTS.downloads)));
      const per = Math.max(1, Math.min(100, Number(q.get("per_page")) || 10)),
        page = Math.max(1, Number(q.get("page")) || 1);
      return json({ data: r.slice((page - 1) * per, page * per), count: r.length });
    },
    answerJson = async (c) => {
      switch (c.fn) {
        case "root": {
          const b = await once("api/root.bin", () => raw("api/root.bin", 12e3));
          return b ? { status: 200, body: b, headers: "" } : json({});
        }
        case "tags": {
          const p = await jsonOf("api/tags.json");
          return p ? json(p) : null;
        }
        case "dtags": {
          const p = await jsonOf("api/detailed-tags.json");
          return p ? json(p) : null;
        }
        case "loader": {
          const p = await jsonOf("api/loader.json");
          return p ? json(p) : null;
        }
        case "list":
          return list(c.u);
        case "updates": {
          const data = await index();
          if (!data) return null;
          const updates = (c.u.searchParams.get("ids") ?? "")
            .split(/[;,]/)
            .filter(Boolean)
            .map((id) => data.find((m) => m.id === id))
            .filter(Boolean)
            .map((m) => ({
              id: m.id,
              version: m.versions[0].version,
              download_link: "",
              replacement: null,
              dependencies: [],
              incompatibilities: [],
            }));
          return json({ updates, deprecations: [] });
        }
        case "mod": {
          const p = await jsonOf(`api/mod/${c.id}.json`);
          return p ? json(p) : null;
        }
        case "ver": {
          const ver = c.ver === "latest" ? await latest(c.id) : c.ver,
            p = ver && (await jsonOf(`api/ver/${c.id}@${ver}.json`));
          return p ? json(p) : null;
        }
      }
      return null;
    },
    staticPath = async (c) => {
      if (c.fn === "gd") return c.rel;
      if (c.fn === "logo") return (await manifest())?.logos?.includes(c.id) ? `logo/${c.id}` : null;
      const ver = c.ver === "latest" ? await latest(c.id) : c.ver;
      return ver && (await manifest())?.geode?.[`${c.id}@${ver}`] ? `geode/${c.id}@${ver}.geode` : null;
    };
  return {
    classify,
    has: (url) => classify(url) !== null,
    async answer(url, { timeout = 15e3 } = {}) {
      const c = classify(url);
      if (!c) return null;
      if (c.kind === "json") return answerJson(c);
      const rel = await staticPath(c);
      if (!rel) return null;
      const body = await raw(rel, timeout);
      return body ? { status: 200, body, headers: "" } : null;
    },
  };
}
