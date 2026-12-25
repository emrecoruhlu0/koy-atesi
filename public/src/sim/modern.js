// Sanayi ve Modern Çağ binaları: fabrika, güneş kulesi, hastane, üniversite, gazete, radyo. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, BUILDINGS, CRAFT, MACHINE, MODERN, CLASSES, HEALTH } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

export const Modern = {
  /** Elektrikli bina çalışıyor mu? */
  live(type) { return this.buildings.some((b) => b.type === type && b.built && b.pw >= MODERN.lit); },
  /** Fabrikanın yaptığı iş: seçilen, yoksa köyde en az bulunan mal. */
  factoryJob(b) {
    if (b.make && CRAFT[b.make]) return b.make; let best = null, low = Infinity;
    for (const k of Object.keys(CRAFT)) if (!this.recipeBlock({ type: k }, CRAFT[k])) { const n = (this.res[CRAFT[k].make[0]] ?? 0); if (n < low) { low = n; best = k; } }
    return best;
  },
  setFactory(b, make) { b.make = CRAFT[make] ? make : undefined; b.t = 0; },
  factoryBlock(b) { const k = this.factoryJob(b); return k ? this.recipeBlock({ type: k }, CRAFT[k]) : 'need'; },
  runFactory(b, t) {
    const k = this.factoryJob(b), c = CRAFT[k]; if (!c || this.recipeBlock({ type: k }, c)) return;
    b.t = (b.t ?? 0) + t * MACHINE.factory.pace; if (b.t < c.time) return; b.t = 0;
    for (const u of [c.use, c.also]) if (u) this.res[u[0]] -= u[1]; this.gain(...c.make); b.made = (b.made ?? 0) + c.make[1]; this.emit({ type: 'craft', x: b.x + b.w / 2, y: b.y + b.h / 2, shop: k });
  },
  /** Güneş Kulesinin arındıracağı en yakın kare; yoksa -1. */
  darkNear(b, R = MACHINE.sunlamp.reach) { let best = -1, bd = Infinity; this.eachTile(b.x, b.y, R, (i, x, y) => { const d = Math.hypot(x - b.x, y - b.y); if (this.corrupt[i] && d < bd) { bd = d; best = i; } }); return best; },
  runSun(b, t) {
    b.t = (b.t ?? 0) + t * (1 + this.loreFx('purify')); if (b.t < MACHINE.sunlamp.time) return; b.t = 0;
    const i = this.darkNear(b); if (i >= 0) { this.corrupt[i] = 0; this.emit({ type: 'cleanse', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 }); }
  },
  /** Hastaneye yakın evde oturanın hastalık çarpanı. */
  wardRisk(v) { const h = v.home && this.byId.get(v.home); return h && this.buildings.some((b) => b.type === 'hospital' && b.built && rectDist(h.x + 1, h.y + 1, b) <= MODERN.ward) ? MODERN.wardRisk : 1; },
  /** Mahalle yolu ve metropolün ev başına fazladan yeri. */
  extraRoom(b) { return b.type !== 'center' && this.isHome(b) && this.walks('metropolis') ? (b.w > 2 ? 3 : MODERN.home) : 0; },
  modernDawn() {
    if (this.has('hospital')) { let n = MODERN.cure * this.count('hospital'); for (const v of this.villagers) if (v.sick && n > 0) { n--; v.sick = 0; this.recover(v); } }
    if (this.has('university')) {
      const list = this.villagers.filter((v) => !this.isChild(v) && this.bestSkill(v)).sort((a, b) => a.skill[this.bestSkill(a).kind] - b.skill[this.bestSkill(b).kind] || a.id - b.id).slice(0, MODERN.class * this.count('university'));
      for (const v of list) this.train(v, this.bestSkill(v).kind, MODERN.lesson);
    }
    if (this.has('precinct')) this.mood(1); if (this.live('cinema')) this.mood(MODERN.film); if (this.live('radio')) this.mood(MODERN.radio);
    if (this.has('newsroom')) this.headline();
  },
  /** Dünün en önemli olayından bir manşet. */
  headline() {
    const r = this.report ?? {}, pick = (list) => list[Math.floor(dice(this.seed, this.day, 401) * list.length)], top = this.villagers.length;
    const [text, joy] = r.lost?.length ? [`Köy yasta: ${r.lost.length} can kaybettik.`, 0] : r.destroyed?.length ? [`Gece ${r.destroyed.length} bina yıkıldı, onarım başlıyor.`, 0] : r.killed > 40 ? [`Büyük zafer: ${r.killed} düşman püskürtüldü!`, 2] : r.born?.length ? [`Hoş geldin ${r.born[0]}!`, 2] : r.came ? [`${r.came} yeni komşu şehre taşındı.`, 2]
      : [pick([`${this.rankName} büyüyor: nüfus ${top}.`, `Hava durumu: ${this.season.name.toLocaleLowerCase('tr')}, rüzgâr ${this.windName}.`, 'Pazarda fiyatlar konuşuluyor.', 'Bilge Evinde ışıklar sabaha dek yandı.']), 1];
    this.city.news = { day: this.day, text }; this.mood(MODERN.news * joy); this.say(`Gazete: “${text}”`, joy ? 'good' : 'info', ...this.placeOf('newsroom'));
  },
  modernLines(b) {
    if (!b.built) return [];
    if (b.type === 'factory') return [`Bugüne kadar ${b.made ?? 0} mal üretti.`]; if (b.type === 'newsroom' && this.city.news) return [`Bugünün manşeti: ${this.city.news.text}`];
    if (b.type === 'skyscraper' && !(b.pw >= MODERN.lit)) return ['Asansör çalışmıyor, üst katlar boş. Güç Direğine bağla.']; if (b.type === 'sunlamp') return [this.darkNear(b) < 0 ? 'Yetiştiği yerde bozuk toprak kalmadı.' : 'Bozuk toprağı arındırıyor.'];
    return [];
  },
};
