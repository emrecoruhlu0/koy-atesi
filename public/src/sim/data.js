import { MORE_TECHS, LOST_TECHS, DEEP_TECHS, MORE_DEEDS } from './techs.js';
import { CITY_BUILDINGS, CITY_TECHS, CITY_DEEDS } from './citydata.js';
export * from './citydata.js';
import { WORTH, CARE } from './citydata.js';
import { MODERN_AGES, DAWN_GOALS, MODERN_PATHS, MODERN_BUILDINGS, MODERN_SOURCE, MODERN_MACHINE, MODERN_WORTH, MODERN_UPKEEP, MODERN_VEHICLES, MODERN_TECHS, MODERN_DEEDS } from './moderndata.js';
export * from './moderndata.js';
import { MINE_GOODS, PIT, PIT_BUILDINGS, PIT_CRAFT, PIT_MACHINE, PIT_WORTH, PIT_PRICES, PIT_TEXT, PIT_TECHS, PIT_DEEDS, PIT_COSTS, applyCosts } from './minedata.js';
export * from './minedata.js';
import { BREED_TECHS, BREED_DEEDS } from './breeddata.js';
export * from './breeddata.js';
export * from './blooddata.js';
export * from './featdata.js';
export * from './warddata.js';
export * from './techs.js';
export * from './talk.js';
// Tüm denge değerleri burada. Oyun hissini değiştirmek için yalnızca bu dosyayı düzenle.

export let N = 64; // etkin haritanın kenarı (kare); World.focus() değiştirir
export const setSize = (n) => { N = n; };
// Harita boyutları. ring: çekirdeklerin köye uzaklığı, cores: çekirdek sayısı, ruins: her tür kalıntıdan kaç tane, wild: yabani hayvan çarpanı.
export const SIZES = {
  small: { name: 'Küçük', n: 64, ring: 25, cores: 3, ruins: 1, wild: 1, desc: '3 çekirdek. Kısa ve sıkı oyun.' },
  large: { name: 'Orta', n: 96, ring: 35, cores: 4, ruins: 2, wild: 1.5, desc: '4 çekirdek, 2 kat fazla alan ve kalıntı.' },
  huge: { name: 'Büyük', n: 128, ring: 45, cores: 5, ruins: 3, wild: 2, desc: '5 çekirdek, 4 kat alan. Uzun oyun.' },
  vast: { name: 'Dev', n: 192, ring: 62, cores: 6, ruins: 5, wild: 4, desc: '6 çekirdek, 9 kat alan. Komşu köyler haritada, keşfedilecek çok yer var.' },
  epic: { name: 'Uçsuz bucaksız', n: 256, ring: 80, cores: 7, ruins: 7, wild: 6, desc: '7 çekirdek, 16 kat alan. Çok geniş, ulaşım hattı ister.' },
  realm: { name: 'Kıta', n: 384, ring: 118, cores: 9, ruins: 12, wild: 10, desc: '9 çekirdek, 36 kat alan. Uzak madenler zengin, köyler arası araç hatları için.' },
  land: { name: 'Ülke', n: 512, ring: 140, cores: 10, ruins: 14, wild: 13, desc: '10 çekirdek, 64 kat alan. Geniş ovalar, büyük ormanlar.' },
  globe: { name: 'Dünya', n: 768, ring: 165, cores: 11, ruins: 16, wild: 18, desc: '11 çekirdek, 144 kat alan. Birkaç şehir kuracak kadar yer.' },
  world: { name: 'Sonsuz ova', n: 1024, ring: 190, cores: 12, ruins: 18, wild: 24, desc: '12 çekirdek, 256 kat alan. Karanlığın ötesinde de bomboş topraklar.' },
};
export const sizeOf = (n) => Object.values(SIZES).find((s) => s.n === n) ?? SIZES.small;
/** Geniş arazi: bu boyuttan büyük haritada ovalar, ormanlar ve göller iri olur, köyün çevresi açık kalır. home: baştan boş alan, calm: iri orman ve kayanın iyice seyreldiği yarıçap, fog: baştan görünen yarıçap, river: nehrin köye uzaklığı, far: komşu ve kalıntıların en uzağı, ease: köy çevresinde seyrelme. */
export const WIDE = { from: 192, home: 14, calm: 70, fog: (n) => (n > 384 ? 64 : 34), river: 18, far: 150, ease: { wood: 0.13, rock: 0.13, water: 0.14 }, scale: (n) => 1.2 + n / 320 };
export const isWide = () => N >= WIDE.from;
export const reachOfMap = () => (N > 384 ? Math.round(N * 0.45) : sizeOf(N).ring); // tepeler, madenler ve otlaklar buraya kadar yayılır
export const MARCH = { from: 27, speed: 3, ring: 118, top: 13 }; // büyük haritada düşman köyden bu kadar uzaktayken hızlı ilerler, yoksa sabaha kalır
export const OPEN = { core: 10, near: 14, far: 20, trees: [6, 5, 3], rocks: [5, 4, 2] }; // core: baştan boş alanın yarıçapı; bu kadar komşusu olmayan ağaç ve kaya seyrelir (yakın, orta, uzak)
export const GRASS = 0, FOREST = 1, STONE = 2, WATER = 3, BLOCK = 4; // BLOCK: yamaç ya da görülecek yer

export const TIME = { day: 230, dusk: 25, night: 90 };
export const SIEGE = 2.1; // uzun günde köy daha çok hazırlanır, gece saldırısı da o kadar büyür

export const START = { wood: 90, stone: 45, food: 65, mana: 20, villagers: 7 };
// Zorluk: attack = gece saldırısının büyüklüğü, spread = karanlığın hızı, start = başlangıç kaynağı,
// migrants = her sabah fazladan göçmen, hunger = aç kalma hasarı, mercy = ağır geceden sonra hafif saldırı,
// early = düşman türleri kaç gün erken gelir, cunning = karanlık en savunmasız yönü seçer.
export const DIFFICULTY = {
  easy: { name: 'Kolay', attack: 0.6, spread: 0.6, start: 1.4, migrants: 1, hunger: 0.5, mercy: 0.6, early: -1, cunning: false,
    desc: 'Saldırılar küçük, karanlık yavaş, göçmen bol. İlk oyun için.' },
  normal: { name: 'Normal', attack: 1, spread: 1, start: 1, migrants: 0, hunger: 1, mercy: 0.8, early: 0, cunning: false,
    desc: 'Dengeli. Kule, ışık ve araştırma birlikte gerekir.' },
  hard: { name: 'Zor', attack: 1.45, spread: 1.3, start: 0.85, migrants: 0, hunger: 1, mercy: 0.9, early: 0, cunning: false,
    desc: 'Daha kalabalık geceler, hızlı yayılan karanlık, az malzeme.' },
  nightmare: { name: 'Kâbus', attack: 1.7, spread: 1.6, start: 0.75, migrants: 0, hunger: 1.3, mercy: 1, early: 1, cunning: true,
    desc: 'Karanlık en zayıf yönünü bulup oradan saldırır. Güçlü düşmanlar erken gelir.' },
};

export const BASE_CAP = 200;

// Harita türleri. water/rock/wood: eşikler, düşük değer daha çok demektir. attack: saldırı çarpanı.
export const MAPS = {
  valley: { name: 'Vadi', water: 0.74, rock: 0.71, wood: 0.57, attack: 1, desc: 'Orman, kaya ve göller dengeli.' },
  coast: { name: 'Kıyı', water: 9, rock: 0.71, wood: 0.57, attack: 1, sea: true, desc: 'Bir yan deniz. Balık ve ticaret gemisi var, ama denizden de saldırırlar.' },
  islands: { name: 'Adalar', water: 9, rock: 0.73, wood: 0.55, attack: 0.9, sea: true, desc: 'Dar geçitli küçük bir ada. Geçidi tutmak kolay, toprak az.' },
  highland: { name: 'Dağlık', water: 0.88, rock: 0.6, wood: 0.6, attack: 0.9, desc: 'Taş bol, orman ve tarla yeri az. Boğazlar doğal duvardır.' },
  canyon: { name: 'Kızıl Kanyon', water: 0.9, rock: 0.65, wood: 0.61, attack: 0.95, desc: 'Doğal kaya duvarlı geçitler ve açık koridorlar. Savunması taktiksel, taşı boldur.' },
  atoll: { name: 'Mercan Atolü', water: 9, rock: 0.74, wood: 0.56, attack: 0.95, sea: true, desc: 'Hilal biçimli kıyı halkası ve geniş deniz. Deniz Feneri ve Liman için birebirdir.' },
};

// Mevsimler. farm/fish: ürün çarpanı, price: pazarın yöneldiği fiyat oranı.
export const SEASON_DAYS = 4;
export const SEASONS = [
  { id: 'spring', name: 'İlkbahar', farm: 1, fish: 1, price: { food: 1.15, veg: 1.1 }, text: 'Ormanlar yeniden büyür.' },
  { id: 'summer', name: 'Yaz', farm: 1.25, fish: 1, price: { wood: 0.9, veg: 0.85, fish: 0.9 }, text: 'Tarlalar %25 fazla ürün verir, kuraklık olabilir.' },
  { id: 'autumn', name: 'Sonbahar', farm: 1.5, fish: 1, price: { food: 0.75, veg: 0.8, bread: 0.85, stew: 0.85 }, text: 'Hasat zamanı, tarlalar %50 fazla ürün verir. Kışa yemek ve odun biriktir.' },
  { id: 'winter', name: 'Kış', farm: 0.25, fish: 0.7, spoil: 0.5, price: { food: 1.5, veg: 1.6, fish: 1.2, bread: 1.4, stew: 1.4, smoked: 1.4, wood: 1.3 }, slow: 0.9, heat: 1, text: 'Tarlalar çok az ürün verir. Her akşam köylü başına 1 odun yakılır. Kar düşmanı %10 yavaşlatır.' },
];
export const COLD_MOOD = 12; // hiç odun yoksa moral kaybı
export const REGROW = { tries: 60, max: 10, amount: 12 }; // ilkbaharda her sabah

// Pazar. PRICES: 20 birimin altın değeri. step: her alışverişte fiyatın kayması.
export const LOT = 20;
// Tüccar: depo full oranına gelince satar, keep payı kalır. every: iki satış arası saniye, days/coldDays: yemek satmak için gereken tok gün, wood: soğukta kişi başı bırakılan odun.
export const MERCHANT = { glut: 0.93, floor: 0.2, full: 0.9, keep: 0.7, every: 5, days: 4, coldDays: 7, wood: 5 };
export const PRICES = { wood: 8, stone: 12, clay: 9, food: 8, fish: 9, veg: 9, mana: 18, fruit: 11, ore: 14, coal: 13, salt: 15, gem: 90, honey: 24, herb: 16, iron: 34, cloth: 48, plank: 18, block: 26, bread: 16, stew: 19, smoked: 17, jerky: 19, dried: 16, milk: 9, egg: 10, meat: 13, wool: 20, ...PIT_PRICES };
export const MARKET = { sell: 0.8, buy: 1.25, step: 1.08, min: 0.5, max: 2, pull: 0.35, jitter: 0.08 };
export const SHIP = { every: 3, sell: 0.95, buy: 1.05 }; // gemi günlerinde daha iyi fiyat
export const TAX = [{ name: 'Yok', rate: 0, mood: 0 }, { name: 'Düşük', rate: 0.5, mood: -2 }, { name: 'Yüksek', rate: 1, mood: -7 }];
export const SERVICE = { settler: 45, settlers: 2, repairBase: 5, repairHp: 25 }; // settlers: günde en çok

export const VILLAGER = { hp: 40, speed: 2.4, mealPerDay: 7, starveDamage: 14 };

// Akıllı köylü. far: depo bu kadar uzaksa bir yük fazla toplar, stick: son işine bağlılık (küçük = daha bağlı),
// sight: düşmanı fark ettiği uzaklık, hide: en az saklanma süresi, hurt: canı bu oranın altındaysa eve gidip dinlenir.
// Gece vardiyası. fire: köy ateşinin aydınlattığı alan, door: kapı feneri, pace: gece çalışma hızı, shop: gece daha iyi yapılan işler,
// sleep: sabaha bu kadar saniye kala herkes yatar, limit: bundan uzun çalışan ertesi gün yorgundur, nap: iş bulamayan kaç saniye bekler.
export const NIGHT = {
  fire: 10, door: 3, pace: 0.8, shop: { dryer: 1.5, bakery: 1, library: 0.9 }, sleep: 18, limit: 42, tired: 0.85, nap: 12,
  modes: [{ name: 'Uyku', mood: 1, text: 'Herkes uyur. Her sabah moral +1.' }, { name: 'Yarısı', half: true, mood: 0, text: 'Köyün yarısı bir gece, öbür yarısı ertesi gece çalışır.' }, { name: 'Herkes', tired: true, mood: -3, text: 'Herkes çalışır. Moral her sabah 3 düşer, çok çalışan ertesi gün %15 yavaştır.' }],
};
export const TAVERN = { xp: 3, per: 6, most: 3 };
export const SCHOOL = { xp: 14 };
export const WELL = { reach: 9, risk: 0.6, douse: 1.5 };
// Köy ateşinin seviyeleri. cost[i]: i. seviyenin bedeli, age: gereken çağ, work: emek (saniye).
export const HEARTH = {
  max: 5, age: [0, 0, 0, 1, 2, 3], work: [0, 0, 26, 40, 55, 70], names: ['', 'Köy Ateşi', 'Büyük Ocak', 'Kutsal Ocak', 'Ata Ateşi', 'Ulu Ateş'],
  cost: [null, null, { wood: 120, stone: 90 }, { plank: 70, block: 50, mana: 40 }, { plank: 130, block: 110, mana: 90 }, { plank: 220, block: 200, mana: 160 }],
};
// Tahıllar. pace: mevsime göre çiftçinin hızı, wet/dry: sulak ve kuru toprakta çarpan, hardy: kuraklıktan etkilenmez.
export const GRAINS = {
  wheat: { name: 'Buğday', pace: { spring: 1, summer: 1, autumn: 1.12, winter: 0.8 }, text: 'Dengeli. Sonbaharda biraz daha bol.' },
  barley: { name: 'Arpa', pace: { spring: 1.08, summer: 0.9, autumn: 0.95, winter: 1.9 }, text: 'Soğuğa dayanır, kışın iki kat hızlı.' },
  corn: { name: 'Mısır', pace: { spring: 0.8, summer: 1.35, autumn: 1.2, winter: 0.4 }, text: 'Yazın coşar, kışın neredeyse durur.' },
  millet: { name: 'Darı', pace: { spring: 0.95, summer: 1, autumn: 1, winter: 1 }, hardy: true, text: 'Kuraklıktan etkilenmez.' },
  rice: { name: 'Pirinç', pace: { spring: 1, summer: 1.1, autumn: 1.05, winter: 0.5 }, wet: 1.35, dry: 0.7, text: 'Sulak toprağı sever, kuruda verimsizdir.' },
};
export const GRAIN = { seed: 6, mix: 3, fx: 1.08 }; // mix: bu kadar çeşit ekiliyse bütün tarlalar hızlanır
export const BLOOMS = [null, { name: 'Papatya' }, { name: 'Lale' }, { name: 'Lavanta' }, { name: 'Gül' }, { name: 'Ayçiçeği' }];
export const BLOOM = { reach: 5, steps: [5, 16, 36] }; // evlerin çevresinde bu kadar çiçek olunca sabah morali 1, 2, 3 artar
export const EVENING = { slack: 1.9, spare: 2.5 }; // akşam mesaisi: dönüş yolunun payı ve yedek saniye
export const WITS = { far: 5, maxLoads: 3, stick: 0.75, sight: 5, hide: 3, hurt: 0.4, avoid: 8 };

// Bekçi: gündüz normal köylü, gece kışlasının nöbet yerinde savaşır. leash: nöbet yerinden en fazla uzaklaşma.
// retreat/back: canı bu oranın altına inince sığınır, üstüne çıkınca nöbete döner.
export const GUARD = { hp: 95, dps: 13, reach: 1.5, leash: 6.5, heal: 0.7, retreat: 0.35, back: 0.7 };

// workTime: saniye, yield: tek seferde taşınan miktar
export const GATHER = {
  wood: { workTime: 3.6, yield: 4 },
  stone: { workTime: 4.8, yield: 3 },
  food: { workTime: 6, yield: 3 },
  fish: { workTime: 7.5, yield: 3 },
  veg: { workTime: 6.5, yield: 3 },
  pen: { workTime: 4, yield: 6 }, // sabah hazır olan süt ve yumurtayı toplar
  mana: { workTime: 9, yield: 3 },
};

// Sağlık. bed: yatakta iyileşme (can/sn), healer: şifacı başındayken eklenen, cure: hastalığı iyileştirmek için şifacı emeği (sn).
export const HEALTH = {
  bed: 1, healer: 2.5, cure: 9, from: 5, days: 3, immune: 6, work: 0.6, hurt: 5, tough: 0.2, spread: 0.035, maxSpread: 4,
  risk: { hungry: 0.05, plain: 0.012, cold: 0.05, crowd: 0.012 }, varied: 0.35, // varied: üç besin grubu yiyen köyde risk çarpanı
};
export const GRAVES = { mood: 0.5, max: 60 };

// Atölyeler: use kadar ham malzemeden make kadar işlenmiş malzeme. keep: depo sınırının, ham malzemede dokunulmayan oranı. Atölye yalnızca fazlayı işler.
export const RAW = ['wood', 'stone', 'clay', 'food', 'fish', 'veg', 'fruit', 'milk', 'egg', 'meat', 'mana'], REFINED = ['plank', 'block', 'bread', 'stew', 'smoked', 'jerky', 'dried', 'wool'];
export const CRAFT = {
  charcoal: { use: ['wood', 3], make: ['coal', 2], time: 6, keep: 0.4 },
  smelter: { use: ['ore', 2], also: ['coal', 1], make: ['iron', 2], time: 7, keep: 0 },
  weaver: { use: ['wool', 2], make: ['cloth', 1], time: 6, keep: 0, alt: { use: ['food', 6], make: ['cloth', 1], time: 7, tech: 'flax', keep: 0.5, most: 60 } },
  sawmill: { use: ['wood', 3], make: ['plank', 2], time: 5, keep: 0.4 },
  mason: { use: ['stone', 3], make: ['block', 2], time: 6, keep: 0.4 },
  bakery: { use: ['food', 4], make: ['bread', 2], time: 5, keep: 0.1 },
  kitchen: { use: ['food', 3], also: ['veg', 2], make: ['stew', 3], time: 6, keep: 0.05 },
  smokehouse: { use: ['fish', 4], make: ['smoked', 2], time: 5, keep: 0.05 },
  dryer: { use: ['meat', 3], make: ['jerky', 3], time: 6, keep: 0, alt: { use: ['veg', 3], make: ['dried', 2], time: 6 } },
  ...PIT_CRAFT,
};
// Yoğunlaştırma: pace: işin hızı, slots: fazladan çalışan, limit: orada bundan uzun çalışan ertesi gün yorgundur. of: binanın işi (ağılın ürünü sürüye bağlı, yoğunlaşmaz)
export const PUSH = { pace: 1.3, slots: 1, limit: 69, of: { farm: 'food', garden: 'food', greenhouse: 'food', dock: 'food', claypit: 'stone', ...Object.fromEntries(PIT.types.map((k) => [k, 'stone'])), herbalist: 'food', shrine: 'mana', library: 'lore', ...Object.fromEntries(Object.keys(CRAFT).map((k) => [k, 'craft'])) } };
// Özel mallar. near: ilk yatağın köye uzaklığı, left: içindeki mal, count: küçük haritadaki yatak sayısı.
export const EXTRA = ['ore', 'coal', 'salt', 'gem', 'honey', 'herb', 'iron', 'cloth', ...MINE_GOODS];
export const LODES = {
  ore: { name: 'Cevher yatağı', near: [9, 15], left: 260, count: 3 }, coal: { name: 'Kömür yatağı', near: [9, 16], left: 260, count: 2 },
  salt: { name: 'Tuz yatağı', near: [9, 16], left: 200, count: 2 }, gem: { name: 'Mücevher yatağı', near: [13, 19], left: 40, count: 2 },
};
export const MINE = { reach: 2, spare: 40, deep: 0.4, time: { ore: 5.5, coal: 5, salt: 5, gem: 12, copper: 6, sulfur: 6, oil: 5, quartz: 8 }, yield: { ore: 3, coal: 3, salt: 3, gem: 1, copper: 3, sulfur: 3, oil: 3, quartz: 2 } };
export const HERBS = { reach: 4, least: 6, full: 14, time: 6, yield: 2 }; // full: bu kadar ağaçta tam hız
// Aletler. tech: basamağı açan buluş, fx: iş hızı, hp/dps: bekçi takımı, cost: basamağın bedeli. 1. basamak Köy Ateşi'nde, üstü Demirci'de yapılır.
export const TOOLS = {
  axe: { title: 'Balta', short: 'baltası', trade: 'wood', names: ['Köy baltası', 'Bilenmiş balta', 'Demir balta', 'Çelik balta'], tech: ['', 'tools', 'tools', 'steel'], fx: [1, 1.3, 1.4, 1.5], cost: [{}, { wood: 3 }, { iron: 2, wood: 1 }, { iron: 2, coal: 2 }] },
  pick: { title: 'Kazma', short: 'kazması', trade: 'stone', names: ['Köy kazması', 'Bilenmiş kazma', 'Demir kazma', 'Çelik kazma'], tech: ['', 'tools', 'tools', 'steel'], fx: [1, 1.3, 1.4, 1.5], cost: [{}, { wood: 3 }, { iron: 2, wood: 1 }, { iron: 2, coal: 2 }] },
  share: { title: 'Saban', short: 'sabanı', trade: 'food', names: ['Çapa', 'Tahta saban', 'Demir saban'], tech: ['', 'plough', 'plough'], fx: [1, 1.25, 1.35], cost: [{}, { wood: 6 }, { iron: 2, wood: 2 }] },
  gear: { title: 'Bekçi takımı', short: 'mızrağı', trade: 'guard', names: ['Sopa', 'Tahta takım', 'Demir takım', 'Çelik takım'], tech: ['', 'armor', 'armor', 'steel'], hp: [1, 1.4, 1.4, 1.75], dps: [1, 1.3, 1.56, 1.95], cost: [{}, { wood: 5 }, { iron: 4 }, { iron: 5, coal: 2 }] },
};
// time: basamağın emeği (saniye), mend: ezik takımın onarımı, spare: sipariş yokken depoda bırakılan pay, heir: ustadan kalan aletin ek hızı
export const FORGE = { time: [0, 5, 12, 16], mend: 5, spare: 8, queue: 8, heir: 1.05 };
// Fidanlık. most: çevresinde baktığı en çok kare, daily: mevsiminde ağaç başına günlük meyve, full: daldaki en çok meyve, amount/wild: fidandan olan ağacın odunu (bakımlı/kendiliğinden),
// low: köyün near kare çevresinde ağaç bundan azalınca oduncular kestikleri yere fidan diker, last: "ağaç bitiyor" uyarısı.
export const GROVE = { reach: 5, time: 5, yield: 3, trips: 3, daily: 2, full: 6, amount: 25, wild: 14, most: { wood: 40, fruit: 12 }, near: 24, wide: 40, low: 70, last: 12 };
export const FRUITS = ['apple', 'mulberry', 'walnut'];
export const GROVE_KINDS = {
  wood: { name: 'Orman', days: 3, text: 'Fidan 3 günde ağaç olur. Oduncular keser, yerine yenisi dikilir.' },
  apple: { name: 'Elma', days: 3, when: ['summer', 'autumn'], text: 'Elma ağacı 3 günde büyür, yazın ve sonbaharda meyve verir.' },
  mulberry: { name: 'Dut', days: 3, when: ['spring', 'summer'], text: 'Dut ağacı 3 günde büyür, ilkbaharda ve yazın meyve verir.' },
  walnut: { name: 'Ceviz', days: 5, when: ['autumn', 'winter'], text: 'Ceviz ağacı 5 günde büyür, sonbaharda ve kışın meyve verir.' },
};
export const BEES = { reach: 6, base: 1, flower: 0.4, most: 8, farm: 1.1 }; // farm: arılı tarlanın hızı
// iron: gecelik demir (kişi ve kule başına), arms: demirli vuruş, warm: bir kömürün ısıttığı kişi, salt: bir tuzun koruduğu yemek, kept: tuzla kurtulan pay,
// honey: bir balın yettiği kişi, sweet: ballı sofranın morali, herb: hasta başına ot, cure: otla iyileşme hızı, wear: giysi kaç gün gider, snug: giysinin hastalık çarpanı, stock: işçilerin kendiliğinden topladığı miktar
export const USES = { iron: 0.25, arms: 1.2, towers: ['archer', 'ballista', 'catapult', 'cannon'], warm: 3, salt: 5, kept: 0.7, honey: 8, sweet: 2, herb: 2, cure: 1.6, wear: 8, snug: 0.6, gem: 3, glow: 1.5, stock: 60,
  text: { ...PIT_TEXT, ore: 'Dökümhanede kömürle demir olur.', coal: 'Dökümhaneyi ve buhar makinesini çalıştırır. Kışın odundan önce yanar, bir kömür 3 kişiyi ısıtır.', salt: 'Her sabah bozulacak yemeğin çoğunu kurtarır.', gem: '3 tanesi bir Işık Kulesine takılır: karanlığı %50 hızlı yakar. Pazarda da çok para eder.', honey: 'Sofraya konur, her akşam moral +2.', herb: 'Hastalar her sabah içer: can kaybetmez, şifahanede çabuk iyileşir.', iron: 'Her akşam bekçileri ve okçu, balista, mancınık, top kulelerini donatır: %20 sert vururlar.', cloth: 'Sonbahar ve kışta giysi olur: giyen için yakacak gerekmez, daha az hastalanır.' } };
// Büyük eserler. cost: malın tabanı, grow: aşamaların çarpanı, fx: 0–3 bitmiş aşamanın gücü. 3'ten sonrası görkem: her biri gücü glory kadar artırır, bedeli more kadar büyür.
export const WONDER = { max: 13, glory: 0.05, more: 0.6, grow: [0.4, 0.8, 1.2], load: 12, crew: 4, keep: 0.35, days: 3, joy: 12, purse: 30, raw: ['wood', 'stone', 'clay', 'mana'] };
export const WONDERS = {
  sunspire: { cost: { stone: 400, wood: 200, mana: 200, gem: 6 }, fx: [0, 15, 35, 70], text: ['', 'Her sabah 15 kare karanlık silinir.', 'Her sabah 35 kare karanlık silinir.', 'Her sabah 70 kare karanlık silinir.'] },
  citadel: { cost: { stone: 500, wood: 250, iron: 40 }, fx: [1, 1.06, 1.12, 1.2], text: ['', 'Kuleler ve bekçiler %6 sert vurur.', 'Kuleler ve bekçiler %12 sert vurur.', 'Kuleler ve bekçiler %20 sert vurur.'] },
  forum: { cost: { wood: 500, stone: 200, cloth: 15, gold: 100 }, fx: [0, 1, 3, 5], text: ['', 'Her sabah moral +1.', 'Her sabah moral +3.', 'Her sabah moral +5, her gün bir göçmen fazla gelir.'] },
  lifetree: { cost: { food: 250, wood: 200, stone: 200, herb: 30, honey: 20 }, fx: [0, 0.2, 0.5, 1], risk: [1, 0.8, 0.6, 0.3], text: ['', 'Her sabah herkes biraz iyileşir, hastalık %20 azalır.', 'Her sabah herkes yarı yarıya iyileşir, hastalık %40 azalır.', 'Her sabah herkes tamamen iyileşir, hastalık %70 azalır.'] },
  greatwheel: { cost: { wood: 450, stone: 300, coal: 50, iron: 20 }, fx: [1, 1.05, 1.1, 1.18], text: ['', 'Bütün işler %5 hızlı.', 'Bütün işler %10 hızlı.', 'Bütün işler %18 hızlı.'] },
};
// Bakım ve bolluk. cost: seviye başına mal, above: depo bu paydan doluysa harcanır, mend: onarılan can, glut: bu doluluktan sonra o işe daha az kişi gider
export const UPKEEP = { cost: 2, above: 0.5, mend: 0.2, glut: 0.7, shy: 4 };
export const KEEPS = [0.1, 0.2, 0.4, 0.6]; // oyuncunun seçebildiği yedek oranları
export const BREAD_MOOD = 2; // herkes ekmek yerse ek moral

// Besin. food = tahıl. Hazır yemeğin (ekmek, yahni, tütsülenmiş balık) bir birimi bir öğündür, hamın öğünü World.meal birimdir.
export const FOODS = {
  food: { group: ['grain'], spoil: 0.02 }, fish: { group: ['fish'], spoil: 0.2 }, fruit: { group: ['fruit'], spoil: 0.08 }, veg: { group: ['veg'], spoil: 0.1 },
  milk: { group: ['animal'], spoil: 0.15 }, egg: { group: ['animal'], spoil: 0.06 }, meat: { group: ['animal'], spoil: 0.15 },
  bread: { group: ['grain'], spoil: 0, ready: true }, stew: { group: ['grain', 'veg'], spoil: 0, ready: true }, smoked: { group: ['fish'], spoil: 0, ready: true },
  jerky: { group: ['animal'], spoil: 0, ready: true }, dried: { group: ['veg'], spoil: 0, ready: true },
};
export const GROUPS = { grain: 'tahıl', fish: 'balık', veg: 'sebze', fruit: 'meyve', animal: 'hayvansal' };
export const CROP = { farm: 'food', dock: 'fish', garden: 'veg', greenhouse: 'veg' }; // yemek işinin binası ve ürünü
// Sofra: share = bir grubun sayılması için öğünlerdeki payı, mood = grup sayısına göre moral, fit = üç grupla yenince çalışma hızı.
export const TABLE = { share: 0.12, mood: [0, 0, 2, 4, 6, 7], fit: 1.05, heal: 2, hungry: 0.8 };
export const RATIONS = [{ name: 'Yarım', eat: 0.5, mood: -7, work: 0.9 }, { name: 'Normal', eat: 1, mood: 0, work: 1 }, { name: 'Ziyafet', eat: 1.6, mood: 5, work: 1 }];

// Hayvancılık. give: günlük ürün (baş başına), wool: günlük yün, eat: günlük tahıl, breed: günlük üreme payı, meat: kesilince çıkan et,
// space: ağılda kapladığı yer. Sürü, yaban hayvanları evcilleştirilerek kurulur.
export const ANIMALS = {
  hen: { name: 'Tavuk', give: 'egg', rate: 1, wool: 0, eat: 0.3, breed: 0.25, meat: 2, space: 0.5, text: 'Az yer, çabuk çoğalır.' },
  sheep: { name: 'Koyun', give: 'milk', rate: 1.4, wool: 0.4, eat: 0.9, breed: 0.2, meat: 8, space: 1, text: 'Süt ve yün verir. Yün kışın odun yerine ısıtır.' },
  cow: { name: 'İnek', give: 'milk', rate: 6, wool: 0, eat: 2.4, breed: 0.12, meat: 25, space: 2, text: 'En çok sütü verir, çok yer, yavaş çoğalır.' },
};
// manure: yakındaki tarlaya gübre payı, near: kaç kareye kadar, store: ağılda bekleyen ürün en çok kaç günlük, warm: bir yünün ısıttığı köylü.
export const HERD = { manure: 1.25, near: 4, store: 2, warm: 3, graze: { spring: 0.5, summer: 0.5, autumn: 0.75, winter: 1.4 } };

// Yaban hayvanları. count: çevredeki en çok sayı, calm: alıştırma emeği (sn), bait: yem olarak verilen tahıl, meat: avlanınca et.
export const WILD = {
  hen: { name: 'Yaban tavuğu', count: 5, speed: 1.1, calm: 3, bait: 3, meat: 2, text: 'Çalı diplerinde eşelenir. Ağıla alınınca yumurta verir.' },
  sheep: { name: 'Yaban koyunu', count: 4, speed: 0.8, calm: 5, bait: 7, meat: 8, text: 'Küçük sürülerle otlar. Ağılda süt ve yün verir.' },
  cow: { name: 'Yaban sığırı', count: 3, speed: 0.6, calm: 8, bait: 15, meat: 25, text: 'İri ve ağırkanlıdır, alıştırması uzun sürer. Ağılda bol süt verir.' },
  deer: { name: 'Geyik', count: 6, speed: 1.4, meat: 14, text: 'Evcilleşmez. Avcılar et için peşine düşer, son çifte dokunmazlar.' },
  dog: { name: 'Sahipsiz köpek', count: 2, speed: 1.2, calm: 6, bait: 8, text: 'Biraz yem ve sabırla köye katılır.' },
  horse: { name: 'Yaban atı', count: 3, speed: 1.7, calm: 7, bait: 10, text: 'Hızlı ve ürkektir. Ahıra alınınca köylüler ve bekçiler biner.' },
};
// from/to: köyden uzaklık, roam: yuvasından ne kadar açılır, flock: çobanların kendiliğinden topladığı sürü, bow: ok menzili, hunt: av emeği,
// larder: et deponun bu oranının altındayken geyik avlanır, back: her sabah bir hayvanın daha gelme olasılığı.
export const WILDLIFE = { from: 9, to: 21, roam: 4.5, calmAt: 5, flock: 4, bow: 4, hunt: 4, larder: 0.2, back: { spring: 0.8, summer: 0.45, autumn: 0.4, winter: 0.15 } };
// Köpek ırkları. leash: nöbet yerinden ne kadar uzağa saldırır.
export const DOGS = {
  kangal: { name: 'Kangal', hp: 130, dps: 9, speed: 2.5, leash: 9, text: 'Gece köyü bekler, düşmana saldırır.' },
  collie: { name: 'Çoban köpeği', hp: 80, dps: 4, speed: 2.8, leash: 5, text: 'Bir ağılın ürününü ve üremesini %25 artırır, evcilleştirmeyi hızlandırır.' },
  hound: { name: 'Tazı', hp: 60, dps: 0, speed: 3.6, text: 'Avcıya eşlik eder: av yarı yarıya hızlanır, yarı yarıya fazla et çıkar.' },
  spitz: { name: 'Fino', hp: 45, dps: 0, speed: 2.4, text: 'Çocuklarla oynar, moral verir. Havlaması köylüleri düşmana karşı erken uyarır.' },
};
export const DOG = { max: 6, eat: 1, reach: 1.3, flee: 0.35, heal: 0.8, herd: 1.25, hunt: 1.5, sight: 1.5 };
// Binicilik. pace: yürüme hızı, leash: atlı bekçinin açıldığı uzaklık, dps/armor: dövüş, run: hücum için koşulan kare, charge: hücum hasarı,
// adult: tayın büyüme günü, eat: günlük tahıl, breed: at başına günlük tay payı, loose: başıboş atın hızı, far: işçi atı için en çok ne kadar yürür.
export const RIDE = { pace: 1.6, leash: 1.6, dps: 1.25, armor: 0.8, run: 2.5, charge: 35, adult: 2, eat: 1.2, breed: 0.07, loose: 2.6, far: 18 };
export const COATS = ['doru', 'kır', 'yağız', 'al'];
export const STABLE_USE = { mix: 'Karışık', guard: 'Bekçiler', work: 'İşçiler' };
export const HORSE_NAMES = ['Rüzgâr', 'Şimşek', 'Yıldız', 'Kısmet', 'Poyraz', 'Ceylan', 'Fırtına', 'Karayel', 'Gümüş', 'Alev', 'Bulut', 'Doruk', 'Efe', 'Sülün', 'Turna', 'Bozdoğan', 'Akça', 'Meltem', 'Şahin', 'Kıvılcım'];
export const DOG_NAMES = ['Karabaş', 'Akbaş', 'Boncuk', 'Paşa', 'Duman', 'Fındık', 'Alaca', 'Yaman', 'Zeytin', 'Çakır', 'Pamuk', 'Tarçın', 'Bozkır', 'Kömür'];

export const BUILDINGS = {
  center: { name: 'Köy Ateşi', w: 3, h: 3, hp: 700, cost: {}, build: 0, housing: 7, depot: true, range: 5, damage: 5, cooldown: 1.1, up: { housing: 2, cap: 60, range: 0.5, damage: 0.6, tough: 0.35 },
    desc: 'Köyün kalbi. Yaklaşan düşmana zayıf da olsa ateş eder. Yıkılırsa oyun biter.' },
  house: { name: 'Ev', w: 2, h: 2, hp: 160, cost: { wood: 40 }, build: 9, housing: 4, up: { housing: 3 },
    desc: '4 kişilik yer açar. Yer ve yemek varsa her sabah göçmen gelir.' },
  farm: { name: 'Tarla', w: 3, h: 3, hp: 90, cost: { wood: 25 }, build: 7, slots: 2, up: { slots: 1 },
    desc: '2 çiftçi tahıl yetiştirir. Karanlık bulaşırsa ürün vermez.' },
  garden: { name: 'Bahçe', w: 2, h: 2, hp: 80, cost: { wood: 30 }, build: 6, slots: 1, up: { slots: 1 },
    desc: '1 bahçıvan sebze yetiştirir. Sofrada farklı besin olursa köylüler mutlu ve sağlıklı olur.' },
  pen: { name: 'Ağıl', w: 3, h: 3, hp: 110, cost: { wood: 45, food: 15 }, build: 9, slots: 1, herd: 8, up: { herd: 4 },
    desc: 'Çobanlar yabani tavuk, koyun ya da sığırı evcilleştirip buraya getirir. Hayvanlar tahıl yer; süt, yumurta, yün ve et verir. Gübresi yakındaki tarlayı besler.' },
  stable: { name: 'Ahır', w: 3, h: 2, hp: 200, cost: { wood: 50, stone: 10 }, build: 11, stalls: 4, up: { stalls: 2 },
    desc: 'Çobanlar yaban atlarını buraya getirir. Atlı köylü işine %60 hızlı gider, atlı bekçi düşmana hücum eder.' },
  bridge: { name: 'Köprü', w: 2, h: 2, hp: 160, cost: { wood: 20, stone: 10 }, build: 6, span: true,
    desc: 'Nehrin üstünden kısa yol açar. Düşman da kullanabilir, o yüzden yerini iyi seç.' },
  deck: { name: 'Sağlam Köprü', w: 1, h: 1, hp: 520, cost: { wood: 2, stone: 5 }, build: 3, deck: true, drag: true,
    desc: 'Taş ayaklı köprü. Göle, denize, nehre ve kayalığa kurulur. Kıyıdan başlayıp sürükleyerek istediğin kadar uzat. Yol gibi hızlı yürünür. Düşman da geçebilir.' },
  dam: { name: 'Baraj', w: 2, h: 2, hp: 600, cost: { wood: 40, stone: 60 }, build: 16, span: true, age: 1,
    desc: 'Arkasında gölet biriktirir, çevresini sular. Köprü olarak da yürünür. Gölet doluyken sel salıp düşmanı sürükleyebilirsin.' },
  mill: { grid: true, name: 'Su Değirmeni', w: 2, h: 2, hp: 200, cost: { wood: 60, stone: 20 }, build: 12, bank: true, age: 1,
    desc: 'Nehir kıyısına kurulur. 8 kare içindeki atölyeleri %50\'ye kadar hızlandırır. Akış arttıkça hızlı döner.' },
  storage: { name: 'Depo', w: 2, h: 2, hp: 180, cost: { wood: 45, stone: 10 }, build: 9, depot: true, cap: 150, up: { cap: 100 },
    desc: 'Her kaynağın sınırını 150 artırır. Uzak kaynağın yanına kurarsan yol kısalır.' },
  shrine: { name: 'Tapınak', w: 2, h: 2, hp: 160, cost: { wood: 30, stone: 30 }, build: 11, slots: 1, up: { slots: 1 },
    desc: '1 rahip mana üretir. Mana, ışık ve büyüler için gerekir.' },
  library: { name: 'Bilge Evi', w: 2, h: 2, hp: 170, cost: { wood: 50, stone: 20 }, build: 11, slots: 2, up: { slots: 1 },
    desc: 'Köyün bilim evi. 2 bilge seçtiğin buluşu araştırır, araştırma yokken biri fikir arar. Ekranı T ile aç.' },
  dock: { name: 'İskele', w: 2, h: 2, hp: 180, cost: { wood: 40, stone: 5 }, build: 9, slots: 2, up: { slots: 1 }, depot: true, shore: true,
    desc: 'Geniş suyun kıyısına, suyun üstüne kurulur. 2 balıkçı çalışır, yük de bırakılır. Denizde üç günde bir ticaret gemisi yanaşır.' },
  lighthouse: { name: 'Deniz Feneri', w: 2, h: 2, hp: 280, cost: { stone: 35, wood: 20, mana: 15 }, build: 14, age: 1, glow: 11, wet: true, up: { tough: 0.35 },
    desc: 'Suya yakın kurulur. Kıyı sisini açar, balıkçıları hızlandırır, ticaret gemilerini sıklaştırır ve hayalet gemileri zayıflatır.' },
  harbor: { name: 'Liman', w: 2, h: 2, hp: 320, cost: { plank: 24, block: 14, iron: 6 }, build: 16, age: 2, depot: true, cap: 80, shore: true, up: { cap: 50 },
    desc: 'Açık denize keşif ve ticaret gemileri yollar; kıyı ambarı olarak yük alır ve ticaret gemilerini ağırlar.' },
  market: { name: 'Pazar', w: 2, h: 2, hp: 170, cost: { wood: 45, stone: 15 }, build: 10,
    desc: 'Malzeme alıp satar, vergi toplar. Altınla göçmen ve onarım ustası çağırır.' },
  infirmary: { name: 'Şifahane', w: 2, h: 2, hp: 180, cost: { wood: 50, stone: 25 }, build: 11, slots: 1, beds: 4, up: { beds: 2 },
    desc: '4 yatak. Yaralı ve hastalar burada çabuk iyileşir. 1 şifacı çalışırsa hastalık da geçer.' },
  monument: { name: 'Anıt Taşı', w: 1, h: 1, hp: 300, cost: { stone: 40 }, build: 10,
    desc: 'Köyün tarihini anlatır. Köy yaşadıkça her sabah biraz moral verir. Tıklayınca kronik açılır.' },
  graveyard: { name: 'Mezarlık', w: 2, h: 2, hp: 120, cost: { wood: 10, stone: 25 }, build: 8,
    desc: 'Ölüm acısını yarıya indirir. Tıklayınca köyün kaybettiklerini anlatır.' },
  claypit: { name: 'Kil Ocağı', w: 2, h: 2, hp: 120, cost: { wood: 25 }, build: 7, slots: 2, up: { slots: 1 }, wet: true,
    desc: 'Suya en çok 3 kare uzağa kurulur. Taşçılar burada kil çıkarır. Kil, kerpiç ev, depo, kule ve duvar yapar.' },
  mine: { name: 'Maden', w: 2, h: 2, hp: 170, cost: { wood: 40, stone: 10 }, build: 9, slots: 2, up: { slots: 1 }, lode: true, gives: ['ore', 'coal', 'salt', 'gem', 'copper', 'sulfur', 'quartz'],
    desc: 'Bir maden yatağının ya da havzanın en çok 2 kare yanına kurulur, orada ne varsa onu çıkarır. Havzaların yalnız üst katmanına ulaşır.' },
  charcoal: { name: 'Kömürcü Ocağı', w: 2, h: 2, hp: 130, cost: { wood: 30, stone: 10 }, build: 7, slots: 1, up: { slots: 1 }, gives: ['coal'],
    desc: '3 odundan 2 kömür yakar. Yakında kömür yatağı yoksa işe yarar.' },
  smithy: { name: 'Demirci', w: 2, h: 2, hp: 200, cost: { wood: 40, stone: 30 }, build: 10, slots: 1, up: { slots: 1 }, age: 1,
    desc: 'Demirden balta, kazma, saban ve bekçi takımı döver, ezik takımı onarır. Tarifleri buluşlar açar. Sipariş verebilirsin, vermezsen eksik olanı yapar.' },
  smelter: { name: 'Dökümhane', w: 2, h: 2, hp: 220, cost: { wood: 40, stone: 45 }, build: 13, slots: 1, up: { slots: 1 }, age: 1, gives: ['iron'],
    desc: '2 cevher ve 1 kömürden 2 demir döker. Demir her akşam kuleleri donatır, %20 sert vururlar. Demirci demirden alet ve bekçi takımı yapar.' },
  herbalist: { name: 'Otacı Kulübesi', w: 2, h: 2, hp: 130, cost: { wood: 35 }, build: 7, slots: 1, up: { slots: 1 }, woods: true, gives: ['herb'],
    desc: 'Ağaçların yanına kurulur, çevresinde orman kaldıkça hızlı toplar. Şifalı ot hastaları iyileştirir.' },
  nursery: { name: 'Fidanlık', w: 2, h: 2, hp: 120, cost: { wood: 30 }, build: 7, slots: 1, up: { slots: 1 }, gives: ['fruit'],
    desc: 'Çevresine fidan diker: orman, elma, dut ya da ceviz. Meyveyi de toplar. Meyve ağacını oduncular kesmez.' },
  apiary: { name: 'Arılık', w: 2, h: 2, hp: 90, cost: { wood: 30 }, build: 6, gives: ['honey'],
    desc: 'Her sabah bal verir, 6 kare çevresindeki çiçekler arttıkça çoğalır. Yakındaki tarlalar %10 hızlı ürün verir. Kışın durur.' },
  weaver: { name: 'Dokuma Evi', w: 2, h: 2, hp: 160, cost: { wood: 45, stone: 5 }, build: 9, slots: 1, up: { slots: 1 }, gives: ['cloth'],
    desc: '2 yünden 1 kumaş dokur. Kumaş soğukta giysi olur: giyen odun yakmaz, daha az hastalanır.' },
  sunspire: { name: 'Güneş Kulesi', w: 3, h: 3, hp: 1400, cost: { wood: 60, stone: 60 }, build: 16, age: 1, wonder: true,
    desc: 'Karanlığı her sabah geri iter. Mücevher ister. Üç aşamada yükselir, köylüler malı depodan taşır.' },
  citadel: { name: 'Ulu Hisar', w: 3, h: 3, hp: 1400, cost: { wood: 60, stone: 60 }, build: 16, age: 1, wonder: true,
    desc: 'Kuleleri ve bekçileri güçlendirir. Demir ister. Üç aşamada yükselir, köylüler malı depodan taşır.' },
  forum: { name: 'Ulu Divan', w: 3, h: 3, hp: 1400, cost: { wood: 60, stone: 60 }, build: 16, age: 1, wonder: true,
    desc: 'Morali yükseltir, göçmen çeker. Kumaş ve altın ister. Üç aşamada yükselir, köylüler malı depodan taşır.' },
  lifetree: { name: 'Hayat Ağacı', w: 3, h: 3, hp: 1400, cost: { wood: 60, stone: 60 }, build: 16, age: 1, wonder: true,
    desc: 'Yaralıları iyileştirir, hastalığı azaltır. Ot, bal ve tahıl ister. Üç aşamada yükselir, köylüler malı depodan taşır.' },
  greatwheel: { name: 'Büyük Çark', w: 3, h: 3, hp: 1400, cost: { wood: 60, stone: 60 }, build: 16, age: 1, wonder: true,
    desc: 'Köydeki bütün işleri hızlandırır. Kömür ve demir ister. Üç aşamada yükselir, köylüler malı depodan taşır.' },
  sawmill: { name: 'Bıçkıhane', w: 2, h: 2, hp: 170, cost: { wood: 45, stone: 5 }, build: 10, slots: 1, up: { slots: 1 },
    desc: '3 odundan 2 tahta keser. Tahta, 3. seviye ve mancınık için gerekir.' },
  mason: { name: 'Taş Atölyesi', w: 2, h: 2, hp: 190, cost: { wood: 45, stone: 15 }, build: 10, slots: 1, up: { slots: 1 },
    desc: '3 taştan 2 kesme taş yontar. Sur, 3. seviye ve mancınık için gerekir.' },
  bakery: { name: 'Fırın', w: 2, h: 2, hp: 170, cost: { wood: 45, stone: 10 }, build: 10, slots: 1, up: { slots: 1 },
    desc: '4 tahıldan 2 ekmek pişirir. Bir ekmek bir köylüyü doyurur, yani tahıl iki kat yeter. Moral de artar.' },
  kitchen: { name: 'Aşevi', w: 2, h: 2, hp: 170, cost: { wood: 50, stone: 15 }, build: 10, slots: 1, up: { slots: 1 },
    desc: '3 tahıl ve 2 sebzeden 3 yahni pişirir. Yahni bozulmaz, sofrada hem tahıl hem sebze sayılır.' },
  smokehouse: { name: 'Tütsühane', w: 2, h: 2, hp: 170, cost: { wood: 45, stone: 15 }, build: 10, slots: 1, up: { slots: 1 },
    desc: '4 balıktan 2 tütsülenmiş balık yapar. Taze balık her gün bozulur, tütsülenmişi kışa kalır.' },
  dryer: { name: 'Kurutma Sergisi', w: 2, h: 2, hp: 110, cost: { wood: 30 }, build: 7, slots: 1, up: { slots: 1 },
    desc: '3 etten 3 kurutulmuş et yapar. Et yoksa sebze kurutur. Kurutulan yemek bozulmaz. Gece vardiyasında %50 hızlıdır.' },
  tavern: { name: 'Köy Odası', w: 2, h: 2, hp: 170, cost: { wood: 50, stone: 15 }, build: 10, seats: 8, up: { seats: 6 },
    desc: 'Köylüler akşam burada toplanır. Her sabah moral verir, acemiler ustalardan iş öğrenir. Komşu yolcular da önce buraya uğrar.' },
  school: { name: 'Okul', w: 2, h: 2, hp: 170, cost: { wood: 55, stone: 25 }, build: 11, desks: 6, up: { desks: 4 }, age: 1,
    desc: '6 çocuk ders alır. Her ders günü, büyüdüklerinde mesleklerine daha usta başlamalarını sağlar.' },
  well: { name: 'Çeşme', w: 1, h: 1, hp: 160, cost: { stone: 30 }, build: 6,
    desc: '9 kare içindeki evlerde hastalık %40 azalır, yangın daha çabuk söner.' },
  lantern: { name: 'Fener', w: 1, h: 1, hp: 60, cost: { wood: 8, stone: 2 }, build: 2, glow: 6,
    desc: 'Geceyi aydınlatır: 6 kare içindeki işler gece vardiyasında da sürer. Karanlığı durdurmaz.' },
  daisy: { name: 'Papatya', w: 1, h: 1, hp: 0, cost: { food: 1 }, build: 0, drag: true, bloom: 1, desc: 'İstediğin yere ek, üstünden yürünür. Evlerin çevresinde 5, 16 ve 36 çiçek her sabah moral verir.' },
  tulip: { name: 'Lale', w: 1, h: 1, hp: 0, cost: { food: 1 }, build: 0, drag: true, bloom: 2, desc: 'Kırmızı ve sarı laleler. Her çiçek köyün sabah moraline sayılır, kışın uyur.' },
  lavender: { name: 'Lavanta', w: 1, h: 1, hp: 0, cost: { food: 1 }, build: 0, drag: true, bloom: 3, desc: 'Mor lavanta sıraları. Her çiçek köyün sabah moraline sayılır, kışın uyur.' },
  rose: { name: 'Gül', w: 1, h: 1, hp: 0, cost: { food: 1 }, build: 0, drag: true, bloom: 4, desc: 'Pembe ve kırmızı güller. Her çiçek köyün sabah moraline sayılır, kışın uyur.' },
  sunflower: { name: 'Ayçiçeği', w: 1, h: 1, hp: 0, cost: { food: 1 }, build: 0, drag: true, bloom: 5, desc: 'Boylu ayçiçekleri. Her çiçek köyün sabah moraline sayılır, kışın uyur.' },
  wall: { name: 'Duvar', w: 1, h: 1, hp: 220, cost: { stone: 4 }, up: { tough: 0.6 }, build: 2, drag: true,
    desc: 'Düşmanı oyalar. Düşman en zayıf yeri arar.' },
  rampart: { name: 'Sur', w: 1, h: 1, hp: 650, cost: { block: 3 }, build: 4, up: { tough: 0.6 }, drag: true,
    desc: 'Duvarın üç katı sağlam. Var olan duvarın üstüne de çizilir.' },
  gate: { name: 'Kapı', w: 1, h: 1, hp: 160, cost: { wood: 8, stone: 4 }, build: 3, up: { tough: 0.6 },
    desc: 'Köylüler geçer, düşman kırmak zorunda kalır.' },
  barracks: { name: 'Kışla', w: 2, h: 2, hp: 260, cost: { wood: 45, stone: 25 }, build: 11, guards: 3, up: { guards: 1 },
    desc: '3 köylüyü bekçi yapar. Gündüz çalışır, gece nöbet tutup dövüşürler. Ağır yaralanan sığınağa çekilir. Nöbet yerini sen seçersin.' },
  archer: { name: 'Okçu Kulesi', w: 1, h: 1, hp: 200, cost: { wood: 30, stone: 12 }, build: 7, range: 6, damage: 10, cooldown: 0.9, up: { damage: 0.5, range: 0.5 },
    desc: 'Hızlı ve ucuz. Kalabalığa karşı iyi.' },
  ballista: { name: 'Balista', w: 2, h: 2, hp: 280, cost: { wood: 45, stone: 55 }, build: 13, range: 8.5, damage: 46, cooldown: 2.8, up: { damage: 0.5, range: 0.5 },
    desc: 'Yavaş ama ağır vurur. En sağlam düşmanı hedefler.' },
  catapult: { name: 'Mancınık', w: 2, h: 2, hp: 300, cost: { plank: 35, block: 30 }, build: 15, range: 9, damage: 36, splash: 1.6, cooldown: 4, up: { damage: 0.5, range: 0.5 },
    desc: 'En kalabalık yere kaya atar, çevresindeki her düşmanı vurur.' },
  cauldron: { name: 'Kızgın Kazan', w: 1, h: 1, hp: 340, cost: { wood: 20, stone: 30 }, build: 8, range: 2.4, damage: 18, splash: 2.4, around: true, cooldown: 2.2, up: { damage: 0.5, range: 0.3 },
    desc: 'Dibine gelen düşmanların hepsine birden kızgın yağ döker. Menzili çok kısa, duvarın hemen arkasına kur.' },
  frost: { name: 'Buz Kulesi', w: 1, h: 1, hp: 200, cost: { stone: 35, mana: 20 }, build: 9, age: 1, range: 6, damage: 4, splash: 1.8, slow: 2.6, cooldown: 2.4, up: { damage: 0.5, range: 0.5 },
    desc: 'Az hasar verir ama düşmanları topluca yarı hıza düşürür. Yanındaki kuleler daha çok atış yapar.' },
  spark: { name: 'Fırtına Kulesi', w: 2, h: 2, hp: 300, cost: { stone: 30, block: 20, mana: 50 }, build: 15, age: 2, range: 7.5, damage: 34, chain: 4, leap: 2.6, sees: true, mana: 0.5, cooldown: 2.6, up: { damage: 0.5, range: 0.5 },
    desc: 'Şimşeği dört düşmana sıçrar, gölgeleri karanlıkta da vurur. Her atışta yarım mana harcar.' },
  lookout: { name: 'Gözcü Kulesi', w: 1, h: 1, hp: 180, cost: { wood: 40, stone: 15 }, build: 8, age: 1, range: 5, up: { range: 1 },
    desc: 'Ateş etmez. Çevresindeki kuleler %20 hızlı atar ve gölgeleri görür. Tıklayınca bu gece kimlerin geleceğini söyler.' },
  banner: { name: 'Sancak', w: 1, h: 1, hp: 220, cost: { wood: 25, stone: 10 }, build: 6, range: 5, up: { range: 1 },
    desc: 'Yakınındaki bekçiler %25 sert vurur, %20 az yara alır. Kışlanın nöbet yerine dik.' },
  moat: { name: 'Hendek', w: 1, h: 1, hp: 100, cost: { wood: 4 }, build: 3, drag: true,
    desc: 'Düşman içinden yavaş geçer ama yıkamaz. Kulelerinin önüne kaz. Köylüler tahtadan yürür.' },
  light: { name: 'Işık Kulesi', w: 1, h: 1, hp: 150, cost: { wood: 20, stone: 20, mana: 10 }, build: 8, light: 6, up: { light: 1 },
    desc: 'Karanlığın girmesini engeller, mana harcayarak toprağı arındırır ve çekirdekleri yakar.' },
  trap: { name: 'Dikenli Tuzak', w: 1, h: 1, hp: 100, cost: { wood: 12, stone: 4 }, build: 4,
    desc: 'Üstünden geçen düşmanı yaralar ve yavaşlatır. Beş kez kapanır, sonra köylüler yeniden kurar.' },
  workshop: { name: 'Mucit Atölyesi', w: 2, h: 2, hp: 210, cost: { wood: 45, stone: 20 }, build: 11, slots: 1,
    desc: 'Köyün mucidi burada çalışır. Ona bir dert anlatabilir ya da kendi aklına geleni yapmasını beklersin. Denemeler her zaman beklendiği gibi bitmez.' },
  magetower: { name: 'Büyücü Kulesi', w: 2, h: 2, hp: 240, cost: { wood: 25, stone: 45, mana: 20 }, build: 14,
    desc: 'Mana işine en yatkın köylü burada büyücü olur. Büyüler onun gücüyle yapılır, her sabah da biraz mana getirir.' },
  runestone: { name: 'Rün Dikilitaşı', w: 1, h: 1, hp: 180, cost: { stone: 22, mana: 15 }, build: 9, age: 1, range: 6, up: { range: 1 },
    desc: 'Üstüne dört kadim ründen biri kazınır: Alev, Bereket, Kalkan ya da Yel. Farklı iki rün taşı yakın durunca aralarında Rün Bağı oluşur.' },
  beacon: { name: 'İşaret Kulesi', w: 1, h: 1, hp: 220, cost: { wood: 30, stone: 35, iron: 4 }, build: 11, age: 1, range: 9, up: { range: 1 },
    desc: 'Gece saldırı başladığında Hücum Borusu çalar: tüm kuleler %18 hızlı atar, bekçiler %18 sert vurur ve gölgeler açığa çıkar.' },
  sunmirror: { name: 'Güneş Aynası', w: 1, h: 1, hp: 140, cost: { wood: 16, stone: 24, mana: 10 }, build: 8, age: 1, range: 14, up: { range: 3 },
    desc: 'Ateşten, Işık Kulesinden ya da başka bir aynadan aldığı ışığı seçilen yöne huzme olarak yansıtır. İki huzme kesişirse Yakıcı Odak doğar; ön ayna kırılırsa arkası kararır.' },
  outpost: { name: 'Uç Ocağı', w: 2, h: 2, hp: 380, cost: { wood: 45, stone: 35, food: 20 }, build: 14, age: 1, housing: 8, cap: 120, depot: true, glow: 6, up: { housing: 4, cap: 60 },
    desc: 'Uzak havza ve kıyılarda ikincil ocak yakar: 8 köylüyü barındırır, yerel ambar olur ve ana köye İkmal Kervanı yollar. Yıkılırsa yerel stok yiter.' },
  riverport: { name: 'Nehir İskelesi', w: 2, h: 2, hp: 180, cost: { wood: 35, stone: 15 }, build: 10, bank: true, depot: true, age: 1, cap: 80, up: { cap: 50 },
    desc: 'Nehir kıyısına kurulur. Akıntıyla tomruk salı ve mavna, kışın donmuş nehirde buz kızağı yollar. Yukarıda kapalı baraj varsa mavnalar karaya oturur.' },
  siphon: { grid: true, name: 'Gölge Sifonu', w: 2, h: 2, hp: 240, cost: { stone: 30, iron: 8, mana: 15 }, build: 12, age: 1, range: 9, up: { range: 2 },
    desc: 'Canlı Karanlık Çekirdek, Çıban ya da olgun karanlıktan şebekeye bedava enerji, mana ve Gölge Özü çeker. Çekirdeği sömürmek gece saldırılarını kızdırır.' },
  aqueduct: { name: 'Su Kemeri', w: 1, h: 1, hp: 110, cost: { stone: 6, clay: 3 }, build: 3, drag: true, age: 1,
    desc: 'Taş kemerlerle suyu tepelere ve kurak yaylalara taşır. Nehir, kuyu, baraj ya da başka bir kemere bağlanınca 4 kare çevresini sular.' },
  decoy: { name: 'Yem Ateşi', w: 1, h: 1, hp: 150, cost: { wood: 14, coal: 6 }, build: 4, age: 1,
    desc: 'Geceleri 8 kare içindeki düşmanları kendine çeken sahte ocak. Düşmanlar onu kırınca alevli bir patlamayla çevresini kavurur ve katranlı hendeği tutuşturur.' },
  glassworks: { name: 'Cam Atölyesi', w: 2, h: 2, hp: 200, cost: { stone: 25, clay: 15, coal: 8 }, build: 11, age: 1,
    desc: 'Taş, kuvars ve kömürden Kristal Lens döker. Lensler Güneş Aynası, Gözlemevi, Deniz Feneri, Sera ve Işık Kulesine takılıp kalıcı optik güç verir.' },
  belltower: { name: 'Çan Kulesi', w: 1, h: 1, hp: 210, cost: { wood: 25, stone: 30, iron: 6 }, build: 12, age: 1,
    desc: 'Köyün ritmini ve alarmını yönetir: Şafak Çanı gündüz işi hızlandırır, Tehlike Çanı baskında bekçileri coşturur, Akşam İlahisi moral ve huzur verir.' },
  geothermal: { grid: true, name: 'Jeotermal Santral', w: 2, h: 2, hp: 280, cost: { block: 35, iron: 14, copper: 6 }, build: 18, age: 2,
    desc: 'Yakıtsız ve dumansız yeraltı buharı enerjisi üretir (22 güç; kaplıca ya da jeotermal çatlak yakınında 34) ve 10 kare çevresindeki evleri ısıtır.' },
  botanical: { name: 'Botanik Bahçesi', w: 2, h: 2, hp: 210, cost: { plank: 30, block: 20, herb: 8 }, build: 14, age: 2,
    desc: 'Cam kubbeli melez ekin bahçesi. Ayaz Buğdayı, Altın Yonca ya da Şifa Kökü yetiştirir; turist çeker ve mahalleyi güzelleştirir.' },
  siegeworks: { name: 'Kuşatma Atölyesi', w: 2, h: 2, hp: 250, cost: { plank: 35, block: 20, iron: 12 }, build: 16, age: 2,
    desc: 'Karanlık Hisar, Ordugâh ve Çıbanlara karşı Demirli Koçbaşı ve 2 günlük Saha Kalkanı üretir.' },
  alchemist: { name: 'Simya Mahzeni', w: 2, h: 2, hp: 200, cost: { wood: 35, stone: 30, herb: 8 }, build: 12, age: 1,
    desc: 'Ot, bal ve manadan taktik iksirler kaynatır: Cesaret İksiri, Taş Derisi İksiri ve Bereket Damlası.' },
  institute: { name: 'Araştırma Enstitüsü', w: 3, h: 2, hp: 420, cost: { block: 80, iron: 35, gold: 120 }, build: 24, age: 4, grid: true,
    desc: 'Elektriği varken araştırmayı %15 hızlandırır; Güneş Kalkanı Ağı, İklim Kubbesi ve Yıldız Dizisi büyük bilim projelerini kurar.' },
  mortar: { name: 'Ağır Havan', w: 2, h: 2, hp: 340, cost: { block: 35, iron: 16, coal: 12 }, build: 16, age: 2, range: 12.5, minRange: 3.5, damage: 58, splash: 2.2, cooldown: 5.2,
    desc: 'Surların üstünden 12,5 kareye geniş alan bombası atar (3,5 kare kör nokta). Tahrip, Işık ya da Kükürt mermisi seçilebilir.' },
  clockmaker: { name: 'Saatçi Atölyesi', w: 2, h: 2, hp: 210, cost: { plank: 25, iron: 12, gold: 40 }, build: 13, age: 2,
    desc: 'Hassas çarklarla atölyeleri (+%20) ya da mekanik kuleleri (+%12) hızlandırır, lüks cep saati ihraç eder ve günde bir Büyük Zemberek kurar.' },
  archive: { name: 'Arşiv Kulesi', w: 2, h: 2, hp: 260, cost: { block: 35, plank: 30, gold: 50 }, build: 15, age: 2,
    desc: 'Ölen ustaların birikimini kalıcı Arşiv Tomarlarına yazar; Bilim, Çıraklık ya da Vekayiname fermanları ilan eder.' },
  saltworks: { name: 'Tuzla', w: 2, h: 2, hp: 150, cost: { wood: 30, stone: 20, clay: 10 }, build: 10, age: 1, wet: true,
    desc: 'Suya yakın kurulur. Güneşle her sabah yenilenebilir tuz buharlaştırır, yemek bozulmasını %25 azaltır ve balığı/eti bozulmayan erzağa kürler.' },
  autohub: { name: 'Otomasyon Merkezi', w: 3, h: 2, hp: 400, cost: { block: 70, iron: 40, gold: 100 }, build: 22, age: 4, grid: true, cap: 120,
    desc: 'Elektriği varken yangın söndürür ve binaları otomatik onarır. Acil Müdahale, Sıfır Atık geri dönüşümü ya da Akıllı Şebeke modunda çalışır.' },
  starport: { name: 'Yıldız Limanı', w: 3, h: 3, hp: 500, cost: { block: 90, iron: 50, mana: 40, gold: 180 }, build: 28, age: 4, grid: true,
    desc: 'Elektriği varken stratosfere Gök Sondası fırlatır: harita sisini dağıtır, şöhret ve bilim getirir; 3 sonda Yıldız Çağını açar.' },
  device: { name: 'İcat', w: 2, h: 2, hp: 230, cost: {}, build: 10,
    desc: 'Mucitlerin yaptığı bir makine. Hangisini kuracağını açılan kutudan seç.' },
  cannon: { name: 'Topçu Kulesi', w: 2, h: 2, hp: 420, cost: { plank: 30, block: 40 }, build: 18, tech: 'powder', range: 10.5, damage: 78, splash: 1.5, cooldown: 4.2, up: { damage: 0.5, range: 0.5 },
    desc: 'Barutla gülle atar. En kalabalık yeri uzaktan döver.' },
  greenhouse: { name: 'Sera', w: 2, h: 2, hp: 130, cost: { plank: 30, block: 15 }, build: 13, slots: 2, tech: 'glasshouse', up: { slots: 1 },
    desc: 'Camın altında her mevsim yaz. 2 bahçıvan kışın ve kuraklıkta da bol sebze yetiştirir.' },
  engine: { grid: true, name: 'Buhar Makinesi', w: 2, h: 2, hp: 260, cost: { plank: 35, block: 45 }, build: 18, tech: 'steam',
    desc: 'Her sabah 12 odun yakar. Yandığı gün 10 kare içindeki atölyeler %60, şantiyeler %40 hızlanır.' },
  observatory: { name: 'Gözlemevi', w: 2, h: 2, hp: 220, cost: { wood: 60, block: 35 }, build: 16, tech: 'starmap',
    desc: 'Karanlığın Efendisi\'nin planlarının yarısını sabahtan görür. Araştırma %15 hızlanır.' },
  balloon: { name: 'Balon Direği', w: 2, h: 2, hp: 240, cost: { plank: 55, block: 15, mana: 30 }, build: 20, tech: 'flight', range: 15, damage: 46, splash: 2.2, cooldown: 6, sees: true, up: { damage: 0.5, range: 0.5 },
    desc: 'Direğe bağlı balon köyün üstünde süzülür. Çok uzağı görür, kalabalığın üstüne ateş bırakır.' },
  pole: { name: 'Güç Direği', w: 1, h: 1, hp: 90, cost: { wood: 12, stone: 2 }, build: 3, age: 1, grid: true,
    desc: 'Enerjiyi taşır. Başka direğe 9, makineye 5 kare uzaktan bağlanır. Yıkılırsa hattın arkası karanlıkta kalır.' },
  windmill: { name: 'Yel Değirmeni', w: 2, h: 2, hp: 190, cost: { wood: 60, stone: 20 }, build: 12, age: 1, grid: true,
    desc: 'Rüzgârdan bedava enerji üretir. Rüzgâr her gün değişir. Açık arazide ve tepede iyi döner, çevredeki ağaçlar keser.' },
  boiler: { name: 'Kömür Kazanı', w: 2, h: 2, hp: 240, cost: { wood: 30, stone: 50 }, build: 12, age: 1, grid: true,
    desc: 'İhtiyaç oldukça kömür yakıp enerji verir, kömür bitince odun yakar. Dumanı 5 kare içindeki evlerin moralini düşürür.' },
  flywheel: { name: 'Volan', w: 1, h: 1, hp: 200, cost: { plank: 15, iron: 6 }, build: 9, age: 2, grid: true,
    desc: 'Artan enerjiyi dönen ağır bir çarkta saklar, açık verince geri verir. Gündüz rüzgârını geceye taşır.' },
  reactor: { name: 'Mana Reaktörü', w: 2, h: 2, hp: 300, cost: { block: 40, iron: 12, mana: 40 }, build: 20, age: 2, grid: true,
    desc: 'Mana yakıp çok enerji üretir. Düşman yıkarsa patlar, çevresindeki herkese vurur. Köyün ortasına kurma.' },
  pump: { name: 'Su Pompası', w: 1, h: 1, hp: 130, cost: { wood: 25, stone: 20 }, build: 8, age: 1, grid: true, wet: true,
    desc: 'Suyun yakınına kurulur, 7 kare içindeki tarla ve bahçeler %35 hızlanır, kuraklıktan etkilenmez.' },
  autosaw: { name: 'Buharlı Testere', w: 2, h: 2, hp: 190, cost: { wood: 50, stone: 25 }, build: 12, age: 1, grid: true,
    desc: '6 kare içindeki ağaçları köylü olmadan keser, odun doğrudan depoya gider. Gece de durmaz.' },
  floodlight: { name: 'Projektör', w: 1, h: 1, hp: 110, cost: { wood: 20, stone: 15 }, build: 6, age: 1, grid: true,
    desc: 'Akşam yanar, 9 kare içinde gece vardiyası sürer ve kuleler gölgeleri görür. Karanlığın yayılmasını durdurmaz.' },
  drill: { name: 'Matkap', w: 2, h: 2, hp: 260, cost: { plank: 20, block: 20, iron: 8 }, build: 16, age: 2, grid: true,
    desc: 'Köylü olmadan 2 kare yakındaki maden yatağını, yoksa 5 kare içindeki kayaları kazar.' },
  automat: { name: 'Otomat', w: 1, h: 1, hp: 180, cost: { plank: 25, iron: 12 }, build: 14, age: 2, grid: true,
    desc: 'Demir kolları 3 kare içindeki en yakın iki atölyeyi köylü olmadan, gece gündüz çalıştırır.' },
  heater: { name: 'Isı Merkezi', w: 1, h: 1, hp: 200, cost: { block: 20, iron: 6 }, build: 12, age: 2, grid: true,
    desc: 'Soğuk günlerde 8 kare içindeki evleri ısıtır, oralarda oturanlar için odun yakılmaz.' },
  coil: { name: 'Yıldırım Bobini', w: 1, h: 1, hp: 240, cost: { block: 20, iron: 10, mana: 15 }, build: 15, age: 2, grid: true, range: 6.5, damage: 24, chain: 3, leap: 2.4, sees: true, cooldown: 1.6, up: { damage: 0.5, range: 0.5 },
    desc: 'Düşman yaklaşınca üç düşmana sıçrayan şimşek atar, gölgeleri de görür. Enerjisi kesilirse susar.' },
  tunnel: { name: 'Tünel Ağzı', w: 1, h: 1, hp: 300, cost: { wood: 25, stone: 40 }, build: 10, up: { tough: 0.6 },
    desc: 'İki ağız kur, en çok 10 kare arayla kendiliğinden bağlanırlar. Köylüler evlerin, kayaların ve yamaçların altından geçer. Suyun altından geçmez.' },
  passage: { name: 'Geçit', w: 1, h: 1, hp: 260, cost: { wood: 10, stone: 10 }, build: 4, up: { tough: 0.6 },
    desc: 'Üstü kapalı geçiş. Köylüler altından hızla geçer, düşman kırmak zorunda kalır. Yolu tıkayan bir karelik binanın yerine de kurulur.' },
  stop: { name: 'Durak', w: 2, h: 1, hp: 220, cost: { wood: 35, stone: 15 }, build: 8, tech: 'carts', depot: true, grid: true,
    desc: 'Araçların kalktığı yer, depo gibi yük de bırakılır. İki durak kur, birine tıklayıp ötekine hat çek. Araçlar uzaktaki malı köye getirir, köylüleri taşır.' },
  channel: { name: 'Arık', w: 1, h: 1, hp: 0, cost: { wood: 1 }, build: 0, drag: true, ditch: 1, tech: 'water',
    desc: 'Dereden ya da gölden başlat, tarlaya kadar çiz: çevresini nemli tutar, kuraklıkta da akar. Seli de keser. Üstünden yürünür.' },
  levee: { name: 'Set', w: 1, h: 1, hp: 0, cost: { stone: 2 }, build: 0, drag: true, ditch: 2,
    desc: 'Dere boyuna çizilen toprak yığını. Sel onu aşamaz, arkasındaki tarla ve evler kuru kalır. Üstünden yürünür.' },
  leanto: { name: 'Sundurma', w: 1, h: 1, hp: 70, cost: { wood: 14 }, build: 3, depot: true, cap: 15,
    desc: 'Küçük yük bırakma yeri. Uzak ormanın ya da kayalığın dibine kur: köylü yükü buraya bırakıp hemen işine döner.' },
  barrel: { name: 'Yağmur Fıçısı', w: 1, h: 1, hp: 60, cost: { wood: 12 }, build: 2,
    desc: 'İlkbahar ve sonbaharda dolar, 8 kova su tutar. Kuraklıkta köy buradan içer, tarlaya buradan su taşınır. 5 kare içindeki yangını çabuk söndürür.' },
  road: { name: 'Yol', w: 1, h: 1, hp: 0, cost: { stone: 1 }, build: 0, drag: true,
    desc: 'Köylüler iki kat hızlı yürür. Düşman da yolu sever.' },
};
for (const [id, d] of Object.entries({ ...CITY_BUILDINGS, ...MODERN_BUILDINGS, ...PIT_BUILDINGS })) BUILDINGS[id] = d;
applyCosts(BUILDINGS, PIT_COSTS.buildings);
Object.assign(WORTH, MODERN_WORTH, PIT_WORTH); Object.assign(CARE, MODERN_UPKEEP);
BUILDINGS.house.home = 0; // home: ev sayılır, en az bu sınıftan başlar

// Bina seviyeleri: up = seviye başına artış (damage oran, gerisi sayı). cost[i] = i. seviyeye geçişte ilk maliyetin katı.
// refined: 3. seviyede ham malzemenin yerine geçen işlenmiş malzeme ve oranı.
export const MATERIALS = { wood: { name: 'Ahşap', to: 'Ahşaba' }, clay: { name: 'Kerpiç', to: 'Kerpice' }, stone: { name: 'Taş', to: 'Taşa' } };
// Malzeme seçilebilen binalar; ilk satır varsayılandır. hp/work: can ve iş katsayısı, warm: evde kalan başına tasarruf edilen odun, cool: bozulma katsayısı.
export const RECIPES = {
  house: { wood: { cost: { wood: 40 }, text: 'Çabuk kurulur.' }, clay: { cost: { wood: 15, clay: 25 }, warm: 0.6, text: 'Kalın duvarı sıcak tutar: kışın %60 az odun.' }, stone: { cost: { wood: 15, stone: 40 }, hp: 1.7, work: 1.4, warm: 0.3, text: 'Çok sağlam, kışın %30 az odun.' } },
  storage: { wood: { cost: { wood: 45, stone: 10 }, text: 'Çabuk kurulur.' }, clay: { cost: { wood: 20, clay: 35 }, cool: 0.8, text: 'Serindir: taze yemek %20 yavaş bozulur.' }, stone: { cost: { wood: 20, stone: 50 }, hp: 1.7, work: 1.4, cap: 40, text: 'Çok sağlam, 40 fazla mal alır.' } },
  archer: { wood: { cost: { wood: 30, stone: 12 }, text: 'Çabuk kurulur.' }, clay: { cost: { wood: 15, clay: 25 }, hp: 1.25, text: 'Taş istemez, biraz daha sağlam.' }, stone: { cost: { wood: 10, stone: 42 }, hp: 1.7, work: 1.4, range: 0.5, text: 'Çok sağlam, menzili yarım kare uzun.' } },
  wall: { stone: { cost: { stone: 4 }, text: 'En sağlamı.' }, wood: { cost: { wood: 5 }, hp: 0.6, work: 0.6, text: 'Taş istemez, çok çabuk kurulur.' }, clay: { cost: { clay: 4 }, hp: 0.85, text: 'Taşı kulelere bırakır.' } },
};
// Hafif yangın: yalnızca ahşap yanar. chance: yaz sabahı olasılığı, burn: saniyede can payı, floor: yangının indirebildiği en düşük can, leap: bitişik binaya atlama.
export const FIRE = { chance: 0.35, time: 16, burn: 0.012, floor: 0.5, leap: 0.4, helpers: 3, douse: 3, mood: 3, coolest: 0.5 };
export const RAIN = { seasons: ['spring', 'autumn'], wear: 0.06, floor: 0.7, reach: 3 }; // reach: kil ocağının suya uzaklığı
export const LEVELS = { refinedFrom: 3, refined: { wood: ['plank', 0.5], stone: ['block', 0.5] }, max: 3, cost: [0, 0, 1.25, 1.75], hp: 0.35, work: 1.2, names: ['', '', ' II', ' III', ' IV', ' V'] };
// Şantiyedeki ağaç: inşaatçı speed kat hızlı keser, odunun keep payı depoya girer (gerisi taşınmadan ziyan olur).
export const CLEAR = { speed: 2.5, keep: 0.5 };
// Şantiyeye taşıma. load: bir sırt yükü, far: depo her bu kadar kare uzakta bir yük fazla, near: artan yükün bölüşüleceği uzaklık, crew: büyük şantiyede aynı anda taşıyan, skill: bırakılan yükün ustalığa katkısı (sn), free: taşınmadan ödenen.
export const SUPPLY = { load: 30, far: 8, near: 4, crew: 3, skill: 1, free: ['gold', 'mana'] };
// Ambarcı. of: baktığı depolar, from: gereken yetişkin, per: bu kadar yetişkine bir ambarcı daha, neat: düzenli sayılma eşiği, start: altına inince toplanır, time: baştan toplama emeği (sn),
// wear/fade: yük ve gün başına bozulma, room: düzenli deponun ek yeri, thrift: bırakılan malın dökülmeyip köye kalan fazlası, cartSite/cartBuild: şantiyeye el arabasıyla yürüyüş çarpanı, fresh/cool: düzenli ve yiyeceğe ayrılmış depoda bozulmanın azalması, craft: near kare içindeki atölyenin hızı,
// load/least: depodan depoya yük, cart: rütbe başına fazla yük, gain: öne taşımanın kazandırması gereken yol, deep: ayrılmış deponun bir maldan alacağı en çok (sınırının katı), short: malı yetmeyen deponun yol cezası,
// count/day: sayımın emeği ve bir günün saniyesi, soon/quiet: bu günden az kalınca haber, aynı mal için susulan gün, chase: fare kovalama emeği.
export const STORE = {
  of: ['storage', 'coldstore', 'harbor'], from: 12, per: 15, neat: 0.5, start: 0.7, time: 26, wear: 0.004, fade: 0.08, room: 0.15, thrift: 0.1, cartSite: 1.4, cartBuild: 1.8, fresh: 0.25, cool: 0.5, craft: 0.1, near: 8,
  load: 60, least: 25, cart: 0.15, gain: 6, deep: 1.5, short: 30, count: 5, day: 345, soon: 2.5, quiet: 3, warn: ['wood', 'stone', 'food'], chase: 5, skill: 3,
  rats: { from: 6, food: 60, chance: 0.35, eat: 0.05, most: 12, max: 3 }, cat: { after: 2, chance: 0.12, mood: 3 },
  sorts: ['food', 'build', 'ware'], auto: ['food', 'ware'], names: { food: 'yiyecek', build: 'yapı malzemesi', ware: 'maden ve zanaat malı' },
  text: { food: 'Düzenliyken burada yemek yarı yarıya geç bozulur.', build: 'Düzenliyken buradan şantiyeye mal götüren %80 hızlı yürür.', ware: 'Düzenliyken yakındaki atölyeler %10 hızlı çalışır.' },
};
// Kurulma adımları. pace: sürüklenmeyen binaların emek çarpanı, from: adımın başladığı ilerleme, kinds: türün adım takımı (yazmayan 'house').
export const BUILD = {
  pace: 1.3,
  steps: {
    house: { names: ['Temel atılıyor', 'İskelet kuruluyor', 'Duvarlar örülüyor', 'Çatı kapatılıyor'], from: [0, 0.22, 0.45, 0.76] },
    flat: { names: ['Yer işaretleniyor', 'Toprak hazırlanıyor', 'Son işler yapılıyor'], from: [0, 0.25, 0.6] },
    span: { names: ['Ayaklar çakılıyor', 'Kirişler uzatılıyor', 'Döşeme kaplanıyor'], from: [0, 0.35, 0.65] },
    wall: { names: ['Temel atılıyor', 'Gövde örülüyor'], from: [0, 0.35] },
  },
  kinds: { farm: 'flat', garden: 'flat', pen: 'flat', graveyard: 'flat', claypit: 'flat', trap: 'flat', moat: 'flat', bridge: 'span', dam: 'span', deck: 'span', dock: 'span', harbor: 'span', wall: 'wall', rampart: 'wall', gate: 'wall', passage: 'wall', tunnel: 'wall', pole: 'wall', pump: 'wall', floodlight: 'wall', stop: 'flat', flywheel: 'wall', automat: 'wall', heater: 'wall', coil: 'wall', lantern: 'wall', monument: 'wall', well: 'wall', banner: 'wall', runestone: 'wall', beacon: 'wall', park: 'flat', streetlamp: 'wall' },
};
export const REBUILD = { off: 'Kapalı', walls: 'Duvarlar', all: 'Hepsi' }; // gece yıkılanın sabah kendiliğinden plana girmesi
export const PLAN = { max: 300, every: 0.5, clearFirst: 30 }; // clearFirst: planlı ağaç ve kayanın iş seçimindeki önceliği (kare)
// Harita katmanları. good/bad: 1 ve -1 değerlerinin rengi.
// Nehir. near: köye uzaklığı, flow: mevsim akışı, reach: nemin yayıldığı kare, bonus: suyun dibindeki toprağın kazancı, wet: kuraklığa dayanan nem, ford: geçitte yürüme ağırlığı.
export const RIVER = { near: 12, flow: { spring: 1.3, summer: 0.7, autumn: 1, winter: 0.6 }, drought: 0.5, reach: 4, bonus: 0.3, wet: 2, ford: 2 };
// Baraj. fill/drain/leak: günlük doluluk değişimi, spill/ebb: taşma ve çekilme sınırı, wave: sel için en az doluluk, hit: dolu göletin seli, below/boost: açık kapağın aşağıdaki etkisi.
export const DAM = { length: 8, fill: 40, drain: 60, leak: 5, spill: 50, ebb: 35, wave: 50, hit: 90, speed: 12, width: 2.2, slow: 5, below: 12, boost: 0.8 };
export const MILL = { reach: 8, fx: 0.35, max: 0.5 };
// Tepe. count: harita boyutuna göre sayı, size: yarıçap, range: tepedeki kulenin menzil kazancı, ramp: rampada yürüme ağırlığı.
export const HILL = { count: { 64: 2, 96: 4, 128: 7, 192: 13, 256: 20, 384: 40, 512: 60, 768: 90, 1024: 120 }, size: [4, 5.4], range: { ballista: 2, lookout: 2, other: 1.5 }, ramp: 2, pace: 1.8 };
// Görülecek yerler. reach: etkilediği uzaklık, near: kurarken çıkan ipucu, uses: yararlanan binalar, short: bulununca söylenen cümle.
export const SIGHTS = {
  elder: { w: 1, h: 1, solid: true, reach: 6, uses: ['house'], max: 3, joy: 3, near: 'her sabah moral verir', short: 'Yakınına kurulan evler morali artırır.', text: 'Köyden yaşlı bir ağaç. Kesilmez. 6 kare içindeki evler her sabah moral verir, düğünler altında yapılır.' },
  spring: { w: 2, h: 2, solid: true, reach: 4, uses: ['infirmary'], fx: 2, near: 'iki kat hızlı iyileştirir', short: 'Yanına Şifahane kurarsan iki kat hızlı iyileştirir.', text: 'Yer altından sıcak su çıkar, kışın da donmaz. 4 kare içindeki Şifahane iki kat hızlı iyileştirir.' },
  iron: { w: 1, h: 1, solid: true, reach: 8, uses: ['mason'], fx: 0.08, max: 3, near: 'kuleler ve bekçiler %8 sert vurur', short: 'Yanına Taş Atölyesi kurarsan kuleler ve bekçiler güçlenir.', text: 'Kayanın içinde demir var. 8 kare içinde bir Taş Atölyesi olursa bütün kuleler ve bekçiler %8 sert vurur. En çok üç damar sayılır.' },
  reeds: { w: 1, h: 1, reach: 5, food: 8, wood: 4, slow: 0.65, short: 'Yakınında bir bina olursa her sabah yumurta ve saz gelir.', text: 'Kuşların yuvası. 5 kare içinde bir binan varsa her sabah 8 yemek ve 4 odun gelir, kışın yalnız odun. İçinden geçen düşman yavaşlar.' },
};
// Sis. clear: baştan açık alan (çekirdek uzaklığına göre), diğerleri görüş yarıçapı, mood: bir yer bulununca gelen moral.
export const FOG = { clear: -6, most: 22, walker: 5, rider: 9, building: 7, mood: 3 };
export const PLACE_NAMES = {
  hill: ['Kartal Tepesi', 'Rüzgârlı Tepe', 'Şahin Tepesi', 'Kekikli Tepe', 'Çoban Tepesi', 'Yıldız Tepesi', 'Ardıçlı Tepe', 'Kınalı Tepe', 'Gözcü Tepesi'],
  river: ['Gökçesu', 'Ay Irmağı', 'Delisu', 'Karaca Çayı', 'Uzun Irmak', 'Serin Çay'], ford: ['Söğütlü Geçit', 'Taşlı Geçit', 'Kavaklı Geçit', 'Sığır Geçidi', 'Kumlu Geçit', 'Balıkçı Geçidi'],
  forest: ['Baykuş Ormanı', 'Sessiz Orman', 'Tilki Ormanı', 'Mantarlı Orman'], lake: ['Ayna Gölü', 'Turna Gölü', 'Derin Göl'], sea: ['Martı Denizi', 'Mavi Körfez', 'Yakamoz Denizi'],
  elder: ['Ulu Çınar', 'Dede Meşe', 'Koca Çınar'], spring: ['Buğulu Ilıca', 'Ay Ilıcası', 'Sıcak Pınar'], iron: ['Kızıl Damar', 'Demirkaya', 'Pas Kayası', 'Kara Damar', 'Örs Kayası'], reeds: ['Turna Sazlığı', 'Kurbağalı Sazlık', 'Ördek Sazlığı', 'Yeşil Sazlık', 'Balıkçıl Sazlığı'],
};
// Patikalar. step: her adımın izi, at: iz ve patika eşiği, pace: yürüme maliyeti, fade: sabah kalan pay, detour: bundan uzun dolanan yere geçit önerilir
export const TRAIL = { step: 3, most: 250, at: [60, 150], pace: [1, 0.85, 0.7], fade: 0.8, detour: 9 };
export const QUOTA = 8; // bir adımda en çok kaç iş, kaç yol araması
// Enerji. span: direkler arası, reach: direk ile makine arası uzaklık, wear: günde yıpranma payı (floor'un altına inmez, worn'un altında yarım güç), store/rate: volanın sığası ve akışı.
export const GRID = { span: 9, reach: 5, tick: 0.5, least: 0.12, wind: { spring: 1, summer: 0.8, autumn: 1.1, winter: 1.15 }, lull: 0.4, high: 1.25, store: 900, rate: 14, woodLeft: 50, manaLeft: 15, wear: 0.06, floor: 0.55, worn: 0.6, smoke: 5, cough: 4, blast: 3.5, blastFoe: 170, blastFolk: 22, blastHome: 90, push: { use: 1.8, pace: 1.5, wear: 2 } }; // push: yoğunlaştırılan makinenin enerji, hız ve yıpranma çarpanı
// make: en çok üretim, per: bir birim yakıtın verdiği enerji (güç × sn); yakıtsız kaynakta yoktur
export const SOURCE = { windmill: { make: 9 }, mill: { make: 7 }, dam: { make: 22 }, engine: { make: 18 }, boiler: { make: 13, per: 360 }, reactor: { make: 30, per: 180 }, siphon: { make: 26 }, geothermal: { make: 34 }, ...MODERN_SOURCE };
// use: istediği güç, time/yield: bir işin süresi ve ürünü, reach: yetiştiği yer
export const MACHINE = { ...PIT_MACHINE, pump: { fast: true, use: 3, reach: 7, water: 3, fx: 0.35 }, autosaw: { fast: true, use: 4, reach: 6, time: 5, yield: 2 }, floodlight: { use: 2, reach: 9 }, drill: { fast: true, use: 6, reach: 5, time: 6, yield: 2 }, automat: { fast: true, use: 5, reach: 3, most: 2, pace: 0.9 }, heater: { use: 6, reach: 8 }, coil: { fast: true, use: 7 }, stop: { use: 0 }, watertower: { use: 4 }, ...MODERN_MACHINE }; // stop: tramvayın gücü, useOf hesaplar
// Ulaşım. from: uzak depo kuralının geçerli olduğu en küçük harita, local: köyden bu kadar uzağı "uzak" sayılır, lone: hatsız uzak depodan ulaşan pay, hold: durakta bekleyebilen mal,
// ride: bundan kısa yolda araca binilmez, load: durakta bekleme, lay: saniyede döşenen ray, bite/fix/hp: düşman hasarı ve onarım, gives/takes/spare/warm: komşuyla günlük takas, rich: uzak yatağın zenginliği.
export const ROUTE = { post: 1.15, from: 128, local: 26, lone: 0.5, hold: 300, ride: 18, load: 4, lay: 2.5, most: 4, patience: 45, hp: 60, bite: 14, fix: 45, trust: 10, gives: 10, spare: 30, takes: { cart: 16, steam: 28, tram: 36, lorry: 30, metro: 44 }, warm: 2, rich: 3 };
// speed: kare/sn (araba yolda iki kat hızlıdır), rail: kare başına ray maliyeti, power: istediği enerji, coal: bir kömürle gittiği saniye, night: gece çalışır
// Komün: from: en az yetişkin, goals.per: kişi başına günlük pay (build: kaç kişiye bir bina), stretch: dünkünün kaç katı, late: hedef bu saate dek değişir, pace/pull: ortak hedefin hızı ve çekimi, unity: tam birlikte herkesin ek hızı,
// cook/care: aşçı ve bakıcının vakti, time: nöbet işinin süresi, pot: ortak aşın tasarrufu, nurse: bakıcının çocuğa günlük öğrettiği, gain: ev değişimi için en az kazanç (kare), friend: dostla oturmanın kare karşılığı
export const COMMUNE = { from: 6, goals: { food: { name: 'yemek', icon: 'food', per: 7 }, wood: { name: 'odun', icon: 'wood', per: 5 }, stone: { name: 'taş', icon: 'stone', per: 4 }, build: { name: 'inşaat', icon: 'tool', per: 6 } }, stretch: 1.1, late: 90, pace: 1.05, pull: 1.12, unity: 0.04, proud: 75, mood: 1, joy: 2, cook: 42, care: 95, time: 12, pot: 0.96, kids: 2, nurse: 8, gain: 9, friend: 5 };
// Su ihtiyacı: last: kanmış köylü kaç saniyede susar, want: bu payın altında su arar, pass/by: yük bıraktığı yerin by kare yakınında su varsa ayaküstü içer, far: suya en çok yürüyeceği yol, flask: ocakta mataradaki pay,
// weak: susuzun iş hızı, lively: kanmışın iş hızı, jug/head: küpün boyu, low: küp bu payın altına inince doldurulur, load: bir gidişte gelen içim, per: bir birim çeşme suyu kaç içim
export const DRINK = { last: 330, want: 0.3, pass: 0.7, by: 3, far: 34, retry: 25, time: 1.4, fresh: 0.75, lively: 1.03, weak: 0.88, flask: 0.05, toil: 1.25, hot: 1.3, cool: 0.8, drought: 1.3, jug: 12, head: 0.6, low: 0.5, load: 10, fill: 2.5, per: 8, from: 5, woe: 1.5, many: 0.25, mood: 2, ear: 4 };
// Dışarı giden yük: gain: hat kaç kare kazandırıyorsa kullanılır, grab: köy durağına bu kadar yakın depodan araç kendi yükler, least: bundan az mal için sefere çıkılmaz
export const FREIGHT = { gain: 18, grab: 8, least: 6 };
export const VEHICLES = {
  cart: { name: 'At Arabası', tech: 'carts', needs: 'El Arabası', cost: { wood: 50 }, speed: 3.2, cargo: 40, seats: 4, text: 'Ray istemez. Taş yolda iki kat hızlı gider, gece durur.' },
  steam: { name: 'Buharlı Katar', tech: 'rails', needs: 'Raylı Yol', cost: { plank: 15, iron: 6 }, rail: { wood: 0.8, stone: 0.4 }, speed: 7.5, cargo: 110, seats: 10, coal: 40, night: true, text: 'Raydan gider, giderken kömür yakar, kömür yoksa odun. Gece de çalışır.' },
  tram: { name: 'Elektrikli Tramvay', tech: 'electric', needs: 'Elektrikli Hat', cost: { plank: 15, iron: 10 }, rail: { wood: 0.8, stone: 0.4 }, speed: 11, cargo: 150, seats: 16, power: 4, night: true, text: 'En hızlısı. Raydan gider, duraklarından biri enerji hattına bağlı olmalı.' },
  ...MODERN_VEHICLES,
};
export const TUNNEL = { reach: 10, pace: 2 }; // reach: ağızlar arası en uzun yol, pace: yer altında yürüme hızı
export const LAYERS = {
  defence: { name: 'Savunma', good: [70, 150, 255], bad: [0, 0, 0], text: 'Mavi: kule yetişiyor, koyulaştıkça daha çok hasar. Boş: hiçbir kule yetişmiyor.' },
  threat: { name: 'Saldırı yolu', good: [240, 175, 70], bad: [226, 60, 45], text: 'Bu gece düşmanın beklenen yolu. Kırmızı yerde kule yok, turuncu yerde var.' },
  light: { name: 'Işık', good: [255, 225, 130], bad: [190, 70, 160], text: 'Sarı: karanlık giremez, kuleler gölgeleri görür. Mor: bozulmuş toprak.' },
  haul: { name: 'Depolar', good: [70, 225, 205], bad: [0, 0, 0], text: 'Turkuaz: yük kısa yoldan depoya gider. Boş: köylüler çok yürür.' },
  paths: { name: 'Geçişler', good: [240, 190, 90], bad: [226, 60, 45], text: 'Sarı: köylülerin çok yürüdüğü yerler. Kırmızı: buraya Geçit kurarsan yol kısalır.' },
  power: { name: 'Enerji', good: [255, 214, 90], bad: [226, 60, 45], text: 'Sarı: buraya kurulan makine hatta bağlanır. Kırmızı: hattın enerjisi yetmiyor.' },
  damp: { name: 'Verim', good: [90, 200, 90], bad: [0, 0, 0], text: 'Yeşil: suya yakın toprak. Tarla ve bahçe %30\'a kadar hızlı ürün verir. Boş: her zamanki verim.' },
  worth: { name: 'Mahalle', good: [110, 220, 120], bad: [226, 90, 60], text: 'Yeşil: değerli mahalle, evler burada sınıf atlar. Kırmızı: duman, koku ve gürültü.' },
  tracks: { name: 'Gecenin izi', good: [70, 225, 205], bad: [226, 60, 45], text: 'Turkuaz: kulelerin ve bekçilerin düşman devirdiği yerler. Kırmızı: düşmanın yürüdüğü ve yapıların zorlandığı hat.' },
  air: { name: 'Hava kalitesi', good: [100, 225, 170], bad: [165, 110, 85], text: 'Yeşil: orman, park ve yeşil alanların temizlediği hava. Kahverengi: kazan, fabrika ve dumanlı tesislerin is bulutu.' },
  heat: { name: 'Isı ve rüzgâr', good: [255, 165, 70], bad: [100, 175, 240], text: 'Turuncu: ocak, fırın, jeotermal ve rüzgâr gölgesiyle ısınan kareler. Mavi: açık ayaz ve rüzgâra maruz yerler.' },
  soil: { name: 'Toprak verimi', good: [130, 215, 95], bad: [215, 90, 65], text: 'Yeşil: dinç tarla, su kemeri, kül ve gübreli bereketli toprak. Kırmızı: yorgun tarla ya da çürümüş arazi.' },
  optics: { name: 'Optik ağ', good: [255, 225, 110], bad: [165, 70, 210], text: 'Altın: Güneş Aynası huzmeleri ve Yakıcı Odak noktaları. Mor: ışıksız kopuk ayna, karanlık çıban ya da derin kabuk.' },
  battle: { name: 'Savaş tarihi', good: [110, 220, 150], bad: [235, 65, 65], text: 'Yeşil: kule ve bekçilerin tarih boyunca en çok düşman kırdığı cepheler. Kırmızı: en çok gedik ve bina hasarı alınan zayıf hatlar.' },
  names: { name: 'Yerler', good: [240, 210, 120], bad: [0, 0, 0], text: 'Yer adları ve bulduğun özel yerler. Sisli yere tıklayıp gözcü yollayabilirsin.' },
};
export const TAINT = { from: 4, grow1: 0.28, grow2: 0.22, cystFrom: 5, cystChance: 0.45, maxCysts: 4, minCenter: 13, cystGap: 10, cystHp: 140, dimReach: 9, dim: 1, burnDps: 9, party: 2, burst: 3.5, mana: 12, gem: 1, mood: 4, veinChance: 0.35, veinMana: 2, veinGem: 0.14 };
export const SEA = { fogReach: 18, fishPace: 1.25, shipEvery: 2, beaconBonus: 1.25, ghostFrom: 8, ghostChance: 0.3, ghostHp: 240, beaconWeak: 0.55, ghostRange: 8, ghostDmg: 16, shotEvery: 3.2, boardEvery: 18, lootGold: 25, lootMana: 15 };
export const VOYAGES = {
  coral: { name: 'Mercan Adaları', days: 2, crew: 2, cost: { food: 20, plank: 8 }, text: 'Sığ kayalıklardan bol balık, mücevher ve şifalı ot getirir.' },
  wreck: { name: 'Sisli Batık Boğazı', days: 2, crew: 3, cost: { food: 26, plank: 12 }, text: 'Eski kadırga enkazlarını arar: demir, altın, mana ve kadim bilgi şansı.' },
  trade: { name: 'Uzak Kıyı Limanları', days: 3, crew: 2, cost: { food: 24, plank: 10, cloth: 6 }, text: 'Deniz aşırı ticaret yapar: bol altın ve komşu halklarla dostluk getirir.' },
};
export const WINDS = ['Doğu Yeli', 'Keşişleme Yeli', 'Kıble Yeli', 'Lodos Yeli', 'Batı Yeli', 'Karayel Esintisi', 'Kuzey Rüzgârı', 'Poyraz Yeli'];
export const STARS = [
  { id: 'sheaf', name: 'Bereket Başağı', key: 'farm', fx: 0.1, text: 'tarla ve bahçe hasadı hızlanır' },
  { id: 'anvil', name: 'Demir Örs', key: 'tower', fx: 0.08, text: 'savunma kuleleri daha sert vurur' },
  { id: 'lantern', name: 'Kuğu Feneri', key: 'mana', fx: 0.12, text: 'tapınak duaları daha çok mana verir' },
  { id: 'shepherd', name: 'Çoban Takımı', key: 'pace', fx: 0.07, text: 'köylüler daha çevik yürür' },
];
export const SKY = { from: 5, eclipseFrom: 10, eclipseChance: 0.09, eventChance: 0.24, blizzardHeat: 1.25, blizzardPace: 0.85, blizzardWind: 1.45, tempestWind: 1.25, stormCharge: 160, tickCharge: 4, coilBoost: 1.25, eclipseSolar: 0.2, eclipseMana: 1.6, bloomFarm: 1.2, bloomMood: 4 };
export const SKY_EVENTS = {
  blizzard: { name: 'Kara Kış Tipisi', text: 'Rüzgâr türbinleri coşar ama taş yol dışında yürümek zorlaşır, akşam yakacak ihtiyacı artar.', warn: 'Odun ve kömür ayır, ana hatlara taş yol döşe.' },
  tempest: { name: 'Yıldırım Fırtınası', text: 'Yangınları söndürür, volanları yıldırım gücüyle doldurur ve Elektrik Kulelerini güçlendirir.', warn: 'Volan ve Elektrik Kulesi hatlarını açık tut.' },
  eclipse: { name: 'Kızıl Tutulma', text: 'Güneş kararır: Güneş Tarlaları yavaşlar ama tapınak ve büyü manası %60 coşar.', warn: 'Enerji için volan ya da yakıt hazırla, manayı değerlendir.' },
  bloomwind: { name: 'Bereket Meltemi', text: 'Ilık polen rüzgârı meyveleri olgunlaştırır, tarlaları hızlandırır ve köye neşe verir.', warn: 'Tarla ve fidanlık işlerine öncelik ver.' },
};
export const DYNASTY = { need: 9, max: 3, heirStep: 0.05, heirMax: 3, heroNights: 8, heroMood: 4, heroSelf: 1.15, heroNear: 1.12, auraReach: 4.5 };
export const DYNASTY_KINDS = {
  martial: { name: 'Savaşçı Boy', fx: 0.1, text: 'dövüş gücü +%10' },
  craft: { name: 'Zanaatkâr Boy', fx: 0.1, kinds: ['craft', 'build'], text: 'üretim ve inşaat +%10' },
  earth: { name: 'Toprak Boyu', fx: 0.1, kinds: ['food', 'wood', 'stone', 'herd'], text: 'hasat ve toplama +%10' },
  lore: { name: 'Bilge Boyu', fx: 0.12, kinds: ['lore', 'mana', 'heal'], text: 'bilim ve mana +%12' },
};
export const HERO_TITLES = {
  warden: 'Bekçi Deviren',
  root: 'Kök Kıran',
  shadow: 'Gölge Avcısı',
  vigil: 'Şafak Kalkanı',
};
export const GUILD_CFG = { minMembers: 2, dailyXp: 5, dues: 2, mwMorale: 65, mwChance: 0.22, mwMood: 5, worth: 2.5, worthReach: 11, charm: 4, festFood: 25, festGold: 10, festMood: 8, halls: ['tavern', 'library', 'shrine', 'townhall', 'theatre', 'hotel', 'monument'] };
export const GUILDS = {
  smiths: { name: 'Demirciler Loncası', trades: ['craft', 'stone'], key: 'smith', fx: 0.08, text: 'üretim ve taşçılık +%8, her sabah bir çırağa ders' },
  builders: { name: 'Yapıcılar Loncası', trades: ['build', 'wood'], key: 'build', fx: 0.1, text: 'inşaat hızı +%10, her sabah bir çırağa ders' },
  merchants: { name: 'Tüccarlar Loncası', trades: ['food', 'herder', 'fisher', 'gardener', 'store'], key: 'trade', fx: 0.15, text: 'çarşı el işi bolluğu ve Pazar varken +2 altın aidat' },
  scholars: { name: 'Bilgeler Loncası', trades: ['lore', 'mana', 'heal'], key: 'lore', fx: 0.1, text: 'araştırma hızı +%10, her sabah bir çırağa ders' },
};
export const MASTERWORKS = [
  { id: 'epic', name: 'Ateş Destanı' },
  { id: 'astrolabe', name: 'Şafak Usturlabı' },
  { id: 'carpet', name: 'Altın Başak Halısı' },
  { id: 'relief', name: 'Gölge Kıran Kabartması' },
  { id: 'fresco', name: 'Yıldızlı Kubbe Nakşı' },
  { id: 'banneret', name: 'Gümüş İlmek Sancağı' },
];
export const MOAT = { pace: 0.6, cost: 2 }; // pace: içindeki düşmanın hızı, cost: düşmanın yol hesabındaki ağırlığı
export const LOOKOUT = { haste: 1.2 }, BANNER = { fury: 1.25, armor: 0.8 };
export const AIMS = { front: 'En öndeki', strong: 'En sağlam', weak: 'En zayıf' }; // tek hedefli kulelerin seçimi
export const TRAP = { damage: 40, slow: 2.5, slowTo: 0.5, wear: 0.2, cooldown: 1.2 };

// tell: tür ilk kez saldırı planına girince söylenir.
export const ENEMIES = {
  crawler: { name: 'Sürüngen', hp: 30, speed: 1.35, dps: 6, budget: 1, from: 1 },
  runner: { name: 'Koşucu', hp: 20, speed: 2.7, dps: 5, budget: 1.4, from: 3 },
  brute: { name: 'Hantal', hp: 170, speed: 0.85, dps: 22, budget: 5, from: 4 },
  corruptor: { name: 'Çürüten', hp: 55, speed: 1.1, dps: 4, budget: 2.5, from: 4 },
  spitter: { name: 'Tüküren', hp: 42, speed: 1.1, dps: 9, range: 4.5, budget: 3, from: 6 },
  burrower: { name: 'Kazıcı', hp: 48, speed: 1.15, dps: 9, budget: 2.5, from: 7, tell: 'Kazıcılar duvarın ve kapının altından geçer. Tuzak ve kule gerekir.' },
  shade: { name: 'Gölge', hp: 36, speed: 1.5, dps: 9, budget: 2.5, from: 9, tell: 'Gölgeleri kuleler ancak ışıkta görür. Kulelerinin yanına ışık kulesi dik.' },
  drowned: { name: 'Boğulmuş', hp: 55, speed: 1.2, dps: 9, budget: 2.5, from: 5, sea: true, tell: 'Boğulmuşlar denizden kıyıya çıkar. Sarı işaretli kıyıya da kule dik.' },
  raider: { name: 'Akıncı', hp: 60, speed: 1.6, dps: 9, budget: 3, from: Infinity, tell: 'Akıncılar düşman komşudan gelir. Sabaha sağ kalan her biri ambardan mal kaçırır.' },
  wing: { name: 'Kanatlı Gölge', hp: 42, speed: 1.9, dps: 8, budget: 3.5, from: 11, flies: true, tell: 'Kanatlı gölgeler duvar ve hendeğin üstünden uçar. Tepedeki kuleler ve Balon Direği onlara çok ağır vurur.' },
  sapper: { name: 'Lağımcı', hp: 58, speed: 1.3, dps: 14, budget: 4, from: 12, tell: 'Lağımcılar duvarlara iki kat vurur ve yıkılırken yanındaki suru sarsar. Yaklaşmadan durdur.' },
  herald: { name: 'Karanlık Sancaktar', hp: 95, speed: 1.0, dps: 6, budget: 4.5, from: 13, tell: 'Karanlık Sancaktar yanındaki tüm yaratıkları hızlandırır ve güçlendirir. Önce onu devir.' },
  warden: { name: 'Çekirdek Bekçisi', hp: 750, speed: 0.75, dps: 0, budget: 99, from: Infinity, tell: 'Yaşadığı sürece çekirdeği zarar görmez. Çevresindeki her şeye birden vurur.' },
};
export const WARDEN = { wakeAt: 0.5, reach: 2, every: 2.4, building: 42, villager: 15, mana: 40, mood: 8 };

export const CORE = { hp: 700, count: 3, startRadius: 3, burn: 2.4, defendEvery: 12.5 };
export const SPREAD = { day: 23, night: 6 }; // çekirdek başına kaç saniyede bir kare
export const PURIFY = { every: 1.6, mana: 0.5 };

export const SPELLS = {
  lightning: { name: 'Yıldırım', mana: 14, radius: 2, power: 70, key: 'Q', desc: 'Alandaki düşmanlara ağır hasar.' },
  mend: { name: 'Şifa', mana: 12, radius: 3, power: 90, key: 'E', desc: 'Alandaki köylüleri iyileştirir, binaları onarır.' },
  purify: { name: 'Arındır', mana: 18, radius: 2.5, power: 0, key: 'R', desc: 'Alandaki karanlığı anında siler.' },
};

export const JOB_KINDS = ['build', 'food', 'wood', 'stone', 'mana', 'lore', 'craft', 'heal', 'herd', 'store'];
// Bir işin birden çok mesleği olabilir
export const KIND_TRADES = { food: ['food', 'fisher', 'gardener'], herd: ['herder', 'hunter'] };
export const DEFAULT_PRIORITY = { build: 3, food: 2, wood: 2, stone: 1, mana: 1, lore: 1, craft: 1, heal: 2, herd: 1, store: 1 };

// Teknoloji ağacı. work: bir bilgenin saniye olarak emeği. Etkilerin sayıları TECH_FX içinde.
export const BRANCHES = { war: 'Savunma', land: 'Emek', light: 'Işık', life: 'Yaşam', mind: 'Bilgi', city: 'Şehir' };
const BASE_TECHS = {
  arrows: { name: 'Demir Uçlar', branch: 'war', cost: { wood: 40, stone: 40 }, work: 60, desc: 'Bütün kuleler %30 fazla hasar verir.' },
  masonry: { name: 'Taş Ustalığı', branch: 'war', cost: { stone: 70 }, work: 60, desc: 'Duvar, kapı, kule ve kışlalar %50 daha sağlam.' },
  bows: { name: 'Gergin Yaylar', branch: 'war', needs: 'arrows', cost: { wood: 110, stone: 60 }, work: 130, desc: 'Kulelerin menzili 1,5 kare artar.' },
  armor: { name: 'Bekçi Zırhı', branch: 'war', needs: 'masonry', cost: { wood: 60, stone: 120 }, work: 130, desc: 'Bekçi takımı tarifi. Tahta takım giyen bekçinin canı %40, hasarı %30 artar. Demirci demir takım da döver.' },
  tools: { name: 'Keskin Aletler', branch: 'land', cost: { wood: 30, stone: 40 }, work: 60, desc: 'Bilenmiş balta ve kazma tarifi. Köy Ateşi\'nde yapılır, kullanan %30 hızlı çalışır. Demirci demirden daha iyisini döver.' },
  water: { name: 'Sulama', branch: 'land', cost: { wood: 60, stone: 15 }, work: 60, desc: 'Tarla ve bahçeden her seferde 2 fazla ürün çıkar. Arık ve ocak tulumbası açılır, çeşmeye çıkrık takılır: iki kat su tutar, kova çabuk dolar.' },
  carts: { name: 'El Arabası', branch: 'land', needs: 'tools', cost: { wood: 130, stone: 40 }, work: 130, opens: 'stop', desc: 'Köylüler her seferde 2 fazla odun ve taş taşır. Durak ve At Arabası hattı açılır.' },
  cellar: { name: 'Kiler', branch: 'land', needs: 'water', cost: { wood: 90, stone: 70 }, work: 130, desc: 'Köylü başına akşam yemeği 7 yerine 4 tahıl. Yemek yarı hızda bozulur, depo sınırı 150 artar.' },
  lens: { name: 'Mercek', branch: 'light', cost: { stone: 40, mana: 25 }, work: 60, desc: 'Işık kulesinin menzili 1,5 kare artar.' },
  prayer: { name: 'Eski Dualar', branch: 'light', cost: { wood: 40, mana: 20 }, work: 60, desc: 'Tapınaktan her seferde 2 fazla mana çıkar.' },
  dawnfire: { name: 'Şafak Ateşi', branch: 'light', needs: 'lens', cost: { stone: 90, mana: 70 }, work: 130, desc: 'Işık kulesi %50 hızlı arındırır, çekirdeği iki kat yakar.' },
  storm: { name: 'Fırtına Bilgisi', branch: 'light', needs: 'prayer', cost: { wood: 60, mana: 80 }, work: 130, desc: 'Büyüler %30 az mana ister, yıldırım %50 güçlenir.' },
  herbs: { name: 'Şifalı Otlar', branch: 'life', cost: { wood: 30, food: 35 }, work: 60, desc: 'Hastalar iki kat hızlı iyileşir, hastalık %30 seyrekleşir.' },
  nets: { name: 'Ağ Örme', branch: 'life', cost: { wood: 50, food: 15 }, work: 60, desc: 'İskeleden her seferde 2 fazla balık çıkar.' },
  medic: { name: 'Hekimlik', branch: 'life', needs: 'herbs', cost: { wood: 80, food: 80 }, work: 130, desc: 'Bütün köylülerin canı %15 artar.' },
  breeding: { name: 'Hayvan Islahı', branch: 'life', needs: 'nets', cost: { wood: 80, food: 90 }, work: 130, desc: 'Ağıl ürünü %20 artar. Hayvan genlerinin tavanı bir basamak yükselir.' },
  brick: { name: 'Tuğla', branch: 'mind', cost: { wood: 40, stone: 30 }, work: 60, desc: 'Kerpiç binalar %30 sağlamlaşır ve yağmurdan aşınmaz. Yangın yarı zarar verir.' },
  script: { name: 'Yazı', branch: 'mind', cost: { wood: 50, mana: 15 }, work: 60, desc: 'Herkes %20 hızlı ustalaşır. Ölen usta, mesleğini öğreten bir kitap bırakır.' },
  kiln: { name: 'Ocak Ustalığı', branch: 'mind', needs: 'brick', cost: { wood: 70, stone: 90 }, work: 130, desc: 'Atölyeler %25 hızlı çalışır.' },
  school: { name: 'Okul', branch: 'mind', needs: 'script', cost: { wood: 110, mana: 40 }, work: 130, desc: 'Çocuklar ailelerinin mesleğini iki kat iyi öğrenir. Bilgeler %50 hızlı fikir üretir.' },
};
export const TECHS = { ...BASE_TECHS, ...MORE_TECHS, ...CITY_TECHS, ...MODERN_TECHS, ...PIT_TECHS, ...BREED_TECHS, ...LOST_TECHS, ...DEEP_TECHS };
applyCosts(TECHS, PIT_COSTS.techs); applyCosts(VEHICLES, PIT_COSTS.vehicles);
for (const id in TECHS) TECHS[id].tier ??= TECHS[id].needs ? 2 : 1;
// Çağlar. goals: bu çağdan çıkmak için hedefler (kind: ages.js COUNT, of: bina, go: arayüzde tıklanınca açılan şey), enough: kaç tanesi yeter,
// gift: çağa girince gelen hediye. Her çağ Köy Ateşi'ne room kişilik yer ve hp can katar, moral mood artar.
export const AGE = { room: 3, hp: 200, mood: 12 };
export const AGES = [
  { id: 'hearth', name: 'Ocak Çağı', text: 'Köy ilk ateşin çevresinde toplanıyor.', enough: 5, goals: [
    { kind: 'has', of: 'farm|garden|dock|greenhouse', need: 2, text: 'Tarla ya da bahçe', go: 'farm' }, { kind: 'has', of: 'archer|ballista|catapult|cauldron|frost|spark|cannon|balloon', need: 2, text: 'Savunma kulesi', go: 'archer' },
    { kind: 'has', of: 'house', need: 2, text: 'Ev', go: 'house' }, { kind: 'has', of: 'shrine', need: 1, text: 'Tapınak', go: 'shrine' },
    { kind: 'has', of: 'library', need: 1, text: 'Bilge Evi', go: 'library' }, { kind: 'pop', need: 12, text: 'Köylü', go: 'house' }, { kind: 'tech', need: 1, text: 'Buluş', go: 'tech' }] },
  { id: 'craft', name: 'Zanaat Çağı', text: 'Meslekler ayrılıyor, atölyeler kuruluyor.', gift: { wood: 60, stone: 40 }, enough: 5, goals: [
    { kind: 'has', of: 'sawmill|mason|bakery|kitchen|smokehouse', need: 1, text: 'Atölye', go: 'sawmill' }, { kind: 'has', of: 'light', need: 4, text: 'Işık kulesi', go: 'light' },
    { kind: 'has', of: 'barracks', need: 1, text: 'Kışla', go: 'barracks' }, { kind: 'pop', need: 22, text: 'Köylü', go: 'house' }, { kind: 'tech', need: 5, text: 'Buluş', go: 'tech' },
    { kind: 'master', need: 3, text: 'Usta köylü', go: 'folk' }, { kind: 'table', need: 3, text: 'Sofrada çeşit', go: 'garden' }] },
  { id: 'iron', name: 'Demir Çağı', text: 'Kuleler sağlam, ışık karanlığı geri itiyor.', gift: { wood: 90, stone: 70, mana: 40 }, enough: 5, goals: [
    { kind: 'core', need: 1, text: 'Sönen çekirdek', go: 'light' }, { kind: 'level', need: 6, text: 'Bina yükseltmesi', go: 'level' }, { kind: 'pop', need: 34, text: 'Köylü', go: 'house' },
    { kind: 'tech', need: 10, text: 'Buluş', go: 'tech' }, { kind: 'master', need: 10, text: 'Usta köylü', go: 'folk' }, { kind: 'native', need: 8, text: 'Köyde doğan', go: 'folk' }, { kind: 'has', of: 'market', need: 1, text: 'Pazar', go: 'market' }] },
  { id: 'dawn', name: 'Aydınlanma Çağı', text: 'Bilgi ve ışık bütün vadiye yayılıyor.', gift: { wood: 120, stone: 100, mana: 80 }, ...DAWN_GOALS },
  ...MODERN_AGES,
];
// Yollar: her çağa girerken üçünden biri seçilir ve kalıcıdır. fx: etkinin sayısı.
export const PATHS = {
  harvest: { age: 1, name: 'Bereket', icon: 'food', fx: 1, text: 'Tarla, bahçe ve iskeleden her seferde 1 fazla ürün çıkar.' },
  toil: { age: 1, name: 'Emek', icon: 'tool', fx: 1.08, text: 'Herkes bütün işlerde %8 hızlı çalışır.' },
  watch: { age: 1, name: 'Nöbet', icon: 'defence', fx: 1.15, text: 'Kuleler %15 fazla hasar verir.' },
  guild: { age: 2, name: 'Lonca', icon: 'block', fx: 1.3, text: 'Herkes mesleğinde %30 hızlı ustalaşır.' },
  fort: { age: 2, name: 'Kale', icon: 'stone', fx: 1.25, text: 'Duvar, kule, kapı ve kışlalar %25 sağlamlaşır.' },
  lantern: { age: 2, name: 'Fener', icon: 'mana', fx: 1.3, text: 'Işık kuleleri toprağı %30 hızlı arındırır.' },
  sage: { age: 3, name: 'Bilgelik', icon: 'lore', fx: 1.6, text: 'Araştırma ve fikir arama %60 hızlanır.' },
  dawn: { age: 3, name: 'Şafak', icon: 'summer', fx: 1.35, text: 'Karanlık çekirdekleri %35 hızlı yanar.' },
  lineage: { age: 3, name: 'Soy', icon: 'pop', fx: 2, text: 'Çocuklarda genler iki kat sık gelişir.' },
  ...MODERN_PATHS,
};
// Büyük gece: her mevsimin son gecesi. power: saldırı çarpanı, calm: ertesi gecenin çarpanı, days: mevsim uzunluğu, offer: sunulan nimet sayısı.
export const GREAT = { power: 1.25, calm: 0.6, days: SEASON_DAYS, offer: 3, mood: 6 };
// Nimetler kalıcıdır ve bedeli yoktur. when: ancak o zaman sunulur.
export const BOONS = {
  volley: { name: 'İlk ok', icon: 'defence', fx: 2, text: 'Kuleler yara almamış düşmana iki kat hasar verir.' },
  shoulder: { name: 'Omuz omuza', icon: 'defence', fx: 0.75, text: 'Bekçiler %25 az hasar alır.' },
  hooves: { name: 'Rüzgâr nallar', icon: 'food', fx: 1.25, text: 'Atlılar %25 daha hızlı gider, hücumları %25 sert vurur.', when: (w) => w.horses.length > 0 },
  mortar: { name: 'Sağlam harç', icon: 'stone', fx: 0.4, text: 'Her sabah bütün binalar canlarının %40\'ı kadar onarılır.' },
  hands: { name: 'Usta eller', icon: 'tool', fx: 1.35, text: 'İnşaat, yükseltme ve onarım %35 hızlanır.' },
  loft: { name: 'Geniş ambar', icon: 'wood', fx: 150, text: 'Köy her malzemeden 150 fazla saklar.' },
  hearth: { name: 'Sıcak ocak', icon: 'wood', fx: 0.5, text: 'Kışın yarı yarıya az odun yanar.' },
  spring: { name: 'Mana pınarı', icon: 'mana', fx: 20, text: 'Her sabah 20 mana gelir.' },
  still: { name: 'Sessiz toprak', icon: 'mana', fx: 1.4, text: 'Karanlık %40 yavaş yayılır.' },
  beacon: { name: 'Uzun ışık', icon: 'mana', fx: 1, text: 'Işık Kulelerinin yarıçapı 1 kare büyür.' },
  storm: { name: 'Göğün dostu', icon: 'mana', fx: 0.7, text: 'Büyüler %30 az mana ister.' },
  song: { name: 'Köy türküsü', icon: 'mood', fx: 3, text: 'Her sabah moral 3 artar.' },
  balm: { name: 'Şifalı şafak', icon: 'mood', fx: 1, text: 'Her sabah bütün yaralılar iyileşir.' },
  guest: { name: 'Açık kapı', icon: 'pop', fx: 1, text: 'Göçmen geldiği sabahlar bir kişi fazla gelir.' },
  loot: { name: 'Ganimet', icon: 'gold', fx: 1, text: 'Gece devrilen her düşman 1 altın bırakır.' },
  spark: { name: 'Parlak akıl', icon: 'lore', fx: 1.3, text: 'Araştırma ve fikir arama %30 hızlanır.' },
  runesmith: { name: 'Rün ustalığı', icon: 'mana', fx: 1.35, text: 'Rün Dikilitaşlarının gücü %35 artar.', when: (w) => w.has('runestone') },
  harvestmoon: { name: 'Hasat ayı', icon: 'food', fx: 1.2, text: 'Yaz ve sonbaharda tarlalar %20 daha hızlı yetişir.' },
  ironwill: { name: 'Demir irade', icon: 'defence', fx: 0.85, text: 'Tüm duvarlar ve kuleler gece %15 daha az hasar alır.' },
  starlight: { name: 'Yıldız ışığı', icon: 'lore', fx: 1.25, text: 'Büyü gücü ve iyileştirme etkisi %25 artar.' },
  windsail: { name: 'Açık yelken', icon: 'fish', fx: 1.35, text: 'Balıkçılık ve deniz seferleri %35 daha hızlı ve bereketli olur.', when: (w) => !!w.atSea },
  beekeep: { name: 'Altın kovan', icon: 'honey', fx: 1.5, text: 'Arılıklar her sabah ek bal verir.', when: (w) => w.has('apiary') },
};
// Köylülerin istekleri. Yerine gelmeyen istek ceza vermeden kalkar. kind: give (malzeme ver), deed (köy şu kadar iş yapsın), build (bina kur), table (sofra çeşidi).
export const ORDER = { from: 2, max: 2, days: 4, mood: 5, idea: 0.2 };
export const ORDERS = [
  { kind: 'give', k: 'wood', n: 35, gift: { stone: 30 }, text: 'Çatımı onarmak için odun lazım.' },
  { kind: 'give', k: 'stone', n: 25, gift: { wood: 40 }, text: 'Ocağımı taşla çevirmek istiyorum.' },
  { kind: 'give', k: 'mana', n: 15, idea: true, text: 'Tapınakta adak adamak istiyorum.', when: (w) => w.has('shrine') },
  { kind: 'give', k: 'veg', n: 15, gift: { food: 30 }, text: 'Komşulara çorba pişireceğim, sebze gerek.', when: (w) => w.has('garden') },
  { kind: 'give', k: 'fish', n: 15, gift: { food: 30 }, text: 'Akşama balık pişirsek ne güzel olur.', when: (w) => w.has('dock') },
  { kind: 'give', k: 'plank', n: 12, gift: { stone: 40 }, text: 'Çocuklara beşik yapacağım, tahta gerek.', when: (w) => w.has('sawmill') },
  { kind: 'deed', k: 'wood', n: 60, gift: { stone: 25 }, text: 'Kışa hazırlanalım, hep birlikte odun taşıyalım.' },
  { kind: 'deed', k: 'food', n: 50, gift: { wood: 30 }, text: 'Ambarı dolduralım, tahıl toplayalım.', when: (w) => w.has('farm') },
  { kind: 'deed', k: 'kill', n: 10, gift: { mana: 20 }, text: 'Geceleri rahat uyumak istiyorum, karanlığı püskürtelim.' },
  { kind: 'deed', k: 'mana', n: 20, idea: true, text: 'Tapınağın taşları parlasın, mana toplayalım.', when: (w) => w.has('shrine') },
  { kind: 'build', k: 'house', n: 1, gift: { food: 35 }, text: 'Akrabalarım gelecek, bir ev daha kursak.' },
  { kind: 'build', k: 'garden', n: 1, gift: { wood: 25, food: 15 }, text: 'Bir bahçemiz daha olsa sofra şenlenir.' },
  { kind: 'build', k: 'light', n: 1, gift: { mana: 20 }, text: 'Karanlıktan korkuyorum, bir ışık kulesi daha dikelim.', when: (w) => w.has('shrine') },
  { kind: 'build', k: 'monument', n: 1, idea: true, text: 'Köyümüzün tarihini anlatan bir anıt dikelim.', when: (w) => w.day > 6 && !w.has('monument') },
  { kind: 'table', n: 3, idea: true, text: 'Şöyle üç çeşit yemekli bir sofra kursak.', when: (w) => (w.table?.kinds ?? 0) < 3 && w.day > 4 },
];
// Komşu köyler: hep dostturlar, saldırmazlar ve dostluk hiç azalmaz. likes: sevdikleri, gives: verdikleri malzeme.
export const ALLIES = {
  pine: { name: 'Çamlıbel', likes: 'food', gives: 'wood', text: 'Ormancılar. Tahılı az, odunu bol.' }, rock: { name: 'Kayapınar', likes: 'wood', gives: 'stone', text: 'Dağ yamacında taş ustaları yaşar.' },
  field: { name: 'Akçaova', likes: 'stone', gives: 'food', text: 'Geniş tarlaları var, taşları yok.' }, spring: { name: 'Işıkpınar', likes: 'food', gives: 'mana', text: 'Kutsal bir pınarın başında otururlar.' },
  river: { name: 'Yeşildere', likes: 'wood', gives: 'veg', text: 'Dere boyunda bahçıvanlar.' }, bridge: { name: 'Taşköprü', likes: 'mana', gives: 'stone', text: 'Yol üstünde eski bir köprü köyü.' },
};
// bond: işin gerektirdiği dostluk, warm: işin kazandırdığı dostluk, reply: hediyenin ertesi sabah gelen karşılığı, kin: kardeş köy eşiği, rest: iki iş arası gün.
export const ALLY = { count: 3, from: 2, gift: 20, reply: 12, trade: 30, daily: 8, kin: 80, idea: 0.4, bond: { gift: 0, trade: 0, sage: 30, wed: 50 }, warm: { gift: 14, trade: 6, wed: 12 }, rest: { sage: 4, wed: 6 } };
// Komşu yurtlar. from: en küçük harita, room: yurdun yarıçapı, trust: aile çağırmak için dostluk, likes: kendiliğinden göç için dostluk,
// rest: iki göç arası gün, chance: sabah göç olasılığı, call: ziyaret olasılığı, refuge: karanlıktan kaçıp gelen kişi, gloom: bunun altında morale köyden ayrılan olur.
export const TRIBE = { from: 96, near: 19, room: 5, start: 8, most: 11, pace: 2, stroll: 1.1, trust: 25, likes: 10, mood: 50, rest: 4, chance: 0.12, call: 0.16, stay: 30, gift: 8, warm: 3, food: 25, refuge: 4, gloom: 14 };
export const TRIBES = {
  pine: { folk: 'Orman halkı', color: '#3f7048', skill: 'wood', text: 'Kürk yakalı, yeşil giysili ormancılar. Göçenler oduncudur.' },
  rock: { folk: 'Dağ halkı', color: '#7d8794', skill: 'stone', text: 'Deri başlıklı, gri giysili taş ustaları. Göçenler taşçıdır.' },
  field: { folk: 'Ova halkı', color: '#d9a43a', skill: 'food', text: 'Geniş hasır şapkalı, sarı giysili çiftçiler. Göçenler çiftçidir.' },
  spring: { folk: 'Pınar halkı', color: '#8f7fd0', skill: 'mana', text: 'Mor başörtülü, beyaz giysili rahipler. Göçenler rahiptir.' },
  river: { folk: 'Dere halkı', color: '#2f9a9a', skill: 'gardener', text: 'Saz taçlı, turkuaz giysili bahçıvanlar. Göçenler bahçıvandır.' },
  bridge: { folk: 'Yol halkı', color: '#b8453a', skill: 'build', text: 'Kızıl sarıklı, çizgili giysili kervancılar. Göçenler inşaatçıdır.' },
};
export const CHRON = { max: 80, per: 8, mood: 4, firsts: ['library', 'barracks', 'market', 'light', 'monument', 'shrine'] };
// Çekirdek huyları: her birinin güçlü ve zayıf yanı var. spread: yayılma, burn: yanma, defend: kendini savunma aralığı, warden: bekçisinin canı, gift: sönünce çıkan, mood: sönünce ek moral.
export const TEMPERS = {
  greedy: { name: 'Obur', spread: 1.25, burn: 1.25, gift: { food: 100 }, text: 'Hızlı yayılır ama çabuk yanar. Sönünce yuttuğu tahıl geri gelir.' },
  sleepy: { name: 'Uykucu', spread: 0.6, burn: 0.9, text: 'Çok yavaş yayılır, biraz zor yanar. Onu sona bırakabilirsin.' },
  proud: { name: 'Gururlu', defend: 0.75, burn: 1.15, mood: 10, text: 'Kendini sık savunur. Söndüğünde köy bayram eder.' },
  veined: { name: 'Mana damarlı', burn: 0.9, gift: { mana: 120 }, text: 'Biraz zor yanar ama sönünce içindeki mana ortaya saçılır.' },
  timid: { name: 'Ürkek', warden: 0.7, text: 'Bekçisi ötekilerden zayıf. İlk hedef için iyi bir seçim.' },
};
// Yaparak keşif. deed: işten doğan fikrin araştırmada hazır ettiği pay, share: bilgenin her fikri, sage: bilgelerin getirebileceği en çok pay,
// muse: bir fikir için düşünme emeği, max: bir buluşta en çok hazır pay.
export const IDEA = { deed: 0.4, share: 0.2, sage: 0.6, muse: 40, max: 0.8 };
// buluş: [iş, ne kadar, fikir doğunca söylenen, ekranda ipucu]
export const DEEDS = { ...MORE_DEEDS, ...CITY_DEEDS, ...MODERN_DEEDS, ...PIT_DEEDS, ...BREED_DEEDS,
  tools: ['wood', 350, 'Kütük kütük odun taşırken', 'odun taşı'], carts: ['wood', 2000, 'Sırtında yük taşımaktan yorulunca', 'daha çok odun taşı'], masonry: ['stone', 250, 'Taşları üst üste dizerken', 'taş taşı'],
  water: ['food', 200, 'Tarlada kuruyan toprağa bakarken', 'tahıl topla'], cellar: ['food', 1200, 'Dolup taşan ambarı düşünürken', 'daha çok tahıl topla'],
  arrows: ['kill', 25, 'Kırılan okları toplarken', 'düşman öldür'], bows: ['kill', 120, 'Uzaktan gelen düşmanı izlerken', 'daha çok düşman öldür'], armor: ['watch', 30, 'Uzun nöbet gecelerinde', 'bekçilerle nöbet tut'],
  prayer: ['mana', 200, 'Tapınakta dua ederken', 'mana topla'], lens: ['light', 3, 'Kulenin ışığına bakarken', 'ışık kulesi kur'], dawnfire: ['light', 9, 'Kulelerin ışığı kesişince', 'daha çok ışık kulesi kur'], storm: ['spell', 8, 'Gökyüzündeki parlamayı izlerken', 'büyü yap'],
  herbs: ['cure', 1, 'Bir hastalık atlatılınca', 'hastaları iyileştir'], medic: ['cure', 5, 'Hastaların başında beklerken', 'daha çok hasta iyileştir'], nets: ['fish', 150, 'Bol balık tutulunca', 'balık tut'], breeding: ['herd', 8, 'Ağılda doğan yavruları seyrederken', 'ağılda yavru yetiştir'],
  brick: ['douse', 1, 'Yangından sağlam kalan kile bakarken', 'yangın söndür'], kiln: ['craft', 15, 'Atölyede ter dökerken', 'atölyeleri çalıştır'], script: ['master', 3, 'Ustalar bildiklerini unutmasın diye düşünürken', 'usta yetiştir'], school: ['birth', 10, 'Köyün çocuklarına bakarken', 'çocuklar doğsun'],
};
export const TECH_FX = {
  towerDamage: 1.3, toughHp: 1.5, tough: ['wall', 'rampart', 'gate', 'passage', 'tunnel', 'archer', 'ballista', 'catapult', 'cannon', 'balloon', 'cauldron', 'frost', 'spark', 'lookout', 'banner', 'light', 'barracks'], towerRange: 1.5,
  guardHp: 1.4, guardDps: 1.3, workSpeed: 1.3, foodYield: 2, haulYield: 2, meal: 4, cap: 150,
  lightRange: 1.5, manaYield: 2, purifySpeed: 1.5, coreBurn: 2, spellCost: 0.7, lightning: 1.5,
  cure: 2, risk: 0.7, fishYield: 2, folkHp: 1.15, herdYield: 1.2, clayHp: 1.3, burn: 0.5, craft: 1.25, train: 1.2, book: 1.15, school: 2, muse: 1.5,
};

// Ustalık: iş yaptıkça artar. xp: basamak eşikleri (çalışılan saniye), perLevel: basamak başına hız.
export const SKILL = { xp: [45, 130, 280, 520], perLevel: 0.12, guardArmor: 0.08, nightXp: 25, fightXp: 4 };
export const RANKS = ['acemi', 'çırak', 'kalfa', 'usta', 'büyük usta'];
export const TRADES = { build: 'inşaatçı', food: 'çiftçi', wood: 'oduncu', stone: 'taşçı', mana: 'rahip', lore: 'bilge', craft: 'zanaatkâr', heal: 'şifacı', fisher: 'balıkçı', gardener: 'bahçıvan', herder: 'çoban', hunter: 'avcı', guard: 'bekçi', store: 'ambarcı' };
export const BORN_TRADES = Object.keys(TRADES).filter((k) => k !== 'store'); // ambarcılık köyde öğrenilir, kimse bilerek gelmez

// Rastgele olaylar. from: en erken gün, days: kaç gün sürer, choice: oyuncu akşama kadar seçim yapar.
export const EVENTS = {
  trader: { name: 'Gezgin tüccar', from: 3, days: 1, choice: true, text: 'Köye bir tüccar uğradı. Akşam olmadan yola çıkacak.' },
  caravan: { name: 'Göçmen kafilesi', from: 4, days: 1, choice: true, text: 'Üç yorgun yolcu yiyecek karşılığında köyde kalmak istiyor. Evler dolu olsa da sığışırlar.' },
  feast: { name: 'Şenlik günü', from: 3, days: 1, choice: true, text: 'Köylüler bir şenlik istiyor. Moral yükselir ama ambar boşalır.' },
  drought: { name: 'Kuraklık', from: 4, days: 2, text: 'Toprak çatladı. İki gün boyunca sulanmayan tarla ve bahçeler yarı ürün verecek. Köylüler yakındaki sudan kova taşır.' },
  flood: { name: 'Dere kabarıyor', from: 6, days: 2, text: 'Su yükseliyor, yarın sabah kıyıları basacak. Derenin iki yanında 3 kareye kadar yayılır. Set ya da arık çizersen durur.' },
  surge: { name: 'Mana taşması', from: 4, days: 1, text: 'Tapınakların taşları ışıldıyor. Bugün iki kat mana çıkacak.' },
  darkmoon: { name: 'Karanlık ay', from: 6, days: 1, text: 'Bu gece ay doğmayacak. Kulelerin menzili 1,5 kare kısalacak.' },
};
export const EVENT = { chance: 0.6, gap: 2, darkRange: 1.5, guests: 3, guestFood: 40, feastFood: 45, feastMood: 22 };
export const TRADES_OFFERED = [
  { cost: { wood: 60 }, gain: { stone: 45 } }, { cost: { stone: 50 }, gain: { wood: 75 } }, { cost: { food: 60 }, gain: { mana: 30 } },
  { cost: { wood: 80 }, gain: { mana: 30 } }, { cost: { mana: 25 }, gain: { stone: 60 } }, { cost: { stone: 40 }, gain: { food: 70 } }, { cost: { mana: 20 }, gain: { food: 80 } },
  { cost: { wood: 70 }, gain: { plank: 45 } }, { cost: { food: 60 }, gain: { block: 30 } },
  { cost: { wood: 60 }, gain: { smoked: 25 } }, { cost: { stone: 40 }, gain: { stew: 25 } },
];

// Kalıntılar. foes: içindeki bekçi yaratıklar.
export const RUINS = {
  mine: { name: 'Terk edilmiş maden', foes: ['crawler', 'crawler'], reward: { stone: 90 }, text: 'Çökmüş girişin önünde kesilmiş taşlar duruyor.' },
  hamlet: { name: 'Boş köy', foes: ['crawler', 'runner', 'runner'], reward: { wood: 60 }, folk: 2, text: 'Bacalardan birinden hâlâ duman çıkıyor. İçeride saklananlar olabilir.' },
  temple: { name: 'Eski tapınak', foes: ['crawler', 'crawler', 'spitter'], reward: { mana: 60 }, text: 'Kırık sütunların arasında mana ışıldıyor.' },
  archive: { name: 'Yıkık kütüphane', foes: ['crawler', 'crawler', 'brute'], reward: { mana: 25 }, tech: true, text: 'Tozlu rafların birinde unutulmuş bir bilgi yatıyor.' },
};
export const SCOUT = { lair: 5.5, foeHp: 2.2, party: 3, search: 10, dps: 6, minHp: 0.5, flee: 0.3, lastCall: 175, stay: 3 };

// Genler: iki kopyanın toplamı -2…+2. step: basamak başına etki.
export const GENES = {
  might: { name: 'Güç', text: 'kesme, kazma ve inşaat' }, swift: { name: 'Çeviklik', text: 'yürüme hızı' }, wit: { name: 'Zekâ', text: 'ustalaşma ve araştırma' },
  tough: { name: 'Dayanıklılık', text: 'can, soğuk ve hastalık' }, brave: { name: 'Cesaret', text: 'bekçi hasarı, düşmandan kaçma' },
};
// Yalnızca iki kopyası da olanda görünür. carry: göçmende kopya başına olasılık.
export const HIDDEN = {
  glow: { name: 'Işık kanı', carry: 0.12, text: 'Bastığı karanlık toprağı arındırır, orada çalışabilir.' },
  gloom: { name: 'Gölge kanı', carry: 0.08, text: 'Gece dövüşte çok güçlü, gündüz yavaş. Öldüğü yer karanlığa bulaşır.' },
};
export const HEREDITY = { step: 0.06, learn: 0.1, spread: 0.25, mutate: 0.04, spark: 0.01, dark: 0.25, darkNear: 5, appetite: 0.05, gloomNight: 1.35, gloomDay: 0.85 };
// Aile. adult: kaç günde büyür, elder: yetişkinliğin kaçıncı günü yaşlanır, rest: iki doğum arası gün, trade: ana babadan geçen deneyim payı.
export const FAMILY = { adult: 3, elder: 20, elderPace: 0.85, teach: 2, near: 8, kidHp: 0.6, kidMeal: 0.5, court: 0.8, wish: 0.9, birth: 0.45, births: 3, rest: 3, meals: 2, mood: 50, trade: 0.25, rebel: 0.15 };
// Kazanınca göç: folk kişi yeni haritaya gider, her göç saldırıyı attack kadar artırır.
export const JOURNEY = { folk: 5, attack: 0.15, max: 8 };
export const MOURN = { work: 0.8, rage: 1.25, memories: 3 };
// Huylar. Her birinin iyi ve kötü yanı var; yazılmayan etki 1 ya da 0 sayılır. good: huy güçlendikçe büyüyen etkiler, kötü yan hiç büyümez.
// from: yalnızca bu iki huyun çocuğunda görülen, evrimle doğan huy. like: davranışını paylaştığı huylar.
export const TRAITS = {
  diligent: { name: 'Çalışkan', work: 1.12, slack: 0.65, good: ['work'], text: 'Hızlı çalışır, ama akşam eve en son o döner.' },
  glutton: { name: 'Obur', eat: 1.5, text: 'Bir buçuk öğün yer. Sofra üç çeşitse keyfi köye yayılır.' },
  timid: { name: 'Ürkek', sight: 2.5, fight: 0.85, guard: -10, good: ['sight'], text: 'Düşmanı erken görür ve yanındakileri uyarır. Dövüşte zayıftır.' },
  bold: { name: 'Gözü kara', sight: -1.5, fight: 1.2, retreat: 0.5, guard: 8, good: ['fight', 'guard'], text: 'Dövüşte güçlüdür, ama geç kaçar ve geç çekilir.' },
  merry: { name: 'Neşeli', work: 0.93, text: 'Her sabah köyün moralini toplar. %7 yavaş çalışır.' },
  stingy: { name: 'Cimri', price: 1.35, good: ['price'], text: 'Malını pahalıya satar, kesesi dolar.' },
  generous: { name: 'Cömert', price: 0.7, text: 'Ucuza satar, parası olmayana hediye eder. Kesesi boş kalır.' },
  heroic: { name: 'Yiğit', from: ['bold', 'generous'], like: ['generous'], fight: 1.25, guard: 12, price: 0.7, good: ['fight', 'guard'], text: 'Cesur ve cömert: iyi dövüşür, vaktinde çekilir, yoksula hediye eder.' },
  sunny: { name: 'Şen işçi', from: ['diligent', 'merry'], like: ['merry'], work: 1.1, good: ['work'], text: 'Şarkı söyleyerek çalışır: hem hızlıdır hem moral toplar.' },
  prudent: { name: 'Tedbirli', from: ['diligent', 'timid'], like: ['timid'], work: 1.08, sight: 2.5, good: ['work', 'sight'], text: 'Düşmanı erken görüp uyarır, işini de aksatmaz.' },
  hearty: { name: 'Sofra ustası', from: ['glutton', 'merry'], like: ['glutton', 'merry'], eat: 1.2, text: 'Çok çeşitli sofrayı da sabahları da şenlendirir.' },
  shrewd: { name: 'Tüccar ruhlu', from: ['stingy', 'diligent'], work: 1.06, price: 1.3, good: ['price', 'work'], text: 'İşini bilir: hem çalışır hem kesesini doldurur.' },
};
// Huyların evrimi. up/down: çocuğun huyunun bir basamak güçlenme/zayıflama olasılığı, step: basamak başına etki, blend: iki huyun birleşme olasılığı.
// fit: ustalık, nöbet ve kesenin, hangi ana babanın huyunun geçeceğindeki ağırlığı; köye yarayan huy böyle yayılır.
// Kullanılan gen gelişir. use: geni çalıştıran meslekler; ana babanın o meslekteki rütbesi başına gene olasılıkla kopya bir basamak güçlenir (en çok copy).
// Soy özellikleri (BLOODS): ustanın çocuğunda wake olasılıkla uyanır, tek kopyası yeter, iki kopyası iki kat etkilidir. work: iş hızı, armor: az hasar.
// knack: aynı meslekte kuşak başına öğrenme hızı. pup/herd: köpek ve ağıl soyunun gelişme olasılığı, line: basamak başına etki.
export const EVOLVING = { copy: 2, gene: 0.07, wake: 0.3, knack: 0.2, knackMax: 3, herd: 0.12, pup: 0.15, pupUp: 0.5, line: 0.1, lineMax: 3 };
export const GENE_USE = { might: ['wood', 'stone', 'build', 'craft'], swift: ['herder', 'hunter', 'food', 'store'], wit: ['lore', 'heal', 'mana', 'craft'], tough: ['fisher', 'gardener', 'stone'], brave: ['guard', 'hunter'] };
export const BLOODS = {
  green: { name: 'Yeşil el', of: ['food', 'gardener', 'fisher'], kinds: ['food'], work: 0.1, text: 'Tarlada, bahçede ve iskelede daha hızlı çalışır.' },
  deft: { name: 'Usta el', of: ['build', 'craft'], kinds: ['build', 'craft'], work: 0.1, text: 'İnşaatta ve zanaatta daha hızlı çalışır.' },
  hide: { name: 'Kaya teni', of: ['guard', 'stone'], armor: 0.1, text: 'Düşmandan daha az hasar alır.' },
};
export const EVOLVE = { max: 3, up: 0.35, down: 0.08, step: 0.5, blend: 0.35, names: ['', 'çok ', 'eşsiz '], fit: { rank: 0.5, nights: 0.1, coin: 0.02 } };
// Köylülerin evde yaptığı el işleri. by: yapan meslekler, days: dayandığı gün, price: akçe.
export const GOODS = {
  tool: { name: 'El aleti', price: 6, days: 5, by: ['wood', 'stone', 'craft'], text: '%6 hızlı çalıştırır' },
  scarf: { name: 'Yün atkı', price: 7, days: 8, by: ['herder', 'hunter'], text: 'soğuktan korur, sahibi için odun yakılmaz' },
  charm: { name: 'Muska', price: 8, days: 6, by: ['mana', 'lore', 'heal'], text: 'düşmandan %10 az yara aldırır' },
  toy: { name: 'Oyuncak', price: 5, days: 99, by: ['build', 'fisher'], text: 'çocuğu sevindirir, moral verir' },
  treat: { name: 'Tatlı', price: 3, days: 0, by: ['food', 'gardener'], text: 'karnını doyurur, moral verir' },
  book: { name: 'El yazması', price: 15, days: 10, rank: 3, by: ['lore', 'mana'], text: 'bilgisini artırır, araştırmayı %10 hızlandırır' },
  lute: { name: 'İnce saz', price: 14, days: 9, rank: 3, by: ['wood', 'build'], text: 'akşamları neşe saçar, sabah moralini artırır' },
  ring: { name: 'İşlemeli yüzük', price: 18, days: 12, rank: 3, by: ['stone', 'craft'], text: 'sahibine şevk verir, %5 hızlı çalıştırır' },
};
// toil: kaç saniye iş 1 akçe eder, wage: günde en çok kazanç, watch: bir gecelik nöbet, cut: vergi oranıyla çarpılıp köy kasasına giren pay
export const BAZAAR = { takesAfter: 0.75, craft: 0.5, craftMarket: 0.75, toil: 70, wage: 2, watch: 1, purse: 60, spreadOut: 110, closes: 206, walk: 26, patience: 25, haggle: 0.9, cut: 0.15, joy: 1, cheerTo: 75, cheerMax: 3, tool: 1.06, charm: 0.9 };
export const CLANS = ['Çınar', 'Demir', 'Karaca', 'Yılmaz', 'Aksu', 'Taşkın', 'Bozkurt', 'Ardıç', 'Koçak', 'Sönmez', 'Uysal', 'Kılıç', 'Özgür', 'Durmaz', 'Akın', 'Yaman', 'Tunç', 'Erdem', 'Sarı', 'Dağlı'];

export const NAMES = ['Ayla', 'Boran', 'Ceren', 'Deniz', 'Ekin', 'Fırat', 'Güneş', 'Hazar', 'Irmak', 'Kaya', 'Lale',
  'Mert', 'Nehir', 'Ozan', 'Pınar', 'Rüzgâr', 'Selin', 'Toprak', 'Umut', 'Yağmur', 'Zeki', 'Asya', 'Bora', 'Defne',
  'Evren', 'Gökçe', 'İlkay', 'Kuzey', 'Mavi', 'Sarp'];

// ---------- mucitler ve icatlar ----------
// from: ilk mucidin çıkabileceği gün, per: kaç kişiye bir mucit daha, work/improve/merge: iş süresi, base/harmony: denemenin tutma olasılığı, odd: derdi bırakıp kendi aklına geleni yapma,
// bright: tutanların umulandan iyi çıkma payı, quirk: sağlam icatta huy olasılığı, most: listede en çok icat, copies: aynı icattan kaç tane, both: iki işli icadın gücü, dulled: düşmanın tanıdığı makinenin hasarı
export const INVENT = { from: 3, chance: 0.4, per: 22, work: 52, improve: 40, merge: 62, rest: 1, base: 0.55, harmony: 0.16, odd: 0.18, bright: 0.2, quirk: 0.4, most: 12, copies: 2, max: 3, lv: 0.22, both: 0.8, joy: 4, dulled: 0.55,
  hit: 15, cool: 1.5, dig: 14, sweep: 7, cost: { wood: 18, stone: 12 }, merged: { wood: 12, stone: 12 }, proto: { wood: 15, stone: 10 }, protoMerge: { wood: 25, stone: 20 } };
// Ne yapar. name/poss: addaki yalın ve iyelikli biçim, does: "makine ...", obj: "... yapacaktı"
export const ACTS = {
  throw: { name: 'Fırlatıcı', poss: 'Fırlatıcısı', does: 'düşmana taş savuruyor', obj: 'taş fırlatan bir şey', text: 'Menziline giren düşmanlara ateş eder.' },
  push: { name: 'Püskürtücü', poss: 'Püskürtücüsü', does: 'düşmanı geri savuruyor', obj: 'düşmanı iten bir şey', text: 'Düşmanı geriye savurur ve yavaşlatır.' },
  light: { name: 'Fener', poss: 'Feneri', does: 'çevresini aydınlatıp toprağı arındırıyor', obj: 'ışık saçan bir şey', text: 'Mana harcamadan karanlığı durdurur, toprağı ağır ağır arındırır.' },
  haul: { name: 'Taşıyıcı', poss: 'Taşıyıcısı', does: 'yük topluyor ve yolları kısaltıyor', obj: 'yük taşıyan bir şey', text: 'Yanına yük bırakılır, çevresindeki köylüler hızlı yürür.' },
  water: { name: 'Sulayıcı', poss: 'Sulayıcısı', does: 'tarlaları suluyor', obj: 'tarla sulayan bir şey', text: 'Çevresindeki tarla ve bahçeler hızlı ürün verir, yangınlar söner.' },
  spin: { name: 'Çevirici', poss: 'Çeviricisi', does: 'atölyelerin çarkını döndürüyor', obj: 'atölyelere güç veren bir şey', text: 'Çevresindeki atölyeler hızlı çalışır.' },
  heal: { name: 'Şifacı', poss: 'Şifacısı', does: 'şifalı buhar salıyor', obj: 'yaralılara iyi gelen bir şey', text: 'Çevresindeki köylüleri sürekli iyileştirir.' },
  ring: { name: 'Çan', poss: 'Çanı', does: 'kulelere atış vurdurtuyor', obj: 'nöbetçileri uyaran bir şey', text: 'Çevresindeki kuleler hızlı atar.' },
  dig: { name: 'Kazıcı', poss: 'Kazıcısı', does: 'yerden taş çıkarıyor', obj: 'toprağı kazan bir şey', text: 'Kendi kendine taş, arada kil ve altın çıkarır.' },
  mend: { name: 'Onarıcı', poss: 'Onarıcısı', does: 'çevresindeki binaları onarıyor', obj: 'duvar onaran bir şey', text: 'Çevresindeki binaları gece gündüz onarır.' },
  play: { name: 'Çalgı', poss: 'Çalgısı', does: 'herkesi oynatan bir ezgi çalıyor', obj: 'müzik çalan bir şey', text: 'Her sabah köyün moralini yükseltir.' },
};
// Gücünü nereden alır. eats: her sabah ve akşam yakıtı, never: birlikte kurulamayan işler
export const POWERS = {
  water: { name: 'Su', text: 'Suya en çok 3 kare yakınken tam çalışır.', cost: { wood: 8 }, color: '#5fb4d0' },
  wind: { name: 'Yel', text: 'Gücü günden güne değişir, tepede artar.', cost: { wood: 10 }, color: '#dfe9ec' },
  beast: { name: 'Koyun', text: 'Sabah ve akşam 1 tahıl yer.', cost: { wood: 10, food: 10 }, eats: ['food', 1], color: '#e9e4d6' },
  mana: { name: 'Mana', text: 'Sabah ve akşam 1,5 mana harcar, çok güçlüdür.', cost: { stone: 6, mana: 12 }, eats: ['mana', 1.5], color: '#7fe0d6' },
  fire: { name: 'Ateş', text: 'Sabah ve akşam 2 odun yakar, yanındaki ahşabı tutuşturabilir.', cost: { stone: 12 }, eats: ['wood', 2], never: ['water'], color: '#ff9a3c' },
  spring: { name: 'Yay', text: 'Hiçbir şey istemez, hep aynı çalışır.', cost: { wood: 6, stone: 6 }, color: '#c9ced6' },
  sun: { name: 'Güneş', text: 'Gündüz ve yazın güçlü, gece ve kışın zayıf.', cost: { stone: 10 }, color: '#f7cf62' },
};
// Biçimi. reach: menzil, k: güç
export const FORMS = {
  arm: { name: 'Kollu', noun: 'kol', reach: 6.5, k: 1.1, cost: { wood: 8 } }, wheel: { name: 'Çarklı', noun: 'çark', reach: 6, k: 1.15, cost: { wood: 10 } },
  dome: { name: 'Kubbeli', noun: 'kubbe', reach: 7, k: 1, cost: { stone: 12 } }, mast: { name: 'Direkli', noun: 'direk', reach: 8.5, k: 0.85, cost: { wood: 12 } },
  drum: { name: 'Davullu', noun: 'davul', reach: 7.5, k: 0.95, cost: { wood: 6, stone: 4 } }, statue: { name: 'Heykelli', noun: 'heykel', reach: 5.5, k: 1.3, cost: { stone: 18 } },
};
// Huylar ve kusurlar. good: iyi huy, fx: güç çarpanı
const wet = (w) => w.season.id === 'autumn' || w.season.id === 'spring';
export const QUIRKS = {
  noisy: { name: 'Gürültücü', text: 'Gece gündüz gıcırdar, her sabah morali biraz düşürür.' },
  jams: { name: 'Takılan', text: 'Arada bir takılıp durur.', fx: (w, b) => ((Math.floor(w.now / 7) + b.id) % 10 < 3 ? 0 : 1) },
  sleepy: { name: 'Uykucu', text: 'Geceleri yarı güçte çalışır.', fx: (w) => (w.phase === 'night' ? 0.5 : 1) },
  chilly: { name: 'Üşüyen', text: 'Kışın neredeyse durur.', fx: (w) => (w.season.id === 'winter' ? 0.3 : 1) },
  shy: { name: 'Çekingen', text: 'Yakınında başka bir icat varsa yarı güçte çalışır.', fx: (w, b) => (w.devices().some((o) => o !== b && Math.hypot(o.x - b.x, o.y - b.y) < 7) ? 0.5 : 1) },
  brittle: { name: 'Nazik', text: 'Yaralandıkça gücü azalır.', fx: (w, b) => Math.max(0.3, (b.hp / b.maxHp) ** 1.6) },
  hum: { good: true, name: 'Mırıldanan', text: 'Çalışırken tatlı tatlı mırıldanır, her sabah moral verir.' },
  rainy: { good: true, name: 'Yağmur seven', text: 'İlkbaharda ve sonbaharda bir buçuk kat güçlenir.', fx: (w) => (wet(w) ? 1.5 : 1) },
  owl: { good: true, name: 'Gece kuşu', text: 'Geceleri bir buçuk kat güçlenir.', fx: (w) => (w.phase === 'night' ? 1.5 : 0.9) },
  glowing: { good: true, name: 'Işıldayan', text: 'Kendi kendine parlar, çevresini de aydınlatır.' },
  growing: { good: true, name: 'Alışan', text: 'Kurulu kaldığı her gün biraz daha güçlenir.', fx: (w, b) => 1 + 0.07 * (b.grown ?? 0) },
  brave: { good: true, name: 'İnatçı', text: 'Kalabalık saldırıda güçlenir.', fx: (w) => (w.raiders.length > 6 ? 1.5 : 1) },
  sticky: { good: true, name: 'Yapışkan', text: 'Vurduğu düşman yavaşlar.' },
};
// Oyuncunun mucide anlatabileceği dertler. when: şu an gerçekten dert mi
export const PROBLEMS = {
  raid: { text: 'Geceleri savunmamız düşüyor.', acts: ['throw', 'push', 'ring'], when: (w) => w.lastLosses > 0 },
  dark: { text: 'Karanlık toprağımızı yiyor.', acts: ['light', 'push'], when: (w) => w.corruptCount > 140 },
  hunger: { text: 'Ambar boşalıyor.', acts: ['water', 'haul'], when: (w) => w.meals < w.villagers.length * 3 },
  far: { text: 'Yollar çok uzun, herkes yük peşinde.', acts: ['haul', 'spin'], when: (w) => w.haul > 9 },
  sick: { text: 'Yaralımız, hastamız çok.', acts: ['heal', 'play'], when: (w) => w.villagers.some((v) => v.sick || v.rest) },
  worn: { text: 'Duvarlarımız ve kulelerimiz dökülüyor.', acts: ['mend', 'dig'], when: (w) => w.buildings.filter((b) => b.built && b.hp < b.maxHp * 0.8).length > 3 },
  stone: { text: 'Taş bulmak çok zor.', acts: ['dig', 'haul'], when: (w) => w.res.stone < 30 },
  slow: { text: 'Atölyeler yetişemiyor.', acts: ['spin', 'haul'], when: (w) => w.buildings.filter((b) => CRAFT[b.type]).length > 1 },
  sad: { text: 'Kimsenin yüzü gülmüyor.', acts: ['play', 'light'], when: (w) => w.morale < 45 },
};

// ---------- Karanlığın Efendisi ----------
// from: ilk planın günü, chance: plan yapma olasılığı, trace: iz bırakma, share: saldırının plana ayrılan payı, cheap: başka iş gören planda saldırının küçülmesi, spoil: bozulan planda küçülme, ambush: pusudan çıkan düşmanın canı,
// near: izin köye uzaklığı, angry: en çok öfke, rage: öfke başına kalabalık, study: tanıması için makinenin vurduğu düşman, pact*: pazarlık
export const LORD = { from: 4, chance: 0.7, trace: 0.8, share: 0.6, cheap: 0.12, spoil: 0.35, ambush: 0.65, near: 14, angry: 4, rage: 0.06, study: 10, pactFrom: 6, pactGap: 6, pact: 0.25, nights: 3 };
export const LORDS = ['Morgul', 'Karahan', 'Vesper', 'Uzgör', 'Neftar', 'Zifir', 'Ormund', 'Kuzgar'];
// plan: plan yapma, wise: icat tanıma, pact: pazarlık, rage: öfke çarpanı, waits: güç biriktirir
export const LORD_TEMPERS = {
  sly: { name: 'Kurnaz', text: 'Sık plan yapar, icatlarını çabuk tanır.', plan: 1.25, wise: 0.5, pact: 1.2, rage: 0.7 },
  furious: { name: 'Öfkeli', text: 'Az düşünür, kızınca kalabalık gelir.', plan: 0.75, wise: 0.2, pact: 0.5, rage: 1.7 },
  patient: { name: 'Sabırlı', text: 'İki gece güç toplar, üçüncüde yüklenir.', wise: 0.35, waits: true },
  proud: { name: 'Gururlu', text: 'Söz vermeyi sever, geri çevrilmeye dayanamaz.', pact: 1.7, wise: 0.25, rage: 1.3 },
};
// types: saldırıya kattığı düşmanlar (yoksa gece başka bir kötülük yapar), one: tek yandan gelir, weigh: köyün özetine göre ne kadar cazip
export const PLANS = {
  tunnel: { name: 'Tünel', from: 5, types: ['burrower'], weigh: (s) => 0.4 + s.towers * 0.25 + s.walls * 0.04, tell: 'Kulelerin yüzünden toprağın altından gelecekler.', taunt: '"Kulelerin gökyüzünü beklesin, ben alttan geliyorum."' },
  siege: { name: 'Kuşatma', from: 6, types: ['brute', 'spitter'], one: true, weigh: (s) => 0.4 + s.walls * 0.06 + (s.gates === 1 ? 0.8 : 0), tell: 'Bütün ağır askerlerini tek yana yığıyor.', taunt: '"Duvarını tek yumrukta yıkacağım."' },
  swarm: { name: 'Sürü baskını', from: 4, types: ['runner', 'crawler'], weigh: (s) => 1.2 / (1 + s.guards * 0.2), tell: 'Zayıf ama çok kalabalık bir sürü topluyor.', taunt: '"Say bakalım, kaç taneyiz?"' },
  blackout: { name: 'Karartma', from: 5, types: ['corruptor', 'shade'], weigh: (s) => 0.3 + s.lights * 0.35, tell: 'Işıklarını boğacak yaratıklar topluyor.', taunt: '"Işığın sönsün."' },
  arson: { name: 'Kundak', from: 5, weigh: (s) => Math.min(1.2, s.wood * 0.07), tell: 'Ahşap binalarını ateşe verecek birilerini yolluyor.', taunt: '"Ne güzel yanar bu köy."' },
  poison: { name: 'Zehir', from: 6, weigh: (s) => (s.food > 60 ? 0.7 : 0), tell: 'Ambarındaki tahılı zehirletecek.', taunt: '"Afiyet olsun."' },
  sabotage: { name: 'Baltalama', from: 5, weigh: (s) => (s.devices ? 0.6 + s.devices * 0.15 : 0), tell: 'En iyi makineni baltalatacak.', taunt: '"Oyuncaklarını kırmaya geldim."' },
};
// Yadigârlar. dawn: her sabahki etkisi
export const RELICS = {
  mirror: { name: 'Kara Ayna', text: 'Bazı sabahlar Efendi\'nin planını kendiliğinden gösterir.' },
  map: { name: 'Eski Harita', text: 'Köyün çevresini ve uzaktaki kalıntıları gösterir.' },
  flute: { name: 'Kemik Kaval', text: 'Her sabah moral +1.', dawn: (w) => w.mood(1) },
  cup: { name: 'Çiy Kâsesi', text: 'Her sabah 3 mana dolar.', dawn: (w) => w.gain('mana', 3) },
  purse: { name: 'Dipsiz Kese', text: 'Her sabah 2 altın çıkar.', dawn: (w) => w.gain('gold', 2) },
  seeds: { name: 'Tohum Torbası', text: 'Her sabah 5 tahıl verir.', dawn: (w) => w.gain('food', 5) },
};
// ---------- göçebeler ----------
// gap: iki kervan arası gün, far: geldikleri uzaklık, honest: belirtinin doğru olma olasılığı, food: ağırlamanın tahılı
export const NOMAD = { from: 3, gap: 3, chance: 0.3, far: 13, honest: 0.75, food: 10, vague: ['Yüzleri yorgun, pek konuşmuyorlar.', 'Arabalarının üstü örtülü.', 'Biri sürekli arkasına bakıyor.'] };
export const NOMADS = {
  story: { share: 0.28, signs: ['İçlerinden biri saz taşıyor.', 'Çocuklar türkü mırıldanıyor.'] },
  master: { share: 0.2, signs: ['Birinin elleri nasırlı, sırtında alet torbası var.', 'Yaşlıca biri binalarınıza ustaca bakıyor.'] },
  relic: { share: 0.18, signs: ['Arabada sıkı sıkı sarılmış bir sandık var.', 'Sandığın yanından hiç ayrılmıyorlar.'] },
  sick: { share: 0.17, signs: ['Arabadan öksürük sesleri geliyor.', 'Birkaçının yüzü solgun, terliyorlar.'] },
  spy: { share: 0.17, signs: ['Biri nöbetçilerinizi sayıyor gibi.', 'Ambarın yerini soruyorlar.'] },
};

// ---------- büyü ve tanrı eli ----------
// per: kule başına büyücü, gives: büyücünün sabah getirdiği mana, rest: iki büyü arası saniye, rank: ustalık başına güç, calm: taşmadan yapılabilen büyü, wild: fazlası için taşma olasılığı
export const MAGE = { per: 1, gives: 3, rest: 30, rank: 0.12, calm: 2, wild: 0.18 };
export const MAGIC = {
  shield: { name: 'Kalkan', mana: 22, radius: 5, power: 0.5, desc: 'Yarın sabaha kadar alandaki binalar yarı hasar alır.' },
  golem: { name: 'Taş bekçi', mana: 30, radius: 1.5, power: 260, dps: 14, leash: 9, desc: 'Canlanan bir taş iki gün boyunca bıraktığın yeri korur.' },
  portal: { name: 'Işınlanma taşı', mana: 40, radius: 1, far: 14, desc: 'İki taş dik: köylüler uzun yolda birinden girip öbüründen çıkar. İkinci taş ücretsizdir.' },
  charm: { name: 'Kule büyüsü', mana: 18, radius: 1, power: 0.3, desc: 'Bir kule iki gece boyunca en az %30 fazla hasar verir.' },
};
// start/cap: inancın başlangıcı ve sınırı, daily: en çok günlük artış, each: kişi başı, fear: korkunun iş hızı, fall: fırlatılan düşmanın kare başı hasarı, wet: yağmurun saniyesi, long: kanalın boyu, rock: yükselen kayadaki taş
export const GOD = { start: 20, cap: 100, daily: 14, each: 0.3, fear: 0.002, fall: 6, smite: 90, bless: 25, wet: 60, long: 8, rock: 2 };
export const DIVINE = {
  carry: { name: 'Taşı', faith: 5, desc: 'Önce bir köylüye ya da düşmana, sonra bırakacağın yere tıkla. Fırlatılan düşman yaralanır, suya düşen boğulur.' },
  rain: { name: 'Yağmur', faith: 14, radius: 5, desc: 'Yangınları söndürür, tarlaları bir dakika boyunca coşturur.' },
  bless: { name: 'Kutsa', faith: 10, desc: 'Bir köylüyü iyileştirir ve ustalaştırır. Köy seni merhametli bilir.' },
  smite: { name: 'Cezalandır', faith: 16, radius: 1.5, desc: 'Düşmanı yakar. Köylüye vurursan herkes korkudan hızlı çalışır ama yüzü gülmez.' },
  raise: { name: 'Kaya yükselt', faith: 18, radius: 1.5, desc: 'Yerden kaya çıkar, düşmanın yolunu uzatır. Hiçbir yolu tümden kapatamaz.' },
  lower: { name: 'Yeri düzle', faith: 14, radius: 1.8, desc: 'Kayayı ve ağacı düz toprağa çevirir.' },
  channel: { name: 'Kanal aç', faith: 4, desc: 'Sudan başlayarak sürükle: su yeni yatağına akar. Kare başına 4 inanç.' },
};

// ---------- siyaset ----------
// sour: küslük, war: düşmanlık, pact: ittifak için dostluk, envy: rakibin kıskanmaya başladığı dostluk, gap/help: kervan ve yardım arası gün, bandits: yolda haydut olasılığı, forget: ilgisiz kalınca soğuma günü, craft: komşu icatlarının çıktığı gün
export const POLITICS = { from: 5, sour: -25, war: -50, pact: 60, envy: 30, cargo: 14, pace: 1.7, gap: 3, bandits: 0.35, rob: 45, help: 5, helped: 18, food: 40, peace: 50, troop: 3, forget: 4, craft: 8, price: 60, steal: 0.6 };
