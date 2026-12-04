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


## Script-to-video planner (`/api/plan`)

The site now runs a small Cloudflare Worker (`worker/`) in front of the static files. `POST /api/plan` asks free AI providers what every scene must show; when none answers, the browser plans on the device with the topic dictionary (`src/41-topics.js`), so the tool works with zero keys.

**Add keys** in Cloudflare → Workers & Pages → cutline-studio → Settings → Variables and secrets (type: Secret). Every key is optional; a missing key removes that provider:
`GEMINI_API_KEY` (+ `_2`.. `_9`), `GROQ_API_KEY` (+ `_2`..), `GITHUB_MODELS_TOKEN`, `CEREBRAS_API_KEY`, `SAMBANOVA_API_KEY`, `MISTRAL_API_KEY`, `POLLINATIONS_KEY`, `OPENROUTER_API_KEY` (only `:free` models are ever used), `COHERE_API_KEY`, `NVIDIA_API_KEY`, `NEBIUS_API_KEY`, `NOVITA_API_KEY`, `HYPERBOLIC_API_KEY`, `VERCEL_AI_GATEWAY_KEY`, `ZAI_API_KEY`, `HF_TOKEN`.
Optional overrides: `GEMINI_PLAN_MODEL`, `GROQ_PLAN_MODEL`, `GITHUB_MODEL`, `OPENROUTER_MODEL`, `PLAN_HEDGE_MS`, and daily caps `CAP_<PROVIDER>` (e.g. `CAP_GEMINI=300`).

**Check it:** open `https://cutline-studio.afaqali1388.workers.dev/api/plan?check=1` to see which provider answered and why each one before it failed.

Workers AI is not bound on purpose (on a paid Workers plan it bills past the free amount). Plans are cached 24 h in the free KV namespace `cutline-cache`.

## Stock footage (`/api/stock`, `/api/media`, `/api/vpick`)

Stock styles search free libraries through the Worker (keys never reach the browser) and play the media through `/api/media` so the canvas can export it.
Keyless libraries work out of the box: Wikimedia Commons, Openverse (photos), NASA (space lines only). Add free keys for the big libraries: `PIXABAY_KEY`, `PEXELS_KEY`, `UNSPLASH_KEY` (credit is stored per scene and the Unsplash download ping is sent automatically), `COVERR_KEY`.
The vision check uses `GEMINI_API_KEY` (+ `_2`..), then `GROQ_API_KEY`; without them the tag ranking decides.

## Explainer, thumbnails, export and limits

- **Explainer motion graphics** style: every line is analysed on the device (numbers, years, %, places, lists, comparisons, cause and effect, questions...) and drawn as one of ~30 layouts (counter, donut, bars, line, timeline, list, compare, flow, map, route, pictogram, pie, gauge, stats, cycle, funnel, pyramid, venn, presenter, stick figure, photo...). The editor's **New layout** button cycles through the other layouts that fit. Maps use world-atlas (ISC).
- **Thumbnails**: `POST /api/thumbplan` returns 4 concepts (hook, layout, palette, scene, badge); "Generate again" never repeats a hook. Without AI the device writes hooks from the script. Optional `GEMINI_THUMB_MODEL`.
- **Export**: MP4 encoded in the browser with WebCodecs + mediabunny (H.264, then VP9/AV1), sound mixed offline; falls back to real-time WebM recording when the browser cannot encode. A credits file is saved with stock footage.
- **Daily limit**: `/api/usage` counts video seconds per device + IP. Set `FREE_SECONDS_PER_DAY` (default 1800 = 30 min). Scripts longer than what's left are trimmed with a notice. The AI endpoints are rate-limited per IP.
