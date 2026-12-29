// Dalga 21: Yeni mevsim nimetleri ve Büyü-Doğa Komboları. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER } from './data.js';
import { rectDist } from './path.js';

export const ARCANUM = {
  shockMult: 0.45,
  shockLeap: 3.5,
  shockMax: 2,
  purifyCampDmg: 65,
  rallyTime: 18,
  rallyBoost: 1.2,
};

export const Arcanum = {
  /** Büyü-Doğa Komboları: cast() içinden çağrılır. */
  spellCombo(id, x, y, s) {
    const near = (u) => Math.hypot(u.x - x, u.y - y) <= s.radius;
    if (id === 'lightning') {
      const storm = this.sky === 'tempest';
      const wetTile = (u) => {
        if (storm || this.inMoat(u)) return true;
        const tx = Math.floor(u.x), ty = Math.floor(u.y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = tx + dx, ny = ty + dy;
          if (nx >= 0 && ny >= 0 && nx < N && ny < N && this.terrain[ny * N + nx] === WATER) return true;
        }
        return false;
      };
      const shocked = this.enemies.filter((e) => e.hp > 0 && near(e) && wetTile(e));
      if (shocked.length) {
        const bonus = s.power * ARCANUM.shockMult;
        const pts = [];
        for (const e of shocked) {
          e.hp -= bonus;
          const chain = this.enemies.filter((o) => o !== e && o.hp > 0 && !shocked.includes(o) && Math.hypot(o.x - e.x, o.y - e.y) <= ARCANUM.shockLeap).slice(0, ARCANUM.shockMax);
          for (const o of chain) { o.hp -= bonus * 0.7; pts.push([o.x, o.y]); }
        }
        if (pts.length) this.emit({ type: 'zap', x, y, pts });
        this.say('Elektrik şoku! Yıldırım ıslak zeminde ek hasar verip yakındaki düşmanlara sıçradı.', 'good', x, y);
        return 'shock';
      }
    } else if (id === 'purify') {
      if (this.warcamp && near({ x: this.warcamp.x + 0.5, y: this.warcamp.y + 0.5 })) {
        this.hurtWarcamp(ARCANUM.purifyCampDmg);
        this.eachTile(x - 0.5, y - 0.5, s.radius + 2, (i) => { this.taint[i] = 0; });
        this.say('Kutsal çatlak! Arındır büyüsü Karanlık Ordugâhı sarstı.', 'good', x, y);
        return 'crack';
      }
    } else if (id === 'mend') {
      const hasBanner = this.buildings.some((b) => b.type === 'banner' && b.built && rectDist(Math.floor(x), Math.floor(y), b) <= s.radius + 3);
      const guards = this.villagers.filter((v) => v.guard && !v.inside && near(v));
      if (hasBanner && guards.length) {
        for (const v of guards) { v.lift = Math.max(v.lift ?? 0, this.now + ARCANUM.rallyTime); v.liftK = Math.max(v.liftK ?? 1, ARCANUM.rallyBoost); }
        this.say('Diriliş morali! Sancak altındaki bekçiler şifa ile hızlandı.', 'good', x, y);
        return 'rally';
      }
    }
    return null;
  },
  /** Yeni nimetlerin sabah getirileri (Altın kovan). */
  arcanumDawn() {
    if (this.boon('beekeep', 0)) {
      const hives = this.buildings.filter((b) => b.type === 'apiary' && b.built && !this.buildingCorrupted(b)).length;
      if (hives) this.gain('honey', Math.ceil(hives * 1.5));
    }
  },
  ironwillFx(b) {
    if (!b || !this.boons?.includes('ironwill')) return 1;
    return this.isBarrier(b.type) || this.isTower(b.type) ? this.boon('ironwill') : 1;
  },
  harvestMoonFx() {
    if (!this.boons?.includes('harvestmoon')) return 1;
    return this.season.id === 'summer' || this.season.id === 'autumn' ? this.boon('harvestmoon') : 1;
  },
};
