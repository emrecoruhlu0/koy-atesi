# 7. Interface for inventions (buluşlar and icatlar)

Paths are under `public/src`. I read the code and the screenshot `docs/gorsel/buluslar.png`; I did not run the game. No play data exists on what players misread: the confusions below are read from code, not observed.

## 1. What exists

| | Buluş (tech tree) | İcat (device) |
|---|---|---|
| Made by | Sages in Bilge Evi | The mucit in Mucit Atölyesi |
| Nature | Certain, permanent, whole village | Uncertain, a machine placed on the map, may be flawed or explode |
| Size | 128 entries: 115 in six branches, 8 kadim (4 per game), 5 endless. 37 open a building. 10 are in "ya da" pairs | 11 jobs x 7 powers x 6 forms, max 12 kept (`sim/data.js:759-790`) |
| Player asks by | Picking a node or queueing it | Picking one of 9 dert (`PROBLEMS`, `sim/data.js:809`) |
| Screen | Gelişim > Buluşlar (`tech_ui.js`) | Gelişim > İcatlar (`saga_ui.js:32`) |

The two words are near-synonyms, the pages are neighbours in a row of eight tabs (`main.js:896`), and nothing on either page mentions the other.

### Buluş, step by step
1. T or the top button. The button shows the running research ("Elektrikli Hat %66", `main.js:997`), but a first press opens **Çağlar**, or Nimetler if one is on offer, not the research (`main.js:851, 900`). Later presses reopen the last tab.
2. The game pauses (`main.js:901`). Eight branch tabs, a 7-column tree, a detail panel.
3. Read a node: name plus one status line.
4. Click it: description, requirements, what it leads to, cost, one button (Araştır / Sıraya ekle).
5. Close, wait. A message says it is finished.

### Where it confuses
- **"Fikir %40" hides the lock.** `state()` returns the idea before it checks for a block (`tech_ui.js:35-37`), so a node whose age or requirement is missing reads as progress. In the screenshot most right-hand nodes say "Fikir %40".
- **While something is researched, nothing looks available.** `canResearch` fails with "Başka araştırma sürüyor" (`world.js:326`), so startable nodes lose the "Hazır" style, and branch tabs lose their mark (`tech_ui.js:99`). That is exactly when the player plans the next one.
- **About ten status words** (Biliniyor, %, Vazgeçildi, Sırada, Fikir, Hazır, Kilitli, Bilge Evi gerekli, Malzeme bekliyor, Açık) for four real situations.
- **No "why should I care".** The description is generic ("Bütün kuleler %30 fazla hasar verir"). It never says "you have 6 towers".
- **Only the first obstacle is given.** `techBlock` stops at the age before listing requirements (`lore.js:27-33`). The deepest node has 22 prerequisites; the total path, cost and time are never shown.
- **The idea's origin is lost.** `ideas[id].why` ("Kütük kütük odun taşırken") is stored (`ideas.js:37`) and never deleted, but the panel prints only the name (`tech_ui.js:74`).
- **A permanent choice is two chips.** Rivals show as "Birini seç: A, B" (`tech_ui.js:78`), with no side-by-side view. Queueing one while its rival is queued silently does nothing (`ages.js:60`), yet plays the success sound (`tech_ui.js:86`).
- **The queue is a line of names.** No reorder, no reason for waiting. A later affordable item can overtake (`ages.js:68`), though the text only says sages start by themselves.
- **Dead end after success.** A known tech returns early (`tech_ui.js:79`): "Yeni bina: Sera" has no button to place it. From the other side, a locked building's tooltip says "X buluşu gerekli" without a way there (`main.js:500`).

### İcat, step by step
1. After day 3 a villager becomes mucit by chance (`inventions.js:184`). A tip suggests the workshop.
2. Build Mucit Atölyesi in the **Hüner** tab. Open İcatlar from the workshop panel or the eight-tab row.
3. Press one of nine complaints. Prototype material is taken when work starts.
4. A message reports the result: works, brilliant, flawed, something else entirely, or an explosion.
5. Return to the page, read the card, press Kur, place it.

### Where it confuses
- **The best part passes as one message.** "Deneme günü" is resolved in one call (`inventions.js:130`). The player has no say between the wish and the result.
- **The story is thrown away.** `ask` and `how` are saved on the device (`inventions.js:154`) but its card shows neither. The inspiration (`why`) shows while work runs, then is not saved on the device. Failed attempts live in a separate diary (24 lines kept, 8 shown).
- **The wish does not say what it may lead to.** "Yollar çok uzun" can give a carrier or a mill-turner; 18% of the time the mucit follows their own idea (`INVENT.odd`). The player learns that afterwards.
- **The nature book is a loose list of pairs**, apart from the moment it matters: judging the next attempt.
- **"Güç %118" has no meaning in the village**: no "waters 3 farms", no comparison between two devices.
- **Merging hides its gamble**: power and form are drawn at random from the parents (`inventions.js:136`), and the button does not say so.

## 2. How the two should relate

One sentence for the player: **"Bilgeler köye bir şey öğretir. Mucit sana bir şey yapar."**

- Name them by **whom you ask**: *Bilgeler* and *Mucit*. That separates them better than buluş/icat. Both words may stay in prose.
- They share one starting point, the **dert** (a trouble the village has now). The inventor already works from it; techs do not.
- They should feed each other, lightly:
  - A device that has worked for some days gives an idea for a related tech (a Sulayıcı inspires Sulama). `inspire()` already does this for other causes (`ideas.js:35`).
  - A known tech makes related parts better understood, so attempts with them are less blind.
- They must stay different in feeling: tech = plan and certainty, device = person and surprise. Do not merge them into one tree.

## 3. Three concepts (and a fourth)

### A. Repaired tree
Same screen; honest states, filters, a map of the whole path.
```
[Savunma][Emek][Işık][Yaşam][Bilgi][Şehir]   Göster: (Başlanabilir) (Bina açar) (Hepsi)
 Keskin Aletler ✓ ─┬─ Yerbilim ● ──── Kuyu Madenciliği ◌ 2 adım
                   └─ El Arabası ✓ ── Vinç ● ── Derin Ocak ◌ Demir Çağı
 ● başlanabilir  ◌ bekliyor (nedeni)  ◐ sürüyor  ✓ bitti
```
+ Small, safe, experts keep their map. - Still asks a new player to read 115 boxes. Devices, tools and proposals have no place in it.

### B. Dert masası (problem desk)
Opens on what the village struggles with; each trouble shows the different kinds of answer.
```
FİKİRLER          [Dertler]  [Bilgeler: ağaç]  [Mucit: icatlar]
┌ Yollar uzun ─────────────────────────────────────────────────────┐
│ Odun ortalama 14 kare taşınıyor. En kötüsü: doğu korusu [göster]  │
│ BİLGELER  El Arabası        6 oduncu daha çok taşır   [Başlat]    │
│ MUCİT     Taşıyan bir makine  belirsiz, 1 deneme      [Anlat]     │
│ KÖYLÜ     Toprak: "Dereye köprü atalım"  12 odun      [Bak]       │
└───────────────────────────────────────────────────────────────────┘
┌ Gece 2 kişi yaralandı ┐ ┌ Merak: Defne balık kurutmayı düşünüyor ┐
SIRADA  1 El Arabası ◐ %40 · 2 Vinç (50 taş eksik) · 3 Raylı Yol
```
+ Answers "what is useful now" and "what will it change here" first. The only concept where tech, device, tool and proposal stand beside each other, so the user's points 2, 4 and 7 meet. - The trouble rules must be good; risk of the game choosing for the player.

### C. Köyün defteri (notebook of people)
Each idea is a page: who, when, sketch, attempts, result.
```
 ÇARKLI SU SULAYICISI                         Defne, 9. gün
 [dert] Kuraklık → [ilham] kuraklığı unutamıyor → [1. deneme] patladı,
 su ile kol geçinmiyor → [2. deneme] çalıştı, takılıyor → [bugün] 3 tarla
```
+ Best story, most charming, reuses the part-based device drawing (`art_saga.js:42`). - Bad for finding, comparing and planning; slow in a long game.

### D. No screen: do it in the rooms
Sages' lecterns and the workshop bench inside the buildings are the interface.
+ Gives interiors a purpose. - Too slow for 115 techs, and planning needs an overview. Rejected as the main screen, kept as a way in: clicking the bench opens that idea's page.

### Comparison
| | Useful now | Why locked | Changes here | Who/story | Queue | Tools and proposals fit | Cost |
|---|---|---|---|---|---|---|---|
| A | weak | good | medium | weak | good | no | S-M |
| B | strong | medium | strong | medium | good | yes | M-L |
| C | weak | weak | medium | strong | none | partly | M |
| D | weak | weak | medium | strong | none | partly | L |

**Choice: B as the front page.** The repaired tree is its second tab, for long-term planning. C is used only as the detail card's format. This is an order of importance, not three equal screens: if only one thing is built, it is the desk plus the honest tree states.

Rules that keep B honest:
- It shows evidence, never "best". At most three dert, ordered by severity, each with at most one answer per kind.
- One **Merak** card is always something no trouble asks for, so play is not only repair.
- If no trouble exists, the page says so and offers Merak and the next age's goals.
- Evidence is counted once, when the page opens. The game is paused then, so there is no frame cost.

## 4. Ideas, ranked

Format: what the player sees | decision or story | builds on | depends on | size | biggest risk | first version.

**1. Dert masası** | Concept B's front page | Same trouble, different kinds of answer: a certain slow one, a risky quick one, a villager's cheap one | `PROBLEMS` with `when` and `acts` (`data.js:809`), `DEEDS`, `askInventor` | hand-written link from each dert to techs | M-L | The current rules are too rough for a front page: `dark` is a fixed 140 tiles whatever the map size, `slow` is always true once two workshops exist, `raid` is any loss last night. They need severity and a place | Four dert (yol, gece, yemek, taş), text evidence, one tech and one device answer each

**2. "Bu köyde" line** | Under each description: "Şu an 6 kulen var, hepsi güçlenir" or "Henüz balıkçın yok, şimdilik işe yaramaz", with [Haritada göster] lighting the affected buildings | Turns 115 generic texts into a real comparison | building and job counts exist | one small tag per tech | M | A wrong or stale claim is worse than none: count things, do not promise yields | The 20 basic techs and the 37 that open buildings

**3. Four honest states** | Başlanabilir / Bekliyor + reason / Sürüyor / Bitti. An idea is a gold fill on the box edge, not a state. "Başlanabilir" stays visible during research | Planning the next step while one runs | `tech_ui.js:29-38` | nothing | S | Losing detail experts use: keep the exact reason in the panel | This is the first version

**4. Yol çizelgesi (why locked)** | A far node shows its whole path: "3 adım: Vinç → Derin Ocak → Buhar Gücü. Toplam 210 taş, 60 kalas. Aydınlanma Çağı bekler." One button queues it | Commit to a distant goal, knowing the price | `queueTech` already adds what is missing (`ages.js:56`) | 3 | S-M | 22-step lists: show the next three, then "+19" | Text list with the total cost

**5. Deneme günü** | When work is done, the mucit shows the sketch and what the village knows of the parts: "Çark ile su: uyumlu. Su ile sulama: bilinmiyor." Choices: Bugün dene / Bir gün daha çalış (costs material, safer) / Parçayı değiştir. The attempt then happens in front of the workshop | Turns a message into a decision, and the nature book into something you use | `trial`, `known`, `learnPairs`, `askPlayer` (`lord.js:16`) | animation, villager initiative for shared question rules | M | Nagging, and a stronger device economy. Needs a setting "Mucit kendi karar versin", which is also what the bot uses | Two choices, only when an unknown or bad pair is involved

**6. Bir icadın hikâyesi** | Concept C's strip on each device card: dert → ilham → denemeler → huy → kurulduğu yer → yaptığı iş (kills, worked days) → mucit öldüyse kim sürdürüyor | You repair Defne's stubborn mill instead of buying a new one | `ask`, `how`, `by`, `parents`, `kills` are already saved | short event list on the device, at most 8 | S-M | Save size, handled by the cap; old devices show what they have | Show the four fields already saved

**7. Yol ayrımı** | A "ya da" pair opens as two facing cards with "Bu köyde" lines: Ateşli Oklar "5 okçu yakar" / Makaralı Kurgu "9 kulenin hepsi hızlanır" | The only permanent tech choice becomes a moment | `rival`, five pairs | 2 | S | None serious | One screen, five pairs. Fix the silent refusal too

**8. Sıra rafı** | The queue sits at the bottom of every tab: order arrows, what each waits for, and a lock "Sırayı bozma" that stops later items overtaking | Hold stone for Derin Ocak, or let the sages stay busy? | `tech.queue`, `runQueue` | nothing | S-M | With the lock on, sages may sit idle: say so on the shelf. Bot keeps today's rule | Reasons for waiting plus reorder

**9. No dead ends** | A finished tech has [Kur]. A locked building in the bottom bar offers [Buluşu sıraya ekle]. The top button opens the thing it names | Less hunting between two screens | `opens`, `techGate`, `pickBuild` | bottom bar | S | None serious | This is the first version

**10. Biliniyor is not the end (tools)** | A tech that is a tool gains a second bar: "Keskin Aletler: biliniyor. 5/14 oduncuda var. Demirci günde 2 yapıyor." with [Üretimi öne al] | Knowing and having become different things: the user's point 4 | tech entries; no tool items exist in the parts I read | the tools designer owns the rules | M here, L there | Balance: effects that were instant become gradual, so the bot must be measured again | One tool, one bar

**11. Köylü önerileri on the desk** | A proposal is one more answer under a dert, with the person, the place and [Yap] [Küçük dene] [Hayır] | Third voice beside sages and mucit | askPlayer shows only the first question and it expires, by default at the end of dusk (`saga_ui.js:62`, `lord.js:16`) | the initiative designer | M | Two inboxes. Rule: urgent things use the question box, proposals wait on the desk | List of open proposals

**12. Mucit ile bilge arasında köprü** | "Defne'nin Sulayıcısı beş gündür çalışıyor. Bilgeler Sulama için bir fikir çıkardı" | Rewards risky devices with certain knowledge | `inspire()` | 1 | S | Snowballing: once per device type | Three pairs: sulayıcı-Sulama, taşıyıcı-El Arabası, onarıcı-Taş Ustalığı

### Suggested order
First: 3, 9, 7 and the saved fields from 6. They are small, touch no rules and repair what misleads today.
Second: 2, 4, 8, then 1. The desk needs the "Bu köyde" lines to be worth opening.
Third: 5, 12. Then 10 and 11 once their owners settle the rules.

## 5. How it reads in play (example, invented numbers)
Day 6. The desk says: "Gece 2 kişi yaralandı. Doğu kapısında kule yok."
- Bilgeler: Demir Uçlar, 4 kulen güçlenir. [Başlat]
- Mucit: düşmanı durduran bir makine, belirsiz. [Anlat]
- Köylü: bekçi Toprak, "Kapının önüne hendek kazalım", 20 odun. [Bak]

The player starts Demir Uçlar and also tells the mucit. Next day the mucit has a sketch: wind and arm, never tried together. The player says try. It explodes; the book learns that they do not get along. The second device works but is noisy. Eight days later its card still tells all of this.

## 6. Rejected
- **One merged tree for techs and devices:** destroys the difference between certainty and surprise.
- **Radial or zoomable star map:** prettier, harder to read, and does not answer "what now".
- **Three random research cards instead of the tree:** a decision, but it breaks planning, old queues and the bot.
- **Research minigame:** the player does not control villagers one by one, and it would repeat over a hundred times.
- **Showing the attempt's exact chance:** the number contains the hidden harmony of the parts and would spoil the nature book. Use words, from known pairs only.
- **A "recommended" star:** plays the game for the player.
- **Yield receipts ("+84 tahıl since Sulama"):** attractive, but season, workers and soil change too, so the number would often be false.
- **A new top-level window:** Gelişim already has eight tabs. The desk replaces Buluşlar and İcatlar with one tab, so the row gets shorter.

## 7. Open points
- Name of the joined page: "Fikirler" is my proposal; the user should choose.
- `design()` picks for the first mucit only (`inventions.js:83`) and there is one work slot. Whether a second mucit should matter is a rule question, not a screen question.
- Phone or narrow layout: not checked beyond the existing rules in `style.css`.
- Whether people already gather to watch an attempt: not checked. The code comment says "herkesin önünde denenir" (`inventions.js:129`), but `trial` itself calls nobody.
