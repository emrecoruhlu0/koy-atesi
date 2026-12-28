import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { loadBook, pages, translate } from '../ceviri/kur.mjs';
import { play } from './bot.js';

const run = promisify(execFile), notes = { miss: [], used: new Set() }, list = pages(notes);
test('her Türkçe metnin İngilizcesi var, sözlükte ölü satır yok', () => {
  assert.deepEqual(notes.miss, [], 'ceviri/en.json içine ekle');
  assert.deepEqual(Object.keys(loadBook()).filter((k) => !notes.used.has(k)), [], 'kaynakta kalmayan metin, sözlükten sil');
});
test('ifadeler, tekil ve çoğul, tırnak kaçışı', () => {
  const t = (src, book) => translate('x.js', src, book);
  assert.equal(t("a = 'gün'", { gün: "the day's" }), "a = 'the day\\'s'");
  assert.equal(new Function('n', `return ${t('`${n} gün ${n > 1 ? "çok" : "az"}`', { '{0} gün {1}': '{1}: {0} {0:day|days}', çok: 'many', az: 'few' })}`)(2), 'many: 2 days');
  assert.equal(new Function('n', `return ${t('`${n} gün`', { '{0} gün': '{0} {0:day|days}' })}`)(1), '1 day');
  assert.throws(() => t('`${n} gün`', { '{0} gün': '{1} day' }));
});
test('İngilizce kopya açılır, aynı tohumda oyun birebir aynı işler', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'koy-en-'));
  try {
    const put = (f, body) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), body); };
    put('package.json', '{"type":"module"}'); put('test/bot.js', readFileSync('test/bot.js')); for (const [rel, body] of list) put(`public/${rel}`, body);
    const js = list.map(([rel]) => rel).filter((rel) => rel.endsWith('.js')), check = async () => { for (let rel; (rel = js.pop()); ) await run(process.execPath, ['--check', join(dir, 'public', rel)]); };
    await Promise.all(Array.from({ length: 6 }, check));
    const from = (f) => import(pathToFileURL(join(dir, f))), other = await from('test/bot.js'), { World: Other } = await from('public/src/sim/world.js');
    const { w: a } = play(7, 5), { w: b } = other.play(7, 5), bare = (w) => ({ day: w.day, res: w.res, folk: w.villagers.map((v) => [v.name, v.x, v.y, v.hp]), built: w.buildings.map((q) => [q.type, q.x, q.y, q.lv]), morale: w.morale });
    assert.ok(a.day > 4); assert.deepEqual(bare(b), bare(a)); assert.ok(Other.load(a.save()), 'Türkçe kayıt İngilizcede açılır');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
