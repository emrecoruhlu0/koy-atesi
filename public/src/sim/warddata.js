// Mahalleler, muhtar seçimi ve şehir olaylarının sayıları ve metinleri.
// base: tarafsız mahallenin memnuniyeti, join: ev mahalle merkezine en çok bu kadar uzak, min/max: ev sayısı, near: karakterin baktığı alan, drift: memnuniyetin günlük değişimi, strike/feast: grev ve şenlik eşiği,
// slow: grevde iş hızı, rest: grev gün sayısı, term: muhtarın görev süresi, camp: oyuncunun desteğinin oy payı, prize: söz tutulunca altın, every: olaylar arası gün
export const WARD = { base: 40, join: 9, min: 3, max: 12, near: 9, drift: 14, strike: 30, feast: 78, slow: 0.6, rest: 2, term: 4, camp: 0.22, prize: 40, every: 3, mend: 0.3 };
export const WARD_NAMES = { water: ['Pınarbaşı', 'Kıyıbaşı', 'Söğütlüdere', 'Gölbaşı'], wood: ['Çamlık', 'Meşelik', 'Fındıklı', 'Ihlamur'], trade: ['Çarşıbaşı', 'Hanönü', 'Bedesten', 'Pazaryeri'], craft: ['Demirciler', 'Marangozlar', 'Bakırcılar', 'Dokumacılar'], any: ['Güneşli', 'Yukarı Mahalle', 'Aşağı Mahalle', 'Taşlık', 'Yenidoğan', 'Kavaklı', 'Çınaraltı', 'Bahçelievler', 'Gültepe', 'Ortaköy', 'Kirazlı', 'Yeşilyurt', 'Hisaraltı', 'Beyazıt', 'Karanfil', 'Değirmenönü'] };
// Mahallenin karakteri: çevresinde of içindeki binalardan need tane olunca kazanılır.
export const WARD_KINDS = {
  craft: { name: 'Zanaat', icon: 'gear', need: 3, of: ['sawmill', 'mason', 'smelter', 'weaver', 'charcoal', 'autosaw', 'dryer', 'factory', 'workshop', 'smokehouse', 'bakery'], text: 'Oturanlar atölyede %10 hızlı çalışır.' },
  trade: { name: 'Çarşı', icon: 'gold', need: 2, of: ['market', 'bank', 'post', 'dock', 'storage', 'newsroom', 'stop', 'hotel', 'airport'], text: 'Oturanlardan %25 fazla vergi gelir.' },
  learn: { name: 'İlim', icon: 'lore', need: 2, of: ['library', 'school', 'university', 'observatory', 'newsroom', 'radio'], text: 'Araştırma %5 hızlanır.' },
  green: { name: 'Bahçeli', icon: 'veg', need: 2, of: ['park', 'monument', 'well', 'bath', 'lifetree'], text: 'Her sabah köyün morali 1 artar.' },
  guard: { name: 'Hisar', icon: 'defence', need: 10, of: ['barracks', 'archer', 'ballista', 'catapult', 'cannon', 'frost', 'spark', 'lookout', 'precinct', 'howitzer', 'coil'], text: 'Oturanlar her sabah çevredeki hasarlı binaların %30\'unu onarır.' },
};
// Muhtar adaylarının sözleri. likes: hangi mahalle karakteri daha çok oy verir, trait: hangi huydaki aday bunu savunur, goal: dönem sonuna kadar yapılacak iş (inşa edilen bina türleri ve sayısı)
export const PLATFORMS = {
  builder: { name: 'İmarcı', icon: 'house', likes: ['craft'], trait: ['diligent', 'sunny'], text: 'Kurulan binalar %25 hızlı biter.', goal: { of: ['house', 'apartment', 'skyscraper'], n: 2, text: 'iki ev kurmak' } },
  trade: { name: 'Tüccar', icon: 'gold', likes: ['trade'], trait: ['stingy', 'shrewd'], text: 'Vergi %20 artar.', goal: { of: ['market', 'bank', 'post', 'storage', 'stop', 'dock'], n: 1, text: 'bir ticaret binası kurmak' } },
  mind: { name: 'Aydın', icon: 'lore', likes: ['learn'], trait: ['timid', 'prudent'], text: 'Araştırma %15 hızlanır.', goal: { of: ['library', 'school', 'university', 'observatory', 'theatre', 'newsroom', 'radio'], n: 1, text: 'bir bilgi ya da sanat binası kurmak' } },
  green: { name: 'Yeşilci', icon: 'veg', likes: ['green'], trait: ['merry', 'generous'], text: 'Her evin mahalle değeri 1,5 artar.', goal: { of: ['park', 'bath', 'well', 'monument'], n: 1, text: 'bir park, çeşme, anıt ya da hamam kurmak' } },
  guard: { name: 'Savunmacı', icon: 'defence', likes: ['guard'], trait: ['bold', 'heroic'], text: 'Kuleler %10 sert vurur.', goal: { of: ['archer', 'ballista', 'catapult', 'cannon', 'frost', 'spark', 'lookout', 'barracks', 'light', 'howitzer', 'coil'], n: 2, text: 'iki savunma binası kurmak' } },
  bread: { name: 'Emekçi', icon: 'food', likes: ['craft', 'guard'], trait: ['glutton', 'hearty'], text: 'Herkes %5 hızlı çalışır, mahalleler daha zor küser.', goal: { of: ['farm', 'garden', 'bakery', 'pen', 'infirmary', 'hospital'], n: 1, text: 'bir yemek ya da sağlık binası kurmak' } },
};
// Sokak. bike/car: yoldaki hız katı, bikeClass/carClass: gereken ev sınıfı, jam: aynı yerdeki her otomobilin yavaşlatması, fuel: bir kömürün götürdüğü otomobil, transit: durağa bu kadar yakın oturan otomobile binmez
export const STREET = { bike: 1.25, car: 1.9, bikeClass: 1, carClass: 3, jam: 0.3, fuel: 4, transit: 12, worth: 2, noise: 2, cost: 0.4 };
// Malların cümle içindeki adı (sim iletileri için)
export const GOODS_WORD = { wood: 'odun', stone: 'taş', clay: 'kil', food: 'tahıl', fish: 'balık', veg: 'sebze', fruit: 'meyve', milk: 'süt', egg: 'yumurta', meat: 'et', mana: 'mana', plank: 'tahta', block: 'kesme taş', bread: 'ekmek', stew: 'yahni', smoked: 'tütsülü balık', jerky: 'kurutulmuş et', dried: 'kuru sebze', wool: 'yün', gold: 'altın', ore: 'cevher', coal: 'kömür', salt: 'tuz', gem: 'mücevher', honey: 'bal', herb: 'şifalı ot', iron: 'demir', cloth: 'kumaş', copper: 'bakır', sulfur: 'kükürt', oil: 'petrol', quartz: 'kuvars', steel: 'çelik' };
// Üniversite bölümleri. fx: diplomalı başına köye katkı, most: sayılan kişi, skill: bölüme yatkın olanın zanaatı
export const DEGREES = {
  doctor: { name: 'Hekim', school: 'Tıp', icon: 'herb', skill: 'food', fx: -0.04, most: 8, text: 'Her hekim sabah bir hastayı iyileştirir, hastalık %4 azalır.' },
  engineer: { name: 'Mühendis', school: 'Mühendislik', icon: 'gear', skill: 'stone', fx: 0.02, most: 10, text: 'Üreteçler kişi başına %2 fazla verir. Kendisi atölye ve şantiyede %25 hızlıdır.' },
  teacher: { name: 'Öğretmen', school: 'Eğitim', icon: 'lore', skill: 'lore', fx: 0.02, most: 10, text: 'Araştırma kişi başına %2 hızlanır, okuldaki çocuklar iki kat öğrenir.' },
  economist: { name: 'İktisatçı', school: 'İktisat', icon: 'gold', skill: 'wood', fx: 0.03, most: 8, text: 'Vergi kişi başına %3 artar.' },
  officer: { name: 'Subay', school: 'Harp', icon: 'threat', skill: 'guard', fx: 0.02, most: 10, text: 'Kuleler kişi başına %2 sert vurur.' },
};
export const STUDY = { seats: 2, days: 3, fee: 40, wage: 1, hand: 1.25 };
// Ticaret anlaşması. value: günlük değer, grow: rütbe başına büyüme, gain: komşunun verdiği fazlalık, trust: gereken dostluk, wait: kaç sabah beklenir, pairs: [giden, gelen], rare: sevdiği mala karşılık
export const TREATY = { value: 6, grow: 0.5, gain: 1.15, air: 1.1, trust: 15, wait: 2, quit: 3, broke: 6, rare: ['wool', 'cloth', 'honey', 'herb', 'salt', 'coal', 'copper', 'sulfur', 'oil', 'steel'], pairs: [['stew', 'cloth'], ['stone', 'wool'], ['iron', 'honey'], ['block', 'cloth'], ['iron', 'plank'], ['fish', 'coal'], ['block', 'wood'], ['iron', 'gem'], ['veg', 'plank'], ['smoked', 'salt'], ['clay', 'herb'], ['stone', 'copper'], ['cloth', 'steel'], ['bread', 'sulfur'], ['plank', 'oil']] };
// Turizm. beds: otelin seviye başına yatağı, per: bir turist için gereken çekicilik, variety: her farklı yer türünün payı, fame: başlangıç ünü, swing: iyi ya da kötü günün üne etkisi, stay: memnun olmak için gezilecek yer,
// look: bir yerde durulan süre, gap: turistlerin geliş aralığı, walk: duraksız gelenin yürüdüğü yer, home: akşamdan kaç saniye önce otele dönülür, air: havaalanının getirdiği, purse: bir turistin günlük parası, gifts: alınan hediyelikler, spare: depoda bu paydan çoksa satılır
export const TOUR = { beds: 5, per: 6, variety: 1.5, fame: 40, swing: 12, purse: 16, stay: 5, look: 5, gap: 4, speed: 2.6, walk: 20, home: 22, air: 6, sale: 1.1, spare: 0.1, gifts: { cloth: 5, honey: 5, gem: 14 } };
// Gezilecek yerler: [çekicilik, kişi başı altın]
export const SIGHTSEE = { park: [3, 1], theatre: [4, 4], museum: [6, 5], botanical: [4, 3], bath: [3, 3], monument: [3, 1], tavern: [2, 2], market: [2, 2], observatory: [3, 2], cinema: [5, 5], university: [2, 1], skyscraper: [4, 3], dock: [1, 1], lighthouse: [3, 4], harbor: [2, 3], runestone: [2, 2], radio: [1, 1], sunspire: [8, 4], citadel: [8, 4], forum: [8, 4], lifetree: [8, 4], greatwheel: [8, 4], magetower: [3, 2], greenhouse: [1, 1], balloon: [3, 3] };
export const MAYOR = { builder: 1.25, trade: 1.2, mind: 1.15, green: 1.5, guard: 1.1, bread: 1.05, calm: 8 };
// Şehir olayları. ward: bir mahallede geçer. opts sırası civic.js içindeki TOWN işlerinin sırasıdır.
export const TOWN_EVENTS = {
  refugees: { title: 'Yıkılan bir kasabadan kaçanlar kapıda', text: 'Dört kişi, sırtlarında birer bohça. Yatacak yer ve sıcak yemek istiyorlar.', opts: [{ label: 'İçeri al', note: '4 yeni köylü, evler daralabilir' }, { label: 'Yemek verip yolla', cost: { food: 30 }, note: 'Moral 2 artar' }, { label: 'Geri çevir', note: 'Moral 4 düşer' }] },
  architect: { ward: true, title: 'Gezgin mimar {ward} mahallesine hayran kaldı', text: 'Eski evlerden birini baştan yaratabileceğini söylüyor. Ücreti peşin.', opts: [{ label: 'Tut', cost: { gold: 60 }, note: 'Bir ev hemen sınıf atlar' }, { label: 'Yalnız çizimlerini al', cost: { gold: 20 }, note: 'Köylüler memnun olur' }, { label: 'Teşekkür et', note: 'Yoluna gider' }] },
  investor: { ward: true, title: 'Zengin bir tüccar {ward} mahallesinde depo istiyor', text: 'Arabalar gece gündüz geçecek. Karşılığında iyi para öneriyor.', opts: [{ label: 'İzin ver', note: '90 altın gelir, mahalle değeri kalıcı olarak 1 düşer' }, { label: 'Yalnız gündüz', note: '40 altın gelir, mahalle biraz söylenir' }, { label: 'Reddet', note: 'Mahalle sevinir' }] },
  field: { ward: true, title: '{ward} gençleri top sahası istiyor', text: 'Sokakta oynamaktan camlar kırılıyormuş. Boş arsayı düzeltmek yeter diyorlar.', opts: [{ label: 'Saha yap', cost: { wood: 50, stone: 20 }, note: 'Mahalle değeri kalıcı olarak 1,5 artar' }, { label: 'Kendileri yapsın', cost: { wood: 20 }, note: 'Mahalle değeri 0,5 artar' }, { label: 'Şimdi olmaz', note: 'Mahalle küser' }] },
  fete: { ward: true, title: '{ward} sokak şenliği yapmak istiyor', text: 'Sofraları sokağa kuracaklar, yalnız ambardan pay istiyorlar.', opts: [{ label: 'Sofrayı donat', cost: { food: 50 }, note: 'Mahalle çok sevinir, moral 3 artar' }, { label: 'Küçük olsun', cost: { food: 20 }, note: 'Mahalle sevinir' }, { label: 'İzin verme', note: 'Mahalle küser' }] },
  gift: { ward: true, title: '{ward} mahallesi imece yapıyor', text: 'Halinden memnun komşular bir gün köy için çalışacak. Ne yapsınlar?', opts: [{ label: 'Malzeme toplasınlar', note: '60 odun, 60 taş' }, { label: 'Sokakları süslesinler', note: 'Mahalle değeri kalıcı olarak 1 artar' }, { label: 'Surlara baksınlar', note: 'Bütün kuleler ve duvarlar onarılır' }] },
};
