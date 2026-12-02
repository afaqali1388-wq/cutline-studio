/* ============ PRO STICKMAN: big-head expressive cartoon, cartoon sets, shot cuts ============ */
function moodFor(text) {
  const w = String(text).toLowerCase();
  if (/\b(haha|lol|funny|joke|laugh|hilarious)\b/.test(w)) return 'laugh';
  if (/\b(angry|hate|scam|furious|annoyed|unfair)\b/.test(w)) return 'angry';
  if (/\b(problem|mistake|danger|risk|wrong|fail|lose|lost|broke|scared|afraid|stuck|panic|late)\b/.test(w)) return 'worried';
  if (/!|\b(never|what|huge|million|billion|insane|crazy|shock|suddenly|wow|exploded?|boom)\b/.test(w)) return 'shock';
  if (/\b(secret|actually|trick|hack|smart|clever)\b/.test(w)) return 'smug';
  if (/\?|\b(why|how|wonder|think|imagine)\b/.test(w)) return 'think';
  if (/\b(sad|cry|alone|miss|sorry)\b/.test(w)) return 'sad';
  return 'happy';
}
function stickPoseFor(text, mood) {
  const w = String(text).toLowerCase();
  if (/\b(run|ran|rush|hurry|escape|chase|fast)\b/.test(w)) return 'run';
  if (/\b(walk\w*|go|goes|going|went|travel\w*|journey|move\w*|road|step\w*)\b/.test(w)) return 'walk';
  if (mood === 'shock' || mood === 'worried') return /\b(scared|afraid|danger|panic)\b/.test(w) ? 'scared' : 'shock';
  if (mood === 'laugh') return 'laughpoint';
  if (/\b(win|won|success|grow|grew|best|finally|celebrate|million)\b/.test(w)) return 'cheer';
  if (mood === 'think') return 'think';
  if (/\b(this|look|here|first|second|third|number|step)\b/.test(w)) return 'point';
  return 'talk';
}
function stickAngles(pose, tm) {
  const s = Math.sin(tm * 7), s2 = Math.sin(tm * 3);
  switch (pose) {
    case 'run': { const r = Math.sin(tm * 13); return { lean: .22, la: -1.1 * r, le: -1.4, ra: 1.1 * r, re: -1.4, ll: .9 * r, lk: Math.max(0, r) * 1.3, rl: -.9 * r, rk: Math.max(0, -r) * 1.3, bob: Math.abs(r) * .05 }; }
    case 'walk': { const p = tm * 6.4, c = Math.sin(p), k = Math.cos(p); return { lean: .06, la: -.5 * c, le: -.35 - .15 * Math.max(0, c), ra: .5 * c, re: -.35 - .15 * Math.max(0, -c), ll: .42 * c, lk: Math.max(0, k) * .85, rl: -.42 * c, rk: Math.max(0, -k) * .85, bob: .012 + .012 * Math.cos(2 * p) }; }
    case 'cheer': { const b = Math.abs(Math.sin(tm * 6)); return { lean: 0, la: 2.7 + .15 * Math.sin(tm * 12), le: .2, ra: -2.7 - .15 * Math.sin(tm * 12), re: -.2, ll: .2, lk: 0, rl: -.2, rk: 0, bob: b * .08 }; }
    case 'shock': return { lean: -.06, la: 2.2, le: .9, ra: -2.2, re: -.9, ll: .25, lk: 0, rl: -.25, rk: 0, bob: 0, shake: .012 };
    case 'scared': return { lean: -.1, la: 1.4, le: 1.6, ra: -1.4, re: -1.6, ll: .2, lk: .3, rl: -.2, rk: .3, bob: 0, shake: .02 };
    case 'think': return { lean: 0, la: .3, le: 0, ra: -.9, re: -2.4, ll: .12, lk: 0, rl: -.12, rk: 0, bob: 0 };
    case 'point': return { lean: .03, la: .3, le: .1, ra: -1.55 + .05 * s2, re: -.05, ll: .12, lk: 0, rl: -.12, rk: 0, bob: 0 };
    case 'laughpoint': return { lean: -.08 + .05 * Math.sin(tm * 14), la: .9, le: 1.9, ra: -1.5, re: -.1, ll: .15, lk: 0, rl: -.15, rk: 0, bob: Math.abs(Math.sin(tm * 14)) * .015 };
    default: return { lean: 0, la: .35 + .3 * Math.sin(tm * 4), le: .5, ra: -.4 - .45 * Math.sin(tm * 3.2 + 1), re: -.6 - .3 * s2, ll: .12, lk: 0, rl: -.12, rk: 0, bob: Math.abs(Math.sin(tm * 2.4)) * .008 };
  }
}
/* Draw a big-head stickman. x,y = feet; h = total height. returns anchors */
/* white cartoon glove hand, oriented along the forearm */
function stickMitt(ctx, x, y, ang, h, ink, lw, pose, front) {
  const r = h * .046; ctx.save(); ctx.translate(x, y); ctx.rotate(-ang); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = ink; ctx.lineWidth = lw * .75; ctx.lineJoin = 'round';
  const point = front && (pose === 'point' || pose === 'laughpoint'), fist = pose === 'run' || pose === 'cheer';
  if (point) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-r * .28, r * .4, r * .56, r * 1.5, r * .28) : ctx.rect(-r * .28, r * .4, r * .56, r * 1.5); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, r * .55, r * .82, fist ? r * .78 : r * .95, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (!fist && !point) { ctx.beginPath(); ctx.ellipse(r * .7, r * .2, r * .3, r * .48, -.6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = lw * .45; ctx.beginPath(); ctx.moveTo(-r * .3, r * 1.05); ctx.lineTo(-r * .3, r * 1.35); ctx.moveTo(r * .1, r * 1.1); ctx.lineTo(r * .1, r * 1.4); ctx.stroke(); }
  // cuff
  ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = lw * .75; ctx.beginPath(); ctx.ellipse(0, -r * .1, r * .62, r * .26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function bigStick(ctx, x, y, h, o) {
  const tm = o.tm || 0, A = stickAngles(o.pose || 'talk', tm), mood = o.mood || 'happy', f = o.facing || 1, ink = '#151515';
  const hr = h * .19, lw = Math.max(1.6, h * .014), leg = h * .3, torso = h * .27, arm = h * .17;
  const sh = A.shake ? Math.sin(tm * 60) * h * A.shake : 0; const by = y - A.bob * h;
  ctx.save(); ctx.translate(x + sh, by); ctx.scale(f, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // ground shadow
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, A.bob * h, h * .2, h * .028, 0, 0, TAU); ctx.fill();
  const hip = [0, -leg], neck = [Math.sin(A.lean) * torso, -leg - torso * Math.cos(A.lean)];
  const limbL = (o0, a1, a2, l1, l2, w) => { const ex = o0[0] + Math.sin(a1) * l1, ey = o0[1] + Math.cos(a1) * l1, hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2; ctx.lineWidth = w; ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(o0[0], o0[1]); ctx.quadraticCurveTo(ex, ey, hx, hy); ctx.stroke(); return [hx, hy, a1 + a2]; };
  // legs + shoes
  [[A.ll, A.lk], [A.rl, -A.rk]].forEach(([a, k]) => { const p = limbL(hip, a, k, leg * .52, leg * .5, lw); ctx.fillStyle = o.shoes || ink; ctx.beginPath(); ctx.ellipse(p[0] + h * .025, p[1] - h * .006, h * .045, h * .022, 0, 0, TAU); ctx.fill(); if (o.shoes && o.shoes !== ink) { ctx.lineWidth = lw * .5; ctx.stroke(); } });
  // back arm
  const shoulder = [neck[0], neck[1] + h * .03]; const bl = limbL(shoulder, A.la, A.le, arm, arm * .95, lw);
  stickMitt(ctx, bl[0], bl[1], bl[2], h, ink, lw, o.pose, false);
  // body
  if (o.shirt) { ctx.fillStyle = o.shirt; ctx.strokeStyle = ink; ctx.lineWidth = lw * .55; ctx.beginPath(); const nx = neck[0], ny = neck[1]; ctx.moveTo(nx - h * .06, ny + h * .01); ctx.quadraticCurveTo(nx, ny - h * .01, nx + h * .06, ny + h * .01); ctx.lineTo(hip[0] + h * .07, hip[1] + h * .02); ctx.lineTo(hip[0] - h * .07, hip[1] + h * .02); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (o.pants) { ctx.fillStyle = o.pants; ctx.beginPath(); ctx.rect(hip[0] - h * .07, hip[1] + h * .015, h * .14, h * .07); ctx.fill(); ctx.stroke(); } }
  else { ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(neck[0], neck[1]); ctx.stroke(); }
  // front arm
  const fr = limbL(shoulder, A.ra, A.re, arm, arm * .95, lw); stickMitt(ctx, fr[0], fr[1], fr[2], h, ink, lw, o.pose, true);
  // head
  const hx = neck[0] + Math.sin(A.lean) * hr * .6, hy = neck[1] - hr * .92; const tilt = (o.pose === 'think' ? .12 : 0) + Math.sin(tm * 1.7) * .03;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
  const sq = 1 + (mood === 'shock' ? .04 * Math.max(0, Math.sin(tm * 9)) : 0);
  ctx.scale(1 / sq, sq);
  ctx.fillStyle = o.skin || '#fff'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.fill(); ctx.stroke();
  if (o.hair === 'messy') { ctx.fillStyle = '#8B5A2B'; ctx.strokeStyle = '#2a1709'; ctx.lineWidth = lw * .5; ctx.beginPath(); ctx.moveTo(-hr * 1.04, -hr * .05); for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; const rr = hr * (1.08 + (i % 2 ? .18 : 0)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.lineTo(hr * 1.04, -hr * .05); ctx.quadraticCurveTo(hr * .5, -hr * .55, 0, -hr * .45); ctx.quadraticCurveTo(-hr * .5, -hr * .6, -hr * 1.04, -hr * .05); ctx.fill(); ctx.stroke(); }
  if (o.hair === 'spiky') { ctx.fillStyle = ink; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const a = Math.PI * 1.1 + i / 8 * Math.PI * .8; ctx.lineTo(Math.cos(a) * hr * (i % 2 ? 1.35 : .95), Math.sin(a) * hr * (i % 2 ? 1.35 : .95)); } ctx.closePath(); ctx.fill(); }
  drawStickFace(ctx, hr, mood, tm, o.look || 0);
  ctx.restore();
  // emotes
  if (mood === 'shock' || mood === 'worried') { const k = (tm * 1.6) % 1; ctx.fillStyle = '#5BC0F8'; ctx.strokeStyle = '#1b6fa8'; ctx.lineWidth = lw * .35; [[-1, .2], [1, 0]].forEach(([sx, ph]) => { const kk = (k + ph) % 1; const dx = hx + sx * hr * (1.1 + kk * .5), dy = hy - hr * (.9 - kk * .4); ctx.save(); ctx.globalAlpha = 1 - kk; ctx.translate(dx, dy); ctx.rotate(sx * .5); ctx.beginPath(); ctx.moveTo(0, -hr * .16); ctx.quadraticCurveTo(hr * .11, 0, 0, hr * .09); ctx.quadraticCurveTo(-hr * .11, 0, 0, -hr * .16); ctx.fill(); ctx.stroke(); ctx.restore(); }); }
  if (mood === 'shock') { ctx.strokeStyle = ink; ctx.lineWidth = lw * .7; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(hx + i * hr * .45, hy - hr * 1.25); ctx.lineTo(hx + i * hr * .6, hy - hr * 1.55); ctx.stroke(); } }
  if (mood === 'angry') { ctx.strokeStyle = '#E02020'; ctx.lineWidth = lw * .7; const vx = hx + hr * .55, vy = hy - hr * .7; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(vx, vy); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(hr * .05, hr * .05); ctx.quadraticCurveTo(hr * .2, hr * .05, hr * .2, hr * .2); ctx.stroke(); ctx.restore(); } }
  if (mood === 'happy' && o.pose === 'cheer') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + tm, r = hr * 1.6; ctx.fillStyle = ['#FFD23D', '#FF5A36', '#3DDC97'][i % 3]; ctx.save(); ctx.translate(hx + Math.cos(a) * r, hy + Math.sin(a) * r * .6); ctx.rotate(tm * 3); ctx.fillRect(-h * .008, -h * .015, h * .016, h * .03); ctx.restore(); } }
  if (o.pose === 'run') { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = lw * .45; for (let i = 0; i < 4; i++) { const yy = -leg * .3 - i * h * .09, l = h * (.12 + (i % 2) * .06); ctx.beginPath(); ctx.moveTo(-h * .2, yy); ctx.lineTo(-h * .2 - l, yy); ctx.stroke(); } ctx.fillStyle = 'rgba(220,220,220,.8)'; const pf = (tm * 3) % 1; ctx.beginPath(); ctx.arc(-h * .18 - pf * h * .1, -h * .01, h * .03 * (1 - pf), 0, TAU); ctx.fill(); }
  ctx.restore();
  return { head: [x + hx * f, by + hy], headR: hr, hand: [x + fr[0] * f, by + fr[1]] };
}
function drawStickFace(ctx, r, mood, tm, look) {
  const ink = '#151515'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const blink = ((tm + look * .7) % 3.6) < .1; const lw = r * .07;
  const eye = (ex, ey, rx, ry, px, py, pr) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(ex, ey, rx, blink ? ry * .12 : ry, 0, 0, TAU); ctx.fill(); ctx.stroke(); if (!blink) { ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(ex + px, ey + py, pr, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + px - pr * .35, ey + py - pr * .35, pr * .28, 0, TAU); ctx.fill(); } };
  const brow = (x1, y1, x2, y2, c) => { ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, c, x2, y2); ctx.stroke(); };
  const look2 = Math.sin(tm * .9 + look) * r * .04;
  switch (mood) {
    case 'shock': eye(-r * .34, -r * .12, r * .3, r * .36, 0, 0, r * .1); eye(r * .34, -r * .12, r * .3, r * .36, 0, 0, r * .1); brow(-r * .55, -r * .62, -r * .15, -r * .7, -r * .82); brow(r * .15, -r * .7, r * .55, -r * .62, -r * .82);
      ctx.fillStyle = '#2b0f0f'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, r * .5, r * .26, r * .3 + Math.sin(tm * 20) * r * .02, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E86A7A'; ctx.beginPath(); ctx.ellipse(0, r * .66, r * .16, r * .09, 0, 0, TAU); ctx.fill(); break;
    case 'laugh': ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.2; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * r * .52, -r * .1); ctx.quadraticCurveTo(s * r * .34, -r * .34, s * r * .16, -r * .1); ctx.stroke(); });
      ctx.fillStyle = '#5BC0F8'; [-1, 1].forEach(s => { const k = (tm * 2 + (s > 0 ? .5 : 0)) % 1; ctx.beginPath(); ctx.ellipse(s * r * (.55 + k * .2), -r * .02 + k * r * .4, r * .06, r * .1, 0, 0, TAU); ctx.fill(); });
      ctx.fillStyle = '#2b0f0f'; ctx.beginPath(); ctx.moveTo(-r * .42, r * .2); ctx.quadraticCurveTo(0, r * .2, r * .42, r * .2); ctx.quadraticCurveTo(r * .3, r * .78, 0, r * .78); ctx.quadraticCurveTo(-r * .3, r * .78, -r * .42, r * .2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-r * .34, r * .2, r * .68, r * .1); ctx.fillStyle = '#E86A7A'; ctx.beginPath(); ctx.ellipse(0, r * .62, r * .17, r * .1, 0, 0, TAU); ctx.fill(); break;
    case 'angry': eye(-r * .32, -r * .04, r * .2, r * .17, r * .03, r * .02, r * .08); eye(r * .32, -r * .04, r * .2, r * .17, -r * .03, r * .02, r * .08); brow(-r * .56, -r * .42, -r * .12, -r * .2, -r * .36); brow(r * .12, -r * .2, r * .56, -r * .42, -r * .36);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.rect(-r * .3, r * .34, r * .6, r * .2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .3, r * .44); ctx.lineTo(r * .3, r * .44); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * r * .1, r * .34); ctx.lineTo(i * r * .1, r * .54); } ctx.stroke(); ctx.fillStyle = 'rgba(230,40,40,.18)'; ctx.beginPath(); ctx.arc(0, 0, r * .95, 0, TAU); ctx.fill(); break;
    case 'worried': eye(-r * .32, -r * .08, r * .2, r * .24, look2, r * .03, r * .09); eye(r * .32, -r * .08, r * .2, r * .24, look2, r * .03, r * .09); brow(-r * .52, -r * .38, -r * .14, -r * .55, -r * .5); brow(r * .14, -r * .55, r * .52, -r * .38, -r * .5);
      ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-r * .25, r * .48); for (let i = 1; i <= 6; i++) ctx.lineTo(-r * .25 + i * r * .083, r * .48 + (i % 2 ? -r * .05 : 0)); ctx.stroke(); break;
    case 'smug': ctx.strokeStyle = ink; ctx.lineWidth = lw; [-1, 1].forEach(s => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * r * .32, -r * .06, r * .19, r * .15, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(s * r * .32 + r * .07, -r * .02, r * .07, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * r * .52, -r * .1); ctx.lineTo(s * r * .12, -r * .1); ctx.stroke(); });
      brow(-r * .5, -r * .34, -r * .14, -r * .32, -r * .4); brow(r * .14, -r * .42, r * .5, -r * .48, -r * .55); ctx.beginPath(); ctx.moveTo(-r * .18, r * .42); ctx.quadraticCurveTo(r * .12, r * .52, r * .32, r * .3); ctx.stroke(); break;
    case 'sad': eye(-r * .32, -r * .05, r * .19, r * .22, 0, r * .05, r * .09); eye(r * .32, -r * .05, r * .19, r * .22, 0, r * .05, r * .09); brow(-r * .5, -r * .34, -r * .14, -r * .5, -r * .46); brow(r * .14, -r * .5, r * .5, -r * .34, -r * .46);
      ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, r * .68, r * .22, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); ctx.fillStyle = '#5BC0F8'; const k = (tm * .8) % 1; ctx.beginPath(); ctx.ellipse(-r * .34, r * .2 + k * r * .5, r * .05, r * .08, 0, 0, TAU); ctx.fill(); break;
    case 'think': eye(-r * .32, -r * .1, r * .2, r * .24, r * .06, -r * .1, r * .09); eye(r * .32, -r * .1, r * .2, r * .24, r * .06, -r * .1, r * .09); brow(-r * .5, -r * .42, -r * .14, -r * .44, -r * .5); brow(r * .14, -r * .5, r * .5, -r * .6, -r * .62);
      ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-r * .1, r * .45); ctx.lineTo(r * .2, r * .42); ctx.stroke(); break;
    default: { eye(-r * .32, -r * .1, r * .2, r * .25, look2, 0, r * .095); eye(r * .32, -r * .1, r * .2, r * .25, look2, 0, r * .095); brow(-r * .5, -r * .45, -r * .14, -r * .48, -r * .56); brow(r * .14, -r * .48, r * .5, -r * .45, -r * .56);
      const talk = Math.abs(Math.sin(tm * 11)) * .5 + Math.abs(Math.sin(tm * 7.3)) * .5; ctx.fillStyle = '#2b0f0f'; ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-r * .3, r * .3); ctx.quadraticCurveTo(0, r * .36, r * .3, r * .3); ctx.quadraticCurveTo(r * .2, r * (.42 + talk * .3), 0, r * (.45 + talk * .3)); ctx.quadraticCurveTo(-r * .2, r * (.42 + talk * .3), -r * .3, r * .3); ctx.fill(); ctx.stroke();
      if (talk > .3) { ctx.fillStyle = '#E86A7A'; ctx.beginPath(); ctx.ellipse(0, r * (.42 + talk * .22), r * .12, r * .06, 0, 0, TAU); ctx.fill(); } }
  }
}
/* ---------- cartoon sets (outlined flat backgrounds) ---------- */
const STICK_SETS = { suburb: 'Suburb street', room: 'Hallway & door', office: 'Office desk', street: 'City street', park: 'Park', classroom: 'Classroom' };
function stickSetFor(text) { const w = String(text).toLowerCase();
  if (/\b(desert|sand|egypt|ancient|pyramid)\b/.test(w)) return 'stock:desert'; if (/\b(space|planet|moon|stars?)\b/.test(w)) return 'stock:space'; if (/\b(ocean|sea|beach|island)\b/.test(w)) return 'stock:ocean'; if (/\b(mountain|hike|climb)\b/.test(w)) return 'stock:mountains'; if (/\b(forest|jungle|woods)\b/.test(w)) return 'stock:forest';
  if (/\b(door|bathroom|toilet|room|bed|hallway|house|home|inside)\b/.test(w)) return 'room'; if (/\b(work|job|office|boss|computer|email|business|money|salary|company)\b/.test(w)) return 'office';
  if (/\b(school|class|teacher|study|exam|learn|student)\b/.test(w)) return 'classroom'; if (/\b(city|street|car|traffic|shop|store)\b/.test(w)) return 'street'; if (/\b(park|outside|walk|tree|nature|dog)\b/.test(w)) return 'park';
  return ['suburb', 'room', 'park', 'office', 'street'][hash(text) % 5]; }
const _sets = new Map();
function ol(ctx, lw) { ctx.lineWidth = lw; ctx.strokeStyle = '#1a1a1a'; ctx.lineJoin = 'round'; ctx.stroke(); }
function buildStickSet(kind, W, H, seed) {
  const key = kind + W + 'x' + H + seed; if (_sets.has(key)) return _sets.get(key); const c = makeCanvas(W, H), x = c.getContext('2d'), U = Math.min(W, H), lw = Math.max(2, U * .006), r = rng(seed); const gy = H * .78;
  const sky = (a, b) => { const g = x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const cloud = (cx, cy, s) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, s, 0, TAU); x.arc(cx + s * .9, cy + s * .2, s * .75, 0, TAU); x.arc(cx - s * .9, cy + s * .25, s * .7, 0, TAU); x.fill(); };
  const tree = (tx, ty, s) => { x.fillStyle = '#8B5A3C'; x.beginPath(); x.moveTo(tx - s * .1, ty); x.lineTo(tx - s * .06, ty - s * .7); x.lineTo(tx + s * .06, ty - s * .7); x.lineTo(tx + s * .12, ty); x.closePath(); x.fill(); ol(x, lw);
    x.fillStyle = '#5DBB4C'; x.beginPath(); [[0, -1, .5], [-.35, -.8, .38], [.35, -.8, .38], [-.2, -1.25, .35], [.25, -1.2, .35]].forEach(([dx, dy, rr]) => { x.moveTo(tx + dx * s + rr * s, ty + dy * s); x.arc(tx + dx * s, ty + dy * s, rr * s, 0, TAU); }); x.fill(); ol(x, lw); x.fillStyle = '#4AA23C'; x.beginPath(); x.arc(tx + s * .15, ty - s * .85, s * .22, 0, TAU); x.fill(); };
  const grass = (y0) => { x.fillStyle = '#6CC24A'; for (let i = 0; i < W / (U * .05); i++) { const gx = i * U * .05 + r() * 10, h2 = U * (.02 + r() * .025); x.beginPath(); x.moveTo(gx, y0); x.lineTo(gx + U * .01, y0 - h2); x.lineTo(gx + U * .02, y0); x.lineTo(gx + U * .03, y0 - h2 * .8); x.lineTo(gx + U * .04, y0); x.fill(); } };
  switch (kind) {
    case 'room': case 'classroom': {
      x.fillStyle = kind === 'room' ? '#EFE6D6' : '#E3EEF2'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.04)'; for (let i = 0; i < W; i += U * .08) x.fillRect(i, 0, U * .004, gy);
      x.fillStyle = kind === 'room' ? '#C9A39A' : '#C6A27A'; x.fillRect(0, gy, W, H); x.fillStyle = '#fff'; x.fillRect(0, gy - U * .03, W, U * .03); x.beginPath(); x.rect(0, gy - U * .03, W, U * .03); ol(x, lw * .7);
      if (kind === 'room') { const dx = W * .62, dw = U * .32, dh = H * .62; x.fillStyle = '#F7F2EA'; x.fillRect(dx - U * .02, gy - dh - U * .02, dw + U * .04, dh + U * .02); x.beginPath(); x.rect(dx - U * .02, gy - dh - U * .02, dw + U * .04, dh + U * .02); ol(x, lw);
        x.fillStyle = '#B5733F'; x.beginPath(); x.rect(dx, gy - dh, dw, dh); x.fill(); ol(x, lw); x.fillStyle = '#A3652F'; [[.12, .08, .76, .36], [.12, .52, .76, .4]].forEach(([a, b, c2, d]) => { x.beginPath(); x.rect(dx + dw * a, gy - dh + dh * b, dw * c2, dh * d); x.fill(); ol(x, lw * .6); });
        x.fillStyle = '#C9CDD2'; x.beginPath(); x.arc(dx + dw * .82, gy - dh * .45, U * .022, 0, TAU); x.fill(); ol(x, lw * .6);
        x.fillStyle = '#d9c7a8'; x.beginPath(); x.rect(W * .2, H * .18, U * .2, U * .24); x.fill(); ol(x, lw); x.fillStyle = '#9fb7c9'; x.fillRect(W * .2 + U * .025, H * .18 + U * .025, U * .15, U * .19); }
      else { x.fillStyle = '#2E4A3A'; x.beginPath(); x.rect(W * .2, H * .15, W * .6, H * .38); x.fill(); ol(x, lw * 1.5); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = lw; x.font = `${U * .06}px Caveat`; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText('E = mc²', W * .26, H * .3); x.fillText('a² + b² = c²', W * .45, H * .42); }
      break; }
    case 'office': { x.fillStyle = '#E9EEF3'; x.fillRect(0, 0, W, H); x.fillStyle = '#9FD3F5'; x.beginPath(); x.rect(W * .08, H * .12, W * .36, H * .4); x.fill(); ol(x, lw); x.fillStyle = '#7C97B2'; for (let i = 0; i < 6; i++) { const bw = W * .05, bh = H * (.1 + r() * .2); x.fillRect(W * .08 + i * W * .06, H * .52 - bh, bw, bh); } x.strokeStyle = '#1a1a1a'; x.lineWidth = lw; x.beginPath(); x.moveTo(W * .26, H * .12); x.lineTo(W * .26, H * .52); x.stroke();
      x.fillStyle = '#B9C3CC'; x.fillRect(0, gy, W, H); x.fillStyle = '#C08552'; x.beginPath(); x.rect(W * .55, gy - H * .2, W * .4, H * .04); x.fill(); ol(x, lw); x.beginPath(); x.rect(W * .58, gy - H * .16, W * .02, H * .16); x.rect(W * .9, gy - H * .16, W * .02, H * .16); x.fill(); ol(x, lw);
      x.fillStyle = '#2B2F36'; x.beginPath(); x.rect(W * .68, gy - H * .34, W * .14, H * .13); x.fill(); ol(x, lw); x.fillStyle = '#5AA9FF'; x.fillRect(W * .69, gy - H * .33, W * .12, H * .11); x.fillStyle = '#2B2F36'; x.fillRect(W * .74, gy - H * .21, W * .02, H * .01); break; }
    case 'street': { sky('#8FD3F4', '#D8F1FB'); cloud(W * .2, H * .15, U * .05); cloud(W * .75, H * .1, U * .04); [['#F2B880', .55], ['#9AD1D4', .45], ['#F4A3A8', .5], ['#C3B1E1', .6], ['#F7D488', .48]].forEach(([col, hh], i) => { const bx = i * W / 5, bw = W / 5 - U * .01, bh = H * hh; x.fillStyle = col; x.beginPath(); x.rect(bx, gy - bh, bw, bh); x.fill(); ol(x, lw); x.fillStyle = 'rgba(255,255,255,.7)'; for (let wy = gy - bh + U * .04; wy < gy - U * .08; wy += U * .07) for (let wx = bx + U * .03; wx < bx + bw - U * .05; wx += U * .06) { x.beginPath(); x.rect(wx, wy, U * .03, U * .04); x.fill(); ol(x, lw * .5); } });
      x.fillStyle = '#B8BCC4'; x.fillRect(0, gy, W, H * .06); x.beginPath(); x.rect(0, gy, W, H * .06); ol(x, lw); x.fillStyle = '#4A4F5A'; x.fillRect(0, gy + H * .06, W, H); x.fillStyle = '#fff'; for (let i = 0; i < W; i += U * .16) x.fillRect(i, gy + H * .13, U * .08, U * .012); break; }
    case 'park': { sky('#7FCBF0', '#CFEFFB'); cloud(W * .3, H * .16, U * .05); cloud(W * .8, H * .22, U * .04); x.fillStyle = '#9ED36A'; x.beginPath(); x.moveTo(0, gy - H * .08); x.quadraticCurveTo(W * .3, gy - H * .22, W * .6, gy - H * .1); x.quadraticCurveTo(W * .85, gy - H * .02, W, gy - H * .12); x.lineTo(W, H); x.lineTo(0, H); x.fill(); ol(x, lw);
      tree(W * .12, gy, U * .45); tree(W * .88, gy - H * .04, U * .38); x.fillStyle = '#7CC44E'; x.fillRect(0, gy, W, H); grass(gy + U * .01); x.fillStyle = '#C8A26B'; x.beginPath(); x.moveTo(W * .35, H); x.quadraticCurveTo(W * .5, gy + H * .05, W * .65, gy); x.lineTo(W * .75, gy); x.quadraticCurveTo(W * .6, gy + H * .08, W * .55, H); x.fill(); break; }
    default: { sky('#87CEEB', '#CDEEFA'); cloud(W * .62, H * .12, U * .045); const hx = W * .04, hw = U * .5, hh = H * .38; x.fillStyle = '#C98E5E'; x.beginPath(); x.rect(hx, gy - hh, hw, hh); x.fill(); ol(x, lw); x.fillStyle = '#9C5B3A'; x.beginPath(); x.moveTo(hx - U * .04, gy - hh); x.lineTo(hx + hw / 2, gy - hh - U * .22); x.lineTo(hx + hw + U * .04, gy - hh); x.closePath(); x.fill(); ol(x, lw);
      x.fillStyle = '#8B4F2F'; x.beginPath(); x.rect(hx + hw * .6, gy - hh * .6, hw * .22, hh * .6); x.fill(); ol(x, lw); x.fillStyle = '#BFE4F6'; x.beginPath(); x.rect(hx + hw * .12, gy - hh * .7, hw * .3, hh * .3); x.fill(); ol(x, lw); x.beginPath(); x.moveTo(hx + hw * .27, gy - hh * .7); x.lineTo(hx + hw * .27, gy - hh * .4); x.stroke();
      tree(W * .82, gy, U * .42); x.fillStyle = '#7CC44E'; x.fillRect(0, gy, W, H); x.fillStyle = '#C9CBCF'; x.beginPath(); x.rect(0, gy + H * .05, W, H * .07); x.fill(); ol(x, lw); grass(gy + H * .05); }
  }
  _sets.set(key, c); if (_sets.size > 24) _sets.delete(_sets.keys().next().value); return c;
}
/* camera "shot" for character styles: cuts every ~1.6s between wide / medium / close */
function shotFor(lt, seed, mood, n = 3) { const k = Math.floor(lt / 1.6); const types = (mood === 'shock' || mood === 'laugh' || mood === 'worried') ? ['wide', 'close', 'medium', 'close'] : ['wide', 'medium', 'wide', 'medium2']; return { type: types[(k + seed) % types.length], k, t0: k * 1.6 }; }
function renderStickPro(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const mood = sc.mood || moodFor(sc.text); const pose = sc.spose || stickPoseFor(sc.text, mood); const set = sc.set || stickSetFor(sc.text);
  const shot = shotFor(tm, sc.seed % 4, mood); const fx = portrait ? W * .5 : W * .36, gy = H * .82, h = portrait ? H * .44 : H * .62;
  const two = sc.two ?? /\b(you|friend|they|vs|versus|ancient|modern|he|she|his|her|people|everyone)\b/i.test(sc.text);
  // camera framing
  let z = 1, cx = W / 2, cy = H / 2; if (shot.type === 'medium') { z = 1.35; cx = fx; cy = gy - h * .52; } else if (shot.type === 'medium2') { z = 1.22; cx = two ? W * .55 : fx; cy = gy - h * .48; } else if (shot.type === 'close') { z = portrait ? 1.55 : 1.7; cx = fx; cy = gy - h * .56; }
  const punch = 1 + .04 * (1 - E.out(clamp((tm - shot.t0) / .25))); z *= punch * (1 + t * .03);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(cx, W / 2 / z, W - W / 2 / z), -clamp(cy, H / 2 / z, H - H / 2 / z));
  if (set.startsWith('stock:')) renderStock(ctx, W, H, set.slice(6), sc.seed, camAt('static', 0, 0), {}); else ctx.drawImage(buildStickSet(set, W, H, sc.seed % 7), 0, 0);
  const walkX = pose === 'walk' || pose === 'run' ? lerp(-W * .12, W * .06, t) : 0;
  const look = sc.seed % 9; const outfit = look % 3 === 0 ? { shirt: pal.a[look % 5], pants: '#555B66', hair: look % 2 ? 'messy' : null } : look % 3 === 1 ? { hair: 'spiky' } : {};
  // prop
  const ic = sc.icons && sc.icons[0]; const pr = sc.props && sc.props[0]; if ((pr || ic) && pose !== 'think') { const k = E.back(clamp((tm - .3) / .5)); const px = portrait ? W * .78 : (two ? W * .55 : W * .7), py = portrait ? H * .24 : (two ? gy - h * 1.08 : gy - h * .62); ctx.save(); ctx.translate(px, py + Math.sin(tm * 2) * U * .01); ctx.rotate(Math.sin(tm * 1.5) * .05); ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(U * .02, U * .14, U * .1 * k, U * .02 * k, 0, 0, TAU); ctx.fill(); if (pr) drawProp(ctx, pr, 0, 0, U * (two ? .2 : .27) * k, { sticker: true, shadow: false }); else drawIcon(ctx, ic, 0, 0, U * (two ? .17 : .24) * k, pal, 'flat', 1); ctx.restore(); if (two) { /* keep prop above second char */ } }
  if (two && !portrait) bigStick(ctx, W * .74, gy, h * .92, { pose: mood === 'laugh' ? 'talk' : mood === 'shock' ? 'laughpoint' : 'talk', mood: mood === 'shock' ? 'laugh' : mood === 'laugh' ? 'shock' : 'smug', tm: tm + 1.3, facing: -1, look: look + 3, hair: look % 2 ? null : 'messy' });
  const me = bigStick(ctx, fx + walkX, gy, h, { pose, mood, tm, facing: 1, look, ...outfit });
  if (pose === 'think' && ic) { const bx = me.head[0] + me.headR * 2.2, by = me.head[1] - me.headR * 1.6; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#151515'; ctx.lineWidth = U * .005; [[.5, .12], [.9, .2]].forEach(([d, rr]) => { ctx.beginPath(); ctx.arc(me.head[0] + me.headR * (1 + d), me.head[1] - me.headR * d * 1.1, me.headR * rr, 0, TAU); ctx.fill(); ctx.stroke(); }); ctx.beginPath(); ctx.ellipse(bx, by, me.headR * 1.3, me.headR * 1, 0, 0, TAU); ctx.fill(); ctx.stroke(); if (pr) drawProp(ctx, pr, bx, by, me.headR * 1.5 * E.back(clamp(tm / .5)), { shadow: false }); else drawIcon(ctx, ic, bx, by, me.headR * 1.4 * E.back(clamp(tm / .5)), pal, 'flat', 1); }
  if (mood === 'shock' && shot.type === 'close') { ctx.fillStyle = '#FFD23D'; ctx.strokeStyle = '#151515'; ctx.lineWidth = U * .004; ctx.beginPath(); ctx.font = `900 ${me.headR * .9}px Bangers`; ctx.textAlign = 'center'; ctx.strokeText('!', me.head[0] + me.headR * 1.4, me.head[1] - me.headR * .6); ctx.fillText('!', me.head[0] + me.headR * 1.4, me.head[1] - me.headR * .6); }
  ctx.restore();
  // bright comic backdrop on close-ups of reactions (like the reference)
}
