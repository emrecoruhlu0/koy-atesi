import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER, STONE } from '../public/src/sim/data.js';
import { ROCK } from '../public/src/sim/below.js';
import { ROOT, PEST } from '../public/src/sim/deep.js';

const C = N / 2, at = (x, y) => y * N + x;
const calm = (w) => { w.terrain.fill(GRASS); w.amount.fill(0); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.enemies = []; w.wild = []; w.lodes = []; w.cores.length = 1; w.cores[0].x = 2; w.cores[0].y = 2; w.river = null; w.age = 1; w.day = 5; w.clock = 10; for (const k in w.res) w.res[k] = 20; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.traceRiver(); w.reindex(); return w; };
const flat = () => { const w = calm(new World(3)); w.ruins = []; return w; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('eski ocak: kalıntı temizlenince galerisi, damarı ve defteriyle köyün olur', () => {
  const w = flat(); w.ruins = [{ id: 900, type: 'mine', x: C + 8, y: C + 6, w: 2, h: 2, search: 0 }]; const was = w.res.stone; w.claimRuin(w.ruins[0]); const b = w.buildings.find((q) => q.old); assert.ok(b); assert.ok(w.res.stone > was); const f = w.floorOf(b); assert.equal(f.cut.length, 12); assert.ok(w.lodeOf(b)); assert.equal(w.rootsIn(b, f), 1); assert.ok(w.belowLines(b).some((s) => s.includes(b.old)));
  const o = World.load(w.save()); assert.equal(o.byId.get(b.id).old, b.old); assert.equal(o.rootsIn(o.byId.get(b.id), o.floorOf(o.byId.get(b.id))), 1); assert.equal(o.save(), w.save());
});
test('kök kendiliğinden kesilmez; işaretlenince kesilir, çekirdek sarsılır; üçüncüden sonra yarık açılmaz', () => {
  const w = flat(); w.ruins = [{ id: 900, type: 'mine', x: C + 5, y: C + 4, w: 2, h: 2, search: 0 }]; w.claimRuin(w.ruins[0]); const b = w.buildings.find((q) => q.old), f = w.floorOf(b), { rock } = w.rockOf(b, f), root = rock.findIndex((r) => r === ROCK.root); assert.ok(root > 0); for (let k = 0; k < 400; k++) { const c = w.nextCut(b, f); if (c.again) break; assert.notEqual(rock[c.tile], ROCK.root); w.openCut(b, f, c.tile); }
  const hp = w.cores[0].hp; assert.ok(w.aimCut(b, root)); for (const k in w.priority) w.priority[k] = 0; w.priority.stone = 3; assert.ok(run(w, 170, () => { w.res.stone = w.res.coal = w.res.ore = w.res.salt = 5; w.clock = 20; return w.rootsCut === 1; }), 'kök kesildi'); assert.ok(w.cores[0].hp < hp);
  w.cores[0].hp = 0; w.free = { from: 1, closed: 0, next: w.day }; w.rootsCut = ROOT.need; w.riftDawn(); assert.equal(w.rift, undefined); w.rootsCut = 0; w.riftDawn(); assert.ok(w.rift);
});
test('galerideki kazıcı kimseyi öldürmez, kovalanınca kazı sürer', () => {
  const w = flat(); w.lodes = [{ type: 'ore', x: C + 6, y: C + 3, left: 300, name: 'Demir' }]; const b = w.addBuilding('mine', C + 6, C + 3, true); w.reindex(); for (const k in w.priority) w.priority[k] = 0; w.priority.stone = 3; const f = w.floorOf(b); for (let k = 0; k < 12; k++) w.openCut(b, f, w.nextCut(b, f).tile);
  let hit = false; for (let d = PEST.day; d < 90 && !b.pest; d++) { w.day = d; w.pestDawn(); } assert.ok(b.pest); w.day = 5; b.pest.hp = 60; w.clock = 10; const n = w.villagers.length; assert.ok(run(w, 160, () => { hit ||= w.villagers.some((v) => v.hp < w.maxHp(v) * 0.95); for (const v of w.villagers) assert.ok(v.hp > 0); return !b.pest; })); assert.ok(hit); assert.equal(w.villagers.length, n);
});
test('nehir kışın ikinci günü donar, son günü çözülür; buz kırılırsa gece geçilmez; kimse suda kalmaz', () => {
  const w = new World(5); assert.ok(w.river); const i = [...w.stream.keys()].find((k) => w.stream[k] && w.terrain[k] === WATER && !w.ford[k] && Math.hypot((k % N) - C, ((k / N) | 0) - C) < 12) ?? [...w.stream.keys()].find((k) => w.stream[k] && w.terrain[k] === WATER && !w.ford[k]); const near = Math.hypot((i % N) - w.center.x - 1, ((i / N) | 0) - w.center.y - 1) < 13;
  w.day = 13; w.mapIce(); assert.equal(w.walkCost(i), Infinity); w.day = 14; w.mapIce(); assert.ok(w.walkCost(i) < 2); assert.ok(w.siegeCost(i) < 2); const o = World.load(w.save()); assert.ok(o.walkCost(i) < 2);
  const v = w.villagers[0]; v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; if (near) { w.setIceBreak(true); assert.ok(w.walkCost(i) < 2); w.phase = 'night'; w.mapIce(); assert.equal(w.walkCost(i), Infinity); w.phase = 'day'; w.setIceBreak(false); v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; }
  w.day = 16; w.mapIce(); assert.equal(w.walkCost(i), Infinity); assert.ok(w.walkCost(at(Math.floor(v.x), Math.floor(v.y))) < Infinity); assert.ok(STONE <= WATER);
});
