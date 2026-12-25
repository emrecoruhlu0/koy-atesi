// Köy Odası'nın konuları ve konuşmaları. Süslü parantezli yerler köyün gerçek bilgisiyle dolar; bilgi yoksa o söz söylenmez.
// walk: çağrılacak köylü en çok kaç saniyelik yolda, beat: sözler arası saniye, lines: akşam başına söz.
export const HALL = { walk: 15, beat: 4.5, lines: 14 };
export const THEMES = {
  song: { name: 'Türkü ve eğlence', icon: 'mood', fx: 2, text: 'Sabah moral 2 fazla artar.' },
  lesson: { name: 'Usta dersi', icon: 'tool', fx: 5, text: 'Oturan herkes mesleğinde biraz ustalaşır. Odada bir usta olmalı.' },
  lore: { name: 'Buluş konuşması', icon: 'lore', fx: 1.5, text: 'Her oturan araştırmaya 1,5 emek katar. Bilge Evi gerekir.' },
  raid: { name: 'Savunma', icon: 'defence', fx: 8, text: 'Oturanlar dövüşmeyi öğrenir, ileride daha iyi bekçi olurlar.' },
  love: { name: 'Çöpçatanlık', icon: 'pop', fx: 0, text: 'Odadaki iki bekâr yakınlaşır, sabaha evlenebilirler.' },
  tale: { name: 'Köyün masalları', icon: 'event', fx: 2, text: 'En yaşlı köylü geçmişi anlatır. Sabah moral 2 fazla artar.' },
  mourn: { name: 'Yas', icon: 'mood', fx: 1, text: 'Acı paylaşılır, oturanların yası biter.' },
};
export const TALK = {
  song: { open: ['Sazı kim getirdi? Bu akşam dert yok!', 'Haydi {o}, sesin güzeldir, başla bir türkü.'],
    say: ['Ateş yanar, köy uyanır, karanlık bizden utanır...', '{o} yine sözleri unuttu!', 'Ayağımı tutamıyorum, bu türkü oynatır adamı.', 'Bir daha, bir daha! Bu sefer hep birlikte.', '{folk} kişi olduk. Bu oda yakında dar gelecek.', 'Şu {season} akşamlarını seviyorum.', 'Bugün sofra {meal} doluydu, keyfim yerinde.', 'Karnım doydu, ateş sıcak. Daha ne isterim?', 'Çocukken bu ezgiyi ninemden dinlerdim.', 'Biri kapıyı kapatsın, soğuk giriyor.', '{o}, sen oyna biz çalarız.', 'Eskiden bu köyde akşamları ses çıkmazdı.', 'Gülmekten yanağım ağrıdı.', 'Bu türküyü yarın tarlada da söyleyeceğim.'] },
  lesson: { open: ['Gelin yaklaşın, bu gece size {trade} işinin sırrını anlatacağım.'],
    say: ['Alet elini değil, sen aleti götüreceksin.', 'Acele eden iki kere yapar. Ben de böyle öğrendim.', 'Peki sen kaç günde öğrendin?', 'Bunu yarın denerim, sonra yine sorarım.', '{o}, sen bugün iyi iş çıkardın. Gördüm.', 'Benim ustam lafı uzatmazdı, bakışı yeterdi.', 'Elim hâlâ nasırlı, ama artık acımıyor.', 'Yani önce bakmak, sonra dokunmak gerek.', 'Hata yapmaktan korkma, aynı hatayı yapmaktan kork.', 'Bir {trade} sabah ilk işine bakar, akşam son işine.', 'Keşke bunu ilk gün söyleselerdi.', '{o} soruyor ama cevabı zaten biliyor.', 'İyi bir işin sesi bile başka çıkar.'] },
  lore: { open: ['{tech} üstüne düşündüm de, sanırım bir yolu var.', 'Bilgeler {tech} için kafa patlatıyor. Biz de konuşalım.'],
    say: ['Ya tersinden yaparsak?', 'Dur, dur. Bunu yere çizeyim.', '{o} haklı, geçen gün ben de aynısını gördüm.', '{tech} olursa işimiz yarıya iner.', 'Kâğıtta güzel duruyor, bakalım tarlada nasıl olacak.', 'Bir de çocuklara sorun, onlar hiç düşünmediğimizi söyler.', 'Bunu bilgelere yarın anlatmalıyız.', 'Olmaz demeyin, geçen sefer de olmaz demiştiniz.', 'Peki o zaman suyu nereden getireceğiz?', '{o}, bunu nereden biliyorsun?', 'Sonunda anladım! Yani, galiba anladım.', 'Yazan var mı? Sabaha unuturuz.', 'Önce küçüğünü yapalım, patlarsa küçük patlar.'] },
  raid: { open: ['Dün gece ucuz atlattık. Konuşmamız gerek.', 'Duvarın dışında ses vardı. Bu gece kim nerede duracak?'],
    say: ['{way} yanı zayıf, ben olsam oradan gelirdim.', 'Kulelerimizden biri tek başına {kills} düşman devirdi.', 'Dün gece {killed} tanesi geri dönmedi.', '{lord} bizi izliyor. Bunu hissediyorum.', 'Korkmuyorum demiyorum, ama kaçmıyorum da.', 'Kapıyı bir de arkadan destekleyelim.', '{o}, mızrağı öyle tutarsan elinden düşer.', 'Çocuklar içeride kalsın, ses çıkarmasınlar.', 'Geriye {cores} çekirdek kaldı. Bitecek bu iş.', 'Bekçilere sıcak çorba götürelim.', 'Işığın dışına adım atmayın, yeter.', 'Ben çatıdan bakarım, gözüm keskindir.', 'Bir daha gelirlerse biz de buradayız.'] },
  love: { open: ['{o}, bugün seni kuyunun başında gördüm.'],
    say: ['Görmüşsündür, ben de seni gördüm.', 'Şey... yarın birlikte yürüyelim mi?', 'Yarın işim çok. Ama akşam boşum.', 'Bu mendili sana işledim.', 'Annem seni soruyordu.', 'Sen gülünce oda aydınlanıyor.', 'Herkes bize bakıyor, sessiz konuş.', 'Baksınlar. Yarın bütün köy bilsin.', 'Bir ev kursak, penceresi ateşe baksa...', 'İki göz oda yeter bana.', 'Elin üşümüş, ateşe yaklaş.', 'Peki, ama düğünde sen oynayacaksın.', 'Oynarım. Kötü oynarım ama oynarım.'] },
  tale: { open: ['Ateşi harlayın çocuklar, size eski bir gün anlatacağım.'],
    say: ['{ago} gün önceydi. {story}.', 'Ben oradaydım, gözümle gördüm.', 'O gün hepimiz biraz değiştik.', 'Bunu bana hiç anlatmamıştın!', 'Sonra ne oldu? Sonra ne oldu?', '{o} o zaman daha bu odaya sığmazdı heyecandan.', 'Unutmayın diye anlatıyorum.', 'İlk gece yalnızca bir ateş vardı, bir de biz.', '{lord} adını o zaman kimse bilmezdi.', 'Bu hikâye her anlatışında uzuyor.', 'Uzasın, geceler de uzun.', 'Bir gün bizi de böyle anlatacaklar.'] },
  mourn: { open: ['{deads} yeri boş kaldı bu akşam.', 'Bu akşam türkü yok. Bir dakika susalım.'],
    say: ['{dead} olsaydı şimdi bir şaka yapardı.', 'Bana ilk işi o öğretmişti.', 'Ağlamak ayıp değil {o}.', 'Mezarına yarın çiçek götürelim.', 'Onun için de yaşayacağız.', 'Sandalyesini kaldırmayın, dursun.', 'Yalnız değilsin, hepimiz buradayız.', 'Ateşe onun için bir odun atıyorum.', 'Zor bir gündü. Yarın daha iyi olacak.', 'Adını çocuklara anlatacağız.'] },
  close: ['Geç oldu. Ateşi örtün, burada kıvrılalım.', 'Sabah iş var. Hadi iyi geceler.', 'Uykum geldi, gerisini yarın konuşuruz.'],
};
/** Odanın içindeki oturma yerleri (300×170 piksellik resimde): önce sedir ve ocak başı, sonra minderler. */
const SEATS = [[104, 86, 1], [196, 86, 1], [82, 86, 1], [218, 86, 1], [92, 112], [208, 112], [70, 122], [230, 122], [60, 86, 1], [238, 86, 1], [104, 134], [196, 134], [128, 142], [172, 142], [150, 146], [38, 86, 1], [48, 112], [252, 120], [84, 146], [216, 146], [16, 86, 1], [106, 158], [194, 158], [150, 162], [128, 160], [172, 160], [62, 142], [238, 142], [36, 128], [262, 142], [60, 160], [240, 160]];
export const seatAt = (k) => { const [x, y, sofa] = SEATS[k % SEATS.length], n = Math.floor(k / SEATS.length); return { x: x + n * 5, y: y + n * 3, sofa: !!sofa }; };
