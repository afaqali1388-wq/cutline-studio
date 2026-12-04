/* ============ /api/plan: AI scene planner (brief section 3) ============
   free providers only, hedged chain, resting after 402/429, daily caps, 24 h cache. Keys come from env secrets. */
export const PLAN_VERSION = 'p2';
const GENERIC = new Set(['city life', 'nature', 'people', 'people walking', 'abstract background', 'background', 'motion graphics', 'video', 'footage', 'stock footage']);
export const X_KINDS = ['title', 'counter', 'donut', 'bars', 'line', 'timeline', 'list', 'step', 'compare', 'flow', 'question', 'person', 'quote', 'definition', 'icon', 'icons', 'text', 'photo', 'outro', 'talk', 'burst', 'map', 'route', 'pictogram', 'pie', 'gauge', 'stats', 'cycle', 'funnel', 'pyramid', 'venn'];
const X_PERSON = ['', 'think', 'point', 'wave', 'celebrate', 'sad', 'walk', 'sign', 'present'];
const A = {
  kind: ['man', 'woman', 'boy', 'girl', 'oldman', 'oldwoman', 'robot', 'bird', 'bear', 'fox', 'alien', 'dog', 'cat'], skin: ['light', 'fair', 'medium', 'tan', 'brown', 'dark'],
  hair: ['short', 'side', 'spiky', 'curly', 'long', 'bob', 'bun', 'ponytail', 'bald', 'hijab', 'cap', 'afro', 'mohawk', 'buzz', 'braids', 'beanie', 'turban', 'topknot', 'wavy'],
  top: ['shirt', 'tshirt', 'suit', 'hoodie', 'sweater', 'dress', 'kurta', 'coat', 'labcoat', 'uniform', 'jacket', 'vest', 'polo', 'tank', 'apron', 'overalls'], bottom: ['pants', 'jeans', 'shorts', 'skirt'],
  beard: ['none', 'stubble', 'full', 'mustache', 'goatee'], build: ['slim', 'average', 'broad', 'round'],
  set: ['suburb', 'talkshow', 'newsroom', 'podcast', 'library', 'gym', 'rooftop', 'jungle', 'underwater', 'snowtown', 'city', 'street', 'office', 'home', 'bedroom', 'kitchen', 'classroom', 'park', 'forest', 'mountains', 'beach', 'desert', 'village', 'farm', 'road', 'market', 'cafe', 'lab', 'hospital', 'stage', 'space', 'studio'],
  time: ['day', 'sunset', 'night', 'dawn'], weather: ['clear', 'rain', 'snow', 'fog', 'wind'], shot: ['establish', 'wide', 'medium', 'close'],
  cam: ['static', 'push', 'pull', 'panL', 'panR', 'track', 'crane', 'tilt', 'orbit', 'zoom', 'handheld', 'shake'], how: ['hero', 'row', 'orbit', 'compare', 'grow', 'cycle', 'zoom', 'fall'],
  act: ['idle', 'walk', 'run', 'talk', 'wave', 'point', 'present', 'think', 'celebrate', 'jump', 'clap', 'dance', 'nod', 'shake', 'shrug', 'sad', 'angry', 'surprised', 'scared', 'facepalm', 'sit', 'type', 'write', 'read', 'phone', 'call', 'carry', 'money', 'handshake', 'bow', 'exercise', 'drive', 'sleep', 'look'],
  hold: ['', 'phone', 'book', 'coffee', 'briefcase', 'box', 'cash', 'mic', 'sign', 'umbrella', 'flag', 'trophy', 'laptop', 'balloon'],
  fx: ['confetti', 'sparkles', 'hearts', 'coins', 'leaves', 'dust', 'fireflies', 'speedlines', 'spotlight', 'lightning', 'bubbles', 'stars', 'smoke'],
  tstyle: ['pop', 'type', 'slide', 'mask', 'bounce', 'glitch', 'highlight', 'stamp', 'neon', 'kinetic', 'lower', 'bubble', 'none'], angle: ['eye', 'low', 'high', 'ots', 'reverse', 'insert'],
};
/* ---------- prompt (brief 3.2 wording) ---------- */
export function systemPrompt(style, look, n) {
  let p = `You are an expert video editor who picks the visuals for a voiceover video. The script may be in Urdu, Hindi, English or another language; always answer in English. Step 1: read the WHOLE script and name its main topic in 2 to 5 English words. Scenes are consecutive shots of one voiceover, often parts of the same sentence, so read each one together with the lines around it. Step 2: for EVERY numbered scene decide what the viewer must SEE so the picture clearly matches what that line says, inside the video's topic. For each scene return:
queries: 3 different English searches for a stock video library, best first, each 2 to 4 words. Each must name concrete things a camera can film: a person doing an action, objects, a place. Turn abstract ideas into the shots editors really use (tax -> 'accountant calculating taxes', 'tax form paperwork', 'calculator receipts desk'; profit -> 'business growth chart'; company -> 'corporate office meeting'; government -> 'parliament building'; economy -> 'stock market screen'; stress -> 'stressed man laptop'). Stay on the topic in every query. Never generic searches like 'city life', 'nature', 'people walking', 'abstract background' unless the line is literally about them. No names of people, brands, numbers or dates.
must: 1 to 3 English nouns for the exact things THIS line names that the viewer must see ('a farmer harvests wheat' -> ['farmer','wheat']). Every query must contain the first of them.
prompt: one 25 to 50 word description of a single photograph that illustrates the line: subject, action, setting, the objects that make the topic obvious, lighting and camera angle. Keep the same main character and setting across scenes when the story continues. Never ask for text, letters, numbers or logos in the picture.`;
  if (look) p += `\nLook direction from the user: "${look}". Use it in every prompt.`;
  if (style === 'explainer') p += `\nThis is a motion-graphics explainer. Also return per scene "x": {"kind": one of ${X_KINDS.join('/')}, "head": 2-6 word on-screen title written in the SAME language as the script (an English script gets English titles), "items": 0-4 short labels (exactly 2 for compare) in spoken order, "icon": one English noun for an icon, "person": "" or think/point/wave/celebrate/sad/walk/sign/present, "places": English names of countries/states/cities/regions named}.
Rules: counter/donut/bars/line/timeline ONLY when the line gives numbers, percentages, money or years (donut = one %, bars = several numbers, timeline = several years, line = a rise or fall); map when places are named (route when something moves between two); pictogram for "1 in 4"; pie when 2+ percentages share a whole; gauge for a rating/score; stats for several different numbers; cycle for a loop; funnel for narrowing stages; pyramid for levels; venn for overlap; list for 3+ things; compare for two things; flow for cause and effect; question for a question; step for a numbered step; photo when a real place/object must be seen.`;
  if (style === 'animation') p += `\nThis is an animated cartoon. Also return "cast" (0-3 recurring characters, [] for scripts about things/facts): {name, kind: ${A.kind.join('/')}, skin: ${A.skin.join('/')}, hair: ${A.hair.join('/')}, hairColor, top: ${A.top.join('/')}, topColor, bottom: ${A.bottom.join('/')}, bottomColor, glasses, beard: ${A.beard.join('/')}, acc, build: ${A.build.join('/')}, voice}. Pick looks that fit the story's culture (kurta or hijab for a Pakistani or Indian story).
And per scene "a": {set: ${A.set.join('/')} (keep the same set while the story stays in one place), time: ${A.time.join('/')}, weather: ${A.weather.join('/')}, photo: 2-4 words for an optional real photo background, shot: ${A.shot.join('/')}, cam: ${A.cam.join('/')}, focus: index of the character framed, show: {how: ${A.how.join('/')}, items: [{k: English noun of the thing, t: 1-3 word label in the script's language, on: the spoken word that names it}]} or null, chars: [{who: cast index, x: 0..1 stage position, to: 0..1 walk target, act: ${A.act.join('/')}, then: second action, on: spoken word when it starts, mood, face, hold: ${A.hold.filter(Boolean).join('/')}}], props: [{k, x}], fx: ${A.fx.join('/')} (max 2), text: {t: 2-5 word title in the script's language, style: ${A.tstyle.join('/')}}, shots: for lines over ~3 s, 2-3 camera setups that cut on a spoken word: [{on, shot, cam, angle: ${A.angle.join('/')}, focus, set?, prop?}]}.
Director rules: establish a new place wide, go closer as emotion rises, cut to a reaction or an insert on the key word, never repeat the same framing twice in a row; SHOW EXACTLY WHAT THE SCRIPT TALKS ABOUT (planets, foods, machines go in "show", with no characters unless a person is really part of the line); never add a mascot presenter to a factual script; characters act out the exact action of the line (money talk -> counting money, growth -> a chart, travel -> drive/walk); keep positions and characters continuous between scenes.`;
  p += `\nReturn only JSON of the form {"topic": "...", ${style === 'animation' ? '"cast": [...], ' : ''}"scenes": [{"queries": [...], "must": [...], "prompt": "..."${style === 'explainer' ? ', "x": {...}' : style === 'animation' ? ', "a": {...}' : ''}}]} with exactly ${n} scene items in the same order.`;
  return p;
}
export function userMessage(scenes, intro) { return (intro ? `The video opens with: ${intro}\n\n` : '') + scenes.map((s, i) => `${i + 1}. ${s}`).join('\n'); }
/* ---------- cleaning: never trust the model ---------- */
const str = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001F<>{}`]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const en = (v, list, def) => list.includes(v) ? v : def;
const num = (v, lo, hi, def) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def; };
function cleanQueries(q) { const out = []; (Array.isArray(q) ? q : []).forEach(x => { const s = str(x, 60).toLowerCase().replace(/[^a-z0-9 '-]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 5).join(' '); if (s && !GENERIC.has(s) && !out.includes(s)) out.push(s); }); return out.slice(0, 4); }
function cleanX(x) { if (!x || typeof x !== 'object') return null; return { kind: en(x.kind, X_KINDS, 'text'), head: str(x.head, 80), items: (Array.isArray(x.items) ? x.items : []).map(v => str(v, 40)).filter(Boolean).slice(0, 4), icon: str(x.icon, 30).toLowerCase(), person: en(x.person ?? '', X_PERSON, ''), places: (Array.isArray(x.places) ? x.places : []).map(v => str(v, 40)).filter(Boolean).slice(0, 6) }; }
function cleanA(a, nCast) { if (!a || typeof a !== 'object') return null; const shot = s => ({ on: str(s.on, 30), shot: en(s.shot, A.shot, 'medium'), cam: en(s.cam, A.cam, 'static'), angle: en(s.angle, A.angle, 'eye'), focus: num(s.focus, 0, 2, 0), set: s.set ? en(s.set, A.set, undefined) : undefined, prop: s.prop ? str(s.prop, 20) : undefined });
  return { set: en(a.set, A.set, 'studio'), time: en(a.time, A.time, 'day'), weather: en(a.weather, A.weather, 'clear'), photo: str(a.photo, 40), shot: en(a.shot, A.shot, 'medium'), cam: en(a.cam, A.cam, 'static'), focus: num(a.focus, 0, 2, 0),
    show: a.show && typeof a.show === 'object' ? { how: en(a.show.how, A.how, 'hero'), items: (Array.isArray(a.show.items) ? a.show.items : []).slice(0, 6).map(i => ({ k: str(i.k, 30).toLowerCase(), t: str(i.t, 30), on: str(i.on, 30) })).filter(i => i.k) } : null,
    chars: (Array.isArray(a.chars) ? a.chars : []).slice(0, 3).map(c => ({ who: num(c.who, 0, Math.max(0, nCast - 1), 0), x: num(c.x, 0, 1, .5), to: num(c.to ?? c.x, 0, 1, .5), act: en(c.act, A.act, 'talk'), then: en(c.then, A.act, undefined), on: str(c.on, 30), mood: str(c.mood, 20), face: str(c.face, 20), hold: en(c.hold ?? '', A.hold, '') })),
    props: (Array.isArray(a.props) ? a.props : []).slice(0, 4).map(p => ({ k: str(p.k, 20).toLowerCase(), x: num(p.x, 0, 1, .5) })).filter(p => p.k), fx: (Array.isArray(a.fx) ? a.fx : [a.fx]).filter(f => A.fx.includes(f)).slice(0, 2),
    text: a.text && typeof a.text === 'object' ? { t: str(a.text.t, 60), style: en(a.text.style, A.tstyle, 'pop') } : null, shots: (Array.isArray(a.shots) ? a.shots : []).slice(0, 3).map(shot) }; }
function cleanCast(c) { return (Array.isArray(c) ? c : []).slice(0, 3).map(p => ({ name: str(p.name, 30), kind: en(p.kind, A.kind, 'man'), skin: en(p.skin, A.skin, 'medium'), hair: en(p.hair, A.hair, 'short'), hairColor: str(p.hairColor, 20), top: en(p.top, A.top, 'shirt'), topColor: str(p.topColor, 20), bottom: en(p.bottom, A.bottom, 'pants'), bottomColor: str(p.bottomColor, 20), glasses: !!p.glasses, beard: en(p.beard, A.beard, 'none'), acc: str(p.acc, 20), build: en(p.build, A.build, 'average'), voice: str(p.voice, 20) })); }
export function parseLoose(text) { const s = String(text || ''); const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b <= a) return null; try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; } }
export function cleanPlan(raw, n, style) { if (!raw || typeof raw !== 'object') return null; const arr = Array.isArray(raw.scenes) ? raw.scenes : Array.isArray(raw) ? raw : null; if (!arr) return null;
  const cast = style === 'animation' ? cleanCast(raw.cast) : undefined; const scenes = [];
  for (let i = 0; i < n; i++) { const s = arr[i] && typeof arr[i] === 'object' ? arr[i] : {}; const must = (Array.isArray(s.must) ? s.must : []).map(v => str(v, 30).toLowerCase()).filter(Boolean).slice(0, 3);
    const o = { queries: cleanQueries(s.queries), must, prompt: str(s.prompt, 420) }; if (style === 'explainer') o.x = cleanX(s.x); if (style === 'animation') o.a = cleanA(s.a, cast.length); scenes.push(o); }
  const good = scenes.filter(s => s.queries.length).length; if (good < Math.ceil(n * .7)) return null;
  const out = { topic: str(raw.topic, 60), scenes }; if (cast) out.cast = cast; return out; }
/* ---------- providers (all free tiers; a missing key removes the row) ---------- */
const keysOf = (env, base, max = 9) => { const k = []; if (env[base]) k.push([base, env[base]]); for (let i = 2; i <= max; i++) if (env[`${base}_${i}`]) k.push([`${base}_${i}`, env[`${base}_${i}`]]); return k; };
export function providers(env) { const L = []; const add = (id, url, key, model, extra = {}) => L.push({ id, url, key, model, ...extra });
  const gem = keysOf(env, 'GEMINI_API_KEY'), groq = keysOf(env, 'GROQ_API_KEY'); const G = 'https://generativelanguage.googleapis.com/v1beta/openai'; const GQ = 'https://api.groq.com/openai/v1';
  if (gem[0]) add('gemini', G, gem[0][1], env.GEMINI_PLAN_MODEL || 'gemini-flash-latest', { cap: 450, reasoning: 'low', slow: true });
  if (groq[0]) add('groq', GQ, groq[0][1], env.GROQ_PLAN_MODEL || 'openai/gpt-oss-120b', { cap: 900 });
  if (env.GITHUB_MODELS_TOKEN) add('github', 'https://models.github.ai/inference', env.GITHUB_MODELS_TOKEN, env.GITHUB_MODEL || 'openai/gpt-4.1-mini', { cap: 140 });
  if (env.CEREBRAS_API_KEY) add('cerebras', 'https://api.cerebras.ai/v1', env.CEREBRAS_API_KEY, 'gpt-oss-120b', { cap: 800 });
  if (env.SAMBANOVA_API_KEY) add('sambanova', 'https://api.sambanova.ai/v1', env.SAMBANOVA_API_KEY, 'Meta-Llama-3.3-70B-Instruct', { cap: 400 });
  if (env.MISTRAL_API_KEY) add('mistral', 'https://api.mistral.ai/v1', env.MISTRAL_API_KEY, 'mistral-small-latest', { cap: 400 });
  if (env.POLLINATIONS_KEY) add('pollinations', 'https://text.pollinations.ai/openai', env.POLLINATIONS_KEY, 'openai', { cap: 400, path: '' });
  if (env.OPENROUTER_API_KEY) add('openrouter', 'https://openrouter.ai/api/v1', env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct:free', { cap: 45, freeOnly: true });
  if (env.COHERE_API_KEY) add('cohere', 'https://api.cohere.ai/compatibility/v1', env.COHERE_API_KEY, 'command-a-03-2025', { cap: 30 });
  gem.slice(1).forEach(([n, k]) => add(n.toLowerCase(), G, k, env.GEMINI_PLAN_MODEL || 'gemini-flash-latest', { cap: 450, reasoning: 'low', slow: true }));
  gem.forEach(([n, k]) => { add(n.toLowerCase() + '-lite', G, k, 'gemini-flash-lite-latest', { cap: 900 }); add(n.toLowerCase() + '-25', G, k, 'gemini-2.5-flash', { cap: 240, reasoning: 'low', slow: true }); });
  groq.slice(1).forEach(([n, k]) => add(n.toLowerCase(), GQ, k, env.GROQ_PLAN_MODEL || 'openai/gpt-oss-120b', { cap: 900 }));
  groq.forEach(([n, k]) => add(n.toLowerCase() + '-20b', GQ, k, 'openai/gpt-oss-20b', { cap: 900 }));
  if (env.NVIDIA_API_KEY) add('nvidia', 'https://integrate.api.nvidia.com/v1', env.NVIDIA_API_KEY, 'meta/llama-3.3-70b-instruct', { cap: 300 });
  if (env.NEBIUS_API_KEY) add('nebius', 'https://api.studio.nebius.com/v1', env.NEBIUS_API_KEY, 'meta-llama/Llama-3.3-70B-Instruct', { cap: 200 });
  if (env.NOVITA_API_KEY) add('novita', 'https://api.novita.ai/v3/openai', env.NOVITA_API_KEY, 'meta-llama/llama-3.3-70b-instruct', { cap: 200 });
  if (env.HYPERBOLIC_API_KEY) add('hyperbolic', 'https://api.hyperbolic.xyz/v1', env.HYPERBOLIC_API_KEY, 'meta-llama/Llama-3.3-70B-Instruct', { cap: 200 });
  if (env.VERCEL_AI_GATEWAY_KEY) add('vercel', 'https://ai-gateway.vercel.sh/v1', env.VERCEL_AI_GATEWAY_KEY, env.VERCEL_MODEL || 'openai/gpt-oss-120b', { cap: 100 });
  if (env.ZAI_API_KEY) add('zai', 'https://api.z.ai/api/paas/v4', env.ZAI_API_KEY, 'glm-4.7-flash', { cap: 300 });
  if (env.OVH_ANON !== '0') add('ovh', 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', '', 'Meta-Llama-3_3-70B-Instruct', { cap: 200, noJsonMode: true });
  if (env.AI && env.AI_NEURONS_PER_DAY) { add('workers-ai-70b', '', '', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', { cap: 999, workersAI: true, neurons: 120 }); add('workers-ai-8b', '', '', '@cf/meta/llama-3.1-8b-instruct', { cap: 999, workersAI: true, neurons: 20 }); }
  if (env.HF_TOKEN) add('huggingface', 'https://router.huggingface.co/v1', env.HF_TOKEN, 'meta-llama/Llama-3.3-70B-Instruct', { cap: 100 });
  if (env.POLLINATIONS_ANON !== '0') add('pollinations-anon', 'https://text.pollinations.ai/openai', '', 'openai', { cap: 200, path: '', noJsonMode: true });
  return L; }
/* ---------- resting, caps, model discovery (module-level: shared by all requests on this isolate) ---------- */
const REST = new Map(), MODEL = new Map(), USED = new Map();
const today = () => new Date().toISOString().slice(0, 10);
export const resting = p => (REST.get(p.id) || 0) > Date.now();
const rest = (p, ms) => REST.set(p.id, Date.now() + ms);
async function capOk(env, p) { const k = `cap:${p.id}:${today()}`; let n = USED.get(k); if (n === undefined && env.CACHE) { n = +(await env.CACHE.get(k)) || 0; USED.set(k, n); } n = n || 0; const lim = +(env[`CAP_${p.id.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`] || p.cap || 200); return n < lim; }
async function capUse(env, p, ctx) { const k = `cap:${p.id}:${today()}`; const n = (USED.get(k) || 0) + 1; USED.set(k, n); if (env.CACHE && (n % 3 === 1)) { const w = env.CACHE.put(k, String(n), { expirationTtl: 172800 }); ctx?.waitUntil ? ctx.waitUntil(w) : await w; } }
async function neuronGuard(env, cost) { const k = `neurons:${today()}`; const used = +(env.CACHE ? await env.CACHE.get(k) : USED.get(k)) || 0; const lim = Math.min(+env.AI_NEURONS_PER_DAY || 0, 9000); if (used + cost > lim) return false; const v = String(used + cost); if (env.CACHE) await env.CACHE.put(k, v, { expirationTtl: 172800 }); else USED.set(k, +v); return true; }
const PREF = ['gemini-flash', 'gemini-2', 'llama-3.3-70b', 'gpt-oss-120b', 'llama-4', 'qwen3', 'mistral-small', 'deepseek', 'llama', 'gemma', 'qwen'];
async function discoverModel(p) { try { const r = await fetch(p.url + '/models', { headers: p.key ? { authorization: `Bearer ${p.key}` } : {} }); if (!r.ok) return null; const j = await r.json(); let ids = (j.data || j.models || []).map(m => m.id || m.name).filter(Boolean).map(s => s.replace(/^models\//, ''));
  if (p.freeOnly) ids = ids.filter(i => i.endsWith(':free')); ids = ids.filter(i => !/embed|vision|tts|whisper|guard|image|audio|rerank/i.test(i)); for (const pref of PREF) { const m = ids.find(i => i.toLowerCase().includes(pref)); if (m) return m; } return ids[0] || null; } catch { return null; } }
/* ---------- one provider call ---------- */
async function callProvider(env, p, sys, user, maxTokens, timeoutMs, ctx) {
  if (p.freeOnly && !(MODEL.get(p.id) || p.model).endsWith(':free')) return { ok: false, why: 'not a :free model' };
  if (!(await capOk(env, p))) return { ok: false, why: 'daily cap reached' };
  if (p.workersAI) { if (!(await neuronGuard(env, p.neurons))) return { ok: false, why: 'neuron guard' }; try { await capUse(env, p, ctx); const r = await env.AI.run(p.model, { messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: Math.min(maxTokens, 8000), temperature: .3 }); return { ok: true, text: r.response || '' }; } catch (e) { rest(p, 600000); return { ok: false, why: String(e.message || e).slice(0, 120) }; } }
  const once = async (model, jsonMode, reasoning = p.reasoning) => { const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), timeoutMs);
    try { const body = { model, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], temperature: .3, max_tokens: maxTokens }; if (jsonMode) body.response_format = { type: 'json_object' }; if (reasoning) { body.reasoning_effort = reasoning; body.max_tokens = maxTokens + 2048; }
      const r = await fetch(p.url + (p.path ?? '/chat/completions'), { method: 'POST', signal: ac.signal, headers: { 'content-type': 'application/json', ...(p.key ? { authorization: `Bearer ${p.key}` } : {}), ...(p.id.startsWith('openrouter') ? { 'HTTP-Referer': 'https://cutline-studio.afaqali1388.workers.dev', 'X-Title': 'Cutline Studio' } : {}) }, body: JSON.stringify(body) });
      const txt = await r.text(); return { status: r.status, txt }; } catch (e) { return { status: 0, txt: e.name === 'AbortError' ? 'timeout' : String(e.message || e) }; } finally { clearTimeout(tm); } };
  await capUse(env, p, ctx); let model = MODEL.get(p.id) || p.model; let jsonMode = !p.noJsonMode; let r = await once(model, jsonMode);
  if (r.status === 400 && p.reasoning) { p.reasoning = null; r = await once(model, jsonMode, null); }
  if (r.status === 400 && jsonMode && /response_format|json_object|json mode/i.test(r.txt)) { jsonMode = false; r = await once(model, false); }
  if (r.status === 404 || (r.status === 400 && /model/i.test(r.txt) && !/response_format/i.test(r.txt))) { const m = await discoverModel(p); if (m && m !== model) { MODEL.set(p.id, m); model = m; r = await once(m, jsonMode); } }
  if (r.status === 400 && jsonMode) { const r2 = await once(model, false); if (r2.status === 200) r = r2; }
  if (r.status === 503) { await new Promise(z => setTimeout(z, 1200)); r = await once(model, jsonMode, p.reasoning); }
  if (r.status === 429) { rest(p, 60000); return { ok: false, why: '429 busy' }; }
  if (r.status === 402 || /top.?up|out of credits|insufficient (credit|balance|quota)|quota exceeded|billing/i.test(r.txt) && r.status !== 200) { rest(p, 3600000); return { ok: false, why: `${r.status} out of free credit` }; }
  if (r.status !== 200) { if (r.status === 0 && r.txt === 'timeout') { rest(p, 120000); return { ok: false, why: 'timeout' }; } if (r.status >= 500) rest(p, 120000); return { ok: false, why: `${r.status} ${r.txt.slice(0, 100)}` }; }
  let j; try { j = JSON.parse(r.txt); } catch { rest(p, 600000); return { ok: false, why: '200 but not JSON' }; }
  const text = j?.choices?.[0]?.message?.content ?? ''; return { ok: true, text, model };
}
/* ---------- hedged chain: start #1, add #2 after hedgeMs, never more than 2 in flight, first VALID answer wins ---------- */
export function hedgeFirst(list, call, hedgeMs) { return new Promise(resolve => { let idx = 0, inflight = 0, done = false, timer = null; const log = [];
  const launch = () => { if (done) return; while (idx < list.length && resting(list[idx])) { log.push({ id: list[idx].id, ok: false, why: 'resting' }); idx++; }
    if (idx >= list.length) { if (inflight === 0) { done = true; resolve({ ok: false, log }); } return; }
    const p = list[idx++]; inflight++; const t0 = Date.now(); clearTimeout(timer); timer = setTimeout(() => { if (!done && inflight < 2) launch(); }, hedgeMs);
    call(p).then(r => r, e => ({ ok: false, why: String(e && e.message || e) })).then(r => { inflight--; if (done) return; log.push({ id: p.id, ok: !!r.ok, why: r.why || '', ms: Date.now() - t0 });
      if (r.ok) { done = true; clearTimeout(timer); resolve({ ok: true, by: p.id, value: r.value, log }); } else if (inflight < 2) launch(); }); };
  launch(); }); }
async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const SAMPLE = ['Companies pay corporate tax on their profits.', 'In 2024 the rate was 21 percent.', 'Why does that matter?'];
/* ---------- endpoint ---------- */
export async function handlePlan(req, env, ctx) {
  const url = new URL(req.url); const check = url.searchParams.get('check') === '1';
  let body = {}; if (req.method === 'POST') { try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); } } else if (!check) return json({ error: 'POST only' }, 405);
  const style = ['photo', 'explainer', 'animation'].includes(body.style) ? body.style : 'photo'; const look = str(body.look, 160), intro = str(body.intro, 300);
  let scenes = (Array.isArray(body.scenes) ? body.scenes : check ? SAMPLE : []).map(s => str(s, 600)).filter(Boolean);
  if (!scenes.length) return json({ error: 'no scenes' }, 400); if (scenes.length > 40) return json({ error: 'max 40 scenes per request' }, 413);
  const n = scenes.length; const key = await sha256([PLAN_VERSION, style, look, intro, scenes.join('\n')].join('|'));
  if (!check && env.CACHE) { const hit = await env.CACHE.get('plan:' + key, 'json'); if (hit) return json({ ...hit, cached: true }); }
  const sys = systemPrompt(style, look, n), user = userMessage(scenes, intro);
  const maxTokens = style === 'animation' ? 600 + n * 560 : 300 + n * (style === 'explainer' ? 260 : 190);
  const list = providers(env); if (!list.length) return json({ error: 'busy', why: 'no providers configured' }, 429);
  const res = await hedgeFirst(list, async p => { const r = await callProvider(env, p, sys, user, maxTokens, p.slow ? 40000 : 25000, ctx); if (!r.ok) return r; const plan = cleanPlan(parseLoose(r.text), n, style); if (!plan) return { ok: false, why: 'answer did not fit the schema' }; return { ok: true, value: plan }; }, +env.PLAN_HEDGE_MS || 8000);
  if (!res.ok) return json({ error: 'busy', ...(check ? { log: res.log } : {}) }, 429);
  const out = { ...res.value, by: res.by }; if (env.CACHE) { const w = env.CACHE.put('plan:' + key, JSON.stringify(out), { expirationTtl: 86400 }); ctx?.waitUntil ? ctx.waitUntil(w) : await w; }
  return json(check ? { ...out, log: res.log } : out);
}
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
