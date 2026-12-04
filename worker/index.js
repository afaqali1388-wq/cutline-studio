/* Cutline Studio worker: /api/* endpoints; every other path is the static site from ./dist */
import { handlePlan, json } from './plan.js';
import { handleStock, handleMedia, handleVpick, handleUnsplashPing } from './stock.js';
import { handleThumbplan } from './thumb.js';
import { handleUsage, rateLimited } from './usage.js';
import { handleImage } from './image.js';
import { handleHF } from './hf.js';
const ROUTES = { '/api/plan': handlePlan, '/api/stock': handleStock, '/api/media': handleMedia, '/api/vpick': handleVpick, '/api/unsplash-ping': handleUnsplashPing, '/api/thumbplan': handleThumbplan, '/api/usage': handleUsage, '/api/image': handleImage };
const LIMITED = new Set(['/api/plan', '/api/thumbplan', '/api/vpick', '/api/image']);
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); const h = ROUTES[url.pathname];
    if (h && LIMITED.has(url.pathname) && rateLimited(req, url.pathname === '/api/vpick' ? 80 : 40)) return json({ error: 'busy', why: 'too many requests, try again in a few minutes' }, 429);
    if (h) return h(req, env, ctx).catch(e => json({ error: 'busy', why: String(e && e.message || e).slice(0, 200) }, url.pathname === '/api/media' ? 502 : 429));
    if (url.pathname.startsWith('/api/hf/')) return handleHF(req, env, ctx).catch(() => new Response('busy', { status: 502 }));
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(req);
  },
};
