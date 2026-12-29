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

`npm start` ile oyunu açıp **Ocak Yolları** düğmesini seç. Açık köy varsa önce onu kaydeder. **Hedef** kutusundaki satırlar ilgili aracı açar. Balık satırı, yürüyerek ulaşılabilen bir iskele yerini gösterir. Yükü gönderdiğinde mal ambardan düşer. Ana köye dönmek için **Menü → Kaydet ve ayrıl → Devam et** yolunu izle.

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

## Sıradaki çalışma

Gemini ile [kararlaştırılan](https://github.com/emrecoruhlu0/koy-atesi/issues/1) yapı şablonlarına geç. Bir mahalleyi seçip başka bir yerde önizlemeyi ve plan olarak yerleştirmeyi dene. Mevcut yapım maliyetlerini, yerleştirme kurallarını, normal kaydı ve iki dili koru.
