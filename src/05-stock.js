/* ============ STOCK LIBRARY: layered cinematic scenes (images) + animated loops (video) ============
   Each scene = list of layers at depths 0 (far) .. 1 (near). Camera moves create true parallax. */
const STOCK_SCENES = {
  mountains: { name: 'Alpine dawn', tags: 'mountain adventure nature climb goal peak hike journey outdoor travel challenge' },
  city: { name: 'City skyline', tags: 'city business work money urban office corporate economy startup company job career' },
  neon: { name: 'Neon night', tags: 'night tech technology future cyber ai digital game gaming crypto internet hacker' },
  ocean: { name: 'Ocean sunset', tags: 'ocean sea beach water summer travel vacation calm peace island wave' },
  forest: { name: 'Misty forest', tags: 'forest tree nature environment mystery calm green climate animal wild' },
  desert: { name: 'Desert dunes', tags: 'desert history ancient egypt empire sand hot dry pyramid civilization war' },
  space: { name: 'Deep space', tags: 'space universe planet galaxy star science alien cosmos nasa astronomy future' },
  studio: { name: 'Studio gradient', tags: 'product design brand creative minimal studio podcast talk interview' },
  storm: { name: 'Storm coast', tags: 'danger storm dark crisis fear horror war problem warning dramatic' },
};
const STOCK_KEYS = Object.keys(STOCK_SCENES);
const VIDEO_LOOPS = { clouds: 'Drifting clouds', rain: 'Rain & fog', snow: 'Snowfall', birds: 'Birds in flight', trails: 'Light trails', fireflies: 'Fireflies', warp: 'Star warp', waves: 'Rolling waves', dust: 'Floating dust' };
const LOOP_FOR = { mountains: 'clouds', city: 'trails', neon: 'rain', ocean: 'waves', forest: 'fireflies', desert: 'dust', space: 'warp', studio: 'dust', storm: 'rain' };
const CAMERA_MOVES = { dollyIn: 'Dolly in', dollyOut: 'Dolly out', panL: 'Pan left', panR: 'Pan right', crane: 'Crane up', orbit: 'Orbit parallax', vertigo: 'Vertigo zoom', handheld: 'Handheld drift', static: 'Locked off' };
function pickStock(text) { const w = String(text).toLowerCase(); let best = 'city', bs = -1; for (const k of STOCK_KEYS) { let s = 0; for (const t of STOCK_SCENES[k].tags.split(' ')) if (w.includes(t)) s += t.length > 4 ? 2 : 1; if (s > bs) { bs = s; best = k; } } if (bs <= 0) best = STOCK_KEYS[hash(text) % STOCK_KEYS.length]; return best; }
const _layerCache = new Map();
function ridgeLayer(c, W, H, base, amp, col, seed, rough, snow) {
  const x = c.getContext('2d'), r = rng(seed); const pts = []; let y = base, v = 0;
  for (let i = 0; i <= 64; i++) { v += (r() - .5) * amp * rough; v *= .82; y = base + Math.sin(i * .35 + seed) * amp * .5 + v * 2 + noise1(i * .3, seed) * amp; pts.push([i / 64 * W, y]); }
  x.beginPath(); x.moveTo(0, H); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(W, H); x.closePath();
  const g = x.createLinearGradient(0, base - amp, 0, H); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); x.fillStyle = g; x.fill();
  if (snow) { x.save(); x.clip(); x.fillStyle = 'rgba(255,255,255,.75)'; pts.forEach((p, i) => { if (p[1] < base - amp * .25) { x.beginPath(); x.moveTo(p[0] - 30, p[1] + 30); x.lineTo(p[0], p[1] - 2); x.lineTo(p[0] + 30, p[1] + 34); x.fill(); } }); x.restore(); }
  return pts;
}
function skyGrad(x, W, H, stops) { const g = x.createLinearGradient(0, 0, 0, H); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
function buildStock(kind, seed, W0, H0) {
  const key = `${kind}|${seed}|${W0}x${H0}`; if (_layerCache.has(key)) return _layerCache.get(key);
  const W = Math.round(W0 * 1.3), H = Math.round(H0 * 1.3), U = Math.min(W, H); const L = []; const r = rng(seed);
  const mk = (depth, blur = 0) => { const c = makeCanvas(W, H); L.push({ c, depth, blur }); return c; };
  const sky = mk(0).getContext('2d');
  switch (kind) {
    case 'mountains': {
      skyGrad(sky, W, H, ['#2E3A6B', '#E8857A', '#FFD29D']); sky.fillStyle = 'rgba(255,240,200,.9)'; sky.shadowColor = '#FFE3A3'; sky.shadowBlur = 80; sky.beginPath(); sky.arc(W * .62, H * .5, U * .07, 0, TAU); sky.fill();
      ridgeLayer(mk(.15), W, H, H * .52, U * .12, ['#8C7BA8', '#B79BB0'], seed, .6, true);
      ridgeLayer(mk(.35), W, H, H * .62, U * .1, ['#5E4D7A', '#7D6A8E'], seed + 1, .7, true);
      ridgeLayer(mk(.6), W, H, H * .72, U * .07, ['#3A2F52', '#4A3B60'], seed + 2, .8);
      const fg = mk(1, U * .004).getContext('2d'); fg.fillStyle = '#1A1428'; for (let i = 0; i < 9; i++) { const tx = r() * W, th = U * (.12 + r() * .15), ty = H * .95; fg.beginPath(); fg.moveTo(tx, ty - th); fg.lineTo(tx - th * .25, ty); fg.lineTo(tx + th * .25, ty); fg.fill(); } fg.fillRect(0, H * .93, W, H); break; }
    case 'city': case 'neon': {
      const night = kind === 'neon'; skyGrad(sky, W, H, night ? ['#0A0820', '#2B0F45', '#5B1A5E'] : ['#6BA6E8', '#C8DFF5', '#F5E6D3']);
      if (night) { sky.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { sky.globalAlpha = r(); sky.fillRect(r() * W, r() * H * .5, 1.5, 1.5); } sky.globalAlpha = 1; }
      [[.2, .5, 0.55], [.45, .62, 0.75], [.75, .72, 1]].forEach(([d, base, sc2], li) => {
        const c = mk(d, li === 0 ? U * .003 : 0), x = c.getContext('2d'); let bx = -20;
        while (bx < W) { const bw = U * (.05 + r() * .07) * sc2, bh = U * (.15 + r() * .35) * sc2; const top = H * base - bh;
          x.fillStyle = night ? shade('#1C1238', -.2 * li + .1) : shade('#5A6B85', -.18 * li); x.fillRect(bx, top, bw, H - top);
          for (let wy = top + 8; wy < H; wy += 12 * sc2 + 4) for (let wx = bx + 5; wx < bx + bw - 6; wx += 10 * sc2 + 3) { if (r() > (night ? .55 : .8)) { x.fillStyle = night ? ['#FF4FD8', '#4FE3FF', '#FFE45C', '#FFB86B'][Math.floor(r() * 4)] : 'rgba(255,255,255,.45)'; x.globalAlpha = night ? .85 : .7; x.fillRect(wx, wy, 5 * sc2 + 1, 6 * sc2 + 1); x.globalAlpha = 1; } }
          bx += bw + U * .006; }
      });
      const fg = mk(1, U * .006).getContext('2d'); fg.fillStyle = night ? '#07050F' : '#2B3340'; fg.fillRect(0, H * .88, W, H); if (night) { fg.fillStyle = 'rgba(255,79,216,.35)'; fg.fillRect(0, H * .875, W, 4); }
      break; }
    case 'ocean': {
      skyGrad(sky, W, H, ['#3B2D6B', '#F0766B', '#FFC57A']); sky.shadowColor = '#FFD08A'; sky.shadowBlur = 100; sky.fillStyle = '#FFE1A8'; sky.beginPath(); sky.arc(W * .5, H * .56, U * .09, 0, TAU); sky.fill(); sky.shadowBlur = 0;
      const sea = mk(.3).getContext('2d'); const g = sea.createLinearGradient(0, H * .58, 0, H); g.addColorStop(0, '#E9806E'); g.addColorStop(.3, '#5B4A8A'); g.addColorStop(1, '#1D1B45'); sea.fillStyle = g; sea.fillRect(0, H * .58, W, H);
      sea.fillStyle = 'rgba(255,220,160,.55)'; for (let i = 0; i < 40; i++) { const y = H * .6 + i * i * .25 * U / 400, w = U * (.02 + i * .004); sea.fillRect(W * .5 - w / 2 + (r() - .5) * 20, y, w, 2 + i * .1); }
      const isl = mk(.55).getContext('2d'); isl.fillStyle = '#2A1F45'; isl.beginPath(); isl.ellipse(W * .16, H * .6, U * .22, U * .04, 0, Math.PI, TAU); isl.fill();
      const fg = mk(1, U * .004).getContext('2d'); fg.strokeStyle = '#140F26'; fg.lineWidth = U * .012; fg.beginPath(); fg.moveTo(W * .88, H); fg.quadraticCurveTo(W * .84, H * .6, W * .76, H * .38); fg.stroke(); fg.fillStyle = '#140F26';
      for (let i = 0; i < 7; i++) { fg.save(); fg.translate(W * .76, H * .38); fg.rotate(i / 7 * TAU); fg.beginPath(); fg.ellipse(U * .09, 0, U * .1, U * .02, .3, 0, TAU); fg.fill(); fg.restore(); } break; }
    case 'forest': {
      skyGrad(sky, W, H, ['#A9C6B8', '#D9E6D2', '#EEF2E0']);
      [[.15, '#9DB8A8', .2], [.35, '#6F9483', .35], [.6, '#41675A', .5], [.95, '#1E3A30', .8]].forEach(([d, col, s], li) => { const c = mk(d, li === 3 ? U * .006 : 0), x = c.getContext('2d'); x.fillStyle = col;
        for (let i = 0; i < 14 - li * 2; i++) { const tx = r() * W, th = U * (.35 + r() * .3) * (s + .5), base = H * (.7 + li * .08); x.fillRect(tx - 3 * s * 3, base - th * .2, 6 * s * 3, th * .3); for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(tx, base - th + k * th * .18); x.lineTo(tx - th * .18 * (1 + k * .3), base - th * .55 + k * th * .2); x.lineTo(tx + th * .18 * (1 + k * .3), base - th * .55 + k * th * .2); x.fill(); } }
        x.fillRect(0, H * (.72 + li * .08), W, H); x.fillStyle = 'rgba(230,240,230,.25)'; x.fillRect(0, 0, W, H * (.72 + li * .08)); }); break; }
    case 'desert': {
      skyGrad(sky, W, H, ['#F4A65E', '#F9D29B', '#FCE9C8']); sky.fillStyle = '#FFF4DA'; sky.shadowColor = '#fff'; sky.shadowBlur = 60; sky.beginPath(); sky.arc(W * .3, H * .32, U * .06, 0, TAU); sky.fill(); sky.shadowBlur = 0;
      const pyr = mk(.2).getContext('2d'); [[.6, .2], [.72, .14], [.5, .1]].forEach(([px, s]) => { const b = H * .62, h = U * s * 1.6; pyr.fillStyle = '#D9935A'; pyr.beginPath(); pyr.moveTo(W * px, b - h); pyr.lineTo(W * px - h, b); pyr.lineTo(W * px + h, b); pyr.fill(); pyr.fillStyle = '#B87440'; pyr.beginPath(); pyr.moveTo(W * px, b - h); pyr.lineTo(W * px + h, b); pyr.lineTo(W * px + h * .2, b); pyr.fill(); });
      ridgeLayer(mk(.4), W, H, H * .66, U * .05, ['#E8A866', '#D48A4E'], seed, .3); ridgeLayer(mk(.7), W, H, H * .76, U * .05, ['#C97B42', '#A8602F'], seed + 3, .3); ridgeLayer(mk(1, U * .004), W, H, H * .9, U * .03, ['#8A4B23', '#6B3818'], seed + 5, .3); break; }
    case 'space': {
      sky.fillStyle = '#05040D'; sky.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { sky.globalAlpha = r(); sky.fillStyle = r() > .9 ? '#9BD3FF' : '#fff'; sky.fillRect(r() * W, r() * H, 1.4, 1.4); } sky.globalAlpha = 1;
      const neb = mk(.12).getContext('2d'); for (let i = 0; i < 6; i++) { const g = neb.createRadialGradient(W * (.2 + r() * .6), H * (.2 + r() * .6), 0, W * .5, H * .5, U * .6); g.addColorStop(0, rgba(['#7B3FE4', '#E43F8C', '#3FA9E4'][i % 3], .25)); g.addColorStop(1, 'rgba(0,0,0,0)'); neb.fillStyle = g; neb.fillRect(0, 0, W, H); }
      const pl = mk(.5).getContext('2d'); const px = W * .66, py = H * .5, pr = U * .22; const g2 = pl.createRadialGradient(px - pr * .4, py - pr * .4, pr * .1, px, py, pr); g2.addColorStop(0, '#F4C27A'); g2.addColorStop(.7, '#B5562E'); g2.addColorStop(1, '#3A1408'); pl.fillStyle = g2; pl.beginPath(); pl.arc(px, py, pr, 0, TAU); pl.fill();
      pl.strokeStyle = 'rgba(240,200,150,.6)'; pl.lineWidth = U * .012; pl.beginPath(); pl.ellipse(px, py, pr * 1.7, pr * .32, -.25, 0, TAU); pl.stroke();
      const mo = mk(1, U * .008).getContext('2d'); const g3 = mo.createRadialGradient(W * .18, H * .8, 0, W * .18, H * .8, U * .16); g3.addColorStop(0, '#9AA0B0'); g3.addColorStop(1, '#2A2D38'); mo.fillStyle = g3; mo.beginPath(); mo.arc(W * .18, H * .82, U * .15, 0, TAU); mo.fill(); break; }
    case 'storm': {
      skyGrad(sky, W, H, ['#1B222C', '#3A4554', '#56606B']); const cl = mk(.2, U * .01).getContext('2d'); for (let i = 0; i < 26; i++) { cl.fillStyle = rgba('#232B36', .6); cl.beginPath(); cl.ellipse(r() * W, H * (.1 + r() * .3), U * (.1 + r() * .2), U * (.04 + r() * .05), 0, 0, TAU); cl.fill(); }
      const sea = mk(.45).getContext('2d'); sea.fillStyle = '#1E2A33'; sea.fillRect(0, H * .66, W, H); const lh = mk(.6).getContext('2d'); lh.fillStyle = '#E8E2D6'; lh.fillRect(W * .7, H * .4, U * .04, U * .26); lh.fillStyle = '#B33'; lh.fillRect(W * .7, H * .48, U * .04, U * .03); lh.fillStyle = '#FFE9A0'; lh.shadowColor = '#FFE9A0'; lh.shadowBlur = 50; lh.fillRect(W * .7, H * .38, U * .04, U * .03); lh.shadowBlur = 0;
      ridgeLayer(mk(1, U * .004), W, H, H * .82, U * .06, ['#0D1216', '#0D1216'], seed, .9); break; }
    default: { // studio
      const g = sky.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .5, U); g.addColorStop(0, '#F3E7FF'); g.addColorStop(.5, '#9C8DF0'); g.addColorStop(1, '#2C2466'); sky.fillStyle = g; sky.fillRect(0, 0, W, H);
      const bk = mk(.3, U * .02).getContext('2d'); for (let i = 0; i < 18; i++) { bk.fillStyle = rgba(['#FFD6E8', '#B8F2FF', '#FFF4B8'][i % 3], .35); bk.beginPath(); bk.arc(r() * W, r() * H, U * (.02 + r() * .06), 0, TAU); bk.fill(); }
      const fl = mk(.7).getContext('2d'); fl.fillStyle = 'rgba(30,20,70,.35)'; fl.beginPath(); fl.ellipse(W / 2, H * .82, W * .6, H * .12, 0, 0, TAU); fl.fill(); }
  }
  L.forEach(l => { if (l.blur) { const c = makeCanvas(W, H), x = c.getContext('2d'); x.filter = `blur(${l.blur}px)`; x.drawImage(l.c, 0, 0); l.c = c; } });
  const out = { layers: L, W, H }; _layerCache.set(key, out); if (_layerCache.size > 40) _layerCache.delete(_layerCache.keys().next().value); return out;
}
/* camera transform for move at progress t: returns {x,y,z,rot} in normalized units */
function camAt(move, t, tm, intensity = 1) {
  const e = E.sine(t); const k = intensity;
  switch (move) {
    case 'dollyIn': return { x: 0, y: 0, z: lerp(0, .16, e) * k, r: 0 };
    case 'dollyOut': return { x: 0, y: 0, z: lerp(.16, 0, e) * k, r: 0 };
    case 'panL': return { x: lerp(.06, -.06, e) * k, y: 0, z: .06, r: 0 };
    case 'panR': return { x: lerp(-.06, .06, e) * k, y: 0, z: .06, r: 0 };
    case 'crane': return { x: 0, y: lerp(-.05, .05, e) * k, z: .07, r: 0 };
    case 'orbit': return { x: Math.sin(e * Math.PI - Math.PI / 2) * .07 * k, y: 0, z: .05 + .04 * e * k, r: (e - .5) * .03 * k };
    case 'vertigo': return { x: 0, y: 0, z: lerp(0, .2, e) * k, r: 0, vert: true };
    case 'handheld': return { x: noise1(tm * .7, 1) * .012 * k, y: noise1(tm * .6, 2) * .01 * k, z: .05, r: noise1(tm * .5, 3) * .006 * k };
    default: return { x: 0, y: 0, z: .02, r: 0 };
  }
}
/* draw layered scene with camera; insertAt(depthIndex) hook draws titles BEHIND foreground */
function renderStock(ctx, W, H, kind, seed, cam, opts = {}) {
  const S = buildStock(kind, seed, W, H); const n = S.layers.length;
  S.layers.forEach((l, i) => {
    if (opts.behind && i === n - 1) opts.behind();
    const d = l.depth; let z = 1 + cam.z * (.25 + d * 1.1); if (cam.vert) z = 1 + cam.z * (d * 1.6) - cam.z * .3 + .3 * cam.z;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(cam.r * (.4 + d)); ctx.scale(z, z); ctx.translate(-W / 2 + cam.x * W * (.3 + d * 1.4), -H / 2 + cam.y * H * (.3 + d * 1.4));
    ctx.drawImage(l.c, -(S.W - W) / 2, -(S.H - H) / 2); ctx.restore();
  });
  if (opts.loop) renderLoop(ctx, W, H, opts.loop, opts.tm || 0, seed, cam);
}
/* animated overlay loops that make stock scenes feel like footage */
function renderLoop(ctx, W, H, loop, tm, seed, cam = { x: 0, y: 0 }) {
  const r = rng(seed + 99), U = Math.min(W, H); ctx.save();
  switch (loop) {
    case 'clouds': for (let i = 0; i < 9; i++) { const sp = .01 + r() * .02, x = ((r() + tm * sp) % 1.4 - .2) * W + cam.x * W * .3, y = H * (.08 + r() * .3); ctx.fillStyle = 'rgba(255,240,235,.22)'; ctx.filter = `blur(${Math.round(U * .015)}px)`; ctx.beginPath(); ctx.ellipse(x, y, U * (.12 + r() * .1), U * .03, 0, 0, TAU); ctx.fill(); } break;
    case 'rain': ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 1.2; for (let i = 0; i < 220; i++) { const x = r() * W, sp = .6 + r() * .6, y = ((r() + tm * sp) % 1) * H * 1.1 - 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + U * .03); ctx.stroke(); } ctx.fillStyle = 'rgba(180,190,210,.08)'; ctx.fillRect(0, H * .6, W, H); break;
    case 'snow': ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 160; i++) { const s = 1 + r() * 3, sp = .05 + r() * .1, x = (r() * W + Math.sin(tm + i) * 20), y = ((r() + tm * sp) % 1) * H; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); } break;
    case 'birds': ctx.strokeStyle = 'rgba(20,20,30,.75)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = ((r() + tm * .04) % 1.2 - .1) * W, y = H * (.2 + r() * .2) + Math.sin(tm * 2 + i) * 8, f = Math.sin(tm * 10 + i) * 6, s = U * .012; ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s / 2, y - s / 2, x, y); ctx.quadraticCurveTo(x + s / 2, y - s / 2, x + s, y - f); ctx.stroke(); } break;
    case 'trails': for (let i = 0; i < 26; i++) { const lane = H * (.86 + r() * .06), sp = .15 + r() * .3, x = ((r() + tm * sp) % 1.3 - .15) * W, red = r() > .5; const g = ctx.createLinearGradient(x - U * .2, 0, x, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, red ? 'rgba(255,60,60,.9)' : 'rgba(255,240,200,.9)'); ctx.fillStyle = g; ctx.fillRect(x - U * .2, lane, U * .2, 3); } break;
    case 'fireflies': for (let i = 0; i < 40; i++) { const x = r() * W + Math.sin(tm * .7 + i) * 30, y = H * (.4 + r() * .5) + Math.cos(tm * .5 + i) * 20, a = .5 + .5 * Math.sin(tm * 3 + i * 7); ctx.fillStyle = `rgba(255,240,150,${a * .9})`; ctx.shadowColor = '#FFE88A'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); } break;
    case 'warp': ctx.strokeStyle = 'rgba(200,225,255,.7)'; for (let i = 0; i < 140; i++) { const a = r() * TAU, d0 = ((r() + tm * .25) % 1); const d = d0 * d0 * Math.max(W, H) * .8; const cx = W / 2, cy = H / 2; ctx.lineWidth = d0 * 2.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.lineTo(cx + Math.cos(a) * d * 1.08, cy + Math.sin(a) * d * 1.08); ctx.stroke(); } break;
    case 'waves': for (let k = 0; k < 6; k++) { ctx.strokeStyle = `rgba(255,220,190,${.12 + k * .03})`; ctx.lineWidth = 2; ctx.beginPath(); const y0 = H * (.66 + k * .055); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, y0 + Math.sin(x * .02 + tm * (1 + k * .2) + k) * (3 + k * 1.5)); ctx.stroke(); } break;
    default: ctx.fillStyle = 'rgba(255,245,220,.5)'; for (let i = 0; i < 70; i++) { const x = (r() * W + tm * 8 * (r() + .2)) % W, y = (r() * H + Math.sin(tm * .4 + i) * 14), s = .8 + r() * 2.2; ctx.globalAlpha = .3 + r() * .5; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
/* user media (image/video element) with camera move + pseudo-depth "3D photo" for images */
function renderMedia(ctx, W, H, el, cam, depth3d, opts = {}) {
  const iw = el.videoWidth || el.naturalWidth || el.width, ih = el.videoHeight || el.naturalHeight || el.height; if (!iw) return;
  const cover = Math.max(W / iw, H / ih) * 1.08;
  const draw = (z, dx, dy, rot) => { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(dx * W, dy * H); ctx.drawImage(el, -iw * cover / 2, -ih * cover / 2, iw * cover, ih * cover); ctx.restore(); };
  draw(1 + cam.z * .5, cam.x * .5, cam.y * .5, cam.r * .5);
  if (opts.behind) opts.behind();
  if (depth3d) { // subject layer: soft centre mask moves more → depth
    const m = makeMediaMask(W, H); const tmp = getTmp(W, H), tx = tmp.getContext('2d'); tx.clearRect(0, 0, W, H);
    tx.save(); tx.translate(W / 2, H / 2); tx.rotate(cam.r * 1.4); const z = 1 + cam.z * 1.4; tx.scale(z, z); tx.translate(cam.x * 1.6 * W, cam.y * 1.6 * H); tx.drawImage(el, -iw * cover / 2, -ih * cover / 2, iw * cover, ih * cover); tx.restore();
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m, 0, 0); tx.globalCompositeOperation = 'source-over'; ctx.drawImage(tmp, 0, 0);
  }
}
let _mask = null, _tmp = null;
function makeMediaMask(W, H) { if (_mask && _mask.width === W && _mask.height === H) return _mask; const c = makeCanvas(W, H), x = c.getContext('2d'); const g = x.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .12, W / 2, H * .55, Math.min(W, H) * .42); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); return (_mask = c); }
function getTmp(W, H) { if (!_tmp || _tmp.width !== W || _tmp.height !== H) _tmp = makeCanvas(W, H); return _tmp; }
