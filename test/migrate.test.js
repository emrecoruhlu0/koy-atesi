import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, WATER } from '../public/src/sim/data.js';
import { LANDS, LAND_IDS, makeLands } from '../public/src/sim/lands.js';
import { MOVE } from '../public/src/sim/migrate.js';

/** 256 karelik haritada küçük bir köy: on sekiz kişi, birkaç yapı, bütün yurtlar biliniyor. */
function village(seed = 4, n = 256) {
  const w = new World(seed, 'normal', 'valley', null, n), c = w.center; while (w.villagers.length < 18) w.addVillager(); Object.assign(w.res, { wood: 150, stone: 90, food: 300 });
  for (const t of ['storage', 'house', 'house', 'archer', 'library', 'farm', 'wall']) { const s = w.spotFor(t, c.x + 1, c.y + 1, 14, 3); if (s) w.addBuilding(t, s.x, s.y, true); }
  w.day = 5; w.clock = 20; w.assignHomes?.(); for (const q of w.yurts) q.known = 1; return w;
}
const until = (w, f, lim = 30000) => { let k = 0; while (!f() && !w.over && k++ < lim) w.step(); return f(); };

test('topraklar: dar haritada yok, geniş haritada köyün çevresi ova, kuzey kar, güney bozkır', () => {
  assert.equal(new World(1).lands, null); assert.equal(new World(1).homeLand.name, LANDS.hearth.name);
  const w = new World(4, 'normal', 'valley', null, 256); assert.equal(w.landAt(w.hx, w.hy), 'hearth'); assert.equal(w.landAt(128, 4), 'frost'); assert.equal(w.landAt(128, 251), 'steppe');
  assert.equal(new Set(w.lands).size, LAND_IDS.length); assert.deepEqual(makeLands(4), w.lands); assert.ok(w.sights.every((s) => s.name));
});
test('yurt yerleri düz, kuru ve karanlıktan uzaktır', () => {
  const w = new World(4, 'normal', 'valley', null, 256); assert.ok(w.yurts.length >= 4);
  for (const q of w.yurts) { assert.equal(w.landAt(q.x, q.y), q.land); w.eachTile(q.x, q.y, MOVE.room, (i) => assert.ok(w.terrain[i] < WATER && !w.hill[i])); assert.ok(w.cores.every((c) => Math.hypot(c.x - q.x, c.y - q.y) >= 24)); assert.equal(w.canMove(q.id).ok, false, 'görülmeyen yurda göçülmez'); }
});
test('gözcü yurdu bulup döner', () => {
  const w = village(), q = w.yurts[0]; q.known = 0; assert.ok(w.seekYurt(q.id).ok); assert.equal(w.canSeek(q.id).ok, false); const v = w.villagers.find((o) => o.seek); assert.ok(v.away > w.day);
  w.comeBack(v); assert.ok(q.known); assert.ok(!v.away && !v.seek); assert.equal(w.fog[q.y * N + q.x], 0); assert.ok(w.canMove(q.id).ok);
});
test('toprak işi hızlandırır ya da yavaşlatır, soğuk toprak odun yakar', () => {
  const w = village(), v = w.adults[0], i = w.lands.indexOf(LAND_IDS.indexOf('frost')); assert.equal(w.groundFx(v, 'stone'), 1); v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; assert.equal(w.groundFx(v, 'stone'), LANDS.frost.work.stone); assert.equal(w.groundFx(v, 'food'), LANDS.frost.work.food); assert.equal(w.groundFx(v, 'build'), 1);
});
test('göç: herkes yürür, yapılar yeni yurtta kurulur, karanlık iki gece köyü bulamaz', () => {
  const w = village(), q = w.yurts.find((o) => o.land !== 'frost'), n = w.villagers.length, plan = w.movePlan(), ids = plan.b.map((b) => b.id), wood = w.res.wood, from = [w.hx, w.hy]; assert.ok(ids.length >= 3);
  const r = w.moveTo(q.id); assert.ok(r.ok, r.reason); assert.equal(w.canMove(q.id).ok, false); assert.deepEqual([w.hx, w.hy], [q.x, q.y]); assert.equal(w.center.x, q.x - 1); assert.equal(w.res.wood + (w.oldHomes[0].stock.wood ?? 0), wood, 'mal kaybolmaz'); assert.equal(w.buildings.length, 1);
  for (let i = 0; i < 200; i++) w.step(); assert.ok(w.villagers.every((v) => !v.inside && !v.job)); assert.ok(w.villagers.some((v) => Math.hypot(v.x - from[0], v.y - from[1]) > 10));
  assert.ok(until(w, () => !w.move)); assert.ok(w.villagers.length >= n); assert.ok(ids.filter((id) => w.byId.has(id)).length >= ids.length - 1); assert.ok(w.buildings.every((b) => Math.hypot(b.x - q.x, b.y - q.y) < 26)); assert.ok(w.hidden); assert.equal(w.forecast.list.length, 0);
  const day = w.day; assert.ok(until(w, () => !w.hidden)); assert.equal(w.day, day + MOVE.hide); assert.equal(w.over, null); assert.ok(w.forecast.list.length, 'sonra saldırı yeniden başlar'); assert.ok(w.forecast.from.every((id) => w.warCores().some((c) => c.id === id))); assert.ok(w.warCores().length <= MOVE.war);
});
test('kervan gece konaklar; yolda alınan kayıt aynı yerden sürer', () => {
  const w = village(6), q = w.yurts[0]; assert.ok(w.moveTo(q.id).ok); w.clock = 229; assert.ok(until(w, () => w.phase === 'night')); for (let i = 0; i < 20; i++) w.step(); assert.equal(w.move.camp, 1); const d = w.move.d; for (let i = 0; i < 40; i++) w.step(); assert.equal(w.move.d, d, 'gece yürünmez');
  const z = World.load(w.save()); for (let i = 0; i < 900; i++) { w.step(); z.step(); } assert.equal(z.save(), w.save()); assert.ok(until(w, () => !w.move)); assert.equal(w.over, null);
});
test('bir bölümü kalır, mal yollar; dönünce eski yurt yerinde bulunur', () => {
  const w = village(7), q = w.yurts[0], n = w.villagers.length, built = w.buildings.length, from = [w.hx, w.hy], stay = w.stayers(); assert.ok(stay.length >= 2); for (const v of stay) assert.ok(!v.mate || stay.some((o) => o.id === v.mate) || !w.person(v.mate), 'eşler ayrılmaz');
  assert.ok(w.moveTo(q.id, true).ok); const old = w.oldHomes[0]; assert.equal(old.folk.length + w.villagers.length, n); assert.equal(old.folk.length, stay.length); assert.ok(until(w, () => !w.move)); assert.ok(old.way.length > 20, 'iki yurt arasında yol var'); assert.ok(until(w, () => old.sent, 40000), 'kardeş yurt mal yollar'); assert.ok(old.b.every((b) => b.hp > 0));
  w.movedOn = -9; w.clock = 20; w.phase = 'day'; w.enemies = []; w.settleErrands(); for (const v of w.villagers) v.away = 0; if (w.isGreat()) w.day++; const r = w.moveTo(old.id); assert.ok(r.ok, r.reason); assert.ok(until(w, () => !w.move)); assert.deepEqual([w.hx, w.hy], from); assert.ok(w.villagers.length >= n); assert.ok(w.buildings.length >= built - 1); assert.ok(!w.oldHomes.includes(old)); assert.equal(w.oldHomes.length, 1);
});
test('karanlık eski yurdu basarsa kalanlar kaçıp köye gelir, boş yurt yıpranır', () => {
  const w = village(7); assert.ok(w.moveTo(w.yurts[0].id, true).ok); until(w, () => !w.move); const q = w.oldHomes[0], n = w.villagers.length, k = q.folk.length; w.corrupt[q.y * N + q.x] = 1; w.moveDawn(); assert.ok(q.dark); assert.equal(q.folk.length, 0); assert.equal(w.farFolk.length, k); assert.ok(until(w, () => w.villagers.length >= n + k), 'yürüyüp gelirler'); assert.equal(w.farFolk.length, 0); const hp = q.b[0].hp; w.moveDawn(); assert.ok(q.b[0].hp <= hp);
});
test('köy sıkışınca göçü konuşur, kararı oyuncu verir', () => {
  const w = village(); w.lastLosses = 4; w.moveIdea(); const a = w.asks.find((o) => o.kind === 'Yurt'); assert.ok(a); assert.ok(a.opts.length >= 2); w.answerAsk(a.id, a.opts.length - 1); assert.equal(w.move, null); w.moveIdea(); assert.ok(!w.asks.some((o) => o.kind === 'Yurt'), 'her gün sormaz');
});
test('göç öncesi kayıt açılınca topraklar ve yurtlar kurulur', () => {
  const w = village(), o = JSON.parse(w.save()); for (const k of ['hx', 'hy', 'yurts', 'oldHomes', 'move', 'moved', 'movedOn', 'moveAsk', 'hiddenUntil', 'warFar', 'errands', 'fallen']) delete o[k]; const z = World.load(JSON.stringify(o)); assert.equal(z.hx, N / 2); assert.ok(z.yurts.length); assert.ok(z.lands); for (let i = 0; i < 50; i++) z.step();
});
