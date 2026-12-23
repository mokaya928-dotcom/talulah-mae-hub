# Talulah Mae — Studio Link Hub & Analytics Platform

Two-step, mobile-first creator & studio link hub with an SFW opening age gate, Instagram/TikTok in-app browser breakout helper, multi-platform studio directory (VIP, Free, Fansly, Clips4Sale, VR180), private highlight/reel UTM campaign tracking, and `/admin` dashboard.

## Structure
- `public/index.html` — Step 1 light 18+ opening gate + Step 2 Studio Hub (identical content for every visitor)
- `public/config.js` — Single configuration file for creator profile, images, platforms, highlights, and links
- `public/app.js` — Gate controller, in-app browser breakout guide, highlight previews, and server tracking
- `public/styles.css` — Luxury liquid-glass studio styling (light Step 1 gate + dark/plum/rose studio theme)
- `public/admin.html` — Private analytics & highlight/reel UTM link builder + live editor
- `api/hub.js` & `src/worker.js` — Vercel Edge / Cloudflare Worker backend with Redis/KV storage

## Deploy on Vercel
1. Import `talulah-mae-hub` into Vercel (no build command needed; output directory is `public`).
2. Attach an Upstash Redis database in Project -> Storage.
3. Add `ADMIN_KEY` (24+ random characters) in Project -> Settings -> Environment Variables, then redeploy.
4. Swap placeholder SFW visuals in `public/config.js` or upload directly inside `/admin`.
