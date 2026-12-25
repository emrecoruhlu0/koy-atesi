// Büyük gece ve nimetler. Yöntemler World sınıfına eklenir (world.js sonu).
// boons: alınan nimetler, boonDue: seçilmeyi bekleyen sayı, offer: sunulan üç kart.
import { BOONS, GREAT } from './data.js';

export const Boons = {
  /** Mevsimin son gecesi büyük gecedir. */
  isGreat() { return this.seasonLeft === 1; },
  /** Saldırının büyük gece ve ertesi günkü çarpanı. */
  greatPower() { return this.isGreat() ? GREAT.power : this.seasonLeft === GREAT.days && this.day > 1 ? GREAT.calm : 1; },
  /** Nimet alındıysa değeri, yoksa etkisiz sayıyı verir. */
  boon(id, none = 1) { return this.boons.includes(id) ? BOONS[id].fx : none; },
  /** Bekleyen nimet varsa üç kart açar. Aynı nimet iki kez gelmez. */
  offerBoons() {
    if (this.offer || !this.boonDue) return;
    const pool = Object.keys(BOONS).filter((id) => !this.boons.includes(id) && (!BOONS[id].when || BOONS[id].when(this)));
    this.offer = [];
    while (pool.length && this.offer.length < GREAT.offer) this.offer.push(pool.splice(Math.floor(this.prand() * pool.length), 1)[0]);
    if (!this.offer.length) { this.offer = null; this.boonDue = 0; }
  },
  chooseBoon(id) {
    if (!this.offer?.includes(id)) return { ok: false, reason: 'Bu nimet sunulmadı' };
    this.boons.push(id); this.boonDue--; this.offer = null;
    this.refreshLight();
    this.chronicle(`${this.day}. günde köy bir nimet kazandı: ${BOONS[id].name}.`, BOONS[id].icon);
    this.emit({ type: 'age', x: this.center.x + 1.5, y: this.center.y + 1.5 });
    this.offerBoons();
    return { ok: true };
  },
  /** Sabah: büyük geceden sağ çıkan köy nimet kazanır (gün ilerlemeden önce çağrılır). */
  greatDawn() {
    if (!this.isGreat()) return;
    this.boonDue++; this.mood(GREAT.mood);
    this.say('Büyük geceyi atlattınız! Köy bir nimet seçebilir. Bu gece sakin geçecek.', 'good', ...this.placeOf());
  },
  /** Nimetlerin sabah getirdikleri. */
  boonDawn() {
    if (this.boon('spring', 0)) this.gain('mana', BOONS.spring.fx);
    if (this.boon('song', 0)) this.mood(BOONS.song.fx);
    if (this.boon('balm', 0)) for (const v of this.villagers) v.hp = Math.max(v.hp, this.maxHp(v) * BOONS.balm.fx);
    if (this.boon('mortar', 0)) for (const b of this.buildings) if (b.built) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * BOONS.mortar.fx);
    this.offerBoons();
    if (this.isGreat()) this.say('Bu gece büyük gece. Düşman kalabalık gelecek, atlatırsanız köy bir nimet seçer.', 'warning', ...this.placeOf());
    else if (this.seasonLeft === 2) this.say('Yarın gece büyük gece. Hazırlanmak için iki gününüz var.', 'warning', ...this.placeOf());
  },
};
