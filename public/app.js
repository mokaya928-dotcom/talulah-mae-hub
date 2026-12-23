(function () {
  "use strict";

  const baseCfg = window.CREATOR_CONFIG;
  if (!baseCfg) return;

  const cfg = JSON.parse(JSON.stringify(baseCfg));

  const AGE_STORAGE_KEY = "studio_age_verified_v1";
  const AB_STORAGE_KEY = "studio_ab_variant_v1";

  const THEME_PRESETS = {
    onlyfans: { light: "#0095d9", mid: "#33c0f5", accent: "#00aff0", mode: "light" },
    minimal: { light: "#d6286e", mid: "#e03a7e", accent: "#c92366", mode: "light" },
    rose: { light: "#f9dae6", mid: "#ea9bb8", accent: "#e03a7e", mode: "dark" },
    champagne: { light: "#f6e4c8", mid: "#d9b37c", accent: "#c79652", mode: "dark" },
    crimson: { light: "#ffd6dc", mid: "#f08094", accent: "#d91e49", mode: "dark" },
    violet: { light: "#eadbff", mid: "#c099ff", accent: "#8c52ff", mode: "dark" },
    ice: { light: "#d6f2ff", mid: "#7cd4ff", accent: "#00aff0", mode: "dark" },
  };

  /**
   * Authentic Official Brand Marks
   */
  const BRAND_SVGS = {
    onlyfans: `
      <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M21.2 10C13.91 10 8 15.91 8 23.2C8 30.49 13.91 36.4 21.2 36.4C28.49 36.4 34.4 30.49 34.4 23.2C34.4 15.91 28.49 10 21.2 10ZM21.2 28.9C18.05 28.9 15.5 26.35 15.5 23.2C15.5 20.05 18.05 17.5 21.2 17.5C24.35 17.5 26.9 20.05 26.9 23.2C26.9 26.35 24.35 28.9 21.2 28.9Z" fill="#FFFFFF"/>
        <path d="M28.8 18.6L31.4 10.6H41.5C40.1 14.9 37.2 17.6 33.1 18.4L31.2 24.1H38.5C36.8 28.3 33.6 30.8 29.2 31.3L27.5 36.4H21.2L26.2 20.9C27.1 19.7 27.9 19 28.8 18.6Z" fill="#FFFFFF" fill-opacity="0.94"/>
      </svg>
    `,
    fansly: `
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16.2 26.2C16.2 26.2 6.8 20.2 5.4 13.3C4.6 9.4 7.4 6.2 11 6.2C13.3 6.2 15.1 7.4 16.2 9.2C17.3 7.4 19.1 6.2 21.4 6.2C25 6.2 27.8 9.4 27 13.3C25.6 20.2 16.2 26.2 16.2 26.2Z" fill="#FFFFFF" fill-opacity="0.22"/>
        <path d="M12.5 22.8c-3.5-2.6-6.2-5.9-6.6-9.4-.4-3.3 1.9-5.8 4.9-5.8 2.1 0 3.7 1.1 4.7 2.8 1-1.7 2.6-2.8 4.7-2.8 3 0 5.3 2.5 4.9 5.8-.3 2.8-2 5.4-4.5 7.6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21 11.4c2.8-.6 5.6.4 6.9 2.3m-5.6 1.5c2.2-.3 4.3.5 5.3 1.9" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `,
    clips4sale: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="5" width="18" height="14" rx="3.2" stroke="#FFFFFF" stroke-width="2"/>
        <path d="M3.5 9.2h17" stroke="#FFFFFF" stroke-width="1.8"/>
        <path d="M7.5 5.3 10 9.2M13.2 5.3l2.5 3.9" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <polygon points="10.2,11.6 15.4,14.3 10.2,17" fill="#FFFFFF"/>
      </svg>
    `,
    vr_slr: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 7.5h15A2.5 2.5 0 0 1 22 10v4.8a2.5 2.5 0 0 1-2.5 2.5h-3.6c-.8 0-1.5-.4-1.9-1.1l-.8-1.4a1.4 1.4 0 0 0-2.4 0l-.8 1.4c-.4.7-1.1 1.1-1.9 1.1H4.5A2.5 2.5 0 0 1 2 14.8V10a2.5 2.5 0 0 1 2.5-2.5Z" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="8" cy="12" r="1.7" fill="#FFFFFF"/>
        <circle cx="16" cy="12" r="1.7" fill="#FFFFFF"/>
      </svg>
    `,
    vr: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2.4" y="7" width="19.2" height="10" rx="3.4" stroke="#FFFFFF" stroke-width="2"/>
        <path d="M9.4 17 12 13.8 14.6 17" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="8.1" cy="11.8" r="1.4" fill="#38BDF8"/>
        <circle cx="15.9" cy="11.8" r="1.4" fill="#38BDF8"/>
      </svg>
    `,
    instagram: `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" stroke="#FFFFFF" stroke-width="2.1"/>
        <circle cx="12" cy="12" r="4.3" stroke="#FFFFFF" stroke-width="2.1"/>
        <circle cx="17.4" cy="6.6" r="1.25" fill="#FFFFFF"/>
      </svg>
    `,
    tiktok: `
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.9 10.3a5.8 5.8 0 0 1-3.5-5.3V4.4h-3.6v15.4a3.3 3.3 0 1 1-3.3-3.3c.34 0 .66.05.97.14v-3.7a7 7 0 0 0-.97-.07 6.95 6.95 0 1 0 6.95 6.95V12.2a9.3 9.3 0 0 0 5.45 1.75v-3.5a5.9 5.9 0 0 1-2-.15Z" fill="#25F4EE" transform="translate(-1.1 -0.9)"/>
        <path d="M22.9 10.3a5.8 5.8 0 0 1-3.5-5.3V4.4h-3.6v15.4a3.3 3.3 0 1 1-3.3-3.3c.34 0 .66.05.97.14v-3.7a7 7 0 0 0-.97-.07 6.95 6.95 0 1 0 6.95 6.95V12.2a9.3 9.3 0 0 0 5.45 1.75v-3.5a5.9 5.9 0 0 1-2-.15Z" fill="#FE2C55" transform="translate(1.1 0.9)"/>
        <path d="M22.9 10.3a5.8 5.8 0 0 1-3.5-5.3V4.4h-3.6v15.4a3.3 3.3 0 1 1-3.3-3.3c.34 0 .66.05.97.14v-3.7a7 7 0 0 0-.97-.07 6.95 6.95 0 1 0 6.95 6.95V12.2a9.3 9.3 0 0 0 5.45 1.75v-3.5a5.9 5.9 0 0 1-2-.15Z" fill="#FFFFFF"/>
      </svg>
    `,
    snapchat: `
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4.8C11.9 4.8 9 7.6 9 11.9c0 1.2.15 2.4.3 3.1-.7.25-1.5.15-2.05.6-.5.45-.3 1.35.5 1.65.9.35 1.6.55 1.45 1.25-.45 1.85-2.1 3.25-4.15 3.7-.65.15-.75.95-.25 1.3 1.1.7 2.55 1 3.7 1.1.25.65.4 1.45 1.05 1.65.95.25 2-.15 3.15-.15 1.15 0 2.05.8 3.3.8s2.15-.8 3.3-.8c1.15 0 2.2.4 3.15.15.65-.2.8-1 1.05-1.65 1.15-.1 2.6-.4 3.7-1.1.5-.35.4-1.15-.25-1.3-2.05-.45-3.7-1.85-4.15-3.7-.15-.7.55-.9 1.45-1.25.8-.3 1-1.2.5-1.65-.55-.45-1.35-.35-2.05-.6.15-.7.3-1.9.3-3.1C23 7.6 20.1 4.8 16 4.8Z" fill="#FFFFFF" stroke="#000000" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    `,
    x: `
      <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/>
      </svg>
    `,
    telegram: `
      <svg viewBox="0 0 24 24" fill="#FFFFFF" xmlns="http://www.w3.org/2000/svg">
        <path d="M21.2 4.3 2.9 11.4c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.5c.2.6.1.9.8.9.5 0 .8-.2 1.1-.5l2.7-2.6 5.6 4.1c1 .6 1.8.3 2-.9l3.6-17c.3-1.5-.6-2.1-1.8-1.6ZM9.4 13.7l9.7-6.1c.5-.3.9-.1.5.2l-7.9 7.2-.3 3.4-2-4.7Z"/>
      </svg>
    `,
    tip: `<svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="#FFFFFF"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>`,
    reddit: `<svg viewBox="0 0 24 24" fill="#FFFFFF"><circle cx="12" cy="13.5" r="7.2" fill="#FFFFFF"/><circle cx="9.4" cy="13" r="1.15" fill="#FF4500"/><circle cx="14.6" cy="13" r="1.15" fill="#FF4500"/><path d="M9.5 16c1.5 1.1 3.5 1.1 5 0" stroke="#FF4500" stroke-width="1.3" stroke-linecap="round" fill="none"/><circle cx="18.2" cy="6.2" r="1.4" fill="#FFFFFF"/><path d="M12 6.3 13.3 3.5l3.7.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  };

  const ARROW_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`;
  const LOCK_SVG = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;

  let activeVariant = "A";
  let hasEnteredHub = false;

  function resolveVariant() {
    if (!cfg.abTest || !cfg.abTest.enabled || !cfg.abTest.variants) return "A";
    const params = new URLSearchParams(window.location.search);
    const forced = (params.get("ab") || "").toUpperCase();
    if (forced === "A" || forced === "B") return forced;
    try {
      const saved = localStorage.getItem(AB_STORAGE_KEY);
      if (saved === "A" || saved === "B") return saved;
      const picked = Math.random() < 0.5 ? "A" : "B";
      localStorage.setItem(AB_STORAGE_KEY, picked);
      return picked;
    } catch {
      return "A";
    }
  }

  function isHttpOrigin() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function detectTrafficSource() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("utm_source")) return params.get("utm_source").toLowerCase().slice(0, 40);
    const ref = (document.referrer || "").toLowerCase();
    if (ref.includes("instagram")) return "instagram";
    if (ref.includes("tiktok")) return "tiktok";
    if (ref.includes("t.co") || ref.includes("x.com") || ref.includes("twitter")) return "x";
    if (ref.includes("snapchat")) return "snapchat";
    if (ref.includes("youtube") || ref.includes("youtu.be")) return "youtube";
    if (ref.includes("reddit")) return "reddit";
    return "direct";
  }

  function buildTrackedUrl(rawUrl, medium) {
    try {
      const u = new URL(rawUrl);
      const incoming = new URLSearchParams(window.location.search);
      u.searchParams.set("utm_source", detectTrafficSource());
      u.searchParams.set("utm_medium", incoming.get("utm_medium") || medium || "bio_hub");
      if (cfg.abTest && cfg.abTest.enabled) {
        u.searchParams.set("utm_content", `variant_${activeVariant.toLowerCase()}`);
      }
      if (incoming.get("utm_campaign")) {
        u.searchParams.set("utm_campaign", incoming.get("utm_campaign"));
      }
      return u.toString();
    } catch {
      return rawUrl;
    }
  }

  function getTenantSlug() {
    const m = window.location.pathname.match(/^\/c\/([a-z0-9-]+)/i);
    if (m) return m[1].toLowerCase();
    const q = new URLSearchParams(window.location.search).get("tenant");
    return q ? q.toLowerCase().replace(/[^a-z0-9-]/g, "") : "";
  }

  function sendServerEvent(type, target) {
    if (!isHttpOrigin() || !cfg.analytics || !cfg.analytics.useWorkerTracking) return;
    const incoming = new URLSearchParams(window.location.search);
    const payload = JSON.stringify({
      tenant: getTenantSlug(),
      type,
      target: target || "page",
      source: detectTrafficSource(),
      campaign: incoming.get("utm_campaign") || "",
      variant: activeVariant,
    });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
      } else {
        fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {}
  }

  async function loadLiveOverrides() {
    if (!isHttpOrigin() || !cfg.analytics || !cfg.analytics.useWorkerTracking) return;
    try {
      const slug = getTenantSlug();
      const apiPath = slug ? `/api/config?tenant=${encodeURIComponent(slug)}` : "/api/config";
      const res = await fetch(apiPath, { cache: "no-store" });
      if (!res.ok) return;
      const live = await res.json();
      if (!live || typeof live !== "object") return;
      if (live.theme) cfg.theme = live.theme;
      if (typeof live.abEnabled === "boolean" && cfg.abTest) cfg.abTest.enabled = live.abEnabled;
      if (typeof live.showGallery === "boolean") cfg.showGallery = live.showGallery;
      if (typeof live.showSocials === "boolean") cfg.showSocials = live.showSocials;
      if (typeof live.promoBanner === "string") cfg.promoBanner = live.promoBanner;
      cfg.promoStart = live.promoStart || "";
      cfg.promoEnd = live.promoEnd || "";
      if (Array.isArray(live.gallery) && live.gallery.length > 0) cfg.gallery = live.gallery;
      if (live.profileName) cfg.profile.name = live.profileName;
      if (live.profileHandle) cfg.profile.handle = live.profileHandle;
      if (live.profileTagline) cfg.profile.tagline = live.profileTagline;
      if (live.vipUrl) cfg.spotlight.url = live.vipUrl;
      if (live.vipCta) cfg.spotlight.cta = live.vipCta;
      if (live.freeUrl && cfg.freeFeed) cfg.freeFeed.url = live.freeUrl;
      if (typeof live.audienceEnabled === "boolean" && cfg.audienceChannel) cfg.audienceChannel.enabled = live.audienceEnabled;
      if (Array.isArray(live.socials) && live.socials.length > 0) cfg.socials = live.socials;
    } catch {}
  }

  function applyThemePreset() {
    const preset = THEME_PRESETS[cfg.theme] || THEME_PRESETS.onlyfans;
    const root = document.documentElement;
    root.setAttribute("data-theme-mode", preset.mode || "light");
    root.style.setProperty("--rose-light", preset.light);
    root.style.setProperty("--rose-mid", preset.mid);
    root.style.setProperty("--rose-accent", preset.accent);

    const promoEl = document.getElementById("promoStrip");
    if (promoEl) {
      const now = Date.now();
      const startOk = !cfg.promoStart || now >= Date.parse(cfg.promoStart);
      const endOk = !cfg.promoEnd || now <= Date.parse(cfg.promoEnd);
      const text = startOk && endOk ? (cfg.promoBanner || "").trim() : "";
      promoEl.textContent = text;
      promoEl.hidden = !text;
    }
  }

  function makeIcon(iconKey, sizeClass = "") {
    const el = document.createElement("span");
    el.className = `official-icon official-icon--${iconKey}${sizeClass ? " " + sizeClass : ""}`;
    el.innerHTML = BRAND_SVGS[iconKey] || "";
    return el;
  }

  function bindSpecular(el) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  /* ------------------------------------------------------------------------
     Step 1 Opening Gate
     ------------------------------------------------------------------------ */
  function renderEntryGate() {
    const gate = document.getElementById("entryGate");
    const hubShell = document.getElementById("hubShell");
    if (!gate || !hubShell) return;

    const eg = cfg.entryGate || {};
    const p = cfg.profile || {};
    if (eg.enabled === false) {
      hasEnteredHub = true;
      gate.hidden = true;
      hubShell.hidden = false;
      document.body.classList.remove("is-gated");
      return;
    }

    const gateImg = document.getElementById("gateImg");
    if (gateImg) {
      gateImg.src = eg.photo || p.heroImage;
      gateImg.alt = eg.title || p.name;
      if (eg.photoPosition) gateImg.style.objectPosition = eg.photoPosition;
    }

    const gateName = document.getElementById("gateName");
    if (gateName) gateName.textContent = eg.title || p.name;

    const gateSub = document.getElementById("gateSub");
    if (gateSub && eg.subtitle) gateSub.textContent = eg.subtitle;

    const gateBtn = document.getElementById("gateContinueBtn");
    if (gateBtn && eg.buttonText) gateBtn.textContent = eg.buttonText;

    const reportLink = document.getElementById("gateReportLink");
    if (reportLink) {
      if (eg.reportUrl) reportLink.href = eg.reportUrl;
      if (eg.reportLabel) reportLink.textContent = eg.reportLabel;
    }
    const privacyLink = document.getElementById("gatePrivacyLink");
    if (privacyLink) {
      if (eg.privacyUrl) privacyLink.href = eg.privacyUrl;
      if (eg.privacyLabel) privacyLink.textContent = eg.privacyLabel;
    }
  }

  function renderStepTwo() {
    renderProfile();
    renderSpotlight();
    renderStudioHighlights();
    renderStudios();
    renderAudienceChannel();
    renderSocials();
    renderGallery();
  }

  function enterHubStep() {
    const gate = document.getElementById("entryGate");
    const hubShell = document.getElementById("hubShell");
    if (!gate || !hubShell) return;

    hasEnteredHub = true;
    renderStepTwo();
    gate.hidden = true;
    hubShell.hidden = false;
    document.body.classList.remove("is-gated");
    setAgeVerified();
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------------
     Step 2 Renderers
     ------------------------------------------------------------------------ */
  function renderProfile() {
    const p = cfg.profile;
    const variantCfg =
      cfg.abTest && cfg.abTest.enabled && cfg.abTest.variants
        ? cfg.abTest.variants[activeVariant]
        : null;

    const heroSrc = (variantCfg && variantCfg.heroImage) || p.heroImage;
    const heroPos = (variantCfg && variantCfg.heroPosition) || p.heroPosition;

    document.title = p.name;
    document.getElementById("badgeText").textContent = p.badgeText || "Official Page";

    const coverImg = document.getElementById("heroCoverImg");
    if (coverImg && p.coverImage) {
      coverImg.src = p.coverImage;
      if (p.coverPosition) coverImg.style.objectPosition = p.coverPosition;
    }

    const heroImg = document.getElementById("heroImg");
    heroImg.src = heroSrc;
    heroImg.alt = p.name;
    if (heroPos) heroImg.style.objectPosition = heroPos;

    document.getElementById("profileName").textContent = p.name;
    document.getElementById("profileHandle").textContent = p.handle;
    document.getElementById("profileTagline").textContent = p.tagline;
    document.getElementById("verifiedBadge").hidden = !p.verified;
    document.getElementById("footerName").textContent = p.name;
    document.getElementById("yearNow").textContent = new Date().getFullYear();

    const contactLink = document.getElementById("contactLink");
    if (cfg.legal && cfg.legal.contactUrl) {
      contactLink.href = cfg.legal.contactUrl;
      contactLink.textContent = cfg.legal.contactLabel || "Contact";
    }
  }

  function renderSpotlight() {
    const s = cfg.spotlight;
    const variantCfg =
      cfg.abTest && cfg.abTest.enabled && cfg.abTest.variants
        ? cfg.abTest.variants[activeVariant]
        : null;

    const ctaText = (variantCfg && variantCfg.cta) || s.cta;
    const trackedVipUrl = buildTrackedUrl(s.url, "vip_panel");

    const card = document.getElementById("spotlightCard");
    card.href = trackedVipUrl;
    bindSpecular(card);
    bindAgeGate(card, s.id, s.icon, s.handle);

    const iconSlot = document.getElementById("spotlightIcon");
    iconSlot.className = `official-icon official-icon--md official-icon--${s.icon}`;
    iconSlot.innerHTML = BRAND_SVGS[s.icon] || "";

    document.getElementById("spotlightBadge").textContent = s.badge;
    document.getElementById("spotlightTitle").textContent = s.title;
    document.getElementById("spotlightDesc").textContent = s.description;
    document.getElementById("spotlightCta").textContent = ctaText;

    const spotPrev = document.getElementById("spotlightPreview");
    const spotPrevImg = document.getElementById("spotlightPreviewImg");
    if (spotPrev && spotPrevImg && s.previewImage) {
      spotPrevImg.src = s.previewImage;
      if (s.previewPosition) spotPrevImg.style.objectPosition = s.previewPosition;
      spotPrev.hidden = false;
    } else if (spotPrev) {
      spotPrev.hidden = true;
    }

    const highlightsEl = document.getElementById("spotlightHighlights");
    if (highlightsEl && Array.isArray(s.highlights)) {
      highlightsEl.innerHTML = s.highlights
        .map((h) => `<span>${escapeHtml(h)}</span>`)
        .join('<span aria-hidden="true">·</span>');
    }

    // Secondary Free OnlyFans Panel
    const f = cfg.freeFeed;
    const freeCard = document.getElementById("freeFeedCard");
    if (freeCard && f && f.enabled) {
      freeCard.hidden = false;
      freeCard.href = buildTrackedUrl(f.url, "free_feed");
      bindSpecular(freeCard);
      bindAgeGate(freeCard, f.id || "onlyfans_free", f.icon || "onlyfans", f.handle);

      const freeIcon = document.getElementById("freeFeedIcon");
      if (freeIcon) {
        freeIcon.className = `official-icon official-icon--${f.icon || "onlyfans"}`;
        freeIcon.innerHTML = BRAND_SVGS[f.icon || "onlyfans"] || "";
      }
      const freePrev = document.getElementById("freeFeedPreview");
      const freePrevImg = document.getElementById("freeFeedPreviewImg");
      if (freePrev && freePrevImg && f.previewImage) {
        freePrevImg.src = f.previewImage;
        if (f.previewPosition) freePrevImg.style.objectPosition = f.previewPosition;
        freePrev.hidden = false;
      } else if (freePrev) {
        freePrev.hidden = true;
      }
      document.getElementById("freeFeedBadge").textContent = f.badge || "FREE PAGE";
      document.getElementById("freeFeedTitle").textContent = f.title || "OnlyFans Free";
      document.getElementById("freeFeedDesc").textContent = f.description || "";
      document.getElementById("freeFeedHandle").textContent = f.handle || "";
      document.getElementById("freeFeedCta").textContent = `${f.cta || "Follow Free"} ↗`;
    } else if (freeCard) {
      freeCard.hidden = true;
    }

    // Mobile Sticky CTA
    const stickyBar = document.getElementById("stickyCtaBar");
    const stickyBtn = document.getElementById("stickyBtn");
    const stickyAvatar = document.getElementById("stickyAvatar");
    const stickyTitle = document.getElementById("stickyTitle");
    const stickyHandle = document.getElementById("stickyHandle");
    if (stickyBar && stickyBtn) {
      if (stickyAvatar) stickyAvatar.src = cfg.profile.heroImage;
      if (stickyTitle) stickyTitle.textContent = s.title;
      if (stickyHandle) stickyHandle.textContent = s.handle;
      stickyBtn.href = buildTrackedUrl(s.url, "sticky_bar");
      bindAgeGate(stickyBtn, "sticky_cta", s.icon, s.handle);
      if (!window.__stickyBound) {
        window.__stickyBound = true;
        const onScroll = () => {
          const gate = document.getElementById("entryGate");
          if (gate && !gate.hidden) {
            stickyBar.hidden = true;
            return;
          }
          stickyBar.hidden = window.scrollY < 320;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      }
    }
  }

  function renderStudioHighlights() {
    const grid = document.getElementById("studioHighlightsGrid");
    if (!grid || !Array.isArray(cfg.studioHighlights)) return;
    grid.innerHTML = cfg.studioHighlights
      .map(
        (item) => `
        <div class="inside-item">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.note)}</span>
        </div>`
      )
      .join("");
  }

  function renderStudios() {
    const section = document.getElementById("studiosSection");
    const grid = document.getElementById("studiosGrid");
    if (!grid) return;
    const list = Array.isArray(cfg.studios) ? cfg.studios.filter((s) => s.active !== false) : [];
    if (!list.length) {
      if (section) section.hidden = true;
      return;
    }
    if (section) section.hidden = false;
    grid.innerHTML = "";

    list.forEach((studio) => {
      const tile = document.createElement("a");
      tile.className = "studio-tile liquid-card";
      tile.href = buildTrackedUrl(studio.url, "studio_directory");
      tile.target = "_blank";
      tile.rel = "noopener noreferrer";

      if (studio.thumbnail) {
        const thumb = document.createElement("div");
        thumb.className =
          "studio-tile__thumb" +
          (studio.thumbnailFit === "contain" ? " studio-tile__thumb--contain" : "");
        const img = document.createElement("img");
        img.src = studio.thumbnail;
        img.alt = studio.name;
        img.loading = "lazy";
        if (studio.thumbnailPos) img.style.objectPosition = studio.thumbnailPos;
        thumb.appendChild(img);
        tile.appendChild(thumb);
      }

      const top = document.createElement("div");
      top.className = "studio-tile__top";
      top.appendChild(makeIcon(studio.icon || "clips4sale"));

      const tag = document.createElement("span");
      tag.className = "studio-tile__tag";
      tag.textContent = studio.tag || "STUDIO";
      top.appendChild(tag);

      const meta = document.createElement("div");
      meta.innerHTML = `
        <h3 class="studio-tile__name">${escapeHtml(studio.name)}</h3>
        <p class="studio-tile__handle">${escapeHtml(studio.handle)}</p>
        <p class="studio-tile__note">${escapeHtml(studio.note)}</p>
      `;

      tile.appendChild(top);
      tile.appendChild(meta);
      bindSpecular(tile);
      bindAgeGate(tile, studio.id, studio.icon || "clips4sale", studio.handle || studio.name);
      grid.appendChild(tile);
    });
  }

  function renderAudienceChannel() {
    const ac = cfg.audienceChannel;
    const section = document.getElementById("audienceSection");
    if (!ac || !ac.enabled) {
      section.hidden = true;
      return;
    }
    section.hidden = false;

    const icon = document.getElementById("audienceIcon");
    icon.className = `official-icon official-icon--${ac.icon || "telegram"}`;
    icon.innerHTML = BRAND_SVGS[ac.icon || "telegram"] || "";

    document.getElementById("audienceTitle").textContent = ac.platform;
    document.getElementById("audienceNote").textContent = ac.note;
    const inlineBtn = document.getElementById("inlineVipBtn");
    if (inlineBtn) inlineBtn.textContent = ac.cta || "Join Free";
  }

  function renderSocials() {
    const section = document.getElementById("socialsSection");
    const grid = document.getElementById("socialGrid");
    if (cfg.showSocials === false || !Array.isArray(cfg.socials) || cfg.socials.length === 0) {
      if (section) section.hidden = true;
      return;
    }
    if (section) section.hidden = false;
    grid.innerHTML = "";

    const quickStrip = document.getElementById("quickSocialIcons");
    if (quickStrip) {
      quickStrip.innerHTML = "";
      // Put OnlyFans VIP, Fansly, and active socials into the quick floating dock
      const dockItems = [
        { id: "onlyfans_vip", label: "OnlyFans VIP", url: cfg.spotlight.url, icon: "onlyfans", gated: true, handle: cfg.spotlight.handle },
        { id: "fansly", label: "Fansly", url: (cfg.studios.find((x) => x.id === "fansly") || {}).url || "", icon: "fansly", gated: true, handle: "@fitelftal" },
      ];
      dockItems.forEach((d) => {
        if (!d.url) return;
        const a = document.createElement("a");
        a.className = "quick-icon-link";
        a.href = buildTrackedUrl(d.url, "quick_dock");
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.title = d.label;
        a.setAttribute("aria-label", d.label);
        a.appendChild(makeIcon(d.icon, "official-icon--dock"));
        bindAgeGate(a, d.id, d.icon, d.handle);
        quickStrip.appendChild(a);
      });
    }

    cfg.socials
      .filter((item) => item.active !== false)
      .forEach((item) => {
        if (quickStrip) {
          const q = document.createElement("a");
          q.className = "quick-icon-link";
          q.href = item.url;
          q.target = "_blank";
          q.rel = "noopener noreferrer";
          q.title = item.platform;
          q.setAttribute("aria-label", item.platform);
          q.appendChild(makeIcon(item.icon, "official-icon--dock"));
          q.addEventListener("click", () => sendServerEvent("click", item.id));
          quickStrip.appendChild(q);
        }

        const tile = document.createElement("a");
        tile.className = "social-tile liquid-card";
        tile.href = item.url;
        tile.target = "_blank";
        tile.rel = "noopener noreferrer";

        const top = document.createElement("div");
        top.className = "social-tile__top";
        top.appendChild(makeIcon(item.icon));

        const arrow = document.createElement("span");
        arrow.className = "social-tile__arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.innerHTML = ARROW_SVG;
        top.appendChild(arrow);

        const meta = document.createElement("div");
        meta.innerHTML = `
          <h3 class="social-tile__name">${escapeHtml(item.platform)}</h3>
          <p class="social-tile__handle">${escapeHtml(item.handle)}</p>
          <p class="social-tile__note">${escapeHtml(item.note)}</p>
        `;

        tile.appendChild(top);
        tile.appendChild(meta);
        bindSpecular(tile);
        tile.addEventListener("click", () => sendServerEvent("click", item.id));
        grid.appendChild(tile);
      });
  }

  /* ------------------------------------------------------------------------
     Asymmetric Lookbook Grid + Lightbox
     ------------------------------------------------------------------------ */
  let activePhotoIdx = 0;
  let touchStartX = 0;

  function renderGallery() {
    const section = document.getElementById("gallerySection");
    const deck = document.getElementById("visualDeck");
    if (cfg.showGallery === false || !Array.isArray(cfg.gallery) || cfg.gallery.length === 0) {
      if (section) section.hidden = true;
      return;
    }
    if (section) section.hidden = false;
    deck.innerHTML = "";

    cfg.gallery.slice(0, 2).forEach((photo, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "lookbook-feature" : "lookbook-tile";
      btn.setAttribute("aria-label", `View ${photo.alt}`);

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt;
      img.loading = "lazy";
      if (photo.pos) img.style.objectPosition = photo.pos;

      const cap = document.createElement("span");
      cap.className = "deck-photo__cap";
      cap.textContent = photo.alt;

      btn.appendChild(img);
      btn.appendChild(cap);
      btn.addEventListener("click", () => openLightbox(idx));
      deck.appendChild(btn);
    });

    deck.appendChild(createVaultTile());

    const viewAll = document.getElementById("viewAllPhotosBtn");
    if (viewAll) {
      viewAll.textContent = `View all ${cfg.gallery.length}`;
      viewAll.onclick = () => openLightbox(0);
    }
  }

  function createVaultTile() {
    const vault = document.createElement("a");
    vault.className = "lookbook-vault";
    vault.href = buildTrackedUrl(cfg.spotlight.url, "vault_card");
    vault.target = "_blank";
    vault.rel = "noopener noreferrer";
    vault.innerHTML = `
      <span class="deck-vault__bg" aria-hidden="true">
        <img src="${cfg.spotlight.vaultTeaser}" alt="" />
        <span class="deck-vault__scrim"></span>
      </span>
      <span class="deck-vault__body">
        <span class="deck-vault__tag">${LOCK_SVG}<span>MEMBERS ONLY</span></span>
        <strong class="deck-vault__title">Want More?</strong>
        <span class="deck-vault__cta">Unlock Inside ↗</span>
      </span>
    `;
    bindAgeGate(vault, "vault_card", cfg.spotlight.icon, cfg.spotlight.handle);
    return vault;
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const ageModal = document.getElementById("ageModal");
  const ageConfirmBtn = document.getElementById("ageConfirmBtn");
  const inAppModal = document.getElementById("inAppModal");
  const dotsPointer = document.getElementById("dotsPointer");
  const vipListModal = document.getElementById("vipListModal");
  let pendingTargetUrl = buildTrackedUrl(cfg.spotlight.url, "vip_panel");

  function openLightbox(idx) {
    activePhotoIdx = idx;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const total = cfg.gallery.length;
    activePhotoIdx = (activePhotoIdx + total) % total;
    const item = cfg.gallery[activePhotoIdx];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCounter.textContent = `${item.alt}, ${activePhotoIdx + 1} of ${total}`;
  }

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => { activePhotoIdx -= 1; updateLightbox(); });
  document.getElementById("lightboxNext").addEventListener("click", () => { activePhotoIdx += 1; updateLightbox(); });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  lightbox.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 45) {
      activePhotoIdx += dx < 0 ? 1 : -1;
      updateLightbox();
    }
  }, { passive: true });

  function closeVipListModal() {
    vipListModal.hidden = true;
    document.body.style.overflow = "";
  }
  document.getElementById("vipListClose").addEventListener("click", closeVipListModal);
  vipListModal.addEventListener("click", (e) => { if (e.target === vipListModal) closeVipListModal(); });

  const inlineForm = document.getElementById("inlineVipForm");
  if (inlineForm) {
    inlineForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = document.getElementById("inlineVipEmail");
      const status = document.getElementById("inlineVipStatus");
      const btn = document.getElementById("inlineVipBtn");
      const email = (input.value || "").trim();
      if (!email) return;
      btn.disabled = true;
      const oldText = btn.textContent;
      btn.textContent = "Saving...";
      try {
        if (isHttpOrigin()) {
          const res = await fetch("/api/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, source: detectTrafficSource(), variant: activeVariant }),
          });
          if (!res.ok) throw new Error("Static mode");
        }
        sendServerEvent("click", "audience_channel");
        status.textContent = "You are on the VIP backup list.";
        input.value = "";
      } catch {
        status.textContent = "Backup signup is offline right now — follow @talulahmaeswitch or @Talulah_Mae for backup links.";
      } finally {
        btn.disabled = false;
        btn.textContent = oldText;
      }
    });
  }

  function isInAppBrowser() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "inapp") return true;
    const ua = navigator.userAgent || navigator.vendor || "";
    return /Instagram|FBAN|FBAV|FB_IAB|FB4A|FBIOS|TikTok|BytedanceWebview|Snapchat|Twitter|Line\/|KAKAOTALK|MicroMessenger/i.test(ua);
  }

  function isAgeVerified() {
    try { return localStorage.getItem(AGE_STORAGE_KEY) === "true"; } catch { return false; }
  }

  function setAgeVerified() {
    try { localStorage.setItem(AGE_STORAGE_KEY, "true"); } catch {}
  }

  function initAgeGate() {
    const defaultVip = buildTrackedUrl(cfg.spotlight.url, "vip_gate");
    document.getElementById("ageModalIcon").innerHTML = BRAND_SVGS[cfg.spotlight.icon] || "";
    document.getElementById("ageModalHandle").textContent = cfg.spotlight.handle;
    ageConfirmBtn.href = defaultVip;

    document.getElementById("inAppIcon").innerHTML = BRAND_SVGS[cfg.spotlight.icon] || "";
    document.getElementById("inAppHandle").textContent = cfg.spotlight.handle;

    document.getElementById("ageCancelBtn").addEventListener("click", closeAgeModal);
    ageModal.addEventListener("click", (e) => { if (e.target === ageModal) closeAgeModal(); });
    ageConfirmBtn.addEventListener("click", () => {
      setAgeVerified();
      setTimeout(closeAgeModal, 150);
    });

    document.getElementById("inAppCloseBtn").addEventListener("click", closeInAppModal);
    const inAppCopyBtn = document.getElementById("inAppCopyBtn");
    if (inAppCopyBtn) {
      inAppCopyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Link copied, paste into Safari or Chrome");
        } catch {
          showToast("Tap the top right menu to open in browser");
        }
      });
    }
    inAppModal.addEventListener("click", (e) => { if (e.target === inAppModal) closeInAppModal(); });
    document.getElementById("inAppContinueBtn").addEventListener("click", () => {
      closeInAppModal();
      openAgeModal(pendingTargetUrl);
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("go") === "1" && !isInAppBrowser()) {
      enterHubStep();
      openAgeModal(defaultVip);
    }
  }

  function openInAppModal(targetUrl, iconKey, handleText) {
    pendingTargetUrl = targetUrl || buildTrackedUrl(cfg.spotlight.url, "inapp_redirect");
    const iconEl = document.getElementById("inAppIcon");
    const handleEl = document.getElementById("inAppHandle");
    if (iconEl && iconKey) {
      iconEl.className = `official-icon official-icon--md official-icon--${iconKey}`;
      iconEl.innerHTML = BRAND_SVGS[iconKey] || BRAND_SVGS.onlyfans;
    }
    if (handleEl && handleText) handleEl.textContent = handleText;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("go", "1");
      url.searchParams.delete("preview");
      history.replaceState(null, "", url.toString());
    } catch {}
    inAppModal.hidden = false;
    dotsPointer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeInAppModal() {
    inAppModal.hidden = true;
    dotsPointer.hidden = true;
    document.body.style.overflow = "";
  }

  function openAgeModal(targetUrl, iconKey, handleText) {
    ageConfirmBtn.href = targetUrl || buildTrackedUrl(cfg.spotlight.url, "vip_gate");
    const iconEl = document.getElementById("ageModalIcon");
    const handleEl = document.getElementById("ageModalHandle");
    if (iconEl && iconKey) {
      iconEl.className = `official-icon official-icon--md official-icon--${iconKey}`;
      iconEl.innerHTML = BRAND_SVGS[iconKey] || BRAND_SVGS.onlyfans;
    }
    if (handleEl && handleText) handleEl.textContent = handleText;
    ageModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeAgeModal() {
    ageModal.hidden = true;
    document.body.style.overflow = "";
  }

  function bindAgeGate(linkEl, trackId, iconKey, handleText) {
    if (!linkEl) return;
    linkEl.onclick = (e) => {
      const targetUrl = linkEl.href || buildTrackedUrl(cfg.spotlight.url, "vip_panel");
      if (isInAppBrowser()) {
        e.preventDefault();
        openInAppModal(targetUrl, iconKey, handleText);
        return;
      }
      if (isAgeVerified()) {
        sendServerEvent("click", trackId || cfg.spotlight.id);
        return;
      }
      e.preventDefault();
      openAgeModal(targetUrl, iconKey, handleText);
    };
  }

  document.addEventListener("keydown", (e) => {
    if (!inAppModal.hidden && e.key === "Escape") { closeInAppModal(); return; }
    if (!ageModal.hidden && e.key === "Escape") { closeAgeModal(); return; }
    if (!vipListModal.hidden && e.key === "Escape") { closeVipListModal(); return; }
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") { activePhotoIdx -= 1; updateLightbox(); }
    if (e.key === "ArrowRight") { activePhotoIdx += 1; updateLightbox(); }
  });

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  document.getElementById("shareBtn").addEventListener("click", async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: cfg.profile.name, url: shareUrl }); return; } catch {}
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied");
    } catch {
      showToast(cfg.profile.handle);
    }
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function boot() {
    const gateBtn = document.getElementById("gateContinueBtn");
    if (gateBtn) gateBtn.addEventListener("click", enterHubStep);

    activeVariant = resolveVariant();
    applyThemePreset();
    initAgeGate();
    renderEntryGate();
    if (hasEnteredHub) renderStepTwo();

    await loadLiveOverrides();
    activeVariant = resolveVariant();
    applyThemePreset();
    renderEntryGate();
    if (hasEnteredHub) renderStepTwo();

    sendServerEvent("page_view", "hub");
  }

  boot();
})();
