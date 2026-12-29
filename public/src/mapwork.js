// Yeni oyun ekranındaki harita resimlerini ayrı iş parçacığında kurar. İstek: { seed, map, n, ask }, yanıt: { ask, n: kenar, pix }.
import { World } from './sim/world.js';
import { GRASS, FOREST, STONE, BLOCK } from './sim/data.js';
import { findTrial } from './trials.js';
import { survey } from './trial_survey.js';

const color = { [GRASS]: [116, 156, 78], [FOREST]: [46, 92, 50], [STONE]: [152, 146, 138], [BLOCK]: [126, 110, 82] };
let last = null; // sırada bekleyen eski istekler atlanır
onmessage = (e) => { if (!last) setTimeout(work, 0); last = e.data; };
function work() {
  const { seed, map, n, ask, trail } = last; last = null;
  const trial = trail && findTrial(trail);
  const w = new World(seed, trial?.level ?? 'normal', map, null, n), k = Math.max(1, n / 256), m = n / k, pix = new Uint8ClampedArray(m * m * 4);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const i = Math.floor(y * k) * n + Math.floor(x * k), c = w.corrupt[i] ? [120, 44, 104] : color[w.terrain[i]] ?? [58, 126, 148], q = (y * m + x) * 4; pix[q] = c[0]; pix[q + 1] = c[1]; pix[q + 2] = c[2]; pix[q + 3] = 255; }
  for (const c of w.cores) { const r = Math.max(2, m / 90), X = c.x / k, Y = c.y / k; for (let y = Math.floor(Y - r); y <= Y + r; y++) for (let x = Math.floor(X - r); x <= X + r; x++) if (x >= 0 && y >= 0 && x < m && y < m) pix.set([190, 60, 160, 255], (y * m + x) * 4); }
  const spots = trial && n === m ? survey(w,trial.building) : [];
  postMessage({ ask, n: m, pix, spots });
}
