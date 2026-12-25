import { OPEN, N, GRASS, FOREST, STONE, WATER, CORE, MAPS, sizeOf } from './data.js';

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

/** Arazi ve çekirdek yerleri. Ulaşılabilirlik kontrolünü çağıran yapar. */
export function generate(rand, map = 'valley') {
  const terrain = new Uint8Array(N * N), amount = new Uint8Array(N * N);
  const wood = makeNoise(rand, 7), rock = makeNoise(rand, 6), wet = makeNoise(rand, 11), fine = makeNoise(rand, 3);
  const c = N / 2, M = MAPS[map], { ring, cores: count } = sizeOf(N), big = N / 64;
  // Kıyıda ve adalarda denizin yerini çekirdeklerin yeri belirler.
  const seaAng = M.sea ? rand() * Math.PI * 2 : 0, bay = M.sea ? makeNoise(rand, 8) : null;
  const spots = !M.sea ? null : Array.from({ length: count }, (_, k) => {
    const ang = seaAng + (map === 'coast' ? Math.PI + (k - (count - 1) / 2) * (2.3 / (count - 1)) : (k * Math.PI * 2) / count) + (rand() - 0.5) * 0.4;
    return [Math.round(c + Math.cos(ang) * ring), Math.round(c + Math.sin(ang) * ring)];
  });
  const bridge = (x, y) => Math.min(...spots.map(([a, b]) => { // merkezden çekirdeğe giden doğruya uzaklık
    const dx = a - c, dy = b - c, t = Math.max(0, Math.min(1, ((x - c) * dx + (y - c) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - c - dx * t, y - c - dy * t);
  }));
  const isSea = (x, y) => {
    const wave = (bay(x, y) - 0.5) * 8;
    if (map === 'coast') return (x - c) * Math.cos(seaAng) + (y - c) * Math.sin(seaAng) > 14 * big + wave;
    return Math.hypot(x - c, y - c) > 15 * big + wave * 0.6 && bridge(x, y) > 2.4 + wave * 0.2 && spots.every(([a, b]) => Math.hypot(x - a, y - b) > 7 + wave * 0.4) && wave < 2.6;
  };
  const set = (x, y, t) => {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    terrain[i] = t;
    amount[i] = t === FOREST ? 25 : t === STONE ? 60 : 0;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c);
    let t = GRASS;
    if (M.sea && isSea(x, y)) t = WATER;
    else if (map === 'islands' && d > 13 * big && bridge(x, y) < 1.6) t = GRASS; // geçit açık kalsın
    else if (wet(x, y) > M.water) t = WATER;
    else if (rock(x, y) * 0.8 + fine(x, y) * 0.2 > M.rock) t = STONE;
    else if (wood(x, y) * 0.75 + fine(x, y) * 0.25 > M.wood) t = FOREST;
    set(x, y, d < OPEN.core ? GRASS : t);
  }
  // Köyün yakınında her zaman bir orman ve bir taş yatağı olsun.
  const blob = (ang, dist, r, t) => {
    const bx = Math.round(c + Math.cos(ang) * dist), by = Math.round(c + Math.sin(ang) * dist);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.hypot(x, y) <= r - 0.6 + rand() * 0.8) set(bx + x, by + y, t);
    }
  };
  const a0 = rand() * Math.PI * 2;
  blob(a0, OPEN.core + 2.5, 3, FOREST);
  blob(a0 + 2.2, OPEN.core + 3, 3, FOREST);
  blob(a0 + 4.1, OPEN.core + 2, 2, STONE);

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
