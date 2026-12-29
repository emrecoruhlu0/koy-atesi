// Dinamik Salgın, Mekânsal Bulaşma, Karantina ve Bitkisel Tiryak. Yöntemler World sınıfına eklenir (world.js sonu).
import { HEALTH } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const PLAGUE = {
  from: 9,
  nearDist: 5,
  nearSpread: 1.75,
  waveSpread: 2.1,
  quarantineRisk: 0.3,
  quarantineWork: 0.85,
  quarantineMood: -3,
  tonicRisk: 0.25,
  tonicDays: 4,
  tonicHerb: 6,
  tonicHoney: 4,
  tonicSalt: 2,
  tonicAltHerb: 10,
};

export const STRAINS = {
  marsh: { name: 'Sazlık Humması', text: 'Nemli ve kıyı bölgelerde yayılır; şifalı ot tiryakıyla çabuk kırılır.' },
  cough: { name: 'Kış Öksürüğü', text: 'Kalabalık evlerde hızla bulaşır; karantina ve sıcak ocak yayılmayı keser.' },
  rot: { name: 'Çürüme Sıtması', text: 'Çöp veya karanlık kıyısından doğar; şifahane ve temizlikle durdurulur.' },
};

export const freshPlague = () => ({
  strain: null,
  since: 0,
  quarantine: false,
  tonicUntil: 0,
  beaten: 0,
});

export const Plague = {
  hasClinic() {
    return this.has('infirmary') || this.has('hospital');
  },

  hasTonic() {
    return (this.plague?.tonicUntil ?? 0) >= this.day;
  },

  /** Hastanın şifahane/hastane dışında olup etrafına bulaştırıp bulaştıramadığı. */
  contagious(v) {
    if (!v?.sick || v.hp <= 0 || v.away) return false;
    const b = v.inside ? this.byId.get(v.inside) : null;
    if (b && (b.type === 'infirmary' || b.type === 'hospital')) return false;
    return true;
  },

  /** Mekânsal bulaşma, karantina ve tiryak çarpanı (riskOf içine bağlanır). */
  plagueRiskFx(v) {
    const p = this.plague;
    let k = 1;
    const carriers = this.villagers.filter((o) => o !== v && this.contagious(o));
    if (carriers.length) {
      const sameHome = v.home && carriers.some((o) => o.home && o.home === v.home);
      const close = sameHome || carriers.some((o) => Math.hypot(o.x - v.x, o.y - v.y) <= PLAGUE.nearDist);
      if (close) k *= p?.strain ? PLAGUE.waveSpread : PLAGUE.nearSpread;
    }
    if (p?.quarantine) k *= PLAGUE.quarantineRisk;
    if (this.hasTonic()) k *= PLAGUE.tonicRisk;
    return k;
  },

  /** Karantina açıkken iş gücü hafifçe düşer. */
  plagueWorkFx() {
    return this.plague?.quarantine ? PLAGUE.quarantineWork : 1;
  },

  toggleQuarantine() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasClinic() && !this.has('townhall')) return no('Karantina için Şifahane, Hastane ya da Belediye gerekli');
    const p = (this.plague ??= freshPlague());
    p.quarantine = !p.quarantine;
    this.say(
      p.quarantine
        ? 'Köyde karantina ilan edildi: bulaşma %70 azalır, ancak iş hızı ve moral hafif düşer.'
        : 'Karantina kaldırıldı; köy olağan düzenine döndü.',
      p.quarantine ? 'warning' : 'good',
      ...this.placeOf('infirmary'),
    );
    return { ok: true, quarantine: p.quarantine };
  },

  canBrewTonic() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasClinic()) return no('Bitkisel tiryak için Şifahane ya da Hastane gerekli');
    if (this.hasTonic()) return no(`Tiryak koruması ${this.plague.tonicUntil}. güne kadar sürüyor`);
    const full = (this.res.herb ?? 0) >= PLAGUE.tonicHerb && (this.res.honey ?? 0) >= PLAGUE.tonicHoney && (this.res.salt ?? 0) >= PLAGUE.tonicSalt;
    const alt = (this.res.herb ?? 0) >= PLAGUE.tonicAltHerb;
    if (!full && !alt) return no(`${PLAGUE.tonicHerb} şifalı ot + ${PLAGUE.tonicHoney} bal + ${PLAGUE.tonicSalt} tuz (ya da ${PLAGUE.tonicAltHerb} ot) gerekli`);
    return { ok: true, mode: full ? 'full' : 'alt' };
  },

  brewTonic() {
    const c = this.canBrewTonic();
    if (!c.ok) return c;
    const p = (this.plague ??= freshPlague());
    if (c.mode === 'full') {
      this.res.herb -= PLAGUE.tonicHerb;
      this.res.honey -= PLAGUE.tonicHoney;
      this.res.salt -= PLAGUE.tonicSalt;
    } else {
      this.res.herb -= PLAGUE.tonicAltHerb;
    }
    p.tonicUntil = this.day + PLAGUE.tonicDays;
    let helped = 0;
    for (const v of this.villagers) {
      if (v.sick) {
        v.cure = (v.cure ?? 0) + HEALTH.cure * 0.65;
        v.dosed = this.day + 1;
        if (v.cure >= HEALTH.cure) this.recover(v);
        helped++;
      }
    }
    this.mood(3);
    this.emit({ type: 'mend', x: this.placeOf('infirmary')[0], y: this.placeOf('infirmary')[1] });
    this.say(
      helped > 0
        ? `Bitkisel tiryak kaynatıldı! ${helped} hasta rahatladı ve köy ${PLAGUE.tonicDays} gün salgına dirençli.`
        : `Bitkisel tiryak dağıtıldı: köy ${PLAGUE.tonicDays} gün salgına karşı korunacak.`,
      'good',
      ...this.placeOf('infirmary'),
    );
    return { ok: true, helped };
  },

  /** Sabah: salgın dalgası başlatma, takip etme ve temizlendiğinde ödüllendirme. */
  plagueDawn() {
    const p = (this.plague ??= freshPlague());
    if (p.quarantine) this.mood(PLAGUE.quarantineMood);
    const sick = this.villagers.filter((v) => v.sick);
    if (p.strain) {
      if (!sick.length) {
        const sname = STRAINS[p.strain]?.name ?? p.strain;
        p.strain = null;
        p.quarantine = false;
        p.beaten = (p.beaten ?? 0) + 1;
        this.mood(6);
        this.chronicle(`${sname} salgını yenildi; köy sağlığına kavuştu.`, 'herb');
        this.say(`${sname} salgını tamamen söndü! (+6 moral)`, 'good', ...this.placeOf('infirmary'));
      }
      return;
    }
    if (this.day < PLAGUE.from || this.hasTonic()) return;
    // 2+ hasta varsa veya çöp/kalabalık baskısı yüksekse yeni bir salgın dalgası patlayabilir
    const dirty = this.homes.filter((h) => (h.trash ?? 0) >= 3).length;
    if (sick.length >= 2 || (sick.length >= 1 && dirty >= 2 && dice(this.seed, this.day * 43, 881) < 0.35)) {
      const strain = dirty >= 2 ? 'rot' : this.season.id === 'winter' ? 'cough' : 'marsh';
      p.strain = strain;
      p.since = this.day;
      this.say(`Salgın uyarısı: ${STRAINS[strain].name} yayılıyor! Şifahaneden karantina veya bitkisel tiryak açabilirsin.`, 'critical', ...this.placeOf('infirmary'));
    }
  },

  plagueLines(b) {
    if (!b?.built || (b.type !== 'infirmary' && b.type !== 'hospital' && b.type !== 'townhall')) return [];
    const p = this.plague ?? freshPlague();
    const out = [];
    if (p.strain) out.push(`Aktif salgın: ${STRAINS[p.strain].name} — ${STRAINS[p.strain].text}`);
    if (p.quarantine) out.push('Karantina açık: bulaşma %70 azaldı, iş hızı -%15.');
    if (this.hasTonic()) out.push(`Bitkisel tiryak etkin (${p.tonicUntil}. güne kadar bulaşma -%75).`);
    return out;
  },
};
