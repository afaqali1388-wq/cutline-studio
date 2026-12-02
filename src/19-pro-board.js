/* ============ PRO WHITEBOARD: SVG line art drawn stroke-by-stroke by a marker hand ============ */
const LINEART = {
  thinker: { box: [60, 30, 320, 370], paths: [
    'M150 112 C138 70 172 40 205 50 C226 30 262 38 270 62 C288 72 292 98 279 116 C270 102 254 94 238 99 C222 88 198 90 184 101 C170 94 157 99 150 112 Z',
    'M153 108 C146 142 150 176 165 199 C180 221 205 233 228 229 C250 225 268 206 274 181 C280 156 280 130 277 113',
    'M277 140 C293 134 298 160 281 171',
    'M178 141 C188 134 200 134 209 139', 'M232 138 C242 133 254 134 263 141',
    'M183 154 C191 148 201 148 207 155', 'M237 153 C245 147 255 147 261 154',
    'M195 156 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'M249 155 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
    'M221 154 C219 169 214 179 222 183 C226 185 230 183 233 180',
    'MOUTH',
    'M190 226 L187 262', 'M251 222 L255 258',
    'M187 260 C150 264 110 277 86 302 C70 320 64 352 62 400', 'M255 257 C293 263 331 273 353 299 C369 319 375 353 377 400',
    'M187 261 C204 282 238 284 255 258',
    'M118 400 C126 352 148 304 172 266 C181 250 195 236 210 232', 'M162 400 C170 362 186 326 204 292',
    'M210 232 C222 230 230 238 224 247 C218 255 208 259 200 266', 'M204 292 C214 282 222 266 222 252',
    'M210 233 C212 216 206 206 197 201', 'M93 338 C110 352 142 356 165 345'] },
  bulb: { box: [0, 0, 100, 100], paths: ['M50 14 C30 14 20 30 22 44 C24 56 34 62 36 72 L64 72 C66 62 76 56 78 44 C80 30 70 14 50 14', 'M38 78 L62 78', 'M40 84 L60 84', 'M44 90 L56 90', 'M44 70 L44 52 C44 46 56 46 56 52 L56 70', 'M50 2 L50 8', 'M14 16 L20 21', 'M86 16 L80 21', 'M6 44 L13 44', 'M94 44 L87 44'] },
  laptop: { box: [0, 0, 100, 100], paths: ['M18 22 L82 22 L82 64 L18 64 Z', 'M22 26 L78 26 L78 60 L22 60 Z', 'M8 70 L92 70 L86 80 L14 80 Z', 'M42 74 L58 74'] },
};
const _pl = {}; let _svgHost = null;
function pathInfo(d) { if (_pl[d]) return _pl[d]; if (!_svgHost) { _svgHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); _svgHost.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); document.body.appendChild(_svgHost); }
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); _svgHost.appendChild(p); let len = 0; try { len = p.getTotalLength(); } catch (e) { len = 100; } return (_pl[d] = { el: p, len, p2: new Path2D(d) }); }
/* draw a set of svg paths progressively; returns tip in local coords */
function drawLineArt(ctx, paths, prog, lw) {
  const infos = paths.map(pathInfo); const tot = infos.reduce((a, b) => a + b.len, 0); let rem = tot * prog, tip = null;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141414'; ctx.lineWidth = lw;
  for (const inf of infos) { if (rem <= 0) break; const k = Math.min(1, rem / inf.len); rem -= inf.len; if (k >= 1) { ctx.setLineDash([]); ctx.stroke(inf.p2); } else { ctx.setLineDash([inf.len * k, inf.len * 2]); ctx.stroke(inf.p2); ctx.setLineDash([]); try { const pt = inf.el.getPointAtLength(inf.len * k); tip = [pt.x, pt.y]; } catch (e) { } } }
  ctx.setLineDash([]); return tip;
}
function markerHand(ctx, x, y, s, tm) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.62 + Math.sin(tm * 11) * .03); const k = s / 100;
  ctx.scale(k, k);
  // marker
  ctx.fillStyle = '#1b1b1b'; roundRect(ctx, -7, -2, 14, 95, 6); ctx.fill(); ctx.fillStyle = '#3a3a3a'; roundRect(ctx, -7, 30, 14, 12, 3); ctx.fill(); ctx.fillStyle = '#d8d8d8'; ctx.fillRect(-5, 46, 3, 30);
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(0, -10); ctx.lineTo(5, -2); ctx.fill();
  // hand with shading
  const g = ctx.createLinearGradient(-40, 40, 70, 160); g.addColorStop(0, '#F4D2B8'); g.addColorStop(.6, '#E9B999'); g.addColorStop(1, '#D9A07F'); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(120,70,50,.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 58); ctx.bezierCurveTo(-34, 60, -46, 84, -44, 110); ctx.bezierCurveTo(-42, 140, -20, 170, 18, 190); ctx.lineTo(120, 230); ctx.lineTo(150, 150); ctx.bezierCurveTo(110, 120, 80, 92, 52, 76); ctx.bezierCurveTo(36, 66, 18, 58, -10, 58); ctx.fill(); ctx.stroke();
  // index finger over marker + thumb
  ctx.beginPath(); ctx.moveTo(-9, 48); ctx.bezierCurveTo(-2, 40, 14, 44, 20, 56); ctx.bezierCurveTo(30, 72, 44, 82, 58, 88); ctx.lineTo(40, 98); ctx.bezierCurveTo(24, 90, 8, 78, -4, 66); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 62); ctx.bezierCurveTo(-30, 66, -36, 80, -28, 92); ctx.bezierCurveTo(-20, 100, -6, 96, 2, 84); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,50,.35)'; ctx.beginPath(); ctx.moveTo(10, 120); ctx.quadraticCurveTo(30, 126, 46, 118); ctx.moveTo(6, 140); ctx.quadraticCurveTo(28, 148, 48, 140); ctx.stroke();
  ctx.fillStyle = 'rgba(255,230,215,.6)'; ctx.beginPath(); ctx.ellipse(4, 52, 6, 3, -.4, 0, TAU); ctx.fill();
  ctx.restore();
}
function iconLineArt(ctx, key, x, y, size, prog, pal, seed) {
  const ic = ICONS[key] || ICONS.star, s = size / 100; let tip = null; const n = ic.parts.length;
  ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wash = clamp((prog - .85) / .15); if (wash > 0) ic.parts.forEach((p, i) => { const f = iconFill(p.f, pal); if (!f || p.t === 'l' || f === '#ffffff') return; ctx.globalAlpha = .38 * wash; ctx.fillStyle = f === pal.ink ? '#555' : f; ctx.fill(partPath(p)); ctx.globalAlpha = 1; });
  ic.parts.forEach((p, i) => { const a = i / n * .85, b = (i + 1) / n * .85; const k = clamp((prog - a) / (b - a)); if (k <= 0) return; ctx.strokeStyle = '#141414'; ctx.lineWidth = 2.6 / Math.max(.6, s) * 1.8; const t2 = drawPartial(ctx, partPoints(p), k, .6, seed + i); if (k < 1) tip = t2; });
  ctx.restore(); return tip ? [x - size / 2 + tip[0] * s, y - size / 2 + tip[1] * s] : null;
}
function renderBoardPro(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const v = sc.seed % 3; const ics = sc.icons || ['bulb'];
  const phrase = (sc.kw || keywords(sc.text, 1)[0] || 'idea').toLowerCase(); const mood = moodFor(sc.text);
  // layout elements in canvas coords
  const els = [];
  if (v !== 1) { const s = portrait ? U * 1.05 : H * .95; const bx = portrait ? W * .5 - s * .55 : (v === 0 ? W * .1 : W * .3), by = portrait ? H * .38 : H * .08;
    const paths = LINEART.thinker.paths.map(p => p === 'MOUTH' ? (mood === 'think' || mood === 'worried' ? 'M205 201 C215 205 228 204 238 199' : 'M200 196 C212 213 234 213 247 194') : p); els.push({ k: 'art', paths, x: bx, y: by, s: s / 400, w: 4, cx: bx + s * .55, cy: by + s * .45 }); }
  const iconPos = v === 1 ? [[portrait ? W * .5 : W * .3, portrait ? H * .3 : H * .45], [portrait ? W * .5 : W * .72, portrait ? H * .66 : H * .45]] : [[portrait ? W * .74 : W * .76, portrait ? H * .2 : H * .32]];
  iconPos.forEach((p, i) => els.push({ k: 'icon', key: ics[i] || ics[0], x: p[0], y: p[1], size: U * (v === 1 ? .36 : .3), w: 3, cx: p[0], cy: p[1] }));
  const wordPos = v === 1 ? [W * .5, portrait ? H * .9 : H * .84] : [portrait ? W * .3 : W * .62, portrait ? H * .1 : H * .14];
  els.splice(v === 1 ? 1 : 1, 0, { k: 'word', text: phrase, x: wordPos[0], y: wordPos[1], size: U * .085, w: 2, cx: wordPos[0], cy: wordPos[1] });
  // arrow from word to first icon (or between icons)
  const a0 = v === 1 ? [iconPos[0][0] + U * .2, iconPos[0][1] - U * .08] : [wordPos[0] + U * .05, wordPos[1] + U * .04], a1 = v === 1 ? [iconPos[1][0] - U * .2, iconPos[1][1] - U * .08] : [iconPos[0][0] - U * .14, iconPos[0][1] - U * .02];
  els.push({ k: 'arrow', a0, a1, w: 1.2, cx: (a0[0] + a1[0]) / 2, cy: (a0[1] + a1[1]) / 2 });
  // timeline
  const drawDur = Math.min(sc.dur * .82, 1.2 + els.length * 1.1); const totW = els.reduce((a, e) => a + e.w, 0); let acc = 0; els.forEach(e => { e.p0 = acc / totW * drawDur; acc += e.w; e.p1 = acc / totW * drawDur; e.k2 = clamp((tm - e.p0) / (e.p1 - e.p0)); });
  const cur = els.find(e => e.k2 > 0 && e.k2 < 1) || els[els.length - 1]; const done = tm > drawDur;
  // camera: follow current element, settle wide
  const fz = done ? 1 + .03 * E.sine(clamp((tm - drawDur) / 2)) : 1.18; const f = done ? 1 : .55;
  const tx = lerp(W / 2, cur.cx, f), ty = lerp(H / 2, cur.cy, f);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
  ctx.save(); const z = fz; const camx = clamp(lerp(W / 2, tx, .6), W / 2 / z, W - W / 2 / z), camy = clamp(lerp(H / 2, ty, .6), H / 2 / z, H - H / 2 / z); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-camx, -camy);
  let tip = null;
  els.forEach(e => { if (e.k2 <= 0) return;
    if (e.k === 'art') { ctx.save(); ctx.translate(e.x, e.y); ctx.scale(e.s, e.s); const tp = drawLineArt(ctx, e.paths, e.k2, 3.2 / e.s * U / 700); ctx.restore(); if (tp) tip = [e.x + tp[0] * e.s, e.y + tp[1] * e.s]; }
    else if (e.k === 'icon') { const tp = iconLineArt(ctx, e.key, e.x, e.y, e.size, e.k2, pal, sc.seed); if (tp) tip = tp; if (e.k2 >= 1 && e.key === ics[0]) { ctx.strokeStyle = '#141414'; ctx.lineWidth = U * .004; for (let i = 0; i < 3; i++) { const a = -2.2 + i * .45, r0 = e.size * .62; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0); ctx.lineTo(e.x + Math.cos(a) * r0 * 1.18, e.y + Math.sin(a) * r0 * 1.18); ctx.stroke(); } } }
    else if (e.k === 'word') { ctx.font = `600 ${e.size}px Caveat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(e.text).width; ctx.save(); ctx.beginPath(); ctx.rect(e.x - w / 2 - 5, e.y - e.size, (w + 10) * e.k2, e.size * 2.2); ctx.clip(); ctx.fillStyle = '#6B2FD6'; ctx.fillText(e.text, e.x, e.y); ctx.strokeStyle = '#141414'; ctx.lineWidth = U * .004; ctx.beginPath(); for (let i = 0; i <= 10; i++) ctx.lineTo(e.x - w / 2 + i * w / 10, e.y + e.size * .55 + (i % 2 ? U * .012 : 0)); ctx.stroke(); ctx.restore(); if (e.k2 < 1) tip = [e.x - w / 2 + w * e.k2, e.y]; }
    else { const mx = (e.a0[0] + e.a1[0]) / 2, my = Math.min(e.a0[1], e.a1[1]) - U * .14; const pts = []; for (let i = 0; i <= 24; i++) { const q = i / 24; pts.push((1 - q) * (1 - q) * e.a0[0] + 2 * (1 - q) * q * mx + q * q * e.a1[0], (1 - q) * (1 - q) * e.a0[1] + 2 * (1 - q) * q * my + q * q * e.a1[1]); }
      ctx.strokeStyle = '#141414'; ctx.lineWidth = U * .005; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(e.a0[0], e.a0[1], U * .014, 0, TAU); ctx.stroke(); const tp = drawPartial(ctx, pts, e.k2, 0); if (e.k2 >= 1) { const ang = Math.atan2(pts[49] - pts[45], pts[48] - pts[44]); ctx.beginPath(); ctx.moveTo(e.a1[0], e.a1[1]); ctx.lineTo(e.a1[0] - Math.cos(ang - .5) * U * .035, e.a1[1] - Math.sin(ang - .5) * U * .035); ctx.moveTo(e.a1[0], e.a1[1]); ctx.lineTo(e.a1[0] - Math.cos(ang + .5) * U * .035, e.a1[1] - Math.sin(ang + .5) * U * .035); ctx.stroke(); } else tip = tp; } });
  if (tip) markerHand(ctx, tip[0], tip[1], U * .4, tm); else if (!done) { } else { const out = clamp((tm - drawDur) / .5); if (out < 1) markerHand(ctx, lerp(W * .7, W * 1.2, E.in(out)), lerp(H * .6, H * 1.3, E.in(out)), U * .4, tm); }
  ctx.restore();
}
