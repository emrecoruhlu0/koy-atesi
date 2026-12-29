// Kuşak Mirası: Boy Armaları (hanedan seçilebilir armaları) ve Yıl Sonu Büyük Turnuvası. Yöntemler World sınıfına eklenir (world.js sonu).
import { gene } from './genes.js';

const no = (reason) => ({ ok: false, reason });

export const HERITAGE = {
  tourneyFrom: 8,
  tourneyEvery: 8,
  tourneyFood: 30,
  tourneyGold: 20,
  champFx: 1.12,        // Turnuva şampiyonu kalıcı +%12 çalışma ve dövüş gücü
  charmPerTourney: 2,   // her turnuva +2 kalıcı turizm itibarı (en çok 10)
  maxTourneyCharm: 10,
};

export const CRESTS = {
  anvil: {
    name: 'Örs Arması',
    kinds: ['craft', 'build', 'stone'],
    fx: 1.12,
    text: 'Boy üyeleri zanaat, inşaat ve taş işinde +%12 hızlı çalışır.',
  },
  shield: {
    name: 'Kalkan Arması',
    kinds: ['guard'],
    fx: 1.15,
    text: 'Boy üyeleri dövüşte +%15 daha sert vurur.',
  },
  wheat: {
    name: 'Başak Arması',
    kinds: ['food', 'herd', 'wood'],
    fx: 1.15,
    text: 'Boy üyeleri tarım, hayvancılık ve ormancılıkta +%15 hızlı çalışır.',
  },
  owl: {
    name: 'Baykuş Arması',
    kinds: ['lore', 'mana', 'heal'],
    fx: 1.18,
    text: 'Boy üyeleri araştırma, mana ve şifacılıkta +%18 hızlı çalışır.',
  },
};

export const TOURNEYS = {
  archery: {
    name: 'Okçuluk ve Nişan Yarışı',
    skill: 'guard',
    gene: 'swift',
    text: 'Şampiyona +35 nöbet ustalığı, +18 altın ödül, +10 moral ve kalıcı Turnuva Nişanı.',
  },
  craft: {
    name: 'Usta Zanaat Şöleni',
    skill: 'craft',
    gene: 'wit',
    text: 'Şampiyona +35 zanaat ustalığı, +25 altın, +2 mücevher, +10 moral ve kalıcı Turnuva Nişanı.',
  },
  harvest: {
    name: 'Hasat ve Atlı Şenliği',
    skill: 'food',
    gene: 'strong',
    text: 'Şampiyona +35 tarım ustalığı, +40 tahıl, +15 bal, +12 moral ve kalıcı Turnuva Nişanı.',
  },
};

export const freshHeritage = () => ({
  crests: {},        // { [clan]: crestId }
  lastTourney: -99,
  tourneys: 0,
  lastChamp: null,
});

export const Heritage = {
  crestOf(clan) {
    return clan ? this.heritage?.crests?.[clan] ?? null : null;
  },

  setDynastyCrest(clan, crestId) {
    if (this.over) return no('Oyun bitti');
    if (!this.dynastyOf?.(clan)) return no('Bu aile henüz Boy mertebesinde değil');
    if (!CRESTS[crestId]) return no('Geçersiz arma');
    const h = (this.heritage ??= freshHeritage());
    h.crests[clan] = crestId;
    this.say(`${clan} Boyu artık "${CRESTS[crestId].name}" taşıyor.`, 'good', ...this.placeOf());
    return { ok: true, clan, crestId };
  },

  /** Boy Arması + Turnuva Nişanı iş gücü çarpanı (vigor içine bağlanır). */
  heritageWorkFx(v, kind) {
    let k = 1;
    if (v?.tourneyChamp) k *= HERITAGE.champFx;
    const cid = this.crestOf(v?.clan);
    const crest = cid && CRESTS[cid];
    if (crest && crest.kinds.includes(kind)) k *= crest.fx;
    return k;
  },

  /** Kalkan Arması + Turnuva Nişanı savaş gücü çarpanı (furyOf içine bağlanır). */
  heritageWarFx(v) {
    let k = 1;
    if (v?.tourneyChamp) k *= HERITAGE.champFx;
    if (this.crestOf(v?.clan) === 'shield') k *= CRESTS.shield.fx;
    return k;
  },

  /** Düzenlenen Büyük Turnuvaların kalıcı turizm çekiciliği (tourism.js charm içine bağlanır). */
  heritageCharm() {
    const n = this.heritage?.tourneys ?? 0;
    return Math.min(HERITAGE.maxTourneyCharm, n * HERITAGE.charmPerTourney);
  },

  canGrandTournament(kind = 'archery') {
    if (this.over) return no('Oyun bitti');
    if (!TOURNEYS[kind]) return no('Geçersiz turnuva dalı');
    if (this.phase !== 'day') return no('Turnuva yalnızca gündüz düzenlenir');
    if (this.day < HERITAGE.tourneyFrom) return no(`Büyük Turnuva ${HERITAGE.tourneyFrom}. günden sonra açılır`);
    const h = (this.heritage ??= freshHeritage());
    const left = HERITAGE.tourneyEvery - (this.day - (h.lastTourney ?? -99));
    if (left > 0) return no(`Sıradaki Büyük Turnuva ${left} gün sonra`);
    if (this.adults.length < 3) return no('En az 3 yetişkin köylü gerekli');
    if (this.res.food < HERITAGE.tourneyFood || this.res.gold < HERITAGE.tourneyGold) return no(`${HERITAGE.tourneyFood} tahıl ve ${HERITAGE.tourneyGold} altın gerekli`);
    return { ok: true };
  },

  holdGrandTournament(kind = 'archery') {
    const c = this.canGrandTournament(kind);
    if (!c.ok) return c;
    const t = TOURNEYS[kind], h = (this.heritage ??= freshHeritage());
    this.res.food -= HERITAGE.tourneyFood;
    this.res.gold -= HERITAGE.tourneyGold;
    h.lastTourney = this.day;
    h.tourneys = (h.tourneys ?? 0) + 1;

    const ranked = [...this.adults]
      .filter((v) => !v.away && !v.sick)
      .sort((a, b) => (this.rank(b, t.skill) * 3 + gene(b, t.gene) * 2 + (b.hero ? 2 : 0)) - (this.rank(a, t.skill) * 3 + gene(a, t.gene) * 2 + (a.hero ? 2 : 0)) || a.id - b.id);
    const champ = ranked[0] ?? this.adults[0];
    const runner = ranked[1] ?? null;

    champ.tourneyChamp = true;
    this.train(champ, t.skill, 35);
    this.remember(champ, `${t.name} şampiyonu oldu`);
    h.lastChamp = this.fullName(champ);

    if (kind === 'archery') { this.res.gold += 18; this.mood(10); }
    else if (kind === 'craft') { this.res.gold += 25; this.gain('gem', 2); this.mood(10); }
    else { this.gain('food', 40); this.gain('honey', 15); this.mood(12); }

    // Şampiyon ile ikinci arasında sosyal bağ kur / pekiştir (kinship.js ile entegre)
    if (runner && runner !== champ && this.addBond) {
      const existing = champ.bonds?.find((x) => x.id === runner.id)?.kind;
      if (existing === 'rival') {
        this.dropBond(champ, runner.id);
        this.addBond(champ, runner, 'comrade');
      } else if (!existing) {
        this.addBond(champ, runner, 'rival');
      }
      this.train(runner, t.skill, 15);
    }

    this.chronicle(`Büyük Turnuva (${t.name}) yapıldı: ${this.tag(champ)} şampiyon oldu!`, 'mood');
    this.say(`Büyük Turnuva: ${this.tag(champ)}, ${t.name} şampiyonu oldu! (+${kind === 'harvest' ? 12 : 10} moral ve kalıcı Turnuva Nişanı)`, 'good', champ.x, champ.y);
    this.emit({ type: 'fest', x: champ.x, y: champ.y });
    return { ok: true, champ, runner };
  },

  heritageLines(v) {
    if (!v) return [];
    const out = [];
    if (v.tourneyChamp) out.push('Turnuva Şampiyonu: kalıcı +%12 çalışma ve dövüş gücü.');
    const cid = this.crestOf(v.clan);
    if (cid && CRESTS[cid]) out.push(`Boy Arması: ${CRESTS[cid].name} — ${CRESTS[cid].text}`);
    return out;
  },
};
