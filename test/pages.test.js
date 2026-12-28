import test from 'node:test';
import assert from 'node:assert/strict';
import { cue } from '../public/src/pages.js';

const heads = [[0, 'Giriş'], [300, 'Halk'], [700, 'Ambar']];
test('en tepede aşağıda ne olduğu yazar', () => { assert.deepEqual(cue(0, 250, 1000, heads), { up: false, down: true, next: 'Halk' }); });
test('kaydırdıkça sıradaki başlığa geçer', () => { assert.deepEqual(cue(300, 250, 1000, heads), { up: true, down: true, next: 'Ambar' }); });
test('düğmenin altında kalan başlık henüz görünmüyor sayılır', () => { assert.equal(cue(60, 250, 1000, heads).next, 'Halk'); });
test('başlık yoksa ya da çok uzunsa ad verilmez', () => { assert.equal(cue(0, 250, 1000).next, ''); assert.equal(cue(0, 250, 1000, [[400, 'a'.repeat(40)]]).next, ''); });
test('sonda aşağı denmez, kesirli piksel son sayılır', () => { assert.deepEqual(cue(748.5, 250, 1000, heads), { up: true, down: false, next: '' }); });
