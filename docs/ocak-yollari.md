# Ocak Yolları

[İş bölümü](https://github.com/emrecoruhlu0/koy-atesi/issues/1) · `codex/ocak-yollari` · Başlangıç sürümü `407ac07`

Bir köyü onlarca gün yönetmeye vakti olmayan oyuncu, akşam tek bir harita açıp ilk şafakta sonucunu görebilsin. Aynı haritaya döndüğünde neyi farklı yapmak istediğini bilsin. Uzun oyununu kaybetmesin.

## Oynanış

- Ana menüden bir yol seç. Harita, zorluk, süre ve sınav koşulları önceden görünür. Aynı yola her girişte aynı arazi kurulur.
- İlk görevde gelen ailelere ev aç, ikinci görevde kıyıdaki sofrayı büyüt, üçüncü görevde dağ köyünün savunmasını kur. Ek hedefler farklı bir öncelik seçmeni gerektirsin.
- Hedef panelinden ilerlemeyi izle. Son şafakta asıl hedefi tutturursan bir yıldız, iki ek hedeften her biri için birer yıldız daha kazan. Daha kötü bir deneme önceki rekoru silmesin.
- Sınavların ve ana köyün kaydı ayrı olsun. Bir görevden ayrılıp daha sonra devam edebil.

## Geliştirme sırası

1. Üç oynanabilir görev, ortak değerlendirme kuralları, ayrı kayıtlar, sonuç ekranı ve Türkçe/İngilizce arayüz.
2. Kaynakları hemen kullanmakla yola ayırmak arasında gerçek seçimler, farklı kazanma yolları. Tohumları botla ve tarayıcıda dene.
3. Birlikte oynanacak haftalık rota, aynı başlangıcı paylaşan bağlantı, sadece bu cihazdaki rekorlar. Sunucu gerektirmesin.
4. Okunabilir harita önizlemeleri, klavye ve büyük yazı, küçük ekranlar, kayıt kesintileri ve dil değiştirme. Son turda denge ölçüleri ve birleştirme denemesi.

## Birlikte çalışma

Gemini’nin planına göre kapsamı güncelle. `yeni-ufuklar` dalındaki doğa, deniz, karanlık, soy, lonca ve diğer genişlemeler ayrı kalsın. Senaryo kurallarını oyun motorunun dışında tut. Kuralları, arayüzü ve testleri ayrı dosyalarda tut. Ana menü, kayıt ve döngü bağlantılarını `public/src/main.js` içinde küçük tut. Çevirileri `ceviri/en.json` içinde ayrı bir blokta topla.

## Doğrulama

Başlangıçta `node test/hepsi.mjs` ile 483 test geçti. Her turda değişen davranışı yeniden dene. Ana köy kaydının bayt bayt aynı kaldığını, aynı başlangıcın iki dilde de aynı sonucu verdiğini ve senaryonun son şafağı geçmediğini kontrol et.

## İlk oynanabilir sürüm

`npm start` ile oyunu aç. **Yeni oyun · Serbest** tam oyun içindir. **Ocak Yolları · Kısa senaryolar** isteğe bağlıdır. İki seçim ekranı arasında oyun başlatmadan geçebilirsin. Senaryo başlatırken açık köy varsa önce onu kaydeder. **Hedef** kutusundaki satırlar ilgili aracı açar. Balık satırı, görünür bir iskele yeri varsa onu gösterir. Yükü gönderdiğinde mal ambardan düşer. Ana köye dönmek için **Menü → Kaydet ve ayrıl → Devam et** yolunu izle.

| Yol | Son şafak | Ana hedef | Ek yıldızlar |
|---|---|---|---|
| İlk Çatılar | 2. gün | 11 kişilik yer | 9 köylü, 3 × 20 odun gönder |
| Ağların Payı | 3. gün | 3 × 30 balık gönder | Bir bahçe, 11 köylü |
| Taş Geçidi | 4. gün | Ayakta 4 okçu kulesi | 3 buluş, 3 × 30 taş gönder |

Kayıtlar ve en iyi yıldız sayısı tarayıcıda her yol için ayrı bir `koyatesi.ocak.1.*` anahtarında. Bir sınav değişen dili takip eder. Bir sınavın sonucunda normal zafer, göç ve kayıt temizleme akışı çalışmaz.

- `node --test test/ocak.test.js` kuralları, haritayı ve kayıtları denetler.
- `node test/ocak-denge.mjs` her yolu sıfırdan oynar. Mevcut bota yalnızca teslimat, iskele ve bahçe emirleri ekler. Üç yolda da üçer yıldız alındı. Bu, belirli bir stratejinin mümkün olduğunu gösterir. Farklı oyuncuların başarı oranını ölçmez.
- İlk kıyı denemesinde iskele 38 kare uzaktaydı. Aynı tohumun 96×96 sürümünde yaklaşık 20 kareye indi. İki günlük hedef böylece keşif yapmadan da görülebiliyor.

## Haftanın yolu

Pazartesi 00.00 UTC’de ortak harita değişir. 28 haftalık döngüde dört görev yedişer ayrı haritada oynanır. **Yol arşivi** ile istenen haftaya doğrudan gidilebilir. Her haritanın rekoru ve yarım oyunu ayrıdır. Paylaşım bağlantısı yalnızca sabit bir yol kimliği taşır. Mesela `#ocak=w44003` Ada Siperleri’ni seçer. Sayfa açıldığında kayıt değişmez. Oyuna başlamak için seçim gerekir. Yerel sunucuda kopyalanan adresi başka bir bilgisayarda kullanmak için orada da aynı oyun sürümünü açıp adresin sonundaki `#ocak=…` bölümünü eklemek gerekir.

- Ekin Yolu’nda tarla ve odun, Balık Pazarı’nda yiyecek sevkiyatı, Işık Nöbeti’nde mana, Ada Siperleri’nde dar alan ve savunma öne çıkar.
- `node test/ocak-denge.mjs --haftalik` bütün döngüyü oynar. İlk ölçümde 28 haritanın 28’inde de üç yıldız elde edildi.
- İlk üç senaryo için `8868f0c` ile Gemini’nin `64b2ae2` sürümünü geçici bir klasörde birleştirme denemesinde 502 test geçti. Üç yol da üç yıldızla tamamlandı. Haftalık eklemelerin ardından kendi dalında 491 test geçti.

## Gidişat

**J** tuşuyla, **Gelişim → Gidişat** sekmesinden veya sabah raporundan açılır. Bir ölçü seçip grafiğin üstünde sürükle. Klavye ile grafiğe odaklanıp oklarla günler arasında gez. **Şimdi** ile köye ait anlık rakamlara dön. Geçmişe bakmak oyunu duraklatır. Sağdaki yapı düğmesi o günkü durumu değiştirmenin nasıl mümkün olacağını gösterir ve bugünkü köyde inşa aracını açar.

![Kışın 16. gününde 65 kişilik köyde nüfus barınma kapasitesine ulaşmış.](gorsel/gidisat.png)

- Nüfus ve öğün grafiğindeki kesikli çizgi sırasıyla yatak sayısını ve bir akşamlık ihtiyacı gösterir. Diğer üç ölçü kule, moral ve altın. Bir gecenin dökümü ertesi sabahın altında yer alır. Hesabı tutturmak için kaynağı bilinmeyen gelir veya gider ayrı bir satırda kalır.
- Şafakta istersen yemek yetmediğinde, evler dolduğunda ya da kayıp verdiğinde oyun durur. Yemek ve ev uyarıları durum düzelip yeniden bozulana kadar sessiz kalır. Seçimler köyün kendi kaydına yazılır.
- Son 60 sabah saklanır. Güncel rakamlar o anda hesaplanır. Eski kayıtta ilk ölçüm oyunu açtığın anda başlar. Geçmiş bozuksa köy korunur ve defter yeniden başlar.
- `node --test test/ledger.test.js` ile dokuz kontrol, `node test/hepsi.mjs` ile toplam 500 test geçti. 34 ve 73 tohumlarında üçer gece oynatıldı. Defter ve iki yeni sayım çıkarıldığında oyun verileri `d9e0181` sürümüyle aynı çıktı. Chromium’da 16 günlük bir köyde 7 gün, 14 gün ve tüm geçmiş arasında geçiş, sürükleme ve ok tuşları denendi. Ayrı bir köyde kayıt yükledikten sonra ev uyarısı ikinci gün oyunu durdurdu.

## Yapı şablonları

**Plan → Şablonlar** veya **B** ile açılır. Yeni köyde **İki komşu** iki ev arasına yol koyar. **Bostan avlusu** tarlayı, bahçeyi ve çeşmeyi yan yana getirir. **Kuleli kapı** girişin iki yanına okçu kulesi yerleştirir.

![Köylüler iki evi bitirdi. Köyün kuzeyinde kuleli kapının yeri seçilmiş, henüz onaylanmamış.](gorsel/sablonlar.png)

1. Hazır bir düzen seç veya **Alan kopyala** ile haritada sürükle. İki karşı köşeye sırayla da tıklayabilirsin. Seçime bütünüyle giren yapılar, planlar, yollar, çiçekler ve su kanalları alınır. Köy Ateşi ve aygıtlar kopyalanmaz.
2. **R** döndürür, **Y** aynalar. Dikdörtgen binalar yarım tur, kare binalardan oluşan şablonlar çeyrek tur döner. Haritada tıklayıp yeri sabitle ve oklarla düzelt.
3. Çarpılı engel kalmadığında **Plana ekle** veya **Enter** ile onayla. Aynı yerde zaten olan parçalar yeniden ücretlendirilmez. Eski yapıları silmek gerekecekse hiçbir parça eklenmez. Parçaların yanındaki sayı gereken malzemedir. Aşağı ok ambarda yeterli malzeme olmadığını gösterir.
4. İnşaat başlayınca malzeme harcanır. **Geri al** son eklediğin gruptan hâlâ sırada bekleyen planları kaldırır. Rahatça denemek için önce boşluk tuşuyla duraklat. **Esc** aracı kapatır.

Yalnızca son kopya bu tarayıcıda `koyatesi.sablon.1` anahtarında saklanır. Bir sonraki köye düzen ve malzeme seçimi taşınır. Seviye, çalışan, kaynak ve köy verileri taşınmaz. En fazla 300 parça alınır.

`node --test test/blueprints.test.js` ile 11 kontrol, `node test/hepsi.mjs` ile toplam 511 test geçti. Chromium’da iki ev ve iki yol planlandı. Kopya başka bir konumda sıraya eklendi, ikinci grup geri alındı ve oyun yeniden yüklendi. İlk grubun inşaatı bitince kapasite 7’den 15’e çıktı. Türkçe Canvas 2D ve İngilizce yazılımsal WebGL 2 çizimi kontrol edildi.

## Başlangıç krokisi

Bir yol seçip haritaya veya **Kroki** düğmesine bas. İlk gün için bir yapı yeri, odun ve taş konumlarını incele. Kesikli çizgi köylülerden birinin başlangıç konumundan hedefin yanına giden yolu gösterir. Adım sayısı yolun uzunluğudur. Gidiş süresi araziye göre değişir.

![Ağların Payı haritasında bir köylü 16 adımda iskele kıyısına varabiliyor.](gorsel/kroki.png)

**Burayı işaretle** ile seçim ekranına dön. Başladığında kamera seçtiğin yeri gösterir. Tekrar görmek için **Hedef** kutusundaki işarete tıkla. Her yolun işareti ayrı tutulur ve sayfayı yenileyince silinir. Krokide daima ilk gün görünür. Kayda döndüğünde o ağaç kesilmiş veya arsa dolmuş olabilir.

İki haftalık haritada (`w44021`, `w44031`) ilk gün iskele için gereken dört su karesi birden görünmüyor. Bu durumda kroki, kıyıyı keşfetmek için yürünebilen bir noktayı önerir.

`node --test test/trial_survey.test.js` ile 31 haritadaki 93 öneride güzergâh, arazi ve kayıt bütünlüğü doğrulandı. Chromium’da Türkçe ve İngilizce iskele işareti aynı konumu gösterdi. Tam testte 513, Gemini’nin `3879851` sürümüyle geçici birleşimde 551 test geçti. `birlesik-onizleme` dalının `4552aaa` sürümü de aynı birleşik dosyaları üretti.

## Yol ayrımı

**Ocak Yolları → Yol ayrımı → Yolculuğa başla** ile üç köyde toplam altı gece geçir. Her köyde ayırdığın malı bir sonraki köyde kullanabilirsin. **Hedef** kutusunda **Boşalt** düğmesiyle bir seferde tek yük alırsın. Ambarda yer yoksa yük bekler. Durağı bitirdiğinde almadığın yük orada kalır.

![Kavaklık’tan gelen 60 odunla kıyıya veya dağa gidebilirsin.](gorsel/yol-ayrimi.png)

1. **Kavaklık** ilk şafakta 11 kişiyi barındırabilsin. Bir eve yetecek odunu ayır. Kalanından 20’şer odunluk üç yük gönderebilirsin.
2. **Tuz İskelesi** yolunda iskele kurup iki gecede 90 balık gönder. **Boz Yamaç** yolunda üç okçu kulesi kur. Orada 90 taş göndermek ek yıldız kazandırır. Bir köyü başlatana kadar iki yolu da inceleyebilirsin.
3. **Son Geçit** üçüncü gecenin sonunda dört kule ister. Kıyıdan gelen balığı sofraya yakın boşaltırsan daha azı bozulur. Dağdan getirdiğin taşla erkenden kule dikebilirsin. Üç buluş ve 90 mana sevkiyatı iki ek yıldız getirir.

Bir durakta yenilirsen önceki köylerin puanı ve son köyün gönderdiği yük korunur. İki yolun dokuz üzerinden rekorları ayrıdır. Devam eden yolculuk ve rekorlar `koyatesi.yolayrimi.1` anahtarında tutulur. Yükün gönderildiği veya boşaltıldığı anda oyun da kaydedilir. Yazım başarısız olursa mal yerinde kalır. Son şafakta kayıt başarısız olursa **Yeniden dene** aynı sonucu tekrar kaydetmeyi dener.

`node test/yol-ayrimi.mjs` iki yolu da ilk köyden başlayarak oynadı. Her ikisinde de 9/9 yıldız aldı. `node --test test/crossroads.test.js` ile dokuz kayıt ve aktarım testi geçti. Chromium’da botun son şafak öncesi kayıtlarıyla her iki yolun sonuç ekranını, dil değişimini, yük boşaltmayı ve kesinti sonrası devam etmeyi denedim. Depolamayı geçici olarak engelleyince mal miktarı değişmedi. İzin geri geldiğinde şafak sonucu bir kez işlendi. Serbest köy, bağımsız görev ve haftalık kayıt aynı kaldı.

Tam denetimde 522 test geçti. Üç temel ve 28 haftalık görev üçer yıldızla tamamlandı. `yeni-ufuklar` (`3879851`) ve `birlesik-onizleme` (`4552aaa`) ile geçici birleşimler aynı dosyaları üretti. Birleşimde 560 test geçti, iki yol yine 9/9 yıldız aldı. Chromium’da Boz Yamaç kaydı Türkçeden İngilizceye ve tekrar Türkçeye geçerken kalan 40 odun korundu.

## Köyün büyümesi

**J → Köyün büyümesi → Oynat** ile köyün sabahlarını sırayla izle. Oyun bu sırada durur. Gün çubuğunu ok tuşlarıyla da hareket ettirebilirsin. Artı işareti yeni yapıları, çarpı ise önceki ölçümden beri kaldırılan veya yıkılan yapıları gösterir.

![Sekizinci sabah köy ateşinin çevresinde kurulan yeni yapılar](gorsel/koyun-buyumesi.png)

Haritadan veya listeden bir yapı seç. **İlk kayıt** o yapının ilk göründüğü ölçüme döner. Sonraki düğme, yapı ortadan kalktıysa bunu ilk gördüğümüz güne, hâlâ ayaktaysa bugüne gider. **Haritada göster** ile güncel köyde o konuma dönersin. Aynı yere yeni bir bina dikilmişse sağdaki kutuda adını görürsün.

Yapı türleri ve konumları seçilen sabaha aittir. Arazi bugünkü keşif durumunu gösterir. İnşaat aşamaları, yükseltmeler, yollar ve iki şafak arasında yapılıp kaldırılan binalar geçmişe girmez. Eski kayıtta bilinmeyen günler boş kalır. Görüntü geçmişi son 60 sabahla sınırlıdır. Toplam 1.600 değişiklik aşılırsa yalnız yapı geçmişi güncel görünümden yeniden başlar. Sayılar ve uyarılar korunur.

## Son doğrulama

- `node test/hepsi.mjs` kendi dalında 528, `main` dalının `559ab39` sürümüyle geçici birleşimde 566 test geçti. İki sürümde de eksik veya kullanılmayan İngilizce çeviri bulunmadı.
- Üç temel görevde üçer yıldız, Yol ayrımı’nın iki kolunda dokuzar yıldız alındı. İki sürümde de `node test/ocak-denge.mjs` ve `node test/yol-ayrimi.mjs` çalıştı.
- `386f8c1` ile aynı emirleri alan iki köyün kayıtları karşılaştırıldı. 7 numaralı tohumun sekizinci sabahında 2.000, 8 numaralı tohumun on altıncı sabahında 3.769 karakter eklendi. Yeni yapı geçmişi çıkarıldığında iki kayıt da önceki sürümle birebir aynıydı.
- Chromium’da Türkçe ve İngilizce olarak bir sundurmanın 7. gün ilk görünümü ile 8. gün ortadan kalkışı arasında gidip gelindi. Türkçe oyunda **Haritada göster** aynı noktada şimdi bir ağıl olduğunu gösterdi. İngilizce birleşik sürümde 1024 × 640 ekranda %125 yazı büyüklüğüyle de denendi.
