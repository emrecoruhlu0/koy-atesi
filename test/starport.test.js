import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { STARPORT } from '../public/src/sim/starport.js';

function makeStarport(w, pw = 1) {
  w.res.iron = 100; w.res.mana = 150; w.res.gold = 300;
  const b = { id: w.nextId++, type: 'starport', x: 26, y: 26, w: 3, h: 3, hp: 500, maxHp: 500, built: true, lv: 1, pw };
  w.buildings.push(b);
  w.byId.set(b.id, b);
  return b;
}

test('Yıldız Limanı 3 sonda fırlatır, sisi dağıtır, Yıldız Çağını açar ve kayıt uyumludur', () => {
  const w = new World(45);
  const sp = makeStarport(w, 0);
  // Elektriksiz fırlatma yapılamaz
  assert.equal(w.canLaunchProbe(sp, 'survey').ok, false);
  sp.pw = 1;
  assert.equal(w.canLaunchProbe(sp, 'survey').ok, true);

  // 1) Yörünge Haritalama: tüm sisi temizler
  w.fog[0] = 1; w.fogLeft = 10;
  assert.equal(w.launchProbe(sp, 'survey').ok, true);
  assert.equal(w.fogLeft, 0);
  assert.equal(w.starport.probes, 1);
  // Bekleme süresinde fırlatma engellenir
  assert.equal(w.canLaunchProbe(sp, 'beacon').ok, false);

  // 2) Gökyüzü Feneri
  w.day += STARPORT.cooldown;
  const g0 = w.res.gold;
  assert.equal(w.launchProbe(sp, 'beacon').ok, true);
  assert.equal(w.res.gold, g0 - STARPORT.probeCost.gold + 35);
  assert.equal(w.starport.probes, 2);

  // 3) Stratosfer Işını -> 3. sonda Yıldız Çağını açar
  w.day += STARPORT.cooldown;
  const core = w.cores.find((c) => c.hp > 0);
  const hp0 = core ? core.hp : 0;
  assert.equal(w.launchProbe(sp, 'solar').ok, true);
  if (core) assert.ok(core.hp < hp0, 'Stratosfer Işını karanlık çekirdeğe vurmalı');
  assert.equal(w.hasStarAge(), true);
  assert.equal(w.starportLoreFx(), STARPORT.starAgeLoreFx);
  assert.equal(w.starportTowerFx(), STARPORT.starAgeTowerFx);

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.hasStarAge(), true);
  assert.equal(w2.starport.probes, 3);
});
