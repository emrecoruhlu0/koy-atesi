// İktisat ve Kredi Sistemi: Lonca Tahvilleri (kredi), Ambar Sigortası ve Emtia Vadeli Kontratları. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, LOT, PRICES } from './data.js';
import { costOf } from './build.js';

const no = (reason) => ({ ok: false, reason });

export const FINANCE = {
  loanAmount: 40,
  bankLoanAmount: 80,
  loanDays: 5,
  baseRate: 0.08,       // günlük faiz (%8)
  bankRate: 0.05,       // banka varsa %5
  maxLoans: 2,
  bankMaxLoans: 3,
  insureFee: 6,         // günlük sigorta primi
  bankInsureFee: 4,
  insureRefund: 0.55,   // yıkılan binadan geri dönen malzeme oranı
  insureStipend: 4,     // ek altın tazminatı
  contractLots: 2,      // kontrat miktarı (2 * LOT)
  contractDays: 3,      // vade (gün)
  contractBonus: 1.35,  // cari satış fiyatına +%35 prim
  contractFine: 15,     // teslim edilemezse ceza
  maxContracts: 2,
};

export const CONTRACT_GOODS = ['food', 'wood', 'iron', 'cloth'];

export const freshFinance = () => ({
  loans: [],         // [{ id, owed, due, rate }]
  insured: false,
  contracts: [],     // [{ id, res, qty, payout, due }]
  credit: 0,         // ödenen her kredi/kontrat +1, temerrüt -2
  penaltyUntil: 0,
  paidClaims: 0,
});

export const Finance = {
  hasFinanceDesk() {
    return this.has('market') || this.has('bank');
  },

  loanRate() {
    const base = this.has('bank') ? FINANCE.bankRate : FINANCE.baseRate;
    const disc = Math.min(0.03, Math.max(0, (this.finance?.credit ?? 0) * 0.005));
    return Math.max(0.02, +(base - disc).toFixed(3));
  },

  loanOffer() {
    return this.has('bank') ? FINANCE.bankLoanAmount : FINANCE.loanAmount;
  },

  insureCost() {
    return this.has('bank') ? FINANCE.bankInsureFee : FINANCE.insureFee;
  },

  totalDebt() {
    const sum = (this.finance?.loans ?? []).reduce((s, l) => s + l.owed, 0);
    return sum > 0.01 ? Math.ceil(sum - 1e-6) : 0;
  },

  canTakeLoan() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasFinanceDesk()) return no('Kredi için Pazar ya da Banka gerekli');
    const f = (this.finance ??= freshFinance());
    if ((f.penaltyUntil ?? 0) > this.day) return no(`Temerrüt kısıtı: ${f.penaltyUntil}. güne kadar kredi kapalı`);
    const lim = this.has('bank') ? FINANCE.bankMaxLoans : FINANCE.maxLoans;
    if (f.loans.length >= lim) return no(`En çok ${lim} açık tahvil olabilir`);
    return { ok: true, amount: this.loanOffer(), rate: this.loanRate() };
  },

  takeLoan() {
    const c = this.canTakeLoan();
    if (!c.ok) return c;
    const f = (this.finance ??= freshFinance());
    this.res.gold += c.amount;
    f.loans.push({ id: this.nextId++, owed: c.amount, due: this.day + FINANCE.loanDays, rate: c.rate });
    this.say(`Lonca tahvili çıkarıldı: +${c.amount} altın (vade ${this.day + FINANCE.loanDays}. gün, günlük %${Math.round(c.rate * 100)} faiz).`, 'info', ...this.placeOf(this.has('bank') ? 'bank' : 'market'));
    return { ok: true, amount: c.amount };
  },

  canRepayLoan(amount) {
    if (this.over) return no('Oyun bitti');
    const f = this.finance;
    if (!f?.loans?.length) return no('Ödenecek borç yok');
    const want = amount ? Math.min(amount, this.totalDebt()) : Math.min(this.res.gold, this.totalDebt());
    if (want < 1 || this.res.gold < 1) return no('Borç ödemek için altın gerekli');
    return { ok: true, pay: Math.min(Math.floor(this.res.gold), Math.ceil(want)) };
  },

  repayLoan(amount) {
    const c = this.canRepayLoan(amount);
    if (!c.ok) return c;
    let left = c.pay;
    this.res.gold -= left;
    const f = this.finance;
    let closed = 0;
    for (const l of f.loans) {
      if (left <= 0) break;
      const take = Math.min(l.owed, left);
      l.owed -= take;
      left -= take;
      if (l.owed <= 0.01) { l.owed = 0; closed++; }
    }
    f.loans = f.loans.filter((l) => l.owed > 0.01);
    if (closed) f.credit = Math.min(10, (f.credit ?? 0) + closed);
    this.say(closed ? `Tahvil borcu kapatıldı (${c.pay} altın ödendi, itibar yükseldi).` : `${c.pay} altın tahvil borcu ödendi.`, 'good', ...this.placeOf(this.has('bank') ? 'bank' : 'market'));
    return { ok: true, paid: c.pay, closed };
  },

  toggleInsurance() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasFinanceDesk()) return no('Sigorta için Pazar ya da Banka gerekli');
    const f = (this.finance ??= freshFinance());
    if (!f.insured && this.res.gold < this.insureCost()) return no(`Sigorta açmak için en az ${this.insureCost()} altın gerekli`);
    f.insured = !f.insured;
    this.say(f.insured ? `Ambar sigortası açıldı (${this.insureCost()} altın/gün).` : 'Ambar sigortası kapatıldı.', 'info', ...this.placeOf(this.has('bank') ? 'bank' : 'market'));
    return { ok: true, insured: f.insured };
  },

  /** Yıkılan bir bina sigortalıysa malzemenin bir kısmı ve altın tazminatı hemen döner. */
  onInsuredLoss(b) {
    const f = this.finance;
    if (!f?.insured || !b || !b.built || b.type === 'center' || this.isBarrier(b.type) || this.isSoft(b.type)) return false;
    const cost = costOf(b.type, b.mat);
    let back = 0;
    for (const [k, amt] of Object.entries(cost)) {
      const ref = Math.floor(amt * FINANCE.insureRefund);
      if (ref > 0) { this.gain(k, ref); back += ref; }
    }
    this.res.gold += FINANCE.insureStipend;
    f.paidClaims = (f.paidClaims ?? 0) + 1;
    if (back > 0) this.say(`Sigorta tazminatı ödendi: ${BUILDINGS[b.type].name} malzemesinin yarısı ve +${FINANCE.insureStipend} altın kurtarıldı.`, 'good', b.x, b.y);
    return true;
  },

  contractQuote(res) {
    if (!CONTRACT_GOODS.includes(res) || !PRICES[res]) return null;
    const qty = LOT * FINANCE.contractLots;
    const unitSell = this.price(res).sell;
    const payout = Math.max(10, Math.round(unitSell * FINANCE.contractLots * FINANCE.contractBonus));
    return { res, qty, payout, days: FINANCE.contractDays };
  },

  canSignContract(res) {
    if (this.over) return no('Oyun bitti');
    if (!this.hasFinanceDesk()) return no('Kontrat için Pazar ya da Banka gerekli');
    const q = this.contractQuote(res);
    if (!q) return no('Bu mal için vadeli kontrat yok');
    const f = (this.finance ??= freshFinance());
    if (f.contracts.length >= FINANCE.maxContracts) return no(`En çok ${FINANCE.maxContracts} aktif kontrat olabilir`);
    if (f.contracts.some((k) => k.res === res)) return no('Bu mal için zaten açık kontrat var');
    return { ok: true, ...q };
  },

  signContract(res) {
    const c = this.canSignContract(res);
    if (!c.ok) return c;
    const f = (this.finance ??= freshFinance());
    f.contracts.push({ id: this.nextId++, res, qty: c.qty, payout: c.payout, due: this.day + c.days });
    this.say(`Vadeli kontrat imzalandı: ${this.day + c.days}. gün ${c.qty} teslim karşılığı ${c.payout} altın.`, 'info', ...this.placeOf(this.has('bank') ? 'bank' : 'market'));
    return { ok: true, contract: f.contracts.at(-1) };
  },

  /** Sabah: kredi faizi ve vadesi, sigorta primi, vadeli kontrat teslimatı işlenir. */
  financeDawn() {
    const f = (this.finance ??= freshFinance());
    // 1. Sigorta primi
    if (f.insured) {
      const fee = this.insureCost();
      if (this.res.gold >= fee) {
        this.res.gold -= fee;
      } else {
        f.insured = false;
        this.say('Altın yetmediği için ambar sigortası kendiliğinden kapandı.', 'warning', ...this.placeOf('market'));
      }
    }
    // 2. Tahvil faiz ve vade kontrolü
    let defaulted = 0;
    for (const l of f.loans) {
      l.owed = Math.round((l.owed * (1 + l.rate)) * 10) / 10;
      if (this.day >= l.due && l.owed > 0) {
        if (this.res.gold >= l.owed) {
          this.res.gold -= Math.ceil(l.owed);
          l.owed = 0;
          f.credit = Math.min(10, (f.credit ?? 0) + 1);
          this.say('Vadesi dolan lonca tahvili hazineden eksiksiz ödendi.', 'good', ...this.placeOf('market'));
        } else {
          defaulted++;
          l.owed = Math.round(l.owed * 1.2);
          l.due = this.day + 3;
        }
      }
    }
    f.loans = f.loans.filter((l) => l.owed > 0.01);
    if (defaulted) {
      f.credit = Math.max(-5, (f.credit ?? 0) - 2 * defaulted);
      f.penaltyUntil = Math.max(f.penaltyUntil ?? 0, this.day + 3);
      this.mood(-5);
      this.say('Tahvil vadesi geçti! Temerrüt cezası işledi, kredi 3 gün kilitlendi (-5 moral).', 'critical', ...this.placeOf('market'));
    }
    // 3. Vadeli kontrat teslimatı
    const kept = [];
    for (const k of f.contracts) {
      if (this.day < k.due) { kept.push(k); continue; }
      if ((this.res[k.res] ?? 0) >= k.qty) {
        this.res[k.res] -= k.qty;
        this.res.gold += k.payout;
        f.credit = Math.min(10, (f.credit ?? 0) + 1);
        this.mood(2);
        this.say(`Vadeli kontrat teslim edildi: +${k.payout} altın ve +2 moral!`, 'good', ...this.placeOf('market'));
      } else {
        const fine = Math.min(this.res.gold, FINANCE.contractFine);
        this.res.gold -= fine;
        f.credit = Math.max(-5, (f.credit ?? 0) - 2);
        this.mood(-6);
        this.say(`Vadeli kontrat teslim edilemedi! ${fine} altın ceza ve -6 moral.`, 'warning', ...this.placeOf('market'));
      }
    }
    f.contracts = kept;
  },

  financeLines(b) {
    if (!b?.built || (b.type !== 'market' && b.type !== 'bank')) return [];
    const f = this.finance ?? freshFinance();
    const out = [];
    const debt = this.totalDebt();
    if (debt > 0) out.push(`Açık lonca tahvili: ${debt} altın borç (${f.loans.length} senet, en yakın vade ${Math.min(...f.loans.map((l) => l.due))}. gün).`);
    if (f.insured) out.push(`Ambar sigortası etkin (${this.insureCost()} altın/gün): yıkılan yapıdan malzemenin yarısı kurtulur.`);
    if (f.contracts.length) out.push(`Açık vadeli kontrat: ${f.contracts.length} adet.`);
    return out;
  },
};
