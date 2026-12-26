// Bina panelinde seviyeyle açılan özellikler: açık olanlar, sıradakiler ve III. seviyenin uzmanlık seçimi. main.js açar.
import { FEATS, BUILDINGS } from './sim/data.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

/** Panelin yeniden çizilmesini gerektiren durum. */
export const featStamp = (w, b) => (FEATS[b.type] ? `${b.lv}${b.feat}${w.res.gold >= 15}` : '');
/** Yükseltme düğmesinin altındaki satır: bu seviyede ne açılacak. */
export function featNext(w, b) { const q = w.featPath(b.type).find((p) => p.lv === b.lv + 1); return !q ? '' : q.list.length > 1 ? `Uzmanlık seçersin: ${q.list.map((f) => f.name).join(' ya da ')}` : `Yeni özellik: ${q.list[0].name}. ${q.list[0].text}`; }
export function featBox(w, b, ui) {
  const path = w.featPath(b.type); if (!path.length) return null; const box = el('div', 'feats'); box.append(el('b', '', 'Seviye özellikleri'));
  for (const { lv, list } of path) {
    const open = b.lv >= lv, pick = list.length > 1; if (!pick) { const q = list[0], p = el('p', open ? 'open' : 'dim'); p.append(el('i', '', ROMAN[lv]), el('span', '', `${q.name}: ${q.text}`)); box.append(p); continue; }
    const p = el('p', open ? 'open' : 'dim'); p.append(el('i', '', ROMAN[lv]), el('span', '', open ? (b.feat ? 'Uzmanlığı' : 'Uzmanlığını seç, ilk seçim bedava') : 'İkisinden birini seçersin')); box.append(p);
    for (const q of list) {
      const on = b.feat === q.id, c = open ? w.canFeat(b, q.id) : null, k = el('button', `feat${on ? ' on' : ''}`); k.append(el('strong', '', q.name), el('span', '', q.text)); if (c?.cost) k.append(el('span', 'dim', `Değiştirmek ${c.cost} altın`));
      k.setAttribute('aria-pressed', on); k.disabled = !open; if (!open) k.title = `${ROMAN[lv]}. seviyede açılır.`; k.onclick = () => { if (!on) ui.run(w.setFeat(b, q.id), 'deal'); }; box.append(k);
    }
    const more = open && b.feat && !w.isBarrier(b.type) ? w.canFeat(b, b.feat, true) : null, n = more?.list?.length ?? 0;
    if (n) { const all = el('button', 'wide', `Bu uzmanlığı öteki ${n} ${BUILDINGS[b.type].name.toLocaleLowerCase('tr')} için de seç${more.cost ? ` (${more.cost} altın)` : ''}`); all.onclick = () => ui.run(w.setFeat(b, b.feat, true), 'deal'); box.append(all); }
  }
  return box;
}
