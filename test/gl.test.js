import test from 'node:test';
import assert from 'node:assert/strict';
import { parseColor, dashes, ribbon } from '../public/src/gl_shapes.js';

const near = (a, b, d = 1e-6) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < d, `${a} ≠ ${b}`));
const area = (q) => { let s = 0; for (let i = 0; i < 8; i += 2) s += q[i] * q[(i + 3) % 8] - q[(i + 2) % 8] * q[i + 1]; return Math.abs(s) / 2; };

test('gl: renkler çözülür', () => {
  assert.deepEqual(parseColor('#fff'), [255, 255, 255, 1]); assert.deepEqual(parseColor('#102030'), [16, 32, 48, 1]);
  near(parseColor('#0004'), [0, 0, 0, 68 / 255]); near(parseColor('#17130fa0'), [23, 19, 15, 160 / 255]); near(parseColor('rgba(14,20,58,0.7)'), [14, 20, 58, 0.7]);
});
test('gl: kesikli çizgi doğru uzunlukta bölünür, kayma negatif olabilir', () => {
  assert.deepEqual(dashes([0, 0, 10, 0], [3, 2]), [[0, 0, 3, 0], [5, 0, 8, 0]]);
  assert.deepEqual(dashes([0, 0, 10, 0], [3, 2], -1), [[1, 0, 4, 0], [6, 0, 9, 0]]);
  assert.deepEqual(dashes([0, 0, 2, 0, 2, 5], [3, 2]), [[0, 0, 2, 0, 2, 1], [2, 3, 2, 5]]); // köşeyi dönen parça bölünmez
  assert.deepEqual(dashes([0, 0, 5, 0], [0, 0]), [[0, 0, 5, 0]]);
});
test('gl: çizgi kalınlaşır, köşede boşluk ya da üst üste binme olmaz', () => {
  let q = []; ribbon([0, 0, 10, 0], 1, (...a) => q.push(a)); assert.equal(q.length, 1); assert.equal(area(q[0]), 20);
  q = []; ribbon([0, 0, 10, 0, 10, 10, 0, 10, 0, 0], 1, (...a) => q.push(a)); // kapalı kare: dış 12², iç 8²
  assert.equal(q.length, 4); assert.ok(Math.abs(q.reduce((s, a) => s + area(a), 0) - (144 - 64)) < 1e-6);
  q = []; ribbon([5, 5, 5, 5], 1, (...a) => q.push(a)); assert.equal(q.length, 0);
  q = []; ribbon([0, 0, 10, 0, 0, 0.01], 1, (...a) => q.push(a)); assert.ok(q.flat().every((v) => Number.isFinite(v) && Math.abs(v) < 20)); // sivri dönüş fırlamaz
});
