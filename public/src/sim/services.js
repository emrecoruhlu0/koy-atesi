// Belediye hizmetleri: bütçe, çöp ve yolu kapalı şantiyeler. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, SERVICES, BUDGET, TRASH } from './data.js';

const gap = (a, b) => Math.hypot(Math.max(0, a.x - b.x - b.w + 1, b.x - a.x - a.w + 1), Math.max(0, a.y - b.y - b.h + 1, b.y - a.y - a.h + 1));

export const Services = {
  // ---------- bütçe ----------
  /** Hizmetin bugün işleyen düzeyi. Hazine yetmediyse 0. */
  serves(id) { return this.civic && this.city.poor !== this.day ? this.city.budget?.[id] ?? 0 : 0; },
  /** Hizmetin etkisi: 1 + düzey × pay. */
  serviceFx(id) { return 1 + this.serves(id) * SERVICES[id].fx; },
  get serviceMost() { return this.civic ? Math.min(BUDGET.most, Math.max(1, this.city.rank)) : 0; },
  serviceCost(id, lv = this.city.budget?.[id] ?? 0) { return Math.round(lv * BUDGET.cost * this.villagers.length); },
  servicesCost() { return Object.keys(SERVICES).reduce((s, id) => s + this.serviceCost(id), 0); },
  setService(id, lv) {
    if (!this.civic) return { ok: false, reason: 'Belediye gerekli' }; if (lv < 0 || lv > this.serviceMost) return { ok: false, reason: 'Rütbe yükselince artar' };
    (this.city.budget ??= {})[id] = lv; return { ok: true };
  },

  // ---------- çöp ----------
  /** Çöp Kasaba'dan sonra birikir. */
  get litters() { return this.civic && this.city.rank >= TRASH.rank; },
  trashWorth(b) { return b.trash ? -Math.min(TRASH.most, b.trash * TRASH.worth) : 0; },
  trashRisk(h) { return h?.trash ? 1 + Math.min(0.5, h.trash * TRASH.risk) : 1; },
  binsOf(b) { return Math.round(TRASH.load * (1 + 0.5 * (b.lv - 1))); },
  /** Sabah: evler çöp çıkarır, bütçe ve Temizlik Ocakları toplar. */
  trashDawn() {
    const homes = this.homes; if (!this.litters) return; const sweep = this.serves('clean') * TRASH.sweep; let got = 0;
    for (const b of homes) { b.trash = Math.max(0, Math.min(TRASH.full, (b.trash ?? 0) + this.residents(b).length * TRASH.each - sweep)); }
    for (const o of this.buildings) if (o.type === 'cleaner' && o.built && !this.buildingCorrupted(o)) {
      let left = this.binsOf(o); for (const b of homes.filter((b) => b.trash > 0 && gap(b, o) <= TRASH.reach).sort((p, q) => q.trash - p.trash)) { const n = Math.min(left, b.trash); b.trash -= n; left -= n; got += n; if (left <= 0) break; }
      o.took = this.binsOf(o) - left;
    }
    this.city.took = got; if (got) this.addCompost?.(got); if (got && this.knows('recycling')) { const n = Math.floor(got * TRASH.reuse); this.gain('wood', n); this.gain('iron', Math.floor(n / 2)); }
    const bad = homes.filter((b) => b.trash >= TRASH.stink); if (bad.length > homes.length / 4 && (this.city.toldTrash ?? -9) < this.day - 4) { this.city.toldTrash = this.day; this.say(`${bad.length} evin önünde çöp birikti: değerleri düşüyor, hastalık artıyor. Temizlik Ocağı kur ya da temizlik bütçesini artır.`, 'warning', bad[0].x + 1, bad[0].y + 1); }
  },

  // ---------- yolu kapalı şantiye ----------
  /** Gündüz arada bir: köy ateşinden ulaşılamayan şantiyeyi işaretler ve bir kez haber verir. */
  siteWatch() {
    if (this.phase !== 'day' || Math.floor(this.now) % BUDGET.look) return; const shut = [];
    for (const b of this.buildings) { if (b.built || b.progress > 0) { if (b.noway) delete b.noway; continue; } if (this.fromFire(b)) delete b.noway; else if (!b.noway) { b.noway = 1; shut.push(b); } } // ilk bakışta işaretlenir, sürerse haber olur
    const old = this.buildings.filter((b) => !b.built && b.noway && !shut.includes(b) && b.noway < 2); if (!old.length) return;
    for (const b of old) b.noway = 2; const b = old[0]; this.say(old.length > 1 ? `${old.length} şantiyeye yol yok, köylüler ulaşamıyor. Arada boşluk bırak ya da Geçit kur.` : `${BUILDINGS[b.type].name} şantiyesine yol yok, köylüler ulaşamıyor. Yanında boşluk aç ya da Geçit kur.`, 'warning', b.x + b.w / 2, b.y + b.h / 2);
  },
};
