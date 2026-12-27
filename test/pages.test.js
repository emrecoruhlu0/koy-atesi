import test from 'node:test';
import assert from 'node:assert/strict';
import { breaks as raw } from '../public/src/pages.js';

const breaks = (...a) => [...raw(...a)];

const rows = (n, h) => Array.from({ length: n }, (_, i) => [i * h, i * h + h]);
test('sığan içerik tek sayfadır', () => { assert.deepEqual(breaks(200, 200, rows(5, 40)), [0]); });
test('hiçbir satır ortadan kesilmez ve hepsi bir sayfada görünür', () => {
  for (const [n, h, room] of [[20, 33, 200], [7, 90, 240], [50, 21, 130]]) { const s = breaks(n * h, room, rows(n, h)), ends = [...s.slice(1), n * h]; for (const [a, b] of rows(n, h)) assert.ok(s.some((x, k) => x <= a && b <= ends[k] && b - x <= room + 1), `${n}/${h}/${room}: ${a}`); }
});
test('yan yana sütunlarda her parça bir sayfada bütün görünür', () => {
  const bits = [...rows(20, 82), ...rows(9, 150).map(([a, b]) => [a + 30, b + 30])], s = raw(1640, 500, bits); for (const [a, b] of bits) assert.ok(s.some((x, k) => x <= a && b <= s.ends[k]), `${a}`); assert.ok(s.length <= 6);
});
test('sayfadan uzun parça bölünür, sonsuz döngü olmaz', () => { const s = breaks(1000, 100, [[0, 1000]]); assert.equal(s.length, 10); assert.ok(breaks(1e6, 100, []).length <= 60); assert.deepEqual(breaks(500, 10, []), [0]); });
test('üstte asılı kalan başlık sonraki sayfalardan yer alır', () => { const s = breaks(400, 100, rows(20, 20), 20); assert.deepEqual(s, [0, 100, 180, 260, 340]); });
