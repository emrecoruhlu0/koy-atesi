// Dalga 7-8: Efendi'nin fiziksel savaş ordugâhı, komşu yurt imdat ateşi, fiziksel casusluk ve karşı-istihbarat. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, TIME, SCOUT, ALLIES, LORD, PLANS } from './data.js';
import { dice } from './lore.js';
import { gene } from './genes.js';

const no = (reason) => ({ ok: false, reason });

export const FRONTIER = {
  campFrom: 6,        // ordugâh en erken 6. günde kurulur
  campHp: 180,        // ordugâh canı
  campParty: 3,       // gündüz baskınına giden ekip
  campDps: 20,        // kişi başı saniye hasarı
  campGold: 28,       // yıkım ödülü altın
  campMana: 18,       // yıkım ödülü mana
  campMood: 5,        // yıkım ödülü moral
  rescueFrom: 5,      // komşu yurt imdat ateşi en erken 5. gün
  rescueBond: 25,     // kurtarılınca kalıcı dostluk artışı
  rescueMood: 6,      // kurtarılınca moral
  spyFrom: 5,         // casus en erken 5. gün
  spyDays: 2,         // casusluk süresi
  spyGold: 12,        // casus masrafı
  spyCatchBase: 0.25, // yakalanma olasılığı
};

export const Frontier = {
  // ---------- Efendi'nin fiziksel savaş ordugâhı ----------
  warcampAt(x, y) {
    const wc = this.warcamp;
    return wc && wc.hp > 0 && Math.hypot(wc.x + 0.5 - x, wc.y + 0.5 - y) < 1.3 ? wc : null;
  },
  warcampParty() {
    const wc = this.warcamp;
    return wc ? this.villagers.filter((v) => v.job?.warcamp === wc.id) : [];
  },
  canRaidWarcamp() {
    const wc = this.warcamp;
    if (!wc || wc.hp <= 0) return no('Ordugâh yok');
    if (this.over || this.phase !== 'day') return no('Baskına yalnızca gündüz çıkılır');
    if (this.warcampParty().length) return no('Baskın ekibi zaten yolda');
    if (this.phaseLeft < TIME.day - SCOUT.lastCall) return no('Akşam yakın, yarın sabah yolla');
    if (this.adults.length < FRONTIER.campParty + SCOUT.stay) return no(`En az ${FRONTIER.campParty + SCOUT.stay} köylü gerekli`);
    if (this.candidates().length < FRONTIER.campParty) return no('Sağlıklı köylü yetersiz');
    return { ok: true };
  },
  raidWarcamp() {
    const c = this.canRaidWarcamp();
    if (!c.ok) return c;
    for (const v of this.candidates().slice(0, FRONTIER.campParty)) {
      this.dropJob(v); v.wait = 0;
      v.job = { kind: 'scout', warcamp: this.warcamp.id, t: 0 };
    }
    return c;
  },
  updateWarcampRaid(v, dt) {
    const wc = this.warcamp;
    if (!wc || wc.hp <= 0 || wc.id !== v.job.warcamp || v.hp < this.maxHp(v) * SCOUT.flee) return this.dropJob(v);
    if (this.fight(v, { x: wc.x + 0.5, y: wc.y + 0.5 }, 5, dt)) return;
    const r = this.goTo(v, { x: wc.x, y: wc.y, w: 1, h: 1 }, dt);
    if (r === 'blocked') return this.dropJob(v);
    if (r !== 'there') return;
    v.working = true;
    v.swing = (v.swing ?? 0) + dt;
    if (v.swing > 0.65) { v.swing = 0; this.emit({ type: 'clash', x: wc.x + 0.5, y: wc.y + 0.5 }); }
    this.hurtWarcamp(FRONTIER.campDps * this.heroAura(v) * (this.siegeRaidDpsFx?.() ?? 1) * dt, v);
  },
  hurtWarcamp(dmg, by = null) {
    const wc = this.warcamp;
    if (!wc || wc.hp <= 0) return;
    wc.hp -= dmg;
    if (wc.hp <= 0) this.smashWarcamp(by);
  },
  smashWarcamp(by = null) {
    const wc = this.warcamp;
    if (!wc) return;
    const { x, y } = wc;
    const party = this.warcampParty();
    for (const v of party) {
      this.train(v, 'guard', 25);
      this.remember(v, 'Karanlık Ordugâh baskınına katıldı');
      this.dropJob(v);
    }
    this.warcamp = null;
    this.eachTile(x, y, 3, (i) => { this.corrupt[i] = 0; this.taint[i] = 0; });
    const p = this.lord?.plan;
    if (p && !p.off) {
      p.off = true;
      if (this.forecast?.list?.length > 2) this.forecast.list = this.forecast.list.slice(0, Math.max(1, Math.round(this.forecast.list.length * 0.75)));
      this.lord.anger = Math.min(LORD.angry, (this.lord.anger ?? 0) + 1);
    }
    this.gain('gold', FRONTIER.campGold);
    this.gain('mana', FRONTIER.campMana);
    this.gainEssence?.(2);
    this.mood(FRONTIER.campMood);
    const champ = by ?? party[0];
    if (champ && !champ.hero) this.crownHero?.(champ, 'shadow');
    this.chronicle('Karanlık Ordugâh gündüz baskınıyla yıkıldı.', 'dark');
    this.say(`Karanlık Ordugâh yıkıldı! Efendi'nin bu geceki planı bozuldu (+${FRONTIER.campGold} altın, +${FRONTIER.campMana} mana).`, 'good', x, y);
    this.emit({ type: 'cystpop', x: x + 0.5, y: y + 0.5 });
    this.emit({ type: 'treasure', x: x + 0.5, y: y + 0.5 });
  },
  /** Karakol varsa Efendi'nin kundaklama, zehir veya sabotaj sızmacısını yakalayabilir. */
  counterIntel(kind) {
    if (!['arson', 'poison', 'sabotage'].includes(kind) || !this.has('precinct')) return false;
    if (dice(this.seed, this.day * 23, 965) >= 0.55) return false;
    this.mood(2);
    this.say(`Karakol devriyesi Efendi'nin sızmacısını suçüstü yakaladı! Sabotaj önlendi.`, 'good', ...this.placeOf('precinct'));
    return true;
  },

  // ---------- Komşu yurt imdat ateşi ----------
  onCampRescue(d, i) {
    const a = this.allyOf(d.camp), q = this.campOf(d.camp);
    this.campSiege = null;
    if (!a || !q) return;
    const name = ALLIES[a.id].name;
    if (i !== 0) {
      this.shiftBond(a, -8);
      this.say(`${name} yurdu karanlığa karşı yalnız kaldı.`, 'warning', q.x, q.y);
      return;
    }
    for (const v of this.spareGuards().slice(0, 2)) {
      this.dropJob(v); v.away = this.day + 1; v.inside = this.center.id; v.path = null;
    }
    this.eachTile(q.x, q.y, 6, (t) => { this.corrupt[t] = 0; this.taint[t] = 0; });
    this.shiftBond(a, FRONTIER.rescueBond);
    this.mood(FRONTIER.rescueMood);
    this.gain(ALLIES[a.id].gives, 25);
    this.gain('gold', 15);
    this.chronicle(`${name} yurdu karanlık kuşatmasından kurtarıldı.`, 'pop');
    this.say(`${name} yurduna kurtarma birliği yetişti! Yurt arındı, kan kardeşliği kuruldu (+${FRONTIER.rescueBond} dostluk).`, 'good', q.x, q.y);
    this.emit({ type: 'treasure', x: q.x, y: q.y });
  },

  // ---------- Fiziksel casusluk ----------
  spyPool() {
    return this.adults.filter((v) => !v.guard && !v.away && !v.rest && !v.job?.wild && v.job?.kind !== 'scout')
      .sort((a, b) => (gene(b, 'wit') + this.rank(b, 'lore')) - (gene(a, 'wit') + this.rank(a, 'lore')));
  },
  canSendSpy(ally) {
    if (this.over) return no('Oyun bitti');
    if (this.day < FRONTIER.spyFrom) return no(`${FRONTIER.spyFrom}. günden sonra`);
    if (this.phase !== 'day') return no('Casus gündüz yola çıkar');
    const q = this.campOf(ally.id);
    if (q?.lost) return no('Yurtları karanlığa düştü');
    if ((this.spies ?? []).some((s) => s.ally === ally.id)) return no('Burada zaten casusun var');
    if (this.res.gold < FRONTIER.spyGold) return no(`${FRONTIER.spyGold} altın gerekli`);
    if (!this.spyPool().length) return no('Gönderilecek uygun köylü yok');
    return { ok: true };
  },
  sendSpy(ally) {
    const c = this.canSendSpy(ally);
    if (!c.ok) return c;
    const v = this.spyPool()[0];
    this.res.gold -= FRONTIER.spyGold;
    this.dropJob(v); v.wait = 0;
    v.away = this.day + FRONTIER.spyDays;
    v.inside = this.center.id;
    v.spy = ally.id;
    v.path = null;
    (this.spies ??= []).push({ vid: v.id, ally: ally.id, ends: v.away });
    this.say(`${this.tag(v)} gizlice ${ALLIES[ally.id].name} yurduna casus olarak sızdı (${FRONTIER.spyDays} gün).`, 'info', v.x, v.y);
    return { ok: true, spy: v };
  },
  spyBack(v) {
    const allyId = v.spy;
    delete v.spy; v.away = 0; v.inside = 0;
    this.spies = (this.spies ?? []).filter((s) => s.vid !== v.id);
    const c = this.center, i = this.nearestOpen(c.x, c.y + 3);
    if (i >= 0) { v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; }
    const a = this.allyOf(allyId), name = ALLIES[allyId]?.name ?? allyId;
    const risk = Math.max(0.08, FRONTIER.spyCatchBase - gene(v, 'wit') * 0.04);
    const caught = dice(this.seed, this.day * 41 + v.id, 963) < risk;
    if (caught) {
      v.hp = Math.max(10, v.hp * 0.6);
      if (a) this.shiftBond(a, -15);
      this.say(`Casusun ${this.tag(v)}, ${name} yurdunda fark edildi ve yaralı döndü!`, 'warning', v.x, v.y);
      return;
    }
    this.train(v, 'lore', 18);
    this.gain('gold', 20);
    this.deed('lore', 8, v);
    this.remember(v, `${name} yurdundan istihbarat getirdi`);
    if (this.pol?.raid === allyId) {
      this.pol.raid = null;
      this.say(`Casusun ${this.tag(v)}, ${name} akın planını sızdırıp bozdu!`, 'good', v.x, v.y);
    } else if (this.lord?.plan && !this.lord.plan.known) {
      this.knowPlan(v);
      this.say(`Casusun ${this.tag(v)}, ${name} yolunda Efendi'nin gece planını öğrendi (+20 altın).`, 'good', v.x, v.y);
    } else {
      this.say(`Casusun ${this.tag(v)}, ${name} yurdundan ticaret bilgisi ve 20 altınla döndü.`, 'good', v.x, v.y);
    }
  },

  // ---------- sabah ----------
  frontierDawn() {
    this.spies ??= [];
    if (this.over) return;
    // 1. Efendi'nin fiziksel ordugâhı
    if (this.warcamp && (!this.lord?.plan || this.lord.plan.off || !this.cores.some((c) => c.hp > 0))) {
      for (const v of this.warcampParty()) this.dropJob(v);
      this.warcamp = null;
    }
    if (!this.warcamp && this.day >= FRONTIER.campFrom && this.lord?.plan && !this.lord.plan.off && this.forecast?.from?.length) {
      const core = this.cores.find((q) => q.id === this.forecast.from[0] && q.hp > 0);
      if (core) {
        const ang = Math.atan2(core.y - this.hy, core.x - this.hx) + (dice(this.seed, this.day * 13, 961) - 0.5) * 0.7;
        const dist = Math.min(18, Math.max(11, Math.hypot(core.x - this.hx, core.y - this.hy) * 0.62));
        const spot = this.nearestOpen(Math.round(this.hx + Math.cos(ang) * dist), Math.round(this.hy + Math.sin(ang) * dist));
        if (spot >= 0) {
          const x = spot % N, y = (spot / N) | 0;
          this.warcamp = { id: this.nextId++, x, y, hp: FRONTIER.campHp, maxHp: FRONTIER.campHp, plan: this.lord.plan.kind, day: this.day };
          this.reveal(x, y, 4);
          this.say(`${this.lord.name}, köyün ${this.direction({ x, y })} yanında bir Karanlık Ordugâh kurdu! Gündüz 3 kişilik baskınla yıkarsan gece planı bozulur.`, 'warning', x, y);
        }
      }
    }
    // 2. Komşu yurt imdat ateşi
    if (this.campSiege && this.day > this.campSiege.day) this.campSiege = null;
    if (!this.campSiege && this.day >= FRONTIER.rescueFrom && this.camps?.length && this.cores.some((c) => c.hp > 0)) {
      const threatened = this.camps.find((q) => {
        if (q.lost) return false;
        const a = this.allyOf(q.id);
        if (!a || a.bond < 0) return false;
        let nearDark = false;
        this.eachTile(q.x, q.y, 6, (i) => { if (this.corrupt[i]) nearDark = true; });
        return nearDark || dice(this.seed, this.day * 17 + q.x, 962) < 0.08;
      });
      if (threatened) {
        this.campSiege = { id: threatened.id, x: threatened.x, y: threatened.y, day: this.day };
        this.reveal(threatened.x, threatened.y, 6);
        const name = ALLIES[threatened.id].name;
        this.askPlayer({
          kind: 'CampRescue',
          title: `${name} yurdu imdat ateşi yaktı`,
          text: 'Karanlık yurtlarının kapısına dayandı! İki bekçi yollarsan geceyi birlikte atlatıp kan kardeşi olursunuz.',
          data: { camp: threatened.id },
          x: threatened.x, y: threatened.y,
          opts: [
            { label: 'Kurtarma birliği yolla', need: 'twoGuards', why: 'Boşta iki bekçi yok', note: `İki bekçi yarın döner; yurt arınır, dostluk +${FRONTIER.rescueBond} ve armağan gelir` },
            { label: 'Yetişemeyiz', note: 'Yurt yalnız kalır, dostluk düşer' },
          ],
        });
      }
    }
  },
  warcampLines(wc) {
    const known = this.lord?.plan?.known && PLANS[wc.plan];
    return [
      known ? `Efendi burada "${PLANS[wc.plan].name}" hazırlığı yapıyor.` : `Karanlığın Efendisi'nin ileri savaş ordugâhı.`,
      'Gündüz 3 kişilik baskınla ya da kule/yıldırım ateşiyle yıkarsan bu geceki plan bozulur.',
      `Ödül: ${FRONTIER.campGold} altın, ${FRONTIER.campMana} mana ve kahramanlık şanı.`,
    ];
  },
};
