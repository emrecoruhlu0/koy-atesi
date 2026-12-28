// Cümleyi parçalardan ya da Türkçe eklerle kuran yerler: [dosya, Türkçe koddaki parça, İngilizce kopyadaki karşılığı].
// Parça dosyada tam bir kez geçmeli; kod değişip parça bulunmazsa derleme durur. Yamanın içinde kalan sabitler sonra sözlükten geçer.
export const PATCHES = [
  ['main.js', "LANG = 'tr'", "LANG = 'en'"],
  ['main.js', "`${v.deal.buy ? 'ona' : 'ondan'} ${GOODS[v.deal.g].name.toLocaleLowerCase('tr')} ${v.deal.p ? `${v.deal.buy ? 'sattı' : 'aldı'}, ${v.deal.p} akçe` : v.deal.buy ? 'hediye etti' : 'hediye aldı'}.`", "`${v.deal.p ? (v.deal.buy ? 'sold them' : 'bought') : v.deal.buy ? 'gave them' : 'was given'} ${v.deal.g === 'charm' ? 'an' : 'a'} ${GOODS[v.deal.g].name.toLowerCase()}${v.deal.p ? ` for ${v.deal.p} coins` : ''}.`"],
  ['main.js', '/takım/.test(t)', '/gear/i.test(t)'],
  ['main.js', "guards: 'bekçi', beds", "guards: 'guards', beds"],
  ['city_ui.js', '/ \\(şimdi.*/', '/ \\(now.*/'],
  ['city_ui.js', "`${b.rise > 0 ? 'yarın' : 'iki'} sabah${b.rise > 0 ? '' : ' sonra'} ${next.name.toLocaleLowerCase('tr')} olur.`", "`becomes a ${next.name.toLowerCase()} ${b.rise > 0 ? 'tomorrow morning' : 'in two mornings'}.`"],
  ['sim/city.js', "`${CLASSES[r.homes[0]].name}nde${r.homes[0] < 3 ? ' ya da iyisinde' : ''} oturan`.replace('Konaknde', 'Konakta')", "`Residents of: ${CLASSES[r.homes[0]].name}${r.homes[0] < 3 ? ' or better' : ''}`"],
  ['sim/grove.js', "${n ? `yalnız ${n} ağaçlık kare` : 'kesilecek ağaç'} kal${n ? '' : 'ma'}dı.", "${n ? `there are only ${n} tiles of trees left` : 'there are no trees left to cut'}."],
  ['sim/grove.js', 'Köyün çevresinde ${n ?', 'Around the village ${n ?'],
  ['sim/grove.js', 'Fidanlık kurarsan orman geri gelir.`', 'Build a Tree Nursery and the forest comes back.`'],
  ['sim/inventions.js', '/yangın/', '/yangın|the fire/'], // aynı kayıt iki dilde de açılabilir
  ['sim/inventions.js', '/kaybetti/', '/kaybetti|Lost their/'],
  ['sim/inventions.js', '/keşfine/', '/keşfine|exploring/'],
  ['sim/ideas.js', "const v = [...name.toLocaleLowerCase('tr')].filter((c) => 'aıoueiöü'.includes(c)).pop() ?? 'e', end = 'aıoueiöü'.includes(name.at(-1).toLocaleLowerCase('tr'));", ''],
  ['sim/ideas.js', "`'${end ? 'n' : ''}${{ a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[v]}n`", '"\'s"'],
];
// Olduğu gibi kalan aralıklar: kişi ve aile adları.
export const KEEP = { 'sim/data.js': [/export const CLANS = \[[^\]]*\]/, /export const NAMES = \[[^\]]*\]/] };
export const PAGE = {
  "<script>try { if (localStorage.getItem('koyatesi.dil') === 'en') location.replace('en/' + location.hash); } catch { /* depolama kapalı */ }</script>": '', // yönlendirme yalnız ana adreste
  'lang="tr"': 'lang="en"', '<title>Köy Ateşi</title>': '<title>Village Fire</title>', '"Oyun haritası"': '"Game map"', '"Özel mallar"': '"Special goods"',
  '"Bu gece düşman kalabalık gelecek. Atlatırsan bir nimet seçersin."': '"Enemies come in large numbers tonight. Survive and you choose a boon."', '>Bu gece büyük gece<': '>Great night tonight<',
  '"Gelişim: çağlar ve buluşlar (T)"': '"Progress: ages and discoveries (T)"', '"Duraklat (Boşluk)"': '"Pause (Space)"',
  '"Tam ekran (F11). Esc oyunun pencerelerini kapatır, çıkmak için Esc\'e basılı tut."': '"Full screen (F11). Esc closes the game\'s windows, hold Esc to leave."', '"Tam ekran"': '"Full screen"',
  '"Yardım: şimdi ne yapmalıyım? (F1)"': '"Help: what should I do now? (F1)"', '"Yardım"': '"Help"', '>Menü<': '>Menu<', '"Köy panelleri"': '"Village panels"', '>Hedef<': '>Goals<', '>İşler<': '>Jobs<', '>Olay<': '>Events<',
  '"Hedefler"': '"Goals"', '"İş öncelikleri"': '"Job priorities"', '"Gece vardiyası"': '"Night shift"', '"Son olaylar"': '"Recent events"', '"Planlama ve harita katmanları"': '"Planning and map layers"', '>Planlama (P)<': '>Planning (P)<',
  '>Yıkılanı yeniden kur<': '>Rebuild what falls<', '>Harita katmanı<': '>Map layer<', '"Küçük harita"': '"Minimap"', '"Küçük haritayı gizle"': '"Hide the minimap"', '"Kutular"': '"Boxes"', '"Gösterilen yer"': '"Shown place"', '"Enerji"': '"Energy"',
  '"Ambar"': '"Storehouse"', '"Malzeme"': '"Materials"', '"Gelişim"': '"Progress"',
};
export const STYLE = { "' • hazır'": "' • ready'" };
// İngilizce adlar uzun: araştırma ağacında ve bina çubuğunda sığsınlar diye style.css'in sonuna eklenir.
export const EXTRA = `
#bar #build .item .name { padding-right: 0; font-size: calc(11.8px * var(--fs)); letter-spacing: -.03em; }
.tree .tech strong { white-space: normal; font-size: calc(12.5px * var(--fs)); line-height: 1.12; }
.tree .tech.drawn { grid-template-columns: 24px minmax(0, 1fr); column-gap: 5px; padding: 4px 4px 4px 6px; } .tree .tech.drawn .pic { width: 24px; height: 24px; }
.tree .tech.drawn strong { font-size: calc(11.8px * var(--fs)); letter-spacing: -.03em; }
.tree .branch strong, .tree .branch h2 { white-space: normal; line-height: 1.12; }
`;
