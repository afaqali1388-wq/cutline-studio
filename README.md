# Cutline Studio

A free, browser-only script-to-video platform for YouTubers: 18 animation styles (stickman cartoon, hand-drawn whiteboard, kinetic typography, clean minimal, 2D/2.7D, 3D neon city cast and more), synced captions, a timeline editor, an auto-editor that cuts raw footage to a voiceover, a motion-graphics library, a thumbnail studio and creator tools. Everything renders on the viewer's device; no paid APIs.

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

**Option A – Cloudflare Git integration (no secrets):**
Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
Build command: `bash build.sh` · Build output directory: `dist` · Production branch: `main`.
Every push to `main` then deploys automatically. (You can delete the GitHub workflow if you use this.)

**Option B – GitHub Actions:**
Add two repository secrets (Settings → Secrets and variables → Actions):
- `CLOUDFLARE_API_TOKEN` – a token with the *Cloudflare Pages: Edit* permission
- `CLOUDFLARE_ACCOUNT_ID` – shown on the right side of your Cloudflare dashboard

Every push to `main` builds and deploys to the `cutline-studio` Pages project (created on the first run).

## Notes
- On your own domain, AI writing falls back to the built-in templates (Claude AI features only work when the page is opened inside Claude). The Studio neural voice (Kokoro), microphone recording and downloads all work.
- Three.js loads from jsDelivr; fonts from Google Fonts.
