// Köylülerin bağları: dostluk basamakları, hatıralar, dost halkaları ve akşam oturmaları. Değerler burada, kurallar social.js içinde.
/** ring: ateş başına oturanların uzaklığı, home: evi ateşe bu kadar yakın olan kalabilir, seats: en çok kişi, stay: oturulan en az süre, guest: konuk giden payı, road: dostun evi kendi evine en çok bu kadar uzak,
 *  gossip: laf taşıma olasılığı, hear: duyulanın payı, peace: araya girenin barıştırma olasılığı, wed: gönlü olanla evlenme payı, team: halkadan biriyle yan yana çalışmanın hızı, near: yan yana sayılan uzaklık, calm: düşman ateşe bundan yakınsa kimse oturmaz */
export const SOCIAL = { ring: 2.9, home: 10, seats: 9, stay: 5, joy: 2, guest: 0.14, road: 16, gossip: 0.3, hear: 0.06, peace: 0.35, wed: 0.7, team: 1.05, near: 6, heal: 7, size: 6, form: 24, keep: 8, every: 2, calm: 16 };
/** Basamaklar: iki tarafın güveninden küçük olanı (iyi) ya da büyük olanı (kötü) bakılır. */
export const TIES = {
  sworn: { at: 72, name: 'Can dostu', icon: '♥' }, close: { at: 48, name: 'Yakın dostu', icon: '♥' }, pal: { at: 22, name: 'Arkadaşı', icon: '♡' }, known: { at: 6, name: 'Tanıdığı', icon: '·' },
  cold: { at: -30, name: 'Küs', icon: '✕' }, feud: { at: -58, name: 'Hasmı', icon: '✕' },
};
/** Bir bağı kuran hatıralar. n: iki tarafa da eklenen güven, text: kişi kartında yazan. */
export const MOMENTS = {
  fire: { n: 14, text: 'Yangını birlikte söndürdüler.' },
  bed: { n: 12, text: 'Hasta yatağında yalnız bırakmadı.' },
  bread: { n: 18, text: 'Aç kaldığı gece ekmeğini bölüştü.' },
  works: { n: 7, text: 'Birlikte bir iş bitirdiler.' },
  hearth: { n: 5, text: 'Ateş başında yan yana oturdular.' },
  guest: { n: 8, text: 'Evinde konuk oldu.' },
  peace: { n: 38, text: 'Aralarını bir dost düzeltti.' },
  mourn: { n: 11, text: 'Aynı kaybın ardından ağladılar.' },
  tap: { n: 2, text: 'Su başında laflarlar.' },
  lesson: { n: 9, text: 'Zanaatı birlikte ilerlettiler.' },
  road: { n: 6, text: 'Uzak yollarda birlikte yürüdüler.' },
  found: { n: 30, text: 'Kaybolduğunda izini sürüp buldu.' },
  spat: { n: -10, text: 'Ağız dalaşına girdiler.' },
};
/** Dost halkaları: birbirine güvenen üç ve daha çok kişi. kind: ortak iş ya da huy. */
export const RINGS = {
  wood: { name: 'Baltacılar', text: 'Ormanda birbirini kollarlar.' }, stone: { name: 'Taşçılar', text: 'Ocaktan birlikte çıkarlar.' }, food: { name: 'Hasatçılar', text: 'Tarlada türküyü birlikte tuttururlar.' }, build: { name: 'Ustalar', text: 'Bir duvarı dört elden örerler.' }, craft: { name: 'Tezgâhçılar', text: 'Aletlerini paylaşırlar.' }, lore: { name: 'Meraklılar', text: 'Geceleri yıldızları sayarlar.' }, herd: { name: 'Çobanlar', text: 'Sürüyü birbirlerine emanet ederler.' }, store: { name: 'Ambarcılar', text: 'Her çuvalın yerini bilirler.' },
  merry: { name: 'Türkücüler', text: 'Ateş başında en son onlar kalkar.' }, bold: { name: 'Gözüpekler', text: 'Korkuyu birlikte yenerler.' }, generous: { name: 'Eli açıklar', text: 'Kapıları herkese açıktır.' }, diligent: { name: 'Erkenciler', text: 'Gün doğmadan buluşurlar.' }, hearth: { name: 'Ocakbaşılılar', text: 'Aynı ateşin çevresinde dost oldular.' },
};
export const TALES = {
  hearth: ['Bu akşam yıldızlar ne parlak.', 'Bir türkü tutturalım mı?', 'Ateşe bir odun daha at.', 'Dedem anlatırdı, burası hep ormanmış.', 'Gel, yanıma otur.', 'Bugün çok yorulduk ama değdi.'],
  praise: ['{o} iyi insandır, sözünden dönmez.', '{o} bana çok yardım etti.', '{o} varsa iş biter.'],
  blame: ['{o} ile iş yapılmaz.', '{o} arkamdan konuşmuş.', '{o} hiç değişmedi.'],
};
