// Kişisel Sosyal Bağlar: Silah Arkadaşlığı (omuz omuza & intikam öfkesi), Usta-Çırak Mirası (Usta Sırrı) ve Hanedan/Lonca Rekabeti. Yöntemler World sınıfına eklenir (world.js sonu).
import { dice } from './lore.js';

export const KINSHIP = {
  maxBonds: 3,
  comradeReach: 6,
  comradeFight: 1.18,
  comradeWork: 1.12,
  vengeanceDur: 20,
  vengeanceDmg: 1.5,
  mentorDays: 3,
  mentorXp: 18,
  rivalSamePen: 0.85,
  rivalRaceBoost: 1.18,
};

export const SECRETS = {
  swift_hands: { name: 'Çevik El', work: 1.15, text: 'tüm işlerde +%15 hız' },
  true_eye: { name: 'Keskin Göz', fight: 1.18, text: 'dövüşte +%18 hasar' },
  iron_grip: { name: 'Demir Bilek', hp: 1.15, text: '+%15 dayanıklılık' },
  frugal_craft: { name: 'İnce Zanaat', craft: 1.18, text: 'atölye ve inşaatta +%18 hız' },
};

const SECRET_KEYS = Object.keys(SECRETS);

export const Kinship = {
  /** İki köylü arasında tek yönlü ya da çift yönlü bağ ekler (kişi başı en çok 3 bağ). */
  addBond(a, b, kind, extra = {}) {
    if (!a || !b || a.id === b.id || this.isChild(a) || this.isChild(b)) return false;
    a.bonds ??= [];
    b.bonds ??= [];
    if (a.bonds.some((x) => x.id === b.id) || b.bonds.some((x) => x.id === a.id)) return false;
    if (a.bonds.length >= KINSHIP.maxBonds || b.bonds.length >= KINSHIP.maxBonds) return false;
    const rev = kind === 'mentor' ? 'pupil' : kind === 'pupil' ? 'mentor' : kind;
    a.bonds.push({ id: b.id, kind, since: this.day, ...extra });
    b.bonds.push({ id: a.id, kind: rev, since: this.day, ...extra });
    return true;
  },

  /** İki köylü arasındaki bağı kaldırır. */
  dropBond(a, bId) {
    if (a?.bonds) a.bonds = a.bonds.filter((x) => x.id !== bId);
    const b = this.person(bId);
    if (b?.bonds) b.bonds = b.bonds.filter((x) => x.id !== a?.id);
  },

  /** Silah arkadaşlığı, İntikam Öfkesi ve Usta Sırrı dövüş hasar çarpanı. */
  kinshipFightFx(v) {
    if (!v) return 1;
    let k = 1;
    if ((v.vengeance ?? 0) > this.now) k *= KINSHIP.vengeanceDmg;
    if (v.secret && SECRETS[v.secret]?.fight) k *= SECRETS[v.secret].fight;
    if (v.bonds?.length) {
      const nearComrade = v.bonds.some((x) => {
        if (x.kind !== 'comrade') return false;
        const o = this.person(x.id);
        return o && o.hp > 0 && !o.inside && Math.hypot(o.x - v.x, o.y - v.y) <= KINSHIP.comradeReach;
      });
      if (nearComrade) k *= KINSHIP.comradeFight;
    }
    return k;
  },

  /** Kişisel bağlar ve Usta Sırrı çalışma hızı çarpanı (aynı binadaki rakip yavaşlatır, ayrı binadaki rakip yarıştırır!). */
  kinshipWorkFx(v, j, b) {
    if (!v) return 1;
    let k = 1;
    if (v.secret) {
      const s = SECRETS[v.secret];
      if (s?.work) k *= s.work;
      if (s?.craft && (j?.kind === 'craft' || j?.kind === 'build')) k *= s.craft;
    }
    if (!v.bonds?.length) return k;
    for (const x of v.bonds) {
      const o = this.person(x.id);
      if (!o || o.hp <= 0) continue;
      if (x.kind === 'comrade' && !o.inside && Math.hypot(o.x - v.x, o.y - v.y) <= KINSHIP.comradeReach) {
        k *= KINSHIP.comradeWork;
      } else if (x.kind === 'rival' && j && o.job) {
        if (b && o.job.id && o.job.id === b.id) k *= KINSHIP.rivalSamePen;
        else if (o.job.kind === j.kind && o.job.id !== j.id) k *= KINSHIP.rivalRaceBoost;
      }
    }
    return k;
  },

  /** Demir Bilek sırrı ek can çarpanı. */
  kinshipHpFx(v) {
    return v?.secret && SECRETS[v.secret]?.hp ? SECRETS[v.secret].hp : 1;
  },

  /** Köylü öldüğünde silah arkadaşları İntikam Öfkesine girer, çırakların bağı kopar. */
  kinshipOnDeath(dead) {
    if (!dead?.bonds?.length) return;
    for (const x of [...dead.bonds]) {
      const o = this.person(x.id);
      if (!o || o.hp <= 0) continue;
      o.bonds = (o.bonds ?? []).filter((q) => q.id !== dead.id);
      if (x.kind === 'comrade') {
        o.vengeance = this.now + KINSHIP.vengeanceDur;
        o.grief = Math.max(o.grief ?? 0, this.day + 2);
        this.remember(o, `Silah arkadaşı ${this.tag(dead)} için intikam yemini etti`);
        this.say(`${this.tag(o, true)} silah arkadaşı ${this.tag(dead)}'ı kaybetti ve İntikam Öfkesine kapıldı!`, 'warning', o.x, o.y);
      } else if (x.kind === 'mentor') {
        // dead was mentor, o was pupil
        this.remember(o, `Ustası ${this.tag(dead)} sırrını aktaramadan öldü`);
      }
    }
    dead.bonds = [];
  },

  /** Şenlikte ya da barışta rakiplerden biri barışıp silah arkadaşına döner. */
  reconcileRivals() {
    for (const v of this.adults) {
      const r = v.bonds?.find((x) => x.kind === 'rival');
      if (!r) continue;
      const o = this.person(r.id);
      if (!o) continue;
      r.kind = 'comrade';
      const back = o.bonds?.find((x) => x.id === v.id);
      if (back) back.kind = 'comrade';
      this.mood(4);
      this.remember(v, `${this.tag(o)} ile barıştı`);
      this.say(`Şenlik sofrasında ${this.tag(v)} ve ${this.tag(o)} rekabeti bırakıp dost oldu! (+4 moral).`, 'good', v.x, v.y);
      return true;
    }
    return false;
  },

  /** Sabah: yeni silah arkadaşlığı, usta-çırak mezuniyeti ve hanedan/lonca rekabeti oluşur. */
  kinshipDawn() {
    const adults = this.adults.filter((v) => !v.away);
    // 1. Mevcut çırakları ilerlet ve mezun et
    for (const v of adults) {
      for (const x of [...(v.bonds ?? [])]) {
        if (x.kind !== 'pupil') continue;
        const master = this.person(x.id);
        if (!master || master.hp <= 0) { this.dropBond(v, x.id); continue; }
        const trade = x.trade ?? this.bestSkill(master)?.kind ?? 'wood';
        this.train(v, trade, KINSHIP.mentorXp); this.moment(v, master, 'lesson');
        if (this.day - x.since >= KINSHIP.mentorDays) {
          const sec = SECRET_KEYS[Math.floor(dice(this.seed, v.id * 43 + master.id * 17, 1101) * SECRET_KEYS.length)];
          if (!v.secret) v.secret = sec;
          this.dropBond(v, master.id);
          this.addBond(v, master, 'comrade');
          this.remember(v, `Ustası ${this.tag(master)}'dan ${SECRETS[v.secret].name} sırrını öğrendi`);
          this.say(`${this.tag(v, true)}, ustası ${this.tag(master)}'ın yanında yetişip "${SECRETS[v.secret].name}" sırrını devraldı!`, 'good', v.x, v.y);
        }
      }
    }
    // 2. Aynı kışladaki bekçiler arasında Silah Arkadaşlığı doğar
    const guards = adults.filter((v) => v.guard);
    for (let i = 0; i < guards.length; i++) {
      for (let j = i + 1; j < guards.length; j++) {
        if (guards[i].guard === guards[j].guard && dice(this.seed, this.day * 37 + guards[i].id + guards[j].id, 1102) < 0.25) {
          if (this.addBond(guards[i], guards[j], 'comrade')) {
            this.remember(guards[i], `${this.tag(guards[j])} ile silah arkadaşı oldu`);
            this.remember(guards[j], `${this.tag(guards[i])} ile silah arkadaşı oldu`);
            break;
          }
        }
      }
    }
    // 3. 3. basamak üstü ustalar genç yetişkinleri çırak alır
    const masters = adults.filter((v) => (this.bestSkill(v)?.rank ?? 0) >= 3 && !(v.bonds ?? []).some((x) => x.kind === 'mentor'));
    const novices = adults.filter((v) => !v.secret && (this.bestSkill(v)?.rank ?? 0) < 2 && !(v.bonds ?? []).some((x) => x.kind === 'pupil'));
    if (masters.length && novices.length) {
      const m = masters[0], p = novices[0], trade = this.bestSkill(m)?.kind ?? 'wood';
      if (this.addBond(m, p, 'mentor', { trade })) {
        this.remember(p, `${this.tag(m)}'ın çırağı oldu`);
      }
    }
    // 4. Farklı soylardan iki usta arasında arada rekabet doğar
    if (this.day >= 5 && this.day % 4 === 0 && adults.length >= 6) {
      const ranked = adults.filter((v) => (this.bestSkill(v)?.rank ?? 0) >= 2 && !(v.bonds ?? []).some((x) => x.kind === 'rival'));
      if (ranked.length >= 2 && ranked[0].clan !== ranked[1].clan) {
        if (this.addBond(ranked[0], ranked[1], 'rival')) {
          this.remember(ranked[0], `${this.tag(ranked[1])} ile tatlı bir rekabete girdi`);
          this.remember(ranked[1], `${this.tag(ranked[0])} ile tatlı bir rekabete girdi`);
        }
      }
    }
  },

  /** Köylü paneli için kişisel bağlar ve Usta Sırrı satırları. */
  kinshipLines(v) {
    if (!v) return [];
    const out = [];
    if (v.secret && SECRETS[v.secret]) {
      const s = SECRETS[v.secret];
      out.push(`Usta Sırrı: ${s.name} (${s.text}).`);
    }
    if ((v.vengeance ?? 0) > this.now) out.push('İntikam Öfkesi içinde: +%50 dövüş gücü!');
    for (const x of v.bonds ?? []) {
      const o = this.person(x.id);
      if (!o) continue;
      if (x.kind === 'comrade') out.push(`Silah arkadaşı: ${o.name} (6 kare içinde omuz omuza +%18 güç).`);
      else if (x.kind === 'mentor') out.push(`Çırağı: ${o.name} (usta sırrı aktarıyor).`);
      else if (x.kind === 'pupil') out.push(`Ustası: ${o.name} (çıraklık sürüyor).`);
      else if (x.kind === 'rival') out.push(`Rakibi: ${o.name} (ayrı atölyede +%18 yarış, aynı yerde -%15 sürtüşme).`);
    }
    return out;
  },
};
