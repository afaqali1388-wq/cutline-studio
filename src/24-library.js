/* ============ PROP LIBRARY: 1,900+ indexed emoji (local) + 200k+ open-source icons via Iconify (online) ============ */
const EIDX = { list: [], byWord: new Map() };
(function buildEmojiIndex() {
  EMOJI_DATA.split('\n').forEach((ln, i) => { const [e, label, tags] = ln.split('\t'); if (!e) return; const item = { e, label, tags: tags || '' }; EIDX.list.push(item);
    label.split(/\s+/).forEach(w => { w = w.replace(/[^a-z0-9]/g, ''); if (w.length > 2) { if (!EIDX.byWord.has(w)) EIDX.byWord.set(w, []); EIDX.byWord.get(w).push({ item, s: 3 + (label === w ? 6 : 0) - label.split(' ').length * .3 }); } });
    if (!label.startsWith('flag')) (tags || '').split(' ').forEach(w => { if (w.length > 2) { if (!EIDX.byWord.has(w)) EIDX.byWord.set(w, []); EIDX.byWord.get(w).push({ item, s: 1 }); } }); });
})();
const stem = w => w.replace(/'s$/, '').replace(/ies$/, 'y').replace(/(ches|shes|xes)$/, m => m.slice(0, -2)).replace(/([^s])s$/, '$1').replace(/ing$/, '').replace(/ed$/, '');
function lookupWord(w) { const c = [w, stem(w), w.replace(/s$/, '')]; for (const k of c) { if (EMOJI[k]) return { e: EMOJI[k], s: 10 }; } let best = null; for (const k of c) { const arr = EIDX.byWord.get(k); if (arr) arr.forEach(x => { if (!best || x.s > best.s) best = { e: x.item.e, s: x.s }; }); } return best; }
/* analyse a script line: nouns/objects first, bigrams, numbers -> the most specific props */
function smartProps(text, n = 2) {
  const words = (String(text).toLowerCase().match(/[a-z]+/g) || []).filter(w => !STOP.has(w) && w.length > 2); const found = [];
  for (let i = 0; i < words.length - 1; i++) { const bi = words[i] + ' ' + words[i + 1]; const hit = EIDX.list.find(x => x.label === bi); if (hit) found.push({ e: hit.e, s: 12, w: bi, i }); }
  words.forEach((w, i) => { const verbish = /(ed|ing)$/.test(w) && !EMOJI[w]; const h = lookupWord(w); if (h && h.s >= (verbish ? 4 : 2)) found.push({ e: h.e, s: h.s + (w.length > 5 ? .5 : 0), w, i }); });
  found.sort((a, b) => b.s - a.s || a.i - b.i); const out = []; for (const f of found) { if (!out.some(o => o.e === f.e)) out.push(f); if (out.length >= n) break; } return out;
}
function searchEmoji(q, limit = 120) { q = String(q || '').toLowerCase().trim(); if (!q) return EIDX.list.slice(0, limit); const ws = q.split(/\s+/); const sc = []; EIDX.list.forEach(x => { let s = 0; ws.forEach(w => { if (x.label === q) s += 20; if (x.label.split(' ').includes(w)) s += 5; else if (x.label.includes(w)) s += 2; if (x.tags.split(' ').includes(w)) s += 1.5; }); if (s > 0) sc.push([x, s]); }); return sc.sort((a, b) => b[1] - a[1]).slice(0, limit).map(a => a[0]); }
/* ---- Iconify (online, open-source icon sets) ---- */
const ICONIFY = { online: null, imgs: new Map(), sets: 'fluent-emoji,fluent-emoji-flat,noto,openmoji,flat-color-icons,streamline-emojis,twemoji' };
async function iconifyOnline() { if (ICONIFY.online !== null) return ICONIFY.online; try { const c = new AbortController(); setTimeout(() => c.abort(), 3500); const r = await fetch('https://api.iconify.design/collections?prefixes=fluent-emoji', { signal: c.signal }); ICONIFY.online = r.ok; } catch (e) { ICONIFY.online = false; } return ICONIFY.online; }
async function iconifySearch(q, limit = 96) { if (!(await iconifyOnline())) return []; try { const r = await fetch(`https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=${limit}&prefixes=${ICONIFY.sets}`); const j = await r.json(); return j.icons || []; } catch (e) { return []; } }
function iconImg(id) { if (ICONIFY.imgs.has(id)) return ICONIFY.imgs.get(id); const [p, n] = id.split(':'); const im = new Image(); im.crossOrigin = 'anonymous'; im.src = `https://api.iconify.design/${p}/${n}.svg?height=256`; ICONIFY.imgs.set(id, im); return im; }
/* sticker overlay: an emoji or an Iconify icon placed on the video */
asset('sticker', 'Sticker / prop', 'Stickers', 'sticker prop emoji icon object', 3, (c, W, H, lt, d, o, p) => {
  const U = Math.min(W, H), k = E.back(clamp(lt / .4)) * E.out(clamp((d - lt) / .25)), size = U * .26 * (o.scale || 1); const x = W * (o.x ?? .75), y = H * (o.y ?? .4) + Math.sin(lt * 2.2) * U * .008;
  if (o.icon) { const im = iconImg(o.icon); if (im.complete && im.naturalWidth) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(Math.sin(lt * 1.5) * .04); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = U * .03; c.shadowOffsetY = U * .012; c.drawImage(im, -size / 2, -size / 2, size, size); c.restore(); } }
  else drawProp(c, o.text || '⭐', x, y, size * k, { sticker: !!o.outline, rot: Math.sin(lt * 1.5) * .04 });
}, { text: '🚀', x: .75, y: .4, scale: 1, outline: true });
ASSET_BY_ID.sticker = A_[A_.length - 1]; ASSET_ZONE.sticker = 'none';
