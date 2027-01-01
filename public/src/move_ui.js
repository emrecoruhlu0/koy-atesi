// Göç ekranı: bütün haritanın toprakları, bilinen yurtlar, kardeş yurtlar, yoldakiler ve kervanın yolu. Dünyayı yalnız komutlarla değiştirir.
import { LANDS, LAND_IDS } from './sim/lands.js';
import { MOVE } from './sim/migrate.js';
import { AIMS, PACTS, SISTER } from './sim/sister.js';
import { BUILDINGS, FOREST, N, STONE, TIME, WATER } from './sim/data.js';

const S = 640, INK = '#17130f';
export function moveUi(c) {
  const { el } = c, w = () => c.world(); let picked = null, mode = 'all', chosen = new Set(), ground = null, key = '';
  const choose = (id) => { picked = id; mode = 'all'; chosen = new Set(); };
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
    for (const q of v.oldHomes) if (q.folk.length && q.way?.length && !v.move) { g.strokeStyle = '#ffd58ac0'; g.lineWidth = 2; g.setLineDash([3, 4]); g.beginPath(); q.way.forEach((i, j) => { if (j % 5 === 0) g[j ? 'lineTo' : 'moveTo'](((i % N) / N) * S, (((i / N) | 0) / N) * S); }); g.stroke(); g.setLineDash([]); }
    for (const e of v.errands) { const p = v.errandPoint(e); if (!p) continue; const [x, y] = at(p); g.fillStyle = INK; g.fillRect(x - 4, y - 4, 8, 8); g.fillStyle = e.us ? '#8fd0ff' : '#ffd58a'; g.fillRect(x - 2.5, y - 2.5, 5, 5); }
    const flag = (q, color, on) => { const [x, y] = at(q); if (on) { g.strokeStyle = '#fff3cf'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); } g.fillStyle = INK; g.fillRect(x - 1, y - 18, 3, 19); g.fillRect(x, y - 19, 14, 11); g.fillStyle = color; g.fillRect(x + 2, y - 17, 10, 7); };
    for (const q of v.freeYurts) if (q.known) { flag(q, '#8fe08a', q.id === picked); word(g, q.name, at(q)[0], at(q)[1] + 15, 12, '#ffffff'); } else { const [x, y] = at(q); if (q.id === picked) { g.strokeStyle = '#fff3cf'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); } word(g, '?', x, y + 6, 18, '#fff3cf'); }
    for (const q of v.oldHomes) { flag(q, q.dark ? '#7a4a80' : q.folk.length ? '#ff8a3c' : '#b9a58a', q.id === picked); word(g, q.name, at(q)[0], at(q)[1] + 15, 12, '#ffe0b0'); }
    const p = v.move ? v.movePoint(v.move.d) : { x: v.hx, y: v.hy }, [x, y] = at(p); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#ff9a3c'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#ffe39a'; g.beginPath(); g.arc(x, y + 1, 2.8, 0, 7); g.fill(); word(g, v.move ? 'Kervan' : v.yurtName, x, y + 21, 13, '#ffe39a');
  }
  const mats = (o) => { const d = el('span', 'costs'); for (const [k, m0] of Object.entries(o)) for (const n of [Math.floor(m0)]) if (n > 0 && c.resName(k)) { const m = el('span', 'mat'); m.append(c.symbol(k), `${n} ${low(c.resName(k))}`); d.append(m); } return d; };
  const show = (q) => { const b = el('button', '', 'Haritada göster'); b.onclick = () => c.look(q.x, q.y); return b; };
  function landBox(root, d) { root.append(el('p', '', d.text)); if (d.good) root.append(el('p', 'good', `${d.good}.`), el('p', 'why', `${d.bad}.`)); }
  const btn = (label, note, can, go) => { const b = el('button', 'deed'); b.append(el('strong', '', label), el('span', '', can.ok ? note : `${can.reason}.`)); b.disabled = !can.ok; b.onclick = () => done(go()); return b; };
  const tabs = (list, now, go) => { const d = el('div', 'aims'); for (const [k, name, title, off] of list) { const b = el('button', now === k ? 'on' : '', name); if (title) b.title = title; b.disabled = !!off; b.onclick = () => go(k); d.append(b); } return d; };
  /** Köylü seçme: bir ada basınca eşi ve çocukları da seçilir. */
  function folkPick(root, can = () => true) {
    const v = w(), d = el('div', 'folkpick'); for (const o of [...v.villagers].sort((a, b) => (a.home || 1e9) - (b.home || 1e9) || a.id - b.id)) { const b = el('button', chosen.has(o.id) ? 'on' : '', v.isChild(o) ? `${o.name} (çocuk)` : o.name); b.disabled = !can(o); b.title = 'Eşi ve çocukları onunla gelir'; b.onclick = () => { const on = chosen.has(o.id); for (const q of v.kinGroup([o.id])) if (on) chosen.delete(q.id); else chosen.add(q.id); c.redraw(); }; d.append(b); } root.append(d);
  }
  /** Oturulan kardeş yurt: hâli, haberleri, paylaşma ve yardımlaşma. */
  function sisterBox(root, q) {
    const v = w(), kids = q.folk.filter((o) => v.isChild(o)).length, days = v.sisterDays(q), ago = v.day - q.heard, roles = {}; for (const [, k] of v.sisterRoles(q)) roles[k] = (roles[k] ?? 0) + 1; const ROLE = { food: 'çiftçi', guard: 'nöbetçi', build: 'yapıcı', wood: 'oduncu', stone: 'taşçı' };
    root.append(el('p', '', `${q.folk.length} kişi yaşıyor${kids ? `, ${kids} tanesi çocuk` : ''}. ${days >= 1 ? `Yiyecekleri ${Math.floor(days)} gün yeter.` : 'Yiyecekleri bugünü zor çıkarır.'}`), el('p', 'dim', `Bugün: ${Object.entries(roles).map(([k, n]) => `${n} ${ROLE[k]}`).join(', ') || 'herkes yolda'}. ${q.b.filter((b) => b.built).length} yapı${q.site ? `, ${low(BUILDINGS[q.site.type].name)} kuruyorlar` : ''}.`));
    const st = el('p'); st.append('Ambarında: ', mats(q.stock)); root.append(st); const bar = el('div', 'bondbar'), fill = el('i'); fill.style.width = `${q.bond}%`; bar.append(fill); root.append(el('p', '', `Gönül bağı: ${v.bondWord(q)}. ${ago < 1 ? 'Bugün haber geldi.' : `Son haber ${ago} gün önce.`}`), bar);
    if (q.raid) root.append(el('p', 'why', 'Bu gece saldırı bekliyorlar.')); if (q.hungry) root.append(el('p', 'why', 'Açlar, yiyecek bekliyorlar.'));
    for (const e of v.errands.filter((o) => o.home === q.id)) root.append(el('p', 'dim', e.dir > 0 ? `${e.who.length ? `${e.who.length} kişi` : 'Bir taşıyıcı'} oraya gidiyor.` : `${e.who.length ? `${e.who.length} kişi` : 'Bir taşıyıcı'} köye geliyor.`));
    root.append(el('h2', '', 'Paylaşma'), tabs(Object.entries(PACTS).map(([k, d]) => [k, d.name, d.text]), q.pact, (k) => done(v.setPact(q.id, k))), el('p', 'dim', PACTS[q.pact].text), el('h2', '', 'Neye ağırlık versinler?'), tabs(Object.entries(AIMS), q.aim, (k) => done(v.setSisterAim(q.id, k))));
    const way = v.errandTime(q), food = Math.floor(v.foodIn(v.res)); root.append(el('h2', '', 'Yardım yolla'), el('p', 'dim', `Yol: ${timeText(way)}.`)); const give = el('div', 'aims'); for (const [k, name, n] of [['meal', 'yiyecek', SISTER.pack], ['wood', 'odun', 30], ['stone', 'taş', 30]]) { const can = v.canSendAid(q.id, { [k]: n }), b = el('button', '', `${n} ${name}`); b.disabled = !can.ok; b.title = can.ok ? (k === 'meal' ? `Ambarımızda ${food} birim yiyecek var` : '') : can.reason; b.onclick = () => done(v.sendAid(q.id, { [k]: n })); give.append(b); } root.append(give);
    root.append(el('h2', '', 'Onlardan iste'), el('p', 'dim', v.hasSmoke(q) ? 'Duman işaretiyle haber anında ulaşır.' : 'Bir haberci gidip döner. İki yurtta da Gözcü Kulesi olursa haber dumanla anında ulaşır.')); const ask = el('div', 'aims two'); for (const [k, name] of [['meal', 'Yiyecek'], ['wood', 'Odun'], ['stone', 'Taş'], ['guard', 'Gönüllü bekçi']]) { const can = v.canAskSister(q.id, k), b = el('button', '', name); b.disabled = !can.ok; if (!can.ok) b.title = can.reason; b.onclick = () => done(v.askSister(q.id, k)); ask.append(b); } root.append(ask);
    const help = v.helpers(); root.append(el('h2', '', 'Gidip gelenler'), btn('İki kişi yardıma gitsin', 'İki gece orada nöbet tutup dönerler', v.canSendFolk(q.id, help, 'guard'), () => v.sendFolk(q.id, help, 'guard')), btn('Bir aileyi köye çağır', 'Gelip bizimle yaşarlar', v.canCallFolk(q.id), () => v.callFolk(q.id)), btn('Hepsini köye çağır', 'Yurt boşalır, yapılar yerinde kalır', v.canCallFolk(q.id, true), () => v.callFolk(q.id, true)));
    const told = q.news.filter((n) => !n.fresh).slice(-5).reverse(); if (told.length) { root.append(el('h2', '', 'Gelen haberler')); for (const n of told) root.append(el('p', 'dim', `${n.day}. gün: ${n.text}`)); }
  }
  function yurtBox(root, q) {
    const v = w(), old = typeof q.id === 'string', d = LANDS[q.land], live = old && q.folk.length && !q.dark; root.append(el('h2', '', q.known || old ? q.name : d.name)); if (q.known || old) root.append(el('p', 'dim', `${d.name}, ${v.direction(q)} yönü.`)); if (!live) landBox(root, d);
    if (!q.known && !old) { root.append(el('p', 'dim', 'Köylüler bu toprakları yalnız anlatılardan biliyor.'), btn('Gözcü yolla', 'Yurt yerini bulup bir iki güne döner', v.canSeek(q.id), () => v.seekYurt(q.id))); return; }
    root.append(show(q)); if (live) sisterBox(root, q); else if (old) { root.append(el('p', '', 'Burada kimse kalmadı, yapılar her gün biraz yıpranıyor.'), el('p', 'dim', `${q.b.filter((b) => b.built).length} yapı duruyor. Dönerseniz yerinde bulursunuz.`)); if (Object.values(q.stock).some((n) => n >= 1)) { const p = el('p'); p.append('Ambarında: ', mats(q.stock)); root.append(p); } if (q.dark) root.append(el('p', 'why', 'Karanlık burayı ele geçirdi.')); }
    if (v.move) return; root.append(el('h2', '', 'Kim gitsin?'), tabs([['all', 'Hepimiz gidelim'], ['stay', 'Bir bölümü kalsın'], ['group', 'Yalnız bir grup gitsin']], mode, (k) => { mode = k; chosen = new Set((k === 'stay' ? v.stayers() : k === 'group' ? v.kinGroup(v.adults.filter((o) => v.canRoam(o) && !o.guard).slice(0, 4).map((o) => o.id)) : []).map((o) => o.id)); c.redraw(); }));
    for (const id of [...chosen]) if (!v.person(id)) chosen.delete(id); const ids = [...chosen];
    if (mode === 'group') {
      root.append(el('p', '', live ? 'Köy yerinde kalır, seçtiklerin buraya yerleşir.' : 'Köy yerinde kalır, seçtiklerin burada kardeş bir yurt kurar. Yanlarına biraz yiyecek, odun ve taş alırlar.')); folkPick(root, (o) => v.canRoam(o));
      const can = v.canSendFolk(q.id, ids); root.append(btn(`${ids.length} kişiyi yolla`, `Yol: ${timeText(v.moveTime(q))}.`, can, () => { const r = v.sendFolk(q.id, ids); if (r.ok) { choose(null); c.close(); } return r; })); return;
    }
    const stay = mode === 'stay', plan = v.movePlan(stay ? ids : false), issue = stay && v.stayIssue(plan.stay), can = issue ? { ok: false, reason: issue } : v.canMove(q.id);
    if (stay) { root.append(el('p', '', `${plan.stay.length} kişi burada, ${v.yurtName} yurdunda kalır. Ocakları tütmeye devam eder, haberleşir ve yardımlaşırsınız.`), tabs([[0.25, 'Dörtte biri'], [0.5, 'Yarısı']], 0, (k) => { chosen = new Set(v.stayers(k).map((o) => o.id)); c.redraw(); }), el('p', 'dim', 'Kalacakları adlarına basarak seç.')); folkPick(root); }
    root.append(el('h2', '', 'Göç hazırlığı'), el('p', '', `Yol: ${timeText(v.moveTime(q))}.`)); const count = {}; for (const b of plan.b) count[b.type] = (count[b.type] ?? 0) + 1; root.append(el('p', '', `Sökülüp taşınacak: ${Object.entries(count).map(([t, n]) => `${n} ${BUILDINGS[t].name}`).join(', ') || 'yapı yok'}.`)); const p = el('p'); p.append('Arabalara sığan: ', mats(plan.take)); root.append(p); if (Object.values(plan.leave).some((n) => n > 0)) { const o = el('p', 'dim'); o.append(stay ? 'Kalanlara bırakılan: ' : 'Geride kalan: ', mats(plan.leave)); root.append(o); }
    root.append(btn(`${q.name} yurduna göç et`, `Varınca karanlık ${MOVE.hide} gece izinizi bulamaz`, can, () => { const r = v.moveTo(q.id, stay ? ids : false); if (r.ok) { choose(null); c.close(); if (v.move) c.look(v.move.from.x, v.move.from.y); } return r; }));
  }
  function homeBox(root) {
    const v = w(), m = v.move; if (m) { const d = el('div', 'cwork ask'); d.append(el('p', 'whead', m.camp ? 'Kervan konakladı' : 'Köy yolda'), el('p', '', `${m.name} yurduna gidiliyor. Yolun %${Math.min(99, Math.round((m.d / m.path.length) * 100))} kadarı bitti.`)); const b = el('button', '', 'Kervanı göster'); b.onclick = () => { const p = v.movePoint(m.d); c.look(p.x, p.y); c.close(); }; d.append(b); return root.append(d); }
    root.append(el('h2', '', v.yurtName)); landBox(root, v.homeLand); const why = v.moveReason(); if (why) root.append(el('p', 'why', why)); if (v.hidden) root.append(el('p', 'good', 'Karanlık izinizi kaybetti.')); for (const q of v.sisters) { const d = el('div', `cwork${q.raid || q.hungry ? ' ask' : ' good'}`), b = el('button', '', 'Aç'); d.append(el('p', 'whead', `Kardeş yurt: ${q.name}`), el('p', '', `${q.folk.length} kişi. Gönül bağı: ${v.bondWord(q)}.${q.raid ? ' Bu gece saldırı bekliyorlar.' : ''}${q.hungry ? ' Açlar.' : ''}`)); b.onclick = () => { choose(q.id); c.redraw(); }; d.append(b); root.append(d); } root.append(el('p', 'dim', 'Haritada bir yurt seç. Soru işaretli yerlere önce gözcü yolla.'));
  }
  function page() {
    const v = w(), root = el('div', 'page council'); if (!v.lands) { root.append(el('p', 'lead', 'Bu harita göç için küçük. Yeni oyunda daha büyük bir harita seç.')); return root; }
    const cols = el('div', 'woecols realm'), left = el('div', 'stick'), right = el('div', 'woeside'), cv = el('canvas', 'movemap'), all = [...v.freeYurts, ...v.oldHomes], q = all.find((o) => o.id === picked); if (!q) choose(null); root.append(el('p', 'lead', 'Hep birlikte göçebilir, bir bölümünüzü burada bırakabilir ya da yeni yurda yalnız bir grup yollayabilirsiniz. Ayrı düşenler haberleşir ve yardımlaşır.')); draw(cv);
    cv.onclick = (e) => { const b = cv.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * S, y = ((e.clientY - b.top) / b.height) * S; let best = null, near = 30; for (const o of all) { const [a, t] = at(o), n = Math.hypot(a - x, t - 4 - y); if (n < near) { near = n; best = o.id; } } choose(best === picked ? null : best); c.redraw(); }; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Toprakların haritası');
    const list = el('div', 'realmlist'); for (const o of all) { const b = el('button', o.id === picked ? 'on' : '', o.known || typeof o.id === 'string' ? o.name : `${LANDS[o.land].name} ?`); b.onclick = () => { choose(o.id === picked ? null : o.id); c.redraw(); }; list.append(b); } left.append(cv, list); if (q) yurtBox(right, q); else homeBox(right); cols.append(left, right); root.append(cols); return root;
  }
  return { box: page, pick: choose };
}
