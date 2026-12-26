// Soy ıslahının ikinci katmanı: köpek genleri, nadir nişanlar, elle eşleştirme, ırk tescili, hayvan satışı ve panayır. Kurallar bloodlines.js içinde.
export const DOG_GENES = {
  bite: { name: 'Diş', short: 'Diş', step: 0.08, text: 'düşmana puan başına %8 fazla hasar' },
  tough: { name: 'Dayanıklılık', short: 'Day', step: 0.08, text: 'puan başına %8 fazla can' },
  pace: { name: 'Çeviklik', short: 'Çev', step: 0.05, text: 'puan başına %5 hızlı koşar' },
};
// Nişan: tek genle taşınan nadir özellik. lead: baskın (tek kopya yeter), yoksa çekinik (iki kopya ister). p: yabanda kopyanın bulunma payı.
// fx çarpandır; gold ve herb hayvan başına her sabah gelen mal, twin ikiz olasılığı, immune salgında ölmez. tint: [renk, örtme payı], size: çizim boyu.
export const MARKS = {
  hen: {
    gold: { name: 'Altın gerdan', p: 0.22, fx: { gold: 0.3 }, tint: ['#ffc933', 0.6], text: 'her sabah 0,3 altın getirir' },
    yolk: { name: 'Çift sarılı', lead: true, p: 0.05, fx: { give: 1.2 }, tint: ['#e08a4a', 0.4], text: '%20 fazla yumurta verir' },
    dwarf: { name: 'Cüce', lead: true, p: 0.05, fx: { eat: 0.6, meat: 0.5 }, size: 0.78, text: '%40 az yer, eti yarı yarıya az çıkar' },
  },
  sheep: {
    black: { name: 'Kara yün', p: 0.22, fx: { wool: 2 }, tint: ['#2b2630', 0.66], dot: '#77707f', text: 'iki kat yün verir' },
    twin: { name: 'İkiz doğuran', lead: true, p: 0.06, fx: { twin: 0.3 }, tint: ['#f3c9c0', 0.45], text: 'doğumların %30 kadarı ikiz olur' },
    iron: { name: 'Demir toynak', p: 0.22, fx: { immune: 1 }, tint: ['#7f8b9c', 0.45], text: 'ağıl salgınında ölmez' },
  },
  cow: {
    brawn: { name: 'Çift kas', p: 0.22, fx: { meat: 1.6, give: 0.8 }, size: 1.14, text: '%60 fazla et, %20 az süt' },
    dapple: { name: 'Alaca', lead: true, p: 0.06, fx: { give: 1.15 }, tint: ['#b0602c', 0.42], text: '%15 fazla süt verir' },
    balm: { name: 'Şifalı süt', p: 0.22, fx: { herb: 0.35 }, tint: ['#8fc79a', 0.4], text: 'her sabah 0,35 şifalı ot değerinde süt verir' },
  },
  horse: {
    blaze: { name: 'Akıtma', lead: true, p: 0.06, fx: { swift: 1.06 }, tint: ['#fff3dc', 0.32], text: 'binicisi %6 hızlı gider' },
    mane: { name: 'Savaş yelesi', p: 0.25, fx: { might: 1.25 }, tint: ['#a3241f', 0.34], text: 'atlı bekçi %25 sert vurur' },
  },
  dog: {
    fang: { name: 'Kurt dişi', lead: true, p: 0.06, fx: { bite: 1.2 }, tint: ['#6d7480', 0.4], text: '%20 fazla hasar verir' },
    nose: { name: 'Altın burun', p: 0.25, fx: { gold: 1 }, tint: ['#ffc933', 0.35], text: 'her sabah 1 altınlık bir şey bulur' },
  },
};
// Elle eşleştirme. feed: gecelik ek yem, tries: seçim varken denenen yavru, foal: ahırda tayın gelişine katkı.
export const PAIR = { feed: { hen: 3, sheep: 6, cow: 12, horse: 12 }, tries: 2, foal: 0.2 };
// Irk tescili. least: en az hayvan, kin: ortalama kuşak, mean: öne çıkan özelliğin ortalaması, max: türün en çok ırkı, keep: saf yavruda geri değişimin önlenme payı,
// vigor: iki ayrı ırkın melezinde her gene eklenen puan (yavrusuna geçmez), dear: ırk damızlığının bedel çarpanı.
export const STUDBOOK = {
  least: { hen: 6, sheep: 5, cow: 3, horse: 3 }, kin: 2, mean: 2, max: 3, keep: 0.5, vigor: 1, dear: 1.5, mood: 4,
  of: { hen: 'Tavuğu', sheep: 'Koyunu', cow: 'İneği', horse: 'Atı' },
  words: { give: ['Pınar', 'Bereket', 'Bolluk'], meat: ['Dağ', 'Kaya', 'Tokmak'], fert: ['Bahar', 'Yayla', 'Çiçek'], thrift: ['Bozkır', 'Kır', 'Harman'], hardy: ['Poyraz', 'Ayaz', 'Çınar'], swift: ['Rüzgâr', 'Turna', 'Yel'], might: ['Demir', 'Alp', 'Kale'] },
};
// Hayvan satışı: damızlık bedelinin payı, gen puanı ve nişan başına artış, ırk çarpanı; günde bir hayvan. again: satın alınan hayvanın geri satış payı.
export const SALE = { share: 0.5, gene: 0.12, mark: 0.4, breed: 1.4, again: 0.6, dog: 14 };
// Hayvan panayırı. every: kaç günde bir, ahead: kaç gün önce duyurulur. Puan: yarışılan gen ×2, ötekiler ×0,3, nişan ve ırk birer puan.
export const SHOW = { every: 6, ahead: 2, from: 6, gold: [50, 25, 10], mood: [5, 3, 1], rivals: ['Çayırbaşı', 'Taşpınar', 'Kuzey obası'], base: 1.5, rise: 0.35, top: 13, spread: 4 };
