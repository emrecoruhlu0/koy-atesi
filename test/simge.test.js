// Metinle anılan her simgenin çizimi olmalı: olmayan simge pencereyi açılırken çökertir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/src/', import.meta.url));
const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(join(root, f), 'utf8')]);

test('kodda adı geçen her simge çizilmiş', () => {
  const s = readFileSync(join(root, 'sprites.js'), 'utf8'), a = s.indexOf('const SYMBOL = {'), body = s.slice(a, s.indexOf('\n};', a));
  const have = new Set([...body.matchAll(/^\s+(\w+):/gm), ...s.matchAll(/^SYMBOL\.(\w+) =/gm)].map((m) => m[1]));
  assert.ok(have.size > 50);
  const lost = [];
  for (const [f, t] of files) for (const m of t.matchAll(/icon: '(\w+)'|symbol\('(\w+)'\)|chronicle\([^\n]{0,200}?, '(\w+)'[,)]/g)) { const k = m[1] ?? m[2] ?? m[3]; if (!have.has(k)) lost.push(`${f}: ${k}`); }
  assert.deepEqual(lost, []);
});
