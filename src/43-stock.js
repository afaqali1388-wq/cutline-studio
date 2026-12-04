/* ============ STOCK FOOTAGE CLIENT (brief section 4 + camera presets of section 5) ============
   search through our server, rank by tags, vision-check the top picks, never repeat a clip, never leave a scene black */
const STK_WEAK = new Set('people person man woman men women hands hand close closeup view background young happy working'.split(' '));
const stkStem = w => w.toLowerCase().replace(/(ing|es|s)$/, '');
const stkWords = s => (String(s || '').toLowerCase().match(/[a-z][a-z'-]+/g) || []);
/* 4.3 ranking */
function rankFootage(items, o) { const qw = stkWords(o.query).map(stkStem), sw = stkWords(o.line).filter(w => w.length >= 4).map(stkStem), tw = stkWords(o.topic).map(stkStem), mw = (o.must || []).map(stkStem);
  return items.map(it => { const tags = new Set(stkWords(it.tags + ' ' + (it.title || '')).map(stkStem)); let s = 0, overlap = 0; const add = (w, pts) => { if (tags.has(w)) { s += STK_WEAK.has(w) ? pts * .25 : pts; overlap++; } };
    qw.forEach(w => add(w, 2)); sw.forEach(w => add(w, .5)); tw.forEach(w => add(w, 1)); if (mw.length) { if (mw.some(w => tags.has(w))) s += 4; else s -= 1.5; } if (!overlap) s = -3; if (/chroma ?key|green ?screen|blue ?screen|alpha channel|matte|transparent background|overlay/i.test(it.tags + ' ' + (it.title || ''))) s -= 8; s -= .15 * (it.pos || 0); return { ...it, fit: s }; }).sort((a, b) => b.fit - a.fit); }
/* server calls */
const STOCK_CACHE = new Map(); let _stockOff = 0, _vpickOff = 0;
async function searchStock(q, type, orient) { const k = `${type}|${orient}|${q}`; if (STOCK_CACHE.has(k)) return STOCK_CACHE.get(k); if (Date.now() < _stockOff || !/^https?:/.test(location.protocol)) return [];
  try { const r = await fetch(`/api/stock?q=${encodeURIComponent(q)}&type=${type}&orient=${orient}`); if (r.status === 404) { _stockOff = Date.now() + 600000; return []; } if (!r.ok) return []; const j = await r.json(); STOCK_CACHE.set(k, j.items || []); return j.items || []; } catch (_) { return []; } }
/* 4.4 vision check: batch up to 8 scenes per request, queue 400 ms */
const VQ = { list: [], timer: null };
function vpick(scene, line, must, thumbs) { if (Date.now() < _vpickOff || !thumbs.length) return Promise.resolve(null); return new Promise(res => { VQ.list.push({ scene, line, must, thumbs, res }); if (VQ.list.length >= 8) flushV(); else if (!VQ.timer) VQ.timer = setTimeout(flushV, 400); }); }
async function flushV() { clearTimeout(VQ.timer); VQ.timer = null; const batch = VQ.list.splice(0, 8); if (!batch.length) return;
  try { const r = await fetch('/api/vpick', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scenes: batch.map(b => ({ scene: b.scene, line: b.line, must: b.must, thumbs: b.thumbs })) }) }); if (!r.ok) throw 0; const j = await r.json();
    batch.forEach(b => { const p = (j.picks || []).find(x => String(x.scene) === String(b.scene)); b.res(p || null); }); } catch (_) { _vpickOff = Date.now() + 90000; batch.forEach(b => b.res(null)); } if (VQ.list.length) flushV(); }
/* load a picked item into MEDIA through our CORS proxy (so export can read the pixels) */
const proxied = u => `/api/media?u=${encodeURIComponent(u)}`;
function loadStockItem(it) { return new Promise(res => { const id = 'stk_' + it.id; if (MEDIA[id] && MEDIA[id].ready) return res(id); const done = ok => { clearTimeout(tm); if (ok) { MEDIA[id].ready = true; res(id); } else { delete MEDIA[id]; res(null); } }; const tm = setTimeout(() => done(false), 20000);
  if (it.type === 'video') { const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.loop = true; MEDIA[id] = { type: 'video', el: v, stock: true, item: it, name: it.tags.slice(0, 40) }; v.onloadeddata = () => done(true); v.onerror = () => done(false); v.src = proxied(it.src); v.load(); }
  else { const im = new Image(); im.crossOrigin = 'anonymous'; MEDIA[id] = { type: 'image', el: im, stock: true, item: it, name: it.tags.slice(0, 40) }; im.onload = () => done(true); im.onerror = () => done(false); im.src = proxied(it.src); } }); }
/* 4.2 search order + 4.3/4.4 choice + 4.5 no repeats for one scene */
async function findSceneMedia(c, o) { const tries = []; const push = q => { q = String(q || '').trim().toLowerCase(); if (q && !tries.includes(q)) tries.push(q); };
  (c.queries || []).forEach(push); (c.must || []).forEach(m => { if (!(c.queries || []).some(q => q.includes(m))) push(m); }); push(stkWords(c.text).filter(w => w.length > 3).slice(0, 2).join(' '));
  if (o.topicShots) o.topicShots.forEach(push); const list = tries.slice(0, 6); let loose = null; const types = o.video ? ['video'] : ['photo'];
  for (const type of types) { for (let i = 0; i < list.length; i++) { const q = list[i]; const items = await searchStock(q, type, o.orient); if (!items.length) continue;
      let ranked = rankFootage(items, { query: q, line: c.text, topic: o.topic, must: c.must }).filter(x => !(type === 'video' && x.dur && x.dur < 2.5));
      const fresh = ranked.filter(x => !o.used.has(x.src)); if (fresh.length && ranked.length && fresh[0].fit >= ranked[0].fit) ranked = fresh.concat(ranked.filter(x => o.used.has(x.src)));
      if (i < 3) { const top = ranked.slice(0, 5).filter(x => x.thumb); const v = top.length ? await vpick(c.id, c.text, c.must || [], top.map(x => x.thumb)) : null;
        if (v && v.best >= 0 && v.score >= 5 && top[v.best]) return top[v.best]; if (v && v.best === -1) { if (!loose && ranked[0]) loose = ranked[0]; continue; } }
      if (ranked[0] && ranked[0].fit > 0) return ranked[0]; if (!loose || (ranked[0] && ranked[0].fit > loose.fit)) loose = ranked[0]; if (i >= 3 && loose) return loose; }
    if (loose) return loose; }
  if (o.video) { const alt = await findSceneMedia(c, { ...o, video: false }); if (alt) return alt; } // photos only if no clip at all
  return loose; }
/* whole project: 6 scenes at a time, retry failures, reuse the nearest real footage last */
async function fetchStockForProject(scenes, onProg) { const orient = P.aspect === '9:16' ? 'portrait' : P.aspect === '1:1' ? 'square' : 'landscape'; const used = new Set(); const topic = P.topic || '';
  const topicShots = (typeof TOPICS !== 'undefined' && topic) ? (TOPICS.planLocal([topic]).scenes[0] || {}).queries || [] : []; let done = 0; const failed = [];
  const one = async (c, retry) => { const it = await findSceneMedia(c, { video: c.style === 'stockvid', orient, used, topic, topicShots: retry ? topicShots.slice().reverse() : topicShots }); let id = it ? await loadStockItem(it) : null;
    if (id) { used.add(it.src); c.mediaId = id; c.media = { id: it.id, type: it.type, src: it.src, tags: String(it.tags || '').slice(0, 60) }; c.credit = it.credit || null; c.cine = c.cine || CINE_MOVES[(P.tracks.video.indexOf(c)) % CINE_MOVES.length]; if (it.ping) fetch(`/api/unsplash-ping?u=${encodeURIComponent(it.ping)}`).catch(() => {}); } else if (!retry) failed.push(c); done++; onProg && onProg(done / scenes.length); };
  for (let i = 0; i < scenes.length; i += 6) await Promise.all(scenes.slice(i, i + 6).map(c => one(c, false)));
  for (const c of failed) await one(c, true);
  scenes.forEach((c, i) => { if (c.mediaId) return; for (let d = 1; d < scenes.length; d++) { const n = scenes[i - d] || scenes[i + d]; const m = (scenes[i - d] && scenes[i - d].mediaId) || (scenes[i + d] && scenes[i + d].mediaId); if (m) { c.mediaId = m; const src = scenes.find(x => x.mediaId === m && x.media); if (src) c.media = src.media; c.cine = CINE_MOVES[(i + 3) % CINE_MOVES.length]; break; } } });
  P.credits = [...new Map(scenes.filter(c => c.credit).map(c => [c.credit.link || c.credit.name, c.credit])).values()];
  return scenes.filter(c => c.mediaId).length; }
/* ---------- section 5: camera moves for photo scenes ---------- */
const CINE_MOVES = ['dolly', 'panr', 'rise', 'orbit', 'pull', 'panl', 'crane'];
function cineAt(move, p) { const e = p * p * (3 - 2 * p); switch (move) {
  case 'dolly': return { z: 1.05 + .22 * e, x: 0, y: -.01 * e, r: 0 }; case 'pull': return { z: 1.27 - .2 * e, x: 0, y: 0, r: 0 };
  case 'panr': return { z: 1.2, x: .07 - .14 * e, y: 0, r: 0 }; case 'panl': return { z: 1.2, x: -.07 + .14 * e, y: 0, r: 0 };
  case 'rise': return { z: 1.18 + .05 * e, x: 0, y: .06 - .12 * e, r: 0 }; case 'crane': return { z: 1.12 + .14 * e, x: 0, y: -.05 + .09 * e, r: 0 };
  case 'orbit': return { z: 1.22 + .06 * e, x: .05 - .1 * e, y: 0, r: .025 - .05 * e }; default: return { z: 1.1, x: 0, y: 0, r: 0 }; } }
function renderCine(ctx, W, H, m, c, lt) { const el = m.el; const iw = el.videoWidth || el.naturalWidth, ih = el.videoHeight || el.naturalHeight; if (!iw) return false; const p = clamp(lt / Math.max(.1, c.dur));
  let k; if (m.type === 'video') { const zin = (P.tracks.video.indexOf(c) % 2) === 0; const z = zin ? 1.04 + .1 * p : 1.14 - .1 * p; k = { z, x: (zin ? -.015 : .015) * (p - .5), y: 0, r: 0 }; } else k = cineAt(c.cine || 'dolly', p);
  const cover = Math.max(W / iw, H / ih); ctx.save(); ctx.translate(W / 2 + k.x * W, H / 2 + k.y * H); ctx.rotate(k.r); ctx.scale(k.z, k.z); ctx.drawImage(el, -iw * cover / 2, -ih * cover / 2, iw * cover, ih * cover); ctx.restore(); return true; }
if (typeof module !== 'undefined') module.exports = { rankFootage, cineAt };

/* bring stock / AI pictures back after a reload (only their links are saved) */
async function restoreProjectMedia() { if (!/^https?:/.test(location.protocol)) return; const v = P.tracks.video.filter(c => c.mediaId && c.media && !(MEDIA[c.mediaId] && MEDIA[c.mediaId].ready)); if (!v.length) return;
  const byId = new Map(); v.forEach(c => { if (!byId.has(c.mediaId)) byId.set(c.mediaId, c.media); });
  await Promise.all([...byId].map(async ([mid, m]) => { if (m.ai) { const im = new Image(); im.crossOrigin = 'anonymous'; MEDIA[mid] = { type: 'image', el: im, stock: true, ai: true, name: 'AI picture', item: m }; await new Promise(r => { im.onload = () => { MEDIA[mid].ready = true; r(); }; im.onerror = () => { delete MEDIA[mid]; r(); }; im.src = m.src; }); return; }
    const id = await loadStockItem(m); if (id && id !== mid) P.tracks.video.forEach(c => { if (c.mediaId === mid) c.mediaId = id; }); }));
  try { if (VIEW === 'editor') refreshEditor(); } catch (_) {} }
