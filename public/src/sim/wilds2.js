// Dalga 18: Kış/sonbahar Boz Kurt sürüleri, ilkbahar Ak Geyik olayı ve Ahır At Yarışı Şöleni. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS, FOREST, ANIMALS } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const WILDS2 = {
  raceEvery: 6,
  raceFood: 12,
  raceGold: 18,
  raceMood: 8,
  champSpeed: 1.15,
  wolfHp: 45,
  wolfSpeed: 2.3,
  wolfMeat: 10,
  wolfGold: 10,
  stagDays: 4,
  stagBoost: 1.2,
};

export const Wilds2 = {
  // ---------- At Yarışı Şöleni ----------
  canHorseRace() {
    if (this.over || this.phase !== 'day') return no('Yarış gündüz yapılır');
    const pool = this.horses.filter((h) => this.canRide(h));
    if (pool.length < 2) return no('En az 2 yetişkin, tok at gerekli');
    const wait = (this.raceDay || 0) + WILDS2.raceEvery - this.day;
    if (this.raceDay && wait > 0) return no(`Sonraki yarışa ${wait} gün var`);
    if (this.res.food < WILDS2.raceFood) return no(`${WILDS2.raceFood} tahıl gerekli`);
    return { ok: true, pool };
  },
  runHorseRace() {
    const c = this.canHorseRace();
    if (!c.ok) return c;
    this.res.food -= WILDS2.raceFood;
    this.raceDay = this.day;
    let best = c.pool[0], bestScore = -Infinity;
    for (const h of c.pool) {
      const rider = this.person(h.rider);
      const raw = this.horseGenes?.(h)?.swift;
      const speedGene = Array.isArray(raw) ? (raw[0] + raw[1]) / 2 : Number(raw) || 0;
      const skill = rider ? (rider.guard ? this.rank(rider, 'guard') : this.rank(rider, 'herd')) : 0;
      const score = 10 + speedGene * 3 + skill * 1.5 + (h.champ ?? 0) * 0.8 + dice(this.seed, this.day * 19 + h.id, 993) * 6;
      if (score > bestScore) { bestScore = score; best = h; }
    }
    best.champ = (best.champ ?? 0) + 1;
    this.gain('gold', WILDS2.raceGold);
    this.mood(WILDS2.raceMood);
    const rider = this.person(best.rider);
    if (rider) { this.train(rider, rider.guard ? 'guard' : 'herd', 12); this.remember(rider, `${best.name} ile köy at yarışını kazandı`); }
    this.chronicle(`Köy at yarışını ${best.name} kazandı!`, 'mood');
    this.say(`Köy at yarışını ${best.name} kazandı! (+${WILDS2.raceGold} altın, +${WILDS2.raceMood} moral, şampiyon hızı kalıcı arttı).`, 'good', best.x, best.y);
    this.emit({ type: 'horse', x: best.x, y: best.y });
    this.emit({ type: 'fest', x: this.center.x + 1, y: this.center.y + 1 });
    return { ok: true, winner: best };
  },
  /** Şampiyon nişanlı ata binen köylü %15 daha hızlı gider. */
  horseChampFx(v) {
    if (!v?.mount) return 1;
    const h = this.horses.find((q) => q.id === v.mount);
    return h?.champ ? WILDS2.champSpeed : 1;
  },

  // ---------- Boz Kurt Sürüleri ----------
  spawnWolves(count = 1) {
    const out = [];
    for (let k = 0; k < count; k++) {
      if ((this.wolves?.length ?? 0) >= 2) break;
      const spot = this.wildSpot();
      if (!spot) break;
      const w = { id: this.nextId++, x: spot.x, y: spot.y, hp: WILDS2.wolfHp, maxHp: WILDS2.wolfHp, face: 1, flee: false };
      this.wolves.push(w);
      out.push(w);
    }
    if (out.length) this.say(`Orman kıyısında ${out.length} boz kurt belirdi! Çoban köpekleri ve bekçiler ağılları korur.`, 'warning', out[0].x, out[0].y);
    return out;
  },
  updateWolves(dt) {
    if (!this.wolves?.length) return;
    const pens = this.buildings.filter((b) => b.type === 'pen' && b.built && (b.herd ?? 0) > 1);
    for (const w of this.wolves) {
      if (w.hp <= 0) continue;
      // Yakındaki köpekler (özellikle Kangal) ve bekçiler kurtları kovalar ve yaralar
      for (const d of this.dogs) {
        if (d.rest || d.hungry) continue;
        const dist = Math.hypot(d.x - w.x, d.y - w.y);
        if (dist < 5.5) {
          this.stepToward(d, w.x, w.y, 2.8 * dt);
          if (dist < 1.6) { w.hp -= (this.isBreed(d, 'kangal') ? 28 : 16) * dt; w.flee = true; }
        }
      }
      for (const v of this.villagers) {
        if (!v.guard || v.inside || v.rest || v.away) continue;
        const dist = Math.hypot(v.x - w.x, v.y - w.y);
        if (dist < 3.5) { w.hp -= 18 * dt; w.flee = true; }
      }
      if (w.hp <= 0) {
        this.gain('meat', WILDS2.wolfMeat);
        this.gain('gold', WILDS2.wolfGold);
        this.say(`Boz kurt sürüldü! (+${WILDS2.wolfMeat} et, +${WILDS2.wolfGold} altın kürk).`, 'good', w.x, w.y);
        this.emit({ type: 'bark', x: w.x, y: w.y });
        continue;
      }
      if (w.flee) {
        const edgeX = w.x < N / 2 ? 1.5 : N - 2.5, edgeY = w.y < N / 2 ? 1.5 : N - 2.5;
        this.stepToward(w, edgeX, edgeY, WILDS2.wolfSpeed * 1.25 * dt);
        if (w.x <= 2.5 || w.y <= 2.5 || w.x >= N - 3.5 || w.y >= N - 3.5) w.hp = 0;
        continue;
      }
      const target = pens.length ? this.nearest(w, pens) : null;
      if (!target) { w.flee = true; continue; }
      const tx = target.x + target.w / 2, ty = target.y + target.h / 2;
      if (Math.hypot(tx - w.x, ty - w.y) <= 1.6) {
        const flock = this.flockOf(target);
        if (flock.length > 1) {
          const free = flock.filter((a) => !a.keep && !target.mate?.includes(a.id));
          const victim = free.length ? free[free.length - 1] : flock[flock.length - 1];
          target.flock = flock.filter((a) => a !== victim);
          target.herd = target.flock.length;
          if (target.mate?.includes(victim.id)) target.mate = null;
        } else {
          target.herd = Math.max(1, (target.herd ?? 1) - 1);
        }
        w.flee = true;
        this.say(`Boz kurt korumasız ağıldan bir ${ANIMALS[target.animal]?.name.toLocaleLowerCase('tr') ?? 'hayvan'} kaptı!`, 'warning', tx, ty);
        this.emit({ type: 'bark', x: tx, y: ty });
      } else {
        this.stepToward(w, tx, ty, WILDS2.wolfSpeed * dt);
      }
    }
    this.wolves = this.wolves.filter((w) => w.hp > 0);
  },

  // ---------- Efsanevi Ak Geyik ----------
  stagWoodFx() { return (this.stagBless ?? 0) >= this.day ? WILDS2.stagBoost : 1; },
  onWhiteStag(d, i) {
    if (i < 0) return;
    if (i === 0) {
      this.stagBless = this.day + WILDS2.stagDays;
      this.mood(10);
      this.gain('mana', 25);
      this.swayKarma(10);
      this.chronicle('Ormanda görülen Ak Geyik koruma altına alındı; toprak bereketlendi.', 'herb');
      this.say(`Ak Geyik güvenle ormana döndü: +10 moral, +25 mana ve ${WILDS2.stagDays} gün orman bereketi!`, 'good', ...this.placeOf());
    } else {
      this.gain('meat', 40);
      this.gain('gold', 25);
      this.swayKarma(-10);
      this.chronicle('Efsanevi Ak Geyik avlandı.', 'mood');
      this.say('Ak Geyik avlandı: +40 et ve +25 altın elde edildi.', 'warning', ...this.placeOf());
    }
  },
  wilds2Dawn() {
    if (this.over || this.day < 5) return;
    // Sonbahar ve kış sabahlarında ağıl varsa boz kurtlar gelebilir
    if ((this.season.id === 'autumn' || this.season.id === 'winter') && this.pens?.length && !(this.wolves?.length) && dice(this.seed, this.day * 37, 991) < 0.35) {
      this.spawnWolves(this.season.id === 'winter' ? 2 : 1);
    }
    // İlkbaharda nadir Ak Geyik olayı
    if (this.season.id === 'spring' && (this.stagBless ?? 0) < this.day && !this.asks.some((a) => a.kind === 'WhiteStag') && dice(this.seed, this.day * 53, 992) < 0.32) {
      this.askPlayer({
        kind: 'WhiteStag',
        title: 'Ormanda Ak Geyik görüldü',
        text: 'Sabah sisinin içinde kar gibi ak bir geyik belirdi. Avcılar yaylarını gerdi, yaşlılar ise onun ormanın uğuru olduğunu söylüyor.',
        data: {},
        x: this.center?.x, y: this.center?.y,
        opts: [
          { label: 'Koruma altına al', note: `+10 moral, +25 mana, +10 merhamet ve ${WILDS2.stagDays} gün orman bereketi` },
          { label: 'Avla', note: '+40 et, +25 altın, -10 merhamet' },
        ],
      });
    }
  },
  wilds2Lines(b) {
    if (!b?.built || b.type !== 'stable') return [];
    const champs = this.horsesOf(b).filter((h) => h.champ);
    return champs.length ? [`Şampiyon atlar: ${champs.map((h) => h.name).join(', ')} (+%15 hız).`] : [];
  },
};
