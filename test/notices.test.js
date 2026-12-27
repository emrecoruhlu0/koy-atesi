import test from 'node:test';
import assert from 'node:assert/strict';
import { Notices } from '../public/src/notices.js';

const master = (name, id) => ({ text: `${name} artık usta çiftçi.`, level: 'good', who: [[0, name.length, id]], group: 'master' });
test('iyi haber uyarıyı kutudan atamaz', () => {
  const q = new Notices(); q.push({ text: 'Ambara zehir atılmış.', level: 'warning' }); for (const t of ['a', 'b', 'c', 'd', 'e', 'f']) q.push({ text: `İyi haber ${t}.`, level: 'good' });
  assert.equal(q.shown.length, 4); assert.ok(q.shown.some((m) => m.level === 'warning')); assert.equal(q.missed, 0); assert.equal(q.past.length, 7);
  for (const t of ['a', 'b', 'c']) q.push({ text: `Tehlike ${t}.`, level: 'critical' }); q.push({ text: 'Son iyi haber.', level: 'good' }); assert.ok(q.shown.every((m) => m.level !== 'good'), 'dolu kutuda iyi haber beklemez'); assert.equal(q.past.at(-1).text, 'Son iyi haber.');
});
test('aynı anda ustalaşanlar tek satır olur, adlar tıklanabilir kalır', () => {
  const q = new Notices(), folk = ['Elif', 'Boran', 'Ayla', 'Durmuş', 'Zeynep', 'Kerem']; folk.forEach((n, i) => q.push(master(n, i + 1)));
  assert.equal(q.shown.length, 1); const m = q.shown[0]; assert.equal(m.text, '6 kişi ustalaştı: Elif, Boran, Ayla, Durmuş ve 2 kişi daha.'); assert.deepEqual(m.who.map(([i, n, id]) => [m.text.slice(i, i + n), id]), [['Elif', 1], ['Boran', 2], ['Ayla', 3], ['Durmuş', 4]]);
  const one = new Notices(); one.push(master('Elif', 1)); assert.equal(one.shown[0].text, 'Elif artık usta çiftçi.'); one.push(master('Elif', 1)); assert.equal(one.shown[0].text, 'Elif artık usta çiftçi.');
});
test('yalnız sayısı değişen haber çoğalmaz, farklı haber karışmaz', () => {
  const q = new Notices(); q.push({ text: 'Odun yetmedi, 3 köylü üşüyor.', level: 'critical' }); q.push({ text: 'Odun yetmedi, 5 köylü üşüyor.', level: 'critical' }); q.push({ text: 'Taş yetmedi.', level: 'critical' });
  assert.deepEqual(q.shown.map((m) => [m.text, m.n]), [['Odun yetmedi, 5 köylü üşüyor.', 2], ['Taş yetmedi.', 1]]);
});
test('süre biter, üstüne gelinen haber bekler, geçmiş sınırlı kalır', () => {
  const q = new Notices(4, 10); q.push({ text: 'x', level: 'info' }); q.tick(7.9); assert.equal(q.shown.length, 1); q.tick(1, () => true); assert.equal(q.shown.length, 1); q.tick(2); assert.equal(q.shown.length, 0); for (let i = 0; i < 30; i++) q.push({ text: `haber ${'k'.repeat(i)}` }); assert.equal(q.past.length, 10);
  const e = new Notices(); e.push({ text: 'ipucu', brief: true }); assert.equal(e.shown.length, 1); assert.equal(e.past.length, 0);
});
