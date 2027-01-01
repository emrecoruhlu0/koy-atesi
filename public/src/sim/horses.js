// Atlar, ahır ve binicilik. Yöntemler World sınıfına eklenir (world.js sonu).
// At: { id, name, coat, home: ahır, rider: köylü, keep: oyuncu verdi, up: üstünde biri var, in: ahırda, born, hungry }. Binen köylüde v.mount = at numarası.
import { N, RIDE, HORSE_NAMES, HERD, PAIR } from './data.js';

const tileRect = (u) => ({ x: Math.floor(u.x), y: Math.floor(u.y), w: 1, h: 1 });

export const Horses = {
  horsesOf(b) { return this.horses.filter((h) => h.home === b.id); },
  stableRoom(b) { return this.perk(b, 'stalls') - this.horsesOf(b).length - this.incoming(b); },
  stableFor() { return this.buildings.find((b) => b.type === 'stable' && b.built && !this.buildingCorrupted(b) && this.stableRoom(b) > 0); },
  horseOf(v) { return this.horses.find((h) => h.rider === v.id); },
  isFoal(h) { return this.day - h.born < RIDE.adult; },
  canRide(h) { return !h.hungry && !this.isFoal(h); },
  addHorse(b, born = this.day - RIDE.adult) {
    const free = HORSE_NAMES.filter((n) => !this.horses.some((h) => h.name === n));
    const h = { id: this.nextId++, name: free[Math.floor(this.nrand() * free.length)] ?? 'Rüzgâr', coat: Math.floor(this.nrand() * 4), home: b.id, rider: 0, up: false, in: true, x: b.x + 1.5, y: b.y + 1.5, face: 1, born, hungry: false, path: null, goal: null };
    this.horses.push(h);
    return h;
  },
  dismount(h) {
    const v = this.person(h.rider);
    if (v?.mount === h.id) { v.mount = 0; v.path = null; }
    h.up = false; h.path = null; h.goal = null;
  },
  unassign(h) { this.dismount(h); h.rider = 0; h.keep = false; },
  /** Atları ahırın görevine göre dağıtır; uygun binici değişmez. */
  assignHorses() {
    for (const b of this.buildings) if (b.type === 'stable' && b.built) this.horsesOf(b).forEach((h, i) => {
      const use = b.use ?? 'mix', v = this.person(h.rider), fits = (o) => use === 'mix' || (use === 'guard') === !!o.guard;
      if (v && (h.keep || fits(v)) && !v.walks) return;
      if (h.rider) this.unassign(h);
      if (!this.canRide(h)) return;
      const first = use === 'guard' || (use === 'mix' && i % 2 === 0), c = this.center;
      const score = (o) => (!!o.guard === first ? 1000 : 0) + (o.guard ? this.rank(o, 'guard') * 5 : (o.job?.kind === 'scout' ? 60 : Math.hypot(o.x - c.x, o.y - c.y)) + (this.isElder(o) ? 6 : 0)); // ustalar ve uzakta çalışanlar önce
      const list = this.adults.filter((o) => !o.walks && !o.sick && fits(o) && !this.horseOf(o));
      if (list.length) h.rider = list.reduce((a, o) => (score(o) > score(a) ? o : a)).id;
    });
  },
  /** Oyuncu köylüye at verir ya da atını geri alır. */
  giveHorse(v) {
    const mine = this.horseOf(v), no = (reason) => ({ ok: false, reason });
    if (mine) { this.unassign(mine); v.walks = true; return { ok: true }; }
    if (this.isChild(v)) return no('Çocuklar ata binemez');
    const h = this.horses.filter((q) => this.canRide(q) && !q.keep).sort((p, q) => !!p.rider - !!q.rider)[0];
    if (!h) return no(this.horses.length ? 'Verilecek at kalmadı' : 'Köyde at yok, önce Ahır kur');
    this.unassign(h); h.rider = v.id; h.keep = true; v.walks = false;
    return { ok: true, horse: h };
  },
  /** Atı olan köylü atına yürür ve biner. Yapacak bir şey yoksa false. */
  saddleUp(v, dt, far = Infinity) {
    if (v.mount || !this.horses.length) return false;
    const h = this.horseOf(v);
    if (!h || h.skip > this.now || !this.canRide(h) || Math.hypot(h.x - v.x, h.y - v.y) > far) return false;
    if (h.in && !this.byId.get(h.home)) return false; // ahırı az önce yıkıldı
    h.held = this.now + 0.5; // binicisi gelirken bekler
    const r = this.goTo(v, h.in ? this.byId.get(h.home) : tileRect(h), dt, null);
    if (r === 'blocked') { h.skip = this.now + 15; return false; }
    if (r === 'there') { v.mount = h.id; v.path = null; v.run = 0; h.up = true; h.in = false; this.emit({ type: 'horse', x: v.x, y: v.y }); }
    return true;
  },
  updateHorse(h, dt) {
    h.moving = false;
    const v = this.person(h.rider);
    if (this.byId.get(h.home)?.type !== 'stable') { // ahırı yıkıldı
      const b = this.stableFor();
      if (b) { h.home = b.id; h.in = false; } else return this.freeHorse(h);
    }
    if (h.rider && !v) { h.rider = 0; h.keep = false; h.up = false; }
    if (h.up) {
      if ((!v.inside || v.tun) && this.canRide(h)) { // tünelden atıyla geçer
        h.x = v.x; h.y = v.y; h.face = v.face; return; }
      this.dismount(h);
    }
    if (h.in || h.held > this.now) return;
    const b = this.byId.get(h.home), r = this.walk(h, b, RIDE.loose, dt);
    if (r === 'going') { h.moving = true; return; }
    h.in = true; h.path = null; h.goal = null; h.x = b.x + 1.5; h.y = b.y + 1.5;
  },
  /** Yeri kalmayan at kırlara döner; yeniden evcilleştirilebilir. */
  freeHorse(h, by) {
    this.unassign(h);
    this.horses = this.horses.filter((q) => q !== h);
    const s = this.wildSpot() ?? { x: this.hx, y: this.hy + 3 };
    this.wild.push({ id: h.id, type: 'horse', x: s.x, y: s.y, home: { x: s.x, y: s.y }, wait: 0, face: 1, coat: h.coat, g: this.horseGenes(h), m: this.marksOf(h, 'horse'), br: h.br, fed: true });
    this.say(by ? `${h.name} kırlara salındı.` : `Ahırsız kalan ${h.name} kırlara döndü.`, 'warning', h.x, h.y);
  },
  horseFodder(b) { return this.horsesOf(b).reduce((s, h) => s + this.horseEat(h), 0); },
  /** Akşam: atlar yer. Aç kalan at ölmez, ertesi gün binilmez. */
  feedHorses() {
    let n = 0;
    for (const h of this.horses) { const each = this.horseEat(h); h.hungry = this.res.food < each; if (h.hungry) n++; else this.res.food -= each; }
    if (n) this.say(`${n} ata yem yetmedi, yarın dinlenecekler.`, 'warning', ...this.placeOf('stable'));
  },
  /** Sabah: tok iki yetişkin atı olan ahırda tay doğabilir. */
  foalDawn() {
    for (const b of this.buildings) if (b.type === 'stable' && b.built && !this.buildingCorrupted(b)) {
      const n = this.horsesOf(b).filter((h) => this.canRide(h)).length;
      if (n < 2 || this.stableRoom(b) <= 0) continue;
      const pair = this.matesOf(b).filter((h) => this.canRide(h)).length === 2 && this.res.food >= PAIR.feed.horse; if (pair) this.res.food -= PAIR.feed.horse;
      b.grow = (b.grow ?? 0) + n * RIDE.breed + (pair ? PAIR.foal : 0);
      if (b.grow < 1) continue;
      b.grow = 0;
      const kid = this.foalGenes(b), h = this.addHorse(b, this.day); Object.assign(h, kid); this.noteMarks(h, 'horse', b.x + 1.5, b.y + 1);
      this.mood(2); this.say(`Ahırda bir tay doğdu: ${h.name}.`, 'good', b.x + 1.5, b.y + 1);
    }
  },
};
