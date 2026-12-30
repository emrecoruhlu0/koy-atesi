// Göçebe Dostluğu ve Gezgin Ustalar: Göçebe kervanlarını ağırladıkça göçebe güveni artar; Köy Odası veya Postahaneden Gezgin Usta davet edilebilir ve dost Göçebe Kervanı çağrılabilir. Yöntemler World sınıfına eklenir (world.js sonu).
import { TRADES } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const NOMADCAMP = {
  masterFromDay: 7,
  masterTrust: 15,
  masterCost: 45,
  masterCooldown: 4,
  masterXp: 45,
  caravanTrust: 25,
  caravanRelicTrust: 45,
  caravanFood: 15,
  caravanCooldown: 5,
  caravanGold: 28,
};

export const freshNomadCamp = () => ({
  trust: 0,
  lastMasterDay: -10,
  lastCaravanDay: -10,
  mastersHosted: 0,
  caravansHosted: 0,
});

export const NomadCamp = {
  /** Göçebe güvenini artır veya azalt (0..100). */
  shiftNomadTrust(delta) {
    const nc = (this.nomadCamp ??= freshNomadCamp());
    nc.trust = Math.max(0, Math.min(100, (nc.trust ?? 0) + delta));
    return nc.trust;
  },

  canInviteNomadMaster() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Yalnızca gündüz davet edilir');
    if (!this.has('tavern') && !this.has('post')) return no('Köy Odası ya da Postahane gerekli');
    const nc = this.nomadCamp ?? freshNomadCamp();
    if (this.day < NOMADCAMP.masterFromDay && (nc.trust ?? 0) < NOMADCAMP.masterTrust) {
      return no(`${NOMADCAMP.masterFromDay}. günden sonra veya ${NOMADCAMP.masterTrust} göçebe güveniyle açılır`);
    }
    const wait = nc.lastMasterDay + NOMADCAMP.masterCooldown - this.day;
    if (wait > 0) return no(`Sonraki usta için ${wait} gün beklenmeli`);
    if ((this.res.gold ?? 0) < NOMADCAMP.masterCost) return no(`${NOMADCAMP.masterCost} altın gerekli`);
    if (!this.adults.length) return no('Eğitilecek yetişkin yok');
    return { ok: true };
  },

  inviteNomadMaster() {
    const c = this.canInviteNomadMaster();
    if (!c.ok) return c;
    this.res.gold -= NOMADCAMP.masterCost;
    const nc = (this.nomadCamp ??= freshNomadCamp());
    nc.lastMasterDay = this.day;
    nc.mastersHosted = (nc.mastersHosted ?? 0) + 1;
    this.shiftNomadTrust(6);

    const skills = ['craft', 'guard', 'lore', 'build', 'farm'];
    const trade = skills[Math.floor(dice(this.seed, this.day * 37 + nc.mastersHosted, 974) * skills.length)];
    const pupil = [...this.adults].sort((a, b) => this.rank(a, trade) - this.rank(b, trade) || a.id - b.id)[0];
    this.train(pupil, trade, NOMADCAMP.masterXp);
    this.remember(pupil, `Gezgin göçebe ustasından ${TRADES[trade] ?? trade} dersi aldı`);

    const giftRoll = dice(this.seed, this.day * 53 + nc.mastersHosted, 975);
    let giftText = '';
    if (giftRoll < 0.34) { this.gain('gem', 2); giftText = '+2 mücevher'; }
    else if (giftRoll < 0.67) { this.gain('herb', 12); giftText = '+12 ot'; }
    else { this.gain('iron', 10); giftText = '+10 demir'; }

    this.mood(3);
    const loc = this.placeOf('tavern', 'post');
    this.emit({ type: 'bard', x: loc[0], y: loc[1] });
    this.say(`Gezgin göçebe ustası ${this.tag(pupil)}'e ${TRADES[trade] ?? trade} öğretti (+${NOMADCAMP.masterXp} ustalık) ve ${giftText} bıraktı!`, 'good', ...loc);
    return { ok: true, pupil, trade, giftText };
  },

  canCallNomadCaravan() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Kervan yalnızca gündüz çağrılır');
    if (!this.has('tavern') && !this.has('post')) return no('Köy Odası ya da Postahane gerekli');
    const nc = this.nomadCamp ?? freshNomadCamp();
    if ((nc.trust ?? 0) < NOMADCAMP.caravanTrust) return no(`En az ${NOMADCAMP.caravanTrust} göçebe güveni gerekli`);
    const wait = nc.lastCaravanDay + NOMADCAMP.caravanCooldown - this.day;
    if (wait > 0) return no(`Sonraki kervan için ${wait} gün beklenmeli`);
    if ((this.res.food ?? 0) < NOMADCAMP.caravanFood) return no(`${NOMADCAMP.caravanFood} tahıl gerekli`);
    return { ok: true };
  },

  callNomadCaravan() {
    const c = this.canCallNomadCaravan();
    if (!c.ok) return c;
    this.res.food -= NOMADCAMP.caravanFood;
    const nc = (this.nomadCamp ??= freshNomadCamp());
    nc.lastCaravanDay = this.day;
    nc.caravansHosted = (nc.caravansHosted ?? 0) + 1;
    this.gain('gold', NOMADCAMP.caravanGold);
    this.gain('wool', 10);
    this.gain('honey', 8);
    this.mood(4);
    let gaveRelic = false;
    if ((nc.trust ?? 0) >= NOMADCAMP.caravanRelicTrust && dice(this.seed, this.day * 61 + nc.caravansHosted, 976) < 0.5) {
      this.giveRelic?.('Dost göçebe kervanı kadim bir emanet armağan etti.');
      gaveRelic = true;
    }
    const loc = this.placeOf('tavern', 'post');
    this.emit({ type: 'deal', x: loc[0], y: loc[1] });
    this.chronicle('Dost Göçebe Kervanı köyde panayır kurdu.', 'gold');
    this.say(`Dost Göçebe Kervanı panayır kurdu: +${NOMADCAMP.caravanGold} altın, +10 yün, +8 bal ve +4 moral!`, 'good', ...loc);
    return { ok: true, gaveRelic };
  },

  nomadCampLines(b) {
    if (!b?.built || (b.type !== 'tavern' && b.type !== 'post')) return [];
    const nc = this.nomadCamp ?? freshNomadCamp();
    return [`Göçebe dostluğu: ${nc.trust ?? 0}/100${(nc.trust ?? 0) >= NOMADCAMP.caravanTrust ? ' (Dost kervan çağrılabilir)' : ''}.`];
  },
};
