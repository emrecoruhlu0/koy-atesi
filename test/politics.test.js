import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ALLIES, POLITICS, TIME } from '../public/src/sim/data.js';

const make = (seed = 3, size = 96, day = 9) => { const w = new World(seed, 'normal', 'valley', null, size); for (const k of Object.keys(w.res)) w.res[k] = 100; w.day = day; w.makeForecast(); return w; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('iki komşu rakiptir, birine yaklaşmak ötekini soğutur', () => {
  const w = make(), rivals = w.allies.filter((a) => w.rivalOf(a.id)); assert.equal(rivals.length, 2); const [a, b] = rivals; assert.equal(w.rivalOf(a.id), b.id); a.bond = 50; const was = b.bond; w.dealWith(a, 'gift'); assert.equal(b.bond, was - 3);
});
test('kervan haritada yürüyüp yükünü getirir, büyük ve küçük haritada', () => {
  for (const size of [96, 64]) { const w = make(4, size), a = w.allies[0], k = ALLIES[a.id].gives; w.enemies = []; const c = w.sendCaravan(a); assert.ok(c, `${size}`); const r = w.res[k]; assert.ok(run(w, 145, () => c.way === 'home'), `${size} kervan gelemedi`); assert.ok(w.res[k] > r - 30); }
});
test('kervan soymak kazandırır ama düşman eder, altınla barışılır', () => {
  const w = make(), a = w.allies[0]; w.hasSpareGuard = () => true; a.bond = 10; const c = w.sendCaravan(a); assert.ok(w.rob(c).ok); assert.equal(a.bond, 10 - POLITICS.rob); assert.equal(w.canDeal(a, 'trade').ok, false); assert.ok(w.canDeal(a, 'gift').ok); assert.ok(w.makePeace(a).ok); assert.equal(a.bond, 0);
});
test('ittifak büyük gecede savaşçı getirir', () => {
  const w = make(3, 96, 8), a = w.allies[0]; assert.ok(w.isGreat()); assert.equal(w.canPact(a).ok, false); a.bond = 70; assert.ok(w.makePact(a).ok); w.alliesArrive(); assert.equal(w.golems.filter((g) => g.ally === a.id).length, POLITICS.troop); w.shiftBond(a, -40); assert.equal(a.pact, false);
});
test('yardıma giden bekçiler o gece yoktur, yarın döner', () => {
  const w = make(), a = w.allies[0], g = w.adults.slice(0, 2); const b = w.addBuilding('barracks', 40, 44, true); w.reindex(); for (const v of g) v.guard = b.id; b.want = 2; const was = a.bond; w.onHelp({ ally: a.id, hungry: false }, 0); assert.equal(a.bond, was + POLITICS.helped); assert.ok(g.every((v) => v.away && v.inside)); w.step(); w.day++; w.step(); assert.ok(g.every((v) => !v.away));
});
test('düşman komşu gece akın eder, sağ kalan mal kaçırır', () => {
  const w = make(3, 96, 9), a = w.allies[0]; a.bond = -70; w.pol.raid = a.id; w.phase = 'dusk'; w.clock = TIME.day + TIME.dusk - 0.1; assert.ok(run(w, 20, () => w.enemies.some((e) => e.type === 'raider'))); const f = w.res.food; w.raidDawn(); assert.ok(w.res.food < f); assert.ok(!w.enemies.some((e) => e.type === 'raider')); assert.ok(a.bond > -70);
});
test('icat satılır, komşunun icadı alınır ya da çalınır', () => {
  const w = make(), [a, b] = w.allies; w.res.gold = 100; const c = w.craftOf(a); assert.ok(c.name); a.bond = 40; assert.ok(w.buyCraft(a).ok); assert.ok(w.inv.list.some((i) => i.key === c.key)); assert.equal(w.craftOf(a), null); const i = w.inv.list[0], g = w.res.gold; b.last = 0; assert.ok(w.sellInvent(b, i).ok); assert.ok(w.res.gold > g); b.last = 0; assert.equal(w.canSell(b, i).ok, false);
  let won = 0; for (let s = 1; s < 60; s++) { const u = make(s); if (u.stealCraft(u.allies[1]).won) won++; } assert.ok(won > 20 && won < 50, `${won}`);
});
test('günler akar, kayıt aynen sürer, eski kayıt açılır', () => {
  const w = new World(21, 'normal', 'valley', null, 96); for (const a of w.allies) a.bond = 30; run(w, 245 * 6, () => w.over); const u = World.load(w.save()); run(w, 100); run(u, 100); assert.equal(u.save(), w.save()); const o = JSON.parse(w.save()); delete o.pol; delete o.drng; World.load(JSON.stringify(o)).step();
});
