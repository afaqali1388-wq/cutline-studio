# Cutline Studio

A free, browser-only script-to-video platform for YouTubers: 18 animation styles (stickman cartoon, hand-drawn whiteboard, kinetic typography, clean minimal, 2D/2.7D, 3D neon city cast and more), synced captions, a timeline editor, an auto-editor that cuts raw footage to a voiceover, a motion-graphics library, a thumbnail studio and creator tools. Everything renders on the viewer's device; no paid APIs.

## What's inside
- **Script to video**: 18 styles, including a lip-synced 2D explainer cast, big-head stickman cartoons with cartoon sets, a hand-drawn whiteboard (line art drawn by a marker hand), kinetic typography, clean minimal, 3D toon characters with painted faces, and a 3D neon city cast.
- **Script analysis**: every line is matched to the most specific props from a 1,900+ emoji keyword index (emojibase, MIT). Optional AI scene direction (Claude inside claude.ai, or the viewer's own free Gemini key on this site).
- **Text zone manager**: captions own the bottom strip; only one headline layer is shown at a time, so text never stacks.
- **Editor, Auto editor, Fix-it tools, Motion library (40+ animated graphics), Props & icons search (Iconify, 200k+ open-source icons when online), Thumbnail studio with feed preview and squint test, Retention Radar, Script X-Ray, Brand kit.**

## Before you launch
- Prices on the homepage (`src/01-body.html`, section `#pricing`) are placeholders, and the paid buttons say "Coming soon". Edit them and connect a payment provider when you are ready.

## Project layout
- `src/00-head.html` – page head and styles
- `src/01-body.html` – page markup
- `src/*.js` – engine and UI modules (concatenated in the order listed in `build.sh`)
- `build.sh` – builds `dist/index.html`
- `.github/workflows/deploy.yml` – builds and deploys to Cloudflare Pages on every push to `main`

## Build locally
```bash
bash build.sh
# open dist/index.html in Chrome or Edge
```

## Deploying to Cloudflare (pick ONE)

**Option A – Cloudflare Git integration (no secrets, recommended):**
Cloudflare dashboard → Workers & Pages → Create application → From Git repository → Continue with GitHub → pick this repo.
- Build command: `bash build.sh`
- Deploy command: `npx wrangler deploy`
- Branch: `main`

`wrangler.jsonc` tells Cloudflare to serve `dist/`. Every push to `main` then rebuilds and deploys automatically. If you use this, the GitHub Actions workflow stays idle (it only deploys when secrets are set).

**Option B – GitHub Actions:**
Add repository secrets `CLOUDFLARE_API_TOKEN` (permission: *Workers Scripts: Edit*) and `CLOUDFLARE_ACCOUNT_ID`. Every push to `main` builds and runs `wrangler deploy`.

## Notes
- On your own domain, AI writing falls back to the built-in templates (Claude AI features only work when the page is opened inside Claude). The Studio neural voice (Kokoro), microphone recording and downloads all work.
- Three.js loads from jsDelivr; fonts from Google Fonts.
