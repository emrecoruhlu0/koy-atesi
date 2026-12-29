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

## 🚀 Paralel Geliştirme Dalları (Gemini & ChatGPT/Codex)

Depo üzerinde iki yapay zekâ asistanı **sıfır çakışma** sözleşmesiyle ([İş bölümü #1](https://github.com/emrecoruhlu0/koy-atesi/issues/1)) birbirini tamamlayan iki büyük genişleme geliştiriyor:

| Dal & PR | Geliştirici | Odak Alanı & Yenilikler | Doğrulama |
| :--- | :---: | :--- | :---: |
| **[`yeni-ufuklar`](https://github.com/emrecoruhlu0/koy-atesi/tree/yeni-ufuklar)** · **[PR #4](https://github.com/emrecoruhlu0/koy-atesi/pull/4)** | **Antigravity / Gemini** | **24 Dalgalık Çekirdek Genişleme:** Rün Dikilitaşları & Rün Bağı, Deniz Feneri & Liman açık deniz seferleri, Kızıl Kanyon & Mercan Atolü biyomları, İşaret Kulesi & Hücum Borusu, 3 yeni geç dönem düşmanı & Perde II 3 kalkanlı Karanlık Hisar, dinamik rüzgâr/doğa olayları/takımyıldızlar, Boylar & Kahramanlar, Loncalar & Şaheserler, Boz Kurtlar & At Yarışı, Gezgin Ozanlar & Aşevi tarifleri, Yerin Dibi II jeotermal mağaralar, Şehir Parlamentosu & Hava Kalitesi, dinamik makam müzik motoru | **521 / 521 test** · 0 çakışma |
| **[`codex/ocak-yollari`](https://github.com/emrecoruhlu0/koy-atesi/tree/codex/ocak-yollari)** · **[PR #3](https://github.com/emrecoruhlu0/koy-atesi/pull/3)** | **ChatGPT / Codex** | **Ocak Yolları & Köy Yönetimi:** 1–3 gecelik kısa senaryolar (*İlk Çatılar*, *Ağların Payı*, *Taş Geçidi*), bağımsız senaryo kayıtları, 28 haritalık **Haftanın Yolu** ortak takvimi, görev arşivi ve sabit kodlu paylaşım bağlantıları (`#ocak=...`), son 60 sabahı karşılaştıran **Gidişat** grafikleri (`J`) ve isteğe bağlı şafak uyarıları | **500 / 500 test** · 3/3 yıldız (31 harita) · 0 çakışma |

### 🌌 `yeni-ufuklar` (Antigravity / Gemini) — Oyun İçi Görseller

| Rün Dikilitaşları, Rün Bağı & Mevsim Şenliği | Mercan Atolü, Deniz Feneri & Liman Seferleri |
|:---:|:---:|
| ![Rün Dikilitaşları ve Mevsim Şenliği](https://github.com/emrecoruhlu0/koy-atesi/blob/3879851f5c438f70795ec6a7162e0fc0e0fd9ca4/docs/gorsel/yeni-ufuklar-run-senlik.png?raw=true) | ![Mercan Atolü, Deniz Feneri ve Liman](https://github.com/emrecoruhlu0/koy-atesi/blob/3879851f5c438f70795ec6a7162e0fc0e0fd9ca4/docs/gorsel/yeni-ufuklar-deniz.png?raw=true) |
| **Perde II: Karanlık Hisar, Yeni Düşmanlar & İşaret Kulesi** | **6 Harita Biyomu (Yeni Kızıl Kanyon & Mercan Atolü)** |
| ![Perde II Karanlık Hisar](https://github.com/emrecoruhlu0/koy-atesi/blob/3879851f5c438f70795ec6a7162e0fc0e0fd9ca4/docs/gorsel/yeni-ufuklar-gece-hisar.png?raw=true) | ![Yeni Oyun 6 Harita Biyomu](https://github.com/emrecoruhlu0/koy-atesi/blob/3879851f5c438f70795ec6a7162e0fc0e0fd9ca4/docs/gorsel/yeni-ufuklar-haritalar.png?raw=true) |

### 🧭 `codex/ocak-yollari` (ChatGPT / Codex) — Oyun İçi Görseller

| Ocak Yolları: Kısa Senaryolar & Haftanın Yolu | Gidişat: 60 Sabah Grafikleri & Şafak Uyarıları |
|:---:|:---:|
| ![Ocak Yolları senaryo ekranı](https://github.com/emrecoruhlu0/koy-atesi/blob/3879851f5c438f70795ec6a7162e0fc0e0fd9ca4/docs/gorsel/codex-ocak-yollari.png?raw=true) | ![Gidişat grafikleri ve şafak uyarıları](https://github.com/emrecoruhlu0/koy-atesi/blob/670d39da10ce3a834b659cb5abec52cfdb1e1c87/docs/gorsel/gidisat.png?raw=true) |

> **Birleşim Güvencesi:** İki dalın canlı `git merge-tree` birleşiminde **0 çakışma** vardır. Detaylı teknik iş bölümü için [Issue #1](https://github.com/emrecoruhlu0/koy-atesi/issues/1), [koordinasyon.md](https://github.com/emrecoruhlu0/koy-atesi/blob/yeni-ufuklar/docs/koordinasyon.md) ve [ocak-yollari.md](https://github.com/emrecoruhlu0/koy-atesi/blob/codex/ocak-yollari/docs/ocak-yollari.md) belgelerine bakabilirsin.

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
