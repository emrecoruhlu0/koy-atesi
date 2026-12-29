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

Gemini’nin planına göre kapsamı güncelle. `yeni-ufuklar` dalındaki doğa, deniz, karanlık, soy, lonca ve diğer genişlemeler ayrı kalsın. Oyun motoruna yeni alan eklemeden çalış. Kuralları, arayüzü ve testleri ayrı dosyalarda tut. Ana menü, kayıt ve döngü bağlantılarını `public/src/main.js` içinde küçük tut. Çevirileri `ceviri/en.json` içinde ayrı bir blokta topla.

## Doğrulama

Başlangıçta `node test/hepsi.mjs` ile 483 test geçti. Her turda değişen davranışı yeniden dene. Ana köy kaydının bayt bayt aynı kaldığını, aynı başlangıcın iki dilde de aynı sonucu verdiğini ve senaryonun son şafağı geçmediğini kontrol et.
