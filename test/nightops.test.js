import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { NIGHTOPS } from '../public/src/sim/nightops.js';

function nightWorld(seed = 131) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 1;
  w.phase = 'night';
  w.res.mana = 100; w.res.coal = 50; w.res.gold = 100; w.res.wood = 100;
  return w;
}

test('Yem Ateşi: düşmanı kendine çeker, yıkılınca patlayarak yakındakileri yakar ve katranlı hendeği tutuşturur', () => {
  const w = nightWorld(132);
  const dec = { id: w.nextId++, type: 'decoy', x: 24, y: 24, w: 1, h: 1, built: true, hp: 150, maxHp: 150, lv: 1 };
  const moat = { id: w.nextId++, type: 'moat', x: 25, y: 24, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1, tarred: true, tarLit: 0 };
  w.buildings.push(dec, moat);
  w.reindex();

  const foe = { id: w.nextId++, type: 'crawler', x: 28, y: 24.5, hp: 120, maxHp: 120, t: 0 };
  w.enemies.push(foe);
  const pulled = w.decoyPull(foe, 3, 0.5);
  assert.equal(pulled, true);
  assert.ok(foe.x < 28, 'düşman Yem Ateşine doğru çekilmeli');

  // Yem Ateşi kırılınca patlar
  foe.x = 25.2; foe.y = 24.5;
  w.hurtBuilding(dec, 200);
  assert.equal(foe.hp, 120 - NIGHTOPS.decoyBlastDmg);
  assert.ok(foe.slow >= NIGHTOPS.decoySlow);
  assert.ok(moat.tarLit > 0, 'patlama bitişik katranlı hendeği tutuşturmalı');
});

test('Aydınlatma Fişeği: gölgeleri açar, sis bulutunu dağıtır ve kulelere +%18 hasar verir', () => {
  const w = nightWorld(133);
  const lo = { id: w.nextId++, type: 'lookout', x: 24, y: 24, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.buildings.push(lo);
  w.reindex();

  const shade = { id: w.nextId++, type: 'shade', x: 18, y: 18, hp: 80, maxHp: 80, t: 0 };
  w.enemies.push(shade);
  w.smokes.push({ x: 18, y: 18, r: 4, until: w.now + 30 });

  const r = w.launchFlare(18, 18);
  assert.equal(r.ok, true);
  assert.equal(w.flareReveals(shade), true);
  assert.equal(w.visible(shade), true);
  assert.equal(w.flareDmgFx(shade), NIGHTOPS.flareDmgBonus);
  assert.equal(w.smokes.length, 0, 'fişek altındaki sis bulutu dağılmalı');
});

test('Gece Sızmacıları: sancaktarların canını yarılar ve sancak aurasını susturur', () => {
  const w = nightWorld(134);
  const bar = { id: w.nextId++, type: 'barracks', x: 24, y: 24, w: 2, h: 2, built: true, hp: 180, maxHp: 180, lv: 1 };
  w.buildings.push(bar);
  w.reindex();

  const herald = { id: w.nextId++, type: 'herald', x: 20, y: 20, hp: 100, maxHp: 100, t: 0 };
  const allyFoe = { id: w.nextId++, type: 'crawler', x: 21, y: 20, hp: 50, maxHp: 50, t: 0 };
  w.enemies.push(herald, allyFoe);
  assert.ok(w.heraldAura(allyFoe) > 1, 'başlangıçta sancak aurası etkin olmalı');

  const r = w.nightAmbush();
  assert.equal(r.ok, true);
  assert.equal(r.hit, 1);
  assert.equal(herald.hp, 50);
  assert.equal(w.heraldAura(allyFoe), 1, 'susturulan sancaktar aura vermemeli');
  assert.equal(w.canNightAmbush().ok, false, 'aynı gece ikinci kez yapılamaz');
});
