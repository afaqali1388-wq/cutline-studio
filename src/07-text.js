/* ============ TITLES (trendy typography, behind/front) + AUTO CAPTIONS ============ */
const TITLE_STYLES = { impact: 'Impact slam', outline: 'Hollow outline', gradient: 'Chrome gradient', neon: 'Neon tube', editorial: 'Editorial serif', kinetic: 'Kinetic stack', typewriter: 'Typewriter', glitch: 'RGB glitch', marker: 'Marker highlight', extrude: 'Long-shadow 3D' };
const CAPTION_STYLES = { amber: 'Creator: one amber key word', green: 'Whiteboard: green active word', bold: 'Bold pop (yellow word)', karaoke: 'Karaoke box', pop: 'One-word bounce', minimal: 'Minimal subtitle', neon: 'Neon glow', boxed: 'Boxed lines' };
function drawTitle(ctx, W, H, ti, lt, pal) {
  // ti: {text, style, color, font, pos:'center'|'top'|'bottom', size}, lt = seconds since title start, dur
  const U = Math.min(W, H), dur = ti.dur || 3; const inK = clamp(lt / .5), outK = clamp((dur - lt) / .35); const vis = Math.min(inK, outK); if (vis <= 0) return;
  const font = ti.font || ({ impact: 'Anton', outline: 'Bebas Neue', gradient: 'Archivo Black', neon: 'Syne', editorial: 'Playfair Display', kinetic: 'Archivo Black', typewriter: 'Space Grotesk', glitch: 'Rubik Mono One', marker: 'Permanent Marker', extrude: 'Bangers' }[ti.style] || 'Anton');
  const col = ti.color || '#FFFFFF'; const sizeMul = ti.size || 1; const text = ti.style === 'editorial' ? ti.text : String(ti.text).toUpperCase();
  const maxW = W * .86, maxH = H * (ti.style === 'kinetic' ? .5 : .34);
  const weight = ti.style === 'editorial' ? 'italic 700' : (font === 'Syne' ? '800' : '400');
  const { size, lines } = fitFont(ctx, text, font, weight, maxW, maxH, U * .2 * sizeMul);
  const lh = size * 1.02; const total = lines.length * lh; let cy = ti.pos === 'top' ? H * .2 : ti.pos === 'bottom' ? H * .7 : H * .5; cy -= total / 2 - lh * .78;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = `${weight} ${size}px "${font}"`; ctx.globalAlpha = ti.opacity ?? 1;
  lines.forEach((ln, i) => {
    const y = cy + i * lh, x = W / 2; const li = clamp((lt - i * .12) / .45); const e = E.out(li); ctx.save(); ctx.globalAlpha *= Math.min(e, outK);
    switch (ti.style) {
      case 'impact': { const s = lerp(1.6, 1, E.back(li)); ctx.translate(x, y); ctx.scale(s, s); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = size * .25; ctx.shadowOffsetY = size * .06; ctx.fillStyle = col; ctx.fillText(ln, 0, 0); break; }
      case 'outline': { ctx.lineWidth = Math.max(2, size * .035); ctx.strokeStyle = col; ctx.strokeText(ln, x, y); const w = ctx.measureText(ln).width; ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - size, w * E.inOut(clamp(lt / 1.2)), size * 1.2); ctx.clip(); ctx.fillStyle = col; ctx.fillText(ln, x, y); ctx.restore(); break; }
      case 'gradient': { const g = ctx.createLinearGradient(0, y - size, 0, y); g.addColorStop(0, '#ffffff'); g.addColorStop(.48, mix(col === '#FFFFFF' ? pal.a[2] : col, '#ffffff', .2)); g.addColorStop(.52, shade(col === '#FFFFFF' ? pal.a[0] : col, -.2)); g.addColorStop(1, '#ffffff'); ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = size * .2; ctx.translate(0, (1 - e) * size * .4); ctx.fillText(ln, x, y); break; }
      case 'neon': { const fl = (Math.sin(lt * 37) > .92 && lt < 1) ? .3 : 1; const c = col === '#FFFFFF' ? pal.a[0] : col; ctx.globalAlpha *= fl; ctx.shadowColor = c; ctx.shadowBlur = size * .45; ctx.lineWidth = size * .05; ctx.strokeStyle = c; ctx.strokeText(ln, x, y); ctx.shadowBlur = size * .15; ctx.fillStyle = '#fff'; ctx.fillText(ln, x, y); break; }
      case 'editorial': { ctx.fillStyle = col; ctx.translate(0, (1 - e) * 20); ctx.fillText(ln, x, y); if (i === lines.length - 1) { const w = ctx.measureText(ln).width * E.inOut(clamp(lt / .9)); ctx.fillRect(x - w / 2, y + size * .22, w, Math.max(2, size * .03)); } break; }
      case 'kinetic': { const dir = i % 2 ? 1 : -1; const k = E.back(clamp((lt - i * .15) / .5)); ctx.fillStyle = i % 2 ? (col === '#FFFFFF' ? pal.a[2] : col) : '#fff'; ctx.translate((1 - k) * W * .6 * dir, 0); ctx.fillText(ln, x, y); break; }
      case 'typewriter': { const all = lines.join(''); const before = lines.slice(0, i).join('').length; const n = Math.floor(lt * 22) - before; if (n <= 0) break; const part = ln.slice(0, n); ctx.textAlign = 'left'; const w = ctx.measureText(ln).width; ctx.fillStyle = 'rgba(0,0,0,.55)'; const pw = ctx.measureText(part).width; ctx.fillRect(x - w / 2 - size * .15, y - size * .85, pw + size * .3, size * 1.05); ctx.fillStyle = col; ctx.fillText(part, x - w / 2, y); if (n < ln.length || (Math.floor(lt * 2) % 2 && i === lines.length - 1)) ctx.fillRect(x - w / 2 + pw + 4, y - size * .75, size * .08, size * .85); break; }
      case 'glitch': { const j = lt < .6 || Math.sin(lt * 13) > .93 ? size * .06 : size * .015; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,0,80,.9)'; ctx.fillText(ln, x - j, y); ctx.fillStyle = 'rgba(0,220,255,.9)'; ctx.fillText(ln, x + j, y + j * .3); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = col; ctx.fillText(ln, x, y); if (j > size * .03) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x - W * .3, y - size * (.3 + Math.random() * .4), W * .6, 3); } break; }
      case 'marker': { const w = ctx.measureText(ln).width; const k = E.inOut(clamp((lt - i * .2) / .5)); ctx.fillStyle = col === '#FFFFFF' ? pal.a[2] : col; ctx.save(); ctx.translate(x - w / 2 - size * .1, y - size * .55); ctx.rotate(-.02); ctx.fillRect(0, 0, (w + size * .2) * k, size * .62); ctx.restore(); ctx.fillStyle = '#141414'; ctx.fillText(ln, x, y); break; }
      case 'extrude': { const d = Math.round(size * .12); const c = col === '#FFFFFF' ? pal.a[2] : col; for (let k = d; k > 0; k -= 1) { ctx.fillStyle = shade(c, -.55); ctx.fillText(ln, x + k * .7, y + k); } ctx.fillStyle = c; ctx.lineWidth = size * .04; ctx.strokeStyle = '#111'; ctx.strokeText(ln, x, y); ctx.fillText(ln, x, y); break; }
    }
    ctx.restore();
  });
  ctx.restore();
}
/* Distribute word timings over a duration, weighted by length and punctuation pauses */
function timeWords(text, dur, lead = .12) {
  const words = String(text).split(/\s+/).filter(Boolean); if (!words.length) return [];
  const wt = words.map(w => w.replace(/[^\w]/g, '').length * .9 + 2.2 + (/[,;:]$/.test(w) ? 2.6 : 0) + (/[.!?]$/.test(w) ? 4 : 0));
  const sum = wt.reduce((a, b) => a + b, 0); const span = Math.max(.3, dur - lead - .2); let t = lead;
  return words.map((w, i) => { const d = wt[i] / sum * span; const o = { w, s: t, e: t + d * .92 }; t += d; return o; });
}
function chunkWords(words, n) { const out = []; let cur = []; words.forEach((w, i) => { cur.push(w); if (cur.length >= n || /[.!?,]$/.test(w.w)) { out.push(cur); cur = []; } }); if (cur.length) out.push(cur); return out; }
function drawCaptions(ctx, W, H, words, lt, cs, pal) {
  // cs: {style, pos, color, font, size, words}
  if (!words || !words.length) return; const U = Math.min(W, H), style = cs.style || 'amber';
  if (style === 'amber' || style === 'green') return drawCapPro(ctx, W, H, words, lt, cs, style);
  const per = style === 'pop' ? 1 : style === 'minimal' || style === 'boxed' ? 7 : (cs.words || 3);
  const chunks = chunkWords(words, per); const ch = chunks.find(c => lt >= c[0].s - .05 && lt <= c[c.length - 1].e + .25); if (!ch) return;
  const font = cs.font || ({ bold: 'Montserrat', karaoke: 'Poppins', pop: 'Bangers', minimal: 'Inter', neon: 'Poppins', boxed: 'Inter' }[style]);
  const weight = (style === 'minimal' || style === 'boxed') ? 600 : (font === 'Bangers' ? 400 : 900);
  let size = U * (style === 'pop' ? .11 : style === 'minimal' || style === 'boxed' ? .042 : .07) * (cs.size || 1);
  const up = !(style === 'minimal' || style === 'boxed'); const tokens = ch.map(w => ({ ...w, t: up ? w.w.toUpperCase() : w.w }));
  ctx.save(); ctx.font = `${weight} ${size}px "${font}"`; ctx.textBaseline = 'middle';
  const sp = ctx.measureText(' ').width; let widths = tokens.map(t => ctx.measureText(t.t).width); let tw = widths.reduce((a, b) => a + b, 0) + sp * (tokens.length - 1);
  const maxW = W * .86; let lines = [[]], lw = [0]; tokens.forEach((t, i) => { const L = lines.length - 1; if (lw[L] + widths[i] > maxW && lines[L].length) { lines.push([]); lw.push(0); } lines[lines.length - 1].push(i); lw[lines.length - 1] += widths[i] + sp; });
  const lh = size * 1.25; const baseY = (cs.pos === 'top' ? H * .16 : cs.pos === 'middle' ? H * .55 : H * (H > W ? .7 : .875)) - (lines.length - 1) * lh / 2;
  const cColor = cs.color || (style === 'bold' ? '#FFE14D' : pal.a[0]);
  lines.forEach((ln, li) => {
    const w = lw[li] - sp; let x = W / 2 - w / 2; const y = baseY + li * lh;
    if (style === 'boxed') { ctx.fillStyle = 'rgba(0,0,0,.62)'; roundRect(ctx, x - size * .4, y - lh / 2, w + size * .8, lh, size * .25); ctx.fill(); }
    ln.forEach(i => { const t = tokens[i], ww = widths[i]; const active = lt >= t.s && lt <= t.e + .05, past = lt > t.e; const age = lt - t.s;
      ctx.save(); ctx.translate(x + ww / 2, y);
      if (style === 'pop') { const k = E.elastic(clamp(age / .35)); ctx.scale(k, k); ctx.rotate(Math.sin(t.s * 9) * .06); }
      else if (style === 'bold' && active) { const k = 1 + .12 * E.out(clamp(age / .12)); ctx.scale(k, k); }
      ctx.textAlign = 'center';
      if (style === 'karaoke' && active) { ctx.fillStyle = cColor; roundRect(ctx, -ww / 2 - size * .18, -size * .62, ww + size * .36, size * 1.24, size * .2); ctx.fill(); }
      if (style === 'neon') { ctx.shadowColor = active ? cColor : 'rgba(255,255,255,.4)'; ctx.shadowBlur = active ? size * .6 : size * .2; }
      if (style !== 'minimal' && style !== 'boxed' && style !== 'neon') { ctx.lineWidth = size * .16; ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.strokeText(t.t, 0, 0); }
      if (style === 'minimal') { ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = size * .3; }
      ctx.fillStyle = style === 'karaoke' ? (active ? '#111' : '#fff') : style === 'minimal' || style === 'boxed' ? (past || active ? '#fff' : 'rgba(255,255,255,.55)') : (active ? cColor : '#fff');
      if (style === 'boxed' && active) ctx.fillStyle = cColor;
      ctx.fillText(t.t, 0, 0); ctx.restore(); x += ww + sp; });
  });
  ctx.restore();
}
/* SRT export from flattened words */
function toSRT(segs) { const f = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, x = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')},${String(r).padStart(3, '0')}`; };
  return segs.map((s, i) => `${i + 1}\n${f(s.s)} --> ${f(s.e)}\n${s.text}\n`).join('\n'); }

function capKey(ch) { let b = 0, bs = -1; ch.forEach((w, i) => { const c = w.w.replace(/[^\w$%]/g, ''); const sc = (/\d/.test(c) ? 20 : 0) + (STOP.has(c.toLowerCase()) ? -10 : c.length); if (sc > bs) { bs = sc; b = i; } }); return b; }
function drawCapPro(ctx, W, H, words, lt, cs, style) {
  const U = Math.min(W, H); const per = cs.words && cs.words < 3 ? cs.words : 3; const chunks = chunkWords(words, per); const ch = chunks.find(c => lt >= c[0].s - .05 && lt <= c[c.length - 1].e + .2); if (!ch) return;
  const size = U * (H > W ? .068 : .062) * (cs.size || 1); const font = cs.font || 'Montserrat'; ctx.save(); ctx.font = `900 ${size}px "${font}"`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const toks = ch.map(w => ({ ...w, t: w.w.toUpperCase() })); const sp = ctx.measureText(' ').width; const ws = toks.map(t => ctx.measureText(t.t).width); const maxW = W * (H > W ? .7 : .5);
  const lines = [[]]; let lw = 0; toks.forEach((t, i) => { if (lw + ws[i] > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += ws[i] + sp; });
  const key = capKey(ch); const hi = style === 'green' ? '#39E75F' : (cs.color || '#FFB020'); const lh = size * 1.08; const y0 = (cs.pos === 'top' ? H * .17 : cs.pos === 'middle' ? H * .58 : H * (H > W ? .78 : .84)) - (lines.length - 1) * lh / 2;
  const pop = E.back(clamp((lt - ch[0].s + .05) / .18)); ctx.translate(W / 2, y0); ctx.scale(.85 + .15 * pop, .85 + .15 * pop); ctx.translate(-W / 2, -y0);
  lines.forEach((ln, li) => { const w = ln.reduce((a, i) => a + ws[i], 0) + sp * (ln.length - 1); let x = W / 2 - w / 2; const y = y0 + li * lh;
    ln.forEach(i => { const t = toks[i]; const active = lt >= t.s - .03 && lt <= t.e + .05; const isHi = style === 'green' ? active : i === key; ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = '#0b0b0b'; ctx.strokeText(t.t, x, y); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowOffsetY = size * .06; ctx.shadowBlur = 0; ctx.fillStyle = isHi ? hi : '#FFF8EC'; ctx.fillText(t.t, x, y); ctx.shadowColor = 'transparent'; x += ws[i] + sp; }); });
  ctx.restore();
}
