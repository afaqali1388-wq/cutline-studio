/* ============ UX LAYER: first-run guide, live Create stepper, one-click samples, plain-language help ============ */
const UX_SAMPLES = [
  { t: 'Explainer', s: 'Why do cats always land on their feet?\n\nIt starts with a reflex that kicks in after just a quarter second of falling.\n\nFirst, the cat spins its head to see which way is down.\n\nThen the front half twists, and the back half follows like a corkscrew.\n\nThe result: four paws ready, back arched to soften the landing.' },
  { t: 'Story', s: 'In 1911, a handyman walked out of the Louvre with the Mona Lisa under his coat.\n\nNobody noticed for a whole day.\n\nPolice searched for two years while the empty wall drew bigger crowds than the painting ever had.\n\nWhen he finally tried to sell it, the buyer called the police.' },
  { t: 'Tips list', s: 'Three habits that grow any YouTube channel.\n\nFirst, a hook in the first five seconds that shows the payoff.\n\nSecond, packaging. Your thumbnail and title are the door to 10 million views.\n\nThird, pacing keeps people watching every single scene.' },
  { t: 'Shorts', s: 'What happens if you stop sleeping?\n\nAfter one night, your brain starts deleting memories it forgot to save.\n\nAfter three days, you see things that are not there.\n\nSo tonight, go to bed early. Your brain will thank you.' },
];
function uxInit() {
  const create = $('#v-create'); if (!create || $('#uxStep')) return;
  // live stepper
  const bar = document.createElement('div'); bar.id = 'uxStep'; bar.className = 'uxstep';
  bar.innerHTML = `<ol><li data-k="script"><i>1</i><span><b>Script</b><em>Paste, pick a sample, or let AI write it</em></span></li><li data-k="look"><i>2</i><span><b>Look</b><em>Choose a style and format</em></span></li><li data-k="voice"><i>3</i><span><b>Voice</b><em>Pick who narrates</em></span></li><li data-k="go"><i>4</i><span><b>Generate</b><em>Then fine-tune in the editor</em></span></li></ol>`;
  create.prepend(bar);
  bar.querySelectorAll('li').forEach((li, i) => li.onclick = () => { const t = create.querySelectorAll('.card.panel h3')[Math.min(i, 2)]; (i === 3 ? ($('#btnGen') || t) : t)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  // samples row under the script box
  const sc = $('#script'); if (sc) { const row = document.createElement('div'); row.className = 'uxsamples'; row.innerHTML = '<span>Try a sample:</span>' + UX_SAMPLES.map((x, i) => `<button class="btn sm" data-i="${i}">${x.t}</button>`).join(''); sc.parentNode.insertBefore(row, sc); const dir = document.createElement('input'); dir.type = 'text'; dir.id = 'dirText'; dir.className = 'dirtext'; dir.placeholder = 'Direction (optional): e.g. 8 scenes, 40 seconds, warm cinematic look, lofi'; dir.maxLength = 200; sc.parentNode.insertBefore(dir, sc.nextSibling); row.onclick = e => { const b = e.target.closest('button'); if (!b) return; sc.value = UX_SAMPLES[+b.dataset.i].s; sc.dispatchEvent(new Event('input', { bubbles: true })); try { scriptStats(); } catch (_) {} uxUpdate(); toast('Sample loaded. Pick a style, then press Generate.', 'ok'); }; }
  // plain-language hints on the step headers
  const hints = ['Each blank line becomes its own scene. Aim for 1–3 short sentences per scene.', 'Not sure? Turn on “Mix styles” and every line gets the style that suits it best.', 'Studio neural voices sound most natural. The browser voice gives the most exact caption timing.'];
  create.querySelectorAll('.card.panel > h3').forEach((h, i) => { if (i < 3 && !h.querySelector('.uxhelp')) { const q = document.createElement('span'); q.className = 'uxhelp'; q.tabIndex = 0; q.textContent = '?'; q.dataset.tip = hints[i]; h.appendChild(q); } });
  ['input', 'change', 'click'].forEach(ev => create.addEventListener(ev, () => setTimeout(uxUpdate, 30)));
  uxUpdate(); uxWelcome();
}
function uxUpdate() {
  const bar = $('#uxStep'); if (!bar) return; const words = (($('#script') || {}).value || '').trim().split(/\s+/).filter(Boolean).length;
  const done = { script: words >= 8, look: !!document.querySelector('#styleGrid .on, #styleGrid [aria-pressed=true], #mixStyles:checked'), voice: !!(($('#voiceSel') || {}).value), go: typeof P !== 'undefined' && P.tracks && P.tracks.video.length > 0 };
  let cur = null; bar.querySelectorAll('li').forEach(li => { const k = li.dataset.k; li.classList.toggle('done', !!done[k]); li.classList.remove('cur'); if (!done[k] && !cur) cur = li; }); (cur || bar.querySelector('li:last-child')).classList.add('cur');
}
function uxWelcome() {
  let seen = false; try { seen = localStorage.getItem('cut_welcome') === '1'; } catch (_) {} if (seen) return;
  const m = document.createElement('div'); m.className = 'uxwelcome'; let i = 0;
  const slides = [['Welcome to Cutline Studio', 'Turn a script into a finished YouTube video: scenes, voice, captions and music, all in your browser.'], ['1 · Bring your words', 'Paste a script, load a sample, or type a topic and let AI write a hook-first script for you.'], ['2 · Pick a look', '18 styles from whiteboard and pencil sketch to glass 2.7D and script-built 3D worlds. Every line is staged from what it says.'], ['3 · Generate, then polish', 'Your video lands on a timeline. Trim, swap visuals, add titles and assets, then export video, captions and a thumbnail.']];
  const draw = () => { m.innerHTML = `<div class="uxw-card" role="dialog" aria-modal="true" aria-label="Welcome guide"><div class="uxw-dots">${slides.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div><h2>${slides[i][0]}</h2><p>${slides[i][1]}</p><div class="uxw-row"><button class="btn" data-a="skip">Skip</button><span class="grow"></span>${i ? '<button class="btn" data-a="back">Back</button>' : ''}<button class="btn pri" data-a="next">${i === slides.length - 1 ? 'Start creating' : 'Next'}</button></div></div>`; };
  const close = () => { try { localStorage.setItem('cut_welcome', '1'); } catch (_) {} m.remove(); };
  m.onclick = e => { const a = e.target.dataset.a; if (e.target === m || a === 'skip') close(); else if (a === 'back') { i--; draw(); } else if (a === 'next') { if (i === slides.length - 1) { close(); location.hash = '#create'; } else { i++; draw(); } } };
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape' && m.isConnected) { close(); document.removeEventListener('keydown', k); } });
  draw(); document.body.appendChild(m);
}
window.addEventListener('load', () => setTimeout(uxInit, 200));
