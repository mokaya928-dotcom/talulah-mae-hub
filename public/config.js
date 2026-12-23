/**
 * Talulah Mae Studio Hub Configuration
 * Swap images, links, studio platforms, and socials here or override live via /admin.
 */
window.CREATOR_CONFIG = {
  /**
   * Accent preset: "studio" | "rose" | "onlyfans" | "champagne" | "crimson" | "violet" | "ice" | "minimal"
   */
  theme: "studio",

  /**
   * Privacy-friendly analytics
   */
  analytics: {
    cloudflareBeaconToken: "",
    plausibleDomain: "",
    useWorkerTracking: true,
  },

  /**
   * Step 1 Opening Gate (light, neutral SFW screen before entering the studio hub)
   */
  entryGate: {
    enabled: true,
    photo: "assets/studio-avatar.svg",
    title: "Talulah Mae",
    subtitle: "Official Links & Studio Directory",
    buttonText: "I'm 18+, continue",
    reportLabel: "Report",
    reportUrl: "report.html",
    privacyLabel: "Privacy",
    privacyUrl: "privacy.html",
  },

  /**
   * Consistent presentation for every visitor (or enable abTest in /admin when ready)
   */
  abTest: {
    enabled: false,
    variants: {
      A: {
        label: "Studio Portrait",
        heroImage: "assets/studio-avatar.svg",
        heroPosition: "center 20%",
        cta: "Enter VIP Page",
      },
      B: {
        label: "Studio Preview",
        heroImage: "assets/preview-3.svg",
        heroPosition: "center 20%",
        cta: "Unlock Full Archive",
      },
    },
  },

  profile: {
    name: "Talulah Mae",
    handle: "@Talulah_Mae",
    verified: true,
    badgeText: "Official Studio Hub",
    tagline: "Couple & studio productions — behind-the-scenes highlights, VR180 releases, and all verified links in one place.",
    coverImage: "assets/studio-cover.svg",
    heroImage: "assets/studio-avatar.svg",
    heroPosition: "center 20%",
  },

  spotlight: {
    id: "onlyfans_vip",
    platform: "OnlyFans",
    badge: "VIP MEMBERSHIP",
    title: "OnlyFans VIP",
    handle: "@fit_elf_tal",
    description: "Full-length studio productions, weekly couple drops, and direct 1-on-1 chat.",
    highlights: ["Full-length releases", "Weekly drops", "@fit_elf_tal"],
    cta: "Enter VIP Page",
    url: "https://onlyfans.com/fit_elf_tal",
    vaultTeaser: "assets/preview-3.svg",
    icon: "onlyfans",
  },

  /**
   * Secondary Free Page Tier (separates free teaser feed from VIP)
   */
  freeFeed: {
    enabled: true,
    id: "onlyfans_free",
    badge: "FREE PAGE",
    title: "OnlyFans Free",
    handle: "@naughtytalulah",
    description: "Free teasers, release announcements, and preview clips.",
    cta: "Follow Free",
    url: "https://onlyfans.com/naughtytalulah/c75",
    icon: "onlyfans",
  },

  /**
   * Studio Highlights (3-column strip under spotlight)
   */
  studioHighlights: [
    {
      title: "Studio Productions",
      note: "Full-length duo sets and uncensored archive releases.",
    },
    {
      title: "VR180 Immersive",
      note: "High-resolution 180-degree VR releases across major studios.",
    },
    {
      title: "Tracked Highlights",
      note: "Weekly edited reels & teaser drops linked right to our hubs.",
    },
  ],

  /**
   * Multi-Platform Studio Channels (Fansly, Clips4Sale, VR180 Libraries)
   * Note: Labels stay clean/SFW for social-link compliance while routing directly to each studio store.
   */
  studios: [
    {
      id: "fansly",
      name: "Fansly",
      tag: "SUBSCRIPTION",
      handle: "@fitelftal",
      note: "Tiered memberships & exclusive feed",
      url: "https://fans.ly/fitelftal",
      icon: "fansly",
      active: true,
    },
    {
      id: "clips4sale",
      name: "Clips4Sale Studio",
      tag: "CLIP STORE",
      handle: "Studio #420683",
      note: "On-demand individual scene store",
      url: "https://www.clips4sale.com/studio/420683/naughtytalulah",
      icon: "clip",
      active: true,
    },
    {
      id: "vr_slr",
      name: "VR180 Library",
      tag: "IMMERSIVE VR",
      handle: "SexLikeReal Studio",
      note: "Latest VR180 studio releases",
      url: "https://www.sexlikereal.com/studios/naughty-talulah-vr-1131?sort=mostRecent",
      icon: "vr",
      active: true,
    },
    {
      id: "vr_catalog",
      name: "VR Studio Catalog",
      tag: "NEW RELEASES",
      handle: "VR Studio Feed",
      note: "Full 3D/VR catalog & updates",
      url: "https://vrporn.com/studio/naughty-talulah-vr/?category=new",
      icon: "vr",
      active: true,
    },
  ],

  /**
   * Own Your Audience: VIP Backup List
   */
  audienceChannel: {
    enabled: true,
    mode: "email",
    platform: "Private Studio VIP List",
    note: "Join free for new release alerts and direct backup links if a social account changes.",
    cta: "Get Release Alerts",
    url: "",
    icon: "telegram",
  },

  /**
   * Official Social Accounts
   */
  socials: [
    {
      id: "instagram",
      platform: "Instagram",
      handle: "@talulahmaeswitch",
      note: "Daily stories, reels & highlights",
      url: "https://www.instagram.com/talulahmaeswitch",
      icon: "instagram",
      active: true,
    },
    {
      id: "x",
      platform: "X",
      handle: "@Talulah_Mae",
      note: "Teasers, announcements & studio updates",
      url: "https://www.x.com/Talulah_Mae",
      icon: "x",
      active: true,
    },
    {
      id: "tiktok",
      platform: "TikTok",
      handle: "@talulahmae",
      note: "Short clips & trends",
      url: "https://www.tiktok.com/",
      icon: "tiktok",
      active: false,
    },
    {
      id: "telegram",
      platform: "Telegram",
      handle: "Backup Channel",
      note: "Direct drop alerts & backup links",
      url: "https://t.me/",
      icon: "telegram",
      active: false,
    },
  ],

  /**
   * SFW Preview Gallery (Swap with approved SFW photos via config.js or /admin)
   */
  gallery: [
    { src: "assets/preview-1.svg", alt: "Studio Reel", pos: "center 20%" },
    { src: "assets/preview-2.svg", alt: "VR180 Teaser", pos: "center 20%" },
    { src: "assets/preview-4.svg", alt: "Studio Set", pos: "center 20%" },
    { src: "assets/preview-3.svg", alt: "VIP Archive", pos: "center 20%" },
  ],

  legal: {
    contactUrl: "https://www.instagram.com/talulahmaeswitch",
    contactLabel: "Contact",
  },
};
