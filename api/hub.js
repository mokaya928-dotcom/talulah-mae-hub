/**
 * Vercel Edge adapter. Runs the Studio Hub backend (src/worker.js) on Vercel,
 * with Upstash Redis as the data store.
 */
import worker from "../src/worker.js";

export const config = { runtime: "edge" };

const REDIS_URL = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function fromBase64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

function makeKV() {
  async function cmd(args) {
    const res = await fetch(REDIS_URL(), {
      method: "POST",
      headers: { Authorization: `Bearer ${REDIS_TOKEN()}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
    });
    const j = await res.json();
    if (j.error) throw new Error(j.error);
    return j.result;
  }

  async function get(key, type) {
    const raw = await cmd(["GET", key]);
    if (raw === null || raw === undefined) return null;
    if (type === "json") {
      try { return JSON.parse(raw); } catch { return null; }
    }
    if (type === "arrayBuffer") return fromBase64(String(raw).replace(/^b64:/, ""));
    return String(raw);
  }

  return {
    get,
    async getWithMetadata(key, type) {
      const [value, metaRaw] = await Promise.all([get(key, type), cmd(["GET", key + ":meta"])]);
      let metadata = null;
      try { metadata = metaRaw ? JSON.parse(metaRaw) : null; } catch { /* ignore */ }
      return { value, metadata };
    },
    async put(key, value, opts = {}) {
      const isBin = typeof value !== "string";
      const str = isBin ? "b64:" + toBase64(value) : value;
      const args = ["SET", key, str];
      if (opts.expirationTtl) args.push("EX", String(Math.max(60, opts.expirationTtl)));
      await cmd(args);
      if (opts.metadata) await cmd(["SET", key + ":meta", JSON.stringify(opts.metadata)]);
    },
    async delete(key) {
      await cmd(["DEL", key]);
    },
  };
}

export default async function handler(request) {
  const incoming = new URL(request.url);
  const originalPath = incoming.searchParams.get("__p");
  incoming.searchParams.delete("__p");
  const url = new URL(incoming.toString());
  if (originalPath) url.pathname = originalPath.startsWith("/") ? originalPath : "/" + originalPath;

  const hasKv = !!(REDIS_URL() && REDIS_TOKEN());
  const env = {
    ADMIN_KEY: process.env.ADMIN_KEY || "",
    HUB_KV: hasKv ? makeKV() : undefined,
    ASSETS: { fetch: (req) => fetch(new URL(new URL(req.url).pathname, url.origin)) },
  };

  const forwarded = new Request(url.toString(), request);
  try {
    return await worker.fetch(forwarded, env);
  } catch (err) {
    console.error(JSON.stringify({ event: "unhandled", message: String(err) }));
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
