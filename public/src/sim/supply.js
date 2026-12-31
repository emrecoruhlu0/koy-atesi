// Şantiyeye malzeme taşıma. Bedel iş başlarken depodan ayrılır; köylüler sırtlayıp götürür, inşaat gelen malzeme kadar ilerler.
// b.lack: henüz gelmeyen mal. job.drop / carry.drop: [[bina, miktar], ...] yükün bırakılacağı yerler; aynı yük yan yana duvarlara bölüşülür.
// Yüktekiler deponun hesabından zaten düştüğü için yolda kalan yük kaybolmaz: şantiye onu eksik saymayı sürdürür. Yöntemler World sınıfına eklenir (world.js sonu).
import { SUPPLY, WITS } from './data.js';
import { rectDist } from './path.js';
import { costOf, matOf } from './build.js';

const sum = (o) => Object.values(o).reduce((s, n) => s + n, 0);
/** Altın ve mana sırtta taşınmaz. */
const goods = (cost) => Object.fromEntries(Object.entries(cost).filter(([k, n]) => n > 0 && !SUPPLY.free.includes(k)));

export const Supply = {
  /** İş başladı: bu bedel şantiyeye taşınacak. */
  order(b, cost) { const c = goods(cost); if (sum(c)) b.lack = c; else delete b.lack; },
  /** Süren işin taşınan toplam bedeli. */
  siteCost(b) { return goods(!b.built ? costOf(b.type, matOf(b) ?? b.mat) : b.to ? this.convertCost(b, b.to) : this.upgradeCost(b)); },
  /** Malzemenin ne kadarı şantiyede? 0–1 */
  supplied(b) { return b.lack ? Math.max(0, 1 - sum(b.lack) / sum(this.siteCost(b))) : 1; },
  /** Bu maldan, kimsenin üstlenmediği eksik. */
  unclaimed(b, k, but) {
    let n = b.lack?.[k] ?? 0;
    if (n) for (const v of this.villagers) {
      if (v === but) continue;
      const q = v.job?.drop ? v.job : !v.rest && !v.away && v.carry?.drop ? v.carry : null;
      if (q?.res === k) for (const [id, m] of q.drop) if (id === b.id) n -= m;
    }
    return n;
  },
  /** Şantiyede bu köylüye düşen iş: önce taşıma, malzeme varsa kurma. Yapacak şey yoksa null. */
  siteJob(v, b) {
    const work = { kind: 'build', id: b.id };
    if (!b.lack || b.fire > 0) return work;
    const most = b.w > 1 ? SUPPLY.crew : 1; let bring = 0, build = 0;
    for (const o of this.villagers) if (o !== v && o.job?.kind === 'build' && o.job.id === b.id) { if (o.job.drop) bring++; else build++; }
    if (bring < most) for (const k of Object.keys(b.lack)) { const drop = this.loadFor(v, b, k); if (drop) return { ...work, res: k, drop }; }
    const ready = b.built ? b.up < this.supplied(b) : this.treeUnder(b) >= 0 || b.progress < this.supplied(b);
    return ready && build < most ? work : null;
  },
  /** Bir gidişte götürülecek yük; artan yer yakındaki öteki şantiyelere ayrılır. Depo uzaksa yük büyür. */
  loadFor(v, b, k) {
    const first = this.unclaimed(b, k, v); if (!(first > 0) || this.coming(b, k) >= first) return null;
    const from = this.sourceFor(b.x, b.y, k, first), far = from ? rectDist(b.x, b.y, from) : 0;
    let room = SUPPLY.load * Math.min(WITS.maxLoads, 1 + Math.floor(far / SUPPLY.far)); const drop = [[b.id, Math.min(room, first)]]; room -= drop[0][1];
    if (room > 0) for (const o of this.buildings) {
      if (o === b || !o.lack?.[k] || rectDist(b.x, b.y, o) > SUPPLY.near || (this.unreachable.get('b' + o.id) ?? -1) > this.now) continue;
      const n = Math.min(room, this.unclaimed(o, k, v)); if (n > 0) { drop.push([o.id, n]); room -= n; } if (room <= 0) break;
    }
    return drop;
  },
  /** Köylü depodan yükler, şantiyeleri dolaşıp bırakır. */
  updateSupply(v, dt) {
    const j = v.job, k = j.res; let b;
    while (j.drop.length && !(b = this.byId.get(j.drop[0][0]))?.lack?.[k]) j.drop.shift(); // yıkılan ya da başkasının tamamladığı yer
    if (!j.drop.length) { v.carry = null; return this.dropJob(v); }
    j.id = b.id;
    const ok = (d) => !((this.unreachable.get('b' + d.id) ?? -1) > this.now), stock = this.depots.filter(ok);
    const to = v.carry ? b : (v.path && stock.find((d) => v.goal === `${d.x},${d.y}`)) || this.sourceFor(b.x, b.y, k, j.drop.reduce((s, d) => s + d[1], 0), ok) || this.nearest(v, stock, (d) => rectDist(b.x, b.y, d)) || this.center, r = this.goTo(v, to, dt);
    if (r === 'blocked') { this.unreachable.set('b' + to.id, this.now + 15); if (v.carry) { j.drop.shift(); v.path = null; if (!j.drop.length) { v.carry = null; this.dropJob(v); } return; } return this.dropJob(v); }
    if (r !== 'there') return;
    v.path = null;
    if (!v.carry) { // rafta ne varsa: yetmezse yük küçülür, kalanı başka depodan alınır
      const want = j.drop.reduce((s, d) => s + d[1], 0); if (!((to.shelf?.[k] ?? 0) > 0)) this.tally(); let got = Math.ceil(this.unshelve(to, k, want) - 0.01);
      if (got < 1) { if (this.sourceFor(b.x, b.y, k, want, (d) => d !== to && ok(d))) return this.dropJob(v); got = want; } // raf hesabı küsuratta kaldıysa iş durmasın
      if (got < want) { for (const d of j.drop) { d[1] = Math.min(d[1], got); got -= d[1]; } j.drop = j.drop.filter((d) => d[1] > 0); }
      v.carry = { res: k, n: j.drop.reduce((s, d) => s + d[1], 0), drop: j.drop, cart: this.cartFx(to) }; return;
    }
    const n = Math.min(b.lack[k], j.drop.shift()[1]); b.lack[k] -= n; v.carry.n -= n; this.train(v, 'build', SUPPLY.skill);
    if (!(b.lack[k] > 0)) { delete b.lack[k]; if (!sum(b.lack)) delete b.lack; }
    this.emit({ type: 'hammer', x: v.x, y: v.y });
    if (!j.drop.length) { v.carry = null; this.dropJob(v); }
  },
  /** Panel satırı: hangi maldan ne kadarı geldi. */
  supplyOf(b) { if (!b.lack) return []; const all = this.siteCost(b); return Object.keys(all).map((k) => [k, all[k] - (b.lack[k] ?? 0), all[k]]); },
};
