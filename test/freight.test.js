// Dışarı giden yük: araç uzak şantiyenin malını köyden toptan götürür.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { N, GRASS, FREIGHT, setSize } from '../public/src/sim/data.js';

const wrap = (name, f) => test(name, () => { try { f(); } finally { setSize(64); } });
/** 128'lik düz harita: köy durağı, 44 kare ötede uzak durak, aralarında döşenmiş hat. */
const flat = (kind = 'steam') => {
  const w = new World(3, 'normal', 'valley', null, 128); while (w.adults.length < 14) w.addVillager(); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'ford', 'reed', 'fog', 'corrupt', 'bloom', 'amount']) w[k].fill(0); w.fogLeft = 0; for (const k of ['sights', 'places', 'ruins', 'enemies', 'lodes', 'cores', 'wild']) w[k] = []; w.markLairs(); w.mapWater();
  for (const k in w.priority) w.priority[k] = 0; for (const k of ['carts', 'rails']) w.tech.done.push(k); const c = w.center, add = (t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };
  const a = add('stop', c.x + 6, c.y + 6), b = add('stop', c.x + 50, c.y + 6); for (const k in w.res) w.res[k] = 400; const r = w.addLine(a, b.id, kind); assert.ok(r.ok, r.reason); r.line.laid = r.line.path.length; w.tally(); return { w, a, b, l: r.line, add };
};
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) { w.step(); w.enemies = []; } return ok(); };
const all = (w, k) => w.racks.reduce((s, b) => s + (b.shelf?.[k] ?? 0), 0) + w.lines.reduce((s, l) => s + (l.out?.[k] ?? 0), 0), due = (w, k) => w.res[k] + w.buildings.reduce((s, b) => s + (b.lack?.[k] ?? 0), 0);

wrap('araç uzak şantiyenin malını toptan götürür, hesap tutar, bina biter', () => {
  const { w, b, l } = flat(), s = w.place('house', w.center.x + 54, w.center.y + 6).building; assert.ok(s.lack.wood > 0); w.tally(); const wood = due(w, 'wood');
  assert.ok(until(w, 40, () => l.out), 'yüklendi'); w.tally(); assert.ok(Math.abs(all(w, 'wood') - wood) < 0.05, `${all(w, 'wood')} ${wood}`); assert.ok(w.coming(s, 'wood') > 0);
  assert.ok(until(w, 40, () => b.shelf?.wood > 0), 'indi'); assert.ok(l.sent >= FREIGHT.least); w.tally(); assert.ok(Math.abs(all(w, 'wood') - wood) < 0.05); assert.equal(w.sourceFor(s.x, s.y, 'wood', 5), b);
  w.priority.build = 3; assert.ok(until(w, 200, () => s.built)); assert.ok(w.res.wood >= 0);
});
wrap('köydeki şantiye için araç çalışmaz; köylü yükü üstlendiyse yeniden gönderilmez', () => {
  const { w, b } = flat(), s = w.place('house', w.center.x - 8, w.center.y).building; assert.equal(w.freightPlan().size, 0); w.unbuild?.(s); const q = w.place('house', w.center.x + 54, w.center.y + 6).building; const n = w.wantVia(b).wood; assert.ok(n > 0);
  w.villagers[0].job = { kind: 'build', id: q.id, res: 'wood', drop: [[q.id, n]] }; assert.equal(w.wantVia(b).wood, undefined);
});
wrap('uzak durakta bekleyen mal yakındaki şantiyeye kalır', () => {
  const { w, b } = flat(); w.res.wood = 100; b.hold = { wood: 60 }; const s = w.place('house', w.center.x + 54, w.center.y + 6).building, need = s.lack.wood; w.tally(); const was = w.res.wood; w.useHold(); assert.ok(b.shelf.wood >= Math.floor(need)); assert.equal(w.res.wood - was, b.shelf.wood); assert.ok(b.hold.wood < 60);
  const shelf = b.shelf.wood; w.tally(); assert.ok(Math.abs(b.shelf.wood - shelf) < 0.02, 'raf hesabı bozulmaz');
});
wrap('durak depolardan uzaksa malı ambarcı yığar; vurulan araçtaki mal kaybolur, kayıt korunur', () => {
  let { w, a, l, add } = flat(); w.removeBuilding?.(a); w.lines = []; const c = w.center, far = add('stop', c.x + 12, c.y + 16), b = w.buildings.find((q) => q.type === 'stop' && w.isFar(q)), r = w.addLine(far, b.id, 'steam'); assert.ok(r.ok, r.reason); l = r.line; l.laid = l.path.length; add('storage', c.x - 8, c.y);
  w.priority.store = 3; w.store.count = { day: 1, at: 0, res: {}, by: '' }; w.place('house', c.x + 54, c.y + 6); w.place('house', c.x + 54, c.y + 10); assert.ok(until(w, 60, () => w.villagers.some((v) => v.job?.why === 'freight' && v.carry)), 'ambarcı taşıyor'); assert.ok(until(w, 90, () => l.out), 'araç aldı');
  w = World.load(w.save()); l = w.lines[0]; const k = Object.keys(l.out)[0], n = l.out[k], had = w.res[k]; w.loseOut(l); assert.equal(l.out, undefined); assert.ok(Math.abs(w.res[k] - Math.max(0, had - n)) < 0.01);
});
