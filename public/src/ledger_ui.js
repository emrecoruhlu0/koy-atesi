import { balance, LEDGER_DAYS, setWatch, timeline, watchReasons, WATCHES } from './sim/ledger.js';
import { ledgerChart, seasonOf } from './ledger_chart.js';
import { townView } from './town_view.js';

const metrics = [
  { key: 'people', name: 'Nüfus', compare: 'beds', second: 'Barınma kapasitesi', icon: 'pop', color: '#97d2b4', build: 'house', action: 'Ev kur' },
  { key: 'meals', name: 'Öğün', compare: 'need', second: 'Bir akşamlık ihtiyaç', icon: 'food', color: '#e2b76c', build: 'farm', action: 'Tarla kur' },
  { key: 'towers', name: 'Kuleler', icon: 'defence', color: '#92c5e6', build: 'archer', action: 'Okçu kulesi kur' },
  { key: 'mood', name: 'Moral', icon: 'mood', color: '#f3a8a0', build: 'garden', action: 'Bahçe kur' },
  { key: 'gold', name: 'Altın', icon: 'gold', color: '#f2d076', build: 'market', action: 'Pazar kur' },
];

const warnings = {
  food: ['Akşama yemek yetmezse', 'Bir akşamlık yemek kalmadı.'],
  homes: ['Evler dolarsa', 'Evler dolu.'],
  loss: ['Gece can veya yapı kaybında', 'Gece kayıp verdik.'],
};
export function watchMessage(w) {
  const reasons = watchReasons(w.ledger);
  if (!reasons.length) return '';
  const text = reasons.map(k => warnings[k][1]).join(' ');
  return `${text} Oyun duraklatıldı. Gidişatı görmek için J tuşuna bas.`;
}
const fmt = n => (Number(n.toFixed(1)) || 0).toLocaleString('tr');
const signed = n => (n >= 0.05 ? '+' : '') + fmt(n);
const when = r => r.live ? `${r.day}. gün · Şimdi` : r.partial ? `${r.day}. gün · Kayıt açıldığında` : `${r.day}. günün sabahı`;
const share = r => r.need > 0 ? r.meals / r.need : 0;

function facts(row, prev, key) {
  const other = balance(prev, row), night = !row.start && !row.live;
  switch (key) {
    case 'people':
      return [
        ['Barınma kapasitesi', fmt(row.beds)], ['Boş yer', fmt(Math.max(0,row.beds - row.people))],
        ...(night ? [['Doğum', signed(row.born)], ['Sabah gelenler', signed(row.came)], ['Gece kaybı', signed(-row.lost)]] : []),
        ...(other?.people ? [['Diğer nüfus değişimi', signed(other.people)]] : []),
      ];
    case 'meals':
      return [
        ['Bir akşamlık ihtiyaç', fmt(row.need)], ['Yeteceği akşam', fmt(share(row))],
        ...(night && row.eaten !== undefined ? [['Sofrada yenen', signed(-row.eaten)]] : []),
        ...(night ? [['Bozulan', signed(-row.spoiled)], ['Aç kalan kişi', fmt(row.hungry)]] : []),
        ...(other?.meals != null ? [['Üretim ve diğer değişimler', signed(other.meals)]] : []),
      ];
    case 'towers':
      return [['Bekçi sayısı', fmt(row.guards)],
        ...(night ? [['Öldürülen düşman', fmt(row.kills)], ['Kaybedilen köylü', fmt(row.lost)], ['Yıkılan yapı', fmt(row.ruined)]] : [])];
    case 'mood':
      return [['Hasta', fmt(row.sick)], ['Ev dışında kalan', fmt(Math.max(0,row.people - row.beds))],
        ...(night ? [['Sofradaki besin grupları', fmt(row.variety)], ['Aç kalan kişi', fmt(row.hungry)], ['Gece kaybı', fmt(row.lost)]] : [])];
    case 'gold':
      return [
        ...(prev ? [['Önceki bakiye', fmt(prev.gold)]] : []),
        ...(night ? [['Vergi', signed(row.tax)], ['Otomatik satış', signed(row.sold)]] : []),
        ...(other ? [['Diğer gelir ve giderler', signed(other.gold)]] : []),
        ['Kalan altın', fmt(row.gold)],
      ];
  }
}

function advice(row, key) {
  switch (key) {
    case 'people': return row.people >= row.beds ? 'Evler dolu. Yeni gelenlere yer açmak için ev kur veya mevcut bir evi yükselt.' : 'Göçmenler için boş yer, yeterli yemek ve moral gerekir.';
    case 'meals': return row.meals < row.need ? 'Ambar bir akşama yetmiyor. İşler kutusundan Yemek önceliğini artır.' : 'Tahıl ve balık gibi ham besinler de öğüne çevrilerek sayılır.';
    case 'towers': return row.towers ? 'Savunma katmanında kulelerin açıkta bıraktığı yerleri kontrol et.' : 'Köy Ateşi yakındaki düşmanlara ateş eder. Burada yalnızca tamamlanmış kuleler sayılır.';
    case 'mood': return 'Sofraya yeni bir besin grubu ekle. Tahılın yanına sebze ya da balık iyi gider.';
    case 'gold': return 'Pazar kurunca vergi toplamaya başlarsın. Yüksek vergi morali düşürür.';
  }
}

// Gidişat sayfası açıkken oyun durur. Zaman seçimi ve grafiğin çizimi simülasyonu değiştirmez.
export function ledgerBox(w, { el, symbol, icon, go, save, message, show }) {
  const root = el('section', 'ledger'), all = timeline(w), head = el('div', 'ledger-top');
  const title = el('div'), date = el('h2'), delta = el('span', 'dim');
  title.append(date, delta);
  const ranges = el('div', 'ledger-ranges');
  const strip = el('div', 'ledger-metrics'), body = el('div', 'ledger-grid');
  const graph = el('div', 'ledger-graph'), detail = el('div', 'ledger-detail');
  const pager = el('div', 'ledger-steps'), prev = el('button', '', '‹'), next = el('button', '', '›');
  prev.setAttribute('aria-label', 'Önceki ölçüm'); next.setAttribute('aria-label', 'Sonraki ölçüm');
  const now = el('button', '', 'Şimdi');
  pager.append(prev, next, now);
  const modes = el('div','ledger-ranges'), numbers = el('button','','Grafikler'), places = el('button','ledger-town','Köyün büyümesi');
  modes.append(numbers,places);
  head.append(title, modes, ranges, pager);
  body.append(graph, detail);
  const live = all.at(-1), keys = [];
  let length = 14, rows, selected = all.length > 2 ? all.at(-2) : live, metric = metrics[0], chart;
  let town, mapping = false;
  numbers.onclick = () => { mapping = false; draw(); };
  places.onclick = () => {
    if (!town) {
      town = townView(w,all,{el,icon,when,show,onSelect:select,onTrace(row) {
        selected = row;
        if (!rows.includes(row)) length = LEDGER_DAYS;
        draw();
      }});
      root.append(town.box);
    }
    mapping = true;
    draw();
  };

  for (const n of [7,14,LEDGER_DAYS]) {
    const b = el('button', '', n === LEDGER_DAYS ? 'Tümü' : `${n} gün`);
    b.onclick = () => { length = n; draw(); };
    b.dataset.days = n;
    ranges.append(b);
  }
  for (const m of metrics) {
    const button = el('button'), label = el('span'), value = el('strong'), diff = el('small');
    button.dataset.key = m.key;
    label.append(symbol(m.icon), m.name);
    button.append(label, value, diff);
    button.onclick = () => { metric = m; draw(); };
    strip.append(button);
    keys.push({ m, button, value, diff });
  }
  const panel = el('div', 'ledger-figures'), note = el('p', 'ledger-note'), mini = el('canvas');
  const build = el('button', 'ledger-build'), heading = el('h3');
  mini.setAttribute('aria-hidden', 'true');
  build.append(mini, el('span'));
  build.onclick = () => go(metric.build);
  detail.append(heading, panel, note, build);

  function select(i) {
    if (i < 0 || i >= rows.length) return;
    selected = rows[i];
    const before = all[all.indexOf(selected) - 1], season = seasonOf(selected.day);
    date.replaceChildren(symbol(season.id), `${when(selected)} · ${season.name}`);
    delta.textContent = before ? `Önceki ölçüm · ${when(before)}` : 'İlk ölçüm';
    if (selected.live && all.length === 2) delta.textContent = 'Her şafakta deftere yeni bir satır eklenir.';
    for (const { m, value, diff } of keys) {
      value.textContent = fmt(selected[m.key]);
      diff.textContent = before ? signed(selected[m.key] - before[m.key]) : '—';
    }
    prev.disabled = i === 0;
    next.disabled = now.disabled = i === rows.length - 1;
    if (mapping) {
      if (town.firstRow===selected) delta.textContent = 'İlk yapı görüntüsü';
      return town.move(i);
    }
    chart.move(i, `${when(selected)} · ${metric.name} ${fmt(selected[metric.key])}`);
    heading.textContent = selected.live ? 'Köyün şu anki durumu' : selected.start ? 'Başlangıç' : `${selected.day - 1}. gecenin ardından`;
    panel.replaceChildren(...facts(selected, before, metric.key).map(([label, n]) => {
      const row = el('div');
      row.append(el('span', '', label), el('b', '', n));
      return row;
    }));
    note.textContent = advice(selected, metric.key);
  }
  const jump = i => { town?.stop(); select(i); };
  prev.onclick = () => jump(rows.indexOf(selected) - 1);
  next.onclick = () => jump(rows.indexOf(selected) + 1);
  now.onclick = () => jump(rows.length - 1);

  function draw() {
    rows = all.filter(row => row.day > live.day - length);
    if (rows.length < 2) rows = all.slice(-2);
    numbers.setAttribute('aria-pressed',!mapping);
    places.setAttribute('aria-pressed',mapping);
    strip.hidden = body.hidden = watches.hidden = help.hidden = mapping;
    if (town) {
      town.stop();
      town.box.hidden = !mapping;
      if (mapping) rows = town.range(rows);
    }
    if (!rows.includes(selected)) selected = rows[0];
    root.style.setProperty('--series', metric.color);
    for (const { m, button } of keys) button.setAttribute('aria-pressed', m === metric);
    for (const b of ranges.children) b.setAttribute('aria-pressed', Number(b.dataset.days) === length);
    if (mapping) return select(rows.indexOf(selected));
    chart = ledgerChart({ el, fmt, rows, metric, onSelect: select });
    graph.replaceChildren(chart.box, el('p', 'dim', 'Gün seçmek için grafiğe tıkla veya ok tuşlarını kullan.'));
    icon(metric.build, mini);
    build.lastChild.textContent = metric.action;
    select(rows.indexOf(selected));
  }

  const watches = el('div', 'ledger-watches');
  watches.append(el('strong', '', 'Şafakta duraklat'));
  for (const key of WATCHES) {
    const label = el('label'), checkbox = el('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!w.ledger.watch[key];
    checkbox.dataset.watch = key;
    checkbox.onchange = () => {
      setWatch(w, key, checkbox.checked);
      if (!save()) message('Uyarı bu oyun için değişti ancak kaydedilemedi.', 'warning');
    };
    label.append(checkbox, warnings[key][0]);
    watches.append(label);
  }
  const help = el('p', 'ledger-foot', 'Yemek ve ev uyarıları sorun düzelene kadar tekrarlanmaz. Defter son 60 sabahı saklar.');
  root.append(head, strip, body, watches, help);
  draw();
  return root;
}
