// Gölge Simyası, Yasak Tarifler ve Çekirdek Sömürüsü (siphon): karanlıktan bedava enerji ve yasak güç çeker, karma/huzursuzluk ve ağır gecelerle bedel ödetir. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const ALCHEMY = {
  siphonReach: 9,
  siphonPerLv: 2,
  corePower: 22,
  cystPower: 12,
  coreMana: 8,
  cystMana: 4,
  unlockCost: 2,       // bir yasak tarifi açmak için Gölge Özü
  steelDmg: 1.3,       // Gölge Çeliği +%30 hasar
  elixirPace: 1.22,    // Gece Nöbeti İksiri +%22 iş hızı
  pactGold: 18,
  pactMana: 6,
  aggroPerCore: 0.15,  // sömürülen çekirdek başına +%15 gece saldırısı
  cleanseMana: 20,
};

export const FORBIDDEN = {
  shadowsteel: {
    name: 'Gölge Çeliği',
    text: 'Kuleler ve bekçiler +%30 delici vurur; ama ışıksız ölen düşmanlar toprağa çürüme bulaştırır ve karma düşer.',
  },
  nightelixir: {
    name: 'Gece Nöbeti İksiri',
    text: 'Köylüler %22 hızlı çalışır ve gece yorgunluğu tutmaz; ancak huzursuzluk birikir ve büyü taşkını artar.',
  },
  ashpact: {
    name: 'Kül Vergisi',
    text: 'Her sabah +18 altın ve +6 mana getirir; ancak dost komşular karanlık işlerinden soğur (-2 dostluk/gün).',
  },
};

export const freshAlchemy = () => ({ essence: 0, unlocked: [], active: {}, dread: 0, lordSpoke: 0 });

export const Alchemy = {
  siphonReach(b) {
    return ALCHEMY.siphonReach + ((b?.lv ?? 1) - 1) * ALCHEMY.siphonPerLv;
  },

  /** Sifonun yakındaki canlı çekirdek, çıban ve olgun karanlıktan çektiği şebeke enerjisi. */
  siphonPower(b) {
    if (!b || b.type !== 'siphon' || !b.built || b.off) return 0;
    const R = this.siphonReach(b), cx = b.x + 1, cy = b.y + 1;
    let pw = 0;
    for (const c of this.cores ?? []) if (c.hp > 0 && Math.hypot(c.x - cx, c.y - cy) <= R) pw += ALCHEMY.corePower;
    for (const q of this.cysts ?? []) if (q.hp > 0 && Math.hypot(q.x - cx, q.y - cy) <= R) pw += ALCHEMY.cystPower;
    let taintCount = 0;
    this.eachTile(cx, cy, Math.min(6, R), (i) => { if (this.corrupt[i]) taintCount += this.taint?.[i] ? 2 : 1; });
    pw += Math.min(10, taintCount * 0.5);
    return Math.min(26 + ((b.lv ?? 1) - 1) * 4, pw);
  },

  /** Kaç canlı karanlık çekirdek şu an bir Gölge Sifonuyla sömürülüyor? */
  siphonedCores() {
    const siphons = this.buildings.filter((b) => b.type === 'siphon' && b.built && !b.off);
    if (!siphons.length) return 0;
    return (this.cores ?? []).filter((c) => c.hp > 0 && siphons.some((s) => Math.hypot(c.x - (s.x + 1), c.y - (s.y + 1)) <= this.siphonReach(s))).length;
  },

  /** Sömürülen çekirdekler öfkelenir: gece saldırı bütçesi çekirdek başına +%15 büyür. */
  siphonAggro() {
    return 1 + this.siphonedCores() * ALCHEMY.aggroPerCore;
  },

  /** Gölge Özü ekler (sifon, gölge damarı, çıban/ordugâh yıkımı). */
  gainEssence(n = 1) {
    const a = (this.alchemy ??= freshAlchemy());
    a.essence = Math.min(99, (a.essence ?? 0) + n);
  },

  /** Yasak tarif açık ve etkin mi? */
  hasForbidden(id) {
    return !!this.alchemy?.active?.[id];
  },

  /** Bir yasak tarifi Gölge Özü ile açar ya da açılmışsa etkinleştirip kapatır. */
  canToggleForbidden(id) {
    if (this.over) return no('Oyun bitti');
    if (!FORBIDDEN[id]) return no('Bilinmeyen tarif');
    const a = (this.alchemy ??= freshAlchemy());
    if (a.unlocked.includes(id)) return { ok: true, unlocked: true, on: !!a.active[id] };
    if ((a.essence ?? 0) < ALCHEMY.unlockCost) return no(`${ALCHEMY.unlockCost} Gölge Özü gerekli (elde ${a.essence ?? 0})`);
    return { ok: true, unlocked: false, on: false };
  },

  toggleForbidden(id) {
    const c = this.canToggleForbidden(id);
    if (!c.ok) return c;
    const a = (this.alchemy ??= freshAlchemy()), f = FORBIDDEN[id];
    if (!c.unlocked) {
      a.essence -= ALCHEMY.unlockCost;
      a.unlocked.push(id);
      a.active[id] = true;
      this.karma = (this.karma ?? 0) - 6;
      this.chronicle(`Yasak tarif açıldı: ${f.name}.`, 'dark');
      this.say(`Yasak tarif yürürlüğe girdi: ${f.name}! ${f.text}`, 'warning', ...this.placeOf());
    } else {
      a.active[id] = !a.active[id];
      this.say(`${f.name} ${a.active[id] ? 'etkinleştirildi' : 'kapatıldı'}.`, 'info', ...this.placeOf());
    }
    return { ok: true, on: !!a.active[id] };
  },

  /** Gölge Çeliği hasar çarpanı. */
  alchemyWarFx() {
    return this.hasForbidden('shadowsteel') ? ALCHEMY.steelDmg : 1;
  },

  /** Gece Nöbeti İksiri iş hızı çarpanı. */
  alchemyWorkFx() {
    return this.hasForbidden('nightelixir') ? ALCHEMY.elixirPace : 1;
  },

  /** Gölge Çeliği açıkken ışıksız ölen düşman küçük çürüme bırakabilir. */
  alchemyOnKill(e) {
    if (!e || e.home || !this.hasForbidden('shadowsteel')) return;
    const tx = Math.floor(e.x), ty = Math.floor(e.y);
    if (!inside(tx, ty)) return;
    const i = at(tx, ty);
    if (this.terrain[i] === GRASS && !this.lit[i] && !this.corrupt[i] && dice(this.seed, this.day * 71 + e.id, 1081) < 0.25) {
      this.corrupt[i] = 1;
    }
  },

  /** Tapınak ya da Hayat Ağacı üzerinden biriken huzursuzluğu arındırır ve karmayı düzeltir. */
  canCleanseDread() {
    if (this.over) return no('Oyun bitti');
    if (!this.has('shrine') && !this.wonderOf?.('lifetree')) return no('Tapınak ya da Hayat Ağacı gerekli');
    const a = this.alchemy ?? freshAlchemy();
    if (!(a.dread > 0) && (this.karma ?? 0) >= 0) return no('Köyde arındırılacak karanlık yükü yok');
    if (this.res.mana < ALCHEMY.cleanseMana) return no(`${ALCHEMY.cleanseMana} mana gerekli`);
    return { ok: true };
  },

  cleanseDread() {
    const c = this.canCleanseDread();
    if (!c.ok) return c;
    this.res.mana -= ALCHEMY.cleanseMana;
    const a = (this.alchemy ??= freshAlchemy());
    a.dread = 0;
    this.karma = Math.min(20, (this.karma ?? 0) + 10);
    this.mood(4);
    this.say('Arınma ayini yapıldı: gölge huzursuzluğu silindi ve köyün vicdanı rahatladı.', 'good', ...this.placeOf('shrine'));
    return { ok: true };
  },

  /** Sabah: aktif sifonlar mana + Gölge Özü verir, yasak tariflerin bedeli işler, Efendi konuşabilir. */
  alchemyDawn() {
    const a = (this.alchemy ??= freshAlchemy());
    const siphons = this.buildings.filter((b) => b.type === 'siphon' && b.built && !b.off);
    for (const s of siphons) {
      const pw = this.siphonPower(s);
      if (pw <= 0) continue;
      const cx = s.x + 1, cy = s.y + 1, R = this.siphonReach(s);
      const hasCore = (this.cores ?? []).some((c) => c.hp > 0 && Math.hypot(c.x - cx, c.y - cy) <= R);
      const hasCyst = (this.cysts ?? []).some((q) => q.hp > 0 && Math.hypot(q.x - cx, q.y - cy) <= R);
      const mana = (hasCore ? ALCHEMY.coreMana : 0) + (hasCyst ? ALCHEMY.cystMana : 0) + (pw >= 4 ? 2 : 0);
      this.gain('mana', mana);
      this.gainEssence(1);
      this.karma = (this.karma ?? 0) - (hasCore ? 3 : 1);
    }
    if (this.hasForbidden('shadowsteel')) {
      this.karma = (this.karma ?? 0) - 2;
    }
    if (this.hasForbidden('nightelixir')) {
      for (const v of this.villagers) { v.tired = false; v.strain = 0; }
      a.dread = Math.min(40, (a.dread ?? 0) + 4);
      this.mood(-2);
      this.strain = (this.strain ?? 0) + 1;
    }
    if (this.hasForbidden('ashpact')) {
      this.gain('gold', ALCHEMY.pactGold);
      this.gain('mana', ALCHEMY.pactMana);
      this.karma = (this.karma ?? 0) - 2;
      for (const al of this.allies ?? []) if (al.bond > 0) al.bond = Math.max(0, al.bond - 2);
    }
    if ((this.karma ?? 0) <= -15 && !a.lordSpoke) {
      a.lordSpoke = this.day;
      this.say('Karanlığın Efendisi gülümsüyor: "Işıkla başladın, gölgeyi sömürerek büyüdün... Artık benden farkın kalmadı."', 'warning', ...this.placeOf());
      this.chronicle('Karanlığın Efendisi köyün yasak gölge sanatlarını kutsadı.', 'dark');
    }
  },
};
