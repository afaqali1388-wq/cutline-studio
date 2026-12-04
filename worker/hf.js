/* ============ /api/hf/<path>: same-origin mirror of the free Kokoro voice model (follows HF redirects, edge-cached) ============ */
const ALLOW = /^onnx-community\/Kokoro-82M-v1\.0-ONNX\/resolve\/[\w.-]+\/[\w./-]+$/;
export async function handleHF(req, env, ctx) { const u = new URL(req.url); const path = u.pathname.replace(/^\/api\/hf\//, ''); if (!ALLOW.test(path) || path.includes('..')) return new Response('not allowed', { status: 403 });
  const cache = caches.default; const key = new Request('https://hf-cache.cutline/' + path); let hit = await cache.match(key); if (hit) return hit;
  const r = await fetch('https://huggingface.co/' + path, { redirect: 'follow', headers: { 'user-agent': 'cutline-studio' } }); if (!r.ok) return new Response('upstream ' + r.status, { status: r.status === 404 ? 404 : 502 });
  const h = new Headers({ 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'public, max-age=2592000, immutable', 'access-control-allow-origin': '*' }); const len = r.headers.get('content-length'); if (len) h.set('content-length', len);
  const [a, b] = r.body.tee(); const out = new Response(a, { headers: h }); if (ctx && ctx.waitUntil) ctx.waitUntil(cache.put(key, new Response(b, { headers: h })).catch(() => {})); return out; }
