// Sanayi ve Modern Çağ: yeni çağların hedefleri, yolları, buluşları, binaları ve sayıları.
export const MODERN = {
  farm: 0.35, plant: 24, cure: 3, ward: 24, wardRisk: 0.6, study: 0.3, class: 4, lesson: 14, // ward: hastanenin koruduğu uzaklık, class/lesson: üniversitede her sabah ders alan kişi ve kazandığı ustalık
  cold: 0.25, news: 1, radio: 2, film: 3, lit: 0.5, // cold: soğuk hava deposunda bozulma payı, lit: kadranın çalışması için en az güç
  craft: 1.25, speed: 1.3, power: 1.25, worth: 1.3, home: 1, mind: 1.5, // yolların etkileri
};
// Zaferden sonrası. rest: yarıklar arasındaki rahat gün, far: yarığın köye en çok uzaklığı, gap: binalara en az uzaklık, grow: her yarığın can artışı, pace: gün başına zorluk artışı, gold/more: ödül
export const AFTER = { rest: 4, far: 60, gap: 9, grow: 0.2, pace: 0.4, gold: 40, more: 15 };
export const MODERN_AGES = [
  { id: 'industry', name: 'Sanayi Çağı', text: 'Bacalar tütüyor, kazanlar durmuyor, köy şehre dönüşüyor.', gift: { plank: 80, block: 80, iron: 30, coal: 40, copper: 30 }, enough: 5, goals: [
    { kind: 'tech', need: 45, text: 'Buluş', go: 'tech' }, { kind: 'pop', need: 70, text: 'Köylü', go: 'house' }, { kind: 'rank', need: 3, text: 'Yerleşim rütbesi: Şehir', go: 'city' }, { kind: 'power', need: 60, text: 'Kurulu enerji', go: 'powerplant' },
    { kind: 'has', of: 'factory', need: 2, text: 'Fabrika', go: 'factory' }, { kind: 'has', of: 'university|hospital', need: 2, text: 'Üniversite ve Hastane', go: 'university' }, { kind: 'line', need: 3, text: 'Ulaşım hattı', go: 'stop' }, { kind: 'has', of: 'steelworks', need: 1, text: 'Çelikhane', go: 'steelworks' }] },
  { id: 'modern', name: 'Modern Çağ', text: 'Yerin altında trenler, göğe uzanan evler, hiç sönmeyen ışıklar.', gift: { plank: 120, block: 120, iron: 60, steel: 40, mana: 120 } },
];
/** Aydınlanma Çağından Sanayi Çağına geçişin hedefleri. */
export const DAWN_GOALS = { enough: 5, goals: [
  { kind: 'tech', need: 24, text: 'Buluş', go: 'tech' }, { kind: 'pop', need: 46, text: 'Köylü', go: 'house' }, { kind: 'rank', need: 2, text: 'Yerleşim rütbesi: Kasaba', go: 'city' }, { kind: 'power', need: 25, text: 'Kurulu enerji', go: 'windmill' },
  { kind: 'level', need: 14, text: 'Bina yükseltmesi', go: 'level' }, { kind: 'has', of: 'smelter', need: 1, text: 'Dökümhane', go: 'smelter' }, { kind: 'core', need: 2, text: 'Sönen çekirdek', go: 'light' }, { kind: 'has', of: 'openpit|shaft', need: 1, text: 'Açık Ocak ya da Kuyu Ocağı', go: 'openpit' }] };
export const MODERN_PATHS = {
  factory: { age: 4, name: 'Seri Üretim', icon: 'gear', fx: MODERN.craft, text: 'Atölyelerde çalışanlar %25 hızlanır.' },
  rail: { age: 4, name: 'Demir Yol', icon: 'haul', fx: MODERN.speed, text: 'Bütün hatlarda araçlar %30 hızlı gider.' },
  current: { age: 4, name: 'Akım', icon: 'power', fx: MODERN.power, text: 'Bütün üreteçler %25 fazla enerji verir.' },
  garden: { age: 5, name: 'Yeşil Kent', icon: 'veg', fx: MODERN.worth, text: 'Güzel yapıların mahalleye kattığı değer %30 artar.' },
  metropolis: { age: 5, name: 'Metropol', icon: 'pop', fx: MODERN.home, text: 'Her ev 1 kişi fazla alır, apartman ve gökdelen 3 kişi.' },
  science: { age: 5, name: 'Bilim', icon: 'lore', fx: MODERN.mind, text: 'Araştırma %50 hızlanır.' },
};
export const MODERN_BUILDINGS = {
  powerplant: { name: 'Santral', w: 3, h: 3, hp: 480, cost: { block: 70, iron: 30, plank: 30 }, build: 24, tech: 'dynamo', grid: true,
    desc: 'Çok büyük kazan: 45 enerji verir, kömür bitince odun yakar. Rafineri buluşundan sonra önce petrol yakar. Dumanı yakındaki evleri rahatsız eder.' },
  factory: { name: 'Fabrika', w: 3, h: 2, hp: 380, cost: { block: 50, iron: 25, plank: 40 }, build: 22, tech: 'assemblyline', grid: true,
    desc: 'Köylüsüz üretir. Ne yapacağını panelinden seçersin, seçmezsen köyde en az olanı yapar.' },
  university: { name: 'Üniversite', w: 3, h: 3, hp: 380, cost: { block: 60, plank: 60, gold: 80 }, build: 22, tech: 'academy',
    desc: 'Araştırma %30 hızlanır. Her sabah en acemi 4 köylü mesleğinde ders alır.' },
  hospital: { name: 'Hastane', w: 3, h: 2, hp: 340, cost: { block: 50, plank: 35, herb: 15, gold: 80 }, build: 20, tech: 'clinic',
    desc: '24 kare içindeki evlerde hastalık %40 azalır. Her sabah 3 hastayı ayağa kaldırır.' },
  apartment: { name: 'Apartman', w: 3, h: 3, hp: 460, cost: { block: 60, iron: 20, gold: 60 }, build: 20, housing: 14, home: 2, tech: 'apartment',
    desc: '14 kişilik yer açar, oturanlar baştan Kentli sayılır. Çevresi iyiyse konağa dönüşür.' },
  precinct: { name: 'Karakol', w: 2, h: 2, hp: 360, cost: { block: 35, iron: 10, gold: 40 }, build: 14, tech: 'constable',
    desc: 'Hırsızlık %65 azalır, her sabah moral 1 artar.' },
  newsroom: { name: 'Gazete', w: 2, h: 2, hp: 220, cost: { plank: 40, iron: 8, gold: 40 }, build: 14, tech: 'gazette',
    desc: 'Her sabah köyün manşetini yazar. İyi haber morali daha çok artırır.' },
  solar: { name: 'Güneş Tarlası', w: 3, h: 2, hp: 160, cost: { iron: 25, block: 15, gem: 1 }, build: 14, tech: 'photon', grid: true,
    desc: 'Yakıtsız 16 enerji verir. Gece ve alacakaranlıkta durur, kışın yarıya iner.' },
  sunlamp: { name: 'Yapay Güneş', w: 2, h: 2, hp: 320, cost: { block: 40, iron: 20, mana: 60 }, build: 20, tech: 'daystar', grid: true,
    desc: 'Mana istemeden 14 kare çevresini arındırır ve gündüz gibi aydınlatır.' },
  howitzer: { name: 'Obüs', w: 2, h: 2, hp: 480, cost: { block: 50, iron: 30 }, build: 22, tech: 'artillery', range: 16, damage: 150, splash: 2.4, cooldown: 7, up: { damage: 0.5, range: 0.5 },
    desc: 'Haritanın en uzun menzilli kulesi. Kalabalığı daha köye gelmeden dağıtır.' },
  coldstore: { name: 'Soğuk Hava Deposu', w: 2, h: 2, hp: 260, cost: { block: 30, iron: 15 }, build: 14, tech: 'coldchain', grid: true, depot: true, cap: 80,
    desc: 'Depo sınırını 80 artırır. Elektriği varken yemek dörtte bir hızla bozulur.' },
  cinema: { name: 'Sinema', w: 3, h: 2, hp: 280, cost: { block: 40, iron: 12, cloth: 6, gold: 90 }, build: 18, tech: 'film', grid: true,
    desc: 'Elektriği varken her sabah moral 3 artar, çevresine değer katar.' },
  radio: { name: 'Radyo Kulesi', w: 2, h: 2, hp: 260, cost: { block: 25, iron: 25, gold: 90 }, build: 18, tech: 'broadcast', grid: true,
    desc: 'Elektriği varken her sabah bir göçmen fazla gelir, moral 2 artar.' },
  skyscraper: { name: 'Gökdelen', w: 3, h: 3, hp: 620, cost: { block: 120, iron: 60, gem: 2, gold: 200 }, build: 32, housing: 30, home: 3, tech: 'skyline', grid: true,
    desc: '30 kişilik yer açar, oturanlar Konaklı sayılır. Asansörü elektrik ister, elektriksiz yarısı boş kalır.' },
  institute: { name: 'Araştırma Enstitüsü', w: 3, h: 2, hp: 420, cost: { block: 80, iron: 35, gold: 120 }, build: 24, age: 4, grid: true,
    desc: 'Elektriği varken araştırmayı %15 hızlandırır; Güneş Kalkanı Ağı, İklim Kubbesi ve Yıldız Dizisi büyük bilim projelerini kurar.' },
};
export const MODERN_SOURCE = { powerplant: { make: 45, per: 420 }, solar: { make: 16 } };
export const MODERN_MACHINE = { factory: { fast: true, use: 10, pace: 1.6, reach: 0 }, sunlamp: { use: 8, reach: 14, time: 2.5 }, coldstore: { use: 5 }, cinema: { use: 4 }, radio: { use: 5 }, skyscraper: { use: 5 }, institute: { use: 6 } };
export const MODERN_WORTH = {
  university: [3, 26], hospital: [2, 24], precinct: [1.5, 18], newsroom: [1, 12], cinema: [3, 18], radio: [0.5, 10], skyscraper: [2, 10], apartment: [0.5, 5], sunlamp: [1, 12], institute: [3.5, 22],
  powerplant: [-5, 13], factory: [-4, 11], howitzer: [-1.5, 6], coldstore: [-0.5, 5],
};
export const MODERN_UPKEEP = { university: 4, hospital: 4, precinct: 2, newsroom: 1, cinema: 2, radio: 2, institute: 5 };
export const MODERN_VEHICLES = {
  lorry: { name: 'Kamyon', tech: 'motor', needs: 'İçten Yanmalı Motor', cost: { iron: 18, plank: 15 }, speed: 6.5, cargo: 90, seats: 8, coal: 60, night: true, text: 'Ray istemez, gece de gider. Taş yolda iki kat hızlıdır, petrol yakar, yoksa kömür ya da odun.' },
  metro: { name: 'Metro', tech: 'metro', needs: 'Metro', cost: { plank: 20, iron: 20 }, rail: { block: 1, iron: 0.25 }, speed: 16, cargo: 220, seats: 30, power: 7, night: true, under: true, text: 'Yerin altından dümdüz gider: evlerin, suyun ve kayaların altından geçer, düşman dokunamaz. Durağı enerji hattına bağlanır.' },
};
const T6 = 1500, T7 = 2600, t = (name, branch, tier, needs, also, cost, desc, more) => ({ name, branch, tier, needs, ...(also ? { also } : {}), cost, work: tier === 6 ? T6 : T7, desc, ...more });
export const MODERN_TECHS = {
  rifling: t('Yivli Namlu', 'war', 6, 'steel', null, { iron: 40, block: 60 }, 'Kuleler ve bekçiler %15 sert vurur.', { fx: { tower: 0.15, guard: 0.15 } }),
  autoload: t('Şarjör', 'war', 6, 'steel', 'assembly', { iron: 45, plank: 50 }, 'Bütün kuleler %15 hızlı atar.', { fx: { rate: 0.15 } }),
  artillery: t('Uzun Menzil', 'war', 7, 'rifling', 'concrete', { iron: 70, block: 80 }, 'Obüs açılır: haritanın en uzun menzilli kulesi.', { opens: 'howitzer' }),
  tesla: t('Yüksek Gerilim', 'war', 7, 'autoload', 'dynamo', { iron: 60, mana: 120 }, 'Yıldırım Bobini %60 sert vurur.', { fx: { coil: 0.6 } }),
  dynamo: t('Santral', 'land', 6, 'steam', 'electric', { block: 70, iron: 40 }, 'Santral açılır: tek başına 45 enerji verir.', { opens: 'powerplant' }),
  tractor: t('Traktör', 'land', 6, 'steam', 'plough|orchard', { iron: 40, plank: 50 }, 'Tarlalarda iş %35 hızlanır.', { fx: { farm: 0.35 } }),
  motor: t('İçten Yanmalı Motor', 'land', 6, 'electric', 'petroleum', { iron: 45, coal: 50 }, 'Hatlarda Kamyon çalışır: ray istemez, gece de gider.'),
  photon: t('Güneş Paneli', 'land', 7, 'dynamo', 'starmap', { iron: 60, gem: 3 }, 'Güneş Tarlası açılır: yakıtsız ve dumansız enerji.', { opens: 'solar' }),
  fertilizer: t('Yapay Gübre', 'land', 7, 'tractor', 'academy', { coal: 80, salt: 40 }, 'Tarla ve bahçelerden her seferde 2 fazla ürün çıkar.', { fx: { crop: 2 } }),
  metro: t('Metro', 'land', 7, 'motor', 'concrete', { block: 120, iron: 80 }, 'Hatlarda Metro çalışır: yerin altından dümdüz gider.'),
  arclight: t('Ark Lambası', 'light', 6, 'seal', 'electric', { iron: 35, mana: 120 }, 'Işık kuleleri %30 hızlı arındırır.', { fx: { purify: 0.3 } }),
  daystar: t('Yapay Güneş', 'light', 7, 'arclight', 'dynamo', { iron: 60, mana: 200 }, 'Yapay Güneş kulesi açılır: mana istemeden arındırır.', { opens: 'sunlamp' }),
  vaccine: t('Aşı', 'life', 6, 'longlife', 'press', { herb: 40, honey: 30 }, 'Hastalık yarıya iner.', { fx: { immune: 0.5 } }),
  clinic: t('Hastane', 'life', 6, 'surgery', 'waterworks', { block: 60, herb: 30 }, 'Hastane açılır.', { opens: 'hospital' }),
  coldchain: t('Soğuk Zincir', 'life', 7, 'clinic', 'dynamo', { iron: 50, salt: 40 }, 'Soğuk Hava Deposu açılır: yemek çok geç bozulur.', { opens: 'coldstore' }),
  health: t('Halk Sağlığı', 'life', 7, 'vaccine', 'sewer', { herb: 60, gold: 150 }, 'Bütün köylülerin canı %25 artar, herkes %5 hızlı çalışır.', { fx: { life: 0.25, work: 0.05 } }),
  academy: t('Üniversite', 'mind', 6, 'assembly', 'school', { block: 60, plank: 70 }, 'Üniversite açılır: araştırma hızlanır, acemiler ders alır.', { opens: 'university' }),
  assemblyline: t('Fabrika', 'mind', 6, 'assembly', 'dynamo', { iron: 50, block: 60 }, 'Fabrika açılır: seçtiğin malı köylüsüz üretir.', { opens: 'factory' }),
  gazette: t('Gazete', 'mind', 6, 'press', 'postal', { plank: 60, gold: 80 }, 'Gazete açılır: her sabah köyün manşeti yazılır.', { opens: 'newsroom' }),
  computing: t('Hesap Makinesi', 'mind', 7, 'academy', 'tesla', { iron: 60, gem: 3 }, 'Araştırma %40, bütün işler %5 hızlanır.', { fx: { lore: 0.4, work: 0.05 } }),
  broadcast: t('Radyo', 'mind', 7, 'gazette', 'dynamo', { iron: 50, gold: 120 }, 'Radyo Kulesi açılır: sesini duyan göçmenler gelir.', { opens: 'radio' }),
  sewer: t('Kanalizasyon', 'city', 6, 'bathhouse', null, { block: 90, iron: 15 }, 'Su şebekesine bağlı evlerde hastalık yarıya iner. Konaklar Şehir evine dönüşebilir.'),
  concrete: t('Beton', 'city', 6, 'paving', 'steam', { stone: 250, coal: 40 }, 'Bütün binalar %25 sağlamlaşır.', { fx: { tough: 0.25 } }),
  apartment: t('Apartman', 'city', 6, 'waterworks', 'concrete', { block: 80, iron: 30 }, 'Apartman açılır: az yere çok kişi sığar.', { opens: 'apartment' }),
  constable: t('Emniyet Teşkilatı', 'city', 6, 'banking', null, { block: 50, gold: 120 }, 'Karakol açılır, hırsızlık azalır.', { opens: 'precinct' }),
  film: t('Sinema', 'city', 7, 'stage', 'dynamo', { iron: 40, gold: 120 }, 'Sinema açılır.', { opens: 'cinema' }),
  skyline: t('Çelik İskelet', 'city', 7, 'apartment', 'rifling', { iron: 100, block: 120 }, 'Gökdelen açılır: 30 kişi tek binada oturur.', { opens: 'skyscraper' }),
};
delete MODERN_TECHS.tractor.also; // saban ve meyvelik birbirine rakip, ikisinden biri şart koşulmaz
export const MODERN_DEEDS = {
  rifling: ['craft', 420, 'Topacın dönerken devrilmediğini görünce', 'atölyeleri çalıştır'], autoload: ['craft', 520, 'Ok sandığını doldurmaktan yorulunca', 'atölyeleri çalıştır'], artillery: ['kill', 900, 'Düşmanın ufukta toplandığını görünce', 'daha çok düşman yen'], tesla: ['kill', 1100, 'Bobinden sıçrayan kıvılcımı sayarken', 'daha çok düşman yen'],
  dynamo: ['craft', 460, 'Kazanın çarkı kendi kendine hızlanınca', 'atölyeleri çalıştır'], tractor: ['food', 6000, 'Öküz tarlanın ortasında durunca', 'daha çok tahıl topla'], motor: ['craft', 500, 'Kapağı fırlayan bir güğümü kovalarken', 'atölyeleri çalıştır'],
  photon: ['mana', 5000, 'Camın altında ısınan taşa dokununca', 'daha çok mana topla'], fertilizer: ['food', 9000, 'Güherçile dökülen köşede buğday boy atınca', 'daha çok tahıl topla'], metro: ['stone', 7000, 'Madenin öbür ucundan gün ışığı görününce', 'daha çok taş taşı'],
  arclight: ['mana', 4000, 'İki telin arasında parlayan ışığa bakarken', 'daha çok mana topla'], daystar: ['mana', 7000, 'Şafağı beklemekten usanınca', 'daha çok mana topla'],
  vaccine: ['cure', 40, 'Bir kez hastalananın bir daha düşmediğini fark edince', 'daha çok hasta iyileştir'], clinic: ['cure', 30, 'Şifahanede yatak kalmadığı gece', 'daha çok hasta iyileştir'], coldchain: ['fish', 4000, 'Karın altında kalan balık taze çıkınca', 'daha çok balık tut'], health: ['cure', 60, 'Temiz sokaktaki çocukların hiç öksürmediğini görünce', 'daha çok hasta iyileştir'],
  academy: ['master', 25, 'İki usta aynı soruda takılınca', 'usta yetiştir'], assemblyline: ['craft', 600, 'Atölyede işler elden ele geçerken', 'atölyeleri çalıştır'], gazette: ['master', 18, 'Aynı haberi onuncu kez anlatırken', 'usta yetiştir'], computing: ['craft', 900, 'Dişlilerin toplama yaptığını görünce', 'atölyeleri çalıştır'], broadcast: ['herd', 60, 'Uzak bir çobanın kavalını duyunca', 'ağılda yavru yetiştir'],
  sewer: ['stone', 5000, 'Yağmurdan sonra sokakta yüzen kovaya bakarken', 'daha çok taş taşı'], concrete: ['stone', 6000, 'Külle karışan çamur taş kesilince', 'daha çok taş taşı'], apartment: ['birth', 40, 'Bir evde üç kuşak sıkışınca', 'çocuklar doğsun'], constable: ['kill', 600, 'Boş hazine sandığının başında', 'daha çok düşman yen'], film: ['master', 30, 'Duvara vuran gölgelere gülerken', 'usta yetiştir'], skyline: ['craft', 1000, 'Demir çubuk eğilip kırılmayınca', 'atölyeleri çalıştır'],
};
