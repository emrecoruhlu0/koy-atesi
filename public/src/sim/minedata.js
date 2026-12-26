// Madencilik: havzalar, katmanlar, ocak türleri, çağların istediği madenler. Kurallar mining.js içinde.
export const MINE_GOODS = ['copper', 'sulfur', 'oil', 'quartz', 'steel'];
/** Havza: birkaç kareye yayılan, üst üste üç katmanlı büyük yatak. near: köye uzaklık, size: kare, lay: katmanların malı, count: küçük haritadaki sayı,
 *  age/tech: tanınması için gereken çağ ya da buluş, by: 2. katmandan sonra arada çıkan yan mal ve olasılığı. */
export const BASINS = {
  ore: { name: 'Demir Havzası', near: [13, 20], size: 16, count: 1, lay: [450, 900, 1600], by: ['copper', 0.12] },
  coal: { name: 'Kömür Havzası', near: [13, 20], size: 16, count: 1, lay: [450, 900, 1600], by: ['sulfur', 0.1] },
  copper: { name: 'Bakır Havzası', near: [12, 19], size: 14, count: 1, lay: [350, 700, 1200], age: 2, by: ['gold', 0.2] },
  sulfur: { name: 'Kükürt Sahası', near: [14, 21], size: 11, count: 1, lay: [250, 500, 900], age: 3, by: ['salt', 0.2] },
  oil: { name: 'Petrol Sahası', near: [15, 22], size: 12, count: 1, lay: [500, 900, 1600], tech: 'petroleum' },
  quartz: { name: 'Kuvars Damarı', near: [15, 22], size: 10, count: 1, lay: [200, 400, 800], age: 4, by: ['gem', 0.05] },
};
export const STRATA = ['Üst katman', 'Orta katman', 'Derin katman'];
// pace: ocak türünün hızı, rich: katmanın hızı, geology: Yerbilim, lift: enerjili asansör. Kuyu: prop: katmana göre günlük destek tahtası, risk: günlük kaza olasılığı,
// bare: desteksiz, push: yoğunlaştırılmış, gas: kömürde grizu, vent: Havalandırma çarpanı, after: kaçıncı kazıda, hurt: yara, shut: kapalı gün
export const PIT = { types: ['mine', 'openpit', 'shaft'], pace: { mine: 1, openpit: 1.6, shaft: 1.2 }, rich: [1, 1.3, 1.7], geology: 1.15, lift: 0.4,
  prop: [0, 1, 2], risk: [0.01, 0.03, 0.06], bare: 4, push: 2, gas: 1.5, vent: 0.3, after: 6, hurt: 30, least: 8, shut: 2, wreck: 0.3 };
export const FUEL = { oil: 2, powder: 1.15, dose: 0.5, guns: ['cannon', 'howitzer'] }; // oil: bir petrol kaç kömüre bedel, powder: kükürtlü barutla vuruş, dose: top başına kükürt
export const PIT_BUILDINGS = {
  openpit: { name: 'Açık Ocak', w: 3, h: 3, hp: 260, cost: { wood: 60, stone: 40, iron: 10 }, build: 16, slots: 4, up: { slots: 1 }, lode: true, basin: true, depth: 1, tech: 'openpit', gives: ['ore', 'coal', 'copper', 'sulfur', 'quartz'],
    desc: 'Büyük havzanın üst katmanını dört kişiyle, Madenden %60 hızlı kazar. Tozu yakındaki evlerin değerini düşürür.' },
  shaft: { name: 'Kuyu Ocağı', w: 2, h: 2, hp: 320, cost: { plank: 40, stone: 60, iron: 15 }, build: 20, slots: 3, up: { slots: 1 }, lode: true, basin: true, depth: 3, tech: 'shafts', grid: true, gives: ['ore', 'coal', 'copper', 'sulfur', 'quartz'],
    desc: 'Havzanın alt katmanlarına iner, orası daha zengindir ve yan mal da çıkar. Her gün destek tahtası ister, desteksiz ocak çöker. Enerji bağlanırsa asansörle %40 hızlanır.' },
  derrick: { name: 'Petrol Kulesi', w: 2, h: 2, hp: 280, cost: { block: 25, iron: 25, plank: 20 }, build: 18, lode: true, basin: true, depth: 3, tech: 'petroleum', grid: true, gives: ['oil'],
    desc: 'Petrol sahasına kurulur, köylüsüz petrol çeker. Kamyon ve otomobil kömürden önce petrol yakar, bir petrol iki kömüre bedeldir.' },
  steelworks: { name: 'Çelikhane', w: 3, h: 2, hp: 360, cost: { block: 50, iron: 25 }, build: 20, slots: 2, up: { slots: 1 }, tech: 'bessemer', gives: ['steel'],
    desc: '2 demir ve 2 kömürden 2 çelik döker. Fabrika, gökdelen, kamyon ve ağır toplar çelik ister.' },
};
export const PIT_CRAFT = { steelworks: { use: ['iron', 2], also: ['coal', 2], make: ['steel', 2], time: 8, keep: 0 } };
export const PIT_MACHINE = { derrick: { fast: true, use: 4, time: 5, yield: 3 }, shaft: { use: 3 } };
export const PIT_WORTH = { openpit: [-4, 9], shaft: [-1.5, 6], derrick: [-3, 9], steelworks: [-4, 10] };
export const PIT_PRICES = { copper: 20, sulfur: 22, oil: 24, quartz: 40, steel: 58 };
export const PIT_TEXT = {
  copper: 'Elektriğin madeni: hatlar, santral, tramvay ve radyo ister.', sulfur: 'Barut ve gübre olur. Her akşam top ve obüsleri doldurur: %15 sert vururlar.',
  oil: 'Kamyon ve otomobilin yakıtı. Bir petrol iki kömüre bedeldir.', quartz: 'Güneş paneli, radyo ve hesap makinesi için.', steel: 'Fabrika, gökdelen, metro ve ağır toplar için.',
};
const t = (name, branch, tier, needs, also, cost, desc, more) => ({ name, branch, tier, needs, ...(also ? { also } : {}), cost, work: [0, 0, 0, 260, 420, 700, 1500, 2600][tier], desc, ...more });
export const PIT_TECHS = {
  geology: t('Yerbilim', 'land', 3, 'tools', null, { wood: 90, stone: 90 }, 'Büyük havzaların yeri sisin altından bile görünür. Bütün ocaklar %15 hızlı kazar.'),
  openpit: t('Açık Ocak', 'land', 4, 'geology', null, { plank: 30, stone: 100 }, 'Açık Ocak açılır: büyük havzanın üst katmanını kalabalık bir ekip kazar.', { opens: 'openpit' }),
  shafts: t('Kuyu Madenciliği', 'land', 4, 'geology', 'crane', { plank: 50, stone: 90 }, 'Kuyu Ocağı açılır: orta katmana iner. Derin Ocak buluşuyla en derin katmana ulaşır.', { opens: 'shaft' }),
  ventilation: t('Havalandırma', 'land', 5, 'shafts', null, { plank: 60, iron: 20 }, 'Kuyularda göçük ve grizu olasılığı %70 azalır.'),
  bessemer: t('Çelikhane', 'mind', 5, 'press', 'shafts', { block: 60, iron: 30 }, 'Çelikhane açılır: demir ve kömürden çelik döker.', { opens: 'steelworks' }),
  petroleum: t('Petrol', 'land', 5, 'shafts', null, { block: 40, iron: 30 }, 'Petrol sahaları tanınır, Petrol Kulesi açılır.', { opens: 'derrick' }),
  cracking: t('Petrol Rafinerisi', 'land', 7, 'petroleum', 'motor', { steel: 30, copper: 40 }, 'Petrol kuleleri yarı yarıya fazla çeker, santral ve kazanlar kömürden önce petrol yakar.'),
};
export const PIT_DEEDS = {
  geology: ['stone', 500, 'Yarılan bir kayanın içindeki renkli çizgileri sayarken', 'daha çok taş taşı'], openpit: ['stone', 1100, 'Yamaç kayıp altındaki damar ortaya çıkınca', 'daha çok taş taşı'],
  shafts: ['stone', 1300, 'Kuyu kazarken kovaya cevher dolunca', 'daha çok taş taşı'], ventilation: ['stone', 2600, 'Ocakta sönen mumu üçüncü kez yakınca', 'daha çok taş taşı'],
  bessemer: ['craft', 300, 'Körük fazla üfleyince demir bembeyaz parlayınca', 'atölyeleri çalıştır'], petroleum: ['stone', 3000, 'Kuyudan su yerine kara bir çamur gelince', 'daha çok taş taşı'], cracking: ['craft', 900, 'Kaynayan ziftin buharı alev alınca', 'atölyeleri çalıştır'],
};
/** Çağ ilerledikçe değişen ihtiyaçlar: eski bedelin üstüne yazılır (0: artık istenmez). */
export const PIT_COSTS = {
  buildings: {
    powerplant: { iron: 20, copper: 15 }, factory: { iron: 15, steel: 10 }, solar: { iron: 10, copper: 10, quartz: 10, gem: 0 }, radio: { iron: 10, copper: 15, quartz: 3 }, cinema: { iron: 6, copper: 8 }, sunlamp: { iron: 10, copper: 12 },
    howitzer: { iron: 10, steel: 15, sulfur: 10 }, coldstore: { iron: 8, copper: 8 }, skyscraper: { iron: 20, steel: 35 }, airport: { iron: 30, steel: 35, oil: 20 },
  },
  techs: {
    dynamo: { iron: 25, copper: 20 }, electric: { block: 20, copper: 10 }, rifling: { iron: 25, sulfur: 20 }, autoload: { iron: 30, sulfur: 20 }, artillery: { iron: 20, steel: 30, sulfur: 30 }, tesla: { iron: 25, copper: 45 }, motor: { iron: 35, coal: 0, oil: 25 },
    photon: { iron: 30, copper: 30, quartz: 25, gem: 0 }, fertilizer: { salt: 0, sulfur: 40 }, metro: { iron: 40, steel: 35 }, arclight: { iron: 20, copper: 20 }, daystar: { iron: 30, copper: 35 }, assemblyline: { iron: 30, steel: 15 }, computing: { iron: 20, copper: 40, quartz: 20, gem: 0 },
    broadcast: { iron: 20, copper: 35 }, film: { iron: 20, copper: 20 }, skyline: { iron: 40, steel: 50 }, aviation: { iron: 40, steel: 40, oil: 30 }, automobile: { iron: 40, steel: 25, oil: 30 }, asphalt: { coal: 40, oil: 20 },
  },
  vehicles: { tram: { iron: 6, copper: 6 }, lorry: { iron: 8, steel: 8 }, metro: { iron: 8, steel: 10 } },
};
/** Yeni bedelleri yerine işler. */
export const applyCosts = (list, over) => { for (const [id, c] of Object.entries(over)) { const o = list[id]; if (!o) throw new Error(`bedel: ${id}`); o.cost = Object.fromEntries(Object.entries({ ...o.cost, ...c }).filter(([, n]) => n > 0)); } };
