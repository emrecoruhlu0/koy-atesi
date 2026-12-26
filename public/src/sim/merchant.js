// Tüccarlar: pazar (ya da limandaki gemi) varken dolup taşan depoların fazlasını kendiliğinden satar. Yöntemler World sınıfına eklenir (world.js sonu).
import { costOf } from './build.js';
import { PRICES, LOT, MARKET, FOODS, MERCHANT } from './data.js';

export const Merchant = {
  /** Tüccarın bu maldan dokunmayacağı miktar: deponun payı, sıradaki planların ihtiyacı, kış odunu. */
  stockKept(k) {
    const cold = this.season.id === 'winter' || this.season.id === 'autumn', need = this.plans.reduce((s, p) => s + (costOf(p.type, p.mat)[k] ?? 0), 0);
    return Math.max(this.cap * MERCHANT.keep, need, k === 'wood' && cold ? this.villagers.length * MERCHANT.wood : 0);
  },
  /** Satılmaya hazır fazlalıklar, en dolu olan önce. Yemek ancak köy günlerce toksa satılır. */
  surplus() {
    const cold = this.season.id === 'winter' || this.season.id === 'autumn', fed = this.meals >= this.villagers.length * (cold ? MERCHANT.coldDays : MERCHANT.days);
    return Object.keys(PRICES).filter((k) => this.res[k] >= this.cap * MERCHANT.full && this.res[k] - LOT >= this.stockKept(k) && (!FOODS[k] || fed)).sort((a, b) => this.res[b] - this.res[a] || PRICES[b] - PRICES[a]);
  },
  /** Saniyede bir: gündüz her pazar MERCHANT.every saniyede bir parti satar. Aynı gün satılan her parti pazarı doyurur, sonraki ucuzlar. */
  merchantTick() {
    if (!this.autosell || this.phase !== 'day' || !this.canTrade || this.now < (this.nextSale ?? 0)) return;
    if (this.wonderBuy()) return;
    const k = this.surplus()[0]; if (!k) return;
    const t = (this.sold ??= { gold: 0, of: {} }), lots = Object.values(t.of).reduce((s, n) => s + n, 0) / LOT, p = Math.max(1, Math.round(this.price(k).sell * Math.max(MERCHANT.floor, MERCHANT.glut ** lots))); this.res[k] -= LOT; this.res.gold += p; this.market[k] = Math.max(MARKET.min, (this.market[k] ?? 1) / MARKET.step);
    t.gold += p; t.of[k] = (t.of[k] ?? 0) + LOT; this.nextSale = this.now + MERCHANT.every / Math.max(1, this.buildings.filter((b) => b.type === 'market' && b.built).length);
    if (!this.soldOnce) { this.soldOnce = true; this.say('Depo doldu, tüccarlar fazlasını satmaya başladı. Pazardan kapatabilirsin.', 'good', ...this.placeOf(this.has('market') ? 'market' : 'dock')); }
  },
  /** Sabah: dünkü satış rapora geçer. */
  merchantDawn() { if (this.sold) this.report.sold = this.sold; this.sold = null; },
};
