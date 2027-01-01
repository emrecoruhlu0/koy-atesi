// Deniz ufukları: Deniz Feneri, Liman, açık deniz keşif/ticaret seferleri ve geceleri kıyıya yaklaşan hayalet gemiler.
import { N, WATER, BUILDINGS, ENEMIES, LORE, SCOUT, SEA, VOYAGES } from './data.js';
import { rectDist, DIRS } from './path.js';
import { dice } from './lore.js';

const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const Seas = {
  /** Haritada gemi yüzdürecek kadar geniş su var mı? */
  hasOpenSea() {
    let n = 0;
    for (let i = 0; i < N * N; i++) if (this.open[i] && ++n >= 24) return true;
    return false;
  },

  /** İskele ya da limanın açık suya bakan tekne noktası. */
  boatWaterOf(b) {
    let best = null, bd = -1;
    for (let dy = -3; dy <= b.h + 2; dy++) for (let dx = -3; dx <= b.w + 2; dx++) {
      const x = b.x + dx, y = b.y + dy;
      if (!inside(x, y)) continue;
      const i = at(x, y);
      if (this.terrain[i] !== WATER || !this.open[i] || this.bmap[i]) continue;
      const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2));
      if (d > bd) { bd = d; best = { x: x + 0.5, y: y + 0.5 }; }
    }
    return best;
  },

  /** Deniz seferine çıkabilecek sağlıklı yetişkinler. */
  sailPool() {
    return this.adults
      .filter((v) => !v.away && !v.sick && !v.rest && !v.mage && !v.inventor && v.hp >= this.maxHp(v) * 0.7 && v.job?.kind !== 'scout')
      .sort((a, b) => this.rank(b, 'fisher') - this.rank(a, 'fisher') || Number(!!a.guard) - Number(!!b.guard) || a.id - b.id);
  },

  canVoyage(kind) {
    const d = VOYAGES[kind], no = (reason) => ({ ok: false, reason });
    if (!d) return no('Bilinmeyen sefer');
    if (this.over || this.phase !== 'day') return no('Sefere yalnızca gündüz çıkılır');
    if (!this.has('harbor')) return no('Liman gerekli');
    if (this.voyage) return no('Denizde zaten bir sefer var');
    if (this.adults.length < d.crew + SCOUT.stay) return no(`En az ${d.crew + SCOUT.stay} yetişkin gerekli`);
    if (this.sailPool().length < d.crew) return no('Sağlıklı mürettebat yetersiz');
    for (const [k, n] of Object.entries(d.cost)) if ((this.res[k] ?? 0) < n) return no('Erzak ya da malzeme yetersiz');
    return { ok: true };
  },

  launchVoyage(b, kind) {
    const r = this.canVoyage(kind);
    if (!r.ok) return r;
    const d = VOYAGES[kind], harbor = b?.type === 'harbor' ? b : this.buildings.find((q) => q.type === 'harbor' && q.built);
    for (const [k, n] of Object.entries(d.cost)) this.res[k] -= n;
    const crew = this.sailPool().slice(0, d.crew);
    for (const v of crew) {
      this.dropJob(v);
      v.away = this.day + d.days;
      v.sail = kind;
      v.inside = harbor.id;
      v.path = null;
    }
    this.voyage = { kind, harborId: harbor.id, started: this.day, ends: this.day + d.days, crew: crew.map((v) => v.id), bonus: 0, asked: false };
    this.emit({ type: 'horn', x: harbor.x + 1, y: harbor.y + 1 });
    this.say(`${d.name} seferi yelken açtı (${crew.length} denizci, ${d.days} gün).`, 'good', harbor.x, harbor.y);
    return r;
  },

  /** Açık denizdeki kadırga batığında karar kutusu yanıtı. */
  onVoyage(data, i) {
    if (!this.voyage) return;
    if (i === 0) {
      this.voyage.bonus = 2;
      this.say('Mürettebat batık ambarına daldı; kadim sandıklar güverteye çekildi!', 'good', ...this.placeOf('harbor'));
    } else {
      this.voyage.bonus = 1;
      this.say('Mürettebat fırtınadan kaçınıp su üstündeki ganimeti topladı.', 'info', ...this.placeOf('harbor'));
    }
  },

  /** comeBack kancası: v.sail olan denizci limana ayak basar. */
  sailorBack(v) {
    const harbor = (this.voyage && this.byId.get(this.voyage.harborId)) ?? this.buildings.find((b) => b.type === 'harbor' && b.built) ?? this.center;
    const kind = v.sail;
    v.away = 0; v.inside = 0; delete v.sail;
    const spot = this.nearestOpen(harbor.x + 1, harbor.y + 1);
    if (spot >= 0) { v.x = (spot % N) + 0.5; v.y = ((spot / N) | 0) + 0.5; }
    this.train(v, 'fisher', 22);
    this.remember(v, `${VOYAGES[kind]?.name ?? 'Açık deniz'} seferinden döndü`);
    if (this.voyage && !this.villagers.some((o) => o.away && o.sail)) this.finishVoyage(harbor);
  },

  finishVoyage(harbor) {
    const q = this.voyage;
    if (!q) return;
    this.voyage = null;
    const d = VOYAGES[q.kind], k = this.has('lighthouse') ? SEA.beaconBonus : 1;
    if (q.kind === 'coral') {
      this.gain('fish', Math.round(22 * k));
      this.gain('gem', 2);
      this.gain('herb', 4);
      this.mood(5);
      this.say('Mercan Adaları seferi döndü: bol balık, 2 mücevher ve şifalı otlar getirdi!', 'good', harbor.x, harbor.y);
    } else if (q.kind === 'wreck') {
      const deep = q.bonus === 2;
      this.gain('iron', deep ? 10 : 6);
      this.gain('mana', Math.round((deep ? 24 : 15) * k));
      this.res.gold += Math.round((deep ? 32 : 20) * k);
      if (deep && dice(this.seed, this.day * 31 + harbor.id, 932) < 0.55) this.findLost('Batık kadırganın mahzeninde', harbor.x, harbor.y);
      this.findArtifact?.('sea');
      this.mood(4);
      this.say('Sisli Batık Boğazı seferi limana döndü: demir, altın ve mana sandıkları indirildi!', 'good', harbor.x, harbor.y);
    } else {
      const gold = Math.round(50 * k);
      this.res.gold += gold;
      for (const a of this.allies) this.shiftBond(a, 5);
      this.mood(4);
      this.chronicle(`Denizciler uzak kıyılardan ${gold} altınlık ticaretle döndü.`, 'gold');
      this.say(`Uzak Kıyı Limanları seferi döndü: +${gold} altın ve komşu kıyılarda itibar!`, 'good', harbor.x, harbor.y);
    }
    this.emit({ type: 'horn', x: harbor.x + 1, y: harbor.y + 1 });
  },

  /** Sabah: açık denizdeki sefer karar kutusu açabilir, geceden kalan hayalet gemiler sise karışır. */
  voyageDawn() {
    if (this.ghosts?.length) {
      this.ghosts = [];
      this.say('Şafak sökünce hayalet gemi açık deniz sisine karıştı.', 'info', ...this.placeOf('lighthouse'));
    }
    const q = this.voyage;
    if (!q) return;
    if (this.day >= q.ends && !this.villagers.some((v) => v.away && v.sail)) {
      const harbor = this.byId.get(q.harborId) ?? this.buildings.find((b) => b.type === 'harbor' && b.built) ?? this.center;
      if (!harbor) return;
      return this.finishVoyage(harbor);
    }
    if (q.kind === 'wreck' && !q.asked && this.day < q.ends) {
      q.asked = true;
      const harbor = this.byId.get(q.harborId) ?? this.buildings.find((b) => b.type === 'harbor' && b.built) ?? this.center;
      if (!harbor) return;
      this.askPlayer({
        kind: 'Voyage',
        title: 'Sisli Boğazda Batık Kadırga',
        text: 'Denizciler kayalıkların arasında eski bir kadırga buldu. Fırtına kabarıyor: ambara mı dalsınlar, su üstündeki sandıkları mı toplasınlar?',
        opts: [
          { label: 'Derin ambara dal', note: 'Daha çok demir, altın ve kadim bilgi şansı' },
          { label: 'Güvenli sandıkları al', note: 'Risk almadan altın ve mana ile dön' },
        ],
        data: { kind: q.kind },
        x: harbor.x,
        y: harbor.y,
      });
    }
  },

  /** Gece: deniz haritalarında bazen sis içinden bir Hayalet Gemi belirir; Deniz Feneri onu yarı yarıya yakar. */
  ghostNight() {
    if (this.day < SEA.ghostFrom || (!this.atSea && !this.hasOpenSea()) || this.ghosts.length) return;
    const roll = dice(this.seed, this.day * 53, 933);
    if (!this.isGreat() && roll >= SEA.ghostChance) return;
    const spots = [];
    for (let i = 0; i < N * N; i++) {
      if (!this.open[i] || this.bmap[i]) continue;
      const x = i % N, y = (i / N) | 0;
      const shoreNear = this.buildings.some((b) => b.built && !this.isSoft(b.type) && rectDist(x, y, b) <= 9) ||
        DIRS.some(([dx, dy]) => inside(x + dx * 4, y + dy * 4) && this.terrain[at(x + dx * 4, y + dy * 4)] < WATER);
      if (shoreNear && Math.hypot(x - this.hx, y - this.hy) >= 10) spots.push([x, y]);
    }
    if (!spots.length) return;
    const [x, y] = spots[Math.floor(dice(this.seed, this.day * 79, 934) * spots.length)];
    const lit = this.has('lighthouse');
    const maxHp = Math.round(SEA.ghostHp * (1 + Math.max(0, this.warDay - 8) * 0.05));
    const hp = lit ? Math.round(maxHp * SEA.beaconWeak) : maxHp;
    this.ghosts.push({ id: this.nextId++, x: x + 0.5, y: y + 0.5, hp, maxHp, cool: 3, board: 8 });
    this.emit({ type: 'horn', x: x + 0.5, y: y + 0.5 });
    this.say(lit ? 'Açıkta bir hayalet gemi belirdi ama Deniz Fenerinin ışığı zırhını dağladı!' : 'Sis içinden bir hayalet gemi kıyıya yaklaştı! Kuleler ve Deniz Feneri onu durdurabilir.', 'warning', x, y);
  },

  /** Gece boyunca hayalet gemi kıyıyı döver ve boğulmuş çıkarır. */
  seaTick(dt) {
    if (!this.ghosts?.length || this.phase !== 'night') return;
    for (const g of [...this.ghosts]) {
      if (g.hp <= 0) { this.sinkGhost(g); continue; }
      g.cool -= dt;
      g.board -= dt;
      if (g.cool <= 0) {
        g.cool = SEA.shotEvery;
        const targets = this.buildings.filter((b) => b.built && !this.isSoft(b.type) && Math.hypot(b.x + b.w / 2 - g.x, b.y + b.h / 2 - g.y) <= SEA.ghostRange);
        if (targets.length) {
          const prey = this.nearest(g, targets);
          this.emit({ type: 'frost', x: g.x, y: g.y, tx: prey.x + prey.w / 2, ty: prey.y + prey.h / 2 });
          this.hurtBuilding(prey, SEA.ghostDmg);
        }
      }
      if (g.board <= 0) {
        g.board = SEA.boardEvery;
        let land = -1, bd = Infinity;
        this.eachTile(Math.floor(g.x), Math.floor(g.y), 7, (i, tx, ty) => {
          if (this.terrain[i] < WATER && !this.bmap[i]) {
            const d = Math.hypot(tx + 0.5 - g.x, ty + 0.5 - g.y);
            if (d < bd) { bd = d; land = i; }
          }
        });
        if (land >= 0) {
          const lx = land % N, ly = (land / N) | 0;
          const hp = ENEMIES_HP_DROWNED(this);
          this.enemies.push({ id: this.nextId++, type: 'drowned', x: lx + 0.5, y: ly + 0.5, hp, maxHp: hp, next: -1, t: 0 });
          this.emit({ type: 'splash', x: lx + 0.5, y: ly + 0.5 });
        }
      }
    }
  },

  ghostAt(x, y) {
    return this.ghosts?.find((g) => g.hp > 0 && Math.hypot(g.x - x, g.y - y) < 1.6);
  },

  hurtGhost(g, dmg) {
    if (!g || g.hp <= 0) return;
    g.hp -= dmg;
    if (g.hp <= 0) this.sinkGhost(g);
  },

  sinkGhost(g) {
    const idx = this.ghosts.indexOf(g);
    if (idx < 0) return;
    g.hp = 0;
    this.ghosts.splice(idx, 1);
    this.res.gold += SEA.lootGold;
    this.gain('mana', SEA.lootMana);
    this.gain('gem', 1);
    this.mood(6);
    this.emit({ type: 'treasure', x: g.x, y: g.y });
    this.chronicle('Kıyıya sokulan hayalet gemi batırıldı.', 'fish');
    this.say(`Hayalet gemi batırıldı! Dalgalar kıyıya ${SEA.lootGold} altın, ${SEA.lootMana} mana ve 1 mücevher vurdu.`, 'good', g.x, g.y);
  },
};

function ENEMIES_HP_DROWNED(w) {
  return Math.round(ENEMIES.drowned.hp * (1 + Math.max(0, w.warDay - 5) * 0.06) * (w.knows('dimstar') ? LORE.dim : 1));
}
