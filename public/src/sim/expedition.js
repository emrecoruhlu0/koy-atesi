// Sınır Ötesi Keşif Heyetleri: Müze, Bilge Evi veya Sınır Ocağından 3 günlük harita dışı seferler. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const EXPEDITION_CFG = {
  days: 3,
  cost: { food: 25, gold: 30 },
};

export const EXPEDITIONS = {
  ruins: {
    name: 'Eski Harabe Vadisi',
    text: '3 günde taş, demir, mana, yadigâr ve kayıp bilgi şansı getirir.',
  },
  peak: {
    name: 'Buzul Zirvesi',
    text: '3 günde mücevher, cevher, şifalı ot ve bekçilere savaş deneyimi getirir.',
  },
  marsh: {
    name: 'Zümrüt Bataklığı',
    text: '3 günde bol şifalı ot, tuz, bal ve mana getirir.',
  },
};

export const freshExpedition = () => ({ active: null, completed: 0 });

export const Expedition = {
  /** Sınır ötesi keşif başlatılabilir mi? */
  canLaunchExpedition(region) {
    if (!EXPEDITIONS[region]) return no('Geçersiz keşif bölgesi');
    if (!this.has('museum') && !this.has('library') && !this.has('outpost')) return no('Müze, Bilge Evi veya Sınır Ocağı gerekli');
    this.expedition ??= freshExpedition();
    if (this.expedition.active) return no('Yolda zaten bir keşif heyeti var');
    if ((this.res.food ?? 0) < EXPEDITION_CFG.cost.food || (this.res.gold ?? 0) < EXPEDITION_CFG.cost.gold) return no('Tahıl veya altın yetersiz');
    return { ok: true };
  },

  /** 3 günlük deterministik sınır ötesi keşif heyeti yollar. */
  launchExpedition(region) {
    const c = this.canLaunchExpedition(region);
    if (!c.ok) return c;
    this.res.food -= EXPEDITION_CFG.cost.food;
    this.res.gold -= EXPEDITION_CFG.cost.gold;
    this.expedition.active = { region, startDay: this.day, returnDay: this.day + EXPEDITION_CFG.days };
    const [x, y] = this.placeOf('outpost', 'museum', 'library');
    this.emit({ type: 'spark', x, y });
    this.say(`Sınır ötesi keşif heyeti ${EXPEDITIONS[region].name} yönüne yola çıktı (${EXPEDITION_CFG.days} gün).`, 'good', x, y);
    return { ok: true };
  },

  /** Sabah: süresi dolan keşif heyetinin ganimetini teslim alır. */
  expeditionDawn() {
    this.expedition ??= freshExpedition();
    const act = this.expedition.active;
    if (!act || this.day < act.returnDay) return;
    const region = act.region;
    const r = dice(this.seed, this.day * 73 + (this.expedition.completed ?? 0) * 19, 863);
    let summary = '';
    if (region === 'ruins') {
      this.gain('stone', 45);
      this.gain('iron', 14);
      this.gain('mana', 25);
      const art = this.findArtifact?.(null);
      if (r < 0.45) this.findLost?.('Sınır ötesi harabe kazısında', N / 2, N / 2);
      summary = art ? `45 taş, 14 demir, 25 mana ve ${art.name}` : '45 taş, 14 demir ve 25 mana';
    } else if (region === 'peak') {
      this.gain('gem', 3);
      this.gain('ore', 20);
      this.gain('herb', 12);
      const trainees = this.villagers.filter((v) => v.guard);
      const list = trainees.length ? trainees : this.adults.slice(0, 4);
      for (const v of list) this.train(v, 'guard', 35);
      summary = '3 mücevher, 20 cevher, 12 şifalı ot ve bekçi eğitimi';
    } else {
      this.gain('herb', 22);
      this.gain('salt', 16);
      this.gain('honey', 12);
      this.gain('mana', 25);
      summary = '22 şifalı ot, 16 tuz, 12 bal ve 25 mana';
    }
    this.expedition.active = null;
    this.expedition.completed = (this.expedition.completed ?? 0) + 1;
    this.mood(3);
    const [x, y] = this.placeOf('outpost', 'museum', 'library');
    this.emit({ type: 'treasure', x, y });
    this.say(`Keşif heyeti ${EXPEDITIONS[region].name} dönüşünü tamamladı: ${summary}.`, 'good', x, y);
  },

  expeditionLines(b) {
    if (!b?.built || (b.type !== 'museum' && b.type !== 'library' && b.type !== 'outpost')) return [];
    this.expedition ??= freshExpedition();
    const act = this.expedition.active;
    if (act && EXPEDITIONS[act.region]) {
      return [`Sınır ötesi keşif: ${EXPEDITIONS[act.region].name} (${Math.max(1, act.returnDay - this.day)} gün kaldı).`];
    }
    return this.expedition.completed ? [`Tamamlanan sınır ötesi keşif: ${this.expedition.completed}.`] : [];
  },
};
