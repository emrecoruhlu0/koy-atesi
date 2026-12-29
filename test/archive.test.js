import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SKILL } from '../public/src/sim/data.js';

function placeArchive(w) {
  w.age = 2;
  w.res.block = 100; w.res.plank = 100; w.res.gold = 120; w.res.mana = 60;
  let b = null;
  for (let y = 20; y < 44 && !b; y++) for (let x = 20; x < 44 && !b; x++) {
    const r = w.place('archive', x, y);
    if (r.ok) b = r.building;
  }
  assert.ok(b, 'Arşiv Kulesi kurulabilmeli');
  w.finish(b);
  return b;
}

test('Arşiv Kulesi: usta hatıratını tomar olarak saklar, fermanlar ve derleme çalışır', () => {
  const w = new World(79, 'normal', 'valley');
  assert.equal(w.canCompileScroll().ok, false);
  placeArchive(w);

  assert.ok(w.archiveLoreFx() > 1.14, 'Bilim Fermanı araştırmayı hızlandırmalı');
  assert.equal(w.compileScroll().ok, true);
  assert.equal(w.archive.scrolls, 1);
  assert.equal(w.canCompileScroll().ok, false, '4 gün bekleme süresi olmalı');

  const elder = w.villagers[0];
  elder.skill.wood = SKILL.xp[2] + 5;
  w.bury(elder, 'yaşlılık');
  assert.equal(w.archive.scrolls, 2, 'ölen ustanın hatıratı yeni tomar yazmalı');

  assert.equal(w.setArchiveEdict('apprentice').ok, true);
  assert.ok(w.archiveTrainFx() > 1.3, 'Çıraklık Fermanı + 2 tomar ustalaşmayı büyütmeli');

  assert.equal(w.setArchiveEdict('chronicle').ok, true);
  w.alchemy.dread = 10;
  const mood0 = w.morale;
  w.archiveDawn();
  assert.equal(w.morale, Math.min(100, mood0 + 2));
  assert.equal(w.alchemy.dread, 7);

  const w2 = World.load(w.save());
  assert.equal(w2.archiveEdict(), 'chronicle');
  assert.equal(w2.archive.scrolls, 2);
});
