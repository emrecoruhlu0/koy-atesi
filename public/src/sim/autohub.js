// Otomasyon Merkezi (autohub): Modern Çağ akıllı kent yönetimi — Acil Müdahale, Sıfır Atık ve Akıllı Şebeke. Yöntemler World sınıfına eklenir (world.js sonu).
import { MODERN } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const AUTOHUB_MODES = {
  care: {
    name: 'Acil Müdahale',
    text: 'Yangınları otomatik söndürür, hasarlı binaları (+18 can/sn) onarır ve her sabah 2 hastayı iyileştirir.',
  },
  recycle: {
    name: 'Sıfır Atık',
    text: 'Her sabah +10 odun, +10 taş, +6 demir ve +15 kompost geri dönüştürür; ev çöpünü yarıya indirir.',
  },
  grid: {
    name: 'Akıllı Şebeke',
    text: 'Tüm işleri +%12 hızlandırır ve Aşırı Yükteki santrallerin yangın çıkarmasını engeller.',
  },
};

export const AUTOHUB = {
  baseRepair: 8,
  careRepair: 18,
  fireDouse: 1.5,
  careHeal: 2,
  gridWorkFx: 1.12,
  recycleWood: 10,
  recycleStone: 10,
  recycleIron: 6,
  recycleCompost: 15,
};

export const freshAutohub = () => ({ mode: 'care', repairs: 0, firesOut: 0 });

export const Autohub = {
  hasAutohub() {
    return this.buildings.some((b) => b.type === 'autohub' && b.built && !b.off && (b.pw ?? 0) >= MODERN.lit && !this.buildingCorrupted(b));
  },

  autohubMode() {
    const m = this.autohub?.mode;
    return AUTOHUB_MODES[m] ? m : 'care';
  },

  setAutohubMode(mode) {
    if (!AUTOHUB_MODES[mode]) return no('Geçersiz otomasyon modu');
    (this.autohub ??= freshAutohub()).mode = mode;
    return { ok: true, mode };
  },

  autohubWorkFx() {
    return this.hasAutohub() && this.autohubMode() === 'grid' ? AUTOHUB.gridWorkFx : 1;
  },

  autohubGuardsGrid() {
    return this.hasAutohub() && this.autohubMode() === 'grid';
  },

  /** Saniyede bir: elektrikli Otomasyon Merkezi yangın söndürür ve hasarlı binaları onarır. */
  autohubTick() {
    if (this.over || !this.hasAutohub()) return;
    const st = (this.autohub ??= freshAutohub());
    const care = this.autohubMode() === 'care';
    let doused = 0;
    for (const b of this.buildings) {
      if (!b.built || !(b.fire > 0)) continue;
      b.fire = Math.max(0, b.fire - (care ? AUTOHUB.fireDouse * 2 : AUTOHUB.fireDouse));
      if (b.fire === 0) st.firesOut = (st.firesOut ?? 0) + 1;
      if (++doused >= 2) break;
    }
    let fixed = 0;
    const healAmt = care ? AUTOHUB.careRepair : AUTOHUB.baseRepair;
    for (const b of this.buildings) {
      if (!b.built || b.hp >= b.maxHp || b.fire > 0) continue;
      b.hp = Math.min(b.maxHp, b.hp + healAmt);
      st.repairs = (st.repairs ?? 0) + 1;
      if (++fixed >= (care ? 3 : 2)) break;
    }
  },

  autohubDawn() {
    if (!this.hasAutohub()) return;
    const m = this.autohubMode();
    if (m === 'care') {
      let left = AUTOHUB.careHeal;
      for (const v of this.villagers) {
        if (v.sick && left > 0) {
          left--;
          this.recover(v);
        }
      }
    } else if (m === 'recycle') {
      this.gain('wood', AUTOHUB.recycleWood);
      this.gain('stone', AUTOHUB.recycleStone);
      this.gain('iron', AUTOHUB.recycleIron);
      this.compost = (this.compost ?? 0) + AUTOHUB.recycleCompost;
      for (const h of this.homes ?? []) if (h.trash > 0) h.trash = Math.floor(h.trash * 0.5);
    }
  },

  autohubLines(b) {
    if (!b?.built || b.type !== 'autohub') return [];
    if ((b.pw ?? 0) < MODERN.lit) return ['Elektrik kesik: akıllı kent otomasyonu beklemede.'];
    const m = this.autohubMode(), def = AUTOHUB_MODES[m], st = this.autohub ?? freshAutohub();
    return [
      `Etkin düzen: ${def.name} — ${def.text}`,
      `Otomatik müdahale kaydı: ${st.firesOut ?? 0} yangın söndürüldü, ${st.repairs ?? 0} onarım döngüsü.`,
    ];
  },
};
