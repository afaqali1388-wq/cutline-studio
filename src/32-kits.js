/* ============ 3D KITS: real rigged characters + modelled props (CC0: KayKit by Kay Lousberg, RobotExpressive by Quaternius) ============
   self-hosted in /kits, loaded on demand; scenes fall back to code-built models when a kit is not available */
const KIT_BASE = 'kits/'; const KIT_LIB = 'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/';
const KITS = {
  city: { dir: 'city/', ext: '.gltf', items: ['building_A', 'building_B', 'building_C', 'building_D', 'building_E', 'building_F', 'building_G', 'building_H', 'car_hatchback', 'car_police', 'car_sedan', 'car_stationwagon', 'car_taxi', 'streetlight', 'trafficlight_A', 'bench', 'bush', 'firehydrant', 'dumpster', 'trash_A', 'road_straight', 'road_straight_crossing', 'watertower', 'box_A'] },
  food: { dir: 'food/', ext: '.gltf', items: ['kitchencounter_straight_A_backsplash', 'kitchencounter_straight_A_decorated', 'kitchencounter_sink_backsplash', 'stove_multi_decorated', 'fridge_A_decorated', 'kitchencabinet', 'extractorhood', 'kitchentable_A_large_decorated', 'table_round_A_decorated', 'chair_A', 'chair_stool', 'wall', 'wall_window_open', 'wall_decorated', 'floor_kitchen', 'food_burger', 'food_dinner', 'food_stew', 'pot_A_stew', 'pan_A', 'cuttingboard', 'shelf_papertowel_decorated', 'crate_tomatoes', 'crate_carrots', 'menu'] },
  chars: { dir: 'chars/', ext: '.glb', items: ['Knight', 'Barbarian', 'Mage', 'Rogue', 'Robot'] },
};
const _kit = new Map(); let _kitVer = 0, _kitLibP = null, _kitOff = false;
function loadScriptOnce(src) { return new Promise((res, rej) => { if (document.querySelector(`script[data-src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function kitLibs() { if (!_kitLibP) _kitLibP = (async () => { if (typeof THREE === 'undefined') throw new Error('no three'); if (!THREE.GLTFLoader) await loadScriptOnce(KIT_LIB + 'loaders/GLTFLoader.js'); if (!THREE.SkeletonUtils) await loadScriptOnce(KIT_LIB + 'utils/SkeletonUtils.js'); return true; })().catch(() => { _kitOff = true; return false; }); return _kitLibP; }
function kitKey(kit, name) { return kit + '/' + name; }
function kitLoad(kit, name) { const k = kitKey(kit, name); if (_kit.has(k)) return _kit.get(k).p; const e = { ok: false, g: null, p: null }; _kit.set(k, e);
  e.p = kitLibs().then(ok => ok ? new Promise(res => { new THREE.GLTFLoader().load(KIT_BASE + KITS[kit].dir + name + KITS[kit].ext, g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) { o.material.metalness = 0; o.material.roughness = Math.max(.55, o.material.roughness ?? 1); } } }); const b = new THREE.Box3().setFromObject(g.scene); e.size = b.getSize(new THREE.Vector3()); e.min = b.min.clone(); e.g = g; e.ok = true; _kitVer++; res(true); }, undefined, () => res(false)); }) : false); return e.p; }
function kitReady(kit, name) { const e = _kit.get(kitKey(kit, name)); return !!(e && e.ok); }
/* clone a loaded model, scaled so its height (or longest side) = size, feet on the ground */
function kitClone(kit, name, size, by = 'h') { const e = _kit.get(kitKey(kit, name)); if (!e || !e.ok) return null; const o = kit === 'chars' ? THREE.SkeletonUtils.clone(e.g.scene) : e.g.scene.clone(true);
  const ref = by === 'h' ? e.size.y : Math.max(e.size.x, e.size.z); const s = size / (ref || 1); const g = new THREE.Group(); o.scale.setScalar(s); o.position.y = -e.min.y * s; g.add(o); g.userData.kit = { kit, name, anims: e.g.animations, root: o }; return g; }
/* which kit pieces a scene needs */
function kitNeeds(sc) { if (sc.style !== 'clay') return []; const plan = worldPlan(sc); const need = []; const t = String(sc.text);
  if (plan.env === 'street') KITS.city.items.forEach(n => need.push(['city', n]));
  if (plan.env === 'kitchen') KITS.food.items.forEach(n => need.push(['food', n]));
  castKind(t).forEach(n => need.push(['chars', n])); return need; }
function castKind(t) { if (/\b(robot|ai|artificial|machine|future|automation|android|chatgpt|tech)\w*/i.test(t)) return ['Robot'];
  if (/\b(knight|king|queen|castle|sword|war|battle|ancient|empire|medieval|dragon|wizard|magic|mage|warrior|viking|army|soldier|legend|quest|adventure|hero|kingdom|history|thief|pirate)\w*/i.test(t)) return ['Knight', 'Barbarian', 'Mage', 'Rogue']; return []; }
function preloadKits(scenes, ms = 12000) { const need = new Map(); scenes.forEach(sc => kitNeeds(sc).forEach(([k, n]) => need.set(k + n, [k, n]))); if (!need.size) return Promise.resolve(); return Promise.race([Promise.all([...need.values()].map(([k, n]) => kitLoad(k, n))), new Promise(r => setTimeout(r, ms))]); }
/* animation: pick a clip by intent, play it deterministically at time tm */
const CLIP_MAP = { Robot: { idle: 'Idle', talk: 'Yes', wave: 'Wave', cheer: 'Dance', point: 'ThumbsUp', shock: 'No', think: 'Idle', walk: 'Walking', run: 'Running', jump: 'Jump', sit: 'Sitting', fight: 'Punch', sad: 'Death' },
  _kk: { idle: 'Idle', talk: 'Interact', wave: 'Cheer', cheer: 'Cheer', point: 'Interact', shock: 'Hit_A', think: 'Unarmed_Idle', walk: 'Walking_A', run: 'Running_A', jump: 'Jump_Full_Short', sit: 'Sit_Chair_Idle', fight: '1H_Melee_Attack_Chop', sad: 'Lie_Idle', cast: 'Spellcast_Long', pick: 'PickUp' } };
function kitAnimate(g, intent, tm, ph = 0) { const u = g.userData.kit; if (!u || !u.anims || !u.anims.length) return; if (!u.mixer) { u.mixer = new THREE.AnimationMixer(u.root); u.cur = null; }
  const map = CLIP_MAP[u.name] || CLIP_MAP._kk; const nm = map[intent] || map.idle; const clip = u.anims.find(a => a.name === nm) || u.anims.find(a => a.name === map.idle) || u.anims[0];
  if (u.cur !== clip.name) { u.mixer.stopAllAction(); u.act = u.mixer.clipAction(clip); u.act.play(); u.cur = clip.name; }
  u.act.time = ((tm + ph) % clip.duration + clip.duration) % clip.duration; u.mixer.update(0); }
/* hide weapons on the adventurers unless the line is about fighting */
function kitDress(g, t) { const fight = /\b(fight|battle|war|sword|attack|army|defend|knight|warrior)\w*/i.test(t); g.traverse(o => { if (o.isMesh && /sword|shield|axe|staff|wand|crossbow|dagger|spellbook|mug/i.test(o.name)) o.visible = fight && /1H_Sword$|Round_Shield|^2H_Axe|Staff/i.test(o.name) ? true : false; }); }
function intentFor(text, pose, mood) { const t = String(text).toLowerCase();
  if (/\b(run|ran|running|chase|race|escape|rush|sprint)\w*/.test(t)) return 'run'; if (/\b(walk|went|go|going|travel|journey|enter|arrive)\w*/.test(t)) return 'walk'; if (/\b(jump|leap|launch|fly)\w*/.test(t)) return 'jump';
  if (/\b(sit|sat|seat|wait)\w*/.test(t)) return 'sit'; if (/\b(fight|attack|punch|hit|battle|war)\w*/.test(t)) return 'fight'; if (/\b(hello|hi|welcome|wave|greet|meet)\w*/.test(t)) return 'wave'; if (/\b(magic|spell|wizard|cast)\w*/.test(t)) return 'cast'; if (/\b(pick|grab|take|found|find)\w*/.test(t)) return 'pick';
  if (pose === 'cheer' || mood === 'happy' && /\b(won|win|success|celebrat|party|yes|amazing)\w*/.test(t)) return 'cheer'; if (mood === 'shock' || pose === 'shock') return 'shock'; if (mood === 'sad') return 'sad'; return 'talk'; }

function kitScaled(kit, name, f) { const e = _kit.get(kitKey(kit, name)); if (!e || !e.ok) return null; const o = e.g.scene.clone(true); o.scale.setScalar(f); o.position.y = -e.min.y * f; const g = new THREE.Group(); g.add(o); g.userData.w = e.size.x * f; g.userData.d = e.size.z * f; g.userData.h = e.size.y * f; return g; }
function kitFactor(kit, name, target, by = 'xz') { const e = _kit.get(kitKey(kit, name)); if (!e || !e.ok) return 1; return target / (by === 'y' ? e.size.y : Math.max(e.size.x, e.size.z)); }
function kitStreet(scene, r) { if (!kitReady('city', 'building_A') || !kitReady('city', 'car_sedan')) return false; const f = kitFactor('city', 'car_sedan', 3.6);
  const B = ['building_A', 'building_B', 'building_C', 'building_D', 'building_E', 'building_F', 'building_G', 'building_H'].filter(n => kitReady('city', n)); let x = -16;
  while (x < 16) { const n = B[Math.floor(r() * B.length)]; const b = kitScaled('city', n, f); if (!b) break; const w = Math.max(b.userData.w, 3); b.position.set(x + w / 2, 0, -4.2 - b.userData.d / 2); b.rotation.y = 0; scene.add(b); x += w + .15; }
  const road = kitReady('city', 'road_straight') ? 'road_straight' : null; if (road) { const t0 = kitScaled('city', road, f); const tw = Math.max(t0.userData.w, t0.userData.d); for (let i = -6; i <= 6; i++) { const t = kitScaled('city', i === 0 && kitReady('city', 'road_straight_crossing') ? 'road_straight_crossing' : road, f); t.rotation.y = Math.PI / 2; t.position.set(i * tw, .005, 2.6); scene.add(t); } }
  const cars = ['car_taxi', 'car_sedan', 'car_hatchback', 'car_police', 'car_stationwagon'].filter(n => kitReady('city', n)); const moving = [];
  for (let i = 0; i < 3; i++) { const c = kitScaled('city', cars[Math.floor(r() * cars.length)], f); if (!c) continue; c.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; c.position.set(-12 + i * 9, 0, i % 2 ? 1.7 : 3.4); c.userData.v = (i % 2 ? -1 : 1) * (2.5 + r() * 2); c.userData.x0 = c.position.x; scene.add(c); moving.push(c); }
  for (const x of [-5.5, 5.5]) { const l = kitScaled('city', 'streetlight', f); if (l) { l.position.set(x, 0, .3); l.rotation.y = Math.PI; scene.add(l); } }
  [['bench', 3.2, -1.6], ['bush', -3.4, -1.9], ['bush', 4.6, -2], ['firehydrant', -2.2, -.2], ['trash_A', 2.4, -1.7], ['trafficlight_A', 7.5, .4]].forEach(([n, x, z]) => { const o = kitScaled('city', n, f); if (o) { o.position.set(x, 0, z); scene.add(o); } });
  const sw = new THREE.Mesh(new THREE.PlaneGeometry(60, 6.2), tmat('#C9CCD3')); sw.rotation.x = -Math.PI / 2; sw.position.set(0, .002, -1.6); sw.receiveShadow = true; scene.add(sw);
  scene.userData.tick = tm => moving.forEach(c => { let x = c.userData.x0 + c.userData.v * tm; x = ((x + 18) % 36 + 36) % 36 - 18; c.position.x = x; }); return true; }
function kitKitchen(scene, r) { if (!kitReady('food', 'kitchencounter_straight_A_backsplash')) return false; const f = kitFactor('food', 'kitchencounter_straight_A_backsplash', .95, 'y') * 1.0; const back = -2.7;
  const row = ['fridge_A_decorated', 'kitchencounter_straight_A_backsplash', 'kitchencounter_sink_backsplash', 'stove_multi_decorated', 'kitchencounter_straight_A_decorated', 'kitchencounter_straight_A_backsplash', 'shelf_papertowel_decorated'].filter(n => kitReady('food', n)); let x = -4.5;
  row.forEach(n => { const o = kitScaled('food', n, f); o.position.set(x + o.userData.w / 2, 0, back); scene.add(o); x += o.userData.w; });
  for (let i = -3; i <= 3; i += 2) { const c = kitScaled('food', 'kitchencabinet', f); if (c) { c.position.set(i * 1.1, 1.9, back - .1); scene.add(c); } }
  const hood = kitScaled('food', 'extractorhood', f); if (hood) { hood.position.set(.6, 1.8, back); scene.add(hood); }
  const tb = kitScaled('food', 'kitchentable_A_large_decorated', f); if (tb) { tb.position.set(0, 0, -1.75); scene.add(tb); }
  [['food_burger', -.5], ['food_dinner', .4], ['pot_A_stew', 1.1]].forEach(([n, x]) => { const o = kitScaled('food', n, f); if (o && tb) { o.position.set(x, tb.userData.h + .01, -1.75); scene.add(o); } });
  [['chair_stool', -2.1, -1.1], ['chair_stool', 2.1, -1.1], ['crate_tomatoes', -4.2, -1.4], ['crate_carrots', 4.6, -1.5]].forEach(([n, x, z]) => { const o = kitScaled('food', n, f); if (o) { o.position.set(x, 0, z); scene.add(o); } });
  return true; }
