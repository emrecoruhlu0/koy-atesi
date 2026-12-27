// Bütün testleri dengeli parçalarla aynı anda koşar (npm test ile aynı testler, yaklaşık yarı sürede): node test/hepsi.mjs
import { spawn } from 'node:child_process'; import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = process.argv[2] ?? fileURLToPath(new URL('..', import.meta.url)), K = 6, files = readdirSync(join(dir, 'test')).filter((f) => f.endsWith('.test.js') && f !== 'sim.test.js').map((f) => `test/${f}`);
const src = readFileSync(join(dir, 'test/sim.test.js'), 'utf8'), names = [...src.matchAll(/^test\((['"`])((?:\\.|(?!\1).)*)\1/gm)].map((m) => m[2].replace(/\\(['"`])/g, '$1'));
const all = (src.match(/^test\(/gm) ?? []).length; if (names.length !== all || new Set(names).size !== all) { console.error('ad ayıklanamadı', names.length, all); process.exit(2); }
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'), run = (a) => new Promise((r) => { let o = ''; const p = spawn(process.execPath, ['--test', '--test-reporter=tap', ...a], { cwd: dir }); p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (o += d)); p.on('close', (c) => r({ o, c })); });
const t = Date.now(), parts = Array.from({ length: K }, (_, k) => names.filter((_, i) => i % K === k));
const res = await Promise.all([run(['--test-concurrency=5', ...files]), ...parts.map((p) => run([`--test-name-pattern=^(${p.map(esc).join('|')})$`, 'test/sim.test.js']))]);
const n = (o, k) => Number(o.match(new RegExp(`^# ${k} (\\d+)`, 'm'))?.[1] ?? 0); let pass = 0, fail = 0, sim = 0;
res.forEach(({ o, c }, i) => { pass += n(o, 'pass'); fail += n(o, 'fail'); if (i) sim += n(o, 'pass') + n(o, 'fail'); if (c) console.log(o.split('\n').filter((l, j, a) => /^\s*not ok/.test(l) || /^\s*(error|expected|actual|location):/.test(l)).slice(0, 40).join('\n') || o.slice(-1500)); });
console.log(`geçen ${pass}, kalan ${fail}, sim ${sim}/${all}, ${((Date.now() - t) / 1000).toFixed(1)} sn`); process.exit(fail || sim !== all ? 1 : 0);
