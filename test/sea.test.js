import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SEA } from '../public/src/sim/data.js';

test('deniz feneri: sis açar, balıkçıyı hızlandırır ve ticaret gemisini sıklaştırır', () => {
  const w = new World(4, 'normal', 'coast', null, 64);
  w.age = 2;
  const dock = w.addBuilding('dock', 30, 30, true);
  const basePace = w.gatherOf('food', 'dock', dock).workTime;
  w.fog.fill(1); w.fogLeft = w.fog.length;
  const lh = w.addBuilding('lighthouse', 26, 26, false);
  w.finish(lh);
  assert.ok(w.fogLeft < w.fog.length, 'deniz feneri çevresindeki sisi açmalı');
  assert.ok(w.gatherOf('food', 'dock', dock).workTime < basePace, 'balıkçılık hızlanmalı');
  w.day = 4; w.phase = 'day';
  assert.equal(w.ship, true, 'deniz feneriyle 2 günde bir gemi yanaşmalı');
});

test('liman ve açık deniz seferleri: mürettebat çıkar, karar işler, ganimetle döner', () => {
  const w = new World(6, 'normal', 'coast', null, 64);
  w.age = 2;
  for (let k = 0; k < 4; k++) w.addVillager();
  w.res.food = 100; w.res.plank = 40; w.res.cloth = 20;
  const harbor = w.addBuilding('harbor', 30, 30, true);
  assert.ok(w.cap >= 80, 'liman depolama kapasitesi eklemeli');

  const r = w.launchVoyage(harbor, 'wreck');
  assert.equal(r.ok, true);
  assert.ok(w.voyage);
  const sailors = w.villagers.filter((v) => v.away && v.sail === 'wreck');
  assert.equal(sailors.length, 3);

  w.day++;
  w.voyageDawn();
  assert.equal(w.asks.at(-1)?.kind, 'Voyage');
  w.onVoyage({ kind: 'wreck' }, 0);
  assert.equal(w.voyage.bonus, 2);

  const goldBefore = w.res.gold, ironBefore = w.res.iron;
  w.day = w.voyage.ends;
  for (const v of sailors) w.comeBack(v);
  assert.equal(w.voyage, null);
  assert.ok(w.res.gold > goldBefore);
  assert.ok(w.res.iron > ironBefore);
});

test('hayalet gemi: deniz feneriyle zayıflar, batırılınca hazine verir ve kayda girer', () => {
  const w = new World(9, 'normal', 'coast', null, 64);
  w.day = 12;
  w.addBuilding('lighthouse', 28, 28, true);
  w.ghosts.push({ id: w.nextId++, x: 20.5, y: 20.5, hp: Math.round(SEA.ghostHp * SEA.beaconWeak), maxHp: SEA.ghostHp, cool: 1, board: 5 });

  const loaded = World.load(w.save());
  assert.equal(loaded.ghosts.length, 1);

  const goldBefore = loaded.res.gold, manaBefore = loaded.res.mana;
  loaded.hurtGhost(loaded.ghosts[0], 500);
  assert.equal(loaded.ghosts.length, 0);
  assert.equal(loaded.res.gold, goldBefore + SEA.lootGold);
  assert.ok(loaded.res.mana >= manaBefore + SEA.lootMana);
});
