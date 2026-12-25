import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER, STONE, MAGIC, DIVINE } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x;
const flat = (seed = 3) => {
  const w = new World(seed); w.age = 3; for (const k of Object.keys(w.res)) w.res[k] = 200; w.faith = 100;
  w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = []; w.cores.forEach((c) => { c.x = 1; c.y = 1; });
  w.waterMoved(); w.reindex(); return w;
};
const add = (w, type, x, y) => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const tower = (seed) => { const w = flat(seed); add(w, 'magetower', 36, 30); w.mageTick(); return w; };
const c = N / 2;

test('kule büyücü yetiştirir, büyü mana ve dinlenme ister', () => {
  const w = flat(); assert.equal(w.canMagic('shield').ok, false); add(w, 'magetower', 36, 30); w.mageTick(); assert.equal(w.mages.length, 1); const m = w.res.mana; assert.ok(w.doMagic('shield', c, c).ok); assert.equal(w.res.mana, m - w.magicCost('shield')); assert.equal(w.doMagic('shield', c, c).ok, false);
});
test('kalkan hasarı azaltır, kule büyüsü artırır', () => {
  const w = tower(), b = add(w, 'archer', 40, 30); w.doMagic('shield', 40, 30); const h = b.hp; w.hurtBuilding(b, 20); assert.ok(h - b.hp <= 10.01); w.mages[0].mage.ready = 0; assert.ok(w.doMagic('charm', 40.5, 30.5).ok); const e = w.spawnEnemy('brute', { x: 45, y: 30 }), p = e.hp; w.strike(b, e, 10); assert.ok(p - e.hp >= 13);
});
test('taş bekçi düşmanla dövüşür ve iki gün sonra dağılır', () => {
  const w = tower(); assert.ok(w.doMagic('golem', 40, 30).ok); w.phase = 'night'; const e = w.spawnEnemy('brute', { x: 44, y: 30 }), h = e.hp; for (let k = 0; k < 200; k++) w.updatePowers(0.05); assert.ok(e.hp < h); w.day += 2; w.powersDawn(); assert.equal(w.golems.length, 0);
});
test('ışınlanma taşları uzun yolu kısaltır', () => {
  const go = (gate) => { const w = flat(), v = w.adults[0]; if (gate) w.portals = [{ x: 12, y: 12, w: 1, h: 1 }, { x: 52, y: 50, w: 1, h: 1 }]; v.x = 10.5; v.y = 10.5; v.path = null; let t = 0; while (w.goTo(v, { x: 54, y: 52, w: 1, h: 1 }, 0.05) !== 'there' && t < 200) t += 0.05; return t; };
  const a = go(false), b = go(true); assert.ok(b < a / 3, `${a} ${b}`);
});
test('taşan büyü köyü bozmaz', () => { for (let s = 1; s < 30; s++) { const w = tower(s); for (let k = 0; k < 12; k++) { w.mages[0].mage.ready = 0; w.res.mana = 200; w.doMagic('shield', c, c); } assert.ok(w.res.mana >= 0 && w.buildings.every((b) => b.hp > 0)); } });
test('el köylüyü taşır, düşmanı fırlatır ve suda boğar', () => {
  const w = flat(), v = w.adults[0]; v.inside = 0; assert.ok(w.doDivine('carry', 44, 44, { held: v.id }).ok); assert.ok(Math.hypot(v.x - 44, v.y - 44) < 2); assert.equal(w.faith, 100 - DIVINE.carry.faith);
  const e = w.spawnEnemy('brute', { x: 45, y: 30 }), h = e.hp; w.doDivine('carry', 20, 20, { held: e.id }); assert.ok(e.hp < h); w.terrain[at(50, 50)] = WATER; w.waterMoved(); w.doDivine('carry', 50.5, 50.5, { held: e.id }); assert.ok(!w.enemies.includes(e)); w.faith = 0; assert.equal(w.doDivine('rain', c, c).ok, false);
});
test('yağmur yangını söndürür ve tarlayı coşturur', () => { const w = flat(), f = add(w, 'farm', 40, 40), h = add(w, 'house', 44, 40), s = w.soilOf(f); h.fire = 10; assert.ok(w.doDivine('rain', 42, 41).ok); assert.ok(h.fire < 1); assert.ok(w.soilOf(f) > s + 0.3); });
test('merhamet ve zulüm köyü değiştirir', () => {
  const w = flat(), v = w.adults[0]; Object.assign(v, { x: 44, y: 44, inside: 0, hp: 5 }); w.divine_bless(44, 44, {}); assert.ok(v.hp > 5 && w.karma > 0); for (let k = 0; k < 4; k++) w.divine_smite(44, 44, {}); assert.ok(v.hp >= 1 && w.karma < -50); assert.ok(w.awe() > 1.05); assert.equal(w.karmaName(), 'Zalim');
});
test('toprak yükselir, düzlenir ama yol kapanmaz', () => {
  const w = flat(); assert.ok(w.doDivine('raise', 44, 44).ok); assert.equal(w.terrain[at(44, 44)], STONE); w.faith = 100; assert.ok(w.doDivine('lower', 44, 44).ok); assert.equal(w.terrain[at(44, 44)], GRASS);
  const h = add(w, 'house', 10, 40); for (let x = 7; x < 15; x++) for (let y = 37; y < 45; y++) if ((x < 9 || x > 12 || y < 39 || y > 42) && !(x === 13 && y === 40)) if (x === 8 || x === 13 || y === 38 || y === 43) w.terrain[at(x, y)] = STONE; w.waterMoved(); assert.ok(w.canReach(w.center, h)); w.faith = 100; const r = w.reshape([at(13, 40)], STONE); assert.equal(r.ok, false); assert.equal(w.terrain[at(13, 40)], GRASS);
});
test('kanal sudan başlar ve suyu taşır', () => { const w = flat(); w.terrain[at(40, 44)] = WATER; w.waterMoved(); assert.equal(w.doDivine('channel', 46, 50, { x2: 49, y2: 50 }).ok, false); const f = w.faith; assert.ok(w.doDivine('channel', 41, 44, { x2: 45, y2: 46 }).ok); assert.equal(w.terrain[at(45, 46)], WATER); assert.ok(w.faith < f - 10); });
test('gerçek haritada her güç kaydı bozmadan çalışır', () => {
  const w = new World(5, 'normal', 'valley', null, 96); w.faith = 100; for (const k of Object.keys(w.res)) w.res[k] = 200; for (const id of Object.keys(DIVINE)) { w.faith = 100; w.doDivine(id, N / 2 + 9, N / 2 + 9, { x2: N / 2 + 12, y2: N / 2 + 9 }); } for (const id of Object.keys(MAGIC)) w.doMagic(id, N / 2 + 6, N / 2 + 6);
  for (let k = 0; k < 600; k++) w.step(); const u = World.load(w.save()); for (let k = 0; k < 600; k++) { w.step(); u.step(); } assert.equal(u.save(), w.save());
  const o = JSON.parse(w.save()); for (const k of ['mrng', 'wards', 'golems', 'portals', 'strain', 'faith', 'karma']) delete o[k]; const old = World.load(JSON.stringify(o)); old.step(); assert.equal(old.golems.length, 0);
});
