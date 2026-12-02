/* ============ CHARACTERS: stickman + flat people, pose system ============ */
function poseFor(text) {
  const w = String(text).toLowerCase();
  if (/\b(why|how|what|wonder|think|idea|question|curious|mystery|imagine|secret)\b/.test(w)) return 'think';
  if (/\b(win|won|success|growth|grow|best|amazing|great|happy|rich|million|record|achieve|finally|boom)\b/.test(w)) return 'celebrate';
  if (/\b(travel|journey|walk|go|move|road|trip|run|start|begin|step)\b/.test(w)) return 'walk';
  if (/\b(fail|problem|mistake|sad|lost|lose|bad|wrong|broke|stress|tired|never|worst|danger)\b/.test(w)) return 'sad';
  if (/\b(look|see|this|here|first|second|third|number|step|tip|remember)\b/.test(w)) return 'point';
  return 'talk';
}
/* limbs: returns joint angles for pose at time */
function poseAngles(pose, tm) {
  const s = Math.sin(tm * 6), s2 = Math.sin(tm * 3);
  switch (pose) {
    case 'walk': return { la: -0.5 * s, ra: 0.5 * s, le: .3, re: .3, ll: .45 * s, rl: -.45 * s, lk: Math.max(0, -s) * .6, rk: Math.max(0, s) * .6, bob: Math.abs(s) * 3, head: 0 };
    case 'celebrate': return { la: -2.6 + .25 * Math.sin(tm * 10), ra: 2.6 - .25 * Math.sin(tm * 10 + 1), le: -.3, re: .3, ll: .18, rl: -.18, lk: 0, rk: 0, bob: Math.abs(Math.sin(tm * 5)) * 10, head: 0 };
    case 'think': return { la: .25, ra: -1.9, le: 0, re: -2.3, ll: .1, rl: -.1, lk: 0, rk: 0, bob: 0, head: .15 + .05 * s2 };
    case 'sad': return { la: .15, ra: -.15, le: 0, re: 0, ll: .08, rl: -.08, lk: 0, rk: 0, bob: 0, head: .35 };
    case 'point': return { la: .2, ra: -1.45 + .06 * s2, le: 0, re: -.1, ll: .1, rl: -.1, lk: 0, rk: 0, bob: 0, head: -.05 };
    default: return { la: .35 + .25 * Math.sin(tm * 4), ra: -.5 - .35 * Math.sin(tm * 3.3 + 1), le: -.5, re: .6 + .3 * s2, ll: .1, rl: -.1, lk: 0, rk: 0, bob: Math.abs(Math.sin(tm * 2.5)) * 1.5, head: .06 * Math.sin(tm * 2) };
  }
}
function limb(ctx, x, y, a1, a2, l1, l2) {
  const ex = x + Math.sin(a1) * l1, ey = y + Math.cos(a1) * l1; const hx = ex + Math.sin(a1 + a2) * l2, hy = ey + Math.cos(a1 + a2) * l2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); return [hx, hy];
}
function stickFigure(ctx, x, y, sc, pose, tm, col = '#111', opt = {}) {
  const A = poseAngles(pose, tm); ctx.save(); ctx.translate(x, y - A.bob * sc / 10); ctx.scale(sc / 100, sc / 100);
  ctx.strokeStyle = col; ctx.lineWidth = opt.lw || 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hip = [0, -95], neck = [0, -175];
  limb(ctx, hip[0], hip[1], A.ll, A.lk, 50, 48); limb(ctx, hip[0], hip[1], A.rl, -A.rk, 50, 48);
  ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...neck); ctx.stroke();
  const lh = limb(ctx, neck[0], neck[1] + 8, A.la, A.le, 42, 40); const rh = limb(ctx, neck[0], neck[1] + 8, A.ra, A.re, 42, 40);
  ctx.save(); ctx.translate(0, -205); ctx.rotate(A.head); ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fillStyle = opt.headFill || '#fff'; ctx.fill(); ctx.stroke();
  // face
  ctx.fillStyle = col; const blink = (tm % 3.2) < .12 ? .2 : 1;
  ctx.beginPath(); ctx.ellipse(-9, -4, 3.2, 3.6 * blink, 0, 0, TAU); ctx.ellipse(9, -4, 3.2, 3.6 * blink, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 4; ctx.beginPath();
  if (pose === 'sad') ctx.arc(0, 16, 9, Math.PI * 1.15, Math.PI * 1.85); else if (pose === 'celebrate') { ctx.arc(0, 6, 11, .1, Math.PI - .1); ctx.closePath(); ctx.fill(); }
  else if (pose === 'think') { ctx.moveTo(-6, 12); ctx.lineTo(8, 10); } else { const m = pose === 'talk' ? 3 + 3 * Math.abs(Math.sin(tm * 9)) : 2; ctx.ellipse(0, 11, 7, m, 0, 0, TAU); }
  ctx.stroke(); ctx.restore(); ctx.restore();
  return { hand: [x + rh[0] * sc / 100, y + rh[1] * sc / 100], head: [x, y - 205 * sc / 100] };
}
const SKINS = ['#F2C9A0', '#D9A066', '#A8693C', '#6B4226', '#F6D7B8'], HAIRS = ['#2B1B12', '#5A3A1E', '#C98B3A', '#111', '#8C2F1B'];
function flatPerson(ctx, x, y, sc, pose, tm, look, pal) {
  const A = { ...poseAngles(pose, tm) }; if (pose === 'talk' || pose === 'point') { A.ra = .9 + .2 * Math.sin(tm * 2.6); A.re = pose === 'point' ? .7 : 1.2 + .35 * Math.sin(tm * 3.4); A.la = -.22; A.le = -.15; } if (pose === 'think') { A.ra = .3; A.re = 2.55; A.la = -.2; A.le = -.1; } const skin = SKINS[look % 5], hair = HAIRS[(look >> 2) % 5], shirt = pal.a[look % pal.a.length], pants = shade(pal.ink, .15);
  const female = look % 2 === 1;
  ctx.save(); ctx.translate(x, y - A.bob * sc / 10); ctx.scale(sc / 100, sc / 100); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.beginPath(); ctx.ellipse(0, A.bob, 60, 12, 0, 0, TAU); ctx.fill();
  // legs
  const OL = '#2A1E19'; ctx.strokeStyle = OL; ctx.lineWidth = 28; limb(ctx, -12, -100, A.ll, A.lk, 50, 50); limb(ctx, 12, -100, A.rl, -A.rk, 50, 50);
  ctx.strokeStyle = pants; ctx.lineWidth = 22;
  limb(ctx, -12, -100, A.ll, A.lk, 50, 50); limb(ctx, 12, -100, A.rl, -A.rk, 50, 50);
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(-12 + Math.sin(A.ll) * 50 + Math.sin(A.ll + A.lk) * 50 + 6, -100 + Math.cos(A.ll) * 50 + Math.cos(A.ll + A.lk) * 50, 15, 8, 0, 0, TAU); ctx.ellipse(12 + Math.sin(A.rl) * 50 + Math.sin(A.rl - A.rk) * 50 + 6, -100 + Math.cos(A.rl) * 50 + Math.cos(A.rl - A.rk) * 50, 15, 8, 0, 0, TAU); ctx.fill();
  // back arm
  ctx.strokeStyle = OL; ctx.lineWidth = 24; limb(ctx, -30, -178, A.la, A.le, 42, 40); ctx.strokeStyle = shade(shirt, -.15); ctx.lineWidth = 18; const lh = limb(ctx, -30, -178, A.la, A.le, 42, 40);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(lh[0], lh[1], 10, 0, TAU); ctx.fill();
  // torso
  ctx.fillStyle = shirt; roundRect(ctx, -36, -190, 72, 100, 26); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; roundRect(ctx, -36, -190, 22, 100, 20); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(-12, -190); ctx.lineTo(0, -174); ctx.lineTo(12, -190); ctx.fill();
  // front arm
  ctx.strokeStyle = OL; ctx.lineWidth = 24; limb(ctx, 30, -178, A.ra, A.re, 42, 40); ctx.strokeStyle = shirt; ctx.lineWidth = 18; const rh = limb(ctx, 30, -178, A.ra, A.re, 42, 40);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(rh[0], rh[1], 10, 0, TAU); ctx.fill();
  // head
  ctx.save(); ctx.translate(0, -222); ctx.rotate(A.head);
  if (female) { ctx.fillStyle = hair; roundRect(ctx, -38, -36, 76, 86, 34); ctx.fill(); }
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, 0, 31, 35, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(0, -18, 34, 22, 0, Math.PI, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-12, -20, 26, 14, -.3, 0, TAU); ctx.fill();
  const blink = (tm + look) % 3.7 < .12 ? .15 : 1; [-11, 11].forEach(ex => { ctx.fillStyle = '#fff'; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, 1, 7, 8.5 * blink, 0, 0, TAU); ctx.fill(); ctx.stroke(); if (blink > .5) { ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(ex + 1.5, 2, 3.8, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + .5, .5, 1.3, 0, TAU); ctx.fill(); } }); ctx.strokeStyle = OL; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-17, -12); ctx.quadraticCurveTo(-11, -16, -5, -12); ctx.moveTo(5, -12); ctx.quadraticCurveTo(11, -16, 17, -12); ctx.stroke();
  ctx.fillStyle = 'rgba(230,90,90,.35)'; ctx.beginPath(); ctx.arc(-19, 12, 6, 0, TAU); ctx.arc(19, 12, 6, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a2a1a'; ctx.lineWidth = 3.5; ctx.beginPath();
  if (pose === 'sad') ctx.arc(0, 24, 8, Math.PI * 1.2, Math.PI * 1.8);
  else if (pose === 'celebrate') { ctx.fillStyle = '#7a2b22'; ctx.arc(0, 13, 10, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  else if (pose === 'talk') { const m = 2 + 4 * Math.abs(Math.sin(tm * 9)); ctx.fillStyle = '#7a2b22'; ctx.ellipse(0, 16, 7, m, 0, 0, TAU); ctx.fill(); }
  else ctx.arc(0, 12, 8, .3, Math.PI - .3);
  ctx.stroke(); ctx.restore(); ctx.restore();
  return { hand: [x + rh[0] * sc / 100, y + rh[1] * sc / 100], head: [x, y - 222 * sc / 100] };
}
