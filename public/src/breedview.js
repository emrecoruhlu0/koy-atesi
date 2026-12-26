// Soy ve tohum panelleri: gen çubukları, seçim düğmeleri, damızlık listesi. main.js açar.
import { STOCK_GENES, HORSE_GENES, SEED_GENES, SEED, BLIGHT, ANIMALS, GRAIN } from './sim/data.js';
import { sumOf } from './sim/breeding.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const num = (n) => (Math.round(n * 10) / 10).toLocaleString('tr'), signed = (n) => (n > 0 ? `+${num(n)}` : num(n).replace('-', '−')), tone = (n) => (n > 0.04 ? 'plus' : n < -0.04 ? 'minus' : 'zero'), low = (s) => s.toLocaleLowerCase('tr');
const kindOf = (w, b) => (b.type === 'stable' ? HORSE_GENES : w.isField(b) ? SEED_GENES : STOCK_GENES);
const showAll = new Set();

/** Panelin yeniden çizilmesini gerektiren durum. */
export function breedStamp(w, b) {
  if (w.isField(b)) return `${b.pick}/${b.strain?.n}/${JSON.stringify(b.strain?.g)}/${b.blight > w.day}/${JSON.stringify(w.seedbank?.[w.seedKind(b)]?.g)}`;
  if (b.type === 'pen') return `${b.aim}/${w.studDay}/${b.animal}/${w.has('market')}/${w.flockOf(b).map((a) => a.id + (a.keep ? 'd' : '')).join()}`;
  return b.type === 'stable' ? `${b.aim}/${w.studDay}/${w.has('market')}/${w.horsesOf(b).map((h) => h.id + (h.keepBlood ? 'd' : '')).join()}` : '';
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
export const wildLine = (w, a) => geneLine(a.type === 'horse' ? HORSE_GENES : STOCK_GENES, w.wildGenes(a));

function aims(w, b, ui) {
  const row = el('div', 'aims'), genes = kindOf(w, b), field = w.isField(b), now = field ? b.pick : b.aim; row.append(el('span', 'dim', field ? `Hangi tohum ayrılsın? (kuşak başına ${SEED.cost} tahıl)` : 'Hangi özellik seçilsin?'));
  for (const [k, name, tip] of [[null, 'Seçme', 'Çiftleşme rastgele olur, genler kendi hâline kalır.'], ['all', 'Hepsi', 'Genlerin toplamı en iyi olan seçilir. Dengeli ama yavaş ilerler.'], ...Object.entries(genes).map(([k, d]) => [k, d.name, `${d.name}: ${d.text}.`])]) {
    const q = el('button', (now ?? null) === k ? 'on' : '', name); q.title = tip; q.setAttribute('aria-pressed', (now ?? null) === k); q.onclick = () => ui.run(w.setAim(b, k)); row.append(q);
  }
  const same = w.buildings.filter((o) => (field ? w.isField(o) && w.seedKind(o) === w.seedKind(b) : o.type === b.type && o.animal === b.animal)).length;
  if (same > 1) { const q = el('button', 'all', field ? `Bu seçimi ${same} ${low(w.seedName(w.seedKind(b)))} tarlasına uygula` : `Bu seçimi ${same} ${b.type === 'stable' ? 'ahıra' : 'ağıla'} uygula`); q.onclick = () => ui.run(w.setAim(b, now ?? null, true)); row.append(q); }
  return row;
}
function stud(w, b, ui) { const c = w.canStud(b), q = el('button', 'wide', c.ok ? `Pazardan damızlık al (${c.cost} altın)` : 'Pazardan damızlık al'); q.title = c.ok ? 'Akraba olmayan, seçtiğin özellikte güçlü bir hayvan gelir.' : `${c.reason}.`; q.onclick = () => ui.run(w.buyStud(b), 'deal'); return q; }
function table(w, b, list, genes, ui, act) {
  const t = el('table', 'folk flock'), head = el('tr'); head.append(el('th', '', 'Kuşak')); for (const d of Object.values(genes)) { const h = el('th', '', d.short); h.title = `${d.name}: ${d.text}`; head.append(h); } head.append(el('th'), el('th')); t.append(head);
  for (const a of list) {
    const r = el('tr', act.kept(a) ? 'on' : ''); r.append(el('td', '', act.name(a))); for (const k in genes) { const n = sumOf(a.g, k); r.append(el('td', tone(n), signed(n))); }
    const keep = el('button', act.kept(a) ? 'on' : '', 'Damızlık'), go = el('button', '', act.out); keep.setAttribute('aria-pressed', !!act.kept(a)); keep.title = 'Yavruların ana babası önce damızlıklardan seçilir, damızlık kesilmez.'; keep.onclick = () => act.keep(a); go.onclick = () => act.drop(a);
    const p = el('td'), q = el('td'); p.append(keep); q.append(go); r.append(p, q); t.append(r);
  }
  return t;
}
/** Ağılın soy sayfası. */
export function flockBox(w, b, ui) {
  const box = el('div', 'breed'), l = [...w.flockOf(b)], score = (a) => (a.keep ? 100 : 0) + (b.aim && b.aim !== 'all' ? sumOf(a.g, b.aim) * 10 : 0) + Object.keys(STOCK_GENES).reduce((s, k) => s + sumOf(a.g, k), 0);
  if (!l.length) { box.append(el('p', 'dim', 'Ağıl boş. Yaban hayvanına tıklarsan genlerini görür, iyi olanı evcilleştirebilirsin.'), aims(w, b, ui), stud(w, b, ui)); return box; }
  l.sort((p, q) => score(q) - score(p)); const all = showAll.has(b.id);
  box.append(el('p', 'dim', `Sürü ortalaması, ${Math.max(...l.map((a) => a.n ?? 0))}. kuşak`), bars(STOCK_GENES, (k) => w.flockMean(b, k)), aims(w, b, ui), stud(w, b, ui));
  box.append(table(w, b, all ? l : l.slice(0, 8), STOCK_GENES, ui, { name: (a) => (a.n ? `${a.n}.` : 'yeni'), kept: (a) => a.keep, keep: (a) => { a.keep = !a.keep; ui.run({ ok: true }); }, out: 'Kes', drop: (a) => ui.run({ ok: w.butcher(b, a) }) }));
  if (l.length > 8) { const q = el('button', 'wide', all ? 'Yalnız en iyileri göster' : `Kalan ${l.length - 8} hayvanı göster`); q.onclick = () => { if (all) showAll.delete(b.id); else showAll.add(b.id); ui.run({ ok: true }); }; box.append(q); }
  box.append(el('p', 'dim', `Ağıl dolunca ${b.aim ? 'seçtiğin özellikte en zayıf' : 'en yaşlı'} hayvan kesilir. Akraba hayvanların yavrusu zayıf doğabilir, arada yaban hayvanı ya da pazardan damızlık kat.`));
  return box;
}
/** Ahırın soy sayfası. */
export function studBox(w, b, ui) {
  const box = el('div', 'breed'), l = w.horsesOf(b); for (const h of l) w.horseGenes(h);
  if (l.length) box.append(el('p', 'dim', 'Atların ortalaması'), bars(HORSE_GENES, (k) => l.reduce((s, h) => s + sumOf(h.g, k), 0) / l.length));
  box.append(aims(w, b, ui), stud(w, b, ui));
  if (l.length) box.append(table(w, b, l, HORSE_GENES, ui, { name: (h) => h.name, kept: (h) => h.keepBlood, keep: (h) => { h.keepBlood = !h.keepBlood; ui.run({ ok: true }); }, out: 'Sal', drop: (h) => { w.freeHorse(h, true); ui.run({ ok: true }); } }), el('p', 'dim', 'Tay yalnız boş yer varken doğar. Zayıf atı salarsan yerine yenisi doğabilir.'));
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
