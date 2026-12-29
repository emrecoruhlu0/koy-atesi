import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER } from '../public/src/sim/data.js';
import { BARGE } from '../public/src/sim/barges.js';

const at = (x, y) => y * N + x;
const withRiver = (seed = 3) => {
  const w = new World(seed, 'normal', 'valley');
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.fog.fill(0);
  w.corrupt.fill(0);
  w.enemies = [];
  // Garanti düz nehir yatağı (y = 14, x = 8..46)
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  const path = [];
  for (let x = 8; x <= 46; x++) path.push(at(x, 14));
  w.river = { path, fords: [20] };
  for (const i of path) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) w.terrain[i + dy * N + dx] = WATER;
  w.traceRiver();
  w.mapWater();
  w.reindex();
  return w;
};

test('Nehir İskelesinden sal akıntıyla hızla iner ve yük + altın teslim eder', () => {
  const w = withRiver();
  const p1 = w.addBuilding('riverport', 10, 12, true); // yukarı akış (k=2)
  const p2 = w.addBuilding('riverport', 40, 12, true); // aşağı akış (k=32)
  w.setBargeCargo(p1, 'wood');
  const woodBefore = w.res.wood, goldBefore = w.res.gold;
  const r = w.launchBarge(p1);
  assert.equal(r.ok, true);
  assert.equal(r.barge.dir, 1, 'yukarıdan aşağıya akıntı yönünde gider');
  const downSpd = w.bargeSpeed(r.barge);

  for (let i = 0; i < 400 && w.barges.length; i++) w.updateBarges(0.1);
  assert.equal(w.barges.length, 0);
  assert.ok(w.res.wood > woodBefore + BARGE.cargoBase, 'akıntı yönü +%20 yük bonusu verir');
  assert.equal(w.res.gold, goldBefore + BARGE.goldBonus);

  // Akıntıya karşı çıkan mavna daha yavaştır (buharsız)
  const up = w.launchBarge(p2);
  assert.equal(up.ok, true);
  assert.equal(up.barge.dir, -1);
  assert.ok(w.bargeSpeed(up.barge) < downSpd, 'akıntıya karşı gidiş akıntı yönünden yavaştır');
});

test('Yukarıdaki kapalı baraj aşağıdaki mavnayı karaya oturtur; kapağı açınca ilerler', () => {
  const w = withRiver();
  const dam = w.addBuilding('dam', 12, 14, true);
  dam.open = false; dam.level = 30;
  const pDown = w.addBuilding('riverport', 36, 12, true);
  assert.equal(w.damStarvesAt(w.bankOf(pDown)), true);
  assert.equal(w.canLaunchBarge(pDown).ok, false, 'kapalı baraj aşağı akışı kestiği için sefer başlamaz');

  dam.open = true;
  assert.equal(w.damStarvesAt(w.bankOf(pDown)), false);
  assert.equal(w.canLaunchBarge(pDown).ok, true, 'baraj açılınca mavna çıkabilir');
});

test('Kışın donmuş nehirde buz kızağı çalışır; buz kırılırsa sefer durur ve kayıt korunur', () => {
  const w = withRiver();
  const p1 = w.addBuilding('riverport', 10, 12, true);
  const p2 = w.addBuilding('riverport', 36, 12, true);
  assert.ok(p2);
  w.day = 14; // kışın 2. günü -> nehir donar
  w.mapIce();
  assert.equal(w.frozen, true);
  const r = w.launchBarge(p1);
  assert.equal(r.ok, true);
  assert.equal(r.barge.sled, true, 'donmuş nehirde buz kızağı olarak çıkar');
  assert.equal(w.bargeSpeed(r.barge), BARGE.sledSpeed);

  const loaded = World.load(w.save());
  assert.equal(loaded.barges.length, 1);

  w.setIceBreak(true);
  assert.equal(w.bargeSpeed(r.barge), 0, 'buz kırılınca kızak durur');
  assert.equal(r.barge.grounded, true);
});
