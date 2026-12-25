// Gen aktarımı. Her genin iki kopyası vardır; çocuk her ebeveynden rastgele birini alır.
import { GENES, HIDDEN, HEREDITY as H } from './data.js';

export const plain = () => ({ ...Object.fromEntries(Object.keys(GENES).map((k) => [k, [0, 0]])), ...Object.fromEntries(Object.keys(HIDDEN).map((k) => [k, [0, 0]])) });

/** Göçmenin genleri. */
export function newGenes(rand) {
  const g = {}, copy = () => { const r = rand(); return r < H.spread ? -1 : r > 1 - H.spread ? 1 : 0; };
  for (const k in GENES) g[k] = [copy(), copy()];
  for (const k in HIDDEN) g[k] = [0, 0].map(() => (rand() < HIDDEN[k].carry ? 1 : 0));
  return g;
}
/** Çocuğun genleri. dark: ev karanlık toprağa yakın, gölge kanı daha kolay belirir. */
export function inherit(a, b, rand, dark = false) {
  const g = {}, pick = (p, k) => p.genes[k][rand() < 0.5 ? 0 : 1];
  for (const k in GENES) g[k] = [a, b].map((p) => {
    const n = pick(p, k);
    return rand() < H.mutate ? Math.max(-1, Math.min(Math.max(1, n), n + (rand() < 0.5 ? -1 : 1))) : n;
  });
  for (const k in HIDDEN) g[k] = [a, b].map((p) => pick(p, k) || (rand() < (dark && k === 'gloom' ? H.dark : H.spark) ? 1 : 0));
  return g;
}
/** Soy özelliğinin kopya sayısı: 0, 1 ya da 2. */
export const blood = (v, k) => (v.genes?.[k]?.[0] ?? 0) + (v.genes?.[k]?.[1] ?? 0);
/** Genin etkisi: -2…+2; kuşaklar boyu gelişirse +4. */
export const gene = (v, k) => (v.genes ? v.genes[k][0] + v.genes[k][1] : 0);
/** Gizli özellik yalnızca çift kopyada görünür. */
export const shows = (v, k) => !!v.genes && v.genes[k][0] + v.genes[k][1] === 2;
export const carries = (v, k) => !!v.genes && v.genes[k][0] + v.genes[k][1] === 1;
/** İyi genlerin bedeli: iştah. */
export const appetite = (v) => 1 + H.appetite * Math.max(0, Object.keys(GENES).reduce((s, k) => s + Math.min(2, gene(v, k)), 0)); // evrimle gelen fazlası bedava
