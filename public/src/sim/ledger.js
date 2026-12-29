// Köy defteri. Her sabah, gece hesabı ve sabah olayları bittikten sonra tek satır.
// Çizim ve çeviri katmanı bu dosyaya girmez. Hiçbir okuma rastgele sayı tüketmez.
import { recordSites, restoreSites } from './town_history.js';
export const LEDGER_DAYS = 60;
const count = n => Math.round(n * 1000) / 1000;

function snapshot(w) {
  return {
    day: w.day, people: w.villagers.length, beds: w.housing, mood: count(w.morale),
    meals: count(w.meals), need: count(w.dinner), gold: count(w.res.gold),
    towers: w.buildings.filter(b => b.built && b.hp > 0 && w.isTower(b.type)).length,
    guards: w.villagers.filter(v => v.guard).length,
    sick: w.villagers.filter(v => v.sick).length,
  };
}

// İlk açılan eski kayıt gün ortasında olabilir. Önceki günleri veya sabahı uydurma.
export function freshLedger(w) {
  const rows = [{ ...snapshot(w), start: true, partial: w.clock > 0 }];
  recordSites(w,rows,LEDGER_DAYS);
  return { rows, watch: {} };
}

export function recordDawn(w) {
  const { rows } = w.ledger, p = w.report;
  if (rows.at(-1).day >= w.day) return;
  const row = {
    ...snapshot(w), came: p.came, born: p.born.length, lost: p.lost.length, ruined: p.destroyed.length,
    kills: p.killed, tax: p.tax, sold: p.sold?.gold ?? 0, hungry: w.table?.hungry ?? 0,
    variety: w.table?.groups?.length ?? w.table?.kinds ?? 0, spoiled: count(w.stats.spoiled),
  };
  if (Number.isFinite(w.stats.eaten)) row.eaten = count(w.stats.eaten);
  rows.push(row);
  recordSites(w,rows,LEDGER_DAYS);
  if (rows.length > LEDGER_DAYS) rows.shift();
}

export const WATCHES = ['food', 'homes', 'loss'];
const conditions = {
  food: row => row.meals < row.need,
  homes: row => row.beds <= row.people,
  loss: row => row.lost > 0 || row.ruined > 0,
};

// İlk sabah kontrol et. Devam eden kıtlık ya da ev darlığı her gün durdurmaz.
// Her gece yeni bir kayıp olabilir, onu ayrı bildir.
export function watchReasons({ rows, watch }) {
  const row = rows.at(-1), prev = rows.at(-2);
  if (!prev || row.start) return [];
  return WATCHES.filter(k => watch[k] && watch[k] < row.day && conditions[k](row) &&
    (k === 'loss' || watch[k] === prev.day || !conditions[k](prev)));
}

export function setWatch(w, key, enabled) {
  if (!WATCHES.includes(key)) return;
  if (!enabled) delete w.ledger.watch[key];
  else w.ledger.watch[key] = w.day;
}

const basic = ['day', 'people', 'beds', 'mood', 'meals', 'need', 'gold', 'towers', 'guards', 'sick'];
const night = ['came', 'born', 'lost', 'ruined', 'kills', 'tax', 'sold', 'hungry', 'variety', 'spoiled'];

// İçe aktarılan kaydın defteri bozuksa yalnız defteri sıfırla. Geçersiz
// veya bilinmeyen alanlar sonraki kayıtla birlikte taşınmaz.
export function restoreLedger(w) {
  const book = w.ledger;
  if (!Array.isArray(book?.rows) || !book.rows.length) return freshLedger(w);
  const rows = [], watch = {};
  const source = book.rows.slice(-LEDGER_DAYS);
  for (const r of source) {
    if (!Number.isSafeInteger(r?.day) || r.day <= (rows.at(-1)?.day ?? 0) || r.day > w.day) return freshLedger(w);
    const fields = r.start === true ? basic : [...basic, ...night];
    if (!fields.every(k => Number.isFinite(r[k]) && Math.abs(r[k]) <= Number.MAX_SAFE_INTEGER)) return freshLedger(w);
    const row = Object.fromEntries(fields.map(k => [k, r[k]]));
    if (r.start === true) { row.start = true; row.partial = r.partial === true; }
    else if (Number.isFinite(r.eaten) && r.eaten >= 0 && r.eaten <= Number.MAX_SAFE_INTEGER) row.eaten = r.eaten;
    rows.push(row);
  }
  if (book.rows.length <= LEDGER_DAYS) restoreSites(w,rows,source);
  for (const [key, day] of Object.entries(book.watch ?? {})) {
    if (WATCHES.includes(key) && Number.isSafeInteger(day) && day > 0 && day <= w.day) watch[key] = day;
  }
  return { rows, watch };
}

// Canlı sütun kayıt dizisine girmez. Tamamlanmamış sofrayı geçmiş geceye sayma.
export function timeline(w) {
  const { rows } = w.ledger;
  const live = { ...snapshot(w), live: true };
  return [...rows, live];
}

// Hesapta kaynağı izlenmeyen değişimleri tek kalemde tut. Oyuncunun harcadığı
// malı, tüccar satışını veya değişen öğün büyüklüğünü üretim diye gösterme.
export function balance(prev, row) {
  if (!prev || row.start || row.live || prev.partial || row.day !== prev.day + 1) return null;
  return {
    people: row.people - prev.people - row.came - row.born + row.lost,
    gold: count(row.gold - prev.gold - row.tax - row.sold),
    meals: row.eaten === undefined ? null : count(row.meals - prev.meals + row.eaten + row.spoiled),
  };
}
