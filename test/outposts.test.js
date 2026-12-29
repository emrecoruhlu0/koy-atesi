import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { OUTPOST } from '../public/src/sim/outposts.js';

const at = (x, y) => y * N + x;
const flat = (seed = 17) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.wolves = [];
  w.reindex();
  return w;
};

test('Uç Ocağı uzak bölgede barınak, ışık ve rol bonusu sağlar', () => {
  const w = flat();
  const baseHousing = w.housing;
  const op = w.addBuilding('outpost', 8, 8, true);
  w.reindex();
  assert.equal(w.housing, baseHousing + 8, 'Uç Ocağı 8 barınak ekler');
  assert.equal(w.lit[at(op.x + 1, op.y + 1)], 1, 'Uç Ocağının kendi ateşi etrafını aydınlatır');

  const mine = w.addBuilding('mine', 12, 8, true);
  w.setOutpostRole(op, 'mine');
  assert.equal(w.outpostWorkFx(mine), OUTPOST.workBonus);
  w.setOutpostRole(op, 'fort');
  assert.equal(w.outpostWorkFx(mine), 1);
  assert.equal(w.outpostWarFx(12, 8), OUTPOST.fortBonus);
});

test('Uzak Uç Ocağına bırakılan mal kayıpsız yerel ambarda birikir ve kervanla ana köye ulaşır', () => {
  const w = flat();
  w.far = true;
  const op = w.addBuilding('outpost', 6, 6, true);
  w.setOutpostRole(op, 'mine');
  const oreBefore = w.res.ore;
  w.deliver(op, 'ore', 20);
  assert.equal(w.outpostStockSum(op), 20, 'Uç Ocağı yükü %50 kayıp olmadan yerel ambarda toplar');
  assert.equal(w.res.ore, oreBefore);

  const sent = w.sendConvoy(op);
  assert.equal(sent.ok, true);
  assert.equal(w.outpostStockSum(op), 0);
  assert.equal(w.convoys.length, 1);

  for (let i = 0; i < 400 && w.convoys.length; i++) w.updateConvoys(0.1);
  assert.equal(w.convoys.length, 0);
  assert.ok(w.res.ore >= oreBefore + 20, 'Kervan yükü uzmanlık bonusuyla ana köye teslim eder');
});

test('Korumasız kervan pusuda yük kaybeder; eşlikli kervan pusuyu püskürtür', () => {
  const w = flat();
  const op = w.addBuilding('outpost', 6, 6, true);
  op.stock = { wood: 40 };
  w.corrupt.fill(1);
  w.phase = 'night';
  w.enemies.push({ id: 999, type: 'crawler', x: 7, y: 7, hp: 50, maxHp: 50 });

  // Korumasız
  w.sendConvoy(op);
  const cv1 = w.convoys[0];
  for (let t = 0; t < 15 && !cv1.ambushed; t++) { w.clock += 1; w.updateConvoys(0.5); }
  assert.equal(cv1.ambushed, true);
  assert.ok(cv1.load.wood < 40, 'korumasız kervan yük kaybeder');

  // Eşlikli
  w.convoys = [];
  op.stock = { wood: 40 };
  w.toggleOutpostEscort(op);
  const goldBefore = w.res.gold;
  w.sendConvoy(op);
  const cv2 = w.convoys[0];
  assert.equal(cv2.escorted, true);
  for (let t = 0; t < 15 && !cv2.ambushed; t++) { w.clock += 1; w.updateConvoys(0.5); }
  assert.equal(cv2.ambushed, true);
  assert.equal(cv2.load.wood, 40, 'eşlikli kervan yük kaybetmez');
  assert.ok(w.res.gold > goldBefore - OUTPOST.escortGold, 'püskürtülen pusu altın ganimeti verir');
});

test('Uç Ocağı yıkılınca ana oyun bitmez ama yerel stok yiter; kervanlar kayıtta kalır', () => {
  const w = flat();
  const op = w.addBuilding('outpost', 8, 8, true);
  op.stock = { iron: 15 };
  w.sendConvoy(op);
  const loaded = World.load(w.save());
  assert.equal(loaded.convoys.length, 1);

  op.stock = { iron: 18 };
  w.hurtBuilding(op, 9999);
  assert.equal(w.over, null, 'Uç Ocağı yıkılınca ana köy yaşamaya devam eder');
  assert.ok(w.log.some((q) => q.text.includes('karanlığa karıştı')));
});
