/**
 * Talulah Mae Studio Hub — Worker / Edge Backend
 */

const DEFAULT_TENANT = "talulah-mae";

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function sanitizeKey(val, fallback = "unknown", maxLen = 36) {
  const clean = String(val || fallback)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, maxLen);
  return clean || fallback;
}

function sanitizeSlug(val) {
  return String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 48);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function timingSafeEquals(aStr, bStr) {
  const enc = new TextEncoder();
  const a = enc.encode(aStr);
  const b = enc.encode(bStr);
  if (a.byteLength !== b.byteLength) return false;
  let diff = 0;
  for (let i = 0; i < a.byteLength; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

function parseUserAgent(ua) {
  const s = ua || "";
  let device = "desktop";
  if (/iPad|Tablet/i.test(s)) device = "tablet";
  else if (/Mobile|iPhone|Android/i.test(s)) device = "mobile";

  let browser = "other";
  if (/Instagram/i.test(s)) browser = "instagram_inapp";
  else if (/TikTok|BytedanceWebview/i.test(s)) browser = "tiktok_inapp";
  else if (/Snapchat/i.test(s)) browser = "snapchat_inapp";
  else if (/FBAN|FBAV|FB_IAB/i.test(s)) browser = "facebook_inapp";
  else if (/Edg\//i.test(s)) browser = "edge";
  else if (/CriOS|Chrome\//i.test(s)) browser = "chrome";
  else if (/Safari\//i.test(s)) browser = "safari";
  else if (/Firefox\//i.test(s)) browser = "firefox";

  return { device, browser };
}

function emptyBucket() {
  return {
    views: 0,
    uniques: 0,
    clicks: 0,
    targets: {},
    sources: {},
    campaigns: {},
    devices: {},
    browsers: {},
    countries: {},
    variants: {
      A: { views: 0, clicks: 0 },
      B: { views: 0, clicks: 0 },
    },
  };
}

function mergeBucket(acc, b) {
  if (!b) return acc;
  acc.views += b.views || 0;
  acc.uniques += b.uniques || 0;
  acc.clicks += b.clicks || 0;
  for (const mapKey of ["targets", "sources", "campaigns", "devices", "browsers", "countries"]) {
    const src = b[mapKey] || {};
    for (const [k, v] of Object.entries(src)) {
      acc[mapKey][k] = (acc[mapKey][k] || 0) + (v || 0);
    }
  }
  for (const vKey of ["A", "B"]) {
    if (b.variants && b.variants[vKey]) {
      acc.variants[vKey].views += b.variants[vKey].views || 0;
      acc.variants[vKey].clicks += b.variants[vKey].clicks || 0;
    }
  }
  return acc;
}

async function resolveTenantId(request, env, explicitTenant) {
  if (explicitTenant) {
    const slug = sanitizeSlug(explicitTenant);
    if (slug) return slug;
  }
  const url = new URL(request.url);
  const queryTenant = sanitizeSlug(url.searchParams.get("tenant"));
  if (queryTenant) return queryTenant;

  if (env.HUB_KV) {
    const host = url.hostname.toLowerCase();
    const mapped = await env.HUB_KV.get(`domain:${host}`);
    if (mapped) return sanitizeSlug(mapped) || DEFAULT_TENANT;
  }
  return DEFAULT_TENANT;
}

async function authenticateAdmin(request, env, requestedTenant) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return null;

  if (env.ADMIN_KEY && (await timingSafeEquals(token, env.ADMIN_KEY))) {
    return { role: "admin", tenantId: requestedTenant || DEFAULT_TENANT };
  }

  if (env.HUB_KV && requestedTenant) {
    const storedHash = await env.HUB_KV.get(`tenant:${requestedTenant}:token_hash`);
    if (storedHash) {
      const providedHash = await sha256Hex(token);
      if (await timingSafeEquals(providedHash, storedHash)) {
        return { role: "creator", tenantId: requestedTenant };
      }
    }
  }

  return null;
}

async function appendAudit(env, tenantId, actorRole, action, detail = "") {
  if (!env.HUB_KV) return;
  const key = `tenant:${tenantId}:audit`;
  const list = (await env.HUB_KV.get(key, "json")) || [];
  list.unshift({
    at: new Date().toISOString(),
    role: actorRole,
    action,
    detail: String(detail || "").slice(0, 140),
  });
  await env.HUB_KV.put(key, JSON.stringify(list.slice(0, 100)));
}

async function checkRateLimit(request, env, bucket, limitPerMinute = 25) {
  if (!env.HUB_KV) return true;
  const ip = getIp(request) || "local";
  const minute = new Date().toISOString().slice(0, 16);
  const key = `rl:${bucket}:${await sha256Hex(ip + ":" + minute)}`;
  const count = Number((await env.HUB_KV.get(key)) || "0");
  if (count >= limitPerMinute) return false;
  await env.HUB_KV.put(key, String(count + 1), { expirationTtl: 120 });
  return true;
}

function getIp(request) {
  const h = request.headers;
  return (
    h.get("CF-Connecting-IP") ||
    h.get("x-real-ip") ||
    (h.get("x-forwarded-for") || "").split(",")[0].trim() ||
    ""
  );
}

function getCountry(request) {
  return (request.cf && request.cf.country) || request.headers.get("x-vercel-ip-country") || "";
}

function cleanStr(v, max) {
  return String(v == null ? "" : v).slice(0, max);
}

function cleanUrl(v) {
  const s = cleanStr(v, 500).trim();
  return /^https:\/\//i.test(s) ? s : "";
}

function cleanImgSrc(v) {
  const s = cleanStr(v, 500).trim();
  return /^(assets\/|images\/|\/media\/|https:\/\/)/.test(s) ? s : "";
}

function cleanIso(v) {
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : "";
}

function sanitizeConfig(inc) {
  const o = inc && typeof inc === "object" ? inc : {};
  const out = {
    profileName: cleanStr(o.profileName, 80),
    profileHandle: cleanStr(o.profileHandle, 60),
    profileTagline: cleanStr(o.profileTagline, 300),
    vipUrl: cleanUrl(o.vipUrl),
    freeUrl: cleanUrl(o.freeUrl),
    vipCta: cleanStr(o.vipCta, 50),
    theme: cleanStr(o.theme, 20),
    promoBanner: cleanStr(o.promoBanner, 140),
    promoStart: cleanIso(o.promoStart),
    promoEnd: cleanIso(o.promoEnd),
    abEnabled: !!o.abEnabled,
    audienceEnabled: !!o.audienceEnabled,
    showGallery: o.showGallery !== false,
    showSocials: o.showSocials !== false,
  };
  out.socials = (Array.isArray(o.socials) ? o.socials : [])
    .slice(0, 12)
    .map((s, i) => ({
      id: sanitizeKey(s.id, "link" + i, 30),
      icon: sanitizeKey(s.icon, "instagram", 20),
      platform: cleanStr(s.platform, 40),
      handle: cleanStr(s.handle, 60),
      note: cleanStr(s.note, 80),
      url: cleanUrl(s.url),
      active: s.active !== false,
    }))
    .filter((s) => s.url && s.platform);
  out.gallery = (Array.isArray(o.gallery) ? o.gallery : [])
    .slice(0, 12)
    .map((g) => ({
      src: cleanImgSrc(g.src),
      alt: cleanStr(g.alt, 60) || "Preview",
      pos: cleanStr(g.pos, 30) || "center 20%",
    }))
    .filter((g) => g.src);
  return out;
}

function getDateRangeKeys(range) {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 14;
  const out = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/api/config" && request.method === "GET") {
      if (!env.HUB_KV) return jsonResponse({});
      const tenantId = await resolveTenantId(request, env);
      const stored = await env.HUB_KV.get(`tenant:${tenantId}:config`, "json");
      return jsonResponse(stored || {});
    }

    if (pathname === "/api/track" && request.method === "POST") {
      if (!env.HUB_KV) return jsonResponse({ ok: false, reason: "kv_not_bound" }, 200);
      if (!(await checkRateLimit(request, env, "track", 60))) {
        return jsonResponse({ ok: false, error: "Rate limited" }, 429);
      }

      try {
        const body = await request.json();
        const tenantId = await resolveTenantId(request, env, body.tenant);
        const type = body.type === "click" ? "click" : "page_view";
        const target = sanitizeKey(body.target, "hub");
        const source = sanitizeKey(body.source, "direct");
        const campaign = sanitizeKey(body.campaign, "none");
        const variant = body.variant === "B" ? "B" : "A";
        const country = sanitizeKey(getCountry(request), "xx").toUpperCase();
        const { device, browser } = parseUserAgent(request.headers.get("User-Agent"));
        const day = todayKey();

        let isUnique = false;
        if (type === "page_view") {
          const ip = getIp(request) || "anon";
          const ua = request.headers.get("User-Agent") || "";
          const fp = await sha256Hex(`${tenantId}:${day}:${ip}:${ua}`);
          const uniqKey = `uniq:${tenantId}:${day}:${fp.slice(0, 24)}`;
          const seen = await env.HUB_KV.get(uniqKey);
          if (!seen) {
            isUnique = true;
            await env.HUB_KV.put(uniqKey, "1", { expirationTtl: 90000 });
          }
        }

        const updateBucket = (b) => {
          if (!b.variants[variant]) b.variants[variant] = { views: 0, clicks: 0 };
          if (type === "page_view") {
            b.views += 1;
            if (isUnique) b.uniques += 1;
            b.variants[variant].views += 1;
            b.sources[source] = (b.sources[source] || 0) + 1;
            if (campaign !== "none") b.campaigns[campaign] = (b.campaigns[campaign] || 0) + 1;
            b.devices[device] = (b.devices[device] || 0) + 1;
            b.browsers[browser] = (b.browsers[browser] || 0) + 1;
            b.countries[country] = (b.countries[country] || 0) + 1;
          } else {
            b.clicks += 1;
            b.variants[variant].clicks += 1;
            b.targets[target] = (b.targets[target] || 0) + 1;
            if (campaign !== "none") b.campaigns[campaign] = (b.campaigns[campaign] || 0) + 1;
          }
          return b;
        };

        const dayKvKey = `tenant:${tenantId}:stats:${day}`;
        const totalKvKey = `tenant:${tenantId}:stats:totals`;
        const [dayBucket, totalBucket] = await Promise.all([
          env.HUB_KV.get(dayKvKey, "json"),
          env.HUB_KV.get(totalKvKey, "json"),
        ]);

        const nextDay = updateBucket(dayBucket || emptyBucket());
        const nextTotal = updateBucket(totalBucket || emptyBucket());
        nextTotal.updatedAt = new Date().toISOString();

        await Promise.all([
          env.HUB_KV.put(dayKvKey, JSON.stringify(nextDay), { expirationTtl: 60 * 60 * 24 * 120 }),
          env.HUB_KV.put(totalKvKey, JSON.stringify(nextTotal)),
        ]);

        return jsonResponse({ ok: true });
      } catch {
        return jsonResponse({ ok: false }, 400);
      }
    }

    if (pathname === "/api/subscribe" && request.method === "POST") {
      if (!env.HUB_KV) return jsonResponse({ ok: false, error: "KV not configured" }, 503);
      if (!(await checkRateLimit(request, env, "subscribe", 10))) {
        return jsonResponse({ ok: false, error: "Too many requests" }, 429);
      }

      try {
        const body = await request.json();
        const tenantId = await resolveTenantId(request, env, body.tenant);
        const email = String(body.email || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
          return jsonResponse({ ok: false, error: "Please enter a valid email address." }, 400);
        }

        const leadsKey = `tenant:${tenantId}:leads`;
        const leads = (await env.HUB_KV.get(leadsKey, "json")) || [];
        if (!leads.some((l) => l.email === email)) {
          leads.unshift({
            email,
            source: sanitizeKey(body.source, "direct"),
            variant: body.variant === "B" ? "B" : "A",
            country: sanitizeKey(getCountry(request), "xx").toUpperCase(),
            createdAt: new Date().toISOString(),
          });
          await env.HUB_KV.put(leadsKey, JSON.stringify(leads.slice(0, 5000)));
        }

        return jsonResponse({ ok: true });
      } catch {
        return jsonResponse({ ok: false }, 400);
      }
    }

    if (pathname.startsWith("/api/admin/")) {
      if (!(await checkRateLimit(request, env, "admin", 40))) {
        return jsonResponse({ error: "Rate limited" }, 429);
      }

      const requestedTenant = sanitizeSlug(url.searchParams.get("tenant")) || DEFAULT_TENANT;
      const session = await authenticateAdmin(request, env, requestedTenant);
      if (!session) return jsonResponse({ error: "Unauthorized" }, 401);
      if (!env.HUB_KV) return jsonResponse({ error: "HUB_KV namespace is not bound yet" }, 503);

      const tenantId = session.role === "admin" ? requestedTenant : session.tenantId;

      if (pathname === "/api/admin/tenants" && request.method === "GET") {
        if (session.role !== "admin") return jsonResponse({ role: "creator", tenants: [tenantId] });
        const registry = (await env.HUB_KV.get("platform:tenants", "json")) || [DEFAULT_TENANT];
        if (!registry.includes(DEFAULT_TENANT)) registry.unshift(DEFAULT_TENANT);
        return jsonResponse({ role: "admin", tenants: registry });
      }

      if (pathname === "/api/admin/tenants" && request.method === "POST") {
        if (session.role !== "admin") return jsonResponse({ error: "Admin role required" }, 403);
        const body = await request.json();
        const slug = sanitizeSlug(body.slug);
        if (!slug) return jsonResponse({ error: "Valid lowercase slug required" }, 400);

        const registry = (await env.HUB_KV.get("platform:tenants", "json")) || [DEFAULT_TENANT];
        if (!registry.includes(slug)) {
          registry.push(slug);
          await env.HUB_KV.put("platform:tenants", JSON.stringify(registry));
        }

        if (body.creatorPasscode && String(body.creatorPasscode).trim().length >= 8) {
          const hash = await sha256Hex(String(body.creatorPasscode).trim());
          await env.HUB_KV.put(`tenant:${slug}:token_hash`, hash);
        }

        if (body.customDomain) {
          const cleanHost = String(body.customDomain).trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
          if (cleanHost) await env.HUB_KV.put(`domain:${cleanHost}`, slug);
        }

        await appendAudit(env, slug, session.role, "tenant_created", `Tenant ${slug} registered`);
        return jsonResponse({ ok: true, slug, tenants: registry });
      }

      if (pathname === "/api/admin/stats" && request.method === "GET") {
        const range = url.searchParams.get("range") || "7d";
        const dayKeys = getDateRangeKeys(range);

        const [totals, config, leads, audit, ...dailyBuckets] = await Promise.all([
          env.HUB_KV.get(`tenant:${tenantId}:stats:totals`, "json"),
          env.HUB_KV.get(`tenant:${tenantId}:config`, "json"),
          env.HUB_KV.get(`tenant:${tenantId}:leads`, "json"),
          env.HUB_KV.get(`tenant:${tenantId}:audit`, "json"),
          ...dayKeys.map((d) => env.HUB_KV.get(`tenant:${tenantId}:stats:${d}`, "json")),
        ]);

        const series = dayKeys.map((date, idx) => {
          const b = dailyBuckets[idx] || emptyBucket();
          return { date, views: b.views || 0, uniques: b.uniques || 0, clicks: b.clicks || 0 };
        });

        let summary;
        if (range === "all") {
          summary = totals || emptyBucket();
        } else {
          summary = emptyBucket();
          dailyBuckets.forEach((b) => mergeBucket(summary, b));
        }

        return jsonResponse({
          tenantId,
          role: session.role,
          range,
          stats: summary,
          series,
          leadCount: (leads || []).length,
          config: config || {},
          audit: (audit || []).slice(0, 15),
        });
      }

      if (pathname === "/api/admin/config" && request.method === "POST") {
        const incoming = sanitizeConfig(await request.json());
        await env.HUB_KV.put(`tenant:${tenantId}:config`, JSON.stringify(incoming));
        await appendAudit(env, tenantId, session.role, "config_saved", `Theme: ${incoming.theme || "default"}`);
        return jsonResponse({ ok: true });
      }

      if (pathname === "/api/admin/upload" && request.method === "POST") {
        const buf = await request.arrayBuffer();
        if (buf.byteLength < 500 || buf.byteLength > 900000) {
          return jsonResponse({ error: "Image must be under 900 KB" }, 400);
        }
        const head = new Uint8Array(buf.slice(0, 4));
        const isJpeg = head[0] === 0xff && head[1] === 0xd8;
        const isPng = head[0] === 0x89 && head[1] === 0x50;
        const isWebp = head[0] === 0x52 && head[1] === 0x49;
        if (!isJpeg && !isPng && !isWebp) return jsonResponse({ error: "Only JPEG, PNG or WebP" }, 400);
        const ctype = isJpeg ? "image/jpeg" : isPng ? "image/png" : "image/webp";
        const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
        await env.HUB_KV.put(`media:${tenantId}:${id}`, buf, { metadata: { ctype } });
        await appendAudit(env, tenantId, session.role, "photo_uploaded", id);
        return jsonResponse({ ok: true, src: `/media/${tenantId}/${id}` });
      }

      if (pathname === "/api/admin/linkcheck" && request.method === "POST") {
        const body = await request.json();
        const urls = (Array.isArray(body.urls) ? body.urls : []).slice(0, 20);
        const results = await Promise.all(
          urls.map(async (item) => {
            const label = String((item && item.label) || "Link").slice(0, 60);
            const target = String((item && item.url) || "");
            let parsed;
            try { parsed = new URL(target); } catch { return { label, url: target, status: "invalid", note: "Not a valid URL" }; }
            if (parsed.protocol !== "https:") return { label, url: target, status: "invalid", note: "Must start with https://" };
            try {
              const ctrl = new AbortController();
              const timer = setTimeout(() => ctrl.abort(), 7000);
              const res = await fetch(parsed.toString(), {
                method: "GET",
                redirect: "follow",
                signal: ctrl.signal,
                headers: { "User-Agent": "Mozilla/5.0 (compatible; StudioHubLinkCheck/1.0)" },
              });
              clearTimeout(timer);
              if (res.status === 404 || res.status === 410) return { label, url: target, status: "broken", code: res.status, note: "Page not found" };
              if (res.status >= 500) return { label, url: target, status: "broken", code: res.status, note: "Server error" };
              if ([401, 403, 429, 999].includes(res.status)) return { label, url: target, status: "unverified", code: res.status, note: "Site blocks automated checks, open manually once" };
              return { label, url: target, status: "ok", code: res.status, note: "Reachable" };
            } catch {
              return { label, url: target, status: "broken", note: "Could not connect" };
            }
          })
        );
        await appendAudit(env, tenantId, session.role, "link_check", `${results.length} links`);
        return jsonResponse({ ok: true, checkedAt: new Date().toISOString(), results });
      }

      if (pathname === "/api/admin/reset" && request.method === "POST") {
        const dayKeys = getDateRangeKeys("30d");
        await Promise.all([
          env.HUB_KV.put(`tenant:${tenantId}:stats:totals`, JSON.stringify(emptyBucket())),
          ...dayKeys.map((d) => env.HUB_KV.delete(`tenant:${tenantId}:stats:${d}`)),
        ]);
        await appendAudit(env, tenantId, session.role, "stats_reset", "Analytics counters cleared");
        return jsonResponse({ ok: true });
      }

      if (pathname === "/api/admin/leads.csv" && request.method === "GET") {
        const leads = (await env.HUB_KV.get(`tenant:${tenantId}:leads`, "json")) || [];
        const rows = [
          "email,source,variant,country,created_at",
          ...leads.map((l) =>
            [l.email, l.source, l.variant, l.country, l.createdAt]
              .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
              .join(",")
          ),
        ];
        return new Response(rows.join("\n"), {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${tenantId}-vip-fans.csv"`,
            "Cache-Control": "no-store",
            ...SECURITY_HEADERS,
          },
        });
      }

      if (pathname === "/api/admin/report.csv" && request.method === "GET") {
        const dayKeys = getDateRangeKeys("30d");
        const buckets = await Promise.all(
          dayKeys.map((d) => env.HUB_KV.get(`tenant:${tenantId}:stats:${d}`, "json"))
        );
        const rows = [
          "date,views,unique_visitors,outbound_clicks,ctr_percent",
          ...dayKeys.map((date, idx) => {
            const b = buckets[idx] || emptyBucket();
            const ctr = b.views > 0 ? ((b.clicks / b.views) * 100).toFixed(1) : "0.0";
            return `${date},${b.views || 0},${b.uniques || 0},${b.clicks || 0},${ctr}`;
          }),
        ];
        return new Response(rows.join("\n"), {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${tenantId}-30d-report.csv"`,
            "Cache-Control": "no-store",
            ...SECURITY_HEADERS,
          },
        });
      }

      return jsonResponse({ error: "Not found" }, 404);
    }

    if (pathname.startsWith("/media/") && request.method === "GET") {
      const parts = pathname.split("/");
      const mTenant = sanitizeSlug(parts[2]);
      const mId = sanitizeKey(parts[3], "", 32);
      if (mTenant && mId && env.HUB_KV) {
        const { value, metadata } = await env.HUB_KV.getWithMetadata(`media:${mTenant}:${mId}`, "arrayBuffer");
        if (value) {
          return new Response(value, {
            headers: {
              "Content-Type": (metadata && metadata.ctype) || "image/jpeg",
              "Cache-Control": "public, max-age=31536000, immutable",
              ...SECURITY_HEADERS,
            },
          });
        }
      }
      return new Response("Not found", { status: 404 });
    }
    if (pathname === "/admin" || pathname === "/admin/") {
      return withSecurityHeaders(await env.ASSETS.fetch(new Request(new URL("/admin.html", url.origin), request)));
    }
    if (pathname === "/privacy" || pathname === "/privacy/") {
      return withSecurityHeaders(await env.ASSETS.fetch(new Request(new URL("/privacy.html", url.origin), request)));
    }
    if (pathname === "/terms" || pathname === "/terms/") {
      return withSecurityHeaders(await env.ASSETS.fetch(new Request(new URL("/terms.html", url.origin), request)));
    }
    if (pathname === "/report" || pathname === "/report/") {
      return withSecurityHeaders(await env.ASSETS.fetch(new Request(new URL("/report.html", url.origin), request)));
    }
    if (pathname.startsWith("/c/")) {
      const idxRes = await env.ASSETS.fetch(new Request(new URL("/index.html", url.origin), request));
      const html = (await idxRes.text()).replace("<head>", '<head>\n  <base href="/" />');
      return withSecurityHeaders(new Response(html, { status: idxRes.status, headers: idxRes.headers }));
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status === 404) {
      const notFoundRes = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), request));
      if (notFoundRes.ok) {
        return withSecurityHeaders(
          new Response(notFoundRes.body, { status: 404, headers: notFoundRes.headers })
        );
      }
    }
    return withSecurityHeaders(assetRes);
  },
};
