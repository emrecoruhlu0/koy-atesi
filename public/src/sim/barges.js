// Nehir Taşımacılığı ve Akıntı Ekonomisi: Nehir İskelesi, tomruk salları, rüzgâr/buhar destekli mavnalar, kış buz kızakları ve baraj akış çelişkisi. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, FOREST, STONE } from './data.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;

export const BARGE = {
  downSpeed: 3.2,   // akıntı yönünde mavna hızı (path adımı/sn)
  upSpeed: 1.15,    // akıntıya karşı temel hız
  windBoost: 1.6,   // uygun rüzgârda yelken çarpanı
  steamSpeed: 3.7,  // buharlı çarklı mavna hızı
  sledSpeed: 3.9,   // donmuş nehirde kızak hızı
  cargoBase: 14,    // tek seferde taşınan temel yük
  cargoPerLv: 6,    // seviye başına ek yük
  goldBonus: 4,     // akıntı ticareti ek altını
  damStarve: 0.35,  // kapalı barajın aşağısındaki akış oranı (mavna karaya oturur)
};

export const Barges = {
  /** Nehrin k. sırasının yukarısında dolmakta olan kapalı bir baraj var mı? */
  damStarvesAt(k) {
    if (!this.river || k < 0) return false;
    return this.buildings.some((b) => b.type === 'dam' && b.built && !b.open && (b.level ?? 0) < 95 && this.damRow(b) < k);
  },

  /** Nehir k. sırasında mavnalar için su/buz durumu: 'ice' | 'broken' | 'low' | 'open'. */
  riverNavState(k) {
    if (!this.river) return 'none';
    if (this.frozen) return this.iceBreak ? 'broken' : 'ice';
    if (this.damStarvesAt(k)) return 'low';
    return 'open';
  },

  /** Köy Ateşine en yakın nehir sırası (tek iskele varsa hedef burası olur). */
  centerRiverRow() {
    if (!this.river?.path?.length) return -1;
    const cx = this.center ? this.center.x + 1.5 : this.hx;
    const cy = this.center ? this.center.y + 1.5 : this.hy;
    let best = 0, bd = Infinity;
    this.river.path.forEach((i, k) => {
      const d = Math.hypot((i % N) + 1 - cx, ((i / N) | 0) + 1 - cy);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  },

  /** Bir Nehir İskelesinin çevresindeki doğal kaynağa göre yük türünü seçer (odun, taş, tahıl, cevher). */
  bargeCargoKind(b) {
    if (b.cargo && ['wood', 'stone', 'food', 'ore'].includes(b.cargo)) return b.cargo;
    let wood = 0, stone = 0;
    this.eachTile(b.x + 1, b.y + 1, 7, (i) => {
      if (this.terrain[i] === FOREST) wood++;
      else if (this.terrain[i] === STONE) stone++;
    });
    if (this.lodes?.some((q) => Math.hypot(q.x - b.x, q.y - b.y) <= 9)) return 'ore';
    if (stone > wood && stone >= 4) return 'stone';
    if (wood >= 4) return 'wood';
    return 'food';
  },

  setBargeCargo(b, kind) {
    if (!b || b.type !== 'riverport' || !['wood', 'stone', 'food', 'ore'].includes(kind)) return no('Yük türü değiştirilemez');
    b.cargo = kind;
    return { ok: true, cargo: kind };
  },

  /** Nehir İskelesinden sal / mavna / buz kızağı çıkarılabilir mi? */
  canLaunchBarge(b) {
    if (this.over) return no('Oyun bitti');
    if (!this.river?.path?.length) return no('Bu haritada nehir yok');
    if (!b || b.type !== 'riverport' || !b.built) return no('Nehir İskelesi hazır değil');
    if ((this.barges ?? []).some((q) => q.from === b.id)) return no('Bu iskeleden bir mavna zaten seferde');
    const row = this.bankOf(b);
    if (row < 0) return no('İskele nehir kıyısında değil');
    const nav = this.riverNavState(row);
    if (nav === 'broken') return no('Buz kırıldığı için nehir geçişe kapalı');
    if (nav === 'low') return no('Yukarıdaki kapalı baraj yüzünden su çok alçak — baraj kapağını aç');
    const target = this.bargeTargetRow(b, row);
    if (target < 0 || Math.abs(target - row) < 3) return no('Nehir üzerinde yeterli sefer mesafesi yok');
    return { ok: true, row, target, nav };
  },

  /** İskeleden hedef nehir sırası: başka Nehir İskelesi varsa en uzağı, yoksa köy kıyısı. */
  bargeTargetRow(b, fromRow) {
    const others = this.buildings
      .filter((q) => q.type === 'riverport' && q.built && q.id !== b.id && this.bankOf(q) >= 0)
      .map((q) => this.bankOf(q));
    if (others.length) {
      return others.sort((a, c) => Math.abs(c - fromRow) - Math.abs(a - fromRow))[0];
    }
    const home = this.centerRiverRow();
    if (Math.abs(home - fromRow) >= 3) return home;
    // Köy kıyısına çok yakınsa nehrin en uzak ucuna gidip dönsün
    const last = this.river.path.length - 1;
    return fromRow < last / 2 ? last : 0;
  },

  /** Nehir İskelesinden sal/mavna/kızak seferini başlatır. */
  launchBarge(b) {
    const c = this.canLaunchBarge(b);
    if (!c.ok) return c;
    const kind = this.bargeCargoKind(b);
    const amount = BARGE.cargoBase + ((b.lv ?? 1) - 1) * BARGE.cargoPerLv;
    const steam = c.nav !== 'ice' && this.knows('steam') && (this.res.coal ?? 0) >= 1;
    if (steam) this.res.coal -= 1;
    const p = this.river.path[c.row];
    const bg = {
      id: this.nextId++,
      from: b.id,
      k: c.row,
      fromRow: c.row,
      toRow: c.target,
      dir: c.target > c.row ? 1 : -1,
      x: (p % N) + 1,
      y: ((p / N) | 0) + 1,
      kind,
      amount,
      steam,
      sled: c.nav === 'ice',
      sailing: false,
      grounded: false,
      paused: 0,
    };
    (this.barges ??= []).push(bg);
    const vessel = bg.sled ? 'buz kızağı' : bg.steam ? 'buharlı mavna' : bg.dir > 0 ? 'tomruk salı' : 'yelkenli mavna';
    this.say(`Nehir İskelesinden ${vessel} yola çıktı (${amount} yük).`, 'info', bg.x, bg.y);
    return { ok: true, barge: bg };
  },

  /** Mavnanın o anki ilerleme hızı (akıntı, rüzgâr, buhar, buz ve baraj etkileri). */
  bargeSpeed(bg) {
    if (!this.river?.path?.length) return 0;
    const idx = Math.max(0, Math.min(this.river.path.length - 1, Math.round(bg.k)));
    const nav = this.riverNavState(idx);
    bg.sailing = false;
    bg.grounded = false;
    if (nav === 'broken') { bg.grounded = true; return 0; }
    if (nav === 'ice') { bg.sled = true; return BARGE.sledSpeed; }
    bg.sled = false;
    if (nav === 'low') { bg.grounded = true; return 0; }
    if (bg.steam) return BARGE.steamSpeed;
    const flow = Math.max(0.5, this.flowAt?.(idx) ?? this.flow ?? 1);
    if (bg.dir > 0) return BARGE.downSpeed * flow;
    // Akıntıya karşı: o günkü rüzgâr yönü gidiş yönüyle örtüşürse yelken açar
    const p = this.river.path;
    const a = p[Math.max(0, idx - 1)], c = p[Math.min(p.length - 1, idx + 1)];
    const rx = ((c % N) - (a % N)) * bg.dir, ry = (((c / N) | 0) - ((a / N) | 0)) * bg.dir;
    const rl = Math.hypot(rx, ry) || 1;
    const wv = this.windVec ?? { dx: 1, dy: 0 };
    const dot = (rx / rl) * wv.dx + (ry / rl) * wv.dy;
    if (dot > 0.35) { bg.sailing = true; return BARGE.upSpeed * BARGE.windBoost; }
    return BARGE.upSpeed;
  },

  /** Her adımda nehirdeki mavnaları ve buz kızaklarını yürütür. */
  updateBarges(dt) {
    if (!this.barges?.length || !this.river?.path?.length) return;
    const p = this.river.path;
    const keep = [];
    for (const bg of this.barges) {
      if (bg.paused > 0) { bg.paused = Math.max(0, bg.paused - dt); keep.push(bg); continue; }
      // Sel dalgası mavnayı kıyıya vurup oyalar
      if (!bg.sled && this.surges?.some((s) => Math.abs(s.k - bg.k) < 2.2)) {
        bg.paused = 8;
        this.say('Baraj seli nehirdeki mavnayı kıyıya vurdu, sefer gecikti.', 'warning', bg.x, bg.y);
        keep.push(bg);
        continue;
      }
      const spd = this.bargeSpeed(bg);
      if (spd <= 0) { keep.push(bg); continue; }
      const step = spd * dt;
      if (Math.abs(bg.toRow - bg.k) <= step + 0.25) {
        const downBonus = bg.dir > 0 && !bg.sled ? 1.2 : 1;
        const got = Math.round(bg.amount * downBonus);
        this.gain(bg.kind, got);
        const gold = bg.dir > 0 ? BARGE.goldBonus : 2;
        this.gain('gold', gold);
        this.say(`Nehir seferi tamamlandı: +${got} yük ve +${gold} altın limana indi.`, 'good', bg.x, bg.y);
        this.emit({ type: 'gold', x: bg.x, y: bg.y });
        continue;
      }
      bg.k += bg.dir * step;
      const idx = Math.max(0, Math.min(p.length - 1, Math.round(bg.k)));
      bg.x = (p[idx] % N) + 1;
      bg.y = ((p[idx] / N) | 0) + 1;
      keep.push(bg);
    }
    this.barges = keep;
  },

  /** Sabah: nehir açıksa (ya da kırılmamış buz varsa) her boş Nehir İskelesi otomatik sefer çıkarır. */
  bargeDawn() {
    if (!this.river?.path?.length) return;
    for (const b of this.buildings) {
      if (b.type === 'riverport' && b.built && !this.buildingCorrupted(b)) {
        if (this.canLaunchBarge(b).ok) this.launchBarge(b);
      }
    }
  },
};
