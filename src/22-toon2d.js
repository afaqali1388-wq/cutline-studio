/* ============ TOON 2D RIG: explainer-quality cartoon people (lip-sync, gestures, moods, outfits) ============ */
const TOON_OL = '#23180F';
const TOON_LOOKS = [
  { skin: '#F3C9A5', hair: '#2A1A12', hs: 'quiff', shirt: '#FFFFFF', jacket: '#2F6FED', pants: '#2B3350', shoes: '#F4F4F4', iris: '#5B3A1E' },
  { skin: '#C98B5E', hair: '#151515', hs: 'long', shirt: '#FFD25A', jacket: null, pants: '#3B3F55', shoes: '#222', iris: '#3A2412', lash: true },
  { skin: '#8D5B3C', hair: '#111', hs: 'curly', shirt: '#22B07D', jacket: null, pants: '#2E2E38', shoes: '#F4F4F4', iris: '#2A1A10', beard: true },
  { skin: '#F6D7BE', hair: '#C4502D', hs: 'bun', shirt: '#F26B7A', jacket: null, pants: '#2B3350', shoes: '#F4F4F4', iris: '#2F7A54', lash: true, glasses: true },
  { skin: '#E0AC84', hair: '#5A3A1E', hs: 'short', shirt: '#7B61FF', jacket: null, pants: '#2A2F3F', shoes: '#F25C2E', iris: '#4A2E14' },
  { skin: '#B07650', hair: '#2A1A12', hs: 'cap', shirt: '#FF7A3D', jacket: '#1E1E24', pants: '#45506A', shoes: '#F4F4F4', iris: '#2A1A10' },
];
const GESTURES = { rest: [.12, .15, -.12, -.15], open: [.95, 1.35, -.25, -.2], point: [1.5, .08, -.2, -.15], up: [2.5, .45, -.2, -.15], both: [1.0, 1.15, -1.0, -1.15], chin: [.35, 2.65, -.2, -.1], cheer: [2.65, .3, -2.65, -.3], shrug: [.75, 1.95, -.75, -1.95], count: [1.1, 1.6, -.4, -1.4], wave: [2.3, .6, -.2, -.1] };
function mouthOpen(words, tm) { if (!words) return 0; const w = words.find(w => tm >= w.s && tm <= w.e); if (!w) return 0; const syl = Math.max(1, Math.round(w.w.replace(/[^a-z]/gi, '').length / 3)); return .3 + .7 * Math.abs(Math.sin((tm - w.s) / Math.max(.08, w.e - w.s) * Math.PI * syl)); }
function emphasisTimes(words) { if (!words) return []; return words.filter((w, i) => { const c = w.w.replace(/[^\w]/g, ''); return /\d/.test(c) || (!STOP.has(c.toLowerCase()) && c.length > 5) || i === 0; }).map(w => w.s); }
function gestureAt(words, tm, mood, seed) {
  const em = emphasisTimes(words); let gi = 0, t0 = 0; em.forEach((t, i) => { if (tm >= t) { gi = i; t0 = t; } });
  const pool = mood === 'think' ? ['chin', 'open', 'chin'] : mood === 'shock' ? ['shrug', 'both', 'up'] : mood === 'happy' ? ['open', 'point', 'both', 'up', 'count'] : mood === 'worried' ? ['shrug', 'open', 'chin'] : ['open', 'point', 'both', 'count', 'up'];
  const cur = GESTURES[pool[(gi + seed) % pool.length]], prev = GESTURES[pool[(gi + seed + pool.length - 1) % pool.length]] || GESTURES.rest; const k = E.out(clamp((tm - t0) / .32));
  return cur.map((v, i) => lerp(prev[i], v, k) + Math.sin(tm * 2.2 + i) * .04);
}
function toonPerson(ctx, x, y, h, o) {
  const u = h / 100, L = o.look || TOON_LOOKS[0], tm = o.tm || 0, mood = o.mood || 'happy', f = o.facing || 1, turn = (o.turn ?? .35) + Math.sin(tm * .7) * .05;
  const [ra, re, la, le] = o.arms || GESTURES.rest; const walk = o.walk ? Math.sin(tm * 7) : 0; const breathe = Math.sin(tm * 2.2) * .4; const bob = o.walk ? Math.abs(walk) * 1.2 : (mood === 'cheer' ? Math.abs(Math.sin(tm * 6)) * 3 : 0);
  ctx.save(); ctx.translate(x, y - bob * u); ctx.scale(f * u, u); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const OL = TOON_OL, ow = 1.15;
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, bob, 20, 3.2, 0, 0, TAU); ctx.fill();
  const seg = (x0, y0, a1, a2, l1, l2, w, col) => { const ex = x0 + Math.sin(a1) * l1, ey = y0 + Math.cos(a1) * l1, hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2; ctx.strokeStyle = OL; ctx.lineWidth = w + ow * 1.8; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); return [ex, ey, hx, hy, a1 + a2]; };
  // legs
  const legA = [[.05 + walk * .45, Math.max(0, -walk) * .6], [-.05 - walk * .45, -Math.max(0, walk) * .6]];
  [[-4.5, legA[0]], [4.5, legA[1]]].forEach(([hx, [a, k]]) => { const p = seg(hx, -44, a, -k, 22, 21, 8.5, L.pants); ctx.save(); ctx.translate(p[2], p[3]); ctx.fillStyle = L.shoes; ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.beginPath(); ctx.moveTo(-4, -2.5); ctx.quadraticCurveTo(-4.5, 2.5, 1, 2.5); ctx.lineTo(8, 2.5); ctx.quadraticCurveTo(10, 2.5, 9.5, .5); ctx.quadraticCurveTo(8, -2.6, 2, -3.2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-4, 1.2, 13.5, 1.3); ctx.restore(); });
  // back arm
  const sleeve = L.jacket || L.shirt; const ba = seg(-9.5, -67 + breathe, la, le, 14, 13, 6.4, sleeve); hand(ctx, ba[2], ba[3], ba[4], L.skin, 'open');
  // torso
  ctx.save(); ctx.translate(0, breathe); const torsoP = new Path2D(); torsoP.moveTo(-11, -64); torsoP.quadraticCurveTo(-11.5, -70.5, -5, -71); torsoP.lineTo(5, -71); torsoP.quadraticCurveTo(11.5, -70.5, 11, -64); torsoP.lineTo(9.5, -45); torsoP.quadraticCurveTo(0, -43, -9.5, -45); torsoP.closePath();
  ctx.fillStyle = L.shirt; ctx.fill(torsoP); ctx.save(); ctx.clip(torsoP); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(4, -72, 10, 30); if (L.jacket) { ctx.fillStyle = L.jacket; ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(-2.5, -72); ctx.lineTo(-1.5, -44); ctx.lineTo(-12, -44); ctx.fill(); ctx.beginPath(); ctx.moveTo(12, -72); ctx.lineTo(2.5, -72); ctx.lineTo(1.5, -44); ctx.lineTo(12, -44); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(5, -72, 8, 30); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-2.5, -71); ctx.lineTo(-4.5, -63); ctx.moveTo(2.5, -71); ctx.lineTo(4.5, -63); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-12, -46.6, 24, 1.8); ctx.restore(); ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.stroke(torsoP);
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.moveTo(-3.2, -71); ctx.lineTo(0, -66.5); ctx.lineTo(3.2, -71); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .8; ctx.stroke();
  // neck
  ctx.fillStyle = L.skin; ctx.fillRect(-2.8, -75, 5.6, 5); ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(-2.8, -75, 5.6, 1.8); ctx.restore();
  // front arm
  const fa = seg(9.5, -67 + breathe, ra, re, 14, 13, 6.4, sleeve); hand(ctx, fa[2], fa[3], fa[4], L.skin, o.point ? 'point' : 'open');
  // head
  ctx.save(); ctx.translate(0, -86.5 + breathe * .7); const tilt = (mood === 'think' ? .1 : 0) + Math.sin(tm * 1.3) * .03; ctx.rotate(tilt); const fx = turn * 3.6;
  if (L.hs === 'long') { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.moveTo(-13.5, -4); ctx.quadraticCurveTo(-16, 14, -11, 18); ctx.lineTo(11, 18); ctx.quadraticCurveTo(16, 14, 13.5, -4); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.stroke(); }
  if (L.hs === 'bun') { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.arc(1, -16.5, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.stroke(); }
  // ears
  ctx.fillStyle = L.skin; ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.beginPath(); ctx.ellipse(-12 + fx * .6, 1, 2.6, 3.4, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // face
  const faceP = new Path2D(); faceP.moveTo(-12, -6); faceP.quadraticCurveTo(-12.5, 10, -4, 13.2); faceP.quadraticCurveTo(0 + fx * .3, 14.6, 4, 13.2); faceP.quadraticCurveTo(12.5, 10, 12, -6); faceP.quadraticCurveTo(12, -14.5, 0, -14.5); faceP.quadraticCurveTo(-12, -14.5, -12, -6); faceP.closePath(); ctx.fillStyle = L.skin; ctx.fill(faceP); ctx.save(); ctx.clip(faceP); ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.beginPath(); ctx.ellipse(11, 4, 5, 14, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.stroke(faceP);
  // hair front
  ctx.fillStyle = L.hair; ctx.strokeStyle = OL; ctx.lineWidth = ow; ctx.beginPath();
  if (L.hs === 'quiff') { ctx.moveTo(-12.6, -2); ctx.quadraticCurveTo(-14, -13, -6, -16.5); ctx.quadraticCurveTo(2, -21, 10, -17); ctx.quadraticCurveTo(15, -13, 12.6, -3); ctx.quadraticCurveTo(10, -10, 2, -10.5); ctx.quadraticCurveTo(-5, -8, -9, -10); ctx.quadraticCurveTo(-11, -6, -12.6, -2); }
  else if (L.hs === 'curly') { for (let i = 0; i <= 9; i++) { const a = Math.PI * 1.02 + i / 9 * Math.PI * .96; ctx.moveTo(Math.cos(a) * 13 + 3.6, Math.sin(a) * 13 - 4); ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13 - 4, 3.6, 0, TAU); } }
  else if (L.hs === 'cap') { ctx.fillStyle = L.jacket || '#222'; ctx.moveTo(-13, -5); ctx.quadraticCurveTo(-13, -17.5, 0, -17.5); ctx.quadraticCurveTo(13, -17.5, 13, -5); ctx.lineTo(-13, -5); ctx.moveTo(4, -6); ctx.quadraticCurveTo(14, -7.5, 19, -5); ctx.lineTo(13, -4); }
  else { ctx.moveTo(-12.8, -1); ctx.quadraticCurveTo(-13.5, -15.5, 0, -16); ctx.quadraticCurveTo(13.5, -15.5, 12.8, -1); ctx.quadraticCurveTo(11, -9, 4, -9.5); ctx.quadraticCurveTo(-3, -11.5, -8, -8); ctx.quadraticCurveTo(-11, -6, -12.8, -1); }
  ctx.fill(); ctx.stroke();
  // features
  const blink = ((tm + (o.seed || 0) * .37) % 3.4) < .11; const eyeY = 0, sq = mood === 'happy' || mood === 'laugh' ? .78 : mood === 'shock' ? 1.25 : 1;
  [-5 + fx, 5 + fx].forEach((ex, i) => { ctx.save(); ctx.translate(ex, eyeY); if (blink || mood === 'laugh') { ctx.strokeStyle = OL; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, mood === 'laugh' ? 1 : 0, 2.8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 3.1, 3.7 * sq, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.clip(); const look = turn * 1.1 + (o.lookX || 0); ctx.fillStyle = L.iris; ctx.beginPath(); ctx.arc(look, .3, 2.3, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0c0c'; ctx.beginPath(); ctx.arc(look, .3, 1.25, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(look - .7, -.6, .62, 0, TAU); ctx.fill();
      if (mood === 'angry') { ctx.fillStyle = L.skin; ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, -4); ctx.lineTo(i ? -4 : 4, -.6); ctx.fill(); } if (mood === 'happy') { ctx.fillStyle = L.skin; ctx.beginPath(); ctx.ellipse(0, 4.6, 4, 2.6, 0, 0, TAU); ctx.fill(); } ctx.restore(); ctx.strokeStyle = OL; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(0, 0, 3.1, 3.7 * sq, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); if (L.lash) { ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(i ? 2.8 : -2.8, -2.2); ctx.lineTo(i ? 4.2 : -4.2, -3.4); ctx.stroke(); } }
    ctx.restore(); });
  // brows
  const bshape = { happy: [-.5, .3], shock: [-2.2, 0], angry: [1.6, -.2], worried: [-1.2, .9], think: [-1.4, -.4], sad: [-1.2, 1], smug: [.6, -.9], laugh: [-1, .3] }[mood] || [-.6, 0];
  ctx.strokeStyle = L.hair === '#C4502D' ? '#8C3A20' : OL; ctx.lineWidth = 1.5; [-1, 1].forEach(s => { const bx = s * 5 + fx, inner = bshape[1] * (s > 0 ? -1 : 1); ctx.beginPath(); ctx.moveTo(bx - s * 2.8, -5 + bshape[0] * .5 - (s > 0 ? 0 : 0)); ctx.quadraticCurveTo(bx, -6.2 + bshape[0], bx + s * 2.8, -5.2 + bshape[0] + inner); ctx.stroke(); });
  if (L.glasses) { ctx.strokeStyle = '#1c1c1c'; ctx.lineWidth = 1; [-5 + fx, 5 + fx].forEach(ex => { roundRect(ctx, ex - 4, -3.6, 8, 7, 2.2); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-1 + fx, -.5); ctx.lineTo(1 + fx, -.5); ctx.stroke(); }
  // nose
  ctx.strokeStyle = 'rgba(80,40,20,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx + 1.2, 2.6); ctx.quadraticCurveTo(fx + 2.6, 5.6, fx + .4, 5.9); ctx.stroke();
  // blush
  ctx.fillStyle = 'rgba(240,100,100,.22)'; [-7 + fx, 7.5 + fx].forEach(cx => { ctx.beginPath(); ctx.ellipse(cx, 5.2, 2.4, 1.4, 0, 0, TAU); ctx.fill(); });
  if (L.beard) { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.moveTo(-11.5, 2); ctx.quadraticCurveTo(-11, 13, -3, 14.2); ctx.quadraticCurveTo(fx, 15.6, 3, 14.2); ctx.quadraticCurveTo(11, 13, 11.5, 2); ctx.quadraticCurveTo(8, 9.5, fx, 9); ctx.quadraticCurveTo(-8, 9.5, -11.5, 2); ctx.fill(); }
  // mouth (lip-sync)
  const op = clamp(o.talk || 0); const mx = fx + .5, my = 9.2; ctx.strokeStyle = OL; ctx.lineWidth = 1.1;
  if (mood === 'shock') { ctx.fillStyle = '#4A1414'; ctx.beginPath(); ctx.ellipse(mx, my + .5, 2.4, 2.6 + op * 1.2, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (op > .08 || mood === 'laugh') { const w = 4.6 + (mood === 'laugh' ? 1.5 : 0), d = 1.5 + op * 3.6 + (mood === 'laugh' ? 1.8 : 0); ctx.fillStyle = '#4A1414'; ctx.beginPath(); ctx.moveTo(mx - w, my - .4); ctx.quadraticCurveTo(mx, my + .6, mx + w, my - .4); ctx.quadraticCurveTo(mx + w * .7, my + d, mx, my + d); ctx.quadraticCurveTo(mx - w * .7, my + d, mx - w, my - .4); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - 1, w * 2, 1.4); ctx.fillStyle = '#E8707A'; ctx.beginPath(); ctx.ellipse(mx, my + d, w * .55, 1.8, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.stroke(); }
  else { ctx.beginPath(); if (mood === 'sad' || mood === 'worried') ctx.arc(mx, my + 3, 3.2, Math.PI * 1.2, Math.PI * 1.8); else if (mood === 'smug') { ctx.moveTo(mx - 3, my); ctx.quadraticCurveTo(mx + 1, my + 1.6, mx + 3.6, my - 1.4); } else ctx.arc(mx, my - 1.6, 3.6, .35, Math.PI - .35); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
function hand(ctx, x, y, a, skin, kind) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-a); ctx.fillStyle = skin; ctx.strokeStyle = TOON_OL; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(0, 1.6, 3.1, 3.6, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-2.6, .4, 1.3, 2.1, -.5, 0, TAU); ctx.fill(); ctx.stroke();
  if (kind === 'point') { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-.9, 3.5, 1.9, 5.2, 1) : ctx.rect(-.9, 3.5, 1.9, 5.2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
/* ---------- explainer scene: toon presenter + presentation card with real props ---------- */
function renderExplainer(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const mood = sc.mood || moodFor(sc.text); const words = sc.words; const set = sc.set || stickSetFor(sc.text);
  const props = (sc.props && sc.props.length ? sc.props : smartProps(sc.text, 2).map(p => p.e)); const icons = sc.icons || ['star'];
  const k = Math.floor(tm / 1.8); const shotT = ['wide', 'char', 'wide', 'card'][(k + (sc.seed || 0)) % 4];
  const chX = portrait ? W * .5 : W * .3, feet = portrait ? H * .9 : H * .93, ch = portrait ? H * .44 : H * .74;
  const cardX = portrait ? W * .5 : W * .69, cardY = portrait ? H * .27 : H * .4, cw = portrait ? W * .74 : W * .4, chh = portrait ? H * .3 : H * .5;
  let z = 1, cx = W / 2, cy = H / 2; if (shotT === 'char') { z = 1.35; cx = chX + W * .05; cy = feet - ch * .72; } else if (shotT === 'card') { z = 1.25; cx = cardX; cy = cardY; }
  z *= 1 + .035 * (1 - E.out(clamp((tm - k * 1.8) / .3))) + t * .03;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(cx, W / 2 / z, W - W / 2 / z), -clamp(cy, H / 2 / z, H - H / 2 / z));
  if (set.startsWith('stock:')) renderStock(ctx, W, H, set.slice(6), sc.seed, camAt('static', 0, 0), {}); else ctx.drawImage(buildStickSet(set, W, H, (sc.seed || 0) % 7), 0, 0);
  // presentation card
  const ck = E.back(clamp((tm - .15) / .45)); ctx.save(); ctx.translate(cardX, cardY); ctx.scale(ck, ck); ctx.rotate(Math.sin(tm * .8) * .008);
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = U * .04; ctx.shadowOffsetY = U * .015; ctx.fillStyle = '#FFFFFF'; roundRect(ctx, -cw / 2, -chh / 2, cw, chh, U * .03); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = pal.a[(sc.seed || 0) % 5]; roundRect(ctx, -cw / 2, -chh / 2, cw, U * .035, U * .03); ctx.fill(); ctx.fillRect(-cw / 2, -chh / 2 + U * .015, cw, U * .02);
  [0, 1, 2].forEach(i => { ctx.fillStyle = ['#FF5F57', '#FEBC2E', '#28C840'][i]; ctx.beginPath(); ctx.arc(-cw / 2 + U * .025 + i * U * .022, -chh / 2 + U * .018, U * .007, 0, TAU); ctx.fill(); });
  let half_ = 0; const num = (String(sc.text).match(/[$]?\d[\d,.]*\s?(million|billion|%|k|m|x)?/i) || [])[0]; const hits = smartProps(sc.text, 2).map(h => ({ c: h.e, w: h.w })); const label = (sc.onText || (hits[half_ = (tm > sc.dur * .5 && (sc.props || hits).length > 1 ? 1 : 0)] || hits[0] || {}).w || sc.kw || '').toString().toUpperCase().slice(0, 18);
  const half = half_;
  if (num && half === 1) { const target = parseFloat(num.replace(/[^\d.]/g, '')) || 0; const v = target * E.out(clamp((tm - sc.dur * .5) / 1.2)); const s = (num.match(/^\$/) ? '$' : '') + (target >= 100 ? Math.round(v).toLocaleString() : v.toFixed(target % 1 ? 1 : 0)) + (num.replace(/^[$\d,.\s]+/, '').length < 3 ? num.replace(/^[$\d,.\s]+/, '') : ' ' + num.replace(/^[$\d,.\s]+/, '').toUpperCase()); ctx.font = `900 ${chh * .26}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1b1b1f'; ctx.fillText(s, 0, -chh * .02); }
  else { const p = props[half] || props[0]; const pk = E.back(clamp((tm - .35 - (half ? sc.dur * .5 : 0)) / .45)); if (p) drawProp(ctx, p, 0, -chh * .06 + Math.sin(tm * 2.4) * U * .006, chh * .5 * pk, { shadow: true }); else drawIcon(ctx, icons[half] || icons[0], 0, -chh * .04, chh * .55 * pk, pal, 'flat', 1); }
  if (label) { const lk = E.out(clamp((tm - .7) / .4)); ctx.globalAlpha = lk; ctx.font = `800 ${Math.min(chh * .1, cw / Math.max(6, label.length) * 1.5)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1b1b1f'; ctx.fillText(label, 0, chh * .36); ctx.globalAlpha = 1; }
  ctx.restore();
  // presenter
  const look = TOON_LOOKS[(sc.seed || 0) % TOON_LOOKS.length]; const arms = gestureAt(words, tm, mood, (sc.seed || 0) % 3); const pointing = arms[0] > 1.3 && arms[0] < 1.7;
  toonPerson(ctx, chX, feet, ch, { look, tm, mood: mood === 'think' && tm > 1.5 ? 'happy' : mood, arms, talk: mouthOpen(words, tm), facing: portrait ? 1 : 1, turn: .4, seed: sc.seed, point: pointing, walk: false });
  ctx.restore();
}
