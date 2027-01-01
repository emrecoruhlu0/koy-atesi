// Göç ekranı: bütün haritanın toprakları, bilinen yurtlar, bırakılan ocaklar ve kervanın yolu. Dünyayı yalnız komutlarla değiştirir.
import { LANDS, LAND_IDS } from './sim/lands.js';
import { MOVE } from './sim/migrate.js';
import { BUILDINGS, FOREST, N, STONE, TIME, WATER } from './sim/data.js';

const S = 640, INK = '#17130f';
export function moveUi(c) {
  const { el } = c, w = () => c.world(); let picked = null, some = false, ground = null, key = '';
  const done = (r) => { if (r.ok) c.sound('deal'); else c.no(r.reason); c.redraw(); c.refresh(); }, low = (s) => s.toLocaleLowerCase('tr');
  const timeText = (s) => { const d = s / TIME.day; return d < 0.45 ? 'yarım günden kısa' : d < 0.85 ? 'bir güne yakın' : d < 1.3 ? 'bir gün, yolda konaklanır' : `${Math.ceil(d)} gün, yolda konaklanır`; };
  /** Zemin: bilinen topraklar açık, görülmeyenler soluk. Sis açıldıkça yeniden çizilir. */
  function base() {
    const v = w(), now = `${v.seed}/${N}/${v.fogLeft}/${v.moved}`; if (ground && key === now) return ground; key = now; ground = Object.assign(document.createElement('canvas'), { width: S, height: S }); const g = ground.getContext('2d'), img = g.createImageData(S, S), D = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = Math.floor((y * N) / S) * N + Math.floor((x * N) / S), land = LANDS[LAND_IDS[v.lands[i]]].color, t = v.terrain[i], f = v.fog[i], p = (y * S + x) * 4; let q = land;
      if (!f) q = t === WATER ? [70, 132, 156] : t === STONE ? [140, 134, 126] : t === FOREST ? land.map((n) => n * 0.62) : land; else { const grain = ((x * 7 + y * 13) % 11) / 11; q = land.map((n) => n * 0.5 + 34 + grain * 6); } if (!f && v.corrupt[i]) q = [84, 36, 80];
      D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255;
    } g.putImageData(img, 0, 0); return ground;
  }
  const at = (q) => [(q.x / N) * S, (q.y / N) * S];
  function word(g, text, x, y, size, fill) { g.font = `700 ${size}px Georgia, "Times New Roman", serif`; g.textAlign = 'center'; const n = g.measureText(text).width / 2 + 4; x = Math.max(n, Math.min(S - n, x)); g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#17130fc0'; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); }
  function draw(cv) {
    const v = w(), k = Math.min(2, globalThis.devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = cv.height = S * k; g.scale(k, k); g.drawImage(base(), 0, 0);
    const mid = LAND_IDS.map(() => [0, 0, 0]); for (let y = 0; y < N; y += 8) for (let x = 0; x < N; x += 8) { const q = mid[v.lands[y * N + x]]; q[0] += x; q[1] += y; q[2]++; } mid.forEach((q, i) => { if (i && q[2]) word(g, LANDS[LAND_IDS[i]].name, (q[0] / q[2] / N) * S, (q[1] / q[2] / N) * S, 15, '#fff3cf'); });
    for (const q of v.cores) if (q.hp > 0) { const [x, y] = at(q); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.fillStyle = '#ff7db8'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
    if (v.move) { g.strokeStyle = '#ffe34d'; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.beginPath(); v.move.path.forEach((i, j) => { if (j % 5 === 0) g[j ? 'lineTo' : 'moveTo'](((i % N) / N) * S, (((i / N) | 0) / N) * S); }); g.stroke(); g.setLineDash([]); }
    const flag = (q, color, on) => { const [x, y] = at(q); if (on) { g.strokeStyle = '#fff3cf'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); } g.fillStyle = INK; g.fillRect(x - 1, y - 18, 3, 19); g.fillRect(x, y - 19, 14, 11); g.fillStyle = color; g.fillRect(x + 2, y - 17, 10, 7); };
    for (const q of v.freeYurts) if (q.known) { flag(q, '#8fe08a', q.id === picked); word(g, q.name, at(q)[0], at(q)[1] + 15, 12, '#ffffff'); } else { const [x, y] = at(q); if (q.id === picked) { g.strokeStyle = '#fff3cf'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); } word(g, '?', x, y + 6, 18, '#fff3cf'); }
    for (const q of v.oldHomes) { flag(q, q.dark ? '#7a4a80' : '#ffb45a', q.id === picked); word(g, q.name, at(q)[0], at(q)[1] + 15, 12, '#ffe0b0'); }
    const p = v.move ? v.movePoint(v.move.d) : { x: v.hx, y: v.hy }, [x, y] = at(p); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#ffe39a'; g.beginPath(); g.arc(x, y + 1, 2.8, 0, 7); g.fill(); word(g, v.move ? 'Kervan' : v.yurtName, x, y + 21, 13, '#ffe39a');
  }
  const mats = (o) => { const d = el('span', 'costs'); for (const [k, n] of Object.entries(o)) if (n > 0 && c.resName(k)) { const m = el('span', 'mat'); m.append(c.symbol(k), `${n} ${low(c.resName(k))}`); d.append(m); } return d; };
  const show = (q) => { const b = el('button', '', 'Haritada göster'); b.onclick = () => c.look(q.x, q.y); return b; };
  function landBox(root, d) { root.append(el('p', '', d.text)); if (d.good) root.append(el('p', 'good', `${d.good}.`), el('p', 'why', `${d.bad}.`)); }
  function yurtBox(root, q) {
    const v = w(), old = typeof q.id === 'string', d = LANDS[q.land]; root.append(el('h2', '', q.known || old ? q.name : d.name)); if (q.known || old) root.append(el('p', 'dim', `${d.name}, ${v.direction(q)} yönü.`)); landBox(root, d);
    if (old) { const built = q.b.filter((b) => b.built).length; root.append(el('p', '', q.folk.length ? `Burada ${q.folk.length} kişi kaldı: ${q.folk.slice(0, 5).map((o) => o.name).join(', ')}${q.folk.length > 5 ? '…' : ''}.` : 'Burada kimse kalmadı, yapılar her gün biraz yıpranıyor.'), el('p', 'dim', `${built} yapı duruyor. Dönerseniz yerinde bulursunuz.`)); if (Object.values(q.stock).some((n) => n > 0)) { const p = el('p'); p.append('Ambarında: ', mats(q.stock)); root.append(p); } if (q.dark) root.append(el('p', 'why', 'Karanlık burayı ele geçirdi.')); }
    if (!q.known && !old) { const can = v.canSeek(q.id), b = el('button', 'deed'); b.append(el('strong', '', 'Gözcü yolla'), el('span', '', can.ok ? 'Yurt yerini bulup bir iki güne döner' : `${can.reason}.`)); b.disabled = !can.ok; b.onclick = () => done(v.seekYurt(q.id)); root.append(el('p', 'dim', 'Köylüler bu toprakları yalnız anlatılardan biliyor.'), b); return; }
    root.append(show(q)); if (v.move) return; const plan = v.movePlan(some), can = v.canMove(q.id), staying = v.movePlan(true).stay.length; root.append(el('h2', '', 'Göç hazırlığı'), el('p', '', `Yol: ${timeText(v.moveTime(q))}.`));
    const who = el('div', 'aims'); for (const [on, name] of [[false, 'Hepimiz gidelim'], [true, 'Bir bölümü kalsın']]) { const b = el('button', some === on ? 'on' : '', name); b.disabled = on && !staying; if (b.disabled) b.title = 'Geride kalacak kadar kalabalık değilsiniz'; b.onclick = () => { some = on; c.redraw(); }; who.append(b); } root.append(who); if (some && plan.stay.length) root.append(el('p', 'dim', `${plan.stay.length} kişi eski ocakta kalır ve her sabah mal yollar.`));
    const count = {}; for (const b of plan.b) count[b.type] = (count[b.type] ?? 0) + 1; root.append(el('p', '', `Sökülüp taşınacak: ${Object.entries(count).map(([t, n]) => `${n} ${BUILDINGS[t].name}`).join(', ') || 'yapı yok'}.`)); const p = el('p'); p.append('Arabalara sığan: ', mats(plan.take)); root.append(p); if (Object.values(plan.leave).some((n) => n > 0)) { const o = el('p', 'dim'); o.append('Geride kalan: ', mats(plan.leave)); root.append(o); }
    const b = el('button', 'deed'); b.append(el('strong', '', `${q.name} yurduna göç et`), el('span', '', can.ok ? `Varınca karanlık ${MOVE.hide} gece izinizi bulamaz` : `${can.reason}.`)); b.disabled = !can.ok; b.onclick = () => { const r = v.moveTo(q.id, some); if (r.ok) { some = false; picked = null; c.close(); c.look(v.move.from.x, v.move.from.y); } done(r); }; root.append(b);
  }
  function homeBox(root) {
    const v = w(), m = v.move; if (m) { const d = el('div', 'cwork ask'); d.append(el('p', 'whead', m.camp ? 'Kervan konakladı' : 'Köy yolda'), el('p', '', `${m.name} yurduna gidiliyor. Yolun %${Math.min(99, Math.round((m.d / m.path.length) * 100))} kadarı bitti.`)); const b = el('button', '', 'Kervanı göster'); b.onclick = () => { const p = v.movePoint(m.d); c.look(p.x, p.y); c.close(); }; d.append(b); return root.append(d); }
    root.append(el('h2', '', v.yurtName)); landBox(root, v.homeLand); const why = v.moveReason(); if (why) root.append(el('p', 'why', why)); if (v.hidden) root.append(el('p', 'good', 'Karanlık izinizi kaybetti.')); root.append(el('p', 'dim', 'Haritada bir yurt seç. Soru işaretli yerlere önce gözcü yolla.'));
  }
  function page() {
    const v = w(), root = el('div', 'page council'); if (!v.lands) { root.append(el('p', 'lead', 'Bu harita göç için küçük. Yeni oyunda daha büyük bir harita seç.')); return root; }
    const cols = el('div', 'woecols realm'), left = el('div'), right = el('div', 'woeside'), cv = el('canvas', 'movemap'), all = [...v.freeYurts, ...v.oldHomes], q = all.find((o) => o.id === picked); if (!q) picked = null; root.append(el('p', 'lead', 'Ateşinizi alıp başka topraklara göçebilirsiniz. Eski yurt yerinde kalır, sonra geri dönebilirsiniz.')); draw(cv);
    cv.onclick = (e) => { const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * S, y = ((e.clientY - b.top) / b.height) * S; let best = null, near = 30; for (const o of all) { const [a, t] = at(o), n = Math.hypot(a - x, t - 4 - y); if (n < near) { near = n; best = o.id; } } picked = best === picked ? null : best; c.redraw(); }; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Toprakların haritası');
    const list = el('div', 'realmlist'); for (const o of all) { const b = el('button', o.id === picked ? 'on' : '', o.known || typeof o.id === 'string' ? o.name : `${LANDS[o.land].name} ?`); b.onclick = () => { picked = o.id === picked ? null : o.id; c.redraw(); }; list.append(b); } left.append(cv, list); if (q) yurtBox(right, q); else homeBox(right); cols.append(left, right); root.append(cols); return root;
  }
  return { box: page, pick: (id) => { picked = id; } };
}
