// Büyük Eser Ahengi ve 5 Aktif Mucize: 2 veya daha fazla aşamalı Büyük Eser (sunspire, citadel, forum, lifetree, greatwheel) kurulunca Ahenk pasif bonusu açılır; her eser 5 günde bir kendine özgü Aktif Mucize tetikleyebilir. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, GRID, WONDERS } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const WONDER2 = {
  cooldown: 5,
  resonanceWorkPer: 0.04,
  resonanceLorePer: 0.05,
  sunspireCoreDmg: 90,
  citadelGuardFx: 1.2,
  wheelWorkFx: 1.25,
};

export const WONDER_MIRACLES = {
  sunspire: { name: 'Güneş Patlaması', desc: '9 kare çevreyi arındırır ve tüm karanlık çekirdekleri 90 ışık hasarıyla yakar.' },
  citadel: { name: 'Hisar Yemini', desc: 'Tüm bekçileri tamamen iyileştirir ve bu gece +%20 saldırı gücü verir.' },
  forum: { name: 'Uluslar Zirvesi', desc: 'Tüm komşularla +10 dostluk, +40 altın ve +8 moral kazandırır.' },
  lifetree: { name: 'Hayat Baharı', desc: 'Tüm hastaları anında iyileştirir, tarlalara +15 toprak gücü ve +15 şifalı ot verir.' },
  greatwheel: { name: 'Ebedî Çark', desc: 'Bugün tüm atölye ve işleri +%25 hızlandırır ve bütün volanları tamamen doldurur.' },
};

export const freshWonder2 = () => ({
  lastInvoke: {},     // wonderType -> day
  citadelDay: -1,
  wheelDay: -1,
  invocations: 0,
});

export const Wonder2 = {
  /** En az 1. aşamayı bitirmiş benzersiz Büyük Eser sayısı. */
  completedWonders() {
    let n = 0;
    for (const k of Object.keys(WONDERS)) if (this.wonderOf(k) >= 1) n++;
    return n;
  },

  /** 2+ Büyük Eser varken her ek eser için +%4 iş hızı, +%5 araştırma hızı (Büyük Eser Ahengi). */
  wonderResonanceWorkFx() {
    const extra = Math.max(0, this.completedWonders() - 1);
    const wheel = this.wonder2?.wheelDay === this.day ? WONDER2.wheelWorkFx : 1;
    return (1 + extra * WONDER2.resonanceWorkPer) * wheel;
  },

  wonderResonanceLoreFx() {
    const extra = Math.max(0, this.completedWonders() - 1);
    return 1 + extra * WONDER2.resonanceLorePer;
  },

  wonderMiracleGuardFx() {
    return this.wonder2?.citadelDay === this.day ? WONDER2.citadelGuardFx : 1;
  },

  canInvokeWonder(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || !WONDER_MIRACLES[b.type]) return no('Büyük Eser seçilmeli');
    if ((b.stage ?? 0) < 1) return no('En az 1. aşaması tamamlanmalı');
    if (this.buildingCorrupted(b)) return no('Karanlık bulaşmış eserde mucize açılamaz');
    const w2 = this.wonder2 ?? freshWonder2();
    const last = w2.lastInvoke?.[b.type] ?? -99;
    const wait = last + WONDER2.cooldown - this.day;
    if (wait > 0) return no(`Sonraki mucize için ${wait} gün beklenmeli`);
    return { ok: true, def: WONDER_MIRACLES[b.type] };
  },

  invokeWonder(b) {
    const c = this.canInvokeWonder(b);
    if (!c.ok) return c;
    const w2 = (this.wonder2 ??= freshWonder2());
    (w2.lastInvoke ??= {})[b.type] = this.day;
    w2.invocations = (w2.invocations ?? 0) + 1;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;

    if (b.type === 'sunspire') {
      this.eachTile(b.x + 1, b.y + 1, 9, (i) => { if (this.corrupt[i]) this.cleanseAt(i, true); });
      for (const core of this.cores ?? []) if (core.hp > 0) this.hurtCore(core, WONDER2.sunspireCoreDmg);
      this.emit({ type: 'purify', x: cx, y: cy, radius: 9 });
      this.say('Güneş Patlaması! Çevre arındı ve tüm karanlık çekirdekler güneş ateşiyle kavruldu!', 'good', cx, cy);
    } else if (b.type === 'citadel') {
      w2.citadelDay = this.day;
      for (const v of this.villagers) if (v.guard) { v.hp = this.maxHp(v); v.rest = false; }
      this.emit({ type: 'citadel', x: cx, y: cy });
      this.say('Hisar Yemini ilan edildi! Tüm bekçiler şifa buldu ve bu gece +%20 sert vuracak!', 'good', cx, cy);
    } else if (b.type === 'forum') {
      for (const a of this.allies ?? []) this.shiftBond(a, 10);
      this.gain('gold', 40);
      this.mood(8);
      this.emit({ type: 'fest', x: cx, y: cy });
      this.say('Uluslar Zirvesi toplandı! Tüm komşularla +10 dostluk, +40 altın ve +8 moral!', 'good', cx, cy);
    } else if (b.type === 'lifetree') {
      for (const v of this.villagers) { if (v.sick) this.recover?.(v); v.hp = this.maxHp(v); }
      for (const f of this.buildings) if (f.built && (f.type === 'farm' || f.type === 'garden')) f.soilFert = Math.min(125, (f.soilFert ?? 100) + 15);
      this.gain('herb', 15);
      this.emit({ type: 'mend', x: cx, y: cy, radius: 7 });
      this.say('Hayat Baharı açtı! Tüm hastalar iyileşti, tarlalar tazelendi ve +15 şifalı ot toplandı!', 'good', cx, cy);
    } else if (b.type === 'greatwheel') {
      w2.wheelDay = this.day;
      for (const fl of this.buildings) if (fl.built && fl.type === 'flywheel') fl.charge = GRID.store;
      this.emit({ type: 'age', x: cx, y: cy });
      this.say('Ebedî Çark hızlandı! Bugün tüm işler +%25 hızlı ve bütün volanlar tam dolu!', 'good', cx, cy);
    }
    this.chronicle(`${BUILDINGS[b.type].name} mucizesi (${c.def.name}) gerçekleşti.`, 'summer');
    return { ok: true, kind: b.type };
  },

  wonder2Lines(b) {
    if (!b?.built || !WONDER_MIRACLES[b.type]) return [];
    const out = [];
    const n = this.completedWonders();
    if (n >= 2) {
      out.push(`Büyük Eser Ahengi (${n} eser): +%${(n - 1) * 4} iş hızı ve +%${(n - 1) * 5} araştırma.`);
    }
    const m = WONDER_MIRACLES[b.type];
    const last = this.wonder2?.lastInvoke?.[b.type] ?? -99;
    const wait = Math.max(0, last + WONDER2.cooldown - this.day);
    out.push(`Aktif mucize — ${m.name}: ${wait > 0 ? `${wait} gün sonra hazır` : (b.stage ?? 0) >= 1 ? 'hazır' : '1. aşama gerekli'}.`);
    return out;
  },
};
