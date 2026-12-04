/* ============ PLANNING CLIENT: splitter -> /api/plan (server, free AI chain) -> topic dictionary fallback ============ */
const PLAN_FAMILY = { stockvid: ['stock', 'photo'], stockimg: ['photos', 'photo'], clay: ['animation', 'animation'], stickman: ['animation', 'animation'], city3d: ['animation', 'animation'] };
function planFamily(styleId) { return PLAN_FAMILY[styleId] || ['explainer', 'explainer']; } // [splitter style, planner style]
const TRANS_MAP = { whip: 'whip', zoomIn: 'zoom', zoomBlur: 'zoom', slideLeft: 'slide', slideUp: 'slide', cube: 'slide', flip3d: 'slide', spin: 'slide', doors: 'slide', wipe: 'wipe', diamond: 'wipe', circle: 'wipe', maskBox: 'wipe', maskBars: 'wipe', fade: 'fade', leak: 'fade', flash: 'dip', glitch: 'whip', cut: 'cut' };
let _planRestUntil = 0;
async function serverPlan(group, style, look, intro, timeoutMs) { if (Date.now() < _planRestUntil || !/^https?:/.test(location.protocol)) return null; const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), timeoutMs);
  try { const r = await fetch('/api/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ style, look, intro, scenes: group }), signal: ac.signal }); if (r.status === 404) { _planRestUntil = Date.now() + 600000; return null; } if (!r.ok) return null; const j = await r.json(); return j && Array.isArray(j.scenes) ? j : null; }
  catch (_) { return null; } finally { clearTimeout(tm); } }
/* plan all scenes: groups of 24 (12 for animation), up to 3 groups at once, each carrying the script's opening */
async function planScenes(texts, plannerStyle, look, onProg) { const size = plannerStyle === 'animation' ? 12 : 24, timeout = plannerStyle === 'animation' ? 90000 : 60000; const groups = []; for (let i = 0; i < texts.length; i += size) groups.push(i);
  const intro = groups.length > 1 ? texts.slice(0, 6).join(' ').slice(0, 300) : ''; const out = new Array(texts.length).fill(null); let topic = '', cast = null, by = ''; let done = 0;
  const run = async g0 => { const grp = texts.slice(g0, g0 + size); const r = await serverPlan(grp, plannerStyle, look, intro, timeout); done++; onProg && onProg(done / groups.length);
    if (r) { r.scenes.forEach((s, k) => { if (s && s.queries && s.queries.length) out[g0 + k] = s; }); topic = topic || r.topic; cast = cast || r.cast; by = by || r.by; } };
  for (let i = 0; i < groups.length; i += 3) await Promise.all(groups.slice(i, i + 3).map(run));
  const missing = out.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (missing.length) { const loc = TOPICS.planLocal(texts, missing); missing.forEach(i => { out[i] = loc.scenes[i]; }); topic = topic || loc.topic; }
  return { topic, cast, by: by || 'device', local: missing.length, scenes: out }; }
/* full step 1-3: script -> timed scenes with visual plans */
async function planVideo(script, styleId, dirText, onProg) { const [splitStyle, plannerStyle] = planFamily(styleId); const sp = SPLIT.plan(script, splitStyle, dirText);
  const plan = await planScenes(sp.scenes.map(s => s.text), plannerStyle, sp.dir.look, onProg); return { ...sp, plannerStyle, plan }; }
/* apply a plan to a scene object of the project */
function applyScenePlan(c, s, sh) { if (!s) return; const latin = !/[^\u0000-\u024F\u2000-\u206F]/.test(c.text); if (s.x && latin) { if (/[^\u0000-\u024F\u2000-\u206F]/.test(s.x.head || '')) s.x.head = ''; s.x.items = (s.x.items || []).filter(i => !/[^\u0000-\u024F\u2000-\u206F]/.test(i)); } if (s.a && s.a.text && latin && /[^\u0000-\u024F\u2000-\u206F]/.test(s.a.text.t || '')) s.a.text = null; c.queries = s.queries || []; c.must = s.must || []; c.prompt = s.prompt || ''; if (s.x) c.x = s.x; if (s.a) c.a = s.a;
  if (sh) { c.from = sh.from; c.to = sh.to; c.fa = sh.fa; c.fe = sh.fe; c.trans2 = sh.trans; c.transition = TRANSITIONS[sh.trans] ? sh.trans : (TRANS_MAP[sh.trans] || c.transition); if (sh.transDur) c.trDur = Math.max(.2, Math.min(.5, sh.transDur)); }
  // props: the planner's concrete nouns first, then the line's own words
  const fromMust = (c.must || []).flatMap(m => smartProps(m, 1).map(p => p.e)); const own = smartProps(c.text, 2).map(p => p.e); const props = [...new Set([...fromMust, ...own])].slice(0, 2); if (props.length) c.props = props;
  if (c.x && c.x.head) c.kw = c.x.head.split(/\s+/).slice(0, 2).join(' ');
  if (c.a && c.a.set && typeof WORLD_ENVS !== 'undefined') { const map = { office: 'office', classroom: 'classroom', kitchen: 'kitchen', cafe: 'kitchen', city: 'street', street: 'street', market: 'street', road: 'street', park: 'park', forest: 'forest', jungle: 'forest', beach: 'beach', underwater: 'beach', desert: 'desert', mountains: 'mountain', snowtown: 'mountain', space: 'space', lab: 'lab', hospital: 'lab', stage: 'stage', talkshow: 'stage', studio: 'stage', podcast: 'stage', home: 'home', bedroom: 'home', suburb: 'home', village: 'park', farm: 'park' }; if (map[c.a.set]) c.set = map[c.a.set]; } }

/* ---------- brief 8.5 / 11: daily minutes, checked on the server by device + IP ---------- */
function deviceId() { try { let d = localStorage.getItem('cut_dev'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); localStorage.setItem('cut_dev', d); } return d; } catch (_) { return 'nodev'; } }
async function usageLeft() { if (!/^https?:/.test(location.protocol)) return null; try { const r = await fetch(`/api/usage?device=${encodeURIComponent(deviceId())}`); if (!r.ok) return null; return await r.json(); } catch (_) { return null; } }
function usageRecord(seconds) { if (!/^https?:/.test(location.protocol) || !seconds) return; fetch('/api/usage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ device: deviceId(), seconds: Math.round(seconds), record: true }) }).catch(() => {}); }
