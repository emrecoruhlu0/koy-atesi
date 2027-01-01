// Deniz Savaşı ve Derinlik Leviathanı: Limanlardan inşa edilen Kıyı Kalyonları açık suda devriye gezer, hayalet gemi ve boğulmuşlarla çarpışır; büyük gecelerde Derinlik Leviathanı yüzeye çıkabilir. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER, ENEMIES, LORE } from './data.js';
import { rectDist, DIRS } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const NAVAL = {
  maxGalleons: 2,
  galleonCost: { wood: 30, iron: 10, cloth: 6 },
  repairCost: { wood: 10, iron: 4 },
  galleonHp: 260,
  galleonDmg: 28,
  galleonRange: 9.5,
  galleonRate: 2.2,
  galleonSpeed: 2.4,
  dawnFish: 4,
  dawnGold: 2,
  leviathanFrom: 12,
  leviathanChance: 0.22,
  leviathanHp: 420,
  leviathanRange: 10,
  leviathanDmg: 18,
  leviathanShotEvery: 6,
  leviathanBoardEvery: 11,
  lootGold: 65,
  lootMana: 24,
  lootGem: 3,
  lootFish: 18,
};

export const freshNaval = () => ({
  galleons: [],        // { id, harborId, x, y, homeX, homeY, hp, maxHp, cool, angle }
  leviathan: null,     // { id, x, y, hp, maxHp, cool, board, wave }
  leviathansSlain: 0,
  ghostsSunkByFleet: 0,
});

export const Naval = {
  /** Limanın aktif kalyonunu döndürür. */
  galleonOf(harbor) {
    if (!harbor) return null;
    return (this.naval?.galleons ?? []).find((g) => g.harborId === harbor.id && g.hp > 0) ?? null;
  },

  /** Kıyı Kalyonu inşa edilebilir mi? */
  canBuildGalleon(harbor) {
    if (this.over) return no('Oyun bitti');
    if (!harbor?.built || harbor.type !== 'harbor') return no('Liman gerekli');
    if (!this.hasOpenSea?.() && !this.atSea) return no('Açık deniz yok');
    const nv = this.naval ?? freshNaval();
    if (this.galleonOf(harbor)) return no('Bu limanın kalyonu zaten suda');
    if (nv.galleons.length >= NAVAL.maxGalleons) return no(`En fazla ${NAVAL.maxGalleons} kalyon yapılabilir`);
    if (!this.boatWaterOf?.(harbor)) return no('Liman önünde açık su bulunamadı');
    for (const [k, n] of Object.entries(NAVAL.galleonCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetersiz');
    return { ok: true, cost: NAVAL.galleonCost };
  },

  buildGalleon(harbor) {
    const c = this.canBuildGalleon(harbor);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(NAVAL.galleonCost)) this.res[k] -= n;
    const spot = this.boatWaterOf(harbor);
    const nv = (this.naval ??= freshNaval());
    const g = {
      id: this.nextId++,
      harborId: harbor.id,
      x: spot.x,
      y: spot.y,
      homeX: spot.x,
      homeY: spot.y,
      hp: NAVAL.galleonHp,
      maxHp: NAVAL.galleonHp,
      cool: 0.5,
      angle: 0,
    };
    nv.galleons.push(g);
    this.emit({ type: 'horn', x: spot.x, y: spot.y });
    this.chronicle('Liman tersanesinden bir Kıyı Kalyonu suya indirildi.', 'fish');
    this.say('Kıyı Kalyonu suya indirildi! Açık sularda devriye gezip hayalet gemileri ve kıyı baskınlarını topa tutacak.', 'good', spot.x, spot.y);
    return { ok: true, galleon: g };
  },

  canRepairGalleon(harbor) {
    if (this.over) return no('Oyun bitti');
    const g = this.galleonOf(harbor);
    if (!g) return no('Limana bağlı kalyon yok');
    if (g.hp >= g.maxHp) return no('Kalyon zaten sağlam');
    for (const [k, n] of Object.entries(NAVAL.repairCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetersiz');
    return { ok: true, cost: NAVAL.repairCost };
  },

  repairGalleon(harbor) {
    const c = this.canRepairGalleon(harbor);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(NAVAL.repairCost)) this.res[k] -= n;
    const g = this.galleonOf(harbor);
    g.hp = g.maxHp;
    this.emit({ type: 'built', x: g.x, y: g.y });
    this.say('Kıyı Kalyonu tersanede onarılıp zırhlandı.', 'good', g.x, g.y);
    return { ok: true };
  },

  /** Derinlik Leviathanı spawn (test ve doğal gece tetikleyicisi). */
  spawnLeviathan(force = false) {
    const nv = (this.naval ??= freshNaval());
    if (nv.leviathan?.hp > 0) return null;
    if (!force) {
      if (this.day < NAVAL.leviathanFrom || (!this.atSea && !this.hasOpenSea?.())) return null;
      const roll = dice(this.seed, this.day * 71, 961);
      if (!this.isGreat?.() && roll >= NAVAL.leviathanChance) return null;
    }
    const spots = [];
    for (let i = 0; i < N * N; i++) {
      if (!this.open[i] || this.bmap[i]) continue;
      const x = i % N, y = (i / N) | 0;
      const shoreNear = this.buildings.some((b) => b.built && !this.isSoft(b.type) && rectDist(x, y, b) <= 10) ||
        DIRS.some(([dx, dy]) => inside(x + dx * 4, y + dy * 4) && this.terrain[at(x + dx * 4, y + dy * 4)] < WATER);
      if (shoreNear && Math.hypot(x - this.hx, y - this.hy) >= 8) spots.push([x, y]);
    }
    if (!spots.length) {
      for (let i = 0; i < N * N; i++) if (this.open[i] && !this.bmap[i]) { spots.push([i % N, (i / N) | 0]); if (spots.length >= 20) break; }
    }
    if (!spots.length) return null;
    const [x, y] = spots[Math.floor(dice(this.seed, this.day * 83, 962) * spots.length)];
    const lit = this.has('lighthouse');
    const maxHp = Math.round(NAVAL.leviathanHp + Math.max(0, this.warDay - 10) * 15);
    const hp = lit ? Math.round(maxHp * 0.75) : maxHp;
    nv.leviathan = { id: this.nextId++, x: x + 0.5, y: y + 0.5, hp, maxHp, cool: 3.5, board: 7, wave: 0 };
    this.emit({ type: 'horn', x: x + 0.5, y: y + 0.5 });
    this.say(lit
      ? 'Derinlik Leviathanı karanlık sulardan yükseldi! Deniz Fenerinin ışığı pullarını körleştirdi!'
      : 'Derinlik Leviathanı kıyı açıklarında yüzeye çıktı! Kalyonlar ve sahil kuleleriyle onu durdur!', 'warning', x, y);
    return nv.leviathan;
  },

  hurtLeviathan(dmg) {
    const lv = this.naval?.leviathan;
    if (!lv || lv.hp <= 0) return;
    lv.hp -= dmg;
    if (lv.hp <= 0) this.slayLeviathan();
  },

  slayLeviathan() {
    const nv = this.naval;
    const lv = nv?.leviathan;
    if (!lv) return;
    lv.hp = 0;
    nv.leviathan = null;
    nv.leviathansSlain = (nv.leviathansSlain ?? 0) + 1;
    this.gain('gold', NAVAL.lootGold);
    this.gain('mana', NAVAL.lootMana);
    this.gain('gem', NAVAL.lootGem);
    this.gain('fish', NAVAL.lootFish);
    this.mood(10);
    this.findArtifact?.('sea');
    this.emit({ type: 'treasure', x: lv.x, y: lv.y });
    this.chronicle('Derinlik Leviathanı kıyı sularında alt edildi!', 'fish');
    this.say(`Derinlik Leviathanı devrildi! +${NAVAL.lootGold} altın, +${NAVAL.lootMana} mana, +${NAVAL.lootGem} mücevher ve +${NAVAL.lootFish} balık ganimeti kıyıya vurdu!`, 'good', lv.x, lv.y);
  },

  /** Gece başı: deniz haritalarında Derinlik Leviathanı şansı. */
  navalNight() {
    this.spawnLeviathan(false);
  },

  /** Şafak: Leviathan derinliğe çekilir; kalyonlar limanda onarılır ve kıyı geliri getirir. */
  navalDawn() {
    const nv = (this.naval ??= freshNaval());
    if (nv.leviathan) {
      nv.leviathan = null;
      this.say('Şafakla birlikte Derinlik Leviathanı tekrar uçurum sularına çekildi.', 'info', ...this.placeOf('lighthouse', 'harbor'));
    }
    nv.galleons = nv.galleons.filter((g) => g.hp > 0 && this.byId.get(g.harborId)?.built);
    if (nv.galleons.length) {
      const fish = nv.galleons.length * NAVAL.dawnFish;
      const gold = nv.galleons.length * NAVAL.dawnGold;
      this.gain('fish', fish);
      this.gain('gold', gold);
      for (const g of nv.galleons) g.hp = Math.min(g.maxHp, g.hp + 45);
    }
  },

  /** Deniz savaş adımı: kalyon devriyesi, top atışları ve Leviathan saldırıları. */
  navalTick(dt) {
    const nv = this.naval;
    if (!nv) return;
    const lit = this.has('lighthouse');
    // 1) Kıyı Kalyonları hareket ve atış
    for (let k = nv.galleons.length - 1; k >= 0; k--) {
      const g = nv.galleons[k];
      const harbor = this.byId.get(g.harborId);
      if (g.hp <= 0 || !harbor?.built) { nv.galleons.splice(k, 1); continue; }
      g.angle = (g.angle ?? 0) + dt * 0.55;
      // Öncelikli hedef: Leviathan -> Hayalet Gemi -> menzildeki düşman
      const lv = nv.leviathan?.hp > 0 ? nv.leviathan : null;
      const ghost = !lv && this.ghosts?.find((q) => q.hp > 0);
      const seaFoe = lv ?? ghost;
      let tx = g.homeX + Math.cos(g.angle) * 2.2, ty = g.homeY + Math.sin(g.angle) * 1.8;
      if (seaFoe && this.phase === 'night') {
        const d = Math.hypot(seaFoe.x - g.x, seaFoe.y - g.y);
        if (d > 4.2) { tx = seaFoe.x; ty = seaFoe.y; }
        else { tx = g.x; ty = g.y; }
      }
      const dx = tx - g.x, dy = ty - g.y, dist = Math.hypot(dx, dy);
      if (dist > 0.15) {
        const step = Math.min(dist, NAVAL.galleonSpeed * dt);
        const nx = g.x + (dx / dist) * step, ny = g.y + (dy / dist) * step;
        const ix = Math.floor(nx), iy = Math.floor(ny);
        if (inside(ix, iy) && this.open[at(ix, iy)]) { g.x = nx; g.y = ny; }
      }
      g.cool = Math.max(0, (g.cool ?? 0) - dt);
      if (this.phase === 'night' && g.cool <= 0) {
        const bonus = lit ? 1.5 : 1;
        if (lv && Math.hypot(lv.x - g.x, lv.y - g.y) <= NAVAL.galleonRange) {
          g.cool = NAVAL.galleonRate;
          this.emit({ type: 'rock', x: g.x, y: g.y - 0.4, tx: lv.x, ty: lv.y });
          this.hurtLeviathan(Math.round(NAVAL.galleonDmg * bonus));
        } else {
          const gh = this.ghosts?.find((q) => q.hp > 0 && Math.hypot(q.x - g.x, q.y - g.y) <= NAVAL.galleonRange);
          if (gh) {
            g.cool = NAVAL.galleonRate;
            this.emit({ type: 'rock', x: g.x, y: g.y - 0.4, tx: gh.x, ty: gh.y });
            const wasAlive = gh.hp > 0;
            this.hurtGhost(gh, Math.round(NAVAL.galleonDmg * bonus));
            if (wasAlive && gh.hp <= 0) nv.ghostsSunkByFleet = (nv.ghostsSunkByFleet ?? 0) + 1;
          } else {
            const foe = this.enemies.find((e) => e.hp > 0 && Math.hypot(e.x - g.x, e.y - g.y) <= NAVAL.galleonRange);
            if (foe) {
              g.cool = NAVAL.galleonRate;
              this.emit({ type: 'rock', x: g.x, y: g.y - 0.4, tx: foe.x, ty: foe.y });
              foe.hp -= NAVAL.galleonDmg;
            }
          }
        }
      }
    }

    // 2) Derinlik Leviathanı gece saldırıları
    const lv = nv.leviathan;
    if (!lv || lv.hp <= 0 || this.phase !== 'night') return;
    lv.wave = (lv.wave ?? 0) + dt;
    lv.cool -= dt;
    lv.board -= dt;
    if (lv.cool <= 0) {
      lv.cool = NAVAL.leviathanShotEvery;
      const nearbyGalleon = nv.galleons.find((g) => g.hp > 0 && Math.hypot(g.x - lv.x, g.y - lv.y) <= NAVAL.leviathanRange);
      if (nearbyGalleon) {
        this.emit({ type: 'frost', x: lv.x, y: lv.y, tx: nearbyGalleon.x, ty: nearbyGalleon.y });
        nearbyGalleon.hp -= NAVAL.leviathanDmg;
        if (nearbyGalleon.hp <= 0) {
          this.say('Derinlik Leviathanı bir Kıyı Kalyonunu batırdı!', 'warning', nearbyGalleon.x, nearbyGalleon.y);
        }
      } else {
        const targets = this.buildings.filter((b) => b.built && !this.isSoft(b.type) && Math.hypot(b.x + b.w / 2 - lv.x, b.y + b.h / 2 - lv.y) <= NAVAL.leviathanRange);
        if (targets.length) {
          const prey = this.nearest(lv, targets);
          this.emit({ type: 'frost', x: lv.x, y: lv.y, tx: prey.x + prey.w / 2, ty: prey.y + prey.h / 2 });
          this.hurtBuilding(prey, NAVAL.leviathanDmg);
        }
      }
    }
    if (lv.board <= 0) {
      lv.board = NAVAL.leviathanBoardEvery;
      let land = -1, bd = Infinity;
      this.eachTile(Math.floor(lv.x), Math.floor(lv.y), 8, (i, tx, ty) => {
        if (this.terrain[i] < WATER && !this.bmap[i]) {
          const d = Math.hypot(tx + 0.5 - lv.x, ty + 0.5 - lv.y);
          if (d < bd) { bd = d; land = i; }
        }
      });
      if (land >= 0) {
        const lx = land % N, ly = (land / N) | 0;
        const hp = Math.round(ENEMIES.drowned.hp * (1 + Math.max(0, this.warDay - 5) * 0.06) * (this.knows('dimstar') ? LORE.dim : 1));
        this.enemies.push({ id: this.nextId++, type: 'drowned', x: lx + 0.5, y: ly + 0.5, hp, maxHp: hp, next: -1, t: 0 });
        this.emit({ type: 'splash', x: lx + 0.5, y: ly + 0.5 });
      }
    }
  },
};
