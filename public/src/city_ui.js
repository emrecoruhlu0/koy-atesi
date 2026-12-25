// Şehir ekranı: yerleşim rütbesi, ev sınıfları, kararlar, bütçe ve imar alanları. Ayrıca evin panelindeki "sınıf atlamak için" kutusu.
import { FUNDS, RANKS_CITY, CLASSES, LAWS, ZONES } from './sim/data.js';

export function cityUi(c) {
  const { el, symbol, bar } = c, W = () => c.world(), n1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  const checks = (list) => { const ul = el('ul', 'checks'); for (const q of list) ul.append(el('li', q.ok ? 'ok' : '', `${q.ok ? '✓' : '·'} ${q.text}`)); return ul; };
  const costs = (k) => { const row = el('span', 'costs'), w = W(); for (const [g, n] of Object.entries(w.classCost(k))) { const m = el('span', `mat${w.res[g] < n ? ' no' : ''}`); m.append(symbol(g), `${n} ${c.resName(g)}`); row.append(m); } return row; };

  /** Rütbe çizgisi ve sıradaki rütbenin hedefleri. */
  function ranks(box) {
    const w = W(), line = el('ol', 'ages ranks'), goals = w.rankGoals();
    RANKS_CITY.forEach((r, i) => { const li = el('li', i < w.city.rank ? 'past' : i === w.city.rank ? 'now' : ''); li.append(el('strong', '', r.name), el('span', '', r.text)); line.append(li); });
    box.append(line); if (!goals) return void box.append(el('p', 'lead', 'Yerleşim en yüksek rütbeye ulaştı.'));
    const next = RANKS_CITY[w.city.rank + 1], grid = el('div', 'goals'); box.append(el('h2', '', `${next.name} olmak için`));
    for (const g of goals) { const b = el('button', g.done ? 'ok' : ''); b.append(el('span', '', `${g.done ? '✓ ' : ''}${g.text}`), el('b', '', `${Math.min(g.now, g.need)}/${g.need}`), bar(g.now / g.need)); b.disabled = g.done || (g.go === 'class' && !w.civic); b.onclick = () => (g.go === 'class' ? c.showLayer('worth') : c.goal(g.go)); grid.append(b); }
    box.append(grid);
  }
  function homes(box) {
    const w = W(), all = w.homes, row = el('div', 'classrow'); box.append(el('h2', '', 'Evler'));
    if (!w.civic) return void box.append(el('p', 'dim', w.knows('council') ? 'Evlerin sınıf atlaması için Belediye kur. Köy sekmesinin yanındaki Şehir sekmesinde.' : 'Evler, Belediye kurulunca sınıf atlamaya başlar. Belediyeyi Köy Meclisi buluşu açar.'));
    CLASSES.forEach((k, i) => { const m = all.filter((b) => w.classOf(b) === i), p = m.reduce((s, b) => s + w.residents(b).length, 0), d = el('div', m.length ? '' : 'none'); d.append(el('strong', '', k.name), el('b', '', String(m.length)), el('span', '', `${p} kişi, vergi ×${n1(k.tax)}, iş +%${Math.round(k.work * 100)}`)); row.append(d); }); box.append(row);
    const lack = {}, near = all.filter((b) => w.residents(b).length).map((b) => [b, w.homeAim(b), w.classOf(b)]);
    for (const [b, aim, k] of near) if (aim <= k && k + 1 < CLASSES.length) for (const q of w.homeNeeds(b, k + 1)) if (!q.ok) { const t = q.text.replace(/ \(şimdi.*/, ''); (lack[t] ??= []).push(b); }
    const list = Object.entries(lack).sort((a, b) => b[1].length - a[1].length).slice(0, 6); if (list.length) box.append(el('p', 'dim', 'Evlerin yükselmesini en çok tutan eksikler. Tıklayınca o evlerden birine gider.'));
    const wrap = el('div', 'goals'); for (const [t, bs] of list) { const b = el('button'); b.append(el('span', '', t), el('b', '', `${bs.length} ev`)); b.onclick = () => c.show(bs[0]); wrap.append(b); } box.append(wrap);
  }
  function laws(box) {
    const w = W(), bill = w.cityBill(), tax = w.has('market') ? w.taxOf() : 0, row = el('div', 'paths laws'); box.append(el('h2', '', 'Kararlar'));
    box.append(el('p', 'dim', w.civic ? `${w.city.laws.length}/${w.lawSlots} hak kullanılıyor. Rütbe yükseldikçe hak artar.` : 'Karar almak için Belediye gerekli.'));
    for (const [id, l] of Object.entries(LAWS)) { const on = w.city.laws.includes(id), b = el('button', on ? 'on' : ''), t = el('strong'); t.append(symbol(l.icon), l.name); b.append(t, el('span', '', l.text), el('span', 'fee', l.cost ? `Günde ${w.lawCost(id)} altın` : 'Ücretsiz')); b.setAttribute('aria-pressed', on); b.disabled = !w.civic || (!on && w.city.laws.length >= w.lawSlots); b.onclick = () => { const r = w.setLaw(id); c.sound(r.ok ? 'place' : 'no'); c.redraw(); c.refresh(); }; row.append(b); }
    const p = el('p', 'budget'); p.append(symbol('gold'), `Hazinede ${Math.floor(w.res.gold)}. Yarın sabah: vergi +${tax}, kararlar −${bill.laws}, binalar −${bill.care}. `, el('b', tax >= bill.sum ? 'plus' : 'flaw', `Fark ${tax >= bill.sum ? '+' : '−'}${Math.abs(tax - bill.sum)}`)); box.append(row, p);
    if (w.city.poor === w.day) box.append(el('p', 'flaw', 'Bu sabah altın yetmedi, bugün kararlar işlemiyor.'));
  }
  function funds(box) {
    const w = W(), row = el('div', 'paths laws'); box.append(el('h2', '', 'Yatırımlar'), el('p', 'dim', 'Biriken altını bir seferlik işlere harca. Her alışta bedel artar.'));
    for (const [id, f] of Object.entries(FUNDS)) { const q = w.canFund(id), b = el('button', q.ok ? 'ready' : ''), t = el('strong'); t.append(symbol(f.icon), f.name); b.append(t, el('span', '', f.text), el('span', 'fee', q.ok || q.reason.includes('altın') ? `${w.fundCost(id)} altın` : `${q.reason}.`)); b.disabled = !q.ok; b.onclick = () => { const r = w.fund(id); c.sound(r.ok ? 'built' : 'no'); c.redraw(); c.refresh(); }; row.append(b); } box.append(row);
  }
  function zones(box) {
    const w = W(), can = w.canZone(), row = el('div', 'paths'); box.append(el('h2', '', 'İmar alanları')); if (!can.ok) box.append(el('p', 'dim', `${can.reason}.`));
    ZONES.forEach((z, i) => { if (!z) return; const b = el('button', can.ok ? 'ready' : ''), t = el('strong'), s = el('i', 'swatch'); s.style.background = z.color; t.append(s, z.name); b.append(t, el('span', '', z.text), el('span', 'fee', `${w.zoneTiles[i].length} kare boyalı`)); b.disabled = !can.ok; b.onclick = () => c.paint(i); row.append(b); }); box.append(row);
  }
  return {
    box() { const box = el('div', 'page city'); ranks(box); homes(box); laws(box); funds(box); zones(box); return box; },
    /** Evin paneli: şimdiki sınıf, sıradaki sınıfın istekleri, mahalle değerinin dökümü. */
    home(b) {
      const w = W(), k = w.classOf(b), worth = w.worthOf(b), box = el('div', 'homeclass'), next = CLASSES[k + 1];
      if (!w.civic) return [];
      const head = el('p'); head.append(el('strong', '', CLASSES[k].name)); if (CLASSES[k].tax > 1) head.append(`: vergi ×${n1(CLASSES[k].tax)}, oturanlar %${Math.round(CLASSES[k].work * 100)} hızlı çalışır.`); box.append(head);
      if (next) { const need = w.homeNeeds(b, k + 1, worth.v), all = need.every((q) => q.ok); box.append(el('p', 'dim', all ? `Her şey hazır: ${w.canRefine(k + 1) ? `${b.rise > 0 ? 'yarın' : 'iki'} sabah${b.rise > 0 ? '' : ' sonra'} ${next.name.toLocaleLowerCase('tr')} olur.` : 'malzeme bekliyor.'}` : `${next.name} olması için:`), checks(need), costs(k + 1)); }
      if (b.rise < 0) box.append(el('p', 'flaw', 'Bir şeyler eksildi. Böyle sürerse ev sınıf düşer.'));
      const d = el('details'), s = el('summary', '', `Mahalle değeri ${n1(worth.v)}`); d.open = c.openWorth.on; d.ontoggle = () => { c.openWorth.on = d.open; }; d.append(s); for (const [name, v] of worth.list) { const p = el('p', v < 0 ? 'flaw' : 'plus'); p.append(el('span', '', name), el('b', '', `${v > 0 ? '+' : '−'}${n1(Math.abs(v))}`)); d.append(p); } if (!worth.list.length) d.append(el('p', 'dim', 'Yakında değer katan bir şey yok.')); box.append(d);
      return [box];
    },
  };
}
