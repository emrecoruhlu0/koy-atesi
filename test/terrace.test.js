import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { TERRACE } from '../public/src/sim/terrace.js';
import { GRASS } from '../public/src/sim/data.js';

function civilWorld(seed = 111) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 1;
  w.res.stone = 200; w.res.wood = 200; w.res.clay = 100; w.res.coal = 100; w.res.sulfur = 50; w.res.gold = 100;
  return w;
}

test('Su Kemeri: kuyudan veya nehirden aldığı suyu tepelere kadar taşır ve kuraklıkta tarlayı korur', () => {
  const w = civilWorld(112);
  const well = { id: w.nextId++, type: 'well', x: 20, y: 20, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  const a1 = { id: w.nextId++, type: 'aqueduct', x: 21, y: 20, w: 1, h: 1, built: true, hp: 110, maxHp: 110, lv: 1 };
  const a2 = { id: w.nextId++, type: 'aqueduct', x: 22, y: 20, w: 1, h: 1, built: true, hp: 110, maxHp: 110, lv: 1 };
  const farm = { id: w.nextId++, type: 'farm', x: 24, y: 20, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 };
  // Tarla ve ikinci kemer tepede olsun (normalde nem çıkmaz)
  w.hill[20 * w.size + 22] = 1;
  w.hill[20 * w.size + 24] = 1;
  w.terrain[20 * w.size + 24] = GRASS;
  w.buildings.push(well, a1, a2, farm);
  w.reindex();

  assert.equal(a1.aquaFed, true, 'kuyuya bitişik kemer akmalı');
  assert.equal(a2.aquaFed, true, 'bağlı ikinci kemer tepeye su taşımalı');
  assert.ok(w.damp[20 * w.size + 24] > 0, 'su kemeri tepedeki kareyi nemlendirmeli');
  assert.equal(w.aquaIrrigated(farm), true);
  assert.equal(w.piped2(farm), true, 'su kemeri kuraklığa karşı tarlayı korumalı');
});

test('Tepe Teras Tarımı: tepedeki tarlayı +%22 hızlandırır, düz ovada açılmaz', () => {
  const w = civilWorld(113);
  const flatFarm = { id: w.nextId++, type: 'farm', x: 18, y: 18, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 };
  const hillFarm = { id: w.nextId++, type: 'farm', x: 24, y: 24, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.hill[18 * w.size + 18] = 0;
  w.hill[24 * w.size + 24] = 1;
  w.buildings.push(flatFarm, hillFarm);
  w.reindex();

  assert.equal(w.canTerraceField(flatFarm).ok, false);
  const r = w.terraceField(hillFarm);
  assert.equal(r.ok, true);
  assert.equal(w.terracePaceFx(hillFarm), TERRACE.terracePace);
});

test('Barut Patlatması: maden çıkarır, 2 gün +%25 kazı hızı verir ve demir kapı göçüğü önler', () => {
  const w = civilWorld(114);
  const mine = { id: w.nextId++, type: 'mine', x: 22, y: 22, w: 2, h: 2, built: true, hp: 200, maxHp: 200, lv: 1, ironGate: true };
  w.buildings.push(mine);
  w.reindex();

  w.res.stone = 20; w.res.ore = 10; w.res.gem = 0;
  const r = w.blastMine(mine);
  assert.equal(r.ok, true);
  assert.equal(r.caveIn, false, 'demir kapılı madende göçük olmamalı');
  assert.equal(w.res.stone, 42);
  assert.equal(w.res.ore, 24);
  assert.equal(w.res.gem, 2);
  assert.equal(w.blastPaceFx(mine), TERRACE.blastBoost);

  // Aynı gün ikinci kez patlatılamaz; kayıt/yükleme korunur
  assert.equal(w.canBlastMine(mine).ok, false);
  const w2 = World.load(w.save());
  assert.equal(w2.blastPaceFx(w2.byId.get(mine.id)), TERRACE.blastBoost);
});
