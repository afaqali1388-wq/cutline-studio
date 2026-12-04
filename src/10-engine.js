/* ============ PROJECT MODEL, COMPOSITOR, PLAYER, EXPORT ============ */
const MEDIA = {};
const TEXT_STYLES = new Set(['explainer', 'stickman', 'doodle', 'sketch', 'kinetic', 'minimal', 'motion', 'depth25', 'flat', 'city3d', 'clay', 'data3d']);
const ASSET_ZONE = { lt_bar: 'bottom', lt_glass: 'bottom', lt_split: 'bottom', lt_underline: 'bottom', subscribe: 'bottom', breaking: 'bottom', handle: 'top', comment: 'top', glassnote: 'top', counter: 'center', progress: 'center', statcard: 'center', ring: 'center', linechart: 'center', versus: 'full', checklist: 'center', countdown: 'center', chapter: 'full', quote: 'full', bignum: 'center', calendar: 'center', neonstat: 'full', phone: 'center', burst: 'center', like: 'center', callout: 'mid', pin: 'mid' }; // id -> {type, el, url, name, buf, dur, peaks}
const ASPECTS = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080], '4:5': [864, 1080] };
const GRADES = { none: 'None', teal: 'Teal & orange', warm: 'Golden hour', noir: 'Noir B&W', vintage: 'Vintage film', vivid: 'Vivid pop', cool: 'Cool night', fade: 'Matte fade' };
const TRANSITIONS = { cut: 'Cut', fade: 'Cross-fade', dip: 'Dip to black', slide: 'Slide push', slideLeft: 'Slide left', slideUp: 'Slide up', zoom: 'Zoom punch', zoomIn: 'Zoom in', zoomBlur: 'Zoom blur', whip: 'Whip pan', wipe: 'Shape wipe', glitch: 'Glitch', flash: 'Flash', cube: 'Cube turn', flip3d: '3D flip', spin: 'Spin', doors: 'Doors', diamond: 'Diamond reveal', circle: 'Circle reveal', maskBox: 'Box reveal', maskBars: 'Bars reveal', leak: 'Light leak' };
function newProject(name = 'Untitled video') {
  return { id: uid(), name, aspect: '16:9', palette: 'Creator Pop', fx: { grade: 'none', vignette: .25, grain: .04, letterbox: false }, music: { genre: 'lofi', vol: .35, duck: true, on: true },
    captions: { on: true, style: 'amber', pos: 'bottom', color: '', size: 1, words: 3 }, voice: { engine: 'browser' }, tracks: { video: [], titles: [], overlays: [], audio: [] } };
}
let P = newProject(); let SEL = null; const HIST = { u: [], r: [] };
function snapshot() { HIST.u.push(JSON.stringify(P)); if (HIST.u.length > 80) HIST.u.shift(); HIST.r = []; saveLocal(); }
function undo() { if (!HIST.u.length) return; HIST.r.push(JSON.stringify(P)); P = JSON.parse(HIST.u.pop()); refreshAll(); }
function redo() { if (!HIST.r.length) return; HIST.u.push(JSON.stringify(P)); P = JSON.parse(HIST.r.pop()); refreshAll(); }
function saveLocal() { try { localStorage.setItem('s2v_project', JSON.stringify(P)); } catch (e) { } }
function pal() { return PALETTES[P.palette] || PALETTES['Creator Pop']; }
function projDur() { let d = 0; const T = P.tracks; [...T.video, ...T.titles, ...T.overlays, ...T.audio].forEach(c => d = Math.max(d, c.start + c.dur)); return Math.max(d, 1); }
function reflow() { let t = 0; P.tracks.video.sort((a, b) => a.start - b.start).forEach(c => { c.start = t; t += c.dur; }); }
function clipAt(t) { const v = P.tracks.video; for (let i = 0; i < v.length; i++) if (t >= v[i].start && t < v[i].start + v[i].dur) return [v[i], i]; return [v[v.length - 1], v.length - 1]; }
/* ---------- render a single visual clip ---------- */
function renderClip(ctx, W, H, c, lt, behind) {
  const t = clamp(lt / c.dur), sc = { ...c, dur: c.dur }; const p = c.palette ? PALETTES[c.palette] : pal();
  const style = c.kind === 'media' ? 'media' : c.style;
  ctx.save();
  if (style === 'media') { const m = MEDIA[c.mediaId]; if (m && m.el) renderMedia(ctx, W, H, m.el, camAt(c.cam || 'dollyIn', t, lt, c.camInt ?? 1), m.type === 'image' && c.depth3d !== false, { behind }); else { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H); behind && behind(); } }
  else if ((style === 'stockimg' || style === 'stockvid') && c.mediaId && MEDIA[c.mediaId] && MEDIA[c.mediaId].ready && renderCine(ctx, W, H, MEDIA[c.mediaId], c, lt)) { if (c.film) filmLook(ctx, W, H); behind && behind(); }
  else if (style === 'stockimg' || style === 'stockvid') { renderStock(ctx, W, H, c.stock || 'city', c.seed, camAt(c.cam || 'dollyIn', t, lt, c.camInt ?? 1), { behind, loop: style === 'stockvid' ? (c.loop || LOOP_FOR[c.stock]) : null, tm: lt }); }
  else if (RENDER2D[style]) { const cuts = false && c.dur > 2.6; if (cuts) { const k = Math.floor(lt / 1.7), z = [1, 1.22, 1.1, 1.3][(k + (c.seed || 0)) % 4] * (1 + .04 * (1 - E.out(clamp((lt - k * 1.7) / .25)))); const fx = [.5, .4, .62, .5][(k + (c.seed || 0)) % 4] * W, fy = [.5, .45, .52, .4][(k + (c.seed || 0)) % 4] * H; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-clamp(fx, W / 2 / z, W - W / 2 / z), -clamp(fy, H / 2 / z, H - H / 2 / z)); } RENDER2D[style](ctx, W, H, sc, t, lt, p); behind && behind(); }
  else { render3D(ctx, W, H, sc, t, lt, p); behind && behind(); }
  ctx.restore();
  if (c.adj && (c.adj.b || c.adj.c || c.adj.s)) applyFilter(ctx, W, H, `brightness(${1 + (c.adj.b || 0)}) contrast(${1 + (c.adj.c || 0)}) saturate(${1 + (c.adj.s || 0)})`);
}
let _gtmp = null;
function applyFilter(ctx, W, H, f) { if (!_gtmp || _gtmp.width !== W || _gtmp.height !== H) _gtmp = makeCanvas(W, H); const g = _gtmp.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(ctx.canvas, 0, 0); ctx.save(); ctx.filter = f; ctx.drawImage(_gtmp, 0, 0); ctx.restore(); }
function applyGrade(ctx, W, H, grade) {
  if (!grade || grade === 'none') return; const ov = (col, op, a) => { ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  switch (grade) {
    case 'teal': applyFilter(ctx, W, H, 'contrast(1.12) saturate(1.1)'); ov('#00727A', 'soft-light', .45); ov('#FF8A3D', 'overlay', .12); break;
    case 'warm': ov('#FFB347', 'soft-light', .4); applyFilter(ctx, W, H, 'contrast(1.05) saturate(1.15)'); break;
    case 'noir': applyFilter(ctx, W, H, 'grayscale(1) contrast(1.35)'); break;
    case 'vintage': applyFilter(ctx, W, H, 'sepia(.35) contrast(.92) saturate(.85)'); ov('#3A2A10', 'lighten', .18); break;
    case 'vivid': applyFilter(ctx, W, H, 'saturate(1.45) contrast(1.1)'); break;
    case 'cool': ov('#2B5BD7', 'soft-light', .4); applyFilter(ctx, W, H, 'contrast(1.08)'); break;
    case 'fade': ov('#2a2a33', 'lighten', .22); applyFilter(ctx, W, H, 'contrast(.9) saturate(.85)'); break;
  }
}
const _trA = {}, _trB = {};
function trCanvas(store, W, H) { if (!store.c || store.c.width !== W || store.c.height !== H) store.c = makeCanvas(W, H); return store.c; }
/* ---------- full frame compositor ---------- */
function composeFrame(ctx, W, H, t, opt = {}) {
  const p = pal(); ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const v = P.tracks.video; if (!v.length) { ctx.fillStyle = '#16161c'; ctx.fillRect(0, 0, W, H); ctx.restore(); return; }
  const [c, i] = clipAt(t); const lt = t - c.start;
  const behindTitles = () => P.tracks.titles.forEach(ti => { if (TEXT_STYLES.has(c.style)) return; if (ti.layer === 'behind' && t >= ti.start && t < ti.start + ti.dur) drawTitle(ctx, W, H, ti, t - ti.start, p); });
  const layered = c.kind === 'media' || c.style === 'stockimg' || c.style === 'stockvid' || c.style === 'depth25';
  const tr = c.transition || 'cut', trd = c.trDur || .5, prev = v[i - 1];
  if (tr !== 'cut' && prev && lt < trd) {
    const k = E.inOut(lt / trd); const A = trCanvas(_trA, W, H), B = trCanvas(_trB, W, H), a = A.getContext('2d'), b = B.getContext('2d');
    renderClip(a, W, H, prev, prev.dur - .001 + lt * .5, null); renderClip(b, W, H, c, lt, null);
    switch (tr) {
      case 'fade': ctx.drawImage(A, 0, 0); ctx.globalAlpha = k; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; break;
      case 'dip': ctx.globalAlpha = k < .5 ? 1 - k * 2 : (k - .5) * 2; ctx.drawImage(k < .5 ? A : B, 0, 0); ctx.globalAlpha = 1; break;
      case 'slide': ctx.drawImage(A, -W * k, 0); ctx.drawImage(B, W * (1 - k), 0); break;
      case 'zoom': { const s = k < .5 ? 1 + k * 1.2 : 1.6 - (k - .5) * 1.2; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); ctx.drawImage(k < .5 ? A : B, 0, 0); ctx.restore(); ctx.fillStyle = `rgba(255,255,255,${(1 - Math.abs(k - .5) * 2) * .5})`; ctx.fillRect(0, 0, W, H); break; }
      case 'whip': { ctx.save(); ctx.filter = `blur(${Math.round((1 - Math.abs(k - .5) * 2) * 24)}px)`; ctx.drawImage(A, -W * k * 1.2, 0); ctx.drawImage(B, W * (1 - k) * 1.2, 0); ctx.restore(); break; }
      case 'wipe': ctx.drawImage(k < .5 ? A : B, 0, 0); ASSET_BY_ID.wipe.draw(ctx, W, H, k, 1, {}, p); break;
      case 'glitch': ctx.drawImage(k < .5 ? A : B, 0, 0); ASSET_BY_ID.glitchfx.draw(ctx, W, H, lt, 1, {}, p); break;
      case 'slideLeft': ctx.drawImage(A, -W * k * .3, 0); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.drawImage(B, W * (1 - k), 0); ctx.restore(); break;
      case 'slideUp': ctx.drawImage(A, 0, -H * k * .3); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.drawImage(B, 0, H * (1 - k)); ctx.restore(); break;
      case 'zoomIn': { ctx.drawImage(A, 0, 0); const s2 = 1.35 - .35 * k; ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.6); ctx.translate(W / 2, H / 2); ctx.scale(s2, s2); ctx.translate(-W / 2, -H / 2); ctx.drawImage(B, 0, 0); ctx.restore(); break; }
      case 'zoomBlur': { const first = k < .5, q = first ? k * 2 : (1 - k) * 2; const s2 = 1 + q * .5; ctx.save(); ctx.filter = `blur(${Math.round(q * 18)}px)`; ctx.translate(W / 2, H / 2); ctx.scale(s2, s2); ctx.translate(-W / 2, -H / 2); ctx.drawImage(first ? A : B, 0, 0); ctx.restore(); break; }
      case 'flash': ctx.drawImage(k < .5 ? A : B, 0, 0); ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - Math.abs(k - .5) * 3)})`; ctx.fillRect(0, 0, W, H); break;
      case 'cube': { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const wa = W * (1 - k), wb = W * k; ctx.drawImage(A, 0, 0, W, H, 0, H * .04 * k, wa, H * (1 - .08 * k)); ctx.fillStyle = `rgba(0,0,0,${k * .5})`; ctx.fillRect(0, 0, wa, H); ctx.drawImage(B, 0, 0, W, H, wa, H * .04 * (1 - k), wb, H * (1 - .08 * (1 - k))); ctx.fillStyle = `rgba(0,0,0,${(1 - k) * .5})`; ctx.fillRect(wa, 0, wb, H); break; }
      case 'flip3d': { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const first = k < .5, sx = Math.max(.02, Math.abs(Math.cos(k * Math.PI))); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sx, 1 - (1 - sx) * .08); ctx.translate(-W / 2, -H / 2); ctx.drawImage(first ? A : B, 0, 0); ctx.restore(); break; }
      case 'spin': { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const first = k < .5, q = first ? k * 2 : 1 - (k - .5) * 2; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate((first ? 1 : -1) * q * Math.PI * .5); const s2 = 1 - q * .6; ctx.scale(s2, s2); ctx.translate(-W / 2, -H / 2); ctx.drawImage(first ? A : B, 0, 0); ctx.restore(); break; }
      case 'doors': { ctx.drawImage(B, 0, 0); const o = W / 2 * k; ctx.drawImage(A, 0, 0, W / 2, H, -o, 0, W / 2, H); ctx.drawImage(A, W / 2, 0, W / 2, H, W / 2 + o, 0, W / 2, H); break; }
      case 'diamond': case 'circle': case 'maskBox': { ctx.drawImage(A, 0, 0); ctx.save(); ctx.beginPath(); const R = Math.hypot(W, H) * .55 * k;
        if (tr === 'circle') ctx.arc(W / 2, H / 2, R, 0, TAU); else if (tr === 'diamond') { ctx.moveTo(W / 2, H / 2 - R * 1.4); ctx.lineTo(W / 2 + R * 1.4, H / 2); ctx.lineTo(W / 2, H / 2 + R * 1.4); ctx.lineTo(W / 2 - R * 1.4, H / 2); ctx.closePath(); } else ctx.rect(W / 2 - W / 2 * k, H / 2 - H / 2 * k, W * k, H * k);
        ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); break; }
      case 'maskBars': { ctx.drawImage(A, 0, 0); const n = 7, bw = W / n; for (let j = 0; j < n; j++) { const q = clamp(k * 1.6 - j * .09); if (q <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(j * bw, H * (1 - q), bw + 1, H * q); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); } break; }
      case 'leak': { ctx.drawImage(A, 0, 0); ctx.globalAlpha = k; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; const a2 = Math.max(0, 1 - Math.abs(k - .5) * 2); const g = ctx.createRadialGradient(W * (.2 + k * .6), H * .3, 0, W * (.2 + k * .6), H * .3, Math.max(W, H) * .8); g.addColorStop(0, `rgba(255,190,120,${a2 * .85})`); g.addColorStop(.5, `rgba(255,90,60,${a2 * .35})`); g.addColorStop(1, 'rgba(255,60,30,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); break; }
      default: ctx.drawImage(A, 0, 0); ctx.globalAlpha = k; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1;
    }
    behindTitles();
  } else renderClip(ctx, W, H, c, lt, layered ? behindTitles : null);
  if (!layered && !(tr !== 'cut' && prev && lt < trd)) behindTitles();
  applyGrade(ctx, W, H, c.grade || P.fx.grade);
  /* ---- text zone manager: captions own the bottom strip; one headline layer at a time; nothing stacks ---- */
  const vc = v.find(x => t >= x.start && t < x.start + x.dur); const capsOn = P.captions.on && vc && vc.words && vc.words.length && !vc.noCaps && vc.style !== 'kinetic';
  const actO = P.tracks.overlays.filter(o => t >= o.start && t < o.start + o.dur && ASSET_BY_ID[o.assetId]);
  const bigText = actO.some(o => ['center', 'full'].includes(ASSET_ZONE[o.assetId]));
  actO.forEach(o => { const a = ASSET_BY_ID[o.assetId], z = ASSET_ZONE[o.assetId] || 'none'; ctx.save(); if (z === 'bottom' && capsOn && P.captions.pos !== 'top') ctx.translate(0, -H * (H > W ? .15 : .17)); if (z === 'center' && TEXT_STYLES.has(c.style)) { ctx.restore(); return; } a.draw(ctx, W, H, t - o.start, o.dur, { ...a.def, ...o.o }, p); ctx.restore(); });
  if (!bigText && !TEXT_STYLES.has(c.style)) P.tracks.titles.forEach(ti => { if (ti.layer !== 'behind' && t >= ti.start && t < ti.start + ti.dur) drawTitle(ctx, W, H, capsOn && ti.pos === 'bottom' ? { ...ti, pos: 'top' } : ti, t - ti.start, p); });
  if (capsOn) { const fullO = actO.some(o => ASSET_ZONE[o.assetId] === 'full'); if (!fullO) drawCaptions(ctx, W, H, vc.words, t - vc.start, P.captions, p); }
  if (P.fx.letterbox) ASSET_BY_ID.letterbox.draw(ctx, W, H, 2, 5, {}, p);
  if (P.fx.vignette > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${P.fx.vignette})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (P.fx.grain > 0) drawGrain(ctx, W, H, P.fx.grain, t);
  if (typeof drawBrand === 'function') drawBrand(ctx, W, H, t);
  if (opt.safe) drawSafe(ctx, W, H);
  ctx.restore();
}
let _grain = null;
function drawGrain(ctx, W, H, a, t) { if (!_grain) { _grain = makeCanvas(256, 256); const g = _grain.getContext('2d'), id = g.createImageData(256, 256); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; const ox = Math.floor(t * 97 % 256), oy = Math.floor(t * 61 % 256); ctx.fillStyle = ctx.createPattern(_grain, 'repeat'); ctx.translate(-ox, -oy); ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore(); }
function drawSafe(ctx, W, H) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([8, 6]); ctx.lineWidth = 1.5; if (H > W) { ctx.strokeRect(W * .06, H * .12, W * .74, H * .64); ctx.fillStyle = 'rgba(255,60,60,.12)'; ctx.fillRect(W * .82, H * .45, W * .18, H * .4); ctx.fillRect(0, H * .82, W, H * .18); ctx.font = '600 14px Inter'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText('Shorts UI zone', 10, H * .86); } else { ctx.strokeRect(W * .05, H * .05, W * .9, H * .9); ctx.strokeRect(W * .1, H * .1, W * .8, H * .8); ctx.fillStyle = 'rgba(255,60,60,.12)'; ctx.fillRect(W * .86, H * .86, W * .14, H * .14); } ctx.restore(); }
/* ---------- media sync ---------- */
function syncMedia(t, playing) {
  const v = P.tracks.video; const active = new Set();
  v.forEach(c => { if (c.kind !== 'media') { const m = c.mediaId && MEDIA[c.mediaId]; if (!m || !m.stock || m.type !== 'video' || !m.ready) return; const inClip = t >= c.start - .3 && t < c.start + c.dur; if (!inClip) return; active.add(m.el); const d = m.el.duration || 10; const want = Math.max(0, t - c.start) % Math.max(.5, d - .1); m.el.muted = true;
      if (Math.abs(m.el.currentTime - want) > (playing ? .35 : .04)) { try { m.el.currentTime = want; } catch (e) { } } if (playing && t >= c.start && m.el.paused) m.el.play().catch(() => { }); if (!playing && !m.el.paused) m.el.pause(); return; }
    const m = MEDIA[c.mediaId]; if (!m || m.type !== 'video') return; const inClip = t >= c.start - .3 && t < c.start + c.dur; if (inClip) { active.add(m.el); const want = (c.mediaIn || 0) + Math.max(0, t - c.start) * (c.speed || 1); m.el.playbackRate = c.speed || 1; m.el.muted = !!c.mute; if (m.gain) m.gain.gain.value = c.mute ? 0 : (c.vol ?? 1);
    if (Math.abs(m.el.currentTime - want) > (playing ? .3 : .04)) { try { m.el.currentTime = Math.min(want, (m.el.duration || want) - .05); } catch (e) { } }
    if (playing && t >= c.start && m.el.paused) m.el.play().catch(() => { }); if (!playing && !m.el.paused) m.el.pause(); } });
  Object.values(MEDIA).forEach(m => { if (m.type === 'video' && !active.has(m.el) && !m.el.paused) m.el.pause(); });
}
function routeMediaAudio(m) { const ctx = audioCtx(); if (!ctx || m.gain) return; try { const s = ctx.createMediaElementSource(m.el); m.gain = ctx.createGain(); s.connect(m.gain); m.gain.connect(AU.voiceBus); } catch (e) { } }
/* ---------- player ---------- */
const PLAY = { on: false, t: 0, t0: 0, c0: 0, raf: 0, srcs: [], spoken: new Set(), music: null, onFrame: null };
function voIntervals() { const out = []; P.tracks.audio.forEach(a => { if (a.kind === 'vo') { const m = MEDIA[a.mediaId]; if (m && m.segs) m.segs.forEach(s => { const st = a.start + s.s - (a.in || 0); if (st + (s.e - s.s) > a.start) out.push([Math.max(a.start, st), st + (s.e - s.s)]); }); else out.push([a.start, a.start + a.dur]); } });
  if (!out.length && P.voice.engine !== 'none') P.tracks.video.forEach(c => { if (c.text && c.kind !== 'media') out.push([c.start, c.start + c.dur]); }); return out; }
function startAudio(t) {
  const ctx = audioCtx(); if (!ctx) return; if (ctx.state === 'suspended' && !(window.OfflineAudioContext && ctx instanceof OfflineAudioContext)) ctx.resume(); const now = ctx.currentTime + .05;
  if (P.music.on && P.music.genre !== 'none') { PLAY.music = new MusicPlayer(P.music.genre, P.music.vol); PLAY.music.start(t); if (P.music.duck) { voIntervals().forEach(([a, b]) => { if (b < t) return; const s = now + Math.max(0, a - t), e = now + Math.max(0, b - t); PLAY.music.out.gain.setTargetAtTime(P.music.vol * .32, s, .12); PLAY.music.out.gain.setTargetAtTime(P.music.vol, e, .3); }); } }
  P.tracks.audio.forEach(a => {
    if (a.kind === 'sfx') return;
    const m = MEDIA[a.mediaId]; if (!m || !m.buf || a.start + a.dur < t) return; const s = ctx.createBufferSource(); s.buffer = m.buf; const g = ctx.createGain(); g.gain.value = (a.vol ?? 1) * (a.norm || 1); s.connect(g); g.connect(a.kind === 'music' ? AU.musicBus : AU.voiceBus);
    const off = (a.in || 0) + Math.max(0, t - a.start); const when = now + Math.max(0, a.start - t); s.start(when, off, Math.max(.01, a.dur - Math.max(0, t - a.start))); PLAY.srcs.push(s);
  });
  if (P.vo && P.vo.on && VOICEBUF.__vo && t < VOICEBUF.__vo.duration) { const s = ctx.createBufferSource(); s.buffer = VOICEBUF.__vo; s.connect(AU.voiceBus); s.start(now, Math.max(0, t)); PLAY.srcs.push(s); }
  P.tracks.video.forEach(c => { if (c.vbuf && VOICEBUF[c.id] && c.start + c.dur > t) { const s = ctx.createBufferSource(); s.buffer = VOICEBUF[c.id]; s.connect(AU.voiceBus); const off = Math.max(0, t - c.start - (c.vlead || .15)); if (off < s.buffer.duration) { s.start(now + Math.max(0, c.start + (c.vlead || .15) - t), off); PLAY.srcs.push(s); } } });
}
const VOICEBUF = {};
function stopAudio() { PLAY.srcs.forEach(s => { try { s.stop(); } catch (e) { } }); PLAY.srcs = []; if (PLAY.music) PLAY.music.stop(); PLAY.music = null; stopVoices(); }
function play(from) {
  if (PLAY.on) return; const ctx = audioCtx(); PLAY.on = true; PLAY.t0 = from ?? PLAY.t; if (PLAY.t0 >= projDur() - .05) PLAY.t0 = 0; PLAY.c0 = ctx ? ctx.currentTime : performance.now() / 1000; PLAY.spoken = new Set();
  startAudio(PLAY.t0); const loop = () => { if (!PLAY.on) return; const now = ctx ? ctx.currentTime : performance.now() / 1000; PLAY.t = PLAY.t0 + (now - PLAY.c0);
    if (PLAY.t >= projDur()) { pause(); PLAY.t = projDur(); PLAY.onFrame && PLAY.onFrame(PLAY.t); return; }
    liveVoice(PLAY.t); sfxCross(PLAY.t); syncMedia(PLAY.t, true); PLAY.onFrame && PLAY.onFrame(PLAY.t); PLAY.raf = requestAnimationFrame(loop); };
  loop();
}
function pause() { _sfxLast = -1; PLAY.on = false; cancelAnimationFrame(PLAY.raf); stopAudio(); syncMedia(PLAY.t, false); }
function seek(t) { const was = PLAY.on; if (was) pause(); PLAY.t = clamp(t, 0, projDur()); syncMedia(PLAY.t, false); PLAY.onFrame && PLAY.onFrame(PLAY.t); if (was) play(); }
/* speak scene text live (browser / Claude voice) when playhead enters a scene */
let _sfxLast = -1;
function sfxCross(t) { if (_sfxLast < 0 || t < _sfxLast || t - _sfxLast > .5) { _sfxLast = t; return; } const a0 = _sfxLast; _sfxLast = t;
  P.tracks.video.forEach(c => { if (c.sfxIn && c.start > a0 && c.start <= t) playSfx(c.sfxIn, 0, .45); });
  P.tracks.audio.forEach(a => { if (a.kind === 'sfx' && a.start > a0 && a.start <= t) playSfx(a.sfx, 0, a.vol ?? .8); }); }
function liveVoice(t) {
  const eng = P.voice.engine; if (eng !== 'browser' && eng !== 'claude') return;
  if (P.vo && P.vo.on && VOICEBUF.__vo) return;
  P.tracks.video.forEach(c => { if (!c.text || c.kind === 'media' || c.vbuf || PLAY.spoken.has(c.id)) return; if (t >= c.start && t < c.start + Math.min(.4, c.dur)) { PLAY.spoken.add(c.id);
    if (eng === 'browser') { try { speechSynthesis.cancel(); } catch (e) { } speakBrowser(c.text).catch(() => { }); }
    else if (VOICE.claude) VOICE.claude.speak(c.text, { voice: VOICE.cVoice, rate: VOICE.rate }).catch(() => { }); } });
}
/* ---------- export (real-time capture: canvas + mixed audio) ---------- */
async function exportVideo(res = 720, onProg, signal) {
  try { await Promise.all([preloadFluent(P.tracks.video.flatMap(c => c.props || []), 6000), preloadKits(P.tracks.video, 15000)]); } catch (_) {}
  const [bw, bh] = ASPECTS[P.aspect]; const sc = res / Math.min(bw, bh); const W = Math.round(bw * sc / 2) * 2, H = Math.round(bh * sc / 2) * 2;
  const cv = makeCanvas(W, H), ctx = cv.getContext('2d'); const ac = audioCtx(); if (ac.state === 'suspended') await ac.resume();
  const stream = cv.captureStream(30); AU.dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
  const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error('Recording is not supported in this browser');
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: res >= 1080 ? 12e6 : 6e6 }); const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const dur = projDur(); const eng = P.voice.engine; if (eng === 'browser' || eng === 'claude') P.voice.engine = 'none-export';
  return new Promise((resolve, reject) => {
    rec.onstop = () => { P.voice.engine = eng; resolve(new Blob(chunks, { type: mime.split(';')[0] })); };
    rec.start(250); const t0 = ac.currentTime; startAudio(0); PLAY.t = 0;
    const step = () => { const t = ac.currentTime - t0; if (signal && signal.aborted) { stopAudio(); rec.stop(); return; } syncMedia(t, true); sfxCross(t); composeFrame(ctx, W, H, Math.min(t, dur - .001)); onProg && onProg(t / dur);
      if (t >= dur) { stopAudio(); syncMedia(t, false); setTimeout(() => rec.stop(), 200); return; } requestAnimationFrame(step); };
    step();
  });
}
