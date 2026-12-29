// Enerji Mühendisliği II: Jeotermal Santral (geothermal) ve Şebeke Aşırı Yük (Overdrive). Yöntemler World sınıfına eklenir (world.js sonu).
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const GRID2 = {
  geoBase: 22,          // temiz, yakıtsız, dumansız taban güç
  geoHot: 34,           // kaplıca veya jeotermal çatlak yakınında güç
  geoReach: 10,
  overdriveMult: 1.35,  // +%35 şebeke çıkışı
  overdriveWear: 0.18,  // sabah %18 yıpranma
  overdriveFire: 0.3,   // 2+ gün üst üste aşırı yükte yangın riski
};

export const OVERDRIVE_TYPES = ['geothermal', 'powerplant', 'boiler', 'reactor'];

export const Grid2 = {
  /** Jeotermal santral kaplıca veya jeotermal çatlak yakınında mı? */
  geoBoosted(b) {
    if (!b) return false;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if ((this.sights ?? []).some((s) => s.type === 'spring' && Math.hypot(s.x - cx, s.y - cy) <= GRID2.geoReach)) return true;
    return this.buildings.some((q) => q.built && q.geothermal !== undefined && Math.hypot(q.x + q.w / 2 - cx, q.y + q.h / 2 - cy) <= GRID2.geoReach);
  },

  geothermalPower(b) {
    if (!b || b.type !== 'geothermal' || !b.built || b.off || this.buildingCorrupted(b)) return 0;
    const base = this.geoBoosted(b) ? GRID2.geoHot : GRID2.geoBase;
    return base * (1 + 0.15 * ((b.lv ?? 1) - 1));
  },

  canOverdrive(b) {
    return !!(b && b.built && OVERDRIVE_TYPES.includes(b.type));
  },

  toggleOverdrive(b) {
    if (this.over) return no('Oyun bitti');
    if (!this.canOverdrive(b)) return no('Bu santralde aşırı yük açılamaz');
    b.overdrive = !b.overdrive;
    if (!b.overdrive) b.odDays = 0;
    this.say(
      b.overdrive
        ? 'Santral aşırı yüke alındı: +%35 enerji verir, ancak sabaha kadar açık kalırsa yıpranır.'
        : 'Santral olağan yüke döndü.',
      b.overdrive ? 'warning' : 'info',
      b.x + 1, b.y + 1,
    );
    return { ok: true, overdrive: b.overdrive };
  },

  overdriveFx(b) {
    return b?.overdrive ? GRID2.overdriveMult : 1;
  },

  /** Sabah: aşırı yükte bırakılan santraller yıpranır, 2+ gün üst üste çalışırsa kıvılcım çıkarabilir. */
  grid2Dawn() {
    for (const b of this.buildings) {
      if (!b.built || !b.overdrive) continue;
      b.odDays = (b.odDays ?? 0) + 1;
      b.hp = Math.max(10, Math.round(b.hp - b.maxHp * GRID2.overdriveWear));
      if (b.odDays >= 2 && !(b.fire > 0) && !this.autohubGuardsGrid?.() && dice(this.seed, this.day * 47 + b.id * 13, 971) < GRID2.overdriveFire) {
        b.fire = 3;
        this.say('Aşırı yükte kalan santral kıvılcım çıkardı ve alev aldı!', 'critical', b.x + 1, b.y + 1);
      }
    }
  },

  grid2Lines(b) {
    if (!b?.built) return [];
    const out = [];
    if (b.type === 'geothermal') {
      out.push(this.geoBoosted(b)
        ? `Sıcak su / çatlak üstünde: +${Math.round(this.geothermalPower(b))} temiz enerji ve 10 kare kış ısıtması.`
        : `Jeotermal buhar: +${Math.round(this.geothermalPower(b))} temiz enerji (kaplıca/çatlak yakını +34 verir) ve 10 kare ısıtma.`);
    }
    if (b.overdrive) {
      out.push(`Aşırı yük açık (+%35 çıkış, üst üste ${b.odDays ?? 0} gün — sabah yıpranır).`);
    }
    return out;
  },
};
