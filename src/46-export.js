/* ============ IN-BROWSER MP4 EXPORT (brief section 10) ============
   frame-accurate: every frame is drawn by the same compositor as the preview, encoded with WebCodecs through the
   open-source mediabunny muxer (avc -> vp9 -> av1), audio mixed offline (voice + music + sfx + clips) to AAC/Opus. */
const MB_URL = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.5/dist/bundles/mediabunny.min.mjs';
let _mb = null; async function mediabunny() { if (!_mb) _mb = import(MB_URL); return _mb; }
/* mix the whole soundtrack offline, fast and exact */
async function renderAudioOffline(dur, sr = 48000) { const off = new OfflineAudioContext(2, Math.ceil((dur + .2) * sr), sr);
  const saved = { ctx: AU.ctx, master: AU.master, musicBus: AU.musicBus, voiceBus: AU.voiceBus, sfxBus: AU.sfxBus, nb: AU.nb }; const savedCtxFn = audioCtx; const savedSrcs = PLAY.srcs; const savedMusic = P.music.on;
  try { const master = off.createDynamicsCompressor(); master.threshold.value = -10; master.ratio.value = 3; master.connect(off.destination);
    const mk = v => { const g = off.createGain(); g.gain.value = v; g.connect(master); return g; }; AU.ctx = off; AU.master = master; AU.voiceBus = mk(1); AU.sfxBus = mk(.8); AU.musicBus = mk(1); AU.nb = null; audioCtx = () => off; PLAY.srcs = [];
    P.music.on = false; startAudio(0); P.music.on = savedMusic;
    // music scheduled for the whole length up front (the live player uses a timer, which an offline context never fires)
    if (P.music.on && P.music.genre && typeof MusicPlayer !== 'undefined') { const mp = new MusicPlayer(P.music.genre, P.music.vol ?? .35); mp.out = off.createGain(); mp.out.gain.value = mp.vol; mp.out.connect(AU.musicBus); mp.beat = 60 / mp.g.bpm; for (let st = 0, t = 0; t < dur; st++, t = st * mp.beat / 2) mp.sched(st, t);
      // ducking under the voice
      if (P.music.duck !== false) { const segs = P.vo && P.vo.segs ? P.vo.segs : P.tracks.video.filter(c => c.text && c.kind !== 'media').map(c => [c.start, c.start + c.dur]); const g = AU.musicBus.gain; g.setValueAtTime(1, 0); segs.forEach(([a, b]) => { g.setTargetAtTime(.35, Math.max(0, a - .1), .08); g.setTargetAtTime(1, b + .1, .25); }); }
      if (P.music.fadeOut !== false) AU.musicBus.gain.setTargetAtTime(0, Math.max(0, dur - 1.2), .4); }
    P.tracks.video.forEach(c => { if (c.sfxIn && c.start > 0) playSfx(c.sfxIn, c.start, .45); }); P.tracks.audio.forEach(a => { if (a.kind === 'sfx') playSfx(a.sfx, a.start, a.vol ?? .8); });
    const buf = await off.startRendering(); return buf;
  } finally { Object.assign(AU, saved); audioCtx = savedCtxFn; PLAY.srcs = savedSrcs; P.music.on = savedMusic; } }
/* wait until every video element that the frame needs has finished seeking */
async function settleMedia(t) { syncMedia(t, false); const els = Object.values(MEDIA).filter(m => m.type === 'video' && m.el && m.el.seeking).map(m => m.el); if (!els.length) return;
  await Promise.race([Promise.all(els.map(el => new Promise(r => el.addEventListener('seeked', r, { once: true })))), new Promise(r => setTimeout(r, 1500))]); }
async function exportMP4(res = 720, onProg, signal) {
  if (!window.VideoEncoder || !window.OfflineAudioContext) throw new Error('nocodecs');
  const mb = await mediabunny(); try { await Promise.all([preloadFluent(P.tracks.video.flatMap(c => c.props || []), 6000), preloadKits(P.tracks.video, 15000)]); } catch (_) {}
  const [bw, bh] = ASPECTS[P.aspect]; let r = res; let W, H; const size = rr => { const sc = rr / Math.min(bw, bh); return [Math.round(bw * sc / 2) * 2, Math.round(bh * sc / 2) * 2]; }; [W, H] = size(r);
  const rate = r >= 2160 ? 30e6 : r >= 1080 ? 8e6 : 4e6; let codec = null; for (const c of ['avc', 'vp9', 'av1']) { if (await mb.canEncodeVideo(c, { width: W, height: H, bitrate: rate })) { codec = c; break; } }
  if (!codec && r > 1080) { r = 1080; [W, H] = size(r); toast('4K encoding is not available on this device, exporting 1080p', 'err'); for (const c of ['avc', 'vp9', 'av1']) if (await mb.canEncodeVideo(c, { width: W, height: H, bitrate: 8e6 })) { codec = c; break; } }
  if (!codec) throw new Error('nocodecs'); const acodec = (await mb.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: 48000, bitrate: 160e3 })) ? 'aac' : 'opus';
  const dur = projDur(); onProg && onProg(0, 'Mixing sound…'); const audio = await renderAudioOffline(dur);
  const cv = makeCanvas(W, H), ctx = cv.getContext('2d'); const fmt = codec === 'avc' || acodec === 'aac' ? new mb.Mp4OutputFormat({ fastStart: 'in-memory' }) : new mb.WebMOutputFormat();
  const out = new mb.Output({ format: fmt, target: new mb.BufferTarget() }); const vs = new mb.CanvasSource(cv, { codec, bitrate: r >= 2160 ? 30e6 : r >= 1080 ? 8e6 : 4e6, keyFrameInterval: 2 }); out.addVideoTrack(vs, { frameRate: 30 });
  const as = new mb.AudioBufferSource({ codec: acodec, bitrate: 160e3 }); out.addAudioTrack(as); await out.start();
  const fps = 30, n = Math.ceil(dur * fps); const eng = P.voice.engine; const wasOn = PLAY.on; if (wasOn) pause();
  try { for (let i = 0; i < n; i++) { if (signal && signal.aborted) { await out.cancel(); throw new Error('cancelled'); } const t = Math.min(i / fps, dur - .001); await settleMedia(t); composeFrame(ctx, W, H, t); await vs.add(i / fps, 1 / fps); if (i % 10 === 0) { onProg && onProg(i / n * .95); await new Promise(r2 => setTimeout(r2, 0)); } }
    await as.add(audio); await out.finalize(); } finally { P.voice.engine = eng; Object.values(MEDIA).forEach(m => { if (m.type === 'video' && m.el && !m.el.paused) m.el.pause(); }); }
  onProg && onProg(1); const ext = fmt instanceof mb.Mp4OutputFormat ? 'mp4' : 'webm'; return { blob: new Blob([out.target.buffer], { type: ext === 'mp4' ? 'video/mp4' : 'video/webm' }), ext, codec, res: r }; }
