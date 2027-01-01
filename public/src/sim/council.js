// Ocak başı meclisi: dert, çare, söz, imece, hüküm; seçilen başlar ve köyün kendi töreleri. Yöntemler World sınıfına eklenir (world.js sonu).
// circle: { mode, works: [işler], customs: [{ id, day, joy }], posts: { iş: kişi }, speaker, elected, quiet: { çare: gün }, no: { çare: kaç kez }, log: [meclisler], hands, calls, talk: süren meclis }.
// works: { id, cure, woe, name, by, x, y, cost, state: ask|wait|build|test|good|bad|undone, day, done, was, ids, tiles, rig, laid }.
import { N, GRASS, WATER, BUILDINGS, TRAIL } from './data.js';
import { MIND, WOES, CURES, CUSTOMS, POSTS, VOICE, RIGS, RIG } from './minddata.js';
import { costOf } from './build.js';


const keys = Object.keys, no = (reason) => ({ ok: false, reason }), at = (x, y) => y * N + x, inside = (x, y) => x >= 1 && y >= 1 && x < N - 1 && y < N - 1;
const RIGCURE = { stones: 1, gravel: 1, rag: 1, bench: 1 }, SPOT = { bucket: 'barrel', barrelF: 'barrel' }, MINE = { track: 1, iron: 1, vent: 1, pumpH: 1 }, LIVE = new Set(['ask', 'wait', 'build']);
const add = (a, b) => { for (const k in b) a[k] = (a[k] ?? 0) + b[k]; return a; };

export const Council = {
  freshCircle() { this.circle = { mode: 2, works: [], customs: [], posts: {}, speaker: 0, elected: 0, quiet: {}, no: {}, log: [], hands: {}, calls: {}, talk: null, last: 0 }; this.crng = (this.seed ^ 0x6a09e667) >>> 0; this.rigs ??= [[], [], [], [], []]; },
  custom(id) { return !!this.circle?.customs.some((q) => q.id === id); },
  /** Köyde bu aileden bilinen en ileri adım. Okul varsa bilgi ölümle kaybolmaz. */
  lore1(fam) { const c = this.circle, n = Math.max(0, ...this.villagers.map((v) => v.mind?.know[fam] ?? 0)); if (this.has('school')) { (c.book ??= {})[fam] = Math.max(c.book?.[fam] ?? 0, n); return c.book[fam]; } return n; },

  // ---------- dertler toplanır ----------
  /** Köyün bugünkü dertleri: aynı tür ve yakın olanlar birleşir. [{ k, n, x, y, who: [kişi] }], ağır olan önce. */
  aches() {
    const out = []; for (const v of this.adults) { const m = v.mind; if (!m) continue; for (const k of new Set([...keys(m.now), ...keys(m.old)])) {
      const n = this.ache(v, k), q = m.now[k] ?? m.old[k], p = out.find((o) => o.k === k && (WIDE.has(k) || Math.hypot(o.x - q.px, o.y - q.py) <= MIND.near)); if (p) { p.n += n; p.who.push(v); if (n > p.top) { p.top = n; p.x = q.px; p.y = q.py; } } else out.push({ k, n, x: q.px, y: q.py, top: n, who: [v] }); } }
    const many = Math.max(1, this.adults.length / 12), last = new Set(this.circle.log[0]?.lines.map((l) => l.id)); // kalabalık köyde küçük dert daha geç konuşulur; geçen sefer konuşan sözü başkasına bırakır
    for (const p of out) { p.who.sort((a, b) => this.ache(b, p.k) * (last.has(b.id) ? 0.5 : 1) - this.ache(a, p.k) * (last.has(a.id) ? 0.5 : 1)); p.w = p.n / WOES[p.k].need / (WOES[p.k].urgent ? 1 : many); } return out.sort((a, b) => b.w - a.w);
  },
  /** Bir yerdeki derdin günlük ağırlığı: hüküm için. */
  acheAt(k, x, y) { let s = 0; for (const v of this.adults) { const q = v.mind?.now[k]; if (q && (MINE_WOE.has(k) || WIDE.has(k) || Math.hypot(q.px - x, q.py - y) <= MIND.near + 2)) s += q.n; } return s; },

  // ---------- çare aranır ----------
  /** type binasının (x, y) yakınındaki uygun yeri; yoksa null. Oyuncunun planına ve yasak alana girmez. */
  spotFor(type, x, y, max = 7, min = 0) {
    const d = BUILDINGS[type], c = this.center; let best = null, bd = Infinity; const free = (i) => !this.planTiles.has(i) && this.zone[i] !== 4 && this.zone[i] !== 3;
    for (let ty = Math.max(1, Math.floor(y - max)); ty <= Math.min(N - 1 - d.h, y + max); ty++) for (let tx = Math.max(1, Math.floor(x - max)); tx <= Math.min(N - 1 - d.w, x + max); tx++) {
      const k = Math.hypot(tx + d.w / 2 - x, ty + d.h / 2 - y); if (k > max || k < min || k >= bd) continue; let ok = Math.hypot(tx - c.x, ty - c.y) < 26; for (let b = ty; b < ty + d.h && ok; b++) for (let a = tx; a < tx + d.w && ok; a++) if (!free(at(a, b)) || (d.w > 1 && (this.road[at(a, b)] || this.tread[at(a, b)] >= TRAIL.at[1])) || this.bmap[at(a, b)]) ok = false;
      if (ok && d.w > 1) for (let b = ty - 1; b <= ty + d.h && ok; b++) for (let a = tx - 1; a <= tx + d.w && ok; a++) { const o = this.bmap[at(a, b)] && this.byId.get(this.bmap[at(a, b)]); if (o && this.isWall(o.type)) ok = false; } // surun dibi boş kalır
      if (ok) { const p = this.canPlace(type, tx, ty); if (p.ok || p.poor) { bd = k; best = { x: tx, y: ty }; } }
    } return best;
  },
  /** (x, y) çevresinde koşula uyan kareler, yakından uzağa. */
  tilesBy(x, y, r, ok, max) { const out = []; for (let ty = Math.floor(y - r); ty <= y + r; ty++) for (let tx = Math.floor(x - r); tx <= x + r; tx++) if (inside(tx, ty) && ok(at(tx, ty))) out.push([Math.hypot(tx + 0.5 - x, ty + 0.5 - y), at(tx, ty)]); return out.sort((a, b) => a[0] - b[0]).slice(0, max).map((q) => q[1]); },
  /** Derde bir çare: { cure, cost, x, y, parts | tiles+rig | mine } ya da null. Yapılamayan çare akla gelmez. */
  draft(id, p) {
    const d = CURES[id], one = (type, x, y, max, min) => { const s = this.spotFor(type, x, y, max, min); return s && { parts: [{ type, ...s }], cost: { ...costOf(type) }, x: s.x, y: s.y }; }, rig = (kind, tiles, least = 1) => { if (tiles.length < least) return null; const cost = {}; for (const [k, n] of Object.entries(RIGS[kind].cost)) cost[k] = Math.ceil(n * tiles.length); return { rig: kind, tiles, laid: [], cost, x: p.x, y: p.y }; };
    const gate = (type) => this.techGate(BUILDINGS[type]) || BUILDINGS[type].age > this.age, n = (t) => this.buildings.filter((b) => b.type === t).length, near = (t, r) => this.buildings.some((b) => b.type === t && Math.hypot(b.x - p.x, b.y - p.y) <= r); let q = null;
    const mine = () => this.buildings.filter((b) => b.built && b.floors).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (id === 'stones') q = rig(RIG.stones, this.tilesBy(p.x, p.y, 4, (i) => this.rigOk(RIG.stones, i), 10));
    else if (id === 'gravel') q = rig(RIG.gravel, this.tilesBy(p.x, p.y, 6, (i) => this.trailOf(i) === 2 && this.rigOk(RIG.gravel, i), 12), 4);
    else if (id === 'road') { const tiles = this.tilesBy(p.x, p.y, 8, (i) => (this.rig[i] === RIG.gravel || this.trailOf(i) === 2) && this.zone[i] !== 4 && !this.planTiles.has(i) && !this.road[i] && !this.bmap[i] && this.terrain[i] === GRASS, 14); q = tiles.length >= 4 ? { parts: tiles.map((i) => ({ type: 'road', x: i % N, y: (i / N) | 0 })), cost: { stone: tiles.length }, x: p.x, y: p.y } : null; }
    else if (id === 'rag') q = this.rigs[RIG.rag].some((i) => Math.hypot((i % N) - p.x, ((i / N) | 0) - p.y) < 7) ? null : rig(RIG.rag, this.tilesBy(p.x, p.y, 4, (i) => this.rigOk(RIG.rag, i), 1));
    else if (id === 'bench') { const c = this.center; q = this.rigs[RIG.bench].length > this.villagers.length / 10 ? null : rig(RIG.bench, this.tilesBy(c.x + 1.5, c.y + 1.5, 9, (i) => this.rigOk(RIG.bench, i) && Math.hypot((i % N) - c.x - 1, ((i / N) | 0) - c.y - 1) > 3 && !this.trailOf(i) && !this.rigs[RIG.bench].some((o) => Math.hypot((o % N) - (i % N), ((o / N) | 0) - ((i / N) | 0)) < 6), 1)); }
    else if (id === 'bridge') { const s = this.spanSpot(p.x, p.y); q = s && { parts: [{ type: 'bridge', ...s }], cost: { ...costOf('bridge') }, ...s }; }
    else if (id === 'leanto' || id === 'storage') { const o = this.depots.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < (id === 'leanto' ? 7 : b.type === 'leanto' ? 0 : 9)); q = o || (id === 'storage' && n('storage') >= 2 + this.villagers.length / 12) ? null : one(id, p.x, p.y, 5); }
    else if (id === 'archer') q = near('archer', 6) || n('archer') > this.villagers.length / 3 ? null : one(id, p.x, p.y, 5);
    else if (id === 'lantern') q = gate(id) || near('lantern', 5) ? null : one(id, p.x, p.y, 4);
    else if (id === 'house') q = this.housing > this.villagers.length + 3 || this.buildings.some((b) => b.type === 'house' && !b.built) ? null : one(id, this.center.x + 1, this.center.y + 1, 13, 4);
    else if (id === 'farm' || id === 'garden') q = gate(id) || n('farm') + n('garden') * 0.5 > this.villagers.length / 3 || this.buildings.some((b) => b.type === id && !b.built) ? null : one(id, this.center.x + 1, this.center.y + 1, 14, 4);
    else if (SPOT[id] || id === 'barrel') q = near('barrel', 4) || near('well', 5) ? null : one('barrel', id === 'barrel' ? this.center.x + 1 : p.x, id === 'barrel' ? this.center.y + 1 : p.y, 6, id === 'barrel' ? 3 : 0);
    else if (id === 'well') q = gate(id) || n('well') > this.villagers.length / 10 ? null : one(id, this.center.x + 1, this.center.y + 1, 8, 3);
    else if (id === 'channel') { const t = gate(id) ? null : this.ditchWay(p.x, p.y); q = t && { parts: t.map((i) => ({ type: 'channel', x: i % N, y: (i / N) | 0 })), cost: { wood: t.length }, x: p.x, y: p.y }; }
    else if (id === 'levee') { const t = this.leveeWay(p.x, p.y); q = t.length ? { parts: t.map((i) => ({ type: 'levee', x: i % N, y: (i / N) | 0 })), cost: { stone: t.length * 2 }, x: p.x, y: p.y } : null; }
    else if (MINE[id]) { const b = mine(); if (b) { const c = id === 'track' ? this.trackOffer(b) : id === 'iron' ? (b.track?.want ? no('') : this.canIron(b)) : this.canFit(b, id === 'vent' ? 'vent' : 'handpump'); q = c.ok || c.path ? { mine: b.id, cost: { ...(id === 'track' ? c.cost : id === 'iron' ? {} : c.cost) }, x: b.x, y: b.y } : null; } }
    else if (['infirmary', 'smithy', 'nursery'].includes(id)) q = gate(id) || n(id) ? null : one(id, this.center.x + 1, this.center.y + 1, 13, 4);
    return q && { cure: id, woe: d.woe, name: d.name, ...q };
  },
  /** Geçidin üstüne köprü yeri. */
  spanSpot(x, y) { let best = null, bd = 6; for (let b = Math.floor(y - 5); b <= y + 5; b++) for (let a = Math.floor(x - 5); a <= x + 5; a++) { const d = Math.hypot(a + 1 - x, b + 1 - y); if (d < bd && inside(a, b)) { const c = this.canPlace('bridge', a, b); if ((c.ok || c.poor) && ![0, 1, N, N + 1].some((q) => this.planTiles.has(at(a, b) + q))) { bd = d; best = { x: a, y: b }; } } } return best; },
  /** Tarladan en yakın suya kazılacak arık; 14 kareden uzunsa null. */
  ditchWay(x, y) {
    const s = at(Math.floor(x), Math.floor(y)), from = new Map([[s, -1]]), list = [s], ok = (i) => this.terrain[i] === GRASS && !this.hill[i] && !this.road[i] && !this.rails[i] && !this.planTiles.has(i) && this.zone[i] !== 4; let depth = new Map([[s, 0]]);
    for (let k = 0; k < list.length; k++) { const i = list[k]; if (depth.get(i) > 16) return null; for (const d of [1, -1, N, -N]) { const j = i + d; if (from.has(j) || !inside(j % N, (j / N) | 0)) continue; if ((this.terrain[j] === WATER && !this.ford[j]) || this.fed?.has(j)) { const out = []; for (let q = i; q >= 0; q = from.get(q)) if (!this.bmap[q] && !this.ditch[q]) out.push(q); return out.length && out.length <= 14 ? out : null; } const b = this.bmap[j] && this.byId.get(this.bmap[j]); if (!ok(j) || (b && b.type !== 'farm' && b.type !== 'garden')) continue; from.set(j, i); depth.set(j, depth.get(i) + 1); list.push(j); } } return null;
  },
  /** Selin bastığı yerle dere arasına set: selin ilk karelerinden bu tarlaya yakın olanlar. */
  leveeWay(x, y) { const t = this.floodTiles(); return this.tilesBy(x, y, 7, (i) => t.has(i) && !this.bmap[i] && this.terrain[i] === GRASS && !this.planTiles.has(i) && this.zone[i] !== 4 && !this.road[i] && [1, -1, N, -N].some((d) => this.stream[i + d]) && this.canPlace('levee', i % N, (i / N) | 0).reason !== 'Dolu', 16); },
  /** Bu derde akla gelen çare: bildiği adımın bir sonrasına kadar; susturulan ve boşa çıkan çare geçilir. */
  think(p, by) {
    const c = this.circle, list = keys(CURES).filter((id) => CURES[id].woe === p.k && (c.quiet[id] ?? 0) <= this.day && CURES[id].step <= this.lore1(CURES[id].fam) + 1).sort((a, b) => CURES[a].step - CURES[b].step);
    const bad = (id) => by.mind.tried.some((t) => t.cure === id && !t.ok && this.day - t.day < 12); for (const id of list) if (!bad(id) && !c.works.some((w) => LIVE.has(w.state) && w.cure === id)) { const q = this.draft(id, p); if (q) return q; } return null;
  },

  // ---------- bedel ----------
  /** Köy bu işe ne kadar ayırabilir? ok: şimdi, wait: birikince. */
  spare(q, small) {
    const cut = small ? MIND.small : MIND.big, left = {}; for (const p of this.plans) add(left, costOf(p.type, p.mat)); // oyuncunun planlarının malzemesi ayrıdır
    for (const [k, n] of Object.entries(q.cost)) { const have = (this.res[k] ?? 0) - (left[k] ?? 0) - (k === 'wood' || k === 'stone' ? MIND.keep : 0); if (n > have || (n > 6 && n > (this.res[k] ?? 0) * cut + (small ? 4 : 0))) return false; } return true;
  },

  // ---------- söz ----------
  /** Bir kişinin oyu: { n, why }. Kendi derdi, dostluğu, bildiği, denediği, huyu ve malın azlığı. */
  vote(v, q, by) {
    const m = this.mindOf(v), d = CURES[q.cure] ?? CUSTOMS[q.custom], roll = () => ((Math.imul((v.id * 2654435761) ^ (this.seed + this.day * 7919) ^ ((q.cost?.wood ?? 3) * 31), 48271) >>> 8) & 1023) / 1024, own = q.cure ? Math.min(1.6, (this.ache(v, q.woe) / WOES[q.woe].need) * 2.5) : Math.min(1.2, d.woes.reduce((s, k) => s + this.ache(v, k) / WOES[k].need, 0) * 1.5), t = this.trustOf(v, by) / 40, parts = [];
    parts.push([own, 'yesOwn']); parts.push([t, t > 0 ? 'yesTrust' : 'noTrust']); if (m.heard?.[q.woe]) parts.push([0.35, 'yes']); if (d.fam && m.know[d.fam] >= d.step) parts.push([0.7, 'yesKnow']);
    const past = q.cure && m.tried.findLast((o) => o.cure === q.cure); if (past) parts.push([past.ok ? 0.9 : -1.5, past.ok ? 'yesKnow' : 'noTried']);
    const heavy = q.cost ? Math.max(0, ...Object.entries(q.cost).map(([k, n]) => n / Math.max(20, this.res[k] ?? 0))) : 0.15; parts.push([-heavy * (this.acts(v, 'stingy') ? 3 : this.acts(v, 'generous') ? 0.6 : 1.5), 'noCost']);
    const guard = ['fear', 'dark', 'flood', 'fire'].includes(q.woe) || q.custom === 'homeward'; if (guard && this.acts(v, 'timid')) parts.push([0.8, 'yesOwn']); if (guard && this.acts(v, 'bold')) parts.push([-0.8, 'noBold']); if ((q.cure === 'bench' || q.custom === 'song' || q.custom === 'pot') && this.acts(v, 'merry')) parts.push([0.9, 'yes']); if (['hunger', 'dry'].includes(q.woe) && this.acts(v, 'glutton')) parts.push([0.7, 'yesOwn']); if (q.custom === 'pantry' && this.acts(v, 'glutton')) parts.push([-1, 'no']); if (q.custom === 'homeward' && this.acts(v, 'diligent')) parts.push([-0.7, 'no']);
    parts.push([(roll() - 0.42) * 0.9, 'x']); const n = parts.reduce((s, p) => s + p[0], 0), lead = parts.filter((p) => p[1] !== 'x' && Math.sign(p[0]) === Math.sign(n)).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0]; return { n, why: Math.abs(lead?.[0] ?? 0) > 0.2 ? lead[1] : n > 0 ? 'yes' : 'no' };
  },
  /** Köy bir öneriyi oylar; sözler lines'a eklenir. */
  poll(q, by, lines) {
    const yes = [], nay = [], all = this.adults.filter((v) => v !== by && !v.away), line = (v, key) => { const s = VOICE[key], k = v.id + this.day, bank = s.map((_, n) => s[(k + n) % s.length].replace('{o}', by.name)), t = bank.find((q) => !lines.some((l) => l.t === q)) ?? bank[0]; lines.push({ id: v.id, n: v.name, t, up: key.startsWith('yes') ? 1 : key.startsWith('no') ? -1 : 0 }); };
    for (const v of all) { const o = this.vote(v, q, by); if (o.n > 0.25) yes.push([v, o]); else if (o.n < -0.2) nay.push([v, o]); } yes.sort((a, b) => b[1].n - a[1].n); nay.sort((a, b) => a[1].n - b[1].n);
    for (const [v, o] of yes.slice(0, 2)) line(v, o.why); for (const [v, o] of nay.slice(0, 2)) line(v, o.why); const ok = yes.length + 1 > nay.length && (yes.length > 0 || all.length < 2);
    for (const [v] of yes) this.lean(by, v, 2); for (const [v, o] of nay.slice(0, 3)) this.lean(by, v, o.n < -1 || o.why === 'noBold' ? -12 : -5); return { ok, yes: yes.map((q2) => q2[0]), nay: nay.map((q2) => q2[0]), line };
  },

  // ---------- meclis ----------
  /** Sabah toplantısı: başlar seçilir, küsler barıştırılır, dertler konuşulur. Kararlar burada verilir, sözler gün başında tek tek duyulur. */
  council() {
    const c = this.circle, folk = this.adults.filter((v) => !v.away); if (this.over || this.day < MIND.from || folk.length < 3 || (this.day - c.last < MIND.gap && !this.aches().some((p) => p.w >= 1 && WOES[p.k].urgent))) return; const lines = [], made = [];
    const head = this.person(c.speaker), open = (v, t) => lines.push({ id: v.id, n: v.name, t, up: 0 });
    if (!head || this.day - c.elected >= MIND.term) this.elect(folk, lines); this.reconcile(folk, lines);
    const live = c.works.filter((w) => LIVE.has(w.state)).length; let left = this.isGreat() ? 1 : 2, room = MIND.busy - live;
    for (const p of this.aches()) {
      if (left <= 0 || room <= 0) break; if (p.w < 1 || (this.isGreat() && !WOES[p.k].urgent)) continue; if ((c.quiet['~' + p.k] ?? 0) > this.day) continue;
      const sore = p.who[0], by = this.acts(sore, 'timid') && p.who.length > 1 && p.w < 2 ? p.who.slice(1).sort((a, b) => b.mind.stand - a.mind.stand)[0] : sore, q = this.think(p, by); if (!q) { this.dream(p, sore); continue; }
      open(sore, WOES[p.k].tell[(sore.id + this.day) % WOES[p.k].tell.length]); if (by !== sore) open(by, `${sore.name} söylemeye çekiniyor, ben söyleyeyim.`); open(by, CURES[q.cure].pitch); const r = this.poll(q, by, lines); left--; c.quiet['~' + p.k] = this.day + 2;
      if (!r.ok) { r.line(by, 'fail'); c.quiet[q.cure] = this.day + 3; by.mind.joy = Math.max(0, by.mind.joy - 4); made.push(`${q.name}: olmadı, ${r.nay.length} kişi istemedi`); continue; }
      const w = { id: this.nextId++, ...q, by: by.id, byName: by.name, day: this.day, was: p.n / (1 + MIND.fade), pop: this.villagers.length, people: p.who.length, votes: [r.yes.length + 1, r.nay.length], fans: r.yes.map((v) => v.id), state: 'wait' }; c.works.push(w); room--; by.mind.pride = 1;
      const asks = c.mode === 0 || (c.mode === 1 && !CURES[q.cure].small); if (asks) { w.state = 'ask'; w.ends = this.day + 4; r.line(by, 'ask'); this.say(`Köy sana danışıyor: ${this.tag(by)} ${q.name.toLocaleLowerCase('tr')} istiyor.`, 'info', w.x, w.y); } else if (!this.spare(q, CURES[q.cure].small)) r.line(by, 'wait'); else r.line(by, 'pass');
      made.push(`${q.name}: ${w.votes[0]} evet, ${w.votes[1]} hayır`);
    }
    if (left > 0) this.customTalk(lines, made); if (!lines.length) return; c.last = this.day; c.log.unshift({ day: this.day, lines, made }); if (c.log.length > 8) c.log.pop();
    c.talk = { day: this.day, n: 0, next: this.clock + 2.5, lines }; if (made.length) this.say(`Köy ocak başında toplandı. ${made.join('. ')}.`, 'info', ...this.placeOf());
  },
  /** Çaresi bilinmeyen dert bir buluşun fikrine dönüşür. */
  dream(p, v) { const id = { ore: 'carts', haul: 'carts', dry: 'water', sump: 'water', dark: 'lantern', sick: 'herbs' }[p.k]; if (!id || this.knows(id) || (this.tech.ideas[id]?.p ?? 0) > 0.05 || !this.openIdeas().includes(id)) return; this.inspire(id, 0.1, v, `${WOES[p.k].name} canına tak edince`); },
  elect(folk, lines) {
    const c = this.circle, love = (o) => folk.reduce((s, v) => s + (v === o ? 0 : this.trustOf(v, o)), 0) / folk.length + o.mind.stand * 6 + (this.isElder(o) ? 4 : 0) + (this.acts(o, 'timid') ? -6 : 0); for (const v of folk) this.mindOf(v);
    const was = c.speaker, top = [...folk].sort((a, b) => love(b) - love(a))[0]; c.speaker = top.id; c.elected = this.day; const used = new Set(); for (const k in POSTS) { const o = folk.filter((v) => !used.has(v.id) && !v.guard).sort((a, b) => this.kindRank(b, k) * 10 + love(b) - this.kindRank(a, k) * 10 - love(a))[0]; if (o) { used.add(o.id); if (c.posts[k] !== o.id) this.remember(o, `${POSTS[k]} seçildi`); c.posts[k] = o.id; } }
    if (was !== top.id) { lines.push({ id: top.id, n: top.name, t: 'Bana güvendiniz, sözünüzü taşıyacağım.', up: 0 }); this.remember(top, 'Köyün sözcüsü seçildi'); if (this.day > MIND.from + MIND.term) this.chronicle(`${this.tag(top)} köyün sözcüsü oldu.`, 'pop'); }
  },
  /** Sözcü küs iki kişiyi barıştırmayı dener. */
  reconcile(folk, lines) {
    const head = this.person(this.circle.speaker); if (!head) return; for (const a of folk) { const { foe } = this.pals(a); if (!foe || a === head || foe === head || this.day - (a.mind.peace ?? 0) < 3) continue; a.mind.peace = this.day; const ok = this.crand() < 0.45 + (this.trustOf(a, head) + this.trustOf(foe, head)) / 200;
      lines.push({ id: head.id, n: head.name, t: `${a.name}, ${foe.name}, yeter artık. Uzatın ellerinizi.`, up: 0 }); if (ok) { this.lean(a, foe, MIND.heal - MIND.cross); this.lean(foe, a, MIND.heal); this.remember(a, `${foe.name} ile barıştı`); this.remember(foe, `${a.name} ile barıştı`); this.lean(a, head, 5); } lines.push({ id: a.id, n: a.name, t: ok ? 'Tamam, geçti gitti.' : 'Daha değil.', up: ok ? 1 : -1 }); return; }
  },
  /** Töre: birikmiş dert için bir kural önerilir ya da eskisi yoklanır. */
  customTalk(lines, made) {
    const c = this.circle, joy = this.villageJoy(), old = c.customs.find((q) => this.day - q.day >= MIND.trial && !q.kept), folk = this.adults, spk = (v, t, up = 0) => lines.push({ id: v.id, n: v.name, t, up });
    if (old) { const d = CUSTOMS[old.id], v = folk[Math.floor(this.crand() * folk.length)], bad = joy < old.joy - 6; if (bad) { c.customs = c.customs.filter((q) => q !== old); c.quiet['t' + old.id] = this.day + 14; spk(v, `"${d.name}" bize iyi gelmedi, bırakalım.`, -1); made.push(`"${d.name}" töresi kalktı`); this.chronicle(`Köy "${d.name}" töresinden vazgeçti.`, 'event'); } else { old.kept = 1; spk(v, `"${d.name}" bize iyi geldi, kalsın.`, 1); } return; }
    if (this.day < MIND.from + 2 || c.customs.length >= MIND.laws || (c.quiet.custom ?? 0) > this.day) return; const w = {}; for (const p of this.aches()) w[p.k] = (w[p.k] ?? 0) + p.w;
    const list = keys(CUSTOMS).filter((id) => !this.custom(id) && (c.quiet['t' + id] ?? 0) <= this.day).map((id) => [id, CUSTOMS[id].woes.reduce((s, k) => s + (w[k] ?? 0), 0)]).filter((q) => q[1] >= 0.8).sort((a, b) => b[1] - a[1]); if (!list.length) return;
    const [id] = list[0], d = CUSTOMS[id], sore = [...folk].sort((a, b) => d.woes.reduce((s, k) => s + this.ache(b, k) - this.ache(a, k), 0))[0]; this.mindOf(sore); spk(sore, d.pitch); const r = this.poll({ custom: id, woe: d.woes[0] }, sore, lines); c.quiet.custom = this.day + 3;
    if (!r.ok) { c.quiet['t' + id] = this.day + 8; made.push(`"${d.name}" töresi: istenmedi`); return; } if (c.mode === 0) { c.works.push({ id: this.nextId++, custom: id, name: `Töre: ${d.name}`, by: sore.id, byName: sore.name, day: this.day, state: 'ask', ends: this.day + 4, x: this.center.x, y: this.center.y, cost: {}, votes: [r.yes.length + 1, r.nay.length] }); return; }
    this.adopt(id, sore); made.push(`Yeni töre: "${d.name}"`);
  },
  adopt(id, v) { this.circle.customs.push({ id, day: this.day, joy: this.villageJoy(), by: v?.name }); this.chronicle(`Köy bir töre koydu: "${CUSTOMS[id].name}".`, 'pop'); if (v) this.remember(v, `"${CUSTOMS[id].name}" töresini o önerdi`); },
  dropCustom(id) { const c = this.circle; if (!this.custom(id)) return false; c.customs = c.customs.filter((q) => q.id !== id); c.quiet['t' + id] = this.day + 14; return true; },
  villageJoy() { const a = this.adults.filter((v) => v.mind); return a.length ? a.reduce((s, v) => s + v.mind.joy, 0) / a.length : 60; },

  // ---------- toplanma ----------
  /** Meclise katılan köylü ocağın çevresinde durur. */
  atCouncil(v, dt) {
    const t = this.circle?.talk; if (!t || t.day !== this.day || this.phase !== 'day') return false; const k = t.seats?.indexOf(v.id) ?? -1; if (k < 0) return false; if (v.scare > this.now || v.rest || v.carry || v.job) return false;
    const c = this.center, a = (k / t.seats.length) * 6.283 + 0.3, i = at(Math.round(c.x + 1 + Math.cos(a) * 3), Math.round(c.y + 1 + Math.sin(a) * 2.8)); if (this.walkCost(i) < Infinity) { const r = this.goTo(v, { x: i % N, y: (i / N) | 0, w: 1, h: 1 }, dt); if (r !== 'there') return true; } v.face = c.x + 1.5 < v.x ? -1 : 1; return true;
  },
  councilTick() {
    const c = this.circle, t = c?.talk; if (!t) return; if (t.day !== this.day || this.phase !== 'day') { c.talk = null; return; }
    if (!t.seats) { const q = this.center, say = [...new Set(t.lines.map((l) => l.id))]; t.seats = this.adults.filter((v) => !v.guard && !v.rest && Math.hypot(v.x - q.x, v.y - q.y) < MIND.reach).sort((a, b) => say.includes(b.id) - say.includes(a.id)).slice(0, MIND.seats).map((v) => v.id); }
    if (this.clock < t.next) return; const l = t.lines[t.n++]; if (!l || t.n > 6) { c.talk = null; return this.startWorks(); } t.next = this.clock + MIND.beat; const v = this.person(l.id); if (v) { v.words = { t: l.t, until: this.now + MIND.beat + 0.6, up: l.up }; this.emit({ type: 'chat', x: v.x, y: v.y }); }
  },

  // ---------- iş ----------
  /** Parası yeten işler başlar, imece kurulur. */
  startWorks() {
    if (this.over || this.phase !== 'day') return; const c = this.circle;
    for (const w of c.works) if (w.state === 'wait') { if (this.day - w.day > 3) { w.state = 'bad'; w.note = 'malzeme yetmedi'; c.quiet[w.cure] = this.day + 3; continue; } if (this.spare(w, CURES[w.cure].small)) this.raiseWork(w); }
  },
  raiseWork(w) {
    const again = this.draft(w.cure, { k: w.woe, x: w.x, y: w.y, n: 1, who: [] }); if (!again) { w.state = 'bad'; w.note = 'yeri kalmadı'; return; } const { cost } = again; Object.assign(w, again); w.paid = { ...cost }; w.state = 'build'; w.start = this.day; w.ids = [];
    if (w.rig) for (const [k, n] of Object.entries(cost)) this.res[k] -= n;
    else if (w.mine) { const b = this.byId.get(w.mine), r = w.cure === 'track' ? this.layTrack(b) : w.cure === 'iron' ? this.ironTrack(b) : this.fit(b, w.cure === 'vent' ? 'vent' : 'handpump'); if (!r.ok) { w.state = 'bad'; w.note = 'olmadı'; return; } }
    else { let put = 0; for (const p of w.parts) { const r = this.place(p.type, p.x, p.y); if (r.ok) { put++; if (r.building) { r.building.by = w.by; r.building.work = w.id; w.ids.push(r.building.id); } } } if (!put) { w.state = 'bad'; w.note = 'yeri kalmadı'; return; } }
    const by = this.person(w.by), crew = this.adults.filter((v) => !v.guard && !v.rest && !v.away && !v.mind?.crew && (v.id === w.by || w.fans?.includes(v.id))).sort((a, b) => (b.id === w.by) - (a.id === w.by) || this.trustOf(b, by ?? b) + this.kindRank(b, 'build') * 8 + this.ache(b, w.woe) - this.trustOf(a, by ?? a) - this.kindRank(a, 'build') * 8 - this.ache(a, w.woe)).slice(0, MIND.crew);
    w.crew = crew.map((v) => v.id); if (w.rig || w.ids.length) for (const v of crew) { this.mindOf(v).crew = w.id; if (v.job && !v.carry && v.job.kind !== 'scout' && !v.job.wild && !v.under) this.dropJob(v); }
    this.say(`${by ? this.tag(by) : w.byName} ve komşuları işe koyuldu: ${w.name}.`, 'good', w.x, w.y); this.workCheck(w);
  },
  /** Bitti mi? Bitince hüküm günü beklenir. */
  workCheck(w) {
    if (w.state !== 'build') return; if (w.rig ? w.laid.length < w.tiles.length : w.ids.some((id) => { const b = this.byId.get(id); return b && !b.built; })) return; if (!w.rig && !w.mine && w.ids.length && !w.ids.some((id) => this.byId.get(id))) { w.state = 'bad'; w.note = 'yıkıldı'; return; }
    w.state = 'test'; w.done = this.day; if (TREAD.has(w.cure)) { const st = (this.circle.steps ??= {}); for (const i of workTiles(w)) st[i] = 0; } const crew = (w.crew ?? []).map((id) => this.person(id)).filter(Boolean), d = CURES[w.cure]; for (let i = 1; i < crew.length && i < 5; i++) this.moment(crew[0], crew[i], 'works'); for (const v of crew) { delete v.mind.crew; v.mind.know[d.fam] = Math.max(v.mind.know[d.fam] ?? 0, d.step); v.mind.joy = Math.min(100, v.mind.joy + 5); for (const o of crew) this.lean(v, o, 8); } // birlikte çalışan dost olur
    const by = this.person(w.by); if (by) this.emit({ type: 'idea', x: by.x, y: by.y });
  },
  /** Dert şimdi ne durumda? was: işten önceki, now: bugünkü ağırlık; cut: azalma payı (eksi ise arttı). Yol işlerinde günde kaç kez basıldığı sayılır. */
  workGain(w) {
    if (!w.cure) return null; const over = ['good', 'bad'].includes(w.state), tread = TREAD.has(w.cure); if (tread) { const st = this.circle.steps ?? {}, sum = over ? null : workTiles(w).reduce((s, i) => s + (st[i] ?? 0), 0); return { tread, steps: over ? w.steps ?? 0 : Math.round(sum / Math.max(1, this.day - (w.done ?? this.day))), need: MIND.steps }; }
    const now = over ? w.left ?? 0 : this.acheAt(w.woe, w.x, w.y); return { was: w.was, now, cut: w.was > 0 ? 1 - now / w.was : 0, need: 1 - MIND.good };
  },
  /** Bir derdin çaresi ne durumda? { k: live | ask | quiet | soon | none, t, work } */
  woePlan(p) {
    const c = this.circle, w = c.works.filter((q) => q.woe === p.k && (LIVE.has(q.state) || q.state === 'test')).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (w) return { k: w.state === 'ask' ? 'ask' : 'live', work: w, t: { ask: `${w.name} için senden yanıt bekliyorlar.`, wait: `${w.name} kurulacak, malzeme bekliyor.`, build: `${w.name} kuruluyor.`, test: `${w.name} kuruldu, işe yarıyor mu diye bakıyorlar.` }[w.state] };
    const when = Math.max(1, (c.last || 0) + MIND.gap - this.day), rest = (c.quiet['~' + p.k] ?? 0) - this.day; if (p.w < 1) return { k: 'quiet', t: 'Henüz meclise getirecek kadar büyümedi.' };
    const cures = keys(CURES).filter((id) => CURES[id].woe === p.k); if (!cures.length) return { k: 'none', t: 'Meclisin bildiği bir çaresi yok, sana kalıyor.' }; const free = cures.filter((id) => (c.quiet[id] ?? 0) <= this.day);
    if (!free.length) { const n = Math.min(...cures.map((id) => c.quiet[id])) - this.day; return { k: 'quiet', t: `Denedikleri tutmadı ya da istenmedi. ${n} gün sonra yeniden konuşurlar.` }; } return { k: 'soon', t: `${Math.max(when, rest, 1)} gün sonraki mecliste konuşulabilir.` };
  },
  /** Köyün dertlerinin son günleri: her sabah tür tür toplam ağırlık. Grafik bundan çizilir. */
  woeDawn() { const c = this.circle, w = {}; for (const p of this.aches()) w[p.k] = Math.round(((w[p.k] ?? 0) + p.w) * 100) / 100; (c.trend ??= []).push({ day: this.day, w, joy: Math.round(this.villageJoy()) }); if (c.trend.length > 10) c.trend.shift(); },
  /** Birkaç gün sonra köy işin sonucuna bakar. */
  judge() {
    const c = this.circle; for (const w of c.works) {
      if (w.state === 'build') { if (this.day - w.start > 3) { for (const v of this.villagers) if (v.mind?.crew === w.id) delete v.mind.crew; if (w.rig) w.tiles = w.tiles.filter((_, k) => w.laid.includes(k)); } this.workCheck(w); }
      if (w.state === 'ask' && this.day > w.ends) { w.state = 'bad'; w.note = 'yanıt gelmedi'; }
      if (w.state !== 'test' || this.day - w.done < MIND.judge) continue; const steps = TREAD.has(w.cure) ? this.trodden(w) : 0, left = this.acheAt(w.woe, w.x, w.y), d = CURES[w.cure], ok = TREAD.has(w.cure) ? steps >= MIND.steps : left <= w.was * MIND.good * Math.max(1, this.villagers.length / (w.pop ?? this.villagers.length)) , by = this.person(w.by); w.steps = steps; w.left = left; w.state = ok ? 'good' : 'bad'; w.judged = this.day; this.say(ok ? `${w.name} işe yaradı: ${WOES[w.woe].name.toLocaleLowerCase('tr')} derdi azaldı.` : `${w.name} tutmadı, ${WOES[w.woe].name.toLocaleLowerCase('tr')} derdi sürüyor.`, ok ? 'good' : 'info', w.x, w.y);
      for (const id of new Set([w.by, ...(w.crew ?? []), ...(w.fans ?? [])])) { const v = this.person(id); if (!v?.mind) continue; v.mind.tried.push({ cure: w.cure, name: w.name, ok, day: this.day }); if (v.mind.tried.length > 5) v.mind.tried.shift(); if (by) this.lean(v, by, ok ? 7 : -5); if (ok) v.mind.know[d.fam] = Math.max(v.mind.know[d.fam] ?? 0, d.step); }
      if (by) { by.mind.stand = Math.max(-3, Math.min(6, by.mind.stand + (ok ? 1 : -1))); if (ok) by.mind.pride = 1; this.remember(by, ok ? `${w.name} fikri işe yaradı` : `${w.name} fikri tutmadı`); }
      if (ok) { if (!(c.first ??= {})[w.cure]) { c.first[w.cure] = 1; this.chronicle(`${by ? this.tag(by) : w.byName} köye ${w.name.toLocaleLowerCase('tr')} kazandırdı.`, 'tool'); } } else { w.note ??= TREAD.has(w.cure) ? 'kimse geçmedi' : 'dert sürüyor'; c.quiet[w.cure] = this.day + MIND.hush; if (w.rig && (w.rig === RIG.rag)) this.liftRigs(w); }
    }
    const old = c.works.filter((w) => !LIVE.has(w.state) && w.state !== 'test'); if (old.length > 14) { const drop = new Set(old.slice(0, old.length - 14)); c.works = c.works.filter((w) => !drop.has(w)); }
  },
  /** Yapılan yola günde kaç kez basıldı? Sayaç bundan sonra tutulmaz. */
  trodden(w) { const st = this.circle.steps ?? {}; let s = 0; for (const i of workTiles(w)) { s += st[i] ?? 0; delete st[i]; } return Math.round(s / Math.max(1, this.day - w.done)); },
  liftRigs(w) { for (const i of w.tiles ?? []) if (this.rig[i] === w.rig) this.rig[i] = 0; this.indexRigs(); this.field = null; },

  // ---------- oyuncu ----------
  setMode(n) { this.circle.mode = Math.max(0, Math.min(2, n)); this.callHands(); },
  /** Danışılan işe yanıt. */
  answerWork(id, yes) {
    const c = this.circle, w = c.works.find((q) => q.id === id && q.state === 'ask'); if (!w) return no('Geçti'); if (!yes) { w.state = 'bad'; w.note = 'sen istemedin'; const k = w.cure ?? 't' + w.custom; c.no[k] = (c.no[k] ?? 0) + 1; c.quiet[k] = this.day + (c.no[k] > 1 ? MIND.hush2 : MIND.hush); return { ok: true }; }
    if (w.custom) { w.state = 'good'; this.adopt(w.custom, this.person(w.by)); return { ok: true }; } if (Object.entries(w.cost).some(([k, n]) => this.res[k] < n)) return no('Kaynak yetersiz'); w.day = this.day; this.raiseWork(w); return w.state === 'bad' ? no(w.note) : { ok: true };
  },
  canUndo(w) { return ['build', 'test', 'good', 'bad'].includes(w.state) && !!w.paid && !w.mine && this.day - w.start < MIND.undo; },
  /** Son günlerin işini tam iadeyle geri alır. */
  undoWork(id) {
    const c = this.circle, w = c.works.find((q) => q.id === id); if (!w || !this.canUndo(w)) return no('Geri alınamaz'); const was = {}; for (const k in w.paid) was[k] = this.res[k];
    if (w.rig) this.liftRigs(w); else { for (const q of w.ids) { const b = this.byId.get(q); if (b) this.demolish(b.x, b.y); } if (!w.ids.length) for (const p of w.parts) { const i = at(p.x, p.y); if (p.type === 'road' ? this.road[i] === 1 : this.ditch[i]) this.demolish(p.x, p.y); } }
    for (const [k, n] of Object.entries(w.paid)) this.res[k] = Math.max(this.res[k], Math.min(was[k] + n, Math.max(this.cap, was[k]))); for (const v of this.villagers) if (v.mind?.crew === w.id) delete v.mind.crew;
    w.state = 'undone'; w.note = 'sen geri aldın'; c.no[w.cure] = (c.no[w.cure] ?? 0) + 1; c.quiet[w.cure] = this.day + (c.no[w.cure] > 1 ? MIND.hush2 : MIND.hush); return { ok: true };
  },
};
const TREAD = new Set(['stones', 'gravel', 'road', 'bridge']);
/** İşin kapladığı kareler. */
const workTiles = (w) => w.tiles ?? (w.parts ?? []).flatMap((p) => (p.type === 'bridge' ? [0, 1, N, N + 1] : [0]).map((d) => at(p.x, p.y) + d));
const MINE_WOE = new Set(['ore', 'air', 'sump']), WIDE = new Set(['roof', 'hunger', 'thirst', 'sick', 'alone', 'blunt', 'idle', 'tired', 'dry', 'flood', 'fire']);
