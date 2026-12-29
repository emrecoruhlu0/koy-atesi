// Tuzla (saltworks): su kıyısında güneşle yenilenebilir tuz buharlaştırma, %25 az yemek bozulması ve anında tuzlu erzak kürleme. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const SALTWORKS = {
  summerSalt: 8,
  baseSalt: 5,
  seaBonus: 2,
  winterSalt: 2,
  warmWinterSalt: 5,
  spoilFx: 0.75,
  cureRaw: 12,
  cureSalt: 4,
  cureOut: 12,
  crateSalt: 20,
  crateGold: 24,
};

export const Saltworks = {
  hasSaltworks() {
    return this.buildings.some((b) => b.type === 'saltworks' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  saltYieldOf(b) {
    if (!b?.built || b.off || this.buildingCorrupted(b)) return 0;
    const sea = this.atSea ? SALTWORKS.seaBonus : 0;
    if (this.season?.id === 'summer' || this.event?.id === 'drought') return SALTWORKS.summerSalt + sea;
    if (this.season?.id === 'winter') {
      const warm = (this.heatAt?.(b.x + 1, b.y + 1) ?? 0) >= 0.45;
      return (warm ? SALTWORKS.warmWinterSalt : SALTWORKS.winterSalt) + (warm ? sea : 0);
    }
    return SALTWORKS.baseSalt + sea;
  },

  saltworksSpoilFx() {
    return this.hasSaltworks() ? SALTWORKS.spoilFx : 1;
  },

  saltworksDawn() {
    let total = 0;
    for (const b of this.buildings) {
      if (b.type !== 'saltworks' || !b.built || b.off || this.buildingCorrupted(b)) continue;
      const n = this.saltYieldOf(b);
      if (n > 0) {
        this.gain('salt', n);
        b.saltMade = (b.saltMade ?? 0) + n;
        total += n;
      }
    }
    return total;
  },

  canCureProvisions() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasSaltworks()) return no('Tuzla gerekli');
    if ((this.res.salt ?? 0) < SALTWORKS.cureSalt) return no(`${SALTWORKS.cureSalt} tuz gerekli`);
    const hasFish = (this.res.fish ?? 0) >= SALTWORKS.cureRaw;
    const hasMeat = (this.res.meat ?? 0) >= SALTWORKS.cureRaw;
    if (!hasFish && !hasMeat) return no(`${SALTWORKS.cureRaw} taze balık veya et gerekli`);
    return { ok: true, kind: hasFish ? 'fish' : 'meat' };
  },

  cureProvisions() {
    const c = this.canCureProvisions();
    if (!c.ok) return c;
    this.res.salt -= SALTWORKS.cureSalt;
    this.res[c.kind] -= SALTWORKS.cureRaw;
    const out = c.kind === 'fish' ? 'smoked' : 'jerky';
    this.gain(out, SALTWORKS.cureOut);
    this.emit({ type: 'craft', x: this.placeOf('saltworks')[0], y: this.placeOf('saltworks')[1], shop: 'smokehouse' });
    this.say(c.kind === 'fish'
      ? `Tuzlada ${SALTWORKS.cureOut} bozulmayan tütsü balık kürlendi!`
      : `Tuzlada ${SALTWORKS.cureOut} bozulmayan kurutulmuş et kürlendi!`, 'good', ...this.placeOf('saltworks'));
    return { ok: true, out };
  },

  canSellSaltCrate() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasSaltworks()) return no('Tuzla gerekli');
    if ((this.res.salt ?? 0) < SALTWORKS.crateSalt) return no(`${SALTWORKS.crateSalt} tuz gerekli`);
    return { ok: true };
  },

  sellSaltCrate() {
    const c = this.canSellSaltCrate();
    if (!c.ok) return c;
    this.res.salt -= SALTWORKS.crateSalt;
    this.res.gold = (this.res.gold ?? 0) + SALTWORKS.crateGold;
    this.emit({ type: 'coin', x: this.placeOf('saltworks')[0], y: this.placeOf('saltworks')[1] });
    this.say(`Tuz sandığı kervana satıldı: +${SALTWORKS.crateGold} altın.`, 'good', ...this.placeOf('saltworks'));
    return { ok: true, gold: SALTWORKS.crateGold };
  },

  saltworksLines(b) {
    if (!b?.built || b.type !== 'saltworks') return [];
    const perDay = this.saltYieldOf(b);
    return [
      `Sabah buharlaştırması: +${perDay} tuz (yazın ve kuraklıkta artar; kışın sıcak tesis yakınında hızlanır).`,
      'Tuzla etkin olduğu sürece tüm ambardaki yemek bozulması %25 azalır.',
    ];
  },
};
