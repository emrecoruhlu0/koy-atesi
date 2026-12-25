import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, WARD, PLATFORMS, TOWN_EVENTS, MAYOR, TIME, BUILDINGS, WARD_KINDS } from '../public/src/sim/data.js';

/** Düz arazide belediyeli, altı evli bir kasaba. */
function town(seed = 5) {
  const w = new World(seed); w.terrain.fill(GRASS); w.fog.fill(0); w.corrupt.fill(0); w.hill?.fill(0); w.enemies = []; for (const k of Object.keys(w.res)) w.res[k] = 150; w.age = 3; const c = w.center;
  w.addBuilding('townhall', c.x + 6, c.y - 7, true); for (let i = 0; i < 6; i++) w.addBuilding('house', c.x - 9 + (i % 3) * 3, c.y + 5 + ((i / 3) | 0) * 3, true); while (w.villagers.length < 20) w.addVillager(); w.city.rank = 2; w.reindex(); w.table = { kinds: 2, ration: 1 }; return w;
}
test('yakın evler mahalle olur, karakteri çevreden gelir, kayda girer', () => {
  const w = town(), c = w.center; w.mapWards(); assert.ok(w.hoods.length >= 1); const q = w.hoods[0]; assert.ok(q.name); assert.ok(w.wardHomes(q).length >= WARD.min);
  for (let i = 0; i < 3; i++) w.addBuilding('sawmill', c.x - 10 + i * 3, c.y + 11, true); w.reindex(); w.mapWards(); assert.equal(w.hoods[0].kind, 'craft');
  const v = w.wardFolk(w.hoods[0]).find((o) => !w.isChild(o)); if (v) assert.ok(w.wardWork(v, 'craft') > w.wardWork(v, 'wood'));
  const old = q.name; assert.notEqual(w.renameWard(w.hoods[0]), old); const l = World.load(w.save()); assert.deepEqual(l.hoods, w.hoods); for (const b of w.homes) w.removeBuilding?.(b);
});
test('seçim: aday desteklenir, muhtar göreve başlar, sözü tutulunca ödül gelir', () => {
  const w = town(6); w.mapWards(); w.mayorDawn(); const a = w.asks.find((q) => q.kind === 'Vote'); assert.ok(a); assert.equal(w.city.vote.list.length, 3); assert.equal(new Set(w.city.vote.list.map((o) => o.plat)).size, 3);
  assert.ok(w.answerAsk(a.id, 0).ok); const m = w.city.mayor; assert.ok(m); assert.ok(m.votes >= m.all / 3 - 1); assert.equal(w.pledge().now, 0);
  const g = PLATFORMS[m.plat].goal; for (let i = 0; i < g.n; i++) w.addBuilding(g.of[0], 8 + i * 6, 8, true); w.reindex(); const gold = w.res.gold; w.mayorDawn(); assert.ok(w.city.mayor.kept); assert.equal(w.res.gold, gold + WARD.prize);
  w.day = m.until; w.asks = []; w.mayorDawn(); assert.equal(w.city.mayor, null); assert.ok(w.asks.some((q) => q.kind === 'Vote'));
});
test('desteklenen aday sandıkta daha çok kazanır', () => { let own = 0, none = 0; for (let s = 1; s <= 24; s++) for (const i of [2, 3]) { const w = town(s); w.mapWards(); w.mayorDawn(); const p = w.city.vote.list[2].plat; w.answerAsk(w.asks.find((q) => q.kind === 'Vote').id, i); if (w.city.mayor.plat === p) i === 2 ? own++ : none++; } assert.ok(own > none, `${own} > ${none}`); });
test('muhtarın etkisi işler', () => { const w = town(7), d = w.damageOf('archer'), t = w.taxHeads() && w.taxOf(2); w.city.mayor = { id: w.villagers[0].id, plat: 'guard', until: 99, base: 0 }; assert.ok(Math.abs(w.damageOf('archer') / d - MAYOR.guard) < 1e-9); w.city.mayor.plat = 'trade'; assert.ok(w.taxOf(2) >= t); w.city.mayor.plat = 'mind'; assert.ok(w.wardLore() >= MAYOR.mind); });
test('küsen mahalle iş bırakır, zam yatıştırır', () => {
  const w = town(8); w.mapWards(); const q = w.hoods[0]; q.joy = 10; w.townEvent(); let a = w.asks.find((k) => k.kind === 'Strike'); assert.ok(a); w.answerAsk(a.id, 2); assert.ok(q.strike >= w.day); const v = w.wardFolk(q)[0]; if (v) assert.ok(w.wardWork(v, 'wood') <= WARD.slow); assert.equal(w.joyWord(q), 'Grevde');
  w.day += 5; w.res.gold = 500; w.townEvent(); a = w.asks.find((k) => k.kind === 'Strike'); assert.ok(a); assert.ok(w.answerAsk(a.id, 0).ok); assert.ok(q.joy >= 40); assert.ok(w.res.gold < 500);
});
test('her şehir olayının her seçeneği hatasız işler', () => {
  for (const [id, d] of Object.entries(TOWN_EVENTS)) for (let i = -1; i < d.opts.length; i++) { const w = town(9); w.mapWards(); w.onTown({ id, ward: w.hoods[0].id }, i); for (const q of w.hoods) assert.ok(Number.isFinite(q.joy) && q.joy >= 0 && q.joy <= 100, id); }
  const w = town(9), n = w.villagers.length; w.mapWards(); w.onTown({ id: 'refugees' }, 0); assert.equal(w.villagers.length, n + 4);
});
test('sabahlar kendiliğinden yürür: mahalle, seçim, olay', () => {
  const w = town(10), DAY = TIME.day + TIME.dusk + TIME.night; let seen = 0; for (let d = 0; d < 9; d++) { w.enemies = []; w.spawnQueue = []; w.clock = DAY - 0.02; w.phase = 'night'; for (let i = 0; i < 4; i++) w.step(0.05); seen += w.asks.length ? 1 : 0; w.expireAsks(); while (w.asks.length) w.answerAsk(w.asks[0].id, w.asks[0].opts.length - 1); w.res.food = 150; }
  assert.ok(w.hoods.length); assert.ok(seen); assert.ok(w.city.mayor || w.city.vote);
});
test('sayılardaki bina adları gerçek', () => { for (const d of [...Object.values(WARD_KINDS), ...Object.values(PLATFORMS).map((p) => p.goal)]) for (const t of d.of) assert.ok(BUILDINGS[t], t); });
