// Uzak diyarlar: köyün haritasının dışındaki yerler, yol olayları ve ayarlar. Kurallar realm.js içinde.
/** walk: harita birimi başına saniye, work: varınca geçen süre, food: kişi başına günlük tahıl, bag: kişi başına yük, rest: iki gezi arası gün, stay: köyde kalması gereken yetişkin, night: gece yürüyüş payı.
 *  lose: bir gölge baskınında birinin yolunu yitirme olasılığı, seek: kaybolan kaç gün sonra kendisi döner, back: yağmalanan yerin her gün toparlanma payı. */
export const REALM = { w: 100, h: 62, from: 3, adults: 10, min: 2, max: 5, party: 3, stay: 5, walk: 3.6, work: 26, food: 3, bag: 16, rest: 1, late: 130, night: 0.5, minHp: 0.6, weak: 0.4, lose: 0.3, seek: 3, back: 0.12, pieces: 3, gather: 26, tale: 2, flame: 1.04, camp: { cost: { wood: 30, stone: 15 }, time: 22, max: 4, pace: 1.3, dark: 0.07 }, log: 60, horse: 1.3, seen: 0.02 };

/** ring: köye uzaklık halkası (1 yakın, 3 uzak). load: ilk gelişte bulunanlar, camp: konaktan her sabah gelen. names: tohuma göre biri seçilir. hint: gidilmeden önce duyulan söylenti, text: varınca yazılan. */
export const SPOTS = {
  grove: { ring: 1, names: ['Devler Korusu', 'Fısıltılı Orman'], hint: 'Gökyüzünü örten ağaçlardan söz ediliyor.', text: 'Beş kişinin kucaklayamadığı ağaçlar, kovuklarında bal.', load: { wood: 34, honey: 8 }, camp: { wood: 9, honey: 1 } },
  lake: { ring: 1, names: ['Ayna Gölü', 'Sessiz Göl'], hint: 'Oradan gelen kuşların gagası hep balıklı.', text: 'Rüzgârın uğramadığı bir göl. Balıklar elle tutuluyor.', load: { fish: 26, mana: 8 }, camp: { fish: 8 } },
  hamlet: { ring: 1, names: ['Issız Köy', 'Külköy'], hint: 'Geceleri uzakta tek bir ışık yanıyor.', text: 'Terk edilmiş evler, yarım kalmış bir sofra. Birileri hâlâ burada.', load: { plank: 18, cloth: 5 }, camp: { plank: 4 } },
  meadow: { ring: 1, names: ['Yılkı Ovası', 'Rüzgârlı Ova'], hint: 'Sabahları o yandan nal sesi geliyor.', text: 'Göz alabildiğine otlak ve sahipsiz at sürüleri.', load: { food: 32, wool: 6 }, camp: { food: 9 } },
  marsh: { ring: 2, names: ['Zümrüt Bataklığı', 'Kurbağa Sazlığı'], hint: 'Şifacılar orada her derde bir ot bulunduğunu söyler.', text: 'Yeşil buharların arasında nadir otlar ve tuz kabukları.', load: { herb: 18, salt: 12 }, camp: { herb: 3, salt: 2 } },
  ruins: { ring: 2, names: ['Eski Harabe Vadisi', 'Yıkık Saraylar'], hint: 'Taşların üstünde kimsenin okuyamadığı yazılar varmış.', text: 'Yarısı toprağa gömülü bir şehir. Her taşın altında bir hikâye.', load: { stone: 34, iron: 9 }, camp: { stone: 8 } },
  oldmine: { ring: 2, names: ['Kör Maden', 'Unutulan Ocak'], hint: 'Yaşlılar orada bir zamanlar yüz kazmanın çalıştığını anlatır.', text: 'Ağzı çökmüş bir maden. Vagonlar hâlâ dolu.', load: { ore: 20, coal: 14 }, camp: { ore: 3, coal: 3 } },
  market: { ring: 2, names: ['Yol Ağzı Pazarı', 'Kırk Çadır'], hint: 'Kervanlar birbirine orada rastlarmış.', text: 'Dört yoldan gelen tüccarların çadırları yan yana.', load: { gold: 30, cloth: 6 }, camp: { gold: 7 } },
  oasis: { ring: 2, names: ['Sıcak Vadi', 'Kışsız Vadi'], hint: 'Oraya hiç kar yağmadığını söylüyorlar.', text: 'Yerden sıcak su kaynıyor, dallar her mevsim meyveli.', load: { fruit: 24, veg: 16 }, camp: { fruit: 6, veg: 4 } },
  pass: { ring: 2, names: ['Kartal Geçidi', 'Rüzgâr Kapısı'], hint: 'Oradan bakan dünyanın ucunu görürmüş.', text: 'İki zirvenin arasında dar bir geçit. Bütün diyar ayaklarının altında.', load: { stone: 20, herb: 6 }, camp: { stone: 6 } },
  peak: { ring: 3, names: ['Buzul Zirvesi', 'Ak Doruk'], hint: 'Zirvesindeki ışıltı karı değil, başka bir şeyi andırıyor.', text: 'Buzun içinde donmuş mücevherler parlıyor.', load: { gem: 4, ore: 14 }, camp: { ore: 3, gem: 0.25 } },
  cave: { ring: 3, names: ['Kristal Mağara', 'Yankılı Mağara'], hint: 'İçine seslenene başka bir ses cevap verirmiş.', text: 'Duvarları kendiliğinden ışıyan bir mağara.', load: { gem: 3, mana: 26 }, camp: { mana: 6 } },
  shrine: { ring: 3, names: ['Unutulmuş Tapınak', 'Yedi Sütun'], hint: 'Kimse orayı kimin yaptığını bilmiyor.', text: 'Çatısız bir tapınak. Ortasındaki taş hâlâ sıcak.', load: { mana: 30, block: 10 }, camp: { mana: 6 } },
  tower: { ring: 3, names: ['Kara Gözcü Kulesi', 'Kör Kule'], hint: 'Karanlığın gözü orada, diyorlar.', text: 'Gölgelerin köyü gözlediği kule. Camları içeriden kapkara.', load: { iron: 16, gold: 24 }, camp: { gold: 6 } },
  bones: { ring: 3, names: ['Ejder Kemikliği', 'Dev Kaburgalar'], hint: 'Çocuklar orada bir ejderhanın uyuduğuna inanıyor.', text: 'Ev boyunda kaburgalar. Ne olduğunu kimse bilmiyor.', load: { block: 18, coal: 10 }, camp: { block: 4 } },
  shore: { ring: 3, names: ['Yankı Kıyısı', 'Son Kumsal'], hint: 'Oradan gelen rüzgâr tuz kokuyor.', text: 'Haritanın bittiği yerde başlayan bir deniz.', load: { salt: 20, fish: 18 }, camp: { salt: 4, fish: 4 } },
  nest: { ring: 3, names: ['Turna Yaylası', 'Göçmen Kuşlar Yaylası'], hint: 'Bütün göçmen kuşlar o yöne uçuyor.', text: 'Binlerce turna aynı anda havalandı, gökyüzü karardı.', load: { egg: 24, herb: 10 }, camp: { egg: 7 } },
  flame: { ring: 4, names: ['İlk Ateş'], hint: 'Bütün ateşler bir ateşten yakıldı. Parçalar onun yerini gösteriyor.', text: 'Hiç sönmemiş bir ateş. Köyün ateşi de bir zamanlar buradan alınmış.', load: { mana: 50, gem: 5 }, camp: { mana: 8 } },
};

/** Yol olayları. need: işi çözen meslek. ok / bad: metin ve etkisi. hurt: yaralanan kişinin can kaybı, food ve load: pay, time: saniye. {v} olayın kişisidir. */
export const ROAD = {
  wolves: { need: 'guard', ok: { t: 'Kurt sürüsü etraflarını sardı, {v} meşaleyle hepsini kaçırdı.' }, bad: { t: 'Kurtlar gece kampa girdi. {v} yaralandı.', hurt: 0.25 } },
  flood: { need: 'build', ok: { t: 'Taşkın dereye {v} kütükten köprü kurdu, herkes kuru geçti.' }, bad: { t: 'Azgın dereyi geçerken yükün bir kısmı suya gitti.', food: -0.25, load: -0.2 } },
  mist: { need: 'lore', ok: { t: 'Sis çöktü ama {v} yıldızlara bakıp kestirme yolu buldu.', time: 30 }, bad: { t: 'Siste yarım gün aynı tepenin çevresinde döndüler.', time: -35 } },
  fever: { need: 'heal', ok: { t: 'Yolda ateşlenen biri vardı, {v} bir ot kaynattı, sabaha geçti.' }, bad: { t: '{v} kötü sudan hastalandı, yürümekte zorlanıyor.', hurt: 0.18, time: -12 } },
  game: { need: 'hunter', ok: { t: '{v} akşama geyik vurdu, erzak torbaları yeniden doldu.', food: 0.5 }, bad: { t: 'Bütün gün av kovaladılar, elleri boş döndüler.', time: -15 } },
  signs: { need: 'lore', ok: { t: '{v} bir kaya yazısını çözdü: ileride ne olduğunu artık biliyorlar.', look: 1 }, bad: { t: 'Kayadaki yazıya uzun uzun baktılar, kimse okuyamadı.' } },
  shades: { need: 'guard', ok: { t: 'Gölgeler pusu kurdu, {v} en öne geçip dağıttı.', mana: 8 }, bad: { t: 'Gölgeler karanlıktan saldırdı. {v} yaralandı, herkes bir yana kaçtı.', hurt: 0.3, split: 1 } },
  berries: { need: 'gardener', ok: { t: '{v} yenecek yemişleri tanıdı, torbalar doldu.', food: 0.35 }, bad: { t: 'Yedikleri yemişler {v} için ağır geldi.', hurt: 0.1 } },
  song: { ok: { t: 'Kamp ateşinde {v} bir türkü tutturdu, hepsi katıldı.', bond: 1 } },
  cairn: { need: 'stone', ok: { t: '{v} yol kenarına taşlardan işaret dikti, arkadan gelen yolunu şaşırmayacak.', mark: 1 }, bad: { t: 'Taş yığını bir fırtınada dağıldı, emek boşa gitti.' } },
};

/** Gezilebilen yerler. light: meşalenin adımı, sight: gördüğü uzaklık, hear: gölgenin uyandığı uzaklık, wait: oyuncuyu bekleme, idle: oyuncu susunca yönetimin geri geçmesi (saniye), auto: heyetin başındaki kişi saniyede kaç adım atar. bite, trap: can payı, flee: bu cana inen olursa kaçarlar. acts: hareketin meşale bedeli. */
export const DELVE = { w: 29, h: 17, light: 80, sight: 4, hear: 5, wait: 25, idle: 150, auto: 3, bite: 0.14, trap: 0.17, flee: 0.3, acts: { torch: 10, rest: 14, search: 5 } };
/** ring: zorluk, dark: fazladan gölge, chest: sandıktan çıkabilecekler, prize: en dipteki. floor, wall, glow: çizim renkleri. */
export const SITES = {
  hamlet: { ring: 1, enter: 'Evlerin altında birbirine bağlı bodrumlar var.', found: 'En dipteki kilerde biri saklanıyordu. Elini tutup gün ışığına çıkardılar.', chest: [['cloth', 3], ['gold', 9], ['plank', 8]], prize: { gold: 12, cloth: 3 }, floor: '#6d5a48', wall: '#3c2f29', glow: '#ffbe6a' },
  ruins: { ring: 2, enter: 'Kırık bir kapı, aşağı inen basamaklar.', found: 'Taş bir odanın ortasında, tozun altında bir yadigâr duruyordu.', chest: [['gold', 12], ['iron', 6], ['block', 8]], prize: { gold: 18, block: 8 }, floor: '#7d7564', wall: '#454038', glow: '#ffd08a' },
  oldmine: { ring: 2, enter: 'Kararmış direkler, derine giden paslı raylar.', found: 'Madencilerin sakladığı damar: kimsenin dokunmadığı cevher ve mücevher.', chest: [['coal', 10], ['iron', 7], ['ore', 12]], prize: { iron: 10, gem: 2 }, floor: '#5f5347', wall: '#2f2823', glow: '#ffb35c' },
  cave: { ring: 3, enter: 'Girişte ılık bir esinti, içeride hafif bir ışıltı.', found: 'En dipte dağ kadar eski kristaller kendi kendine ışıyordu.', chest: [['gem', 1], ['mana', 12], ['herb', 6]], prize: { gem: 4, mana: 20 }, floor: '#57506a', wall: '#2b2638', glow: '#c9b8ff' },
  shrine: { ring: 3, enter: 'Sütunların altında, yerin içine inen dar bir merdiven.', found: 'Duvarları baştan başa yazılı bir oda. Kadim bir bilgiyi yanlarına aldılar.', chest: [['mana', 12], ['gold', 14], ['block', 9]], prize: { mana: 24 }, floor: '#8a8272', wall: '#4a4540', glow: '#bfe6ff' },
  tower: { ring: 3, dark: 1, enter: 'Kapı aralık. İçeride basamaklar yukarı değil, aşağı iniyor.', found: 'Köyü gözleyen kara camı parçaladılar. Karanlık biraz geri çekildi.', chest: [['iron', 8], ['gold', 16], ['mana', 10]], prize: { iron: 12, gold: 20 }, floor: '#4d4658', wall: '#221d2b', glow: '#ff9a7a' },
  bones: { ring: 3, enter: 'Kaburgaların arasından toprağın altına bir yarık açılıyor.', found: 'Dev kafatasının içinde birinin yıllar önce bıraktığı bir sunak.', chest: [['block', 9], ['coal', 12], ['gem', 1]], prize: { gem: 3, block: 12 }, floor: '#77694f', wall: '#3b3226', glow: '#ffe0a0' },
};
