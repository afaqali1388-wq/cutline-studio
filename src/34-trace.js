/* ============ WHITEBOARD 3.0: true stroke tracing + photo hand ============
   1) line art is thinned to a 1-px skeleton, chained into ordered pen strokes, smoothed, then drawn stroke by stroke
   2) the hand is a real photo (user-supplied, background removed); its marker tip rides the exact point being drawn */
function _thin(B, S) { // Zhang-Suen thinning, in place on Uint8Array
  let changed = true; const N = i => [B[i - S], B[i - S + 1], B[i + 1], B[i + S + 1], B[i + S], B[i + S - 1], B[i - 1], B[i - S - 1]]; const del = [];
  for (let it = 0; changed && it < 40; it++) { changed = false; for (let pass = 0; pass < 2; pass++) { del.length = 0;
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!B[i]) continue; const p = N(i); const b = p.reduce((a, v) => a + v, 0); if (b < 2 || b > 6) continue; let a = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) a++; if (a !== 1) continue;
      if (pass === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue; del.push(i); }
    del.forEach(i => B[i] = 0); if (del.length) changed = true; } } return B; }
function traceStrokes(ch, S = 300) { const la = lineArt(ch, S); if (la.strokes) return la; const B0 = new Uint8Array(S * S); for (const i of la.order) B0[i] = 1; const B = new Uint8Array(S * S); for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (B0[i] || B0[i - 1] + B0[i + 1] + B0[i - S] + B0[i + S] >= 1 && (B0[i - 1] + B0[i + 1] + B0[i - S] + B0[i + S] + B0[i - S - 1] + B0[i - S + 1] + B0[i + S - 1] + B0[i + S + 1]) >= 2) B[i] = 1; } // bridge 1px gaps
  // close tiny gaps then thin
  _thin(B, S); const nb = [-S - 1, -S, -S + 1, -1, 1, S - 1, S, S + 1]; const deg = i => nb.reduce((a, d) => a + (B[i + d] ? 1 : 0), 0); const seen = new Uint8Array(S * S); const paths = [];
  const walk = st => { const p = [st]; seen[st] = 1; let cur = st, dir = null; for (;;) { let best = -1, bs = -9; for (const d of nb) { const j = cur + d; if (!B[j] || seen[j]) continue; const sc = dir === null ? 0 : (d === dir ? 2 : (Math.abs(d - dir) <= 1 || Math.abs(d - dir) === S ? 1 : 0)) - (Math.abs(d) === S + 1 || Math.abs(d) === S - 1 ? .1 : 0); if (sc > bs) { bs = sc; best = j; dir = d; } } if (best < 0) break; seen[best] = 1; p.push(best); cur = best; } return p; };
  for (let i = S; i < S * S - S; i++) if (B[i] && !seen[i] && deg(i) === 1) { const p = walk(i); if (p.length > 11) paths.push(p); }
  for (let i = S; i < S * S - S; i++) if (B[i] && !seen[i]) { const p = walk(i); if (p.length > 11) paths.push(p); }
  // order strokes like a person: start top-left, then always the nearest next start (reverse a stroke if its end is closer)
  const pts = paths.map(p => p.map(i => [i % S, (i / S) | 0])); const out = []; let cx = 0, cy = 0; const left = pts.slice();
  while (left.length) { let bi = 0, bd = 1e9, rev = false; left.forEach((p, k) => { const a = p[0], b = p[p.length - 1]; const da = (a[0] - cx) ** 2 + (a[1] - cy) ** 2 * 1.4, db = (b[0] - cx) ** 2 + (b[1] - cy) ** 2 * 1.4; if (da < bd) { bd = da; bi = k; rev = false; } if (db < bd) { bd = db; bi = k; rev = true; } });
    let p = left.splice(bi, 1)[0]; if (rev) p = p.reverse(); // smooth: moving average + light decimation
    const sm = p.map((q, k) => { let sx = 0, sy = 0, n = 0; for (let j = Math.max(0, k - 2); j <= Math.min(p.length - 1, k + 2); j++) { sx += p[j][0]; sy += p[j][1]; n++; } return [sx / n, sy / n]; }).filter((q, k, a) => k % 2 === 0 || k === a.length - 1);
    const prev = out[out.length - 1]; if (prev && Math.hypot(sm[0][0] - cx, sm[0][1] - cy) < 5) prev.push(...sm); else out.push(sm); cx = sm[sm.length - 1][0]; cy = sm[sm.length - 1][1]; }
  let L = 0; const lens = out.map(p => { let l = 0; for (let k = 1; k < p.length; k++) l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); L += l + 6; return l; }); // +6 = pen lift time
  la.strokes = out; la.slen = lens; la.total = L; return la; }
/* draw traced strokes to progress k; returns pen tip in canvas coords */
function drawTraced(ctx, ch, cx, cy, size, k, ink = '#141414') { const la = traceStrokes(ch); const s = size / la.S, x0 = cx - size / 2, y0 = cy - size / 2; let budget = la.total * clamp(k), tip = null;
  ctx.save(); ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1.8, size / 300 * 3.1);
  for (let n = 0; n < la.strokes.length && budget > 0; n++) { const p = la.strokes[n]; ctx.beginPath(); ctx.moveTo(x0 + p[0][0] * s, y0 + p[0][1] * s); let used = 0;
    for (let j = 1; j < p.length; j++) { const seg = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); if (used + seg > budget) { const f = (budget - used) / seg; const px = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f, py = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f; ctx.lineTo(x0 + px * s, y0 + py * s); tip = [x0 + px * s, y0 + py * s]; used = budget; break; } used += seg; ctx.lineTo(x0 + p[j][0] * s, y0 + p[j][1] * s); }
    ctx.stroke(); budget -= la.slen[n] + 6; if (budget <= 0 && !tip) { const q = p[p.length - 1]; tip = [x0 + q[0] * s, y0 + q[1] * s]; } }
  ctx.restore(); return k < 1 ? tip : null; }
/* ---------- photo hand: background removal + tip detection, stored locally ---------- */
const HAND = { img: null, tip: [0, 0], w: 1, h: 1, src: null };
function handFromImage(im) { const S = 900, k = S / Math.max(im.width, im.height); const w = Math.round(im.width * k), h = Math.round(im.height * k); const c = makeCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data; const bg = new Uint8Array(w * h); const cs = [0, w - 1, (h - 1) * w, h * w - 1, (w >> 1), (h - 1) * w + (w >> 1)].map(i => [a[i * 4], a[i * 4 + 1], a[i * 4 + 2]]); const bgc = [0, 1, 2].map(k => cs.map(c => c[k]).sort((p, q) => p - q)[3]); const isBg = i => { if (a[i * 4 + 3] < 10) return true; const dr = a[i * 4] - bgc[0], dg = a[i * 4 + 1] - bgc[1], db = a[i * 4 + 2] - bgc[2]; return dr * dr + dg * dg + db * db < 22 * 22 * 3; };
  const st = []; for (let i = 0; i < w; i++) { st.push(i, (h - 1) * w + i); } for (let j = 0; j < h; j++) { st.push(j * w, j * w + w - 1); } // flood fill white paper from the borders
  while (st.length) { const i = st.pop(); if (bg[i] || !isBg(i)) continue; bg[i] = 1; const xx = i % w, yy = (i / w) | 0; if (xx > 0) st.push(i - 1); if (xx < w - 1) st.push(i + 1); if (yy > 0) st.push(i - w); if (yy < h - 1) st.push(i + w); }
  let tip = null, best = -1, sx = 0, sy = 0, n = 0; for (let i = 0; i < w * h; i++) { if (bg[i]) { a[i * 4 + 3] = 0; continue; } sx += i % w; sy += (i / w) | 0; n++; } const cx0 = sx / Math.max(1, n), cy0 = sy / Math.max(1, n);
  for (let i = 0; i < w * h; i++) { if (bg[i]) continue; const lum = (a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]) / 3; if (lum > 70) continue; const xx = i % w, yy = (i / w) | 0, d = (xx - cx0) ** 2 + (yy - cy0) ** 2; if (d > best) { best = d; tip = [xx, yy]; } }
  // feather the cut edge
  for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) { const i = y * w + xx; if (bg[i]) continue; const n = bg[i - 1] + bg[i + 1] + bg[i - w] + bg[i + w]; if (n) a[i * 4 + 3] = 255 - n * 50; }
  x.putImageData(d, 0, 0); HAND.img = c; HAND.w = w; HAND.h = h; HAND.tip = tip || [0, 0]; HAND.scale = 1; HAND.def = false; return HAND; }
function loadHandFrom(url, save) { return new Promise(res => { const im = new Image(); im.onload = () => { handFromImage(im); if (save) { try { localStorage.setItem('cut_hand', HAND.img.toDataURL('image/png')); localStorage.setItem('cut_hand_tip', JSON.stringify([HAND.tip, HAND.w])); } catch (_) {} } res(true); }; im.onerror = () => res(false); im.src = url; }); }
const HAND_DEFAULT = { src: 'kits/hand.png?v=3', tip: [4, 168], w: 775, h: 586, arm: 757, dir: [0.7550, 0.6557], scale: 1 };
function loadDefaultHand() { return; /* the bundled photo hand was removed (unknown licence); the code-drawn hand is the default */ if (HAND.img) return; const im = new Image(); im.onload = () => { if (HAND.img) return; HAND.img = im; HAND.w = im.width; HAND.h = im.height; HAND.tip = HAND_DEFAULT.tip.map(v => v * im.width / HAND_DEFAULT.w); HAND.scale = HAND_DEFAULT.scale; HAND.arm = HAND_DEFAULT.arm * im.width / HAND_DEFAULT.w; HAND.dir = HAND_DEFAULT.dir; HAND.def = true; }; im.src = HAND_DEFAULT.src; }
(function () { try { const u = localStorage.getItem('cut_hand'); if (u) { const im = new Image(); im.onload = () => { HAND.img = im; HAND.w = im.width; HAND.h = im.height; try { HAND.tip = JSON.parse(localStorage.getItem('cut_hand_tip'))[0]; } catch (_) {} }; im.src = u; } } catch (_) { } })();
/* draw the hand so its pen tip sits exactly on (x,y); s = on-screen hand height */
function photoHand(ctx, x, y, s, tm) { if (!HAND.img) return false; const T = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height;
  const sx = T.a * x + T.c * y + T.e, sy = T.b * x + T.d * y + T.f, zs = Math.hypot(T.a, T.b) || 1; // tip in screen space
  const d0 = HAND.dir || [.755, .656], a0 = Math.atan2(d0[1], d0[0]); const ex = Math.min(cw * 1.05, sx + cw * .75), ey = ch * 1.08; // aim the forearm at the lower-right exit
  let rot = Math.atan2(ey - sy, ex - sx) - a0; rot = Math.max(-.55, Math.min(.75, rot)); const dir = [Math.cos(a0 + rot), Math.sin(a0 + rot)];
  let dist = 1e9; if (dir[0] > 0) dist = Math.min(dist, (cw - sx) / dir[0]); if (dir[1] > 0) dist = Math.min(dist, (ch - sy) / dir[1]); // distance until the arm leaves the frame
  const arm = HAND.arm || HAND.w; let k = s * (HAND.scale || 1) / HAND.w * zs; k = Math.max(k, Math.min(k * 2.2, (dist + cw * .04) / (arm * .72))); // the visible (unfaded) arm always reaches past the edge
  const wob = Math.sin(tm * 11) * s * .002; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(sx + wob, sy - wob); ctx.rotate(rot); ctx.shadowColor = 'rgba(0,0,0,.16)'; ctx.shadowBlur = s * .05 * zs; ctx.shadowOffsetX = s * .03; ctx.shadowOffsetY = s * .045;
  ctx.drawImage(HAND.img, -HAND.tip[0] * k, -HAND.tip[1] * k, HAND.w * k, HAND.h * k); ctx.restore(); return true; }

/* uploader UI: a compact card in the Create page, shown with the whiteboard style */
function handUI() { if ($('#handUI')) return; const grid = $('#styleGrid'); if (!grid) return; const box = document.createElement('div'); box.id = 'handUI'; box.className = 'handui';
  box.innerHTML = `<div><b>Whiteboard hand</b><span class="mut small">An original hand, drawn entirely in code and free of any copyright, is built in. To use a photo instead, upload a picture of your own hand holding a marker on white paper. The white background is removed and the marker tip is found automatically.</span></div><div class="row"><img id="handPrev" alt=""><label class="btn sm">Upload hand photo<input type="file" accept="image/*" id="handFile" hidden></label><button class="btn sm" id="handReset">Use built-in hand</button></div>`;
  grid.parentNode.insertBefore(box, grid.nextSibling); const prev = () => { const p = $('#handPrev'); if (HAND.img) { p.src = HAND.img.toDataURL ? HAND.img.toDataURL() : HAND.img.src; p.style.display = 'block'; } else p.style.display = 'none'; }; setTimeout(prev, 300);
  $('#handFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { await loadHandFrom(r.result, true); prev(); toast('Hand photo ready. Whiteboard scenes now use it.', 'ok'); try { invalidateAll && invalidateAll(); } catch (_) {} }; r.readAsDataURL(f); };
  $('#handReset').onclick = () => { HAND.img = null; try { localStorage.removeItem('cut_hand'); } catch (_) {} setTimeout(prev, 400); toast('Back to the built-in photo hand.'); }; }
window.addEventListener('load', () => setTimeout(handUI, 400));
