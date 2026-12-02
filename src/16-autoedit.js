/* ============ AUTO EDITOR: cut raw footage to a voiceover ============ */
const AE = { mode: 'broll', vids: [], vo: null };
function aeLog(s) { const el = $('#aeLog'); el.textContent += s + '\n'; el.scrollTop = el.scrollHeight; }
async function motionProfile(m, onP) {
  const v = m.el, dur = m.dur || v.duration || 0; if (!dur) return []; const step = Math.max(.4, dur / 200); const cv = makeCanvas(64, 36), x = cv.getContext('2d', { willReadFrequently: true }); let prev = null; const out = [];
  for (let t = .05; t < dur - .05; t += step) { v.currentTime = t; await new Promise(r => { const f = () => { v.removeEventListener('seeked', f); r(); }; v.addEventListener('seeked', f); setTimeout(r, 900); });
    x.drawImage(v, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data; let s = 0, l = 0; if (prev) for (let i = 0; i < d.length; i += 4) { s += Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]); }
    for (let i = 0; i < d.length; i += 16) l += d[i]; const lum = l / (d.length / 16) / 255; out.push({ t, v: prev ? s / (d.length / 4) / 765 : 0, dark: lum < .06 }); prev = d; onP && onP(t / dur); }
  if (out.length > 1) out[0].v = out[1].v; return out;
}
function bestWindow(prof, len, used, dur) {
  if (!prof.length || dur <= len) return 0; let best = 0, bs = -1;
  for (let i = 0; i < prof.length; i++) { const s = prof[i].t; if (s + len > dur - .05) break; if (used.some(([a, b]) => s < b && s + len > a)) continue; let sc = 0, n = 0, dark = 0; for (const p of prof) if (p.t >= s && p.t <= s + len) { sc += p.v; n++; if (p.dark) dark++; } sc = n ? sc / n : 0; sc -= dark * .05; sc -= Math.abs(s / dur - .4) * .01; if (sc > bs) { bs = sc; best = s; } }
  if (bs < 0) { const r = Math.random() * Math.max(0, dur - len); return r; } return best;
}
function drawWave(buf, segs) { const cv = $('#aeWave'), x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H); if (!buf) return; const pk = waveformPeaks(buf, W / 2), dur = buf.duration;
  x.fillStyle = 'rgba(61,220,151,.18)'; (segs || []).forEach(s => x.fillRect(s.s / dur * W, 0, (s.e - s.s) / dur * W, H)); x.fillStyle = '#9aa3b8'; pk.forEach((v, i) => x.fillRect(i * 2, H / 2 - v * H * .45, 1.4, v * H * .9));
  x.fillStyle = '#EDEBE5'; x.font = '600 18px Space Grotesk'; x.fillText('green = speech kept · grey gaps = cut', 12, 26); }
function aeListRender() {
  $('#aeListV').innerHTML = AE.vids.map(id => { const m = MEDIA[id]; return `<div class="mi"><img src="${m.thumb || ''}" alt=""><div class="grow"><b>${esc(m.name)}</b><div class="mut">${m.type}${m.dur ? ' · ' + fmtT(m.dur) : ''}${m.buf ? ' · has audio' : ''}</div></div><button class="btn sm" data-rm="${id}">Remove</button></div>`; }).join('');
  $('#aeListA').innerHTML = AE.vo ? `<div class="mi"><div class="grow"><b>${esc(MEDIA[AE.vo].name)}</b><div class="mut">${fmtT(MEDIA[AE.vo].dur)} · ${MEDIA[AE.vo].segs.length} speech segments</div></div></div>` : '';
  $$('[data-rm]').forEach(b => b.onclick = () => { AE.vids = AE.vids.filter(x => x !== b.dataset.rm); aeListRender(); });
  $('#aeInfo').textContent = `${AE.vids.length} clip${AE.vids.length === 1 ? '' : 's'}${AE.vo ? ' · voiceover ready' : ''}`;
}
function autoeditInit() {
  $$('#aeMode button').forEach(b => b.onclick = () => { $$('#aeMode button').forEach(x => x.classList.toggle('on', x === b)); AE.mode = b.dataset.m; $('#aeVoWrap').style.display = AE.mode === 'jump' ? 'none' : ''; });
  bindDrop($('#aeDropV'), $('#aeFilesV'), async files => { $('#aeInfo').textContent = 'Importing…'; const ids = await importFiles(files.filter(f => /^(video|image)\//.test(f.type))); AE.vids.push(...ids); aeListRender(); });
  bindDrop($('#aeDropA'), $('#aeFileA'), async files => { const f = files[0]; if (!f) return; $('#aeInfo').textContent = 'Reading audio…'; const [id] = await importFiles([f]); if (!id) return; const m = MEDIA[id]; if (m.type === 'video') { m.segs = m.buf ? speechSegments(m.buf).segs : []; m.dur = m.buf ? m.buf.duration : m.dur; } AE.vo = id; drawWave(m.buf, m.segs); aeListRender(); });
  $('#aeSil').oninput = e => { $('#aeSilV').textContent = (+e.target.value).toFixed(2) + 's'; if (AE.vo) { const m = MEDIA[AE.vo]; m.segs = speechSegments(m.buf, { minSilence: +e.target.value }).segs; drawWave(m.buf, m.segs); aeListRender(); } };
  $('#aeShot').oninput = e => $('#aeShotV').textContent = (+e.target.value).toFixed(1) + 's';
  $('#aeRun').onclick = runAutoEdit;
}
function wordsOverSegments(text, segs) { // distribute transcript words across speech time
  const words = String(text).split(/\s+/).filter(Boolean); if (!words.length || !segs.length) return []; const tot = segs.reduce((a, s) => a + (s.e - s.s), 0); const out = []; let wi = 0;
  segs.forEach((s, k) => { const share = k === segs.length - 1 ? words.length - wi : Math.round((s.e - s.s) / tot * words.length); const chunk = words.slice(wi, wi + share); wi += chunk.length; timeWords(chunk.join(' '), s.e - s.s + .1, .02).forEach(w => out.push({ ...w, s: w.s + s.s, e: w.e + s.s })); }); return out; }
function assignWords(gw) { P.tracks.video.forEach(c => { c.words = gw.filter(w => w.s >= c.start && w.s < c.start + c.dur).map(w => ({ ...w, s: w.s - c.start, e: Math.min(c.dur, w.e - c.start) })); c.text = c.words.map(w => w.w).join(' '); }); }
async function runAutoEdit() {
  $('#aeLog').textContent = ''; const sil = +$('#aeSil').value, maxShot = +$('#aeShot').value, script = $('#aeScript').value.trim();
  if (!AE.vids.length) return toast('Add at least one footage clip', 'err'); if (AE.mode === 'broll' && !AE.vo) return toast('Add a voiceover audio file', 'err');
  const proj = newProject('Auto edit ' + new Date().toLocaleDateString()); proj.music.genre = 'none'; proj.music.on = false; proj.voice.engine = 'none'; proj.captions.on = !!script; proj.fx.grain = 0; proj.fx.vignette = .15;
  const first = MEDIA[AE.vids[0]]; if (first && first.el) { const w = first.el.videoWidth || first.el.naturalWidth, h = first.el.videoHeight || first.el.naturalHeight; if (h > w * 1.2) proj.aspect = '9:16'; else if (Math.abs(w - h) < 40) proj.aspect = '1:1'; }
  P = proj; setModal('Auto-editing…', 'Analysing footage motion', 0);
  const prof = {}; for (let i = 0; i < AE.vids.length; i++) { const m = MEDIA[AE.vids[i]]; if (m.type === 'video') { aeLog(`Scanning motion in ${m.name}…`); prof[AE.vids[i]] = await motionProfile(m, p => setModal(null, `Analysing ${m.name}`, (i + p) / AE.vids.length * .6)); } }
  let gw = [];
  if (AE.mode === 'broll') {
    const vo = MEDIA[AE.vo]; const segs = speechSegments(vo.buf, { minSilence: sil }).segs; if (!segs.length) { closeModal(); return toast('No speech found in the voiceover', 'err'); }
    aeLog(`Voiceover: ${segs.length} speech segments, ${fmtT(vo.buf.duration)} total.`);
    // tightened VO: keep pauses up to 0.3s
    let t = 0; const kept = []; segs.forEach((s, i) => { const gap = i ? Math.min(.3, s.s - segs[i - 1].e) : 0; t += gap; kept.push({ src: s, s: t, e: t + (s.e - s.s) }); t += s.e - s.s; });
    kept.forEach(k => P.tracks.audio.push({ id: uid(), kind: 'vo', mediaId: AE.vo, start: k.s, dur: k.e - k.s, in: k.src.s, vol: 1 }));
    const removed = vo.buf.duration - t; aeLog(`Tightened pauses: removed ${removed.toFixed(1)}s of dead air.`);
    // shot boundaries: at segment starts, split long ones
    const shots = []; kept.forEach((k, i) => { const end = i < kept.length - 1 ? kept[i + 1].s : k.e + .4; let s = i ? k.s : 0, len = end - s; const n = Math.max(1, Math.ceil(len / maxShot)); for (let j = 0; j < n; j++) shots.push(len / n); });
    const used = {}; const cams = ['dollyIn', 'static', 'panR', 'dollyOut', 'panL', 'crane'];
    shots.forEach((d, i) => { const id = AE.vids[i % AE.vids.length], m = MEDIA[id]; used[id] = used[id] || []; let inn = 0;
      if (m.type === 'video') { inn = bestWindow(prof[id] || [], d, used[id], m.dur); if (m.dur < d) inn = 0; used[id].push([inn, inn + d]); }
      P.tracks.video.push({ id: uid(), kind: 'media', mediaId: id, start: 0, dur: m.type === 'video' ? Math.min(d, m.dur) : d, mediaIn: inn, mute: true, cam: $('#aeCam').checked ? cams[i % cams.length] : 'static', camInt: m.type === 'image' ? 1 : .5, transition: i && i % 4 === 0 ? 'fade' : 'cut', trDur: .3, text: '' }); });
    reflow(); aeLog(`Built ${shots.length} shots, each picked from the most active part of its clip.`);
    if (script) { const sp = kept.map(k => ({ s: k.s, e: k.e })); gw = wordsOverSegments(script, sp); }
    if ($('#aeNorm').checked) { const g = clamp(Math.pow(10, (-20 - loudnessDb(vo.buf)) / 20), .25, 4); P.tracks.audio.forEach(a => a.norm = g); aeLog(`Levelled voice by ${(20 * Math.log10(g)).toFixed(1)} dB.`); }
    P.music.on = true; P.music.genre = 'lofi'; P.music.vol = .18; P.music.duck = true;
  } else {
    let n = 0, saved = 0; for (const id of AE.vids) { const m = MEDIA[id]; if (m.type !== 'video') { P.tracks.video.push({ id: uid(), kind: 'media', mediaId: id, start: 0, dur: 3, cam: 'dollyIn', camInt: 1, transition: 'fade', text: '' }); continue; }
      if (!m.buf) { aeLog(`${m.name}: no audio track, kept whole.`); P.tracks.video.push({ id: uid(), kind: 'media', mediaId: id, start: 0, dur: m.dur, mediaIn: 0, cam: 'static', transition: 'cut', text: '' }); continue; }
      const segs = speechSegments(m.buf, { minSilence: sil }).segs; saved += m.dur - segs.reduce((a, s) => a + s.e - s.s, 0);
      segs.forEach((s, j) => { const parts = Math.max(1, Math.ceil((s.e - s.s) / maxShot)); for (let q = 0; q < parts; q++) { const d = (s.e - s.s) / parts; P.tracks.video.push({ id: uid(), kind: 'media', mediaId: id, start: 0, dur: d, mediaIn: s.s + q * d, cam: (n % 2) ? 'dollyIn' : 'static', camInt: (n % 2) ? .9 : 0, transition: 'cut', text: '', vol: 1 }); n++; } }); }
    reflow(); aeLog(`Jump-cut ${n} shots, removed ${saved.toFixed(1)}s of silence. Alternating punch-ins hide the cuts.`);
    if (script) { let t = 0; const sp = P.tracks.video.map(c => { const r = { s: c.start + .02, e: c.start + c.dur - .02 }; return r; }); gw = wordsOverSegments(script, sp); }
    if ($('#aeNorm').checked) { P.tracks.video.forEach(c => { const m = MEDIA[c.mediaId]; if (m && m.buf) c.vol = clamp(Math.pow(10, (-20 - loudnessDb(m.buf)) / 20), .25, 3); }); aeLog('Levelled clip loudness.'); }
  }
  if (gw.length) { assignWords(gw); P.captions.on = true; aeLog(`Captions: ${gw.length} words aligned to speech.`); }
  if (script && $('#aeAssets').checked) { const sents = splitScript(script); const D = projDur(); let pos = 0; const tot = sents.reduce((a, s) => a + s.length, 0); let k = 0;
    sents.forEach((s, i) => { const st = pos / tot * D; pos += s.length; const a = suggestAssets(s, 1)[0]; if (a && i % 2 === 0) { P.tracks.overlays.push({ id: uid(), assetId: a.id, start: st + .3, dur: a.dur, o: assetDefaultsFor(a, s) }); k++; } }); aeLog(`Placed ${k} motion graphics matched to the script.`); }
  setModal(null, 'Done', 1); closeModal(); saveLocal(); HIST.u = []; PLAY.t = 0; toast(`Timeline built: ${P.tracks.video.length} shots · ${fmtT(projDur())}`, 'ok'); location.hash = '#editor';
}
