import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SISTER } from '../public/src/sim/sister.js';

/** 256 karelik haritada yirmi kişilik köy, yurtlar biliniyor. */
function village(seed = 7) {
  const w = new World(seed, 'normal', 'valley', null, 256), c = w.center; while (w.villagers.length < 20) w.addVillager(); Object.assign(w.res, { wood: 190, stone: 120, food: 200 });
  for (const t of ['storage', 'house', 'house', 'house', 'archer', 'archer', 'farm', 'lookout']) { const s = w.spotFor(t === 'lookout' ? 'house' : t, c.x + 1, c.y + 1, 14, 3); if (s) w.addBuilding(t, s.x, s.y, true); }
  w.day = 5; w.clock = 20; for (const q of w.yurts) q.known = 1; return w;
}
const until = (w, f, lim = 30000) => { let k = 0; while (!f() && !w.over && k++ < lim) w.step(); return f(); };
/** Köy yerinde kalır, üç dört kişi yeni yurdu kurar ve varır. */
function two(seed) {
  const w = village(seed), q0 = w.yurts[0], ids = w.adults.filter((v) => w.canRoam(v)).slice(0, 4).map((v) => v.id), r = w.sendFolk(q0.id, ids); assert.ok(r.ok, r.reason); const q = w.oldHomes.at(-1); assert.ok(until(w, () => q.folk.length)); return { w, q };
}
const heads = (w) => w.villagers.length + w.farFolk.length;

test('göçte kalanları oyuncu seçer, aileler ayrılmaz, payları baştan ayrılır', () => {
  const w = village(), a = w.villagers.find((v) => v.mate), ids = [a.id, w.adults.find((v) => !v.mate).id], stay = w.stayList(ids); assert.ok(stay.some((v) => v.id === a.mate), 'eşi de kalır');
  const all = { ...w.res }, plan = w.movePlan(ids); for (const k of ['food', 'wood', 'stone']) { assert.equal((plan.take[k] ?? 0) + (plan.leave[k] ?? 0), Math.floor(all[k])); assert.ok(plan.leave[k] >= Math.floor(all[k] * stay.length / w.villagers.length)); }
  assert.equal(w.moveTo(w.yurts[0].id, [w.adults.find((v) => !v.mate).id]).ok, false, 'tek kişi kalamaz'); assert.ok(w.stayIssue(w.villagers)); assert.ok(w.stayers(0.5).length > w.stayers().length);
  const r = w.moveTo(w.yurts[0].id, ids); assert.ok(r.ok, r.reason); assert.deepEqual(w.oldHomes[0].folk.map((v) => v.id).sort(), stay.map((v) => v.id).sort()); assert.ok(w.oldHomes[0].b.some((b) => b.type === 'house'), 'kalanlara ev bırakılır');
});
test('köy yerinde kalır, bir grup yeni yurt kurar; kendi üretir, yer ve büyür', () => {
  const { w, q } = two(), n = heads(w), built = q.b.length; assert.ok(w.sisters.includes(q)); assert.ok(!w.freeYurts.some((o) => o.x === q.x && o.y === q.y)); assert.equal(w.hx, 128);
  const day = w.day; for (let d = 0; d < 12 && !w.over; d++) { w.day++; w.sisterDawn(q); q.raid = null; assert.ok(q.folk.length >= 4, 'aç kalıp dağılmaz'); } assert.ok(w.day > day); assert.ok(q.b.length > built, 'yapı kurarlar'); assert.ok(q.b.every((b) => !w.byId.has(b.id))); assert.ok(heads(w) >= n); assert.ok(w.sisterDays(q) > 1);
});
test('yardım kervanı yürür, mal ulaşır, bağ güçlenir, taşıyıcı döner', () => {
  const { w, q } = two(), wood = w.res.wood, was = q.stock.wood ?? 0, bond = q.bond; w.errands = w.errands.filter((e) => e.us); w.phase = 'day'; w.clock = Math.min(w.clock, 60); const r = w.sendAid(q.id, { wood: 20 }); assert.ok(r.ok, r.reason); const e = w.errands.at(-1), v = w.person(e.crew); assert.ok(v.away); assert.equal(w.res.wood, wood - 20); assert.equal(w.canMove(w.yurts[1].id).ok, false);
  const p = w.errandPoint(e); for (let i = 0; i < 100; i++) w.step(); const s = w.errandPoint(e); assert.ok(Math.hypot(s.x - p.x, s.y - p.y) > 5, 'haritada yürür'); assert.ok(until(w, () => e.dir < 0)); assert.ok(q.bond > bond); assert.ok((q.stock.wood ?? 0) >= was + 10); assert.ok(until(w, () => !w.errands.includes(e))); assert.ok(!v.errand && !v.away); assert.equal(w.sendAid(q.id, { wood: 99999 }).ok, false); assert.equal(w.sendAid(q.id, { wood: -5 }).ok, false);
});
test('istek: haberci gider, mal ya da gönüllüyle döner; duman işareti anında ulaşır', () => {
  const { w, q } = two(); Object.assign(q.stock, { stone: 200 }); w.errands = []; w.phase = 'day'; w.clock = 30; assert.equal(w.hasSmoke(q), false); const stone = w.res.stone; assert.ok(w.askSister(q.id, 'stone').ok); assert.equal(w.canAskSister(q.id, 'stone').ok, false); const e = w.errands.at(-1); assert.ok(until(w, () => !w.errands.includes(e))); assert.ok(w.res.stone > stone); assert.equal(q.heard, w.day);
  const spot = w.yardSpot(q, 'lookout'), b = w.addBuilding('lookout', spot.x, spot.y, true); w.removeBuilding(b); q.b.push(b); assert.ok(w.hasSmoke(q)); w.errands = []; for (const v of q.folk) { delete v.errand; delete v.lent; } w.phase = 'day'; w.clock = 30; const n = heads(w); assert.ok(w.askSister(q.id, 'guard').ok); const g = w.errands.at(-1); assert.equal(g.kind, 'guard'); assert.ok(until(w, () => w.villagers.some((v) => v.lent?.kind === 'guard'))); const v = w.villagers.find((o) => o.lent); assert.equal(v.guard, w.center.id); assert.ok(until(w, () => q.folk.includes(v) || !v.lent, 60000), 'sonra evine döner'); assert.ok(heads(w) >= n);
});
test('gece saldırısı: güçsüz yurt yardım ister, yardım edilirse dayanır, art arda yenilirse köye sığınır', () => {
  const { w, q } = two(); w.errands = []; w.phase = 'day'; w.clock = 20; const weak = w.sisterMight(q); w.sisterAsk(q, 'guard'); const a = w.asks.find((o) => o.kind === 'Sister'); assert.ok(a); const r = w.answerAsk(a.id, 0); assert.ok(r.ok, r.reason); assert.ok(until(w, () => q.folk.some((v) => v.lent))); assert.ok(w.sisterMight(q) > weak + 5);
  const bond = q.bond; q.raid = { day: w.day, n: weak + 2 }; w.nightFate(q); assert.equal(q.lost, 0); assert.ok(q.bond > bond); const n = heads(w); for (let k = 0; k < SISTER.fall; k++) { q.raid = { day: w.day, n: 999 }; w.nightFate(q); } assert.equal(q.folk.length, 0); assert.equal(heads(w), n, 'kimse ölmez'); assert.ok(until(w, () => !w.farFolk.length, 60000)); assert.ok(w.villagers.every((v) => !v.lent));
});
test('cevapsız istek gönül kırar, darda kalan köye yardım gelir', () => {
  const { w, q } = two(); w.errands = []; const b = q.bond; w.sisterAsk(q, 'meal'); w.answerAsk(w.asks.at(-1).id, 2); assert.ok(q.bond < b); for (const v of q.folk) { delete v.errand; delete v.lent; } q.bond = 60; q.news = []; q.stock = { food: 900 }; for (const k in w.res) w.res[k] = 0; w.sisterCourier(q); const e = w.errands.at(-1); assert.equal(e.kind, 'aid'); assert.ok(e.load.food >= 40);
});
test('mektup: uzaktaki yakınından haber alan sevinir, uzaktakine güven silinmez', () => {
  const { w, q } = two(), v = w.adults.find((o) => !o.lent), f = q.folk.find((o) => !w.isChild(o)); w.lean(v, f, 60); w.lean(f, v, 60); const joy = (w.mindOf(v).joy = 40); q.letter = 0; w.hear(q); assert.ok(w.villagers.some((o) => w.mindOf(o).joy > joy)); w.mindDawn(); assert.ok(v.mind.trust[f.id] > 40);
});
test('köy ateşi sönerse oyun bitmez, sağ kalanlar kardeş yurda sığınır', () => {
  const { w, q } = two(), n = heads(w); w.hurtBuilding(w.center, 1e9); assert.equal(w.over, null); w.step(); assert.ok(w.move); assert.deepEqual([w.hx, w.hy], [q.x, q.y]); assert.ok(until(w, () => !w.move, 60000)); assert.equal(w.over, null); assert.equal(heads(w), n); assert.ok(w.center.hp > 1); w.errands = []; w.hurtBuilding(w.center, 1e9); assert.ok(w.over, 'sığınacak yurt yoksa biter');
});
test('kimse kalmazsa kardeş yurt köy olur', () => { const { w, q } = two(), n = q.folk.length; w.errands = []; for (const v of w.villagers) v.hp = 0; w.reapVillagers('saldırı'); w.step(); assert.equal(w.over, null); assert.equal(w.move, null); assert.equal(w.villagers.length, n); assert.ok(!w.oldHomes.includes(q)); });
test('köy yeniden göçünce kardeş yurtla yol yeniden kurulur, yoldakiler kaybolmaz', () => {
  const { w, q } = two(), n = heads(w); for (const e of w.errands) assert.ok(!e.us || !e.crew); w.phase = 'day'; w.clock = 20; w.enemies = []; if (w.isGreat()) w.day++; const to = w.freeYurts.find((o) => o.known && w.canMove(o.id).ok), old = q.way.join(); const r = w.moveTo(to.id, true); assert.ok(r.ok, r.reason); assert.equal(w.errands.length, 0); assert.ok(until(w, () => !w.move)); assert.ok(q.way?.length); assert.notEqual(q.way.join(), old); assert.equal(w.sisters.length, 2); assert.ok(heads(w) >= n);
});
test('iki köylü kayıt aynı yerden sürer; eski kayıttaki geride kalanlar kardeş yurt olur', () => {
  const { w, q } = two(); until(w, () => w.phase === 'day' && w.canSendAid(q.id).ok); assert.ok(w.sendAid(q.id, { wood: 10 }).ok); w.unreachable.clear(); const z = World.load(w.save()); for (let i = 0; i < 7000; i++) { w.step(); z.step(); } assert.equal(z.save(), w.save());
  const o = JSON.parse(w.save()); delete o.errands; delete o.fallen; for (const k of ['bond', 'pact', 'aim', 'news', 'heard', 'way', 'raid', 'lost', 'hungry', 'site']) delete o.oldHomes[0][k]; const y = World.load(JSON.stringify(o)); assert.equal(y.oldHomes[0].bond, 60); for (let i = 0; i < 200; i++) y.step(); y.moveDawn(); assert.ok(y.oldHomes[0].way?.length);
});
