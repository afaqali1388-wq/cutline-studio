/* ============ PLATFORM: AI (Claude via page capability, local fallbacks), downloads ============ */
const CL = { sample: null, tts: null, dl: null };
function updateAiBadge() { const b = $('#aiBadge'); if (!b) return; b.hidden = false; b.textContent = aiReady() ? '● AI: ' + aiLabel() : '○ Connect AI'; b.classList.toggle('off', !aiReady()); }
(async () => {
  setTimeout(updateAiBadge, 50);
  if (!window.claude || !window.claude.use) return;
  try { CL.sample = await claude.use('sample'); } catch (e) { }
  try { CL.tts = await claude.use('tts'); VOICE.claude = CL.tts; } catch (e) { }
  try { CL.dl = await claude.use('downloads'); } catch (e) { }
  updateAiBadge();
  if (typeof onPlatformReady === 'function') onPlatformReady();
})();
/* Free AI on your own domain: the viewer's own free Google Gemini key (or any OpenAI-compatible endpoint). Stored only in their browser. */
const AIS = (() => { try { return JSON.parse(localStorage.getItem('cut_ai') || '{}'); } catch (e) { return {}; } })();
function aiReady() { return !!(CL.sample || AIS.key); }
function aiLabel() { return CL.sample ? 'Claude' : AIS.key ? (AIS.provider === 'openai' ? 'Custom AI' : 'Gemini') : ''; }
async function askKey(prompt, tier) {
  const gem = AIS.provider !== 'openai'; const url = gem ? 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions' : AIS.url; const model = AIS.model || (gem ? (tier === 'quick' ? 'gemini-2.5-flash-lite' : 'gemini-2.5-flash') : 'gpt-4o-mini');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AIS.key }, body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: .8 }) });
  if (!r.ok) throw new Error('AI ' + r.status); const j = await r.json(); return j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : null;
}
async function ask(prompt, tier = 'default') {
  if (!CL.sample && AIS.key) { try { return await askKey(prompt, tier); } catch (e) { toast('AI request failed (' + e.message + '), used the built-in generator', 'err'); return null; } }
  if (!CL.sample) return null;
  try { const r = await CL.sample(prompt, { modelTier: tier }); return r.text; } catch (e) { if (e && e.code === 'not_granted') { CL.sample = null; $('#aiBadge').hidden = true; } else toast('AI is busy, used the built-in generator instead'); return null; }
}
async function askJSON(prompt, tier = 'default') { const t = await ask(prompt + '\n\nReply with only valid JSON, no prose, no code fences.', tier); if (!t) return null; try { const m = t.match(/[\[{][\s\S]*[\]}]/); return JSON.parse(m ? m[0] : t); } catch (e) { return null; } }
async function saveFile(filename, blob) {
  if (CL.dl) { try { await CL.dl.save({ filename, data: blob }); toast('Saved ' + filename, 'ok'); return true; } catch (e) { if (e && e.code && e.code !== 'declined') toast('Download was blocked: ' + (e.message || e.code), 'err'); return false; } }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('Saved ' + filename, 'ok'); return true; }
  catch (e) { toast('This viewer blocks downloads. Open the standalone file to save.', 'err'); return false; }
}
/* ---------- local fallback generators (template + keyword driven) ---------- */
function localScript(topic) {
  const T = topic.trim().replace(/\.$/, ''); const t = T.charAt(0).toUpperCase() + T.slice(1);
  return `Most people get ${T} completely wrong. And it is costing them more than they think.\n\nHere is the simple truth about ${T} that nobody explains properly.\n\nFirst, the basics. ${t} works best when you understand the one idea underneath it, not a hundred tricks on top.\n\nSecond, the mistake. Most beginners rush the first step, then wonder why nothing improves after a month.\n\nThird, the fix. Start small, measure one number every week, and change only one thing at a time.\n\nDo this for thirty days and the results compound faster than you expect.\n\nIf this helped, subscribe, because next week we go even deeper into ${T}.`;
}
const POWER = ['secret', 'mistake', 'never', 'truth', 'why', 'how', 'stop', 'fast', 'easy', 'free', 'proven', 'insane', 'finally', 'exposed', 'nobody', 'actually', 'worst', 'best', 'only', 'real'];
function localTitles(topic) {
  const T = topic.trim().replace(/\.$/, ''), C = T.charAt(0).toUpperCase() + T.slice(1);
  return [`${C}: The Mistake Almost Everyone Makes`, `I Tried ${C} for 30 Days. Here's What Happened`, `Why ${C} Isn't Working for You (And the Fix)`, `${C} Explained in 5 Minutes`, `The Truth About ${C} Nobody Tells You`, `Stop Doing This If You Want ${C} to Work`, `${C}: 7 Things I Wish I Knew Sooner`, `How ${C} Actually Works`];
}
function scoreTitle(t) {
  const s = String(t), len = s.length, w = s.toLowerCase(); let sc = 50; const notes = [];
  if (len >= 40 && len <= 65) { sc += 15; notes.push('Good length, fits on mobile without cutting off'); } else if (len > 70) { sc -= 15; notes.push(`Too long (${len} chars): YouTube truncates around 60–70`); } else if (len < 25) { sc -= 5; notes.push('Very short: add a benefit or curiosity hook'); } else notes.push(`Length ${len} chars is acceptable`);
  if (/\d/.test(s)) { sc += 10; notes.push('Uses a number (specific promise)'); } else notes.push('Try adding a number (days, steps, money)');
  const p = POWER.filter(x => w.includes(x)); if (p.length) { sc += Math.min(15, p.length * 7); notes.push('Curiosity / power words: ' + p.join(', ')); } else notes.push('No curiosity word: consider "why", "mistake", "truth"');
  if (/[?!:()]/.test(s)) { sc += 5; notes.push('Punctuation creates a beat'); }
  if (s === s.toUpperCase() && len > 12) { sc -= 10; notes.push('ALL CAPS title reads as spam: keep caps for 1–2 words'); }
  if (/\b(i|my|you|your)\b/i.test(s)) { sc += 5; notes.push('Personal framing (I / you) feels human'); }
  return { score: clamp(sc, 0, 100), notes };
}
function localTags(text) { const k = keywords(text, 14); const out = new Set(); k.forEach(x => out.add(x)); for (let i = 0; i < k.length - 1; i++) out.add(k[i] + ' ' + k[i + 1]); return [...out].slice(0, 20); }
function chaptersFromProject() { const v = P.tracks.video; if (!v.length) return []; const out = []; let last = -99; v.forEach((c, i) => { if (c.start - last >= 10 || i === 0) { out.push({ t: i === 0 ? 0 : c.start, label: i === 0 ? 'Intro' : (c.title || punchTitle(c.text || 'Part ' + (i + 1), 5)).toLowerCase().replace(/^\w/, m => m.toUpperCase()) }); last = c.start; } }); return out; }
function hookCheck(text) {
  const first = splitScript(text)[0] || ''; const w = first.split(/\s+/).filter(Boolean).length; const notes = []; let sc = 40; const L = first.toLowerCase();
  if (w <= 18) { sc += 15; notes.push(`First line is ${w} words: lands in under ~6 seconds`); } else { sc -= 10; notes.push(`First line is ${w} words: cut it to under 18 so the hook lands within the first few seconds`); }
  if (/\?/.test(first)) { sc += 10; notes.push('Opens with a question (open loop)'); }
  if (/\b(you|your)\b/.test(L)) { sc += 10; notes.push('Speaks to the viewer directly'); }
  if (/\d/.test(first)) { sc += 8; notes.push('Has a concrete number'); }
  if (/\b(hey guys|welcome back|in this video|today i|hi everyone)\b/.test(L)) { sc -= 25; notes.push('Starts with a warm-up ("welcome back", "in this video"): viewers leave here, start with the payoff or the stakes'); }
  if (/\b(wrong|mistake|secret|never|nobody|truth|why|stop|actually|costing|lose)\b/.test(L)) { sc += 12; notes.push('Has tension or stakes'); }
  return { score: clamp(sc, 0, 100), first, notes };
}
