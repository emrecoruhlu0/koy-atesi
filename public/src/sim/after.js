// Zaferden sonrası: köy yaşamaya devam eder, karanlık arada bir yeni bir yarıktan sızar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS, CORE, AFTER } from './data.js';
import { dice } from './lore.js';
import { ROOT } from './deep.js';

export const After = {
  /** Kazandıktan sonra aynı köyle oynamayı sürdürür. */
  carryOn() {
    if (!this.over?.won) return false;
    this.over = null; this.free = { from: this.day, closed: 0, next: this.day + AFTER.rest }; this.callOff(); this.enemies = this.enemies.filter((e) => e.home);
    this.say(`Karanlık yenildi, köy artık senin. ${AFTER.rest} gün rahatsın, sonra yarıklar açılabilir.`, 'good', ...this.placeOf()); return true;
  },
  /** Açık yarık (diriltilen çekirdek); yoksa undefined. */
  get rift() { return this.free ? this.cores.find((c) => c.hp > 0) : undefined; },
  /** Sabah: vakti geldiyse yeni yarık açılır. startDay, saldırı planından önce çağırır. */
  riftDawn() { if (this.free && !this.rootless && !this.over && this.day >= this.free.next && !this.rift) this.openRift(); },
  /** Yarığın açılacağı yer: ışıksız, boş, köye yolu olan bir kare. */
  riftSpot() {
    const f = this.getField(), R = Math.min(N / 2 - 5, AFTER.far); let best = null, bs = -Infinity;
    for (let k = 0; k < 400; k++) {
      const a = dice(this.seed, this.day * 7 + k, 501) * Math.PI * 2, r = R * (0.75 + 0.35 * dice(this.seed, this.day * 7 + k, 502)), x = Math.round(this.hx + Math.cos(a) * r), y = Math.round(this.hy + Math.sin(a) * r), i = y * N + x;
      if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || this.terrain[i] !== GRASS || this.bmap[i] || !(f[i] < Infinity)) continue;
      const near = this.buildings.reduce((m, b) => Math.min(m, Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y)), 99); if (near < AFTER.gap) continue;
      const s = Math.min(near, 20) - (this.lit[i] ? 30 : 0); if (s > bs) { bs = s; best = { x, y }; }
    }
    return best;
  },
  openRift() {
    const s = this.riftSpot(); if (!s) { this.free.next = this.day + 1; return null; } // bütün harita şehirse yarın yeniden dener
    const c = this.cores[this.free.closed % this.cores.length], hp = Math.round(CORE.hp * (1 + AFTER.grow * this.free.closed) * (1 - ROOT.soft * (this.rootsCut ?? 0)));
    Object.assign(c, { x: s.x, y: s.y, hp, maxHp: hp, woke: false, hit: 0, defend: 0, burning: false, creep: 0, rift: true });
    this.eachTile(s.x, s.y, CORE.startRadius, (i) => { if (!this.bmap[i] && this.terrain[i] === GRASS && !this.lit[i]) this.corrupt[i] = 1; });
    this.say(`Köyün ${this.direction(c)} yanında bir yarık açıldı. Kapanana kadar geceleri düşman gelir.`, 'critical', c.x, c.y); this.chronicle(`${this.free.closed + 1}. yarık açıldı.`, 'dark'); return c;
  },
  /** Yarık söndü: ödül ve birkaç sakin gün. */
  riftClosed(c) {
    const q = this.free; q.closed++; q.next = this.day + AFTER.rest; this.callOff();
    const gold = AFTER.gold + AFTER.more * q.closed, gem = 1 + Math.floor(q.closed / 2); this.gain('gold', gold); this.gain('gem', gem); this.say(`Yarık kapandı: ${gold} altın ve ${gem} mücevher bulundu. ${AFTER.rest} gün rahatsınız.`, 'good', c.x, c.y);
  },
  /** Saldırı hesabında kullanılan gün: zaferden sonra zorluk yavaş artar. */
  get warDay() { return this.free ? this.free.from + (this.day - this.free.from) * AFTER.pace : this.day; },
};
