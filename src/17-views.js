/* ============ LIBRARY, THUMBNAILS, CREATOR TOOLS, INIT ============ */
const LIB = { cat: 'All', raf: 0 };
let _propT = 0;
async function renderProps() { const q = ($('#propQ').value || '').trim(); const loc = searchEmoji(q || 'star', q ? 90 : 60);
  const html = loc.map(x => `<button class="pg" data-e="${esc(x.e)}" title="${esc(x.label)}">${(typeof flPath === 'function' && USE_FLUENT && flPath(x.e)) ? `<img loading="lazy" alt="" src="${FL_BASE + flPath(x.e)}" onerror="this.replaceWith(document.createTextNode('${x.e}'))">` : x.e}<small>${esc(x.label)}</small></button>`).join(''); $('#propGrid').innerHTML = html;
  const bind = () => $$('#propGrid .pg').forEach(b => b.onclick = () => { const o = b.dataset.icon ? { icon: b.dataset.icon, x: .75, y: .4, scale: 1 } : { text: b.dataset.e, x: .75, y: .4, scale: 1, outline: true }; snapshot(); P.tracks.overlays.push({ id: uid(), assetId: 'sticker', start: PLAY.t, dur: 3, o }); saveLocal(); toast('Sticker added at ' + fmtT(PLAY.t)); }); bind();
  if (q) { const my = ++_propT; const ids = await iconifySearch(q, 60); if (my !== _propT || !ids.length) return; $('#propGrid').insertAdjacentHTML('beforeend', ids.map(id => `<button class="pg" data-icon="${esc(id)}" title="${esc(id)}"><img loading="lazy" alt="" src="https://api.iconify.design/${esc(id.split(':')[0])}/${esc(id.split(':')[1])}.svg?height=96"><small>${esc(id.split(':')[1].replace(/-/g, ' '))}</small></button>`).join('')); bind(); } }
function renderLibrary() {
  const cats = ['All', ...ASSET_CATS]; $('#libCats').innerHTML = cats.map(c => `<button class="${LIB.cat === c ? 'on' : ''}" data-c="${c}">${c}</button>`).join('');
  $$('#libCats button').forEach(b => b.onclick = () => { LIB.cat = b.dataset.c; renderLibrary(); });
  const q = ($('#libSearch').value || '').toLowerCase(); const list = ASSETS.filter(a => (LIB.cat === 'All' || a.cat === LIB.cat) && (!q || (a.name + ' ' + a.tags + ' ' + a.cat).toLowerCase().includes(q)));
  $('#libGrid').innerHTML = list.map(a => `<div class="card" data-a="${a.id}" tabindex="0"><canvas width="384" height="216"></canvas><div class="cap"><b>${esc(a.name)}</b><span class="small mut">${esc(a.cat)} · ${a.dur}s</span></div></div>`).join('') || '<div class="empty">No assets match.</div>';
  $$('#libGrid .card').forEach(el => { const go = () => addAsset(el.dataset.a); el.onclick = go; el.onkeydown = e => e.key === 'Enter' && go(); });
  cancelAnimationFrame(LIB.raf); const cards = $$('#libGrid .card'); const t0 = performance.now();
  const tick = () => { if (VIEW !== 'library') return; const T = (performance.now() - t0) / 1000; cards.forEach((el, i) => { const a = ASSET_BY_ID[el.dataset.a], cv = el.querySelector('canvas'), x = cv.getContext('2d'); const lt = (T + i * .37) % (a.dur + .6); const g = x.createLinearGradient(0, 0, 384, 216); g.addColorStop(0, '#3a4256'); g.addColorStop(1, '#171a22'); x.fillStyle = g; x.fillRect(0, 0, 384, 216); try { a.draw(x, 384, 216, Math.min(lt, a.dur - .01), a.dur, { ...a.def }, pal()); } catch (e) { } }); LIB.raf = requestAnimationFrame(tick); };
  tick();
}
/* ---------- THUMBNAILS ---------- */
const TH_SIZES = { yt: ['YouTube thumbnail', 1280, 720], short: ['Shorts / Reels / TikTok cover', 1080, 1920], ig: ['Instagram square', 1080, 1080], igp: ['Instagram portrait 4:5', 1080, 1350], x: ['X / Twitter post', 1600, 900], fb: ['Facebook / LinkedIn link', 1200, 630], banner: ['YouTube channel banner', 2560, 1440], pod: ['Podcast cover', 1400, 1400] };
const TH_TPL = { split: 'Text + subject', center: 'Big centre', versus: 'Versus', list: 'Big number', reaction: 'Presenter', doc: 'Documentary' };
const TH = { size: 'yt', tpl: 'split', bg: 'frame', t: 0, stock: 'city', style: 'depth25', img: null, solid: '#E63946', subj: 'rocket', vars: [], inited: false };
function thState() { return { ...TH, head: $('#thHead').value, sub: $('#thSub').value, font: $('#thFont').value, c1: $('#thC1').value, c2: $('#thC2').value, c3: $('#thC3').value, subj: $('#thSubj').value, char: $('#thChar').value, arrow: $('#thArrow').checked, circle: $('#thCircle').checked, glow: $('#thGlow').checked, dark: $('#thDark').checked, sz: +$('#thSz').value }; }
function drawThumb(ctx, W, H, S) {
  const U = Math.min(W, H), portrait = H > W * 1.1, p = pal(); ctx.save(); ctx.clearRect(0, 0, W, H);
  // background
  if (S.bg === 'frame' && P.tracks.video.length) { const [c] = clipAt(S.t || 0); try { renderClip(ctx, W, H, c, (S.t || 0) - c.start, null); } catch (e) { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H); } }
  else if (S.bg === 'stock' || (S.bg === 'frame')) renderStock(ctx, W, H, S.stock, 11, camAt('static', 0, 0), {});
  else if (S.bg === 'style') renderClip(ctx, W, H, { id: 'thsty', kind: 'scene', style: S.style, text: S.head, icons: [S.subj, 'star'], kw: '', pose: 'point', stock: S.stock, seed: 21, cam: 'static', dur: 4 }, 3.4, null);
  else if (S.bg === 'upload' && S.img) { const iw = S.img.naturalWidth, ih = S.img.naturalHeight, k = Math.max(W / iw, H / ih); ctx.drawImage(S.img, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); }
  else { const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, S.solid); g.addColorStop(1, shade(S.solid, -.45)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = U * .02; for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(i * U * .12, 0); ctx.lineTo(i * U * .12 - H, H); ctx.stroke(); } }
  if (S.dark) { const g = S.tpl === 'split' && !portrait ? ctx.createLinearGradient(0, 0, W, 0) : ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(.55, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,.05)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (S.tpl === 'doc') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * .1); ctx.fillRect(0, H * .9, W, H * .1); }
  if (S.tpl === 'versus') { ctx.fillStyle = rgba(p.a[0], .55); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * .54, 0); ctx.lineTo(W * .46, H); ctx.lineTo(0, H); ctx.fill(); ctx.fillStyle = rgba(p.a[1], .55); ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * .54, 0); ctx.lineTo(W * .46, H); ctx.lineTo(W, H); ctx.fill(); }
  // subject
  const subjX = portrait ? W * .5 : (S.tpl === 'center' || S.tpl === 'doc' ? W * .5 : S.tpl === 'versus' ? W * .25 : W * .72), subjY = portrait ? H * .62 : H * .55, sR = U * (S.tpl === 'center' ? .42 : .55);
  const subj = () => { if (S.char === 'flat') flatPerson(ctx, subjX, portrait ? H * .98 : H * 1.12, U * .4, S.tpl === 'reaction' ? 'celebrate' : 'point', .3, 3, p); else if (S.char === 'stick') { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(subjX, subjY - U * .1, U * .32, 0, TAU); ctx.fill(); ctx.restore(); stickFigure(ctx, subjX, subjY + U * .3, U * .3, 'celebrate', .2, '#111'); } else if (S.subj !== 'none') drawIcon(ctx, S.subj, subjX, subjY, sR, p, 'depth', 1); };
  if (S.glow && S.subj !== 'none' && S.tpl !== 'doc') { const g = ctx.createRadialGradient(subjX, subjY, 0, subjX, subjY, sR * .9); g.addColorStop(0, rgba(S.c2, .7)); g.addColorStop(1, rgba(S.c2, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (S.tpl !== 'doc' || S.subj !== 'none') { ctx.save(); if (S.glow) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = U * .05; } subj(); ctx.restore(); }
  if (S.tpl === 'versus' && S.subj !== 'none') drawIcon(ctx, S.subj === 'cross' ? 'check' : 'cross', W * .75, subjY, sR * .8, p, 'depth', 1);
  // headline
  const head = String(S.head || '').toUpperCase(); const font = S.font || 'Anton'; const words = head.split(/\s+/).filter(Boolean); const hl = words.findIndex(w => /\d/.test(w)); const hiIdx = hl >= 0 ? hl : words.length - 1;
  let box; if (portrait) box = [W * .07, H * .08, W * .86, H * .32]; else if (S.tpl === 'center' || S.tpl === 'doc' || S.tpl === 'reaction') box = [W * .06, S.tpl === 'reaction' ? H * .05 : H * .28, W * .88, H * .4]; else if (S.tpl === 'versus') box = [W * .05, H * .05, W * .9, H * .28]; else box = [W * .05, H * .14, W * .55, H * .72];
  if (S.tpl === 'list') { ctx.save(); ctx.font = `400 ${U * .55}px Anton`; ctx.textBaseline = 'top'; ctx.fillStyle = S.c2; ctx.lineWidth = U * .02; ctx.strokeStyle = S.c3; const num = (head.match(/\d+/) || ['7'])[0]; ctx.strokeText(num, W * .05, H * .12); ctx.fillText(num, W * .05, H * .12); const nw = ctx.measureText(num).width; ctx.restore(); box = [W * .07 + nw, H * .2, W * .55 - nw * .5, H * .6]; }
  const { size, lines } = fitFont(ctx, head.replace(/^\d+\s/, S.tpl === 'list' ? '' : '$&'), font, font === 'Montserrat' || font === 'Poppins' ? 900 : 400, box[2], box[3], U * .26 * S.sz, .98);
  const lh = size * .98; const total = lines.length * lh; let y = box[1] + (box[3] - total) / 2 + size * .82; const al = (S.tpl === 'split' || S.tpl === 'list') && !portrait ? 'left' : 'center'; const x0 = al === 'left' ? box[0] : W / 2;
  ctx.textAlign = al; ctx.lineJoin = 'round'; let wi = 0;
  lines.forEach(ln => { const ws = ln.split(' '); let x = al === 'left' ? x0 : x0 - ctx.measureText(ln).width / 2; ctx.textAlign = 'left';
    ws.forEach(w => { const isHi = wi === hiIdx; const ww = ctx.measureText(w).width; if (isHi && S.tpl !== 'doc') { ctx.save(); ctx.fillStyle = S.c2; ctx.translate(x - size * .08, y - size * .82); ctx.rotate(-.02); ctx.fillRect(0, 0, ww + size * .16, size * .95); ctx.restore(); }
      ctx.lineWidth = size * .14; ctx.strokeStyle = S.c3; if (!(isHi && S.tpl !== 'doc')) ctx.strokeText(w, x, y); ctx.fillStyle = isHi && S.tpl !== 'doc' ? S.c3 : S.c1; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = isHi ? 0 : size * .08; ctx.fillText(w, x, y); ctx.shadowBlur = 0; x += ww + ctx.measureText(' ').width; wi++; }); y += lh; });
  if (S.sub) { ctx.font = `800 ${U * .045}px Montserrat`; const tw = ctx.measureText(S.sub.toUpperCase()).width + U * .06; const sx = portrait ? W / 2 - tw / 2 : (al === 'left' ? box[0] : W / 2 - tw / 2), sy = portrait ? H * .44 : (S.tpl === 'reaction' ? H * .5 : Math.min(H * .86, y - lh + size * .5)); ctx.fillStyle = '#E62117'; roundRect(ctx, sx, sy, tw, U * .075, U * .015); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(S.sub.toUpperCase(), sx + U * .03, sy + U * .04); ctx.textBaseline = 'alphabetic'; }
  if (S.arrow) ASSET_BY_ID.arrow.draw(ctx, W, H, 1.2, 3, { color: S.c2, x: portrait ? .3 : (S.tpl === 'split' ? .5 : .3), y: portrait ? .5 : .45 }, p);
  if (S.circle) ASSET_BY_ID.circle.draw(ctx, W, H, 1.2, 3, { color: '#FF3B30', x: subjX / W, y: subjY / H, scale: 1.3 }, p);
  ctx.restore(); return { size, lines };
}
function thRender() {
  const S = thState(); const [, W, H] = TH_SIZES[S.size]; const cv = $('#thCanvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); const info = drawThumb(ctx, W, H, S);
  const mob = $('#thMobile'); const sizes = H > W ? [[90, 160, 'Shorts shelf'], [135, 240, 'Feed']] : [[168, 94, 'Up next'], [246, 138, 'Search'], [360, 202, 'Home feed']];
  mob.innerHTML = sizes.map(([w, h, l]) => `<figure><canvas width="${w * 2}" height="${h * 2}" style="width:${w}px;height:${h}px"></canvas><figcaption>${l} · ${w}px</figcaption></figure>`).join('');
  $$('canvas', mob).forEach(c => c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height));
  const words = String(S.head).split(/\s+/).filter(Boolean).length; const textH = info.size * info.lines.length / H; let sc = 100; const tips = [];
  if (words > 5) { sc -= (words - 5) * 9; tips.push(`${words} words in the headline: aim for 2–5.`); } if (textH < .14) { sc -= 20; tips.push('Text is small at phone size: shorten it or raise the size.'); }
  const d = ctx.getImageData(0, 0, W, H).data; let lum = 0; for (let i = 0; i < d.length; i += 400) lum += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; lum /= d.length / 400; const tl = hexToRgb(S.c1).reduce((a, v, i) => a + v / 255 * [.2126, .7152, .0722][i], 0); if (Math.abs(tl - lum) < .3 && !S.dark) { sc -= 15; tips.push('Low contrast between text and background: turn on Darken background.'); }
  if (S.subj === 'none' && S.char === 'none' && S.bg === 'solid') { sc -= 10; tips.push('Add a subject or character: a clear focal point earns more clicks.'); }
  feedPreview(); sc = clamp(sc, 0, 100); $('#thScore').innerHTML = `<b class="small">Readability</b><div class="bar"><i style="width:${sc}%;background:${sc > 70 ? 'var(--ok)' : sc > 45 ? 'var(--ac2)' : 'var(--ac)'}"></i></div><b>${Math.round(sc)}</b>`; $('#thTips').textContent = tips.join(' ') || 'Reads clearly at every size.';
  $('#thSzV').textContent = S.sz.toFixed(2) + '×';
}
function thBgOpts() { const el = $('#thBgOpts'), b = $('#thBg').value; TH.bg = b;
  if (b === 'frame') el.innerHTML = `<div class="grow"><label class="f">Frame at <span id="thTV">${fmtT(TH.t)}</span></label><input type="range" id="thT" min="0" max="${projDur().toFixed(2)}" step=".05" value="${TH.t}"></div>${P.tracks.video.length ? '' : '<span class="small mut">No video yet: showing a stock scene.</span>'}`;
  else if (b === 'stock') el.innerHTML = `<select id="thStock">${opt(Object.fromEntries(STOCK_KEYS.map(x => [x, STOCK_SCENES[x].name])), TH.stock)}</select>`;
  else if (b === 'style') el.innerHTML = `<select id="thStyle">${opt(Object.fromEntries(STYLE_LIST.filter(s => s.group !== 'Stock').map(s => [s.id, s.name])), TH.style)}</select>`;
  else if (b === 'upload') { el.innerHTML = `<button class="btn sm" id="thUp">Choose image</button>`; $('#thUp').onclick = () => $('#thUpload').click(); }
  else el.innerHTML = `<input type="color" id="thSolid" value="${TH.solid}">`;
  $('#thT') && ($('#thT').oninput = e => { TH.t = +e.target.value; $('#thTV').textContent = fmtT(TH.t); thRender(); }); $('#thStock') && ($('#thStock').onchange = e => { TH.stock = e.target.value; thRender(); }); $('#thStyle') && ($('#thStyle').onchange = e => { TH.style = e.target.value; thRender(); }); $('#thSolid') && ($('#thSolid').oninput = e => { TH.solid = e.target.value; thRender(); }); thRender(); }
function thInit() {
  if (!TH.inited) { TH.inited = true;
    $('#thSize').innerHTML = Object.entries(TH_SIZES).map(([k, v]) => `<option value="${k}">${v[0]} · ${v[1]}×${v[2]}</option>`).join(''); $('#thFont').innerHTML = FONTS.map(f => `<option>${f}</option>`).join(''); $('#thSubj').innerHTML = '<option value="none">No prop</option>' + ICON_KEYS.map(k => `<option value="${k}" ${k === 'rocket' ? 'selected' : ''}>${k}</option>`).join('');
    $('#thTpl').innerHTML = Object.entries(TH_TPL).map(([k, v]) => `<button data-t="${k}" class="${k === TH.tpl ? 'on' : ''}">${v}</button>`).join('');
    $$('#thTpl button').forEach(b => b.onclick = () => { TH.tpl = b.dataset.t; $$('#thTpl button').forEach(x => x.classList.toggle('on', x === b)); thRender(); });
    $('#thSize').onchange = e => { TH.size = e.target.value; thRender(); }; ['fdDark', 'fdSquint'].forEach(id => $('#' + id).onchange = feedPreview); $('#thBg').onchange = thBgOpts;
    ['thHead', 'thSub', 'thFont', 'thC1', 'thC2', 'thC3', 'thSubj', 'thChar', 'thArrow', 'thCircle', 'thGlow', 'thDark', 'thSz'].forEach(id => $('#' + id).addEventListener('input', thRender));
    $('#thUpload').onchange = async e => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.src = URL.createObjectURL(f); await img.decode().catch(() => { }); TH.img = img; thRender(); };
    $('#thDl').onclick = () => $('#thCanvas').toBlob(b => saveFile(slug(P.name) + '-' + TH.size + '.png', b), 'image/png');
    $('#thAuto').onclick = thAuto;
    if (P.tracks.video.length) { const c = P.tracks.video[0]; $('#thHead').value = punchTitle(c.text || P.name, 4); if (c.icons) $('#thSubj').value = c.icons[0]; if (c.stock) TH.stock = c.stock; }
    document.fonts && document.fonts.ready.then(thRender); }
  if (P.aspect === '9:16' && TH.size === 'yt') { TH.size = 'short'; $('#thSize').value = 'short'; }
  thBgOpts();
}
async function thAuto() {
  const v = P.tracks.video; const script = v.map(c => c.text).join(' ') || $('#script').value; if (!script.trim()) return toast('Make a video or write a script first', 'err');
  $('#thAuto').disabled = true; $('#thAuto').textContent = 'Designing…';
  let heads = await askJSON(`Write 3 YouTube thumbnail headlines (2 to 4 words each, punchy, curiosity-driven, no clickbait lies, one may include a number) for this video script:\n${script.slice(0, 2500)}\nReturn a JSON array of 3 strings.`, 'quick');
  if (!Array.isArray(heads) || heads.length < 3) { const k = keywords(script, 6).map(x => x.toUpperCase()); const num = (script.match(/\d+/) || [''])[0]; heads = [punchTitle(v[0] ? v[0].text : script, 3), num ? `${num} ${k[0]}` : `${k[0]} SECRET`, `STOP ${k[1] || k[0]}`]; }
  const picks = [.12, .45, .75].map(f => v.length ? v[Math.min(v.length - 1, Math.floor(f * v.length))] : null);
  const tpls = ['split', 'center', 'reaction'], colors = [['#FFD23D', '#000000'], ['#FF5A36', '#000000'], ['#3DDC97', '#06261a']];
  TH.vars = heads.slice(0, 3).map((h, i) => ({ head: String(h).toUpperCase().slice(0, 40), tpl: tpls[i], t: picks[i] ? picks[i].start + picks[i].dur * .6 : 0, subj: picks[i] && picks[i].icons ? picks[i].icons[0] : 'rocket', c2: colors[i][0], c3: colors[i][1], char: i === 2 ? 'flat' : 'none', bg: v.length ? 'frame' : 'stock' }));
  const [, W, H] = TH_SIZES[TH.size]; $('#thVars').innerHTML = TH.vars.map((_, i) => `<canvas width="${Math.round(W / 4)}" height="${Math.round(H / 4)}" data-i="${i}"></canvas>`).join('');
  const base = thState(); $$('#thVars canvas').forEach((cv, i) => { const S = { ...base, ...TH.vars[i] }; const big = makeCanvas(W, H); drawThumb(big.getContext('2d'), W, H, S); cv.getContext('2d').drawImage(big, 0, 0, cv.width, cv.height); cv.onclick = () => thApply(i); });
  thApply(0); $('#thAuto').disabled = false; $('#thAuto').textContent = 'Auto-generate from my video'; toast('3 thumbnail variants ready — click one to edit it', 'ok');
}
function thApply(i) { const V = TH.vars[i]; if (!V) return; $('#thHead').value = V.head; TH.tpl = V.tpl; TH.t = V.t; TH.bg = V.bg; $('#thBg').value = V.bg; $('#thSubj').value = V.subj; $('#thC2').value = V.c2; $('#thC3').value = V.c3; $('#thChar').value = V.char; $$('#thTpl button').forEach(b => b.classList.toggle('on', b.dataset.t === V.tpl)); $$('#thVars canvas').forEach((c, k) => c.classList.toggle('on', k === i)); thBgOpts(); }
/* ---------- CREATOR TOOLS ---------- */
let TOOLS_ON = false;
function copyBtn(id) { return `<button class="btn sm" data-copy="${id}">Copy</button>`; }
function toolsInit() {
  const scriptText = () => P.tracks.video.map(c => c.text).filter(Boolean).join('\n\n') || $('#script').value;
  if (!TOOLS_ON) { TOOLS_ON = true;
    $('#toolsGrid').innerHTML = `
    <div class="card panel"><h3>Title lab</h3><p class="small mut">Generate titles, then score any title against the checks that drive clicks.</p><div class="row"><input type="text" id="tlTopic" class="grow" placeholder="Video topic"><button class="btn" id="tlGen">Generate</button></div><div class="out" id="tlOut"></div><label class="f">Check a title</label><input type="text" id="tlCheck" placeholder="Paste a title"><div class="score" id="tlScore"></div><div class="small mut" id="tlNotes"></div></div>
    <div class="card panel"><h3>Description, tags & chapters</h3><p class="small mut">Built from your current video: chapters use the real scene timestamps.</p><button class="btn" id="dsGen">Build from my video</button> ${copyBtn('dsOut')}<div class="out" id="dsOut"></div></div>
    <div class="card panel"><h3>Hook checker</h3><p class="small mut">Viewers decide in seconds. Paste your opening or use your script.</p><textarea id="hkText" rows="3"></textarea><div class="row" style="margin-top:8px"><button class="btn" id="hkRun">Check hook</button><button class="btn" id="hkAi">Rewrite 3 hooks</button></div><div class="score" id="hkScore"></div><div class="out" id="hkOut"></div></div>
    <div class="card panel"><h3>Video ideas</h3><p class="small mut">Ideas for your niche with a hook and thumbnail angle for each.</p><div class="row"><input type="text" id="idNiche" class="grow" placeholder="Your niche, e.g. personal finance for students"><button class="btn" id="idGen">Get ideas</button></div><div class="out" id="idOut"></div></div>
    <div class="card panel"><h3>Retention report</h3><p class="small mut">Checks pacing, hook, captions and calls-to-action in your current project.</p><button class="btn" id="rtRun">Analyse my video</button><div class="out" id="rtOut"></div></div>
    <div class="card panel"><h3>Script doctor</h3><p class="small mut">Tightens your script for retention: open loops, shorter lines, a payoff, a clear CTA.</p><button class="btn" id="sdRun">Improve my script</button> ${copyBtn('sdOut')} <button class="btn sm" id="sdUse">Use in Script to video</button><div class="out" id="sdOut"></div></div>
    <div class="card panel"><h3>Captions & transcript</h3><p class="small mut">Download word-timed captions or copy a clean transcript.</p><div class="row"><button class="btn" id="ccSrt">Download .srt</button><button class="btn" id="ccVtt">Download .vtt</button><button class="btn" id="ccTr">Copy transcript</button></div></div>
    <div class="card panel"><h3>Upload checklist</h3><div id="ckList"></div></div>`;
    toolsPro();
    document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (!b) return; const t = $('#' + b.dataset.copy).textContent; navigator.clipboard.writeText(t).then(() => toast('Copied', 'ok')).catch(() => toast('Select the text and copy it', 'err')); });
    const tlCheck = () => { const r = scoreTitle($('#tlCheck').value); $('#tlScore').innerHTML = `<div class="bar"><i style="width:${r.score}%"></i></div><b>${r.score}</b>`; $('#tlNotes').textContent = r.notes.join(' · '); };
    $('#tlCheck').oninput = tlCheck;
    $('#tlGen').onclick = async () => { const topic = $('#tlTopic').value.trim() || P.name; $('#tlOut').textContent = 'Thinking…'; let list = await askJSON(`Write 8 YouTube titles for a video about: ${topic}. Mix curiosity, numbers and clear benefit; under 65 characters; honest, no fake claims. Return a JSON array of strings.`, 'default'); if (!Array.isArray(list)) list = localTitles(topic);
      $('#tlOut').innerHTML = list.map(t => { const s = scoreTitle(t); return `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--ln);padding:6px 0"><span>${esc(t)}</span><span class="chip">${s.score}</span></div>`; }).join(''); };
    $('#dsGen').onclick = async () => { const s = scriptText(); if (!s.trim()) return toast('No script yet', 'err'); const ch = chaptersFromProject(); const chap = ch.length >= 3 ? ch.map(c => `${fmtTS(c.t)} ${c.label}`).join('\n') : '(Chapters need at least 3 sections at least 10 seconds apart)';
      let desc = await ask(`Write a YouTube description (2 short paragraphs, first line hooks and includes the main keyword, then a summary, then a one-line call to subscribe) for this script. Plain text.\n${s.slice(0, 3000)}`, 'quick');
      if (!desc) { const k = keywords(s, 3); desc = `${splitScript(s)[0] || ''}\n\nIn this video we cover ${k.join(', ')} — what works, what doesn't, and the simple steps to get results.\n\nSubscribe for a new video every week.`; }
      $('#dsOut').textContent = `${desc.trim()}\n\nCHAPTERS\n${chap}\n\nTAGS\n${localTags(s).join(', ')}\n\n${localTags(s).slice(0, 3).map(t => '#' + t.replace(/\s+/g, '')).join(' ')}`; };
    $('#hkText').value = (splitScript(scriptText())[0] || '');
    $('#hkRun').onclick = () => { const r = hookCheck($('#hkText').value); $('#hkScore').innerHTML = `<div class="bar"><i style="width:${r.score}%"></i></div><b>${r.score}</b>`; $('#hkOut').textContent = r.notes.map(n => '• ' + n).join('\n'); };
    $('#hkAi').onclick = async () => { const t = $('#hkText').value || scriptText(); $('#hkOut').textContent = 'Writing…'; const r = await ask(`Rewrite this YouTube video opening into 3 alternative hooks, each under 18 words, with stakes or an open loop, no "welcome back". Number them.\n\n${t.slice(0, 1500)}`, 'quick'); $('#hkOut').textContent = r || 'AI is not available here. Formulas that work:\n1. "Most people get X wrong, and it costs them Y."\n2. "I tried X for 30 days. Day 12 changed everything."\n3. "Here is why X happens, and the fix takes 2 minutes."'; };
    $('#idGen').onclick = async () => { const n = $('#idNiche').value.trim(); if (!n) return toast('Type your niche', 'err'); $('#idOut').textContent = 'Thinking…'; const r = await ask(`Give 8 YouTube video ideas for the niche: ${n}. For each: a title, a one-line hook, and a thumbnail concept (2-4 word text + visual). Concise numbered list.`, 'default');
      $('#idOut').textContent = r || ['Beginner mistakes in ' + n, n + ': myths vs facts', 'I tried the most popular ' + n + ' advice for 30 days', 'The ' + n + ' tier list', n + ' explained in 5 minutes', 'What nobody tells you about ' + n, 'Cheap vs expensive ' + n, 'The future of ' + n].map((x, i) => `${i + 1}. ${x}`).join('\n'); };
    $('#rtRun').onclick = () => { const v = P.tracks.video; if (!v.length) return ($('#rtOut').textContent = 'Make a video first.'); const D = projDur(), avg = D / v.length, long = v.filter(c => c.dur > 7).length, words = v.reduce((a, c) => a + (c.text ? c.text.split(/\s+/).length : 0), 0), wpm = words / (D / 60);
      const h = hookCheck(v[0].text || ''); const cta = P.tracks.overlays.some(o => o.assetId === 'subscribe'); const titlesEarly = P.tracks.titles.some(t => t.start < 3);
      $('#rtOut').textContent = [`Length ${fmtT(D)} · ${v.length} shots · average shot ${avg.toFixed(1)}s ${avg <= 5 ? '✓' : '— aim for under 5s'}`, `Long static shots (>7s): ${long} ${long ? '— use Fix-it → Fix slow pacing' : '✓'}`, `Speaking pace ${Math.round(wpm)} words/min ${wpm > 120 && wpm < 190 ? '✓' : '— comfortable range is about 130–180'}`, `Hook score ${h.score}/100 ${h.score >= 60 ? '✓' : '— ' + (h.notes.find(n => /cut|warm|Try|leave/.test(n)) || 'add stakes')}`, `Title in first 3s: ${titlesEarly ? 'yes ✓' : 'no — Fix-it → Strengthen the hook'}`, `Captions: ${P.captions.on ? 'on ✓' : 'off — many viewers watch muted'}`, `Subscribe call-to-action: ${cta ? 'yes ✓' : 'no — add it from Assets'}`, `Music ducking: ${P.music.duck ? 'on ✓' : 'off'}`].join('\n'); };
    $('#sdRun').onclick = async () => { const s = scriptText(); if (!s.trim()) return toast('No script yet', 'err'); $('#sdOut').textContent = 'Rewriting…'; const r = await ask(`Improve this YouTube voiceover script for audience retention. Keep facts and meaning, keep it roughly the same length. Strong hook first line, short sentences, open loops resolved later, a clear payoff, end with a one-line subscribe CTA. Keep blank lines between scenes. Return only the script.\n\n${s}`, 'complex');
      $('#sdOut').textContent = r || 'AI rewriting is available when this page runs inside Claude. Quick manual pass:\n• Move your most surprising line to the top.\n• Cut any sentence over 20 words in two.\n• Tease the best tip early ("the third one surprised me") and pay it off later.\n• End on one clear call-to-action.'; };
    $('#sdUse').onclick = () => { const t = $('#sdOut').textContent; if (t.length < 40) return; $('#script').value = t; scriptStats(); location.hash = '#create'; };
    const vtt = s => 'WEBVTT\n\n' + toSRT(s).replace(/,(\d{3})/g, '.$1').replace(/^\d+\n/gm, '');
    $('#ccSrt').onclick = () => { const s = allCaptionSegs(); if (!s.length) return toast('No captions yet', 'err'); saveFile(slug(P.name) + '.srt', new Blob([toSRT(s)], { type: 'text/plain' })); };
    $('#ccVtt').onclick = () => { const s = allCaptionSegs(); if (!s.length) return toast('No captions yet', 'err'); saveFile(slug(P.name) + '.vtt', new Blob([vtt(s)], { type: 'text/vtt' })); };
    $('#ccTr').onclick = () => navigator.clipboard.writeText(scriptText()).then(() => toast('Transcript copied', 'ok')).catch(() => toast('Copy blocked', 'err'));
    const CK = ['Hook lands in the first 5 seconds', 'Thumbnail readable at phone size (2–5 words)', 'Title under ~65 characters with a clear promise', 'Captions uploaded (.srt)', 'Chapters in the description', 'Music ducked under voice, levels even', 'End screen / subscribe call-to-action', 'Tags and 3 hashtags added', 'Shorts version cut for discovery'];
    let ck = []; try { ck = JSON.parse(localStorage.getItem('s2v_ck') || '[]'); } catch (e) { }
    $('#ckList').innerHTML = CK.map((c, i) => `<label class="row small" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--ln)"><input type="checkbox" data-ck="${i}" ${ck.includes(i) ? 'checked' : ''}> ${c}</label>`).join('');
    $$('[data-ck]').forEach(b => b.onchange = () => { const v2 = $$('[data-ck]').filter(x => x.checked).map(x => +x.dataset.ck); try { localStorage.setItem('s2v_ck', JSON.stringify(v2)); } catch (e) { } });
  }
  if (!$('#tlTopic').value) $('#tlTopic').value = P.name !== 'Untitled video' ? P.name : '';
}
/* ---------- INIT ---------- */
function onPlatformReady() { if ($('#voiceEng')) voiceOptions(); }
(function init() {
  try { const s = localStorage.getItem('s2v_project'); if (s) { const p = JSON.parse(s); if (p && p.tracks) { P = p; P.tracks.video.forEach(c => { if (c.vbuf) c.vbuf = false; }); } } } catch (e) { }
  homeInit(); createInit(); editorInit(); autoeditInit(); $('#libSearch').oninput = renderLibrary; let pt; $('#propQ').oninput = () => { clearTimeout(pt); pt = setTimeout(renderProps, 250); }; loadEmojiFont();
  if (P.tracks.video.length) { renderBoard(); CR.aspect = P.aspect; $$('#aspSeg button').forEach(b => b.classList.toggle('on', b.dataset.a === P.aspect)); $('#btnGen').textContent = 'Regenerate video'; }
  route(); if (document.fonts) document.fonts.ready.then(() => { if (VIEW === 'editor') edFrame(PLAY.t); if (VIEW === 'create') cvFrame(PLAY.t); });
})();
