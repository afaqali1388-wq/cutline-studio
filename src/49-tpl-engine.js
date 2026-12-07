/* ============ TEMPLATE ENGINE: recipes (layout + motion + background + palette + fonts + slots) rendered live on canvas ============ */
const TPL_PAL = {
  Ember: { bg: '#120d0b', bg2: '#33170c', ink: '#fff6ec', ac: '#ff6a3d', ac2: '#ffc94a' },
  Lagoon: { bg: '#05161b', bg2: '#0b3a44', ink: '#eafffb', ac: '#2ee6c5', ac2: '#3d8bff' },
  Orchid: { bg: '#130a1e', bg2: '#341a52', ink: '#fbf2ff', ac: '#c46bff', ac2: '#ff5fa2' },
  Paper: { bg: '#f4efe6', bg2: '#e6dccb', ink: '#1d1a16', ac: '#e0452b', ac2: '#1f6feb' },
  Mono: { bg: '#0b0b0c', bg2: '#1f1f24', ink: '#f4f4f5', ac: '#ffffff', ac2: '#8b8b95' },
  Citrus: { bg: '#fffaeb', bg2: '#ffe7a3', ink: '#1b1b1b', ac: '#ff7a00', ac2: '#00a86b' },
  Midnight: { bg: '#060914', bg2: '#141d3d', ink: '#e8ecff', ac: '#5b8cff', ac2: '#a78bfa' },
  Forest: { bg: '#0a1410', bg2: '#173326', ink: '#effff4', ac: '#5ee08a', ac2: '#d9f99d' },
  Blush: { bg: '#fff1f2', bg2: '#ffd3da', ink: '#2b0f16', ac: '#ff4d6d', ac2: '#7c3aed' },
  Volt: { bg: '#090909', bg2: '#17171a', ink: '#fafafa', ac: '#d4ff3a', ac2: '#00e1ff' },
  Sand: { bg: '#efe4d2', bg2: '#d9c4a3', ink: '#2a2118', ac: '#b8572f', ac2: '#3f6f5a' },
  Arctic: { bg: '#eef6fb', bg2: '#cfe3f1', ink: '#0d2233', ac: '#0e7ac4', ac2: '#14b8a6' },
};
const TPL_FONTS = { syne: ['Syne', 'Inter'], anton: ['Anton', 'Inter'], serif: ['Playfair Display', 'Manrope'], bebas: ['Bebas Neue', 'Space Grotesk'], mont: ['Montserrat', 'Inter'], archivo: ['Archivo Black', 'Manrope'], poppins: ['Poppins', 'Poppins'], mono: ['Rubik Mono One', 'Space Grotesk'], oswald: ['Oswald', 'Inter'], marker: ['Permanent Marker', 'Manrope'], comic: ['Bangers', 'Poppins'], tight: ['Inter Tight', 'Inter'] };
const TPL_FONT_NAMES = { syne: 'Syne · modern', anton: 'Anton · bold condensed', serif: 'Playfair · elegant serif', bebas: 'Bebas · display caps', mont: 'Montserrat · clean', archivo: 'Archivo · heavy', poppins: 'Poppins · friendly', mono: 'Rubik Mono · techy', oswald: 'Oswald · news', marker: 'Marker · handmade', comic: 'Bangers · comic', tight: 'Inter Tight · minimal' };
const TPL_BG_NAMES = { mesh: 'Flowing gradient', grid: 'Perspective grid', rays: 'Sun rays', dots: 'Dot matrix', aurora: 'Aurora bands', stripes: 'Moving stripes', solid: 'Solid + grain', bokeh: 'Soft bokeh', paper: 'Paper texture', spot: 'Spotlight', waves: 'Line waves', confetti: 'Confetti' };
/* ---------- kit ---------- */
const TK = {
  ap: (lt, t0, d = .6) => clamp((lt - t0) / d),
  out: (lt, D, d = .5) => clamp((D - lt) / d),
  S: (W, H) => Math.min(W, H),
  rgba(hex, a) { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; },
  font(d, which = 'h') { return (TPL_FONTS[d.font] || TPL_FONTS.syne)[which === 'h' ? 0 : 1]; },
  /* fitted, wrapped text; returns the box used */
  text(x, s, o) { s = String(s ?? ''); if (!s) return { h: 0, size: 0 }; const fam = o.fam, wt = o.wt || 800; const maxW = o.w, maxH = o.h || o.w; const lh = o.lh || 1.08;
    const r = fitFont(x, s, fam, wt, maxW, maxH, o.size || 200, lh); const size = r.size; x.save(); x.font = `${wt} ${size}px "${fam}"`; x.fillStyle = o.color || '#fff'; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.alpha != null) x.globalAlpha *= o.alpha; if (o.shadow) { x.shadowColor = o.shadow; x.shadowBlur = size * .25; }
    if ('letterSpacing' in x && o.track) x.letterSpacing = (o.track * size) + 'px'; const n = r.lines.length; const y0 = o.y - (n - 1) * size * lh / 2;
    r.lines.forEach((ln, i) => { const yy = y0 + i * size * lh; if (o.stroke) { x.lineWidth = o.stroke * size; x.strokeStyle = o.strokeColor || '#000'; x.lineJoin = 'round'; x.strokeText(ln, o.x, yy); } if (!o.outlineOnly) x.fillText(ln, o.x, yy); }); x.restore(); return { h: n * size * lh, size, lines: r.lines }; },
  /* cover-fit an image into a box with optional zoom/pan/radius */
  img(x, im, bx, by, bw, bh, o = {}) { if (!im) return; const iw = im.naturalWidth || im.videoWidth || im.width, ih = im.naturalHeight || im.videoHeight || im.height; if (!iw) return; const z = o.z || 1; const s = Math.max(bw / iw, bh / ih) * z;
    x.save(); if (o.r) { roundRect(x, bx, by, bw, bh, o.r); x.clip(); } else { x.beginPath(); x.rect(bx, by, bw, bh); x.clip(); } const dw = iw * s, dh = ih * s; x.drawImage(im, bx + (bw - dw) / 2 + (o.px || 0) * bw, by + (bh - dh) / 2 + (o.py || 0) * bh, dw, dh); x.restore(); },
  logo(x, im, cx, cy, size, alpha = 1) { if (!im) return; const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw) return; const s = size / Math.max(iw, ih); x.save(); x.globalAlpha *= alpha; x.drawImage(im, cx - iw * s / 2, cy - ih * s / 2, iw * s, ih * s); x.restore(); },
  pill(x, cx, cy, w, h, fill) { x.fillStyle = fill; roundRect(x, cx - w / 2, cy - h / 2, w, h, h / 2); x.fill(); },
  star(x, cx, cy, r1, r2, n, rot = 0) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); },
  grain(x, W, H, a = .05, seed = 1) { const R = rng(seed + Math.floor(performance.now() / 80)); x.save(); x.globalAlpha = a; for (let i = 0; i < 260; i++) { x.fillStyle = R() > .5 ? '#fff' : '#000'; x.fillRect(R() * W, R() * H, 2, 2); } x.restore(); },
};
/* ---------- backgrounds ---------- */
const TPL_BG = {
  solid(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 1.6); g.addColorStop(0, TK.rgba(p.bg2, .55)); g.addColorStop(1, TK.rgba(p.bg, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); TK.grain(x, W, H, .035); },
  mesh(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const S = Math.max(W, H); [[p.ac, .22, .3, .45], [p.ac2, .78, .7, .5], [p.bg2, .5, .2, .7]].forEach(([c, fx, fy, r], i) => { const cx = W * (fx + .12 * Math.sin(t * .5 + i * 2)), cy = H * (fy + .12 * Math.cos(t * .4 + i)); const g = x.createRadialGradient(cx, cy, 0, cx, cy, S * r); g.addColorStop(0, TK.rgba(c, .55)); g.addColorStop(1, TK.rgba(c, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); }); },
  grid(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const hz = H * .55; const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, p.bg); g.addColorStop(1, TK.rgba(p.ac, .25)); x.fillStyle = g; x.fillRect(0, 0, W, hz);
    x.strokeStyle = TK.rgba(p.ac, .45); x.lineWidth = Math.max(1, W / 900); for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(W / 2 + i * W * .02, hz); x.lineTo(W / 2 + i * W * .16, H); x.stroke(); } for (let k = 0; k < 14; k++) { const f = ((k + (t * .9) % 1) / 14); const y = hz + (H - hz) * f * f; x.globalAlpha = f; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.globalAlpha = 1; },
  rays(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); x.rotate(t * .12); const R = Math.hypot(W, H); x.fillStyle = TK.rgba(p.bg2, .9); for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * TAU / 18, i * TAU / 18 + TAU / 36); x.fill(); } x.restore(); const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R / 2); g.addColorStop(0, TK.rgba(p.ac, .25)); g.addColorStop(1, TK.rgba(p.bg, .6)); x.fillStyle = g; x.fillRect(0, 0, W, H); },
  dots(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const s = TK.S(W, H) / 22; for (let yy = s / 2; yy < H; yy += s) for (let xx = s / 2; xx < W; xx += s) { const d = Math.hypot(xx - W / 2, yy - H / 2) / Math.hypot(W, H); const r = s * .16 * (1 + .6 * Math.sin(t * 2 - d * 14)); x.fillStyle = TK.rgba(p.ac, .18 + .2 * Math.sin(t * 2 - d * 14)); x.beginPath(); x.arc(xx, yy, Math.max(.5, r), 0, TAU); x.fill(); } },
  aurora(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); [p.ac, p.ac2, p.bg2].forEach((c, i) => { x.beginPath(); x.moveTo(0, H); for (let k = 0; k <= 40; k++) { const xx = W * k / 40; x.lineTo(xx, H * (.45 + i * .1) + Math.sin(k * .35 + t * (.6 + i * .2) + i) * H * .08); } x.lineTo(W, H); x.closePath(); const g = x.createLinearGradient(0, H * .3, 0, H); g.addColorStop(0, TK.rgba(c, .5)); g.addColorStop(1, TK.rgba(c, 0)); x.fillStyle = g; x.fill(); }); },
  stripes(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const s = TK.S(W, H) / 9; x.save(); x.strokeStyle = TK.rgba(p.bg2, 1); x.lineWidth = s * .35; const off = (t * s * .6) % s; for (let k = -H; k < W + H; k += s) { x.beginPath(); x.moveTo(k + off, 0); x.lineTo(k + off - H, H); x.stroke(); } x.restore(); },
  bokeh(x, W, H, t, p) { TPL_BG.solid(x, W, H, t, p); const R = rng(7); for (let i = 0; i < 26; i++) { const r = TK.S(W, H) * (.03 + R() * .09); const cx = (R() * W + t * 14 * (R() - .5) * 4 + W) % W, cy = (R() * H - t * 10 * (.5 + R()) + H * 2) % H; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); const c = R() > .5 ? p.ac : p.ac2; g.addColorStop(0, TK.rgba(c, .32)); g.addColorStop(1, TK.rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); } },
  paper(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const R = rng(3); x.fillStyle = TK.rgba(p.ink, .05); for (let i = 0; i < 900; i++) x.fillRect(R() * W, R() * H, 1.5, 1.5); x.strokeStyle = TK.rgba(p.ink, .06); x.lineWidth = 1; for (let i = 0; i < 30; i++) { const y = R() * H; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y + (R() - .5) * 8); x.stroke(); } },
  spot(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); const cx = W * (.5 + .18 * Math.sin(t * .6)), g = x.createRadialGradient(cx, H * .45, 0, cx, H * .45, TK.S(W, H) * .75); g.addColorStop(0, TK.rgba(p.bg2, 1)); g.addColorStop(.5, TK.rgba(p.bg2, .35)); g.addColorStop(1, TK.rgba(p.bg, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); TK.grain(x, W, H, .03); },
  waves(x, W, H, t, p) { x.fillStyle = p.bg; x.fillRect(0, 0, W, H); x.lineWidth = Math.max(1, TK.S(W, H) / 400); for (let i = 0; i < 22; i++) { x.strokeStyle = TK.rgba(i % 2 ? p.ac : p.ac2, .08 + i / 22 * .18); x.beginPath(); for (let k = 0; k <= 60; k++) { const xx = W * k / 60; x.lineTo(xx, H * .2 + i * H * .03 + Math.sin(k * .2 + t + i * .3) * H * .04); } x.stroke(); } },
  confetti(x, W, H, t, p) { TPL_BG.solid(x, W, H, t, p); const R = rng(11); const cols = [p.ac, p.ac2, p.ink]; for (let i = 0; i < 70; i++) { const cx = R() * W, sp = .3 + R(); const cy = ((R() * H + t * H * .12 * sp) % (H * 1.1)) - H * .05; x.save(); x.translate(cx, cy); x.rotate(t * (R() - .5) * 4 + R() * 6); x.fillStyle = TK.rgba(cols[i % 3], .75); const s = TK.S(W, H) * .012; x.fillRect(-s, -s * .4, s * 2, s * .8); x.restore(); } },
};
/* brand kit (stored by Creator tools / Brand kit page) */
function brandInfo() { const B = typeof BRAND !== 'undefined' ? BRAND : {}; const logoEl = B.logoImg && (B.logoImg.naturalWidth || 0) > 0 ? B.logoImg : null; const markEl = B.markImg && (B.markImg.naturalWidth || 0) > 0 ? B.markImg : null; return { markEl, slogan: B.slogan || '', name: B.name || '', colors: [B.c1, B.c2, B.c3, B.c4].filter(Boolean), font: B.font || '', logoEl, has: !!(B.c1 || B.name || logoEl) }; }
/* ---------- default media (placeholder photo / logo) ---------- */
const TPL_CACHE = { ph: {}, logo: null, pts: new WeakMap() };
function tplPlaceholder(i, kind) { const key = (kind || ['ocean', 'city', 'mountains', 'forest', 'desert', 'neon'][i % 6]) + i; if (TPL_CACHE.ph[key]) return TPL_CACHE.ph[key]; const c = makeCanvas(960, 640); const x = c.getContext('2d');
  try { renderStock(x, 960, 640, key.replace(/\d+$/, ''), i * 7 + 3, { z: 1, x: 0, y: 0, r: 0 }, { tm: 2 }); } catch (_) { const g = x.createLinearGradient(0, 0, 960, 640); g.addColorStop(0, `hsl(${i * 57 % 360},60%,55%)`); g.addColorStop(1, `hsl(${(i * 57 + 80) % 360},60%,25%)`); x.fillStyle = g; x.fillRect(0, 0, 960, 640); }
  TPL_CACHE.ph[key] = c; return c; }
function tplDefaultLogo(name) { const brand = brandInfo(); if (brand.markEl || brand.logoEl) return brand.markEl || brand.logoEl; const nm = name || brand.name || 'Cutline'; if (TPL_CACHE.logo && TPL_CACHE.logo._n === nm) return TPL_CACHE.logo;
  const c = makeCanvas(512, 512), x = c.getContext('2d'); const g = x.createLinearGradient(60, 60, 452, 452); g.addColorStop(0, '#8b5cf6'); g.addColorStop(1, '#ec4899'); x.fillStyle = g; roundRect(x, 56, 56, 400, 400, 110); x.fill();
  x.fillStyle = '#fff'; x.font = '800 230px "Syne"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nm.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase(), 256, 268); c._n = nm; TPL_CACHE.logo = c; return c; }
function tplLogoPoints(im, n = 900) { if (TPL_CACHE.pts.has(im)) return TPL_CACHE.pts.get(im); const S = 120; const c = makeCanvas(S, S), x = c.getContext('2d'); const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; const s = S / Math.max(iw, ih); x.drawImage(im, (S - iw * s) / 2, (S - ih * s) / 2, iw * s, ih * s);
  let d; try { d = x.getImageData(0, 0, S, S).data; } catch (_) { d = null; } const pts = []; if (d) for (let y = 0; y < S; y += 2) for (let xx = 0; xx < S; xx += 2) { const k = (y * S + xx) * 4; if (d[k + 3] > 120) pts.push([xx / S - .5, y / S - .5, `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`]); }
  const R = rng(5); while (pts.length > n) pts.splice(Math.floor(R() * pts.length), 1); TPL_CACHE.pts.set(im, pts); return pts; }
/* load the saved brand images at start-up (Creator tools used to do this only when opened) */
(() => { try { if (BRAND.logo && !(BRAND.logoImg && BRAND.logoImg.src)) { BRAND.logoImg = new Image(); BRAND.logoImg.src = BRAND.logo; } if (BRAND.mark && !(BRAND.markImg && BRAND.markImg.src)) { BRAND.markImg = new Image(); BRAND.markImg.src = BRAND.mark; } } catch (_) {} })();
