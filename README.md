<div align="center">

# 🔥 Köy Ateşi

**Gündüz köyünü büyüt. Gece karanlıktan gelenlere dayan. Sonra toprağı geri al.**

Tarayıcıda çalışan koloni, şehir kurma ve kule savunması oyunu.<br>
Oyun motoru yok, bağımlılık yok, görsel ya da ses dosyası yok: hepsi kodla üretiliyor.

### [▶ Hemen oyna](https://emrecoruhlu0.github.io/koy-atesi/) · [▶ Play in English](https://emrecoruhlu0.github.io/koy-atesi/en/)

![Sonbaharda hasat zamanı köy](docs/gorsel/koy.gif)

</div>

> **In English:** *Köy Ateşi* ("Village Fire") is a browser colony sim, city builder and tower defense game written in plain JavaScript, with no engine, no dependencies and no asset files. Grow your village by day, hold the line by night, and push back the living darkness. [Play it in English here](https://emrecoruhlu0.github.io/koy-atesi/en/), or pick your language in the menu under Settings (Ayarlar); both versions share the same save.

## Oyun

Yedi köylü ve bir ateşle başlarsın. Köylüleri tek tek yönetmezsin: bina kurar, işlere öncelik verir, savunma hattını çizersin, gerisini onlar yapar. Haritada ise canlı bir karanlık yayılır; toprağı bozar ve geceleri köye yaratık yollar. Bütün karanlık çekirdeklerini söndürürsen kazanırsın. Köy ateşi sönerse ya da köyde kimse kalmazsa kaybedersin.

![Karanlıktan gelen yaratıklar ve muhafızlar](docs/gorsel/gece.gif)

Dayanırsan birkaç çadır, zamanla fabrikaları ve parkları olan bir şehre dönüşür. Bu şehir 28. günde ve 107 kişilik:

![Sonbaharda büyük şehir](docs/gorsel/buyuk-sehir.png)

## Neler var?

| | |
|---|---|
| 🏘️ **Ateşten şehre** | Yüzden fazla bina. Oba olarak başlayan yerleşim büyükşehre uzanır: mahalleler, muhtar seçimi, belediye bütçesi, turizm |
| ⏳ **Altı çağ** | Ocak, Zanaat, Demir, Aydınlanma, Sanayi ve Modern Çağ. Her geçişte köyün yolunu sen seçersin |
| 💡 **128 buluş** | Dallanan bir buluş ağacı. Fikirler köylülerden çıkar, bulan kişinin adı köyün tarihine yazılır |
| 🧬 **Yaşayan köylüler** | Adları, aileleri, huyları, meslekleri ve anıları var. Genler çocuklara, hayvanlara ve ekinlere geçer |
| 🗣️ **Kendi kararını veren köy** | Köylüler gün içinde yaşadıklarından dert edinir, mecliste çare önerir, oylar ve imeceyle kurar. İşe yaramayanı söker, yarayanı töre yaparlar |
| 🕯️ **Yerin altı** | Maden katlarına inersin: galeri, ray, hava, su baskını, eski bir ocak ve karanlığın kökleri |
| 🌑 **Yayılan karanlık** | On düşman türü, büyük geceler ve planları olan bir Karanlığın Efendisi |
| ⛏️ **Zengin ekonomi** | Tarım, hayvancılık, katmanlı madenler, petrol, çelik, enerji hatları ve makineler |
| 🚋 **Ulaşım** | At arabası, buharlı katar, tramvay, kamyon ve metro |
| 🤝 **Komşular** | Kendi yurdu olan altı halk: ticaret, ittifak, küslük ve akınlar |
| 🗺️ **Her oyunda yeni harita** | Vadi, Kıyı, Adalar ve Dağlık. 192×192'den 1024×1024'e altı boyut, dört zorluk, dört mevsim |

## Ekran görüntüleri

![Kış gecesinde kasaba](docs/gorsel/kis-gecesi.png)

| Gece savunması | Kışın kasaba |
|:---:|:---:|
| ![Gece savunması](docs/gorsel/gece.png) | ![Kar altında kasaba](docs/gorsel/kis.png) |
| **Buluş ağacı** | **Şehir yönetimi** |
| ![Buluş ağacı](docs/gorsel/buluslar.png) | ![Şehir ekranı](docs/gorsel/sehir.png) |
| **Bir köylünün hayatı** | **Evin içi** |
| ![Köylü paneli](docs/gorsel/koylu.png) | ![Evin içi](docs/gorsel/ev-ici.png) |

## Çalıştırma

Kurulum istemeden oynamak için: **<https://emrecoruhlu0.github.io/koy-atesi/>**. Bilgisayarda klavye ve fareyle oynanır.

Kendi bilgisayarında çalıştırmak için [Node.js](https://nodejs.org) 20 ya da üstü yeterli, `npm install` gerekmez.

```sh
npm start
```

Sonra <http://localhost:3007> adresini aç ve **Öğrenerek başla**'yı seç. Port `PORT` ortam değişkeniyle değişir. Kayıtlar tarayıcıda durur, menüden dosya olarak da indirilebilir.

| Tuş | İş |
|---|---|
| `W` `A` `S` `D`, fare tekerleği | Haritada gezin, yakınlaş |
| `Boşluk` | Duraklat |
| `1`–`9` | Açık sekmeden bina seç |
| `Z` / `C` | Bina sekmesini değiştir |
| `V` | İmlecin altındaki binadan bir tane daha |
| `T` | Çağlar ve buluşlar |
| `P` | Planlama |
| `L` | Harita katmanları |
| `F1` | Yardım: şimdi ne yapmalıyım? |

## Nasıl yapıldı?

- **Saf JavaScript.** Oyun kuralları (`public/src/sim/`) tarayıcıdan bağımsızdır, Node'da da çalışır.
- **Görseller kodla çizilir**, ekran kartında WebGL2 ile gösterilir. Müzik ve efektler Web Audio ile üretilir.
- **389 otomatik test** kuralları denetler (`npm test`). Dengeyi, oyunu baştan sona oynayan botlar ölçer.

Kodun haritası ve denge ölçümleri: [geliştirme notları](docs/gelistirme.md). Sıradaki fikirler: [fikirler](docs/fikirler.md).

---

[Rise to Ruins](https://store.steampowered.com/app/328080/)'ten esinlenen bağımsız bir hayran projesidir; o oyunla bağlantısı yoktur, kodunu ya da görsellerini içermez.
