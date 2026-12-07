/* ============ HOMEPAGE: live hero player, style switcher, marquee, demos, reveal ============ */
const HERO_SETS = {
  stickman: [['Wait, what? The door was locked the whole time!', 'shock'], ['So he climbed through the window instead.', 'laugh']],
  flat: [['Here is how one video turns into a million views.', 'happy'], ['First, nail the hook in three seconds.', 'happy']],
  clay: [['We just won the creator awards!', 'happy'], ['Wait, they picked our video?', 'shock']],
  city3d: [['Pre-orders passed one billion dollars on day one.', 'happy'], ['And fans lined up around the block.', 'happy']],
  kinetic: [['Boost your channel with motion that hits every beat.', 'happy'], ['Hook. Story. Payoff. Repeat.', 'happy']],
  doodle: [['Why do whiteboard videos make ideas easy to understand?', 'think']],
  minimal: [['Not just a creator. A business with 4 brands.', 'happy']],
  depth25: [['Grow your savings one step at a time.', 'happy']],
};
const HERO_ORDER = ['stickman', 'flat', 'city3d', 'kinetic', 'clay', 'doodle', 'minimal'];
const HERO = { on: false, raf: 0, t0: performance.now(), pick: 'mix', clips: {}, vis: true };
function heroClip(style, i) { const key = style + i; if (HERO.clips[key]) return HERO.clips[key]; const [text, mood] = HERO_SETS[style][i % HERO_SETS[style].length]; const dur = style === 'doodle' ? 5.5 : 4.2;
  return (HERO.clips[key] = { id: 'h' + key, kind: 'scene', style, text, mood, dur, icons: pickIcons(text, 2), props: smartProps(text, 2).map(p => p.e), kw: keywords(text, 1)[0] || '', pose: poseFor(text), stock: pickStock(text), seed: 11 + i * 7 + style.length, cam: 'orbit', palette: style === 'depth25' ? 'Creator Pop' : 'Creator Pop', words: timeWords(text, dur) }); }
function heroSeq() { if (HERO.pick === 'mix') return HERO_ORDER.map(s => heroClip(s, 0)); return HERO_SETS[HERO.pick].map((_, i) => heroClip(HERO.pick, i)); }
function heroLoop() {
  cancelAnimationFrame(HERO.raf); const cv = $('#heroCanvas'); if (!cv) return; const ctx = cv.getContext('2d'); let lastI = -1;
  const tick = () => { if (!HERO.on) return; if (!HERO.vis) { HERO.raf = requestAnimationFrame(tick); return; } const seq = heroSeq(); const total = seq.reduce((a, c) => a + c.dur, 0); let T = ((performance.now() - HERO.t0) / 1000) % total, i = 0; while (T > seq[i].dur) { T -= seq[i].dur; i++; } const c = seq[i];
    try { renderClip(ctx, 1280, 720, c, T, null); if (c.style !== 'kinetic') drawCaptions(ctx, 1280, 720, c.words, T, { style: c.style === 'doodle' ? 'green' : 'amber', pos: 'bottom' }, pal()); } catch (e) { }
    const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
    $('#heroTc').textContent = fmtT(T); $('#heroPh').style.left = (T / c.dur * 100) + '%';
    if (i !== lastI) { lastI = i; $('#heroScene').textContent = 'Scene ' + (i + 1); $('#heroStyleName').textContent = STYLE_BY_ID[c.style].name; }
    const shot = c.style === 'stickman' ? shotFor(T, c.seed % 4, c.mood).type : ['clay', 'city3d', 'flat'].includes(c.style) ? ['Wide', 'Medium', 'Close-up', 'Insert'][Math.floor(T / 1.7) % 4] : c.style === 'kinetic' ? 'Type on beat' : 'Push-in';
    $('#heroShot').textContent = { wide: 'Wide', medium: 'Medium', medium2: 'Two-shot', close: 'Close-up' }[shot] || shot;
    HERO.raf = requestAnimationFrame(tick); };
  tick();
}
function homeInit() {
  // style switcher
  const chips = [['mix', 'Mix'], ...HERO_ORDER.map(s => [s, STYLE_BY_ID[s].name.replace('3D ', '3D ')])];
  $('#heroChips').innerHTML = chips.map(([k, n]) => `<button data-k="${k}" class="${k === HERO.pick ? 'on' : ''}">${esc(n)}</button>`).join('');
  $$('#heroChips button').forEach(b => b.onclick = () => { HERO.pick = b.dataset.k; HERO.t0 = performance.now(); $$('#heroChips button').forEach(x => x.classList.toggle('on', x === b)); });
  $('#heroWave').innerHTML = Array.from({ length: 64 }, (_, i) => `<i style="height:${Math.round(18 + 70 * Math.abs(Math.sin(i * .7) * Math.sin(i * .23 + 1)))}%"></i>`).join('');
  // 3D tilt
  const st = $('#hxStage'), mon = $('.mon', st); st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; mon.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 6}deg)`; $$('.flt', st).forEach((f, i) => f.style.translate = `${x * (14 + i * 8)}px ${y * (10 + i * 6)}px`); });
  st.addEventListener('pointerleave', () => { mon.style.transform = ''; $$('.flt', st).forEach(f => f.style.translate = ''); });
  new IntersectionObserver(es => es.forEach(e => HERO.vis = e.isIntersecting)).observe(st);
  // rotating word
  const words = ['stickman cartoon', '3D animated', 'whiteboard', 'kinetic type', 'explainer', 'faceless Short']; let wi = 0; const rw = $('#rotWord');
  const fitRot = () => { rw.style.fontSize = ''; rw.style.height = ''; rw.style.lineHeight = ''; const max = rw.closest('h1').clientWidth; const w = rw.scrollWidth; if (w > max && max > 0) { const k = max / w * .98; rw.style.fontSize = k + 'em'; rw.style.height = rw.style.lineHeight = (1.12 / k) + 'em'; } }; fitRot(); addEventListener('resize', fitRot);
  setInterval(() => { if (VIEW !== 'home') return; const ez = 'cubic-bezier(.2,.8,.2,1)'; const out = rw.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-25%)' }], { duration: 300, easing: ez, fill: 'forwards' }); out.onfinish = () => { wi = (wi + 1) % words.length; rw.textContent = words[wi]; fitRot(); out.cancel(); rw.animate([{ opacity: 0, transform: 'translateY(25%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: ez }); }; }, 2600);
  // marquee (two copies for a seamless loop)
  const tiles = STYLE_LIST.map(s => `<a class="mq" href="#create" data-s="${s.id}"><canvas width="384" height="216"></canvas><span>${esc(s.name)}</span></a>`).join(''); $('#marq').innerHTML = tiles + tiles;
  const mqs = $$('#marq .mq'); let k = 0; const next = () => { if (k >= mqs.length) return; const el = mqs[k++]; styleThumb(el.dataset.s, c => { el.querySelector('canvas').getContext('2d').drawImage(c, 0, 0); setTimeout(next, 25); }); }; next();
  mqs.forEach(el => el.onclick = () => { CR.style = el.dataset.s; renderStyleGrid(); });
  $('#probGrid').innerHTML = PROBLEMS.map(p => `<div class="card prob"><h3>${esc(p[0])}</h3><div class="small mut">${esc(p[1])}</div><div class="pfix"><b>Fix in Cutline:</b> ${esc(p[2])}</div></div>`).join('');
  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 }); $$('.rv').forEach(el => io.observe(el));
  // typer demo
  const lines = ['Most people get compound interest wrong.', 'Here is the one rule that changes everything.', 'Start with $10 a week and watch what happens…']; let li = 0, ci = 0; const ty = $('#typer');
  setInterval(() => { if (VIEW !== 'home') return; const full = lines.slice(0, li).join('\n') + (li < lines.length ? '\n' + lines[li].slice(0, ci) : ''); ty.textContent = full.trim(); if (li < lines.length) { ci++; if (ci > lines[li].length) { li++; ci = 0; } } else if (++ci > 40) { li = 0; ci = 0; } }, 55);
  // live mini canvases
  const minis = [['#stepCv', (x, W, H, T) => { const seq = ['stickman', 'flat', 'kinetic', 'clay']; const s = seq[Math.floor(T / 3) % 4]; const c = heroClip(s, 1); renderClip(x, W, H, c, T % 3 + .3, null); }],
    ['#bxCast', (x, W, H, T) => { const c = heroClip('flat', 0); renderClip(x, W, H, c, T % c.dur, null); drawCaptions(x, W, H, c.words, T % c.dur, { style: 'amber' }, pal()); }],
    ['#bxLib', (x, W, H, T) => { const ids = ['neonstat', 'phone', 'lt_split', 'calendar', 'subscribe', 'checklist']; const a = ASSET_BY_ID[ids[Math.floor(T / 3.6) % ids.length]]; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2b2f3c'); g.addColorStop(1, '#13151b'); x.fillStyle = g; x.fillRect(0, 0, W, H); a.draw(x, W, H, Math.min(T % 3.6, a.dur - .05), Math.max(a.dur, 3.6), { ...a.def }, pal()); }],
    ['#bxRadar', (x, W, H, T) => { x.fillStyle = '#0B0C0F'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * H / 5); x.lineTo(W, i * H / 5); x.stroke(); } const pts = []; for (let i = 0; i <= 60; i++) pts.push([i / 60 * W, H * (.18 + .55 * (i / 60) ** .7 + .08 * Math.sin(i * .5) + (i > 28 && i < 34 ? .16 : 0))]);
      const k2 = (T % 4) / 4; x.strokeStyle = '#3DDC97'; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => { if (i / 60 <= k2) i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.stroke(); if (k2 > .5) { x.fillStyle = 'rgba(255,90,54,.18)'; x.fillRect(W * .46, 0, W * .1, H); x.fillStyle = '#FF5A36'; x.font = '700 15px Inter'; x.fillText('Drop-off · 0:31 · static shot', W * .47, 22); } }],
    ['#bxThumb', (x, W, H, T) => { if (x._done) return; drawThumb(x, W, H, { ...TH, bg: 'stock', stock: 'neon', tpl: 'split', head: 'I TRIED IT FOR 30 DAYS', sub: 'NOBODY TALKS ABOUT THIS', font: 'Anton', c1: '#ffffff', c2: '#FFD23D', c3: '#000000', subj: 'rocket', char: 'none', arrow: true, circle: false, glow: true, dark: true, sz: 1 }); x._done = true; }]];
  const vis = new Map(); const mio = new IntersectionObserver(es => es.forEach(e => vis.set(e.target, e.isIntersecting))); minis.forEach(([sel]) => mio.observe($(sel)));
  let last = 0; const loop = now => { if (VIEW === 'home' && now - last > 45) { last = now; const T = now / 1000; minis.forEach(([sel, fn]) => { const cv = $(sel); if (!vis.get(cv)) return; try { fn(cv.getContext('2d'), cv.width, cv.height, T); } catch (e) { } }); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  // AI settings
  const m = $('#aiModal'); $('#aiBadge').onclick = () => { $('#aiProv').value = AIS.provider || 'gemini'; $('#aiKey').value = AIS.key || ''; $('#aiModel').value = AIS.model || ''; $('#aiUrl').value = AIS.url || ''; $('#aiUrlWrap').hidden = $('#aiProv').value !== 'openai'; m.classList.add('on'); };
  $('#aiProv').onchange = () => $('#aiUrlWrap').hidden = $('#aiProv').value !== 'openai'; $('#aiClose').onclick = () => m.classList.remove('on');
  $('#aiSave').onclick = () => { AIS.provider = $('#aiProv').value; AIS.key = $('#aiKey').value.trim(); AIS.model = $('#aiModel').value.trim(); AIS.url = $('#aiUrl').value.trim(); try { localStorage.setItem('cut_ai', JSON.stringify(AIS)); } catch (e) { } m.classList.remove('on'); updateAiBadge(); toast(AIS.key ? 'AI connected: ' + aiLabel() : 'AI disconnected', 'ok'); };
  $('#aiClear').onclick = () => { delete AIS.key; try { localStorage.setItem('cut_ai', JSON.stringify(AIS)); } catch (e) { } m.classList.remove('on'); updateAiBadge(); };
}
