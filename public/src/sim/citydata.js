// Şehirleşmenin sayıları: ev sınıfları, mahalle değeri, yerleşim rütbeleri, kararlar, şehir binaları ve Şehir dalının buluşları.
const T1 = 80, T2 = 150, T3 = 280, T4 = 450;
// Ev sınıfı: evin eşyası ve oturanı değişir, bina aynı kalır. room: fazladan yer, tax: vergi katı, work: iş hızı payı, cost: yükselirken harcanan, use: 10 kişinin günlük lüksü
export const CLASSES = [
  { name: 'Köylü evi', room: 0, tax: 1, work: 0 },
  { name: 'Esnaf evi', room: 1, tax: 1.6, work: 0.03, age: 0, cost: { wood: 20, stone: 10 } },
  { name: 'Kentli evi', room: 2, tax: 2.4, work: 0.06, age: 1, cost: { plank: 12, block: 8 }, use: { cloth: 1 } },
  { name: 'Konak', room: 3, tax: 3.6, work: 0.1, age: 2, cost: { plank: 15, block: 15, iron: 4 }, use: { cloth: 1.5, honey: 1.5 } },
  { name: 'Şehir evi', room: 5, tax: 5, work: 0.15, age: 4, cost: { block: 25, iron: 12 }, use: { cloth: 2, honey: 2, gem: 0.3 } },
];
// up: kaç sabah üst üste uygun olunca yükselir, down: kaç sabah eksik kalınca iner, same: aynı türden kaç bina değere sayılır, pipe: şebekenin yol boyu uzunluğu, homes: bir su kulesinin beslediği ev, hand: elektriksiz beslediği
export const CITY = { up: 2, down: 3, same: 2, worth: [0, 2, 5, 9, 13], pipe: 70, homes: 14, hand: 4, fire: 0.16, theft: 0.2, cover: 18, zone: 8, spare: 40, bank: 0.04, bankMost: 25 };
// Mahalle değeri: [değer, etki alanı]. Yaklaştıkça artar. Eksi olanlar gürültü, koku ve duman.
export const WORTH = {
  well: [1, 9], market: [1.5, 14], monument: [1.5, 9], tavern: [1.5, 12], infirmary: [1, 14], school: [1.5, 14], library: [1, 12], shrine: [1, 10], lantern: [0.5, 5], forum: [4, 20], lifetree: [4, 20], sunspire: [3, 18], greatwheel: [2, 16], citadel: [2, 16],
  townhall: [2, 18], park: [3.5, 10], theatre: [2.5, 16], museum: [3, 16], botanical: [2.5, 12], bath: [2, 14], streetlamp: [0.8, 5], firehouse: [1, 16], cleaner: [-1, 5], bank: [1.5, 14], post: [1, 14], barracks: [0.5, 10], observatory: [1.5, 12], lighthouse: [2, 12], harbor: [1.5, 10],
  boiler: [-4, 9], smelter: [-3.5, 9], charcoal: [-3, 8], smokehouse: [-2, 6], mine: [-2, 7], claypit: [-1.5, 6], pen: [-1.5, 6], sawmill: [-1.5, 6], autosaw: [-2, 7], drill: [-2.5, 7], engine: [-2.5, 8], dryer: [-1, 5], graveyard: [-1, 6], reactor: [-4, 10], mason: [-1.5, 6], trap: [-0.5, 3],
};
// Yerleşim rütbesi. homes: [en az sınıf, orada oturan kaç kişi], has: gereken binalar. Rütbe düşmez.
export const RANKS_CITY = [
  { name: 'Oba', text: 'Ateşin çevresinde birkaç çadır.' },
  { name: 'Köy', pop: 12, has: ['library'], text: 'Komşular burayı artık haritaya yazıyor.' },
  { name: 'Kasaba', pop: 26, has: ['townhall', 'market'], homes: [1, 12], text: 'Belediye bir karar daha alabilir. Her sabah bir göçmen fazla gelir.' },
  { name: 'Şehir', pop: 45, has: ['theatre', 'firehouse', 'watertower'], homes: [2, 24], text: 'İki karar hakkı, daha çok göçmen. Kalabalık, yangın ve hırsız da getirir.' },
  { name: 'Büyükşehir', pop: 70, has: ['bank', 'bath', 'school'], homes: [3, 30], text: 'Üç karar hakkı. Komşular seni başkent sayar.' },
];
// Belediye kararları. cost: günlük altın. Altın yetmezse o gün hiçbiri işlemez.
export const LAWS = {
  watch: { name: 'Gece Devriyesi', icon: 'defence', cost: 5, text: 'Yangın ve hırsızlık olasılığı yarıya iner.' },
  clean: { name: 'Temizlik İşleri', icon: 'herb', cost: 5, text: 'Hastalık %30 azalır.' },
  green: { name: 'Yeşil Şehir', icon: 'veg', cost: 4, text: 'Park ve çiçekler mahalleye %50 fazla değer katar.' },
  industry: { name: 'Sanayi Teşviki', icon: 'gear', cost: 0, text: 'Atölyeler %15 hızlanır, dumanları mahalleyi iki kat değersizleştirir.' },
  levy: { name: 'Ağır Vergi', icon: 'gold', cost: 0, text: 'Vergi %35 artar, her sabah moral 3 düşer.' },
  open: { name: 'Açık Kapı', icon: 'pop', cost: 4, text: 'Her sabah bir göçmen fazla gelir, hırsızlık artar.' },
  fete: { name: 'Şehir Şenliği', icon: 'mood', cost: 9, text: 'Her sabah moral 4 artar.' },
  study: { name: 'Bilim Bütçesi', icon: 'lore', cost: 8, text: 'Araştırma %15 hızlanır.' },
  freight: { name: 'Nakliye Fonu', icon: 'haul', cost: 6, text: 'Hatlardaki araçlar %30 hızlı gider.' },
  reserve: { name: 'Yedek Birlik', icon: 'threat', cost: 7, text: 'Bekçiler %15 sert vurur.' },
};
// Belediye yatırımları: biriken altını işe çevirir. Her alışta bedel dear kadar artar. rank: gereken rütbe
export const FUND = { dear: 1.35, scholar: 0.35, fair: 3, guests: 2, joy: 6, stock: { iron: 40, coal: 40, block: 40 }, arms: 1.25, plant: 24 };
export const FUNDS = {
  scholar: { name: 'Burs Fonu', icon: 'lore', cost: 120, rank: 1, text: 'Süren araştırma %35 ilerler.' },
  arms: { name: 'Savunma İhalesi', icon: 'threat', cost: 100, rank: 1, text: 'Bu gece kuleler %25 sert vurur.' },
  bulk: { name: 'Toplu Alım', icon: 'haul', cost: 160, rank: 2, text: '40 demir, 40 kömür ve 40 kesme taş gelir.' },
  plant: { name: 'Ağaçlandırma', icon: 'veg', cost: 90, rank: 2, text: 'Evlerin çevresine 24 ağaç ve çiçek dikilir.' },
  fair: { name: 'Dünya Fuarı', icon: 'mood', cost: 260, rank: 3, text: 'Üç sabah boyunca ikişer göçmen fazla gelir, moral 6 artar.' },
};
// Belediye bütçesi: her hizmet 0-3 düzey. cost: kişi başı günlük altın, düzeyle çarpılır; look: kaç saniyede bir şantiye yoklanır
export const BUDGET = { most: 3, cost: 0.35, look: 12 };
export const SERVICES = {
  learn: { name: 'Eğitim', icon: 'lore', fx: 0.06, text: 'Düzey başına araştırma %6 hızlanır.' },
  health: { name: 'Sağlık', icon: 'herb', fx: -0.15, text: 'Düzey başına hastalık %15 azalır.' },
  clean: { name: 'Temizlik', icon: 'veg', fx: 0, text: 'Sokaklardaki çöp her sabah biraz toplanır.' },
  roads: { name: 'Yol bakımı', icon: 'haul', fx: 0.04, text: 'Düzey başına yolda yürüyenler ve hatlar %4 hızlanır.' },
  order: { name: 'Savunma', icon: 'threat', fx: 0.04, text: 'Düzey başına kuleler ve bekçiler %4 sert vurur.' },
  culture: { name: 'Kültür', icon: 'mood', fx: 1, text: 'Düzey başına her sabah moral 1 artar.' },
};
// Çöp. rank: başladığı rütbe, each: kişi başı günlük, sweep: temizlik bütçesinin düzey başına aldığı, load: Temizlik Ocağının günlük yükü, reach: menzili, worth: değere etkisi, most: en çok, stink: köylünün yakındığı yer, reuse: geri dönüşen pay
export const TRASH = { rank: 2, each: 0.25, sweep: 0.45, load: 24, reach: 18, worth: 0.45, most: 4, risk: 0.05, full: 12, stink: 5, reuse: 0.3 };
export const LAW_FX = { watch: 0.5, clean: 0.7, green: 1.5, industry: 1.15, levy: 1.35, study: 1.15, freight: 1.3, reserve: 1.15, fete: 4, grumble: 3 };
// Belediye binalarının günlük altını
export const CARE = { theatre: 3, museum: 2, firehouse: 2, bath: 1, post: 1, hotel: 1, airport: 5, cleaner: 2 };
// İmar alanları: haritaya boyanır, köy gerisini kendi yapar
export const ZONES = [null,
  { id: 'home', name: 'Konut alanı', color: '#f0b45a', text: 'Yer azalınca köylüler buraya kendileri ev kurar. Alan dolunca evlere kat çıkar, Apartman buluşundan sonra eski evleri yeniler.' },
  { id: 'work', name: 'Sanayi alanı', color: '#8fb4d8', text: 'Buradaki atölyeler %10 hızlı çalışır, mahalleye verdikleri zarar yarıya iner.' },
  { id: 'green', name: 'Yeşil alan', color: '#7fd06a', text: 'Buradaki ağaçlar kesilmez. Her sabah boş karelere ağaç ve çiçek dikilir.' },
  { id: 'keep', name: 'Buraya dokunmayın', color: '#d9d2c0', text: 'Köylüler buraya kendi başlarına hiçbir şey kurmaz. Senin kurduklarına engel olmaz.' },
];
export const ZONE = { home: 1, work: 2, green: 3, keep: 4, pace: 1.1, calm: 0.5, plant: 3 };

export const CITY_BUILDINGS = {
  hotel: { name: 'Otel', w: 2, h: 2, hp: 260, cost: { wood: 70, stone: 40 }, build: 14, tech: 'inns', up: { beds: 1 },
    desc: '5 turist ağırlar, her seviye 5 yatak ekler. Turistler gündüz park, tiyatro, hamam ve eserleri gezip her durakta para bırakır.' },
  airport: { name: 'Havaalanı', w: 5, h: 3, hp: 480, cost: { block: 150, iron: 80, gold: 150 }, build: 34, tech: 'aviation',
    desc: 'Her sabah uçakla 6 turist daha gelir, yatağın varsa. Pazarda satılan mal %10 fazla altın getirir.' },
  avenue: { name: 'Cadde', w: 1, h: 1, hp: 0, cost: { block: 1, coal: 1 }, build: 0, drag: true, tech: 'asphalt',
    desc: 'Asfalt yol. Taş yolun üstüne de çekilir. Köylüler yoldan %25 hızlı gider, otomobiller yalnız burada kullanılır.' },
  cleaner: { name: 'Temizlik Ocağı', w: 2, h: 2, hp: 220, cost: { wood: 45, stone: 30 }, build: 11, tech: 'sanitation',
    desc: 'Kasabada evler çöp çıkarır. Her sabah 18 kare içindeki evlerden toplar, yükseldikçe daha çok taşır. Günde 2 altın harcar.' },
  townhall: { name: 'Belediye', w: 3, h: 3, hp: 420, cost: { wood: 70, stone: 60 }, build: 16, tech: 'council',
    desc: 'Şehirleşmeyi başlatır: evler çevrelerine göre sınıf atlar, köy kasabaya ve şehre dönüşür. Kararlar buradan alınır.' },
  park: { name: 'Park', w: 3, h: 3, hp: 120, cost: { wood: 25, stone: 20 }, build: 8, tech: 'parks',
    desc: 'Havuzlu, ağaçlı bir bahçe. 10 kare içindeki evlerin mahalle değerini çok artırır.' },
  theatre: { name: 'Tiyatro', w: 3, h: 2, hp: 240, cost: { wood: 70, stone: 35 }, build: 16, tech: 'stage',
    desc: 'Her sabah moral verir, çevresine değer katar. Konak sınıfı evler eğlence ister. Günde 3 altın harcar.' },
  firehouse: { name: 'Tulumbacı Ocağı', w: 2, h: 2, hp: 260, cost: { wood: 45, stone: 40 }, build: 12, tech: 'firemen',
    desc: '18 kare içindeki yangını kendiliğinden söndürür, evlerin tutuşmasını önler. Günde 2 altın harcar.' },
  watertower: { name: 'Su Kulesi', w: 2, h: 2, hp: 240, cost: { plank: 25, stone: 45 }, build: 14, tech: 'waterworks', grid: true,
    desc: 'Borular yolların altından gider: yola bitişik 14 eve su verir. Elektriğe bağlı değilse elle doldurulur, 4 eve yeter.' },
  bath: { name: 'Hamam', w: 2, h: 2, hp: 230, cost: { stone: 55, plank: 15 }, build: 13, tech: 'bathhouse',
    desc: '14 kare içindeki evlerde hastalık %30 azalır, her sabah biraz moral verir. Günde 1 altın harcar.' },
  streetlamp: { name: 'Sokak Lambası', w: 1, h: 1, hp: 70, cost: { iron: 2, stone: 4 }, build: 3, tech: 'gaslight', glow: 5,
    desc: 'Havagazıyla yanar: 5 kare çevresini aydınlatır, gece çalışılır, mahalleye değer katar.' },
  bank: { name: 'Banka', w: 2, h: 2, hp: 320, cost: { block: 40, plank: 20, iron: 8 }, build: 16, tech: 'banking',
    desc: 'Eldeki altına her sabah %4 faiz verir, günde en çok 25 altın. Hırsız çekebilir.' },
  post: { name: 'Postane', w: 2, h: 2, hp: 190, cost: { wood: 50, stone: 30 }, build: 11, tech: 'postal',
    desc: 'Komşularla mektuplaşır: her sabah dost köylerle dostluk 1 artar. Yurtlara çekilen hatlardan %15 fazla mal döner. Günde 1 altın harcar.' },
  museum: { name: 'Müze', w: 3, h: 2, hp: 320, cost: { block: 45, plank: 25, iron: 10 }, build: 18, age: 2,
    desc: 'Kalıntı, batık ve kazılardan çıkan kadim yadigârları sergiler. Bilimi ve turizmi büyütür; tamamlanan salonlar kalıcı güç verir. Günde 2 altın harcar.' },
};
export const CITY_TECHS = {
  inns: { name: 'Hancılık', branch: 'city', tier: 3, needs: 'council', cost: { wood: 120, food: 80 }, work: T3, opens: 'hotel', desc: 'Otel açılır. Güzel bir yerleşimi görmeye turistler gelir.' },
  aviation: { name: 'Havacılık', branch: 'mind', tier: 7, needs: 'flight', also: 'motor', cost: { iron: 100, cloth: 40 }, work: 2600, opens: 'airport', desc: 'Havaalanı açılır: uzak ülkelerden uçakla turist gelir.' },
  bicycle: { name: 'Bisiklet', branch: 'land', tier: 5, needs: 'crane', also: 'press', cost: { iron: 20, plank: 30 }, work: 700, desc: 'Esnaf evinde ve daha iyisinde oturanlar yollarda bisiklete biner, %25 hızlı gider.' },
  asphalt: { name: 'Asfalt', branch: 'city', tier: 6, needs: 'paving', also: 'concrete', cost: { block: 80, coal: 80 }, work: 1500, opens: 'avenue', desc: 'Cadde açılır: yoldan %25 hızlıdır, bakan evlerin değerini artırır.' },
  automobile: { name: 'Otomobil', branch: 'land', tier: 7, needs: 'motor', also: 'asphalt', cost: { iron: 90, plank: 40 }, work: 2600, desc: 'Konakta ve daha iyisinde oturanlar caddede otomobil kullanır, iki kata yakın hızlı gider. Her sabah petrol, yoksa kömür harcar.' },
  council: { name: 'Köy Meclisi', branch: 'city', cost: { wood: 50, stone: 30 }, work: T1, opens: 'townhall', desc: 'Belediye açılır. Evler çevrelerine göre sınıf atlamaya, köy de şehre dönüşmeye başlar.' },
  sanitation: { name: 'Temizlik İşçileri', branch: 'city', tier: 3, needs: 'council', cost: { wood: 90, stone: 60 }, work: T3, opens: 'cleaner', desc: 'Temizlik Ocağı açılır: Kasabadan sonra biriken çöpü toplar.' },
  recycling: { name: 'Geri Dönüşüm', branch: 'city', tier: 6, needs: 'sanitation', also: 'sewer', cost: { iron: 40, plank: 60 }, work: 1500, desc: 'Toplanan çöpün üçte biri odun ve demir olarak depoya döner.' },
  flax: { name: 'Keten', branch: 'land', tier: 3, needs: 'cellar', cost: { wood: 70, food: 90 }, work: T3, desc: 'Yün yokken Dokuma Evi fazla tahılın sapından kumaş dokur. Depo payının yarısına dokunmaz.' },
  parks: { name: 'Bahçe Düzeni', branch: 'city', tier: 2, needs: 'council', cost: { wood: 70, stone: 40 }, work: T2, opens: 'park', desc: 'Park açılır. Çiçeklerin mahalleye kattığı değer iki katına çıkar.' },
  zoning: { name: 'İmar Planı', branch: 'city', tier: 2, needs: 'council', cost: { wood: 80, stone: 50 }, work: T2, desc: 'Haritaya konut, sanayi ve yeşil alan boyarsın. Köylüler evleri kendileri kurar.' },
  firemen: { name: 'Tulumbacılar', branch: 'city', tier: 3, needs: 'council', cost: { wood: 90, stone: 70 }, work: T3, opens: 'firehouse', desc: 'Tulumbacı Ocağı açılır, yangın kendiliğinden söner.' },
  stage: { name: 'Sahne Sanatı', branch: 'city', tier: 3, needs: 'parks', cost: { wood: 130, food: 60 }, work: T3, opens: 'theatre', desc: 'Tiyatro açılır. Eğlence bulan evler konağa dönüşebilir.' },
  paving: { name: 'Parke Taşı', branch: 'city', tier: 3, needs: 'zoning', cost: { stone: 160 }, work: T3, fx: { pace: 0.05 }, desc: 'Herkes %5 hızlı yürür. Yola bakan evler daha değerli olur.' },
  waterworks: { name: 'Su Şebekesi', branch: 'city', tier: 3, needs: 'zoning', cost: { plank: 25, stone: 90 }, work: T3, opens: 'watertower', desc: 'Su Kulesi açılır. Borular yolların altından gider, yola bitişik evlere su gelir.' },
  bathhouse: { name: 'Hamam', branch: 'city', tier: 4, needs: 'waterworks', cost: { block: 35, plank: 20 }, work: T4, opens: 'bath', desc: 'Hamam açılır: çevredeki evlerde hastalık azalır, moral artar.' },
  gaslight: { name: 'Havagazı', branch: 'city', tier: 4, needs: 'paving', cost: { iron: 12, coal: 30 }, work: T4, opens: 'streetlamp', desc: 'Sokak Lambası açılır. Sokaklar gece aydınlanır.' },
  banking: { name: 'Bankacılık', branch: 'city', tier: 4, needs: 'council', also: 'numbers', cost: { block: 40, plank: 30 }, work: T4, opens: 'bank', desc: 'Banka açılır, biriken altın faiz getirir.' },
  postal: { name: 'Posta', branch: 'city', tier: 4, needs: 'council', also: 'carts', cost: { wood: 120, stone: 60 }, work: T4, opens: 'post', desc: 'Postane açılır, komşularla dostluk her gün büyür.' },
};
export const CITY_DEEDS = {
  sanitation: ['cure', 5, 'Hastaların hep aynı sokaktan geldiğini görünce', 'daha çok hasta iyileştir'], recycling: ['craft', 700, 'Çöpten çıkan çiviyi doğrulturken', 'atölyeleri çalıştır'], flax: ['food', 1500, 'Tarla kenarındaki mavi çiçeğin sapını soyarken', 'daha çok tahıl topla'],
  inns: ['food', 1800, 'Yolda kalan bir gezgine yatak açarken', 'daha çok tahıl topla'], aviation: ['craft', 1000, 'Balondan kuşların kanadını izlerken', 'atölyeleri çalıştır'],
  bicycle: ['craft', 380, 'Yokuştan yuvarlanan bir tekerleğin peşinden koşarken', 'atölyeleri çalıştır'], asphalt: ['stone', 6500, 'Güneşte eriyip katılaşan zifti görünce', 'daha çok taş taşı'], automobile: ['craft', 950, 'Atsız giden arabayı düşlerken', 'atölyeleri çalıştır'],
  council: ['craft', 14, 'Köy ateşinin başında tartışırken', 'atölyeleri çalıştır'], parks: ['food', 900, 'Çocuklar tarlanın kenarında oynarken', 'daha çok tahıl topla'], zoning: ['wood', 900, 'Evlerin üst üste bindiğini görünce', 'daha çok odun taşı'],
  firemen: ['wood', 1700, 'Kuru dalların nasıl tutuştuğunu izlerken', 'daha çok odun taşı'], stage: ['master', 5, 'Köy odasında bir masal anlatılırken', 'usta yetiştir'], paving: ['stone', 1500, 'Çamura batan ayakkabısını çıkarırken', 'daha çok taş taşı'], waterworks: ['stone', 1900, 'Çeşmeden eve kova taşırken', 'daha çok taş taşı'],
  bathhouse: ['cure', 10, 'Yıkanan hastanın daha çabuk iyileştiğini görünce', 'daha çok hasta iyileştir'], gaslight: ['craft', 180, 'Kömür ocağından yükselen alevi izlerken', 'atölyeleri çalıştır'], banking: ['craft', 240, 'Bir borcu deftere yazarken', 'atölyeleri çalıştır'], postal: ['herd', 12, 'Uzaktan gelen bir ulağı karşılarken', 'ağılda yavru yetiştir'],
};
