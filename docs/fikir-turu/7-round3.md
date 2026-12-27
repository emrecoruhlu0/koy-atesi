# Topic 7, round 3: the finished Buluşlar screen

Tags: **[code]** read in the code, **[measured]** my read-only runs, **[arith]** arithmetic, **[guess]**, **[new]** proposed. Paths are under `public/src/`. Names, days and counts inside the mockups are invented. Nobody has played this design.

## 0. In five lines
1. **Look for a need, not a science.** The 115 regular techs move from 6 branches to 13 needs (Yemek, Kuleler, Ulaşım...). No tech is deleted and no rule changes. The largest tree shrinks from 29 boxes to 13.
2. **Every card is a picture**, and the opened card shows *Bugün / Öğrenince* with the villagers who would use it.
3. **Learned techs are the village's wall:** what, who, which day, what stands because of it.
4. **İcat becomes a workbench:** the machine lies there in three drawn parts, and you may swap one before the trial using what past explosions taught you.
5. The sceptic is right that my round 2 was mostly repair. Points 2-4 answer that.

## 1. The Bilgeler side, wide window

Same card size as today (up to 1340 x 670, `style.css`). Left: needs. Middle: that need's tree, columns are ages. Right: the opened card. Bottom: the queue.

```
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Çağlar  [BULUŞLAR]  Komşular  Nimetler  Karanlık  Şehir  Köyün tarihi                                                    [Kapat]  │
│───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────│
│  ( BİLGELER )  ( Mucit )            Bilgeler köye bir şey öğretir. Mucit sana bir şey yapar.                                      │
│                                                                                                                                   │
│ NEYE İHTİYACIN VAR?   │ YEMEK   4/11                                                               │ ┌──────────────────────────┐ │
│ ▌Yemek       ◐ ● 2    │ Baştan açık   Baştan açık   Zanaat        Demir         Modern             │ │ TUZLAMA                  │ │
│  Hayvan        ● 1    │ ╔═══════════╗ ╔═══════════╗ ╔═══════════╗ ┌───────────┐ ┌───────────┐      │ │ Taze yemek yarı hızda    │ │
│  Sağlık, aile  ● 3    │ ║ (su arkı) ║━║ (kiler)   ║━║ (kar,ekin)║━│ (sera)    │ │ (çuval)   │      │ │ bozulur.                 │ │
│  Kuleler       ● 1    │ ║ Sulama    ║ ║ Kiler     ║ ║ Nadas  ◐  ║ │ Cam Sera ◌│ │ Y. Gübre  │      │ │                          │ │
│  Bekçi ve sur  ● 1    │ ║ ✓ Ayla, 3 ║ ║ ✓ Can, 5  ║ ║ ▓▓▓▓░ %72 ║ │Cam Üfleme │ │ · 9 adım  │      │ │  BUGÜN       ÖĞRENİNCE   │ │
│  Işık ve mana  ● 2    │ ╚═══════════╝ ╚═══════════╝ ╚═══════════╝ └───────────┘ └───────────┘      │ │ ┌─────────┐  ┌─────────┐ │ │
│  Odun, maden   ● 1    │       ┃                     ╔═══════════╗               ┌───────────┐      │ │ │ sepette │  │ fıçıda  │ │ │
│  Atölye        ◌      │       ┣━━━━━━━━━━━━━━━━━━━━━║ (saban) ✓ ║               │ (buzhane) │      │ │ │ balık,  │  │ tuzlu   │ │ │
│  Ulaşım        ● 1    │       ┃                     ║ Ağır Saban║               │ S. Zincir │      │ │ │ sinekler│  │ balık   │ │ │
│  Yapı, enerji  ● 1    │       ┃                     ║ ✓ 1/3 tar.║               │ · 18 adım │      │ │ └─────────┘  └─────────┘ │ │
│  Bilgi         ● 2    │       ┃                     ╚═══ya da════╝               └───────────┘      │ │                          │ │
│  Ev ve sokak   ● 2    │       ┃                     ┌───────────┐                                  │ │ BU KÖYDE                 │ │
│  Para, eğlence ◌      │       ┗━━━━━━━━━━━━━━━━━━━━━│ (meyve) ✕ │                                  │ │ ☺☺☺ 3 balıkçı, 2 ambar   │ │
│ ────────────────────  │ ╔═══════════╗               │ Meyvecilik│                                  │ │ Dün 9 yemek bozuldu.     │ │
│  Kadim         1/4    │ ║ (ağ)      ║━━━━━━━━━━━━━━━┌───────────┐                                  │ │ [Haritada göster]        │ │
│  Sonsuz        ◌      │ ║ Ağ Örme   ║               │▌(fıçı)   ●│◄ seçili                          │ │                          │ │
│ ────────────────────  │ ║ ✓ Efe, 4  ║               │▌Tuzlama   │                                  │ │ Boran'ın fikri: iş       │ │
│  Köyün duvarı  17     │ ╚═══════════╝               └───────────┘                                  │ │ yarı yarıya hazır.       │ │
│  Bütün ağaç           │                             ┌───────────┐     ● başlanabilir  ◌ bekliyor   │ │                          │ │
│                       │                             │(tohum)  ● │     ◐ sürüyor       ✓ biliniyor  │ │ 60 taş  80 yemek         │ │
│                       │                             └───────────┘     ✕ öteki seçildi              │ │ [ Sıraya al ]            │ │
│───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────│
│ SIRA   ◐ Nadas %72, akşama biter   1 Tuzlama ● hazır   2 Kilit Atış ◌ 12 kalas eksik  [◂ ▸ ⇤ ✕]     [ ] Sırayı bozma              │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Notes on the picture:
- **Left out of the drawing for width:** the Sanayi column with Traktör. The real tree has six columns here.
- **Fixed places.** A card never moves when its state changes. Only its light changes. Columns with no card in that need are left out.
- **Number of boxes [measured, all 115 sorted]:** needs hold 4 to 13 techs. The tallest column is Yemek, Zanaat, with 5 rows. At about 90 px a row that is 450 px [arith], so no scrolling at full height.
- **Price of this sorting [measured]:** links that leave the tree rise from 40 to 69 of 153. They appear as a small tag with the other tech's name ("Cam Üfleme"), not as a line. *Bütün ağaç* keeps today's six-branch view for those who like it.
- **What starts selected:** the running research's need, else the one last looked at, else the first with ●. Today every opening forgets the choice (`tech_ui.js`, `reset`).
- The settled rules hold: the page opens on the tree, there is no trouble desk, and an open trouble only puts its small mark beside a need.

## 2. One card, every state

```
 ● BAŞLANABİLİR     ◌ BEKLİYOR         ◐ SÜRÜYOR          ✓ KULLANIMDA       ✓ YARIM KULLANIM   ✕ ÖTEKİ SEÇİLDİ    · UZAK
┌─────────────┐    ┌─────────────┐    ╔═════════════╗    ╔═════════════╗    ╔═════════════╗    ┌ ─ ─ ─ ─ ─ ─ ┐    ┌─────────────┐
│▌ renkli     │    │  soluk      │    ║ yarısı      ║    ║ tam renkli  ║    ║ tam renkli, ║      çizgisel,          │  gölgesi    │
│▌ resim      │    │  resim      │    ║ boyanmış    ║    ║ resim   (☺) ║    ║ kenarı boş  ║    │ üstü örtülü │    │             │
│▌ Tuzlama    │    │  Cam Sera   │    ║ Nadas       ║    ║ Sulama      ║    ║ Keskin Alet.║      Meyvecilik         │  Yapay Gübre│
│▌ yemek yarı │    │ ◌ önce      │    ║ ▓▓▓▓░ %72   ║    ║ Ayla, 3.gün ║    ║ 5/9 kişide  ║    │ Saban seçildi│   │  9 adım     │
│  hızda boz. │    │ Cam Üfleme  │    ║ akşama biter║    ║             ║    ║             ║     ─ ─ ─ ─ ─ ─ ─     │             │
└─────────────┘    └─────────────┘    ╚═════════════╝    ╚═════════════╝    ╚═════════════╝                       └─────────────┘
```

| State | Exact words, first match wins | Opened card's button |
|---|---|---|
| ● | the effect in at most 26 letters (all 115 written, `../olcum7/konu.md`) | [Araştır]; if one is running, [Sıraya al] |
| ◌ | "önce Cam Üfleme" · "Demir Çağı'nda" · "12 demir eksik" · "Bilge Evi gerek" | [Yolu göster], or [Bilge Evi kur] |
| ◐ | "%72, akşama biter"; "bilge yok, durdu" when nobody works | [Bırak], with "malzeme geri gelir, emek gelmez" |
| ✓ in use | finder and day | [Haritada göster] |
| ✓ half in use | "5/9 kişide" · "1/3 tarlada" · "kurulmadı" | [Kur] or [Tezgâhı göster] |
| ✕ | "Saban seçildi" | none; the card says when and by whom it was decided |
| · | "9 adım" | [Yolu göster] |

**An idea** is a gold filling on the card's lower edge, never a word that hides a lock. Today "Fikir %40" is printed before the lock is checked (`tech_ui.js`, `state`).
**Colour is never alone:** each state also has a mark and its own drawing style.

**"Ya da" pairs** open as one double card, whichever half was clicked:

```
┌──────────────── BİRİNİ SEÇ, ÖTEKİ BU KÖYDE KAPANIR ────────────────┐
│  AĞIR SABAN                    │  MEYVECİLİK                       │
│  (iki kişi derin iz açıyor)    │  (çiçekli ağaçlar, dolu sepet)    │
│  Çiftçiler %25 hızlı           │  Bahçe ve sera +2 ürün            │
│  Bu köyde: 3 tarla, 6 çiftçi   │  Bu köyde: 1 bahçe, sera yok      │
│  [Bunu öğren]                  │  [Bunu öğren]                     │
└────────────────────────────────┴───────────────────────────────────┘
```
Five pairs exist, and no other tech depends on any of them [measured], so the card may honestly say "Başka hiçbir buluşu kapatmaz."

**Path card**, as settled with the bar; one design for both places:

```
┌─ BARUT  Topçu Kulesi açılır ─────────────────────────┐
│ ● Tuzakçılık → ● Tuğla → ◌ Ocak Ustalığı → BARUT     │
│ 4 iş: 220 odun, 190 taş, 45 kesme taş, 40 mana       │
│ Demir Çağı'nı bekler: 2 hedef kaldı [Çağ hedefleri]  │
│ [Sıraya al]   [Ağaçta göster]                        │
└──────────────────────────────────────────────────────┘
```

## 3. Bugün / Öğrenince: can it be drawn?

It can, but not for all 115 as scenes, and pretending otherwise would give weak pictures. Three kinds:

| Kind | Example | Drawing work |
|---|---|---|
| **Building**: 37 techs open one | today's tower / Topçu Kulesi beside it | After: exists (`icon`, `sprites.js`). Before: the building that does the job now, or an empty plot |
| **Thing or gesture that changes** | rough axe / sharpened axe; hand sowing / plough; bucket / ditch | Shared with the tools and animation topics: the same new sprites, shown still. Start with the 23 regular techs of the first two columns [measured count] |
| **Only a number** | vergi +%40 | **No false before/after.** One picture of the place with a small mark on what improves |

- Villagers in the scene are real: the game draws a villager in their trade from their own look (`people.js`, `villagerSprite`). "3 balıkçı" are your three fishers and clicking one goes to them.
- Pictures are drawn once and kept, and the game is paused while the page is open [code: `openTechs`], so there is no cost in play.
- **If time is short:** buildings plus those 23. All others use kind three.

## 4. Köyün duvarı

A row in the left list, not the front page: on days 1-2 nothing is learned yet [measured, 4 seeds]. In five bot cities it holds 85 to 99 [measured].

```
│ KÖYÜN DUVARI   17 buluş, 6 icat                         [Güne göre]  [Kişiye göre]  [Boşta duranlar 3]  │
│ 3. GÜN            4. GÜN            5. GÜN             6. GÜN                      7. GÜN               │
│ ┌──────────┐     ┌──────────┐     ┌──────────┐       ┌──────────┐ ┌──────────┐   ┌──────────┐          │
│ │(su arkı) │     │(ağ)      │     │(kiler)   │       │(balta)   │ │(ÇARKLI   │   │(saban)   │          │
│ │ Sulama   │     │ Ağ Örme  │     │ Kiler    │       │Keskin Al.│ │ KAZICI)  │   │ Ağır     │          │
│ │ ☺ Ayla   │     │ ☺ Efe    │     │ ☺ Can †  │       │ ☺ Elif   │ │ ⚙ Boran  │   │ ☺ Ayla   │          │
│ │ 3 tarla  │     │ 2 iskele │     │ 1 depo   │       │ 5/9 kişi │ │ 2 kurulu │   │ 1/3 tarla│          │
│ └──────────┘     └──────────┘     └──────────┘       └──────────┘ └──────────┘   └──────────┘          │
```
- Click the picture: what stands because of it, on the map. Click the name: that person, or their grave (today's `nameLink`).
- **Boşta duranlar** is the useful filter in a city: known, but nothing uses it.
- The same wall can be painted inside Bilge Evi. Interiors decides.
- **Data gap:** only finder id and name are saved (`world.js`, `learn`); the day is only in the village history, which drops old lines when full (`bonds.js:10`). A new saved day is needed. Old saves: day from the history if it is still there, else "eski günlerde".

## 5. The Mucit side: what is fun there

**What I found [code].** Whether two parts get along is fixed per game (`bondOf`): 30% quarrel, 38% are indifferent, 22% fit, 10% fit very well. A trial teaches two pairs, power with body and power with job. The base success is 55%, and each step of harmony moves it 16 points. So one quarrel means 39%, one good pair 71%, two good pairs 87%, before the inventor's skill [arith]. **There is already a small game of deduction in there, and the player is not allowed to play it:** the design is hidden until the trial is over and the notebook is a list of text.

**So: put the machine on the bench and let the player touch one part.** The device picture is already built in layers for power, body and head (`art_saga.js`, `device`).

```
│  ( Bilgeler )  ( MUCİT )                                                                                       [Kapat]    │
│───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────│
│ TEZGÂH   Boran, "Taş bulmak çok zor" derdine uğraşıyor  ▓▓▓▓▓▓░░ öğleden sonra dener  │ DOĞA DEFTERİ                       │
│                                                                                       │      kol çark kubbe direk davul hey│
│      GÜCÜ               GÖVDESİ              İŞİ                    MAKİNE            │ su    ·   ♥    ·     ·     ✗    ·   │
│   ┌─────────┐        ┌─────────┐        ┌─────────┐             ┌─────────────┐       │ yel   ·   ·    ·     ♥♥   ·    ·   │
│   │  (yay)  │───✗────│ (davul) │        │ (kazma) │      ═►     │  (parçalar  │       │ koyun ·   –    ·     ·     ·    ·   │
│   │   Yay   │        │  Davul  │        │ Kazıcı  │             │  üst üste)  │       │ yay   ♥   ·    ·     ·    [✗]   ·   │
│   └────┬────┘        └─────────┘        └────┬────┘             └─────────────┘       │ ateş  ·   ·    ✗     ·     ·    ·   │
│        └──────────────── ? ──────────────────┘                   Davullu Yay Kazıcısı │ ...                                │
│                                                                                       │ ♥♥ çok uyumlu ♥ uyumlu – kayıtsız  │
│ "Yay ile davul geçinmiyor, geçen sefer patladı. Ama aklım bunda."                     │ ✗ geçinmiyor  · denenmedi          │
│ [ Bir parçayı değiştir ]  bir kez, 8 odun ve biraz zaman     Karışmazsan kendi dener. │ [güç × gövde]  [güç × iş]          │
│───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────│
│ BAŞKA BİR DERT ANLAT   ● Taş bulmak zor   ● Karanlık yaklaşıyor   ○ Yollar uzun  ...            yarın yine anlatabilirsin  │
│───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────│
│ RAF                                                                                                                       │
│ ┌───────────────────────────────┐ ┌───────────────────────────────┐ ┌───────────────────────────────┐                     │
│ │(resim)  ÇARKLI KOYUN KAZICISI │ │(resim)  DİREKLİ YEL FENERİ    │ │(is lekesi)  6. GÜN PATLADI    │                     │
│ │ 6. gün, taş derdine           │ │ 8. gün, Boran'ın kendi fikri  │ │ Kubbeli Ateş Çanı             │                     │
│ │ ● çalışıyor, 2/2 kurulu       │ │ ○ depoda, kurulmadı           │ │ Öğrenildi: ateş ✗ kubbe       │                     │
│ │ ♪ Gürültücü: moral biraz düşer│ │ ★ iyi huylu                   │ │                               │                     │
│ │ [Haritada göster] [Geliştir]  │ │ [Kur]             [Birleştir] │ │                               │                     │
│ └───────────────────────────────┘ └───────────────────────────────┘ └───────────────────────────────┘                     │
```

**The loop the player gets**
1. Tell a trouble. Boran *draws* a machine, and now you see it.
2. The lines between parts say ♥, ✗ or **?**. A "?" is an honest risk and also the only way to learn.
3. Leave it, or swap **one** part, once. Swapping power touches both lines; body or job touches one. Safe machine now, or a new square in the notebook?
4. The trial happens outside the workshop: free villagers nearby stop and watch. It works, limps, turns into something else or goes up in smoke. I found no gathering in today's trial code. Animation owns that scene.
5. A bang fills squares. Next time you know more than Boran does.

**Rules I would hold to**
- No question box and no pause. Untouched, everything runs as today. That is the settled default.
- One swap per trial, costing the part's own material and about a quarter of the work [guess].
- **The job can be swapped only within the trouble you told**, so the notebook cannot be used to order any machine at will.
- Sometimes the inventor ignores the trouble (18% [code]). Today you learn that afterwards. Here you see it on the bench: *"Taş dedin ama ben bir çalgı düşünüyorum."* The swap can bring them back to the job. A surprise you can answer is better than a late line of text.
- Words, never percent: "gözü kesiyor", "yarı yarıya", "içine sinmiyor".
- **Balance:** a player who swaps well gets more good devices than today. The bot never swaps, so a same-bot run cannot show this. It needs a bot that swaps by notebook, compared with one that does not. The 12-device limit and one trial a day stay.

**Device states:** çiziliyor · deneniyor · depoda, kurulmadı · çalışıyor · aç (yakıtı yok) · kusurlu · patladı.

## 6. Hover, click, keyboard, narrow window

**Hover** (never the only way to learn something): the card's own path lights up through the tree and the rest dims; its effect is written in full. Hovering a need marks nothing on the map, because the page covers it.

**Click:** card → opens on the right, never spends. Button → acts. A tag naming a tech in another need → goes there, with [◂ Yemek] to return. Double click does nothing special.

**Keyboard.** While the page is open only Esc and T are used today (`main.js`, key handler), so these are free:

| Key | Does |
|---|---|
| ↑ ↓ in the left list | change need |
| → | enter the tree; arrows move between cards |
| Enter on a card | opens it and moves to its main button; a second Enter acts |
| Backspace | back to the previous card |
| Esc, T | close |

**Narrow, 900 px and below.** Today the tree becomes a 640 px strip that scrolls sideways (`style.css`). Instead, no sideways scrolling:

```
┌────────────────────────────────────┐   ┌────────────────────────────────────┐
│ BULUŞLAR ▾                 [Kapat] │   │ [◂] YEMEK  4/11            [Kapat] │
│ (BİLGELER) (Mucit)                 │   │ BAŞTAN AÇIK                        │
│ ┌───────────────┐┌───────────────┐ │   │ ┌──────────────┐┌──────────────┐   │
│ │(ekmek) Yemek  ││(inek) Hayvan  │ │   │ │(ark) Sulama ✓││(ağ) Ağ Örme ✓│   │
│ │        ● 2    ││        ● 1    │ │   │ └──────────────┘└──────────────┘   │
│ └───────────────┘└───────────────┘ │ → │ ZANAAT                             │
│ ┌───────────────┐┌───────────────┐ │   │ ┌──────────────┐┌──────────────┐   │
│ │Sağlık    ● 3  ││Kuleler    ◐   │ │   │ │(fıçı)Tuzlama●││(kar) Nadas ◐ │   │
│ └───────────────┘└───────────────┘ │   │ └──────────────┘└──────────────┘   │
│ ...                                │   │ ── açılan kart alttan yükselir ──  │
│ SIRA ◐ Nadas %72 · 2 bekleyen   ▴  │   │ SIRA ◐ Nadas %72 · 2 bekleyen   ▴  │
└────────────────────────────────────┘   └────────────────────────────────────┘
```
Lines become "önce Sulama" tags. Between 900 and 1130 px: left list and tree stay, and the opened card rises from the bottom.

## 7. What moves when a research finishes

The page pauses the game, so a research **can never finish while you look at it** [code]. The moment belongs to the map:

1. **On the map:** the finder walks out of Bilge Evi and pins a sheet to the door (animation decides the detail). Existing sound and message stay.
2. **Top button:** for a few seconds "Tuzlama öğrenildi", gold, then the next research. Clicking it opens that card.
3. **Next opening of the page, once, about 1.5 s [guess]:** the grey picture takes its colour, the line to its children fills, their shadows become pictures, the finder's face lands on the card. Any click skips it. With reduced motion everything is simply in its final state.
4. **In the world:** the first real use, e.g. the first salted barrel. Without this, 1-3 are only decoration.

If several finished since the last visit they play together, not one after another.

## 8. Five tasks, clicks counted

From the map, T counts as one. Today: read from the code, first opening in a session with no age or boon waiting, so it opens on Çağlar. New: Bilge Evi stands. The numbers are counted by hand and nobody was timed.

| Task | Today | Clicks | New | Clicks |
|---|---|---|---|---|
| **1. Something for food**, day 3 | T, Buluşlar, Emek, Sulama, (food is also in Yaşam) Yaşam, Ağ Örme, Araştır | **7** | T, Yemek, card, Araştır. Effects are readable before the third | **4** |
| **2. Why is Barut locked?** | T, Buluşlar, Savunma, Barut. Gives one reason and two direct needs, not the whole way | **4** | T, Kuleler, Barut. Whole way, cost, age. From the building bar: 1 | **3** or **1** |
| **3. Move the third in the queue to first** | No such action. T, Buluşlar, then remove and re-add the two in front (3 each) | **8** | T, ⇤ on it | **2** |
| **4. Order a device** | T, İcatlar, trouble | **3** | T, Mucit, trouble | **3** |
| **4b. Place it when ready** | T, İcatlar, Kur, map (İcatlar is skipped if it was the last tab open) | **3-4** | It stands at the workshop door: click, Kur, map | **3** |
| **5. Who invented Sulama?** | T, Buluşlar, Emek, Sulama | **4** | T, Yemek: name is on the card | **2** |

- **Task 4 gets no shorter**, and it should not: its gain is what you can do between ordering and the trial.
- Task 3 today has a trap too: removing a tech also removes those that need it, and an affordable tech overtakes the first one without a word (`sim/ages.js`, `queueTech`, `runQueue`). New: ⇤ takes the needed techs along, the shelf says what the first one waits for, and "Sırayı bozma" stops overtaking.
- Before Bilge Evi stands, the page opens on Çağlar as settled, which adds one click.

## 9. Making 128 easier to take in

Five steps, in order of effect. None deletes a tech or touches a save.

1. **13 needs instead of 6 branches.** Yemek is split over Emek and Yaşam today, Ulaşım over Emek, Şehir and Bilgi [measured]. Branch names survive as card colours, in *Bütün ağaç* and in the rules.
2. **Three distances.** Doable now: picture and effect. One step away: faded picture and what it waits for. Further: shadow and name. Measured with bots, median and range:

| | Known | Startable once the sages are free | One step away | Most startable in one need |
|---|---|---|---|---|
| Day 1 (4 seeds) | 0 | 11 | 42 | 2 |
| Day 5 (4 seeds) | 6 (4-7) | 18 (15-19) | 39 (39-42) | 5 (3-5) |
| City (5 saves) | 89 (85-99) | 7 (5-13) | 11 (7-14) | 2 |

   So the player meets 11 to 19 real choices, two to five at a time, never 128. "Startable" here ignores material; on day 1 only 0 to 5 were affordable.
3. **Effect on the card**, so choosing needs no opening of boxes.
4. **Counts by need, never "17/128".** A large total makes a village look behind.
5. **Numbered families, optional and last:** e.g. Demir Uçlar, Çelik, Yivli Namlu as three marks on one "Kule hasarı" strip. It would shorten the war tree but hides that each is its own invention with its own finder. **I do not recommend it now.**

A search box is not needed with at most 13 cards. The bar's search, if it comes, can open these cards.

## 10. Rejected
| Idea | Why |
|---|---|
| Köyün duvarı as front page | Empty until day 3. A front page that later changes by itself was rejected in conflict B |
| Shelves "Şimdi / Sonra / Öğrenildi" | Clear, but cards jump between shelves and the player loses their place |
| Before/after scene for all 115 | "+%10 vergi" has no honest picture |
| Animated card pictures | Many moving pictures on one page compete, and nothing can be read |
| Free choice of all three parts | Every game ends in the same best machine, and the inventor stops being a person |
| Showing success in percent | Turns the bench into a calculation. The notebook already tells those who look |
| Guessing game or betting on the trial | A reward for nothing the player did |

## 11. Reply to the sceptic
1. *Picture of a node and a card:* accepted, sections 1-3, but only where a true picture exists.
2. *The village's wall:* accepted as its own view. It replaces my "known techs fold away".
3. *Fun in İcat:* accepted. My round 2 missed that the hidden pair rules are already a game. One swap opens it without a question box.

## 12. Order and open points
**Order:** (1) states, effects on cards, 13 needs; (2) path card and queue shelf; (3) bench, notebook grid, swap; (4) wall and saved day; (5) before/after for the first 23; (6) finishing moment. Step 1 alone is already visible.

**For the owner to decide:** needs or branches as the first view; may the player swap a part at all; before/after for 23 techs or more.

**Not checked:** whether spoiled food per day ("Dün 9 yemek bozuldu") is already counted anywhere; how the page looks in the real font; whether pictures of 40 px are readable in a 118 px column; whether the 13 names feel right to a player; balance of the swap; whether village history lines survive long enough to date old finds.

**Method:** `../olcum7/konu.mjs` (sorting, bots, saves) and `../olcum7/yogun.mjs` (columns, links). By day 9 only 2 of the 4 bot villages were still running, so I quote days 1 and 5 only. No game file was changed.
