/* ============ 2D ANIMATION STYLES ============ */
const STYLE_LIST = [
  { id: 'doodle', name: 'Whiteboard hand-drawn', group: '2D', desc: 'A real marker hand draws line art, words and arrows' },
  { id: 'sketch', name: 'Pencil sketch', group: '2D', desc: 'Graphite drawings with cross-hatch shading on paper' },
  { id: 'stickman', name: 'Stickman cartoon', group: '2D', desc: 'Big-head stickmen with reactions, sets and shot cuts' },
  { id: 'kinetic', name: 'Kinetic typography', group: '2D', desc: 'Words slam in on the beat, yellow/white wipes' },
  { id: 'minimal', name: 'Clean minimal', group: '2D', desc: 'Studio grey or cream, hero circle, orbit labels' },
  { id: 'explainer', name: 'Explainer motion graphics', group: '2D', desc: 'Charts, maps, timelines, lists and a presenter, picked from what each line says' },
  { id: 'flat', name: 'Explainer cartoon', group: '2D', desc: 'Lip-synced cartoon presenter with gestures and real props' },
  { id: 'depth25', name: '2.7D glass', group: '2D', desc: 'Frosted glass layers, gradient mesh, tilted camera angles' },
  { id: 'motion', name: 'Motion graphics', group: '2D', desc: 'Editorial layouts, curated palettes, mask-reveal type' },
  { id: 'city3d', name: '3D neon city cast', group: '3D', desc: 'Visor characters cheer in a pastel neon street' },
  { id: 'lowpoly', name: '3D low-poly world', group: '3D', desc: 'Faceted landscape, orbiting camera' },
  { id: 'clay', name: '3D toon characters', group: '3D', desc: 'Toy-like cast with painted faces, lip-sync and shot cuts' },
  { id: 'iso', name: '3D isometric city', group: '3D', desc: 'Miniature city that builds itself' },
  { id: 'space', name: '3D space & planets', group: '3D', desc: 'Planets, rings, star field fly-through' },
  { id: 'product', name: '3D product studio', group: '3D', desc: 'Hero object on a turntable, soft light' },
  { id: 'abstract', name: '3D abstract shapes', group: '3D', desc: 'Glossy geometry floating in space' },
  { id: 'data3d', name: '3D data bars', group: '3D', desc: 'Growing 3D charts for numbers' },
  { id: 'stockimg', name: 'Stock images + depth camera', group: 'Stock', desc: 'Layered photos-style scenes, parallax moves' },
  { id: 'stockvid', name: 'Stock video loops', group: 'Stock', desc: 'Moving footage-style loops with camera moves' },
];
const STYLE_BY_ID = Object.fromEntries(STYLE_LIST.map(s => [s.id, s]));
let _paper = null;
function paperTex(W, H) {
  if (_paper && _paper.width === W && _paper.height === H) return _paper;
  const c = makeCanvas(W, H), x = c.getContext('2d'); x.fillStyle = '#F7F3EA'; x.fillRect(0, 0, W, H);
  const id = x.getImageData(0, 0, W, H), d = id.data; const r = rng(7);
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0); x.globalAlpha = .05; x.strokeStyle = '#8a7a5a';
  for (let i = 0; i < 260; i++) { x.beginPath(); const px = r() * W, py = r() * H; x.moveTo(px, py); x.lineTo(px + (r() - .5) * 40, py + (r() - .5) * 6); x.stroke(); }
  return (_paper = c);
}
/* ---------- icon drawing in several looks ---------- */
function drawIcon(ctx, key, x, y, size, pal, look, prog, seed = 1, tm = 0) {
  const ic = ICONS[key] || ICONS.star; const s = size / 100; let tip = null;
  ctx.save(); ctx.translate(x - size / 2, y - size / 2); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const n = ic.parts.length;
  if (look === 'doodle' || look === 'sketch') {
    const pencil = look === 'sketch';
    ic.parts.forEach((p, i) => {
      const a = i / n * .75, b = a + .75 / n + .05; const k = clamp((prog - a) / (b - a)); if (k <= 0) return;
      const fill = iconFill(p.f, pal);
      const fillK = clamp((prog - .72) / .25);
      if (fill && p.t !== 'l' && fillK > 0) {
        if (pencil) { ctx.save(); ctx.clip(partPath(p)); ctx.globalAlpha = .55 * fillK; ctx.strokeStyle = i % 2 ? '#555' : shade(fill, -.2); ctx.lineWidth = 1.6; for (let h = -100; h < 200; h += 6) { ctx.beginPath(); ctx.moveTo(h, 0); ctx.lineTo(h - 60, 100); ctx.stroke(); } ctx.restore(); }
        else { ctx.globalAlpha = fillK; ctx.fillStyle = fill; ctx.fill(partPath(p, 1.2, rng(seed + i))); ctx.globalAlpha = 1; }
      }
      const pts = partPoints(p);
      if (pencil) { ctx.strokeStyle = 'rgba(40,40,40,.75)'; ctx.lineWidth = 1.6; for (let pass = 0; pass < 3; pass++) tip = drawPartial(ctx, pts, k, 2.4, seed * 7 + i * 13 + pass); }
      else { ctx.strokeStyle = '#151515'; ctx.lineWidth = 4.2; tip = drawPartial(ctx, pts, k, 1.2, seed * 7 + i * 13); }
    });
    if (tip && prog < .98) tip = [x - size / 2 + tip[0] * s, y - size / 2 + tip[1] * s]; else tip = null;
  } else if (look === 'depth') {
    const depth = 9;
    for (let d = depth; d >= 0; d--) {
      ctx.save(); ctx.translate(d * .9, d * 1.1);
      ic.parts.forEach(p => { const f = iconFill(p.f, pal); const path = partPath(p); if (d > 0) { ctx.fillStyle = shade(f || pal.ink, -.45); if (f) ctx.fill(path); else { ctx.strokeStyle = shade(pal.ink, -.2); ctx.lineWidth = 6; ctx.stroke(path); } } else { if (f) { ctx.fillStyle = f; ctx.fill(path); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke(path); } else { ctx.strokeStyle = pal.ink; ctx.lineWidth = 6; ctx.stroke(path); } } });
      ctx.restore();
    }
  } else { // flat / motion
    ic.parts.forEach((p, i) => {
      const k = look === 'motion' ? E.back(clamp(prog * 1.6 - i * .08)) : 1; if (k <= 0) return;
      const f = iconFill(p.f, pal); const path = partPath(p);
      ctx.save(); const cx = 50, cy = 50; ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
      if (f) { ctx.fillStyle = f; ctx.fill(path); if (look === 'flat') { ctx.save(); ctx.clip(path); ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(55, 0, 60, 100); ctx.restore(); } }
      else { ctx.strokeStyle = look === 'motion' ? '#fff' : pal.ink; ctx.lineWidth = 6; ctx.stroke(path); }
      ctx.restore();
    });
  }
  ctx.restore(); return tip;
}
/* Marker hand that follows the drawing tip */
function drawHand(ctx, x, y, s, tm) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.5 + Math.sin(tm * 9) * .04); ctx.scale(s / 100, s / 100);
  ctx.fillStyle = '#222'; roundRect(ctx, -6, -6, 12, 70, 5); ctx.fill(); ctx.fillStyle = '#1F7AE0'; roundRect(ctx, -7, 10, 14, 28, 4); ctx.fill();
  ctx.fillStyle = '#F2C9A0'; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, 40); ctx.bezierCurveTo(-40, 50, -44, 100, -20, 140); ctx.lineTo(60, 160); ctx.bezierCurveTo(80, 110, 60, 60, 20, 48); ctx.bezierCurveTo(10, 38, -4, 36, -14, 40); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-12, 46, 12, 9, -.6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
}
/* ---------- Scene renderers. sc = scene obj, t = 0..1, tm = seconds in scene ---------- */
function layoutIcons(W, H, n, r, portrait) {
  const pts = []; const cy = portrait ? H * .46 : H * .5;
  if (n === 1) pts.push([W * .5, cy]);
  else if (portrait) pts.push([W * .5, H * .3], [W * .5, H * .52]);
  else pts.push([W * .34, cy], [W * .66, cy]);
  return pts;
}
function renderDoodle(ctx, W, H, sc, t, tm, pal) {
  ctx.fillStyle = '#FDFDFB'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,.035)'; ctx.lineWidth = 1; for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const portrait = H > W, U = Math.min(W, H); const ics = sc.icons.slice(0, 2); const pos = layoutIcons(W, H, ics.length, 0, portrait);
  const push = 1 + t * .05; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  let tip = null; const drawDur = Math.min(.8, 2.6 / Math.max(1, sc.dur));
  ics.forEach((k, i) => { const p0 = i * drawDur / ics.length * .9, p = clamp((t - p0) / (drawDur / ics.length)); if (p > 0) { const tp = drawIcon(ctx, k, pos[i][0], pos[i][1], U * (portrait ? .3 : .36), pal, 'doodle', p, sc.seed + i, tm); if (tp) tip = tp; } });
  // handwritten keyword
  const kw = (sc.kw || '').toUpperCase(); const wk = clamp((t - drawDur) / .25);
  if (kw && wk > 0) { ctx.font = `${Math.round(U * .085)}px "Permanent Marker"`; ctx.fillStyle = pal.a[0]; ctx.textAlign = 'center'; const tw = ctx.measureText(kw).width; const y = portrait ? H * .8 : H * .76;
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - tw / 2 - 10, 0, (tw + 20) * wk, H); ctx.clip(); ctx.fillText(kw, W / 2, y); ctx.restore();
    if (wk > .1 && wk < 1) tip = [W / 2 - tw / 2 + tw * wk, y - U * .03]; }
  ctx.restore();
  if (tip) drawHand(ctx, (tip[0] - W / 2) * push + W / 2, (tip[1] - H / 2) * push + H / 2, U * .42, tm);
}
function renderSketch(ctx, W, H, sc, t, tm, pal) {
  ctx.drawImage(paperTex(W, H), 0, 0);
  const portrait = H > W, U = Math.min(W, H); const ics = sc.icons.slice(0, 2); const pos = layoutIcons(W, H, ics.length, 0, portrait);
  const pan = (t - .5) * U * .04; ctx.save(); ctx.translate(pan, 0);
  // ground scribble
  ctx.strokeStyle = 'rgba(60,60,60,.35)'; ctx.lineWidth = 1.4; const r = rng(sc.seed);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(W * .08, H * .8 + i * 3); for (let x = W * .08; x < W * .92; x += 20) ctx.lineTo(x, H * .8 + i * 3 + (r() - .5) * 4); ctx.stroke(); }
  ics.forEach((k, i) => { const p = clamp(t * 1.5 - i * .2); drawIcon(ctx, k, pos[i][0], pos[i][1] - U * .04, U * (portrait ? .3 : .34), pal, 'sketch', p, sc.seed + i, tm); });
  ctx.restore();
  const kw = sc.kw; if (kw) { ctx.font = `${Math.round(U * .07)}px "Caveat"`; ctx.fillStyle = '#333'; ctx.textAlign = 'center'; ctx.globalAlpha = clamp(t * 3 - 1); ctx.fillText(kw, W / 2, portrait ? H * .9 : H * .92); ctx.globalAlpha = 1; }
  const g = ctx.createRadialGradient(W / 2, H / 2, U * .3, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,40,10,.18)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function renderStickman(ctx, W, H, sc, t, tm, pal) {
  ctx.fillStyle = '#FFFEFA'; ctx.fillRect(0, 0, W, H);
  const portrait = H > W, U = Math.min(W, H), gy = portrait ? H * .72 : H * .82;
  ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  const pose = sc.pose || poseFor(sc.text);
  let x = portrait ? W * .5 : W * .3; if (pose === 'walk') x = lerp(W * .18, W * .42, t);
  const fig = stickFigure(ctx, x, gy, U * (portrait ? .26 : .3), pose, tm, '#111');
  const ics = sc.icons; const p = E.back(clamp(t * 2.2 - .15));
  if (pose === 'think') { // thought bubble
    const bx = x + U * .3, by = gy - U * .66; ctx.globalAlpha = clamp(t * 3);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3;
    [[.04, .02], [.08, .045]].forEach(([d, rr]) => { ctx.beginPath(); ctx.arc(x + U * .07 + U * d * 1.6, gy - U * .6 - U * d * 1.2, U * rr * .5, 0, TAU); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.ellipse(bx, by, U * .2, U * .15, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    drawIcon(ctx, ics[0], bx, by, U * .2 * p, pal, 'flat', 1);
  } else {
    const ix = portrait ? W * .5 : W * .68, iy = portrait ? H * .3 : H * .42;
    ctx.save(); ctx.translate(ix, iy); ctx.rotate(Math.sin(tm * 2) * .04); drawIcon(ctx, ics[0], 0, 0, U * .34 * p, pal, 'flat', 1); ctx.restore();
    if (pose === 'point') { ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fig.hand[0] + 10, fig.hand[1]); ctx.lineTo(ix - U * .2, iy); ctx.stroke(); ctx.setLineDash([]); }
    if (pose === 'celebrate') { const r = rng(sc.seed); for (let i = 0; i < 24; i++) { const a = r() * TAU, d = (tm * 160 + r() * 200) % (U * .5); ctx.fillStyle = pal.a[i % 5]; ctx.fillRect(x + Math.cos(a) * d, gy - U * .6 + Math.sin(a) * d * .6 + d * .3, 8, 14); } }
    if (pose === 'sad') { ctx.fillStyle = '#5aa9e6'; const dy = (tm * 120) % (U * .2); ctx.beginPath(); ctx.ellipse(x + U * .02, gy - U * .6 + dy, 5, 8, 0, 0, TAU); ctx.fill(); }
  }
}
function renderFlat(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H);
  const bg = sc.bg || pal.bg; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // room / backdrop shapes
  const r = rng(sc.seed); ctx.fillStyle = shade(bg, -.06); ctx.beginPath(); ctx.arc(W * .72, H * .4, U * .38, 0, TAU); ctx.fill();
  ctx.fillStyle = shade(bg, -.12); ctx.fillRect(0, H * (portrait ? .74 : .8), W, H);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = rgba(pal.a[i % 5], .22); const s = U * (.02 + r() * .03); ctx.beginPath(); ctx.arc(r() * W, r() * H * .6, s, 0, TAU); ctx.fill(); }
  // plant prop
  const px = portrait ? W * .12 : W * .08, py = H * (portrait ? .74 : .8); ctx.fillStyle = pal.a[3]; ctx.beginPath(); ctx.ellipse(px, py - U * .16, U * .04, U * .11, -.3, 0, TAU); ctx.ellipse(px + U * .04, py - U * .18, U * .035, U * .1, .3, 0, TAU); ctx.fill(); ctx.fillStyle = pal.a[0]; roundRect(ctx, px - U * .035, py - U * .08, U * .09, U * .08, 6); ctx.fill();
  const pose = sc.pose || poseFor(sc.text); const look = sc.seed % 20;
  const fx = portrait ? W * .5 : (pose === 'walk' ? lerp(W * .2, W * .36, t) : W * .3);
  flatPerson(ctx, fx, H * (portrait ? .76 : .84), U * (portrait ? .19 : .23), pose, tm, look, pal);
  // board with icons
  const bx = portrait ? W * .5 : W * .66, by = portrait ? H * .27 : H * .42, bw = U * (portrait ? .62 : .5), bh = U * .38;
  const k = E.back(clamp(t * 3)); ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; roundRect(ctx, -bw / 2 + 8, -bh / 2 + 10, bw, bh, 22); ctx.fill();
  ctx.fillStyle = '#fff'; roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.fill();
  const ics = sc.icons.slice(0, 2);
  ics.forEach((kk, i) => { const pp = E.back(clamp(t * 3 - .5 - i * .3)); const ox = ics.length > 1 ? (i ? bw * .22 : -bw * .22) : 0; drawIcon(ctx, kk, ox, -bh * .02 + Math.sin(tm * 2 + i) * 4, bh * .62 * pp, pal, 'flat', 1); });
  ctx.restore();
}
function renderDepth25(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H);
  const cam = Math.sin(t * Math.PI - Math.PI / 2) * U * .06, zoom = 1 + t * .08;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(pal.a[1], .35)); g.addColorStop(1, shade(pal.a[1], -.25)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const layers = [.15, .35, .6, 1]; const r = rng(sc.seed);
  layers.forEach((d, li) => {
    ctx.save(); ctx.translate(W / 2 + cam * d * 2, H / 2); ctx.scale(lerp(1, zoom, d), lerp(1, zoom, d)); ctx.translate(-W / 2, -H / 2);
    if (li < 3) { // cut-paper hills with shadow
      const col = shade(pal.a[(li + 2) % 5], -.1 * li); const base = H * (.55 + li * .12);
      ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-W * .2, H * 1.2); ctx.lineTo(-W * .2, base);
      for (let x = -W * .2; x <= W * 1.2; x += W / 8) ctx.quadraticCurveTo(x + W / 16, base - U * (.06 + r() * .1), x + W / 8, base); ctx.lineTo(W * 1.2, H * 1.2); ctx.fill(); ctx.shadowColor = 'transparent';
      if (li === 0) { ctx.fillStyle = pal.a[2]; ctx.shadowColor = rgba(pal.a[2], .6); ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(W * .78, H * .22, U * .08, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent'; }
    } else { // hero tokens
      const ics = sc.icons.slice(0, 2); const pos = layoutIcons(W, H, ics.length, 0, portrait);
      ics.forEach((k, i) => { const pp = E.back(clamp(t * 2.5 - i * .25)); const fl = Math.sin(tm * 1.6 + i * 2) * U * .015;
        ctx.save(); ctx.translate(pos[i][0], pos[i][1] - U * .05 + fl); ctx.rotate(Math.sin(tm + i) * .05); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, U * .22 - fl, U * .13 * pp, U * .025 * pp, 0, 0, TAU); ctx.fill();
        drawIcon(ctx, k, 0, 0, U * .34 * pp, pal, 'depth', 1); ctx.restore(); });
    }
    ctx.restore();
  });
  // foreground blur leaves for depth
  ctx.save(); ctx.filter = `blur(${Math.round(U * .012)}px)`; ctx.fillStyle = shade(pal.a[3], -.35); const fx = cam * 3.2;
  ctx.beginPath(); ctx.ellipse(W * .02 + fx, H * .95, U * .18, U * .08, -.4, 0, TAU); ctx.ellipse(W * .98 + fx, H * .9, U * .2, U * .07, .5, 0, TAU); ctx.fill(); ctx.restore();
}
function renderMotion(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const ci = sc.seed % 5; const base = pal.a[ci], c2 = pal.a[(ci + 1) % 5], c3 = pal.a[(ci + 2) % 5];
  ctx.fillStyle = shade(base, -.55); ctx.fillRect(0, 0, W, H);
  // expanding rings & sweeping bars
  for (let i = 0; i < 4; i++) { const k = ((tm * .35 + i / 4) % 1); ctx.strokeStyle = rgba(c2, (1 - k) * .45); ctx.lineWidth = U * .012; ctx.beginPath(); ctx.arc(W / 2, H / 2, k * Math.max(W, H) * .7, 0, TAU); ctx.stroke(); }
  const sw = E.inOut(clamp(t * 2.5)); ctx.fillStyle = c3; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-.35);
  ctx.fillRect(-W, -U * .3, W * 2 * sw, U * .05); ctx.fillStyle = c2; ctx.fillRect(W - W * 2 * sw, U * .26, W * 2, U * .03); ctx.restore();
  // dotted grid
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 20; x < W; x += U * .06) for (let y = 20; y < H; y += U * .06) ctx.fillRect(x, y, 3, 3);
  // badge
  const bk = E.elastic(clamp(t * 2.2)); const bx = portrait ? W / 2 : W * .32, by = portrait ? H * .38 : H / 2, br = U * .22;
  ctx.save(); ctx.translate(bx, by); ctx.scale(bk, bk); ctx.rotate(Math.sin(tm) * .05);
  ctx.fillStyle = base; ctx.beginPath(); ctx.arc(0, 0, br, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = U * .008; ctx.setLineDash([U * .02, U * .015]); ctx.lineDashOffset = -tm * 40; ctx.beginPath(); ctx.arc(0, 0, br * 1.15, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  if (sc.props && sc.props[0]) drawProp(ctx, sc.props[0], 0, 0, br * 1.25, { shadow: false }); else drawIcon(ctx, sc.icons[0], 0, 0, br * 1.25, { ...pal, a: ['#fff', '#fff', c3, '#fff', c2] }, 'motion', clamp(t * 2.2)); ctx.restore();
  // kinetic keyword stack
  const words = [...new Set([(sc.kw || ''), ...keywords(sc.text, 4)].map(w => String(w).toLowerCase()).filter(Boolean))].slice(0, 3);
  ctx.textAlign = portrait ? 'center' : 'left'; const tx = portrait ? W / 2 : W * .56;
  const maxTW = portrait ? W * .86 : W * .4; words.forEach((w, i) => { const k = E.out(clamp(t * 3 - .3 - i * .18)); let sz = U * (i === 0 ? .11 : .065); ctx.font = `900 ${sz}px "Archivo Black"`; const mw = ctx.measureText(w.toUpperCase()).width; if (mw > maxTW) { sz *= maxTW / mw; ctx.font = `900 ${sz}px "Archivo Black"`; } ctx.globalAlpha = k; ctx.fillStyle = i === 0 ? '#fff' : (i === 1 ? c3 : c2);
    const y = (portrait ? H * .54 : H * .36) + i * U * .1; ctx.fillText(w.toUpperCase(), tx + (1 - k) * U * .2 * (portrait ? 0 : 1), y + (1 - k) * (portrait ? 30 : 0)); });
  ctx.globalAlpha = 1;
}
const RENDER2D = { explainer: (...a) => renderExplain(...a), stickman: (...a) => renderCartoonStick(...a), stickpro: (...a) => renderStickPro(...a), motion: (...a) => renderMotion2(...a), depth25: (...a) => renderGlass(...a), motionclassic: renderMotion, depthclassic: renderDepth25, doodle: (W2c, W, H, sc, t, tm, p) => renderBoard2(W2c, W, H, sc, t, tm, p, false), sketch: (W2c, W, H, sc, t, tm, p) => renderBoard2(W2c, W, H, sc, t, tm, p, true), doodleclassic: (...a) => renderBoardPro(...a), kinetic: (...a) => renderKinetic(...a), minimal: (...a) => renderMinimal(...a), stickclassic: renderStickman, sketchclassic: renderSketch, flat: (...a) => renderExplainer(...a), flatclassic: renderFlat, };
