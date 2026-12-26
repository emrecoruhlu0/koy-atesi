// Binaların seviyeyle açılan özellikleri. Yöntemler World sınıfına eklenir (world.js sonu). Seçim b.feat, türün son seçimi w.featPick[tür] içinde durur.
import { FEATS, FEAT, BUILDINGS } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), NONE = [];
const lists = new Map(); // tür, seviye ve seçimden açık özellikler; her karede yeniden dizi kurulmasın
const openOf = (type, lv, pick) => {
  const d = FEATS[type]; if (!d || lv < 2) return NONE; const key = `${type}|${lv}|${pick ?? ''}`; let l = lists.get(key);
  if (!l) lists.set(key, (l = d.steps ? Object.entries(d.steps).filter(([n]) => n <= lv).map(([, q]) => q) : [d.two, lv > 2 && d.three.find((q) => q.id === pick)].filter(Boolean))); return l;
};
const near = (b, u, R) => Math.hypot(b.x + b.w / 2 - u.x, b.y + b.h / 2 - u.y) <= R;

export const Feats = {
  featsOf(b) { return b.built ? openOf(b.type, b.lv, b.feat) : NONE; },
  /** Özelliğin sayısı; açık değilse 0. */
  feat(b, k) { let n = 0; for (const q of this.featsOf(b)) if (q.fx[k]) n = typeof q.fx[k] === 'number' ? n + q.fx[k] : q.fx[k]; return n; },
  anyFeat(k) { return this.buildings.some((b) => b.lv > 1 && this.feat(b, k) && !this.buildingCorrupted(b)); },
  featRoll() { this.featNo = (this.featNo ?? 0) + 1; return dice(this.seed, this.featNo, 331); },
  /** Seviyeyle açılacak özellikler: { lv, list, open }. */
  featPath(type) { const d = FEATS[type]; return !d ? [] : d.steps ? Object.entries(d.steps).map(([lv, q]) => ({ lv: +lv, list: [q] })) : [{ lv: 2, list: [d.two] }, { lv: 3, list: d.three }]; },
  needsPick(b) { return b.built && b.lv > 2 && !!FEATS[b.type]?.three && !b.feat; },
  /** III. seviyenin uzmanlığı. İlk seçim bedava, değiştirmek bina başına altın ister. Duvar gibi parçalar hep birlikte seçilir. */
  canFeat(b, id, all = false) {
    const d = FEATS[b.type]; if (this.over || !d?.three?.some((q) => q.id === id)) return no('Böyle bir özellik yok'); if (!b.built || b.lv < 3) return no('III. seviyede açılır');
    const barrier = this.isBarrier(b.type), list = (all || barrier ? this.buildings.filter((o) => o.type === b.type && o.built && o.lv > 2) : [b]).filter((o) => o.feat !== id); if (!list.length) return no('Zaten seçili');
    const cost = barrier ? (list.some((o) => o.feat) ? FEAT.swap : 0) : list.filter((o) => o.feat).length * FEAT.swap; return this.res.gold < cost ? { ...no(`Değiştirmek ${cost} altın`), cost, list } : { ok: true, cost, list };
  },
  setFeat(b, id, all = false) { const c = this.canFeat(b, id, all); if (!c.ok) return c; this.res.gold -= c.cost; for (const o of c.list) o.feat = id; (this.featPick ??= {})[b.type] = id; return c; },
  /** Yükselme bitince: yeni özellik haber verilir, türün son seçimi yeni binaya da işler. */
  featUp(b) {
    const d = FEATS[b.type]; if (!d) return; if (b.lv > 2 && d.three) b.feat ??= this.featPick?.[b.type];
    const q = d.steps ? d.steps[b.lv] : b.lv === 2 ? d.two : null, key = `${b.type}${b.lv}`, told = (this.featTold ??= []); if (told.includes(key)) return; told.push(key);
    if (q) this.say(`${BUILDINGS[b.type].name} yeni özellik kazandı: ${q.name}. ${q.text}`, 'good', b.x, b.y);
    else if (this.needsPick(b)) this.say(`${BUILDINGS[b.type].name} III. seviyeye çıktı. Üstüne tıklayıp uzmanlığını seç: ${d.three.map((o) => o.name).join(' ya da ')}.`, 'good', b.x, b.y);
  },

  // ---------- kuleler ----------
  frailK(e) { return e.frail > 0 ? FEAT.frail : 1; },
  /** Vuruşun yan etkileri. dmg: vuruşun hasarı. */
  featHit(b, e, dmg) {
    const l = this.featsOf(b); if (!l.length) return;
    for (const { fx } of l) {
      if (fx.burn) this.setAlight(e, dmg * fx.burn / FEAT.burnTime, FEAT.burnTime);
      if (fx.chill) e.slow = Math.max(e.slow ?? 0, fx.chill); if (fx.frail) e.frail = Math.max(e.frail ?? 0, fx.frail);
      if (e.type !== 'warden') { if (fx.pin && !(e.held > this.now)) { e.stun = Math.max(e.stun ?? 0, fx.pin); e.held = this.now + fx.pin * 4; } if (fx.finish && e.hp > 0 && e.hp < e.maxHp * fx.finish) { e.hp = 0; } }
      if (fx.sip && e.hp <= 0 && !e.sipped) { e.sipped = 1; this.gain('mana', fx.sip); }
    }
  },
  setAlight(e, k, time) { e.burnK = Math.max(e.burn > 0 ? e.burnK : 0, k); e.burn = Math.max(e.burn > 0 ? e.burn : 0, time); },
  /** Atıştan sonra: fazladan hedef, arkadaki düşman, yerde kalan alan, duvar onarımı. */
  featShot(b, d, t, targets, damage) {
    const l = this.featsOf(b); if (!l.length) return; const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    for (const { fx } of l) {
      if (fx.many) for (const e of targets.filter((o) => o !== t && o.hp > 0 && (!d.splash || Math.hypot(o.x - t.x, o.y - t.y) > d.splash)).slice(0, fx.many)) { this.strike(b, e, damage * (d.splash ? 0.6 : 1)); this.emit({ type: d.splash ? 'rock' : 'arrow', x: cx, y: cy - 0.5, tx: e.x, ty: e.y }); }
      if (fx.pierce) { const L = Math.hypot(t.x - cx, t.y - cy) || 1, ux = (t.x - cx) / L, uy = (t.y - cy) / L, e = this.enemies.find((o) => { if (o === t || o.hp <= 0) return false; const dx = o.x - t.x, dy = o.y - t.y, k = dx * ux + dy * uy; return k > 0 && k < 4 && Math.abs(dx * uy - dy * ux) < 0.8; }); if (e) this.strike(b, e, damage * fx.pierce); }
      if (fx.pool) { const p = (this.pools ??= []); p.push({ x: t.x, y: t.y, kind: fx.pool, till: this.now + FEAT.pool.time, k: damage * FEAT.pool.burn }); if (p.length > FEAT.pool.most) p.shift(); }
      if (fx.mend) for (const o of this.buildings) if (o.built && o.hp < o.maxHp && rectDist(b.x, b.y, o) <= 3) o.hp = Math.min(o.maxHp, o.hp + fx.mend);
    }
  },
  /** Her adımda düşman: true dönerse yerinden kımıldayamaz. */
  featFoe(e, dt) {
    if (e.frail > 0) e.frail -= dt;
    if (this.pools?.length) for (const p of this.pools) if (Math.hypot(p.x - e.x, p.y - e.y) <= FEAT.pool.reach) { if (p.kind === 'ice') e.slow = Math.max(e.slow ?? 0, FEAT.pool.chill); else this.setAlight(e, p.k, 0.5); }
    if (!(e.stun > 0)) return false; e.stun -= dt; e.attacking = false; return true;
  },
  /** Duvara vuran düşman. */
  featThorn(b, e, dt) { if (b.lv < 2) return; const n = this.feat(b, 'thorn'), s = this.feat(b, 'slick'); if (n) e.hp -= n * dt; if (s) e.slow = Math.max(e.slow ?? 0, s); },
  torched(v, foe) { const b = v.guard && this.byId.get(v.guard), n = b && b.lv > 2 && this.feat(b, 'torch'); if (n) this.setAlight(foe, n, 2); },
  /** Saniyede bir: çevre etkileri. */
  featTick() {
    if (this.pools?.length) this.pools = this.pools.filter((p) => p.till > this.now);
    for (const b of this.buildings) if (b.lv > 1 && b.built && FEATS[b.type]) {
      const l = this.featsOf(b); if (!l.length || this.buildingCorrupted(b)) continue;
      for (const { fx } of l) {
        if (fx.self && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * fx.self);
        if (fx.aura) this.featAura(b, fx.aura);
        const shot = fx.perch || (fx.stones && this.phase !== 'day' && this.villagers.some((v) => v.inside === b.id && !this.isChild(v)) && fx.stones); if (!shot) continue;
        const R = fx.perch ? this.rangeOf(b.type, b.lv) : 4 + b.w / 2, e = this.enemies.filter((o) => o.hp > 0 && near(b, o, R) && this.visible(o)).sort((p, q) => q.hp - p.hp)[0];
        if (e) { e.hp -= shot * this.frailK(e); this.emit({ type: fx.perch ? 'arrow' : 'rock', x: b.x + b.w / 2, y: b.y, tx: e.x, ty: e.y }); }
      }
    }
  },
  featAura(b, a) {
    const R = a.reach ?? this.rangeOf(b.type, b.lv);
    if (a.folk || a.guards) for (const v of this.villagers) if (v.hp > 0 && !v.away && (a.folk || v.guard) && near(b, v, R)) v.hp = Math.min(this.maxHp(v), v.hp + (a.folk ?? a.guards));
    if (a.wall) for (const o of this.buildings) if (o !== b && o.built && o.hp < o.maxHp && !(o.fire > 0) && o.type !== 'trap' && rectDist(b.x, b.y, o) <= R) o.hp = Math.min(o.maxHp, o.hp + a.wall);
    if (a.harm || a.chill || a.frail) for (const e of this.enemies) if (e.hp > 0 && !e.home && near(b, e, R)) { if (a.harm) e.hp -= a.harm; if (a.chill) e.slow = Math.max(e.slow ?? 0, 1.1); if (a.frail) e.frail = Math.max(e.frail ?? 0, 1.2); }
  },
  /** Ölümsüz kor: köy ateşi bir kez yeniden parlar. */
  phoenix(b) {
    if (b.reborn || !this.feat(b, 'phoenix')) return false; b.reborn = this.day; b.hp = b.maxHp * FEAT.phoenix;
    for (const e of this.enemies) if (near(b, e, 6)) e.hp -= FEAT.blast; this.emit({ type: 'lightning', x: b.x + 1.5, y: b.y + 1.5, radius: 6 }); this.chronicle('Köy ateşi söndü sanıldı, küllerinden yeniden parladı.', 'mood');
    this.say('Köy ateşi küllerinden yeniden parladı! Bu ancak bir kez olur.', 'critical', b.x, b.y); return true;
  },
  /** Son nefes: sancağın yanında düşen bekçi gecede bir kez kalkar. */
  lastStand(v) { if (!v.guard || v.stood === this.day || !this.buildings.some((b) => b.type === 'banner' && b.built && b.lv > 2 && this.feat(b, 'last') && near(b, v, this.rangeOf('banner', b.lv)))) return false; v.stood = this.day; v.hp = this.maxHp(v) * 0.3; this.say(`${this.tag(v)} sancağın dibinde yeniden ayağa kalktı.`, 'good', v.x, v.y); return true; },

  // ---------- üretim ----------
  featSaves(b) { const p = b.lv > 1 && this.feat(b, 'save'); return !!p && this.featRoll() < p; },
  /** Biten her iş ve sefer: yan ürün, altın, moral, çırak dersi. */
  featDone(b) {
    if (!b || b.lv < 2) return;
    for (const { fx } of this.featsOf(b)) {
      for (const k in fx.by) if (this.featRoll() < fx.by[k]) this.gain(k, 1);
      if (fx.gild && this.featRoll() < fx.gild) this.gain('gold', 1); if (fx.joy && this.featRoll() < fx.joy) this.mood(0.2);
      if (fx.teach) { const v = this.novice('craft'); if (v) this.train(v, 'craft', fx.teach); }
    }
  },
  novice(kind) { return this.adults.filter((v) => !v.guard && !v.away).reduce((m, v) => (!m || (v.skill[kind] ?? 0) < (m.skill[kind] ?? 0) ? v : m), null); },
  /** Gece ocağı: işçisiz iş. Atölyenin dokunmadığı pay burada da korunur. */
  nightCraft(b, n) { let k = 0; for (; k < n && !this.craftBlock(b); k++) { const c = this.shopRecipe(b); if (!this.featSaves(b)) for (const u of [c.use, c.also]) if (u) this.res[u[0]] -= u[1]; this.gain(...c.make); this.featDone(b); } return k; },
  /** Akşam: şifa ranzası. */
  featDusk() { for (const b of this.buildings) if (b.type === 'barracks' && b.lv > 2 && this.feat(b, 'fresh')) for (const v of this.guardsOf(b)) { v.hp = this.maxHp(v); v.rest = false; } },
  featDawn() {
    this.pools = []; const kind = [], roll = (p) => p && this.featRoll() < p; let waiting = null;
    for (const b of this.buildings) if (b.lv > 1 && b.built && FEATS[b.type]) {
      if (this.needsPick(b)) waiting ??= b; if (this.buildingCorrupted(b)) continue;
      for (const { fx } of this.featsOf(b)) {
        for (const k in fx.dawn) this.gain(k, fx.dawn[k]); if (fx.dawnJoy) this.mood(fx.dawnJoy); if (fx.auto) this.nightCraft(b, fx.auto);
        if (roll(fx.muse)) this.featIdea(b); if (fx.bond) kind.push(fx.bond); if (fx.look) this.featLook(fx.look); if (fx.cleanse) this.featCleanse(b, fx.cleanse);
        if (fx.drill) for (const v of this.adults.filter((o) => !o.guard && o.trade).sort((p, q) => (p.skill[p.trade] ?? 0) - (q.skill[q.trade] ?? 0)).slice(0, fx.drill)) this.train(v, v.trade, 6);
        if (fx.muster) { const v = this.novice('guard'); if (v) this.train(v, 'guard', fx.muster); }
        if (fx.riders) for (const h of this.horsesOf(b)) { const v = this.person(h.rider); if (v?.guard) this.train(v, 'guard', fx.riders); }
        if (fx.foal && this.horsesOf(b).filter((h) => this.canRide(h)).length > 1) b.grow = (b.grow ?? 0) + fx.foal;
        if (fx.cure) { const v = this.villagers.find((o) => o.sick); if (v) this.recover(v); }
        if (fx.vaccine) for (const v of this.villagers.filter((o) => !o.sick && !(o.immune > this.day)).slice(0, fx.vaccine)) v.immune = this.day + 4;
        if (fx.balm) for (const v of this.villagers) v.hp = Math.min(this.maxHp(v), v.hp + fx.balm);
        if (fx.cheese && b.herd) { b.curd = (b.curd ?? 0) + fx.cheese * b.herd; const n = Math.floor(b.curd + 1e-9); b.curd -= n; if (n) this.gain('gold', n); }
        if (fx.stall) { const k = Object.keys(this.res).filter((r) => r !== 'gold' && r !== 'mana' && this.res[r] >= this.cap * 0.8).sort((p, q) => this.res[q] - this.res[p])[0]; if (k) { this.res[k] -= 5; this.gain('gold', 4); } }
      }
    }
    for (const n of kind.slice(0, 3)) { const a = this.allies.filter((o) => o.bond < 100 && !this.campOf(o.id)?.lost).sort((p, q) => p.bond - q.bond)[0]; if (a) this.shiftBond(a, n); }
    if (waiting && !this.featNag) { this.featNag = 1; this.say(`${BUILDINGS[waiting.type].name} III uzmanlık seçmeni bekliyor. Üstünde sarı yıldız olan binalara tıkla.`, 'info', waiting.x, waiting.y); }
  },
  featIdea(b) { const open = this.openIdeas(), v = this.adults[Math.floor(this.featRoll() * this.adults.length)]; if (open.length && v) this.inspire(open[Math.floor(this.featRoll() * open.length)], FEAT.scholar, v, b.type === 'center' ? 'Ateşin başında ataları dinlerken' : 'Eski kayıtları karıştırırken'); },
  /** Köye en yakın sisli yeri açar. */
  featLook(r) {
    const c = this.center, n = Math.sqrt(this.fog.length); let best = -1, bd = Infinity;
    for (let i = 0; i < this.fog.length; i += 3) if (this.fog[i]) { const d = Math.hypot((i % n) - c.x, ((i / n) | 0) - c.y); if (d < bd) { bd = d; best = i; } }
    if (best >= 0) this.reveal(best % n, (best / n) | 0, r);
  },
  featCleanse(b, n) { const l = []; this.eachTile(b.x, b.y, 16, (i, x, y) => { if (this.corrupt[i]) l.push([Math.hypot(x - b.x, y - b.y), i]); }); for (const [, i] of l.sort((p, q) => p[0] - q[0]).slice(0, n)) this.corrupt[i] = 0; if (l.length) this.emit({ type: 'cleanse', x: b.x + 1, y: b.y + 1 }); },
  coolFeat() { let n = 0; for (const b of this.buildings) if (b.type === 'storage' && b.lv > 1 && this.feat(b, 'cool')) n++; return (1 - FEATS.storage.two.fx.cool) ** Math.min(2, n); },
  /** Çalınan ya da zehirlenen malın elden giden payı. */
  exposed() { return this.anyFeat('vault') ? FEAT.hide : 1; },
};
