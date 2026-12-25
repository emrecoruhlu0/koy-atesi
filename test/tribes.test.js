// Komşu yurtlar, göç, ziyaret ve sığınma.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { N, TIME, ALLY, TRIBE, TRIBES, ALLIES, STONE, SIZES, setSize } from '../public/src/sim/data.js';

const big = (seed = 5, map = 'valley', n = 96) => { const w = new World(seed, 'normal', map, null, n); w.enemies = []; w.ruins = []; w.markLairs(); return w; };
const run = (w, s, until) => { for (let t = 0; t < s; t += DT) { w.forecast.list = []; w.spawnQueue = []; w.step(); if (until?.()) return true; } return false; };
const wrap = (name, f) => test(name, () => { try { f(); } finally { setSize(64); } });

wrap('yurtlar haritaya yerleşir, köye yolları açık, çekirdekten uzak; küçük haritada yoktur', () => {
  let n = 0;
  for (const s of [SIZES.large, SIZES.vast, SIZES.epic]) for (const map of ['valley', 'coast', 'islands', 'highland']) {
    const w = new World(7, 'normal', map, null, s.n); n += w.camps.length;
    for (const q of w.camps) { assert.ok(ALLIES[q.id] && TRIBES[q.id]); assert.ok(w.canReach({ x: q.x + 0.5, y: q.y + 0.5 }, w.center), `${map} ${s.n}`); assert.ok(w.cores.every((c) => Math.hypot(c.x - q.x, c.y - q.y) >= 13)); assert.ok(q.huts.length); }
    for (const p of w.kinfolk) assert.ok(w.terrain[Math.floor(p.y) * N + Math.floor(p.x)] < STONE);
  }
  assert.ok(n >= 24, `12 haritada ${n} yurt`);
  assert.equal(new World(7).camps.length, 0);
});
wrap('yurt halkı dolaşır, gece kulübesine girer; yurda bina kurulmaz', () => {
  const w = big(), q = w.camps[0]; run(w, 20); const ps = w.campFolk(q); assert.ok(ps.some((p) => !p.hide)); assert.ok(ps.every((p) => Math.hypot(p.x - q.x, p.y - q.y) < TRIBE.room + 3));
  for (const k in w.res) w.res[k] = 200; assert.match(w.canPlace('well', q.x + 1, q.y + 1).reason, /yurdu/);
  w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 1; run(w, 25); assert.ok(w.campFolk(q).filter((p) => !p.way).every((p) => p.hide));
});
wrap('çağrılan aile yürüyüp köye katılır: halkının giysisi, mesleği ve eşi gelir', () => {
  const w = big(), a = w.allies.find((o) => w.campOf(o.id)), q = w.campOf(a.id); w.res.food = 200; assert.equal(w.canInvite(a).ok, false); a.bond = 60;
  for (let i = 0; i < 3; i++) { const b = w.addBuilding('house', N / 2 - 6 + i * 3, N / 2 - 7, true); assert.ok(b); }
  const pop = w.villagers.length, food = w.res.food; assert.ok(w.invite(a).ok); assert.equal(w.res.food, food - TRIBE.food); assert.equal(w.canInvite(a).ok, false, 'dinlenme');
  assert.ok(run(w, TIME.day * 2, () => !w.kinfolk.some((p) => p.way === 'join')), 'yolculuk bitti'); const came = w.villagers.slice(pop).filter((v) => v.folk === q.id); assert.ok(came.length >= 2);
  const [p, m] = came.filter((v) => !w.isChild(v)); assert.equal(p.mate, m.id); assert.ok(w.rank(p, TRIBES[q.id].skill) >= 1);
  const o = World.load(w.save()); assert.equal(o.villagers.filter((v) => v.folk === q.id).length, came.length); assert.equal(o.camps.length, w.camps.length); run(o, 5);
});
wrap('karanlığa düşen yurdun halkı sığınır, toprak arınınca yurt canlanır', () => {
  const w = big(), q = w.camps[0], a = w.allies.find((o) => o.id === q.id); w.day = 6; w.corrupt[q.y * N + q.x] = 1; w.dawnTribes(); assert.ok(q.lost); assert.equal(w.kinfolk.filter((p) => p.way === 'join').length, TRIBE.refuge);
  assert.equal(w.canDeal(a, 'gift').ok, false); w.corrupt[q.y * N + q.x] = 0; w.dawnTribes(); assert.equal(q.lost, false); assert.ok(w.campFolk(q).length >= 4);
});
wrap('ziyaretçi armağan getirip döner; umudu kesilen köylü yurda göçer', () => {
  const w = big(), q = w.camps[0], a = w.allies.find((o) => o.id === q.id), p = w.campFolk(q).find((o) => !o.kid), bond = a.bond; Object.assign(p, { way: 'visit', path: null, spot: null, wait: 0 });
  assert.ok(run(w, TIME.day, () => p.way === 'back')); assert.equal(a.bond, bond + TRIBE.warm);
  for (let i = 0; i < 6; i++) w.addVillager(); w.morale = 5; const n = w.villagers.length; w.nrand = () => 0.1; w.departs(); assert.equal(w.villagers.length, n - 1); assert.ok(w.kinfolk.some((o) => o.was)); assert.ok(ALLY.from > 0);
});
wrap('yurt öncesi kayıt büyük haritada yurtlarla açılır', () => {
  const w = big(), o = JSON.parse(w.save()); delete o.camps; delete o.kinfolk; const q = World.load(JSON.stringify(o)); assert.ok(q.camps.length > 0); run(q, 3);
});
