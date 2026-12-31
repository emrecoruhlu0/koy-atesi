// Soy ve tohum panelleri: gen çubukları, seçim düğmeleri, damızlık listesi. main.js açar.
import { STOCK_GENES, HORSE_GENES, SEED_GENES, DOG_GENES, MARKS, PAIR, STUDBOOK, SHOW, SEED, BLIGHT, ANIMALS, GRAIN, DOG } from './sim/data.js';
import { sumOf } from './sim/breeding.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const num = (n) => (Math.round(n * 10) / 10).toLocaleString('tr'), signed = (n) => (n > 0 ? `+${num(n)}` : num(n).replace('-', '−')), tone = (n) => (n > 0.04 ? 'plus' : n < -0.04 ? 'minus' : 'zero'), low = (s) => s.toLocaleLowerCase('tr');
const kindOf = (w, b) => (b.type === 'stable' ? HORSE_GENES : w.isField(b) ? SEED_GENES : STOCK_GENES);
const showAll = new Set();
const showStamp = (w) => (w.show ? `${w.show.day - w.day}${w.show.type}${w.show.entry}` : '') + (w.trophies?.length ?? 0);
const blood = (w, b) => `${b.mate}/${w.breeds?.length}/${w.beastDay === w.day}/${w.knows('pedigree')}/${w.movePlace(b)?.id}/${w.beastsOf(b).map((a) => a.br ?? '').join()}/${showStamp(w)}`;

/** Panelin yeniden çizilmesini gerektiren durum. */
export function breedStamp(w, b) {
  if (w.isField(b)) return `${b.pick}/${b.strain?.n}/${JSON.stringify(b.strain?.g)}/${b.blight > w.day}/${JSON.stringify(w.seedbank?.[w.seedKind(b)]?.g)}`;
  if (b.bite !== undefined || b.breed) return `${w.dogAim}/${b.keep}/${w.dogs.length}/${w.beastDay === w.day}/${w.has('market')}/${showStamp(w)}`;
  if (b.type === 'pen') return `${blood(w, b)}/${b.aim}/${w.studDay}/${b.animal}/${w.has('market')}/${w.flockOf(b).map((a) => a.id + (a.keep ? 'd' : '')).join()}`;
  return b.type === 'stable' ? `${blood(w, b)}/${b.aim}/${w.studDay}/${w.has('market')}/${w.horsesOf(b).map((h) => h.id + (h.keepBlood ? 'd' : '')).join()}` : '';
}
function bars(genes, value) {
  const grid = el('div', 'genes');
  for (const [k, d] of Object.entries(genes)) {
    const n = value(k), row = el('div', 'gene'), dots = el('span', 'dots'); row.title = `${d.name}: ${d.text}.`;
    for (let i = -2; i <= Math.max(4, Math.ceil(n)); i++) if (i) dots.append(el('i', (i < 0 ? n <= i + 0.5 : n >= i - 0.5) ? (i < 0 ? 'minus' : i > 2 ? 'plus evolved' : 'plus') : ''));
    row.append(el('span', '', d.name), dots, el('b', tone(n), signed(n))); grid.append(row);
  }
  return grid;
}
/** Genleri tek satırda özetler (yaban hayvanı, at). */
export function geneLine(genes, g) { const l = Object.keys(genes).filter((k) => sumOf(g, k)).map((k) => `${low(genes[k].name)} ${signed(sumOf(g, k))}`); return l.length ? `Genleri: ${l.join(', ')}.` : 'Genleri ortalama.'; }
export const wildLine = (w, a) => { const m = w.shown(a, a.type), d = MARKS[a.type]; return geneLine(a.type === 'horse' ? HORSE_GENES : STOCK_GENES, w.wildGenes(a)) + (m.length ? ` Nişanı: ${m.map((id) => `${d[id].name} (${d[id].text})`).join(', ')}.` : ''); };

function aims(w, b, ui) {
  const row = el('div', 'aims'), genes = kindOf(w, b), field = w.isField(b), now = field ? b.pick : b.aim; row.append(el('span', 'dim', field ? `Hangi tohum ayrılsın? (kuşak başına ${SEED.cost} tahıl)` : 'Hangi özellik seçilsin?'));
  for (const [k, name, tip] of [[null, 'Seçme', 'Çiftleşme rastgele olur, genler kendi hâline kalır.'], ['all', 'Hepsi', 'Genlerin toplamı en iyi olan seçilir. Dengeli ama yavaş ilerler.'], ...Object.entries(genes).map(([k, d]) => [k, d.name, `${d.name}: ${d.text}.`])]) {
    const q = el('button', (now ?? null) === k ? 'on' : '', name); q.title = tip; q.setAttribute('aria-pressed', (now ?? null) === k); q.onclick = () => ui.run(w.setAim(b, k)); row.append(q);
  }
  const same = w.buildings.filter((o) => (field ? w.isField(o) && w.seedKind(o) === w.seedKind(b) : o.type === b.type && o.animal === b.animal)).length;
  if (same > 1) { const q = el('button', 'all', field ? `Bu seçimi ${same} ${low(w.seedName(w.seedKind(b)))} tarlasına uygula` : `Bu seçimi ${same} ${b.type === 'stable' ? 'ahıra' : 'ağıla'} uygula`); q.onclick = () => ui.run(w.setAim(b, now ?? null, true)); row.append(q); }
  return row;
}
function studOf(w, b, ui) { const c = w.canStud(b), q = el('button', 'wide', c.ok ? `Pazardan damızlık al (${c.cost} altın)` : 'Pazardan damızlık al'); q.title = c.ok ? 'Akraba olmayan, seçtiğin özellikte güçlü bir hayvan gelir.' : `${c.reason}.`; q.onclick = () => ui.run(w.buyStud(b), 'deal'); return q; }
function table(w, b, list, genes, ui, act) {
  const t = el('table', 'folk flock'), head = el('tr'); head.append(el('th', '', 'Kuşak')); for (const d of Object.values(genes)) { const h = el('th', '', d.short); h.title = `${d.name}: ${d.text}`; head.append(h); } head.append(el('th')); t.append(head);
  const type = w.kindOf(b), to = w.movePlace(b);
  for (const a of list) {
    const r = el('tr', act.kept(a) ? 'on' : ''), who = el('td', '', act.name(a)), tags = tagsOf(w, a, type); if (tags.childNodes.length) who.append(tags); r.append(who); for (const k in genes) { const n = sumOf(a.g, k); r.append(el('td', tone(n), signed(n))); }
    const tool = (sign, name, tip, on, run) => { const q = el('button', on ? 'on' : '', sign); q.title = `${name}: ${tip}`; q.setAttribute('aria-label', name); if (on !== undefined) q.setAttribute('aria-pressed', !!on); q.onclick = run; return q; }, td = el('td', 'tools');
    td.append(tool('★', 'Damızlık', 'yavruların ana babası önce damızlıklardan seçilir, damızlık kesilmez.', !!act.kept(a), () => act.keep(a)), tool('♥', 'Eşleştir', 'iki hayvan seç, her gece ek yemle yavrulasınlar.', !!b.mate?.includes(a.id), () => ui.run(w.setMate(b, a))));
    if (to) td.append(tool('⇄', 'Taşı', type === 'horse' ? 'en boş ahıra geçir.' : 'aynı türün en boş ağılına geçir, kan değişsin.', undefined, () => ui.run(w.moveBeast(b, a))));
    const c = w.canSellBeast(a, type); td.append(tool('¤', 'Sat', c.ok ? `${c.price} altına satılır. Günde bir hayvan.` : `${low(c.reason)}.`, undefined, () => ui.run(w.sellBeast(a, type, b), 'deal')), tool('✕', act.out, type === 'horse' ? 'kırlara salınır.' : `${w.meatOf(b, a)} et çıkar.`, undefined, () => act.drop(a)));
    r.append(td); t.append(r);
  }
  return t;
}
const dotOf = (d) => d.dot ?? d.tint?.[0] ?? '#c9a7e8';
/** Hayvanın yanındaki küçük işaretler: ırk, melez, nişan, taşıdığı gizli nişan, panayır birinciliği. */
function tagsOf(w, a, type) {
  const s = el('span', 'tags'), add = (cls, text, tip, color) => { const q = el('i', cls, text); q.title = tip; if (color) q.style.background = color; s.append(q); }, br = w.breedOf(a);
  if (br) add('br', 'I', `Irkı: ${br.name}`); if (a.vig) add('vig', 'M', `Melez gücü: her geni ${STUDBOOK.vigor} puan yüksek çalışır, yavrusuna geçmez.`); if (a.won) add('won', '1', `Panayır birincisi, ${a.won} kez`);
  for (const id of w.shown(a, type)) { const d = MARKS[type][id]; add('mark', '', `${d.name}: ${d.text}`, dotOf(d)); }
  for (const id of w.carried(a, type)) { const d = MARKS[type][id]; add('mark half', '', `${d.name} taşıyıcısı: kendisinde görünmez, yavrusuna geçebilir.`); s.lastChild.style.borderColor = dotOf(d); }
  return s;
}
/** Seçilen çift ve yavrudan beklenen. */
function pairBox(w, b, ui) {
  const box = el('div', 'pair'), l = w.matesOf(b), type = w.kindOf(b), genes = w.genesFor(type), feed = PAIR.feed[type];
  if (l.length < 2) { box.append(el('p', 'dim', l.length ? 'Bir eş daha seç: listede ♥ düğmesine bas.' : `Kendin eşleştirmek için listede iki hayvanın ♥ düğmesine bas. ${type === 'horse' ? `Tay daha çabuk gelir, her gece ${feed} tahıl ister.` : `Her gece kesin bir yavru olur, ${feed} tahıl ister.`}`)); return box; }
  const f = w.kidOdds(l[0], l[1], type), t = el('table', 'folk flock'), head = el('tr'), row = el('tr'); head.append(el('th', '', 'Yavru')); row.append(el('td', '', 'beklenen'));
  for (const [k, d] of Object.entries(genes)) { const h = el('th', '', d.short), c = el('td', tone(f.g[k].mean), signed(f.g[k].mean)); h.title = c.title = `${d.name}: en düşük ${signed(f.g[k].lo)}, en yüksek ${signed(f.g[k].hi)}. Değişim bunu bir puan oynatabilir.`; head.append(h); row.append(c); } t.append(head, row);
  box.append(el('b', '', 'Eşleşen çift'), t); const notes = f.marks.map((m) => `${MARKS[type][m.id].name} olasılığı %${Math.round(m.odds * 100)}.`);
  if (f.kin) notes.push('Yakın akrabalar, yavru zayıf doğabilir.'); if (f.pure) notes.push('Aynı ırktan, yavru saf kalır.'); if (f.mix) notes.push('İki ayrı ırk: yavru melez gücüyle doğar ama ırkını yitirir.'); notes.push(w.res.food < feed ? `Bu gece için ${feed} tahıl yok.` : `Her gece ${feed} tahıl yer.`);
  const off = el('button', 'wide', 'Çifti ayır'); off.onclick = () => { w.assign(b, 'mate', null); ui.run({ ok: true }); }; box.append(el('p', 'dim', notes.join(' ')), off); return box;
}
/** Bu türün nişanları; köyde görülmeyenler soru işareti. */
function markList(w, where, b) {
  const type = w.kindOf(b), box = el('div', 'marks'), l = w.beastsOf(b); box.append(el('b', '', 'Nişanlar'));
  for (const [id, d] of Object.entries(MARKS[type])) {
    const n = l.filter((a) => w.shown(a, type).includes(id)).length, seen = n || w.markSeen?.includes(`${type}.${id}`), p = el('p', seen ? '' : 'dim'), dot = el('i', 'mark'); if (seen) dot.style.background = dotOf(d); p.append(dot, seen ? `${d.name}${n ? `, ${n} hayvanda` : ''}: ${d.text}. ${d.lead ? 'Baskın.' : 'Çekinik.'}` : 'Henüz görülmedi.'); box.append(p);
  }
  return box;
}
/** Irk tescili. */
function breedBox(w, b, ui) {
  const box = el('div', 'pair'), c = w.canRegister(b), type = w.kindOf(b), own = [...new Set(w.beastsOf(b).map((a) => w.breedOf(a)).filter(Boolean))]; box.append(el('b', '', 'Irk'));
  for (const q of own) box.append(el('p', '', `${q.name}: ${w.beastsOf(b).filter((a) => a.br === q.id).length} saf hayvan. ${geneLine(w.genesFor(type), q.g)}`));
  if (c.ok) { const name = el('input'), q = el('button', 'wide', 'Irkı deftere yaz'); name.maxLength = 24; name.value = w.breedName(b, c.gene); name.setAttribute('aria-label', 'Irkın adı'); name.onkeydown = (e) => e.stopPropagation(); q.onclick = () => ui.run(w.registerBreed(b, name.value), 'deal'); box.append(name, q); }
  else if (!own.length) box.append(el('p', 'dim', `Yeni ırk için: ${low(c.reason)}.`));
  box.append(el('p', 'dim', 'Saf yavrular kolay gerilemez ve pahalıya satılır. İki ayrı ırkın melezi her gende bir puan güçlü olur.')); return box;
}
/** Deftere yazılmış ırktan pazarda damızlık. */
function breedStuds(w, b, ui) {
  const box = el('div', 'breeds'); for (const br of (w.breeds ?? []).filter((q) => q.type === w.kindOf(b))) { const c = w.canStud(b, br), q = el('button', 'wide', c.ok ? `${br.name} damızlığı al (${c.cost} altın)` : `${br.name} damızlığı al`); q.title = c.ok ? 'Irkın defterdeki örneğiyle aynı genleri taşır.' : `${c.reason}.`; q.onclick = () => ui.run(w.buyStud(b, br), 'deal'); box.append(q); }
  return box;
}
/** Hayvan panayırı: yaklaşan yarış ve son sonuçlar. */
function showBox(w, type, ui) {
  const box = el('div', 'pair'), s = w.show, names = { hen: 'tavuk', sheep: 'koyun', cow: 'inek', horse: 'at', dog: 'köpek' }; box.append(el('b', '', 'Hayvan panayırı'));
  if (!s) box.append(el('p', 'dim', w.has('market') ? `Her ${SHOW.every} günde bir kurulur, ${SHOW.ahead} gün önceden duyurulur.` : 'Katılmak için Pazar gerek.'));
  else {
    const gene = w.genesFor(s.type)[s.gene].name, when = s.day - w.day; box.append(el('p', '', `${when > 1 ? `${when} gün sonra` : 'Yarın sabah'} ${names[s.type]}, ${low(gene)} yarışı. Birinciye ${SHOW.gold[0]} altın.`));
    if (s.type === type) { const top = w.bestFor(type, s.gene), q = el('button', s.entry ? 'wide on' : 'wide', s.entry ? 'Yazıldı, vazgeç' : `En iyi hayvanı yaz (${low(gene)} ${signed(sumOf(top?.a.g, s.gene))})`); q.setAttribute('aria-pressed', !!s.entry); q.onclick = () => ui.run(top ? w.enterShow(s.entry || top.a.id) : { ok: false, reason: 'Yazılacak hayvan yok' }); box.append(q); }
  }
  const last = w.trophies?.at(-1); if (last) box.append(el('p', 'dim', `Son yarış: ${names[last.type]}, ${last.rank}. oldunuz.`)); return box;
}
/** Köpeğin soy bölümü. */
export function dogBox(w, o, ui) {
  const box = el('div', 'breed'), g = w.dogGenes(o), row = el('div', 'aims'), tags = tagsOf(w, o, 'dog'), marks = w.shown(o, 'dog').map((id) => `${MARKS.dog[id].name}: ${MARKS.dog[id].text}.`);
  box.append(bars(DOG_GENES, (k) => sumOf(g, k))); if (tags.childNodes.length) box.append(tags); if (marks.length) box.append(el('p', '', marks.join(' ')));
  row.append(el('span', 'dim', 'Köpeklerde hangi özellik seçilsin?')); for (const [k, name] of [[null, 'Seçme'], ['all', 'Hepsi'], ...Object.entries(DOG_GENES).map(([k, d]) => [k, d.name])]) { const q = el('button', (w.dogAim ?? null) === k ? 'on' : '', name); q.setAttribute('aria-pressed', (w.dogAim ?? null) === k); q.onclick = () => { w.assign(null, 'dogAim', k); ui.run({ ok: true }); }; row.append(q); }
  const keep = el('button', o.keep ? 'on' : '', 'Damızlık'), c = w.canSellBeast(o, 'dog'), sell = el('button', '', c.ok ? `Sat (${c.price} altın)` : 'Sat'), two = el('div', 'row'); keep.title = 'Yavruların ana babası önce damızlıklardan seçilir.'; keep.setAttribute('aria-pressed', !!o.keep); keep.onclick = () => { w.assign(o, 'keep', !o.keep); ui.run({ ok: true }); }; sell.title = c.ok ? 'Köpek yeni sahibine gider.' : `${c.reason}.`; sell.onclick = () => ui.run(w.sellBeast(o, 'dog'), 'deal');
  two.append(keep, sell); box.append(row, two, showBox(w, 'dog', ui), el('p', 'dim', `Köyde ${w.dogs.length}/${DOG.max} köpek var. Yer varken iki tok köpekten yavru doğabilir.`)); return box;
}
/** Ağılın soy sayfası. */
export function flockBox(w, b, ui) {
  const box = el('div', 'breed'), l = [...w.flockOf(b)], score = (a) => (a.keep ? 100 : 0) + (b.aim && b.aim !== 'all' ? sumOf(a.g, b.aim) * 10 : 0) + Object.keys(STOCK_GENES).reduce((s, k) => s + sumOf(a.g, k), 0);
  if (!l.length) { box.append(el('p', 'dim', 'Ağıl boş. Yaban hayvanına tıklarsan genlerini görür, iyi olanı evcilleştirebilirsin.'), aims(w, b, ui), studOf(w, b, ui), breedStuds(w, b, ui)); return box; }
  l.sort((p, q) => score(q) - score(p)); const all = showAll.has(b.id);
  box.append(el('p', 'dim', `Sürü ortalaması, ${Math.max(...l.map((a) => a.n ?? 0))}. kuşak`), bars(STOCK_GENES, (k) => w.flockMean(b, k)), aims(w, b, ui), pairBox(w, b, ui));
  box.append(table(w, b, all ? l : l.slice(0, 8), STOCK_GENES, ui, { name: (a) => (a.n ? `${a.n}.` : 'yeni'), kept: (a) => a.keep, keep: (a) => { w.assign(a, 'keep', !a.keep); ui.run({ ok: true }); }, out: 'Kes', drop: (a) => ui.run({ ok: w.butcher(b, a) }) }));
  if (l.length > 8) { const q = el('button', 'wide', all ? 'Yalnız en iyileri göster' : `Kalan ${l.length - 8} hayvanı göster`); q.onclick = () => { if (all) showAll.delete(b.id); else showAll.add(b.id); ui.run({ ok: true }); }; box.append(q); }
  box.append(markList(w, 'pen', b), breedBox(w, b, ui), showBox(w, b.animal, ui), studOf(w, b, ui), breedStuds(w, b, ui));
  box.append(el('p', 'dim', `Ağıl dolunca ${b.aim ? 'seçtiğin özellikte en zayıf' : 'en yaşlı'} hayvan kesilir. Akraba hayvanların yavrusu zayıf doğabilir, arada yaban hayvanı ya da pazardan damızlık kat.`));
  return box;
}
/** Ahırın soy sayfası. */
export function studBox(w, b, ui) {
  const box = el('div', 'breed'), l = w.horsesOf(b); for (const h of l) w.horseGenes(h);
  if (l.length) box.append(el('p', 'dim', 'Atların ortalaması'), bars(HORSE_GENES, (k) => l.reduce((s, h) => s + sumOf(h.g, k), 0) / l.length));
  box.append(aims(w, b, ui)); if (l.length) box.append(pairBox(w, b, ui));
  if (l.length) box.append(table(w, b, l, HORSE_GENES, ui, { name: (h) => h.name, kept: (h) => h.keepBlood, keep: (h) => { w.assign(h, 'keepBlood', !h.keepBlood); ui.run({ ok: true }); }, out: 'Sal', drop: (h) => { w.freeHorse(h, true); ui.run({ ok: true }); } }), markList(w, 'stable', b), breedBox(w, b, ui), showBox(w, 'horse', ui), el('p', 'dim', 'Tay yalnız boş yer varken doğar. Zayıf atı salarsan yerine yenisi doğabilir.'));
  box.append(studOf(w, b, ui), breedStuds(w, b, ui));
  return box;
}
/** Tarlanın tohum sayfası. */
export function seedBox(w, b, ui) {
  const box = el('div', 'breed'), s = w.strainOf(b), k = w.seedKind(b), bank = w.seedbank?.[k], q = el('button', 'wide', 'Bu tohumu ambara kaldır'), name = low(w.seedName(k));
  box.append(el('p', 'dim', `${w.seedName(k)} tohumu, ${s.n}. kuşak. ${b.blight > w.day ? `Pas hastalığı var, çiftçi %${Math.round((1 - BLIGHT.pace) * 100)} yavaş.` : `Her ${SEED.every} hasatta yeni kuşak çıkar.`}`), bars(SEED_GENES, (g) => sumOf(s.g, g)), aims(w, b, ui));
  q.title = `Yeni ${name} tarlaları ambardaki tohumla başlar.`; q.onclick = () => ui.run(w.bankSeed(b), 'deal'); box.append(q);
  if (bank) { const one = el('button', 'wide', `Ambardaki tohumu buraya ek (${GRAIN.seed} tahıl)`), every = el('button', 'wide', `Ambardaki tohumu bütün ${name} tarlalarına ek`); one.onclick = () => ui.run(w.resow(b)); every.onclick = () => ui.run(w.resow(b, true)); box.append(el('p', 'dim', `Ambarda ${bank.n}. kuşak ${name} tohumu var. ${geneLine(SEED_GENES, bank.g)}`), one, every); }
  box.append(el('p', 'dim', `Yakındaki ${name} tarlalarının poleni karışabilir. Köyde tek çeşit çoğalırsa pas hastalığı sıklaşır.`));
  return box;
}
