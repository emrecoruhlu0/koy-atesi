// Şehir ekranı: yerleşim rütbesi, ev sınıfları, kararlar, bütçe ve imar alanları. Ayrıca evin panelindeki "sınıf atlamak için" kutusu.
import { DEGREES, STUDY, SERVICES, BUDGET, SIGHTSEE, BUILDINGS, WARD_KINDS, PLATFORMS, FUNDS, RANKS_CITY, CLASSES, LAWS, ZONES } from './sim/data.js';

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
  function mayor(box) {
    const w = W(), m = w.city.mayor, card = el('div', 'mayor'); box.append(el('h2', '', 'Muhtar'));
    if (!w.civic || w.city.rank < 2) return void box.append(el('p', 'dim', 'Yerleşim Kasaba olunca halk her mevsim bir muhtar seçer.')); if (!m) return void box.append(el('p', 'dim', w.city.vote ? 'Seçim günü: karar kutusundan bir adayı destekleyebilirsin. Sandık akşam açılır.' : 'Muhtar yok, seçim yakında.'));
    const d = PLATFORMS[m.plat], p = w.pledge(), t = el('strong'); t.append(symbol(d.icon), c.nameLink(m.id, m.name), `, ${d.name}`); card.append(t, el('span', '', d.text), el('span', 'dim', `${m.all} oydan ${m.votes} tanesini aldı. Görevi ${Math.max(1, m.until - w.day)} gün sonra biter.`)); const line = el('span', m.kept ? 'plus' : ''); line.append(m.kept ? `✓ Sözünü tuttu: ${p.text}.` : `Sözü: ${p.text} (${p.now}/${p.need}). Tutulursa moral ve altın gelir, tutulmazsa mahalleler küser.`); card.append(line); box.append(card);
  }
  function wards(box) {
    const w = W(); if (!w.civic) return; box.append(el('h2', '', 'Mahalleler')); if (!w.hoods.length) return void box.append(el('p', 'dim', 'Birbirine yakın üç ev bir mahalle olur. Mahalleler sabahları kurulur.'));
    box.append(el('p', 'dim', 'Her mahallenin karakteri çevresindeki binalardan gelir. Küsen mahalle iş bırakabilir, mutlu olan köye imece yapar.')); const row = el('div', 'wards');
    for (const q of w.hoods) {
      const d = el('div', q.strike >= w.day || q.joy < 30 ? 'bad' : ''), k = WARD_KINDS[q.kind], h = el('strong'), n = w.wardFolk(q).length, mood = w.wardMood(q).sort((a, b) => a[1] - b[1]), worst = mood[0]?.[1] < 0 ? mood[0] : null, best = mood.at(-1)?.[1] > 0 ? mood.at(-1) : null, count = w.wardCount(q);
      if (k) h.append(symbol(k.icon)); h.append(q.name); const go = el('button', '', 'Göster'), re = el('button', 'quiet', 'Başka ad'); go.onclick = () => c.look(q.x, q.y); re.onclick = () => { w.renameWard(q); c.redraw(); c.refresh(); };
      const near = Object.entries(WARD_KINDS).map(([id, o]) => [o, o.need - count[id]]).filter(([, m]) => m > 0).sort((a, b) => a[1] - b[1])[0];
      d.append(h, el('span', 'dim', `${w.wardHomes(q).length} ev, ${n} kişi`), bar(q.joy / 100), el('span', '', `${w.joyWord(q)} (${Math.round(q.joy)})`), el('span', 'dim', k ? `${k.name} mahallesi: ${k.text}` : near ? `Karakteri yok. ${near[0].name} mahallesi olmasına ${near[1]} bina kaldı.` : ''));
      if (best) d.append(el('span', 'plus', `Seviyor: ${best[0].toLocaleLowerCase('tr')} (+${best[1]})`)); if (worst) d.append(el('span', 'flaw', `Derdi: ${worst[0].toLocaleLowerCase('tr')} (−${-worst[1]})`)); const r = el('div', 'row'); r.append(go, re); d.append(r); row.append(d);
    } box.append(row);
  }
  function tourism(box) {
    const w = W(); if (!w.knows('inns')) return; const beds = w.beds(), wish = w.tourWish(), row = el('div', 'classrow'), card = (t, n, s) => { const d = el('div'); d.append(el('strong', '', t), el('b', '', String(n)), el('span', '', s)); row.append(d); };
    box.append(el('h2', '', 'Turizm')); if (!beds) return void box.append(el('p', 'dim', 'Turist ağırlamak için Şehir sekmesinden Otel kur.'));
    card('Turist', `${w.tourists.length}/${beds}`, w.tourists.length >= beds && wish > beds ? `${wish - beds} kişi yer bulamadı. Otel kur ya da yükselt.` : 'Dolu yatak ve toplam yatak'); card('Çekicilik', Math.round(w.charm()), 'Gezilecek yerler ve çeşitleri'); card('Ün', Math.round(w.fame), 'Çok yer gören turist ünü artırır, saldırı ve boş gezinti düşürür'); card('Bugünkü gelir', w.city.earn ?? 0, `Dün ${w.city.wasEarn ?? 0} altın`); box.append(row);
    const have = new Set(w.sightsee.map((b) => b.type)), want = Object.entries(SIGHTSEE).filter(([t]) => !have.has(t) && !w.techGate(BUILDINGS[t]) && !(BUILDINGS[t].age > w.age)).sort((a, b) => b[1][0] - a[1][0]).slice(0, 4).map(([t]) => BUILDINGS[t].name); if (want.length) box.append(el('p', 'dim', `Turist çekecek yeni yerler: ${want.join(', ')}.`));
  }
  function laws(box) {
    const w = W(), bill = w.cityBill(), tax = w.has('market') ? w.taxOf() : 0, row = el('div', 'paths laws'); box.append(el('h2', '', 'Kararlar'));
    box.append(el('p', 'dim', w.civic ? `${w.city.laws.length}/${w.lawSlots} hak kullanılıyor. Rütbe yükseldikçe hak artar.` : 'Karar almak için Belediye gerekli.'));
    for (const [id, l] of Object.entries(LAWS)) { const on = w.city.laws.includes(id), b = el('button', on ? 'on' : ''), t = el('strong'); t.append(symbol(l.icon), l.name); b.append(t, el('span', '', l.text), el('span', 'fee', l.cost ? `Günde ${w.lawCost(id)} altın` : 'Ücretsiz')); b.setAttribute('aria-pressed', on); b.disabled = !w.civic || (!on && w.city.laws.length >= w.lawSlots); b.onclick = () => { const r = w.setLaw(id); c.sound(r.ok ? 'place' : 'no'); c.redraw(); c.refresh(); }; row.append(b); }
    const p = el('p', 'budget'); p.append(symbol('gold'), `Hazinede ${Math.floor(w.res.gold)}. Yarın sabah: vergi +${tax}, kararlar −${bill.laws}, binalar −${bill.care}, hizmetler −${bill.svc}${bill.pay ? `, maaşlar −${bill.pay}` : ''}. `, el('b', tax >= bill.sum ? 'plus' : 'flaw', `Fark ${tax >= bill.sum ? '+' : '−'}${Math.abs(tax - bill.sum)}`)); box.append(row, p);
    if (w.city.poor === w.day) box.append(el('p', 'flaw', 'Bu sabah altın yetmedi, bugün kararlar işlemiyor.'));
  }
  function services(box) {
    const w = W(), most = w.serviceMost, row = el('div', 'paths laws services'); box.append(el('h2', '', 'Belediye bütçesi'), el('p', 'dim', w.civic ? `Hizmetlere her gün altın ayır. Rütben en çok ${most}. düzeye izin veriyor. Toplam günde ${w.servicesCost()} altın.` : 'Bütçe için Belediye gerekli.'));
    for (const [id, s] of Object.entries(SERVICES)) {
      const lv = w.city.budget?.[id] ?? 0, d = el('div', lv ? 'on' : ''), t = el('strong'), set = (n) => () => { const r = w.setService(id, n); c.sound(r.ok ? 'place' : 'no'); c.redraw(); c.refresh(); }, step = el('div', 'steps'); t.append(symbol(s.icon), s.name);
      for (let k = 0; k <= BUDGET.most; k++) { const b = el('button', k === lv ? 'on' : '', k ? String(k) : 'Yok'); b.disabled = !w.civic || k > most; b.setAttribute('aria-pressed', k === lv); b.setAttribute('aria-label', `${s.name}: ${k ? `${k}. düzey` : 'yok'}`); b.onclick = set(k); step.append(b); }
      d.append(t, el('span', '', s.text), step, el('span', 'fee', lv ? `Günde ${w.serviceCost(id)} altın` : `Düzeyi günde ${w.serviceCost(id, 1)} altın`)); row.append(d);
    } box.append(row);
    if (w.litters) { const h = w.homes, dirty = h.filter((b) => b.trash >= 2).length; box.append(el('p', dirty > h.length / 4 ? 'flaw' : 'dim', dirty ? `${dirty} evin önünde çöp var. Bu sabah ocaklar ${Math.round(w.city.took ?? 0)} birim topladı.` : 'Sokaklar temiz.')); }
  }
  function degrees(box) {
    const w = W(); if (!w.knows('academy')) return; const row = el('div', 'classrow'), study = w.villagers.filter((v) => v.study).length; box.append(el('h2', '', 'Diplomalı meslekler'), el('p', 'dim', `Üniversiteye tıklayıp bölüm seç. Öğrenci başına ${STUDY.fee} altın, ${STUDY.days} gün sürer. Diplomalı köylü günde ${STUDY.wage} altın maaş alır.${study ? ` Şu an ${study} kişi okuyor.` : ''}`));
    for (const [k, d] of Object.entries(DEGREES)) { const n = w.villagers.filter((v) => v.degree === k).length, c = el('div', n ? '' : 'none'), t = el('strong'); t.append(symbol(d.icon), d.name); c.append(t, el('b', '', String(n)), el('span', '', d.text)); row.append(c); } box.append(row);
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
    /** Üniversitenin panelindeki bölüm düğmeleri. */
    courses(b, done) { const box = el('div', 'aims'); box.append(el('span', 'dim', 'Bölüm')); for (const [k, d] of Object.entries(DEGREES)) { const q = el('button', b.course === k ? 'on' : '', d.school); q.title = `${d.name}: ${d.text}`; q.onclick = () => { const r = W().setCourse(b, b.course === k ? null : k); c.sound(r.ok ? 'place' : 'no'); done(); }; box.append(q); } return box; },
    box() { const box = el('div', 'page city'); ranks(box); wards(box); mayor(box); homes(box); tourism(box); services(box); degrees(box); laws(box); funds(box); zones(box); return box; },
    /** Evin paneli: şimdiki sınıf, sıradaki sınıfın istekleri, mahalle değerinin dökümü. */
    home(b) {
      const w = W(), k = w.classOf(b), worth = w.worthOf(b), box = el('div', 'homeclass'), next = CLASSES[k + 1];
      if (!w.civic) return [];
      const head = el('p'); head.append(el('strong', '', CLASSES[k].name)); if (CLASSES[k].tax > 1) head.append(`: vergi ×${n1(CLASSES[k].tax)}, oturanlar %${Math.round(CLASSES[k].work * 100)} hızlı çalışır.`); box.append(head);
      if (next) { const need = w.homeNeeds(b, k + 1, worth.v), all = need.every((q) => q.ok); box.append(el('p', 'dim', all ? `Her şey hazır: ${w.canRefine(k + 1) ? `${b.rise > 0 ? 'yarın' : 'iki'} sabah${b.rise > 0 ? '' : ' sonra'} ${next.name.toLocaleLowerCase('tr')} olur.` : 'malzeme bekliyor.'}` : `${next.name} olması için:`), checks(need), costs(k + 1)); }
      const q = w.wardOf(b); if (q) box.append(el('p', 'dim', `${q.name} mahallesi: ${w.joyWord(q).toLocaleLowerCase('tr')}.`));
      if (b.rise < 0) box.append(el('p', 'flaw', 'Bir şeyler eksildi. Böyle sürerse ev sınıf düşer.'));
      const d = el('details'), s = el('summary', '', `Mahalle değeri ${n1(worth.v)}`); d.open = c.openWorth.on; d.ontoggle = () => { c.openWorth.on = d.open; }; d.append(s); for (const [name, v] of worth.list) { const p = el('p', v < 0 ? 'flaw' : 'plus'); p.append(el('span', '', name), el('b', '', `${v > 0 ? '+' : '−'}${n1(Math.abs(v))}`)); d.append(p); } if (!worth.list.length) d.append(el('p', 'dim', 'Yakında değer katan bir şey yok.')); box.append(d);
      return [box];
    },
  };
}
