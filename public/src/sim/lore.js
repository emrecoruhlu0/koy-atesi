// Buluş ağacının kuralları: önkoşul, rakip, kadim bilgi, sonsuz araştırma ve ileri buluşların etkileri. Yöntemler World sınıfına eklenir (world.js sonu).
import { TECHS, BUILDINGS, CRAFT, GOD, AGES, LOST, LOST_TECHS, DEEP, LORE, ENGINE, OBSERVATORY, USES, LAW_FX, MODERN, PATHS, N } from './data.js';
import { rectDist } from './path.js';

/** Tohuma bağlı 0–1 sayı: kayda yeni bir rastgele dizi eklemeden. */
export const dice = (seed, a, b = 0) => { let h = Math.imul(seed ^ 0x51ed270b, 374761393) ^ Math.imul(a + 77, 668265263) ^ Math.imul(b + 13, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export const Lore = {
  deepOf(id) { return this.tech.deep?.[id] ?? 0; },
  /** Bilinen buluşların bir etkiye toplam katkısı. */
  loreFx(key) {
    const t = this.tech, stamp = t.done.length + 1000 * (t.deepSum ?? 0);
    if (this.fxStamp !== stamp || this.fxTech !== t) {
      const sum = {}, add = (fx, n) => { for (const k in fx) sum[k] = (sum[k] ?? 0) + fx[k] * n; };
      for (const id of t.done) add(TECHS[id]?.fx, 1);
      for (const id in t.deep) add(TECHS[id].fx, t.deep[id]);
      this.fxStamp = stamp; this.fxTech = t; this.fxSum = sum;
    }
    return this.fxSum[key] ?? 0;
  },
  /** Bir sonraki seviyenin bedeli ve emeği (sonsuz araştırmada büyür). */
  techCost(id) { const n = this.deepOf(id); return n ? Object.fromEntries(Object.entries(TECHS[id].cost).map(([k, v]) => [k, Math.round(v * (1 + DEEP.dear * n))])) : TECHS[id].cost; },
  techWork(id) { return Math.round(TECHS[id].work * (1 + DEEP.slow * this.deepOf(id))); },
  /** Eksik önkoşullar. */
  missing(id) { return [TECHS[id].needs, TECHS[id].also].filter((k) => k && !this.knows(k)); },
  /** Buluşun önünde duran, malzeme dışındaki engel; yoksa null. */
  techBlock(id) {
    const t = TECHS[id], age = t.deep ? DEEP.age : t.lost ? 0 : Math.max(0, (t.tier ?? 1) - 2);
    if (t.rival && (this.knows(t.rival) || this.tech.active === t.rival)) return `${TECHS[t.rival].name} seçildi, ikisi birden öğrenilmez`;
    if (t.lost && !this.tech.found.includes(id)) return 'Yazıtı henüz bulunmadı';
    if (age > this.age) return `${AGES[age].name} ile açılır`;
    const m = this.missing(id); return m.length ? `Önce ${m.map((k) => TECHS[k].name).join(' ve ')}` : null;
  },
  /** Şu an araştırılabilecek ya da üzerinde düşünülebilecek buluşlar. */
  openTechs() { return Object.keys(TECHS).filter((id) => !this.knows(id) && !this.techBlock(id)); },
  regularTechs() { return this.openTechs().filter((id) => !TECHS[id].deep); },

  // ---------- kadim bilgiler ----------
  /** Bu oyunda var olan kadim bilgiler: tohuma göre dört tane. */
  lostHere() { return Object.keys(LOST_TECHS).map((id, i) => [dice(this.seed, i, 5), id]).sort((a, b) => a[0] - b[0]).slice(0, LOST.per).map((q) => q[1]); },
  /** Bir yazıt bulunur: bu oyunun kadim bilgilerinden sıradaki ortaya çıkar. */
  findLost(where, x, y) {
    const id = this.lostHere().find((k) => !this.tech.found.includes(k)); if (!id) return null;
    this.tech.found.push(id);
    this.say(`${where} eski bir yazıt bulundu: ${TECHS[id].name}. Bilge Evi bunu çözebilir.`, 'good', x, y);
    this.chronicle(`Kadim bir yazıt bulundu: ${TECHS[id].name}.`, 'lore'); this.emit({ type: 'idea', x, y });
    return id;
  },

  // ---------- buluşla açılan binalar ----------
  /** Binayı açan buluş eksikse nedeni. */
  techGate(d) { return d.tech && !this.knows(d.tech) ? `${TECHS[d.tech].name} buluşu gerekli` : null; },
  /** Yanan buhar makinelerinden gelen hız payı. */
  steamAt(b, share = ENGINE.speed) { return this.knows('steam') && this.buildings.some((m) => m.type === 'engine' && m.built && m.hot === this.day && rectDist(m.x, m.y, b) <= ENGINE.reach + 1) ? share : 0; },
  lorePace() { return this.guildFx('lore') * (1 + this.loreFx('lore')) * this.wardLore() * this.serviceFx('learn') * this.degreeFx('teacher') * (this.law('study') ? LAW_FX.study : 1) * (this.has('university') ? 1 + MODERN.study : 1) * (this.walks('science') ? PATHS.science.fx : 1) * (this.knows('starmap') && this.has('observatory') ? 1 + OBSERVATORY.lore : 1); },

  // ---------- savaş ----------
  /** Kule vuruşunun buluşlardan gelen katsayısı; yakan oku da işler. */
  loreHit(b, e, dmg) {
    let k = 1;
    if (this.knows('shadowbane') && (e.type === 'brute' || e.type === 'warden')) k *= LORE.bane;
    if (b.lock) k *= LORE.lockK;
    if (this.knows('flame') && (b.type === 'archer' || b.type === 'ballista')) { e.burn = LORE.burnTime; e.burnK = Math.max(e.burnK > 0 && e.burn > 0 ? e.burnK : 0, (dmg * k * LORE.burn) / LORE.burnTime); }
    return k;
  },
  /** Her adımda: yanan düşman, ışıkta kavrulan düşman. */
  scorch(e, dt) {
    if (e.burn > 0) { e.burn -= dt; e.hp -= e.burnK * dt; }
    if (this.lit[Math.floor(e.y) * N + Math.floor(e.x)] && !e.home && this.knows('mirror')) e.hp -= LORE.scorch * dt;
    this.beamScorch?.(e, dt);
  },
  /** Saniyede bir: evden atılan taşlar ve kendini onaran duvarlar. */
  loreTick() {
    if (this.phase === 'night' && this.enemies.length && this.knows('militia')) for (const b of this.buildings) if (b.built && BUILDINGS[b.type].housing) {
      const n = this.villagers.filter((v) => v.inside === b.id && !this.isChild(v)).length; if (!n) continue;
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2, e = this.enemies.filter((q) => q.hp > 0 && Math.hypot(q.x - cx, q.y - cy) <= LORE.stoneAt + b.w / 2).sort((p, q) => Math.hypot(p.x - cx, p.y - cy) - Math.hypot(q.x - cx, q.y - cy))[0];
      if (e) { e.hp -= n * LORE.stone; this.emit({ type: 'rock', x: cx, y: cy - 0.5, tx: e.x, ty: e.y }); }
    }
    if (this.knows('stonesong')) for (const b of this.buildings) if (b.built && this.isBarrier(b.type) && b.hp < b.maxHp) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * LORE.sing);
  },
  /** Gece başlarken ışık dalgası. */
  lorePulse() {
    if (!this.knows('pulse')) return;
    for (const b of this.buildings) if (b.type === 'light' && b.built) {
      const near = []; this.eachTile(b.x, b.y, this.rangeOf('light', b.lv), (i, x, y) => { if (this.corrupt[i]) near.push([Math.hypot(x - b.x, y - b.y), i]); });
      for (const [, i] of near.sort((p, q) => p[0] - q[0]).slice(0, LORE.pulse)) this.corrupt[i] = 0;
      if (near.length) this.emit({ type: 'cleanse', x: b.x + 0.5, y: b.y + 0.5 });
    }
  },
  /** Ölümcül yara alan köylü şifahane sayesinde kurtulabilir. */
  saveDying(v) {
    if (this.lastStand(v)) return true;
    if (!this.knows('surgery') || !this.has('infirmary') || dice(this.seed, v.id, this.day) >= LORE.saved || v.saved === this.day) return false;
    v.saved = this.day; v.hp = this.maxHp(v) * 0.25; v.rest = true; v.scare = this.now + 12;
    this.remember(v, 'Ölümden döndü'); this.say(`${this.tag(v)} ağır yaralandı ama cerrahlar yetişti.`, 'good', v.x, v.y); this.emit({ type: 'heal', x: v.x, y: v.y });
    return true;
  },

  // ---------- sabah ----------
  loreDawn() {
    if (this.knows('ritual')) this.faith = Math.min(GOD.cap, this.faith + LORE.faith);
    if (this.knows('forestry') && this.season.id !== 'winter') this.regrow(LORE.trees);
    if (this.knows('dreamweave')) for (const v of this.adults) { const s = v.guard ? 'guard' : v.trade; if (s) this.train(v, s, LORE.dream); }
    for (const b of this.buildings) if (b.type === 'engine' && b.built) {
      const coal = Math.ceil(ENGINE.heat / USES.warm);
      if (!b.off && this.geoSteam?.(b)) b.hot = this.day;
      else if (!b.off && (this.res.coal >= coal || this.res.wood >= ENGINE.heat)) { if (this.res.coal >= coal) this.res.coal -= coal; else this.res.wood -= ENGINE.heat; b.hot = this.day; } else delete b.hot;
    }
  },
  /** Efendi planını kurduktan sonra: gözlemevi planı görebilir. */
  starWatch() {
    if (!this.lord.plan || this.lord.plan.known || !this.has('observatory') || dice(this.seed, this.day, 9) >= OBSERVATORY.sight) return;
    this.say('Gözlemevi gökte garip bir kıpırtı gördü.', 'info', ...this.placeOf('observatory')); this.knowPlan();
  },
  /** Yeni öğrenilen buluşun hemen işleyen yanı. */
  loreLearned(id) {
    if (id === 'drill') for (const b of this.buildings) if (b.type === 'barracks') b.want = (b.want ?? 0) + 1;
    if (id === 'steam') for (const b of this.buildings) if (CRAFT[b.type]) b.spun ??= 0;
    if (TECHS[id].opens) this.say(`Yeni bina: ${BUILDINGS[TECHS[id].opens].name}.`, 'good', ...this.placeOf('library'));
  },
};
