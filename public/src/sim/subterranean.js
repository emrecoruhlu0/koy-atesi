// Yerin Dibi III: Birleşik yeraltı galeri hattı, galeri gaz tuzağı ve Karanlık Hisar/Ordugâh/Çekirdek altına Karşı-Lağım patlatması. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';
import { hasFloor } from './below.js';

const no = (reason) => ({ ok: false, reason });

export const SUBTERR = {
  linkReach: 36,
  linkCost: { wood: 24, iron: 8 },
  linkBonus: 6,
  linkPace: 1.25,
  trapCost: { wood: 10, coal: 6, iron: 4 },
  trapCharges: 3,
  trapMana: 6,
  sapCost: { wood: 12, coal: 16, iron: 8 },
  sapDays: 2,
  sapCitadelDmg: 320,
  sapCoreDmg: 180,
  sapCleanseRadius: 3,
};

export const Subterranean = {
  /** İki maden arasında yeraltı galeri bağı kurmaya uygun bir eş maden bulur. */
  linkableMine(b) {
    if (!b?.built || !hasFloor(b.type) || b.subLink) return null;
    return this.buildings
      .filter((o) => o.id !== b.id && o.built && hasFloor(o.type) && !o.subLink && Math.hypot(o.x - b.x, o.y - b.y) <= SUBTERR.linkReach)
      .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0] ?? null;
  },

  canLinkMines(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || !hasFloor(b.type)) return no('Ocak hazır değil');
    if (b.subLink && this.byId.get(b.subLink)) return no('Bu ocak zaten başka bir yeraltı hattına bağlı');
    const mate = this.linkableMine(b);
    if (!mate) return no(`${SUBTERR.linkReach} kare içinde bağlanacak başka ocak yok`);
    for (const [k, n] of Object.entries(SUBTERR.linkCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, mate, cost: SUBTERR.linkCost };
  },

  linkMines(b) {
    const c = this.canLinkMines(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(SUBTERR.linkCost)) this.res[k] -= n;
    b.subLink = c.mate.id;
    c.mate.subLink = b.id;
    this.say('İki maden yeraltı galeri demiryoluyla birleştirildi! Cevher yüzeydeki fırtına ve baskınlardan etkilenmeden akar.', 'good', b.x + 1, b.y + 1);
    this.chronicle('İki ocak arasında yeraltı galeri hattı açıldı.', 'build');
    this.emit({ type: 'built', x: b.x + 1, y: b.y + 1 });
    return { ok: true, mate: c.mate };
  },

  /** Yeraltı ağı bağlıysa +%25 hız; bu ocak karşı-lağım kazıyorsa yarı hız. */
  subLinkPace(b) {
    if (!b) return 1;
    let k = 1;
    if (b.subLink && this.byId.get(b.subLink)?.built) k *= SUBTERR.linkPace;
    if (this.counterSap?.mineId === b.id) k *= 0.5;
    return k;
  },

  /** Galeriye patlayıcı gaz/kazık tuzağı kurulabilir mi? */
  canFitGalleryTrap(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || !hasFloor(b.type)) return no('Ocak hazır değil');
    if ((b.subTrap ?? 0) >= SUBTERR.trapCharges) return no('Galeri tuzağı zaten dolu');
    for (const [k, n] of Object.entries(SUBTERR.trapCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, cost: SUBTERR.trapCost };
  },

  fitGalleryTrap(b) {
    const c = this.canFitGalleryTrap(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(SUBTERR.trapCost)) this.res[k] -= n;
    b.subTrap = SUBTERR.trapCharges;
    this.say(`Galeriye ${SUBTERR.trapCharges} kullanımlık gaz ve kazık tuzağı döşendi.`, 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  /** Kazıcı baskınında galeri tuzağı devreye girer; baskını anında yok eder ve mana/cevher kazandırır. */
  triggerGalleryTrap(b) {
    if (!b || !(b.subTrap > 0)) return false;
    b.subTrap--;
    this.gain('mana', SUBTERR.trapMana);
    this.gain('coal', 4);
    this.say(`Galeri gaz tuzağı patladı! Yeraltı kazıcıları anında püskürtüldü (+${SUBTERR.trapMana} mana, kalan tuzak: ${b.subTrap}).`, 'good', b.x + 1, b.y + 1);
    this.emit({ type: 'blast', x: b.x + 1, y: b.y + 1 });
    return true;
  },

  /** Karşı-lağım için en değerli hedef: önce Karanlık Hisar, sonra Ordugâh, sonra en yakın canlı Çekirdek. */
  counterSapTarget(b) {
    if (this.citadelBoss?.hp > 0) return { kind: 'citadel', id: this.citadelBoss.id ?? 1, x: this.citadelBoss.x, y: this.citadelBoss.y, name: 'Karanlık Hisar' };
    if (this.warcamp?.hp > 0) return { kind: 'warcamp', id: this.warcamp.id, x: this.warcamp.x, y: this.warcamp.y, name: 'Efendi Ordugâhı' };
    const core = this.cores.filter((c) => c.hp > 0).sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
    if (core) return { kind: 'core', id: core.id, x: core.x, y: core.y, name: 'Karanlık Çekirdeği' };
    return null;
  },

  canCounterSap(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || !hasFloor(b.type)) return no('Ocak hazır değil');
    if (this.counterSap) return no('Zaten bir karşı-lağım kazılıyor');
    const target = this.counterSapTarget(b);
    if (!target) return no('Altına lağım kazılacak karanlık hedef yok');
    for (const [k, n] of Object.entries(SUBTERR.sapCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, target, cost: SUBTERR.sapCost };
  },

  launchCounterSap(b) {
    const c = this.canCounterSap(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(SUBTERR.sapCost)) this.res[k] -= n;
    this.counterSap = {
      mineId: b.id,
      targetKind: c.target.kind,
      targetId: c.target.id,
      targetName: c.target.name,
      x: c.target.x,
      y: c.target.y,
      readyDay: this.day + SUBTERR.sapDays,
    };
    this.say(`Madenciler ${c.target.name} altına karşı-lağım kazmaya başladı (${SUBTERR.sapDays} gün sonra patlatılabilir).`, 'good', b.x + 1, b.y + 1);
    return { ok: true, sap: this.counterSap };
  },

  canDetonateSap() {
    if (this.over) return no('Oyun bitti');
    const s = this.counterSap;
    if (!s) return no('Hazır karşı-lağım yok');
    if (this.day < s.readyDay) return no(`Lağım ${s.readyDay - this.day} gün sonra hazır olacak`);
    return { ok: true, sap: s };
  },

  detonateCounterSap() {
    const c = this.canDetonateSap();
    if (!c.ok) return c;
    const s = c.sap;
    this.counterSap = null;
    if (s.targetKind === 'citadel' && this.citadelBoss?.hp > 0) {
      if (this.citadelBoss.shields > 0) this.citadelBoss.shields--;
      this.hurtCitadel(SUBTERR.sapCitadelDmg);
      this.say(`Karşı-lağım Karanlık Hisarın altında patladı! Bir kalkan parçalandı ve ${SUBTERR.sapCitadelDmg} ağır hasar verildi.`, 'good', s.x + 0.5, s.y + 0.5);
      this.chronicle('Karşı-lağım patlatması Karanlık Hisarı sarstı.', 'defence');
    } else if (s.targetKind === 'warcamp' && this.warcamp?.hp > 0) {
      this.hurtWarcamp(this.warcamp.hp + 50);
      this.say('Karşı-lağım Efendi Ordugâhını yerin altından havaya uçurdu!', 'good', s.x + 0.5, s.y + 0.5);
      this.chronicle('Efendi Ordugâhı karşı-lağım ile çökertildi.', 'defence');
    } else {
      const core = this.cores.find((q) => q.id === s.targetId && q.hp > 0) ?? this.cores.find((q) => q.hp > 0);
      if (core) {
        core.hp = Math.max(1, core.hp - SUBTERR.sapCoreDmg);
        this.hurtCore(core, 1);
        this.eachTile(core.x, core.y, SUBTERR.sapCleanseRadius, (i) => { if (this.corrupt[i]) this.cleanseAt(i, true); });
        this.say(`Karşı-lağım çekirdeğin altında patladı! ${SUBTERR.sapCoreDmg} hasar verildi ve çevresi arındı.`, 'good', core.x + 0.5, core.y + 0.5);
        this.chronicle('Karşı-lağım karanlık çekirdeği aşağıdan sarstı.', 'defence');
      }
    }
    this.emit({ type: 'blast', x: s.x + 0.5, y: s.y + 0.5 });
    return { ok: true };
  },

  /** Sabah: birleşik yeraltı hattı güvenli mal akıtır; hazır olan karşı-lağımı bildirir. */
  subterrDawn() {
    const seen = new Set();
    for (const b of this.buildings) {
      if (!b.built || !b.subLink) continue;
      const mate = this.byId.get(b.subLink);
      if (!mate?.built) { delete b.subLink; continue; }
      const pairKey = Math.min(b.id, mate.id) + ':' + Math.max(b.id, mate.id);
      if (seen.has(pairKey)) continue;
      seen.add(pairKey);
      const res = this.lodeOf(b)?.type ?? 'ore';
      this.gain(res, SUBTERR.linkBonus);
    }
    if (this.counterSap && this.day === this.counterSap.readyDay) {
      this.say(`Karşı-lağım ${this.counterSap.targetName} altına ulaştı! Maden ekranından patlatabilirsin.`, 'good', this.counterSap.x + 0.5, this.counterSap.y + 0.5);
    }
  },

  subterrLines(b) {
    const out = [];
    if (b.subLink) {
      const mate = this.byId.get(b.subLink);
      if (mate) out.push(`Yeraltı galeri hattı bağlı (+%25 hız ve her sabah +${SUBTERR.linkBonus} güvenli yük).`);
    }
    if (b.subTrap > 0) out.push(`Galeri gaz tuzağı kurulu (${b.subTrap} kullanım kaldı).`);
    if (this.counterSap?.mineId === b.id) {
      const left = Math.max(0, this.counterSap.readyDay - this.day);
      out.push(left > 0 ? `Karşı-lağım (${this.counterSap.targetName}): ${left} gün kaldı.` : `Karşı-lağım (${this.counterSap.targetName}) patlatmaya hazır!`);
    }
    return out;
  },
};
