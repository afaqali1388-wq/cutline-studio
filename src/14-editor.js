/* ============ EDITOR: preview, timeline, inspector, panels ============ */
const ED = { zoom: 70, tab: 'media', drag: null, libCat: 'All' };
const TRACKS = [['video', 'Scenes'], ['titles', 'Titles'], ['overlays', 'Graphics'], ['audio', 'Audio']];
function allClips() { return [...P.tracks.video.map(c => ['video', c]), ...P.tracks.titles.map(c => ['titles', c]), ...P.tracks.overlays.map(c => ['overlays', c]), ...P.tracks.audio.map(c => ['audio', c])]; }
function findClip(id) { for (const [k, c] of allClips()) if (c.id === id) return [k, c]; return [null, null]; }
function refreshAll() { if (VIEW === 'editor') refreshEditor(); if (VIEW === 'create') { renderBoard(); cvFrame(PLAY.t); } }
function refreshEditor() { $('#tAspect').value = P.aspect; $('#tName').value = P.name; renderTimeline(); renderInspector(); renderLeft(); edFrame(PLAY.t); }
function edFrame(t) {
  const cv = $('#edCanvas'); const [W, H] = sizeCanvas(cv, P.aspect === '16:9' ? 1 : .85); composeFrame(cv.getContext('2d'), W, H, t, { safe: $('#tSafe').checked });
  $('#pTime').textContent = fmtT(t) + ' / ' + fmtT(projDur()); $('#pPlay').textContent = PLAY.on ? 'Pause' : 'Play';
  const ph = $('#tlPh'); if (ph) { const x = 80 + t * ED.zoom; ph.style.left = x + 'px'; const body = $('#tlBody'); if (PLAY.on && (x > body.scrollLeft + body.clientWidth - 40 || x < body.scrollLeft)) body.scrollLeft = x - 120; }
}
/* ---------- timeline ---------- */
const X0 = 80;
function sceneLabel(c) { if (c.style === 'mock') return 'Mockup · ' + esc((MK_ITEMS[c.mk && c.mk.kind] || ['3D'])[0]); if (c.style === 'viz') return 'Visualizer · ' + esc(String((c.vz && c.vz.title) || '').slice(0, 40)); if (c.style === 'tpl') return 'Template · ' + esc(String((c.tdata && (c.tdata.t1 || c.tdata.t3 || c.tdata.num)) || (TPL_BY_ID[c.tpl] || {}).name || '').slice(0, 40)); return esc(STYLE_BY_ID[c.style]?.name.split(' ')[0] || '') + ' · ' + esc((c.text || '').slice(0, 40)); }
function renderTimeline() {
  const dur = projDur() + 8, z = ED.zoom, w = X0 + dur * z; const tin = $('#tlIn'); tin.style.width = w + 'px';
  const step = z > 120 ? 1 : z > 50 ? 2 : z > 25 ? 5 : 10; let ruler = ''; for (let s = 0; s <= dur; s += step) ruler += `<i style="left:${X0 + s * z}px"></i><span style="left:${X0 + s * z}px">${fmtTS(s)}</span>`;
  const label = (k, c) => k === 'video' ? (c.kind === 'media' ? '▶ ' + esc((MEDIA[c.mediaId] || {}).name || 'clip') : sceneLabel(c)) : k === 'titles' ? 'T · ' + esc(c.text) : k === 'overlays' ? esc(ASSET_BY_ID[c.assetId]?.name || c.assetId) : (c.kind === 'sfx' ? 'SFX · ' + esc(SFX[c.sfx]) : (c.kind === 'vo' ? 'Voice · ' : 'Music · ') + esc((MEDIA[c.mediaId] || {}).name || ''));
  tin.innerHTML = `<div class="ruler" id="tlRuler">${ruler}</div>` + TRACKS.map(([k, n]) => `<div class="track" data-k="${k}"><span class="lab">${n}</span>${P.tracks[k].map(c => `<div class="clip ${k[0]} ${c.kind === 'media' ? 'media' : ''} ${c.kind === 'sfx' ? 'sfx' : ''} ${SEL === c.id ? 'sel' : ''}" data-id="${c.id}" style="left:${X0 + c.start * z}px;width:${Math.max(6, c.dur * z)}px">${k === 'audio' && c.mediaId ? '<canvas class="wf"></canvas>' : ''}<span style="position:relative">${label(k, c)}</span><div class="h l"></div><div class="h r"></div></div>`).join('')}</div>`).join('') + `<div class="ph" id="tlPh"></div>`;
  $$('.clip.a canvas.wf', tin).forEach(cv => { const c = findClip(cv.parentNode.dataset.id)[1], m = MEDIA[c.mediaId]; if (!m || !m.peaks) return; cv.width = cv.parentNode.clientWidth; cv.height = 34; const x = cv.getContext('2d'); x.fillStyle = '#fff'; const n = m.peaks.length, md = m.dur; for (let px = 0; px < cv.width; px++) { const tt = (c.in || 0) + px / cv.width * c.dur; const v = m.peaks[Math.floor(tt / md * n)] || 0; x.fillRect(px, 17 - v * 15, 1, v * 30); } });
  $('#tlInfo').textContent = `${P.tracks.video.length} scenes · ${fmtT(projDur())}`;
  $('#tlRuler').onpointerdown = e => { const r = $('#tlRuler').getBoundingClientRect(); const mv = ev => seek(Math.max(0, (ev.clientX - r.left - X0) / ED.zoom)); mv(e); const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); };
  $$('.clip', tin).forEach(el => el.onpointerdown = clipDown); edFrame(PLAY.t);
}
function snapPts(exceptId) { const pts = [0, PLAY.t]; allClips().forEach(([k, c]) => { if (c.id !== exceptId) pts.push(c.start, c.start + c.dur); }); return pts; }
function snapT(t, id) { if (!$('#tlSnap').checked) return t; const th = 8 / ED.zoom; let best = t, bd = th; snapPts(id).forEach(p => { const d = Math.abs(p - t); if (d < bd) { bd = d; best = p; } }); return best; }
function clipDown(e) {
  e.preventDefault(); const el = e.currentTarget, id = el.dataset.id; const [k, c] = findClip(id); if (!c) return; SEL = id; $$('.clip').forEach(x => x.classList.toggle('sel', x === el)); renderInspector();
  const mode = e.target.classList.contains('l') ? 'l' : e.target.classList.contains('r') ? 'r' : 'm'; const x0 = e.clientX, s0 = c.start, d0 = c.dur, in0 = c.in || c.mediaIn || 0; let moved = false;
  const mv = ev => { const dt = (ev.clientX - x0) / ED.zoom; if (Math.abs(ev.clientX - x0) > 3 && !moved) { moved = true; snapshot(); } if (!moved) return;
    if (mode === 'm') { c.start = Math.max(0, snapT(s0 + dt, id)); if (k !== 'video') { const e2 = snapT(c.start + c.dur, id); if (e2 !== c.start + c.dur) c.start = e2 - c.dur; } }
    else if (mode === 'r') { c.dur = Math.max(.3, snapT(s0 + d0 + dt, id) - c.start); const m = MEDIA[c.mediaId]; if (m && m.dur && (m.type !== 'image')) c.dur = Math.min(c.dur, (m.dur - (c.in || c.mediaIn || 0)) / (c.speed || 1)); }
    else { const ns = Math.min(s0 + d0 - .3, Math.max(0, snapT(s0 + dt, id))); const delta = ns - s0; if (c.mediaId && (in0 + delta) < 0) return; c.start = ns; c.dur = d0 - delta; if (k === 'audio') c.in = in0 + delta; if (c.kind === 'media') c.mediaIn = in0 + delta * (c.speed || 1); }
    el.style.left = X0 + c.start * ED.zoom + 'px'; el.style.width = Math.max(6, c.dur * ED.zoom) + 'px'; };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (!moved) { if (k !== 'audio') seek(Math.max(PLAY.t, c.start) < c.start + c.dur && PLAY.t >= c.start ? PLAY.t : c.start + .01); return; }
    if (k === 'video') { if (mode === 'm') { P.tracks.video.sort((a, b) => (a.start + a.dur / 2) - (b.start + b.dur / 2)); } if (c.words && c.kind !== 'media' && mode !== 'm') c.words = c.vbuf ? c.words : timeWords(c.text, c.dur); reflow(); retimeAttached(); }
    else { delete c.scene; } saveLocal(); renderTimeline(); renderInspector(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
}
function splitAt(t = PLAY.t) {
  let [k, c] = SEL ? findClip(SEL) : [null, null]; if (!c || t <= c.start + .1 || t >= c.start + c.dur - .1) { const cc = clipAt(t)[0]; if (!cc) return; k = 'video'; c = cc; }
  if (t <= c.start + .1 || t >= c.start + c.dur - .1) return toast('Move the playhead inside a clip to split', 'err'); snapshot();
  const lt = t - c.start; const b = JSON.parse(JSON.stringify(c)); b.id = uid(); b.start = t; b.dur = c.dur - lt; c.dur = lt; b.transition = 'cut';
  if (c.words) { b.words = c.words.filter(w => w.s >= lt).map(w => ({ ...w, s: w.s - lt, e: w.e - lt })); c.words = c.words.filter(w => w.s < lt); b.text = b.words.map(w => w.w).join(' ') || b.text; if (c.words.length) c.text = c.words.map(w => w.w).join(' '); }
  if (c.kind === 'media') b.mediaIn = (c.mediaIn || 0) + lt * (c.speed || 1); if (k === 'audio') b.in = (c.in || 0) + lt;
  if (c.vbuf) { VOICEBUF[b.id] = VOICEBUF[c.id]; b.vlead = (c.vlead || .15) - lt; }
  const list = P.tracks[k]; list.splice(list.indexOf(c) + 1, 0, b); if (k === 'video') reflow(); SEL = b.id; saveLocal(); renderTimeline(); renderInspector();
}
function delSel() { if (!SEL) return; const [k, c] = findClip(SEL); if (!c) return; snapshot(); P.tracks[k].splice(P.tracks[k].indexOf(c), 1); if (k === 'video') { P.tracks.titles = P.tracks.titles.filter(x => x.scene !== c.id); P.tracks.overlays = P.tracks.overlays.filter(x => x.scene !== c.id); reflow(); retimeAttached(); } SEL = null; refreshEditor(); }
function dupSel() { if (!SEL) return; const [k, c] = findClip(SEL); if (!c) return; snapshot(); const b = JSON.parse(JSON.stringify(c)); b.id = uid(); delete b.scene; if (c.vbuf) VOICEBUF[b.id] = VOICEBUF[c.id]; const L = P.tracks[k]; L.splice(L.indexOf(c) + 1, 0, b); if (k === 'video') reflow(); else b.start = c.start + c.dur; SEL = b.id; refreshEditor(); }
function insertVideoClip(clip) { snapshot(); const [cur, i] = clipAt(PLAY.t); const v = P.tracks.video; if (!v.length) v.push(clip); else v.splice(i + 1, 0, clip); reflow(); retimeAttached(); SEL = clip.id; PLAY.t = clip.start + .01; refreshEditor(); }
function addAt(k, item) { snapshot(); item.start = item.start ?? PLAY.t; P.tracks[k].push(item); SEL = item.id; refreshEditor(); }
function blankScene(style = 'doodle', text = 'New scene') { return { id: uid(), kind: 'scene', start: 0, dur: 4, text, style, icons: pickIcons(text, 2), kw: keywords(text, 1)[0] || '', pose: poseFor(text), stock: pickStock(text), seed: Math.floor(Math.random() * 99999), cam: 'dollyIn', camInt: 1, transition: 'fade', trDur: .45, words: timeWords(text, 4) }; }
/* ---------- inspector ---------- */
const opt = (obj, val) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === val ? 'selected' : ''}>${esc(typeof v === 'string' ? v : v.name)}</option>`).join('');
const fld = (lab, html) => `<label class="f">${lab}</label>${html}`;
const rng_ = (k, v, a, b, s) => `<input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}">`;
function renderInspector() {
  const el = $('#insp'); const [k, c] = SEL ? findClip(SEL) : [null, null]; let h = '';
  if (!c) {
    h = `<h3 style="font-size:17px">Project</h3>${fld('Colour palette', `<select data-p="palette">${opt(Object.fromEntries(Object.keys(PALETTES).map(x => [x, x])), P.palette)}</select>`)}
    ${fld('Colour grade', `<select data-p="fx.grade">${opt(GRADES, P.fx.grade)}</select>`)}${fld('Vignette', `<input type="range" data-p="fx.vignette" min="0" max=".7" step=".05" value="${P.fx.vignette}">`)}${fld('Film grain', `<input type="range" data-p="fx.grain" min="0" max=".2" step=".01" value="${P.fx.grain}">`)}
    <label class="row small" style="gap:6px;margin-top:10px"><input type="checkbox" data-p="fx.letterbox" ${P.fx.letterbox ? 'checked' : ''}> Cinematic letterbox</label>
    <h4>Music</h4>${fld('Generated bed', `<select data-p="music.genre">${opt({ ...Object.fromEntries(Object.entries(MUSIC).map(([a, b]) => [a, b.name])), none: 'No music' }, P.music.genre)}</select>`)}${fld('Music volume', `<input type="range" data-p="music.vol" min="0" max="1" step=".05" value="${P.music.vol}">`)}
    <label class="row small" style="gap:6px;margin-top:10px"><input type="checkbox" data-p="music.duck" ${P.music.duck ? 'checked' : ''}> Duck music under voice</label>
    <h4>Captions</h4><label class="row small" style="gap:6px"><input type="checkbox" data-p="captions.on" ${P.captions.on ? 'checked' : ''}> Show auto captions</label>${fld('Style', `<select data-p="captions.style">${opt(CAPTION_STYLES, P.captions.style)}</select>`)}${fld('Position', `<select data-p="captions.pos">${opt({ bottom: 'Bottom', middle: 'Middle', top: 'Top' }, P.captions.pos)}</select>`)}
    ${fld('Highlight colour', `<input type="color" data-p="captions.color" value="${P.captions.color || '#FFE14D'}">`)}${fld('Size', `<input type="range" data-p="captions.size" min=".6" max="1.6" step=".05" value="${P.captions.size}">`)}${fld('Words per caption', `<input type="range" data-p="captions.words" min="1" max="6" step="1" value="${P.captions.words}">`)}
    <h4>Voice</h4>${fld('Engine', `<select data-p="voice.engine">${opt({ browser: 'Browser voice', neural: 'Studio neural (Kokoro)', claude: 'Claude voice', none: 'None' }, P.voice.engine)}</select>`)}
    <div class="row" style="margin-top:8px"><button class="btn sm" id="iMeasure">Sync captions to voice</button><button class="btn sm" id="iNeural">Record neural voice</button></div><p class="small mut">Sync plays each line once and stores real word timings, so captions land exactly on the voice.</p>
    <p class="small mut" style="margin-top:14px">Select a clip on the timeline to edit it.</p>`;
  } else if (k === 'video' && c.kind !== 'media') {
    const st = c.style;
    h = `<h3 style="font-size:17px">Scene</h3>${fld('Narration line', `<textarea data-k="text" rows="4">${esc(c.text)}</textarea>`)}${fld('Animation style', `<select data-k="style">${opt(Object.fromEntries(STYLE_LIST.map(s => [s.id, s.group + ' · ' + s.name])), st)}</select>`)}${st === 'explainer' ? `<div class="row" style="gap:6px;margin:6px 0"><button class="btn sm" id="xpNew">New layout</button><span class="small mut">${esc(c.xk || '')}</span></div>` : ''}
    <div class="row" style="gap:8px">${[0, 1].map(i => `<div class="grow">${fld('Prop ' + (i + 1), `<select data-icon="${i}">${opt(Object.fromEntries(ICON_KEYS.map(x => [x, x])), c.icons[i])}</select>`)}</div>`).join('')}</div>
    ${fld('Keyword label', `<input type="text" data-k="kw" value="${esc(c.kw)}">`)}${['stickman', 'flat'].includes(st) ? fld('Character pose', `<select data-k="pose">${opt({ talk: 'Talking', point: 'Pointing', think: 'Thinking', celebrate: 'Celebrating', walk: 'Walking', sad: 'Worried' }, c.pose)}</select>`) : ''}
    ${['stockimg', 'stockvid'].includes(st) ? fld('Stock scene', `<select data-k="stock">${opt(Object.fromEntries(STOCK_KEYS.map(x => [x, STOCK_SCENES[x].name])), c.stock)}</select>`) + (st === 'stockvid' ? fld('Motion loop', `<select data-k="loop">${opt(VIDEO_LOOPS, c.loop || LOOP_FOR[c.stock])}</select>`) : '') + fld('Camera move', `<select data-k="cam">${opt(CAMERA_MOVES, c.cam)}</select>`) + fld('Move strength', rng_('camInt', c.camInt ?? 1, .2, 2, .1)) : ''}
    ${fld('Palette', `<select data-k="palette"><option value="">Project palette</option>${opt(Object.fromEntries(Object.keys(PALETTES).map(x => [x, x])), c.palette)}</select>`)}${clipCommon(c)}
    <div class="row" style="margin-top:12px"><button class="btn sm" id="iShuffle">Shuffle look</button><button class="btn sm" id="iRetime">Re-time captions</button></div>`;
  } else if (k === 'video') {
    const m = MEDIA[c.mediaId] || {};
    h = `<h3 style="font-size:17px">Media clip</h3><p class="small mut">${esc(m.name || 'Missing file — re-import it')}</p>${fld('Camera move', `<select data-k="cam">${opt(CAMERA_MOVES, c.cam)}</select>`)}${fld('Move strength', rng_('camInt', c.camInt ?? 1, 0, 2, .1))}
    ${m.type === 'image' ? `<label class="row small" style="gap:6px;margin-top:10px"><input type="checkbox" data-k="depth3d" ${c.depth3d !== false ? 'checked' : ''}> 3D photo depth (subject separates from background)</label>` : `${fld('Speed', `<select data-k="speed">${opt({ .5: '0.5× slow-mo', .75: '0.75×', 1: '1×', 1.25: '1.25×', 1.5: '1.5×', 2: '2×' }, String(c.speed || 1))}</select>`)}${fld('Clip volume', rng_('vol', c.vol ?? 1, 0, 1.5, .05))}<label class="row small" style="gap:6px;margin-top:10px"><input type="checkbox" data-k="mute" ${c.mute ? 'checked' : ''}> Mute clip audio</label>`}
    ${fld('Caption text for this clip', `<textarea data-k="text" rows="3">${esc(c.text || '')}</textarea>`)}${clipCommon(c)}`;
  } else if (k === 'titles') {
    h = `<h3 style="font-size:17px">Title</h3>${fld('Text', `<input type="text" data-k="text" value="${esc(c.text)}">`)}${fld('Typography', `<select data-k="style">${opt(TITLE_STYLES, c.style)}</select>`)}${fld('Layer', `<select data-k="layer">${opt({ behind: 'Behind subject (depth scenes)', front: 'In front' }, c.layer)}</select>`)}
    ${fld('Position', `<select data-k="pos">${opt({ center: 'Centre', top: 'Top', bottom: 'Bottom' }, c.pos)}</select>`)}${fld('Font', `<select data-k="font"><option value="">Style default</option>${FONTS.map(f => `<option ${c.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select>`)}
    <div class="row" style="gap:10px">${fld('Colour', `<input type="color" data-k="color" value="${c.color || '#ffffff'}">`)}<div class="grow">${fld('Size', rng_('size', c.size || 1, .4, 2, .05))}</div></div>${fld('Opacity', rng_('opacity', c.opacity ?? 1, .1, 1, .05))}${fld('Duration (s)', `<input type="number" data-k="dur" step=".1" min=".5" value="${c.dur.toFixed(1)}">`)}`;
  } else if (k === 'overlays') {
    const a = ASSET_BY_ID[c.assetId]; const o = { ...a.def, ...c.o };
    h = `<h3 style="font-size:17px">${esc(a.name)}</h3><p class="small mut">${esc(a.cat)}</p>${fld('Asset', `<select data-k="assetId">${opt(Object.fromEntries(ASSETS.map(x => [x.id, x.cat + ' · ' + x.name])), c.assetId)}</select>`)}
    ${fld('Text', `<input type="text" data-o="text" value="${esc(o.text || '')}">`)}${fld('Second line', `<input type="text" data-o="text2" value="${esc(o.text2 || '')}">`)}${fld('Colour', `<input type="color" data-o="color" value="${o.color || pal().a[0]}">`)}
    ${fld('Horizontal position', `<input type="range" data-o="x" min="0" max="1" step=".01" value="${o.x ?? .5}">`)}${fld('Vertical position', `<input type="range" data-o="y" min="0" max="1" step=".01" value="${o.y ?? .5}">`)}${fld('Duration (s)', `<input type="number" data-k="dur" step=".1" min=".3" value="${c.dur.toFixed(1)}">`)}`;
  } else {
    h = `<h3 style="font-size:17px">${c.kind === 'sfx' ? 'Sound effect' : 'Audio clip'}</h3>${c.kind === 'sfx' ? fld('Effect', `<select data-k="sfx">${opt(SFX, c.sfx)}</select>`) + '<button class="btn sm" id="iPrevSfx" style="margin-top:8px">Preview</button>' : fld('Role', `<select data-k="kind">${opt({ vo: 'Voiceover (music ducks under it)', music: 'Music' }, c.kind)}</select>`)}
    ${fld('Volume', rng_('vol', c.vol ?? 1, 0, 2, .05))}${c.norm ? `<p class="small mut">Loudness levelled ×${c.norm.toFixed(2)}</p>` : ''}${fld('Duration (s)', `<input type="number" data-k="dur" step=".1" min=".1" value="${c.dur.toFixed(1)}">`)}`;
  }
  el.innerHTML = h + (c ? `<div class="row" style="margin-top:16px"><button class="btn sm" id="iDup">Duplicate</button><button class="btn sm" id="iDel">Delete</button><button class="btn sm" id="iDone">Done</button></div>` : '');
  bindInspector(k, c); if (c) { $('#iDup').onclick = dupSel; $('#iDel').onclick = delSel; $('#iDone').onclick = () => { SEL = null; renderInspector(); renderTimeline(); }; }
}
function clipCommon(c) { return `${fld('Transition in', `<select data-k="transition">${opt(TRANSITIONS, c.transition || 'cut')}</select>`)}${fld('Sound on cut', `<select data-k="sfxIn"><option value="">None</option>${opt(SFX, c.sfxIn)}</select>`)}${fld('Colour grade', `<select data-k="grade"><option value="">Project grade</option>${opt(GRADES, c.grade)}</select>`)}
  <h4>Adjust</h4>${['b', 'c', 's'].map((x, i) => fld(['Brightness', 'Contrast', 'Saturation'][i], `<input type="range" data-adj="${x}" min="-.5" max=".5" step=".02" value="${(c.adj || {})[x] || 0}">`)).join('')}
  ${fld('Duration (s)', `<input type="number" data-k="dur" step=".1" min=".5" value="${c.dur.toFixed(1)}">`)}<label class="row small" style="gap:6px;margin-top:10px"><input type="checkbox" data-k="noCaps" ${c.noCaps ? 'checked' : ''}> Hide captions on this clip</label>`; }
function setPath(obj, path, v) { const ks = path.split('.'); let o = obj; ks.slice(0, -1).forEach(k => o = o[k]); o[ks[ks.length - 1]] = v; }
function bindInspector(k, c) {
  const el = $('#insp'); let snapped = false; const snap = () => { if (!snapped) { snapshot(); snapped = true; } };
  const val = i => i.type === 'checkbox' ? i.checked : i.type === 'range' || i.type === 'number' ? +i.value : i.value;
  $$('[data-p]', el).forEach(i => i.addEventListener(i.type === 'range' ? 'input' : 'change', () => { snap(); setPath(P, i.dataset.p, val(i)); if (i.dataset.p === 'voice.engine') VOICE.engine = i.value; edFrame(PLAY.t); saveLocal(); }));
  $$('[data-k]', el).forEach(i => i.addEventListener(i.type === 'range' ? 'input' : 'change', () => { snap(); let v = val(i); const key = i.dataset.k; if (key === 'speed') v = +v;
    if (key === 'dur') { c.dur = Math.max(.3, v); if (k === 'video') { if (c.words && !c.vbuf) c.words = timeWords(c.text, c.dur); reflow(); retimeAttached(); } }
    else { c[key] = v === '' ? undefined : v; }
    if (key === 'text' && k === 'video' && P.vo) { P.vo = null; delete VOICEBUF.__vo; toast('Script changed: re-record the studio voice to keep it in sync'); }
    if (key === 'text' && k === 'video') { c.icons = pickIcons(c.text, 2); c.kw = keywords(c.text, 1)[0] || c.kw; c.pose = poseFor(c.text); if (c.vbuf) { c.vbuf = false; delete VOICEBUF[c.id]; } c.words = timeWords(c.text, c.dur); }
    if (key === 'assetId') c.o = assetDefaultsFor(ASSET_BY_ID[v], ''); if (key === 'style' || key === 'assetId' || key === 'text') { renderInspector(); } renderTimeline(); edFrame(PLAY.t); saveLocal(); }));
  $$('[data-icon]', el).forEach(i => i.onchange = () => { snap(); c.icons[+i.dataset.icon] = i.value; edFrame(PLAY.t); });
  $$('[data-adj]', el).forEach(i => i.oninput = () => { snap(); c.adj = c.adj || {}; c.adj[i.dataset.adj] = +i.value; edFrame(PLAY.t); });
  $$('[data-o]', el).forEach(i => i.addEventListener(i.type === 'range' ? 'input' : 'change', () => { snap(); c.o = c.o || {}; c.o[i.dataset.o] = val(i); edFrame(PLAY.t); }));
  const b = id => $('#' + id, el);
  b('iShuffle') && (b('iShuffle').onclick = () => { snapshot(); c.seed = Math.floor(Math.random() * 99999); const all = pickIcons(c.text, 6); c.icons = [all[Math.floor(Math.random() * 3)], all[3 + Math.floor(Math.random() * 3)]]; c.cam = CAMS[Math.floor(Math.random() * CAMS.length)]; renderInspector(); edFrame(PLAY.t); });
  b('iRetime') && (b('iRetime').onclick = () => { snapshot(); c.words = timeWords(c.text, c.dur); edFrame(PLAY.t); toast('Captions spread across the scene'); });
  b('iPrevSfx') && (b('iPrevSfx').onclick = () => playSfx(c.sfx));
  b('iMeasure') && (b('iMeasure').onclick = async () => { if (PLAY.on) pause(); snapshot(); applyEngine(); setModal('Syncing captions to voice…', 'Listening to each line once to measure exact timing.', 0, () => { MEASURE.on = false; stopVoices(); closeModal(); }); await measureVoice((i, n) => setModal(null, `Line ${i + 1} of ${n}`, i / n, () => { MEASURE.on = false; stopVoices(); closeModal(); })); closeModal(); refreshEditor(); toast('Captions now match the voice', 'ok'); });
  b('iNeural') && (b('iNeural').onclick = async () => { if (PLAY.on) pause(); snapshot(); const ok = await prepareNeuralVoice(); closeModal(); if (ok) { P.voice.engine = 'neural'; refreshEditor(); toast('Neural voiceover recorded for every scene', 'ok'); } else toast('Studio voice could not load: ' + (VOICE.lastErr || 'check your connection'), 'err'); });
}
function applyEngine() { VOICE.engine = P.voice.engine; }
/* ---------- left panels ---------- */
function renderLeft() {
  $$('#lpTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === ED.tab)); const el = $('#lpBody'); const t = ED.tab;
  if (t === 'media') {
    el.innerHTML = `<div class="drop" id="edDrop">Drop videos, images or audio, or click to import<input type="file" id="edFiles" multiple accept="video/*,image/*,audio/*" hidden></div><p class="small mut">Files stay on your device. Click an item to place it at the playhead.</p><div class="medialist" id="edMedia">${Object.entries(MEDIA).map(([id, m]) => `<div class="mi" data-id="${id}">${m.thumb ? `<img src="${m.thumb}" alt="">` : '<canvas></canvas>'}<div class="grow"><b>${esc(m.name)}</b><div class="mut">${m.type}${m.dur ? ' · ' + fmtT(m.dur) : ''}</div></div></div>`).join('') || '<div class="empty small">No media yet</div>'}</div>`;
    bindDrop($('#edDrop'), $('#edFiles'), async files => { await importFiles(files); renderLeft(); });
    $$('#edMedia .mi').forEach(x => x.onclick = () => placeMedia(x.dataset.id));
  } else if (t === 'styles') {
    el.innerHTML = `<p class="small mut">${SEL && findClip(SEL)[0] === 'video' ? 'Click a style to apply it to the selected scene.' : 'Click to add a new scene in that style, or select a scene first to restyle it.'}</p><button class="btn sm" id="stAll" style="margin-bottom:8px">Apply selected style to every scene</button><div class="alist">${STYLE_LIST.map(s => `<button class="ait" data-s="${s.id}"><canvas width="384" height="216"></canvas><span>${esc(s.name)}</span></button>`).join('')}</div>`;
    $$('.ait', el).forEach(b => { styleThumb(b.dataset.s, c => b.querySelector('canvas').getContext('2d').drawImage(c, 0, 0)); b.onclick = () => { const [k, c] = SEL ? findClip(SEL) : []; if (k === 'video' && c.kind !== 'media') { snapshot(); c.style = b.dataset.s; ED.lastStyle = c.style; refreshEditor(); } else insertVideoClip(blankScene(b.dataset.s)); }; });
    $('#stAll').onclick = () => { const [k, c] = SEL ? findClip(SEL) : []; const s = (k === 'video' && c.style) || ED.lastStyle; if (!s) return toast('Select a scene with the style you want first', 'err'); snapshot(); P.tracks.video.forEach(x => { if (x.kind !== 'media') x.style = s; }); refreshEditor(); };
  } else if (t === 'stock') {
    el.innerHTML = `<p class="small mut">Layered scenes with real depth: near layers move faster than far ones, titles can sit between them.</p><div class="alist">${STOCK_KEYS.map(s => `<button class="ait" data-s="${s}"><canvas width="320" height="180"></canvas><span>${esc(STOCK_SCENES[s].name)}</span></button>`).join('')}</div><h4 style="font:800 13px Syne;margin:14px 0 6px">Footage loops</h4><div class="row">${Object.entries(VIDEO_LOOPS).map(([k, v]) => `<button class="btn sm" data-loop="${k}">${v}</button>`).join('')}</div>`;
    $$('.ait', el).forEach(b => { const x = b.querySelector('canvas').getContext('2d'); renderStock(x, 320, 180, b.dataset.s, 7, camAt('static', 0, 0)); b.onclick = () => { const [k, c] = SEL ? findClip(SEL) : []; if (k === 'video' && c.kind !== 'media') { snapshot(); c.stock = b.dataset.s; if (!['stockimg', 'stockvid'].includes(c.style)) c.style = 'stockimg'; refreshEditor(); } else { const sc = blankScene('stockimg', STOCK_SCENES[b.dataset.s].name); sc.stock = b.dataset.s; sc.text = ''; sc.words = []; insertVideoClip(sc); } }; });
    $('#xpNew') && ($('#xpNew').onclick = () => { const [k, c] = SEL ? findClip(SEL) : []; if (!c) return; snapshot(); if (!c.xalts) planExplainer(P.tracks.video.filter(x => x.style === 'explainer')); if (xpNextLayout(c)) { if (c.xk === 'photo' && !c.mediaId) fetchStockForProject([c]).then(() => edFrame(PLAY.t || 0)); renderInspector(); edFrame(PLAY.t || 0); } else toast('No other layout fits this line'); });
    $$('[data-loop]', el).forEach(b => b.onclick = () => { const [k, c] = SEL ? findClip(SEL) : []; if (k === 'video' && c.kind !== 'media') { snapshot(); c.style = 'stockvid'; c.loop = b.dataset.loop; refreshEditor(); } else toast('Select a scene to apply the loop'); });
  } else if (t === 'assets') {
    const cats = ['All', ...ASSET_CATS];
    el.innerHTML = `<input type="text" id="asQ" placeholder="Search assets"><div class="row" style="margin:8px 0">${cats.map(c => `<button class="btn sm ${ED.libCat === c ? 'pri' : ''}" data-c="${c}">${c}</button>`).join('')}</div><button class="btn sm" id="asAuto" style="margin-bottom:8px">Auto-place graphics from script</button><div class="alist" id="asList"></div>`;
    const draw = () => { const q = ($('#asQ').value || '').toLowerCase(); const list = ASSETS.filter(a => (ED.libCat === 'All' || a.cat === ED.libCat) && (!q || (a.name + a.tags).toLowerCase().includes(q)));
      $('#asList').innerHTML = list.map(a => `<button class="ait" data-a="${a.id}"><canvas width="320" height="180"></canvas><span>${esc(a.name)}</span></button>`).join(''); $$('#asList .ait').forEach(b => { assetThumb(b.querySelector('canvas'), ASSET_BY_ID[b.dataset.a]); b.onclick = () => addAsset(b.dataset.a); }); };
    $('#asQ').oninput = draw; $$('[data-c]', el).forEach(b => b.onclick = () => { ED.libCat = b.dataset.c; renderLeft(); }); $('#asAuto').onclick = autoGraphics; draw();
  } else if (t === 'text') {
    el.innerHTML = `<p class="small mut">Click a typography style to add a title at the playhead.</p><div class="alist">${Object.entries(TITLE_STYLES).map(([k, v]) => `<button class="ait" data-ts="${k}"><canvas width="320" height="180"></canvas><span>${v}</span></button>`).join('')}</div><h4 style="font:800 13px Syne;margin:14px 0 6px">Caption look</h4><div class="row">${Object.entries(CAPTION_STYLES).map(([k, v]) => `<button class="btn sm ${P.captions.style === k ? 'pri' : ''}" data-cs="${k}">${v}</button>`).join('')}</div>`;
    $$('[data-ts]', el).forEach(b => { const x = b.querySelector('canvas').getContext('2d'); x.fillStyle = '#2a2f3a'; x.fillRect(0, 0, 320, 180); drawTitle(x, 320, 180, { text: 'Big Idea', style: b.dataset.ts, dur: 9 }, 1.6, pal()); b.onclick = () => addAt('titles', { id: uid(), dur: 3, text: 'Your title', style: b.dataset.ts, layer: 'front', pos: 'center', size: 1 }); });
    $$('[data-cs]', el).forEach(b => b.onclick = () => { snapshot(); P.captions.style = b.dataset.cs; P.captions.on = true; renderLeft(); edFrame(PLAY.t); });
  } else if (t === 'audio') {
    el.innerHTML = `<h4 style="font:800 13px Syne;margin:0 0 6px">Music beds (generated, royalty-free)</h4>${Object.entries(MUSIC).map(([k, v]) => `<div class="row" style="margin-bottom:6px"><button class="btn sm grow ${P.music.genre === k ? 'pri' : ''}" data-mu="${k}">${v.name}</button><button class="btn sm" data-pm="${k}">Preview</button></div>`).join('')}
    <h4 style="font:800 13px Syne;margin:14px 0 6px">Sound effects</h4><div class="row">${Object.entries(SFX).map(([k, v]) => `<button class="btn sm" data-sfx="${k}">${v}</button>`).join('')}</div><p class="small mut">Click to add at the playhead.</p>
    <h4 style="font:800 13px Syne;margin:14px 0 6px">Your audio</h4><div class="drop" id="auDrop">Import voiceover or music<input type="file" id="auFiles" accept="audio/*" multiple hidden></div>
    <button class="btn sm" id="auRec" style="margin-top:8px">Record voiceover</button><span class="small mut" id="auRecS"></span>`;
    let prev = null; $$('[data-pm]', el).forEach(b => b.onclick = () => { if (prev) { prev.stop(); prev = null; b.textContent = 'Preview'; return; } $$('[data-pm]', el).forEach(x => x.textContent = 'Preview'); prev = new MusicPlayer(b.dataset.pm, .5); audioCtx().resume(); prev.start(0); b.textContent = 'Stop'; setTimeout(() => { if (prev) { prev.stop(); prev = null; b.textContent = 'Preview'; } }, 8000); });
    $$('[data-mu]', el).forEach(b => b.onclick = () => { snapshot(); P.music.genre = b.dataset.mu; P.music.on = true; renderLeft(); });
    $$('[data-sfx]', el).forEach(b => b.onclick = () => { playSfx(b.dataset.sfx); addAt('audio', { id: uid(), kind: 'sfx', sfx: b.dataset.sfx, dur: 1, vol: .8 }); });
    bindDrop($('#auDrop'), $('#auFiles'), async files => { const ids = await importFiles(files); ids.forEach(id => placeMedia(id)); });
    $('#auRec').onclick = recordVO;
  } else if (t === 'fix') renderFixit(el);
}
function bindDrop(drop, input, cb) { drop.onclick = e => { if (e.target !== input) input.click(); }; input.onchange = () => { cb([...input.files]); input.value = ''; }; drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); cb([...e.dataTransfer.files]); }; }
function assetThumb(cv, a) { const x = cv.getContext('2d'), W = cv.width, H = cv.height; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a4256'); g.addColorStop(1, '#1d212b'); x.fillStyle = g; x.fillRect(0, 0, W, H); try { a.draw(x, W, H, Math.min(a.dur * .55, 1.9), a.dur, { ...a.def }, pal()); } catch (e) { } }
function addAsset(id) { const a = ASSET_BY_ID[id]; const [c] = clipAt(PLAY.t); const o = assetDefaultsFor(a, c ? c.text || '' : ''); addAt('overlays', { id: uid(), assetId: id, dur: a.dur, o }); if (VIEW !== 'editor') location.hash = '#editor'; toast(a.name + ' added at ' + fmtT(PLAY.t)); }
function autoGraphics() { snapshot(); let n = 0; P.tracks.video.forEach(c => { if (!c.text) return; if (P.tracks.overlays.some(o => o.start >= c.start && o.start < c.start + c.dur)) return; const a = suggestAssets(c.text, 1)[0]; if (!a) return; attach(P.tracks.overlays, c, { id: uid(), assetId: a.id, dur: Math.min(a.dur, c.dur - .5), maxDur: a.dur, o: assetDefaultsFor(a, c.text) }, Math.min(.5, c.dur * .2)); n++; }); retimeAttached(); refreshEditor(); toast(n ? `Placed ${n} graphics matched to your script` : 'Every scene already has a graphic, or nothing matched'); }
/* ---------- media import ---------- */
async function importFiles(files) {
  const ids = [];
  for (const f of files) {
    const id = uid(), url = URL.createObjectURL(f), m = { name: f.name, url, file: f }; MEDIA[id] = m; ids.push(id);
    if (f.type.startsWith('image/')) { m.type = 'image'; m.el = new Image(); m.el.src = url; await m.el.decode().catch(() => { }); m.thumb = url; }
    else if (f.type.startsWith('video/')) { m.type = 'video'; const v = document.createElement('video'); v.src = url; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; m.el = v; await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 8000); }); m.dur = v.duration || 0;
      try { const c = makeCanvas(160, 90); v.currentTime = Math.min(1, m.dur / 3); await new Promise(r => { v.onseeked = r; setTimeout(r, 1500); }); c.getContext('2d').drawImage(v, 0, 0, 160, 90); m.thumb = c.toDataURL('image/jpeg', .7); } catch (e) { }
      routeMediaAudio(m); try { m.buf = await decodeFile(f); m.peaks = waveformPeaks(m.buf); } catch (e) { } }
    else if (f.type.startsWith('audio/')) { m.type = 'audio'; try { m.buf = await decodeFile(f); m.dur = m.buf.duration; m.peaks = waveformPeaks(m.buf); m.segs = speechSegments(m.buf).segs; } catch (e) { toast('Could not read ' + f.name, 'err'); delete MEDIA[id]; ids.pop(); } }
  }
  return ids;
}
function placeMedia(id) { const m = MEDIA[id]; if (!m) return;
  if (m.type === 'audio') { const music = /music|song|beat|track/i.test(m.name) || (m.segs && m.segs.length < 3 && m.dur > 30); addAt('audio', { id: uid(), mediaId: id, kind: music ? 'music' : 'vo', start: music ? 0 : PLAY.t, dur: m.dur, in: 0, vol: 1 }); return; }
  insertVideoClip({ id: uid(), kind: 'media', mediaId: id, start: 0, dur: m.type === 'image' ? 4 : Math.min(m.dur || 4, 8), mediaIn: 0, cam: m.type === 'image' ? 'dollyIn' : 'static', camInt: 1, transition: 'fade', trDur: .4, text: '' }); }
async function recordVO() {
  const s = $('#auRecS'); if (ED.rec) { ED.rec.stop(); return; }
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const r = new MediaRecorder(st); const ch = []; r.ondataavailable = e => ch.push(e.data); r.onstop = async () => { st.getTracks().forEach(t => t.stop()); ED.rec = null; $('#auRec').textContent = 'Record voiceover'; s.textContent = ''; const f = new File(ch, 'voiceover-' + Date.now() + '.webm', { type: r.mimeType }); const ids = await importFiles([f]); ids.forEach(placeMedia); toast('Voiceover added', 'ok'); };
    r.start(); ED.rec = r; $('#auRec').textContent = 'Stop recording'; s.textContent = ' ● recording'; }
  catch (e) { s.textContent = ' Microphone is blocked in this viewer — record elsewhere and import the file.'; }
}
/* ---------- export ---------- */
async function doExport() {
  if (!P.tracks.video.length) return toast('Nothing to export yet', 'err'); if (PLAY.on) pause();
  const heavy = P.tracks.video.some(c => ['explainer', 'clay', 'city3d', 'lowpoly', 'iso', 'space', 'product', 'abstract', 'data3d'].includes(c.style)); const strong = (navigator.hardwareConcurrency || 4) >= 8 && (navigator.deviceMemory || 8) >= 8;
  const res = +(($('#exRes') || {}).value || (strong && !heavy ? 1080 : 720)); const ac = new AbortController(); let out = null;
  const liveVoice = ['browser', 'claude'].includes(P.voice.engine) && !P.tracks.audio.some(a => a.kind === 'vo') && !(P.vo && VOICEBUF.__vo);
  const note = liveVoice ? 'Note: browser/Claude voices can\'t be recorded into files. Use "Record neural voice" or import a voiceover to include narration. ' : '';
  setModal('Exporting video…', note + 'Encoding frame by frame on this device.', 0, () => { ac.abort(); closeModal(); });
  try { out = await exportMP4(res, (p, msg) => setModal(null, msg || null, p, () => { ac.abort(); closeModal(); }), ac.signal); }
  catch (e) { if (ac.signal.aborted) return; console.warn('WebCodecs export unavailable, recording in real time', e); setModal('Exporting video…', note + 'This browser cannot encode directly, so the video is recorded in real time. Keep this tab visible.', 0, () => { ac.abort(); closeModal(); });
    try { const blob = await exportVideo(res, p => setModal(null, null, p, () => { ac.abort(); closeModal(); }), ac.signal); out = { blob, ext: 'webm', codec: 'vp9', res }; } catch (e2) { closeModal(); return toast(String(e2.message || e2), 'err'); } }
  if (ac.signal.aborted || !out) return; const blob = out.blob; $('#mTitle').textContent = 'Your video is ready'; $('#mText').textContent = `${(blob.size / 1048576).toFixed(1)} MB ${out.ext.toUpperCase()} · ${out.res}p · ${fmtT(projDur())}.${P.credits && P.credits.length ? ' Stock credits are in the description file.' : ''}`; $('#mBar').style.width = '100%';
  $('#mOk').hidden = false; $('#mCancel').hidden = false; $('#mCancel').textContent = 'Close'; $('#mCancel').onclick = () => { closeModal(); $('#mCancel').textContent = 'Cancel'; };
  $('#mOk').onclick = () => { saveFile(slug(P.name) + '.' + out.ext, blob); if (P.credits && P.credits.length) { const txt = 'Footage credits\n' + P.credits.map(c => `${c.name} (${c.site}${c.license ? ', ' + c.license : ''}): ${c.link || c.url}`).join('\n'); saveFile(slug(P.name) + '-credits.txt', new Blob([txt], { type: 'text/plain' })); } };
}
const slug = s => String(s || 'video').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'video';
function allCaptionSegs() { const out = []; P.tracks.video.forEach(c => { if (!c.words) return; chunkWords(c.words, 7).forEach(ch => out.push({ s: c.start + ch[0].s, e: c.start + ch[ch.length - 1].e, text: ch.map(w => w.w).join(' ') })); }); return out; }
function editorInit() {
  $$('#lpTabs button').forEach(b => b.onclick = () => { ED.tab = b.dataset.t; renderLeft(); });
  $('#tUndo').onclick = undo; $('#tRedo').onclick = redo; $('#tSplit').onclick = () => splitAt(); $('#tDel').onclick = delSel; $('#tDup').onclick = dupSel;
  $('#tAddScene').onclick = () => insertVideoClip(blankScene(ED.lastStyle || 'flat', 'Type your narration for this scene'));
  $('#tAddTitle').onclick = () => addAt('titles', { id: uid(), dur: 3, text: 'Your title', style: 'impact', layer: 'front', pos: 'center', size: 1 });
  $('#tAspect').onchange = e => { snapshot(); P.aspect = e.target.value; refreshEditor(); }; $('#tSafe').onchange = () => edFrame(PLAY.t); $('#tName').onchange = e => { P.name = e.target.value; saveLocal(); };
  $('#tSrt').onclick = () => { const s = allCaptionSegs(); if (!s.length) return toast('No captions yet', 'err'); saveFile(slug(P.name) + '.srt', new Blob([toSRT(s)], { type: 'text/plain' })); };
  $('#tExport').onclick = doExport;
  $('#pPlay').onclick = () => { if (PLAY.on) pause(); else { applyEngine(); PLAY.onFrame = edFrame; play(); } edFrame(PLAY.t); };
  $('#pBack').onclick = () => seek(PLAY.t - 5); $('#pFwd').onclick = () => seek(PLAY.t + 5);
  $('#tlZoom').oninput = e => { ED.zoom = +e.target.value; renderTimeline(); };
  $('#tlBody').addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); ED.zoom = clamp(ED.zoom * (e.deltaY < 0 ? 1.1 : .9), 20, 260); $('#tlZoom').value = ED.zoom; renderTimeline(); } }, { passive: false });
  $('#tlBody').addEventListener('pointerdown', e => { if (e.target.classList.contains('track') || e.target.id === 'tlIn') { SEL = null; renderInspector(); $$('.clip.sel').forEach(x => x.classList.remove('sel')); } });
  addEventListener('keydown', e => { if (VIEW !== 'editor' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); $('#pPlay').click(); } else if (e.key === 's' || e.key === 'S') splitAt(); else if (e.key === 'Delete' || e.key === 'Backspace') delSel();
    else if (e.key === 'ArrowLeft') seek(PLAY.t - (e.shiftKey ? 1 : 1 / 30)); else if (e.key === 'ArrowRight') seek(PLAY.t + (e.shiftKey ? 1 : 1 / 30));
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); dupSel(); } });
}
