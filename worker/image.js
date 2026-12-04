/* ============ /api/image: free AI pictures for the Cinematic style (brief 11: raced providers, hard daily caps) ============ */
import { json } from './plan.js';
const MEM = new Map(); const day = () => new Date().toISOString().slice(0, 10);
const bump = (k, n = 1) => { const v = (MEM.get(k) || 0) + n; MEM.set(k, v); return v; };
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join(''); }
function providers(env, p, w, h, seed) { const L = []; const q = encodeURIComponent(p);
  const poll = key => async signal => { const r = await fetch(`https://image.pollinations.ai/prompt/${q}?width=${w}&height=${h}&seed=${seed}&model=flux&nologo=true&private=true&safe=true`, { signal, headers: key ? { authorization: `Bearer ${key}` } : {} }); if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error('pollinations ' + r.status); return r; };
  if (env.POLLINATIONS_KEY) L.push(['pollinations', poll(env.POLLINATIONS_KEY)]);
  if (env.TOGETHER_API_KEY) L.push(['together', async signal => { const r = await fetch('https://api.together.xyz/v1/images/generations', { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${env.TOGETHER_API_KEY}` }, body: JSON.stringify({ model: env.TOGETHER_IMAGE_MODEL || 'black-forest-labs/FLUX.1-schnell-Free', prompt: p, width: w, height: h, steps: 4, n: 1, seed, response_format: 'b64_json' }) }); if (!r.ok) throw new Error('together ' + r.status); const j = await r.json(); const b64 = j?.data?.[0]?.b64_json; if (!b64) throw new Error('together empty'); const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); return new Response(bin, { headers: { 'content-type': 'image/png' } }); }]);
  if (env.HF_TOKEN) L.push(['huggingface', async signal => { const r = await fetch('https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell', { method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: `Bearer ${env.HF_TOKEN}` }, body: JSON.stringify({ inputs: p, parameters: { width: w, height: h, seed } }) }); if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) throw new Error('hf ' + r.status); return r; }]);
  if (env.POLLINATIONS_ANON !== '0') L.push(['pollinations-anon', poll('')]);
  return L; }
/* race: start the first, add the next one every 4.5 s, first picture wins */
function race(list, ms = 4500, total = 60000) { return new Promise(resolve => { let i = 0, live = 0, done = false; const ctrls = []; const log = [];
  const end = r => { if (done) return; done = true; ctrls.forEach(c => c.abort()); resolve(r); }; setTimeout(() => end(null), total);
  const next = () => { if (done || i >= list.length) { if (!live && !done) end(null); return; } const [id, fn] = list[i++]; const ac = new AbortController(); ctrls.push(ac); live++; const t = setTimeout(next, ms);
    fn(ac.signal).then(r => { clearTimeout(t); end({ r, id, log }); }, e => { clearTimeout(t); live--; log.push(id + ': ' + String(e.message || e).slice(0, 60)); next(); }); };
  next(); }); }
export async function handleImage(req, env) { const u = new URL(req.url); const prompt = String(u.searchParams.get('prompt') || '').replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, 500); if (prompt.length < 4) return json({ error: 'no prompt' }, 400);
  const w = Math.min(1344, Math.max(256, Math.round((+u.searchParams.get('w') || 1280) / 64) * 64)), h = Math.min(1344, Math.max(256, Math.round((+u.searchParams.get('h') || 720) / 64) * 64)), seed = Math.abs(parseInt(u.searchParams.get('seed')) || 1) % 1e9;
  const ip = req.headers.get('cf-connecting-ip') || 'local', dev = String(u.searchParams.get('device') || '').slice(0, 64); const kU = `img:${await sha(ip + '|' + dev)}:${day()}`, kAll = `img:all:${day()}`;
  let used = MEM.get(kU); if (used === undefined && env.CACHE) { used = +(await env.CACHE.get(kU)) || 0; MEM.set(kU, used); }
  if ((used || 0) >= +(env.AI_IMAGES_PER_DAY || 12)) return json({ error: 'limit', why: 'daily AI picture limit reached' }, 429); if ((MEM.get(kAll) || 0) >= +(env.AI_IMAGES_TOTAL_PER_DAY || 400)) return json({ error: 'busy' }, 429);
  const style = ', cinematic film still, natural light, shallow depth of field, highly detailed, no text, no watermark'; const res = await race(providers(env, prompt + style, w, h, seed));
  if (!res) return json({ error: 'busy' }, 429); const v = bump(kU); bump(kAll); if (env.CACHE && v % 2 === 1) await env.CACHE.put(kU, String(v), { expirationTtl: 172800 });
  const hd = new Headers({ 'content-type': res.r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public, max-age=86400', 'x-provider': res.id, 'access-control-allow-origin': '*' }); return new Response(res.r.body, { headers: hd }); }
