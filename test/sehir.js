// Uzun oyun ölçümü: bot.js'in savunmacısına şehir kuran bir oyuncu ekler, zaferden sonra da sürer.
// Çalıştır: node test/sehir.js [tohum] [boyut] [saniye] [kayıt dosyası]
import { writeFileSync } from 'node:fs';
import { World } from '../public/src/sim/world.js';
import { BUILDINGS, TECHS, WORTH, GRASS, VEHICLES } from '../public/src/sim/data.js';
import { botTurn, placeNear, bot } from './bot.js';

const [, , seed = 3, size = 64, lim = 60, keep] = process.argv;
bot.gap = true; bot.paths = ['toil', 'fort', 'sage', 'factory', 'science', 'rail', 'metropolis'];
const w = new World(+seed, 'normal', 'valley', null, +size), C = w.center, t0 = performance.now(), marks = {}, out = [], lost = [], spent = {};
const mark = (k) => { if (!(k in marks)) marks[k] = w.day; }, n = (t) => w.buildings.filter((b) => b.type === t).length, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// [tür, kaç tane, yer]: home evlerin yanı, work köyün dışı, boşsa ateşin çevresi
const WANT = [['well', 2, 'home'], ['market', 1, 'home'], ['townhall', 1, 'home'], ['smelter', 1, 'work'], ['charcoal', 1, 'work'], ['weaver', 2, 'work'], ['sawmill', 2, 'work'], ['mason', 2, 'work'], ['infirmary', 1, 'home'], ['school', 1, 'home'], ['park', 2, 'home'], ['tavern', 1, 'home'], ['cleaner', 1, 'home'], ['stop', 2, 'far'], ['firehouse', 1, 'home'], ['watertower', 1, 'home'], ['theatre', 1, 'home'], ['bath', 1, 'home'], ['windmill', 3, 'work'], ['boiler', 2, 'work'], ['pole', 4, 'home'], ['bank', 1, 'home'], ['post', 1, 'home'], ['hotel', 1, 'home'], ['stop', 4, 'far'], ['park', 4, 'home'], ['powerplant', 1, 'work'], ['steelworks', 1, 'work'], ['university', 1, 'home'], ['hospital', 1, 'home'], ['factory', 2, 'work'], ['apartment', 3, 'home'], ['newsroom', 1, 'home'], ['precinct', 1, 'home'], ['cinema', 1, 'home'], ['well', 5, 'home'], ['pole', 7, 'home'], ['airport', 1, 'work'], ['radio', 1, 'home'], ['skyscraper', 1, 'home']];
const rich = (d) => Object.entries(d.cost).every(([g, q]) => w.res[g] >= q);
/** Evlerin ortası: değeri en düşük dolu evden yana kayar. */
function heart() { const h = w.homes; if (!h.length) return C; let x = 0, y = 0, s = 0; for (const b of h) { const k = 1 / (3 + Math.max(0, w.worthOf(b).v)); x += b.x * k; y += b.y * k; s += k; } return { x: x / s, y: y / s }; }
/** Yeni binanın önüne ve ateşe doğru yol döşer. */
function pave(b) { let x = b.x, y = b.y + b.h; const lay = () => { const i = y * w.size + x; if (!w.bmap[i] && w.terrain[i] === GRASS && !w.road[i]) w.road[i] = 1; }; for (x = b.x - 1; x <= b.x + b.w; x++) lay(); x = b.x; for (let k = 0; k < 26 && x !== Math.floor(C.x); k++) { x += Math.sign(C.x - x); lay(); } for (let k = 0; k < 26 && y !== Math.floor(C.y); k++) { y += Math.sign(C.y - y); lay(); } }
function lines() {
  const s = w.buildings.filter((b) => b.type === 'stop' && b.built); if (s.length < 2 || w.lines.length >= 3) return;
  for (const kind of Object.keys(VEHICLES).reverse()) for (const a of s) for (const b of s) if (a !== b) { const c = w.addLine(a, b.id, kind); if (c.ok) { mark('hat:' + kind); return; } }
}
function city() {
  if (w.buildings.filter((b) => !b.built).length > 3) return;
  const mines = w.buildings.filter((b) => b.type === 'mine');
  if (w.trackOffer) for (const b of w.buildings) if (b.built && ['mine', 'shaft'].includes(b.type)) { const c = w.trackOffer(b); if (c.ok && c.dist > 7 && w.res.wood > c.cost.wood + 60) { w.layTrack(b); mark('ray'); return; } if (w.canIron(b).ok && w.res.iron > 40) { w.ironTrack(b); mark('demirray'); } if (w.airOf(b) < 0.8 && w.res.wood > 60 && w.canFit(b, 'vent').ok) { w.fit(b, 'vent'); mark('baca'); } }
  for (const type of ['ore', 'coal']) if (n('smelter') && mines.length < 6 && !mines.some((b) => { const q = w.lodeOf(b); return q?.type === type && !q.deep; })) for (const q of w.lodes.filter((q) => q.type === type && !q.tiles && q.left > 0).sort((a, b) => dist(a, C) - dist(b, C))) if (placeNear(w, 'mine', q.x, q.y, 3)) return;
  if (n('smelter')) for (const q of w.lodes.filter((q) => q.tiles && w.knowsLode(q) && !w.fog[q.y * w.size + q.x]).sort((a, b) => (w.res[a.type] ?? 0) - (w.res[b.type] ?? 0))) { // havza: petrole kule, üste açık ocak, alta kuyu
    const by = w.buildings.filter((b) => ['mine', 'openpit', 'shaft', 'derrick'].includes(b.type) && w.lodeDist(q, b) <= 2), want = q.type === 'oil' ? ['derrick'] : ['shaft', 'openpit', 'mine']; if (by.some((b) => !b.built || w.lodeOf(b) === q)) continue;
    for (const k of want) if (!w.techGate(BUILDINGS[k]) && rich(BUILDINGS[k]) && w.canDig(q, { type: k }) && placeNear(w, k, q.x, q.y, 4)) { mark('ocak:' + q.type + ':' + k); return; }
  }
  const h = heart();
  for (const [k, most, spot] of WANT) {
    const d = BUILDINGS[k]; if (n(k) >= most || w.techGate(d) || d.age > w.age || !rich(d)) continue;
    const a = n(k) * 2.4 + 0.6, r = Math.min(20, w.size / 2 - 8), at = spot === 'far' ? { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r } : spot === 'work' ? { x: 2 * C.x - h.x, y: 2 * C.y - h.y } : h;
    if (placeNear(w, k, at.x, at.y, spot === 'far' ? 9 : 22, spot === 'work' && WORTH[k]?.[0] < 0 ? 5 : 1)) { pave(w.buildings.at(-1)); return; }
  }
  lines(); for (const b of w.homes) if (!b.paved) { b.paved = 1; pave(b); }
  for (const id of ['study', 'clean', 'watch']) if (!w.city.laws.includes(id)) w.setLaw(id); if (w.tech.active) w.fund('scholar'); w.fund('plant'); for (const [i, b] of w.buildings.filter((b) => b.type === 'university' && b.built).entries()) if (!b.course || t % 24000 === 0) w.setCourse(b, ['engineer', 'doctor', 'economist', 'teacher', 'officer'][(i + w.day) % 5]);
  for (const a of w.allies) if (!a.treaty) { const i = w.treatiesOf(a).findIndex((q) => w.res[q.give] > w.cap * 0.5 && w.res[q.get] < w.cap * 0.4); if (i >= 0 && w.signTreaty(a, i).ok) mark('anlaşma'); }
  const pay = ['clean', 'learn', 'culture', 'health', 'roads', 'order'], spare = w.res.gold - w.cityBill().sum * 3; for (const s of pay) { const lv = w.city.budget?.[s] ?? 0; if (spare > 200 && lv < w.serviceMost) { w.setService(s, lv + 1); break; } if (w.res.gold < w.cityBill().sum && lv) { w.setService(s, lv - 1); break; } }
}
const order = Object.keys(TECHS).filter((k) => !TECHS[k].lost && !TECHS[k].deep).sort((a, b) => TECHS[a].tier - TECHS[b].tier); let steps = 0, t = 0, day = 0;
while (performance.now() - t0 < +lim * 1000) {
  w.step(); steps++; t++;
  if (t % 20 === 0) botTurn(w);
  if (t % 60 === 0) { city(); if (!w.tech.active) { const id = order.find((k) => w.canResearch(k).ok); if (id) w.research(id); } }
  if (w.asks.length && t % 200 === 0) { const a = w.asks[0]; mark('karar:' + a.kind); if (!w.answerAsk(a.id, 0).ok) w.answerAsk(a.id, a.opts.length - 1); }
  if (w.over) { if (!w.over.won) break; w.carryOn(); mark('zafer'); }
  if (w.day !== day) {
    day = w.day; mark('çağ' + w.age); mark('rütbe' + w.city.rank); if (w.report) lost.push(w.report.lost.length);
    if (day % 6 === 0) out.push(`g${day}: nüfus ${w.villagers.length}/${w.housing} buluş ${w.tech.done.length} moral ${w.morale | 0} altın ${w.res.gold | 0} demir ${w.res.iron | 0} kumaş ${w.res.cloth | 0} kömür ${w.res.coal | 0} sınıf ${[0, 1, 2, 3, 4].map((k) => w.homes.filter((b) => w.classOf(b) === k).length)} mahalle ${w.hoods.map((q) => (q.kind ?? '-') + Math.round(q.joy)).join(' ')} turist ${w.tourists.length}/${w.beds()} (${w.city.wasEarn ?? 0} altın, ün ${w.fame | 0}) diploma ${JSON.stringify(w.city.skilled ?? {})} bütçe ${Object.values(w.city.budget ?? {}).join('')} çöp ${w.homes.reduce((s, b) => s + (b.trash ?? 0), 0) | 0} maden ${['copper', 'sulfur', 'oil', 'quartz', 'steel', 'plank'].map((k) => w.res[k] | 0).join('/')} düşman ${w.forecast?.list.length}`);
  }
}
const why = {}; for (const b of w.homes) if (w.residents(b).length) { const k = w.classOf(b); if (k < 4) for (const q of w.homeNeeds(b, k + 1)) if (!q.ok) { const s = `${k + 1}: ${q.text.replace(/ \(şimdi.*/, '')}`; why[s] = (why[s] ?? 0) + 1; } }
console.log(`tohum ${seed} boyut ${size}: gün ${w.day} ${w.over ? 'KAYBETTİ ' + w.over.text : 'sürüyor'} çağ ${w.age} rütbe ${w.city.rank} adım ${((performance.now() - t0) / steps).toFixed(2)} ms ölüm ${lost.reduce((s, q) => s + q, 0)}\n ${JSON.stringify(marks)}\n ${out.join('\n ')}`);
console.log(` çağ hedefi ${w.ageGoals().map((g) => `${g.text} ${g.now}/${g.need}`).join(', ')}\n rütbe hedefi ${(w.rankGoals() ?? []).map((g) => `${g.text} ${g.now}/${g.need}`).join(', ')}\n evlerin eksiği ${JSON.stringify(why)}\n hatlar ${w.lines.map((l) => l.kind)} araç ${w.traffic ? [...w.traffic].reduce((s, q) => s + q, 0) : 0}`);
if (keep) writeFileSync(keep, typeof w.save() === 'string' ? w.save() : JSON.stringify(w.save()));
