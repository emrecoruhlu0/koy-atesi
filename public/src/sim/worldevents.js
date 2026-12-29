// Canlı Dünya Olayları II: Faz I-III sistemleriyle örülü 5 çok seçenekli deterministik olay. Yöntemler World sınıfına eklenir (world.js sonu).
import { dice } from './lore.js';
import { POTION_CFG, freshPotions } from './potions.js';
import { freshArtisan } from './artisan.js';

export const WORLD_EV = {
  fromDay: 5,
  gap: 4,
  chance: 0.42,
};

export const WORLD_EVENT_KINDS = ['Comet', 'SeaEngineer', 'WinterRefugees', 'DeepTremor', 'AlchemistPeddler'];

export const freshWorldEv = () => ({ lastDay: 0, seen: [] });

export const WorldEvents = {
  worldEventOpen(kind) {
    if (kind === 'WinterRefugees') return this.season?.id === 'winter';
    if (kind === 'DeepTremor') return this.buildings.some((b) => b.built && (b.type === 'mine' || b.type === 'openpit' || b.type === 'shaft'));
    return true;
  },

  triggerWorldEvent(kind) {
    const pos = this.placeOf();
    const we = (this.worldEv ??= freshWorldEv());
    we.lastDay = this.day;
    if (!we.seen.includes(kind)) we.seen.push(kind);

    if (kind === 'Comet') {
      return this.askPlayer({
        kind: 'Comet',
        title: 'Gökte kuyrukluyıldız parladı',
        text: 'Gece göğünü yaran parlak bir kuyrukluyıldız köyün üstünden geçti. Bilgeler, rahipler ve halk farklı bir işaret görüyor.',
        x: pos[0], y: pos[1],
        opts: [
          { label: 'Bilgelerle gözle', note: 'Araştırma +35 ilerler, yadigâr keşfi ve +4 moral' },
          { label: 'Işığını manaya çek', note: '+45 mana ve +2 Gölge Özü' },
          { label: 'Köyde şenlik yak', note: '+12 moral' },
        ],
      });
    }
    if (kind === 'SeaEngineer') {
      return this.askPlayer({
        kind: 'SeaEngineer',
        title: 'Uzak kıyıdan cam ve makine ustası geldi',
        text: 'Deniz aşırı bir mühendis sandığında nadir bir Kristal Lens ve dövme demir getirmiş. İstersen sadece çizimlerini inceleyebilirsin.',
        x: pos[0], y: pos[1],
        opts: [
          { label: 'Lens ve demir al (40 altın)', cost: { gold: 40 }, note: '+1 Kristal Lens, +10 demir ve +4 moral' },
          { label: 'Çizimlerini incele', note: 'Araştırma +20 ilerler ve +15 taş' },
        ],
      });
    }
    if (kind === 'WinterRefugees') {
      return this.askPlayer({
        kind: 'WinterRefugees',
        title: 'Kardan kaçan iki zanaatkâr kapıya dayandı',
        text: 'Fırtınadan kaçan iki yetişkin zanaatkâr sığınak arıyor. Yer açarsan köye katılırlar; azık verirsen yollarına devam ederler.',
        x: pos[0], y: pos[1],
        opts: [
          { label: 'Köye kabul et', note: '+2 usta zanaatkâr köylü, +8 merhamet ve +3 moral' },
          { label: 'Yol azığı ver (20 tahıl)', cost: { food: 20 }, note: '+22 altın, +6 merhamet ve komşu dostluğu +6' },
          { label: 'Geri çevir', note: '-5 merhamet, -2 moral' },
        ],
      });
    }
    if (kind === 'DeepTremor') {
      return this.askPlayer({
        kind: 'DeepTremor',
        title: 'Yeraltından derin bir sarsıntı duyuldu',
        text: 'Maden galerilerinde kaya tabakaları oynadı. Hemen direk çakılırsa açılan zengin damar kurtarılabilir.',
        x: pos[0], y: pos[1],
        opts: [
          { label: 'Destek direği çak (25 odun)', cost: { wood: 25 }, note: '+1 mücevher, +20 cevher ve +15 kömür' },
          { label: 'Yüzey döküntüsünü topla', note: '+25 taş ve +8 cevher' },
        ],
      });
    }
    if (kind === 'AlchemistPeddler') {
      return this.askPlayer({
        kind: 'AlchemistPeddler',
        title: 'Gezgin bir simyacı tezgâhını açtı',
        text: 'Pelerinli bir simyacı şişelenmiş savaş iksirleri, Gölge Özü ve dağ otları takas etmek istiyor.',
        x: pos[0], y: pos[1],
        opts: [
          { label: 'Savaş iksirleri al (35 altın)', cost: { gold: 35 }, note: '+1 Cesaret ve +1 Taş Derisi iksiri, +2 Gölge Özü' },
          { label: 'Şifalı ot al (20 altın)', cost: { gold: 20 }, note: '+18 ot ve +10 bal' },
          { label: 'Yolun açık olsun', note: '+2 moral' },
        ],
      });
    }
    return null;
  },

  worldEventsDawn() {
    if (this.over || this.day < WORLD_EV.fromDay) return;
    const we = (this.worldEv ??= freshWorldEv());
    if (this.day - (we.lastDay ?? 0) < WORLD_EV.gap) return;
    if (this.asks.some((a) => WORLD_EVENT_KINDS.includes(a.kind))) return;
    if (dice(this.seed, this.day * 79, 987) >= WORLD_EV.chance) return;
    const pool = WORLD_EVENT_KINDS.filter((k) => this.worldEventOpen(k));
    if (!pool.length) return;
    const fresh = pool.filter((k) => !we.seen.includes(k));
    const list = fresh.length ? fresh : pool;
    const pick = list[Math.floor(dice(this.seed, this.day * 113 + list.length, 988) * list.length)];
    this.triggerWorldEvent(pick);
  },

  onComet(d, i) {
    if (i < 0) return;
    if (i === 0) {
      if (this.tech?.active) this.tech.progress += 35;
      this.findArtifact?.('gökyüzü haritasından');
      this.mood(4);
      this.say('Bilgeler kuyrukluyıldızı kayda geçirdi: araştırma hızlandı!', 'good', ...this.placeOf('library'));
    } else if (i === 1) {
      this.gain('mana', 45);
      this.gainEssence?.(2);
      this.say('Rahipler kuyrukluyıldız ışığını süzdü: +45 mana ve +2 Gölge Özü!', 'good', ...this.placeOf('shrine'));
    } else {
      this.mood(12);
      this.say('Köy meydanında kuyrukluyıldız şenliği yakıldı: +12 moral!', 'good', ...this.placeOf());
    }
  },

  onSeaEngineer(d, i) {
    if (i < 0) return;
    if (i === 0) {
      const a = (this.artisan ??= freshArtisan());
      a.lenses = (a.lenses ?? 0) + 1;
      this.gain('iron', 10);
      this.mood(4);
      this.say('Uzak kıyı mühendisinden 1 Kristal Lens ve 10 demir alındı!', 'good', ...this.placeOf());
    } else {
      if (this.tech?.active) this.tech.progress += 20;
      this.gain('stone', 15);
      this.say('Mühendisin çizimleri incelendi: +15 taş ve araştırma ilerlemesi.', 'info', ...this.placeOf('library'));
    }
  },

  onWinterRefugees(d, i) {
    if (i < 0) return;
    if (i === 0) {
      for (let k = 0; k < 2; k++) {
        const v = this.addVillager();
        this.train(v, k === 0 ? 'craft' : 'build', 65);
      }
      this.shiftKarma?.(8);
      this.mood(3);
      this.say('İki usta zanaatkâr köye kabul edildi! (+8 merhamet)', 'good', ...this.placeOf());
    } else if (i === 1) {
      this.res.gold = (this.res.gold ?? 0) + 22;
      this.shiftKarma?.(6);
      for (const a of this.allies ?? []) a.bond = Math.min(100, (a.bond ?? 0) + 6);
      this.say('Yolculara azık verildi: +22 altın ve komşularla dostluk arttı.', 'good', ...this.placeOf());
    } else {
      this.shiftKarma?.(-5);
      this.mood(-2);
      this.say('Mülteciler karda yoluna devam etti. (-5 merhamet)', 'warning', ...this.placeOf());
    }
  },

  onDeepTremor(d, i) {
    if (i < 0) return;
    if (i === 0) {
      this.gain('gem', 1);
      this.gain('ore', 20);
      this.gain('coal', 15);
      this.say('Galeri desteklendi: +1 mücevher, +20 cevher ve +15 kömür çıkarıldı!', 'good', ...this.placeOf('mine'));
    } else {
      this.gain('stone', 25);
      this.gain('ore', 8);
      this.say('Sarsıntı döküntüsünden +25 taş ve +8 cevher toplandı.', 'info', ...this.placeOf('mine'));
    }
  },

  onAlchemistPeddler(d, i) {
    if (i < 0) return;
    if (i === 0) {
      const st = (this.potions ??= freshPotions());
      st.stock ??= { valor: 0, stonehide: 0, elixirbloom: 0 };
      st.stock.valor = Math.min(POTION_CFG.maxStock, (st.stock.valor ?? 0) + 1);
      st.stock.stonehide = Math.min(POTION_CFG.maxStock, (st.stock.stonehide ?? 0) + 1);
      this.gainEssence?.(2);
      this.say('Simyacıdan Cesaret ve Taş Derisi iksiri ile +2 Gölge Özü alındı!', 'good', ...this.placeOf());
    } else if (i === 1) {
      this.gain('herb', 18);
      this.gain('honey', 10);
      this.say('Simyacıdan +18 şifalı ot ve +10 bal alındı.', 'good', ...this.placeOf());
    } else {
      this.mood(2);
      this.say('Gezgin simyacı selam verip ayrıldı.', 'info', ...this.placeOf());
    }
  },
};
