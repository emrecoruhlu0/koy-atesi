// Lonca Sözleşmeleri ve Kervan Yatırımı: uygun kültür/köy yapılarına doğrudan Şaheser siparişi verilir; Pazar ve Bankadan Güvenli Kervan ya da Uzak İpek Kervanına yatırım yapılır, canlı piyasa özeti izlenir. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, GUILD_CFG, MASTERWORKS, PRICES } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const GUILDHALL = {
  commissionCost: { gold: 65, plank: 15, block: 10 },
  commissionMood: 6,
};

export const CARAVAN_TIERS = {
  safe: {
    name: 'Güvenli Kervan',
    cost: 40,
    days: 3,
    minReturn: 54,
    maxReturn: 66,
    gems: 0,
    desc: '40 altın yatır, 3 gün sonra 54–66 altın dön. Komşu dostluğu ve liman getiriyi artırır.',
  },
  bold: {
    name: 'Uzak İpek Kervanı',
    cost: 80,
    days: 4,
    minReturn: 88,
    maxReturn: 148,
    gems: 2,
    desc: '80 altın yatır, 4 gün sonra 88–148 altın ve mücevher dön. Yüksek komşu dostluğu (45+) en yüksek kârı açar.',
  },
};

export const freshGuildhall = () => ({
  venture: null,        // { tier, invested, started, dueDay }
  venturesDone: 0,
  commissions: 0,
});

export const Guildhall = {
  /** Binaya doğrudan Lonca Şaheseri sipariş edilebilir mi? */
  canCommissionMasterwork(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built) return no('Bina henüz tamamlanmadı');
    if (!GUILD_CFG.halls.includes(b.type)) return no('Bu yapıya şaheser sergisi kurulamaz');
    if (b.masterwork) return no('Bu yapıda zaten bir şaheser var');
    const usedIds = new Set((this.masterworks ?? []).map((m) => m.id));
    if (!MASTERWORKS.some((m) => !usedIds.has(m.id))) return no('Tüm şaheserler zaten yaratıldı');
    const hasMaster = (this.guilds?.length ?? 0) > 0 || this.adults.some((v) => !v.away && (this.bestSkill(v)?.rank ?? 0) >= 3);
    if (!hasMaster) return no('En az bir aktif lonca ya da büyük usta gerekli');
    for (const [k, n] of Object.entries(GUILDHALL.commissionCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme ya da altın yetersiz');
    return { ok: true, cost: GUILDHALL.commissionCost };
  },

  commissionMasterwork(b) {
    const c = this.canCommissionMasterwork(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(GUILDHALL.commissionCost)) this.res[k] -= n;
    const usedIds = new Set((this.masterworks ?? []).map((m) => m.id));
    const spec = MASTERWORKS.find((m) => !usedIds.has(m.id));
    const masters = this.adults.filter((v) => !v.away && (this.bestSkill(v)?.rank ?? 0) >= 3);
    const author = masters[0] ?? this.adults[0];
    const mw = {
      id: spec.id,
      name: spec.name,
      byId: author?.id ?? 0,
      byName: author ? this.fullName(author) : 'Lonca Ustaları',
      buildingId: b.id,
      day: this.day,
    };
    b.masterwork = mw;
    (this.masterworks ??= []).push(mw);
    const gh = (this.guildhall ??= freshGuildhall());
    gh.commissions = (gh.commissions ?? 0) + 1;
    this.mood(GUILDHALL.commissionMood);
    if (author) this.remember(author, `Lonca siparişiyle "${spec.name}" şaheserini yarattı`);
    this.chronicle(`Lonca siparişiyle ${BUILDINGS[b.type].name} için "${spec.name}" şaheseri yapıldı.`, 'mood');
    this.say(`Şaheser tamamlandı: "${spec.name}" artık ${BUILDINGS[b.type].name} içinde parlıyor (+${GUILDHALL.commissionMood} moral)!`, 'good', b.x + 1, b.y + 1);
    this.emit({ type: 'treasure', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    return { ok: true, masterwork: mw };
  },

  /** Pazar / Bankadan ticaret kervanına yatırım yapılabilir mi? */
  canInvestCaravan(tier) {
    if (this.over) return no('Oyun bitti');
    if (!this.has('market') && !this.has('bank')) return no('Pazar ya da Banka gerekli');
    const cfg = CARAVAN_TIERS[tier];
    if (!cfg) return no('Geçersiz kervan türü');
    const gh = this.guildhall ?? freshGuildhall();
    if (gh.venture) return no(`Yolda bir kervan var (${Math.max(1, gh.venture.dueDay - this.day)} gün kaldı)`);
    if ((this.res.gold ?? 0) < cfg.cost) return no(`${cfg.cost} altın gerekli`);
    return { ok: true, cfg };
  },

  investCaravan(tier) {
    const c = this.canInvestCaravan(tier);
    if (!c.ok) return c;
    const cfg = c.cfg;
    this.res.gold -= cfg.cost;
    const gh = (this.guildhall ??= freshGuildhall());
    gh.venture = { tier, invested: cfg.cost, started: this.day, dueDay: this.day + cfg.days };
    this.emit({ type: 'horn', x: this.placeOf('market', 'bank')[0], y: this.placeOf('market', 'bank')[1] });
    this.say(`${cfg.name} yola çıktı (${cfg.cost} altın yatırım, ${cfg.days} gün sonra kârla dönecek).`, 'good', ...this.placeOf('market', 'bank'));
    return { ok: true, venture: gh.venture };
  },

  /** Şu an en ucuz alınabilecek ve en kârlı satılabilecek malları özetler. */
  marketOutlook() {
    let cheap = null, high = null;
    for (const k of Object.keys(PRICES)) {
      const r = this.market?.[k] ?? 1;
      if (!cheap || r < cheap.r) cheap = { key: k, r };
      if (!high || r > high.r) high = { key: k, r };
    }
    return { cheap, high };
  },

  /** Şafakta vadesi gelen ticaret kervanını teslim alır. */
  guildhallDawn() {
    const gh = this.guildhall;
    if (!gh?.venture || this.day < gh.venture.dueDay) return;
    const v = gh.venture;
    gh.venture = null;
    gh.venturesDone = (gh.venturesDone ?? 0) + 1;
    const cfg = CARAVAN_TIERS[v.tier] ?? CARAVAN_TIERS.safe;
    const avgBond = this.allies?.length ? this.allies.reduce((s, a) => s + (a.bond ?? 0), 0) / this.allies.length : 30;
    const infra = (this.has('harbor') ? 0.15 : 0) + (this.has('post') ? 0.1 : 0);
    const roll = dice(this.seed, this.day * 61 + gh.venturesDone * 17, 983);
    const factor = Math.min(1, Math.max(0, 0.25 + (avgBond / 100) * 0.45 + infra + roll * 0.3));
    const payout = Math.round(cfg.minReturn + (cfg.maxReturn - cfg.minReturn) * factor);
    const gems = v.tier === 'bold' ? (avgBond >= 45 ? cfg.gems : 1) : 0;
    this.gain('gold', payout);
    if (gems) this.gain('gem', gems);
    this.mood(2);
    const loc = this.placeOf('market', 'bank');
    this.emit({ type: 'treasure', x: loc[0], y: loc[1] });
    this.chronicle(`${cfg.name} ${payout} altın kazançla çarşıya döndü.`, 'gold');
    this.say(`${cfg.name} döndü! +${payout} altın${gems ? ` ve +${gems} mücevher` : ''} hazineye girdi!`, 'good', ...loc);
  },
};
