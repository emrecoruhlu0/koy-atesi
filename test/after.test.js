import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { AFTER, TIME } from '../public/src/sim/data.js';

const DAY = TIME.day + TIME.dusk + TIME.night;
const won = (seed = 5) => { const w = new World(seed); for (const k of Object.keys(w.res)) w.res[k] = 180; for (const c of [...w.cores]) for (let i = 0; i < 40 && c.hp > 0; i++) { for (const e of w.enemies) e.hp = 0; w.enemies = []; w.hurtCore(c, 5000); } return w; };
/** Gün başına kadar sarar: gecenin tamamını oynatmadan sabah işlerini çalıştırır. */
const next = (w) => { w.clock = DAY - 0.02; w.phase = 'night'; w.spawnQueue = []; for (let i = 0; i < 4; i++) w.step(0.05); };

test('kazanınca aynı köyle devam edilir: önce sakin günler, sonra yarık', () => {
  const w = won(); assert.ok(w.over?.won); assert.ok(w.carryOn()); assert.equal(w.over, null); assert.equal(w.rift, undefined);
  for (let d = 1; d < AFTER.rest; d++) { next(w); assert.equal(w.rift, undefined, `gün ${d}`); assert.deepEqual(w.forecast.list, []); }
  next(w); const c = w.rift; assert.ok(c, 'yarık açıldı'); assert.ok(w.forecast.list.length); assert.deepEqual(w.forecast.from, [c.id]);
  assert.ok(w.buildings.every((b) => Math.hypot(b.x + b.w / 2 - c.x, b.y + b.h / 2 - c.y) >= AFTER.gap));
  const gold = w.res.gold; w.enemies = []; for (let i = 0; i < 40 && w.rift; i++) { w.enemies = []; w.hurtCore(c, 5000); } assert.equal(w.over, null); assert.equal(w.free.closed, 1); assert.ok(w.res.gold > gold); assert.equal(w.free.next, w.day + AFTER.rest);
});
test('sakin akşam ve gece hatasız geçer; kayıt devam kipini taşır', () => {
  const w = won(6); w.carryOn(); w.clock = TIME.day - 0.02; for (let i = 0; i < 4; i++) w.step(0.05); assert.equal(w.phase, 'dusk'); w.clock = TIME.day + TIME.dusk - 0.02; for (let i = 0; i < 20; i++) w.step(0.05); assert.equal(w.phase, 'night'); assert.equal(w.spawnQueue.length, 0);
  const q = World.load(w.save()); assert.deepEqual(q.free, w.free); for (let d = 0; d < 6; d++) next(q); assert.ok(q.rift);
});
test('zaferden sonra zorluk yavaş artar; kaybedilen oyun sürdürülemez', () => { const w = won(7); w.carryOn(); const d = w.day; w.day += 10; assert.equal(w.warDay, d + 10 * AFTER.pace); const l = new World(8); l.end(false, 'x'); assert.equal(l.carryOn(), false); });
