// Topraklar: geniş haritada köyün çevresindeki ovanın dışı ayrı diyarlara bölünür. Her birinin arazisi, görünüşü, havası ve işe etkisi başkadır. Yöntemler World sınıfına eklenir (world.js sonu).
// this.lands: kare başına toprak numarası (LAND_IDS sırası). Yalnız tohumdan ve boyuttan çıkar, kayda yazılmaz; eski kayıtlar da topraklarına kavuşur.
import { CROP, N, isWide, sizeOf } from './data.js';
import { dice } from './lore.js';

/** work: işin türüne göre hız. heat: köylü başına her akşam fazladan yakacak, kışın dışında da. foe: gece saldırısının boyu. mood: her sabah moral. gen: arazi üretiminde eşik kayması (eksi olan çoğalır). look: çizim. */
export const LANDS = {
  hearth: { name: 'Ocak Ovası', text: 'Köyün doğduğu ova. Her şeyden biraz var.', work: {}, color: [122, 158, 84] },
  frost: { name: 'Ak Yayla', text: 'Kar hiç kalkmaz. Taşı ve cevheri bol, tarlası cimridir. Soğuk, karanlığı da yavaşlatır.', good: 'Taş ve maden işi %25 hızlı, gece saldırıları %20 küçük', bad: 'Tarla işi %35 yavaş, her akşam ısınmak için odun gider', work: { stone: 1.25, food: 0.65 }, heat: 0.35, foe: 0.8, gen: { rock: -0.05, wood: 0.02 }, color: [206, 218, 224], look: 'winter' },
  steppe: { name: 'Altın Bozkır', text: 'Ufka kadar başak rengi ot. Ekin coşar, ağaç az bulunur.', good: 'Tarla işi %30 hızlı', bad: 'Ağaç seyrek, açık arazide saldırılar %10 büyük', work: { food: 1.3 }, foe: 1.1, gen: { wood: 0.1, rock: 0.05, water: 0.03 }, color: [206, 178, 92], look: 'steppe' },
  forest: { name: 'Ulu Orman', text: 'Gökyüzünü örten çamlar. Odun bitmez, toprak gölgede kalır.', good: 'Odun işi %30 hızlı', bad: 'Tarla işi %15 yavaş', work: { wood: 1.3, food: 0.85 }, gen: { wood: -0.11, rock: 0.04 }, color: [52, 98, 62], look: 'forest' },
  marsh: { name: 'Sisli Sazlık', text: 'Su her yerde. Balığı ve otu bol, sabahları sis iner.', good: 'Balık ve bahçe işi %30 hızlı, gece saldırıları %10 küçük', bad: 'Taş işi %20 yavaş, nemli hava keyif kaçırır', work: { fish: 1.3, veg: 1.3, stone: 0.8 }, foe: 0.9, mood: -1, gen: { water: -0.06, rock: 0.05 }, color: [104, 128, 88], look: 'marsh' },
  red: { name: 'Kızıl Toprak', text: 'Demir kokan kuru topraklar. Ustaların yurdudur.', good: 'Taş işi %20, atölyeler %15 hızlı', bad: 'Tarla işi %20 yavaş, ağaç seyrek', work: { stone: 1.2, craft: 1.15, food: 0.8 }, gen: { rock: -0.07, wood: 0.09, water: 0.08 }, color: [190, 112, 70], look: 'red' },
  honey: { name: 'Bal Vadisi', text: 'Çiçekten geçilmeyen yumuşak bir vadi. İnsanın içi açılır.', good: 'Her sabah moral artar, tarla ve bahçe işi %12 hızlı', bad: 'Taş işi %15 yavaş, güzelliği karanlığı da çeker: saldırılar %15 büyük', work: { food: 1.12, veg: 1.12, stone: 0.85 }, foe: 1.15, mood: 2, gen: { rock: 0.06, water: 0.02 }, color: [156, 190, 96], look: 'honey' },
};
export const LAND_IDS = Object.keys(LANDS);

/** Kare başına toprak numarası; dar haritada null. Kuzeyi hep kar, güneyi hep bozkırdır, kalanı tohum karar verir. */
export function makeLands(seed) {
  if (!isWide()) return null;
  const c = N / 2, home = sizeOf(N).ring + 12, out = new Uint8Array(N * N), roll = (n) => dice(seed, n, 1723), rest = ['forest', 'marsh', 'red', 'honey'];
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(roll(i) * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  const ring = ['frost', rest[0], rest[1], 'steppe', rest[2], rest[3]], sites = ring.map((k, i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / ring.length + (roll(20 + i) - 0.5) * 0.4, d = N * (0.37 + roll(30 + i) * 0.06); return [c + Math.cos(a) * d, c + Math.sin(a) * d, LAND_IDS.indexOf(k)]; });
  // Sınırlar dalgalı olsun: iki boyda yumuşak gürültü
  const wave = (cell, salt) => { const g = Math.ceil(N / cell) + 2, v = Float32Array.from({ length: g * g }, (_, i) => dice(seed, i, salt) - 0.5), s = (t) => t * t * (3 - 2 * t); return (x, y) => { const fx = x / cell, fy = y / cell, a = fx | 0, b = fy | 0, p = s(fx - a), q = s(fy - b), k = b * g + a; return (v[k] * (1 - p) + v[k + 1] * p) * (1 - q) + (v[k + g] * (1 - p) + v[k + g + 1] * p) * q; }; };
  const far = Math.max(14, N / 14), big = wave(far, 1724), side = wave(far, 1725), fine = wave(7, 1726);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x + big(x, y) * far * 1.5 + fine(x, y) * 5, v = y + side(x, y) * far * 1.5 + fine(y, x) * 5; if (Math.hypot(u - c, v - c) < home) continue;
    let best = 0, bd = Infinity; for (const [a, b, k] of sites) { const d = (u - a) * (u - a) + (v - b) * (v - b); if (d < bd) { bd = d; best = k; } } out[y * N + x] = best;
  }
  return out;
}

/** Büyük haritada özel ad desteyi aşan yerlerin genel adı. */
const PLAIN_SIGHT = { elder: 'Yaşlı Ağaç', spring: 'Sıcak Pınar', iron: 'Demirli Kaya', reeds: 'Kuş Sazlığı' };

export const Lands = {
  nameSights() { for (const s of this.sights) s.name ??= PLAIN_SIGHT[s.type] ?? null; },
  landAt(x, y) { return LAND_IDS[this.lands?.[Math.floor(y) * N + Math.floor(x)] ?? 0] ?? 'hearth'; },
  /** Köyün oturduğu toprak. */
  get homeLand() { return LANDS[this.landAt(this.hx, this.hy)]; },
  /** Çalıştığı yerin toprağı köylünün işini hızlandırır ya da yavaşlatır. */
  groundFx(v, kind) { const k = this.lands?.[Math.floor(v.y) * N + Math.floor(v.x)]; if (!k) return 1; const work = LANDS[LAND_IDS[k]].work; return work[kind === 'food' ? CROP[this.byId.get(v.job?.id)?.type] ?? kind : kind] ?? 1; },
};
