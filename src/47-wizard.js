function onReady(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else setTimeout(fn, 0); }
/* ============ GUIDED SCRIPT-TO-VIDEO: paste -> pick a category -> watch it being made -> editor ============ */
const WIZ_CATS = [
  { id: 'stockvid', name: 'Stock video', tag: 'Real footage', desc: 'Matching clips for every line from free libraries', music: 'cinematic', cap: 'beast', sample: 'A busy city wakes up at sunrise.' },
  { id: 'stockimg', name: 'Stock photos', tag: 'Camera moves', desc: 'Real photos with dolly, pan and orbit moves', music: 'cinematic', cap: 'beast', sample: 'The mountains glow at golden hour.' },
  { id: 'cine', name: 'Cinematic AI', tag: 'AI pictures', desc: 'AI-made opening shots with a film look and 3D depth', music: 'cinematic', cap: 'stack', sample: 'An astronaut walks across a red desert planet.' },
  { id: 'explainer', name: 'Explainer', tag: 'Charts & maps', desc: 'Counters, charts, maps, lists and a presenter', music: 'corporate', cap: 'amber', sample: 'Sales grew 40 percent in 2024.' },
  { id: 'doodle', name: 'Whiteboard', tag: 'Hand-drawn', desc: 'A real hand draws every idea on a whiteboard', music: 'lofi', cap: 'green', sample: 'A great idea starts with one question.' },
  { id: 'stickman', name: 'Stickman cartoon', tag: 'Comedy', desc: 'Expressive stickmen acting out the story', music: 'upbeat', cap: 'pill', sample: 'He ran home in a total panic.' },
  { id: 'clay', name: '3D animation', tag: '3D worlds', desc: 'Script-built 3D worlds with animated characters', music: 'upbeat', cap: 'duo', sample: 'The knight rode to the castle.' },
  { id: 'motion', name: 'Motion graphics', tag: 'Editorial', desc: 'Bold type, curated palettes, slick layouts', music: 'upbeat', cap: 'stack', sample: 'Packaging is the door to 10 million views.' },
  { id: 'sketch', name: 'Pencil sketch', tag: 'Graphite', desc: 'Drawn in pencil with cross-hatch shading', music: 'ambient', cap: 'minimal', sample: 'The old lighthouse stood alone.' },
  { id: 'depth25', name: '2.7D glass', tag: 'Glass layers', desc: 'Frosted glass panels and tilted camera angles', music: 'corporate', cap: 'pill', sample: 'Electric cars are changing cities.' },
  { id: 'kinetic', name: 'Kinetic text', tag: 'Typography', desc: 'Words animate as they are spoken', music: 'upbeat', cap: 'none', sample: 'Every second counts.' },
  { id: 'flat', name: 'Explainer cartoon', tag: 'Characters', desc: 'Flat cartoon people who gesture and talk', music: 'corporate', cap: 'amber', sample: 'Our team solved the problem together.' },
];
const WIZ = { step: 1, cat: 'stockvid', aspect: '16:9', voice: 'neural:af_heart', music: 'auto', cap: 'auto', active: false, t0: 0, prevTimer: null };
function wizEl() { if ($('#v-make')) return $('#v-make'); const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-make';
  sec.innerHTML = `
  <div class="wz">
    <ol class="wz-steps"><li data-s="1"><i>1</i>Paste script</li><li data-s="2"><i>2</i>Pick a style</li><li data-s="3"><i>3</i>Generate</li></ol>
    <div class="wz-pane" data-p="1">
      <h1 class="wz-h">Paste your script. <span>We'll make the video.</span></h1>
      <p class="wz-sub">Scenes, voiceover, captions and background music, planned from what every line says.</p>
      <div class="wz-box"><textarea id="wzScript" placeholder="Paste or type your script here…&#10;&#10;Tip: write it the way you'd say it. Each sentence becomes part of a scene."></textarea>
        <div class="wz-bar"><span id="wzStats" class="mut">0 words</span><span class="grow"></span><span class="mut small">Try:</span><span id="wzSamples"></span><button class="btn pri big" id="wzNext1" disabled>Continue →</button></div></div>
      <div class="wz-topic"><input id="wzTopic" type="text" placeholder="No script? Type a topic, e.g. why octopuses are so smart"><button class="btn" id="wzWrite">Write it for me</button></div>
      <a class="wz-adv" href="#create">Prefer every setting? Open advanced mode</a>
    </div>
    <div class="wz-pane" data-p="2" hidden>
      <div class="wz-top"><button class="btn sm" id="wzBack2">← Back</button><h2 class="wz-h2">Pick a style for your video</h2><span class="grow"></span></div>
      <div class="wz-cats" id="wzCats"></div>
      <div class="wz-opts">
        <div><label class="f">Format</label><div class="seg" id="wzAsp"><button data-v="16:9" class="on">16:9 YouTube</button><button data-v="9:16">9:16 Shorts</button><button data-v="1:1">1:1</button></div></div>
        <div><label class="f" for="wzVoice">Voiceover</label><select id="wzVoice"><option value="neural:af_heart">Studio voice · female</option><option value="neural:am_michael">Studio voice · male</option><option value="neural:bf_emma">Studio voice · British female</option><option value="browser">Browser voice (preview only)</option><option value="none">No voiceover</option></select></div>
        <div><label class="f" for="wzMusic">Background music</label><select id="wzMusic"><option value="auto">Auto (fits the style)</option>${Object.entries(MUSIC).map(([k, m]) => `<option value="${k}">${esc(m.name)}</option>`).join('')}<option value="none">No music</option></select></div>
        <div><label class="f" for="wzCap">Captions</label><select id="wzCap"><option value="auto">Auto (fits the style)</option>${Object.entries(CAPTION_STYLES).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}<option value="none">No captions</option></select></div>
      </div>
      <div class="wz-go"><span class="mut small" id="wzSum"></span><button class="btn pri big" id="wzGen">Generate video ✦</button></div>
    </div>
    <div class="wz-pane wz-run" data-p="3" hidden>
      <div class="wz-stage"><canvas id="wzPrev" width="640" height="360"></canvas><div class="wz-orb"><i></i><i></i><i></i></div><div class="wz-pct" id="wzPct">0%</div></div>
      <h2 class="wz-h2" id="wzTitle">Reading your script…</h2><p class="mut" id="wzMsg">This takes about a minute. You can watch your scenes appear.</p>
      <div class="wz-meter"><i id="wzBar"></i></div>
      <ul class="wz-list" id="wzList">${[['read', 'Reading the script'], ['plan', 'Planning every scene'], ['voice', 'Recording the voiceover'], ['visual', 'Creating the visuals'], ['music', 'Adding music and captions'], ['open', 'Opening the editor']].map(([k, n]) => `<li data-k="${k}"><b></b>${n}</li>`).join('')}</ul>
    </div>
  </div>`;
  const anchor = $('#v-create'); anchor.parentNode.insertBefore(sec, anchor); return sec; }
function wizStats() { const t = $('#wzScript').value.trim(); const n = t ? t.split(/\s+/).length : 0; const sp = typeof SPLIT !== 'undefined' && t ? SPLIT.plan(t, 'photos') : null; const secs = sp && sp.scenes.length ? sp.scenes[sp.scenes.length - 1].end : n / 2.6;
  $('#wzStats').textContent = n ? `${n} words · ~${fmtTS(secs)} video · ${sp ? sp.scenes.length : 0} scenes` : '0 words'; $('#wzNext1').disabled = n < 4; }
function wizStep(n) { WIZ.step = n; $$('#v-make .wz-pane').forEach(p => p.hidden = +p.dataset.p !== n); $$('#v-make .wz-steps li').forEach(li => { li.classList.toggle('on', +li.dataset.s === n); li.classList.toggle('done', +li.dataset.s < n); }); if (n === 2) wizCards(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
/* category cards with live previews of each style */
function wizCards() { const box = $('#wzCats'); if (!box.dataset.built) { box.dataset.built = 1;
    box.innerHTML = WIZ_CATS.map(c => `<button class="wz-cat${c.id === WIZ.cat ? ' on' : ''}" data-id="${c.id}"><canvas width="320" height="180"></canvas><span class="wz-tag">${esc(c.tag)}</span><b>${esc(c.name)}</b><small>${esc(c.desc)}</small></button>`).join('');
    $$('.wz-cat', box).forEach(b => { b.onclick = () => { WIZ.cat = b.dataset.id; $$('.wz-cat', box).forEach(x => x.classList.toggle('on', x === b)); wizSummary(); }; b.onmouseenter = () => wizAnim(b); b.onmouseleave = () => { b._anim = false; }; });
    $$('.wz-cat', box).forEach((b, i) => { setTimeout(() => wizDraw(b, 2.2), 60 * i); setTimeout(() => wizDraw(b, 2.2), 2500 + 60 * i); setTimeout(() => wizDraw(b, 2.2), 6000 + 60 * i); }); }
  wizSummary(); }
function wizScene(cat) { const c = WIZ_CATS.find(x => x.id === cat); const text = c.sample; const st = cat === 'cine' ? 'stockimg' : cat; return { id: 'wz_' + cat, style: st, text, dur: 4, start: 0, seed: hash(cat) % 97, words: timeWords(text, 4), props: smartProps(text, 2).map(p => p.e), icons: [], kw: text.split(' ')[1] }; }
function wizDraw(b, t) { const cv = $('canvas', b); const x = cv.getContext('2d'); try { const sc = wizScene(b.dataset.id); renderClip(x, cv.width, cv.height, sc, t); if (b.dataset.id === 'cine') { const g = x.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, 'rgba(255,170,90,.25)'); g.addColorStop(1, 'rgba(20,120,140,.25)'); x.globalCompositeOperation = 'soft-light'; x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, 18); x.fillRect(0, cv.height - 18, cv.width, 18); } } catch (e) { x.fillStyle = '#222'; x.fillRect(0, 0, cv.width, cv.height); } }
function wizAnim(b) { b._anim = true; const t0 = performance.now(); const loop = () => { if (!b._anim || VIEW !== 'make') return; wizDraw(b, ((performance.now() - t0) / 1000) % 4); requestAnimationFrame(loop); }; loop(); }
function wizSummary() { const c = WIZ_CATS.find(x => x.id === WIZ.cat); const v = $('#wzVoice').value; $('#wzSum').textContent = `${c.name} · ${WIZ.aspect} · ${v.startsWith('neural') ? 'studio voiceover' : v === 'browser' ? 'browser voice' : 'no voice'} · ${$('#wzMusic').value === 'none' ? 'no music' : 'music'}`; }
/* ---------- generating screen: listens to the pipeline's progress messages ---------- */
const WIZ_STAGES = ['read', 'plan', 'voice', 'visual', 'music', 'open'];
function wizStage(k, title, msg, frac) { const i = WIZ_STAGES.indexOf(k); if (i >= 0) $$('#wzList li').forEach((li, j) => { li.classList.toggle('done', j < i); li.classList.toggle('on', j === i); }); if (title) $('#wzTitle').textContent = title; if (msg) $('#wzMsg').textContent = msg;
  if (frac != null) { const p = Math.round(clamp(frac) * 100); $('#wzBar').style.width = p + '%'; $('#wzPct').textContent = p + '%'; } }
function wizHook(title, text, frac) { const t = String(title || '') + ' ' + String(text || ''); let k = null;
  if (/studio voice|Recording|Sentence|Downloading/i.test(t)) k = 'voice'; else if (/footage|picture|Painting|Drawing/i.test(t)) k = 'visual'; else if (/Planning|Building/i.test(t)) k = 'plan'; else if (/music|caption/i.test(t)) k = 'music';
  wizStage(k, title, text, frac != null ? Math.min(.97, frac) : null); }
function wizPreviewLoop() { clearInterval(WIZ.prevTimer); let i = 0, t0 = performance.now(); const cv = $('#wzPrev'); const x = cv.getContext('2d');
  const tick = () => { if (!WIZ.active) return; const v = P.tracks.video; if (!v.length) { const g = x.createLinearGradient(0, 0, cv.width, cv.height); const k = (performance.now() - t0) / 1000; g.addColorStop(0, `hsl(${260 + Math.sin(k) * 20},70%,22%)`); g.addColorStop(1, `hsl(${320 + Math.cos(k) * 20},70%,18%)`); x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height); requestAnimationFrame(tick); return; }
    const c = v[i % v.length]; const lt = ((performance.now() - t0) / 1000) % Math.min(3, c.dur); try { composeFrame(x, cv.width, cv.height, c.start + lt); } catch (_) {} requestAnimationFrame(tick); };
  WIZ.prevTimer = setInterval(() => { i++; t0 = performance.now(); }, 3000); tick(); }
async function wizGenerate() { const script = $('#wzScript').value.trim(); if (!script) return wizStep(1); const cat = WIZ_CATS.find(x => x.id === WIZ.cat); const v = $('#wzVoice').value;
  const lang = SPLIT.language(script); let voice = v.startsWith('neural') ? 'neural' : v; if (voice === 'neural' && lang !== 'en') { voice = 'browser'; toast('The studio voice speaks English only, so the browser voice will read this script', 'err'); }
  if (voice === 'neural') VOICE.kVoice = v.split(':')[1] || 'af_heart'; VOICE.engine = voice; VOICE.rate = 1;
  const asp = WIZ.aspect; const cvp = $('#wzPrev'); cvp.width = asp === '9:16' ? 270 : asp === '1:1' ? 360 : 640; cvp.height = 360;
  wizStep(3); WIZ.active = true; WIZ.t0 = Date.now(); P.tracks.video = []; wizStage('read', 'Reading your script…', 'Splitting it into scenes that follow your voiceover.', .03); wizPreviewLoop();
  const music = $('#wzMusic').value === 'auto' ? (MUSIC[cat.music] ? cat.music : 'lofi') : $('#wzMusic').value; const capSel = $('#wzCap').value === 'auto' ? cat.cap : $('#wzCap').value;
  const saved = setModal, savedClose = closeModal; setModal = (title, text, frac) => wizHook(title, text, frac); closeModal = () => { };
  let ok = false; try { ok = await buildFromScript({ script, direction: '', aspect: asp, style: cat.id === 'cine' ? 'stockimg' : cat.id, cine: cat.id === 'cine', mix: false, palette: 'Creator Pop', cam: 'auto', voice, rate: 1, pace: 1, capStyle: capSel === 'none' ? 'minimal' : capSel, capPos: 'bottom', titStyle: 'slam', titLayer: 'off', music, assets: false, sfx: true, cta: false }); }
  catch (e) { console.error(e); toast('Something went wrong: ' + (e.message || e), 'err'); } finally { setModal = saved; closeModal = savedClose; }
  if (!ok) { WIZ.active = false; wizStep(2); return; }
  if (capSel === 'none') P.captions.on = false; if (!P.name || /^Untitled/i.test(P.name)) P.name = script.split(/\s+/).slice(0, 6).join(' ').replace(/[^\p{L}\p{N} ]/gu, '');
  wizStage('music', 'Adding music and captions…', `${MUSIC[music] ? MUSIC[music].name : 'No'} music, ${capSel === 'none' ? 'no' : CAPTION_STYLES[capSel] ? CAPTION_STYLES[capSel].split(':')[0].toLowerCase() : capSel} captions.`, .97); saveLocal(); await new Promise(r => setTimeout(r, 700));
  wizStage('open', 'Your video is ready', `${P.tracks.video.length} scenes · ${fmtTS(projDur())}. Opening the editor…`, 1); await new Promise(r => setTimeout(r, 900));
  WIZ.active = false; clearInterval(WIZ.prevTimer); PLAY.t = 0; location.hash = '#editor'; setTimeout(() => wizStep(1), 400); toast('Your video is ready. Press play, then export when you like it.', 'ok'); }
async function wizWrite() { const topic = $('#wzTopic').value.trim(); if (!topic) return toast('Type a topic first', 'err'); const b = $('#wzWrite'); b.disabled = true; b.textContent = 'Writing…';
  let s = null; try { s = await ask(`Write a YouTube voiceover script (120-170 words) about: ${topic}. Hook in the first sentence, short spoken sentences, a clear payoff and a one-line call to action. Plain text only, no headings or scene labels.`, 'quick'); } catch (_) {}
  $('#wzScript').value = String(s || localScript(topic)).trim(); wizStats(); b.disabled = false; b.textContent = 'Write it for me'; }
function wizInit() { const sec = wizEl(); if (sec.dataset.init) return; sec.dataset.init = 1;
  $('#wzScript').addEventListener('input', wizStats); $('#wzSamples').innerHTML = UX_SAMPLES.map((x, i) => `<button class="btn sm" data-i="${i}">${esc(x.t)}</button>`).join(''); $('#wzSamples').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#wzScript').value = UX_SAMPLES[+b.dataset.i].s; wizStats(); };
  $('#wzNext1').onclick = () => wizStep(2); $('#wzBack2').onclick = () => wizStep(1); $('#wzWrite').onclick = wizWrite; $('#wzGen').onclick = wizGenerate;
  $('#wzAsp').onclick = e => { const b = e.target.closest('button'); if (!b) return; WIZ.aspect = b.dataset.v; $$('#wzAsp button').forEach(x => x.classList.toggle('on', x === b)); wizSummary(); }; ['wzVoice', 'wzMusic', 'wzCap'].forEach(id => $('#' + id).onchange = wizSummary);
  $$('a[href="#create"]').forEach(a => { if (!a.classList.contains('wz-adv') && !a.closest('.nav')) a.setAttribute('href', '#make'); });
  const advNav = document.createElement('a'); }
onReady(() => { wizInit(); if (location.hash === '#make') route(); });
/* touch: tap a nav group to open it */
onReady(() => { $$('.nav-g > button').forEach(b => b.onclick = e => { const g = b.parentElement; const was = g.classList.contains('open'); $$('.nav-g').forEach(x => x.classList.remove('open')); if (!was) g.classList.add('open'); e.stopPropagation(); }); document.addEventListener('click', () => $$('.nav-g').forEach(x => x.classList.remove('open'))); window.addEventListener('hashchange', () => $$('.nav-g').forEach(x => x.classList.remove('open'))); });
onReady(() => { const b = $('#themeBtn'); if (!b) return; const sync = () => { const l = document.documentElement.dataset.theme !== 'dark'; b.textContent = l ? '☾' : '☀'; b.title = l ? 'Switch to dark' : 'Switch to light'; }; sync(); b.onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('cut_theme', n); } catch (_) {} sync(); }; });
