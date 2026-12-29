// Eğriler, ölçü ve gün işaretleri aynı ekseni kullanır. SVG yalnız çizgilere
// ayrıldı, rakamlar ekran ölçüsünde ve oyuncunun seçtiği yazı boyutunda kalır.
import { SEASON_DAYS, SEASONS } from './sim/data.js';

export const seasonOf = day => SEASONS[Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length];
const ns = 'http://www.w3.org/2000/svg';
function svg(tag, attributes) {
  const node = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}
export function scaleOf(rows, key, compare) {
  const max = Math.max(1, ...rows.map(r => Math.max(r[key], compare ? r[compare] : 0)));
  const base = 10 ** Math.floor(Math.log10(max / 4));
  const step = [1, 2, 2.5, 5, 10].map(n => n * base).find(n => n * 4 >= max);
  const top = key === 'mood' ? 100 : Math.max(4, step * 4);
  return { top, x: i => 100 * i / Math.max(1, rows.length - 1), y: n => 100 - 100 * n / top };
}

export function ledgerChart({ el, fmt, rows, metric, onSelect }) {
  const box = el('div', 'ledger-plot'), bed = el('div', 'ledger-bed'), legend = el('div', 'ledger-legend');
  const { key, compare } = metric, { top, x, y } = scaleOf(rows, key, compare);
  const last = rows.length - 1;
  const pct = n => `${n}%`;
  legend.append(el('span', 'ledger-stroke', metric.name));
  if (compare) legend.append(el('span', 'ledger-stroke ledger-ref', metric.second));
  box.append(legend, bed);

  // Mevsim değişince arka plana ince bir şerit düşer.
  for (let i = 0; i <= last;) {
    const start = i, season = seasonOf(rows[i].day);
    while (i <= last && seasonOf(rows[i].day) === season) i++;
    const band = el('div', `ledger-season ${season.id}`);
    const left = start ? x(start - 0.5) : 0, end = i > last ? 100 : x(i - 0.5);
    band.style.left = pct(left);
    band.style.width = pct(end - left);
    bed.append(band);
  }
  for (let i = 0; i <= 4; i++) {
    const line = el('div', 'ledger-rule');
    line.style.top = pct(25 * i);
    line.append(el('span', '', fmt(top * (4 - i) / 4)));
    bed.append(line);
  }

  const chart = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': true });
  const points = k => rows.map((r, i) => `${x(i)},${y(r[k])}`).join(' ');
  chart.append(svg('polygon', { points: `0,100 ${points(key)} 100,100`, fill: 'currentColor', opacity: '.13' }));
  if (compare) chart.append(svg('polyline', { points: points(compare), stroke: '#d3d8cd', 'stroke-dasharray': '5 5', 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke', fill: 'none' }));
  chart.append(svg('polyline', { points: points(key), stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', fill: 'none' }));
  bed.append(chart);
  const stride = Math.max(1, Math.ceil(last / 7));
  for (let i = 0; i <= last; i++) {
    if (i === last || (i % stride === 0 && last - i >= stride)) {
      const label = el('span', 'ledger-tick', rows[i].live ? 'Şimdi' : String(rows[i].day));
      label.style.left = pct(x(i));
      bed.append(label);
    }
    if (rows.length <= 20) {
      const dot = el('i', 'ledger-dot');
      dot.style.left = pct(x(i)); dot.style.top = pct(y(rows[i][key]));
      bed.append(dot);
    }
  }
  const cursor = el('div', 'ledger-cursor'), target = el('i', 'ledger-dot active');
  const input = el('input', 'ledger-seek');
  input.type = 'range'; input.min = 0; input.max = last; input.step = 1;
  input.setAttribute('aria-label', 'İncelenecek günü seç');
  input.oninput = () => onSelect(Number(input.value));
  // Parmak ve fare ile grafiğin her yerinden aynı sütun seçilebilsin.
  const seek = e => {
    const rect = bed.getBoundingClientRect();
    onSelect(Math.round(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * last));
  };
  input.onpointerdown = e => {
    if (e.button !== 0) return;
    e.preventDefault(); input.focus({ preventScroll: true }); input.setPointerCapture(e.pointerId); seek(e);
  };
  input.onpointermove = e => { if (input.hasPointerCapture(e.pointerId)) seek(e); };
  bed.append(cursor, target, input);

  return {
    box,
    move(i, description) {
      cursor.style.left = target.style.left = pct(x(i));
      target.style.top = pct(y(rows[i][key]));
      input.value = String(i);
      input.setAttribute('aria-valuetext', description);
    },
  };
}
