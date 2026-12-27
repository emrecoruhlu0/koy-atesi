// Bina önü ayrıntıları: çamaşır ipi, odun istifi, ağ sergisi, kardan adam. Yalnız çizimdir; boş çimene konur, oyunu etkilemez.
import { tint } from './art.js';
const COL = ['#a8503a', '#e9e2d0', '#3f6d86', '#b0823a', '#79507f', '#7a8a3c'];
const crate = (p, x, y, c = '#a67a4c') => { p(c, x, y - 6, 6, 6); p(tint(c, 0.25), x, y - 6, 6, 1); p(tint(c, -0.35), x, y - 1, 6, 1); p(tint(c, -0.25), x + 2, y - 5, 1, 4); };
const barrel = (p, x, y) => { p('#8a5f3a', x, y - 7, 5, 7); p('#4a4540', x, y - 5, 5, 1); p('#4a4540', x, y - 2, 5, 1); p('#a67a4c', x + 1, y - 7, 1, 7); };
const logs = (p, x, y) => { for (const [a, b] of [[0, 0], [4, 0], [8, 0], [2, 3], [6, 3], [4, 6]]) { p('#6d4b2e', x + a, y - 4 - b, 4, 4); p('#c9965a', x + a + 1, y - 3 - b, 2, 2); } };
/** Her çizim (p, x, y, t, n): x karenin solu, y tabanı, t zaman, n binanın sayısı. */
export const YARD = {
  wash(p, x, y, t, n) { p('#5b3b24', x + 1, y - 13, 1, 13); p('#5b3b24', x + 14, y - 13, 1, 13); p('#cbbf9f', x + 1, y - 12, 14, 1); for (let k = 0; k < 3; k++) { const w = Math.round(Math.sin(t * 2 + k + n)), c = COL[(n + k) % 6]; p(c, x + 3 + k * 4, y - 11, 3, 5); p(c, x + 3 + k * 4 + w, y - 6, 3, 1); p(tint(c, -0.2), x + 5 + k * 4, y - 11, 1, 5); } },
  snowman(p, x, y) { p('#0002', x + 3, y - 1, 10, 2); p('#e6eff3', x + 4, y - 7, 8, 7); p('#ffffff', x + 5, y - 7, 5, 5); p('#eef5f8', x + 5, y - 12, 6, 5); p('#17130f', x + 6, y - 11, 1, 1); p('#17130f', x + 9, y - 11, 1, 1); p('#e2782f', x + 8, y - 10, 2, 1); p('#a8503a', x + 5, y - 8, 6, 1); p('#4a3a2c', x + 6, y - 14, 4, 2); p('#5b3b24', x + 1, y - 6, 3, 1); p('#5b3b24', x + 12, y - 7, 3, 1); },
  logs(p, x, y) { p('#0003', x + 1, y - 1, 13, 1); logs(p, x + 1, y); },
  bench(p, x, y) { p('#96703f', x + 1, y - 5, 9, 2); p('#5b3b24', x + 2, y - 3, 1, 3); p('#5b3b24', x + 8, y - 3, 1, 3); barrel(p, x + 11, y); },
  crates(p, x, y) { crate(p, x + 1, y); crate(p, x + 8, y, '#96703f'); crate(p, x + 4, y - 6, '#b8895a'); },
  nets(p, x, y) { p('#5b3b24', x + 1, y - 11, 1, 11); p('#5b3b24', x + 14, y - 11, 1, 11); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) p('#c9d6cf', x + 2 + a * 2 + (b % 2), y - 10 + b * 2, 1, 1); p('#e2a03f', x + 3, y - 3, 2, 2); p('#e2a03f', x + 10, y - 3, 2, 2); },
  coal(p, x, y) { p('#2a2724', x + 2, y - 4, 11, 4); p('#3a3632', x + 4, y - 6, 7, 2); p('#4f4a45', x + 5, y - 6, 2, 1); p('#4f4a45', x + 9, y - 3, 2, 1); p('#8a5f3a', x + 12, y - 11, 1, 8); p('#8b9096', x + 11, y - 4, 3, 3); },
  sacks(p, x, y) { for (const [a, b, c] of [[1, 0, '#c9b48a'], [7, 0, '#b8a27a'], [4, -5, '#d6c39a']]) { p(c, x + a, y - 6 + b, 6, 6); p(tint(c, -0.3), x + a, y - 1 + b, 6, 1); p('#7c5434', x + a + 2, y - 7 + b, 2, 1); } },
  pots(p, x, y) { for (const a of [1, 6, 11]) { p('#a8603a', x + a, y - 4, 4, 4); p('#c27a50', x + a, y - 4, 4, 1); p('#6f9a3c', x + a, y - 7, 4, 3); p(COL[a % 6], x + a + 1, y - 8, 1, 1); } },
  chalk(p, x, y) { p('#f2eedf', x + 2, y - 9, 4, 1); p('#f2eedf', x + 2, y - 5, 4, 1); p('#f2eedf', x + 2, y - 9, 1, 5); p('#f2eedf', x + 6, y - 9, 1, 5); p('#f2eedf', x + 7, y - 7, 4, 1); p('#a8503a', x + 11, y - 4, 3, 3); p('#e2c05a', x + 12, y - 4, 1, 1); },
  stones(p, x, y) { for (const [a, b] of [[1, 0], [8, 0], [4, 5]]) { p('#8d877c', x + a, y - 5 - b, 6, 5); p('#b3ada0', x + a, y - 5 - b, 6, 1); p('#5a564f', x + a, y - 1 - b, 6, 1); } },
};
const OF = { bakery: 'sacks', kitchen: 'pots', sawmill: 'logs', charcoal: 'logs', smithy: 'coal', smelter: 'coal', mason: 'stones', dock: 'nets', market: 'crates', storage: 'crates', tavern: 'bench', library: 'bench', weaver: 'wash', infirmary: 'pots', herbalist: 'pots', school: 'chalk', stop: 'crates', workshop: 'coal', shrine: 'pots', barracks: 'bench' };
/** Binanın yanında duracak ayrıntı: [ad, kare] ya da null. Evlerde mevsime ve ev halkına göre değişir. */
export function yardOf(w, b, kids) {
  if (!b.built || b.up !== undefined || b.fire > 0) return null; const winter = w.season.id === 'winter', kind = b.type === 'house' ? (winter ? (kids ? 'snowman' : 'logs') : b.id % 3 ? 'wash' : 'pots') : winter && OF[b.type] === 'pots' ? 'logs' : OF[b.type]; if (!kind) return null;
  const N = w.size, y = b.y + b.h - 1; for (const x of b.id % 2 ? [b.x - 1, b.x + b.w] : [b.x + b.w, b.x - 1]) { const i = y * N + x; if (x < 1 || x >= N - 1 || w.terrain[i] || w.bmap[i] || w.road[i] || w.corrupt[i] || w.fog[i] || w.hill[i] || w.ditch[i] || w.bloom[i] || w.rig[i] || w.rails?.[i]) continue; return [kind, i]; } return null;
}
