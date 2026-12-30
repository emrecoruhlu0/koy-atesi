// Köy Nabzı ve Akıllı Sorun Tarayıcısı: büyüyen köylerdeki yangın, ağır hasar, elektriksiz makine, kış yakıtı, boş araştırma, salgın ve kullanılmayan lens gibi darboğazları öncelik sırasıyla ve harita konumuyla raporlar. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, MACHINE } from './data.js';

export const Planner = {
  /** Öncelikli köy sorunları listesi: [{ id, level, text, x, y }]. */
  villagePulse() {
    const out = [];
    const c = this.center ?? { x: 32, y: 32 };
    const add = (id, level, text, x = c.x, y = c.y) => out.push({ id, level, text, x, y });

    // 1) Aktif yangınlar
    const burning = this.buildings.filter((b) => b.built && b.fire > 0);
    if (burning.length) {
      add('fire', 'critical', `${burning.length} binada yangın var (${BUILDINGS[burning[0].type].name})!`, burning[0].x, burning[0].y);
    }

    // 2) Ağır hasarlı yapılar
    const hurt = this.buildings.filter((b) => b.built && b.maxHp > 0 && b.hp < b.maxHp * 0.5 && !this.isSoft?.(b.type));
    if (hurt.length) {
      add('breach', 'warning', `${hurt.length} bina ağır hasarlı (${BUILDINGS[hurt[0].type].name}).`, hurt[0].x, hurt[0].y);
    }

    // 3) Elektriksiz makineler
    const deadMac = this.buildings.filter((b) => b.built && !b.off && MACHINE[b.type] && (b.pw ?? 0) < 0.4);
    if (deadMac.length) {
      add('power', 'warning', `${deadMac.length} makine elektrik bekliyor (${BUILDINGS[deadMac[0].type].name}).`, deadMac[0].x, deadMac[0].y);
    }

    // 4) Kış/sonbahar yakıt uyarısı
    if ((this.season?.id === 'autumn' || this.season?.id === 'winter') && (this.res.wood ?? 0) + (this.res.coal ?? 0) * 2 < this.villagers.length * 4) {
      add('fuel', 'warning', 'Kışlık odun ve kömür stoku kritik düzeyde düşük!', c.x, c.y);
    }

    // 5) Boşta duran araştırma
    const lib = this.buildings.find((b) => b.built && (b.type === 'library' || b.type === 'university'));
    if (lib && !this.tech?.active && (this.openIdeas?.().length ?? 0) > 0) {
      add('tech', 'info', 'Bilge Evi boşta: yeni bir buluş seçebilirsin.', lib.x, lib.y);
    }

    // 6) Hastalar için yetersiz şifahane
    const sickN = this.villagers.filter((v) => v.sick).length;
    if (sickN > 0 && !this.has('infirmary') && !this.has('hospital')) {
      add('sick', 'warning', `${sickN} hasta köylü var ama Şifahane yok.`, c.x, c.y);
    }

    // 7) Bekleyen Kristal Lens
    if ((this.artisan?.lenses ?? 0) > 0) {
      const slot = this.buildings.find((b) => b.built && !b.lens && this.canFitLens?.(b)?.ok);
      if (slot) add('lens', 'info', `${this.artisan.lenses} Kristal Lens boşta: ${BUILDINGS[slot.type].name} üzerine takılabilir.`, slot.x, slot.y);
    }

    // 8) Bozuk (karanlık bulaşmış) üretim yapıları
    const darkB = this.buildings.find((b) => b.built && this.buildingCorrupted?.(b) && !this.isBarrier?.(b.type));
    if (darkB) {
      add('corrupt', 'warning', `${BUILDINGS[darkB.type].name} karanlık bulaşmış, verimi düşük.`, darkB.x, darkB.y);
    }

    return out.slice(0, 6);
  },

  /** Köy Ateşi ve Belediye bilgi satırı için kısa nabız özeti. */
  pulseSummaryLine() {
    const p = this.villagePulse();
    if (!p.length) return 'Köy nabzı: tüm sistemler dengeli ve sorunsuz çalışıyor.';
    return `Köy nabzı (${p.length} uyarı): ${p[0].text}`;
  },
};
