// Bağımlılıksız statik sunucu. Yalnızca public/ klasörünü yayınlar.
// Oyun (3007): dosyalar açılışta belleğe alınır, sonradan yapılan değişiklik oynanan oyuna sızmaz; yeni sürüm sunucu yeniden başlayınca gelir.
// Geliştirme (3008, CANLI=1): her istekte diskten okur.
// /en/ İngilizce sürümdür: diske yazılmaz, ceviri/kur.mjs ile kaynaktan üretilir.
// HOST=0.0.0.0 yerel ağa açar. O zaman bile yalnız bu bilgisayar ve AG ile başlayan adresler (varsayılan 192.168.) girebilir.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PORT = Number(process.env.PORT ?? 3007), HOST = process.env.HOST ?? '127.0.0.1', LIVE = process.env.CANLI === '1', LAN = process.env.AG ?? '192.168.';
const ROOT = fileURLToPath(new URL('./public', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};
const shelf = new Map(), TOOL = fileURLToPath(new URL('./ceviri/kur.mjs', import.meta.url)), en = existsSync(TOOL) ? await import(pathToFileURL(TOOL)) : null;
if (!LIVE) for (const e of readdirSync(ROOT, { recursive: true, withFileTypes: true })) if (e.isFile()) { const f = join(e.parentPath ?? e.path, e.name); shelf.set(relative(ROOT, f), readFileSync(f)); }
if (!LIVE && en) try { for (const [rel, body] of en.pages()) shelf.set(join('en', ...rel.split('/')), body); } catch (e) { console.error(`İngilizce sürüm üretilemedi: ${e.message}`); }

const ROOMS = fileURLToPath(new URL('./oda.js', import.meta.url)), oda = existsSync(ROOMS) ? await import(pathToFileURL(ROOMS)) : null; // birlikte oynama
const homes = () => (HOST === '0.0.0.0' ? Object.values(networkInterfaces()).flat().filter((n) => n.family === 'IPv4' && !n.internal && n.address.startsWith(LAN)).map((n) => `http://${n.address}:${PORT}`) : []);

/** İstek bu bilgisayardan ya da ev ağından mı? */
function welcome(address = '') { const a = address.replace(/^::ffff:/, ''); return a === '::1' || a.startsWith('127.') || a.startsWith(LAN); }

createServer(async (req, res) => {
  if (!welcome(req.socket.remoteAddress)) return res.writeHead(403).end('Yalnız yerel ağ');
  try {
    if (oda && await oda.rooming(req, res, homes())) return;
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path === '/en') return res.writeHead(302, { Location: '/en/' }).end();
    const file = resolve(ROOT, '.' + (path.endsWith('/') ? `${path}index.html` : path));
    if (!file.startsWith(ROOT + sep)) throw new Error('kök dışı');
    const rel = relative(ROOT, file), other = en && rel.startsWith(`en${sep}`) ? rel.slice(3) : null;
    const body = !LIVE ? shelf.get(rel) : other ? en.english(other.replaceAll(sep, '/'), await readFile(join(ROOT, other))) : await readFile(file);
    if (!body) throw new Error('yok');
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('Bulunamadı');
  }
}).listen(PORT, HOST, () => {
  console.log(`Oyun hazır: http://localhost:${PORT}${LIVE ? ' (geliştirme, dosyalar canlı okunur)' : ''}`);
  for (const a of homes()) console.log(`Yerel ağdan: ${a}`);
});
