// Bağlı Ocaklar ve Uç Beylikleri: uzak bölgelerde ikincil ocaklar, uzmanlık rolleri ve haritada yürüyen İkmal Kervanları. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, BUILDINGS } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;

export const OUTPOST = {
  minDist: 14,       // bu mesafeden uzak uç ocakları yerel stok biriktirip kervan yollar
  stockCap: 120,     // yerel ambar sınırı
  autoSend: 24,      // bu kadar mal birikince otomatik kervan çıkar
  speed: 3.0,        // kervan hızı (kare/sn)
  escortSpeed: 4.2,  // eşlikli kervan hızı
  escortGold: 6,     // eşlik bedeli
  roleReach: 14,     // maden / kıyı uzmanlık menzili
  fortReach: 12,     // sınır kalesi savunma menzili
  workBonus: 1.2,    // +%20 yerel iş hızı
  fortBonus: 1.15,   // +%15 kule ve bekçi gücü
  ambushLoss: 0.4,   // baskında giden yük oranı
  hearthLight: 4,    // uç ocağı ateşinin temel ışık yarıçapı
};

export const OUTPOST_ROLES = {
  mine: { name: 'Maden Obası', text: '14 kare içindeki maden ve ocakları %20 hızlandırır.' },
  coast: { name: 'Kıyı Obası', text: '14 kare içindeki iskele, liman ve tarlaları %20 hızlandırır.' },
  fort: { name: 'Sınır Kalesi', text: '12 kare içindeki kule ve bekçileri %15 güçlendirir; kervan baskın riskini yarıya indirir.' },
};

const MINE_TYPES = new Set(['mine', 'openpit', 'shaft', 'derrick', 'claypit', 'charcoal', 'smelter']);
const COAST_TYPES = new Set(['dock', 'harbor', 'farm', 'garden', 'greenhouse', 'nursery']);

export const Outposts = {
  outpostRole(b) {
    return b?.role && OUTPOST_ROLES[b.role] ? b.role : 'mine';
  },

  setOutpostRole(b, role) {
    if (!b || b.type !== 'outpost' || !b.built || !OUTPOST_ROLES[role]) return no('Uç ocağı rolü değiştirilemez');
    b.role = role;
    return { ok: true, role };
  },

  toggleOutpostEscort(b) {
    if (!b || b.type !== 'outpost' || !b.built) return no('Uç ocağı seçili değil');
    b.escort = !b.escort;
    return { ok: true, escort: b.escort };
  },

  /** Bu uç ocağı ana köyden kervan çıkaracak kadar uzak mı? */
  isRemoteOutpost(b) {
    if (!b || b.type !== 'outpost' || !this.center) return false;
    return Math.hypot(b.x + 1 - (this.center.x + 1.5), b.y + 1 - (this.center.y + 1.5)) >= OUTPOST.minDist;
  },

  /** Uç ocağının yerel stok toplamı. */
  outpostStockSum(b) {
    return Object.values(b?.stock ?? {}).reduce((s, n) => s + n, 0);
  },

  /** Uzak uç ocağına bırakılan malı kayıpsız yerel ambara yazar (yer varsa true). */
  storeOutpost(b, k, n) {
    if (!b || b.type !== 'outpost' || !b.built) return false;
    if (!this.isRemoteOutpost(b) && !this.isFar(b)) return false;
    const room = Math.max(0, OUTPOST.stockCap - this.outpostStockSum(b));
    const put = Math.min(n, room);
    if (put > 0) (b.stock ??= {})[k] = (b.stock[k] ?? 0) + put;
    const rem = n - put;
    if (rem > 0) this.gain(k, Math.floor(rem * 0.5));
    if (this.outpostStockSum(b) >= OUTPOST.autoSend && this.phase === 'day' && !this.convoys.some((c) => c.from === b.id)) {
      this.sendConvoy(b);
    }
    return true;
  },

  /** Uç ocağından ana köye İkmal Kervanı yollanabilir mi? */
  canSendConvoy(b) {
    if (this.over) return no('Oyun bitti');
    if (!b || b.type !== 'outpost' || !b.built) return no('Uç Ocağı hazır değil');
    if (this.outpostStockSum(b) < 1) return no('Yerel ambarda gönderilecek mal yok');
    if ((this.convoys ?? []).some((c) => c.from === b.id)) return no('Bu ocaktan bir kervan zaten yolda');
    return { ok: true };
  },

  /** Uç ocağındaki yerel stoku haritada yürüyen kervanla Köy Ateşine yollar. */
  sendConvoy(b) {
    const c = this.canSendConvoy(b);
    if (!c.ok) return c;
    const load = { ...(b.stock ?? {}) };
    b.stock = {};
    let escorted = false;
    if (b.escort && (this.res.gold >= OUTPOST.escortGold || this.horses?.some((h) => this.canRide?.(h)))) {
      if (this.res.gold >= OUTPOST.escortGold) this.res.gold -= OUTPOST.escortGold;
      escorted = true;
    }
    const cx = this.center ? this.center.x + 1.5 : this.hx;
    const cy = this.center ? this.center.y + 1.5 : this.hy;
    const convoy = {
      id: this.nextId++,
      from: b.id,
      role: this.outpostRole(b),
      x: b.x + 1,
      y: b.y + 1,
      tx: cx,
      ty: cy,
      load,
      escorted,
      ambushed: false,
      face: cx < b.x + 1 ? -1 : 1,
    };
    (this.convoys ??= []).push(convoy);
    this.say(`${OUTPOST_ROLES[convoy.role].name} ana köye ${escorted ? 'eşlikli ' : ''}ikmal kervanı yolladı.`, 'info', b.x + 1, b.y + 1);
    return { ok: true, convoy };
  },

  /** Kervanın geçtiği yerde pusu tehlikesi (kurt, karanlık, gece, düşman veya küs komşu). */
  convoyHazard(cv) {
    const tx = Math.max(0, Math.min(N - 1, Math.floor(cv.x)));
    const ty = Math.max(0, Math.min(N - 1, Math.floor(cv.y)));
    let risk = 0;
    if (this.phase !== 'day') risk += 0.28;
    if (this.corrupt[at(tx, ty)]) risk += 0.3;
    if ((this.wolves ?? []).some((w) => w.hp > 0 && Math.hypot(w.x - cv.x, w.y - cv.y) <= 9)) risk += 0.35;
    if (this.enemies.some((e) => e.hp > 0 && !e.home && Math.hypot(e.x - cv.x, e.y - cv.y) <= 7)) risk += 0.4;
    if (this.allies?.some((a) => a.bond < -15)) risk += 0.12;
    if (cv.role === 'fort') risk *= 0.5;
    if (this.buildings.some((b) => b.built && (b.type === 'beacon' || b.type === 'lookout' || b.type === 'archer') && Math.hypot(b.x + 0.5 - cv.x, b.y + 0.5 - cv.y) <= 10)) risk *= 0.35;
    return risk;
  },

  /** Her adımda yoldaki ikmal kervanlarını yürütür ve pusu/teslimat çözer. */
  updateConvoys(dt) {
    if (!this.convoys?.length) return;
    const keep = [];
    for (const cv of this.convoys) {
      const dx = cv.tx - cv.x, dy = cv.ty - cv.y, dist = Math.hypot(dx, dy);
      const spd = cv.escorted ? OUTPOST.escortSpeed : OUTPOST.speed;
      if (dist <= spd * dt + 0.6) {
        let total = 0;
        const mult = cv.role === 'mine' || cv.role === 'coast' ? 1.1 : 1;
        for (const [k, n] of Object.entries(cv.load)) {
          const got = Math.max(1, Math.round(n * mult));
          this.gain(k, got);
          total += got;
        }
        this.say(`İkmal kervanı ana köye ulaştı (${total} yük teslim edildi).`, 'good', cv.tx, cv.ty);
        this.emit({ type: 'gold', x: cv.tx, y: cv.ty });
        continue;
      }
      cv.x += (dx / dist) * spd * dt;
      cv.y += (dy / dist) * spd * dt;
      cv.face = dx < 0 ? -1 : 1;
      cv.tick = (cv.tick ?? 0) + dt;
      if (!cv.ambushed && cv.tick >= 1) {
        cv.tick = 0;
        const risk = this.convoyHazard(cv);
        if (risk > 0.08) {
          const roll = dice(this.seed, this.day * 89 + cv.id * 17 + Math.floor(this.clock), 1041);
          if (roll < risk) {
            cv.ambushed = true;
            if (cv.escorted) {
              this.gain('gold', 6);
              this.say('İkmal kervanına kurulan pusu atlı eşlikçilerce püskürtüldü (+6 altın ganimet).', 'good', cv.x, cv.y);
              this.emit({ type: 'charge', x: cv.x, y: cv.y });
            } else {
              let lost = 0;
              for (const k of Object.keys(cv.load)) {
                const cut = Math.floor(cv.load[k] * OUTPOST.ambushLoss);
                cv.load[k] = Math.max(0, cv.load[k] - cut);
                lost += cut;
              }
              this.say(`Korumasız ikmal kervanı yolda basıldı! ${lost} yük yağmalandı.`, 'warning', cv.x, cv.y);
              this.emit({ type: 'bash', x: cv.x, y: cv.y, stone: false });
            }
          }
        }
      }
      keep.push(cv);
    }
    this.convoys = keep;
  },

  /** Uç ocağı rolüne göre yakın iş yerlerine +%20 verim çarpanı. */
  outpostWorkFx(b) {
    if (!b) return 1;
    const isMine = MINE_TYPES.has(b.type), isCoast = COAST_TYPES.has(b.type);
    if (!isMine && !isCoast) return 1;
    const ok = this.buildings.some((o) => {
      if (o.type !== 'outpost' || !o.built || this.buildingCorrupted(o)) return false;
      const role = this.outpostRole(o);
      if ((role === 'mine' && !isMine) || (role === 'coast' && !isCoast) || role === 'fort') return false;
      return rectDist(b.x, b.y, o) <= OUTPOST.roleReach;
    });
    return ok ? OUTPOST.workBonus : 1;
  },

  /** Sınır Kalesi rolündeki uç ocağı çevresindeki kule ve bekçilere +%15 güç verir. */
  outpostWarFx(x, y) {
    const ok = this.buildings.some((o) => o.type === 'outpost' && o.built && !this.buildingCorrupted(o) && this.outpostRole(o) === 'fort' && rectDist(Math.floor(x), Math.floor(y), o) <= OUTPOST.fortReach);
    return ok ? OUTPOST.fortBonus : 1;
  },

  /** Sabah: bekleyen dolu uç ocakları otomatik kervan çıkarır. */
  outpostDawn() {
    for (const b of this.buildings) {
      if (b.type === 'outpost' && b.built && this.outpostStockSum(b) >= 6 && !this.convoys.some((c) => c.from === b.id)) {
        this.sendConvoy(b);
      }
    }
  },

  /** Uç ocağı yıkılınca yerel stok karanlığa gider (ana köy oyunu kaybetmez). */
  onOutpostLost(b) {
    if (!b || b.type !== 'outpost') return;
    const sum = this.outpostStockSum(b);
    if (sum > 0) {
      this.say(`Uç Ocağı söndü! Yerel ambardaki ${sum} yük karanlığa karıştı.`, 'critical', b.x + 1, b.y + 1);
      this.chronicle(`Bir Uç Ocağı düştü (${sum} yük kaybedildi).`, 'dark');
    }
  },
};
