import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { NAVAL } from '../public/src/sim/naval.js';

function placeHarbor(w) {
  w.res.wood = 200; w.res.stone = 200; w.res.plank = 100; w.res.block = 100; w.res.iron = 100; w.res.cloth = 40; w.res.gold = 200;
  w.age = 3;
  w.fog.fill(0);
  if (!w.tech.done.includes('harbor')) w.tech.done.push('harbor');
  // Find a valid harbor spot on coast/islands
  for (let y = 4; y < 60; y++) {
    for (let x = 4; x < 60; x++) {
      const r = w.place('harbor', x, y);
      if (r.ok) {
        const b = w.buildings.at(-1);
        b.built = true; b.hp = b.maxHp;
        return b;
      }
    }
  }
  return null;
}

test('Kıyı Kalyonu inşa edilir, gece Hayalet Gemiye ateş açar, şafakta balık ve altın getirir', () => {
  const w = new World(7, 'normal', 'coast');
  const h = placeHarbor(w);
  assert.ok(h, 'kıyı haritasında liman kurulmalı');
  assert.equal(w.canBuildGalleon(h).ok, true);
  const res = w.buildGalleon(h);
  assert.equal(res.ok, true);
  assert.equal(w.naval.galleons.length, 1);
  assert.equal(w.canBuildGalleon(h).ok, false, 'aynı limana ikinci kalyon yapılmaz');

  // Gece hayalet gemi yerleştir ve kalyonun top atmasını doğrula
  const gal = w.naval.galleons[0];
  w.phase = 'night';
  const gh = { id: w.nextId++, x: gal.x + 2, y: gal.y, hp: 100, maxHp: 100, cool: 5, board: 10 };
  w.ghosts.push(gh);
  for (let i = 0; i < 60; i++) w.navalTick(0.05);
  assert.ok(gh.hp < 100, 'kalyon gece hayalet gemiyi vurmalı');

  // Şafakta kalyon kıyı geliri ve onarım getirir
  gal.hp = 150;
  const fishBefore = w.res.fish, goldBefore = w.res.gold;
  w.navalDawn();
  assert.equal(w.res.fish, fishBefore + NAVAL.dawnFish);
  assert.equal(w.res.gold, goldBefore + NAVAL.dawnGold);
  assert.ok(gal.hp > 150);

  // Manuel onarım
  const rep = w.repairGalleon(h);
  assert.equal(rep.ok, true);
  assert.equal(gal.hp, gal.maxHp);
});

test('Derinlik Leviathanı doğar, kalyon/büyüyle devrilir, büyük ganimet verir ve kayıt uyumludur', () => {
  const w = new World(11, 'normal', 'islands');
  w.day = 15;
  const lv = w.spawnLeviathan(true);
  assert.ok(lv && lv.hp > 0);
  const g0 = w.res.gold, m0 = w.res.mana, gem0 = w.res.gem;
  w.hurtLeviathan(lv.hp + 50);
  assert.equal(w.naval.leviathan, null);
  assert.equal(w.naval.leviathansSlain, 1);
  assert.equal(w.res.gold, g0 + NAVAL.lootGold);
  assert.equal(w.res.mana, m0 + NAVAL.lootMana);
  assert.equal(w.res.gem, gem0 + NAVAL.lootGem);

  // Kayıt / yükleme döngüsü
  const h = placeHarbor(w);
  if (h) w.buildGalleon(h);
  const w2 = World.load(w.save());
  assert.equal(w2.naval.leviathansSlain, 1);
  assert.equal(w2.naval.galleons.length, w.naval.galleons.length);
});
