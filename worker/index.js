/* Cutline Studio worker: /api/* endpoints; every other path is the static site from ./dist */
import { handlePlan, json } from './plan.js';
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/plan') return handlePlan(req, env, ctx).catch(e => json({ error: 'busy', why: String(e && e.message || e).slice(0, 200) }, 429));
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(req);
  },
};
