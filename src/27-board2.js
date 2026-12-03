/* ============ WHITEBOARD + PENCIL SKETCH 2.0: detailed line art from any illustration, drawn by a realistic hand ============ */
const _la = new Map();
/* Turn a colour illustration (emoji) into line art + a drawing order (snake bands, like a hand sketching across) */
function lineArt(ch, S = 300) {
  if (_la.has(ch + S)) return _la.get(ch + S);
  const src = makeCanvas(S, S), x = src.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${S * .82}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.fillText(ch, S / 2, S / 2 + S * .04);
  const d = x.getImageData(0, 0, S, S).data; const L = new Float32Array(S * S), A = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) { A[i] = d[i * 4 + 3] / 255; L[i] = A[i] ? (.299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]) / 255 * A[i] + (1 - A[i]) : 1; }
  const edge = new Uint8Array(S * S), dark = new Uint8Array(S * S); const pts = [];
  for (let y = 1; y < S - 1; y++) for (let xx = 1; xx < S - 1; xx++) { const i = y * S + xx;
    const gx = -L[i - S - 1] - 2 * L[i - 1] - L[i + S - 1] + L[i - S + 1] + 2 * L[i + 1] + L[i + S + 1], gy = -L[i - S - 1] - 2 * L[i - S] - L[i - S + 1] + L[i + S - 1] + 2 * L[i + S] + L[i + S + 1];
    const ga = Math.abs(A[i + 1] - A[i - 1]) + Math.abs(A[i + S] - A[i - S]); const g = Math.hypot(gx, gy) + ga * 2.2;
    if (g > .55) { edge[i] = Math.min(255, g * 150); pts.push(i); } if (A[i] > .5 && L[i] < .55) dark[i] = 1; }
  // drawing order: bands of 22px, alternate direction, small wobble so it feels hand-made
  const band = 22, nb = Math.ceil(S / band); const ord = pts.map(i => { const y = (i / S) | 0, xx = i % S, b = (y / band) | 0; const f = (b % 2 ? S - xx : xx) / S; return [i, (b + f + Math.sin(xx * .05 + y * .07) * .08) / nb]; }).sort((a, b) => a[1] - b[1]);
  const out = { S, src, order: ord.map(o => o[0]), edge, dark, lines: makeCanvas(S, S), hatch: null }; out.img = out.lines.getContext('2d').createImageData(S, S);
  _la.set(ch + S, out); if (_la.size > 40) _la.delete(_la.keys().next().value); return out;
}
/* draw line art revealed to `prog`; mode 'marker' | 'pencil'; returns tip point in canvas coords */
function drawLineArt2(ctx, ch, cx, cy, size, prog, mode, colorK, tm) {
  const la = lineArt(ch); const S = la.S, n = la.order.length, k = Math.floor(n * clamp(prog)); const d = la.img.data;
  const ink = mode === 'pencil' ? [58, 58, 62] : [18, 18, 20];
  for (let j = 0; j < n; j++) { const i = la.order[j], p = i * 4; if (j < k) { d[p] = ink[0]; d[p + 1] = ink[1]; d[p + 2] = ink[2]; d[p + 3] = mode === 'pencil' ? Math.min(220, la.edge[i] * .9) : Math.min(255, 90 + la.edge[i]); } else d[p + 3] = 0; }
  la.lines.getContext('2d').putImageData(la.img, 0, 0);
  const s = size / S, x0 = cx - size / 2, y0 = cy - size / 2;
  ctx.save();
  if (colorK > 0) { ctx.globalAlpha = colorK * (mode === 'pencil' ? .55 : .92); if (mode === 'pencil') ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(la.src, x0, y0, size, size); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (mode === 'pencil') { // graphite: two slightly offset passes + cross hatching in the dark areas
    ctx.globalAlpha = .9; ctx.drawImage(la.lines, x0, y0, size, size); ctx.globalAlpha = .45; ctx.drawImage(la.lines, x0 + .8, y0 + .6, size, size); ctx.globalAlpha = 1;
    const hk = clamp((prog - .55) / .4); if (hk > 0) { if (!la.hatch) { const h = makeCanvas(S, S), hx = h.getContext('2d'); hx.strokeStyle = 'rgba(40,40,46,.55)'; hx.lineWidth = 1; for (let q = -S; q < S * 2; q += 5) { hx.beginPath(); hx.moveTo(q, 0); hx.lineTo(q - S, S); hx.stroke(); } const hd = hx.getImageData(0, 0, S, S); for (let i = 0; i < S * S; i++) if (!la.dark[i]) hd.data[i * 4 + 3] = 0; hx.putImageData(hd, 0, 0); la.hatch = h; }
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, size * hk, size); ctx.clip(); ctx.globalAlpha = .8; ctx.drawImage(la.hatch, x0, y0, size, size); ctx.restore(); } }
  else ctx.drawImage(la.lines, x0, y0, size, size);
  ctx.restore();
  if (k > 0 && k < n) { const i = la.order[k - 1]; return [x0 + (i % S) * s, y0 + ((i / S) | 0) * s]; } return null;
}
/* semi-realistic hand holding a marker or pencil; tip at (x,y) */
function realHand(ctx, x, y, s, tm, tool = 'marker') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.55 + Math.sin(tm * 9) * .025); const k = s / 300; ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = 18; ctx.shadowOffsetY = 22;
  const skin = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#F6D2B7'); g.addColorStop(.55, '#E8B594'); g.addColorStop(1, '#C98D6B'); return g; };
  // back of hand + wrist
  ctx.fillStyle = skin(40, 80, 260, 360); ctx.beginPath(); ctx.moveTo(10, 120); ctx.bezierCurveTo(30, 96, 92, 96, 128, 120); ctx.bezierCurveTo(170, 150, 220, 200, 260, 250); ctx.lineTo(330, 340); ctx.lineTo(200, 420); ctx.bezierCurveTo(150, 330, 70, 290, 40, 240); ctx.bezierCurveTo(14, 205, -4, 160, 10, 120); ctx.fill();
  ctx.shadowColor = 'transparent';
  // middle + ring fingers curled under (behind tool)
  const finger = (pts, w, col) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(120,70,48,.55)'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  finger([118, 150, 86, 150, 60, 132, 50, 112], 30, '#E3AC8A'); finger([140, 176, 110, 182, 84, 170, 74, 152], 29, '#DDA582');
  // tool
  if (tool === 'pencil') { ctx.fillStyle = '#F2C230'; ctx.fillRect(-9, 14, 18, 190); ctx.fillStyle = '#E0AE1E'; ctx.fillRect(3, 14, 6, 190); ctx.fillStyle = '#EFD9B4'; ctx.beginPath(); ctx.moveTo(-9, 14); ctx.lineTo(9, 14); ctx.lineTo(0, -10); ctx.fill(); ctx.fillStyle = '#3a3a3a'; ctx.beginPath(); ctx.moveTo(-3, 1); ctx.lineTo(3, 1); ctx.lineTo(0, -10); ctx.fill(); ctx.fillStyle = '#C9C9C9'; ctx.fillRect(-9, 196, 18, 14); ctx.fillStyle = '#F08A8A'; ctx.fillRect(-9, 210, 18, 16); }
  else { const g = ctx.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#0d0d0f'); g.addColorStop(.45, '#3b3d42'); g.addColorStop(1, '#0d0d0f'); ctx.fillStyle = g; roundRect(ctx, -12, 10, 24, 200, 8); ctx.fill(); ctx.fillStyle = '#5c5f66'; roundRect(ctx, -12, 58, 24, 34, 4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-7, 100, 3, 100); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(8, 12); ctx.lineTo(3, -6); ctx.lineTo(-3, -6); ctx.fill(); }
  // thumb (front-right of tool)
  ctx.fillStyle = skin(10, 40, 120, 160); ctx.strokeStyle = 'rgba(120,70,48,.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(20, 66); ctx.bezierCurveTo(44, 60, 60, 84, 58, 110); ctx.bezierCurveTo(56, 134, 80, 150, 100, 160); ctx.lineTo(64, 196); ctx.bezierCurveTo(36, 170, 14, 138, 10, 104); ctx.bezierCurveTo(8, 84, 10, 70, 20, 66); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,236,225,.75)'; ctx.beginPath(); ctx.ellipse(30, 78, 9, 6, -.6, 0, TAU); ctx.fill();
  // index finger on top of the tool
  ctx.fillStyle = skin(-30, 40, 90, 120); ctx.beginPath(); ctx.moveTo(-14, 52); ctx.bezierCurveTo(-24, 40, -16, 22, 0, 26); ctx.bezierCurveTo(16, 30, 26, 52, 40, 72); ctx.bezierCurveTo(56, 94, 84, 110, 116, 118); ctx.lineTo(96, 150); ctx.bezierCurveTo(60, 140, 30, 116, 12, 92); ctx.bezierCurveTo(2, 78, -8, 66, -14, 52); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,225,215,.95)'; ctx.strokeStyle = 'rgba(160,100,80,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-6, 36, 9, 6.5, -.9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,48,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(36, 84); ctx.quadraticCurveTo(46, 82, 50, 74); ctx.moveTo(70, 110); ctx.quadraticCurveTo(82, 108, 86, 100); ctx.moveTo(150, 230); ctx.quadraticCurveTo(190, 236, 215, 222); ctx.stroke();
  ctx.restore();
}
/* ---- Whiteboard 2.0 scene ---- */
function renderBoard2(ctx, W, H, sc, t, tm, pal, pencil = false) {
  const portrait = H > W, U = Math.min(W, H); const props = (sc.props && sc.props.length ? sc.props : smartProps(sc.text, 2).map(p => p.e)); const hits = smartProps(sc.text, 2);
  if (pencil) { ctx.drawImage(paperTex(W, H), 0, 0); } else { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(0,0,0,.018)'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1); }
  const v = (sc.seed || 0) % 3; const mood = moodFor(sc.text); const els = [];
  const big = U * (portrait ? .5 : .52), small = U * .36;
  if (props.length >= 2 && v !== 2) { els.push({ k: 'art', ch: props[0], x: portrait ? W * .5 : W * .3, y: portrait ? H * .3 : H * .45, size: big * .85, w: 4 }); els.push({ k: 'arrow', w: 1 }); els.push({ k: 'art', ch: props[1], x: portrait ? W * .5 : W * .72, y: portrait ? H * .6 : H * .45, size: big * .75, w: 4 }); }
  else if (props.length) { els.push({ k: 'art', ch: props[0], x: portrait ? W * .5 : W * .62, y: portrait ? H * .38 : H * .46, size: big, w: 5 }); if (!pencil && v !== 1) els.unshift({ k: 'bust', x: portrait ? W * .5 : W * .22, y: portrait ? H * .7 : H * .55, w: 4 }); }
  else els.push({ k: 'bust', x: W * .5, y: H * .5, w: 4 });
  const word = (sc.onText || (hits[0] && hits[0].w) || sc.kw || '').toString(); if (word) els.push({ k: 'word', text: word.toLowerCase(), x: portrait ? W * .5 : (els.length > 2 ? W * .5 : W * .62), y: portrait ? H * .1 : H * .12, w: 2 });
  if (els.find(e => e.k === 'arrow')) { const a = els.filter(e => e.k === 'art'); const ar = els.find(e => e.k === 'arrow'); ar.a0 = portrait ? [a[0].x + U * .14, a[0].y + a[0].size * .4] : [a[0].x + a[0].size * .45, a[0].y - a[0].size * .2]; ar.a1 = portrait ? [a[1].x + U * .14, a[1].y - a[1].size * .45] : [a[1].x - a[1].size * .5, a[1].y - a[1].size * .2]; }
  const drawDur = Math.min(sc.dur * .8, 1 + els.length * 1.15); const totW = els.reduce((a, e) => a + e.w, 0); let acc = 0; els.forEach(e => { e.p0 = acc / totW * drawDur; acc += e.w; e.p1 = acc / totW * drawDur; e.k2 = clamp((tm - e.p0) / (e.p1 - e.p0)); });
  const done = tm > drawDur, cur = els.find(e => e.k2 > 0 && e.k2 < 1);
  // camera eases toward what is being drawn, then settles wide
  const fx = cur ? (cur.x ?? W / 2) : W / 2, fy = cur ? (cur.y ?? H / 2) : H / 2; const z = done ? 1 + .025 * E.sine(clamp((tm - drawDur) / 2.5)) : 1.12;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(lerp(W / 2, fx, done ? 0 : .45), W / 2 / z, W - W / 2 / z), -clamp(lerp(H / 2, fy, done ? 0 : .45), H / 2 / z, H - H / 2 / z));
  if (pencil) { ctx.translate(Math.sin(tm * .4) * U * .004, Math.cos(tm * .33) * U * .003); }
  let tip = null;
  els.forEach(e => { if (e.k2 <= 0) return;
    if (e.k === 'art') { const colorK = pencil ? clamp((tm - e.p1 - .1) / .6) : 0; const tp = pencil ? drawLineArt2(ctx, e.ch, e.x, e.y, e.size, e.k2, 'pencil', colorK, tm) : drawTraced(ctx, e.ch, e.x, e.y, e.size, e.k2); if (tp) tip = tp; }
    else if (e.k === 'bust') { const s = (portrait ? U * .8 : H * .78) / 400; const paths = LINEART.thinker.paths.map(p => p === 'MOUTH' ? (mood === 'think' || mood === 'worried' ? 'M205 201 C215 205 228 204 238 199' : 'M200 196 C212 213 234 213 247 194') : p); ctx.save(); ctx.translate(e.x - 220 * s, e.y - 230 * s); ctx.scale(s, s); const tp = drawLineArt(ctx, paths, e.k2, 2.4 / s * U / 900); ctx.restore(); if (tp) tip = [e.x - 220 * s + tp[0] * s, e.y - 230 * s + tp[1] * s]; }
    else if (e.k === 'word') { const fs = U * .085; ctx.font = `600 ${fs}px Caveat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(e.text).width; ctx.save(); ctx.beginPath(); ctx.rect(e.x - w / 2 - 6, e.y - fs, (w + 12) * e.k2, fs * 2.2); ctx.clip(); ctx.fillStyle = pencil ? '#3a3a40' : '#141414'; ctx.fillText(e.text, e.x, e.y); ctx.strokeStyle = pencil ? '#555' : '#141414'; ctx.lineWidth = U * .005; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(e.x - w / 2, e.y + fs * .55); ctx.quadraticCurveTo(e.x, e.y + fs * .72, e.x + w / 2, e.y + fs * .5); ctx.stroke(); ctx.restore(); if (e.k2 < 1) tip = [e.x - w / 2 + w * e.k2, e.y]; }
    else if (e.k === 'arrow') { const mx = (e.a0[0] + e.a1[0]) / 2 + (portrait ? U * .18 : 0), my = (e.a0[1] + e.a1[1]) / 2 - (portrait ? 0 : U * .16); const pts = []; for (let i = 0; i <= 24; i++) { const q = i / 24; pts.push((1 - q) ** 2 * e.a0[0] + 2 * (1 - q) * q * mx + q * q * e.a1[0], (1 - q) ** 2 * e.a0[1] + 2 * (1 - q) * q * my + q * q * e.a1[1]); }
      ctx.strokeStyle = pencil ? '#444' : '#141414'; ctx.lineWidth = U * .0045; ctx.lineCap = 'round'; const tp = drawPartial(ctx, pts, e.k2, pencil ? 1.2 : 0); if (e.k2 >= 1) { const ang = Math.atan2(pts[49] - pts[45], pts[48] - pts[44]); ctx.beginPath(); ctx.moveTo(e.a1[0], e.a1[1]); ctx.lineTo(e.a1[0] - Math.cos(ang - .45) * U * .04, e.a1[1] - Math.sin(ang - .45) * U * .04); ctx.moveTo(e.a1[0], e.a1[1]); ctx.lineTo(e.a1[0] - Math.cos(ang + .45) * U * .04, e.a1[1] - Math.sin(ang + .45) * U * .04); ctx.stroke(); } else tip = tp; } });
  const drawHand = (hx, hy) => { if (pencil || !photoHand(ctx, hx, hy, U * .72, tm)) realHand(ctx, hx, hy, U * .5, tm, pencil ? 'pencil' : 'marker'); };
  if (tip) drawHand(tip[0], tip[1]); else if (done) { const out = clamp((tm - drawDur) / .5); if (out < 1) drawHand(lerp(W * .68, W * 1.25, E.in(out)), lerp(H * .62, H * 1.35, E.in(out))); }
  ctx.restore();
  if (pencil) { const g = ctx.createRadialGradient(W / 2, H / 2, U * .35, W / 2, H / 2, Math.max(W, H) * .78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,50,20,.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}
