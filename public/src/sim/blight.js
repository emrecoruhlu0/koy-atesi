// Yaşayan karanlık ekolojisi: olgunlaşan çürüme (taint 1..2), karanlık çıbanlar (cysts), gölge damarı hasadı ve gecenin izi (scars).
import { N, GRASS, STONE, WATER, SCOUT, TAINT } from './data.js';
import { DIRS } from './path.js';
import { dice } from './lore.js';

const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const Blights = {
  /** Kareyi bir basamak ya da tamamen arındırır; mücevherli ışık kulesi kabuğu tek vuruşta söker. */
  cleanseAt(i, full = false) {
    if (!this.corrupt[i]) { this.taint[i] = 0; return false; }
    if (!full && this.taint[i] > 0) {
      this.taint[i]--;
      this.emit({ type: 'cleanse', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 });
      return true;
    }
    this.corrupt[i] = 0; this.taint[i] = 0;
    this.markAshTile?.(i);
    this.emit({ type: 'cleanse', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 });
    return true;
  },

  /** Yakındaki canlı karanlık çıban ışık kulesinin menzilini 1 kare kısar. */
  lightDimOf(b) {
    if (!this.cysts?.length) return 0;
    return this.cysts.some((c) => c.hp > 0 && Math.hypot(c.x - b.x, c.y - b.y) <= TAINT.dimReach) ? TAINT.dim : 0;
  },

  /** Bu kaya karesi olgun karanlığın (taint >= 1) kıyısında bir gölge damarı mı? */
  hasShadowVein(i) {
    if (this.terrain[i] !== STONE || this.corrupt[i]) return false;
    const x = i % N, y = (i / N) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 2 || !inside(x + dx, y + dy)) continue;
      const j = at(x + dx, y + dy);
      if (this.corrupt[j] && this.taint[j] >= 1 && !this.lit[j]) return true;
    }
    return false;
  },

  /** Olgun karanlığın kıyısında taş kıran köylü gölge damarından mana ve nadiren mücevher çıkarır. */
  shadowHarvest(i, v) {
    if (!this.hasShadowVein(i)) return;
    const r = dice(this.seed, this.day * 131 + i + (v?.id ?? 0) * 17 + Math.floor(this.clock), 915);
    if (r >= TAINT.veinChance) return;
    this.gain('mana', TAINT.veinMana);
    this.gainEssence?.(1);
    const gem = dice(this.seed, this.day * 197 + i + (v?.id ?? 0) * 29, 916) < TAINT.veinGem;
    if (gem) {
      this.gain('gem', 1);
      this.say('Karanlığın kıyısından gölge damarı parladı: mana ve mücevher!', 'good', i % N, (i / N) | 0);
    }
    this.emit({ type: 'mana', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 });
  },

  /** Bozuk toprağın ya da gölge damarının tıklama açıklaması. */
  taintLine(x, y) {
    const i = at(x, y);
    if (this.corrupt[i]) {
      if (this.taint[i] >= 2) return 'Karanlık kabuk: çıban doğurabilir, arındırmak daha uzun sürer.';
      if (this.taint[i] === 1) return 'Derin çürüme: arındırmak iki kat ışık ister, kıyısındaki kayada gölge damarı oluşur.';
      return null;
    }
    if (this.hasShadowVein(i)) return 'Gölge damarı: derin çürümeye komşu kaya, kazılırken ek mana ve mücevher verebilir.';
    return null;
  },

  /** Sabah: karanlıkta kalan iç kareler kabuk bağlar, olgun kabuktan karanlık çıban filizlenebilir. */
  taintDawn() {
    for (let i = 0; i < N * N; i++) {
      if (!this.corrupt[i] || this.lit[i]) { this.taint[i] = 0; continue; }
      if (this.day < TAINT.from) continue;
      const x = i % N, y = (i / N) | 0;
      let n = 0;
      for (const [dx, dy] of DIRS) if (!inside(x + dx, y + dy) || this.corrupt[at(x + dx, y + dy)]) n++;
      if (this.taint[i] === 0 && n >= 3 && dice(this.seed, this.day * 997 + i, 911) < TAINT.grow1) this.taint[i] = 1;
      else if (this.taint[i] === 1 && n === 4 && dice(this.seed, this.day * 997 + i, 912) < TAINT.grow2) this.taint[i] = 2;
    }
    const aliveCores = this.cores.filter((c) => c.hp > 0);
    const cap = Math.min(TAINT.maxCysts, Math.max(1, Math.floor(aliveCores.length * 0.8)));
    if (this.day < TAINT.cystFrom || !aliveCores.length || this.cysts.length >= cap) return;
    if (dice(this.seed, this.day, 913) >= TAINT.cystChance) return;
    const spots = [];
    for (let i = 0; i < N * N; i++) {
      if (!this.corrupt[i] || this.taint[i] < 2 || this.lit[i] || this.terrain[i] >= STONE || this.bmap[i] || this.hill[i] >= 2) continue;
      const x = i % N, y = (i / N) | 0;
      if (Math.hypot(x - this.hx, y - this.hy) < TAINT.minCenter) continue;
      if (this.cores.some((c) => Math.hypot(c.x - x, c.y - y) < 6)) continue;
      if (this.cysts.some((c) => Math.hypot(c.x - x, c.y - y) < TAINT.cystGap)) continue;
      spots.push(i);
    }
    if (!spots.length) return;
    const pick = spots[Math.floor(dice(this.seed, this.day * 37 + spots.length, 914) * spots.length)];
    const x = pick % N, y = (pick / N) | 0;
    this.cysts.push({ id: this.nextId++, x, y, hp: TAINT.cystHp, maxHp: TAINT.cystHp, born: this.day });
    this.refreshLight();
    this.say('Karanlık kabukta bir çıban belirdi; yakındaki ışığı kısar ve gece yaratık doğurur.', 'warning', x, y);
  },

  /** Gece başlarken canlı çıbanlar yan cepheden fazladan yaratık salar. */
  cystNight() {
    if (!this.cysts?.length) return;
    const base = this.cores.find((c) => c.hp > 0)?.id ?? 0;
    this.cysts.forEach((c, idx) => {
      if (c.hp <= 0) return;
      const type = this.day >= 8 && idx % 2 === 1 ? 'runner' : 'crawler';
      const atTime = 255 + 8 + ((idx * 11) % 30);
      this.spawnQueue.push({ at: atTime, type, core: base, spot: { x: c.x, y: c.y } });
    });
    this.spawnQueue.sort((a, b) => a.at - b.at);
  },

  /** Işık altında kalan çıbanlar kendiliğinden yanar. */
  cystTick(dt) {
    for (const c of [...this.cysts]) {
      if (c.hp <= 0) { this.popCyst(c); continue; }
      const i = at(c.x, c.y);
      if (this.lit[i] || this.beam?.[i] || !this.corrupt[i]) this.hurtCyst(c, TAINT.burnDps * dt);
    }
  },

  cystAt(x, y) {
    return this.cysts.find((c) => c.hp > 0 && Math.hypot(c.x + 0.5 - x, c.y + 0.5 - y) < 1.25);
  },

  cystParty(c) { return this.villagers.filter((v) => v.job?.cyst === c.id); },

  canRaidCyst(c) {
    if (!c || c.hp <= 0 || this.over || this.phase !== 'day') return { ok: false, reason: 'Baskına yalnızca gündüz çıkılır' };
    if (this.cystParty(c).length) return { ok: false, reason: 'Temizlik ekibi zaten yolda' };
    if (this.phaseLeft < 60) return { ok: false, reason: 'Akşam yakın, yarın sabah yolla' };
    if (this.adults.length < TAINT.party + SCOUT.stay) return { ok: false, reason: `En az ${TAINT.party + SCOUT.stay} köylü gerekli` };
    if (this.candidates().length < TAINT.party) return { ok: false, reason: 'Sağlıklı köylü yetersiz' };
    return { ok: true };
  },

  raidCyst(c) {
    const r = this.canRaidCyst(c);
    if (!r.ok) return r;
    for (const v of this.candidates().slice(0, TAINT.party)) {
      this.dropJob(v); v.wait = 0;
      v.job = { kind: 'scout', cyst: c.id, t: 0 };
    }
    return r;
  },

  updateCystRaid(v, dt) {
    const c = this.cysts.find((q) => q.id === v.job.cyst && q.hp > 0);
    if (!c || v.hp < this.maxHp(v) * SCOUT.flee) return this.dropJob(v);
    if (Math.hypot(v.x - c.x - 0.5, v.y - c.y - 0.5) < 7 && this.fight(v, { x: c.x + 0.5, y: c.y + 0.5 }, 5, dt)) return;
    const s = this.goTo(v, { x: c.x, y: c.y, w: 1, h: 1 }, dt);
    if (s === 'blocked') return this.dropJob(v);
    if (s !== 'there') return;
    v.working = true; v.face = c.x + 0.5 < v.x ? -1 : 1;
    v.swing = (v.swing ?? 0) + dt;
    if (v.swing >= 0.7) { v.swing = 0; this.emit({ type: 'clash', x: c.x + 0.5, y: c.y + 0.5 }); }
    const dps = (v.guard ? this.guardHit(v) : SCOUT.dps) * (1 + 0.15 * this.rank(v, 'guard'));
    this.train(v, 'guard', dt * 2);
    this.hurtCyst(c, dps * (this.siegeRaidDpsFx?.() ?? 1) * dt, v);
  },

  hurtCyst(c, dmg, by = null) {
    if (!c || c.hp <= 0) return;
    c.hp -= dmg;
    if (c.hp <= 0) this.popCyst(c, by);
  },

  popCyst(c, by = null) {
    const idx = this.cysts.indexOf(c);
    if (idx < 0) return;
    c.hp = 0;
    const team = this.cystParty(c);
    this.cysts.splice(idx, 1);
    for (const v of team) {
      this.train(v, 'guard', 14);
      this.remember(v, 'Bir karanlık çıbanı parçaladı');
      v.cystKills = (v.cystKills ?? 0) + 1;
      if (v.cystKills >= 2) this.crownHero(v, 'shadow');
      this.dropJob(v);
    }
    if (by && !team.includes(by)) {
      this.remember(by, 'Bir karanlık çıbanı parçaladı');
      by.cystKills = (by.cystKills ?? 0) + 1;
      if (by.cystKills >= 2) this.crownHero(by, 'shadow');
    }
    this.eachTile(c.x, c.y, TAINT.burst, (i) => { this.corrupt[i] = 0; this.taint[i] = 0; });
    this.gain('mana', TAINT.mana);
    this.gain('gem', TAINT.gem);
    this.gainEssence?.(2);
    this.mood(TAINT.mood);
    this.refreshLight();
    this.emit({ type: 'cystpop', x: c.x + 0.5, y: c.y + 0.5 });
    this.say('Karanlık çıban parçalandı! Çevresi arındı, mana ve mücevher çıktı.', 'good', c.x, c.y);
  },

  // ---------- gecenin izi (scars: düşük 4 bit yürüyüş/yıkım, yüksek 4 bit devrilen düşman) ----------
  markMarch(i) {
    if (i < 0 || i >= N * N) return;
    const lo = this.scars[i] & 15;
    if (lo < 10) this.scars[i] = (this.scars[i] & 240) | (lo + 1);
  },

  markBreach(b) {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (inside(x, y)) {
      const i = at(x, y);
      this.scars[i] = (this.scars[i] & 240) | 15;
    }
  },

  markSlain(x, y) {
    this.eachTile(Math.floor(x), Math.floor(y), 1.5, (i) => {
      const hi = this.scars[i] >> 4;
      this.scars[i] = (Math.min(15, hi + 4) << 4) | (this.scars[i] & 15);
    });
  },

  tracksLayer() {
    const out = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      const s = this.scars[i];
      if (!s) continue;
      const lo = s & 15, hi = s >> 4;
      if (lo >= 12) out[i] = -1;
      else if (hi > 0 && hi >= lo) out[i] = Math.min(1, 0.25 + hi / 15);
      else if (lo > 0) out[i] = -Math.min(0.85, 0.2 + lo / 14);
    }
    return out;
  },
};
