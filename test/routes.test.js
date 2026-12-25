// Ulaşım hatları: duraklar, araçlar, uzak depolar, yolcular, komşu takası.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, STONE, ROUTE, VEHICLES, SIZES, ALLIES, setSize } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x, wrap = (name, f) => test(name, () => { try { f(); } finally { setSize(64); } });
const flat = (n = 128) => { const w = new World(3, 'normal', 'valley', null, n); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'ford', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k]?.fill(0); w.fogLeft = 0; for (const k of ['sights', 'places', 'ruins', 'enemies', 'lodes', 'cores']) w[k] = []; w.markLairs(); for (const k in w.res) w.res[k] = 150; w.reindex(); w.tech.done.push('carts', 'rails', 'electric'); return w; };
const stop = (w, x, y) => { const b = w.addBuilding('stop', x, y, true); w.reindex(); return b; };
const lines = (w, s, until) => { for (let t = 0; t < s; t += DT) { w.clock += DT; w.updateLines(DT); if (until?.()) return true; } return !until; };

wrap('uzak depodan hatsız yarısı, hatla tamamı köye ulaşır', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 4, C + 6), b = stop(w, C + 44, C + 6); assert.ok(!w.isFar(a) && w.isFar(b)); w.res.wood = 0; w.deliver(b, 'wood', 10); assert.equal(w.res.wood, 5); w.deliver(a, 'wood', 10); assert.equal(w.res.wood, 15);
  w.res.wood = 150; const r = w.addLine(b, a.id, 'cart'); assert.ok(r.ok, r.reason); assert.equal(w.hopsOf(b), 1); w.res.wood = 0; w.deliver(b, 'wood', 30); assert.equal(w.res.wood, 0); assert.equal(w.held(b), 30);
  assert.ok(lines(w, 90, () => w.res.wood >= 30), 'araç malı getirdi'); assert.equal(w.held(b), 0); assert.equal(r.line.moved, 30);
});
wrap('küçük haritada uzak depo kuralı yoktur', () => { const w = flat(64); assert.equal(w.far, false); assert.equal(w.isFar({ x: 1, y: 1, w: 1, h: 1 }), false); });
wrap('ray döşenir, ağaçları keser, üstüne bina kurulmaz; katar kömür yakar', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 4, C + 6), b = stop(w, C + 34, C + 6); for (let y = 0; y < N; y++) { w.terrain[at(C + 20, y)] = FOREST; w.amount[at(C + 20, y)] = 10; } const before = w.res.coal, r = w.addLine(b, a.id, 'steam'); assert.ok(r.ok, r.reason);
  assert.equal(w.running(r.line), false); assert.ok(lines(w, 60, () => r.line.laid >= r.line.path.length)); const cut = r.line.path.find((i) => i % N === C + 20); assert.equal(w.terrain[cut], GRASS);
  const i = r.line.path[10]; assert.match(w.canPlace('house', i % N, (i / N) | 0).reason, /ray/); b.hold = { stone: 50 }; w.res.stone = 0; assert.ok(lines(w, 60, () => w.res.stone >= 50)); assert.ok(w.res.coal < before);
});
wrap('tramvay enerjisiz durur, durağa hat bağlanınca yürür', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 6, C + 8), b = stop(w, C + 36, C + 8), r = w.addLine(b, a.id, 'tram'); assert.ok(r.ok); r.line.laid = r.line.path.length; b.hold = { wood: 20 }; assert.match(w.lineState(r.line), /Elektrik yok/);
  w.addBuilding('boiler', C + 9, C + 11, true); w.addBuilding('pole', C + 8, C + 10, true); w.reindex(); w.res.coal = 100; for (let t = 0; t < 3; t += DT) { w.clock += DT; w.runMachines?.(DT); w.updateMachines?.(DT); }
  assert.equal(w.feeder(r.line), a); assert.equal(w.tramNeed(a), VEHICLES.tram.power); assert.equal(w.tramNeed(b), 0);
});
wrap('uzun yolda köylü araca biner, varınca iner; araç yürümekten çabuktur', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 4, C + 6), b = stop(w, C + 50, C + 6), r = w.addLine(a, b.id, 'steam'); r.line.laid = r.line.path.length; const v = w.villagers[0], goal = { x: C + 54, y: C + 6, w: 1, h: 1 }; v.x = C + 3.5; v.y = C + 7.5; v.path = null; let rode = 0, done = 0;
  for (let t = 0; t < 40; t += DT) { w.clock += DT; if (v.ride || v.board) { if (v.ride) rode++; w.travel(v, DT); } else if (w.goTo(v, goal, DT) === 'there') { done = t; break; } w.updateLines(DT); } assert.ok(rode > 20, 'bindi'); assert.ok(done > 0 && done < 20, `${done}`); assert.equal(v.inside, 0);
});
wrap('durak yıkılınca hat kapanır, yolcu iner; kayıt hatları ve raylar korur', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 4, C + 6), b = stop(w, C + 40, C + 6), r = w.addLine(a, b.id, 'steam'); r.line.laid = 9.5; const q = World.load(w.save()); assert.equal(q.lines.length, 1); assert.deepEqual([...q.rails], [...w.rails]); assert.equal(q.far, true); assert.deepEqual([...q.terrain], [...w.terrain]);
  r.line.laid = r.line.path.length; const v = w.villagers[0]; v.ride = r.line.id; v.stop = v.inside = b.id; w.removeBuilding(b); assert.equal(w.lines.length, 0); assert.equal(v.inside, 0); assert.equal(v.ride, 0); assert.ok(!w.rails.some(Boolean));
});
wrap('düşman aracı vurur, araç onarılıp döner', () => {
  const w = flat(), C = N / 2, a = stop(w, C + 4, C + 6), b = stop(w, C + 40, C + 6), l = w.addLine(b, a.id, 'cart').line; b.hold = { wood: 20 }; lines(w, 6); const c = w.carAt(l); w.enemies = [{ id: 99, x: c.x, y: c.y, hp: 50 }]; assert.ok(lines(w, 30, () => { const k = w.carAt(l); if (w.enemies[0]) { w.enemies[0].x = k.x; w.enemies[0].y = k.y; } return l.hurt > 0; })); assert.equal(w.carFull(l), 0); w.enemies = []; lines(w, ROUTE.fix + 2); assert.equal(l.hurt, 0);
});
wrap('dost komşuya hat: günde bir takas', () => {
  const w = new World(5, 'normal', 'valley', null, SIZES.vast.n); w.tech.done.push('carts'); w.enemies = []; for (const k in w.res) w.res[k] = 150; const C = N / 2, q = w.camps.find((c) => !c.lost), s = w.nearestOpen(C, C + 6), a = stop(w, s % N, (s / N) | 0), ally = w.allies.find((x) => x.id === q.id);
  ally.bond = 0; assert.match(w.canLink(a, `camp:${q.id}`).reason, /Dostluk/); ally.bond = 40; const r = w.addLine(a, `camp:${q.id}`, 'cart'); assert.ok(r.ok, r.reason); const d = ALLIES[q.id], had = w.res[d.gives]; w.phase = 'day'; assert.ok(lines(w, 200, () => w.res[d.gives] > had)); assert.equal(ally.bond, 40 + ROUTE.warm); assert.equal(r.line.traded, w.day);
});
test('kıta haritası kurulur, kaydı tarayıcıya sığar', () => { try { const w = new World(9, 'normal', 'highland', null, SIZES.realm.n); assert.equal(w.cores.length, SIZES.realm.cores); assert.ok(w.lodes.some((l) => /^Zengin/.test(l.name))); const s = w.save(); assert.ok((typeof s === 'string' ? s : JSON.stringify(s)).length < 1.5e6); } finally { setSize(64); } });
test('eski kayıtta kare dizileri liste olarak okunur', () => { const w = new World(4), raw = w.save(), o = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(JSON.stringify(raw)); delete o.packed; delete o.lines; delete o.far; for (const k of ['terrain', 'amount', 'corrupt', 'road', 'hill', 'reed', 'fog', 'bloom', 'favor', 'tread']) o[k] = Array.from(w[k]); const q = World.load(typeof raw === 'string' ? JSON.stringify(o) : o); assert.deepEqual([...q.terrain], [...w.terrain]); assert.equal(q.far, false); assert.deepEqual(q.lines, []); assert.ok(STONE > FOREST); });
