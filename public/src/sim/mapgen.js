import { LANDS, LAND_IDS } from './lands.js';
import { OPEN, N, GRASS, FOREST, STONE, WATER, CORE, MAPS, WIDE, isWide, sizeOf } from './data.js';

export function makeNoise(rand, cell) {
  const g = Math.ceil(N / cell) + 2;
  const v = Array.from({ length: g * g }, rand);
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = s(fx - ix), ty = s(fy - iy);
    const a = v[iy * g + ix], b = v[iy * g + ix + 1], c = v[(iy + 1) * g + ix], d = v[(iy + 1) * g + ix + 1];
    return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
  };
}

const NONE = {};
/** Arazi ve çekirdek yerleri. Ulaşılabilirlik kontrolünü çağıran yapar. */
export function generate(rand, map = 'valley', lands = null) {
  const terrain = new Uint8Array(N * N), amount = new Uint8Array(N * N);
  const wide = isWide(), L = wide ? WIDE.scale(N) : 1, F = wide ? 0.14 : 0;
  const wood = makeNoise(rand, 7 * L), rock = makeNoise(rand, 6 * L), wet = makeNoise(rand, 11 * L), fine = makeNoise(rand, 3);
  const c = N / 2, M = MAPS[map], { ring, cores: count } = sizeOf(N), big = wide ? Math.min(N / 64, ring * 0.052) : N / 64;
  // Geniş haritada köyün çevresi ova olur; uzaklaştıkça orman, dağ ve göl sıklaşır.
  const ease = (d) => { if (!wide) return 0; const t = Math.max(0, Math.min(1, (d - ring * 0.3) / (ring * 0.6))); return 1 - 0.65 * t * t * (3 - 2 * t) + Math.max(0, 1 - d / WIDE.calm); }, core = wide ? WIDE.home : OPEN.core;
  // Kıyıda ve adalarda denizin yerini çekirdeklerin yeri belirler.
  const seaAng = M.sea ? rand() * Math.PI * 2 : 0, bay = M.sea ? makeNoise(rand, 8 * L) : null;
  const spots = !M.sea ? null : Array.from({ length: count }, (_, k) => {
    const ang = seaAng + (map === 'coast' || map === 'atoll' ? Math.PI + (k - (count - 1) / 2) * (2.3 / (count - 1)) : (k * Math.PI * 2) / count) + (rand() - 0.5) * 0.4;
    return [Math.round(c + Math.cos(ang) * ring), Math.round(c + Math.sin(ang) * ring)];
  });
  const bridge = (x, y) => Math.min(...spots.map(([a, b]) => { // merkezden çekirdeğe giden doğruya uzaklık
    const dx = a - c, dy = b - c, t = Math.max(0, Math.min(1, ((x - c) * dx + (y - c) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - c - dx * t, y - c - dy * t);
  }));
  const isSea = (x, y) => {
    const wave = (bay(x, y) - 0.5) * 8 * L;
    if (map === 'coast') return (x - c) * Math.cos(seaAng) + (y - c) * Math.sin(seaAng) > 14 * big + wave;
    if (map === 'atoll') {
      const proj = (x - c) * Math.cos(seaAng) + (y - c) * Math.sin(seaAng);
      const r = Math.hypot(x - c, y - c);
      return proj > (wide ? 16 : 12.5) * big + wave * 0.7 || (r > (wide ? 19 : 17.5) * big + wave * 0.5 && bridge(x, y) > (wide ? 4.4 : 2.8) && spots.every(([a, b]) => Math.hypot(x - a, y - b) > 7) && wave < 2.2 * L);
    }
    return Math.hypot(x - c, y - c) > 15 * big + wave * 0.6 && bridge(x, y) > (wide ? 3.6 : 2.4) + (wave * 0.2) / L && spots.every(([a, b]) => Math.hypot(x - a, y - b) > 7 + (wave * 0.4) / L) && wave < 2.6 * L;
  };
  const set = (x, y, t) => {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    terrain[i] = t;
    amount[i] = t === FOREST ? 25 : t === STONE ? 60 : 0;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c);
    let t = GRASS; const e = ease(d), G = lands?.[y * N + x] ? LANDS[LAND_IDS[lands[y * N + x]]].gen ?? NONE : NONE; // toprağın arazisi
    if (M.sea && isSea(x, y)) t = WATER;
    else if (map === 'canyon' && !wide && d > core + 4 && d < ring - 2 && Math.abs(Math.abs(x - c) - Math.abs(y - c)) < 2.2 && Math.abs(x - c) > 6 && Math.abs(y - c) > 6) t = STONE;
    else if (map === 'islands' && d > 13 * big && bridge(x, y) < 1.6) t = GRASS; // geçit açık kalsın
    else if (wet(x, y) > M.water + e * WIDE.ease.water + (G.water ?? 0)) t = WATER;
    else if (rock(x, y) * (0.8 + F) + fine(x, y) * (0.2 - F) > M.rock + e * WIDE.ease.rock + (G.rock ?? 0)) t = STONE;
    else if (wood(x, y) * (0.75 + F) + fine(x, y) * (0.25 - F) > M.wood + e * WIDE.ease.wood + (G.wood ?? 0)) t = FOREST;
    set(x, y, d < core ? GRASS : t);
  }
  // Köyün yakınında her zaman bir orman ve bir taş yatağı olsun.
  const blob = (ang, dist, r, t) => {
    const bx = Math.round(c + Math.cos(ang) * dist), by = Math.round(c + Math.sin(ang) * dist);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.hypot(x, y) <= r - 0.6 + rand() * 0.8) set(bx + x, by + y, t);
    }
  };
  const a0 = rand() * Math.PI * 2;
  blob(a0, core + 2.5, wide ? 4 : 3, FOREST);
  blob(a0 + 2.2, core + 3, wide ? 4 : 3, FOREST);
  blob(a0 + 4.1, core + 2, wide ? 3 : 2, STONE);
  if (wide) for (let k = 0; k < 9; k++) blob(a0 + 1.1 + k * 2.399, core + 10 + k * 3, 3 + (k % 3), k % 3 === 2 ? STONE : FOREST); // ovada seyrek korular ve kayalıklar

  const cores = [];
  const b0 = M.sea ? 0 : rand() * Math.PI * 2;
  for (let k = 0; k < count; k++) {
    const ang = M.sea ? 0 : b0 + (k * Math.PI * 2) / count + (rand() - 0.5) * 0.5;
    const [x, y] = spots?.[k] ?? [Math.round(c + Math.cos(ang) * ring), Math.round(c + Math.sin(ang) * ring)];
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.hypot(dx, dy) < 3.3) set(x + dx, y + dy, GRASS);
    cores.push({ id: k + 1, x, y, hp: CORE.hp, maxHp: CORE.hp, defend: 0, burning: false });
  }
  return { terrain, amount, cores };
}
