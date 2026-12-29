import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BOONS, GRASS, WATER } from '../public/src/sim/data.js';

test('yeni mevsim nimetleri: rün ustalığı, hasat ayı, demir irade, yıldız ışığı, açık yelken, altın kovan', () => {
  const w = new World(98, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  for (const id of ['runesmith', 'harvestmoon', 'ironwill', 'starlight', 'windsail', 'beekeep']) {
    assert.ok(BOONS[id], `BOONS.${id} tanımlı olmalı`);
  }
  w.boons.push('ironwill', 'harvestmoon', 'beekeep', 'starlight', 'runesmith');
  const wall = w.addBuilding('wall', w.center.x + 4, w.center.y, true);
  assert.equal(w.ironwillFx(wall), BOONS.ironwill.fx);
  w.day = 5; // yaz
  assert.equal(w.harvestMoonFx(), BOONS.harvestmoon.fx);
  w.addBuilding('apiary', w.center.x + 6, w.center.y, true);
  const h0 = w.res.honey;
  w.arcanumDawn();
  assert.ok(w.res.honey > h0, 'Altın kovan nimeti ek bal vermeli');
});

test('Büyü-Doğa komboları: ıslak zeminde elektrik şoku, ordugâha kutsal çatlak ve sancak altında diriliş morali', () => {
  const w = new World(99, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  const cx = w.center.x + 6, cy = w.center.y;
  w.terrain[cy * w.size + cx] = WATER;
  const e1 = { id: 801, type: 'brute', x: cx + 0.5, y: cy + 0.5, hp: 300, maxHp: 300 };
  const e2 = { id: 802, type: 'brute', x: cx + 2.5, y: cy + 0.5, hp: 300, maxHp: 300 };
  w.enemies.push(e1, e2);
  w.res.mana = 200;
  w.cast('lightning', cx + 0.5, cy + 0.5);
  assert.ok(e1.hp < 300 - w.spellOf('lightning').power, 'Islak zeminde yıldırım ek şok hasarı vurmalı');
  assert.ok(e2.hp < 300, 'Şok yakındaki ikinci düşmana sıçramalı');

  // Arındır + Ordugâh kombosu
  w.warcamp = { id: 803, x: cx + 5, y: cy, hp: 200, maxHp: 200, day: 6 };
  w.cast('purify', cx + 5.5, cy + 0.5);
  assert.ok(w.warcamp.hp < 200, 'Arındır büyüsü ordugâha kutsal çatlak vurmalı');

  // Şifa + Sancak kombosu
  const ban = w.addBuilding('banner', cx - 2, cy + 4, true);
  const g = w.adults[0]; g.guard = 1; g.x = ban.x + 0.5; g.y = ban.y + 0.5; g.hp = 10;
  w.cast('mend', ban.x + 0.5, ban.y + 0.5);
  assert.ok(g.lift > w.now, 'Sancak altındaki bekçi şifa büyüsüyle hızlanmalı');
});
