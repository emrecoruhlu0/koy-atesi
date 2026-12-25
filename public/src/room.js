// Köy Odası'nın içi: akşam kim geldi, nerede oturuyor, ne konuşuyor. Pencere açıkken oyun sürer.
import { THEMES } from './sim/data.js';
import { parts } from './art.js';
import { villagerSprite, lookOf } from './people.js';
import { seatAt } from './sim/talk.js';

const W = 300, H = 170, FLOOR = 74, DOOR = { x: 272, y: 80 }, { rnd, stones, barrel, pennant } = parts;
const SKY = { day: ['#8fc4dc', '#cfe6ea'], dusk: ['#a85a4a', '#e8a860'], night: ['#141c38', '#26345c'] };

/** Odanın değişmeyen parçaları bir kez çizilir. */
function backdrop(lv, phase, winter) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), p = (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); };
  p('#caa777', 0, 0, W, FLOOR); for (let x = 0; x < W; x += 3) for (let y = 12; y < FLOOR; y += 5) if (rnd(x, y, 3) > 0.8) p('#bd9866', x, y, 3, 1);
  p('#5b3b24', 0, 0, W, 9); p('#7c5434', 0, 7, W, 2); for (let x = 14; x < W; x += 54) { p('#4b2f1c', x, 0, 7, 12); p('#7c5434', x, 0, 2, 12); }
  p('#7c5434', 0, FLOOR - 15, W, 15); for (let x = 0; x < W; x += 12) p('#5f3f27', x, FLOOR - 15, 1, 15); p('#a67a4c', 0, FLOOR - 16, W, 1); p('#3a2618', 0, FLOOR - 1, W, 2);
  for (let y = FLOOR; y < H; y += 8) { const k = (y - FLOOR) / 8; p(k % 2 ? '#8a623d' : '#926a43', 0, y, W, 8); p('#6d4b2e', 0, y + 7, W, 1); for (let x = (k * 37) % 60; x < W; x += 60) p('#6d4b2e', x, y, 1, 7); }
  for (const x of [34, 212]) { // pencereler
    p('#4b2f1c', x - 2, 17, 34, 28); const [a, b] = SKY[phase]; p(a, x, 19, 30, 24); p(b, x, 34, 30, 9); if (phase === 'night') { for (const [sx, sy] of [[4, 3], [12, 8], [21, 4], [26, 11], [8, 13]]) p('#e8ecff', x + sx, 19 + sy, 1, 1); p('#f2ecd0', x + 21, 24, 4, 4); }
    p('#3c5a38', x, 39, 30, 4); if (winter) { p('#eef4f6', x, 38, 30, 5); p('#ffffff', x - 2, 43, 34, 2); } p('#6d4b2e', x + 14, 19, 2, 24); p('#6d4b2e', x, 29, 30, 2); p('#a8412f', x - 6, 14, 7, 32); p('#c9604a', x - 6, 14, 2, 32); p('#a8412f', x + 29, 14, 7, 32); p('#c9604a', x + 29, 14, 2, 32); p('#5b3b24', x - 8, 13, 46, 2);
  }
  stones(p, 126, 12, 48, FLOOR - 10, '#9a9184', 6); p('#6d4b2e', 120, 34, 60, 5); p('#a67a4c', 120, 34, 60, 1); p('#1c110b', 135, 44, 30, 28); p('#3a2013', 137, 46, 26, 24); stones(p, 128, FLOOR - 2, 44, 5, '#7d756a', 2); // ocak
  p('#d8c39a', 126, 28, 5, 6); p('#8a4f2c', 134, 29, 4, 5); p('#5f8fa8', 162, 27, 5, 7); p('#c9b27a', 169, 30, 4, 4);
  p('#5b3b24', 252, 26, 32, FLOOR - 24); p('#8a4f2c', 255, 29, 26, FLOOR - 28); for (const x of [263, 272]) p('#6b3a1f', x, 29, 1, FLOOR - 28); p('#e2c05a', 259, 54, 2, 3); // kapı
  p('#8a4f2c', 98, 26, 7, 12); p('#b06a3c', 99, 27, 5, 10); p('#5b3b24', 101, 12, 1, 16); p('#efe6cf', 100, 14, 1, 22); // duvarda saz
  p('#7c5434', 4, 26, 20, 2); for (const [x, k] of [[5, '#a8503a'], [10, '#3f6d86'], [15, '#7a8a3c'], [19, '#b0823a']]) { p(k, x, 20, 4, 6); p('#0003', x + 3, 20, 1, 6); }
  for (const [x, w] of [[4, 112], [184, 62]]) { p('#0003', x, FLOOR + 15, w, 3); p('#5b3b24', x, FLOOR + 8, w, 8); p('#a8412f', x, FLOOR + 1, w, 8); p('#c9604a', x, FLOOR + 1, w, 2); for (let i = 6; i < w; i += 14) { p('#e2c05a', x + i, FLOOR + 4, 3, 3); p('#fff0b8', x + i + 1, FLOOR + 5, 1, 1); } } // sedir
  const R = (x, y, w, h, a, b) => { p(b, x, y, w, h); p(a, x + 3, y + 3, w - 6, h - 6); for (let i = 6; i < w - 6; i += 10) for (let j = 6; j < h - 6; j += 10) { p('#e2c05a', x + i + 1, y + j, 2, 4); p('#e2c05a', x + i, y + j + 1, 4, 2); } for (let j = 0; j < h; j += 2) { p('#efe0b8', x - 2, y + j, 2, 1); p('#efe0b8', x + w, y + j, 2, 1); } };
  R(82, FLOOR + 24, 136, 54, '#8f3527', '#3f5d6e');
  if (lv > 1) { pennant(p, 86, 14, '#b8322a'); pennant(p, 188, 14, '#3f6d86'); } if (lv > 2) { p('#e2c05a', 120, 33, 60, 1); for (const x of [70, 226]) { p('#4a4540', x, 9, 1, 10); p('#e2c05a', x - 3, 19, 7, 2); p('#ffd57a', x - 2, 21, 5, 4); p('#fff0b8', x - 1, 22, 2, 2); } }
  barrel(p, 6, H - 24); barrel(p, 15, H - 21); return c;
}

export function roomUi({ el, symbol, nameLink, world, sound, onClose }) {
  let b = null, root, g, cv, side, bubbles, seats = new Map(), back = null, backKey = '', stamp = '', shown = 0, t = 0;
  const night = () => world().phase !== 'day';
  /** Dün akşamın konuşması gündüz okunabilir. */
  const eve = () => (b?.eve?.day === world().day || b?.eve?.day === world().day - 1 ? b.eve : null);
  function build() {
    root = el('div'); root.id = 'room'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Köy Odası'); const card = el('div', 'panel'), head = el('header'), x = el('button', '', 'Çık'), body = el('div', 'roombody'), stage = el('div', 'stage');
    cv = el('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); bubbles = el('div', 'bubbles'); side = el('aside'); x.onclick = close; root.onclick = (e) => { if (e.target === root) close(); };
    head.append(el('h1', '', 'Köy Odası'), el('p', 'dim'), x); stage.append(cv, bubbles); body.append(stage, side); card.append(head, body); root.append(card); document.body.append(root); x.focus({ preventScroll: true });
  }
  function open(o) { if (b) close(); b = o; seats = new Map(); stamp = ''; shown = o.eve?.say.length ?? 0; build(); for (const v of world().hallGuests(o)) sit(v, true); frame(0); sound('click'); }
  function close() { if (!b) return; root.remove(); b = null; onClose(); }
  /** Boş bir yer bulur; kapıdan yürüyerek gelir. */
  function sit(v, now) { const taken = new Set([...seats.values()].map((q) => q.k)); let k = 0; while (taken.has(k)) k++; const s = seatAt(k); seats.set(v.id, { k, s, v, x: now ? s.x : DOOR.x, y: now ? s.y : DOOR.y, leave: false }); }
  function drawSide() {
    const w = world(), e = eve(), here = w.hallGuests(b), key = JSON.stringify([b.id, b.theme, b.lv, w.day, w.phase, e?.theme, e?.say.length, here.map((v) => v.id)]); if (key === stamp) return; stamp = key;
    const live = e?.day === w.day && night(), T = e?.theme && THEMES[e.theme], theme = el('div', 'theme');
    root.querySelector('header p').textContent = live ? (here.length ? `${here.length}/${w.perk(b, 'seats')} kişi oturuyor` : 'Köylüler yolda, birazdan gelirler') : 'Köylüler akşam olunca toplanır';
    if (T) { const h = el('h2'); h.append(symbol(T.icon), live ? T.name : `Dün akşam: ${T.name}`); theme.append(h, el('p', 'dim', T.text)); }
    const log = el('ol', 'talk'); for (const q of e?.say ?? []) { const li = el('li'); li.append(nameLink(q.id, q.n), el('span', '', q.t)); log.append(li); }
    if (!e?.say.length) log.append(el('li', 'dim', live ? 'Henüz kimse söze başlamadı.' : 'Dün akşam burada konuşulmadı.'));
    const pick = el('div', 'themes'), set = (id, name, text) => { const q = el('button', (b.theme ?? '') === id ? 'on' : '', name); q.title = text; q.onclick = () => { w.setTheme(b, id || null); stamp = ''; drawSide(); }; pick.append(q); };
    set('', 'Kendileri seçsin', 'Köyün o günkü derdine göre konuşurlar.'); for (const id of ['song', 'lesson', 'lore', 'raid', 'love', 'tale']) set(id, THEMES[id].name, THEMES[id].text);
    side.replaceChildren(theme, log, el('h2', '', live && !e.say.length ? 'Bu akşam ne konuşulsun?' : 'Sonraki akşam ne konuşulsun?'), pick, el('p', 'dim', b.theme ? THEMES[b.theme].text : 'Yas ve saldırı varsa önce onu konuşurlar.')); log.scrollTop = log.scrollHeight;
  }
  function frame(dt) {
    if (!b) return; const w = world(); if (!w.byId.has(b.id) || !b.built) return close(); t += dt; drawSide();
    const here = w.hallGuests(b), ids = new Set(here.map((v) => v.id)); for (const v of here) if (!seats.has(v.id)) sit(v, false); for (const [id, q] of seats) if (!ids.has(id)) q.leave = true;
    const key = `${b.lv}|${w.phase}|${w.season.id === 'winter'}`; if (key !== backKey) { back = backdrop(b.lv, w.phase, w.season.id === 'winter'); backKey = key; } g.drawImage(back, 0, 0);
    const lit = night(), done = b.eve?.day === w.day && b.eve.done, e = b.eve, song = lit && e?.theme === 'song' && !done, last = e?.day === w.day ? e.say.at(-1) : null; if (e && e.say.length > shown) { shown = e.say.length; sound('click'); } if (e && e.say.length < shown) shown = e.say.length;
    if (lit) for (let i = 0; i < 9; i++) { const h = (done ? 4 : 9) + Math.sin(t * 7 + i * 2.1) * 4, x = 139 + i * 2.5; g.fillStyle = i % 3 ? '#e2571f' : '#ffb035'; g.fillRect(Math.round(x), Math.round(69 - h), 3, Math.round(h)); g.fillStyle = '#ffe08a'; g.fillRect(Math.round(x + 1), Math.round(69 - h / 2), 1, Math.round(h / 2)); } g.fillStyle = '#5a3a22'; g.fillRect(138, 68, 25, 3);
    for (const [id, q] of seats) { const to = q.leave ? DOOR : q.s, dx = to.x - q.x, dy = to.y - q.y, d = Math.hypot(dx, dy), step = 70 * dt; q.walk = d > 1; if (d <= step || d < 1) { q.x = to.x; q.y = to.y; if (q.leave) seats.delete(id); } else { q.x += (dx / d) * step; q.y += (dy / d) * step; q.face = dx < 0 ? -1 : 1; } }
    const speak = last && !done && w.now < e.next ? last.id : 0;
    for (const q of [...seats.values()].sort((m, n) => m.y - n.y)) {
      const pose = q.walk ? Math.floor(t * 9 + q.v.id) % 4 : 0, s = villagerSprite(lookOf(q.v), { pose, old: w.isElder(q.v), cold: false }), face = q.walk ? q.face : q.x < 150 ? 1 : -1, hop = q.walk ? 0 : speak === q.v.id ? Math.abs(Math.sin(t * 6)) * 2 : song ? Math.abs(Math.sin(t * 4 + q.k)) * 1.6 : 0, low = q.walk ? 0 : 5;
      g.fillStyle = '#0004'; g.beginPath(); g.ellipse(q.x, q.y, 8, 2.5, 0, 0, 7); g.fill(); if (!q.walk && !q.s.sofa) { g.fillStyle = ['#3f6d86', '#7a8a3c', '#b0823a', '#8a5a9a'][q.k % 4]; g.fillRect(Math.round(q.x - 8), Math.round(q.y - 3), 16, 4); }
      g.save(); g.translate(Math.round(q.x), Math.round(q.y - hop)); g.scale(face, 1); g.drawImage(s, 0, 0, s.width, s.height - low, -s.width / 2, low - s.height + (q.walk ? 0 : -1), s.width, s.height - low); g.restore();
      if (done && !q.walk) { const k = (t * 0.6 + q.k * 0.3) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#fff'; const zx = Math.round(q.x + 6 + k * 4), zy = Math.round(q.y - 22 - k * 9); g.fillRect(zx, zy, 4, 1); g.fillRect(zx + 2, zy + 1, 1, 1); g.fillRect(zx + 1, zy + 2, 1, 1); g.fillRect(zx, zy + 3, 4, 1); g.globalAlpha = 1; }
    }
    if (song) for (let i = 0; i < 4; i++) { const k = (t * 0.35 + i / 4) % 1; g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = '#ffe9a8'; const x = Math.round(105 + i * 28 + Math.sin(t * 2 + i) * 5), y = Math.round(92 - k * 60); g.fillRect(x, y, 1, 5); g.fillRect(x - 2, y + 4, 3, 2); g.fillRect(x, y, 3, 1); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'multiply'; if (lit) { const f = done ? 95 : 150 + Math.sin(t * 9) * 4, q = g.createRadialGradient(150, 74, 12, 150, 80, f); q.addColorStop(0, '#fff2d8'); q.addColorStop(0.55, done ? '#8a6a70' : '#d8a884'); q.addColorStop(1, done ? '#3a3450' : '#6a5468'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over';
    const at = speak && seats.get(speak), id = at && !at.walk ? `${e.day}/${e.say.length}` : ''; if (bubbles.dataset.id !== id) { bubbles.dataset.id = id; bubbles.replaceChildren(); if (id) { const q = el('p', ''); q.append(el('b', '', last.n), last.t); q.style.left = `${Math.max(17, Math.min(83, (at.x / W) * 100))}%`; q.style.bottom = `${(1 - (at.y - 26) / H) * 100}%`; bubbles.append(q); } }
  }
  return { open, close, frame, get on() { return !!b; } };
}
