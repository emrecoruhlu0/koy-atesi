// Üniversite bölümleri ve diplomalı meslekler. Yöntemler World sınıfına eklenir (world.js sonu).
import { DEGREES, STUDY, TRADES } from './data.js';

export const Scholars = {
  /** Bu diplomadan kaç kişi var? Sabahları sayılır. */
  skilled(k) { return this.city?.skilled?.[k] ?? 0; },
  /** Diplomalıların köye katkısı: 1 + kişi × pay, en çok most kişi sayılır. */
  degreeFx(k) { return 1 + Math.min(DEGREES[k].most, this.skilled(k)) * DEGREES[k].fx; },
  studentsOf(b) { return this.villagers.filter((v) => v.study?.at === b.id); },
  wages() { return Object.keys(DEGREES).reduce((s, k) => s + this.skilled(k), 0) * STUDY.wage; },
  setCourse(b, k) { if (b.type !== 'university' || !b.built) return { ok: false, reason: 'Üniversite gerekli' }; if (k && !DEGREES[k]) return { ok: false, reason: 'Böyle bir bölüm yok' }; b.course = k || null; return { ok: true }; },
  /** Bölüme en yatkın, diplomasız yetişkin. */
  freshman(k) {
    const list = this.villagers.filter((v) => !this.isChild(v) && !this.isElder(v) && !v.guard && !v.sick && !v.degree && !v.study), good = (v) => (v.skill[DEGREES[k].skill] ?? 0) + (v.genes?.wit?.[0] ?? 0) * 10 + (v.genes?.wit?.[1] ?? 0) * 10;
    return list.sort((a, b) => good(b) - good(a) || a.id - b.id)[0] ?? null;
  },
  studyDawn() {
    for (const v of this.villagers) if (v.study) {
      const b = this.byId.get(v.study.at); if (!b?.built) { delete v.study; continue; } if (this.buildingCorrupted(b) || --v.study.left > 0) continue;
      v.degree = v.study.k; delete v.study; const name = DEGREES[v.degree].name; this.remember(v, `${name} diploması aldı`); this.say(`${this.tag(v)} üniversiteyi bitirdi: köyün ${name.toLocaleLowerCase('tr')} sayısı arttı.`, 'good', b.x + 1, b.y + 2);
    }
    for (const b of this.buildings) if (b.type === 'university' && b.built && b.course && !this.buildingCorrupted(b)) {
      for (let n = this.studentsOf(b).length; n < STUDY.seats && this.res.gold >= STUDY.fee; n++) { const v = this.freshman(b.course); if (!v) break; this.res.gold -= STUDY.fee; v.study = { at: b.id, k: b.course, left: STUDY.days }; }
    }
    if (!this.city) return; const n = {}; for (const v of this.villagers) if (v.degree) n[v.degree] = (n[v.degree] ?? 0) + 1; this.city.skilled = n;
    let cure = n.doctor ?? 0; for (const v of this.villagers) if (v.sick && cure > 0) { cure--; v.sick = 0; this.recover(v); }
  },
  /** Mühendis atölyede ve şantiyede hızlıdır. */
  degreeWork(v, kind) { return v.degree === 'engineer' && (kind === 'craft' || kind === 'build') ? STUDY.hand : v.degree === 'teacher' && kind === 'lore' ? STUDY.hand : 1; },
  scholarLines(b) {
    if (b.type !== 'university' || !b.built) return []; const list = this.studentsOf(b);
    return [b.course ? `${DEGREES[b.course].school} bölümü açık. ${list.length ? `Okuyanlar: ${list.map((v) => `${v.name} (${v.study.left} gün)`).join(', ')}.` : this.res.gold < STUDY.fee ? `Yeni öğrenci için ${STUDY.fee} altın gerekli.` : 'Yarın sabah öğrenci alır.'}` : 'Bölüm seçilmedi. Aşağıdan seçersen köylüler diploma almaya başlar.'];
  },
};
export const degreeSkill = (k) => TRADES[DEGREES[k].skill];
