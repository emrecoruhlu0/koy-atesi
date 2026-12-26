// Geliştirme kopyasını oyuna aktarır: node yayinla.mjs (geliştirme klasöründe çalıştır).
// Testler geçmezse ya da iki klasörden biri temiz değilse hiçbir şeyi değiştirmez. Oyun sunucusunu yalnız kendisi başlattıysa yeniden başlatır.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEV = dirname(fileURLToPath(import.meta.url)), GAME = resolve(DEV, '../../..'), PID = join(GAME, '.claude', 'oyun.pid'), PORT = '3007';
const git = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim(), stop = (m) => { console.error(`Aktarılmadı: ${m}`); process.exit(1); };
if (!existsSync(join(GAME, 'server.js')) || DEV === GAME) stop('bu dosya geliştirme klasöründen çalışır');
for (const d of [DEV, GAME]) if (git(d, 'status', '--porcelain', '--untracked-files=no')) stop(`${d} içinde kaydedilmemiş değişiklik var`);
if (!process.argv.includes('--testler-gecti')) try { execFileSync(process.execPath, ['--test', 'test/'], { cwd: DEV, stdio: 'ignore' }); } catch { stop('testler geçmedi'); }
git(GAME, 'merge', '--ff-only', git(DEV, 'rev-parse', 'HEAD'));
const old = existsSync(PID) ? Number(readFileSync(PID, 'utf8')) : 0; if (old) try { process.kill(old); } catch { /* zaten kapalı */ }
await new Promise((r) => setTimeout(r, 600));
const log = openSync(join(GAME, '.claude', 'oyun.log'), 'w'), p = spawn(process.execPath, ['server.js'], { cwd: GAME, detached: true, windowsHide: true, stdio: ['ignore', log, log], env: { ...process.env, PORT, HOST: '0.0.0.0', CANLI: '' } });
p.unref(); await new Promise((r) => setTimeout(r, 900));
if (p.exitCode !== null) stop(`sunucu açılmadı: ${readFileSync(join(GAME, '.claude', 'oyun.log'), 'utf8')}`);
writeFileSync(PID, String(p.pid)); console.log(`Oyunda: ${git(GAME, 'log', '--oneline', '-1')}\n${readFileSync(join(GAME, '.claude', 'oyun.log'), 'utf8')}`);
