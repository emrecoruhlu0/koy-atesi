// Büyük eserler: bolluğu harcayan, üç aşamada yükselen dev yapılar. Köylüler malı depodan sırtlayıp taşır. Yöntemler World sınıfına eklenir (world.js sonu).
import { EXTRA, MERCHANT, N, WONDERS, WONDER, UPKEEP, BUILDINGS, FOODS } from './data.js';

export const Wonders = {
  /** Eserin bitmiş aşama sayısı. İlk üçü yapıyı kurar, sonrakiler görkem katar. */
  wonderOf(type) {
    this.wonderMap ??= Object.fromEntries(this.buildings.filter((b) => WONDERS[b.type] && b.built).map((b) => [b.type, b.stage ?? 0]));
    return this.wonderMap[type] ?? 0;
  },
  wonderFx(type) {
    const { fx } = WONDERS[type], n = this.wonderOf(type), zero = fx[0], f = fx[Math.min(3, n)], up = 1 + Math.max(0, n - 3) * WONDER.glory;
    return n > 3 ? zero + (f - zero) * up : f;
  },
  /** Şu anki aşamanın istediği mallar. */
  wonderNeed(b) { const n = b.stage ?? 0, k = n >= WONDER.max ? 0 : WONDER.grow[n] ?? WONDER.grow[2] + (n - 2) * WONDER.more; return Object.fromEntries(Object.entries(WONDERS[b.type].cost).map(([r, n]) => [r, Math.round(n * k)])); },
  /** Aşamanın ne kadarı tamam? 0–1 */
  wonderShare(b) { const need = this.wonderNeed(b), all = Object.values(need).reduce((s, n) => s + n, 0); return all ? Object.keys(need).reduce((s, k) => s + Math.min(need[k], b.given?.[k] ?? 0), 0) / all : 1; },
  /** Bu maldan esere ayrılabilecek miktar: köyün ihtiyacı depoda kalır. */
  wonderSpare(k) {
    if (FOODS[k]) return this.meals > this.dinner * WONDER.days ? this.res[k] - this.cap * WONDER.keep : 0;
    return this.res[k] - (WONDER.raw.includes(k) ? this.cap * WONDER.keep : 0);
  },
  /** Taşınacak yük: aşamada eksik olan ve depoda bol bulunan mal. */
  haulJob(v) {
    for (const b of this.buildings) {
      if (!WONDERS[b.type] || !b.built || b.off || (b.stage ?? 0) >= WONDER.max || this.buildingCorrupted(b) || (this.unreachable.get('b' + b.id) ?? -1) > this.now) continue;
      const crew = this.villagers.filter((o) => o !== v && o.job?.haul && o.job.id === b.id); if (crew.length >= WONDER.crew) continue;
      const need = this.wonderNeed(b), lack = (k) => need[k] - (b.given?.[k] ?? 0) - crew.reduce((s, o) => s + (o.job.haul === k ? WONDER.load : 0), 0);
      const k = Object.keys(need).filter((k) => lack(k) > 0 && this.wonderSpare(k) >= Math.min(WONDER.load, lack(k))).sort((a, c) => this.wonderSpare(c) - this.wonderSpare(a))[0];
      if (k && this.canReach(v, b)) return { kind: 'build', id: b.id, haul: k };
    }
    return null;
  },
  /** Bol malı tamam olan eserin eksik özel malını tüccarlar altınla alır. */
  wonderBuy() {
    for (const b of this.buildings) {
      if (!WONDERS[b.type] || !b.built || b.off || (b.stage ?? 0) >= WONDER.max) continue;
      const need = this.wonderNeed(b), left = (k) => need[k] - (b.given?.[k] ?? 0); if (Object.keys(need).some((k) => WONDER.raw.includes(k) && left(k) > 0)) continue;
      const k = Object.keys(need).find((q) => EXTRA.includes(q) && this.res[q] < left(q) && this.res.gold - this.price(q).buy >= WONDER.purse);
      if (k && this.trade(k, true).ok) { this.nextSale = this.now + MERCHANT.every; return true; }
    }
    return false;
  },
  updateHaul(v, dt) {
    const j = v.job, b = this.byId.get(j.id), k = j.haul;
    if (!b || b.off || (b.stage ?? 0) >= WONDER.max) return this.dropJob(v); // sırtındaki yük depoya döner
    const to = v.carry ? b : this.headed(v, this.depots) ?? this.center, r = this.goTo(v, to, dt);
    if (r === 'blocked') { this.unreachable.set('b' + to.id, this.now + 15); return this.dropJob(v); }
    if (r !== 'there') return;
    v.path = null;
    if (!v.carry) {
      const n = Math.floor(Math.min(WONDER.load, this.wonderNeed(b)[k] - (b.given?.[k] ?? 0), this.wonderSpare(k))); if (!(n > 0)) return this.dropJob(v);
      this.res[k] -= n; v.carry = { res: k, n }; return;
    }
    (b.given ??= {})[k] = (b.given[k] ?? 0) + v.carry.n; v.carry = null; this.train(v, 'build', 2); this.emit({ type: 'hammer', x: v.x, y: v.y }); this.dropJob(v);
    const need = this.wonderNeed(b); if (Object.keys(need).every((q) => b.given[q] >= need[q])) this.raiseWonder(b);
  },
  raiseWonder(b) {
    b.stage = (b.stage ?? 0) + 1; b.given = {}; this.wonderMap = null;
    const d = WONDERS[b.type], name = BUILDINGS[b.type].name, x = b.x + b.w / 2, y = b.y + b.h / 2; this.emit({ type: 'great' });
    if (b.stage < 3) return this.say(`${name} yükseliyor: ${b.stage}. aşama bitti. ${d.text[b.stage]}`, 'good', x, y);
    if (b.stage > 3) { this.mood(WONDER.joy / 2); return this.say(`${name} daha da görkemli: ${b.stage - 3}. görkem.`, 'good', x, y); }
    this.mood(WONDER.joy); this.say(`${name} tamamlandı! ${d.text[3]}`, 'good', x, y); this.chronicle(`${name} tamamlandı.`, 'summer');
  },
  /** Sabah: eserlerin gücü. */
  wonderDawn() {
    const joy = this.wonderFx('forum'), heal = this.wonderFx('lifetree'), n = Math.round(this.wonderFx('sunspire')); if (joy) this.mood(joy);
    if (heal) for (const v of this.villagers) v.hp = Math.min(this.maxHp(v), v.hp + this.maxHp(v) * heal);
    if (n) { const list = []; for (let i = 0; i < N * N; i++) if (this.corrupt[i]) list.push([Math.hypot(i % N - this.hx, ((i / N) | 0) - this.hy), i]); list.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const [, i] of list.slice(0, n)) this.corrupt[i] = 0; if (list.length) this.emit({ type: 'cleanse', x: this.hx, y: this.hy }); }
  },
  /** Sabah bakımı: deponun yarısından fazlası yükselmiş binalara harcanır, karşılığında onarılırlar. */
  upkeep() {
    const spent = { wood: 0, stone: 0 };
    for (const b of this.buildings) {
      if (!b.built || b.lv < 2 || b.fire > 0) continue;
      const k = (this.res.stone > this.res.wood ? 'stone' : 'wood'), n = (b.lv - 1) * UPKEEP.cost; if (this.res[k] - n < this.cap * UPKEEP.above) continue;
      this.res[k] -= n; spent[k] += n; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * UPKEEP.mend);
    }
    if (spent.wood + spent.stone) this.report.upkeep = spent;
  },
  /** Deposu dolmaya yaklaşan malın işi geri plana düşer. */
  glut(kind) { const r = (this.res[kind] ?? 0) / this.cap; return ['wood', 'stone', 'mana'].includes(kind) && r > UPKEEP.glut ? 1 + (r - UPKEEP.glut) * UPKEEP.shy : 1; },
};
