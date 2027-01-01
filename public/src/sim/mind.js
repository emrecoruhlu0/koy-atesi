// Köylü aklı: herkesin kendi derdi, gönlündeki işi, dostları, küskünleri, gördükleri ve bildikleri. Yöntemler World sınıfına eklenir (world.js sonu).
// v.mind = { love: gönlündeki iş, joy: gönül hoşluğu 0-100, now/old: bugünün ve dünün dertleri, woe: en büyük derdi, trust: { kişi: -100..100 }, know: { aile: adım }, tried: [denediği işler], stand: sözünün ağırlığı, crew: katıldığı iş }.
import { N, JOB_KINDS, WITS, TRADES } from './data.js';
import { MIND, WOES, RIGS, RIG, VOICE, POSTS } from './minddata.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), keys = Object.keys;
const KINDS = JOB_KINDS.filter((k) => k !== 'heal' && k !== 'store');
const LOVE = { ...TRADES, herd: TRADES.herder }; // hayvancılık işi herd, çobanın adı herder

const CLASH = [['bold', 'timid'], ['stingy', 'generous'], ['diligent', 'merry']]; // birbirinin huyuna gelmeyenler
export const Minds = {
  /** Köy aklının kendi rastgele dizisi: harita, saldırı ve aileler etkilenmez. */
  crand() { return this.roll('crng'); },
  mindOf(v) {
    if (v.mind) return v.mind; const m = (v.mind = { joy: 60, now: {}, old: {}, trust: {}, know: {}, tried: [], stand: 0 }); m.love = this.calling(v); return m;
  },
  /** Gönlündeki iş: yeteneği, soyu, huyu ve biraz da kendi merakı. */
  calling(v) {
    let best = 'food', top = -Infinity; for (const k of KINDS) { const n = this.talent(v, k) * 1.2 + this.kindRank(v, k) + (this.acts(v, 'merry') && k === 'food' ? 0.4 : 0) + (this.acts(v, 'bold') && (k === 'stone' || k === 'herd') ? 0.6 : 0) + (this.acts(v, 'diligent') && k === 'build' ? 0.6 : 0) + ((((v.id * 2654435761 + this.seed) >>> 0) >> (KINDS.indexOf(k) * 3)) & 7) * 0.3; if (n > top) { top = n; best = k; } } return best;
  },
  // ---------- dert ----------
  /** Köylünün başına gerçekten gelen bir şey. n: ağırlığı, (x, y): nerede. */
  suffer(v, k, n, x = v.x, y = v.y) {
    if (!v.skill || this.isChild(v)) return; const q = (this.mindOf(v).now[k] ??= { n: 0, x, y }); q.x += ((x - q.x) * n) / (q.n + n); q.y += ((y - q.y) * n) / (q.n + n); q.n += n;
    if (!q.px || n >= (q.pn ?? 0)) { q.px = x; q.py = y; q.pn = n; }
  },
  /** Her adımda: dere geçidi ve çamur. */
  footfall(v, i) {
    if (!v.skill) return; const st = this.circle.steps; if (st && i in st) st[i]++; const x = (i % N) + 0.5, y = ((i / N) | 0) + 0.5; if (this.ford[i]) { if (this.rig[i] !== RIG.stones && !this.bmap[i]) this.suffer(v, 'wet', 1, x, y); }
    else if (!this.rig[i] && this.trailOf(i) === 2) this.suffer(v, 'mud', v.carry ? 0.3 : 0.12, x, y);
  },
  /** Bir derdin toplam ağırlığı, bugün ve dün. */
  ache(v, k) { const m = v.mind; return m ? (m.now[k]?.n ?? 0) + (m.old[k]?.n ?? 0) : 0; },
  /** En büyük derdi { k, n, x, y } ya da null; ağırlık köyün eşiğine oranlanır. */
  woeOf(v) { const m = v.mind; if (!m) return null; let best = null, top = 0.12; for (const o of [m.now, m.old]) for (const k in o) { const s = this.ache(v, k) / WOES[k].need; if (s > top) { top = s; best = { k, n: this.ache(v, k), x: o[k].px, y: o[k].py }; } } return best; },
  trustOf(v, o) { return v.mind?.trust[o.id] ?? (v.mate === o.id ? 50 : (this.tree[v.id]?.p ?? []).includes(o.id) || (this.tree[o.id]?.p ?? []).includes(v.id) ? 35 : 0); },
  lean(v, o, n) { if (v === o || !v || !o) return; const t = this.mindOf(v).trust; t[o.id] = clamp(this.trustOf(v, o) + n, -100, 100); },
  /** En yakın dostu ve küskünü. */
  pals(v) {
    let pal = null, foe = null, up = 20, low = MIND.cross; for (const id in v.mind?.trust ?? {}) { const o = this.person(+id), n = v.mind.trust[id]; if (!o || o.id === v.mate) continue; if (n > up) { up = n; pal = o; } if (n < low) { low = n; foe = o; } } return { pal, foe };
  },

  // ---------- gün içinde ----------
  mindTick(dt) {
    if (!this.circle || (this.circle.t = (this.circle.t ?? 0) + dt) < 1) return; this.circle.t = 0;
    for (const v of this.villagers) if (v.under && !v.guard) { // ocaktaki dertler
      const b = this.byId.get(v.under.b), f = b && this.floorOf(b, false); if (!f) continue; const x = b.x + 1, y = b.y + 1; if ((f.wet ?? 0) > 0.35) this.suffer(v, 'sump', 0.4, x, y); if (v.working && this.airOf(b) < 0.75) this.suffer(v, 'air', 0.4, x, y); if (v.carry && !this.trackOf(b)) this.suffer(v, 'ore', 1, x, y);
    }
    for (const w of this.circle.works) if (w.state === 'build') this.workCheck(w); if (this.phase === 'day' && this.clock > 20 && !this.circle.talk && this.circle.begun !== this.day) { this.circle.begun = this.day; this.startWorks(); }
    if (this.phase === 'day' && this.now >= (this.circle.chatT ?? 0)) { this.circle.chatT = this.now + MIND.chat; this.chatter(); }
    if (this.now >= (this.circle.handT ?? 0)) { this.circle.handT = this.now + 8; this.callHands(); }
  },
  /** Yan yana gelen iki kişi laflar: güven artar, bilgi geçer, dert paylaşılır. Küsler ya barışır ya bozuşur. */
  chatter() {
    const out = this.villagers.filter((v) => !v.inside && !v.under && !v.guard && !(v.scare > this.now) && !this.isChild(v) && !v.away); if (out.length < 2) return;
    for (let tries = 0; tries < 6; tries++) {
      const a = out[Math.floor(this.crand() * out.length)], b = out.find((o) => o !== a && Math.hypot(o.x - a.x, o.y - a.y) < MIND.ear); if (!b) continue;
      const ma = this.mindOf(a), mb = this.mindOf(b), cross = this.trustOf(a, b) < MIND.cross, bench = this.nearRig(a, RIG.bench), same = a.trait === b.trait || ma.love === mb.love, odd = CLASH.some(([p, q]) => (this.acts(a, p) && this.acts(b, q)) || (this.acts(a, q) && this.acts(b, p))) && a.mate !== b.id; let line;
      if (!cross && odd && !bench && this.crand() < 0.4) { this.moment(a, b, 'spat'); line = VOICE.spat[Math.floor(this.crand() * VOICE.spat.length)]; if (this.trustOf(a, b) < MIND.cross) this.remember(a, `${b.name} ile küstü`); }
      else if (cross && this.crand() > (bench ? 0.7 : 0.35)) { this.lean(a, b, -1); line = VOICE.cross[this.day % 2]; }
      else {
        const n = (bench ? 5 : 2) + (same ? 1 : 0) + (cross ? 6 : 0); this.lean(a, b, n); this.lean(b, a, n); ma.met = mb.met = this.day;
        for (const [p, q] of [[a, b], [b, a]]) for (const fam in p.mind.know) if ((q.mind.know[fam] ?? 0) < p.mind.know[fam] && this.crand() < 0.3) { q.mind.know[fam] = p.mind.know[fam]; line = VOICE.learn[Math.floor(this.crand() * VOICE.learn.length)]; }
        const w = this.woeOf(a); if (w && !line) { (mb.heard ??= {})[w.k] = a.id; line = WOES[w.k].tell[(a.id + this.day) % WOES[w.k].tell.length]; } line ??= VOICE.chat[Math.floor(this.crand() * VOICE.chat.length)]; this.shareViews(a, b); line = this.allyWord(a) ?? this.gossip(a, b) ?? line;
      }
      a.words = { t: line, until: this.now + 3 }; return this.emit({ type: 'chat', x: a.x, y: a.y });
    }
  },
  nearRig(p, kind) { const r = RIGS[kind].reach, x0 = Math.floor(p.x), y0 = Math.floor(p.y); if (!this.rigs[kind]?.length) return false; return this.rigs[kind].some((i) => Math.hypot((i % N) - x0, ((i / N) | 0) - y0) <= r); },

  // ---------- kendi işini seçmek ----------
  /** Köyün kendi iş dağıtımı: neye ne kadar el gerek? Başlar seçilmişse çağrıları daha güçlüdür. */
  callHands() {
    const c = this.circle, h = {}, r = this.res, cap = this.cap, days = this.meals / Math.max(1, this.dinner), low = (k) => (r[k] ?? 0) / cap, warm = this.season.id === 'autumn' || this.season.id === 'summer';
    if (!c.mode || this.day < MIND.from) { c.hands = {}; c.calls = {}; return; }
    h.food = days < 1 ? 1.5 : days < 2 ? 1.3 : days < 3 ? 1.1 : days > 8 ? 0.75 : 1; if (this.custom('pantry') && warm && days < 10) h.food = Math.max(h.food, 1.2);
    h.wood = low('wood') < 0.12 ? 1.35 : low('wood') > 0.8 ? 0.75 : 1; if (this.season.id === 'autumn' && r.wood < this.villagers.length * 4) h.wood = Math.max(h.wood, 1.25);
    h.stone = low('stone') < 0.1 ? 1.3 : low('stone') > 0.8 ? 0.75 : 1; const sites = this.buildings.filter((b) => !b.built).length; h.build = sites > 3 ? 1.25 : 1;
    const why = { food: days < 3 ? `yemek ${days < 1 ? 'akşama yetmiyor' : `${Math.floor(days)} günlük`}` : 'kış için biriktiriyoruz', wood: 'odun azaldı', stone: 'taş azaldı', build: `${sites} inşaat bekliyor` }; c.calls = {};
    for (const k in h) { const lead = this.person(c.posts[k]); h[k] = clamp(1 + (h[k] - 1) * (lead ? 1 : 0.5), ...MIND.hands); if (h[k] > 1.08) c.calls[k] = why[k]; } c.hands = h;
  },
  /** seekJob için: küçük sayı önce seçilir. */
  yearn(v, k) { const c = this.circle; if (!c) return 1; return (this.mindOf(v).love === k ? MIND.love : 1) / (c.hands?.[k] ?? 1); },
  /** İmeceye katılan, önce o işe gider. */
  crewJob(v) {
    const id = v.mind?.crew; if (!id) return null; const w = this.circle.works.find((q) => q.id === id); if (!w || w.state !== 'build') { delete v.mind.crew; return null; } if (!(this.priority.build > 0) || this.phase !== 'day') return null;
    const bad = (k) => (this.unreachable.get(k) ?? -1) > this.now;
    if (w.rig) { const k = w.tiles.findIndex((i, n) => !w.laid.includes(n) && !this.villagers.some((o) => o !== v && o.job?.act === 'rig' && o.job.work === id && o.job.n === n) && !bad('r' + i)); if (k >= 0) { const i = w.tiles[k], safe = !this.raiders.some((e) => Math.hypot(e.x - (i % N), e.y - ((i / N) | 0)) < WITS.avoid); return safe ? { kind: 'build', act: 'rig', work: id, n: k, from: { x: i % N, y: (i / N) | 0, w: 1, h: 1 } } : null; } return null; }
    const b = w.ids?.map((q) => this.byId.get(q)).find((b) => b && !b.built && !bad('b' + b.id) && !this.raiders.some((e) => Math.hypot(e.x - b.x, e.y - b.y) < WITS.avoid) && this.canReach(v, b) && this.siteJob(v, b)); return b ? this.siteJob(v, b) : null;
  },
  rigWork(v, j, dt) {
    const w = this.circle.works.find((q) => q.id === j.work); if (!w || w.state !== 'build' || w.laid.includes(j.n)) return this.dropJob(v); const i = w.tiles[j.n], r = this.goTo(v, j.from, dt); if (r === 'blocked') { this.unreachable.set('r' + i, this.now + 60); w.laid.push(j.n); this.dropJob(v); return this.workCheck(w); } if (r !== 'there') return;
    v.working = true; const beat = Math.floor(j.t / 0.9); j.t += dt; if (Math.floor(j.t / 0.9) !== beat) this.emit({ type: 'hammer', x: v.x, y: v.y }); if (j.t < MIND.lay) return;
    if (this.rigOk(w.rig, i)) this.setRig(i, w.rig); w.laid.push(j.n); this.dropJob(v); this.workCheck(w);
  },
  rigOk(kind, i) { return i >= 0 && !this.bmap[i] && !this.rig[i] && !this.road[i] && !this.rails[i] && !this.corrupt[i] && !this.ditch[i] && !this.bloom[i] && !this.planTiles.has(i) && this.zone[i] !== 4 && (kind === RIG.stones ? !!this.ford[i] : this.terrain[i] === 0 && !this.ford[i] && !this.hill[i]); },
  setRig(i, kind) { this.rig[i] = kind; this.indexRigs(); this.field = null; },
  indexRigs() { this.rigs = [[], [], [], [], []]; for (let i = 0; i < N * N; i++) if (this.rig[i]) this.rigs[this.rig[i]]?.push(i); },
  rigPace(i) { return RIGS[this.rig[i]]?.pace; },

  // ---------- sabah ----------
  /** Dünün dertleri eskir, gönül hoşluğu yeniden hesaplanır. */
  mindDawn() {
    if (this.custom('pot')) this.mood(1);
    for (const v of this.villagers) if (!this.isChild(v)) {
      const m = this.mindOf(v);
      if (v.tired && this.custom('rest')) { v.tired = false; v.wait = Math.max(v.wait ?? 0, 25); } if (v.hungry) this.suffer(v, 'hunger', 4); if (v.tired && !this.custom('rest')) this.suffer(v, 'tired', 3); if (v.sick && !this.bedFor(v) && !this.byId.get(v.inside)?.type?.startsWith('infirm')) this.suffer(v, 'sick', 4); if (v.home === this.center?.id && this.day > 4 && !v.guard) this.suffer(v, 'roof', 1.5);
      if (!v.mate && m.met !== this.day - 1 && !this.isElder(v)) this.suffer(v, 'alone', 1.5); if (this.age > 0 && !this.has('smithy') && ['wood', 'stone', 'build', 'food'].includes(v.last)) this.suffer(v, 'blunt', 1);
      const heavy = Math.min(9, keys(m.now).reduce((s, k) => s + Math.min(3, m.now[k].n / WOES[k].need * 4), 0)), good = (v.last === m.love ? 4 : 0) + (this.pals(v).pal ? 2 : 0) + (this.ringOf(v) ? 1 : 0) + (v.mate ? 1 : 0) + (m.pride ? 6 : 0);
      m.joy = clamp(m.joy + (58 - m.joy) * 0.15 + good - heavy, 0, 100); delete m.pride; m.heard = {};
      for (const id in m.trust) { if (!this.person(+id)) { if (!this.farPerson(+id)) delete m.trust[id]; } else m.trust[id] *= m.past?.[id] && m.trust[id] > 0 ? 0.985 : 0.97; }
      // Haftalarca mutsuz olan başka bir işte şansını dener.
      if (m.joy < 30 && this.day - (m.turned ?? v.born) > 6) { const best = this.bestSkill(v)?.kind, to = KINDS.includes(best) && best !== m.love ? best : KINDS[Math.floor(this.crand() * KINDS.length)]; if (to !== m.love) { m.love = to; m.turned = this.day; this.remember(v, `Gönlü artık ${LOVE[to]} olmakta`); } }
    }
    if (this.happening('drought')) for (const b of this.buildings) if (this.thirsty(b)) { const v = this.nearest({ x: b.x, y: b.y }, this.adults.filter((o) => !o.guard).map((o) => ({ x: Math.floor(o.x), y: Math.floor(o.y), w: 1, h: 1, o })))?.o; if (v) this.suffer(v, 'dry', 3, b.x + 1, b.y + 1); }
    for (const b of this.buildings) if (b.drowned === this.day) for (const v of this.adults.slice(0, 3)) this.suffer(v, 'flood', 4, b.x + 1, b.y + 1);
  },
  /** Gün dönerken bugünün dertleri düne iner. */
  ageWoes() { for (const v of this.villagers) if (v.mind) { const m = v.mind, old = {}; for (const [src, k0] of [[m.old, MIND.fade * MIND.fade], [m.now, MIND.fade]]) for (const k in src) { const n = src[k].n * k0; if (n > 0.3) old[k] = { ...src[k], n: n + (old[k]?.n ?? 0) }; } m.old = old; m.now = {}; } },
  /** Çocuk büyürken ana babasının bildiğini öğrenmiştir. */
  inheritMind(v) { const m = this.mindOf(v); for (const id of this.tree[v.id]?.p ?? []) { const p = this.person(id); for (const f in p?.mind?.know ?? {}) m.know[f] = Math.max(m.know[f] ?? 0, p.mind.know[f]); } m.love = this.calling(v); },
  /** Gönül hoşluğu ve iş türküsü. */
  spirit(v) { return (1 + ((v.mind?.joy ?? 60) - 60) * MIND.joy) * (this.custom('song') ? 1.04 : 1); },

  /** Kişi kartı satırları. */
  mindLines(v) {
    const m = v.mind, out = []; if (!m || this.isChild(v)) return out; const w = this.woeOf(v), job = m.crew && this.circle.works.find((q) => q.id === m.crew), post = keys(this.circle.posts).filter((k) => this.circle.posts[k] === v.id);
    if (this.circle.speaker === v.id) out.push('Köyün sözcüsü: meclisi o açar.'); if (post.length) out.push(`${post.map((k) => POSTS[k]).join(', ')}.`);
    out.push(`Gönlü ${LOVE[m.love]} olmakta. ${m.joy >= 75 ? 'Çok mutlu' : m.joy >= 50 ? 'Hâlinden memnun' : m.joy >= 30 ? 'Biraz sıkkın' : 'Mutsuz'}.`);
    if (w) out.push(`Derdi: ${WOES[w.k].short}.`); if (job) out.push(`Aklında: ${job.name}. ${job.by === v.id ? 'Kendi fikri' : 'İmeceye katıldı'}.`);
    const t = m.tried.at(-1); if (t) out.push(`Denedi: ${t.name}, ${t.ok ? 'işe yaradı' : 'olmadı'}.`); out.push(...this.viewLines(v)); out.unshift(...this.trekLines(v)); if (v.away && v.sail) out.unshift('Açık denizde seferde.'); else if (v.away && v.envoy) out.unshift(v.joint ? 'Komşu yurtta ortak işte çalışıyor.' : 'Komşu yurtta elçi.'); return out;
  },
};
