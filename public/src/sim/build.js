// Bina malzemeleri, hava ve hafif yangın. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, TECH_FX, RECIPES, FIRE, RAIN, WELL } from './data.js';
import { rectDist } from './path.js';
import { deviceCost } from './inventions.js';

/** Binanın malzemesi; malzemesi seçilmeyen binalarda null. */
export const matOf = (b) => (RECIPES[b.type] ? b.mat ?? Object.keys(RECIPES[b.type])[0] : null);
export const recipeOf = (type, mat) => RECIPES[type]?.[mat ?? Object.keys(RECIPES[type])[0]];
export const costOf = (type, mat) => (type === 'device' ? deviceCost(mat) : null) ?? recipeOf(type, mat)?.cost ?? BUILDINGS[type].cost;
const touching = (a, b) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;

export const Materials = {
  // ---------- malzeme değiştirme ----------
  /** Kurulu binayı başka malzemeye çevirmenin bedeli: yenisinin maliyetinden eskisinin yarısı düşülür. */
  convertCost(b, mat) {
    const old = costOf(b.type, matOf(b)), k = 1 + (b.lv - 1) / 2;
    return Object.fromEntries(Object.entries(costOf(b.type, mat)).map(([r, n]) => [r, Math.max(0, Math.round((n - (old[r] ?? 0) / 2) * k))]).filter(([, n]) => n));
  },
  canConvert(b, mat) {
    const no = (reason) => ({ ok: false, reason });
    if (this.over || !b.built || !RECIPES[b.type]?.[mat] || matOf(b) === mat) return no('Çevrilemez');
    if (b.up !== undefined) return no('Üzerinde çalışılıyor');
    return Object.entries(this.convertCost(b, mat)).some(([k, n]) => this.res[k] < n) ? no('Kaynak yetersiz') : { ok: true };
  },
  convert(b, mat) {
    const c = this.canConvert(b, mat);
    if (!c.ok) return c;
    const cost = this.convertCost(b, mat); for (const [k, n] of Object.entries(cost)) this.res[k] -= n;
    b.up = 0; b.to = mat; this.order(b, cost);
    return c;
  },
  // ---------- malzemenin faydaları ----------
  /** Sıcak evler sayesinde bu akşam kaç köylünün odunu tasarruf edilir? */
  snug() { return Math.min(this.villagers.length, Math.floor(this.buildings.reduce((s, b) => s + (b.type === 'house' && b.built ? this.perk(b, 'housing') * (recipeOf(b.type, b.mat).warm ?? 0) : 0), 0))); },
  /** Serin kerpiç depolar taze yemeğin bozulmasını yavaşlatır. */
  cool() { return Math.max(FIRE.coolest, this.buildings.reduce((k, b) => k * (b.built ? recipeOf(b.type, b.mat)?.cool ?? 1 : 1), 1)); },
  // ---------- hava ve yangın ----------
  burns(b) { return b.built && matOf(b) === 'wood'; },
  /** Sabah: yağmur kerpici biraz yıkar, yazın arada bir ahşap binada küçük bir yangın çıkar. */
  weather() {
    if (RAIN.seasons.includes(this.season.id)) for (const b of this.buildings) if (b.built && matOf(b) === 'clay' && !this.knows('brick')) b.hp = Math.max(Math.min(b.hp, b.maxHp * RAIN.floor), b.hp - b.maxHp * RAIN.wear);
    if (this.season.id !== 'summer' || this.prand() > FIRE.chance) return;
    const dry = this.buildings.filter((b) => this.burns(b) && b.type !== 'wall');
    if (dry.length) dry[Math.floor(this.prand() * dry.length)].spark = 15 + this.prand() * 40;
  },
  ignite(b, first = true) {
    if (!this.burns(b) || b.fire > 0) return false;
    if (!first && this.moatFireSafe?.(b)) return false;
    b.fire = FIRE.time; b.leapt = !first;
    if (first) this.say(`${BUILDINGS[b.type].name} tutuştu! Komşular söndürmeye koşuyor.`, 'warning', b.x, b.y);
    if (first && !this.buildings.some((q) => q.built && (q.type === 'well' || q.type === 'barrel') && rectDist(b.x, b.y, q) <= 6)) for (const v of this.adults.slice(0, 3)) this.suffer(v, 'fire', 4, b.x + 1, b.y + 1);
    this.emit({ type: 'ignite', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    const near = this.adults.filter((v) => !v.inside && !v.carry && !v.rest && this.phase === 'day' && v.job?.kind !== 'scout' && !v.job?.wild && this.canReach(v, b)).map((v) => [Math.hypot(v.x - b.x, v.y - b.y), v]).sort((p, q) => p[0] - q[0]);
    for (const [, v] of near.slice(0, FIRE.helpers)) { this.dropJob(v); v.job = { kind: 'build', id: b.id, t: 0 }; v.path = null; v.goal = null; }
    return true;
  },
  /** Yangın binayı hiçbir zaman yıkmaz ve en çok bir komşuya atlar. */
  updateFire(b, dt) {
    if (b.spark !== undefined && this.phase === 'day' && this.clock >= b.spark) { delete b.spark; this.ignite(b); }
    if (!(b.fire > 0)) return;
    b.fire -= dt;
    b.hp = Math.max(Math.min(b.hp, b.maxHp * FIRE.floor), b.hp - b.maxHp * FIRE.burn * (this.knows('brick') ? TECH_FX.burn : 1) * dt);
    if (!b.leapt && b.fire < FIRE.time / 2) {
      b.leapt = true;
      const wv = this.windVec ?? { dx: 0, dy: 0 }, foes = this.buildings.filter((o) => o !== b && this.burns(o) && !(o.fire > 0) && touching(b, o));
      const next = foes.sort((p, q) => ((q.x - b.x) * wv.dx + (q.y - b.y) * wv.dy) - ((p.x - b.x) * wv.dx + (p.y - b.y) * wv.dy))[0];
      if (next && this.prand() < FIRE.leap) this.ignite(next, false);
    }
    if (b.fire <= 0) { delete b.fire; delete b.leapt; }
  },
  douse(b, v, work) {
    b.fire -= work * FIRE.douse * (this.moatFireSafe?.(b) || this.buildings.some((q) => q.built && ((q.type === 'well' && rectDist(b.x, b.y, q) <= WELL.reach) || (q.type === 'barrel' && rectDist(b.x, b.y, q) <= 5))) ? WELL.douse : 1);
    if (b.fire > 0) return;
    delete b.fire; delete b.leapt; this.firemates(b);
    this.deed('douse', 1, v); this.mood(FIRE.mood); this.remember(v, `${BUILDINGS[b.type].name} yangınını söndürdü`);
    this.say(`${this.tag(v)} yangını söndürdü. Dayanışma köyün moralini yükseltti.`, 'good', b.x, b.y);
  },
  /** Kil ocağının yakınında su var mı? */
  nearWater(d, x, y) {
    for (let ty = y - RAIN.reach; ty < y + d.h + RAIN.reach; ty++) for (let tx = x - RAIN.reach; tx < x + d.w + RAIN.reach; tx++) if (this.isWater(tx, ty) && rectDist(tx, ty, { x, y, w: d.w, h: d.h }) <= RAIN.reach) return true;
    return false;
  },
};
