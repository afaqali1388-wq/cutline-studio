/* Cutline Studio worker: /api/* endpoints; every other path is the static site from ./dist */
import { handlePlan, json } from './plan.js';
import { handleStock, handleMedia, handleVpick, handleUnsplashPing } from './stock.js';
const ROUTES = { '/api/plan': handlePlan, '/api/stock': handleStock, '/api/media': handleMedia, '/api/vpick': handleVpick, '/api/unsplash-ping': handleUnsplashPing };
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); const h = ROUTES[url.pathname];
    if (h) return h(req, env, ctx).catch(e => json({ error: 'busy', why: String(e && e.message || e).slice(0, 200) }, url.pathname === '/api/media' ? 502 : 429));
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(req);
  },
};
