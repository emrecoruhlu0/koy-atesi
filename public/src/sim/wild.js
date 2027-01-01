// Yaban hayatı, evcilleştirme, av ve köpekler. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, sizeOf, GRASS, ANIMALS, WILD, WILDLIFE, DOGS, DOG, DOG_NAMES, VILLAGER, SKILL } from './data.js';
import { DIRS } from './path.js';

const at = (x, y) => y * N + x, tileOf = (u) => at(Math.floor(u.x), Math.floor(u.y));
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const tileRect = (u) => ({ x: Math.floor(u.x), y: Math.floor(u.y), w: 1, h: 1 });
const DIAG = [...DIRS, [1, 1], [1, -1], [-1, 1], [-1, -1]];

export const Wildlife = {
  // ---------- yaban hayvanları ----------
  /** Haritayı ilk kez hayvanla doldurur. Kendi rastgele dizisini kullanır; harita ve saldırılar değişmez. */
  populate() {
    this.wild = [];
    for (const type of Object.keys(WILD)) {
      const k = sizeOf(N).wild, herd = k > 6 ? Math.ceil(WILD[type].count * 1.5) : Infinity; let home = type === 'dog' ? null : this.wildSpot(); // çok büyük haritada sürüler ayrı otlaklara dağılır
      for (let i = 0; i < Math.round(WILD[type].count * k); i++) { if (home && i && i % herd === 0) home = this.wildSpot(); this.addWild(type, home); }
    }
  },
  /** Köyden yürünebilen, karanlıktan ve yuvalardan uzak bir çayır; yoksa null. */
  wildSpot(near = null) {
    for (let k = 0; k < 90; k++) {
      const a = this.nrand() * Math.PI * 2, d = near ? this.nrand() * 3 : WILDLIFE.from + this.nrand() * (WILDLIFE.to + (N - 64) / 6 - WILDLIFE.from), c = near ?? { x: this.hx, y: this.hy };
      const x = Math.floor(c.x + Math.cos(a) * d), y = Math.floor(c.y + Math.sin(a) * d);
      if (this.wildCanStand(x, y) && !this.corrupt[at(x, y)] && this.terrain[at(x, y)] === GRASS && this.canReach({ x: x + 0.5, y: y + 0.5 }, this.center)
        && !this.cores.some((q) => q.hp > 0 && Math.hypot(q.x - x, q.y - y) < 9) && !this.ruins.some((q) => Math.hypot(q.x + 1 - x, q.y + 1 - y) < 7)) return { x: x + 0.5, y: y + 0.5 };
    }
    return null;
  },
  addWild(type, home) {
    const spot = (home && this.wildSpot(home)) ?? this.wildSpot();
    if (!spot) return null;
    const a = { id: this.nextId++, type, x: spot.x, y: spot.y, home: home ?? spot, wait: this.nrand() * 4, face: this.nrand() < 0.5 ? -1 : 1 };
    if (type === 'dog') { // köyde ve çevrede en az olan ırk gelir
      const seen = (b) => this.dogs.filter((o) => o.breed === b).length + this.wild.filter((o) => o.breed === b).length + this.nrand() * 0.9;
      a.breed = Object.keys(DOGS).map((b) => [seen(b), b]).sort((p, q) => p[0] - q[0])[0][1];
    }
    this.wild.push(a);
    return a;
  },
  wildCanStand(x, y) { return inside(x, y) && !this.bmap[at(x, y)] && this.walkCost(at(x, y)) < Infinity; },
  wildName(a) { return a.type === 'dog' ? DOGS[a.breed].name : WILD[a.type].name; },
  updateWild(a, dt) {
    a.moving = false;
    if (a.dead) return;
    if (a.lead) { // evcilleşen hayvan çobanın peşinden gider
      const v = this.person(a.lead);
      if (v?.job?.wild === a.id) { if (gap(a, v) > 1.1) { this.stepToward(a, v.x, v.y, VILLAGER.speed * 1.6 * dt); a.moving = true; } return; }
      a.lead = 0; a.home = { x: a.x, y: a.y };
    }
    if (a.held > this.now) return;
    if (a.wait > 0) { a.wait -= dt; return; }
    if (!a.to) {
      const x = Math.floor(a.x), y = Math.floor(a.y), far = gap(a, a.home), bad = this.corrupt[at(x, y)];
      const open = DIAG.map(([dx, dy]) => ({ x: x + dx + 0.5, y: y + dy + 0.5 })).filter((q) => this.wildCanStand(Math.floor(q.x), Math.floor(q.y)) && (bad || !this.corrupt[tileOf(q)]) && (far < WILDLIFE.roam || gap(q, a.home) < far));
      if (!open.length) { a.wait = 2; return; }
      a.to = open[Math.floor(this.nrand() * open.length)];
    }
    a.moving = true;
    if (this.stepToward(a, a.to.x, a.to.y, WILD[a.type].speed * dt)) { a.to = null; if (this.nrand() < 0.55) a.wait = 1 + this.nrand() * 5; }
  },
  /** Sabah: yaban hayvanları çoğalır, arada bir sahipsiz köpek gelir. */
  wildDawn() {
    this.wild = this.wild.filter((a) => !a.dead);
    for (const a of this.wild) if (!this.wildCanStand(Math.floor(a.x), Math.floor(a.y)) || !this.canReach(a, this.center)) { const s = this.wildSpot(); if (s) { a.x = s.x; a.y = s.y; a.home = s; a.to = null; } }
    for (const type of Object.keys(WILD)) {
      const mine = this.wild.filter((a) => a.type === type);
      if (mine.length >= WILD[type].count * sizeOf(N).wild || this.nrand() > WILDLIFE.back[this.season.id]) continue;
      if (type === 'dog' && this.dogs.length + mine.length >= DOG.max) continue;
      const a = this.addWild(type, type === 'dog' ? null : mine[0]?.home);
      if (a && type === 'dog') { this.say(`Köyün çevresinde sahipsiz bir ${DOGS[a.breed].name} dolaşıyor.`, 'info', a.x, a.y); this.emit({ type: 'bark', x: a.x, y: a.y }); }
    }
    const pets = this.dogs.filter((o) => this.isBreed(o, 'spitz') && !o.hungry).length;
    if (pets) this.mood(Math.min(2, pets));
    this.litter();
  },

  // ---------- evcilleştirme ve av ----------
  incoming(b) { return this.villagers.filter((v) => v.job?.pen === b.id).length; },
  /** Bu hayvanı alabilecek ağıl. eager: çobanlar kendiliğinden gidiyorsa yalnızca küçük sürüyü tamamlar. */
  penFor(type, eager) {
    if (type === 'horse') return this.stableFor();
    return this.buildings.find((b) => {
      if (b.type !== 'pen' || !b.built || this.buildingCorrupted(b)) return false;
      const n = (b.herd ?? 0) + this.incoming(b);
      if (b.animal !== type) return !eager && n === 0;
      return n < (eager ? Math.min(WILDLIFE.flock, this.roomOf(b)) : this.roomOf(b));
    });
  },
  canTame(a) {
    const no = (reason) => ({ ok: false, reason }), bait = WILD[a.type].bait;
    if (!bait) return no('Bu hayvan evcilleşmez');
    if (a.type === 'dog') { if (this.dogs.length >= DOG.max) return no(`Köy en çok ${DOG.max} köpeğe bakabilir`); }
    else if (!a.lead && !this.villagers.some((v) => v.job?.wild === a.id) && !this.penFor(a.type)) return no(a.type === 'horse' ? (this.has('stable') ? 'Ahırda boş yer yok' : 'Önce Ahır kur') : this.has('pen') ? 'Bu hayvana uygun, yeri olan ağıl yok' : 'Önce Ağıl kur');
    if (!a.fed && this.res.food < bait) return no(`Yem için ${bait} tahıl gerekir`);
    return { ok: true };
  },
  /** Oyuncunun işareti: aynısı ikinci kez verilirse kalkar. */
  markWild(a, act) {
    if (a.mark === act) { a.mark = null; return { ok: true }; }
    if (act === 'tame') { const c = this.canTame(a); if (!c.ok) return c; } else if (!WILD[a.type].meat) return { ok: false, reason: 'Bu hayvan avlanmaz' };
    a.mark = act;
    return { ok: true };
  },
  /** Çoban ve avcının bu hayvanla işi: işaretliyse o, değilse köyün ihtiyacı. */
  wildTask(a) {
    if (a.dead) return 'hunt';
    if (a.mark === 'hunt') return 'hunt';
    if (a.mark === 'tame') return this.canTame(a).ok ? 'tame' : null;
    if (a.type === 'deer') return this.res.meat < this.cap * WILDLIFE.larder && this.wild.filter((o) => o.type === 'deer' && !o.dead && !this.villagers.some((v) => v.job?.wild === o.id)).length > 2 ? 'hunt' : null; // soyu tükenmesin
    return (ANIMALS[a.type] || a.type === 'horse') && (a.tame || this.res.food >= WILD[a.type].bait * 3) && this.penFor(a.type, true) ? 'tame' : null;
  },
  herdJob(v, ok, safe, load) {
    const pen = this.nearest(v, this.buildings.filter((b) => b.type === 'pen' && b.built && b.ready >= 1 && (this.res[this.cropOf(b)] ?? 0) < this.cap && safe(b.x, b.y) && ok('b' + b.id) && this.canReach(v, b) && load(b.id) < this.perk(b, 'slots') && !this.buildingCorrupted(b)));
    if (pen) return { kind: 'herd', id: pen.id };
    const taken = new Set(this.villagers.map((o) => o.job?.wild).filter(Boolean));
    let best = null, bd = Infinity, act = null;
    for (const a of this.wild) {
      if (taken.has(a.id) || !ok('w' + a.id) || !safe(a.x, a.y)) continue;
      const d = gap(a, v) - (a.mark ? 40 : 0) - (a.dead ? 60 : 0);
      if (d >= bd) continue;
      const task = this.wildTask(a);
      if (task && this.canReach(v, tileRect(a))) { best = a; bd = d; act = task; }
    }
    if (!best) return null;
    const j = { kind: 'herd', wild: best.id, act };
    if (act === 'tame' && best.type !== 'dog') {
      const b = this.penFor(best.type, !best.mark);
      if (!b) return null;
      if (b.type === 'pen' && b.animal !== best.type) this.bringHerd(b, best.type); // boş ağıl bu türe ayrılır
      j.pen = b.id;
    }
    return j;
  },
  dogHelps(breed) { return this.dogs.some((o) => this.isBreed(o, breed) && !o.hungry); },
  /** Irkı, varsa ikinci ırkı ve soy basamağı. */
  dogKind(o) { return `${o.mix ? `${DOGS[o.breed].name} ve ${DOGS[o.mix].name} kırması` : DOGS[o.breed].name}${o.line ? `, ${o.line}. kuşak soy` : ''}`; },
  updateHandler(v, dt) {
    const j = v.job, a = this.wild.find((o) => o.id === j.wild), trade = this.tradeOf(j);
    if (!a) return this.dropJob(v);
    const work = dt * (0.7 + this.morale / 200) * this.vigor(v, 'herd') * (1 + SKILL.perLevel * this.rank(v, trade));
    const stuck = () => { this.unreachable.set('w' + a.id, this.now + 15); this.dropJob(v); };
    const busy = () => { v.working = true; v.face = a.x < v.x ? -1 : 1; this.train(v, trade, dt); };
    if (gap(a, v) < WILDLIFE.calmAt) a.held = this.now + 0.5; // yaklaşınca durup bakar
    if (j.act === 'hunt' && !a.dead) {
      if (gap(a, v) > WILDLIFE.bow) { if (this.goTo(v, tileRect(a), dt) === 'blocked') stuck(); return; }
      busy(); v.path = null;
      const before = Math.floor(j.t / 1.3);
      j.t += work * (this.dogHelps('hound') ? DOG.hunt : 1);
      if (Math.floor(j.t / 1.3) !== before) this.emit({ type: 'arrow', x: v.x, y: v.y - 0.5, tx: a.x, ty: a.y - 0.2 });
      if (j.t >= WILDLIFE.hunt) { a.dead = true; a.mark = null; v.path = null; }
      return;
    }
    if (a.lead === v.id) { // ağıla götür
      const b = this.byId.get(j.pen);
      if (!b || this.buildingCorrupted(b) || (b.type === 'stable' ? this.horsesOf(b).length >= this.perk(b, 'stalls') : b.herd >= this.roomOf(b))) { a.mark = null; return this.dropJob(v); }
      const r = this.goTo(v, b, dt);
      if (r === 'blocked') return stuck();
      if (r !== 'there') return;
      this.wild = this.wild.filter((o) => o !== a);
      if (b.type === 'stable') {
        const h = this.addHorse(b); h.coat = a.coat ?? a.id % 4; h.g = this.wildGenes(a); h.m = this.marksOf(a, 'horse'); if (a.br) h.br = a.br; this.noteMarks(h, 'horse', b.x + 1, b.y + 1);
        this.emit({ type: 'horse', x: b.x + 1.5, y: b.y + 1 }); this.mood(1);
        this.say(`${this.tag(v)} ahıra bir at getirdi. Adı ${h.name}.`, 'good', b.x + 1.5, b.y + 1);
        return this.dropJob(v);
      }
      this.joinFlock(b, this.wildGenes(a), { m: this.marksOf(a, a.type) });
      this.emit({ type: b.animal, x: b.x + 1.5, y: b.y + 1.5 });
      if (b.herd === 1) this.say(`${this.tag(v)} ağıla ilk hayvanı getirdi: ${WILD[a.type].name.toLocaleLowerCase('tr')}.`, 'good', b.x + 1, b.y + 1);
      return this.dropJob(v);
    }
    const r = this.goTo(v, tileRect(a), dt);
    if (r === 'blocked') return stuck();
    if (r !== 'there') return;
    a.held = this.now + 0.5;
    if (a.dead) { // avı sırtla
      this.wild = this.wild.filter((o) => o !== a);
      j.res = 'meat'; j.n = Math.round(WILD[a.type].meat * (this.dogHelps('hound') ? DOG.hunt : 1));
      return this.dropJob(v);
    }
    if (!a.fed) {
      if (this.res.food < WILD[a.type].bait) return stuck();
      this.res.food -= WILD[a.type].bait; a.fed = true;
    }
    busy();
    const before = Math.floor(a.calm ?? 0);
    a.calm = (a.calm ?? 0) + work * (this.dogHelps('collie') ? DOG.herd : 1);
    if (Math.floor(a.calm) !== before) this.emit({ type: 'calm', x: a.x, y: a.y });
    if (a.calm < WILD[a.type].calm) return;
    a.mark = null; a.tame = true;
    if (a.type !== 'dog') { a.lead = v.id; v.path = null; return; }
    this.wild = this.wild.filter((o) => o !== a);
    const dog = this.addDog(a.breed, a.x, a.y);
    this.say(`${this.tag(v)} bir ${DOGS[a.breed].name} sahiplendi. Adı ${dog.name}. ${DOGS[a.breed].text}`, 'good', a.x, a.y);
    this.mood(2);
    this.dropJob(v);
  },

  // ---------- köpekler ----------
  addDog(breed, x, y, name, { mix, line = 0, ...born } = {}) {
    const free = DOG_NAMES.filter((n) => !this.dogs.some((o) => o.name === n)), d = DOGS[breed], b = { id: this.nextId++, ...born }, hp = Math.round(Math.max(d.hp, mix ? DOGS[mix].hp : 0) * this.lineOf({ line }) * this.dogFx(b, 'tough'));
    const o = { ...b, breed, name: name ?? free[Math.floor(this.nrand() * free.length)] ?? 'Karabaş', x, y, hp, maxHp: hp, line, ...(mix ? { mix } : {}), face: 1, path: null, goal: null, wait: 0, hungry: 0, since: this.day };
    this.dogs.push(o); this.noteMarks(o, 'dog', x, y);
    this.emit({ type: 'bark', x, y });
    return o;
  },
  /** Çoban köpekleri sırayla ağıllara dağılır. */
  isBreed(o, breed) { return o.breed === breed || o.mix === breed; }, // kırma iki ırkın da işini görür
  collieOf(b) { return this.dogs.filter((o) => this.isBreed(o, 'collie'))[this.pens.indexOf(b)]; },
  /** Köpeğin çevresinde durduğu yer. */
  dogPost(o) {
    if (o.post) return o.post;
    if (this.isBreed(o, 'collie')) { const b = this.pens[this.dogs.filter((q) => this.isBreed(q, 'collie')).indexOf(o)]; if (b) return { x: b.x + 1.5, y: b.y + 1.5 }; }
    if (this.phase === 'day') {
      const v = this.isBreed(o, 'hound') ? this.villagers.find((u) => u.job?.act === 'hunt') : this.isBreed(o, 'spitz') ? this.villagers.find((u) => this.isChild(u) && !u.inside) : null;
      if (v) return { x: v.x, y: v.y, near: 1 };
    }
    return { x: this.hx, y: this.hy };
  },
  updateDog(o, dt) {
    const d = DOGS[o.breed], m = DOGS[o.mix], dps = Math.max(d.dps, m?.dps ?? 0) * this.lineOf(o) * this.dogFx(o, 'bite'), leash = Math.max(d.leash ?? 0, m?.leash ?? 0), post = this.dogPost(o), speed = d.speed * this.dogFx(o, 'pace') * (o.hungry ? 0.8 : 1);
    o.biting = false; o.moving = false;
    if (o.hp < o.maxHp * DOG.flee) o.rest = true; else if (o.hp > o.maxHp * 0.75) o.rest = false;
    let foe = null, fd = Infinity;
    if (dps && !o.rest && !(o.hold > this.now)) for (const e of this.raiders) { const k = gap(e, o); if (k < fd && gap(e, post) <= leash) { foe = e; fd = k; } }
    if (foe) {
      if (o.foe !== foe.id) { o.foe = foe.id; this.emit({ type: 'bark', x: o.x, y: o.y }); }
      if (fd <= DOG.reach) { o.biting = true; o.path = null; o.face = foe.x < o.x ? -1 : 1; foe.hp -= dps * (o.hungry ? 0.5 : 1) * dt; return; }
      if (this.walk(o, tileRect(foe), speed, dt) === 'blocked') o.hold = this.now + 2; else o.moving = true;
      return;
    }
    o.foe = 0;
    if (!this.threatened(o, 3)) o.hp = Math.min(o.maxHp, o.hp + DOG.heal * dt);
    if (o.wait > 0) { o.wait -= dt; return; }
    if (!o.stroll || (post.near && Math.hypot(o.stroll.x - post.x, o.stroll.y - post.y) > 3.5)) {
      const a = this.nrand() * Math.PI * 2, r = post.near ? 1.5 : 2 + this.nrand() * 2.5, x = Math.floor(post.x + Math.cos(a) * r), y = Math.floor(post.y + Math.sin(a) * r);
      if (!this.wildCanStand(x, y)) { o.wait = 0.2; return; }
      o.stroll = { x, y, w: 1, h: 1 };
    }
    const r = this.walk(o, o.stroll, speed * (post.near || gap(o, post) > 6 ? 1 : 0.45), dt);
    if (r === 'going') { o.moving = true; return; }
    o.stroll = null; o.wait = post.near ? 0.3 : 1 + this.nrand() * 4;
    if (r === 'blocked') this.freeTrapped(o);
  },
  reapDogs() {
    for (const o of this.dogs) if (o.hp <= 0) { this.emit({ type: 'death', x: o.x, y: o.y }); this.mood(-3); this.say(`${o.name} köyü korurken öldü.`, 'critical', o.x, o.y); }
    if (this.dogs.some((o) => o.hp <= 0)) this.dogs = this.dogs.filter((o) => o.hp > 0);
  },
  /** Akşam: köpekler artan etten, sütten ya da tahıldan yer. İki gece aç kalan gider. */
  feedDogs() {
    for (const o of this.dogs) {
      const k = ['meat', 'milk', 'food'].find((r) => this.res[r] >= DOG.eat);
      if (k) { this.res[k] -= DOG.eat; o.hungry = 0; } else o.hungry++;
    }
    for (const o of this.dogs) if (o.hungry >= 2) this.say(`${o.name} açlıktan köyü terk etti.`, 'warning', ...this.placeOf('kennel'));
    this.dogs = this.dogs.filter((o) => o.hungry < 2);
  },
};
