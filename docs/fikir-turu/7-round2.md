# 7. Interface for inventions, round 2

Paths are under the game's `public/src/`. "Measured" = my read-only script `scratchpad/olcum7/dert.mjs`, run with the repo's own bot. The game folder was not changed.

## 1. The hard question: does the Dert masası survive?

**As a front page, no. As one card opened from a trouble, yes.**

### What I measured
Early: 8 seeds, normal, valley, small map, days 1-10, one look per day. City: the 5 saves grown by the interiors designer (day 20-28, 51-108 people, 85-99 techs), 2-3 days each.

| Question | Result |
|---|---|
| When can anybody answer? | Bilge Evi: day 3 in all 8. First mucit: days 3-6. Workshop: day 5. First device: days 6-7 |
| On how many days was at least one of today's nine rules (`PROBLEMS`, sim/data.js:809) true? | **Every one**: 69 of 69 early samples, 14 of 14 city samples |

| Rule | Early, days 2-10 (61 samples) | City (14 samples) | Verdict |
|---|---|---|---|
| `dark` (over 140 dark tiles) | 58 | 8 | Broken: ignores map size and direction. Should be "grew since yesterday near a building" |
| `stone` (under 30) | 49 | 0 | Broken: means "you are building". Should be "a site has waited half a day for stone" |
| `slow` (two workshops exist) | 6 | **14** | Broken: true for ever. Should be "a workshop is short of hands or stands empty for lack of material" |
| `hunger` | 0 (7 of 8 on day 1) | 0 | Day 1 is a false alarm: no farm yet. Start on day 2 |
| `sick` | 8 | 0 | Usable; add no free bed |
| `raid` | 9 | 0 | Usable; add the place |
| `far` | 0 | 3 | Replaced by initiative's burrs, which have a place |
| `worn`, `sad` | 0 | 0 | Never seen here; keep, unproven |

So the rules I wanted to build a page on never go quiet and mostly say the same two things. **The desk would have shown "Karanlık" and "Taş" every day of the early game.**

Limit: this is a bot on small maps, sampled once a day. A person will differ, but "never quiet" follows from how the rules are written.

I had also left out the commonest answer: *something you can already build*. My three columns would have sent a player with a full Şifahane to research medicine.

### The three screens after the change
The village's troubles stand in the Hedef panel on the main screen. A row opens one card. Gelişim > Buluşlar opens on the tree.

**Day 2** (no Bilge Evi, no mucit)
```
HEDEF panel                         BULUŞLAR
 Zanaat Çağı için 2/5 hedef          Bilge Evi kurulunca köy buluş yapar.
 Tarla ya da bahçe  1/2              [Bilge Evi'ni seç]  50 odun, 20 taş
 Bilge Evi          0/1              ── tree visible, calm ──
 (no trouble rows)                   Bugünkü işinden doğan fikirler:
                                      Keskin Aletler  odun 210/350
```
No row, because nothing true needs saying. The tree is a place to dream, and shows that daily work already feeds ideas (`DEEDS`, sim/data.js:649).

**A calm day** (day 9, nothing wrong)
```
HEDEF panel                         BULUŞLAR
 Demir Çağı için 3/5 hedef           ◐ El Arabası %40    SIRADA: Vinç (50 taş eksik)
 Köyün derdi yok.                    Başlanabilir 21 → önce bu köye yarayanlar:
                                      Vinç · Tuzakçılık · Ağ Örme (iskelen yok, sonra)
                                     Merak: Defne çarkla suyu birlikte denemek istiyor
```
"Köyün derdi yok" is itself worth reading. The page is then for plans, and Merak is the only invitation.

**Late city, 100 techs known** (13 regular techs left in each of the five cities)
```
HEDEF panel                         BULUŞLAR
 Yenidoğan: işe 24 kare yürüyorlar   100 biliniyor [gizle]   Kalan 13   Sonsuz 5
   9 kişi, 4 gündür                  Kalan 13, bu köyde:
 Taş Atölyesi yarım gün boş durdu      Metro        2 mahalle uzak, 31 kişi
   taş yok                             Soğuk Zincir tuz bitiyor, balık bozuluyor
                                     Yapılıyor: çelik kazma 12/20 madencide
card for the first row:
 ELİNDEKİYLE  Durak kur ya da konut alanını kaydır     [Yerini göster]
 KÖYLÜ        Elif: "Aradaki parktan yol geçsin"       [Yerini göster]
 BİLGELER     Metro, 3 adım                            [Yolu gör]
```
Late, most answers are buildings and proposals, not techs. The tree flips: known techs fold away, what is left is shown in full, and tools being spread give the page something that still moves.
All names and numbers in these sketches are examples, except the 13 and the building cost.

## 2. Attack on note 2 (initiative)

| # | Problem | Evidence | Instead | Status |
|---|---|---|---|---|
| 1 | A detour measured by path **length** blames people who choose a road. A road tile costs 0.5, grass 1, forest 1.5, so the best path is often the longer one | sim/world.js:542-551 | Compare walking cost | Accepted; the designer tested it: by length it fires at 3-10 places a day from day 4 |
| 2 | "61 sn kazandırdı" two days later is not trustworthy. Jobs are re-chosen after each task and trees run out | sim/world.js:1386-1393 | Count uses: "dün 43 kez geçildi" | Accepted |
| 3 | **Weakest idea, no. 6:** felling a straight line through the forest is filed under "a change in their own habits", never asked. It cannot be undone. The `favor` mark is one shared flag per tile: it would send *every* woodcutter there and mix with the player's own marks | sim/works.js:27-30; sim/world.js:1351-1356 | Rung 2, ask; or drop it. A trail through forest already costs only 1.5 | Open, not discussed |
| 4 | **Hidden cost:** an approved proposal joins the plan queue. A plan waiting for wood or stone stops every plan behind it | `runPlans`, sim/world.js:770-784 | Proposals go last, or wait outside the queue until affordable | Open, not discussed |
| 5 | House swaps without asking break "whose house is this" | note 2, no. 10 | Drop | Wildcard struck it too |
| 6 | "Elimiz boş" will fire often in a city; interiors saw about a third idle by day | note 3, section B | Once a week at most, never while another trouble is open | Open |

Best part: the burr itself. A trouble with a person, a place and a duration is what my nine rules lacked.

## 3. Attack on note 6 (bar)

| # | Problem | Evidence | Result |
|---|---|---|---|
| 1 | Dots fed by `TIPS` would be another voice. Counting raw conditions, **about 11 were true at once on day 4**; many only introduce features ("Tepeler kule yeridir") | measured; guide.js:26-69 | Accepted: dots read only the trouble record |
| 2 | Four tabs start at 12 of 12, so the "13th card" stack is the normal case and had no design | note 6, section 4 | Now designed: material-picker box, last choice on the card, Tab for the next |
| 3 | Adding a day-one building moves every later key in its tab | rule 2 of note 6 | Stable keys promised for El altı only; home tabs fixed within a game |
| 4 | Enerji would arrive on about day 3 and end the calm bar | note 6, section 2 | One day after Zanaat, or when something needing power is placed |
| 5 | One click queueing a far tech hides a big commitment | `queueTech` adds all prerequisites, ages.js:56-62 | Path card first; both of us had it wrong |

Best part: a fixed place for every card, and the shelf.

## 4. Conflicts, as settled

**B (owner initiative).** One record, "dert". Two places: the outline on the map and a Hedef row, at most two open. One card with up to four kinds of answer: Elindekiyle, Köylü, Bilgeler, Mucit; empty kinds are not shown. Yes or no to a proposal is given at the outline; the card only has [Yerini göster]. Broken rules may not write records.
*Losing arguments:* my front page (above). "Tree until two kinds of answer exist": a front page that changes by itself is confusing. Wildcard's wish to drop the Hedef row: without it an off-screen trouble is invisible.

**E (owner bar).** Only flowers become one card. A click on a locked card opens the path card: steps, total cost, awaited age, [Sıraya al] [Ağaçta göster]. The same card serves the tree. Day one: 12 fixed cards on El altı.
Window order: Çağlar, Buluşlar, Komşular, Nimetler, Karanlık, Şehir, Köyün tarihi. Before Bilge Evi stands it opens on Çağlar.
*Losing argument:* my name "Fikirler". The bar designer is right: "fikir" already means a tech's head start. The joined page stays **Buluşlar**, with two parts, Bilgeler and Mucit.

## 5. Answers to questions put to me
- **Initiative:** yes, a trouble shows a face, a place and "3 gündür". A tech can say "Boran'ın derdi %20 kazandırdı": the reason text is already stored (`ideas[id].why`, sim/ideas.js:37).
- **Interiors:** yes, the lectern opens Bilgeler and the bench opens Mucit at the current work.
- **Tools:** known, made, in use. One bar, only for Keskin Aletler at first. Your trouble-driven bench order needs no screen of mine.
- **Animation:** yes, a first public use exists; see the idea below.
- **Wildcard:** "where is it in use" is the "Bu köyde" line. Merged percentage techs would need fewer nodes, not a new display.

## 6. New idea from meeting topics

**Deneme derdin yerinde (the trial happens where the trouble is)** = initiative's place + the mucit's gamble + animation's crowd
- **Sees and does:** A mucit working on a real trouble does not test at the workshop. They carry the prototype to the place: the long road, the dry field, the broken wall. The people who carry that trouble come to watch. It works, limps or blows up in front of them.
- **Decision or story:** The mucit's sketch appears there as a chalk outline: [Burada denensin] / [Atölyede kalsın]. If it works it can stay where it is needed, and its card begins "Ayla'nın yolu için yapıldı".
- **Exists today:** `trial` and `born` (sim/inventions.js:130, 149); a new device must otherwise be placed by hand, far from its reason.
- **Depends on:** trouble record, outline, the trial scene. **Size:** M.
- **Biggest risk:** it adds a question. It uses one of the two open slots, and without an answer the trial stays at the workshop as today. An explosion harms only the prototype and the workshop's materials, never the player's buildings there.
- **Smallest version:** when a device works, its first placement is suggested at the trouble's place. No walking, no scene.

## 7. Dropped or shrunk

| My idea | Now | What changed my mind |
|---|---|---|
| 1. Dert masası as front page | One card opened from a trouble | Nobody can answer on day 2; rules never quiet; initiative's list already exists |
| Three kinds of answer | Four, with Elindekiyle first | My own late-city sketch: most answers were buildings |
| 5. Deneme günü | Default "Mucit kendi karar versin". For those who switch it on: try, or change a part | Initiative and wildcard: one more recurring question; "one more day" adds little |
| 8. Sıra rafı | Order, waiting reason, lock | Unchanged |
| 10. Tool bar | One bar, one tech | Tools designer |
| 11. Proposals on the desk | [Yerini göster] only | It is a layout question, so it belongs on the map |
| Name "Fikirler" | Buluşlar | Bar designer |

**What stands without anyone else:** honest states, no dead ends, path card, the "Bu köyde" line, two-sided "ya da" choice, the device's story. That is the first package for "the interface for inventions could be better".

## 8. Open for the user
1. Should the mucit decide alone by default, or do you want to be asked?
2. In a late city, should known techs fold away, or do you like seeing the full tree?

## Not checked
How any of this looks on screen; whether players read the "Bu köyde" line; the rewritten trouble rules (my wording, never run); 256 maps.
