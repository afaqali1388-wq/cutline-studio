/* ============ usage caps (brief section 11): minutes of video per day, checked on the server by device + IP ============ */
import { json } from './plan.js';
const MEM = new Map(); const day = () => new Date().toISOString().slice(0, 10);
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
async function getUsed(env, k) { if (MEM.has(k)) return MEM.get(k); const v = env.CACHE ? +(await env.CACHE.get(k)) || 0 : 0; MEM.set(k, v); if (MEM.size > 5000) MEM.delete(MEM.keys().next().value); return v; }
export async function handleUsage(req, env, ctx) { let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); } }
  const ip = req.headers.get('cf-connecting-ip') || 'local', dev = String(b.device || new URL(req.url).searchParams.get('device') || '').slice(0, 64); const limit = +(env.FREE_SECONDS_PER_DAY || 1800);
  const kIp = `use:ip:${await sha(ip)}:${day()}`, kDev = dev ? `use:dev:${await sha(dev)}:${day()}` : null; const used = Math.max(await getUsed(env, kIp), kDev ? await getUsed(env, kDev) : 0);
  const add = Math.max(0, Math.min(3600, +b.seconds || 0)); if (b.record && add) { const nv = used + add; MEM.set(kIp, nv); if (kDev) MEM.set(kDev, nv); if (env.CACHE) { const w = Promise.all([env.CACHE.put(kIp, String(nv), { expirationTtl: 172800 }), kDev && env.CACHE.put(kDev, String(nv), { expirationTtl: 172800 })]); ctx && ctx.waitUntil ? ctx.waitUntil(w) : await w; } return json({ ok: true, used: nv, left: Math.max(0, limit - nv), limit }); }
  return json({ ok: used < limit, used, left: Math.max(0, limit - used), limit }); }
/* light per-IP rate limit for the AI endpoints (per isolate; the daily provider caps are the hard stop) */
const RL = new Map();
export function rateLimited(req, max = 40, windowMs = 600000) { const ip = req.headers.get('cf-connecting-ip') || 'local'; const now = Date.now(); const e = RL.get(ip) || { n: 0, t: now }; if (now - e.t > windowMs) { e.n = 0; e.t = now; } e.n++; RL.set(ip, e); if (RL.size > 10000) RL.delete(RL.keys().next().value); return e.n > max; }
