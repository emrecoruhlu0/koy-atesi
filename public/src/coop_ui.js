// Birlikte oynama ekranı: oda açma ve katılma kartı, sağ üstteki oyuncu listesi, sohbet ve öteki oyuncuların imleçleri.
const COLORS = ['#f0b35a', '#6fc3e8', '#a6d66f', '#e88ab0', '#c7a2f0', '#f08a62'], NAME_KEY = 'koyatesi.oyuncu';
const colorOf = (id) => COLORS[(id - 1) % COLORS.length];

export function coopUi(c) {
  const { el, net } = c, box = el('div'), marks = el('div'); box.id = 'coop'; box.className = 'panel'; box.hidden = true; marks.id = 'coopMarks'; document.body.append(marks, box);
  const list = el('div', 'folkline'), say = el('input'), note = el('span', 'dim'); say.placeholder = 'Mesaj yaz'; say.maxLength = 200; say.setAttribute('aria-label', 'Mesaj yaz');
  say.onkeydown = (e) => { e.stopPropagation(); if (e.code === 'Escape') say.blur(); if (e.code === 'Enter') { net.chat(say.value); say.value = ''; say.blur(); } };
  box.append(list, note, say);
  const pins = new Map(); let sent = 0, last = '';

  let name = ''; try { name = localStorage.getItem(NAME_KEY) ?? ''; } catch { /* depolama kapalı */ }
  const nameBox = () => { const l = el('label', 'coopfield', 'Adın'), i = el('input'); i.value = name; i.maxLength = 20; i.placeholder = 'Oyuncu'; i.oninput = () => { name = i.value; try { localStorage.setItem(NAME_KEY, name); } catch { /* depolama kapalı */ } }; i.onkeydown = (e) => e.stopPropagation(); l.append(i); return l; };
  const why = { yok: 'Bu kodla açık bir oda yok.', dolu: 'Oda dolu.' };

  /** Oda açıkken: kod, adres ve oyuncular. */
  function roomCard() {
    const b = el('div', 'coopcard'), code = el('p', 'coopcode', net.code); b.append(code);
    if (net.host) {
      const links = net.links.length ? net.links : [location.origin];
      b.append(el('p', '', net.links.length ? 'Aynı ağdaki arkadaşın bu adresi açsın ya da menüden Birlikte oyna deyip kodu yazsın:' : 'Bu sunucu yalnız bu bilgisayara açık. Başka bilgisayardan girilsin diye HOST=0.0.0.0 ile başlat.'));
      for (const l of links) { const url = `${l}/#oda=${net.code}`, q = el('button', 'wide', url); q.title = 'Adresi kopyala'; q.onclick = async () => { try { await navigator.clipboard.writeText(url); c.message('Adres kopyalandı.', 'good'); } catch { c.message('Kopyalanamadı, adresi elle yaz.', 'warning'); } }; b.append(q); }
    }
    const ul = el('ul'); for (const f of net.folk) { const li = el('li', '', f.name + (f.host ? ' (ev sahibi)' : '')); li.style.color = colorOf(f.id); ul.append(li); } b.append(ul);
    b.append(el('p', 'dim', 'Köy ve malzeme ortaktır, hız da öyle: biri durdurunca herkes durur. Köyü yalnız ev sahibinin oyunu kaydeder.'));
    c.card('Birlikte oyna', net.host ? 'Odan açık.' : `${net.hostName()} kişisinin köyündesin.`, b, [['Oyuna dön', c.close], [net.host ? 'Odayı kapat' : 'Odadan ayrıl', () => { const h = net.host; net.leave(); if (h) { c.close(); c.message('Oda kapandı, köyün sende.', 'info'); } }]]);
  }
  async function open(code = '') {
    if (net.on) return roomCard();
    const b = el('div', 'coopcard'), out = el('p', 'warn'), field = el('label', 'coopfield', 'Oda kodu'), i = el('input'); i.value = code; i.maxLength = 5; i.autocapitalize = 'characters'; i.placeholder = 'ABCDE'; field.append(i); out.setAttribute('role', 'status');
    const run = async (f) => { out.textContent = 'Bağlanıyor…'; try { const q = await f(); out.textContent = q?.ok ? '' : why[q?.why] ?? 'Bağlanılamadı.'; return q?.ok; } catch (e) { console.error(e); out.textContent = 'Sunucuya ulaşılamadı.'; return false; } };
    const join = () => run(() => net.join(i.value.trim().toUpperCase(), name)).then((ok) => { if (ok && !net.live) out.textContent = 'Köy yükleniyor…'; });
    const host = async () => { if (!c.ready() && !c.resumeSaved()) { out.textContent = 'Önce Yeni oyun ile bir köy kur, sonra odayı aç.'; return; } if (await run(() => net.open(name))) roomCard(); };
    i.onkeydown = (e) => { e.stopPropagation(); if (e.code === 'Enter') join(); };
    b.append(nameBox(), field, out);
    c.card('Birlikte oyna', 'Aynı köyü birkaç kişi birlikte yönetin. Biri oda açar, ötekiler kodla katılır.', b, [['Odaya katıl', join], ['Köyümde oda aç', host], ['Geri', c.menu]]);
    if (!(await net.line.there()) && b.isConnected) { out.textContent = 'Birlikte oynamak için oyun kendi sunucusundan açılmalı (npm start). Bu sayfada sunucu yok.'; for (const q of [...b.parentElement.querySelectorAll('.actions button')].slice(0, 2)) q.disabled = true; } else if (code && b.isConnected) i.focus();
  }

  function draw() {
    box.hidden = !net.on; document.body.classList.toggle('coop', net.on); if (!net.on) { for (const p of pins.values()) p.remove(); pins.clear(); return; }
    list.replaceChildren(...net.folk.map((f) => { const q = el('button', '', f.name); q.style.borderColor = colorOf(f.id); q.title = f.id === net.id ? 'Sen' : `${f.name} nereye bakıyor?`; q.onclick = () => { const p = net.cursors.get(f.id); if (p) c.look(p.x, p.y); q.blur(); }; return q; }));
    const q = el('button', 'code', net.code); q.title = 'Oda'; q.onclick = () => { q.blur(); roomCard(); }; list.append(q);
  }
  function frame() {
    if (!net.on) return; net.flush(); const now = performance.now(), h = c.view.hover;
    if (h && now - sent > 150) { const k = `${h.x.toFixed(1)}/${h.y.toFixed(1)}`; if (k !== last) { last = k; sent = now; net.point(h.x, h.y); } }
    const text = net.stalled ? (net.live ? 'Ev sahibi bekleniyor…' : 'Köy yükleniyor…') : ''; if (note.textContent !== text) note.textContent = text;
    for (const f of net.folk) {
      if (f.id === net.id) continue; const p = net.cursors.get(f.id); let d = pins.get(f.id);
      if (!d) { d = el('div', '', f.name); d.style.setProperty('--c', colorOf(f.id)); marks.append(d); pins.set(f.id, d); }
      d.hidden = !p || now - p.t > 20000; if (!d.hidden) d.style.transform = `translate(${Math.round((p.x - c.renderer.cam.x) * c.renderer.px + innerWidth / 2)}px, ${Math.round((p.y - c.renderer.cam.y) * c.renderer.px + innerHeight / 2)}px)`;
    }
    for (const [id, d] of pins) if (!net.folk.some((f) => f.id === id)) { d.remove(); pins.delete(id); }
  }
  /** Konuk için oda bitti. */
  function ended(reason) {
    if (reason !== 'kapandi') return c.menu();
    c.card('Oda kapandı', 'Ev sahibi ayrıldı ya da bağlantı koptu.', el('p', 'dim', 'Köyü tek başına sürdürürsen bu tarayıcıdaki kendi kaydının yerine geçer.'), [['Ana menü', c.menu], ['Köyü tek başıma sürdür', c.keep]]);
  }
  return { open: () => open(), draw, frame, ended, link(hash) { const m = /^#oda=([A-Za-z0-9]{5})$/.exec(hash ?? ''); if (m && !net.on) open(m[1].toUpperCase()); } };
}
