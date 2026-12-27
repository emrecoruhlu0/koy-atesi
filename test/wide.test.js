// Çok büyük haritalar: köyün çevresi açık, çekirdekler ulaşılır, düşman geceden sabaha varır, kayıt sığar, bölgeler doğru düzeltilir.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { SIZES, MAPS, GRASS, FOREST, STONE, TIME, setSize } from '../public/src/sim/data.js';

after(() => setSize(64));
const openness = (w, n, r) => { let a = 0, k = 0; for (let y = n / 2 - r; y < n / 2 + r; y++) for (let x = n / 2 - r; x < n / 2 + r; x++) if (Math.hypot(x - n / 2, y - n / 2) < r) { k++; a += w.terrain[y * n + x] === GRASS; } return a / k; };

test('geniş haritada köyün çevresi açıktır, orman ve taş yakındadır, bütün çekirdeklere yol vardır', () => {
  for (const s of [SIZES.realm, SIZES.land, SIZES.world]) for (const map of Object.keys(MAPS)) {
    const w = new World(5, 'normal', map, null, s.n), n = s.n, tag = `${map} ${n}`;
    assert.equal(w.cores.length, s.cores, tag); assert.ok(w.cores.every((c) => w.canReach(w.villagers[0], { ...c, w: 1, h: 1 })), `${tag}: çekirdeğe yol yok`);
    assert.ok(openness(w, n, 40) > 0.55 && openness(w, n, 80) > 0.55, `${tag}: dar ${openness(w, n, 40)} ${openness(w, n, 80)}`);
    let wood = 0, rock = 0; w.eachTile(n / 2, n / 2, 30, (i) => { wood += w.terrain[i] === FOREST; rock += w.terrain[i] === STONE; }); assert.ok(wood > 30 && rock > 10, `${tag}: orman ${wood}, taş ${rock}`);
  }
});

test('en büyük haritanın kaydı tarayıcıya sığar ve aynı dünyayı geri verir', () => {
  const w = new World(9, 'normal', 'highland', null, SIZES.world.n), text = w.save(); assert.ok(text.length < 1.5e6, `${text.length}`);
  const b = World.load(text); for (let i = 0; i < 40; i++) { w.step(); b.step(); } assert.equal(b.save(), w.save());
});

test('en büyük haritada en yavaş düşman her çekirdekten gece bitmeden köye varır', () => {
  const n = SIZES.world.n, w = new World(5, 'normal', 'valley', null, n); w.startDusk(); w.startNight(); w.clock = TIME.day + TIME.dusk; w.spawnQueue = []; w.center.hp = 1e9; for (const v of w.villagers) v.hp = 1e9;
  const list = w.cores.map((c) => ({ c, e: w.spawnEnemy('brute', c), near: Infinity }));
  for (let t = 0; t < TIME.night * 0.97 && !w.over; t += DT) { w.step(); for (const q of list) q.near = Math.min(q.near, Math.hypot(q.e.x - n / 2, q.e.y - n / 2)); }
  for (const q of list) assert.ok(q.near < 22, `çekirdek ${q.c.x},${q.c.y}: ${q.near}`);
});

test('geniş haritada düzeltilen bölgeler baştan hesaplananla aynıdır', () => {
  const n = 192, w = new World(4, 'normal', 'valley', null, n); w.getRegions(); let patched = 0;
  const same = () => { const g = w.getRegions(), A = new Map(), B = new Map(); w.lastRegions = null; w.regions = null; const f = w.getRegions(); for (let i = 0; i < n * n; i++) { const a = g.label[i], b = f.label[i]; assert.equal(!a, !b); if (!a) continue; assert.equal(A.get(a) ?? b, b); assert.equal(B.get(b) ?? a, a); A.set(a, b); B.set(b, a); } for (const [a, b] of A) assert.equal(g.size[a], f.size[b]); };
  const patch = w.patchRegions; w.patchRegions = function (o) { const g = patch.call(this, o); if (g) patched++; return g; };
  const c = n / 2, box = [[8, 8], [9, 8], [10, 8], [8, 9], [10, 9], [8, 10], [9, 10], [10, 10]].map(([x, y]) => (c + y) * n + c + x);
  w.eachTile(c + 9, c + 9, 4, (i) => { if (w.terrain[i] !== GRASS) w.terrain[i] = GRASS; }); w.regions = null; same();
  for (const i of box) { w.terrain[i] = STONE; w.regions = null; same(); } // halka kapanınca içi ayrı bölge olur
  assert.notEqual(w.getRegions().label[(c + 9) * n + c + 9], w.getRegions().label[(c + 9) * n + c + 12]);
  for (const i of box) { w.terrain[i] = GRASS; w.regions = null; same(); }
  assert.ok(patched >= 10, `${patched}`);
});
