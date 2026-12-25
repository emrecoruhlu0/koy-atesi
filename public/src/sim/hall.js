// Köy Odası: akşam gerçekten toplanan köylüler, konu, konuşmalar ve sabaha kalan etkisi. Yöntemler World sınıfına eklenir (world.js sonu).
import { HALL, THEMES, TALK, VILLAGER, TECHS, TRADES, CRAFT, LORE } from './data.js';
import { rectDist } from './path.js';
import { genitive } from './ideas.js';

const pick = (seed, a, b, n) => { let h = Math.imul(seed ^ 0x2c1b3c6d, 374761393) ^ Math.imul(a + 31, 668265263) ^ Math.imul(b + 17, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) % n; };

export const Hall = {
  get halls() { return this.buildings.filter((b) => b.type === 'tavern' && b.built); },
  /** Akşam olunca her oda bir konu seçer ve sandalye sayısı kadar köylüyü çağırır. Dün gelmeyenler önce gelir. */
  hallDusk() {
    const taken = new Set();
    for (const b of this.halls) {
      const free = this.adults.filter((v) => !v.guard && !v.sick && !v.rest && !v.away && !v.mage && v.job?.kind !== 'scout' && !taken.has(v.id) && this.canReach(v, b)
        && rectDist(Math.floor(v.x), Math.floor(v.y), b) / (VILLAGER.speed * this.paceOf(v)) < HALL.walk);
      const last = new Set(b.eve?.guests), call = free.sort((p, q) => last.has(p.id) - last.has(q.id) || p.id - q.id).slice(0, this.perk(b, 'seats'));
      for (const v of call) { taken.add(v.id); v.hall = b.id; v.hallDay = this.day; }
      b.eve = { day: this.day, theme: null, guests: [], say: [], next: 0, done: false };
    }
  },
  invited(v) { return v.hallDay === this.day && this.byId.get(v.hall)?.built === true && this.phase !== 'day'; },
  /** Akşam odaya çağrılan köylünün gideceği yer. Gece bastırdıysa evine döner. */
  hallFor(v) { return this.phase === 'dusk' && this.invited(v) && !v.rest ? this.byId.get(v.hall) : null; },
  sitDown(v, b) { const e = b.eve; if (e?.day === this.day && !e.guests.includes(v.id)) e.guests.push(v.id); },
  hallGuests(b) { return (b.eve?.guests ?? []).map((id) => this.person(id)).filter((v) => v && v.inside === b.id); },
  setTheme(b, id) { if (id && !THEMES[id]) return false; if (id) b.theme = id; else delete b.theme; if (b.eve?.day === this.day && !b.eve.say.length) b.eve.theme = null; return true; },
  /** Konu: oyuncunun seçtiği uygunsa o, değilse köyün derdi. */
  themeOf(b, guests) {
    const fits = (id) => ({
      mourn: () => this.villagers.some((v) => v.grief >= this.day),
      raid: () => this.lastLosses > 0 || b.theme === 'raid',
      lore: () => this.has('library') && (!!this.tech.active || this.openIdeas().length > 0),
      lesson: () => guests.some((v) => (this.bestSkill(v)?.rank ?? 0) >= 3),
      love: () => !!this.couple(guests),
      tale: () => this.chron.length > 2,
      song: () => true,
    })[id]();
    if (b.theme && fits(b.theme)) return b.theme;
    if (fits('mourn')) return 'mourn';
    if (fits('raid')) return 'raid';
    const rest = ['lore', 'lesson', 'love', 'tale', 'song'].filter(fits); return rest[pick(this.seed, this.day, b.id, rest.length)];
  },
  /** Odadaki iki bekâr: birbirine uygun ilk çift. */
  couple(guests) { for (const a of guests) for (const b of guests) if (a.id < b.id && !a.mate && !b.mate && this.canWed(a, b).ok) return [a, b]; return null; },
  /** Saniyede bir: oturanlar sırayla konuşur. */
  hallTick() {
    if (this.phase === 'day') return;
    for (const b of this.halls) {
      const e = b.eve; if (!e || e.day !== this.day || e.done || this.now < e.next) continue;
      const g = this.hallGuests(b); if (g.length < 2) continue;
      if (!e.theme) { e.theme = this.themeOf(b, g); if (e.theme === 'love') e.pair = this.couple(g).map((v) => v.id); }
      if (e.say.length >= HALL.lines) { e.done = true; continue; }
      const n = e.say.length, last = e.say.at(-1)?.id, line = this.talk(b, e, g, n, last); if (!line) { e.done = true; continue; }
      e.say.push(line); e.next = this.now + HALL.beat;
    }
  },
  /** Sıradaki söz: { id, n, t }. Köyde gerçekten olanlardan söz ederler. */
  talk(b, e, g, n, last) {
    const others = g.filter((v) => v.id !== last), lead = { lesson: () => [...g].sort((p, q) => (this.bestSkill(q)?.xp ?? this.rank(q, q.trade) ?? 0) - (this.bestSkill(p)?.xp ?? this.rank(p, p.trade) ?? 0))[0], tale: () => [...g].sort((p, q) => p.born - q.born)[0], love: () => this.person(e.pair?.[n % 2]) }[e.theme]?.();
    const v = lead && (n % 2 === 0 || e.theme === 'love') && lead.inside === b.id ? lead : others[pick(this.seed, this.day * 40 + n, b.id, others.length)]; if (!v) return null;
    const o = g.filter((q) => q !== v)[pick(this.seed, this.day * 40 + n, b.id + 7, g.length - 1)], c = this.talkFacts(e, v, o), bank = [...(n === 0 ? TALK[e.theme].open : n >= HALL.lines - 1 ? TALK.close : TALK[e.theme].say)], used = new Set(e.say.map((q) => q.t));
    for (let k = 0; k < bank.length; k++) {
      const t = bank[(pick(this.seed, this.day * 40 + n, 3, bank.length) + k) % bank.length].replace(/\{(\w+)\}/g, (m, q) => c[q] ?? '\u0000');
      if (!t.includes('\u0000') && !used.has(t)) return { id: v.id, n: v.name, t };
    }
    return null;
  },
  /** Sözlerin içine giren gerçek bilgiler; olmayan bilgi o sözü eler. */
  talkFacts(e, v, o) {
    const s = this.bestSkill(v), tech = this.tech.active ?? this.tech.queue[0] ?? this.openIdeas()[0], dead = this.villagers.length && Object.values(this.tree).filter((t) => t.d && this.day - t.d <= 3).at(-1), old = this.chron.filter((q) => q.day < this.day - 1), ch = old.length ? old[pick(this.seed, this.day + e.say.length, 5, old.length)] : null;
    const low = (x) => x.toLocaleLowerCase('tr'), from = (this.forecast?.from ?? []).map((id) => this.cores.find((c) => c.id === id)).find((c) => c?.hp > 0), tower = [...this.buildings].filter((b) => b.kills > 3).sort((p, q) => q.kills - p.kills)[0];
    return { o: o?.name, os: o && `${o.name}${genitive(o.name)}`, trade: s?.rank >= 3 ? TRADES[s.kind] : undefined, tech: tech && TECHS[tech].name, dead: dead?.n, deads: dead && `${dead.n}${genitive(dead.n)}`, story: ch && ch.text.replace(/\.$/, ''), ago: ch && String(this.day - ch.day), way: from && this.approach(from), lord: this.lord?.name, killed: this.report?.killed ? String(this.report.killed) : undefined, kills: tower && String(tower.kills),
      season: low(this.season.name), left: String(this.seasonLeft), meal: this.table?.kinds >= 3 ? 'çeşit çeşit' : undefined, folk: String(this.villagers.length), craft: this.buildings.some((b) => CRAFT[b.type]) ? 'atölye' : undefined, cores: String(this.cores.filter((c) => c.hp > 0).length) };
  },
  /** Sabah: akşamki toplantının etkisi. Oturan kimse yoksa 0 döner. */
  hallDawn() {
    let sat = 0;
    for (const b of this.halls) {
      const e = b.eve; if (!e || e.day !== this.day - 1) continue;
      const g = e.guests.map((id) => this.person(id)).filter(Boolean); sat += g.length; if (g.length < 2 || !e.theme) continue;
      const T = THEMES[e.theme];
      if (e.theme === 'mourn') { for (const v of g) if (v.grief >= this.day) v.grief = this.day - 1; this.mood(T.fx); }
      if (e.theme === 'raid') for (const v of g) this.train(v, 'guard', T.fx);
      if (e.theme === 'lesson') for (const v of g) if (v.trade) this.train(v, v.trade, T.fx);
      if (e.theme === 'lore') this.study(g.length * T.fx);
      if (e.theme === 'song' || e.theme === 'tale') this.mood(T.fx);
      if (e.theme === 'love' && !this.wish && e.pair && this.canWed(...e.pair.map((id) => this.person(id))).ok) this.wish = { a: e.pair[0], b: e.pair[1] };
      if (this.knows('debate')) this.study(g.length * LORE.debate);
    }
    return sat;
  },
  /** Araştırmaya ya da sıradaki fikre emek ekler; buluşu bitirmeyi bilgelere bırakır. */
  study(n) { const t = this.tech; if (t.active) t.progress = Math.min(this.techWork(t.active) - 0.01, t.progress + n); else t.muse += n; },
};
