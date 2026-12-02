/* ============ 3D WORLD BUILDER: every scene is generated from its own script line ============
   reads the line -> picks an environment, time of day, cast size + looks, props, staging and camera grammar */
const WORLD_ENVS = {
  fantasy: /\b(knight|castle|king|queen|dragon|wizard|quest|kingdom|medieval|sword|princess|prince|legend|magic|empire|throne|viking)\w*/i,
  office: /\b(office|work|job|boss|meeting|desk|company|startup|business|team|email|laptop|computer|career|salary|client)\w*/i,
  classroom: /\b(school|class|teacher|student|learn|study|exam|lesson|homework|college|university|book)\w*/i,
  kitchen: /\b(cook|kitchen|food|eat|recipe|pizza|bread|coffee|breakfast|dinner|lunch|chef|meal|restaurant)\w*/i,
  street: /\b(city|street|town|car|traffic|road|shop|store|market|downtown|walk|taxi|bus|delivery)\w*/i,
  park: /\b(park|garden|tree|nature|dog|picnic|sun|summer|grass|flower|outside|run|jog)\w*/i,
  forest: /\b(forest|wood|jungle|camp|hike|hiker|wild|bear|wolf|adventure|lost)\w*/i,
  beach: /\b(beach|ocean|sea|wave|island|sand|surf|swim|ship|boat|fish|shark|vacation)\w*/i,
  desert: /\b(desert|dune|cactus|egypt|pyramid|heat|dry|camel|sahara)\w*/i,
  mountain: /\b(mountain|snow|winter|ski|climb|peak|ice|cold|everest|cliff)\w*/i,
  space: /\b(space|planet|rocket|moon|mars|star|astronaut|galaxy|orbit|alien|nasa|universe)\w*/i,
  lab: /\b(science|lab|experiment|chemical|research|scientist|doctor|hospital|brain|dna|robot|ai|future|tech)\w*/i,
  stage: /\b(show|stage|music|concert|sing|dance|award|youtube|video|creator|views|subscribe|camera|film|movie)\w*/i,
  home: /\b(home|house|room|bed|sleep|family|kid|mom|dad|sofa|tv|morning|night)\w*/i,
};
const SKY = { dawn: ['#FFD9B8', '#F79A8B', '#8E7CC3'], day: ['#BFE6FF', '#7CC3F2', '#E9F6FF'], dusk: ['#FFB36B', '#E8607A', '#4B3A8C'], night: ['#0E1838', '#1E2C5C', '#3A2E6B'] };
function worldPlan(sc) {
  const t = String(sc.text), r = rng(sc.seed + 7); let env = sc.set && WORLD_ENVS[sc.set] ? sc.set : null; let best = 0;
  if (!env) for (const [k, re] of Object.entries(WORLD_ENVS)) { const m = (t.match(new RegExp(re.source, 'gi')) || []).length; if (m > best) { best = m; env = k; } }
  const indoor = ['office', 'classroom', 'kitchen', 'lab', 'stage', 'home'];
  if (!env) env = indoor.concat(['street', 'park'])[sc.seed % 8];
  const tod = env === 'space' ? 'night' : /\bnight|dark|moon|star|sleep|midnight\b/i.test(t) ? 'night' : /\bmorning|sunrise|dawn\b/i.test(t) ? 'dawn' : /\bevening|sunset\b/i.test(t) ? 'dusk' : ['day', 'day', 'dusk', 'dawn'][sc.seed % 4];
  const plural = /\b(we|they|people|team|friends|everyone|crowd|family|students|together|us|both)\b/i.test(t) || /\b\w+ and (the |a |his |her )?\w+\b/i.test(t) && /\b(and)\b/i.test(t); const solo = /\b(i|me|my|alone|he|she|one)\b/i.test(t) && !plural;
  const cast = plural ? 2 + Math.floor(r() * 2) : solo ? 1 : 1 + Math.floor(r() * 2);
  const grammar = ['establish', 'hero', 'ots', 'orbit', 'top', 'dolly'];
  return { env, indoor: indoor.includes(env), tod, cast, grammar: grammar.sort(() => r() - .5).slice(0, 3), r };
}
function randomLook(r, i) { const base = CAST3D[Math.floor(r() * CAST3D.length)]; const tops = ['#2F6FED', '#FFB020', '#22B07D', '#F25C9A', '#7B61FF', '#E8452C', '#14B8A6', '#F4F4F4', '#1F2937', '#F97316', '#A3E635', '#0EA5E9'];
  const skins = ['#F6D7BE', '#F2C7A2', '#E0AC84', '#C98B5E', '#8D5B3C', '#5E3A24']; const hairs = ['#15110F', '#2A1A12', '#4A2E14', '#C4502D', '#E8C27A', '#6B6B6B', '#2D2D7A'];
  const hs = ['quiff', 'bun', 'curly', 'long', 'cap']; return { ...base, skin: skins[Math.floor(r() * skins.length)], hair: hairs[Math.floor(r() * hairs.length)], hs: hs[Math.floor(r() * hs.length)], top: tops[(Math.floor(r() * tops.length) + i * 3) % tops.length], pants: ['#2B3350', '#3B3F55', '#2E2E38', '#5B4636', '#1F3A5F', '#4B5563'][Math.floor(r() * 6)] }; }
function box(w, h, d, c) { return outlined(new THREE.BoxGeometry(w, h, d), c, 1.03); }
function cyl(rt, rb, h, c, seg = 20) { return outlined(new THREE.CylinderGeometry(rt, rb, h, seg), c, 1.04); }
function ball(rad, c) { return outlined(new THREE.SphereGeometry(rad, 20, 14), c, 1.05); }
function cone(rad, h, c, seg = 7) { return outlined(new THREE.ConeGeometry(rad, h, seg), c, 1.05); }
function put(scene, o, x, y, z, ry = 0, s = 1) { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); return o; }
function tree(r, kind = 'round') { const g = new THREE.Group(); const tr = cyl(.09, .13, 1, '#7A4E2D'); tr.position.y = .5; g.add(tr);
  if (kind === 'pine') for (let i = 0; i < 3; i++) { const c = cone(.7 - i * .17, .9, ['#1F7A4D', '#25915A', '#2FA866'][i]); c.position.y = 1.1 + i * .45; g.add(c); }
  else for (let i = 0; i < 3; i++) { const b = ball(.45 + r() * .2, ['#3FAF6A', '#2E9C5A', '#55C27A'][i]); b.position.set((r() - .5) * .5, 1.35 + r() * .4, (r() - .5) * .4); g.add(b); } return g; }
function building(r, h, c) { const g = new THREE.Group(); const b = box(1.4, h, 1.4, c); b.position.y = h / 2; g.add(b); const win = new THREE.MeshBasicMaterial({ color: col3('#FFE7A3') });
  for (let y = .6; y < h - .3; y += .55) for (let x = -1; x <= 1; x += 1) { if (r() < .35) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(.24, .3), win); w.position.set(x * .4, y, .71); g.add(w); } return g; }
function buildEnv(scene, plan, pal) {
  const { env, tod, r } = plan; const S = SKY[tod]; const night = tod === 'night';
  const ground = { fantasy: '#6FB85E', office: '#C9CED8', classroom: '#D9B98C', kitchen: '#E7DCCB', street: '#5B6170', park: '#7FCB6E', forest: '#4E9A5A', beach: '#F1D7A0', desert: '#E9B872', mountain: '#EEF3F8', space: '#7E6A8F', lab: '#DDE6EE', stage: '#2A2238', home: '#C89F7A' }[env];
  scene.background = canvasTex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, S[0]); g.addColorStop(.7, S[1]); g.addColorStop(1, S[2]); x.fillStyle = g; x.fillRect(0, 0, w, h); if (env === 'space' || night) { x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) x.fillRect(r() * w, r() * h * .6, 1.2, 1.2); } });
  scene.fog = new THREE.Fog(col3(S[1]), 14, 34);
  scene.add(new THREE.HemisphereLight(night ? 0x8899ff : 0xffffff, col3(ground), night ? .45 : .7));
  const key = new THREE.DirectionalLight(tod === 'dusk' ? 0xffb37a : tod === 'dawn' ? 0xffd2b0 : night ? 0x9fb0ff : 0xfff4e0, night ? .55 : 1); key.position.set(4, 7, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const sc2 = key.shadow.camera; sc2.left = sc2.bottom = -7; sc2.right = sc2.top = 7; key.shadow.radius = 4; scene.add(key);
  const rim = new THREE.DirectionalLight(night ? 0xff7ad9 : 0xffffff, .45); rim.position.set(-5, 4, -5); scene.add(rim);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), tmat(ground)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const backWall = (c, h = 9) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(16, h), tmat(c)); w.position.set(0, h / 2, -3.2); w.receiveShadow = true; scene.add(w); return w; };
  const sideWall = (c, x, h = 9) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(10, h), tmat(c)); w.position.set(x, h / 2, 1.5); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(w); };
  const wallC = ['#F3E9DC', '#DCE8F2', '#E9E1F7', '#F7E3D6', '#E2F0E4'][Math.floor(r() * 5)];
  const windowOn = (x, y) => { const f = box(1.6, 1.2, .08, '#FFFFFF'); put(scene, f, x, y, -3.15); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.05), new THREE.MeshBasicMaterial({ color: col3(S[1]) })); gl.position.set(x, y, -3.1); scene.add(gl); };
  if (env === 'kitchen' && typeof kitKitchen === 'function' && kitKitchen(scene, r)) {}
  else if (env === 'office') { backWall(wallC); sideWall(shade(wallC, -.05), -6); windowOn(-2.2, 2.3); windowOn(2.4, 2.3); for (const x of [-2.6, 2.8]) { put(scene, box(1.8, .08, .9, '#B98A5E'), x, .78, -1.9); put(scene, box(.08, .78, .8, '#8A8F99'), x - .8, .39, -1.9); put(scene, box(.08, .78, .8, '#8A8F99'), x + .8, .39, -1.9); put(scene, box(.7, .45, .04, '#1F2937'), x, 1.1, -2.1); } put(scene, tree(r), 4.6, 0, -2.4, 0, .8); }
  else if (env === 'classroom') { backWall('#F2E6CF'); const bd = box(4.2, 1.8, .06, '#1F4D3A'); put(scene, bd, 0, 2.2, -3.1); put(scene, box(4.4, .12, .12, '#8B5A2B'), 0, 1.25, -3.05); for (let i = 0; i < 4; i++) put(scene, box(1, .06, .7, '#C98F5A'), -3 + i * 2, .72, -1.6 + (i % 2) * .4); put(scene, cyl(.35, .35, .05, '#FFFFFF', 24), 3.6, 3.3, -3.1).rotation.x = Math.PI / 2; }
  else if (env === 'kitchen') { backWall('#F7F1E8'); for (let i = -3; i <= 3; i++) { put(scene, box(.95, .9, .7, i % 2 ? '#2F6F6A' : '#357D77'), i, .45, -2.7); put(scene, box(.95, .6, .45, '#F2EDE4'), i, 2.6, -2.9); } put(scene, box(7, .08, .75, '#E9E4DA'), 0, .92, -2.7); put(scene, box(2.6, .9, 1.1, '#2F6F6A'), 0, .45, -.6); put(scene, box(2.8, .08, 1.25, '#F7F4EE'), 0, .94, -.6); }
  else if (env === 'lab') { backWall('#E8F1F8'); for (let i = -2; i <= 2; i++) put(scene, box(1.2, 1.9, .5, '#CFD9E3'), i * 1.4, .95, -2.8); put(scene, box(3, .9, 1, '#F4F7FA'), 0, .45, -.9); for (let i = 0; i < 4; i++) put(scene, cyl(.08, .1, .35, ['#38BDF8', '#A78BFA', '#34D399', '#F472B6'][i]), -.9 + i * .6, 1.08, -.9); }
  else if (env === 'stage') { backWall('#1B1530', 6); for (let i = -4; i <= 4; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.12, 5), new THREE.MeshBasicMaterial({ color: col3(i % 2 ? '#FF4FD8' : '#4FD1FF') })); b.position.set(i * .9, 3, -3.1); scene.add(b); } put(scene, cyl(3.2, 3.4, .3, '#3A2F55', 40), 0, .15, -.6); const sp = new THREE.SpotLight(0xffffff, 1.4, 20, .45, .6); sp.position.set(0, 7, 3); sp.target.position.set(0, 0, 0); scene.add(sp, sp.target); }
  else if (env === 'home') { backWall(wallC); sideWall(shade(wallC, -.06), 6); windowOn(1.8, 2.2); put(scene, box(2.6, .5, .9, '#5B7BD5'), -2.3, .45, -2.5); put(scene, box(2.6, .7, .25, '#4A68BE'), -2.3, .85, -2.85); put(scene, box(1.2, .06, .6, '#9C6B43'), -2.3, .4, -1.2); put(scene, cyl(.8, .8, .02, '#E9C46A', 32), 1.2, .01, -.4); put(scene, tree(r), 4.2, 0, -2.4, 0, .55); }
  else if (env === 'street' && typeof kitStreet === 'function' && kitStreet(scene, r)) {}
  else if (env === 'street') { const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 3), tmat('#3A3F4B')); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 1.8); scene.add(road); for (let i = -12; i < 12; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(.8, .12), new THREE.MeshBasicMaterial({ color: 0xffffff })); d.rotation.x = -Math.PI / 2; d.position.set(i * 1.6, .02, 1.8); scene.add(d); }
    const cols = ['#E8B4A0', '#F2D49B', '#A8C5E8', '#C3B1E1', '#9ED9C4', '#F4A6A6']; for (let i = -5; i <= 5; i++) put(scene, building(r, 2.5 + r() * 4, cols[(i + 50) % 6]), i * 1.75, 0, -3.2 - r() * .6); for (const x of [-3.5, 3.5]) { put(scene, cyl(.04, .05, 2.6, '#374151'), x, 1.3, .6); put(scene, ball(.14, '#FFE08A'), x, 2.65, .6); } }
  else if (env === 'fantasy') { const stone = '#B9B3A8', roof = ['#3E5BA9', '#B23A48', '#6A4C93'][Math.floor(r() * 3)]; const cz = -9;
    for (let i = -3; i <= 3; i++) { const w = box(2.2, 3, 1, stone); put(scene, w, i * 2.2, 1.5, cz); for (let j = -2; j <= 2; j += 2) put(scene, box(.45, .5, 1, stone), i * 2.2 + j * .45, 3.25, cz); }
    for (const x of [-7.7, -2.6, 2.6, 7.7]) { const big = Math.abs(x) < 3; const h = big ? 6.2 : 4.6, rad = big ? 1.1 : .9; put(scene, cyl(rad, rad, h, shade(stone, -.04), 16), x, h / 2, cz + .2); put(scene, cone(rad * 1.25, 2.2, roof, 16), x, h + 1.1, cz + .2); put(scene, cyl(.03, .03, 1.2, '#444'), x, h + 2.6, cz + .2); const fl = box(.55, .32, .02, '#F2C14E'); put(scene, fl, x + .3, h + 2.95, cz + .2); }
    put(scene, box(1.6, 2.2, .3, '#5A3A22'), 0, 1.1, cz + .55); const path = new THREE.Mesh(new THREE.PlaneGeometry(2, 14), tmat('#C9B48A')); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, -2); scene.add(path);
    for (let i = 0; i < 14; i++) { const x = (r() < .5 ? -1 : 1) * (3 + r() * 9), z = -2 - r() * 5; put(scene, tree(r, r() < .6 ? 'pine' : 'round'), x, 0, z, r() * 6, .8 + r() * .6); }
    for (let i = 0; i < 8; i++) put(scene, ball(.25 + r() * .2, '#8E8A80'), (r() - .5) * 12, .1, -1 - r() * 3); }
  else if (env === 'park' || env === 'forest') { const n = env === 'forest' ? 22 : 9; for (let i = 0; i < n; i++) { const x = (r() - .5) * 18, z = -2 - r() * 9; if (Math.abs(x) < 1.8 && z > -3) continue; put(scene, tree(r, env === 'forest' && r() < .6 ? 'pine' : 'round'), x, 0, z, r() * 6, .8 + r() * .7); }
    if (env === 'park') { put(scene, box(1.6, .08, .45, '#A0673D'), 2.8, .45, -1.4); const path = new THREE.Mesh(new THREE.PlaneGeometry(2, 30), tmat('#E4D2AE')); path.rotation.x = -Math.PI / 2; path.position.set(0, .01, -6); scene.add(path); } for (let i = 0; i < 10; i++) put(scene, ball(.12, ['#FF8FB1', '#FFD166', '#FFFFFF'][i % 3]), (r() - .5) * 10, .1, -1 - r() * 4); }
  else if (env === 'beach') { const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), new THREE.MeshToonMaterial({ color: col3('#2BB3D9'), gradientMap: toonGrad() })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, .03, -18); scene.add(sea); plan.sea = sea; for (const x of [-3.4, 3.8]) { const p = new THREE.Group(); const tr = cyl(.08, .12, 2.6, '#9C6B43'); tr.position.y = 1.3; tr.rotation.z = .15; p.add(tr); for (let i = 0; i < 6; i++) { const l = cone(.18, 1.3, '#2FA866', 5); l.position.set(.2, 2.6, 0); l.rotation.set(Math.cos(i) * 1.2, i, Math.sin(i) * 1.2 + Math.PI / 2); p.add(l); } put(scene, p, x, 0, -2.5); } put(scene, cyl(.05, .05, 2, '#F4F4F4'), 2, 1, -1.3); put(scene, cone(1.2, .5, '#E8452C', 12), 2, 2, -1.3); }
  else if (env === 'desert') { for (let i = 0; i < 8; i++) { const d = ball(2 + r() * 2, shade('#E9B872', (r() - .5) * .1)); d.scale.y = .3; put(scene, d, (r() - .5) * 26, 0, -6 - r() * 10); } for (let i = 0; i < 4; i++) { const c = new THREE.Group(); const m = cyl(.18, .2, 1.4, '#3E9C55'); m.position.y = .7; c.add(m); const a = cyl(.11, .11, .6, '#3E9C55'); a.position.set(.3, .9, 0); c.add(a); put(scene, c, (r() < .5 ? -1 : 1) * (2.5 + r() * 3), 0, -1.5 - r() * 3); } put(scene, cone(3.5, 3.4, '#D9A45A', 4), -6, 1.7, -14, .78); }
  else if (env === 'mountain') { for (let i = 0; i < 6; i++) { const h = 4 + r() * 5; const m = cone(3 + r() * 2, h, ['#7C8BA8', '#8E9BB5', '#A3AEC5'][i % 3], 6); put(scene, m, (i - 2.5) * 5, h / 2, -12 - r() * 6); const cap = cone(1.1, 1.4, '#FFFFFF', 6); put(scene, cap, (i - 2.5) * 5, h - .5, -12 - r() * 0); } for (let i = 0; i < 8; i++) put(scene, tree(r, 'pine'), (r() - .5) * 14, 0, -3 - r() * 5, 0, .7 + r() * .5); }
  else if (env === 'space') { const pl = ball(3.5, ['#F28C6B', '#7B61FF', '#38BDF8'][Math.floor(r() * 3)]); put(scene, pl, 7, 6, -16); const ring = new THREE.Mesh(new THREE.TorusGeometry(5.2, .25, 8, 64), tmat('#FFD166')); ring.rotation.x = 1.2; ring.position.copy(pl.position); scene.add(ring); for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CircleGeometry(.4 + r() * .7, 24), tmat('#6A5A7C')); c.rotation.x = -Math.PI / 2; c.position.set((r() - .5) * 14, .02, -1 - r() * 8); scene.add(c); } }
  return { ground };
}
function buildWorld3D(sc, pal, W, H) {
  try { kitNeeds(sc).forEach(([k, n]) => kitLoad(k, n)); } catch (_) {}
  const plan = worldPlan(sc), r = plan.r; const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(34, W / H, .1, 120); const vertical = H > W;
  buildEnv(scene, plan, pal);
  const kitCast = (typeof castKind === 'function' ? castKind(sc.text) : []).filter(n => kitReady('chars', n)); const castN = kitCast.length ? (kitCast[0] === 'Robot' ? Math.min(plan.cast, 2) : plan.cast) : plan.cast; plan.cast = castN;
  const chars = []; const spread = vertical ? .95 : 1.35; for (let i = 0; i < plan.cast; i++) { let c = null; if (kitCast.length) { const nm = kitCast[(i + (sc.seed % kitCast.length)) % kitCast.length]; c = kitClone('chars', nm, nm === 'Robot' ? 1.75 : 1.85); if (c) kitDress(c, sc.text); } if (!c) c = toonChar3D(randomLook(r, i)); const x = (i - (plan.cast - 1) / 2) * spread + (plan.cast === 1 ? (vertical ? 0 : -.6) : 0); c.position.set(x, plan.env === 'stage' ? .3 : 0, (i % 2) * -.35); c.rotation.y = plan.cast === 1 ? .25 : (x < 0 ? .4 : -.4); c.scale.setScalar(.92 + r() * .14); scene.add(c); chars.push(c); }
  const props = (sc.props && sc.props.length ? sc.props : smartProps(sc.text, 3).map(p => p.e)).slice(0, 3); const pSpr = props.map((e, i) => { const s = propSprite3D(e, i ? .75 : 1.05); const edge = (plan.cast - 1) / 2 * spread + (plan.cast === 1 && !vertical ? -.6 : 0); const side = i === 1 ? 1 : -1; const x = i === 0 ? (plan.cast === 1 ? edge + (vertical ? 0 : 1.5) : 0) : (side > 0 ? (plan.cast === 1 && !vertical ? edge + 1.5 : edge + 1.15) : -((plan.cast - 1) / 2 * spread) - 1.15 + (plan.cast === 1 && !vertical ? -.6 : 0)); s.userData.base = [x, i === 0 ? (plan.cast === 1 && !vertical ? 1.7 : 2.95) : .75, i ? .4 : 0]; s.position.set(...s.userData.base); scene.add(s); return s; });
  const mood = moodFor(sc.text), pose = poseFromMood(mood, sc.text); const center = new THREE.Vector3(chars.length === 1 ? chars[0].position.x : 0, 1.3, 0);
  const shotLen = clamp(sc.dur / 3, 1.4, 2.4);
  const update = (t, tm, s2) => { const words = (s2 || sc).words; const talk = mouthOpen(words, tm); const k = Math.floor(tm / shotLen), u = E.inOut((tm % shotLen) / shotLen); const shot = plan.grammar[k % plan.grammar.length]; const who = chars[k % chars.length]; const d = vertical ? 1.6 : 1;
    if (shot === 'establish') { cam.position.set(lerp(-1.2, 1.2, u), 2.6, (9.5 + plan.cast) * d); cam.lookAt(center.x, 1.2, 0); }
    else if (shot === 'hero') { cam.position.set(who.position.x + .5, .5, lerp(6.4, 5.8, u) * d); cam.lookAt(who.position.x, 1.45, 0); }
    else if (shot === 'ots') { const o = chars.length > 1 ? chars[(k + 1) % chars.length] : who; cam.position.set(o.position.x + (o.position.x <= 0 ? -1.1 : 1.1), 1.9, 5.4 * d); cam.lookAt(who.position.x, 1.35, 0); }
    else if (shot === 'orbit') { const a = lerp(-.6, .6, u) + (k % 2 ? .4 : -.4); const R = 6.4 * d; cam.position.set(center.x + Math.sin(a) * R, 2.1, Math.cos(a) * R); cam.lookAt(center.x, 1.3, 0); }
    else if (shot === 'top') { cam.position.set(center.x + lerp(-.5, .5, u), 7.5 * (vertical ? 1.15 : 1), 5.2 * d); cam.lookAt(center.x, .6, 0); }
    else { const R = lerp(8.5, 5.2, u) * d; cam.position.set(center.x + .3, 1.6, R); cam.fov = 34 + (1 - u) * 6; cam.updateProjectionMatrix(); cam.lookAt(center.x, 1.4, 0); }
    if (shot !== 'dolly' && cam.fov !== 34) { cam.fov = 34; cam.updateProjectionMatrix(); }
    const intent = intentFor(sc.text, pose, mood); if (scene.userData.tick) scene.userData.tick(tm);
    chars.forEach((c, i) => { const lead = i === k % chars.length; if (c.userData.kit) { const mv = intent === 'walk' || intent === 'run'; kitAnimate(c, lead ? (talk > 0 && !mv && intent === 'talk' ? 'talk' : intent) : (mv ? intent : intent === 'cheer' ? 'cheer' : 'idle'), tm, i * .7); if (mv) { if (c.userData.x0 == null) c.userData.x0 = c.position.x; const sp = intent === 'run' ? 1.6 : .75; c.rotation.y = Math.PI / 2; c.position.x = c.userData.x0 - sc.dur * sp * .5 + tm * sp; } return; } animToon(c, { tm, ph: i * 1.3, mood: mood === 'shock' || mood === 'happy' ? mood : (lead ? mood : 'happy'), talk: lead ? talk : 0, pose: pose === 'cheer' ? 'cheer' : lead ? (talk > 0 ? 'talk' : pose) : (i % 2 ? 'point' : pose) }); if (lead && chars.length > 1) c.rotation.y = lerp(c.rotation.y, c.position.x < 0 ? .55 : -.55, .1); });
    pSpr.forEach((s, i) => { const pk = E.back(clamp((tm - .25 - i * .35) / .5)); const b = s.userData.base; const sz = i ? .75 : 1.05; s.scale.set(sz * pk, sz * pk, 1); s.position.set(b[0], b[1] + Math.sin(tm * 2 + i) * .06, b[2]); });
    if (plan.sea) plan.sea.position.y = .03 + Math.sin(tm * 1.5) * .02; };
  return { scene, cam, U: { update } };
}
