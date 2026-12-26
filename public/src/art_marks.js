// Nişanlı hayvanların görünümü: resmin dolu piksellerine nişanın rengi biner. Her resim ve nişan için bir kez çizilir.
import { MARKS } from './sim/data.js';
const cache = new WeakMap();
const seen = (w, a, type) => w.shown(a, type).filter((id) => MARKS[type][id].tint);
export function marked(s, w, a, type) {
  const ids = a && MARKS[type] ? seen(w, a, type) : []; if (!ids.length) return s;
  let by = cache.get(s); if (!by) cache.set(s, (by = new Map())); const key = ids.join(); let c = by.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop';
    for (const id of ids) { const [color, a] = MARKS[type][id].tint; g.globalAlpha = a / ids.length; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); }
    by.set(key, c);
  }
  return c;
}
export const markSize = (w, a, type) => w.shown(a, type).reduce((n, id) => n * (MARKS[type][id].size ?? 1), 1);
