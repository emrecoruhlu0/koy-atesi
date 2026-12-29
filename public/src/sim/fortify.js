// Savaş Mühendisliği: Sur Bütünlüğü, Katranlı Hendekler ve Kule Özel Mühimmatı. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, ENEMIES } from './data.js';
import { DIRS } from './path.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const FORTIFY = {
  // Sur bütünlüğü: bitişik sur/siper/kapı komşu sayısına göre alınan hasar çarpanı
  wallArmor: [1, 0.92, 0.84, 0.76, 0.74],
  // Katranlı hendek
  tarCoal: 3,
  tarWood: 5,
  tarDur: 22,       // yanma süresi (sn)
  tarDps: 14,       // saniyede ateş hasarı
  tarSpread: 1.5,   // bitişik katranlı hendeğe alev atlama süresi (sn)
  // Özel mühimmat
  burnDps: 6,
  burnDur: 4,
  frostSlow: 1.8,
};

export const AMMO_TOWERS = ['archer', 'ballista', 'catapult', 'cannon', 'howitzer'];

export const AMMO_KINDS = {
  std: {
    name: 'Standart',
    cost: null,
    text: 'Bedelsiz normal atış.',
  },
  pierce: {
    name: 'Delici',
    cost: { iron: 0.25 },
    text: 'Atış başına 0,25 demir harcar: +%35 hasar, Kemik Siperi yarar ve ağır düşmanlara ekstra vurur.',
  },
  flame: {
    name: 'Alevli',
    cost: { coal: 0.35 },
    fallback: { wood: 0.6 },
    text: 'Atış başına 0,35 kömür (ya da 0,6 odun): +%20 hasar, yakıcı iz bırakır ve katranlı hendeği tutuşturur.',
  },
  frost: {
    name: 'Ayaz',
    cost: { mana: 0.6 },
    text: 'Atış başına 0,6 mana: hedefi yavaşlatır ve Kül Kabuklu zırhını çatlatır.',
  },
};

export const Fortifications = {
  /** Sur/siper/kapının dört yöndeki bağlı savunma komşu sayısı (0..4). */
  wallNeighbors(b) {
    if (!b || !b.built || !this.isBarrier(b.type)) return 0;
    let n = 0;
    for (const [dx, dy] of DIRS.slice(0, 4)) {
      const q = this.buildingAt(b.x + dx, b.y + dy);
      if (q && q.built && this.isBarrier(q.type)) n++;
    }
    return n;
  },

  /** Sur Bütünlüğü: bağlı sur hattı tekil duvardan daha az hasar alır. */
  wallIntegrityFx(b) {
    if (!b || !b.built || !this.isBarrier(b.type)) return 1;
    const n = this.wallNeighbors(b);
    return FORTIFY.wallArmor[Math.min(4, n)] ?? 1;
  },

  /** Kuru hendeğe katran dökülebilir mi? */
  canCoatMoat(b) {
    if (this.over) return no('Oyun bitti');
    if (!b || b.type !== 'moat' || !b.built) return no('Yalnızca kurulu hendeğe uygulanır');
    if (b.wetMoat || b.icedMoat) return no('Sulu veya donmuş hendek katranlanamaz');
    if (b.tarred && !(b.tarLit > 0)) return no('Bu hendek zaten katranlı');
    const useCoal = (this.res.coal ?? 0) >= FORTIFY.tarCoal;
    const useWood = !useCoal && (this.res.wood ?? 0) >= FORTIFY.tarWood;
    if (!useCoal && !useWood) return no(`${FORTIFY.tarCoal} kömür ya da ${FORTIFY.tarWood} odun gerekli`);
    return { ok: true, res: useCoal ? 'coal' : 'wood', amt: useCoal ? FORTIFY.tarCoal : FORTIFY.tarWood };
  },

  /** Tek bir kuru hendeği katranlar. */
  coatMoat(b) {
    const c = this.canCoatMoat(b);
    if (!c.ok) return c;
    this.res[c.res] -= c.amt;
    b.tarred = true;
    b.tarLit = 0;
    this.emit({ type: 'oil', x: b.x + 0.5, y: b.y + 0.5, tx: b.x + 0.5, ty: b.y + 0.5 });
    return { ok: true };
  },

  /** Bitişik kuru hendek zincirini bütünüyle katranlar (malzeme yettiğince). */
  coatMoatLine(b) {
    if (!b || b.type !== 'moat' || !b.built) return no('Yalnızca kurulu hendeğe uygulanır');
    const list = [b], seen = new Set([b]);
    for (const o of list) for (const [dx, dy] of DIRS.slice(0, 4)) {
      const q = this.buildingAt(o.x + dx, o.y + dy);
      if (q && q.type === 'moat' && q.built && !q.wetMoat && !q.icedMoat && !seen.has(q)) {
        seen.add(q);
        list.push(q);
      }
    }
    let coated = 0;
    for (const q of list) {
      if (q.tarred) continue;
      const r = this.coatMoat(q);
      if (!r.ok) break;
      coated++;
    }
    if (!coated) return no('Katranlanacak kuru hendek ya da malzeme yok');
    this.say(`${coated} kuru hendek katranlandı; düşman basınca ya da alevle tutuşur.`, 'good', b.x + 0.5, b.y + 0.5);
    return { ok: true, count: coated };
  },

  /** Katranlı hendeği (ve bağlı zincirini) ateşler. */
  igniteMoat(b) {
    if (!b || b.type !== 'moat' || !b.built || !b.tarred) return no('Katranlı hendek değil');
    if (b.wetMoat || b.icedMoat) { b.tarred = false; b.tarLit = 0; return no('Sulu hendek yanmaz'); }
    b.tarred = false;
    b.tarLit = FORTIFY.tarDur;
    b.tarSpread = FORTIFY.tarSpread * 0.4;
    this.emit({ type: 'blast', x: b.x + 0.5, y: b.y + 0.5, radius: 1.5 });
    return { ok: true };
  },

  /** Kule özel mühimmat kullanabilir mi? */
  canAmmoTower(b) {
    return !!(b && b.built && AMMO_TOWERS.includes(b.type));
  },

  ammoOf(b) {
    return AMMO_KINDS[b?.ammo] ? b.ammo : 'std';
  },

  setTowerAmmo(b, kind) {
    if (!this.canAmmoTower(b) || !AMMO_KINDS[kind]) return no('Bu kule mühimmat değiştiremez');
    b.ammo = kind;
    b.ammoDry = false;
    return { ok: true, ammo: kind };
  },

  /** Atış başında kulenin seçili mühimmatını bir kez tüketir; malzeme yoksa standart atışa döner. */
  ammoPrepare(b) {
    const kind = this.ammoOf(b);
    b._ammoUsed = 'std';
    b.ammoDry = false;
    if (kind === 'std' || !this.canAmmoTower(b)) return 'std';
    const spec = AMMO_KINDS[kind];
    const trySpend = (cost) => {
      if (!cost) return false;
      for (const [k, amt] of Object.entries(cost)) if ((this.res[k] ?? 0) < amt) return false;
      for (const [k, amt] of Object.entries(cost)) this.res[k] -= amt;
      return true;
    };
    if (trySpend(spec.cost) || trySpend(spec.fallback)) {
      b._ammoUsed = kind;
      return kind;
    }
    b.ammoDry = true;
    return 'std';
  },

  /** Özel mühimmatın hasar ve durum etkisi. */
  ammoHitScale(b, e) {
    const used = b?._ammoUsed;
    if (!used || used === 'std' || !e) return 1;
    if (used === 'pierce') {
      const armored = e.type === 'heavy' || e.type === 'warden' || e.type === 'sapper';
      return armored ? 1.55 : 1.35;
    }
    if (used === 'flame') {
      e.burn = Math.max(e.burn ?? 0, FORTIFY.burnDur);
      const tx = Math.floor(e.x), ty = Math.floor(e.y);
      if (inside(tx, ty)) {
        const m = this.byId.get(this.bmap[at(tx, ty)]);
        if (m?.type === 'moat' && m.built && m.tarred) this.igniteMoat(m);
      }
      return this.adapt?.active === 'blightblood' ? 1.35 : 1.2;
    }
    if (used === 'frost') {
      e.slow = Math.max(e.slow ?? 0, FORTIFY.frostSlow);
      return 1;
    }
    return 1;
  },

  /** Düşman saniye adımı: katranlı hendek teması + alev yanığı. */
  fortifyEnemyTick(e, dt) {
    if (!e || e.hp <= 0) return;
    if (e.burn > 0) {
      e.burn = Math.max(0, e.burn - dt);
      const ashMit = this.adapt?.active === 'ash' && !e.cracked && !this.hasDoctrine?.('ash') ? 0.55 : 1;
      e.hp -= FORTIFY.burnDps * ashMit * dt;
    }
    if (ENEMIES[e.type]?.flies) return;
    const m = this.moatAt?.(e);
    if (!m) return;
    if (m.tarred && !(m.tarLit > 0)) this.igniteMoat(m);
    if (m.tarLit > 0) {
      const ashMit = this.adapt?.active === 'ash' && !e.cracked && !this.hasDoctrine?.('ash') ? 0.65 : 1;
      e.hp -= FORTIFY.tarDps * ashMit * dt;
      e.burn = Math.max(e.burn ?? 0, 2);
      if (this.adapt?.active === 'shield') e.flanked = true;
    }
  },

  /** Dünya saniye adımı: yanan katranlı hendeklerin süresi ve komşu katranlara alev atlaması. */
  fortifyTick(dt) {
    const rainDecay = this.weather === 'rain' || this.sky === 'tempest' ? 2 : 1;
    for (const b of this.buildings) {
      if (b.type !== 'moat' || !b.built) continue;
      if (b.wetMoat || b.icedMoat) { b.tarred = false; b.tarLit = 0; continue; }
      if (!(b.tarLit > 0)) continue;
      b.tarLit = Math.max(0, b.tarLit - dt * rainDecay);
      if (b.tarSpread > 0) {
        b.tarSpread -= dt;
        if (b.tarSpread <= 0) {
          for (const [dx, dy] of DIRS.slice(0, 4)) {
            const q = this.buildingAt(b.x + dx, b.y + dy);
            if (q && q.type === 'moat' && q.built && q.tarred && !(q.tarLit > 0)) this.igniteMoat(q);
          }
        }
      }
    }
  },

  /** Bina bilgi paneline savaş mühendisliği satırları ekler. */
  fortifyLines(b) {
    if (!b?.built) return [];
    const out = [];
    if (this.isBarrier(b.type)) {
      const n = this.wallNeighbors(b);
      if (n > 0) {
        const pct = Math.round((1 - this.wallIntegrityFx(b)) * 100);
        out.push(`Sur bütünlüğü: ${n} bağlı komşu (-%${pct} alınan hasar).`);
      } else {
        out.push('Tekil sur: bitişik sur kurarsan daha az hasar alır.');
      }
    }
    if (b.type === 'moat') {
      if (b.tarLit > 0) out.push(`Katranlı hendek yanıyor (${Math.ceil(b.tarLit)} sn): geçen düşmanları kavurur.`);
      else if (b.tarred) out.push('Katranlı hendek hazır: ilk düşman basınca ya da alevli okla tüm hat tutuşur.');
    }
    if (this.canAmmoTower(b)) {
      const k = this.ammoOf(b);
      if (k !== 'std') {
        out.push(b.ammoDry
          ? `${AMMO_KINDS[k].name} mühimmat tükendi — standart atıyor.`
          : `Özel mühimmat: ${AMMO_KINDS[k].name}.`);
      }
    }
    return out;
  },
};
