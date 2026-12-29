// Boylar (hanedanlar), kuşaktan kuşağa güçlenen usta yadigârları ve ünvanlı köy kahramanları.
import { DYNASTY, DYNASTY_KINDS, HERO_TITLES } from './data.js';

export const Dynasties = {
  /** Yadigâr çarpanı: her kuşakta +%5, en çok 3 kuşak (+%15). */
  heirFx(v, k) {
    if (v?.heir?.k !== k) return 1;
    return 1 + DYNASTY.heirStep * Math.min(DYNASTY.heirMax, v.heir.gen ?? 1);
  },

  /** Köylüyü kahraman ilan eder; bir kişi bir kez ünvan alır. */
  crownHero(v, deed) {
    if (!v || v.hp <= 0 || this.isChild(v) || v.hero) return false;
    const title = HERO_TITLES[deed] ?? HERO_TITLES.vigil;
    v.hero = { deed, title, day: this.day };
    this.mood(DYNASTY.heroMood);
    this.remember(v, `${title} ünvanını kazandı`);
    this.chronicle(`${this.tag(v)} "${title}" ünvanıyla köy kahramanı oldu.`, 'defence');
    this.say(`${this.tag(v, true)} artık köyün kahramanı: ${title}!`, 'good', v.x, v.y);
    this.emit({ type: 'rank', x: v.x, y: v.y });
    return true;
  },

  /** Kahramanın kendisine ve 4.5 kare çevresindeki bekçilere verdiği cesaret. */
  heroAura(v) {
    if (v.hero) return DYNASTY.heroSelf;
    if (!v.guard) return 1;
    const inspired = this.villagers.some((h) => h.hero && h.hp > 0 && !h.inside && Math.hypot(h.x - v.x, h.y - v.y) <= DYNASTY.auraReach);
    return inspired ? DYNASTY.heroNear : 1;
  },

  /** Kahraman ölünce adı Anıt Taşı'na kazınır ve sabah moralini kalıcı artırır. */
  heroMemorial(v) {
    if (!v?.hero) return;
    this.fallenHeroes.push({ id: v.id, name: this.fullName(v), title: v.hero.title, day: this.day });
    if (this.fallenHeroes.length > 12) this.fallenHeroes.shift();
    this.chronicle(`Kahraman ${this.tag(v)} (${v.hero.title}) anıta kazındı.`, 'mood');
  },

  /** Bu soy tanınmış bir boy mu? */
  dynastyOf(clan) {
    return clan ? this.dynasties?.find((d) => d.clan === clan) ?? null : null;
  },

  /** Boyun çalışma hızına katkısı. */
  dynastyFx(v, kind) {
    const d = this.dynastyOf(v?.clan);
    if (!d) return 1;
    const info = DYNASTY_KINDS[d.ethos];
    return info?.kinds?.includes(kind) ? 1 + info.fx : 1;
  },

  /** Savaşçı boyun dövüş gücü katkısı. */
  dynastyFury(v) {
    const d = this.dynastyOf(v?.clan);
    return d?.ethos === 'martial' ? 1 + DYNASTY_KINDS.martial.fx : 1;
  },

  /** Sabah: kıdemli bekçileri kahraman yapar ve köklü aileleri Boy mertebesine yükseltir. */
  dynastyDawn() {
    for (const v of this.adults) {
      if (v.guard && !v.hero && (v.nights ?? 0) >= DYNASTY.heroNights) this.crownHero(v, 'vigil');
    }
    const map = new Map();
    for (const v of this.villagers) {
      if (!v.clan) continue;
      let q = map.get(v.clan);
      if (!q) { q = { clan: v.clan, pop: 0, masters: 0, heroes: 0, coins: 0, ethosVotes: { martial: 0, craft: 0, earth: 0, lore: 0 } }; map.set(v.clan, q); }
      q.pop++;
      q.coins += v.coin ?? 0;
      if (v.hero) { q.heroes++; q.ethosVotes.martial += 4; }
      if (v.guard) q.ethosVotes.martial += 1 + this.rank(v, 'guard');
      const best = this.bestSkill(v);
      if (best) {
        if (best.rank >= 3) q.masters++;
        const e = best.kind === 'guard' ? 'martial' : best.kind === 'craft' || best.kind === 'build' ? 'craft' : best.kind === 'lore' || best.kind === 'mana' || best.kind === 'heal' ? 'lore' : 'earth';
        q.ethosVotes[e] += best.rank + 1;
      }
    }
    for (const t of Object.values(this.tree)) if (t.d && t.c && map.has(t.c)) map.get(t.c).ancestors = (map.get(t.c).ancestors ?? 0) + 1;

    const prev = new Set((this.dynasties ?? []).map((d) => d.clan));
    const next = [...map.values()]
      .map((q) => {
        const score = q.pop * 2 + q.masters * 4 + q.heroes * 5 + Math.min(4, Math.floor(q.coins / 25)) + Math.min(4, q.ancestors ?? 0);
        const ethos = Object.entries(q.ethosVotes).sort((a, b) => b[1] - a[1])[0][0];
        return { clan: q.clan, score, pop: q.pop, masters: q.masters, heroes: q.heroes, ethos };
      })
      .filter((q) => q.pop >= 2 && q.score >= DYNASTY.need)
      .sort((a, b) => b.score - a.score || (a.clan < b.clan ? -1 : 1))
      .slice(0, DYNASTY.max);

    this.dynasties = next;
    for (const d of next) if (!prev.has(d.clan)) {
      const k = DYNASTY_KINDS[d.ethos];
      this.chronicle(`${d.clan} ailesi "${k.name}" olarak boy sancağı açtı.`, 'pop');
      this.say(`${d.clan} ailesi köklü bir boy oldu: ${k.name} (${k.text}).`, 'good', ...this.placeOf());
    }
  },

  /** Köylü bilgi kartı için kahramanlık ve boy satırları. */
  dynastyLines(v) {
    const out = [];
    if (v.hero) out.push(`★ Kahraman: ${v.hero.title}. Yakındaki bekçilere cesaret verir.`);
    const d = this.dynastyOf(v.clan);
    if (d) {
      const k = DYNASTY_KINDS[d.ethos];
      out.push(`Boyu: ${d.clan} Boyu (${k.name} — ${k.text}).`);
    }
    return out;
  },

  /** Anıt Taşı bilgi kartı için boylar ve şehit kahramanlar özeti. */
  monumentLines() {
    const out = [];
    if (this.dynasties?.length) {
      out.push(`Köklü boylar: ${this.dynasties.map((d) => `${d.clan} (${DYNASTY_KINDS[d.ethos].name})`).join(', ')}.`);
    }
    if (this.fallenHeroes?.length) {
      out.push(`Anıta kazınan kahramanlar: ${this.fallenHeroes.map((h) => `${h.name} (${h.title})`).join(', ')}.`);
    }
    return out;
  },
};
