const env = (globalThis.__gdEnv = globalThis.__gdEnv || {});
try {
  const q = new URLSearchParams(self.location.search).get("env");
  if (q)
    for (const kv of q.split(",")) {
      const [k, v] = kv.split("=");
      k && (env[k] = v ?? "1");
    }
} catch {}
typeof globalThis.process > "u" &&
  (globalThis.process = {
    env,
    exit: (c) => {
      throw new Error("ExitProcess " + c);
    },
  });
