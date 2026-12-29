// Köy Nişanları & Başarımlar: 15 oynanış dönüm noktası. Tamamen saf simülasyon; kalıcı kayıt main.js içinde tarayıcıya aynalanır. Yöntemler World sınıfına eklenir (world.js sonu).
export const ACHIEVEMENTS = [
  { id: 'first_core', icon: 'light', name: 'İlk Kıvılcım', text: 'Bir Karanlık Çekirdeği söndür.', gold: 20, mood: 4, check: (w) => (w.cores ?? []).some((c) => c.hp <= 0) },
  { id: 'winter_survivor', icon: 'wood', name: 'Kışı Atlattık', text: 'İlk kışı atlatıp 17. güne ulaş.', gold: 25, mood: 5, check: (w) => w.day >= 17 },
  { id: 'focal_master', icon: 'light', name: 'Güneşin Odağı', text: 'Güneş Aynalarıyla bir Yakıcı Odak oluştur.', mana: 15, mood: 4, check: (w) => (w.focalPoints?.length ?? 0) >= 1 },
  { id: 'adapt_hunter', icon: 'defence', name: 'Karanlığı Çözen', text: 'Bir karanlık mutasyonuna karşı kalıcı doktrin geliştir.', gold: 25, mood: 4, check: (w) => (w.adapt?.doctrines?.length ?? 0) >= 1 },
  { id: 'museum_curator', icon: 'lore', name: 'Müze Kurucusu', text: 'Müze kur ve en az 3 kadim yadigâr topla.', gold: 30, mood: 5, check: (w) => w.has('museum') && (w.arch?.found?.length ?? 0) >= 3 },
  { id: 'sky_captain', icon: 'haul', name: 'Gökyüzü Kaptanı', text: 'Gökyüzüne bir hava gemisi kaldır.', gold: 20, mood: 4, check: (w) => (w.airships?.length ?? 0) >= 1 },
  { id: 'shadow_siphon', icon: 'power', name: 'Gölge Mühendisi', text: 'Gölge Sifonu kur ve bir Yasak Tarif etkinleştir.', mana: 20, mood: 3, check: (w) => w.has('siphon') && Object.values(w.alchemy?.active ?? {}).some(Boolean) },
  { id: 'grand_champ', icon: 'mood', name: 'Turnuva Şampiyonu', text: 'Köyde Büyük Turnuva düzenle.', gold: 25, mood: 5, check: (w) => (w.heritage?.tournaments ?? 0) >= 1 },
  { id: 'metropolis_50', icon: 'pop', name: 'Gür Nüfus', text: 'Köy nüfusunu 50 kişiye ulaştır.', gold: 40, mood: 5, check: (w) => w.villagers.length >= 50 },
  { id: 'alchemist_brew', icon: 'herb', name: 'İksir Üstadı', text: 'Simya Mahzeninde en az 2 iksir kaynat veya birini kullan.', mana: 15, mood: 3, check: (w) => Object.values(w.potions?.stock ?? {}).reduce((s, n) => s + n, 0) >= 2 || (w.potions?.valorUntil ?? 0) > 0 || (w.potions?.stoneUntil ?? 0) > 0 || (w.potions?.bloomDay ?? 0) > 0 },
  { id: 'siege_breaker', icon: 'threat', name: 'Kuşatma Kıran', text: 'Kuşatma Atölyesi kur ve Demirli Koçbaşı üret.', gold: 25, mood: 4, check: (w) => w.has('siegeworks') && (w.siegecraft?.rams ?? 0) >= 1 },
  { id: 'mega_wonder', icon: 'lore', name: 'Bilim Harikası', text: 'Araştırma Enstitüsünde bir Büyük Bilim Projesi tamamla.', gold: 50, mood: 8, check: (w) => (w.mega?.built?.length ?? 0) >= 1 },
  { id: 'kin_bond', icon: 'gold', name: 'Kardeş Yurt', text: 'Bir komşu köyle 80+ dostluğa ulaş.', gold: 30, mood: 4, check: (w) => (w.allies ?? []).some((a) => (a.bond ?? 0) >= 80) },
  { id: 'master_archive', icon: 'lore', name: 'Tarih Yazıcısı', text: 'Arşiv Kulesinde en az 3 Arşiv Tomarı biriktir.', gold: 25, mood: 5, check: (w) => (w.archive?.scrolls ?? 0) >= 3 },
  { id: 'golden_age', icon: 'mood', name: 'Altın Çağ', text: 'En az 15 buluş ve 85+ morale ulaş.', gold: 40, mood: 6, check: (w) => w.morale >= 85 && (w.tech?.done?.length ?? 0) >= 15 },
];

export const Achievements = {
  hasHonor(id) {
    return (this.honors ?? []).includes(id);
  },

  /** Tüm nişan koşullarını tarar; yeni açılanlara bir defalık ödül ve kronik kaydı verir. */
  checkHonors() {
    if (this.over) return [];
    this.honors ??= [];
    const earned = [];
    for (const a of ACHIEVEMENTS) {
      if (this.honors.includes(a.id)) continue;
      if (!a.check(this)) continue;
      this.honors.push(a.id);
      if (a.gold) this.res.gold = (this.res.gold ?? 0) + a.gold;
      if (a.mana) this.gain('mana', a.mana);
      if (a.mood) this.mood(a.mood);
      this.chronicle?.(`Nişan kazanıldı: ${a.name}.`, a.icon);
      this.emit({ type: 'treasure', x: this.placeOf()[0], y: this.placeOf()[1] });
      this.say(`Köy Nişanı açıldı: ${a.name}!`, 'good', ...this.placeOf());
      earned.push(a.id);
    }
    return earned;
  },
};
