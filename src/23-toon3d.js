/* ============ TOON 3D CAST: vinyl-toy characters, painted face decals (mood + lip-sync), ink outlines ============ */
let _grad = null;
function toonGrad() { if (_grad) return _grad; const d = new Uint8Array([90, 170, 255]); _grad = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; return _grad; }
function tmat(c) { return new THREE.MeshToonMaterial({ color: col3(c), gradientMap: toonGrad() }); }
const _olMat = () => new THREE.MeshBasicMaterial({ color: 0x1a1210, side: THREE.BackSide });
function outlined(geo, color, k = 1.06) { const g = new THREE.Group(); const m = new THREE.Mesh(geo, tmat(color)); m.castShadow = true; m.receiveShadow = true; const o = new THREE.Mesh(geo, _olMat()); o.scale.setScalar(k); g.add(o, m); g.userData.mesh = m; return g; }
const _faces = new Map();
function faceTex(mood, mouth, blink, eyeCol = '#3A2412') {
  const key = mood + mouth + blink + eyeCol; if (_faces.has(key)) return _faces.get(key);
  const c = makeCanvas(512, 512), x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#1a1210';
  const eyes = [[176, 230], [336, 230]];
  eyes.forEach(([ex, ey], i) => {
    if (blink || mood === 'laugh') { x.strokeStyle = ink; x.lineWidth = 14; x.beginPath(); x.arc(ex, ey + (mood === 'laugh' ? 20 : 10), 34, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); return; }
    const sy = mood === 'shock' ? 1.25 : mood === 'happy' ? .9 : 1; x.fillStyle = '#fff'; x.strokeStyle = ink; x.lineWidth = 9; x.beginPath(); x.ellipse(ex, ey, 46, 56 * sy, 0, 0, TAU); x.fill(); x.stroke();
    x.save(); x.beginPath(); x.ellipse(ex, ey, 46, 56 * sy, 0, 0, TAU); x.clip(); const g = x.createRadialGradient(ex + 6, ey + 4, 4, ex + 6, ey + 6, 34); g.addColorStop(0, shade(eyeCol, .35)); g.addColorStop(1, eyeCol); x.fillStyle = g; x.beginPath(); x.arc(ex + 6, ey + 8, mood === 'shock' ? 22 : 32, 0, TAU); x.fill(); x.fillStyle = '#0a0a0a'; x.beginPath(); x.arc(ex + 6, ey + 8, mood === 'shock' ? 11 : 16, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 6, ey - 8, 10, 0, TAU); x.fill(); x.beginPath(); x.arc(ex + 16, ey + 18, 5, 0, TAU); x.fill();
    if (mood === 'angry') { x.fillStyle = '#00000000'; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(ex - 60, ey - 70); x.lineTo(ex + 60, ey - 70); x.lineTo(i ? ex - 60 : ex + 60, ey - 14); x.fill(); x.globalCompositeOperation = 'source-over'; }
    if (mood === 'happy') { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(ex, ey + 70, 60, 34, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }
    x.restore(); x.strokeStyle = ink; x.lineWidth = 11; x.beginPath(); x.ellipse(ex, ey, 46, 56 * sy, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); });
  const br = { shock: [-26, 0], angry: [18, -1], worried: [-12, 1], sad: [-12, 1], think: [-16, -.4], smug: [6, -.8], happy: [-6, .2], laugh: [-10, .3] }[mood] || [-4, 0];
  x.strokeStyle = ink; x.lineWidth = 16; eyes.forEach(([ex, ey], i) => { const s = i ? 1 : -1; x.beginPath(); x.moveTo(ex - 40, ey - 78 + br[0] + (s < 0 ? -br[1] * 14 : br[1] * 14) * -1 * (i ? 1 : -1) * 0); x.quadraticCurveTo(ex, ey - 96 + br[0], ex + 40, ey - 80 + br[0] + br[1] * 16 * (i ? -1 : 1)); x.stroke(); });
  x.fillStyle = 'rgba(255,110,110,.35)'; [[128, 322], [384, 322]].forEach(([bx, by]) => { x.beginPath(); x.ellipse(bx, by, 36, 20, 0, 0, TAU); x.fill(); });
  const my = 352; x.strokeStyle = ink; x.lineWidth = 11;
  if (mood === 'shock') { x.fillStyle = '#4A1414'; x.beginPath(); x.ellipse(256, my + 10, 36, 44 + mouth * 10, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#E8707A'; x.beginPath(); x.ellipse(256, my + 34, 22, 12, 0, 0, TAU); x.fill(); }
  else if (mouth > 0 || mood === 'laugh') { const w = 64 + (mood === 'laugh' ? 16 : 0), d = 20 + mouth * 40 + (mood === 'laugh' ? 30 : 0); x.fillStyle = '#4A1414'; x.beginPath(); x.moveTo(256 - w, my - 6); x.quadraticCurveTo(256, my + 8, 256 + w, my - 6); x.quadraticCurveTo(256 + w * .7, my + d, 256, my + d); x.quadraticCurveTo(256 - w * .7, my + d, 256 - w, my - 6); x.fill(); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(150, my - 14, 212, 20); x.fillStyle = '#E8707A'; x.beginPath(); x.ellipse(256, my + d, w * .55, 22, 0, 0, TAU); x.fill(); x.restore(); x.stroke(); }
  else { x.beginPath(); if (mood === 'sad' || mood === 'worried') x.arc(256, my + 40, 44, Math.PI * 1.2, Math.PI * 1.8); else if (mood === 'smug') { x.moveTo(214, my); x.quadraticCurveTo(262, my + 22, 300, my - 18); } else x.arc(256, my - 24, 50, .35, Math.PI - .35); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; _faces.set(key, t); return t;
}
const CAST3D = [
  { skin: '#F2C7A2', hair: '#2A1A12', hs: 'quiff', top: '#2F6FED', pants: '#2B3350', shoe: '#F4F4F4', eye: '#5B3A1E' },
  { skin: '#C98B5E', hair: '#15110F', hs: 'bun', top: '#FFB020', pants: '#3B3F55', shoe: '#F25C2E', eye: '#3A2412' },
  { skin: '#8D5B3C', hair: '#111', hs: 'curly', top: '#22B07D', pants: '#2E2E38', shoe: '#F4F4F4', eye: '#2A1A10' },
  { skin: '#F6D7BE', hair: '#C4502D', hs: 'long', top: '#F25C9A', pants: '#2B3350', shoe: '#F4F4F4', eye: '#2F7A54' },
  { skin: '#E0AC84', hair: '#4A2E14', hs: 'cap', top: '#7B61FF', pants: '#2A2F3F', shoe: '#FFD23D', eye: '#4A2E14' },
];
function toonChar3D(L) {
  const g = new THREE.Group(); const add = (obj, x, y, z, parent = g) => { obj.position.set(x, y, z); parent.add(obj); return obj; };
  // legs + shoes
  [-.17, .17].forEach(x => { add(outlined(new THREE.CapsuleGeometry(.12, .42, 6, 12), L.pants), x, .42, 0); const s = add(outlined(new THREE.SphereGeometry(.16, 20, 14), L.shoe), x, .1, .07); s.scale.set(1, .7, 1.45); });
  const body = new THREE.Group(); add(body, 0, .95, 0);
  const torso = add(outlined(new THREE.CapsuleGeometry(.34, .36, 8, 20), L.top), 0, .12, 0, body); torso.scale.set(1, 1, .82);
  add(outlined(new THREE.TorusGeometry(.17, .045, 10, 24), shade(L.top, -.2)), 0, .52, .02, body).rotation.x = Math.PI / 2;
  const arms = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * .4, .42, 0); body.add(piv); add(outlined(new THREE.CapsuleGeometry(.09, .34, 6, 12), L.top), 0, -.22, 0, piv); add(outlined(new THREE.SphereGeometry(.11, 16, 12), L.skin), 0, -.48, 0, piv); return piv; });
  const head = new THREE.Group(); add(head, 0, .98, 0, body);
  const skull = add(outlined(new THREE.SphereGeometry(.42, 40, 30), L.skin, 1.045), 0, 0, 0, head); skull.scale.set(1, .97, .93);
  [-1, 1].forEach(s => add(outlined(new THREE.SphereGeometry(.08, 12, 10), L.skin), s * .41, -.02, 0, head));
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex('happy', 0, false, L.eye), transparent: true, depthWrite: false });
  const face = new THREE.Mesh(new THREE.SphereGeometry(.432, 40, 30, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .9, 1.8), faceMat); face.scale.set(1, .97, .93); face.renderOrder = 2; head.add(face);
  const hm = L.hair; const hair = new THREE.Group(); head.add(hair);
  const blob = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { const b = add(outlined(new THREE.SphereGeometry(r, 24, 18), hm), x, y, z, hair); b.scale.set(sx, sy, sz); return b; };
  if (L.hs === 'quiff') { blob(.4, 0, .17, -.06, 1.08, .62, 1.02); blob(.2, .06, .38, .2, 1.4, .8, 1); }
  else if (L.hs === 'bun') { blob(.4, 0, .16, -.06, 1.08, .62, 1.02); blob(.17, 0, .5, -.06); }
  else if (L.hs === 'curly') { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 1.2 - Math.PI * .1; blob(.15, Math.cos(a) * .36, .2 + Math.sin(a) * .22, -.05 - Math.sin(a) * .1); } blob(.36, 0, .22, -.08, 1, .55, 1); }
  else if (L.hs === 'long') { blob(.42, 0, .14, -.07, 1.1, .66, 1.05); blob(.36, 0, -.22, -.18, 1.12, 1.2, .6); }
  else { const cap = blob(.43, 0, .17, -.02, 1.07, .55, 1.04); cap.userData.mesh.material.color = col3(L.top); const brim = add(outlined(new THREE.CylinderGeometry(.3, .3, .04, 24), L.top), 0, .17, .34, hair); brim.scale.set(1, 1, .7); }
  g.userData = { arms, head, body, face, faceMat, eye: L.eye };
  return g;
}
/* animate one toon: pose + mood + lip-sync */
function animToon(p, o) {
  const { arms, head, body, faceMat, eye } = p.userData; const tm = o.tm, [la, ra] = arms; const pose = o.pose || 'talk';
  const blink = ((tm + (o.ph || 0)) % 3.3) < .1; const mouth = o.talk > .55 ? 1 : o.talk > .12 ? .5 : 0;
  const tex = faceTex(o.mood || 'happy', mouth, blink, eye); if (faceMat.map !== tex) { faceMat.map = tex; faceMat.needsUpdate = true; }
  body.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); p.position.y = o.y0 || 0; la.rotation.set(0, 0, 0); ra.rotation.set(0, 0, 0);
  const br = Math.sin(tm * 2.4 + (o.ph || 0)) * .015; body.scale.set(1 + br, 1 - br, 1);
  if (pose === 'cheer') { const b = Math.abs(Math.sin(tm * 6 + (o.ph || 0))); p.position.y += b * .22; la.rotation.z = -2.6 - Math.sin(tm * 12) * .2; ra.rotation.z = 2.6 + Math.sin(tm * 12) * .2; body.scale.y *= 1 + b * .05; }
  else if (pose === 'shock') { la.rotation.z = -.9; ra.rotation.z = .9; la.rotation.x = ra.rotation.x = -1.3; head.rotation.x = -.18; body.rotation.x = -.08; p.position.y += Math.abs(Math.sin(tm * 30)) * .015; }
  else if (pose === 'point') { ra.rotation.z = 1.45; ra.rotation.y = -.3; la.rotation.z = -.15; head.rotation.y = -.25; }
  else if (pose === 'think') { ra.rotation.x = -2.3; ra.rotation.z = .5; head.rotation.z = .12; head.rotation.x = -.1; }
  else if (pose === 'walk') { const w = Math.sin(tm * 7); la.rotation.x = w * .6; ra.rotation.x = -w * .6; p.position.y += Math.abs(w) * .05; }
  else { const g = Math.sin(tm * 3.1 + (o.ph || 0)); ra.rotation.z = .5 + g * .35; ra.rotation.x = -.6 - g * .3; la.rotation.z = -.2 - Math.sin(tm * 2.3) * .1; head.rotation.y = Math.sin(tm * 1.3 + (o.ph || 0)) * .28; head.rotation.x = Math.sin(tm * 2.1) * .05; }
}
function poseFromMood(mood, text) { if (mood === 'shock') return 'shock'; if (/\b(win|won|grow|grew|million|billion|best|record|success|celebrate|finally)\b/i.test(text)) return 'cheer'; if (mood === 'think') return 'think'; if (/\b(this|look|here|see)\b/i.test(text)) return 'point'; return 'talk'; }
/* hero prop as a floating emoji billboard (accurate object for whatever the script names) */
function propSprite3D(ch, size = 1) { const sp = emojiSprite(ch, 256, true); const t = new THREE.CanvasTexture(sp); t.encoding = THREE.sRGBEncoding; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); s.scale.set(size, size, 1); return s; }

/* ---------- 3D toon stage: two-character scene with shot cuts and a hero prop ---------- */
function buildToonStage(sc, pal, W, H) {
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(32, W / H, .1, 100); const r = rng(sc.seed);
  const bgs = [['#FFE3C7', '#FFB38A'], ['#D7F0FF', '#8EC9F5'], ['#E9E1FF', '#B6A3F5'], ['#DDF7E6', '#8ED9AE']]; const B = bgs[sc.seed % 4];
  scene.background = canvasTex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, B[0]); g.addColorStop(1, B[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  scene.add(new THREE.HemisphereLight(0xffffff, col3(B[1]), .75)); const key = new THREE.DirectionalLight(0xfff2e0, .95); key.position.set(3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const s = key.shadow.camera; s.left = s.bottom = -5; s.right = s.top = 5; key.shadow.radius = 5; scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .5); rim.position.set(-4, 4, -4); scene.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), tmat(shade(B[1], .25))); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 10, 64, 1, true, Math.PI * .75, Math.PI * 1.5), tmat(shade(B[0], -.03))); wall.material.side = THREE.BackSide; wall.position.y = 5; scene.add(wall);
  for (let i = 0; i < 7; i++) { const d = outlined(new THREE.SphereGeometry(.25 + r() * .35, 24, 16), pal.a[i % 5]); d.position.set((r() - .5) * 9, .3, -2.5 - r() * 3); scene.add(d); }
  const plant = new THREE.Group(); plant.add(outlined(new THREE.CylinderGeometry(.3, .24, .5, 20), pal.a[0])); for (let i = 0; i < 5; i++) { const lf = outlined(new THREE.SphereGeometry(.22, 16, 12), '#3FAF6A'); lf.position.set(Math.cos(i * 1.3) * .2, .45 + i * .12, Math.sin(i * 1.3) * .2); lf.scale.set(.6, 1.6, .6); plant.add(lf); } plant.position.set(-3.2, .25, -1.5); scene.add(plant);
  const a = toonChar3D(CAST3D[sc.seed % 5]), b = toonChar3D(CAST3D[(sc.seed + 2) % 5]); const vertical = H > W;
  a.position.set(vertical ? -.55 : -.9, 0, 0); a.rotation.y = .35; b.position.set(vertical ? .7 : 1.1, 0, -.4); b.rotation.y = -.45; b.scale.setScalar(.95); scene.add(a, b);
  const props = (sc.props && sc.props.length ? sc.props : emojiFor(sc.text, 2)); let prop = null; if (props[0]) { prop = propSprite3D(props[0], 1.1); prop.position.set(vertical ? 0 : .1, 2.75, .3); scene.add(prop); }
  const mood = moodFor(sc.text), pose = poseFromMood(mood, sc.text);
  const update = (t, tm, s2) => { const words = (s2 || sc).words; const talk = mouthOpen(words, tm); const k = Math.floor(tm / 1.7), u = (tm % 1.7) / 1.7, shot = (k + sc.seed) % 3;
    if (shot === 0) { cam.position.set(lerp(-.4, .4, u), 1.7, lerp(8.2, 7.6, u)); cam.lookAt(0, 1.35, 0); }
    else if (shot === 1) { cam.position.set(a.position.x + 1.1, 1.8, lerp(5.6, 5.1, u)); cam.lookAt(a.position.x + .15, 1.55, 0); }
    else { cam.position.set(b.position.x - .2, 1.9, lerp(6, 5.5, u)); cam.lookAt(b.position.x - .45, 1.55, -.4); }
    animToon(a, { tm, mood: mood === 'shock' ? 'shock' : mood, talk, pose: pose === 'cheer' ? 'cheer' : (talk > 0 ? 'talk' : pose) });
    animToon(b, { tm, ph: 1.7, mood: mood === 'shock' ? 'shock' : mood === 'think' ? 'think' : 'happy', talk: 0, pose: pose === 'cheer' ? 'cheer' : pose === 'shock' ? 'shock' : 'point' });
    if (prop) { const pk = E.back(clamp((tm - .3) / .5)); prop.scale.set(1.1 * pk, 1.1 * pk, 1); prop.position.y = 2.75 + Math.sin(tm * 2) * .06; } };
  return { scene, cam, U: { update } };
}
