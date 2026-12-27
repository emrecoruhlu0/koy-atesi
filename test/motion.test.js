import test from 'node:test';
import assert from 'node:assert/strict';
import { Gait, STRIDE, strokeOf, workPose, fallAt, furrowAt, BEAT } from '../public/src/motion.js';
import { World } from '../public/src/sim/world.js';
import { FOREST, GRASS } from '../public/src/sim/data.js';

test('adım yoldan okunur: iki kat hızlı oyunda aynı yol aynı adım', () => {
  const walk = (n) => { const g = new Gait(), v = { id: 4, x: 5, y: 5 }; let steps = 0, last = 0; g.of(v, 1 / 60); for (let k = 0; k < 420 / n; k++) { v.x += 0.0125 * n; const o = g.of(v, 1 / 60); if (o.step !== last) { steps++; last = o.step; } } return steps; };
  const once = walk(1), twice = walk(2); assert.ok(Math.abs(once - (0.0125 * 420 * 16) / STRIDE.walk * 4) <= 2, String(once)); assert.ok(Math.abs(twice - once) <= 2, `${once} ${twice}`);
});
test('duran köylü adım atmaz, yukarı giden arkasını döner, ışınlanan savrulmaz', () => {
  const g = new Gait(), v = { id: 1, x: 5, y: 5 }; g.of(v, 0.016); for (let k = 0; k < 30; k++) { v.y -= 0.05; g.of(v, 0.016); } assert.equal(g.who.get(1).out.view, 'k');
  for (let k = 0; k < 30; k++) { v.y += 0.05; g.of(v, 0.016); } assert.equal(g.who.get(1).out.view, 'f'); for (let k = 0; k < 30; k++) { v.x += 0.05; g.of(v, 0.016); } assert.equal(g.who.get(1).out.view, 's');
  for (let k = 0; k < 20; k++) g.of(v, 0.016); assert.deepEqual([g.who.get(1).out.step, g.who.get(1).out.moving], [0, false]); v.x += 20; assert.equal(g.of(v, 0.016).moving, false);
});
test('balta sesle aynı anda iner, en uzun an kaldırmadır', () => {
  assert.equal(strokeOf(0).pose, 'b'); assert.ok(strokeOf(BEAT * 3 + 0.01).bite); const n = { a: 0, b: 0, c: 0 }; for (let t = 0; t < BEAT; t += 0.01) n[strokeOf(t).pose]++; assert.ok(n.a > n.b && n.b > n.c);
  assert.equal(workPose({ id: 1, job: { kind: 'wood', t: 0.6 } }, 'wood').pose, 'a'); assert.ok(['a', 'b'].includes(workPose({ id: 1, toil: 3, job: { kind: 'lore' } }, 'lore').pose));
});
test('ağaç yavaş başlar, hızlanır, yere yatar ve kaybolur; saban karığı bitirir', () => {
  assert.ok(fallAt(0.3).turn < 0.15); assert.ok(fallAt(0.75).turn > 1.3); assert.equal(fallAt(0.5).fade, 1); assert.ok(fallAt(0.999).fade < 0.05);
  assert.equal(furrowAt(0).at, 0); assert.ok(furrowAt(0.12).strain); assert.equal(furrowAt(0.9).at, 1); for (let k = 0.16; k < 0.77; k += 0.05) assert.ok(furrowAt(k + 0.01).at > furrowAt(k).at);
});
test('son odunu alınan kare devrilme haberi verir', () => {
  const w = new World(3), seen = []; w.priority = Object.fromEntries(Object.keys(w.priority).map((k) => [k, k === 'wood' ? 5 : 0])); w.amount.forEach((n, i) => { if (w.terrain[i] === FOREST) w.amount[i] = 4; });
  for (let k = 0; k < 1200 && !seen.length; k++) { w.step(0.05); seen.push(...w.fx.splice(0).filter((e) => e.type === 'timber')); } assert.ok(seen.length); assert.equal(w.terrain[seen[0].tile], GRASS); assert.ok(Number.isFinite(seen[0].by));
});
