// Komşu halklar: haritadaki yurtları, halkları, yolcuları ve göç.
import { N, GRASS, FOREST, STONE, BLOCK, ALLIES, ALLY, TRIBE, TRIBES, NAMES, CLANS, SKILL, WIDE, sizeOf } from './data.js';
import { dice } from './land.js';
import { rectDist } from './path.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const Tribes = {
  /** Yurtlar tohumdan yerleşir. Küçük haritada yer yoktur, komşular eskisi gibi haritanın dışında kalır. */
  placeCamps() {
    this.camps = []; this.kinfolk = [];
    if (N < TRIBE.from) return;
    const roll = dice(this.seed ^ 0x7f4a7c15), { ring } = sizeOf(N), c = N / 2;
    for (const a of this.allies) for (let t = 0; t < 500; t++) {
      const ang = roll() * Math.PI * 2, d = Math.max(TRIBE.near, Math.min(ring, WIDE.far) * (0.5 + roll() * 0.45)), x = Math.round(c + Math.cos(ang) * d), y = Math.round(c + Math.sin(ang) * d);
      if (!this.campFits(x, y)) continue;
      this.raiseCamp({ id: a.id, x, y, huts: [], lost: false, moved: 0 }, roll); break;
    }
    this.field = null; this.regions = null; this.markCamps();
  },
  campFits(x, y) {
    const R = TRIBE.room;
    if (!inside(x - R - 1, y - R - 1) || !inside(x + R + 1, y + R + 1) || this.cores.some((q) => Math.hypot(q.x - x, q.y - y) < 13) || this.camps.some((q) => Math.hypot(q.x - x, q.y - y) < 20)) return false;
    if (this.ruins.some((r) => Math.hypot(r.x - x, r.y - y) < 9) || this.sights.some((s) => Math.hypot(s.x - x, s.y - y) < R + 2) || this.buildings.some((b) => rectDist(x, y, b) < R + 4)) return false;
    let bad = 0;
    for (let b = -R; b <= R; b++) for (let e = -R; e <= R; e++) { const i = at(x + e, y + b); if (this.corrupt[i] || this.hill[i]) return false; if (this.terrain[i] >= STONE) bad++; }
    return bad < 6 && this.terrain[at(x, y)] < STONE && this.canReach({ x: x + 0.5, y: y + 0.5 }, this.center);
  },
  raiseCamp(q, roll) {
    const R = TRIBE.room;
    for (let b = -R; b <= R; b++) for (let e = -R; e <= R; e++) if (Math.hypot(e, b) <= R + 0.3) { const i = at(q.x + e, q.y + b); if (this.terrain[i] === FOREST) { this.terrain[i] = GRASS; this.amount[i] = 0; } this.reed[i] = 0; }
    for (const [dx, dy] of [[-4, -3], [2, -4], [-4, 2], [3, 1]]) {
      const x = q.x + dx, y = q.y + dy, tiles = [at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)];
      if (tiles.some((i) => this.terrain[i] !== GRASS)) continue;
      for (const i of tiles) this.terrain[i] = BLOCK; q.huts.push({ x, y });
    }
    this.camps.push(q);
    for (let i = 0; i < TRIBE.start; i++) this.addKin(q, roll, i >= TRIBE.start - 2);
  },
  addKin(q, roll, kid = false) {
    const a = roll() * Math.PI * 2, x = q.x + Math.round(Math.cos(a) * 2), y = q.y + Math.round(Math.sin(a) * 2);
    const p = { id: this.nextId++, camp: q.id, name: NAMES[Math.floor(roll() * NAMES.length)], clan: CLANS[Math.floor(roll() * CLANS.length)], x: x + 0.5, y: y + 0.5, wait: roll() * 4, kid, way: '', face: 1, folk: q.id };
    this.kinfolk.push(p); return p;
  },
  /** Yurt toprağı: buraya bina kurulmaz. */
  markCamps() { this.homeland = new Set(); for (const q of this.camps) if (!q.lost) this.eachTile(q.x, q.y, TRIBE.room + 1, (i) => this.homeland.add(i)); },
  campOf(id) { return this.camps.find((q) => q.id === id); },
  campFolk(q) { return this.kinfolk.filter((p) => p.camp === q.id && p.way !== 'join'); },

  updateTribes(dt) {
    if (!this.kinfolk.length) return;
    const night = this.phase === 'night', gone = [];
    for (const p of this.kinfolk) {
      if (p.wait > 0) { p.wait -= dt; p.busy = p.busy && p.wait > 0; continue; }
      const q = this.campOf(p.camp);
      if (p.way === 'join' || p.way === 'visit') {
        if (night) { p.hide = true; p.wait = 1; continue; } // yolcu gece bir ağacın altında bekler
        p.hide = false;
        const r = this.walk(p, this.center, TRIBE.pace, dt);
        if (r === 'going') continue;
        if (r === 'blocked') { p.stuck = (p.stuck ?? 0) + 1; p.wait = 3; if (p.stuck > 8) { p.way = p.way === 'join' ? '' : 'back'; p.stuck = 0; } continue; }
        p.path = null; p.goal = null;
        if (p.way === 'join') { this.welcome(p); gone.push(p); } else { p.way = 'back'; p.wait = TRIBE.stay; p.busy = true; this.greet(p, q); }
      } else if (p.way === 'back') {
        if (night) { p.hide = true; p.wait = 1; continue; }
        p.hide = false; const r = this.walk(p, { x: q.x, y: q.y + 1, w: 1, h: 1 }, TRIBE.pace, dt);
        if (r !== 'going') { p.way = ''; p.path = null; p.goal = null; if (r === 'blocked') { p.x = q.x + 0.5; p.y = q.y + 1.5; } }
      } else {
        if (night || (this.phase === 'dusk' && this.phaseLeft < 8)) { // kulübesine girer
          const h = q.huts[p.id % Math.max(1, q.huts.length)];
          if (p.hide || !h || this.walk(p, { ...h, w: 2, h: 2 }, TRIBE.stroll, dt) !== 'going') { p.hide = true; p.wait = 1; p.path = null; }
          continue;
        }
        p.hide = false;
        if (!p.spot) { const a = this.nrand() * Math.PI * 2, d = 1.6 + this.nrand() * (TRIBE.room - 0.6), x = Math.round(q.x + Math.cos(a) * d), y = Math.round(q.y + Math.sin(a) * d); if (!inside(x, y) || this.walkCost(at(x, y)) === Infinity) { p.wait = 0.4; continue; } p.spot = { x, y, w: 1, h: 1 }; }
        if (this.walk(p, p.spot, TRIBE.stroll * (p.kid ? 1.5 : 1), dt) !== 'going') { p.spot = null; p.path = null; p.wait = p.kid ? 0.5 + this.nrand() * 2 : 3 + this.nrand() * 6; p.busy = !p.kid; }
      }
    }
    if (gone.length) this.kinfolk = this.kinfolk.filter((p) => !gone.includes(p));
  },
  /** Göçen kişi köye katılır: adı, soyu, giysisi ve halkının mesleği onunla gelir. */
  welcome(p) {
    const v = this.addVillager(), t = TRIBES[p.camp];
    v.name = p.name; v.clan = p.clan; v.folk = p.camp; v.x = p.x; v.y = p.y; v.path = null; Object.assign(this.tree[v.id], { n: v.name, c: v.clan });
    if (p.kid) { v.born = this.day - 2; this.tree[v.id].b = v.born; v.skill = {}; delete v.trait; v.hp = Math.min(v.hp, this.maxHp(v)); } else v.skill[t.skill] = Math.max(v.skill[t.skill] ?? 0, SKILL.xp[1]);
    const kin = this.villagers.find((o) => o !== v && o.party === p.party && p.party && !o.mate && !this.isChild(o) && !p.kid);
    v.party = p.party; if (kin) { v.mate = kin.id; kin.mate = v.id; }
    if (p.kid) { const up = this.villagers.filter((o) => o !== v && o.party === p.party && p.party && !this.isChild(o)).map((o) => o.id).slice(0, 2); this.tree[v.id].p = up; }
    this.remember(v, `${ALLIES[p.camp].name} yurdundan göç edip geldi`);
    this.say(`${this.tag(v)}, ${ALLIES[p.camp].name} yurdundan gelip köye katıldı.`, 'good', v.x, v.y);
    return v;
  },
  greet(p, q) {
    const a = this.allies.find((o) => o.id === q.id), d = ALLIES[q.id]; a.bond = Math.min(100, a.bond + TRIBE.warm);
    this.folkFeel(q.id, 3, 'armağanla gelirler'); this.gain(d.gives, TRIBE.gift); if (this.has('tavern')) this.mood(1);
    this.say(`${d.name} yurdundan ${p.name} köyü ziyaret ediyor, ${TRIBE.gift} birim armağan getirdi.`, 'good', p.x, p.y);
  },
  /** Yurttan bir aile yola çıkar. */
  sendFamily(q, n = 2 + Math.floor(this.nrand() * 2)) {
    const here = this.campFolk(q).filter((p) => !p.way), grown = here.filter((p) => !p.kid), kids = here.filter((p) => p.kid), out = [...grown.slice(0, Math.min(2, n)), ...(n > 2 ? kids.slice(0, n - 2) : [])];
    if (out.length < 1) return 0;
    const party = this.nextId++; q.moved = this.day;
    out.forEach((p, i) => { p.way = 'join'; p.party = party; p.path = null; p.spot = null; p.wait = i * 0.8; p.hide = false; });
    this.say(`${ALLIES[q.id].name} yurdundan ${out.length} kişi köyünüze göç ediyor.`, 'good', q.x, q.y);
    return out.length;
  },
  canInvite(a) {
    const no = (reason) => ({ ok: false, reason }), q = this.campOf(a.id);
    if (!q) return no('Yurtları bu haritada değil');
    if (q.lost) return no('Yurtları karanlığa düştü');
    if (a.bond < TRIBE.trust) return no(`Dostluk ${TRIBE.trust} olunca`);
    if (this.day - q.moved < TRIBE.rest && q.moved) return no(`${TRIBE.rest - this.day + q.moved} gün sonra`);
    if (this.villagers.length + this.kinfolk.filter((p) => p.way === 'join').length >= this.housing) return no('Boş ev gerek');
    if (this.campFolk(q).filter((p) => !p.kid && !p.way).length < 3) return no('Yurtta az kişi kaldı');
    if (this.res.food < TRIBE.food) return no(`${TRIBE.food} tahıl yolluk gerek`);
    return { ok: true };
  },
  invite(a) { const c = this.canInvite(a); if (!c.ok) return c; this.res.food -= TRIBE.food; this.sendFamily(this.campOf(a.id)); return c; },
  /** Morali çöken köyden bir kişi en dost yurda gider. */
  departs() {
    if (this.morale >= TRIBE.gloom || this.villagers.length < 10 || this.nrand() > 0.5) return;
    const q = [...this.camps].filter((c) => !c.lost).sort((m, n) => this.allies.find((a) => a.id === n.id).bond - this.allies.find((a) => a.id === m.id).bond)[0];
    const v = this.adults.find((o) => !o.guard && !o.mate && o.job?.kind !== 'scout' && !o.mount); if (!q || !v) return;
    this.dropJob(v); this.villagers.splice(this.villagers.indexOf(v), 1); const b = this.byId.get(v.inside);
    this.kinfolk.push({ id: this.nextId++, camp: q.id, name: v.name, clan: v.clan, x: b ? b.x + b.w / 2 : v.x, y: b ? b.y + b.h + 0.5 : v.y, wait: 0, kid: false, way: 'back', face: 1, folk: v.folk ?? '', was: v.id });
    this.say(`${v.name} köyden umudunu kesti, ${ALLIES[q.id].name} yurduna göç ediyor.`, 'critical', v.x, v.y);
  },
  /** Sabah: yurtlar büyür, aileler göçer, yolcular uğrar, karanlığa düşen yurt boşalır. */
  dawnTribes() {
    if (!this.camps.length) return;
    if (this.day === ALLY.from) for (const q of this.camps) { this.reveal(q.x, q.y, TRIBE.room + 5); this.say(`${ALLIES[q.id].name} halkının yurdu ${this.direction(q)} yönünde. Selam yolladılar.`, 'good', q.x, q.y); }
    let room = this.housing - this.villagers.length - this.kinfolk.filter((p) => p.way === 'join').length;
    for (const q of this.camps) {
      const a = this.allies.find((o) => o.id === q.id), foul = !!this.corrupt[at(q.x, q.y)], name = ALLIES[q.id].name;
      if (foul && !q.lost) {
        q.lost = true; this.markCamps(); const all = this.campFolk(q), out = all.slice(0, TRIBE.refuge);
        this.kinfolk = this.kinfolk.filter((p) => !all.includes(p) || out.includes(p)); const party = this.nextId++; out.forEach((p, i) => { Object.assign(p, { way: 'join', path: null, goal: null, spot: null, hide: false, wait: i, party }); });
        this.say(`${name} yurdu karanlığa düştü! ${out.length} kişi köyünüze sığınmaya geliyor.`, 'critical', q.x, q.y); this.chronicle(`${name} yurdu karanlığa düştü.`, 'mood'); this.folkFeel(q.id, 14, 'yurtları karanlığa düştü'); continue;
      }
      if (q.lost) { if (!foul) { q.lost = false; q.moved = this.day; this.markCamps(); for (let i = 0; i < 4; i++) this.addKin(q, () => this.nrand()); this.say(`${name} yurdu arındı, halkı geri dönüyor.`, 'good', q.x, q.y); this.mood(4); } continue; }
      if (this.day % 2 === 0 && this.campFolk(q).length < TRIBE.most) this.addKin(q, () => this.nrand(), this.nrand() < 0.5);
      if (this.day <= ALLY.from) continue;
      if (room >= 2 && a.bond >= TRIBE.likes && this.morale >= TRIBE.mood && this.day - q.moved >= TRIBE.rest && this.campFolk(q).filter((p) => !p.kid && !p.way).length > 3 && this.nrand() < TRIBE.chance + a.bond / 400 + (this.has('tavern') ? 0.12 : 0)) { room -= this.sendFamily(q, 2); continue; }
      const p = this.nrand() < TRIBE.call && this.campFolk(q).find((o) => !o.kid && !o.way); if (p) Object.assign(p, { way: 'visit', path: null, spot: null, wait: 0 });
    }
    this.departs();
  },
};
