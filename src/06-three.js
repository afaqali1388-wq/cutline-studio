/* ============ 3D ENGINE (Three.js r149) — 7 categories, extruded 3D icons ============ */
const T3 = { r: null, cache: new Map() };
function has3D() { return typeof THREE !== 'undefined'; }
function get3DRenderer(W, H) {
  if (!T3.r) { if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; T3.r = r; }
  const r = T3.r; const s = r.getSize(new THREE.Vector2()); if (s.x !== W || s.y !== H) r.setSize(W, H, false); r.setPixelRatio(1); return r;
}
const col3 = h => new THREE.Color(h);
function mat(color, o = {}) { const p = { color: col3(color), roughness: o.rough ?? .55, metalness: o.metal ?? .05, flatShading: !!o.flat }; if (o.emis) { p.emissive = col3(o.emis); p.emissiveIntensity = o.ei ?? 1; } return new THREE.MeshStandardMaterial(p); }
/* icon parts -> extruded meshes (flip Y, centre) */
function iconToGroup(key, pal, depth = 14) {
  const ic = ICONS[key] || ICONS.star; const g = new THREE.Group(); let z = 0;
  ic.parts.forEach((p, i) => {
    const color = iconFill(p.f, pal) || pal.ink; let geo;
    if (p.t === 'l') { const pts = p.pts; const path = new THREE.CurvePath(); for (let k = 2; k < pts.length; k += 2) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[k - 2] - 50, 50 - pts[k - 1], 0), new THREE.Vector3(pts[k] - 50, 50 - pts[k + 1], 0))); geo = new THREE.TubeGeometry(path, Math.max(8, pts.length * 4), 3, 8, false); }
    else {
      const sh = new THREE.Shape();
      if (p.t === 'c') sh.absarc(p.x - 50, 50 - p.y, p.r, 0, TAU, false);
      else if (p.t === 'e') sh.absellipse(p.x - 50, 50 - p.y, p.rx, p.ry, 0, TAU, false, 0);
      else if (p.t === 'r') { const x = p.x - 50, y = 50 - p.y - p.h, w = p.w, h = p.h, rr = Math.min(p.rad, w / 2, h / 2); sh.moveTo(x + rr, y); sh.lineTo(x + w - rr, y); sh.quadraticCurveTo(x + w, y, x + w, y + rr); sh.lineTo(x + w, y + h - rr); sh.quadraticCurveTo(x + w, y + h, x + w - rr, y + h); sh.lineTo(x + rr, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rr); sh.lineTo(x, y + rr); sh.quadraticCurveTo(x, y, x + rr, y); }
      else { const a = p.pts; sh.moveTo(a[0] - 50, 50 - a[1]); for (let k = 2; k < a.length; k += 2) sh.lineTo(a[k] - 50, 50 - a[k + 1]); }
      if (p.f == null) { geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sh.getPoints(40).map(v => new THREE.Vector3(v.x, v.y, 0)), true), 60, 2.6, 6, true); }
      else geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 2.4, bevelSize: 1.6, bevelSegments: 3, curveSegments: 24 });
    }
    const m = new THREE.Mesh(geo, mat(color, { rough: .35, metal: .1 })); m.position.z = z; z += 1.2; m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
  g.scale.setScalar(.02); return g;
}
function lights(scene, o = {}) {
  scene.add(new THREE.HemisphereLight(o.sky || 0xffffff, o.ground || 0x444466, o.hi ?? .75));
  const d = new THREE.DirectionalLight(o.sun || 0xfff1dd, o.si ?? 1.4); d.position.set(4, 8, 5); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); const s = d.shadow.camera; s.left = s.bottom = -8; s.right = s.top = 8; d.shadow.bias = -0.0005; d.shadow.radius = 4; scene.add(d); return d;
}
function clayPerson(color, skin) {
  const g = new THREE.Group(); const m = mat(color, { rough: .95 }), sk = mat(skin, { rough: .9 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .5, 8, 16), m); body.position.y = .75; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 24), sk); head.position.y = 1.5; g.add(head);
  const eyeM = mat('#1a1a1a', { rough: .3 }); [-.1, .1].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 12), eyeM); e.position.set(x, 1.53, .27); g.add(e); });
  const armL = new THREE.Group(), armR = new THREE.Group(); [armL, armR].forEach((a, i) => { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.08, .38, 6, 10), m); arm.position.y = -.24; a.add(arm); a.position.set(i ? .4 : -.4, 1.05, 0); g.add(a); });
  [-.15, .15].forEach(x => { const l = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .25, 6, 10), mat(shade(color, -.35), { rough: .95 })); l.position.set(x, .2, 0); g.add(l); });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.userData = { armL, armR, head }; return g;
}
function build3D(kind, sc, pal, W, H) {
  if (kind === 'city3d') return buildCity3D(sc, pal, W, H);
  if (kind === 'clay') return buildWorld3D(sc, pal, W, H);
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(40, W / H, .1, 200); const U = {}; const r = rng(sc.seed);
  const icon = () => { const g = iconToGroup(sc.icons[0], pal); return g; };
  switch (kind) {
    case 'lowpoly': {
      scene.background = col3('#BFE3F2'); scene.fog = new THREE.Fog('#BFE3F2', 14, 40); lights(scene, { sky: 0xdff4ff, ground: 0x6b8f5a });
      const geo = new THREE.PlaneGeometry(40, 40, 40, 40); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const d = Math.hypot(x, z); pos.setY(i, (noise1(x * .3, 1) + noise1(z * .3, 2)) * .6 + Math.max(0, d - 6) * .18 * (1 + noise1(x * .2 + z * .2, 3))); } geo.computeVertexNormals();
      const ground = new THREE.Mesh(geo, mat('#7FB069', { flat: true, rough: 1 })); ground.receiveShadow = true; scene.add(ground);
      const water = new THREE.Mesh(new THREE.CircleGeometry(3.2, 24), mat('#4FA3D1', { rough: .15, metal: .2 })); water.rotation.x = -Math.PI / 2; water.position.set(-3, .05, 2); scene.add(water);
      for (let i = 0; i < 46; i++) { const a = r() * TAU, d = 3 + r() * 12; const t = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(.45 + r() * .3, 1.4 + r(), 6), mat(r() > .5 ? '#2F7A4A' : '#3E9156', { flat: true })); cone.position.y = 1.1; const tr = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .5, 6), mat('#6B4A2B', { flat: true })); tr.position.y = .25; t.add(cone, tr); t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); if (Math.hypot(t.position.x + 3, t.position.z - 2) < 3.4) continue; t.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(t); }
      for (let i = 0; i < 8; i++) { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(.3 + r() * .4, 0), mat('#9C9A8E', { flat: true })); rk.position.set((r() - .5) * 14, .2, (r() - .5) * 14); rk.castShadow = true; scene.add(rk); }
      const ic = icon(); ic.scale.setScalar(.035); ic.position.set(1.2, 2.6, 1); scene.add(ic); U.hero = ic;
      U.update = (t, tm) => { const a = -.6 + t * .9; cam.position.set(Math.sin(a) * 11, 4.5 + t, Math.cos(a) * 11); cam.lookAt(0.5, 1.2, 0); ic.lookAt(cam.position.x, ic.position.y, cam.position.z); ic.rotation.y += Math.sin(tm) * .3; ic.position.y = 2.6 + Math.sin(tm * 1.5) * .15; }; break; }
    case 'clay': {
      scene.background = col3(shade(pal.bg, -.04)); lights(scene, { hi: .9, si: 1.1 });
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, .4, 64), mat(shade(pal.a[1], .55), { rough: 1 })); floor.position.y = -.2; floor.receiveShadow = true; scene.add(floor);
      const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), mat(shade(pal.bg, -.08), { rough: 1 })); back.position.z = -6; back.receiveShadow = true; scene.add(back);
      const p1 = clayPerson(pal.a[0], SKINS[sc.seed % 5]); p1.position.set(-1.1, 0, 0); p1.rotation.y = .35; scene.add(p1);
      const p2 = clayPerson(pal.a[2], SKINS[(sc.seed + 2) % 5]); p2.position.set(1.4, 0, -.6); p2.rotation.y = -.4; p2.scale.setScalar(.9); scene.add(p2);
      const ic = icon(); ic.scale.setScalar(.016); ic.position.set(.2, 2.4, -.3); scene.add(ic);
      for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.18 + r() * .2, 24, 16), mat(pal.a[i % 5], { rough: .95 })); b.position.set((r() - .5) * 7, .2, -1 - r() * 3); b.castShadow = true; scene.add(b); }
      U.update = (t, tm) => { cam.position.set(Math.sin(t * .5 - .25) * 2, 2.1, 6.5 - t * .8); cam.lookAt(0, 1.2, 0); [p1, p2].forEach((p, i) => { p.position.y = Math.abs(Math.sin(tm * 3 + i)) * .08; p.userData.armR.rotation.z = (i ? -1 : 1) * (.4 + Math.sin(tm * 4 + i) * .5); p.userData.armL.rotation.z = (i ? 1 : -1) * .25; p.userData.head.rotation.y = Math.sin(tm * 1.3 + i) * .25; }); ic.rotation.y = Math.sin(tm * .8) * .6; ic.position.y = 2.4 + Math.sin(tm * 2) * .1; }; break; }
    case 'iso': {
      scene.background = col3('#EAF2F8'); lights(scene, { hi: .8 }); const oc = new THREE.OrthographicCamera(-6 * W / H, 6 * W / H, 6, -6, .1, 100); U.cam = oc;
      const base = new THREE.Mesh(new THREE.BoxGeometry(12, .5, 12), mat('#9ED39A')); base.position.y = -.25; base.receiveShadow = true; scene.add(base);
      const road = mat('#4A5060'); [[0, 0, 12, 1], [0, 0, 1, 12]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .05, d), road); m.position.set(x, .02, z); m.receiveShadow = true; scene.add(m); });
      const bld = []; for (let gx = -5; gx <= 5; gx += 1.6) for (let gz = -5; gz <= 5; gz += 1.6) { if (Math.abs(gx) < 1 || Math.abs(gz) < 1) continue; const h = .6 + r() * 3.2; const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, h, 1.1), mat(pal.a[Math.floor(r() * 5)], { rough: .6 })); b.geometry.translate(0, h / 2, 0); b.position.set(gx, 0, gz); b.castShadow = b.receiveShadow = true; b.userData.d = Math.hypot(gx, gz); scene.add(b); bld.push(b);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.15, .1, 1.15), mat('#ffffff')); roof.position.y = h; b.add(roof); }
      const ic = icon(); ic.scale.setScalar(.022); ic.position.set(0, 3.2, 0); scene.add(ic);
      U.update = (t, tm) => { const a = Math.PI / 4 + t * .35; oc.position.set(Math.sin(a) * 20, 16, Math.cos(a) * 20); oc.lookAt(0, 0, 0); bld.forEach(b => { b.scale.y = E.back(clamp(t * 3 - b.userData.d * .08)) || .001; }); ic.lookAt(oc.position.x, ic.position.y, oc.position.z); ic.position.y = 3.4 + Math.sin(tm * 2) * .2; ic.scale.setScalar(.022 * E.back(clamp(t * 2.5 - .4))); }; break; }
    case 'space': {
      scene.background = col3('#03030A'); scene.add(new THREE.AmbientLight(0x334466, .5)); const sun = new THREE.PointLight(0xfff0d0, 2.2, 0); sun.position.set(-10, 4, 6); scene.add(sun);
      const sg = new THREE.BufferGeometry(); const sp = []; for (let i = 0; i < 2500; i++) sp.push((r() - .5) * 200, (r() - .5) * 200, (r() - .5) * 200); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .25 })));
      const pls = []; const cols = ['#D9824B', '#5B8BD9', '#C9B37A', '#8A5BD9', '#5BD9A8'];
      for (let i = 0; i < 4; i++) { const rad = i ? .4 + r() * .7 : 2; const p = new THREE.Mesh(new THREE.SphereGeometry(rad, 64, 48), mat(cols[(sc.seed + i) % 5], { rough: .8 })); p.position.set(i ? (r() - .5) * 12 : 1.5, i ? (r() - .5) * 5 : 0, i ? -r() * 10 : 0); scene.add(p); pls.push(p);
        if (i === 0) { const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.8, 96), new THREE.MeshStandardMaterial({ color: 0xE8D2A8, side: THREE.DoubleSide, transparent: true, opacity: .75, roughness: .9 })); ring.rotation.x = Math.PI / 2.4; p.add(ring); } }
      const ic = icon(); ic.scale.setScalar(.012); ic.position.set(-2.5, .8, 2); scene.add(ic);
      U.update = (t, tm) => { cam.position.set(-1 + t * 2, .5 + t * .6, 9 - t * 2.5); cam.lookAt(.5, 0, 0); pls.forEach((p, i) => p.rotation.y = tm * (.1 + i * .05)); ic.rotation.y = Math.sin(tm * .6) * .6; ic.rotation.x = Math.sin(tm) * .2; }; break; }
    case 'product': {
      scene.background = col3(shade(pal.a[1], -.6)); lights(scene, { hi: .5, si: 1.6 }); const rim = new THREE.SpotLight(col3(pal.a[2]), 2.2, 30, .5, .6); rim.position.set(-5, 6, -4); scene.add(rim);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, .6, 64), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .15, clearcoat: 1 })); ped.position.y = -.3; ped.receiveShadow = true; ped.castShadow = true; scene.add(ped);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(shade(pal.a[1], -.5), { rough: .9 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.6; fl.receiveShadow = true; scene.add(fl);
      const ic = icon(); ic.scale.setScalar(.03); ic.position.y = 1.6; scene.add(ic);
      U.update = (t, tm) => { cam.position.set(Math.sin(t * .6) * 1.5, 2, 6.5 - t); cam.lookAt(0, 1.3, 0); ic.rotation.y = Math.sin(tm * .9) * .7; }; break; }
    case 'abstract': {
      scene.background = col3('#0E0E14'); lights(scene, { hi: .4, si: 1 }); const pl1 = new THREE.PointLight(col3(pal.a[0]), 2, 30); pl1.position.set(-4, 2, 4); const pl2 = new THREE.PointLight(col3(pal.a[1]), 2, 30); pl2.position.set(4, -2, 3); scene.add(pl1, pl2);
      const shapes = []; const geos = [new THREE.TorusKnotGeometry(.9, .3, 160, 24), new THREE.IcosahedronGeometry(.8, 0), new THREE.TorusGeometry(.7, .25, 32, 96), new THREE.SphereGeometry(.6, 48, 32), new THREE.OctahedronGeometry(.7, 0)];
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(geos[i % 5], new THREE.MeshPhysicalMaterial({ color: col3(pal.a[i % 5]), roughness: .15, metalness: .3, clearcoat: 1 })); m.position.set((r() - .5) * 9, (r() - .5) * 5, -r() * 6); m.userData.s = r() * 2 + .5; scene.add(m); shapes.push(m); }
      shapes[0].position.set(0, 0, 1); shapes[0].scale.setScalar(1.3);
      U.update = (t, tm) => { cam.position.set(Math.sin(t) * 1.5, 0, 8 - t * 2); cam.lookAt(0, 0, 0); shapes.forEach((m, i) => { m.rotation.x = tm * .3 * m.userData.s; m.rotation.y = tm * .4 * m.userData.s; m.position.y += Math.sin(tm * m.userData.s + i) * .003; }); }; break; }
    case 'data3d': {
      scene.background = col3('#F4F6FB'); lights(scene, { hi: .8 }); const nums = (sc.text.match(/\d+(\.\d+)?/g) || []).map(Number).filter(n => n > 0).slice(0, 6); const vals = nums.length >= 2 ? nums : [3, 5, 4, 7, 9];
      const mx = Math.max(...vals); const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat('#E3E8F2', { rough: 1 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
      const bars = vals.map((v, i) => { const h = v / mx * 4 + .2; const b = new THREE.Mesh(new THREE.BoxGeometry(.8, h, .8), mat(pal.a[i % 5], { rough: .35 })); b.geometry.translate(0, h / 2, 0); b.position.x = (i - (vals.length - 1) / 2) * 1.3; b.castShadow = true; b.receiveShadow = true; scene.add(b); return b; });
      U.labels = vals; U.update = (t, tm) => { cam.position.set(-3 + t * 2, 4, 8); cam.lookAt(0, 1.5, 0); bars.forEach((b, i) => b.scale.y = Math.max(.001, E.out(clamp(t * 2.5 - i * .12)))); }; break; }
  }
  return { scene, cam: U.cam || cam, U };
}
function render3D(ctx, W, H, sc, t, tm, pal) {
  if (!has3D()) { renderDepth25(ctx, W, H, sc, t, tm, pal); return; }
  const key = `${sc.style}|${sc.id}|${sc.icons.join(',')}|${W}x${H}|${pal.a.join('')}|${typeof _kitVer !== 'undefined' && sc.style === 'clay' ? _kitVer : 0}`; let S = T3.cache.get(key);
  if (!S) { S = build3D(sc.style, sc, pal, W, H); T3.cache.set(key, S); if (T3.cache.size > 14) { const k0 = T3.cache.keys().next().value; disposeScene(T3.cache.get(k0).scene); T3.cache.delete(k0); } }
  const r = get3DRenderer(W, H); if (S.cam.isPerspectiveCamera) { S.cam.aspect = W / H; S.cam.updateProjectionMatrix(); }
  S.U.update(t, tm, sc); r.render(S.scene, S.cam); ctx.drawImage(r.domElement, 0, 0, W, H);
}
function disposeScene(s) { s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); }
