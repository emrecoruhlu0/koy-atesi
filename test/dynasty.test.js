import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { TOOLS } from '../public/src/sim/data.js';

test('yadigâr aletler: üst basamağa geçince silinmez ve üç kuşağa kadar güçlenir', () => {
  const w = new World(4, 'normal', 'valley', null, 64);
  for (const t of TOOLS.axe.tech) if (t) w.learn(t);
  const master = w.adults[0], pupil = w.adults[1], grandPupil = w.adults[2];
  master.skill.wood = 999; pupil.skill.wood = 999; grandPupil.skill.wood = 50;
  master.kit = { axe: 1 };
  master.hp = 0;
  w.passTools(master);
  assert.equal(pupil.heir?.k, 'axe');
  assert.equal(pupil.heir?.gen, 1);

  w.handTool(pupil, 'axe', 2);
  assert.equal(pupil.heir?.k, 'axe', 'üst alet alınca yadigâr korunmalı');
  assert.equal(pupil.heir?.gen, 1);

  const fxGen1 = w.heirFx(pupil, 'axe');
  pupil.hp = 0; // usta çırak ölür, yadigâr 2. kuşağa devreder
  w.passTools(pupil);
  assert.equal(grandPupil.heir?.gen, 2);
  assert.ok(w.heirFx(grandPupil, 'axe') > fxGen1);
});

test('köy kahramanları ve köklü boylar: cesaret aurası, anıt mirası ve boy bonusu işler', () => {
  const w = new World(10, 'normal', 'valley', null, 64);
  w.addBuilding('monument', 28, 28, true);
  const hero = w.adults[0], ally = w.adults[1];
  hero.guard = ally.guard = 1;
  ally.x = hero.x + 1; ally.y = hero.y;

  const baseFury = w.furyOf(ally);
  assert.equal(w.crownHero(hero, 'warden'), true);
  assert.equal(hero.hero.title, 'Bekçi Deviren');
  assert.ok(w.furyOf(ally) > baseFury, 'kahraman yakındaki bekçiye cesaret vermeli');

  for (let k = 0; k < 3; k++) {
    const m = w.addVillager();
    m.clan = hero.clan;
    m.skill.craft = 600;
  }
  w.dynastyDawn();
  const dyn = w.dynastyOf(hero.clan);
  assert.ok(dyn, 'kalabalık ve ustalı aile boy olmalı');

  const prideBefore = w.pride();
  w.bury(hero, 'saldırı');
  assert.equal(w.fallenHeroes.length, 1);
  assert.ok(w.pride() > prideBefore, 'şehit kahraman anıt moralini artırmalı');

  const loaded = World.load(w.save());
  assert.equal(loaded.fallenHeroes.length, 1);
  assert.equal(loaded.dynasties.length, w.dynasties.length);
});
