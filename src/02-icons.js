/* ============ ICON LIBRARY: vector parts in a 100x100 box ============
   part types: c=circle(x,y,r) r=rect(x,y,w,h,rad) p=polygon(points, closed) l=polyline(open stroke) e=ellipse(x,y,rx,ry)
   f: fill = accent index 0-4, 'i' ink, 'w' white, 'b' bg-ish, null = no fill  */
const C = (x, y, r, f) => ({ t: 'c', x, y, r, f }), R = (x, y, w, h, f, rad = 4) => ({ t: 'r', x, y, w, h, rad, f }),
  Pg = (pts, f) => ({ t: 'p', pts, f }), L = (pts) => ({ t: 'l', pts, f: null }), El = (x, y, rx, ry, f) => ({ t: 'e', x, y, rx, ry, f });
const ICONS = {
  person: { tags: 'person people man woman human user someone guy girl friend customer viewer audience', parts: [C(50, 26, 15, 'i'), Pg([28, 92, 30, 58, 50, 48, 70, 58, 72, 92], 0)] },
  group: { tags: 'team group community family together crowd society everyone people', parts: [C(30, 34, 11, 1), Pg([14, 88, 16, 60, 30, 52, 44, 60, 46, 88], 1), C(70, 34, 11, 2), Pg([54, 88, 56, 60, 70, 52, 84, 60, 86, 88], 2), C(50, 28, 13, 'i'), Pg([32, 92, 34, 58, 50, 48, 66, 58, 68, 92], 0)] },
  money: { tags: 'money cash dollar income profit pay salary earn rich wealth price cost dollars revenue sales', parts: [R(10, 28, 80, 46, 3, 6), C(50, 51, 14, 'w'), L([50, 42, 50, 60]), L([44, 46, 50, 43, 56, 46]), C(20, 38, 4, 'w'), C(80, 64, 4, 'w')] },
  coin: { tags: 'coin bitcoin crypto invest investing savings bank interest finance economy', parts: [C(50, 50, 36, 2), C(50, 50, 27, null), L([42, 36, 42, 64]), Pg([42, 36, 56, 36, 62, 43, 56, 50, 42, 50], null), Pg([42, 50, 58, 50, 64, 57, 58, 64, 42, 64], null)] },
  chart: { tags: 'growth chart graph data statistics stats increase grow rise analytics results percent numbers trend market', parts: [L([12, 12, 12, 88, 90, 88]), R(22, 60, 12, 26, 1, 2), R(40, 46, 12, 40, 3, 2), R(58, 34, 12, 52, 0, 2), L([20, 50, 42, 34, 58, 40, 86, 14]), Pg([86, 14, 74, 15, 85, 26], 'i')] },
  down: { tags: 'decline drop fall crash loss lose decrease recession fail failure', parts: [L([12, 12, 12, 88, 90, 88]), L([20, 24, 42, 46, 58, 38, 86, 74]), Pg([86, 74, 74, 74, 86, 62], 0)] },
  rocket: { tags: 'rocket launch start startup fast speed boost space mission explode viral', parts: [Pg([50, 8, 64, 30, 64, 66, 36, 66, 36, 30], 'w'), C(50, 36, 7, 1), Pg([36, 50, 22, 68, 36, 66], 0), Pg([64, 50, 78, 68, 64, 66], 0), Pg([42, 68, 50, 92, 58, 68], 2)] },
  bulb: { tags: 'idea think creative creativity solution tip insight innovation invent smart genius', parts: [C(50, 40, 26, 2), R(38, 62, 24, 12, 'w', 2), R(40, 76, 20, 8, 'i', 3), L([50, 52, 50, 64]), L([43, 44, 50, 52, 57, 44]), L([50, 4, 50, 10]), L([16, 18, 21, 22]), L([84, 18, 79, 22])] },
  brain: { tags: 'brain mind psychology mental memory learn learning focus intelligence think neuroscience', parts: [Pg([50, 18, 38, 14, 24, 22, 18, 36, 22, 50, 18, 62, 28, 76, 42, 80, 50, 74, 58, 80, 72, 76, 82, 62, 78, 50, 82, 36, 76, 22, 62, 14], 4), L([50, 18, 50, 74]), L([30, 36, 40, 42, 34, 54]), L([70, 36, 60, 42, 66, 54])] },
  heart: { tags: 'love heart health care relationship like romance dating kind emotion feel', parts: [Pg([50, 86, 14, 52, 12, 30, 24, 18, 38, 18, 50, 30, 62, 18, 76, 18, 88, 30, 86, 52], 0)] },
  clock: { tags: 'time clock hour minute schedule deadline late early wait routine morning day productivity', parts: [C(50, 52, 36, 'w'), L([50, 52, 50, 30]), L([50, 52, 66, 60]), C(50, 52, 4, 'i'), R(42, 8, 16, 8, 0, 2)] },
  house: { tags: 'house home real estate rent buy property live building apartment mortgage', parts: [Pg([50, 12, 88, 46, 80, 46, 80, 88, 20, 88, 20, 46, 12, 46], 'w'), Pg([50, 12, 88, 46, 12, 46], 0), R(42, 60, 16, 28, 1, 2), R(26, 54, 12, 12, 2, 1), R(62, 54, 12, 12, 2, 1)] },
  car: { tags: 'car drive vehicle road travel transport traffic tesla electric', parts: [Pg([10, 66, 14, 50, 30, 46, 40, 32, 66, 32, 76, 46, 90, 52, 90, 66], 0), Pg([42, 36, 64, 36, 70, 46, 36, 46], 'w'), C(30, 68, 9, 'i'), C(72, 68, 9, 'i')] },
  phone: { tags: 'phone mobile smartphone app apps call text social media tiktok instagram notification', parts: [R(30, 8, 40, 84, 'i', 8), R(34, 16, 32, 62, 1, 3), C(50, 85, 3, 'w'), R(38, 24, 24, 6, 'w', 2), R(38, 34, 18, 6, 'w', 2), R(38, 44, 24, 14, 2, 2)] },
  laptop: { tags: 'computer laptop work online internet code coding software tech technology website business remote', parts: [R(20, 20, 60, 44, 'i', 4), R(25, 25, 50, 34, 1, 2), Pg([8, 70, 92, 70, 86, 80, 14, 80], 'w'), L([32, 34, 40, 42, 32, 50]), L([46, 50, 58, 50])] },
  book: { tags: 'book read reading study education school learn story history knowledge library student', parts: [Pg([50, 24, 14, 16, 14, 80, 50, 88], 'w'), Pg([50, 24, 86, 16, 86, 80, 50, 88], 1), L([50, 24, 50, 88]), L([22, 32, 42, 36]), L([22, 44, 42, 48])] },
  grad: { tags: 'graduate college university degree school education student exam class', parts: [Pg([50, 22, 92, 40, 50, 58, 8, 40], 'i'), Pg([26, 48, 26, 66, 50, 76, 74, 66, 74, 48, 50, 58], 1), L([84, 44, 84, 66]), C(84, 68, 4, 2)] },
  globe: { tags: 'world global earth planet country international globe travel countries nation map', parts: [C(50, 50, 38, 1), Pg([30, 24, 46, 22, 50, 34, 40, 42, 44, 56, 32, 64, 22, 50, 24, 36], 3), Pg([60, 52, 76, 46, 84, 60, 72, 76, 62, 70], 3), El(50, 50, 38, 14, null)] },
  tree: { tags: 'tree nature forest environment green plant climate eco grow natural park', parts: [R(44, 60, 12, 32, 'i', 2), C(50, 40, 26, 3), C(32, 52, 16, 3), C(68, 52, 16, 3)] },
  sun: { tags: 'sun sunny summer hot weather day light energy solar bright morning', parts: [C(50, 50, 20, 2), L([50, 8, 50, 20]), L([50, 80, 50, 92]), L([8, 50, 20, 50]), L([80, 50, 92, 50]), L([20, 20, 29, 29]), L([71, 71, 80, 80]), L([80, 20, 71, 29]), L([20, 80, 29, 71])] },
  moon: { tags: 'night moon sleep dark dream evening bed rest tired', parts: [Pg([62, 12, 44, 20, 32, 40, 34, 62, 48, 80, 70, 86, 86, 76, 66, 72, 52, 58, 50, 38, 54, 22], 4), C(72, 30, 3, 2), C(80, 48, 2, 2)] },
  mountain: { tags: 'mountain adventure climb goal challenge peak hike outdoor journey summit', parts: [Pg([4, 88, 36, 30, 52, 56, 64, 42, 96, 88], 1), Pg([36, 30, 44, 44, 36, 40, 28, 44], 'w'), Pg([64, 42, 70, 52, 64, 50, 58, 52], 'w')] },
  city: { tags: 'city urban town buildings skyline new york street downtown metropolis', parts: [R(8, 40, 20, 50, 1, 1), R(30, 20, 22, 70, 'i', 1), R(54, 34, 18, 56, 0, 1), R(74, 50, 18, 40, 1, 1), R(35, 28, 4, 4, 2, 0), R(43, 28, 4, 4, 2, 0), R(35, 40, 4, 4, 2, 0), R(43, 40, 4, 4, 2, 0), R(59, 42, 4, 4, 'w', 0)] },
  plane: { tags: 'plane travel flight fly airport trip vacation holiday abroad', parts: [Pg([50, 8, 56, 40, 90, 58, 90, 64, 56, 54, 54, 80, 64, 88, 36, 88, 46, 80, 44, 54, 10, 64, 10, 58, 44, 40], 1)] },
  water: { tags: 'water ocean sea drink rain drop river wave hydrate swim liquid', parts: [Pg([50, 10, 74, 50, 76, 64, 66, 82, 50, 88, 34, 82, 24, 64, 26, 50], 1), Pg([38, 58, 36, 66, 42, 74], null)] },
  fire: { tags: 'fire hot burn energy passion danger trending motivation lit flame', parts: [Pg([50, 8, 70, 34, 80, 58, 70, 82, 50, 90, 30, 82, 20, 58, 32, 40, 38, 52, 44, 30], 0), Pg([50, 48, 60, 62, 60, 76, 50, 84, 40, 76, 42, 62], 2)] },
  food: { tags: 'food eat eating diet meal cook cooking nutrition hungry restaurant burger healthy', parts: [Pg([14, 44, 20, 28, 50, 18, 80, 28, 86, 44], 2), R(12, 48, 76, 8, 3, 3), R(14, 58, 72, 8, 0, 3), Pg([14, 70, 86, 70, 80, 82, 20, 82], 2)] },
  apple: { tags: 'apple fruit health healthy vitamin nutrition fresh', parts: [Pg([50, 30, 66, 24, 82, 34, 84, 56, 72, 82, 58, 86, 50, 82, 42, 86, 28, 82, 16, 56, 18, 34, 34, 24], 0), L([50, 30, 54, 12]), Pg([54, 18, 68, 10, 64, 22], 3)] },
  gym: { tags: 'gym fitness workout exercise strong strength muscle sport train training body weight', parts: [R(6, 40, 10, 20, 'i', 2), R(16, 30, 12, 40, 0, 3), R(28, 46, 44, 8, 'i', 2), R(72, 30, 12, 40, 0, 3), R(84, 40, 10, 20, 'i', 2)] },
  lock: { tags: 'security safe lock privacy password protect protection hack secret', parts: [Pg([30, 46, 30, 30, 36, 18, 50, 14, 64, 18, 70, 30, 70, 46, 62, 46, 62, 30, 50, 22, 38, 30, 38, 46], 'i'), R(22, 44, 56, 44, 2, 6), C(50, 62, 6, 'i'), R(47, 64, 6, 12, 'i', 2)] },
  key: { tags: 'key secret unlock access solution answer trick hack', parts: [C(30, 50, 18, 2), C(30, 50, 7, 'w'), R(46, 46, 46, 8, 2, 2), R(76, 54, 6, 12, 2, 1), R(86, 54, 6, 8, 2, 1)] },
  gear: { tags: 'settings gear system process machine engine work tool engineering mechanic how works', parts: [Pg([46, 6, 54, 6, 56, 18, 66, 22, 76, 14, 82, 20, 76, 32, 80, 42, 94, 44, 94, 56, 80, 58, 76, 68, 84, 78, 78, 84, 68, 78, 58, 82, 56, 94, 44, 94, 42, 82, 32, 78, 22, 84, 16, 78, 24, 68, 20, 58, 6, 56, 6, 44, 20, 42, 24, 32, 16, 22, 22, 16, 32, 22, 42, 18], 1), C(50, 50, 14, 'w')] },
  trophy: { tags: 'win winner trophy success champion best award first victory achieve achievement goal', parts: [Pg([28, 14, 72, 14, 70, 44, 60, 56, 40, 56, 30, 44], 2), L([28, 22, 14, 22, 16, 36, 30, 42]), L([72, 22, 86, 22, 84, 36, 70, 42]), R(44, 56, 12, 16, 2, 0), R(32, 72, 36, 12, 'i', 3)] },
  target: { tags: 'target goal aim focus strategy plan objective marketing precise', parts: [C(50, 50, 38, 0), C(50, 50, 27, 'w'), C(50, 50, 16, 0), C(50, 50, 6, 'w'), L([50, 50, 84, 16]), Pg([84, 16, 76, 14, 86, 24], 'i')] },
  shield: { tags: 'shield protect defense safe safety insurance guard immune', parts: [Pg([50, 8, 84, 20, 80, 56, 50, 92, 20, 56, 16, 20], 1), L([34, 50, 46, 62, 68, 38])] },
  warning: { tags: 'warning danger risk alert mistake problem caution avoid never wrong bad scam', parts: [Pg([50, 10, 92, 86, 8, 86], 2), R(46, 36, 8, 28, 'i', 3), C(50, 74, 5, 'i')] },
  check: { tags: 'check done yes correct right approve complete true good success verified', parts: [C(50, 50, 38, 3), L([30, 52, 44, 66, 72, 36])] },
  cross: { tags: 'no wrong false stop cancel error x fail myth', parts: [C(50, 50, 38, 0), L([34, 34, 66, 66]), L([66, 34, 34, 66])] },
  star: { tags: 'star favorite rating review best top famous celebrity quality special', parts: [Pg([50, 8, 61, 37, 92, 38, 67, 57, 76, 88, 50, 70, 24, 88, 33, 57, 8, 38, 39, 37], 2)] },
  camera: { tags: 'camera photo video film youtube record content creator vlog picture photography', parts: [R(10, 30, 80, 54, 'i', 8), R(36, 20, 28, 14, 'i', 3), C(50, 57, 18, 'w'), C(50, 57, 11, 1), C(78, 40, 4, 0)] },
  play: { tags: 'youtube video play watch stream channel subscribe views youtuber', parts: [R(8, 20, 84, 60, 0, 18), Pg([42, 36, 64, 50, 42, 64], 'w')] },
  music: { tags: 'music song sound audio listen podcast beat sing singer spotify', parts: [L([38, 72, 38, 18, 80, 10, 80, 64]), C(30, 74, 11, 4), C(72, 66, 11, 4), L([38, 30, 80, 22])] },
  mic: { tags: 'mic microphone podcast speak voice talk interview speech announce', parts: [R(36, 8, 28, 50, 1, 14), L([24, 44, 26, 58, 38, 68, 50, 70, 62, 68, 74, 58, 76, 44]), L([50, 70, 50, 86]), L([36, 88, 64, 88])] },
  cloud: { tags: 'cloud weather storage data server sky online backup', parts: [Pg([24, 74, 12, 64, 14, 50, 26, 44, 30, 30, 46, 22, 60, 28, 66, 38, 80, 38, 90, 52, 86, 68, 76, 74], 'w')] },
  chat: { tags: 'chat message talk conversation comment speak reply question answer communicate', parts: [Pg([10, 18, 90, 18, 90, 66, 44, 66, 24, 84, 26, 66, 10, 66], 1), C(32, 42, 5, 'w'), C(50, 42, 5, 'w'), C(68, 42, 5, 'w')] },
  question: { tags: 'question why how what wonder curious mystery unknown secret ask', parts: [C(50, 50, 38, 4), Pg([36, 38, 40, 26, 50, 22, 62, 26, 66, 36, 60, 46, 52, 52, 52, 60, 48, 60, 46, 50, 56, 42, 58, 36, 52, 30, 46, 32, 44, 38], 'w'), C(50, 72, 5, 'w')] },
  atom: { tags: 'science atom physics chemistry research experiment energy nuclear lab quantum', parts: [El(50, 50, 40, 14, null), El(50, 50, 14, 40, null), C(50, 50, 8, 0), C(90, 50, 4, 1), C(50, 10, 4, 2)] },
  dna: { tags: 'dna gene genetic biology health medicine body cell evolution', parts: [L([34, 8, 66, 30, 34, 52, 66, 74, 34, 96]), L([66, 8, 34, 30, 66, 52, 34, 74, 66, 96]), L([40, 19, 60, 19]), L([40, 41, 60, 41]), L([40, 63, 60, 63]), L([40, 85, 60, 85])] },
  pill: { tags: 'medicine pill doctor drug health hospital sick cure treatment vitamin', parts: [R(14, 36, 72, 28, 'w', 14), R(14, 36, 36, 28, 0, 14), R(36, 36, 14, 28, 0, 0)] },
  ship: { tags: 'ship boat sea sail navy ocean pirate cruise explore', parts: [Pg([10, 64, 90, 64, 78, 84, 22, 84], 'i'), L([50, 10, 50, 64]), Pg([52, 14, 80, 56, 52, 56], 'w'), Pg([48, 22, 26, 56, 48, 56], 1)] },
  crown: { tags: 'king queen crown royal empire power rule leader history kingdom', parts: [Pg([12, 76, 8, 30, 32, 52, 50, 20, 68, 52, 92, 30, 88, 76], 2), R(12, 76, 76, 10, 2, 2), C(50, 58, 6, 0)] },
  sword: { tags: 'war battle fight army soldier sword ancient conflict attack', parts: [Pg([48, 6, 52, 6, 56, 62, 44, 62], 'w'), R(30, 62, 40, 8, 2, 3), R(46, 70, 8, 18, 'i', 2), C(50, 92, 5, 2)] },
  gift: { tags: 'gift free bonus giveaway reward present surprise offer deal', parts: [R(14, 40, 72, 50, 0, 3), R(10, 28, 80, 14, 0, 3), R(44, 28, 12, 62, 2, 0), Pg([50, 28, 32, 12, 26, 24], null), Pg([50, 28, 68, 12, 74, 24], null)] },
  bell: { tags: 'notification bell subscribe alert remind reminder news', parts: [Pg([50, 10, 70, 22, 74, 50, 86, 72, 14, 72, 26, 50, 30, 22], 2), C(50, 82, 8, 'i')] },
  cart: { tags: 'shopping buy sell store shop ecommerce product amazon customer order', parts: [L([6, 16, 20, 16, 30, 66, 80, 66, 88, 30, 24, 30]), C(36, 80, 7, 'i'), C(74, 80, 7, 'i'), R(34, 38, 46, 20, 1, 3)] },
  hourglass: { tags: 'patience waiting time running out history ancient years future past', parts: [R(22, 8, 56, 8, 'i', 2), R(22, 84, 56, 8, 'i', 2), Pg([28, 16, 72, 16, 54, 50, 72, 84, 28, 84, 46, 50], 'w'), Pg([38, 26, 62, 26, 50, 44], 2), Pg([34, 82, 66, 82, 50, 66], 2)] },
  eye: { tags: 'see watch look vision view attention observe eye perspective', parts: [Pg([6, 50, 28, 28, 50, 22, 72, 28, 94, 50, 72, 72, 50, 78, 28, 72], 'w'), C(50, 50, 18, 1), C(50, 50, 8, 'i')] },
  planet: { tags: 'space planet universe galaxy saturn astronomy alien cosmos nasa mars', parts: [C(50, 50, 26, 4), El(50, 52, 46, 12, null), C(16, 18, 3, 2), C(84, 82, 2, 2)] },
};
const ICON_KEYS = Object.keys(ICONS);
/* Pick an icon for text: score tag overlap */
function pickIcons(text, n = 2, exclude = []) {
  const words = (String(text).toLowerCase().match(/[a-z]{3,}/g) || []);
  const sc = ICON_KEYS.map(k => { const tags = ICONS[k].tags.split(' '); let s = 0; for (const w of words) { for (const t of tags) { if (w === t) s += 3; else if (w.length > 4 && (w.startsWith(t) || t.startsWith(w))) s += 1.5; } } return [k, s]; })
    .filter(x => !exclude.includes(x[0])).sort((a, b) => b[1] - a[1]);
  const res = sc.filter(x => x[1] > 0).slice(0, n).map(x => x[0]);
  const r = rng(hash(text)); const fallback = ['bulb', 'star', 'target', 'chart', 'question', 'rocket', 'globe', 'brain'];
  while (res.length < n) { const k = fallback[Math.floor(r() * fallback.length)]; if (!res.includes(k)) res.push(k); }
  return res;
}
function iconFill(f, pal) { if (f == null) return null; if (f === 'i') return pal.ink; if (f === 'w') return '#ffffff'; if (f === 'b') return pal.bg; return pal.a[f % pal.a.length]; }
/* Build a Path2D for a part (in 100 box) */
function partPath(p, jit = 0, r = Math.random) {
  const j = () => (r() - .5) * jit; const path = new Path2D();
  if (p.t === 'c') path.arc(p.x + j(), p.y + j(), p.r, 0, TAU);
  else if (p.t === 'e') path.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU);
  else if (p.t === 'r') path.roundRect ? path.roundRect(p.x + j(), p.y + j(), p.w, p.h, p.rad) : path.rect(p.x, p.y, p.w, p.h);
  else { const a = p.pts; path.moveTo(a[0] + j(), a[1] + j()); for (let i = 2; i < a.length; i += 2) path.lineTo(a[i] + j(), a[i + 1] + j()); if (p.t === 'p') path.closePath(); }
  return path;
}
/* approximate perimeter-ordered point list for progressive "draw-on" */
function partPoints(p) {
  if (p.t === 'c' || p.t === 'e') { const rx = p.r || p.rx, ry = p.r || p.ry, o = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU - Math.PI / 2; o.push(p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry); } return o; }
  if (p.t === 'r') return [p.x, p.y, p.x + p.w, p.y, p.x + p.w, p.y + p.h, p.x, p.y + p.h, p.x, p.y];
  return p.t === 'p' ? [...p.pts, p.pts[0], p.pts[1]] : p.pts;
}
function polyLen(a) { let s = 0; for (let i = 2; i < a.length; i += 2) s += Math.hypot(a[i] - a[i - 2], a[i + 1] - a[i - 1]); return s; }
/* draw partial polyline, returns tip point */
function drawPartial(ctx, a, frac, jit = 0, seed = 1) {
  const tot = polyLen(a); let rem = tot * frac; const r = rng(seed); ctx.beginPath(); ctx.moveTo(a[0], a[1]); let tip = [a[0], a[1]];
  for (let i = 2; i < a.length && rem > 0; i += 2) {
    const dx = a[i] - a[i - 2], dy = a[i + 1] - a[i - 1], l = Math.hypot(dx, dy); const k = Math.min(1, rem / l); rem -= l;
    const steps = Math.max(1, Math.ceil(l * k / 6));
    for (let s = 1; s <= steps; s++) { const tt = s / steps * k; const x = a[i - 2] + dx * tt + (r() - .5) * jit, y = a[i - 1] + dy * tt + (r() - .5) * jit; ctx.lineTo(x, y); tip = [x, y]; }
  }
  ctx.stroke(); return tip;
}
