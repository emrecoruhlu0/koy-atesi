// Köylülerin huyları ve aralarındaki alışveriş. Yöntemler World sınıfına eklenir (world.js sonu).
import { gene, blood } from './genes.js';
import { dice } from './lore.js';
import { PATHS, TECH_FX, GENES, GENE_USE, BLOODS, EVOLVING, DOG, TRAITS, EVOLVE, GOODS, BAZAAR, TAX } from './data.js';

export const Folk = {
  /** Huyların rastgele dizisi: harita, saldırı ve aileler bundan etkilenmez. */
  prand() { return this.roll('prng'); },
  /** Huyun bir etkisi; huyu yoksa ya da bu konuda etkisi yoksa d. */
  trait(v, k, d) {
    const t = TRAITS[v.trait], n = t?.[k];
    return n === undefined ? d : t.good?.includes(k) ? d + (n - d) * (1 + EVOLVE.step * ((v.gift ?? 1) - 1)) : n;
  },
  /** Bu huya ya da ondan evrilmiş bir huya sahip mi? */
  acts(v, id) { return v.trait === id || !!TRAITS[v.trait]?.like?.includes(id); },
  traitName(v) { const n = EVOLVE.names[(v.gift ?? 1) - 1] + TRAITS[v.trait].name.toLocaleLowerCase('tr'); return n[0].toLocaleUpperCase('tr') + n.slice(1); },
  /** Huyun nereden geldiğini anlatan ek; ana babasına çekmediyse boş. */
  roots(v) {
    const kin = (this.tree[v.id]?.p ?? []).map((id) => this.person(id)).filter((p) => p?.trait), from = TRAITS[v.trait].from;
    if (from && !kin.some((p) => p.trait === v.trait)) return ' (ana babasının huyları birleşti)';
    const p = kin.find((o) => o.trait === v.trait);
    return !p ? '' : (v.gift ?? 1) > (p.gift ?? 1) ? ` (${p.name} gibi, ondan da güçlü)` : ` (${p.name} gibi)`;
  },
  /** Doğumda evrim: ana babanın çok çalıştırdığı genler güçlenir, ustalık soy özelliğine dönüşebilir. */
  evolve(v, parents) {
    const best = (p, trades) => Math.max(...trades.map((t) => this.rank(p, t)));
    for (const k in GENES) parents.forEach((p, i) => {
      if (v.genes[k][i] >= EVOLVING.copy || this.prand() >= best(p, GENE_USE[k]) * EVOLVING.gene * (this.walks('lineage') ? PATHS.lineage.fx : 1)) return;
      v.genes[k][i]++; (v.rose ??= []).includes(k) || v.rose.push(k);
    });
    for (const k in BLOODS) {
      const c = parents.map((p) => p.genes[k]?.[this.prand() < 0.5 ? 0 : 1] || (best(p, BLOODS[k].of) >= 3 && this.prand() < EVOLVING.wake ? 1 : 0));
      if (c[0] || c[1]) v.genes[k] = c;
    }
  },
  bloodWork(v, kind) { let n = 1; for (const k in BLOODS) if (BLOODS[k].kinds?.includes(kind)) n += BLOODS[k].work * blood(v, k); return kind === 'craft' && this.knows('kiln') ? n * TECH_FX.craft : n; },
  armorOf(v) { return 1 - BLOODS.hide.armor * blood(v, 'hide'); },
  /** Yetişkinlerin gen ortalaması. */
  geneTally() { const a = this.adults; return Object.fromEntries(Object.keys(GENES).map((k) => [k, a.reduce((s, v) => s + gene(v, k), 0) / Math.max(1, a.length)])); },
  lineOf(o) { return 1 + EVOLVING.line * (o.line ?? 0); },
  /** Sabah: yer ve yiyecek varken iki tok köpekten yavru doğabilir; iki ırkın da huyunu alır. */
  litter() {
    const ok = this.dogs.filter((o) => !o.hungry && this.day - o.since >= 3);
    if (ok.length < 2 || this.dogs.length >= DOG.max || this.meals < this.dinner * 1.5 || this.prand() >= EVOLVING.pup) return;
    for (const o of ok) this.dogGenes(o); const [a, b] = this.pickPair(ok, this.dogAim), kid = this.bear(a, b, this.dogAim, ['tough', 'pace'], 'dog'), line = Math.min(EVOLVING.lineMax, Math.max(a.line ?? 0, b.line ?? 0) + (this.prand() < EVOLVING.pupUp ? 1 : 0));
    const o = this.addDog(a.breed, a.x, a.y, undefined, { line, mix: b.breed !== a.breed ? b.breed : b.mix && b.mix !== a.breed ? b.mix : a.mix, ...kid });
    this.say(`${a.name} ile ${b.name} yavruladı. Adı ${o.name}, ${this.dogKind(o)}.`, 'good', o.x, o.y);
    return o;
  },
  /** Köyde huyların dağılımı: çoktan aza [huy, sayı]. */
  traitTally() {
    const n = {};
    for (const v of this.adults) if (v.trait) n[v.trait] = (n[v.trait] ?? 0) + 1;
    return n;
  },
  owns(v, good) { return (v.own?.[good] ?? 0) > 0; },
  /** Yetişkine huy verir. Çocuk büyürken çoğunlukla ana babasından birine çeker. */
  giveTrait(v) {
    const ids = Object.keys(TRAITS).filter((id) => !TRAITS[id].from), kin = (this.tree[v.id]?.p ?? []).map((id) => this.person(id)).filter((p) => p?.trait);
    v.gift = 1;
    const mix = kin.length === 2 && Object.keys(TRAITS).find((id) => TRAITS[id].from?.every((t) => kin.some((p) => p.trait === t)));
    if (mix && this.prand() < EVOLVE.blend) { // iki huy birleşip yeni bir huy doğurur
      v.trait = mix; v.gift = Math.max(...kin.map((p) => p.gift ?? 1));
    } else if (kin.length && this.prand() < BAZAAR.takesAfter) { // köye daha çok yarayan ana babanın huyu ağır basar
      const w = kin.map((p) => 1 + (this.bestSkill(p)?.rank ?? 0) * EVOLVE.fit.rank + (p.nights ?? 0) * EVOLVE.fit.nights + (p.coin ?? 0) * EVOLVE.fit.coin);
      const p = kin[this.prand() * w.reduce((a, b) => a + b, 0) < w[0] ? 0 : kin.length - 1], r = this.prand();
      v.trait = p.trait; v.gift = Math.max(1, Math.min(EVOLVE.max, (p.gift ?? 1) + (r < EVOLVE.up ? 1 : r > 1 - EVOLVE.down ? -1 : 0)));
    } else v.trait = ids[Math.floor(this.prand() * ids.length)];
    v.coin ??= 2 + Math.floor(this.prand() * 5); v.own ??= {}; v.ware ??= null;
  },
  isKin(a, b) { return a.mate === b.id || !!this.tree[a.id]?.p.includes(b.id) || !!this.tree[b.id]?.p.includes(a.id); },
  kidsAtHome(v) { return this.villagers.some((k) => this.isChild(k) && this.tree[k.id]?.p.includes(v.id)); },
  /** Satıcının bu alıcıya söylediği fiyat (akçe). Aileye bedava, cömert yoksuldan para almaz. */
  askPrice(s, b) {
    const p = Math.round(GOODS[s.ware].price * this.trait(s, 'price', 1));
    return this.isKin(s, b) || (this.acts(s, 'generous') && b.coin < p) ? 0 : p;
  },
  /** Köylünün en çok istediği eşya ya da null. */
  wishOf(v) {
    const cold = this.season.id === 'winter' || this.season.id === 'autumn', want = [];
    if (!this.owns(v, 'scarf') && cold) want.push(['scarf', 3]);
    if (!this.owns(v, 'toy') && this.kidsAtHome(v)) want.push(['toy', 2.5]);
    if (!this.owns(v, 'charm') && (v.guard || this.acts(v, 'timid'))) want.push(['charm', 2.8]);
    if (!this.owns(v, 'tool')) want.push(['tool', v.guard ? 0.8 : 2]);
    if (v.coin >= 16) {
      if (!this.owns(v, 'book')) want.push(['book', 2.6]);
      if (!this.owns(v, 'lute')) want.push(['lute', 2.4]);
      if (!this.owns(v, 'ring')) want.push(['ring', 2.7]);
    }
    want.push(['treat', this.acts(v, 'glutton') || this.acts(v, 'merry') ? 2.2 : 0.9]);
    const stock = new Set(this.villagers.filter((o) => o !== v && o.ware).map((o) => o.ware));
    return want.filter(([g]) => stock.has(g)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  },
  /** Sabah: kazanç dağılır, eşyalar eskir, evde yapılan el işleri ortaya çıkar, herkes ne istediğine karar verir. */
  openBazaar() {
    this.fair.today = 0; this.fair.turnover = 0; this.fair.first ??= this.traitTally(); this.fair.genes ??= this.geneTally(); // ilk halkın huyları, evrim buna göre gösterilir
    const folk = this.adults, chance = Math.min(0.95, (this.has('market') ? BAZAAR.craftMarket : BAZAAR.craft) + (this.guildOf?.('merchants') ? 0.15 : 0));
    for (const v of folk) {
      if (!v.trait) this.giveTrait(v);
      for (const g of Object.keys(v.own)) if (g === 'toy' ? !this.kidsAtHome(v) : --v.own[g] <= 0) delete v.own[g];
      v.coin = Math.min(BAZAAR.purse, v.coin + Math.min(BAZAAR.wage, Math.round((v.toil ?? 0) / BAZAAR.toil)) + (v.guard ? BAZAAR.watch : 0)); v.toil = 0;
      const s = this.bestSkill(v), list = s?.rank ? Object.keys(GOODS).filter((g) => GOODS[g].by.includes(s.kind) && (!GOODS[g].rank || s.rank >= GOODS[g].rank)) : [];
      const make = list.length ? list[Math.floor(dice(this.seed, this.day * 41 + v.id, 951) * list.length)] : null;
      if (make && !v.ware && !v.guard && !v.sick && this.prand() < chance) v.ware = make;
    }
    for (const v of folk) { v.buy = v.sick ? null : this.wishOf(v); v.shopAt = 3 + this.prand() * BAZAAR.spreadOut; }
  },
  /** Boşa çıkan köylü alacağı varsa satıcısına yola çıkar. */
  goShopping(v) {
    if (!v.buy || this.phase !== 'day' || this.clock < v.shopAt || this.clock > BAZAAR.closes) return false;
    let best = null, bd = Infinity;
    for (const s of this.villagers) {
      if (s === v || s.ware !== v.buy || s.inside || s.job?.kind === 'scout' || this.villagers.some((o) => o.job?.with === s.id)) continue;
      const p = this.askPrice(s, v), d = Math.hypot(s.x - v.x, s.y - v.y) + p * 2;
      if (p <= v.coin && d < bd && Math.hypot(s.x - v.x, s.y - v.y) < BAZAAR.walk && this.canReach(v, { x: Math.floor(s.x), y: Math.floor(s.y), w: 1, h: 1 })) { bd = d; best = s; }
    }
    if (!best) { v.buy = null; return false; }
    v.job = { kind: 'barter', with: best.id, t: 0, meet: 0 }; v.path = null; v.goal = null;
    return true;
  },
  updateBarter(v, dt) {
    const j = v.job, s = this.person(j.with), quit = () => { v.buy = null; this.dropJob(v); };
    j.t += dt;
    if (!s || s.ware !== v.buy || s.inside || j.t > BAZAAR.patience) return quit();
    if (Math.hypot(s.x - v.x, s.y - v.y) <= 1.7) {
      v.face = s.x < v.x ? -1 : 1; v.path = null;
      if ((j.meet += dt) >= BAZAAR.haggle) this.handOver(s, v);
      return;
    }
    if (!j.rect || j.t - j.seen > 1) { j.rect = { x: Math.floor(s.x), y: Math.floor(s.y), w: 1, h: 1 }; j.seen = j.t; } // satıcı işinde gezinir, yeri saniyede bir tazelenir
    if (this.goTo(v, j.rect, dt) === 'blocked') quit();
  },
  handOver(s, v) {
    const g = s.ware, p = this.askPrice(s, v), due = this.has('market') ? p * TAX[this.tax].rate * BAZAAR.cut : 0;
    if (p > v.coin) { v.buy = null; return this.dropJob(v); }
    v.coin -= p; s.coin = Math.min(BAZAAR.purse, s.coin + p); this.res.gold += due;
    s.ware = null; v.buy = null;
    if (g === 'treat') { v.hungry = 0; this.mood(BAZAAR.joy); } else { v.own[g] = GOODS[g].days; if (g === 'toy' || g === 'lute') this.mood(BAZAAR.joy); }
    v.deal = { day: this.day, who: s.name, id: s.id, g, p, buy: true }; s.deal = { day: this.day, who: v.name, id: v.id, g, p, buy: false };
    this.fair.today++; this.fair.turnover += p;
    if (!this.fair.total++) this.say(`${this.tag(v)}, ${this.tag(s)} adlı köylüden ${GOODS[g].name.toLocaleLowerCase('tr')} aldı. Köylüler artık aralarında alışveriş yapıyor.`, 'good', v.x, v.y);
    this.emit({ type: 'barter', x: (v.x + s.x) / 2, y: Math.min(v.y, s.y), good: g, gift: !p });
    this.dropJob(v);
  },
  /** Neşeli köylüler sabahları morali toplar. */
  cheer() { if (this.morale < BAZAAR.cheerTo) this.mood(Math.min(BAZAAR.cheerMax + 2, this.adults.reduce((s, v) => s + (this.acts(v, 'merry') ? v.gift ?? 1 : 0) + (this.owns(v, 'lute') ? 1 : 0), 0))); },
};
