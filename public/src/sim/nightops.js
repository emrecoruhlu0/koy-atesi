// Gece Taktikleri: Yem Ateşi (decoy), Aydınlatma Fişeği (flares) ve Gece Sızmacıları (sancaktar/lağımcı sabotajı). Yöntemler World sınıfına eklenir (world.js sonu).
import { N, ENEMIES } from './data.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const NIGHTOPS = {
  lureReach: 8,         // Yem Ateşinin düşmanları kendine çekme yarıçapı
  decoyBlastR: 3.5,     // Yem Ateşi kırılınca patlama yarıçapı
  decoyBlastDmg: 75,    // patlama hasarı
  decoySlow: 2.5,
  flareMana: 8,
  flareCoal: 2,
  flareAltMana: 12,
  flareDur: 14,         // saniye
  flareReach: 8,
  flareDmgBonus: 1.18,  // fişek altındaki düşmanlara +%18 kule hasarı
  ambushMana: 12,
  ambushGold: 15,
  ambushSilence: 10,
};

export const NightOps = {
  /** Yem Ateşi yakındaki kara düşmanlarını kendine çeker; hedef çekildiyse true döner. */
  decoyPull(e, speed, dt) {
    if (!e || e.home || ENEMIES[e.type]?.flies || this.phase !== 'night') return false;
    const decoys = this.buildings.filter((b) => b.type === 'decoy' && b.built && b.hp > 0);
    if (!decoys.length) return false;
    const near = decoys.reduce((best, b) => {
      const d = Math.hypot(b.x + 0.5 - e.x, b.y + 0.5 - e.y);
      return d <= NIGHTOPS.lureReach && (!best || d < best.d) ? { b, d } : best;
    }, null);
    if (!near) return false;
    const { b, d } = near;
    const tx = b.x + 0.5, ty = b.y + 0.5;
    if (d <= 1.25) {
      e.attacking = true;
      e.face = tx < e.x ? -1 : 1;
      const dps = ENEMIES[e.type]?.dps || 12;
      this.hurtBuilding(b, dps * dt);
      return true;
    }
    const step = Math.min(d, speed * dt);
    e.x += ((tx - e.x) / d) * step;
    e.y += ((ty - e.y) / d) * step;
    e.face = tx < e.x ? -1 : 1;
    return true;
  },

  /** Yem Ateşi yıkılınca patlar, çevredeki düşmanları kavurur ve bitişik katranlı hendekleri tutuşturur. */
  onDecoyBreak(b) {
    if (!b || b.type !== 'decoy' || !b.built) return;
    const cx = b.x + 0.5, cy = b.y + 0.5;
    let hits = 0;
    for (const e of this.enemies) {
      if (e.hp > 0 && !e.home && Math.hypot(e.x - cx, e.y - cy) <= NIGHTOPS.decoyBlastR) {
        e.hp -= NIGHTOPS.decoyBlastDmg;
        e.slow = Math.max(e.slow ?? 0, NIGHTOPS.decoySlow);
        e.burn = Math.max(e.burn ?? 0, 3);
        hits++;
      }
    }
    for (const q of this.buildings) {
      if (q.type === 'moat' && q.built && q.tarred && Math.hypot(q.x + 0.5 - cx, q.y + 0.5 - cy) <= NIGHTOPS.decoyBlastR) {
        this.igniteMoat?.(q);
      }
    }
    this.emit({ type: 'blast', x: cx, y: cy, radius: NIGHTOPS.decoyBlastR });
    if (hits > 0) this.say(`Yem Ateşi patladı! ${hits} karanlık yaratık kavruldu!`, 'good', cx, cy);
  },

  // ---------- Aydınlatma Fişeği ----------
  canLaunchFlare() {
    if (this.over) return no('Oyun bitti');
    if (this.phase === 'day') return no('Aydınlatma fişeği akşam ya da gece atılır');
    const hasPost = this.buildings.some((b) => b.built && (b.type === 'lookout' || b.type === 'beacon' || b.type === 'balloon'));
    if (!hasPost) return no('Fişek için Gözcü Kulesi, Ateş Kulesi veya Balon Direği gerekli');
    const cheap = this.res.mana >= NIGHTOPS.flareMana && (this.res.coal ?? 0) >= NIGHTOPS.flareCoal;
    const alt = this.res.mana >= NIGHTOPS.flareAltMana;
    if (!cheap && !alt) return no(`${NIGHTOPS.flareMana} mana + ${NIGHTOPS.flareCoal} kömür (veya ${NIGHTOPS.flareAltMana} mana) gerekli`);
    return { ok: true, mode: cheap ? 'cheap' : 'alt' };
  },

  launchFlare(tx, ty) {
    const c = this.canLaunchFlare();
    if (!c.ok) return c;
    if (c.mode === 'cheap') {
      this.res.mana -= NIGHTOPS.flareMana;
      this.res.coal -= NIGHTOPS.flareCoal;
    } else {
      this.res.mana -= NIGHTOPS.flareAltMana;
    }
    // Hedef verilmezse en yakın canlı düşmana ya da yaklaşan çekirdeğe at
    let x = tx, y = ty;
    if (x === undefined || y === undefined) {
      const foes = this.enemies.filter((e) => e.hp > 0 && !e.home);
      if (foes.length) {
        const f = foes[0];
        x = f.x; y = f.y;
      } else {
        const core = this.cores.find((k) => k.hp > 0);
        const cx = this.center ? this.center.x + 1.5 : this.hx, cy = this.center ? this.center.y + 1.5 : this.hy;
        x = core ? (cx + core.x) / 2 : cx;
        y = core ? (cy + core.y) / 2 : cy;
      }
    }
    this.flares ??= [];
    this.flares.push({ id: this.nextId++, x, y, until: this.now + NIGHTOPS.flareDur });
    // Fişek menzilindeki sis bulutlarını dağıtır
    if (this.smokes?.length) {
      this.smokes = this.smokes.filter((s) => Math.hypot(s.x - x, s.y - y) > NIGHTOPS.flareReach);
    }
    this.emit({ type: 'spellcast', x, y, radius: NIGHTOPS.flareReach });
    this.say('Aydınlatma fişeği göğe çıktı! Gölgeler açığa çıktı, kuleler bu bölgede +%18 sert vuruyor.', 'good', x, y);
    return { ok: true, x, y };
  },

  flareReveals(e) {
    if (!e || !this.flares?.length) return false;
    return this.flares.some((f) => f.until > this.now && Math.hypot(f.x - e.x, f.y - e.y) <= NIGHTOPS.flareReach);
  },

  flareDmgFx(e) {
    return this.flareReveals(e) ? NIGHTOPS.flareDmgBonus : 1;
  },

  // ---------- Gece Sızmacıları (Sancaktar / Lağımcı Sabotajı) ----------
  canNightAmbush() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'night') return no('Gece sızması yalnızca gece saldırısında yapılır');
    if (!this.has('barracks') && !this.has('outpost')) return no('Kışla ya da Uç Ocağı gerekli');
    if (this.ambushDay === this.day) return no('Bu gece sızma zaten yapıldı');
    const targets = this.enemies.filter((e) => e.hp > 0 && !e.home && (e.type === 'herald' || e.type === 'sapper' || e.type === 'spitter'));
    if (!targets.length) return no('Sahada hedef alınacak sancaktar, lağımcı veya tüküren yok');
    const payGold = this.res.gold >= NIGHTOPS.ambushGold;
    const payMana = !payGold && this.res.mana >= NIGHTOPS.ambushMana;
    if (!payGold && !payMana) return no(`${NIGHTOPS.ambushGold} altın ya da ${NIGHTOPS.ambushMana} mana gerekli`);
    return { ok: true, pay: payGold ? 'gold' : 'mana', count: targets.length };
  },

  nightAmbush() {
    const c = this.canNightAmbush();
    if (!c.ok) return c;
    if (c.pay === 'gold') this.res.gold -= NIGHTOPS.ambushGold;
    else this.res.mana -= NIGHTOPS.ambushMana;
    this.ambushDay = this.day;
    const targets = this.enemies.filter((e) => e.hp > 0 && !e.home && (e.type === 'herald' || e.type === 'sapper' || e.type === 'spitter'));
    for (const e of targets) {
      e.hp = Math.max(1, e.hp * 0.5);
      e.slow = Math.max(e.slow ?? 0, 4);
      e.silenced = this.now + NIGHTOPS.ambushSilence;
      this.emit({ type: 'clash', x: e.x, y: e.y });
    }
    this.say(`Gece sızmacıları ${targets.length} düşman öncüsünü pusuya düşürdü! (Canları yarılandı, sancak susturuldu.)`, 'good', targets[0].x, targets[0].y);
    return { ok: true, hit: targets.length };
  },

  nightOpsTick() {
    if (this.flares?.length) this.flares = this.flares.filter((f) => f.until > this.now);
  },

  nightOpsLines(b) {
    if (!b?.built) return [];
    if (b.type === 'decoy') return [`Yem Ateşi: ${NIGHTOPS.lureReach} kare içindeki gece düşmanlarını kendine çeker, kırılınca ${NIGHTOPS.decoyBlastDmg} hasarla patlar.`];
    return [];
  },
};
