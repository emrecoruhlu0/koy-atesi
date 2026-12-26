// Hayvan ve bitki genleri: sayılar ve metinler. Kurallar breeding.js içinde. Her genin iki kopyası vardır, etkisi kopyaların toplamıyla büyür.
export const STOCK_GENES = {
  give: { name: 'Verim', short: 'Ver', step: 0.08, text: 'süt, yumurta ve yün, puan başına %8' },
  meat: { name: 'İrilik', short: 'İri', step: 0.12, eat: 0.04, text: 'kesilince çıkan et puan başına %12 artar, ama %4 çok yer' },
  fert: { name: 'Doğurganlık', short: 'Doğ', step: 0.1, text: 'yavrulama hızı, puan başına %10' },
  thrift: { name: 'Kanaat', short: 'Kan', step: 0.06, text: 'puan başına %6 az yem yer' },
  hardy: { name: 'Dayanıklılık', short: 'Day', step: 0.08, text: 'ağıl salgınında sağ kalma olasılığı' },
};
export const HORSE_GENES = {
  swift: { name: 'Çeviklik', short: 'Çev', step: 0.04, text: 'binicisi puan başına %4 hızlı gider' },
  might: { name: 'Güç', short: 'Güç', step: 0.06, text: 'atlı bekçi puan başına %6 sert vurur' },
  thrift: { name: 'Kanaat', short: 'Kan', step: 0.06, text: 'puan başına %6 az yem yer' },
};
export const SEED_GENES = {
  crop: { name: 'Bolluk', step: 0.07, text: 'her hasatta çıkan ürün, puan başına %7' },
  quick: { name: 'Erkencilik', step: 0.05, text: 'çiftçinin işi puan başına %5 hızlanır' },
  cold: { name: 'Soğuğa dayanma', step: 0.1, text: 'kışın kaybolan ürünün puan başına %10 kadarı kurtulur' },
  dry: { name: 'Kuraklığa dayanma', step: 0.12, text: 'kuraklıkta kaybolan ürünün puan başına %12 kadarı kurtulur' },
  pest: { name: 'Pasa dayanma', step: 0.18, text: 'tarla hastalığına yakalanma olasılığını düşürür' },
};
// spread: kurucuda kopyanın -1 ya da +1 olma payı, mutate: kopyanın değişme olasılığı, up: seçilen, seçilmeyen iyi ve kalan kopyanın yükselme payı,
// cap: kopyanın tavanı (buluşlar +1), top: damızlığa ayrılan üst dilim, inbred: yakın akraba yavrusunun zayıflama olasılığı.
export const BREED = { spread: 0.25, mutate: 0.12, up: [0.6, 0.35, 0.5], cap: 2, low: -2, top: 0.5, inbred: 0.5, book: 0.2 };
// Ağıl salgını. from: ilk gün, risk: dolu ağılın günlük olasılığı, die: ölüm payı, vet: Şifahane varken çarpan, least: en az kalan hayvan.
export const MURRAIN = { from: 7, risk: 0.05, die: 0.35, low: 0.04, vet: 0.5, least: 2 };
// Tohum. every: bir kuşak için hasat sayısı, cost: seçim yapılan kuşakta ayrılan tahıl, pick: denenen tohum (+buluşlar), wind: rüzgârın polen taşıdığı kare, cross: tozlaşma olasılığı.
export const SEED = { every: 8, cost: 4, pick: 3, lore: 2, science: 3, wind: 8, cross: 0.4 };
// Tarla hastalığı. base + share × aynı tahılın payı: günlük olasılık, hit: yakalanma payı, days: süre, pace: çiftçinin hızı.
export const BLIGHT = { from: 8, base: 0.02, share: 0.08, hit: 0.8, low: 0.05, days: 2, pace: 0.6 };
export const STUD = { hen: 8, sheep: 16, cow: 28, horse: 36 }; // pazardan damızlık, altın
const t = (name, tier, needs, also, cost, desc) => ({ name, branch: 'life', tier, needs, ...(also ? { also } : {}), cost, work: [0, 0, 0, 280, 450, 700, 900][tier], desc });
export const BREED_TECHS = {
  seedlore: t('Tohum Islahı', 3, 'nets', 'water', { wood: 80, food: 120 }, 'Seçim yapılan tarlada her kuşakta 2 tohum daha denenir. Bitki genlerinin tavanı bir basamak yükselir.'),
  pedigree: t('Soy Defteri', 4, 'breeding', 'script', { plank: 30, food: 120 }, 'Çobanlar akraba hayvanları çiftleştirmez. Akraba yavruların zayıflama olasılığı düşer.'),
  heredity: t('Kalıtım Bilimi', 6, 'seedlore', 'pedigree', { block: 60, food: 200 }, 'Hayvan ve bitki genlerinin tavanı bir basamak daha yükselir, her kuşakta 3 tohum daha denenir.'),
};
export const BREED_DEEDS = {
  seedlore: ['food', 500, 'En dolgun başağı yemeyip saklarken', 'daha çok tahıl topla'], pedigree: ['herd', 22, 'İki kardeş kuzunun çelimsiz yavrusuna bakarken', 'ağılda yavru yetiştir'], heredity: ['food', 2600, 'Mor ve beyaz bezelyeleri saymaya başlayınca', 'daha çok tahıl topla'],
};
