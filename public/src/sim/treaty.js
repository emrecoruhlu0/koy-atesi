// Ticaret anlaşmaları: komşuyla her sabah kendiliğinden mal değişimi. Yöntemler World sınıfına eklenir (world.js sonu). Anlaşma komşunun kaydında durur: a.treaty = { i, miss, n }.
import { ALLIES, LOT, PRICES, GOODS_WORD, TREATY } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), low = (k) => GOODS_WORD[k];
export const Treaty = {
  /** Komşunun teklifleri: tohumdan gelir, oyun boyunca aynı kalır. { give, a, get, b } */
  treatiesOf(ally) {
    const no = Object.keys(ALLIES).indexOf(ally.id), pairs = TREATY.pairs, first = Math.floor(dice(this.seed, no, 611) * pairs.length), step = 1 + Math.floor(dice(this.seed, no, 612) * (pairs.length - 1)); const list = [first, (first + step) % pairs.length].map((k) => pairs[k]); list.unshift([ALLIES[ally.id].likes, TREATY.rare[no % TREATY.rare.length]]);
    const vol = TREATY.value * (1 + (this.city?.rank ?? 0) * TREATY.grow); return list.filter(([g, h]) => g !== h).map(([give, get]) => ({ give, a: Math.max(1, Math.round((vol * LOT) / PRICES[give])), get, b: Math.max(1, Math.round((vol * TREATY.gain * (this.has('airport') ? TREATY.air : 1) * LOT) / PRICES[get])) }));
  },
  get treaties() { return this.allies.filter((a) => a.treaty); },
  get treatyMost() { return 1 + (this.has('post') ? 1 : 0) + ((this.city?.rank ?? 0) >= 3 ? 1 : 0); },
  canTreaty(a, i) {
    if (this.over) return no('Oyun bitti'); if (!this.has('market')) return no('Pazar gerekli'); if (!this.treatiesOf(a)[i]) return no('Böyle bir teklif yok'); if (a.treaty?.i === i) return no('Zaten yürürlükte');
    if (this.campOf(a.id)?.lost) return no('Yurtları karanlığa düştü'); if (a.bond < TREATY.trust) return no(`Dostluk ${TREATY.trust} olunca`);
    return !a.treaty && this.treaties.length >= this.treatyMost ? no(`En çok ${this.treatyMost} anlaşma`) : { ok: true };
  },
  signTreaty(a, i) { const c = this.canTreaty(a, i); if (!c.ok) return c; a.treaty = { i, miss: 0, n: 0 }; const t = this.treatiesOf(a)[i]; this.say(`${ALLIES[a.id].name} ile anlaşma yapıldı: her sabah ${t.a} ${low(t.give)} gider, ${t.b} ${low(t.get)} gelir.`, 'good', ...this.placeOf('market')); return c; },
  endTreaty(a) { if (!a.treaty) return no('Anlaşma yok'); a.treaty = null; this.shiftBond(a, -TREATY.quit); return { ok: true }; },
  treatyDawn() {
    for (const a of this.treaties) {
      const t = this.treatiesOf(a)[a.treaty.i], name = ALLIES[a.id].name; if (this.campOf(a.id)?.lost) { a.treaty = null; continue; }
      if (this.res[t.give] >= t.a) { this.res[t.give] -= t.a; this.gain(t.get, t.b); a.treaty.miss = 0; if (++a.treaty.n % 2 === 0) this.shiftBond(a, 1); continue; }
      if (++a.treaty.miss < TREATY.wait) { this.say(`${name} anlaşması için ${low(t.give)} yetmedi. Yarın da yetmezse anlaşma bozulur.`, 'warning', ...this.placeOf('market')); continue; }
      a.treaty = null; this.shiftBond(a, -TREATY.broke); this.say(`${name} ile ticaret anlaşması bozuldu, ${low(t.give)} yollayamadık.`, 'warning', ...this.placeOf('market'));
    }
  },
};
