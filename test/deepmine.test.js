import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { MINE } from '../public/src/sim/data.js';

function pit(type = 'ore') {
  const w = new World(5), c = w.center; w.sights = []; w.lodes = [{ type, x: c.x + 8, y: c.y, left: 2, name: 'Yatak' }];
  return { w, q: w.lodes[0], b: { x: c.x + 9, y: c.y, w: 2, h: 2 } };
}
test('Derin Ocak yokken tükenen yatak hiç vermez', () => { const { w, b } = pit(); assert.equal(w.digLode({}, b, 3), 2); assert.equal(w.lodeOf(b), null); assert.equal(w.digLode({}, b, 3), 0); });
test('Derin Ocak varken tükenen yatak az ama sürekli verir', () => {
  const { w, q, b } = pit(); w.tech.done.push('deepmine'); assert.equal(w.digLode({}, b, 3), 2); assert.ok(w.lodeOf(b).deep);
  for (let i = 0; i < 50; i++) assert.equal(w.digLode({}, b, 3), Math.round(3 * MINE.deep)); assert.equal(q.left, 0);
});
test('mücevher yatağı Derin Ocakla da biter; dolu yatak önce kazılır', () => {
  const g = pit('gem'); g.w.tech.done.push('deepmine'); g.w.digLode({}, g.b, 9); assert.equal(g.w.lodeOf(g.b), null);
  const { w, q, b } = pit(); w.tech.done.push('deepmine'); q.left = 0; w.lodes.push({ type: 'coal', x: q.x, y: q.y + 1, left: 9, name: 'Kömür' }); assert.equal(w.lodeOf(b).type, 'coal');
});
