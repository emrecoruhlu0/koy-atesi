import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS } from '../public/src/sim/data.js';
import { KINSHIP, SECRETS } from '../public/src/sim/kinship.js';

const flat = (seed = 47) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.reindex();
  return w;
};

test('Silah arkadaşları omuz omuza güçlenir; biri ölünce diğeri İntikam Öfkesine girer', () => {
  const w = flat();
  const [a, b] = w.adults;
  a.x = 20; a.y = 20; b.x = 22; b.y = 20;
  assert.equal(w.addBond(a, b, 'comrade'), true);
  assert.equal(w.kinshipFightFx(a), KINSHIP.comradeFight, 'yakın silah arkadaşı +%18 dövüş gücü verir');

  b.x = 50; b.y = 50;
  assert.equal(w.kinshipFightFx(a), 1, 'uzaktayken omuz omuza bonusu işlemez');

  b.hp = 0;
  w.kinshipOnDeath(b);
  assert.ok(a.vengeance > w.now, 'silah arkadaşı ölünce İntikam Öfkesi başlar');
  assert.equal(w.kinshipFightFx(a), KINSHIP.vengeanceDmg);
  assert.ok(a.grief >= w.day + 2);
});

test('Usta-Çırak bağı 3 günde Usta Sırrı aktarır ve rakipler ayrı atölyede yarışır, aynı yerde sürtüşür', () => {
  const w = flat();
  const [m, p, r1, r2] = w.adults;
  m.skill.wood = 200; // rank >= 3
  p.skill = {};
  assert.equal(w.addBond(m, p, 'mentor', { trade: 'wood' }), true);
  w.day += KINSHIP.mentorDays;
  w.kinshipDawn();
  assert.ok(p.secret && SECRETS[p.secret], 'çırak mezun olunca kalıcı Usta Sırrı kazanır');

  // Rakip testi
  assert.equal(w.addBond(r1, r2, 'rival'), true);
  const s1 = w.addBuilding('sawmill', 20, 20, true);
  const s2 = w.addBuilding('sawmill', 25, 20, true);
  r1.job = { kind: 'craft', id: s1.id };
  r2.job = { kind: 'craft', id: s1.id };
  assert.equal(w.kinshipWorkFx(r1, r1.job, s1), KINSHIP.rivalSamePen, 'aynı atölyede rakipler yavaşlar');
  r2.job = { kind: 'craft', id: s2.id };
  assert.equal(w.kinshipWorkFx(r1, r1.job, s1), KINSHIP.rivalRaceBoost, 'ayrı atölyede rakipler yarışıp hızlanır');

  // Şenlikte barışma
  assert.equal(w.reconcileRivals(), true);
  assert.equal(r1.bonds.find((x) => x.id === r2.id).kind, 'comrade');

  const loaded = World.load(w.save());
  assert.equal(loaded.person(p.id).secret, p.secret);
});
