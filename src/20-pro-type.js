/* ============ PRO KINETIC TYPOGRAPHY + CLEAN MINIMAL + 3D NEON CITY CAST ============ */
const SMALLW = new Set('a an the and or of to in on at by for with your our my is are was it this that we you i be as from so but just'.split(' '));
function phraseGroups(words) { const out = []; let cur = []; words.forEach(w => { cur.push(w); const clean = w.w.replace(/[^\w$%]/g, ''); if (cur.length >= 3 || /[.!?,;:]$/.test(w.w) || (cur.length >= 2 && clean.length > 8)) { out.push(cur); cur = []; } }); if (cur.length) out.push(cur); return out; }
function renderKinetic(ctx, W, H, sc, t, tm, pal) {
  const U = Math.min(W, H); const words = (sc.words && sc.words.length ? sc.words : timeWords(sc.text || sc.kw || 'Your story', sc.dur)); const groups = phraseGroups(words);
  let gi = 0; groups.forEach((g, i) => { if (tm >= g[0].s - .06) gi = i; }); const g = groups[gi]; const Y = '#F7C21B', WH = '#FFFFFF', INK = '#111111';
  const bgOf = i => ((i + sc.seed) % 2 ? Y : WH); const gs = g[0].s - .06; const wk = E.inOut(clamp((tm - gs) / .22));
  ctx.fillStyle = gi > 0 ? bgOf(gi - 1) : bgOf(gi); ctx.fillRect(0, 0, W, H); if (gi === 0 || wk >= 1) { ctx.fillStyle = bgOf(gi); ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = bgOf(gi); ctx.beginPath(); ctx.arc(W / 2, H / 2, wk * Math.hypot(W, H) * .55, 0, TAU); ctx.fill(); }
  const bg = bgOf(gi); const tpl = (gi + sc.seed) % 5; const key = tpl === 3 ? '#E8A500' : bg === Y ? '#FFFFFF' : '#E8A500';
  // layout lines: one word per line, small words shrink
  const items = g.map(w => { const raw = w.w.replace(/[^\w$%'.,-]/g, '').replace(/[.,]$/, ''); const small = SMALLW.has(raw.toLowerCase()); return { w, txt: raw.toUpperCase(), small }; });
  const important = items.reduce((b, it, i) => (!it.small && (it.txt.length > (items[b] ? items[b].txt.length : 0) || /\d/.test(it.txt)) ? i : b), -1);
  const base = U * .2; const vert = tpl === 2 && items.length > 1 ? items[0] : null; const lines = items.filter(it => it !== vert);
  ctx.font = `900 ${base}px Montserrat`; const meas = lines.map(it => ctx.measureText(it.txt).width * (it.small ? .5 : 1)); const maxw = Math.max(...meas, 1);
  const sz = Math.min(base, base * (W * (vert ? .62 : .74)) / maxw, H * .55 / (lines.reduce((a, it) => a + (it.small ? .55 : 1), 0) * .92)); const totalH = lines.reduce((a, it) => a + sz * (it.small ? .52 : .92), 0);
  ctx.save(); const exitK = gi < groups.length - 1 ? clamp((tm - (groups[gi + 1][0].s - .14)) / .14) : 0; const gsc = 1 + exitK * .25; ctx.translate(W / 2, H / 2); ctx.scale(gsc, gsc); ctx.globalAlpha = 1 - exitK; ctx.translate(-W / 2, -H / 2);
  if (tpl === 3) { const R = Math.min(U * .33, Math.max(maxw * sz / base * .62, totalH * .75)); const k = E.back(clamp((tm - gs) / .4)); ctx.fillStyle = bg === Y ? '#FFFFFF' : Y; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.35 * k, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * 1.05 * k, 0, TAU); ctx.fill(); }
  if (tpl === 4) { ctx.strokeStyle = INK; ctx.lineWidth = U * .006; ctx.lineCap = 'round'; const k = E.out(clamp((tm - gs) / .35)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, r0 = Math.max(maxw * sz / base, totalH) * .62 + U * .02, r1 = r0 + U * .06 * k; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * .8); ctx.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1 * .8); ctx.stroke(); } }
  let y = H / 2 - totalH / 2; const blockW = maxw * sz / base; const left = tpl === 1 || vert;
  lines.forEach((it, li) => { const s = it.small ? sz * .5 : sz; y += s * (it.small ? 1.04 : .92); const age = tm - Math.max(gs + .05, it.w.s - .18); if (age < 0) return; const k = E.out(clamp(age / .22)); const dir = li % 2 ? 1 : -1;
    ctx.font = `900 ${s}px Montserrat`; ctx.textBaseline = 'alphabetic'; const w = ctx.measureText(it.txt).width; let x = left ? W / 2 - blockW / 2 + (vert ? sz * .55 : 0) : W / 2 - w / 2; if (tpl === 3) x = W / 2 - w / 2;
    const col = items.indexOf(it) === important ? key : INK; const off = (1 - k) * W * .28 * dir; const sc2 = tpl === 0 ? lerp(1.7, 1, E.back(clamp(age / .3))) : 1;
    for (let gh = 3; gh >= 1 && k < 1; gh--) { ctx.globalAlpha = (1 - exitK) * .12 * (1 - k); ctx.fillStyle = col; ctx.fillText(it.txt, x + off + dir * gh * U * .03 * (1 - k) * -1, y); }
    ctx.globalAlpha = (1 - exitK) * clamp(k * 1.6); ctx.save(); ctx.translate(x + off + w / 2, y - s * .35); ctx.scale(sc2, sc2); ctx.fillStyle = col; ctx.fillText(it.txt, -w / 2, s * .35); ctx.restore(); });
  if (vert) { const age = tm - Math.max(gs + .05, vert.w.s - .18); if (age >= 0) { const k = E.out(clamp(age / .25)); ctx.globalAlpha = (1 - exitK) * k; ctx.save(); ctx.translate(W / 2 - blockW / 2 + sz * .1, H / 2 + totalH / 2 - (1 - k) * U * .1); ctx.rotate(-Math.PI / 2); ctx.font = `900 ${sz * .32}px Montserrat`; ctx.fillStyle = INK; ctx.fillText(vert.txt, 0, 0); ctx.restore(); } }
  ctx.restore(); ctx.globalAlpha = 1;
}
/* ---------- clean minimal (grey studio / warm cream) ---------- */
function renderMinimal(ctx, W, H, sc, t, tm, pal) {
  const portrait = H > W, U = Math.min(W, H); const warm = sc.seed % 2 === 1; const z = 1 + t * .05;
  const g = ctx.createRadialGradient(W / 2, H * .42, 0, W / 2, H / 2, Math.max(W, H) * .75); if (warm) { g.addColorStop(0, '#FFF3E4'); g.addColorStop(1, '#F7C48F'); } else { g.addColorStop(0, '#FAFAFA'); g.addColorStop(1, '#D9D9D9'); } ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (warm) { ctx.strokeStyle = 'rgba(160,90,30,.07)'; ctx.lineWidth = 1; for (let x = 0; x < W; x += U * .06) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += U * .06) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const ink = warm ? '#4A3424' : '#3B3B3B', acc = warm ? '#F28C28' : '#B7F26B';
  let numM = String(sc.text).match(/[$]?\d[\d,.]*\s?(million|billion|%|k|m|b)?/i); if (numM && !(parseFloat(numM[0].replace(/[^\d.]/g, '')) >= 10 || /[$%]|million|billion/i.test(numM[0]))) numM = null; const kwo = (String(sc.text).match(/[A-Za-z][A-Za-z']+/g) || []).filter(w => !STOP.has(w.toLowerCase()) && w.length > 3); const head = numM ? null : (sc.onText || sc.title || kwo.slice(0, 2).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ') || 'Key idea');
  const hy = portrait ? H * .2 : H * .2;
  if (numM) { const target = parseFloat(numM[0].replace(/[^\d.]/g, '')) || 0; const v = target * E.out(clamp(tm / 1.4)); const pre = numM[0].match(/^\$/) ? '$' : ''; const suf = (numM[1] || '').trim(); const str = pre + (target >= 100 ? Math.round(v).toLocaleString() : v.toFixed(target % 1 ? 1 : 0)) + (suf.length <= 2 ? suf : ' ' + suf);
    ctx.font = `800 ${U * .13}px Poppins`; ctx.textAlign = 'center'; ctx.fillStyle = acc === '#B7F26B' ? '#3B3B3B' : acc; ctx.globalAlpha = clamp(tm / .3); ctx.fillText(str, W / 2, hy + U * .05); ctx.globalAlpha = 1; }
  else { const ws = head.split(' '); ctx.font = `800 ${U * .1}px Inter`; ctx.textAlign = 'left'; const tw = ctx.measureText(head).width; let x = W / 2 - tw / 2; ws.forEach((w, i) => { const k = E.out(clamp((tm - i * .22) / .45)); ctx.globalAlpha = k; ctx.fillStyle = i ? shade(ink, .25) : ink; ctx.fillText(w, x, hy + (1 - k) * U * .04); x += ctx.measureText(w + ' ').width; }); ctx.globalAlpha = 1; }
  // subtitle synced to words
  const sub = (sc.words && sc.words.length ? sc.words : timeWords(sc.text, sc.dur)).slice(0, 7); let fs = U * .044; ctx.font = `500 ${fs}px Inter`; ctx.textAlign = 'left'; const st = sub.map(w => w.w).join(' '); let sw = ctx.measureText(st).width; if (sw > W * .86) { fs *= W * .86 / sw; ctx.font = `500 ${fs}px Inter`; sw = ctx.measureText(st).width; } let sx = W / 2 - sw / 2;
  sub.forEach((w, i) => { const k = clamp((tm - w.s + .05) / .2); ctx.globalAlpha = .2 + .8 * k; ctx.fillStyle = ink; ctx.font = `500 ${fs}px Inter`; const ww = ctx.measureText(w.w + ' ').width; ctx.save(); ctx.font = `${k > .5 && tm < w.e + .1 ? 700 : 500} ${fs}px Inter`; ctx.fillText(w.w, sx, hy + U * .1); ctx.restore(); sx += ww; }); ctx.globalAlpha = 1;
  // hero circle + orbit with real depth: back half of ring and back dots behind the circle, front half in front
  const cx = W / 2, cy = portrait ? H * .56 : H * .6, R = U * (portrait ? .17 : .15); const k = E.back(clamp((tm - .35) / .5));
  ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = U * .003; const arcK = E.inOut(clamp((tm - .5) / .9)); ctx.beginPath(); ctx.arc(cx, cy, R * 1.55, Math.PI * 1.05, Math.PI * (1.05 + .9 * arcK)); ctx.stroke();
  const labels = (sc.labels || keywords(sc.text, 6).filter(w => w.length > 3)).slice(0, 4); const curL = Math.min(labels.length - 1, Math.floor((tm - .9) / .45));
  labels.forEach((l, i) => { const a = Math.PI * (1.1 + i * .27); const lk = clamp((tm - .9 - i * .45) / .3); if (lk <= 0) return; ctx.globalAlpha = lk; ctx.font = `${i === curL ? 700 : 500} ${U * .03}px Inter`; ctx.textAlign = Math.cos(a) < -.2 ? 'right' : Math.cos(a) > .2 ? 'left' : 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = i === curL ? ink : '#8a8a8a'; ctx.fillText(l.replace(/^\w/, m => m.toUpperCase()), cx + Math.cos(a) * R * 1.75, cy + Math.sin(a) * R * 1.75); }); ctx.globalAlpha = 1;
  const ok = E.out(clamp((tm - .6) / .6)); const ORX = R * 1.95, ORY = R * .5, TILT = -.14; const ringCol = warm ? '#F28C28' : '#8FD14F';
  const orbit = (front) => { if (ok <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(TILT); ctx.globalAlpha = ok;
    ctx.strokeStyle = rgba(ringCol, front ? .85 : .35); ctx.lineWidth = U * (front ? .0045 : .003); ctx.beginPath(); ctx.ellipse(0, 0, ORX, ORY, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
    for (let i = 0; i < 4; i++) { const a = tm * .7 + i * TAU / 4; const sn = Math.sin(a); if ((sn >= 0) !== front) continue; const px = Math.cos(a) * ORX, py = sn * ORY; const depth = (sn + 1) / 2; const rr = U * (.011 + .009 * depth);
      ctx.fillStyle = front ? acc : shade(acc, -.15); ctx.globalAlpha = ok * (.45 + .55 * depth); ctx.shadowColor = acc; ctx.shadowBlur = front ? U * .03 : 0; ctx.beginPath(); ctx.arc(px, py, rr, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; }
    ctx.restore(); };
  orbit(false);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = U * .05; ctx.shadowOffsetY = U * .015; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  const pr = sc.props && sc.props[0]; if (pr) drawProp(ctx, pr, 0, 0, R * 1.2, { shadow: false }); else { const mono = { bg: '#fff', ink: '#111', a: ['#111', '#333', '#111', '#555', '#111'] }; drawIcon(ctx, (sc.icons || ['star'])[0], 0, 0, R * 1.15, mono, 'flat', 1); } ctx.restore();
  orbit(true);
  ctx.restore();
}
/* ---------- 3D neon city with visor cast ---------- */
function canvasTex(w, h, draw) { const c = makeCanvas(w, h); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
let _winTex = null, _glowTex = null, _billTex = null;
function winTex() { if (_winTex) return _winTex; const lit = []; const r = rng(3); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) lit.push(r() > .6);
  const mk = em => { const t = canvasTex(128, 256, (x, w, h) => { x.fillStyle = em ? '#000' : '#fff'; x.fillRect(0, 0, w, h); let k = 0; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const L = lit[k++]; x.fillStyle = em ? (L ? '#FFE9A8' : '#000') : (L ? '#FFF1C4' : '#56608F'); x.fillRect(12 + i * 29, 10 + j * 31, 18, 20); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  _winTex = { map: mk(false), em: mk(true) }; return _winTex; }
function glowTex() { if (_glowTex) return _glowTex; _glowTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); return _glowTex; }
function billTex() { if (_billTex) return _billTex; _billTex = canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#9ED3A0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4C8A55'; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#4C8A55'; x.beginPath(); x.arc(64, 32, 16, 0, TAU); x.fill(); x.fillStyle = '#E8F7E8'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('$', 64, 40); }); return _billTex; }
function glow(color, s) { const m = new THREE.SpriteMaterial({ map: glowTex(), color: col3(color), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); const sp = new THREE.Sprite(m); sp.scale.set(s, s, 1); return sp; }
function blockPerson(o) {
  const g = new THREE.Group(); const m = (c, r = .8) => mat(c, { rough: r });
  const legM = m(o.pants || '#2B2D3A'), shoe = m('#F4F4F4', .5); [-.17, .17].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(.26, .7, .3), legM); l.position.set(x, .45, 0); g.add(l); const s = new THREE.Mesh(new THREE.BoxGeometry(.3, .16, .42), shoe); s.position.set(x, .08, .05); g.add(s); });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(.78, .82, .45), m(o.shirt)); torso.position.y = 1.2; g.add(torso);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(.6, .12, .47), m(shade(o.shirt, -.15))); hood.position.y = 1.6; g.add(hood);
  const arms = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * .5, 1.55, 0); const a = new THREE.Mesh(new THREE.BoxGeometry(.22, .72, .26), m(o.shirt)); a.position.y = -.34; piv.add(a); const hd = new THREE.Mesh(new THREE.BoxGeometry(.2, .18, .22), m(o.skin)); hd.position.y = -.76; piv.add(hd); g.add(piv); return piv; });
  const head = new THREE.Group(); head.position.y = 2.05; g.add(head);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(.72, .74, .66), m(o.skin, .7)); head.add(hb);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(.78, .2, .1), new THREE.MeshStandardMaterial({ color: col3('#E9FBFF'), emissive: col3(o.visor || '#BFF6FF'), emissiveIntensity: 1.1, roughness: .2 })); visor.position.set(0, .06, .34); head.add(visor);
  const vg = glow(o.visor || '#9FF0FF', .75); vg.material.opacity = .55; vg.position.set(0, .06, .45); head.add(vg);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.18, .05, .02), m('#5a2a2a')); mouth.position.set(0, -.18, .34); head.add(mouth);
  const hairM = m(o.hair || '#2B1A12', .9); const top = new THREE.Mesh(new THREE.BoxGeometry(.76, .2, .7), hairM); top.position.y = .42; head.add(top);
  if (o.bun) { const b = new THREE.Mesh(new THREE.BoxGeometry(.34, .3, .34), hairM); b.position.y = .64; head.add(b); } else { const f = new THREE.Mesh(new THREE.BoxGeometry(.76, .16, .2), hairM); f.position.set(0, .3, .3); head.add(f); }
  if (o.beard) { const bd = new THREE.Mesh(new THREE.BoxGeometry(.7, .26, .1), hairM); bd.position.set(0, -.24, .33); head.add(bd); }
  g.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); g.userData = { arms, head, mouth }; return g;
}
function buildCity3D(sc, pal, W, H) {
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(38, W / H, .1, 200); const r = rng(sc.seed);
  const skyCols = [['#241452', '#FF7AB8'], ['#0F2245', '#3FD3C9'], ['#3B1E54', '#FFB46B']][sc.seed % 3];
  scene.background = canvasTex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, skyCols[0]); g.addColorStop(1, skyCols[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); }); scene.fog = new THREE.Fog(skyCols[0], 22, 60);
  scene.add(new THREE.HemisphereLight(0xFFD0EC, 0x2A1A5E, .55)); const sun = new THREE.DirectionalLight(0xFFE6CC, .85); sun.position.set(-6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const s = sun.shadow.camera; s.left = s.bottom = -12; s.right = s.top = 12; scene.add(sun);
  [['#FF4FD8', -6], ['#4FE3FF', 6]].forEach(([c, x]) => { const p = new THREE.PointLight(col3(c), 1.6, 18); p.position.set(x, 4, 2); scene.add(p); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), mat('#3B2C63', { rough: .45, metal: .2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(40, .1, 6), mat('#C98AB2', { rough: .7 })); walk.position.set(0, .05, 1); walk.receiveShadow = true; scene.add(walk);
  [[-2.05, '#4FE3FF'], [4.05, '#FF4FD8']].forEach(([z, c]) => { const st = new THREE.Mesh(new THREE.BoxGeometry(40, .06, .08), new THREE.MeshStandardMaterial({ color: col3(c), emissive: col3(c), emissiveIntensity: 2 })); st.position.set(0, .12, z); scene.add(st); });
  const pastel = ['#E7B98F', '#7FC9B5', '#E596BA', '#A991DE', '#E8C06E', '#79B4DE'];
  for (let i = 0; i < 12; i++) { const w = 3 + r() * 2.5, h = 6 + r() * 12, d = 4; const T = winTex(), tex = T.map.clone(), etex = T.em.clone(); tex.needsUpdate = etex.needsUpdate = true; tex.repeat.set(Math.round(w / 1.4), Math.round(h / 2.2)); etex.repeat.copy(tex.repeat); const mm = new THREE.MeshStandardMaterial({ color: col3(pastel[i % 6]), map: tex, emissiveMap: etex, emissive: col3('#ffffff'), emissiveIntensity: .75, roughness: .85 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mm); const side = i < 6; let bx = side ? -17 + i * 6.8 : (i % 2 ? -1 : 1) * (11 + (i - 6) * 1.2); if (side && Math.abs(bx) < 4.5) bx = bx < 0 ? -5 : 5; b.position.set(bx, h / 2, side ? -13 - r() * 3 : -2 - (i - 6) * 3.5); b.castShadow = true; b.receiveShadow = true; scene.add(b); }
  const palm = (x, z, hh) => { const g = new THREE.Group(); const tm = mat('#8A6A4A', { rough: 1 }); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.16 - i * .012, .2 - i * .012, hh / 6, 8), tm); c.position.set(Math.sin(i * .25) * .4, hh / 12 + i * hh / 6, 0); c.rotation.z = -.08 * i; c.castShadow = true; g.add(c); }
    const lm = mat('#2F9E6B', { rough: .8, flat: true }); for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(.35, 2.6, 4), lm); lf.scale.set(1, 1, .25); const piv = new THREE.Group(); piv.position.set(Math.sin(1.5) * .4 + .2, hh, 0); piv.rotation.y = i / 7 * TAU; lf.rotation.z = -1.95; lf.position.x = 1.2; lf.castShadow = true; piv.add(lf); g.add(piv); } g.position.set(x, 0, z); scene.add(g); };
  palm(-5.5, -1.5, 5.5); palm(5.8, -2.5, 6.2); palm(-9, -4, 6.8); palm(9.5, -5, 5);
  // neon billboard with the scene's key number / word
  const num = (String(sc.text).match(/[$]?\d[\d,.]*\s?(million|billion|%|k|m|b)?/i) || [])[0]; const label = (num || sc.kw || keywords(sc.text, 1)[0] || 'NEW').toUpperCase();
  const bt = canvasTex(1024, 576, (x, w, h) => { x.fillStyle = '#140A2A'; x.fillRect(0, 0, w, h); x.strokeStyle = '#FF4FD8'; x.lineWidth = 18; x.shadowColor = '#FF4FD8'; x.shadowBlur = 30; x.strokeRect(24, 24, w - 48, h - 48); x.shadowBlur = 40; x.shadowColor = '#FFFFFF'; x.fillStyle = '#FFFFFF'; let fs = 220; x.font = `900 ${fs}px Montserrat, Arial`; while (x.measureText(label).width > w - 120 && fs > 60) { fs -= 10; x.font = `900 ${fs}px Montserrat, Arial`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, h * .46); x.shadowBlur = 0; x.fillStyle = '#FF7AB8'; x.font = '700 54px Montserrat, Arial'; x.fillText((keywords(sc.text, 3)[1] || 'LIVE').toUpperCase(), w / 2, h * .8); });
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.6), new THREE.MeshStandardMaterial({ map: bt, emissiveMap: bt, emissive: col3('#ffffff'), emissiveIntensity: 1.1, color: col3('#000000') })); bb.position.set(0, 7.2, -8.6); scene.add(bb); const bg2 = glow('#FF4FD8', 9); bg2.position.set(0, 7.2, -8.8); bg2.material.opacity = .45; scene.add(bg2);
  [-2.6, 2.6].forEach(x => { const pole = new THREE.Mesh(new THREE.BoxGeometry(.2, 5.4, .2), mat('#2A2540')); pole.position.set(x, 2.7, -8.7); scene.add(pole); });
  // cast
  const shirts = ['#9B7BE8', '#F08DBA', '#4FC7AE', '#F2F2F2', '#F5B342'], skins = ['#F1C9A5', '#C98E63', '#8D5A3B', '#F6D7BE', '#A86F48'], hairs = ['#2B1A12', '#5A3A1E', '#D9D9D9', '#111', '#8C2F1B'];
  const n = H > W ? 3 : 5; const cast = []; for (let i = 0; i < n; i++) { const p = toonChar3D(CAST3D[(i + sc.seed) % 5]); p.position.set((i - (n - 1) / 2) * 1.25, .1, 1.2 + Math.abs(i - (n - 1) / 2) * -.35); p.rotation.y = -(i - (n - 1) / 2) * .15; p.scale.setScalar(1.25); scene.add(p); cast.push(p); }
  const money = /\b(money|dollars?|billion|million|cash|rich|\$|sales|revenue|profit)\b/i.test(sc.text) || /\$/.test(sc.text); const bills = [];
  if (money) { const bm = new THREE.MeshStandardMaterial({ map: billTex(), side: THREE.DoubleSide, roughness: .8 }); for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), bm); b.position.set((r() - .5) * 12, 2 + r() * 10, (r() - .5) * 6 + 1); b.userData = { v: .6 + r() * .8, s: r() * 6, w: r() * 3 + 1, y0: r() * 12 }; scene.add(b); bills.push(b); } }
  const lead = cast[Math.floor(n / 2)]; const mood = moodFor(sc.text); const poseAll = mood === 'shock' ? 'shock' : /\b(win|grow|million|billion|best|record|success)\b/i.test(sc.text) || money ? 'cheer' : 'talk';
  const update = (t, tm, s2) => {
    const k = Math.floor(tm / 1.7), u = (tm % 1.7) / 1.7, shot = (k + sc.seed) % 4;
    if (shot === 0) { cam.position.set(lerp(-.6, .6, u), .9, lerp(8.5, 7.2, u)); cam.lookAt(0, 2.2, 0); }
    else if (shot === 1) { const a = -.5 + u * .4; cam.position.set(Math.sin(a) * 13, 4.5, Math.cos(a) * 13); cam.lookAt(0, 2.6, -1); }
    else if (shot === 2) { cam.position.set(lead.position.x + .7, 2.6, lead.position.z + lerp(4.6, 4.1, u)); cam.lookAt(lead.position.x, 2.45, lead.position.z); }
    else { cam.position.set(lerp(1.5, -1.5, u), 3.4, 7.5); cam.lookAt(0, 5.2, -8); }
    const words = (s2 || sc).words; cast.forEach((p, i) => { animToon(p, { tm, ph: i * 1.3, y0: .1, mood: poseAll === 'shock' ? 'shock' : p === lead ? mood : 'happy', talk: p === lead ? mouthOpen(words, tm) : 0, pose: p === lead && poseAll === 'talk' ? 'talk' : poseAll === 'talk' ? (i % 2 ? 'point' : 'talk') : poseAll }); });
    bills.forEach(b => { const d = b.userData; b.position.y = 12 - ((tm * 1.3 * d.v + d.y0) % 12); b.rotation.set(tm * d.w + d.s, tm * d.w * .7, Math.sin(tm + d.s)); });
    bg2.material.opacity = .35 + .1 * Math.sin(tm * 3);
  };
  return { scene, cam, U: { update } };
}
