/* ============ CARTOON STICKMAN (reference: viral stickman comedy shorts) ============
   round white head, huge expressive eyes, white oval torso, thick black limbs, round black fists,
   sweat drops, speed lines, squash/stretch, reaction close-ups, clean cartoon sets */
const CS_INK = '#111111';
function csLimb(ctx, x0, y0, a1, l1, a2, l2, w) { const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1, x2 = x1 + Math.sin(a1 + a2) * l2, y2 = y1 + Math.cos(a1 + a2) * l2;
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = CS_INK; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1 + (x1 - (x0 + x2) / 2) * .15, y1 + (y1 - (y0 + y2) / 2) * .15, x2, y2); ctx.stroke(); return [x2, y2, a1 + a2]; }
/* pose library: angles from straight down (+ = toward facing). la/ra arms (upper, fore), ll/rl legs (thigh, shin) */
function csPose(kind, ph) { const s = Math.sin(ph), c = Math.cos(ph);
  switch (kind) {
    case 'run': return { lean: .26, bob: Math.abs(c) * .035, la: [-.85 * s, -1.6], ra: [.85 * s, -1.6], ll: [.72 * s + .1, Math.max(0, -c) * 1.35 + .2], rl: [-.72 * s + .1, Math.max(0, c) * 1.35 + .2], sq: 1 + Math.abs(s) * .04 };
    case 'walk': return { lean: .06, bob: Math.abs(c) * .018, la: [-.45 * s, -.35], ra: [.45 * s, -.35], ll: [.42 * s, Math.max(0, -c) * .7], rl: [-.42 * s, Math.max(0, c) * .7], sq: 1 };
    case 'knock': { const k = Math.max(0, Math.sin(ph * 2.2)); return { lean: .05, bob: 0, la: [.25, -.3], ra: [1.75 - k * .35, -1.3 + k * .4], ll: [.18, .05], rl: [-.12, .05], sq: 1 }; }
    case 'scared': return { lean: -.12, bob: Math.sin(ph * 6) * .006, la: [-2.2, -.9], ra: [2.3, -.9], ll: [.3, .35], rl: [-.3, .35], sq: 1 + Math.sin(ph * 9) * .02, shake: 1 };
    case 'laugh': return { lean: -.08 + Math.sin(ph * 5) * .05, bob: Math.abs(Math.sin(ph * 5)) * .02, la: [.9, 1.6], ra: [-.5, -1.2], ll: [.3, .1], rl: [-.6, .9], sq: 1 };
    case 'point': return { lean: .04, bob: 0, la: [-.15, .2], ra: [1.55, -.05], ll: [.15, 0], rl: [-.15, 0], sq: 1 };
    case 'think': return { lean: 0, bob: 0, la: [-.2, .3], ra: [.5, -2.55], ll: [.12, 0], rl: [-.12, 0], sq: 1 };
    case 'cheer': { const j = Math.abs(Math.sin(ph * 3)); return { lean: 0, bob: j * .06, la: [-2.7, -.2], ra: [2.7, .2], ll: [.25 - j * .2, j * .5], rl: [-.25 + j * .2, j * .5], sq: 1 + j * .04 }; }
    case 'shrug': return { lean: 0, bob: 0, la: [-1.3, 1.7], ra: [1.3, -1.7], ll: [.12, 0], rl: [-.12, 0], sq: 1 };
    case 'sad': return { lean: .18, bob: 0, la: [.12, .1], ra: [-.05, .1], ll: [.1, 0], rl: [-.1, 0], sq: .97 };
    case 'facepalm': return { lean: .1, bob: 0, la: [-.1, .2], ra: [.9, -2.9], ll: [.12, 0], rl: [-.12, 0], sq: 1 };
    default: return { lean: 0, bob: Math.sin(ph * .8) * .004, la: [-.38 + Math.sin(ph * .7) * .03, -.15], ra: [.38, .15], ll: [.1, 0], rl: [-.1, 0], sq: 1 + Math.sin(ph * 1.6) * .006 };
  } }
/* face: expression set copied from the reference language */
function csFace(ctx, r, f, ex, tm, talk) { const blink = (tm % 3.7) < .1 && ex !== 'scared' && ex !== 'laugh';
  const eye = (x, y, rw, rh, px, py, veins) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = CS_INK; ctx.lineWidth = r * .055; ctx.beginPath(); ctx.ellipse(x, y, rw, blink ? rh * .12 : rh, 0, 0, TAU); ctx.fill(); ctx.stroke(); if (blink) return;
    if (veins) { ctx.strokeStyle = '#E0525C'; ctx.lineWidth = r * .018; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rw * .95, y + Math.sin(a) * rh * .95); ctx.lineTo(x + Math.cos(a + .2) * rw * .55, y + Math.sin(a + .2) * rh * .55); ctx.stroke(); } }
    const pr = Math.min(rw, rh) * (veins ? .32 : .42); ctx.fillStyle = CS_INK; ctx.beginPath(); ctx.arc(x + px, y + py, pr, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + px - pr * .35, y + py - pr * .35, pr * .3, 0, TAU); ctx.fill(); };
  const ox = f * r * .2; const look = f * r * .06;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (ex === 'scared') { eye(ox - r * .28, -r * .12, r * .3, r * .36, look, 0, true); eye(ox + r * .3, -r * .12, r * .3, r * .36, look, 0, true);
    ctx.strokeStyle = CS_INK; ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(ox - r * .5, -r * .58); ctx.quadraticCurveTo(ox - r * .3, -r * .7, ox - r * .1, -r * .6); ctx.moveTo(ox + r * .12, -r * .6); ctx.quadraticCurveTo(ox + r * .32, -r * .72, ox + r * .5, -r * .58); ctx.stroke();
    const mo = .75 + Math.sin(tm * 14) * .08; ctx.fillStyle = '#3A1618'; ctx.beginPath(); ctx.ellipse(ox, r * .45, r * .26, r * .22 * mo, 0, 0, TAU); ctx.fill(); ctx.lineWidth = r * .055; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = '#E86F7A'; ctx.beginPath(); ctx.ellipse(ox, r * .62, r * .2, r * .12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(ox - r * .22, r * .25, r * .44, r * .07); ctx.restore(); }
  else if (ex === 'laugh') { ctx.strokeStyle = CS_INK; ctx.lineWidth = r * .07; [-1, 1].forEach(s2 => { ctx.beginPath(); ctx.arc(ox + s2 * r * .28, -r * .1, r * .14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
    ctx.fillStyle = '#3A1618'; ctx.beginPath(); ctx.moveTo(ox - r * .42, r * .18); ctx.quadraticCurveTo(ox, r * .2, ox + r * .42, r * .16); ctx.quadraticCurveTo(ox + r * .3, r * .72, ox, r * .72); ctx.quadraticCurveTo(ox - r * .32, r * .72, ox - r * .42, r * .18); ctx.fill(); ctx.lineWidth = r * .055; ctx.stroke();
    ctx.fillStyle = '#E86F7A'; ctx.beginPath(); ctx.ellipse(ox + f * r * .05, r * .66 + Math.sin(tm * 12) * r * .03, r * .14, r * .2, f * .3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(ox - r * .34, r * .2, r * .68, r * .08); }
  else if (ex === 'angry') { ctx.strokeStyle = CS_INK; ctx.lineWidth = r * .07; ctx.beginPath(); ctx.moveTo(ox - r * .45, -r * .3); ctx.lineTo(ox - r * .12, -r * .12); ctx.moveTo(ox + r * .45, -r * .3); ctx.lineTo(ox + r * .12, -r * .12); ctx.stroke(); ctx.lineWidth = r * .06; ctx.beginPath(); ctx.moveTo(ox - r * .38, -r * .05); ctx.lineTo(ox - r * .15, -r * .02); ctx.moveTo(ox + r * .38, -r * .05); ctx.lineTo(ox + r * .15, -r * .02); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); roundRect(ctx, ox - r * .24, r * .3, r * .48, r * .18, r * .06); ctx.fill(); ctx.stroke(); ctx.lineWidth = r * .025; ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(ox - r * .24 + i * r * .12, r * .3); ctx.lineTo(ox - r * .24 + i * r * .12, r * .48); } ctx.moveTo(ox - r * .24, r * .39); ctx.lineTo(ox + r * .24, r * .39); ctx.stroke(); }
  else { const worried = ex === 'worried' || ex === 'sad'; const eh = worried ? r * .2 : r * .24; eye(ox - r * .24, -r * .1, r * .19, eh, look, worried ? r * .05 : 0); eye(ox + r * .26, -r * .1, r * .19, eh, look, worried ? r * .05 : 0);
    ctx.strokeStyle = CS_INK; ctx.lineWidth = r * .06; if (worried) { ctx.beginPath(); ctx.moveTo(ox - r * .42, -r * .38); ctx.lineTo(ox - r * .14, -r * .48); ctx.moveTo(ox + r * .42, -r * .38); ctx.lineTo(ox + r * .14, -r * .48); ctx.stroke(); }
    else if (ex === 'think') { ctx.beginPath(); ctx.moveTo(ox - r * .4, -r * .42); ctx.lineTo(ox - r * .1, -r * .45); ctx.moveTo(ox + r * .1, -r * .5); ctx.quadraticCurveTo(ox + r * .3, -r * .62, ox + r * .44, -r * .48); ctx.stroke(); }
    const open = talk > 0 ? talk : 0; ctx.lineWidth = r * .06;
    if (open > .15) { ctx.fillStyle = '#3A1618'; ctx.beginPath(); ctx.ellipse(ox + f * r * .04, r * .36, r * .15, r * .05 + r * .14 * open, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    else if (ex === 'sad' || ex === 'worried') { ctx.beginPath(); ctx.moveTo(ox - r * .18, r * .42); ctx.quadraticCurveTo(ox + f * r * .04, r * .3, ox + r * .2, r * .4); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(ox - r * .22, r * .3); ctx.quadraticCurveTo(ox + f * r * .04, r * .48, ox + r * .24, r * .28); ctx.stroke(); } }
  ctx.restore(); }
/* full character. x,y = feet centre, h = height */
function csChar(ctx, x, y, h, o) { const f = o.face || 1, P0 = csPose(o.pose, o.ph || 0), tm = o.tm || 0; const r = h * .145, lw = h * .03;
  const bob = P0.bob * h; ctx.save(); ctx.translate(x + (P0.shake ? Math.sin(tm * 50) * h * .006 : 0), y);
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(0, 0, h * .2 * (1 - bob / h * 2), h * .03, 0, 0, TAU); ctx.fill();
  ctx.scale(f, 1); ctx.translate(0, -bob); ctx.scale(1 / P0.sq, P0.sq);
  const hip = [0, -h * .4], neckLen = h * .27; const lean = P0.lean; const sh = [hip[0] + Math.sin(lean) * neckLen, hip[1] - Math.cos(lean) * neckLen];
  const leg = h * .205, arm = h * .145;
  const foot = (p, back) => { ctx.fillStyle = CS_INK; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.max(-.6, Math.min(.6, (p[2] || 0) * .3))); ctx.beginPath(); ctx.ellipse(h * .022, 0, h * .038, h * .02, 0, 0, TAU); ctx.fill(); ctx.restore(); };
  const fist = p => { ctx.fillStyle = CS_INK; ctx.beginPath(); ctx.arc(p[0], p[1], h * .026, 0, TAU); ctx.fill(); };
  if (o.bust) { P0.la = [-.25, 0]; P0.ra = [.25, 0]; }
  if (!o.bust) {
  // back limbs
  foot(csLimb(ctx, hip[0], hip[1], P0.rl[0], leg, -P0.rl[1], leg, lw)); const bh = csLimb(ctx, sh[0], sh[1] + h * .01, P0.la[0], arm, -P0.la[1], arm, lw); fist(bh);
  // torso: white bean shape
  ctx.save(); ctx.translate((hip[0] + sh[0]) / 2, (hip[1] + sh[1]) / 2); ctx.rotate(lean); ctx.fillStyle = '#fff'; ctx.strokeStyle = CS_INK; ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.ellipse(0, h * .02, h * .06, h * .125, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  // front limbs
  foot(csLimb(ctx, hip[0], hip[1], P0.ll[0], leg, -P0.ll[1], leg, lw)); const fh = csLimb(ctx, sh[0], sh[1] + h * .01, P0.ra[0], arm, -P0.ra[1], arm, lw); fist(fh);
  } else { ctx.strokeStyle = CS_INK; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sh[0] - h * .03, sh[1] - h * .03); ctx.lineTo(sh[0] - h * .05, sh[1] + h * .4); ctx.moveTo(sh[0] + h * .03, sh[1] - h * .03); ctx.lineTo(sh[0] + h * .05, sh[1] + h * .4); ctx.stroke(); }
  // neck + head
  const hx = sh[0] + Math.sin(lean) * h * .03, hy = sh[1] - h * .03 - r; ctx.strokeStyle = CS_INK; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hx, hy + r * .9); ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(lean * .4); ctx.fillStyle = '#fff'; ctx.strokeStyle = CS_INK; ctx.lineWidth = lw * .9; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.beginPath(); ctx.arc(-r * .15, r * .1, r * .92, Math.PI * .2, Math.PI * 1.1); ctx.arc(0, 0, r * .98, Math.PI * 1.1, Math.PI * .2, true); ctx.fill();
  ctx.scale(1, 1); csFace(ctx, r, 1, o.ex, tm, o.talk || 0); ctx.restore();
  // effects attached to the head
  if (o.sweat) { ctx.fillStyle = '#8ED3F5'; ctx.strokeStyle = '#3BA3D6'; ctx.lineWidth = h * .004; for (let i = 0; i < 4; i++) { const a = -2.4 + i * .5, q = (tm * 1.6 + i * .27) % 1; const dx = hx + Math.cos(a) * r * (1.25 + q * .5), dy = hy + Math.sin(a) * r * (1.25 + q * .5); ctx.save(); ctx.translate(dx, dy); ctx.rotate(a + Math.PI / 2); ctx.globalAlpha = 1 - q * .6; ctx.beginPath(); ctx.moveTo(0, -h * .03); ctx.quadraticCurveTo(h * .018, 0, 0, h * .012); ctx.quadraticCurveTo(-h * .018, 0, 0, -h * .03); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  if (o.pose === 'run') { ctx.strokeStyle = 'rgba(17,17,17,.55)'; ctx.lineWidth = h * .006; for (let i = 0; i < 4; i++) { const yy = -h * (.15 + i * .18), len = h * (.14 + (i % 2) * .08); ctx.beginPath(); ctx.moveTo(-h * .3 - ((tm * 3 + i * .3) % 1) * h * .1, yy); ctx.lineTo(-h * .3 - len, yy); ctx.stroke(); } }
  if (P0.shake) { ctx.strokeStyle = 'rgba(17,17,17,.6)'; ctx.lineWidth = h * .005; [-1, 1].forEach(s2 => { for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(s2 * h * .02, -h * .5, h * (.15 + i * .03), s2 > 0 ? -.5 : Math.PI - .5, s2 > 0 ? .5 : Math.PI + .5); ctx.stroke(); } }); }
  ctx.restore(); return { head: [x + f * hx, y - bob + hy], r }; }
/* ---------- sets ---------- */
function csSet(ctx, W, H, kind, cam, tm) { const U = Math.min(W, H), fy = H * (H > W ? .74 : .8);
  const px = (k) => -cam.x * k; // parallax
  if (kind === 'outdoor') { const g = ctx.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#8FD3F0'); g.addColorStop(1, '#C8ECF8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) { const cx = ((i * W * .45 + px(.15) + tm * U * .01) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, cy = H * (.12 + i * .07); ctx.fillStyle = 'rgba(255,255,255,.9)'; [0, .9, 1.7].forEach((o, j) => { ctx.beginPath(); ctx.arc(cx + o * U * .05, cy - (j === 1 ? U * .02 : 0), U * (j === 1 ? .055 : .04), 0, TAU); ctx.fill(); }); }
    // house
    const hx = W * .08 + px(.6); ctx.fillStyle = '#C79A6B'; ctx.strokeStyle = '#3B2A1E'; ctx.lineWidth = U * .006; ctx.fillRect(hx - U * .3, fy - U * .42, U * .42, U * .42); ctx.strokeRect(hx - U * .3, fy - U * .42, U * .42, U * .42); ctx.fillStyle = '#8B5E3C'; ctx.beginPath(); ctx.moveTo(hx - U * .36, fy - U * .42); ctx.lineTo(hx - U * .09, fy - U * .62); ctx.lineTo(hx + U * .18, fy - U * .42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7A4E2D'; ctx.fillRect(hx - U * .02, fy - U * .26, U * .1, U * .26); ctx.strokeRect(hx - U * .02, fy - U * .26, U * .1, U * .26); ctx.fillStyle = '#E8B84A'; ctx.beginPath(); ctx.arc(hx + U * .065, fy - U * .13, U * .008, 0, TAU); ctx.fill();
    // bushes
    for (let i = 0; i < 4; i++) { const bx = ((i * W * .38 + W * .55 + px(.8)) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25; ctx.fillStyle = i % 2 ? '#4CAF50' : '#43A047'; ctx.strokeStyle = '#25602A'; ctx.lineWidth = U * .004; ctx.beginPath(); [[-.05, 0, .06], [.03, -.04, .07], [.1, 0, .055]].forEach(([dx, dy, rr]) => ctx.arc(bx + dx * U, fy - U * .05 + dy * U, rr * U, 0, TAU)); ctx.fill(); }
    ctx.fillStyle = '#7BC96F'; ctx.fillRect(0, fy, W, H - fy); ctx.fillStyle = '#D9DADF'; ctx.fillRect(0, fy + U * .03, W, U * .07); ctx.strokeStyle = '#9EA0A8'; ctx.lineWidth = U * .003; ctx.beginPath(); ctx.moveTo(0, fy + U * .03); ctx.lineTo(W, fy + U * .03); ctx.moveTo(0, fy + U * .1); ctx.lineTo(W, fy + U * .1); ctx.stroke();
    ctx.strokeStyle = '#3E8E41'; ctx.lineWidth = U * .004; for (let i = 0; i < 24; i++) { const gx = ((i * W * .11 + px(1)) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1; ctx.beginPath(); for (let j = -2; j <= 2; j++) { ctx.moveTo(gx + j * U * .008, fy + U * .01); ctx.lineTo(gx + j * U * .014, fy - U * (.02 + (j % 2 ? .012 : .025))); } ctx.stroke(); }
  } else if (kind === 'reaction') { const g = ctx.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .7); g.addColorStop(0, '#FFF4B8'); g.addColorStop(1, '#F2D46A'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H * .45); ctx.rotate(tm * .3); ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(W, H), -U * .08); ctx.lineTo(Math.max(W, H), U * .08); ctx.fill(); } ctx.restore();
  } else { // interiors: hallway / room with door, frame, baseboard
    const wall = { hall: ['#EFE6D6', '#E2D6C2'], bath: ['#E3EEF2', '#CFE0E6'], office: ['#E6EBF2', '#D3DBE6'], kitchen: ['#F3EBD9', '#E6DAC0'] }[kind] || ['#EFE6D6', '#E2D6C2'];
    const g = ctx.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, wall[0]); g.addColorStop(1, wall[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, fy);
    ctx.fillStyle = 'rgba(0,0,0,.035)'; for (let x = (px(.9) % (U * .06) + U * .06) % (U * .06); x < W; x += U * .06) ctx.fillRect(x, 0, U * .012, fy);
    ctx.fillStyle = '#B98F84'; ctx.fillRect(0, fy, W, H - fy); ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, fy, W, U * .015);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, fy - U * .035, W, U * .035); ctx.strokeStyle = '#C9BBA5'; ctx.lineWidth = U * .002; ctx.strokeRect(-2, fy - U * .035, W + 4, U * .035);
    // picture frame
    const fx = W * .25 + px(.9); ctx.fillStyle = '#6B5A4A'; ctx.fillRect(fx - U * .13, H * .2, U * .26, U * .18); ctx.fillStyle = '#BFD8C0'; ctx.fillRect(fx - U * .115, H * .2 + U * .015, U * .23, U * .15); ctx.fillStyle = '#86B08C'; ctx.beginPath(); ctx.moveTo(fx - U * .115, H * .2 + U * .165); ctx.lineTo(fx - U * .03, H * .2 + U * .08); ctx.lineTo(fx + U * .04, H * .2 + U * .13); ctx.lineTo(fx + U * .115, H * .2 + U * .07); ctx.lineTo(fx + U * .115, H * .2 + U * .165); ctx.fill();
    // door
    const dx = W * .68 + px(1), dw = U * .3, dh = fy - H * .16; const open = cam.door || 0; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(dx - dw * .56, fy - dh - U * .03, dw * 1.12, dh + U * .03); ctx.strokeStyle = '#C9BBA5'; ctx.lineWidth = U * .003; ctx.strokeRect(dx - dw * .56, fy - dh - U * .03, dw * 1.12, dh + U * .03);
    if (open > 0) { ctx.fillStyle = kind === 'bath' ? '#CFEAF2' : '#F7F2E8'; ctx.fillRect(dx - dw / 2, fy - dh, dw, dh); ctx.fillStyle = '#6EC1E4'; ctx.fillRect(dx - dw * .45, fy - dh * .95, dw * .25, dh * .7); }
    const ww = dw * (1 - open * .75); ctx.fillStyle = '#B8763E'; ctx.strokeStyle = '#7A4A22'; ctx.lineWidth = U * .004; ctx.fillRect(dx - dw / 2, fy - dh, ww, dh); ctx.strokeRect(dx - dw / 2, fy - dh, ww, dh);
    if (open < .6) { ctx.strokeStyle = 'rgba(90,50,20,.45)'; ctx.lineWidth = U * .004; [[.12, .08, .76, .38], [.12, .54, .76, .38]].forEach(([a, b, c, d]) => ctx.strokeRect(dx - dw / 2 + ww * a, fy - dh + dh * b, ww * c, dh * d)); ctx.fillStyle = '#C9CDD3'; ctx.strokeStyle = '#6E737B'; ctx.beginPath(); ctx.arc(dx - dw / 2 + ww * .86, fy - dh * .48, U * .018, 0, TAU); ctx.fill(); ctx.stroke(); }
  } }
/* ---------- scene direction: turn a script line into staged comedy beats ---------- */
function renderCartoonStick(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const text = String(sc.text), low = text.toLowerCase(); const mood = moodFor(text);
  const ac = sc.a && sc.a.chars && sc.a.chars[0]; const ACT = { walk: 'walk', run: 'run', exercise: 'run', drive: 'walk', wave: 'wave', point: 'wave', celebrate: 'cheer', jump: 'cheer', clap: 'cheer', dance: 'cheer', sad: 'sad', facepalm: 'sad', scared: 'shock', surprised: 'shock', angry: 'fight', think: 'think' };
  const intent = ac && ACT[ac.act] ? ACT[ac.act] : typeof intentFor === 'function' ? intentFor(text, '', mood) : 'talk';
  const aset = sc.a && sc.a.set ? ({ office: 'office', kitchen: 'kitchen', cafe: 'kitchen', home: 'hall', bedroom: 'hall', suburb: 'outdoor', street: 'outdoor', city: 'outdoor', park: 'outdoor', road: 'outdoor', village: 'outdoor', farm: 'outdoor' }[sc.a.set]) : null;
  const set = aset ? aset : /\b(bath|toilet|shower)\w*/.test(low) ? 'bath' : /\b(office|work|boss|desk|meeting)\w*/.test(low) ? 'office' : /\b(kitchen|cook|food|eat)\w*/.test(low) ? 'kitchen' : /\b(outside|street|park|garden|house|home|run|ran|walk|road|sun)\w*/.test(low) ? 'outdoor' : ['hall', 'outdoor', 'office'][(sc.seed || 0) % 3];
  const two = sc.a && Array.isArray(sc.a.chars) && sc.a.chars.length ? sc.a.chars.length >= 2 : /\b(friend|friends|both|together|another|someone|boss|wife|husband|brother|sister|mom|dad|roommate|teacher|neighbor|neighbour)\b/.test(low);
  const ex0 = ac && /scared|surprised/.test(ac.act) ? 'scared' : ac && ac.act === 'angry' ? 'angry' : ac && /celebrate|dance/.test(ac.act) ? 'laugh' : ac && /sad|facepalm/.test(ac.act) ? 'worried' : mood === 'shock' || /\b(scared|panic|terrified|emergency|urgent|oh no|help)\w*/.test(low) ? 'scared' : mood === 'happy' && /\b(laugh|funny|joke|prank|haha)\w*/.test(low) ? 'laugh' : mood === 'angry' ? 'angry' : mood === 'sad' || mood === 'worried' ? 'worried' : mood === 'think' ? 'think' : 'neutral';
  // beats: establish -> action -> reaction close-up (when emotional) -> resolution
  const words = sc.words || []; const talk = mouthOpen(words, tm); const emo = ex0 === 'scared' || ex0 === 'laugh' || ex0 === 'angry';
  const beatLen = clamp(sc.dur / (emo ? 3 : 2), 1.2, 2.6); const beat = Math.floor(tm / beatLen), bt = tm - beat * beatLen; const shotKind = emo && beat === 1 ? 'close' : beat % 2 ? 'medium' : 'wide';
  const moving = intent === 'run' || intent === 'walk'; const pose = /\b(knock|knocked|knocking)\b/.test(low) ? 'knock' : moving ? intent : ex0 === 'scared' ? 'scared' : ex0 === 'laugh' ? 'laugh' : intent === 'cheer' ? 'cheer' : intent === 'wave' ? 'point' : /\b(knock|door)\w*/.test(low) ? 'knock' : ex0 === 'think' ? 'think' : ex0 === 'worried' ? (beat % 2 ? 'facepalm' : 'shrug') : ex0 === 'angry' ? 'point' : talk > 0 ? (beat % 2 ? 'point' : 'shrug') : 'idle';
  const cam = { x: moving ? tm * U * (intent === 'run' ? .9 : .35) : 0, door: /\b(open|opened)\w*/.test(low) ? clamp((tm - sc.dur * .5) / .4) : 0 };
  if (shotKind === 'close') { csSet(ctx, W, H, 'reaction', cam, tm); const h = U * 1.9; const push = 1 + bt * .03; ctx.save(); ctx.translate(W / 2, H * .5); ctx.scale(push, push); ctx.translate(-W / 2, -H * .5);
    csChar(ctx, W / 2, H * (portrait ? .66 : .86) + h * .62, h, { bust: true, pose: 'idle', ph: tm, tm, ex: ex0, talk, sweat: ex0 === 'scared', face: 1 }); ctx.restore(); return; }
  csSet(ctx, W, H, set === 'outdoor' ? 'outdoor' : set, cam, tm);
  const z = shotKind === 'medium' ? 1.3 : 1; const h = H * (portrait ? .4 : .6) * z; const fy = H * (portrait ? .74 : .8);
  ctx.save();
  const a = E.out(clamp(tm / .35)); let x1 = moving ? W * (portrait ? .5 : .42) : (two ? W * (portrait ? .32 : .36) : W * .45); if (pose === 'knock') x1 = W * .68 - U * .3;
  const ph = tm * (intent === 'run' ? 11 : 6.5);
  const r1 = csChar(ctx, x1, fy + (z > 1 ? h * .18 : 0), h, { pose, ph, tm, ex: ex0 === 'neutral' && talk > 0 ? 'neutral' : ex0, talk: two ? (beat % 2 ? 0 : talk) : talk, sweat: ex0 === 'scared' || (intent === 'run' && mood !== 'happy'), face: two && !moving ? 1 : 1 });
  if (two && !(pose === 'knock' && cam.door < .5)) { const x2 = pose === 'knock' ? W * .72 : (moving ? x1 - U * .45 : W * (portrait ? .7 : .64)); const ex2 = ex0 === 'scared' ? 'laugh' : ex0 === 'laugh' ? 'neutral' : ex0 === 'angry' ? 'worried' : 'neutral';
    csChar(ctx, x2, fy + (z > 1 ? h * .18 : 0), h * .98, { pose: moving ? intent : ex2 === 'laugh' ? 'laugh' : beat % 2 ? 'shrug' : 'idle', ph: ph + 1.7, tm: tm + .9, ex: ex2, talk: beat % 2 ? talk : 0, face: moving ? 1 : -1 }); }
  ctx.restore();
  // impact star on knocks
  if (pose === 'knock' && Math.sin(ph * 2.2) > .92) { const sx = W * .68 - U * .1, sy = fy - h * .62; ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#fff'; ctx.strokeStyle = CS_INK; ctx.lineWidth = U * .004; ctx.beginPath(); for (let i = 0; i < 16; i++) { const rr = i % 2 ? U * .015 : U * .04; ctx.lineTo(Math.cos(i / 16 * TAU) * rr, Math.sin(i / 16 * TAU) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // soft vignette like the reference
  const vg = ctx.createRadialGradient(W / 2, H / 2, U * .4, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.12)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
