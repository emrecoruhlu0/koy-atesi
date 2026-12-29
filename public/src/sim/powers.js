// Büyü (büyücü köylülerin gücü, mana harcar) ve tanrı eli (oyuncunun gücü, inanç harcar). Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS, FOREST, STONE, WATER, MAGIC, MAGE, DIVINE, GOD, ENEMIES } from './data.js';
import { gene } from './genes.js';
import { rectDist } from './path.js';

const no = (reason) => ({ ok: false, reason }), at = (x, y) => y * N + x, inside = (x, y) => x > 1 && y > 1 && x < N - 2 && y < N - 2;

export const Powers = {
  prand2() { return this.roll('mrng'); },
  freshPowers() { this.mrng = (this.seed ^ 0x1f83d9ab) >>> 0; this.wards = []; this.golems = []; this.portals = []; this.strain = 0; this.faith = GOD.start; this.karma = 0; },

  // ---------- büyücüler ----------
  get mages() { return this.villagers.filter((v) => v.mage); },
  get mageRoom() { return this.buildings.reduce((s, b) => s + (b.type === 'magetower' && b.built ? MAGE.per + b.lv - 1 : 0), 0); },
  callMage() {
    const pool = this.adults.filter((v) => !v.guard && !v.inventor && !v.mage && !v.away); if (!pool.length) return null;
    const worth = (v) => this.rank(v, 'mana') * 2 + this.rank(v, 'lore') + gene(v, 'wit'), v = pool.reduce((a, o) => (worth(o) > worth(a) ? o : a));
    v.mage = { ready: 0, casts: 0 }; this.remember(v, 'Büyücü Kulesi\'ne çırak oldu'); this.chronicle(`${this.tag(v)} büyücü oldu.`, 'mana');
    this.say(`${this.tag(v)} Büyücü Kulesi'nde ilk büyüsünü öğrendi.`, 'good', ...this.placeOf('magetower')); this.emit({ type: 'mana', x: v.x, y: v.y }); return v;
  },
  /** Büyü yapacak dinlenmiş büyücü. */
  readyMage() { return this.mages.filter((v) => v.mage.ready <= this.now && !v.rest && !v.away).sort((a, b) => this.rank(b, 'mana') - this.rank(a, 'mana') || a.id - b.id)[0]; },
  magicCost(id) { return Math.round(MAGIC[id].mana * this.boon('storm') * (id === 'portal' && this.portals.length === 1 ? 0 : 1)); },
  canMagic(id, x, y) {
    if (this.over) return no('Oyun bitti'); if (!this.mageRoom) return no('Önce Büyücü Kulesi kur');
    const v = this.readyMage(); if (!v) return no(this.mages.length ? 'Büyücüler dinleniyor' : 'Köyde büyücü yok');
    if (this.res.mana < this.magicCost(id)) return no('Mana yetersiz');
    if (x === undefined) return { ok: true, mage: v };
    const tx = Math.floor(x), ty = Math.floor(y); if (!inside(tx, ty)) return no('Harita dışı');
    if (id === 'charm') { const b = this.buildings.find((o) => o.built && this.isTower(o.type) && rectDist(tx, ty, o) <= 0); return !b ? no('Bir kuleye tıkla') : b.charm >= this.day ? no('Bu kule zaten büyülü') : { ok: true, mage: v, b }; }
    if (id === 'golem') { if (this.golems.length >= this.mageRoom) return no('Kule daha çok bekçi taşıyamaz'); const spot = this.nearestOpen(tx, ty); return spot < 0 ? no('Oraya yol yok') : { ok: true, mage: v, spot }; }
    if (id === 'portal') { if (this.terrain[at(tx, ty)] !== GRASS || this.bmap[at(tx, ty)] || this.walkCost(at(tx, ty)) > 5) return no('Boş bir yer seç'); if (!this.fromFire({ x: tx, y: ty, w: 1, h: 1 })) return no('Oraya yol yok'); }
    return { ok: true, mage: v };
  },
  doMagic(id, x, y) {
    const c = this.canMagic(id, x, y); if (!c.ok) return c;
    const v = c.mage, k = 1 + MAGE.rank * this.rank(v, 'mana'); this.res.mana -= this.magicCost(id);
    if (id === 'shield') this.wards.push({ x, y, r: MAGIC.shield.radius, until: this.day + 1, k: Math.max(0.3, MAGIC.shield.power / k) });
    if (id === 'charm') { c.b.charm = this.day + 1; c.b.charmK = 1 + MAGIC.charm.power * k; }
    if (id === 'golem') { const hp = Math.round(MAGIC.golem.power * k * (1 + this.day * 0.02)); this.golems.push({ id: this.nextId++, x: (c.spot % N) + 0.5, y: ((c.spot / N) | 0) + 0.5, hx: c.spot % N, hy: (c.spot / N) | 0, hp, maxHp: hp, until: this.day + 2, face: 1 }); }
    if (id === 'portal') { if (this.portals.length >= 2) this.portals = []; this.portals.push({ x: Math.floor(x), y: Math.floor(y), w: 1, h: 1 }); }
    v.mage.ready = this.now + MAGE.rest * (this.runeMageCool?.() ?? 1); v.mage.casts++; this.train(v, 'mana', 8); this.emit({ type: 'spellcast', x, y, radius: MAGIC[id].radius ?? 1.5 });
    if (++this.strain > MAGE.calm && this.prand2() < (this.strain - MAGE.calm) * MAGE.wild) this.wildMagic(v, x, y);
    return { ok: true, mage: v };
  },
  /** Kısa sürede çok büyü yapılırsa büyü kendi bildiğini okur. */
  wildMagic(v, x, y) {
    const r = Math.floor(this.prand2() * 5), say = (t, l) => this.say(`Büyü taştı! ${t}`, l, x, y); this.strain = 0;
    if (r === 0) { this.res.mana = Math.max(0, this.res.mana - 12); return say('12 mana havaya karıştı.', 'warning'); }
    if (r === 1) { v.mage.ready = this.now + MAGE.rest * 4; return say(`${this.tag(v)} derin bir uykuya daldı.`, 'warning'); }
    if (r === 2) { this.gain('mana', 15); return say('Yerden 15 mana fışkırdı.', 'good'); }
    if (r === 3) { const b = this.nearest({ x, y }, this.buildings.filter((o) => o.built && o.type !== 'center')); if (b) b.hp = Math.max(b.maxHp * 0.3, b.hp - 60); return say('Yakındaki bir bina çatladı.', 'warning'); }
    this.mood(4); return say('Herkes bir anda gülmeye başladı.', 'good');
  },
  /** Işınlanma taşları uzun yolu kısaltıyorsa önce gidilecek taş. */
  portalWay(v, rect) {
    if (this.portals.length < 2 || v.mount) return null;
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), direct = d(v, rect); if (direct < MAGIC.portal.far) return null;
    let best = null, bd = direct - 6; const [p, q] = this.portals;
    for (const [a, b] of [[p, q], [q, p]]) { const l = d(v, a) + d(b, rect); if (l < bd && !this.bmap[at(b.x, b.y)] && this.terrain[at(b.x, b.y)] === GRASS && this.canReach(b, rect) && this.canReach(v, a)) { bd = l; best = { a, b }; } }
    return best;
  },
  stepPortal(v, way) { v.x = way.b.x + 0.5; v.y = way.b.y + 0.5; v.path = null; v.goal = null; this.emit({ type: 'blink', x: way.a.x + 0.5, y: way.a.y + 0.5 }); this.emit({ type: 'blink', x: v.x, y: v.y }); },
  wardAt(b) { let k = 1; for (const w of this.wards) if (rectDist(Math.floor(w.x), Math.floor(w.y), b) <= w.r) k = Math.min(k, w.k); return k; },
  /** Taş bekçi: yakınındaki düşmana yürür, vurur, onu oyalar. */
  updateGolem(g, dt) {
    let foe = null, fd = MAGIC.golem.leash; for (const e of this.enemies) if (e.hp > 0 && !e.home) { const d = Math.hypot(e.x - g.hx, e.y - g.hy); if (d < fd) { fd = d; foe = e; } }
    if (!foe) { this.walk(g, { x: g.hx, y: g.hy, w: 1, h: 1 }, 1.4, dt); return; }
    if (Math.hypot(foe.x - g.x, foe.y - g.y) > 1.5) { this.walk(g, { x: Math.floor(foe.x), y: Math.floor(foe.y), w: 1, h: 1 }, 1.8, dt); return; }
    g.path = null; g.face = foe.x < g.x ? -1 : 1; foe.hp -= MAGIC.golem.dps * dt; foe.slow = Math.max(foe.slow ?? 0, 0.5); g.hp -= (ENEMIES[foe.type].dps ?? 4) * 0.8 * dt;
    if (Math.floor(this.now * 2) !== Math.floor((this.now - dt) * 2)) this.emit({ type: 'clash', x: foe.x, y: foe.y });
  },
  updatePowers(dt) {
    if (!this.golems.length) return; for (const g of this.golems) this.updateGolem(g, dt);
    for (const g of this.golems.filter((o) => o.hp <= 0)) { this.say('Taş bekçi parçalandı.', 'warning', g.x, g.y); this.emit({ type: 'rock', x: g.x, y: g.y, tx: g.x, ty: g.y }); }
    this.golems = this.golems.filter((o) => o.hp > 0);
  },

  // ---------- tanrı eli ----------
  swayKarma(n) { this.karma = Math.max(-100, Math.min(100, this.karma + n)); },
  karmaName() { const k = this.karma; return k > 50 ? 'Merhametli' : k > 15 ? 'İyi yürekli' : k < -50 ? 'Zalim' : k < -15 ? 'Sert' : 'Dengeli'; },
  /** Korku elleri hızlandırır, ama sabahları yüzler asık olur. */
  awe() { return 1 + Math.max(0, -this.karma - 15) * GOD.fear; },
  divineCost(id, n = 1) { return Math.round(DIVINE[id].faith * (id === 'channel' ? n : 1)); },
  unitAt(x, y) {
    const d = (u) => Math.hypot(u.x - x, u.y - 0.2 - y), near = (l) => l.filter((u) => d(u) < 1).sort((a, b) => d(a) - d(b))[0], v = near(this.villagers.filter((u) => !u.inside && !u.away)); if (v) return { v };
    const e = near(this.enemies.filter((u) => u.hp > 0 && !u.guard && !u.home && u.type !== 'warden')); return e ? { e } : null;
  },
  canDivine(id, n) { return this.over ? no('Oyun bitti') : this.faith < this.divineCost(id, n) ? no('İnanç yetersiz') : { ok: true }; },
  /** held: elde tutulanın numarası (taşıma). x2, y2: sürüklemenin sonu (kanal). */
  doDivine(id, x, y, o = {}) {
    const n = id === 'channel' ? this.channelTiles(x, y, o.x2 ?? x, o.y2 ?? y).length : 1, c = this.canDivine(id, n); if (!c.ok) return c;
    const r = this[`divine_${id}`](x, y, o); if (r.ok) { this.faith -= this.divineCost(id, n); this.emit({ type: 'divine', x, y, radius: DIVINE[id].radius ?? 1.5 }); } return r;
  },
  divine_carry(x, y, { held }) {
    const v = this.villagers.find((u) => u.id === held && !u.inside), e = this.enemies.find((u) => u.id === held && u.hp > 0), t = at(Math.floor(x), Math.floor(y)); if (!v && !e) return no('Elindeki kaçtı'); if (!inside(Math.floor(x), Math.floor(y))) return no('Harita dışı');
    if (v) { const s = this.nearestOpen(Math.floor(x), Math.floor(y)); if (s < 0) return no('Oraya bırakılamaz'); if (v.job) this.dropJob(v); v.x = (s % N) + 0.5; v.y = ((s / N) | 0) + 0.5; v.path = null; v.goal = null; v.wait = 0.5; return { ok: true, v }; }
    const far = Math.min(14, Math.hypot(e.x - x, e.y - y)); if (this.terrain[t] === WATER && !ENEMIES[e.type].sea) e.hp = 0; else { const s = this.nearestOpen(Math.floor(x), Math.floor(y)); if (s < 0) return no('Oraya atılamaz'); e.x = (s % N) + 0.5; e.y = ((s / N) | 0) + 0.5; e.next = -1; e.hp -= far * GOD.fall; e.slow = 2; }
    this.reapEnemies(); return { ok: true, e };
  },
  divine_rain(x, y) { const r = DIVINE.rain.radius; for (const b of this.buildings) if (rectDist(Math.floor(x), Math.floor(y), b) <= r) { if (b.fire > 0) b.fire = 0.01; if (b.type === 'farm' || b.type === 'garden') { b.wet = this.now + GOD.wet; b.wetK = 0.5; } } this.swayKarma(2); return { ok: true }; },
  divine_bless(x, y) { const u = this.unitAt(x, y); if (!u?.v) return no('Bir köylüye tıkla'); const v = u.v, k = this.bestSkill(v)?.kind ?? 'build'; v.hp = this.maxHp(v); if (v.sick) this.recover(v); this.train(v, k, GOD.bless); this.remember(v, 'Gökten bir el başını okşadı'); this.mood(1); this.swayKarma(6); return { ok: true, v }; },
  divine_smite(x, y) {
    const u = this.unitAt(x, y); if (u?.v) { u.v.hp = Math.max(1, u.v.hp * 0.4); this.remember(u.v, 'Üstüne yıldırım düştü'); this.swayKarma(-18); this.mood(-4); this.say(`${this.tag(u.v)} gökten cezalandırıldı. Köylüler korkuyla işe sarıldı.`, 'warning', x, y); return { ok: true, v: u.v }; }
    const hit = this.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= DIVINE.smite.radius); if (!hit.length) return no('Bir düşmana ya da köylüye tıkla'); for (const e of hit) e.hp -= GOD.smite; this.reapEnemies(); return { ok: true };
  },
  /** Kimseyi ezmeyecek, üstü boş kareler. */
  freeTile(t) { const x = t % N, y = (t / N) | 0, on = (u) => Math.floor(u.x) === x && Math.floor(u.y) === y; return inside(x, y) && !this.bmap[t] && !this.planAt(x, y) && !this.road[t] && !this.hill[t] && ![this.villagers, this.enemies, this.horses, this.kinfolk ?? [], this.golems, this.dogs, this.wild, this.portals].some((l) => l.some(on)) && !this.cores.some((c) => Math.hypot(c.x - x, c.y - y) < 4) && ![...this.ruins, ...this.sights].some((r) => rectDist(x, y, r) <= 1) && !(this.camps ?? []).some((c) => Math.hypot(c.x - x, c.y - y) < 8); },
  /** Toprağı değiştirir; köyün, çekirdeklerin ya da yurtların yolu kapanacaksa geri alır. */
  reshape(tiles, to, amount = 0) {
    const open = () => { const f = this.getField(); return [...this.cores.map((c) => { let ok = c.hp <= 0; this.eachTile(c.x, c.y, 2.5, (i) => { if (f[i] < Infinity) ok = true; }); return ok; }), ...[...this.buildings, ...(this.camps ?? []).map((c) => ({ x: Math.floor(c.x), y: Math.floor(c.y), w: 1, h: 1 }))].map((b) => b === this.center || this.fromFire(b))]; };
    const was = tiles.map((t) => [t, this.terrain[t], this.amount[t]]), before = open(), put = (l) => { for (const [t, a, b] of l) { this.terrain[t] = a; this.amount[t] = b; } this.waterMoved(); };
    put(tiles.map((t) => [t, to, amount])); const after = open(); if (before.some((q, i) => q && !after[i])) { put(was); return no('Bu, bir yolu kapatırdı'); }
    for (const t of tiles) { this.unfavor(t); this.bloom[t] = 0; if (to === WATER) this.corrupt[t] = 0; } this.wetland(); return { ok: true, tiles };
  },
  divine_raise(x, y) { const l = []; this.eachTile(Math.floor(x), Math.floor(y), DIVINE.raise.radius, (t) => { if ((this.terrain[t] === GRASS || this.terrain[t] === FOREST) && this.freeTile(t)) l.push(t); }); return l.length ? this.reshape(l, STONE, GOD.rock) : no('Boş bir yer seç'); },
  divine_lower(x, y) { const l = []; this.eachTile(Math.floor(x), Math.floor(y), DIVINE.lower.radius, (t) => { if ((this.terrain[t] === STONE || this.terrain[t] === FOREST) && this.freeTile(t)) l.push(t); }); return l.length ? this.reshape(l, GRASS) : no('Kayalık ya da ağaçlık bir yer seç'); },
  channelTiles(x, y, x2, y2) {
    x = Math.floor(x); y = Math.floor(y); x2 = Math.floor(x2); y2 = Math.floor(y2); const out = [], n = Math.min(GOD.long, Math.max(Math.abs(x2 - x), Math.abs(y2 - y))), m = Math.max(1, Math.max(Math.abs(x2 - x), Math.abs(y2 - y)));
    let px = x, py = y; for (let k = 0; k <= n; k++) { const qx = Math.round(x + ((x2 - x) * k) / m), qy = Math.round(y + ((y2 - y) * k) / m); if (qx !== px && qy !== py) out.push(at(qx, py)); out.push(at(qx, qy)); px = qx; py = qy; }
    return [...new Set(out)].filter((t) => inside(t % N, (t / N) | 0) && this.terrain[t] !== WATER);
  },
  divine_channel(x, y, { x2 = x, y2 = y }) {
    const l = this.channelTiles(x, y, x2, y2); if (!l.length) return no('Karadan geçen bir çizgi çiz');
    if (!l.every((t) => (this.terrain[t] === GRASS || this.terrain[t] === FOREST) && this.freeTile(t))) return no('Yolda bina, kaya ya da biri var');
    if (!l.some((t) => [1, -1, N, -N].some((d) => this.terrain[t + d] === WATER))) return no('Kanal bir suya değmeli');
    return this.reshape(l, WATER);
  },

  // ---------- sabah ----------
  powersDawn() {
    this.wards = this.wards.filter((w) => w.until > this.day); this.golems = this.golems.filter((g) => g.until > this.day); this.strain = Math.max(0, this.strain - 2);
    for (const v of this.mages) this.gain('mana', MAGE.gives + this.rank(v, 'mana'));
    if (this.mages.length < this.mageRoom && this.mages.length) this.callMage();
    const shrine = this.buildings.filter((b) => b.type === 'shrine' && b.built).length;
    this.faith = Math.min(GOD.cap, this.faith + Math.min(GOD.daily, 2 + this.villagers.length * GOD.each * (this.morale / 60) + shrine) * (1 + Math.abs(this.karma) / 250));
    if (this.karma > 25) this.mood(this.karma > 60 ? 2 : 1); if (this.karma < -25) this.mood(this.karma < -60 ? -3 : -2);
    this.karma *= 0.95;
  },
  mageTick() { if (this.mageRoom && !this.mages.length) this.callMage(); },
};
