// Yeraltı Geçidi ve Derin Kervan: Derin galerilerde ya da bağlı ocaklarda taş halkı tüccarlarına açılan bir geçit kurulur; obsidyen harcı, derin çelik, mağara emaneti ve magma borusu takasları yapılır. Yöntemler World sınıfına eklenir (world.js sonu).
import { hasFloor } from './below.js';

const no = (reason) => ({ ok: false, reason });

export const UNDERTRADE = {
  gateCost: { iron: 8, gold: 25 },
  obsidianMax: 3,
  obsidianArmorPer: 0.08,   // seviye başı duvar hasarında -%8 azalma (en fazla -%24)
  obsidianHeal: 40,
  conduitMax: 2,
  conduitIron: 3,
  conduitCoal: 4,
  tributeEvery: 4,
};

export const DEEP_DEALS = {
  obsidian: {
    name: 'Obsidyen Harcı',
    desc: 'Tüm duvar ve surlar kalıcı olarak %8 daha az hasar alır ve anında onarılır (en fazla 3 kez).',
    cost: { stone: 18, gold: 20 },
  },
  mithril: {
    name: 'Derin Çelik Takası',
    desc: 'Cevher ve kömür karşılığında yerin dibinden işlenmiş 10 çelik, 6 demir ve 1 mücevher alınır.',
    cost: { ore: 24, coal: 12 },
  },
  relic: {
    name: 'Mağara Emaneti',
    desc: 'Süren araştırmaya +35 ilerleme (yoksa +24 mana) ve bir kadim yeraltı eseri şansı verir.',
    cost: { gold: 45, mana: 15 },
  },
  conduit: {
    name: 'Magma Borusu',
    desc: 'Her sabah ocak şebekesine kalıcı +3 demir ve +4 kömür akıtır (en fazla 2 kez).',
    cost: { iron: 14, gold: 30 },
  },
};

export const freshUndertrade = () => ({
  open: false,
  mineId: 0,
  lastDealDay: -9,
  deals: 0,
  obsidian: 0,
  conduit: 0,
});

export const Undertrade = {
  /** Ocak Derin Geçit açmaya uygun derinliğe ulaştı mı? */
  isDeepMine(b) {
    if (!b?.built || !hasFloor(b.type)) return false;
    return b.grotto !== undefined || b.geothermal !== undefined || !!b.subLink || (b.floors?.length ?? 0) >= 2;
  },

  canOpenDeepGate(b) {
    if (this.over) return no('Oyun bitti');
    const u = this.undertrade ?? freshUndertrade();
    if (u.open) return no('Derin Geçit zaten açık');
    if (!b?.built || !hasFloor(b.type)) return no('Ocak hazır değil');
    if (!this.isDeepMine(b)) return no('Kristal mağara, jeotermal çatlak, bağlı hat ya da 2. kat gerekli');
    for (const [k, n] of Object.entries(UNDERTRADE.gateCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, cost: UNDERTRADE.gateCost };
  },

  openDeepGate(b) {
    const c = this.canOpenDeepGate(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(UNDERTRADE.gateCost)) this.res[k] -= n;
    const u = (this.undertrade ??= freshUndertrade());
    u.open = true;
    u.mineId = b.id;
    this.emit({ type: 'treasure', x: b.x + 1, y: b.y + 1 });
    this.chronicle('Derin galeride taş halkı kervanına açılan Derin Geçit mühürden çıkarıldı.', 'gold');
    this.say('Derin Geçit açıldı! Yeraltı kervanından günde bir kez nadir takas yapabilirsin.', 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  canDeepTrade(id) {
    if (this.over) return no('Oyun bitti');
    const u = this.undertrade ?? freshUndertrade();
    if (!u.open) return no('Önce Derin Geçit açılmalı');
    const d = DEEP_DEALS[id];
    if (!d) return no('Bilinmeyen takas');
    if (u.lastDealDay === this.day) return no('Derin Kervanla bugün zaten takas yapıldı');
    if (id === 'obsidian' && (u.obsidian ?? 0) >= UNDERTRADE.obsidianMax) return no('Obsidyen harcı en üst düzeyde');
    if (id === 'conduit' && (u.conduit ?? 0) >= UNDERTRADE.conduitMax) return no('Magma boruları en üst düzeyde');
    for (const [k, n] of Object.entries(d.cost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, deal: d };
  },

  doDeepTrade(id) {
    const c = this.canDeepTrade(id);
    if (!c.ok) return c;
    const u = (this.undertrade ??= freshUndertrade());
    const d = c.deal;
    for (const [k, n] of Object.entries(d.cost)) this.res[k] -= n;
    u.lastDealDay = this.day;
    u.deals = (u.deals ?? 0) + 1;
    const loc = this.placeOf('shaft', 'mine');
    if (id === 'obsidian') {
      u.obsidian = (u.obsidian ?? 0) + 1;
      for (const b of this.buildings) if (b.built && this.isBarrier?.(b.type)) b.hp = Math.min(b.maxHp, b.hp + UNDERTRADE.obsidianHeal);
      this.say(`Derin Kervan Obsidyen Harcı getirdi! Tüm duvarlar güçlendi (Seviye ${u.obsidian}/${UNDERTRADE.obsidianMax}).`, 'good', ...loc);
    } else if (id === 'mithril') {
      this.gain('steel', 10);
      this.gain('iron', 6);
      this.gain('gem', 1);
      this.say('Derin Çelik Takası tamamlandı: +10 çelik, +6 demir ve +1 mücevher!', 'good', ...loc);
    } else if (id === 'relic') {
      if (this.tech?.active) {
        this.tech.progress = (this.tech.progress ?? 0) + 35;
      } else {
        this.gain('mana', 24);
      }
      this.findArtifact?.('cave');
      this.say('Derin Kervan kadim bir Mağara Emaneti teslim etti! Araştırma hızlandı.', 'good', ...loc);
    } else if (id === 'conduit') {
      u.conduit = (u.conduit ?? 0) + 1;
      this.say(`Magma Borusu döşendi! Her sabah +${UNDERTRADE.conduitIron} demir ve +${UNDERTRADE.conduitCoal} kömür akacak (${u.conduit}/${UNDERTRADE.conduitMax}).`, 'good', ...loc);
    }
    this.emit({ type: 'treasure', x: loc[0], y: loc[1] });
    return { ok: true, id };
  },

  /** Obsidyen harcı duvar hasar çarpanı. */
  undertradeWallFx(b) {
    if (!b || !this.isBarrier?.(b.type)) return 1;
    const lv = this.undertrade?.obsidian ?? 0;
    return lv > 0 ? Math.max(0.7, 1 - lv * UNDERTRADE.obsidianArmorPer) : 1;
  },

  /** Sabah: magma boruları cevher akıtır; 4 günde bir taş halkı dostluk hediyesi yollar. */
  undertradeDawn() {
    const u = this.undertrade;
    if (!u?.open) return;
    if ((u.conduit ?? 0) > 0) {
      this.gain('iron', u.conduit * UNDERTRADE.conduitIron);
      this.gain('coal', u.conduit * UNDERTRADE.conduitCoal);
    }
    if ((u.deals ?? 0) >= 2 && this.day % UNDERTRADE.tributeEvery === 0) {
      this.gain('gem', 2);
      this.say('Derin Geçit kervanı dostluk hediyesi olarak 2 yeraltı mücevheri bıraktı.', 'good', ...this.placeOf('shaft', 'mine'));
    }
  },

  undertradeLines(b) {
    const u = this.undertrade;
    if (!u?.open) return [];
    const out = [`Derin Geçit açık (Toplam takas: ${u.deals ?? 0}${u.lastDealDay === this.day ? ', bugün kullanıldı' : ', takas hazır'}).`];
    if (u.obsidian > 0) out.push(`Obsidyen Harcı Sv.${u.obsidian}: duvarlar %${Math.round(u.obsidian * UNDERTRADE.obsidianArmorPer * 100)} az hasar alır.`);
    if (u.conduit > 0) out.push(`Magma Borusu Sv.${u.conduit}: her sabah +${u.conduit * UNDERTRADE.conduitIron} demir, +${u.conduit * UNDERTRADE.conduitCoal} kömür.`);
    return out;
  },
};
