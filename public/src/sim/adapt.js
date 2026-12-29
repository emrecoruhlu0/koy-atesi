// Karanlığın Hafızası ve Otopsi Doktrinleri: karanlık savunmana göre evrilir, bilgeler örnek inceleyip karşı-doktrin geliştirir. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS } from './data.js';
import { rectDist } from './path.js';

const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const no = (reason) => ({ ok: false, reason });

export const ADAPT = {
  from: 6,
  every: 4,
  minKills: 6,
  sampleNeed: 3,
  studyGold: 15,
  ashResist: 0.55,
  ashCrackBonus: 1.35,
  shieldResist: 0.6,
  crossfireBonus: 1.25,
  mistRadius: 3.2,
  mistDur: 9,
  mistRangePen: 0.65,
  mistDrift: 0.45,
  blightSpeed: 1.08,
};

export const MUTATIONS = {
  ash: {
    name: 'Kül Kabuklu',
    color: '#ff8b47',
    doctrine: 'Söğüt Buzu Temreni',
    text: 'Ateş ve kazan hasarına %45 dirençli; buz kulesi ya da sulak hendek kabuğu çatlatır.',
    counterText: 'Kül kabuğu kırılır: ateş direnci kalkar, buz ve su vuruşları +%25 sertleşir.',
  },
  shield: {
    name: 'Kemik Siperli',
    color: '#e0d8c4',
    doctrine: 'Çapraz Nişan',
    text: 'Tek açıdan gelen ok ve balistaya %40 dirençli; çapraz ateş, mancınık ya da atlı hücum siperi yarar.',
    counterText: 'Kemik siperi zayıflar ve iki açıdan çapraz ateş +%25 ek hasar verir.',
  },
  mist: {
    name: 'Sis Dokuyan',
    color: '#9c7ae6',
    doctrine: 'Rüzgâr Feneri',
    text: 'Ölünce rüzgârla sürüklenen koyu sis bırakır, içindeki kulelerin menzili kısalır. Yel Rünü ya da Hücum Borusu sisi dağıtır.',
    counterText: 'Sis bulutları iki kat hızlı dağılır ve kule menzil kaybı büyük ölçüde kalkar.',
  },
  blightblood: {
    name: 'Kök Sürüngen',
    color: '#78d46a',
    doctrine: 'Arı Kül Doktrini',
    text: 'Düşmanlar %8 hızlı yürür ve ışıksız karede ölünce toprağa çürüme bırakır.',
    counterText: 'Ölüm çürümesi durur ve her devrilen mutasyonlu düşman +1 mana verir.',
  },
};

export const freshAdapt = () => ({
  kills: { fire: 0, arrow: 0, heavy: 0, magic: 0 },
  active: null,
  since: 0,
  samples: 0,
  killCount: 0,
  doctrines: [],
});

const angleDiff = (a, b) => {
  let d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
};

export const Adapt = {
  /** Aktif karanlık mutasyonu var mı ve karşı-doktrini biliniyor mu? */
  hasDoctrine(id) {
    return !!this.adapt?.doctrines?.includes(id);
  },

  /** Kulenin saldırı türünü sınıflandırır (ateş, ok, ağır, büyü). */
  attackStyleOf(b) {
    if (!b) return 'arrow';
    if (b.type === 'cauldron' || (this.knows('flame') && (b.type === 'archer' || b.type === 'ballista')) || (b.type === 'archer' && b.lv >= 2)) return 'fire';
    if (b.type === 'frost' || b.type === 'spark' || b.type === 'coil') return 'magic';
    if (b.type === 'catapult' || b.type === 'cannon' || b.type === 'howitzer' || b.type === 'mortar') return 'heavy';
    return 'arrow';
  },

  /** Kule vuruşunda mutasyon direnci, çapraz ateş ve kül çatlatma çarpanı. */
  adaptHitScale(b, e) {
    if (!b || !e || e.home) return 1;
    const style = this.attackStyleOf(b);
    e.lastHit = style;
    const ang = Math.atan2(e.y - (b.y + b.h / 2), e.x - (b.x + b.w / 2));
    if (e.hitAng === undefined) e.hitAng = ang;
    else if (angleDiff(e.hitAng, ang) > 0.85) e.flanked = true;

    const mut = this.adapt?.active;
    if (!mut) return 1;
    let k = 1;
    if (mut === 'ash') {
      const wet = this.inMoat(e) && this.byId.get(this.bmap[at(Math.floor(e.x), Math.floor(e.y))])?.wetMoat;
      if (b.type === 'frost' || b._ammoUsed === 'frost' || wet) {
        if (!e.cracked) {
          e.cracked = true;
          k *= ADAPT.ashCrackBonus;
        }
        if (this.hasDoctrine('ash')) k *= 1.25;
      } else if ((style === 'fire' || b._ammoUsed === 'flame') && !e.cracked && !this.hasDoctrine('ash')) {
        k *= ADAPT.ashResist;
      }
    } else if (mut === 'shield') {
      if (b._ammoUsed === 'pierce') {
        e.flanked = true; // delici demir mühimmat Kemik Siperi yarar
      } else if (b.type === 'archer' || b.type === 'ballista') {
        if (e.flanked) k *= this.hasDoctrine('shield') ? ADAPT.crossfireBonus : 1.05;
        else k *= this.hasDoctrine('shield') ? 0.85 : ADAPT.shieldResist;
      } else if (style === 'heavy') {
        e.flanked = true; // ağır silah siperi parçalar
      }
    }
    return k;
  },

  /** Atlı bekçi hücumu Kemik Siperli düşmanın siperini yarar. */
  adaptBreakShield(e) {
    if (e && this.adapt?.active === 'shield') e.flanked = true;
  },

  /** Kök Sürüngen mutasyonunda düşman yürüyüş hızı çarpanı. */
  adaptSpeedScale(e) {
    return !e?.home && this.adapt?.active === 'blightblood' ? ADAPT.blightSpeed : 1;
  },

  /** Sis bulutu içindeki kulenin menzil çarpanı. */
  adaptRangeFx(b) {
    if (!b || !this.smokes?.length) return 1;
    if ((this.hornUntil ?? 0) > this.now) return 1;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const inMist = this.smokes.some((s) => s.until > this.now && Math.hypot(cx - s.x, cy - s.y) <= s.r);
    if (!inMist) return 1;
    return this.hasDoctrine('mist') ? 0.86 : ADAPT.mistRangePen;
  },

  /** Düşman öldüğünde öldürülme verisi, örnek düşüşü ve mutasyon ölüm etkisi. */
  adaptOnKill(e) {
    if (!e || e.home) return;
    const a = (this.adapt ??= freshAdapt());
    const style = e.lastHit ?? 'arrow';
    a.kills[style] = (a.kills[style] ?? 0) + 1;
    const mut = a.active;
    if (!mut) return;
    a.killCount = (a.killCount ?? 0) + 1;
    const elite = ['brute', 'warden', 'herald', 'sapper', 'wing'].includes(e.type);
    if (elite || a.killCount % 5 === 0) a.samples = Math.min(20, (a.samples ?? 0) + 1);
    if (mut === 'mist') {
      (this.smokes ??= []).push({ x: e.x, y: e.y, r: ADAPT.mistRadius, until: this.now + (this.hasDoctrine('mist') ? ADAPT.mistDur * 0.5 : ADAPT.mistDur) });
      if (this.smokes.length > 16) this.smokes.shift();
    } else if (mut === 'blightblood') {
      if (this.hasDoctrine('blightblood')) {
        this.gain('mana', 1);
      } else {
        const tx = Math.floor(e.x), ty = Math.floor(e.y);
        if (inside(tx, ty)) {
          const i = at(tx, ty);
          if (this.terrain[i] === GRASS && !this.lit[i] && !this.corrupt[i]) this.corrupt[i] = 1;
        }
      }
    }
  },

  /** Saniye adımı: sis bulutları o günkü rüzgârla sürüklenir; Yel Rünü ve Hücum Borusu sisi dağıtır. */
  adaptTick(dt) {
    if (!this.smokes?.length) return;
    const wv = this.windVec ?? { dx: 1, dy: 0 };
    const horn = (this.hornUntil ?? 0) > this.now;
    const gales = this.buildings.filter((b) => b.type === 'runestone' && b.built && !this.buildingCorrupted(b) && this.runeOf?.(b) === 'gale');
    for (const s of this.smokes) {
      s.x = Math.max(0.5, Math.min(N - 0.5, s.x + wv.dx * ADAPT.mistDrift * dt));
      s.y = Math.max(0.5, Math.min(N - 0.5, s.y + wv.dy * ADAPT.mistDrift * dt));
      if (horn) s.until -= dt * 2.5;
      else if (gales.some((g) => rectDist(Math.floor(s.x), Math.floor(s.y), g) <= 7)) s.until -= dt * 1.6;
    }
    this.smokes = this.smokes.filter((s) => s.until > this.now);
  },

  /** Sabah: 6. günden sonra her 4 günde bir karanlık köyün en çok kullandığı savunmaya uyum sağlar. */
  adaptDawn() {
    this.smokes = [];
    const a = (this.adapt ??= freshAdapt());
    if (this.day < ADAPT.from) return;
    if (a.since && this.day - a.since < ADAPT.every) return;
    const k = a.kills, total = (k.fire ?? 0) + (k.arrow ?? 0) + (k.heavy ?? 0) + (k.magic ?? 0);
    if (total < ADAPT.minKills) return;
    const scored = [
      ['ash', k.fire ?? 0],
      ['shield', k.arrow ?? 0],
      ['mist', (k.heavy ?? 0) + (k.magic ?? 0)],
      ['blightblood', total * 0.28],
    ].sort((p, q) => q[1] - p[1]);
    let pick = scored[0][0];
    if (pick === a.active && scored[1][1] >= scored[0][1] * 0.55) pick = scored[1][0];
    a.active = pick;
    a.since = this.day;
    a.kills = { fire: 0, arrow: 0, heavy: 0, magic: 0 };
    const m = MUTATIONS[pick];
    this.say(`Karanlık savunmanı öğrendi: düşmanlar artık ${m.name}! ${m.text}`, 'warning', ...this.placeOf());
    this.chronicle(`Karanlık evrildi: ${m.name}.`, 'dark');
  },

  /** Bilge Evi ya da Üniversite'de toplanan Karanlık Örnekleriyle karşı-doktrin geliştirilebilir mi? */
  canStudySample() {
    if (this.over) return no('Oyun bitti');
    if (!this.has('library') && !this.has('university')) return no('Önce Bilge Evi ya da Üniversite kur');
    const a = this.adapt ?? freshAdapt();
    if (!a.active) return no('Henüz karanlık mutasyonu görülmedi');
    if (this.hasDoctrine(a.active)) return no('Bu mutasyonun karşı-doktrini zaten biliniyor');
    if ((a.samples ?? 0) < ADAPT.sampleNeed) return no(`${ADAPT.sampleNeed} Karanlık Örneği gerekli (elde ${a.samples ?? 0})`);
    if (this.res.gold < ADAPT.studyGold) return no(`${ADAPT.studyGold} altın gerekli`);
    return { ok: true, id: a.active };
  },

  /** Karanlık Örneklerini inceleyip aktif mutasyona karşı kalıcı doktrin açar. */
  studySample() {
    const c = this.canStudySample();
    if (!c.ok) return c;
    const a = this.adapt, m = MUTATIONS[c.id];
    a.samples -= ADAPT.sampleNeed;
    this.res.gold -= ADAPT.studyGold;
    a.doctrines.push(c.id);
    this.mood(4);
    this.study?.(6);
    this.chronicle(`Otopsi tamamlandı: ${m.doctrine} geliştirildi.`, 'lore');
    this.say(`Otopsi doktrini açıldı: ${m.doctrine}! ${m.counterText}`, 'good', ...(this.has('university') ? this.placeOf('university') : this.placeOf('library')));
    this.emit({ type: 'rank', ...(this.has('university') ? { x: this.placeOf('university')[0], y: this.placeOf('university')[1] } : { x: this.placeOf('library')[0], y: this.placeOf('library')[1] }) });
    return { ok: true, id: c.id, name: m.doctrine };
  },
};
