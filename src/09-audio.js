/* ============ AUDIO: mixer, generative music, SFX, analysis (silence detection, loudness), voices ============ */
const AU = { ctx: null, master: null, musicBus: null, voiceBus: null, sfxBus: null, dest: null, music: null, nodes: [] };
function audioCtx() {
  if (AU.ctx) return AU.ctx; const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; const ctx = new C(); AU.ctx = ctx;
  AU.master = ctx.createGain(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; AU.master.connect(comp); comp.connect(ctx.destination);
  AU.dest = ctx.createMediaStreamDestination(); comp.connect(AU.dest);
  AU.musicBus = ctx.createGain(); AU.voiceBus = ctx.createGain(); AU.sfxBus = ctx.createGain(); [AU.musicBus, AU.voiceBus, AU.sfxBus].forEach(g => g.connect(AU.master)); return ctx;
}
function noiseBuf(ctx, sec = 1) { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
/* ---------- generative music ---------- */
const MUSIC = {
  lofi: { name: 'Lo-fi chill', bpm: 78, prog: [[57, 60, 64, 67], [55, 59, 62, 65], [53, 57, 60, 64], [52, 55, 59, 62]], wave: 'triangle', drums: 'lofi', bass: true },
  cinematic: { name: 'Cinematic rise', bpm: 70, prog: [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]], wave: 'sawtooth', drums: 'taiko', pad: true, bass: true },
  upbeat: { name: 'Upbeat pop', bpm: 118, prog: [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], wave: 'square', drums: 'pop', bass: true, arp: true },
  suspense: { name: 'Mystery suspense', bpm: 84, prog: [[45, 48, 52, 55], [44, 48, 51, 55], [45, 48, 52, 55], [41, 45, 48, 52]], wave: 'sine', drums: 'tick', pad: true, pulse: true },
  ambient: { name: 'Ambient calm', bpm: 64, prog: [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [62, 65, 69, 72]], wave: 'sine', pad: true },
  corporate: { name: 'Bright corporate', bpm: 104, prog: [[60, 64, 67, 71], [57, 60, 64, 69], [53, 57, 60, 64], [55, 59, 62, 67]], wave: 'triangle', drums: 'pop', arp: true, bass: true },
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(ctx, out, f, t, d, type = 'sine', vol = .1, att = .01, rel = .2, filt = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; let n = o;
  if (filt) { const bq = ctx.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = filt; o.connect(bq); n = bq; }
  n.connect(g); g.connect(out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, d - rel)); g.gain.linearRampToValueAtTime(0, t + d); o.start(t); o.stop(t + d + .05); return o;
}
function drum(ctx, out, kind, t, vol = 1) {
  if (kind === 'kick') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .18); g.gain.setValueAtTime(.7 * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .35); o.connect(g); g.connect(out); o.start(t); o.stop(t + .4); }
  else { const s = ctx.createBufferSource(); s.buffer = AU.nb || (AU.nb = noiseBuf(ctx)); const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800; const d = kind === 'hat' ? .05 : .18; g.gain.setValueAtTime((kind === 'hat' ? .12 : .35) * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + d + .02); }
}
class MusicPlayer {
  constructor(genre, vol = .5) { this.g = MUSIC[genre] || MUSIC.lofi; this.vol = vol; this.timer = null; }
  start(offset = 0) {
    const ctx = audioCtx(); if (!ctx) return; this.stop(); this.out = ctx.createGain(); this.out.gain.value = this.vol; this.out.connect(AU.musicBus);
    const g = this.g, beat = 60 / g.bpm; this.beat = beat; this.t0 = ctx.currentTime - offset; this.step = Math.floor(offset / (beat / 2)); this.next = this.t0 + this.step * beat / 2;
    const tick = () => { while (this.next < ctx.currentTime + .25) { this.sched(this.step, this.next); this.step++; this.next = this.t0 + this.step * beat / 2; } };
    tick(); this.timer = setInterval(tick, 60);
  }
  sched(step, t) {
    const ctx = AU.ctx, g = this.g, o = this.out, beat = this.beat; const bar = Math.floor(step / 8), inBar = step % 8, ch = g.prog[bar % g.prog.length];
    if (inBar === 0) { if (g.pad) ch.forEach(n => tone(ctx, o, mtof(n), t, beat * 4, 'sawtooth', .025, 1, 1.2, 900)); else ch.forEach((n, i) => tone(ctx, o, mtof(n), t + i * .02, beat * 3.6, g.wave, .035, .02, 1, 2200)); }
    if (g.bass && (inBar === 0 || inBar === 4 || (g.drums === 'pop' && inBar === 6))) tone(ctx, o, mtof(ch[0] - 12), t, beat * .9, 'sine', .16, .01, .3);
    if (g.arp && inBar % 1 === 0) tone(ctx, o, mtof(ch[(step) % 4] + 12), t, beat * .4, 'triangle', .03, .005, .15, 4000);
    if (g.pulse && inBar % 2 === 0) tone(ctx, o, mtof(ch[0]), t, beat * .3, 'sine', .05, .005, .2);
    const d = g.drums;
    if (d === 'lofi') { if (inBar === 0 || inBar === 5) drum(ctx, o, 'kick', t, .8); if (inBar === 4) drum(ctx, o, 'snare', t, .7); drum(ctx, o, 'hat', t + (inBar % 2 ? .03 : 0), .6); }
    else if (d === 'pop') { if (inBar % 4 === 0) drum(ctx, o, 'kick', t); if (inBar === 2 || inBar === 6) drum(ctx, o, 'snare', t); drum(ctx, o, 'hat', t, .8); }
    else if (d === 'taiko') { if (inBar === 0 || inBar === 3 || inBar === 6) drum(ctx, o, 'kick', t, 1.1); }
    else if (d === 'tick') { if (inBar % 2 === 0) drum(ctx, o, 'hat', t, .9); if (inBar === 0) drum(ctx, o, 'kick', t, .6); }
  }
  setVol(v, at) { this.vol = v; if (this.out) this.out.gain.setTargetAtTime(v, at ?? AU.ctx.currentTime, .08); }
  stop() { clearInterval(this.timer); this.timer = null; if (this.out) { const o = this.out; try { o.gain.setTargetAtTime(0, AU.ctx.currentTime, .05); setTimeout(() => o.disconnect(), 400); } catch (e) { } this.out = null; } }
}
/* ---------- SFX ---------- */
const SFX = { whoosh: 'Whoosh', pop: 'Pop', ding: 'Ding', riser: 'Riser', boom: 'Boom', click: 'Click', swoosh: 'Swoosh up', type: 'Typing' };
function playSfx(kind, when = 0, vol = .8) {
  const ctx = audioCtx(); if (!ctx) return; const t = ctx.currentTime + when, o = ctx.createGain(); o.gain.value = vol; o.connect(AU.sfxBus);
  const nz = (d, f1, f2, q = 1, type = 'bandpass', v = .5) => { const s = ctx.createBufferSource(); s.buffer = AU.nb || (AU.nb = noiseBuf(ctx)); const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d); const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.linearRampToValueAtTime(0, t + d); s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + d + .05); };
  switch (kind) {
    case 'whoosh': nz(.45, 300, 3500, 1.2, 'bandpass', .6); break; case 'swoosh': nz(.6, 200, 8000, .8, 'bandpass', .5); break;
    case 'pop': { const os = ctx.createOscillator(), g = ctx.createGain(); os.frequency.setValueAtTime(900, t); os.frequency.exponentialRampToValueAtTime(200, t + .08); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); os.connect(g); g.connect(o); os.start(t); os.stop(t + .15); break; }
    case 'ding': tone(ctx, o, 1318, t, 1.2, 'sine', .25, .003, 1.1); tone(ctx, o, 2637, t, .8, 'sine', .08, .003, .7); break;
    case 'riser': { const os = ctx.createOscillator(), g = ctx.createGain(); os.type = 'sawtooth'; os.frequency.setValueAtTime(120, t); os.frequency.exponentialRampToValueAtTime(1800, t + 1.6); const f = ctx.createBiquadFilter(); f.frequency.value = 2500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 1.65); os.connect(f); f.connect(g); g.connect(o); os.start(t); os.stop(t + 1.7); nz(1.6, 500, 9000, .5, 'highpass', .2); break; }
    case 'boom': drum(ctx, o, 'kick', t, 1.4); nz(1.2, 800, 60, .7, 'lowpass', .5); break;
    case 'click': drum(ctx, o, 'hat', t, 2); break;
    case 'type': for (let i = 0; i < 8; i++) { const tt = t + i * .07 + Math.random() * .03; const s = ctx.createBufferSource(); s.buffer = AU.nb || (AU.nb = noiseBuf(ctx)); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000 + Math.random() * 2000; const g = ctx.createGain(); g.gain.setValueAtTime(.3, tt); g.gain.exponentialRampToValueAtTime(.001, tt + .03); s.connect(f); f.connect(g); g.connect(o); s.start(tt); s.stop(tt + .05); } break;
  }
}
/* ---------- analysis ---------- */
async function decodeFile(file) { const ctx = audioCtx(); const ab = await file.arrayBuffer(); return await ctx.decodeAudioData(ab.slice(0)); }
function monoData(buf) { const n = buf.length, out = new Float32Array(n); for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / buf.numberOfChannels; } return out; }
function rmsFrames(data, sr, hop = .02) { const h = Math.max(1, Math.floor(sr * hop)), n = Math.floor(data.length / h), out = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = i * h; j < (i + 1) * h; j++) s += data[j] * data[j]; out[i] = Math.sqrt(s / h); } return out; }
/* speech segments via adaptive threshold (noise floor percentile) */
function speechSegments(buf, o = {}) {
  const sr = buf.sampleRate, d = monoData(buf), hop = .02, fr = rmsFrames(d, sr, hop); const db = Array.from(fr, v => 20 * Math.log10(v + 1e-9));
  const sorted = [...db].sort((a, b) => a - b); const floor = sorted[Math.floor(sorted.length * .1)], peak = sorted[Math.floor(sorted.length * .95)];
  const th = o.threshold ?? Math.max(floor + 8, lerp(floor, peak, .28)); const minSil = (o.minSilence ?? .35) / hop, pad = Math.round((o.pad ?? .08) / hop), minSp = (o.minSpeech ?? .12) / hop;
  const segs = []; let st = -1, sil = 0;
  db.forEach((v, i) => { if (v > th) { if (st < 0) st = i; sil = 0; } else if (st >= 0) { sil++; if (sil >= minSil) { const e = i - sil; if (e - st >= minSp) segs.push([st, e]); st = -1; sil = 0; } } });
  if (st >= 0) segs.push([st, db.length - 1]);
  return { segs: segs.map(([a, b]) => ({ s: Math.max(0, (a - pad) * hop), e: Math.min(buf.duration, (b + pad) * hop) })), db, hop, th, dur: buf.duration };
}
function loudnessDb(buf) { const d = monoData(buf); let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (Math.abs(d[i]) > .003) { s += d[i] * d[i]; n++; } } return 10 * Math.log10(s / Math.max(1, n) + 1e-12); }
function waveformPeaks(buf, n = 400) { const d = monoData(buf), step = Math.max(1, Math.floor(d.length / n)), out = []; for (let i = 0; i < n; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step && j < d.length; j += 8) m = Math.max(m, Math.abs(d[j])); out.push(m); } return out; }
/* ---------- VOICES ---------- */
const VOICE = { engine: 'browser', claude: null, kokoro: null, kokoroLoading: false, browserVoice: null, rate: 1, pitch: 1, kVoice: 'af_heart', cVoice: 'buttery' };
function browserVoices() { try { return speechSynthesis.getVoices().filter(v => /en|ur|hi|es|fr|de|ar|pt/i.test(v.lang)); } catch (e) { return []; } }
/* speak via browser with word-boundary capture; resolves {dur, words:[{w,s,e}]} */
function speakBrowser(text, onWord) {
  return new Promise((res, rej) => {
    try {
      const u = new SpeechSynthesisUtterance(text); if (VOICE.browserVoice) u.voice = VOICE.browserVoice; u.rate = VOICE.rate; u.pitch = VOICE.pitch;
      const t0 = performance.now(); const words = []; const toks = [...text.matchAll(/\S+/g)].map(m => ({ w: m[0], i: m.index }));
      u.onboundary = e => { if (e.name && e.name !== 'word') return; const ti = toks.findIndex(t => t.i >= e.charIndex - 1); const s = (performance.now() - t0) / 1000; if (ti >= 0 && !words[ti]) { words[ti] = { w: toks[ti].w, s }; onWord && onWord(ti, s); } };
      u.onend = () => { const dur = (performance.now() - t0) / 1000; const fixed = toks.map((t, i) => words[i] ? { ...words[i] } : null); for (let i = 0; i < fixed.length; i++) { if (!fixed[i]) { const prev = fixed[i - 1]; fixed[i] = { w: toks[i].w, s: prev ? prev.s + .25 : 0 }; } } fixed.forEach((w, i) => w.e = (fixed[i + 1] ? fixed[i + 1].s : dur) - .02); res({ dur, words: words.length >= toks.length * .5 ? fixed : null }); };
      u.onerror = e => rej(e); speechSynthesis.speak(u);
    } catch (e) { rej(e); }
  });
}
function stopVoices() { try { speechSynthesis.cancel(); } catch (e) { } try { VOICE.claude && VOICE.claude.stop(); } catch (e) { } if (VOICE.src) { try { VOICE.src.stop(); } catch (e) { } VOICE.src = null; } }
async function loadKokoro(onProgress) {
  if (VOICE.kokoro) return VOICE.kokoro; if (VOICE.kokoroLoading) throw new Error('loading');
  VOICE.kokoroLoading = true;
  const of = window.fetch; if (/^https?:/.test(location.protocol) && !of.__hf) { const wrapped = async (u, o) => { const s = typeof u === 'string' ? u : (u && u.url) || ''; const m = s.match(/^https:\/\/huggingface\.co\/(onnx-community\/Kokoro-82M-v1\.0-ONNX\/.+)$/); if (m) { try { const r = await of('/api/hf/' + m[1], o); if (r.ok) return r; } catch (_) {} } return of(u, o); }; wrapped.__hf = true; window.fetch = wrapped; }
  try { const mod = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm'); VOICE.kokoro = await mod.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm', progress_callback: p => onProgress && onProgress(p) }); return VOICE.kokoro; }
  finally { VOICE.kokoroLoading = false; }
}
/* neural voice -> AudioBuffer (capturable in export) */
async function kokoroBuffer(text) {
  const tts = VOICE.kokoro; const r = await tts.generate(text, { voice: VOICE.kVoice, speed: VOICE.rate }); const ctx = audioCtx();
  const b = ctx.createBuffer(1, r.audio.length, r.sampling_rate); b.copyToChannel(r.audio, 0); return b;
}
