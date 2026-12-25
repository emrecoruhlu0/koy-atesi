// Çağlar: hedefler, çağ atlama, seçilen yol ve araştırma sırası. Yöntemler World sınıfına eklenir (world.js sonu).
import { AGES, AGE, PATHS, TECHS, SOURCE } from './data.js';

/** Hedef türleri: köyün şu anki durumu. */
const COUNT = {
  has: (w, t) => w.buildings.filter((b) => b.built && t.split('|').includes(b.type)).length,
  pop: (w) => w.villagers.length,
  tech: (w) => w.tech.done.length,
  master: (w) => w.villagers.filter((v) => (w.bestSkill(v)?.rank ?? 0) >= 3).length,
  table: (w) => w.table?.kinds ?? 0,
  level: (w) => w.buildings.reduce((s, b) => s + (w.isBarrier(b.type) ? 0 : b.lv - 1), 0),
  core: (w) => w.cores.filter((c) => c.hp <= 0).length + (w.free?.closed ?? 0),
  rank: (w) => w.city.rank,
  power: (w) => Math.round(w.buildings.reduce((s, b) => s + (b.built ? SOURCE[b.type]?.make ?? 0 : 0), 0)),
  line: (w) => w.lines.length,
  native: (w) => w.villagers.filter((v) => w.tree[v.id]?.p?.length).length,
};

export const Ages = {
  walks(path) { return this.paths.includes(path); },
  /** Bu çağın hedefleri ve durumu. Son çağda boş liste. */
  ageGoals() {
    return (AGES[this.age].goals ?? []).map((g) => { const now = COUNT[g.kind](this, g.of); return { ...g, now: Math.min(now, g.need), done: now >= g.need }; });
  },
  /** Bir sonraki çağa geçilebilir mi? */
  canAdvance() {
    const next = AGES[this.age + 1], done = this.ageGoals().filter((g) => g.done).length, need = AGES[this.age].enough;
    if (!next || this.over) return { ok: false, reason: 'Son çağdasın', done: 0, need: 0 };
    return { ok: done >= need, reason: done >= need ? undefined : `${need - done} hedef daha gerek`, done, need };
  },
  /** Çağ atlar ve o çağın üç yolundan birini kalıcı olarak seçer. */
  advance(path) {
    const c = this.canAdvance(), next = AGES[this.age + 1];
    if (!c.ok) return c;
    if (PATHS[path]?.age !== this.age + 1) return { ok: false, reason: 'Bir yol seç' };
    this.age++; this.paths.push(path);
    for (const [k, n] of Object.entries(next.gift)) this.gain(k, n);
    this.refit(); this.refreshLight();
    this.mood(AGE.mood);
    for (const v of this.villagers) if (!this.isChild(v)) this.remember(v, `${next.name} başladı`);
    this.chronicle(`${next.name} başladı. Köy ${PATHS[path].name} yolunu seçti.`, PATHS[path].icon);
    this.say(`${next.name} başladı! Köy ${PATHS[path].name} yolunu seçti.`, 'good', ...this.placeOf());
    this.emit({ type: 'age', x: this.center.x + 1.5, y: this.center.y + 1.5 });
    return { ok: true };
  },
  /** Hedefler tamamlanınca bir kez haber verir. */
  watchAge() {
    if (this.told > this.age || !this.canAdvance().ok) return;
    this.told = this.age + 1;
    this.say(`${AGES[this.age + 1].name} için hazırsınız. Gelişim ekranından yolunu seç.`, 'good', ...this.placeOf());
    this.emit({ type: 'idea' });
  },

  // ---------- araştırma sırası ----------
  /** Buluşu sıraya ekler; önkoşulu eksikse önce onu ekler. Sıradaysa çıkarır. */
  queueTech(id) {
    const q = this.tech.queue, t = TECHS[id];
    if (!t || this.knows(id) || this.tech.active === id) return false;
    if (q.includes(id)) this.tech.queue = q.filter((k) => k !== id && TECHS[k].needs !== id && TECHS[k].also !== id); // ona bağlı olan da çıkar
    else { if (t.rival && (this.knows(t.rival) || q.includes(t.rival))) return false; for (const k of this.missing(id)) if (this.tech.active !== k && !q.includes(k)) this.queueTech(k); this.tech.queue.push(id); }
    return true;
  },
  /** Bilge Evi boşalınca sıradaki buluşa geçer. Malzemesi yetmeyen beklerken arkadaki uygun buluş öne geçebilir. */
  runQueue() {
    const t = this.tech;
    if (!t.queue.length || t.active) return;
    t.queue = t.queue.filter((id) => !this.knows(id));
    const id = t.queue.find((k) => this.canResearch(k).ok);
    if (id) { this.research(id); this.say(`Bilgeler sıradaki buluşa geçti: ${TECHS[id].name}.`, 'info', ...this.placeOf('library')); }
  },
};
