/* ============ VOICE-OVER AS ONE TRACK (brief section 8) ============
   speak sentence by sentence, join with a 0.28 s gap, then move every scene onto the real voice timing (from/fa)
   so a sentence split across shots is spoken in one natural breath */
const VO_GAP = .28;
async function withRetry(fn, tries = 3) { let err; for (let i = 0; i < tries; i++) { try { return await fn(); } catch (e) { err = e; if (i < tries - 1) await new Promise(r => setTimeout(r, 3000 * (i + 1))); } } throw err; }
async function recordSentenceVoice(onProg) {
  const v = P.tracks.video.filter(c => c.text && c.kind !== 'media'); const sents = P.sentences;
  if (!sents || !sents.length || !v.length || v.some(c => c.from == null || c.to == null || c.from >= sents.length)) return false;
  const bufs = []; let last = Date.now();
  for (let i = 0; i < sents.length; i++) { if (Date.now() - last > 150000) throw new Error('voice watchdog'); onProg && onProg(i, sents.length);
    bufs.push(await withRetry(() => kokoroBuffer(sents[i]))); last = Date.now(); }
  const sr = bufs[0].sampleRate, gapN = Math.round(VO_GAP * sr); const total = bufs.reduce((a, b) => a + b.length, 0) + gapN * (bufs.length - 1);
  const out = audioCtx().createBuffer(1, total, sr), data = out.getChannelData(0); let off = 0; const segs = [];
  bufs.forEach((b, i) => { data.set(b.getChannelData(0), off); const sp = speechSegments(b, { minSilence: .25 }).segs; const s0 = sp.length ? sp[0].s : 0, s1 = sp.length ? sp[sp.length - 1].e : b.duration;
    const st = off / sr; segs.push({ text: sents[i], start: st + s0, end: st + Math.max(s0 + .2, s1), a0: st, a1: st + b.duration }); off += b.length + gapN; });
  // words: weighted spread inside each sentence's voiced span (brief 8.2)
  const words = []; segs.forEach(g => timeWords(g.text, g.end - g.start + .2, 0).forEach(w => words.push({ w: w.w, s: g.start + w.s, e: g.start + w.e })));
  // re-time scenes (brief 8.3): start = segment[from].start + fa * duration; end = next start; last ends at audio length + 0.35
  const starts = v.map((c, i) => i === 0 ? 0 : segs[c.from].start + c.fa * (segs[c.from].end - segs[c.from].start) - .05);
  v.forEach((c, i) => { const s = starts[i], e = i < v.length - 1 ? starts[i + 1] : out.duration + .35; c.dur = Math.max(.6, e - s); c.vbuf = false;
    c.words = words.filter(w => w.s >= s - .02 && w.s < e - .02).map(w => ({ w: w.w, s: w.s - s, e: Math.min(w.e - s, c.dur) })); if (!c.words.length) c.words = timeWords(c.text, c.dur); });
  VOICEBUF.__vo = out; P.vo = { on: true, dur: out.duration, segs: segs.map(g => [g.start, g.end]) }; reflow(); retimeAttached(); return true;
}
