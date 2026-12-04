/* ============ SCRIPT -> VIDEO GENERATOR ============ */
const SAMPLE_SCRIPT = `Why do some YouTube channels explode while others stay stuck at 100 subscribers for years?

It is not luck, and it is not the algorithm hating you. Most of the time, it comes down to the first 30 seconds.

Viewers decide almost instantly. If your opening does not make a promise, they swipe away and YouTube notices.

Second, packaging. Your title and thumbnail are the door. A thumbnail with 3 words beats one with 12, every single time.

Third, pacing. Cut every pause, change the picture every few seconds, and put captions on screen so people keep watching on mute.

Do these three things for 30 days and watch your retention graph climb.

If this helped, subscribe, because next week we break down a channel that grew to 1 million subscribers.`;
function sceneStyleFor(text, i, base) {
  const w = text.toLowerCase();
  if (/\d/.test(w) && /\b(percent|%|million|billion|growth|grew|data|numbers|times|x)\b/.test(w)) return 'data3d';
  if (/\b(why|how|what|imagine|wonder)\b.*\?/.test(w) || /\?$/.test(text)) return 'stickman';
  if (/\b(space|planet|universe|galaxy|star|stars)\b/.test(w)) return 'space';
  if (/\b(city|business|company|startup|office)\b/.test(w)) return 'iso';
  if (/\b(nature|mountain|ocean|forest|travel|journey|world)\b/.test(w)) return 'stockimg';
  if (/\b(ai|tech|technology|future|digital|code|robot)\b/.test(w)) return 'abstract';
  if (/\b(history|ancient|empire|war|king|century)\b/.test(w)) return 'stockvid';
  if (/\b(subscribe|channel|thumbnail|title|video)\b/.test(w)) return 'motion';
  if (/\b(money|dollars?|billion|million|sales|launch|game|fans|crowd)\b/.test(w)) return 'city3d';
  return ['stickman', 'kinetic', 'doodle', 'minimal', 'depth25', 'stockvid', 'flat', 'motion'][i % 8];
}
const CAMS = ['dollyIn', 'orbit', 'panR', 'crane', 'dollyOut', 'panL', 'vertigo'];
function estDur(text, rate = 1, pace = 1) { const n = String(text).split(/\s+/).filter(Boolean).length; return Math.max(2.2, (n / (2.55 * rate)) * pace + .55); }
function makeScene(text, i, o) {
  const icons = pickIcons(text, 2); const kw = (keywords(text, 1)[0] || '').replace(/^\w/, m => m.toUpperCase());
  const style = o.mix ? sceneStyleFor(text, i, o.style) : o.style; const dur = estDur(text, o.rate, o.pace);
  return { id: uid(), kind: 'scene', start: 0, dur, text, style, icons, props: smartProps(text, 2).map(p => p.e), kw, pose: poseFor(text), stock: pickStock(text), seed: (hash(text) + i * 7919) % 100000, cam: o.cam === 'auto' ? CAMS[i % CAMS.length] : o.cam, camInt: 1,
    transition: i === 0 ? 'cut' : ['fade', 'slide', 'zoom', 'whip', 'wipe', 'dip'][i % 6], trDur: .45, words: timeWords(text, dur), sfxIn: o.sfx && i > 0 ? (i % 3 === 0 ? 'swoosh' : 'whoosh') : null };
}
function attach(list, c, item, rel = .25) { item.scene = c.id; item.rel = rel; item.start = c.start + rel; list.push(item); }
function retimeAttached() {
  const by = Object.fromEntries(P.tracks.video.map(c => [c.id, c]));
  [...P.tracks.titles, ...P.tracks.overlays].forEach(o => { const c = by[o.scene]; if (!c) return; o.start = c.start + (o.rel || 0); if (o.fit !== false) o.dur = Math.max(.8, Math.min(o.maxDur || o.dur, c.dur - (o.rel || 0) - .1)); });
}
async function buildFromScript(o) {
  if (!String(o.script || '').trim()) { toast('Write or paste a script first', 'err'); return false; }
  setModal('Planning scenes…', 'Splitting the script into timed scenes and deciding what every scene must show.', .05);
  const pv = await planVideo(o.script, o.style, o.direction || '', p => setModal(null, `Planning visuals… ${Math.round(p * 100)}%`, .05 + p * .1)); const parts = pv.scenes.map(s => s.text); if (!parts.length) { closeModal(); toast('Write or paste a script first', 'err'); return false; }
  const quota = await usageLeft(); if (quota && quota.left != null) { if (quota.left < 5) { closeModal(); toast(`You've used today's ${Math.round(quota.limit / 60)} free minutes. Come back tomorrow.`, 'err'); return false; }
    const total = pv.scenes.length ? pv.scenes[pv.scenes.length - 1].end : 0; if (total > quota.left) { let keep = pv.scenes.findIndex(sh => sh.end > quota.left); keep = Math.max(1, keep); pv.scenes.splice(keep); pv.plan.scenes.splice(keep); parts.splice(keep); toast(`Trimmed to ${fmtT(quota.left)} to fit your free minutes left today.`, 'err'); } }
  const proj = newProject(o.name || punchTitle(parts[0], 5).toLowerCase().replace(/^\w/, m => m.toUpperCase()) || 'New video');
  proj.aspect = o.aspect; proj.palette = o.palette; proj.music.genre = o.music; proj.music.on = o.music !== 'none'; proj.captions.style = o.capStyle; proj.captions.pos = o.capPos; proj.voice.engine = o.voice;
  P = proj; const v = P.tracks.video;
  P.sentences = pv.segments.map(g => g.text); P.vo = null; delete VOICEBUF.__vo; P.topic = pv.plan.topic; P.lang = pv.lang; P.plannedBy = pv.plan.by; if (pv.plan.cast) P.cast = pv.plan.cast; if (pv.speed !== 1) VOICE.rate = Math.min(2, (+($('#rate') || {}).value || 1) * pv.speed); if (pv.dir.music && MUSIC[pv.dir.music]) { P.music.genre = pv.dir.music; P.music.on = true; }
  parts.forEach((t, i) => { const c = makeScene(t, i, o); const sh = pv.scenes[i]; c.dur = Math.max(1.2, sh.end - sh.start); c.words = timeWords(t, c.dur); applyScenePlan(c, pv.plan.scenes[i], sh); v.push(c); });
  // AI art-direction pass (optional, falls back silently)
  if (pv.plan.by === 'device' && aiReady()) {
    setModal('Art-directing scenes…', `${aiLabel()} is directing every scene: props, set, mood, camera and on-screen words.`, .15);
    const plan = await askJSON(`You are the creative director of a top faceless YouTube channel. Direct this video scene by scene so the visuals match the narration EXACTLY.
For each numbered scene return an object with:
- "props": 1-2 emoji characters that depict the exact objects/animals/places named in the line (e.g. a helicopter -> "🚁", money -> "💵", a door -> "🚪"). Never generic stars. Use the most specific emoji that exists.
- "set": background, one of: ${Object.keys(STICK_SETS).join(', ')}, stock:desert, stock:space, stock:ocean, stock:mountains, stock:forest, stock:city, stock:neon
- "mood": one of happy, shock, worried, angry, laugh, smug, think, sad (the narrator's emotion on this line)
- "onText": the single most important word or number for the on-screen card (max 2 words, UPPERCASE) or ""
- "icons": 2 ids from: ${ICON_KEYS.join(',')}
- "stock": 1 of: ${STOCK_KEYS.join(',')}
- "asset": best motion graphic id or "" from: ${ASSETS.filter(a => a.cat !== 'FX & transitions').map(a => a.id).join(',')}${o.mix ? `
- "style": 1 of: ${STYLE_LIST.map(s => s.id).join(',')}. Vary styles for retention: stickman for comedy/reactions, flat for explaining, kinetic for punchy statements, minimal for facts about people/brands, doodle for concepts, city3d/clay for big hype moments, data3d for numbers, stockimg/stockvid for places and history.` : ''}
Return ONLY a JSON array, one object per scene, in order.

` + parts.map((t, i) => `${i + 1}. ${t}`).join('\n'), 'complex');
    if (Array.isArray(plan)) plan.forEach((p, i) => { const c = v[i]; if (!c || !p) return; if (Array.isArray(p.props)) { const ok = p.props.filter(x => typeof x === 'string' && EMOJI_RE.test(x)).map(x => x.trim()).slice(0, 2); if (ok.length) c.props = ok; } if (typeof p.set === 'string' && (STICK_SETS[p.set] || /^stock:/.test(p.set))) c.set = p.set; if (typeof p.mood === 'string' && /^(happy|shock|worried|angry|laugh|smug|think|sad)$/.test(p.mood)) c.mood = p.mood; if (typeof p.onText === 'string') c.onText = p.onText.slice(0, 18);
      if (Array.isArray(p.icons)) { const ok = p.icons.filter(k => ICONS[k]); if (ok.length) c.icons = [...ok, ...c.icons].slice(0, 2); } if (STOCK_SCENES[p.stock]) c.stock = p.stock; if (p.onText) c.kw = String(p.onText).slice(0, 18); if (p.asset && ASSET_BY_ID[p.asset]) c.aiAsset = p.asset; if (o.mix && STYLE_BY_ID[p.style]) c.style = p.style; });
  }
  reflow();
  // titles
  if (o.titLayer !== 'off') v.forEach((c, i) => { if (['stickman', 'doodle', 'kinetic', 'minimal', 'city3d', 'clay'].includes(c.style)) return; const strong = i === 0 || /\d/.test(c.text) || c.aiTitle || i % 3 === 0; if (!strong) return; const text = c.aiTitle !== undefined ? c.aiTitle : punchTitle(c.text, i === 0 ? 4 : 3); if (!text) return;
    attach(P.tracks.titles, c, { id: uid(), dur: Math.min(3.2, c.dur - .3), maxDur: 3.2, text, style: o.titStyle, layer: o.titLayer, pos: ['doodle', 'sketch', 'stickman', 'flat', 'clay', 'motion'].includes(c.style) ? 'top' : 'center', size: 1 }, .2); });
  // motion graphics
  if (o.assets) v.forEach((c, i) => { if (i === v.length - 1 && o.cta) return; const a = c.aiAsset ? ASSET_BY_ID[c.aiAsset] : suggestAssets(c.text, 1)[0]; if (!a || i % 2) return; attach(P.tracks.overlays, c, { id: uid(), assetId: a.id, dur: Math.min(a.dur, c.dur - .6), maxDur: a.dur, o: assetDefaultsFor(a, c.text) }, Math.min(.6, c.dur * .2)); });
  if (o.cta) { const c = v[v.length - 1]; attach(P.tracks.overlays, c, { id: uid(), assetId: 'subscribe', dur: Math.min(4, c.dur), maxDur: 4, o: {} }, Math.max(0, c.dur - 4.2)); }
  // voice
  if (o.voice === 'neural') { const ok = await prepareNeuralVoice(); if (!ok) { P.voice.engine = 'browser'; toast('Studio voice could not load (' + (VOICE.lastErr || 'unknown') + '), switched to browser voice', 'err'); } }
  const xpS = v.filter(c => c.style === 'explainer'); if (xpS.length) { planExplainer(xpS); xpLoadWorld(); }
  const stockScenes = v.filter(c => c.style === 'stockimg' || c.style === 'stockvid' || (c.style === 'explainer' && c.xk === 'photo')); if (stockScenes.length && /^https?:/.test(location.protocol)) { setModal('Finding footage…', `Searching free stock libraries for ${stockScenes.length} scene${stockScenes.length > 1 ? 's' : ''}.`, .5); try { const n = await fetchStockForProject(stockScenes, p => setModal(null, `Finding footage… ${Math.round(p * 100)}%`, .5 + p * .3)); if (!n) toast('No stock footage found (add free stock keys on the server). Using drawn scenes instead.', 'err'); } catch (_) {} }
  if (o.cine && /^https?:/.test(location.protocol)) { setModal('Painting AI pictures…', 'Making cinematic pictures for your opening scenes.', .82); try { const k = await cineAI(v, o.aspect, p => setModal(null, `Painting AI pictures… ${Math.round(p * 100)}%`, .82 + p * .1)); if (!k) toast('AI pictures are busy right now, so stock photos open the video instead.', 'err'); } catch (_) {} }
  try { await Promise.all([preloadFluent(v.flatMap(c => c.props || []), 5000), preloadKits(v, 12000)]); } catch (_) {}
  retimeAttached(); HIST.u = []; saveLocal(); closeModal(); usageRecord(projDur()); return true;
}
async function prepareNeuralVoice() {
  try {
    setModal('Loading studio voice…', 'Downloading the free Kokoro voice model (about 90 MB, once). This needs internet access from the page.', .02);
    await loadKokoro(p => { if (p && p.progress) setModal(null, `Downloading ${p.file || 'model'}… ${Math.round(p.progress)}%`, p.progress / 100 * .5); });
    try { if (await recordSentenceVoice((i, n) => setModal('Recording voiceover…', `Sentence ${i + 1} of ${n}`, .5 + i / n * .5))) return true; } catch (e) { console.warn('sentence voice failed, using per-scene voice', e); }
    P.vo = null; delete VOICEBUF.__vo;
    const v = P.tracks.video.filter(c => c.text && c.kind !== 'media');
    for (let i = 0; i < v.length; i++) { const c = v[i]; setModal('Recording voiceover…', `Scene ${i + 1} of ${v.length}`, .5 + i / v.length * .5); const buf = await kokoroBuffer(c.text); VOICEBUF[c.id] = buf; c.vbuf = true; c.vlead = .15;
      const segs = speechSegments(buf, { minSilence: .25 }).segs; const s0 = segs.length ? segs[0].s : 0, s1 = segs.length ? segs[segs.length - 1].e : buf.duration;
      c.dur = Math.max(1.6, buf.duration + .45); c.words = timeWords(c.text, s1 - s0 + .1, 0).map(w => ({ ...w, s: w.s + s0 + c.vlead, e: w.e + s0 + c.vlead })); }
    reflow(); retimeAttached(); return true;
  } catch (e) { console.warn(e); VOICE.lastErr = String((e && e.message) || e).slice(0, 160); closeModal(); return false; }
}
/* measure real browser / Claude voice timing per scene (plays aloud) */
async function measureVoice(onStep) {
  const v = P.tracks.video.filter(c => c.text && c.kind !== 'media'); const eng = P.voice.engine; if (eng !== 'browser' && eng !== 'claude') { toast('Pick Browser or Claude voice to measure', 'err'); return; }
  MEASURE.on = true;
  for (let i = 0; i < v.length && MEASURE.on; i++) { const c = v[i]; onStep && onStep(i, v.length, c);
    if (eng === 'browser') { const r = await speakBrowser(c.text).catch(() => null); if (!r) continue; c.dur = Math.max(1.6, r.dur + .4); c.words = r.words ? r.words.map(w => ({ ...w, s: w.s + .05, e: w.e + .05 })) : timeWords(c.text, c.dur); }
    else { const t0 = performance.now(); try { await VOICE.claude.speak(c.text, { voice: VOICE.cVoice, rate: VOICE.rate }); } catch (e) { break; } const d = (performance.now() - t0) / 1000; c.dur = Math.max(1.6, d + .4); c.words = timeWords(c.text, c.dur, .1); }
  }
  MEASURE.on = false; reflow(); retimeAttached(); saveLocal();
}
const MEASURE = { on: false };
