// Mucit Laboratuvarı II: Mucit Atölyesinde İcat Hibesi (süren deneyi +%45 hızlandırır ve 2 gizli parça uyumunu açar) ve İcat makinelerinde Aşırı Yükleme (1 gün/gece +%35 makine gücü). Yöntemler World sınıfına eklenir (world.js sonu).
import { ACTS, POWERS, FORMS } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const INVENT2 = {
  grantCooldown: 3,
  grantCost: { gold: 35, iron: 6 },
  grantBoost: 0.45,
  grantReveals: 2,
  overclockMana: 12,
  overclockFx: 1.35,
};

export const freshInvent2 = () => ({
  lastGrantDay: -10,
  grantsGiven: 0,
  overclocks: 0,
});

export const Invent2 = {
  /** Mucit Atölyesindeki aktif deneye hibe verilebilir mi? */
  canFundInvention() {
    if (this.over) return no('Oyun bitti');
    if (!this.workshop) return no('Mucit Atölyesi gerekli');
    if (!this.inv?.work) return no('Atölyede süren deney yok');
    const i2 = this.invent2 ?? freshInvent2();
    const wait = i2.lastGrantDay + INVENT2.grantCooldown - this.day;
    if (wait > 0) return no(`Sonraki hibe için ${wait} gün beklenmeli`);
    for (const [k, n] of Object.entries(INVENT2.grantCost)) if ((this.res[k] ?? 0) < n) return no('Altın ya da demir yetersiz');
    return { ok: true, cost: INVENT2.grantCost };
  },

  fundInvention() {
    const c = this.canFundInvention();
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(INVENT2.grantCost)) this.res[k] -= n;
    const i2 = (this.invent2 ??= freshInvent2());
    i2.lastGrantDay = this.day;
    i2.grantsGiven = (i2.grantsGiven ?? 0) + 1;
    const w = this.inv.work;
    w.t = Math.min(w.need * 0.98, (w.t ?? 0) + w.need * INVENT2.grantBoost);

    // 2 bilinmeyen parça çiftinin uyumunu doğa defterine yaz
    let revealed = 0;
    const acts = Object.keys(ACTS), powers = Object.keys(POWERS), forms = Object.keys(FORMS);
    const pairs = [];
    for (const p of powers) {
      for (const a of acts) pairs.push([a, p]);
      for (const f of forms) pairs.push([p, f]);
    }
    for (const [a, b] of pairs) {
      const k = [a, b].sort().join('|');
      if (this.inv.known[k] === undefined) {
        this.inv.known[k] = this.bondOf(a, b);
        if (++revealed >= INVENT2.grantReveals) break;
      }
    }

    const loc = this.placeOf('workshop');
    this.emit({ type: 'idea', x: loc[0], y: loc[1] });
    this.say(`Mucit hibesi verildi! Deney +%45 ilerledi${revealed ? ` ve ${revealed} yeni parça uyumu deftere işlendi` : ''}.`, 'good', ...loc);
    return { ok: true, revealed };
  },

  /** İcat makinesini 1 günlüğüne aşırı yükle (+%35 verim). */
  canOverclockDevice(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || b.type !== 'device') return no('Kurulu bir İcat seçilmeli');
    if ((b.ocDay ?? -1) >= this.day) return no('Bu makine bugün zaten aşırı yüklendi');
    if ((this.res.mana ?? 0) < INVENT2.overclockMana) return no(`${INVENT2.overclockMana} mana gerekli`);
    return { ok: true };
  },

  overclockDevice(b) {
    const c = this.canOverclockDevice(b);
    if (!c.ok) return c;
    this.res.mana -= INVENT2.overclockMana;
    b.ocDay = this.day;
    const i2 = (this.invent2 ??= freshInvent2());
    i2.overclocks = (i2.overclocks ?? 0) + 1;
    this.emit({ type: 'gizmo', x: b.x + 1, y: b.y + 1 });
    this.say('İcat aşırı yüklendi! Bugün ve bu gece +%35 yüksek güçle çalışacak.', 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  deviceOverclockFx(b) {
    return (b?.ocDay ?? -1) >= this.day ? INVENT2.overclockFx : 1;
  },

  invent2Lines(b) {
    if (!b?.built) return [];
    if (b.type === 'device' && (b.ocDay ?? -1) >= this.day) {
      return ['Aşırı Yükleme etkin: bugün +%35 güçle çalışıyor.'];
    }
    return [];
  },
};
