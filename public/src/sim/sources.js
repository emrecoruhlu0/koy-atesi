// Kaynak, ip, el: bir ocak neyi kazıyor, nereden alıyor, neden duruyor? Yöntemler World sınıfına eklenir (world.js sonu).
// Ocak tek yatağa bağlanır (b.vein). Yatak bitince o gün bekler ve haber verir, ertesi sabah en yakın başka yatağa geçer.
import { N, GRASS, WATER, FOREST, MINE, HERBS, GROVE, GROVE_KINDS, USES, BUILDINGS, GOODS_WORD } from './data.js';
import { rectDist } from './path.js';
import { isPit } from './mining.js';

const key = (q) => `${q.type}@${q.x},${q.y}`, up = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
/** Kaynağının başında çalışılan binalar. Maden ve Kuyu Ocağında iş yerin altındadır (below.js). */
const OUTSIDE = new Set(['openpit', 'claypit', 'herbalist']);
const WAYS = ['doğuda', 'güneydoğuda', 'güneyde', 'güneybatıda', 'batıda', 'kuzeybatıda', 'kuzeyde', 'kuzeydoğuda'];
export const CLAY_REACH = 3;

export const Sources = {
  /** Binanın menzilinde kazılabilen yataklar, en yakını önce. Demir damarı da cevher verir ve tükenmez. */
  lodesBy(b) {
    const out = []; for (const q of this.lodes) if (this.canDig(q, b)) { const d = this.lodeDist(q, b); if (d <= MINE.reach) out.push([d, q]); }
    out.sort((p, q) => p[0] - q[0]); const list = out.map((o) => o[1]);
    if (b.type !== 'derrick') { const s = this.sights.find((q) => q.type === 'iron' && rectDist(q.x, q.y, b) <= MINE.reach); if (s) list.push({ type: 'ore', name: s.name, endless: true, x: s.x, y: s.y }); }
    return list;
  },
  /** Ocağın kazdığı yatak: bağlı olduğu, yoksa en yakını. Bağlı yatak bugün bittiyse yarına kadar boş durur. */
  lodeOf(b) {
    const live = this.lodesBy(b), own = b.vein && live.find((q) => key(q) === b.vein); if (own) return own;
    if (live.length) return b.dry === this.day ? null : live[0];
    const old = this.lodes.find((q) => (q.type === 'oil') === (b.type === 'derrick') && this.lodeDist(q, b) <= MINE.reach && this.deepLode(q)); return old ? { type: old.type, name: old.name, endless: true, deep: true, x: old.x, y: old.y } : null;
  },
  veinKey(q) { return key(q); },
  /** Oyuncu ocağın yatağını seçer. */
  setVein(b, q) { if (!this.lodesBy(b).some((o) => key(o) === key(q))) return false; b.vein = key(q); delete b.dry; for (const v of this.villagers) if (v.job?.id === b.id && !v.carry) this.dropJob(v); return true; },
  /** Kazmaya başlarken bağ kurulur; yatak değiştiyse söylenir. */
  bindVein(b, q) { if (q.deep || b.vein === key(q)) return; if (b.vein) this.say(`${BUILDINGS[b.type]?.name ?? 'Maden'} artık başka yerden kazıyor: ${q.name}.`, 'info', b.x, b.y); b.vein = key(q); delete b.dry; },
  /** Bağlı yatak bitti: bugün dur, varsa yarınki yatağı söyle. */
  veinDone(b) { b.dry = this.day; const next = this.lodesBy(b)[0]; return next ? ` Yarın yanındaki yatağa geçilir: ${next.name}. Şimdi geçmek için ocağa tıkla.` : ''; },

  /** İşçilerin kendiliğinden topladığı miktar. */
  stockGoal() { return Math.min(USES.stock, this.cap * 0.4); },
  /** Binanın kaynak kareleri. Ağaç ve su da kaynaktır. ends: biter, back: geri gelir, never: bitmez. */
  sourcesOf(b) {
    if (BUILDINGS[b.type]?.lode) { const now = this.lodeOf(b); return this.lodesBy(b).map((q) => ({ q, on: !!now && key(now) === key(q), kind: q.endless ? 'never' : 'ends', tiles: q.tiles ?? [q.y * N + q.x] })); }
    if (b.type === 'nursery') { const tiles = this.groveTiles(b).filter((i) => this.fruitAt(i) || this.saplings.some((s) => s.i === i)); return tiles.length ? [{ on: true, kind: 'back', tiles }] : []; }
    const [reach, want, kind] = b.type === 'claypit' ? [CLAY_REACH, WATER, 'never'] : b.type === 'herbalist' ? [HERBS.reach, FOREST, 'back'] : [0]; if (!reach) return [];
    const tiles = []; for (let y = Math.max(0, b.y - reach); y < Math.min(N, b.y + b.h + reach); y++) for (let x = Math.max(0, b.x - reach); x < Math.min(N, b.x + b.w + reach); x++) if (this.terrain[y * N + x] === want && rectDist(x, y, b) <= reach) tiles.push(y * N + x);
    return tiles.length ? [{ on: true, kind, tiles }] : [];
  },
  sourceReach(type) { return BUILDINGS[type]?.lode ? MINE.reach : type === 'claypit' ? CLAY_REACH : type === 'herbalist' ? HERBS.reach : type === 'nursery' ? GROVE.reach : 0; },
  /** İpin ucu: bağlı kaynağın binaya en yakın karesi; yoksa -1. n verilirse yakındaki kareler sırayla dağıtılır. */
  spotBy(b, n = 0) {
    const s = this.sourcesOf(b).find((q) => q.on); if (!s) return -1;
    const list = s.tiles.map((i) => [rectDist(i % N, (i / N) | 0, b), i]).filter(([d, i]) => d <= this.sourceReach(b.type) && !this.fog[i] && !this.corrupt[i] && !this.bmap[i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return list.length ? list[n % Math.min(list.length, 4)][1] : -1;
  },
  /** İşçinin çalışacağı yer: gündüz kaynağın başı, gece ya da ulaşılamıyorsa binanın yanı. */
  workRect(v, j, b) {
    if (b.type === 'nursery' && b.built && j.spot >= 0) return { x: j.spot % N, y: (j.spot / N) | 0, w: 1, h: 1 };
    if (!OUTSIDE.has(b.type) || !b.built || this.phase !== 'day') return b;
    j.spot ??= this.spotBy(b, v.id + this.day); return j.spot >= 0 ? { x: j.spot % N, y: (j.spot / N) | 0, w: 1, h: 1 } : b;
  },

  /** Tek cümle, kurarken de seçince de aynı: "[Kaynak] → [Mal]. [Ne kadar]." */
  sourceLine(b) {
    if (b.type === 'claypit') return this.sourcesOf(b).length ? 'Su kıyısı → Kil. Bitmez.' : 'Burada su kıyısı yok.';
    if (b.type === 'nursery') return `Boş çimen → Ağaç ve meyve. ${GROVE.reach} kare çevresine diker.`;
    if (b.type === 'herbalist') { const n = this.treesBy(b); return n ? `${n} ağaçlık kare → Şifalı ot. Ağaçlar eksilmez${n < HERBS.full ? `, ${HERBS.full} kare olursa en hızlı` : ''}.` : 'Burada ağaç yok.'; }
    const q = this.lodeOf(b); if (!q) return null; const good = up(GOODS_WORD[q.type] ?? q.type);
    return q.deep ? `${q.name} → ${good}. Tükendi, derinden az mal çıkıyor.` : q.endless ? `${q.name} → ${good}. Tükenmez.` : q.tiles ? `${q.name} → ${good}. Bu katta ${q.lay[Math.max(0, this.layerOf(q, b))]} birim kaldı.` : `${q.name} → ${good}. ${q.left} birim kaldı.`;
  },
  /** Menzilde yatak yoksa en yakın bilinen yatağı ve yönünü söyler. */
  farSource(b) {
    let best = null, bd = Infinity; for (const q of this.lodes) if (this.canDig(q, b) && this.seesLode(q)) { const d = this.lodeDist(q, b); if (d < bd) { bd = d; best = q; } }
    if (!best) return 'Burada kaynak yok. Bilinen bir yatak da yok, çevreyi keşfet.';
    const a = Math.atan2(best.y - b.y, best.x - b.x); return `Burada kaynak yok. ${best.name} ${Math.round(bd)} kare ${WAYS[(Math.round(a / (Math.PI / 4)) + 8) % 8]}.`;
  },
  /** Ocak çalışıyor mu, durduysa neden? act: oyuncunun yapabileceği şey ('dig' yine de kaz, 'vein' başka yatak). */
  pitState(b) {
    const stop = (text, act) => ({ ok: false, text: `Duruyor: ${text}`, act }), crew = this.villagers.filter((v) => v.job?.id === b.id).length;
    if (b.shut > this.day) return stop(`göçük temizleniyor, ${b.shut - this.day} gün sonra açılır.`); if (this.buildingCorrupted(b)) return stop('toprak bozuk. Arındır ya da yanına Işık Kulesi kur.');
    const q = this.lodeOf(b); if (!q) return this.lodesBy(b).length ? stop('yatak bitti, yarın yanındakine geçilir.', 'vein') : stop('yatak bitti.');
    const word = GOODS_WORD[q.type] ?? q.type; if (this.res[q.type] >= this.cap) return stop(`depoda ${word} için yer yok.`);
    if (crew) return { ok: true, text: 'Çalışıyor.' };
    if (!b.first && !b.push && b.floors?.[b.at]?.aim === undefined && this.res[q.type] >= this.stockGoal() && this.res.stone < this.cap) return stop(`depoda yeterince ${word} var (${Math.floor(this.res[q.type])}).`, 'dig');
    if (!this.priority.stone) return stop('Taş işinin önceliği kapalı. Soldaki İşler sekmesinden aç.');
    return { ok: false, text: this.phase === 'night' ? 'Gece: sabahı bekliyor.' : 'Bekliyor: gelecek boş köylü yok.' };
  },
  /** Çıplak kaya ya da ağaca tıklayınca ne olduğu; başka yerde null. */
  groundLine(x, y) {
    const i = y * N + x, t = this.terrain[i], n = this.amount[i], dark = this.taintLine(x, y);
    const young = t === GRASS && this.saplings.find((q) => q.i === i); if (young) return `${young.kind === 'wood' ? 'Fidan' : `${GROVE_KINDS[young.kind].name} fidanı`}: ${Math.max(1, young.left)} gün sonra ağaç olur.`;
    if (t === GRASS) return dark;
    const f = this.fruitAt(i); if (f) return `${GROVE_KINDS[f].name} ağacı: dalında ${this.ripe[i]} meyve. Oduncular kesmez, öncelik verirsen keser.`;
    const base = t === FOREST ? `Ağaç: ${n} odun. ${this.zone[i] ? 'Yeşil alandaysa kesilmez.' : 'Oduncular kendiliğinden keser.'}` : t === WATER || !n ? null : `Kaya: ${n} taş. Taşçılar kendiliğinden kırar. İçinden cevher çıkmaz, cevher için Maden bir yatağın yanına kurulur.`;
    return base && dark ? `${base} ${dark}` : base ?? dark;
  },
};
