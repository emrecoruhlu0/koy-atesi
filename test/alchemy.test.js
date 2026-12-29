import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { ALCHEMY } from '../public/src/sim/alchemy.js';

const flat = (seed = 41) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 100;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.taint.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.cysts = [];
  w.cores.forEach((c, i) => { c.x = i === 0 ? 18 : 5; c.y = 18; c.hp = 500; c.maxHp = 500; });
  w.reindex();
  return w;
};

test('Gölge Sifonu canlı Çekirdekten bedava şebeke enerjisi, mana ve Gölge Özü çeker ama geceyi kızdırır', () => {
  const w = flat();
  const s = w.addBuilding('siphon', 14, 17, true);
  w.reindex();
  assert.ok(w.siphonPower(s) >= ALCHEMY.corePower, 'Sifon çekirdekten yüksek enerji çeker');
  assert.equal(w.rawOutput(s), w.siphonPower(s), 'Sifon şebekeye güç verir');
  assert.equal(w.siphonedCores(), 1);
  assert.equal(w.siphonAggro(), 1 + ALCHEMY.aggroPerCore, 'Sömürülen çekirdek saldırı bütçesini artırır');

  const manaBefore = w.res.mana, karmaBefore = w.karma;
  w.alchemyDawn();
  assert.ok(w.res.mana > manaBefore, 'Sifon sabah mana verir');
  assert.equal(w.alchemy.essence, 1, 'Sifon Gölge Özü biriktirir');
  assert.ok(w.karma < karmaBefore, 'Çekirdek sömürüsü karmayı düşürür');
});

test('Yasak Tarifler Gölge Özü ile açılır, güç ve bedel verir; Arınma Ayini huzursuzluğu siler', () => {
  const w = flat();
  w.addBuilding('shrine', 28, 28, true);
  w.gainEssence(4);
  assert.equal(w.toggleForbidden('shadowsteel').ok, true);
  assert.equal(w.alchemyWarFx(), ALCHEMY.steelDmg);

  assert.equal(w.toggleForbidden('nightelixir').ok, true);
  assert.equal(w.alchemyWorkFx(), ALCHEMY.elixirPace);
  w.villagers[0].tired = true;
  w.alchemyDawn();
  assert.equal(w.villagers[0].tired, false, 'Gece Nöbeti İksiri yorgunluğu siler');
  assert.ok(w.alchemy.dread > 0, 'İksir huzursuzluk biriktirir');

  // Arınma ayini
  w.res.mana = 50;
  const karmaLow = w.karma;
  assert.equal(w.cleanseDread().ok, true);
  assert.equal(w.alchemy.dread, 0);
  assert.ok(w.karma > karmaLow);

  const loaded = World.load(w.save());
  assert.equal(loaded.hasForbidden('shadowsteel'), true);
  assert.equal(loaded.alchemy.essence, w.alchemy.essence);
});

test('Düşük karmada Karanlığın Efendisi köyün yasak sanatlarına seslenir', () => {
  const w = flat();
  w.karma = -16;
  w.alchemyDawn();
  assert.ok(w.alchemy.lordSpoke > 0);
  assert.ok(w.log.some((q) => q.text.includes('Artık benden farkın kalmadı')));
});
