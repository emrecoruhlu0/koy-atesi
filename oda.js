// Birlikte oynama odaları: yalnızca iletileri taşır, oyunu bilmez. server.js bu dosya varsa kullanır.
// Gelen: POST /oda/kur, /oda/katil, /oda/yolla, /oda/ayril (JSON). Giden: GET /oda/dinle, sunucu olayları (EventSource).
import { randomBytes, randomInt } from 'node:crypto';

const MOST = { rooms: 20, folk: 6, body: 24 * 1024 * 1024 }, GRACE = Number(process.env.ODA_BEKLE ?? 12000), ABC = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const rooms = new Map();

const answer = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
const read = (req) => new Promise((ok, no) => {
  const parts = []; let n = 0;
  req.on('data', (d) => { n += d.length; if (n > MOST.body) { no(new Error('büyük')); req.destroy(); } else parts.push(d); });
  req.on('end', () => { try { ok(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch (e) { no(e); } }); req.on('error', no);
});
const nameOf = (s) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'Oyuncu';
const list = (room) => [...room.folk.values()].map(({ id, name }) => ({ id, name, host: id === room.host }));
/** Dinlemeyen üyenin iletileri bağlanınca verilir. */
const push = (m, text) => { if (m.res) m.res.write(`data: ${text}\n\n`); else if (m.wait.length < 400) m.wait.push(text); };
const all = (room, msg, but) => { const text = JSON.stringify(msg); for (const m of room.folk.values()) if (m.id !== but) push(m, text); };

function leave(room, m) {
  clearTimeout(m.timer); m.res?.end(); if (!room.folk.delete(m.id)) return;
  if (m.id === room.host) { all(room, { from: 0, m: { t: 'kapandi' } }); for (const q of room.folk.values()) { clearTimeout(q.timer); q.res?.end(); } rooms.delete(room.code); } else all(room, { from: 0, m: { t: 'folk', list: list(room), gone: m.name } });
}
/** Üye bağlanmazsa ya da bağlantısı kopup dönmezse odadan düşer. */
const wait = (room, m) => { clearTimeout(m.timer); m.timer = setTimeout(() => leave(room, m), GRACE); m.timer.unref?.(); };
function enter(room, name) {
  const m = { id: ++room.last, name: nameOf(name), key: randomBytes(12).toString('hex'), res: null, wait: [], timer: null };
  room.folk.set(m.id, m); wait(room, m); return m;
}

/** İstek bir oda isteğiyse yanıtlar ve true döner. links: ev ağından girilecek adresler. */
export async function rooming(req, res, links = []) {
  const url = new URL(req.url, 'http://x'); if (!url.pathname.startsWith('/oda/')) return false;
  const what = url.pathname.slice(5);
  const member = (q) => { const room = rooms.get(String(q.code ?? '').toUpperCase()), m = room?.folk.get(Number(q.id)); return m && m.key === q.key ? [room, m] : []; };
  if (req.method === 'GET') {
    if (what === 'var') { answer(res, 200, { ok: true }); return true; }
    const [room, m] = what === 'dinle' ? member(Object.fromEntries(url.searchParams)) : []; if (!m) { res.writeHead(204).end(); return true; } // 204: EventSource yeniden denemez
    clearTimeout(m.timer); m.res?.end(); m.res = res;
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' }); res.write('retry: 1000\n\n');
    for (const t of m.wait.splice(0)) push(m, t);
    const beat = setInterval(() => res.write(':\n\n'), 15000); beat.unref?.();
    res.on('close', () => { clearInterval(beat); if (m.res === res) { m.res = null; if (room.folk.has(m.id)) wait(room, m); } });
    return true;
  }
  // Başka bir sitenin sayfası JSON türünü izin almadan gönderemez.
  if (req.method !== 'POST' || !String(req.headers['content-type']).startsWith('application/json')) { answer(res, 405, { ok: false }); return true; }
  let q; try { q = await read(req); } catch { if (!res.destroyed) answer(res, 400, { ok: false }); return true; }
  if (what === 'kur') {
    if (rooms.size >= MOST.rooms) { answer(res, 200, { ok: false, why: 'dolu' }); return true; }
    let code; do code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join(''); while (rooms.has(code));
    const room = { code, folk: new Map(), last: 0, host: 1 }, m = enter(room, q.name); rooms.set(code, room);
    answer(res, 200, { ok: true, code, id: m.id, key: m.key, list: list(room), links }); return true;
  }
  if (what === 'katil') {
    const room = rooms.get(String(q.code ?? '').trim().toUpperCase()); if (!room) { answer(res, 200, { ok: false, why: 'yok' }); return true; }
    if (room.folk.size >= MOST.folk) { answer(res, 200, { ok: false, why: 'dolu' }); return true; }
    const m = enter(room, q.name); answer(res, 200, { ok: true, code: room.code, id: m.id, key: m.key, list: list(room) });
    all(room, { from: 0, m: { t: 'folk', list: list(room), came: m.name, id: m.id } }, m.id); return true;
  }
  const [room, m] = member(q); if (!m) { answer(res, 200, { ok: false, why: 'yok' }); return true; }
  if (what === 'ayril') { leave(room, m); answer(res, 200, { ok: true }); return true; }
  if (what === 'yolla') { // to: 'host', üye numarası ya da boş (herkes)
    const to = q.to === 'host' ? room.host : q.to, list = Array.isArray(q.list) ? q.list : [];
    for (const msg of list) { if (to) { const o = room.folk.get(to); if (o && o !== m) push(o, JSON.stringify({ from: m.id, m: msg })); } else all(room, { from: m.id, m: msg }, m.id); }
    answer(res, 200, { ok: true }); return true;
  }
  answer(res, 404, { ok: false }); return true;
}
