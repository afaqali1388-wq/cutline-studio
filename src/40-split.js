/* ============ SCENE SPLITTER (brief section 2) ============
   sentences -> reading-pace segments -> timed shots that keep their place in the sentence (from/to/fa/fe)
   so they can be moved onto the real voice timing later. Pure functions: also loaded by the Node unit tests. */
var SPLIT = (function () {
  const END = /[.!?؟۔।…]+["'”’)\]]*/;
  const JOINERS = new Set('a an the to of in on at by for from with and or but nor so that which who whom whose this these those its his her their my our your is are was were be as if than then into onto over under about ka ki ke aur ko se ne mein main par bhi to ya کا کی کے اور کو سے نے میں پر بھی یا का की के और को से ने में पर भी या'.split(' '));
  const SHOT_MAX = { stock: 4.2, photos: 4.2, ai: 4.2, explainer: 8.2, animation: 6.5 };
  const TRANS_TRENDY = ['whip', 'zoomIn', 'cube', 'flash', 'glitch', 'diamond', 'slideUp', 'flip3d', 'leak', 'zoomBlur', 'doors', 'spin', 'wipe', 'circle'];
  const TRANS_CLEAN = ['slideLeft', 'wipe', 'zoomIn', 'circle', 'slideUp', 'maskBox', 'whip', 'fade', 'diamond', 'maskBars'];
  const DIGITS = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9, '۰': 0, '۱': 1, '۲': 2, '۳': 3, '۴': 4, '۵': 5, '۶': 6, '۷': 7, '۸': 8, '۹': 9, '०': 0, '१': 1, '२': 2, '३': 3, '४': 4, '५': 5, '६': 6, '७': 7, '८': 8, '९': 9 };
  const normDigits = s => String(s).replace(/[٠-٩۰-۹०-९]/g, d => DIGITS[d]);
  const words = s => String(s).trim().split(/\s+/).filter(Boolean);
  const bare = w => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  function language(text) { const t = String(text); const ar = (t.match(/[؀-ۿ]/g) || []).length, hi = (t.match(/[ऀ-ॿ]/g) || []).length, la = (t.match(/[A-Za-z]/g) || []).length; if (ar > la && ar >= hi) return 'ur'; if (hi > la) return 'hi'; return 'en'; }
  /* 2.1 sentences (long ones re-split at commas / semicolons) */
  function sentences(script) { const out = []; const src = String(script).replace(/\r/g, '').replace(/\n{2,}/g, '\n').trim(); if (!src) return out;
    const re = /[^.!?؟۔।…\n]+(?:[.!?؟۔।…]+["'”’)\]]*)?|\n/g; let m; while ((m = re.exec(src))) { const s = m[0].replace(/\s+/g, ' ').trim(); if (s && !/^[.!?؟۔।…]+$/.test(s)) out.push(s); else if (s && out.length) out[out.length - 1] += s; }
    const fin = []; out.forEach(s => { if (s.length <= 260) return fin.push(s); let cur = ''; s.split(/(?<=[,;،؛])\s*/).forEach(p => { if (cur && (cur + ' ' + p).length > 260) { fin.push(cur.trim()); cur = p; } else cur = cur ? cur + ' ' + p : p; }); if (cur.trim()) fin.push(cur.trim()); });
    return fin; }
  /* 2.2 reading-pace segments */
  function segments(sents, speed = 1) { let t = .3; return sents.map(text => { const n = words(text).length; const d = Math.max(1.4, n / 2.6) / speed; const seg = { text, start: t, end: t + d, n }; t += d + .3 / speed; return seg; }); }
  /* token helpers: a shot is a run of word tokens {s: segment index, i: word index} */
  const tokTime = (segs, s, i) => { const g = segs[s]; return g.start + (g.end - g.start) * (i / g.n); };
  function shotFrom(segs, toks) { const a = toks[0], b = toks[toks.length - 1]; const segw = segs.map(g => words(g.text));
    return { toks, text: toks.map(t => segw[t.s][t.i]).join(' '), from: a.s, to: b.s, fa: a.i / segs[a.s].n, fe: (b.i + 1) / segs[b.s].n, start: tokTime(segs, a.s, a.i), end: tokTime(segs, b.s, b.i + 1) }; }
  const dur = sh => sh.end - sh.start;
  /* best cut after word index k (cut lands between word k-1 and k), within +-2 words */
  function cutAt(ws, k, lo, hi) { for (let d = 0; d <= 2; d++) for (const kk of [k + d, k - d]) { if (kk <= lo || kk >= hi) continue; if (/[,;:،؛—–-]["'”’]?$/.test(ws[kk - 1])) return kk; }
    for (let d = 0; d <= 3; d++) for (const kk of [k + d, k - d]) { if (kk <= lo || kk >= hi) continue; if (!JOINERS.has(bare(ws[kk - 1]))) return kk; } return k; }
  /* split one segment into shots no longer than max (at least 3 words each) */
  function splitSegment(segs, s, max) { const g = segs[s], ws = words(g.text), N = ws.length; const d = g.end - g.start; let n = Math.min(Math.ceil(d / max), Math.floor(N / 3)); if (n < 2) return [[0, N]];
    const parts = []; let lo = 0; for (let p = 1; p < n; p++) { const ideal = Math.round(N * p / n); let k = cutAt(ws, ideal, lo + 2, N - 2); if (k - lo < 3) k = lo + 3; if (N - k < 3) break; parts.push([lo, k]); lo = k; } parts.push([lo, N]);
    // a part that is still too long is split again
    const out = []; parts.forEach(([a, b]) => { const pd = d * (b - a) / N; if (pd > max * 1.15 && b - a >= 6) { const k = cutAt(ws, Math.round((a + b) / 2), a + 2, b - 2); out.push([a, k], [k, b]); } else out.push([a, b]); }); return out; }
  /* 2.3 group segments into shots */
  function shots(segs, style = 'photos', exactN = 0) { const max = SHOT_MAX[style] || 4.2; let list = [];
    segs.forEach((g, s) => { splitSegment(segs, s, max).forEach(([a, b]) => { const toks = []; for (let i = a; i < b; i++) toks.push({ s, i }); const sh = shotFrom(segs, toks); const prev = list[list.length - 1];
      if (prev) { const comb = sh.end - prev.start; const pd = dur(prev), cd = dur(sh); if ((pd < 1.6 && comb <= Math.max(max * 1.25, 3.2)) || (cd < 1 && comb < 6)) { list[list.length - 1] = shotFrom(segs, prev.toks.concat(toks)); return; } }
      list.push(sh); }); });
    if (exactN > 0) list = exact(segs, list, exactN);
    // scenes touch end to end
    for (let i = 1; i < list.length; i++) list[i].start = list[i - 1].end; if (list.length) list[0].start = 0;
    return list; }
  /* exact-N grouping: join the shortest neighbouring pair / split the longest */
  function exact(segs, list, N) { let guard = 0;
    while (list.length > N && guard++ < 500) { let bi = 0, bd = 1e9; for (let i = 0; i < list.length - 1; i++) { const d = list[i + 1].end - list[i].start; if (d < bd) { bd = d; bi = i; } } list.splice(bi, 2, shotFrom(segs, list[bi].toks.concat(list[bi + 1].toks))); }
    while (list.length < N && guard++ < 500) { let bi = -1, bd = -1; list.forEach((sh, i) => { if (sh.toks.length >= 2 && dur(sh) > bd) { bd = dur(sh); bi = i; } }); if (bi < 0) break; const t = list[bi].toks; let k = -1;
      if (list[bi].from !== list[bi].to) { const mid = t.length / 2; let best = 1e9; for (let j = 1; j < t.length; j++) if (t[j].s !== t[j - 1].s && Math.abs(j - mid) < best) { best = Math.abs(j - mid); k = j; } }
      if (k < 0) { const ws = t.map(x => words(segs[x.s].text)[x.i]); k = cutAt(ws, Math.round(t.length / 2), 0, t.length); if (k <= 0 || k >= t.length) k = Math.round(t.length / 2); }
      list.splice(bi, 1, shotFrom(segs, t.slice(0, k)), shotFrom(segs, t.slice(k))); }
    return list; }
  /* 2.4 transitions: centred on the boundary, at most half of either neighbour */
  function transitions(list, style) { const L = style === 'explainer' || style === 'animation' ? TRANS_CLEAN : TRANS_TRENDY; list.forEach((sh, i) => { if (i === 0) { sh.trans = 'cut'; sh.transDur = 0; return; } sh.trans = L[(i - 1) % L.length]; sh.transDur = Math.min(.5, dur(list[i - 1]) / 2, dur(sh) / 2); }); return list; }
  /* 2.5 direction text */
  const MUSIC = ['lofi', 'cinematic', 'corporate', 'hiphop', 'ambient', 'edm', 'acoustic', 'pop'];
  function direction(text) { const t = normDigits(String(text || '')).toLowerCase(); const o = { scenes: 0, seconds: 0, music: '', look: '' };
    let m = t.match(/(\d+)\s*(?:scenes?|shots?|مناظر|سین|दृश्य|सीन)/); if (m) o.scenes = Math.min(200, +m[1]);
    m = t.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minutes?|منٹ|मिनट)\b/); if (m) o.seconds = Math.round(+m[1] * 60); m = t.match(/(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?|سیکنڈ|सेकंड)\b/); if (m) o.seconds = Math.round(+m[1]);
    const mm = t.match(/lo-?fi|hip-?hop|corporate|ambient|\bedm\b|acoustic|\bpop\b/) || t.match(/cinematic(?=\s*(?:music|score|soundtrack|track))/); if (mm) o.music = mm[0].replace('-', '');
    o.look = t.replace(/(\d+(?:\.\d+)?)\s*(scenes?|shots?|m|min|mins|minutes?|s|sec|secs|seconds?)\b/g, '').replace(/lo-?fi|hip-?hop|cinematic music|corporate|ambient|edm|acoustic|\bpop\b|music/g, '').replace(/[,\s]+/g, ' ').trim().slice(0, 160); return o; }
  function speedFor(segs, wanted) { if (!wanted || !segs.length) return 1; const natural = segs[segs.length - 1].end + .3; return Math.min(1.25, Math.max(.8, natural / wanted)); }
  /* one call: script (+ direction) -> scenes */
  function plan(script, style = 'photos', dirText = '') { const dir = direction(dirText); const sents = sentences(script); let segs = segments(sents); const speed = speedFor(segs, dir.seconds); if (speed !== 1) segs = segments(sents, speed);
    const list = transitions(shots(segs, style, dir.scenes), style); return { lang: language(script), dir, speed, segments: segs, scenes: list.map(({ toks, ...rest }) => rest) }; }
  return { language, sentences, segments, shots, transitions, direction, speedFor, plan, JOINERS, SHOT_MAX, normDigits };
})();
if (typeof module !== 'undefined') module.exports = SPLIT;
