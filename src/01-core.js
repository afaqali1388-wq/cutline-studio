/* ============ CORE: math, easing, random, palettes, text helpers ============ */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const E = {
  lin: t => t,
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1,
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i; const r = n => { const s = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return s - Math.floor(s); }; const u = f * f * (3 - 2 * f); return lerp(r(i), r(i + 1), u) * 2 - 1; }
const uid = () => Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmtT = s => { s = Math.max(0, s); const m = Math.floor(s / 60), x = s - m * 60; return `${m}:${x < 10 ? '0' : ''}${x.toFixed(1)}`; };
const fmtTS = s => { s = Math.floor(s); const m = Math.floor(s / 60), x = s % 60; return `${m}:${x < 10 ? '0' : ''}${x}`; };

function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; }
function mix(h1, h2, t) { const a = hexToRgb(h1), b = hexToRgb(h2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }
const shade = (h, t) => t > 0 ? mix(h, '#ffffff', t) : mix(h, '#000000', -t);

/* Curated palettes (name, bg, ink, accents...) */
const PALETTES = {
  'Creator Pop': { bg: '#FFF4E0', ink: '#1B1B1F', a: ['#FF5A36', '#1F7AE0', '#FFC53D', '#18B87A', '#9B5DE5'] },
  'Midnight': { bg: '#0F1226', ink: '#F4F1EA', a: ['#5CE1E6', '#FF6B8B', '#FFD166', '#7B8CFF', '#B8F28F'] },
  'Paper': { bg: '#F6F1E7', ink: '#22201C', a: ['#2B59C3', '#D7263D', '#1B998B', '#F4A259', '#3D3B8E'] },
  'Mint Studio': { bg: '#E6F7F1', ink: '#0F2A2E', a: ['#00A88F', '#FF7A59', '#2D5BFF', '#FFC233', '#F25CA2'] },
  'Sunset': { bg: '#2A1636', ink: '#FFF3E6', a: ['#FF7B54', '#FFB26B', '#FFD56F', '#E84A5F', '#6A4C93'] },
  'Mono': { bg: '#F2F2F2', ink: '#111111', a: ['#111111', '#555555', '#E63946', '#999999', '#333333'] },
  'Forest': { bg: '#EEF3E2', ink: '#1E2B1A', a: ['#3A7D44', '#F2A541', '#9DC183', '#C1440E', '#264653'] },
};

/* Fonts used across titles, captions, thumbnails */
const FONTS = ['Anton', 'Bebas Neue', 'Archivo Black', 'Poppins', 'Montserrat', 'Bangers', 'Permanent Marker', 'Playfair Display', 'Oswald', 'Space Grotesk', 'Caveat', 'Rubik Mono One', 'Syne', 'Inter'];

function wrapText(ctx, text, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function fitFont(ctx, text, font, weight, maxW, maxH, maxSize, lineH = 1.05) {
  let size = maxSize, lines;
  for (; size > 10; size -= 2) { ctx.font = `${weight} ${size}px "${font}"`; lines = wrapText(ctx, text, maxW); if (lines.length * size * lineH <= maxH && lines.every(l => ctx.measureText(l).width <= maxW)) break; }
  return { size, lines };
}
function roundRect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* Split script into scenes: by blank lines, else by sentences grouped to ~22 words */
function splitScript(text) {
  text = String(text || '').replace(/\r/g, '').trim(); if (!text) return [];
  let paras = text.split(/\n\s*\n/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out = [];
  for (const p of paras) {
    const sents = p.match(/[^.!?]+[.!?]*["')\]]*/g) || [p]; let cur = '';
    for (let s of sents) { s = s.trim(); if (!s) continue; const n = (cur + ' ' + s).trim().split(' ').length; if (cur && n > 24) { out.push(cur); cur = s; } else cur = (cur + ' ' + s).trim(); }
    if (cur) out.push(cur);
  }
  return out;
}
const STOP = new Set('actually basically literally simply here there almost always maybe often every really make made get got one first second third next thing things way lot much many even still well back going want need know like look see say said take come came give put keep let seem today a an the and or but if then so to of in on at by for with from as is are was were be been being it its this that these those you your we our they their he she his her i me my not no yes do does did have has had will would can could should just than too very also into over under about after before more most such what when where which who why how all any each few other some only own same up down out off again further once here there both because while until'.split(' '));
function keywords(text, n = 6) {
  const f = {}; (String(text).toLowerCase().match(/[a-z']{3,}/g) || []).forEach(w => { if (!STOP.has(w)) f[w] = (f[w] || 0) + 1; });
  return Object.entries(f).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, n).map(e => e[0]);
}
/* Short punchy title from a sentence */
function punchTitle(text, max = 4) {
  const nm = String(text).match(/(\$?\d[\d,.]*%?)\s+([A-Za-z]+)/); if (nm && !STOP.has(nm[2].toLowerCase())) return (nm[1] + ' ' + nm[2]).toUpperCase();
  const kk = keywords(text, 2); if (kk.length) return kk.slice(0, Math.min(max, 2)).join(' ').toUpperCase();
  const k = keywords(text, 8); const words = String(text).replace(/[^\w\s'%$-]/g, '').split(/\s+/);
  const num = words.find(w => /\d/.test(w));
  const picks = []; if (num) picks.push(num);
  for (const w of words) { if (picks.length >= max) break; if (k.includes(w.toLowerCase()) && !picks.includes(w)) picks.push(w); }
  return picks.join(' ').toUpperCase() || words.slice(0, max).join(' ').toUpperCase();
}
const toast = (msg, kind = '') => { const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700); };
