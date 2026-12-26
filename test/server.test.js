import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { parseColor } from '../public/src/gl_shapes.js';

const boot = async (dir, port, env) => { const p = spawn(process.execPath, ['server.js'], { cwd: dir, env: { ...process.env, HOST: '127.0.0.1', CANLI: '', PORT: String(port), ...env } }); await once(p.stdout, 'data'); return p; };
test('oyun sunucusu açılıştaki sürümü sunar, geliştirme sunucusu değişikliği görür, kök dışına çıkılmaz', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'koy-')); mkdirSync(join(dir, 'public')); cpSync('server.js', join(dir, 'server.js')); writeFileSync(join(dir, 'package.json'), '{"type":"module"}'); writeFileSync(join(dir, 'public', 'index.html'), 'eski');
  const a = await boot(dir, 39107), b = await boot(dir, 39108, { CANLI: '1' });
  try { const get = async (p, q = '/') => { const r = await fetch(`http://127.0.0.1:${p}${q}`); return [r.status, await r.text()]; }; writeFileSync(join(dir, 'public', 'index.html'), 'yeni'); assert.deepEqual(await get(39107), [200, 'eski']); assert.deepEqual(await get(39108), [200, 'yeni']); assert.equal((await get(39107, '/..%2fserver.js'))[0], 404); assert.equal((await get(39107, '/yok.js'))[0], 404); } finally { a.kill(); b.kill(); await Promise.all([a, b].map((p) => p.exitCode ?? once(p, 'exit'))); rmSync(dir, { recursive: true, force: true }); }
});
test('tanımsız renk çizimi durdurmaz', () => { assert.deepEqual(parseColor(undefined), [0, 0, 0, 1]); assert.deepEqual(parseColor('#fff'), [255, 255, 255, 1]); });
