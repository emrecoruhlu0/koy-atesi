// Dalga 12 & 14: Yeni geç dönem düşman arketipleri (Kanatlı Gölge, Lağımcı, Sancaktar), Perde II Karanlık Hisar ve Eski Köyden Mektuplar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, TIME, SCOUT, GRASS } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const CITADEL = {
  hp: 1400,
  shields: 3,
  shieldMult: 0.35,
  party: 4,
  raidDps: 24,
  rewardGold: 200,
  rewardMana: 100,
  rewardGem: 4,
  rewardMood: 15,
  heraldReach: 3.8,
  heraldBoost: 1.2,
  sapperWall: 2.2,
  sapperBlast: 22,
  wingHighBonus: 1.5,
  letterEvery: 4,
};

export const Citadel = {
  // ---------- yeni düşman mekanikleri ----------
  /** Yakında canlı bir Karanlık Sancaktar varsa düşman hız ve hasar kazanır. */
  heraldAura(e) {
    if (e.type === 'herald' || e.home) return 1;
    return this.enemies.some((o) => o !== e && o.type === 'herald' && o.hp > 0 && !(o.silenced > this.now) && Math.hypot(o.x - e.x, o.y - e.y) <= CITADEL.heraldReach) ? CITADEL.heraldBoost : 1;
  },
  /** Tepedeki kuleler ve Balon Direği Kanatlı Gölge'ye %50 ağır vurur. */
  foeHitScale(b, e) {
    if (e.type === 'wing' && (b.type === 'balloon' || this.highGround(b.type, b.x, b.y) > 0)) return CITADEL.wingHighBonus;
    return 1;
  },
  /** Kanatlı Gölge duvar, hendek ve nehri aşarak doğrudan en yakın kuleye ya da ateşe uçar. */
  wingMove(e, speed, dt) {
    const goal = this.nearest(e, this.buildings.filter((b) => b.built && (b.type === 'center' || this.isTower(b.type) || b.type === 'light'))) ?? this.center;
    if (!goal) return true;
    const gx = goal.x + goal.w / 2, gy = goal.y + goal.h / 2;
    if (rectDist(Math.floor(e.x), Math.floor(e.y), goal) <= 1.2) {
      e.attacking = true;
      e.face = gx < e.x ? -1 : 1;
      this.hurtBuilding(goal, 8 * this.heraldAura(e) * dt);
      return true;
    }
    this.stepToward(e, gx, gy, speed * dt);
    return true;
  },
  /** Lağımcı yıkılırken bitişik duvar, sur ve kapıları patlatır. */
  sapperBoom(e) {
    if (e.type !== 'sapper') return;
    let hit = false;
    for (const b of [...this.buildings]) if (b.built && this.isBarrier(b.type) && rectDist(Math.floor(e.x), Math.floor(e.y), b) <= 2.1) {
      this.hurtBuilding(b, CITADEL.sapperBlast);
      hit = true;
    }
    if (hit) this.emit({ type: 'blast', x: e.x, y: e.y, radius: 2.2 });
  },

  // ---------- Perde II: Karanlık Hisar ----------
  awakenCitadel() {
    if (this.citadelBoss?.hp > 0) return this.citadelBoss;
    const spot = this.riftSpot?.() ?? (() => {
      const i = this.nearestOpen(Math.max(4, this.center.x - 16), Math.max(4, this.center.y - 16));
      return i >= 0 ? { x: i % N, y: (i / N) | 0 } : { x: 6, y: 6 };
    })();
    this.citadelBoss = { id: this.nextId++, x: spot.x, y: spot.y, hp: CITADEL.hp, maxHp: CITADEL.hp, shields: CITADEL.shields, maxShields: CITADEL.shields, day: this.day };
    this.eachTile(spot.x, spot.y, 4, (i) => { if (!this.bmap[i] && this.terrain[i] === GRASS && !this.lit[i]) this.corrupt[i] = 1; });
    this.reveal(spot.x, spot.y, 6);
    this.say(`Perde II başladı: köyün ${this.direction(spot)} yönünde kalkanlı Karanlık Hisar yükseldi!`, 'critical', spot.x, spot.y);
    this.chronicle('Perde II: Karanlık Hisar ufukta yükseldi.', 'dark');
    this.emit({ type: 'warden', x: spot.x + 0.5, y: spot.y + 0.5 });
    return this.citadelBoss;
  },
  citadelAt(x, y) {
    const cb = this.citadelBoss;
    return cb && cb.hp > 0 && Math.hypot(cb.x + 0.5 - x, cb.y + 0.5 - y) < 1.6 ? cb : null;
  },
  citadelParty() {
    const cb = this.citadelBoss;
    return cb ? this.villagers.filter((v) => v.job?.citadel === cb.id) : [];
  },
  canRaidCitadel() {
    const cb = this.citadelBoss;
    if (!cb || cb.hp <= 0) return no('Hisar yok');
    if (this.over || this.phase !== 'day') return no('Kuşatma gündüz başlatılır');
    if (this.citadelParty().length) return no('Kuşatma birliği zaten yolda');
    if (this.phaseLeft < TIME.day - SCOUT.lastCall) return no('Akşam yakın, yarın sabah yolla');
    if (this.adults.length < CITADEL.party + SCOUT.stay) return no(`En az ${CITADEL.party + SCOUT.stay} köylü gerekli`);
    if (this.candidates().length < CITADEL.party) return no('Sağlıklı köylü yetersiz');
    return { ok: true };
  },
  raidCitadel() {
    const c = this.canRaidCitadel();
    if (!c.ok) return c;
    for (const v of this.candidates().slice(0, CITADEL.party)) {
      this.dropJob(v); v.wait = 0;
      v.job = { kind: 'scout', citadel: this.citadelBoss.id, t: 0 };
    }
    return c;
  },
  updateCitadelRaid(v, dt) {
    const cb = this.citadelBoss;
    if (!cb || cb.hp <= 0 || cb.id !== v.job.citadel || v.hp < this.maxHp(v) * SCOUT.flee) return this.dropJob(v);
    if (this.fight(v, { x: cb.x + 0.5, y: cb.y + 0.5 }, 6, dt)) return;
    const r = this.goTo(v, { x: cb.x, y: cb.y, w: 1, h: 1 }, dt);
    if (r === 'blocked') return this.dropJob(v);
    if (r !== 'there') return;
    v.working = true;
    v.swing = (v.swing ?? 0) + dt;
    if (v.swing > 0.6) { v.swing = 0; this.emit({ type: 'clash', x: cb.x + 0.5, y: cb.y + 0.5 }); }
    this.hurtCitadel(CITADEL.raidDps * this.heroAura(v) * dt, v);
  },
  hurtCitadel(dmg, by = null, crackShield = false) {
    const cb = this.citadelBoss;
    if (!cb || cb.hp <= 0) return;
    if (crackShield && cb.shields > 0) {
      cb.shields--;
      this.say(`Karanlık Hisar'ın bir kalkanı arındırmayla kırıldı! Kalan kalkan: ${cb.shields}.`, 'good', cb.x, cb.y);
      this.emit({ type: 'cleanse', x: cb.x + 0.5, y: cb.y + 0.5 });
    }
    const mult = cb.shields > 0 ? CITADEL.shieldMult : 1;
    const prev = cb.hp;
    cb.hp -= dmg * mult;
    const step = (cb.maxHp || CITADEL.hp) / ((cb.maxShields || CITADEL.shields) + 1);
    if (cb.shields > 0 && Math.ceil(prev / step) > Math.ceil(Math.max(0, cb.hp) / step)) {
      cb.shields = Math.max(0, cb.shields - 1);
      this.say(`Karanlık Hisar'ın bir kalkanı parçalandı! Kalan kalkan: ${cb.shields}.`, 'good', cb.x, cb.y);
      this.emit({ type: 'blast', x: cb.x + 0.5, y: cb.y + 0.5, radius: 2.5 });
    }
    if (cb.hp <= 0) this.fellCitadel(by);
  },
  fellCitadel(by = null) {
    const cb = this.citadelBoss;
    if (!cb) return;
    const { x, y } = cb;
    const party = this.citadelParty();
    for (const v of party) {
      this.train(v, 'guard', 35);
      this.remember(v, 'Karanlık Hisar kuşatmasında dövüştü');
      this.dropJob(v);
    }
    this.citadelBoss = null;
    this.eachTile(x, y, 7, (i) => { this.corrupt[i] = 0; this.taint[i] = 0; });
    this.rootsCut = Math.max(this.rootsCut ?? 0, 3);
    this.gain('gold', CITADEL.rewardGold);
    this.gain('mana', CITADEL.rewardMana);
    this.gain('gem', CITADEL.rewardGem);
    this.mood(CITADEL.rewardMood);
    const champ = by ?? party[0];
    if (champ) this.crownHero?.(champ, 'warden');
    this.chronicle('Perde II tamamlandı: Karanlık Hisar yerle bir edildi!', 'light');
    this.say(`Karanlık Hisar yıkıldı! (+${CITADEL.rewardGold} altın, +${CITADEL.rewardMana} mana, +${CITADEL.rewardGem} mücevher). Toprak artık sonsuza dek huzur buldu.`, 'good', x, y);
    this.emit({ type: 'citadel', x: x + 0.5, y: y + 0.5 });
    this.emit({ type: 'coredeath', x: x + 0.5, y: y + 0.5 });
    this.emit({ type: 'treasure', x: x + 0.5, y: y + 0.5 });
  },
  citadelDawn() {
    if (this.over || !this.free || this.rootless || this.citadelBoss) return;
    if ((this.free.closed ?? 0) >= 1 && !this.rift) this.awakenCitadel();
  },
  citadelLines(cb) {
    return [
      cb.shields > 0 ? `Aktif kalkan: ${cb.shields}/${cb.maxShields} (kalkan varken hasar %65 azalır; Arındır büyüsü kalkan kırar).` : 'Kalkanları kırıldı, tam hasar alıyor!',
      'Gündüz 4 kişilik kuşatma birliği, kule ateşi ya da büyülerle yıkılabilir.',
      `Ödül: ${CITADEL.rewardGold} altın, ${CITADEL.rewardMana} mana, ${CITADEL.rewardGem} mücevher ve ebedi barış.`,
    ];
  },

  // ---------- Göç sonrası eski köyden mektuplar ----------
  legacyDawn() {
    if (this.over || !(this.journey > 0) || this.day < 3 || this.day % CITADEL.letterEvery !== 3 || (this.letters ?? 0) >= this.day) return;
    this.letters = this.day;
    const askAid = dice(this.seed, this.day * 71, 981) < 0.5;
    this.askPlayer({
      kind: 'OldLetter',
      title: 'Eski köyden mektup geldi',
      text: askAid
        ? 'Eski köydeki akrabalarınızdan haber var: kış onarımı için 20 odun istiyorlar, karşılığında altın ve hatıra yollayacaklar.'
        : 'Eski köydeki dostlarınız yolculuğunuzu duyup selamla birlikte erzak ve mana sandığı gönderdi!',
      data: { askAid },
      x: this.center?.x, y: this.center?.y,
      opts: askAid
        ? [{ label: '20 odun yolla', cost: { wood: 20 }, note: '+25 altın, +8 moral ve eski köyle bağ güçlenir' }, { label: 'Selamla yetin', note: '+3 moral' }]
        : [{ label: 'Sandığı aç', note: '+30 tahıl, +15 mana ve +4 moral' }],
    });
  },
  onOldLetter(d, i) {
    if (i < 0) return;
    const vet = this.villagers.find((v) => (v.born ?? 1) <= 0 || (v.mem ?? []).some((m) => /göçtü|migrated/i.test(m.text))) ?? this.adults[0];
    if (d.askAid && i === 0) {
      this.gain('gold', 25);
      this.mood(8);
      if (vet) this.remember(vet, 'Eski köyüne yardım yolladı');
      this.say('Eski köye yardım ulaştı: akrabalarınız 25 altın ve bol dua gönderdi.', 'good', ...this.placeOf());
    } else if (d.askAid) {
      this.mood(3);
      this.say('Eski köye selam yollandı.', 'info', ...this.placeOf());
    } else {
      this.gain('food', 30);
      this.gain('mana', 15);
      this.mood(4);
      if (vet) this.remember(vet, 'Eski köyden mektup aldı');
      this.say('Eski köyün armağan sandığı açıldı: +30 tahıl, +15 mana!', 'good', ...this.placeOf());
    }
  },
};
