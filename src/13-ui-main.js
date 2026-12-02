/* ============ UI: router, modal, home, create ============ */
function setModal(title, text, frac, cancel) { const m = $('#modal'); m.classList.add('on'); if (title != null) $('#mTitle').textContent = title; if (text != null) $('#mText').textContent = text; if (frac != null) $('#mBar').style.width = Math.round(clamp(frac) * 100) + '%'; $('#mOk').hidden = true; $('#mCancel').hidden = !cancel; $('#mCancel').onclick = cancel || null; }
function closeModal() { $('#modal').classList.remove('on'); }
let VIEW = 'home';
function route() {
  let v = (location.hash || '#home').slice(1); if (!$('#v-' + v)) v = 'home'; if (VIEW === 'editor' && v !== 'editor' && PLAY.on) pause(); VIEW = v;
  $$('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + v)); $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  if (v === 'editor') { PLAY.onFrame = edFrame; refreshEditor(); } else if (v === 'create') { PLAY.onFrame = cvFrame; cvFrame(PLAY.t); } else PLAY.onFrame = null;
  if (v === 'library') renderLibrary(); if (v === 'thumbs') thInit(); if (v === 'tools') toolsInit();
  HERO.on = v === 'home'; if (HERO.on) heroLoop(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
function sizeCanvas(cv, scale = 1) { const [w, h] = ASPECTS[P.aspect]; const W = Math.round(w * scale), H = Math.round(h * scale); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } return [W, H]; }
/* ---------- HOME ---------- */
const HERO = { on: false, raf: 0, t0: performance.now() };
const HERO_LINES = [['stickman', 'Wait, what? The door was locked the whole time!', 'LOCKED'], ['kinetic', 'Boost your channel with kinetic typography that hits every beat.', 'BOOST'], ['city3d', 'Pre-orders passed one billion dollars on day one.', '$1B'], ['minimal', 'Not just a creator. A whole media business.', 'CREATOR'], ['doodle', 'An idea is a seed. Write it down before it disappears.', 'IDEAS FIRST'], ['depth25', 'Grow your channel one great video at a time.', 'GROW'], ['clay', 'Meet the team behind every viral video.', 'THE TEAM'], ['stockvid', 'The city never sleeps, and neither do the algorithms.', 'NEVER SLEEPS'], ['motion', 'Hit subscribe for weekly breakdowns.', 'WEEKLY'], ['space', 'Explore the universe of possible stories.', 'EXPLORE'], ['flat', 'How do you explain a complex topic simply?', 'SIMPLE'], ['iso', 'Build a business that runs while you sleep.', 'BUILD IT']];
const heroClips = HERO_LINES.map(([style, text, title], i) => ({ dur: 3.4, id: 'hero' + i, kind: 'scene', style, text, icons: pickIcons(text, 2), kw: keywords(text, 1)[0] || '', pose: poseFor(text), stock: pickStock(text), seed: 100 + i * 37, cam: CAMS[i % CAMS.length], palette: i % 2 ? 'Midnight' : 'Creator Pop', title, words: timeWords(text, 3.4) }));
function heroLoop() {
  cancelAnimationFrame(HERO.raf); const cv = $('#heroCanvas'), ctx = cv.getContext('2d');
  const tick = () => { if (!HERO.on) return; const T = (performance.now() - HERO.t0) / 1000; const i = Math.floor(T / 3.4) % heroClips.length, c = heroClips[i], lt = T % 3.4;
    const p = PALETTES[c.palette]; renderClip(ctx, 1280, 720, c, lt, () => drawTitle(ctx, 1280, 720, { text: ['stickman', 'kinetic', 'city3d', 'minimal', 'doodle'].includes(c.style) ? '' : c.title, style: ['impact', 'kinetic', 'gradient', 'outline', 'extrude', 'neon', 'marker', 'glitch'][i % 8], layer: 'behind', dur: 3.4, pos: c.style === 'doodle' || c.style === 'flat' ? 'top' : 'center' }, lt, p));
    if (c.style !== 'kinetic') drawCaptions(ctx, 1280, 720, c.words, lt, { style: c.style === 'doodle' ? 'green' : 'amber', pos: 'bottom' }, p);
    $('#heroTc').textContent = STYLE_BY_ID[c.style].name + ' · ' + fmtT(lt); $$('#heroStyles .chip').forEach((x, k) => x.style.background = k === i ? 'var(--ac)' : '');
    HERO.raf = requestAnimationFrame(tick); };
  tick();
}
const THUMB_CACHE = {};
function styleThumb(id, cb) {
  if (THUMB_CACHE[id]) return cb(THUMB_CACHE[id]);
  const c = makeCanvas(384, 216), x = c.getContext('2d'); const text = { doodle: 'A great idea starts with one question', sketch: 'The ancient city was built by hand', stickman: 'Wait, what? Never open that door!', kinetic: 'Boost your business with motion', minimal: 'Not just a creator', city3d: 'Pre-orders passed one billion dollars', flat: 'How the money actually flows', depth25: 'Grow your savings step by step', motion: 'Subscribe for more', lowpoly: 'Adventure in the mountains', clay: 'Meet the team', iso: 'The startup city', space: 'Explore the universe', product: 'The new phone launch', abstract: 'The future of technology', data3d: 'Views grew from 2 to 9 million', stockimg: 'A journey through the mountains', stockvid: 'The city at night' }[id] || 'Story';
  const sc = { id: 'th' + id, kind: 'scene', style: id, text, icons: pickIcons(text, 2), kw: keywords(text, 1)[0], pose: poseFor(text), stock: pickStock(text), seed: hash(id) % 1000, cam: 'orbit', dur: 4, palette: ['flat', 'clay', 'doodle', 'motion'].includes(id) ? 'Creator Pop' : 'Midnight' };
  sc.words = timeWords(text, 4); try { renderClip(x, 384, 216, sc, id === 'doodle' ? 2.4 : id === 'kinetic' ? 1.4 : 3.2, null); } catch (e) { console.warn(e); } THUMB_CACHE[id] = c; cb(c);
}
const PROBLEMS = [
  ['Editing eats the week', 'Creator comment studies put editing and production as the top blocker, ahead of monetization and ideas.', 'Script to video builds the whole cut for you; the Auto editor cuts raw footage to your voiceover in one click.'],
  ['Viewers leave in the first seconds', 'Retention in the opening is what the algorithm reads first.', 'Hook checker scores your first line; every video opens with a title slam and a camera move instead of a slow intro.'],
  ['Thumbnails unreadable on phones', 'Busy thumbnails with many words fail at mobile size.', 'Thumbnail studio shows your design at real phone sizes and scores headline length, contrast and text size.'],
  ['Drop-off in the middle', 'Static shots and long scenes lose attention.', 'Pacing check flags long scenes and adds punch-in zooms, B-roll graphics and transitions automatically.'],
  ['People watch on mute', 'Captions keep silent viewers watching.', 'Word-by-word captions are generated from your voiceover timing in six trend styles, and export as .srt.'],
  ['Music drowns the voice', 'Uneven levels make viewers reach for the volume.', 'Loudness leveller evens your clips; music ducks automatically under every spoken line.'],
  ['Repurposing to Shorts', 'Re-cutting horizontal videos for vertical takes hours.', 'Auto-reframe rebuilds the project in 9:16 with Shorts safe-zone guides so captions avoid the UI.'],
  ['Titles, tags and chapters', 'Packaging is often rushed at upload time.', 'Creator tools write titles with a CTR checklist, descriptions, tags, and chapters taken from your timeline.'],
  ['No budget for stock or voice', 'Paid stock and voice subscriptions add up.', 'Every scene, asset and music bed is generated on your device; voices use free browser and open-source engines.'],
];
function homeInit() {
  $('#heroStyles').innerHTML = HERO_LINES.map(h => `<span class="chip">${esc(STYLE_BY_ID[h[0]].name)}</span>`).join('');
  $('#probGrid').innerHTML = PROBLEMS.map(p => `<div class="card prob"><h3>${esc(p[0])}</h3><div class="small mut">${esc(p[1])}</div><div class="fix"><b>Fix in Cutline:</b> ${esc(p[2])}</div></div>`).join('');
  $('#homeGal').innerHTML = STYLE_LIST.map(s => `<div class="card" data-s="${s.id}" tabindex="0"><canvas width="384" height="216"></canvas><div class="cap"><b>${esc(s.name)}</b><span class="small mut">${s.group} · ${esc(s.desc)}</span></div></div>`).join('');
  const cards = $$('#homeGal .card'); let k = 0; const next = () => { if (k >= cards.length) return; const el = cards[k++]; styleThumb(el.dataset.s, c => { el.querySelector('canvas').getContext('2d').drawImage(c, 0, 0); setTimeout(next, 30); }); }; next();
  cards.forEach(el => { const go = () => { CR.style = el.dataset.s; renderStyleGrid(); location.hash = '#create'; }; el.onclick = go; el.onkeydown = e => { if (e.key === 'Enter') go(); }; });
}
/* ---------- CREATE ---------- */
const CR = { style: 'stickman', aspect: '16:9' };
function fillSelect(sel, obj, val) { sel.innerHTML = Object.entries(obj).map(([k, v]) => `<option value="${k}">${esc(typeof v === 'string' ? v : v.name)}</option>`).join(''); if (val) sel.value = val; }
function renderStyleGrid() {
  const g = $('#styleGrid'); const groups = ['2D', '3D', 'Stock'];
  g.innerHTML = groups.map(gr => `<div class="grp">${gr === 'Stock' ? 'Stock images & video' : gr + ' animation'}</div><div class="stylegrid">${STYLE_LIST.filter(s => s.group === gr).map(s => `<button class="sty ${s.id === CR.style ? 'on' : ''}" data-s="${s.id}" title="${esc(s.desc)}"><canvas width="384" height="216"></canvas><span>${esc(s.name)}</span></button>`).join('')}</div>`).join('');
  const btns = $$('.sty', g); let k = 0; const next = () => { if (k >= btns.length) return; const b = btns[k++]; styleThumb(b.dataset.s, c => { b.querySelector('canvas').getContext('2d').drawImage(c, 0, 0); setTimeout(next, 20); }); }; next();
  btns.forEach(b => b.onclick = () => { CR.style = b.dataset.s; btns.forEach(x => x.classList.toggle('on', x === b)); if (P.tracks.video.length && confirmLike()) { snapshot(); P.tracks.video.forEach(c => { if (c.kind !== 'media') c.style = CR.style; }); renderBoard(); cvFrame(PLAY.t); } });
}
function confirmLike() { return !$('#mixStyles').checked; }
function scriptStats() { const s = $('#script').value; const n = (s.match(/\S+/g) || []).length; $('#scriptStats').textContent = `${n} words · ${splitScript(s).length} scenes`; $('#scriptDur').textContent = '~' + fmtTS(splitScript(s).reduce((a, t) => a + estDur(t, +$('#rate').value, +$('#paceSel').value), 0)) + ' video'; }
function voiceOptions() {
  const eng = $('#voiceEng').value, sel = $('#voiceSel'); let note = '';
  if (eng === 'browser') { const vs = browserVoices(); sel.innerHTML = vs.length ? vs.map((v, i) => `<option value="${i}">${esc(v.name)} (${esc(v.lang)})</option>`).join('') : '<option>System default</option>'; note = 'Plays in preview with exact word-synced captions. Browsers cannot record their own speech, so for exported files use the Studio neural voice or add your own voiceover in the editor.'; }
  else if (eng === 'neural') { sel.innerHTML = [['af_heart', 'Heart (US, warm female)'], ['af_bella', 'Bella (US female)'], ['af_nicole', 'Nicole (US, soft)'], ['am_michael', 'Michael (US male)'], ['am_fenrir', 'Fenrir (US, deep male)'], ['bf_emma', 'Emma (UK female)'], ['bm_george', 'George (UK male)']].map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); note = 'Open-source Kokoro voice running on your device: natural sound and included in exports. First use downloads the model (~90 MB) — works when the page can reach the internet (the standalone file does).'; }
  else if (eng === 'claude') { sel.innerHTML = ['buttery', 'airy', 'glassy', 'rounded'].map(v => `<option value="${v}">${v[0].toUpperCase() + v.slice(1)}</option>`).join(''); note = CL.tts ? 'Claude voice for previews inside Claude. Exports need the neural voice or your own audio.' : 'Claude voice is only available when this page is opened inside Claude.'; }
  else { sel.innerHTML = '<option>—</option>'; note = 'Music, captions and titles only.'; }
  $('#voiceNote').textContent = note; applyVoiceSel();
}
function applyVoiceSel() { const eng = $('#voiceEng').value, v = $('#voiceSel').value; VOICE.rate = +$('#rate').value; if (eng === 'browser') VOICE.browserVoice = browserVoices()[+v] || null; if (eng === 'neural') VOICE.kVoice = v; if (eng === 'claude') VOICE.cVoice = v; }
function createInit() {
  $('#script').value = (() => { try { return localStorage.getItem('s2v_script') || SAMPLE_SCRIPT; } catch (e) { return SAMPLE_SCRIPT; } })();
  fillSelect($('#palSel'), Object.fromEntries(Object.keys(PALETTES).map(k => [k, k])));
  $('#camSel').innerHTML += Object.entries(CAMERA_MOVES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  fillSelect($('#capSel'), CAPTION_STYLES); fillSelect($('#titSel'), TITLE_STYLES, 'impact'); fillSelect($('#musSel'), { ...Object.fromEntries(Object.entries(MUSIC).map(([k, v]) => [k, v.name])), none: 'No music' });
  renderStyleGrid(); voiceOptions(); scriptStats();
  try { speechSynthesis.onvoiceschanged = () => { if ($('#voiceEng').value === 'browser') voiceOptions(); }; } catch (e) { }
  $('#script').oninput = () => { scriptStats(); try { localStorage.setItem('s2v_script', $('#script').value); } catch (e) { } };
  $('#btnSample').onclick = () => { $('#script').value = SAMPLE_SCRIPT; scriptStats(); };
  $$('#aspSeg button').forEach(b => b.onclick = () => { $$('#aspSeg button').forEach(x => x.classList.toggle('on', x === b)); CR.aspect = b.dataset.a; if (P.tracks.video.length) { P.aspect = CR.aspect; cvFrame(PLAY.t); renderBoard(); } });
  $('#voiceEng').onchange = voiceOptions; $('#voiceSel').onchange = applyVoiceSel; $('#rate').oninput = () => { $('#rateV').textContent = (+$('#rate').value).toFixed(2) + '×'; applyVoiceSel(); scriptStats(); };
  $('#paceSel').onchange = scriptStats;
  $('#btnTestVoice').onclick = async () => { applyVoiceSel(); const eng = $('#voiceEng').value; const line = 'Here is how your voiceover will sound in the video.';
    if (eng === 'browser') speakBrowser(line).catch(() => toast('No speech voice in this browser', 'err'));
    else if (eng === 'claude') { if (!CL.tts) return toast('Claude voice is not available here', 'err'); CL.tts.speak(line, { voice: VOICE.cVoice, rate: VOICE.rate }).catch(e => toast('Voice: ' + (e.code || 'failed'), 'err')); }
    else if (eng === 'neural') { try { setModal('Loading studio voice…', 'One-time model download (~90 MB).', .05); await loadKokoro(p => p && p.progress && setModal(null, `Downloading… ${Math.round(p.progress)}%`, p.progress / 100)); closeModal(); const b = await kokoroBuffer(line); const s = audioCtx().createBufferSource(); s.buffer = b; s.connect(AU.voiceBus); s.start(); } catch (e) { closeModal(); toast('Neural voice could not load here (the page needs internet access). Use the standalone file, or another voice.', 'err'); } } };
  $('#btnWrite').onclick = async () => { const topic = $('#topic').value.trim(); if (!topic) return toast('Type a topic first', 'err'); $('#btnWrite').disabled = true; $('#btnWrite').textContent = 'Writing…';
    const ai = await ask(`Write a YouTube video voiceover script about: ${topic}.\nRules: strong hook in the first line with stakes or a question (no "welcome back"), 6-10 short paragraphs separated by blank lines, each 1-3 sentences, conversational, concrete numbers where true, clear payoff, end with a one-line subscribe call. Plain text only, no headings, no stage directions.`, 'complex');
    $('#script').value = (ai || localScript(topic)).trim(); scriptStats(); $('#btnWrite').disabled = false; $('#btnWrite').textContent = 'Write script'; toast(ai ? 'Script written by AI' : 'Script drafted from template — edit it to taste', 'ok'); };
  $('#btnGen').onclick = generate;
  $('#cvPlay').onclick = () => { if (PLAY.on) { pause(); $('#cvPlay').textContent = 'Play'; } else { PLAY.onFrame = cvFrame; play(); $('#cvPlay').textContent = 'Pause'; } };
  $('#cvSeek').oninput = e => seek(+e.target.value * projDur());
  $('#cvOpen').onclick = () => { if (!P.tracks.video.length) return toast('Generate a video first', 'err'); location.hash = '#editor'; };
}
async function generate() {
  if (PLAY.on) pause(); applyVoiceSel(); const btn = $('#btnGen'); btn.disabled = true; btn.textContent = 'Generating…';
  setModal('Building your video…', 'Splitting the script into scenes and choosing visuals.', .08);
  const ok = await buildFromScript({ script: $('#script').value, aspect: CR.aspect, style: CR.style, mix: $('#mixStyles').checked, palette: $('#palSel').value, cam: $('#camSel').value, voice: $('#voiceEng').value, rate: +$('#rate').value, pace: +$('#paceSel').value,
    capStyle: $('#capSel').value, capPos: $('#capPos').value, titStyle: $('#titSel').value, titLayer: $('#titLayer').value, music: $('#musSel').value, assets: $('#autoAssets').checked, sfx: $('#autoSfx').checked, cta: $('#autoCta').checked });
  closeModal(); btn.disabled = false; btn.textContent = 'Regenerate video'; if (!ok) return;
  PLAY.t = 0; renderBoard(); cvFrame(0); toast(`Built ${P.tracks.video.length} scenes · ${fmtTS(projDur())}`, 'ok');
}
function cvFrame(t) { const cv = $('#cvPrev'); const [W, H] = sizeCanvas(cv, P.aspect === '16:9' ? 1 : .8); composeFrame(cv.getContext('2d'), W, H, t); $('#cvTc').textContent = fmtT(t) + ' / ' + fmtT(projDur()); $('#cvSeek').value = t / projDur(); if (!PLAY.on) $('#cvPlay').textContent = 'Play'; }
function renderBoard() {
  const b = $('#board'), v = P.tracks.video; $('#scnCount').textContent = v.length + ' scenes · ' + fmtTS(projDur());
  if (!v.length) { b.innerHTML = '<div class="empty">Generate to see your scenes here.</div>'; return; }
  const [aw, ah] = ASPECTS[P.aspect]; const tw = 320, th = Math.round(tw * ah / aw);
  b.innerHTML = v.map((c, i) => `<div class="card scn" data-id="${c.id}"><canvas width="${tw}" height="${th}"></canvas><div class="b"><div class="row"><span class="n">SCENE ${i + 1} · ${fmtT(c.start)} · ${c.dur.toFixed(1)}s</span></div>
    ${c.kind === 'media' ? '<div class="small mut">Media clip</div>' : `<textarea data-k="text">${esc(c.text)}</textarea><div class="row" style="margin-top:6px"><select data-k="style" style="min-height:32px;font-size:12.5px;padding:4px 6px">${STYLE_LIST.map(s => `<option value="${s.id}" ${s.id === c.style ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select><button class="btn sm" data-a="shuffle" title="New props & camera">Shuffle</button></div>`}</div></div>`).join('');
  $$('.scn', b).forEach((el, i) => { const c = v[i]; const draw = () => { try { renderClip(el.querySelector('canvas').getContext('2d'), tw, th, c, c.dur * .6, null); } catch (e) { } }; setTimeout(draw, i * 40);
    el.querySelector('canvas').onclick = () => seek(c.start + .01);
    const ta = el.querySelector('textarea'); if (ta) ta.onchange = () => { snapshot(); c.text = ta.value; c.icons = pickIcons(c.text, 2); c.kw = keywords(c.text, 1)[0] || ''; c.pose = poseFor(c.text); c.stock = pickStock(c.text); c.dur = estDur(c.text, VOICE.rate); c.words = timeWords(c.text, c.dur); if (c.vbuf) { delete VOICEBUF[c.id]; c.vbuf = false; } reflow(); retimeAttached(); renderBoard(); cvFrame(PLAY.t); };
    const sel = el.querySelector('select'); if (sel) sel.onchange = () => { snapshot(); c.style = sel.value; draw(); cvFrame(PLAY.t); };
    const sh = el.querySelector('[data-a=shuffle]'); if (sh) sh.onclick = () => { snapshot(); c.seed = Math.floor(Math.random() * 99999); const all = pickIcons(c.text, 5); c.icons = [all[Math.floor(Math.random() * all.length)], all[Math.floor(Math.random() * all.length)]]; c.cam = CAMS[Math.floor(Math.random() * CAMS.length)]; c.stock = STOCK_KEYS[Math.floor(Math.random() * STOCK_KEYS.length)]; draw(); cvFrame(PLAY.t); }; });
}
