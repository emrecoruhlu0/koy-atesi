# 6. Bottom bar, round 2

Replaces 6-bar.md where they differ. Code was read and data computed; the game was not opened.

## 1. "Windows on the bottom bar": both readings are out of order

**Reading 1, the building tabs.** This is what the bottom bar holds: 14 tabs, tools, spells, cards (index.html:71-75). Four of the first eight tabs are fully locked on day 1; food is 5th, the first tower 12th.

**Reading 2, the buttons that open screens.** None of them is on the bottom bar, but they have the same fault:

| Where | Today | Fault |
|---|---|---|
| Gelişim, top right (main.js:896) | Çağlar, **Şehir**, Nimetler, Buluşlar, İcatlar, Karanlık, Komşular, Köyün tarihi | Şehir is 2nd but at first mostly says that Belediye is missing (city_ui.js:20). Komşular matters from day 2 and is 7th |
| Top button | Shows the running research, first opens Çağlar (main.js:851, 997) | Names one thing, opens another |
| Left column (index.html:35, main.js:1004) | Hedef, İşler, Plan; İşler open by default | The guide's last step sends the player to Hedefler (guide.js) |
| Köylüler, Ambar, Pazar | Open by clicking a number in the top bar (main.js:1078); Köylüler also from some goals | No button says these windows exist |

**Window order, agreed with inventions UI**

| Seat | Window | Wakes | Source |
|---|---|---|---|
| 1 | Çağlar | day 1 | first age goals |
| 2 | Buluşlar (techs and devices together) | Bilge Evi, bot day 3 | world.js:326 |
| 3 | Komşular | day 2 | `ALLY`, data.js |
| 4 | Nimetler | first great night, day 4 | boons.js:7, seasons of 4 days |
| 5 | Karanlık | day 4 | `LORD.from`, data.js:824 |
| 6 | Şehir | Köy Meclisi | city_ui.js:20 |
| 7 | Köyün tarihi | for looking back | |

Eight become seven; the order never changes during a game. Sleeping windows are grey in their seat with one line on when they wake. What opens: whatever is waiting (a boon, an age), else the running research if the button names one, else the last page, and Çağlar the first time. Left column opens on Hedef in a new village. The people, food and goods numbers get a small ▾ so they look clickable.

I would **not** move the window buttons to the bottom: bottom = what I place, top = what I read. If the user wants them there, a group of four (Köylüler, Ambar, Pazar, Gelişim) fits at the right end of the tools line.

## 2. Day-one bar

```
 TOP     Odun 90  Taş 45  Yemek 65 ▾  Köylü 7/7 ▾   |  1. gün ▓▓░░  |  [Gelişim]  II 1× 2× 4×  ?
             opens: Çağlar* · Buluşlar(grey) · Komşular(grey) · Nimetler(grey) · Karanlık(grey) · Şehir(grey) · Tarih
 LEFT    [Hedef*] [İşler] [Plan]

 BOTTOM
 ┌───────────────────────────────────────────────────────────────────────────────────────────────┐
 │ [★ El altı*] [Yemek] [Köy] [Kuleler] [Savunma] [Kaynak] [Atölye] [Ulaşım] [Süs ve Eser]       │
 │ Yık X · Yükselt · Öncelik F · Bekçiler ⇧B · Yıldırım Q · Şifa E · Arındır R · [Güçler]        │
 │ ╔1════╗ 2─────┐ 3─────┐ 4─────┐ 5─────┐ 6─────┐ 7─────┐ 8─────┐ 9─────┐ 0─────┐ ⇧1────┐ ⇧2────┐ │
 │ ║Tarla║ Okçu  │ Ev    │Tapınak│ Bilge │ Bahçe │ Depo  │ Işık  │ Kışla │ Duvar │ Yol   │ Pazar │ │
 │ ║ 25o ║30o 12t│ 40o   │30o 30t│50o 20t│ 30o   │45o 10t│20o 20t│45o 25t│ 4t    │ 1t    │45o 15t│ │
 │ ╚═════╝       │       │       │       │       │       │ 10m   │       │       │       │       │ │
 └───────────────────────────────────────────────────────────────────────────────────────────────┘
   ^ warm rim: the guide's next card                o odun, t taş, m mana       * open
```
None of the 12 needs an age or a tech. Enerji, Şehir and Modern are not shown yet. On sea maps ⇧2 is İskele.

A modern city (example):
```
 [★ El altı*] [Yemek] [Köy] [Kuleler] [Savunma] [Kaynak] [Atölye] [Ulaşım] [Süs ve Eser] | [Enerji] [Şehir] [Modern]
  1 Cadde  2 Obüs  3 Apartman  4 Sokak Lambası  5 Park  6 Güç Direği  7 Durak  8 Güneş Tarlası ...
```

## 3. Conflict E: settled

| Question | Decision | Losing argument |
|---|---|---|
| One card per role? | **Only the five flowers** become one card: 114 buildings, 110 cards | Wildcard's ~20 fewer cards would be calmer. Lost because Ev/Apartman differ in size and Duvar/Sur is a choice; wildcard dropped it. Mine adds: Maden, Açık Ocak and Kuyu Ocağı reach different strata and can share a basin |
| A 13th card in a tab | Forces a stack. A pair may stack only if they differ in looks alone, or the game already lets the newer be laid over the older (Duvar+Sur, Yol+Cadde; world.js `taken`). If a tab has no such pair, the new building gets another home by its second purpose | Yemek, Köy, Kuleler are at 12 with no such pair. So this *will* come up; it is the weak spot of the design |
| How a stack works | Same box as the material picker. The card shows the last chosen member, its number takes that member, Tab takes the next | - |
| Click on a locked card | **Never spends, never queues.** A small path card opens: picture, "2 adım: Tuzakçılık, Barut", total cost, age awaited, [Sıraya al] [Ağaçta göster]. Age only: [Çağ hedefleri]. Same card in the tree | "Click queues" (round 1, mine and note 7) |
| Cards on day one | **12 in front, none locked**; the rest one click away; far ages folded as "+N ileride" | Wildcard's ~10 appearing by need: moves keys |
| Key promise | El altı changes only when the player changes it. Home tabs are fixed within a game, may shift in an update | My round 1 promise was too strong |
| Enerji tab | One day after Zanaat, or when a machine needing power is placed or planned | At Zanaat: bot day 3, too early |
| Dots on cards | Only from the shared trouble record of conflict B | `TIPS` mixes troubles with introductions |

**Why a click must not queue** (computed): `queueTech` adds all missing prerequisites by itself (ages.js:56-62); `runQueue` later starts and pays for them. 20 of the 37 tech-locked buildings need more than 5 techs. Gökdelen needs 22: 810 odun, 1080 taş, 455 kesme taş, 245 tahta and more. Topçu Kulesi needs 5, Santral 13.

## 4. Attack on note 7 (inventions UI)

1. **"Fikirler" is a bad page name.** "Fikir" already means a tech head start ("Fikir %40", tech_ui.js:36), and with note 2 villagers have ideas too. Keep "Buluşlar". *Accepted by inventions UI.*
2. **The desk is empty on day one, and shows villager answers a second time** on a paused screen while note 2 shows them on the map. *Accepted:* inventions UI drops the desk as a page. Troubles stay in Hedef; a row opens one card with possible answers.
3. **The "Bu köyde" lines cost writing, not code.** Each needs a true counting rule; one wrong line spoils trust in all. Start with the 37 techs that open a building and add others slowly.
4. **Checked and correct:** the lock hidden behind "Fikir %", and the silent refusal of a queued rival that still plays the success sound (ages.js:60, tech_ui.js:86). Both deserve repair whatever is chosen.

## 5. Attack on note 2 (villager initiative)

1. **The verdict will slander good ideas.** It re-measures saved seconds two days later. By then trees are gone, a workplace moved, the season changed. Ayla "fails" for reasons she had no part in. Note 7 rejected yield receipts for exactly this. Count something plainly true instead: "Dün 23 kişi geçti". Nobody passed: it did not work.
2. **The detour formula is wrong on diagonals.** Paths move in eight directions (path.js `DIRS`), so ten diagonal steps cover a straight distance of about 14. "Path tiles minus straight distance" gives -4 and hides real detours. Compare with max(dx, dy).
3. **River and cliff detours are not faults.** People walk round water every day. Write a burr only where a remedy exists, or the panel complains about geography for ever.
4. **The user may never see it.** A silent outline somewhere on the map plus a row in Hedef, while the left column opens on İşler. Hedef lights up only when an age is ready or a gift wish can be paid (main.js:1014). The proposal leaves after 4 days. This was one of the user's own wishes. Instead: a village's *first* proposal is shown properly (camera offer, the villager waits at the spot); later ones stay quiet: outline, Hedef row, and Hedef lights up. (My face-on-the-card idea is dropped, see section 8.)
5. **Too slow for a short game.** My ten bot games on small maps ended on days 6-14. One proposal a dawn from day 3, a verdict two days later, trust after two successes by the *same* person: almost nobody will earn it before the end. Let trust belong to the village at first.
6. **Self-laid road stones break the "makeshift" promise.** Footsteps on road are not counted (`wear` skips road, trails.js:9), so unused stones cannot be found and faded. Move no. 5 to rung 2, or use planks that are not road.

Keep first: the true sentence in the villager panel, and proposal 1 (Geçit).

## 6. Answers to questions

- **Initiative:** the Plan tab stays; the setting and the "Buraya dokunmayın" brush belong there.
- **Interiors:** "roofs off" should be a held key, not a bar item and not part of the depth strip: it is a way of looking, not a depth (mine's point).
- **Tools:** Demirci opens with Zanaat Çağı, so it stands in Atölye after the day-one buildings, next to Dökümhane; I had it too early. Alet Rafı is part of Köy Ateşi and needs no card.
- **Animation:** the bar has no job icons, but the İşler panel does. Yes, use the key pose there.
- **Mine:** the view is now a top-down floor. The row there: 1 Galeri, 2 Topuk, 3 Ray, 4 Ocak ambarı, no tabs.

**Tools attacked the shelf** (4-round2.md): one building then has two places and two keys, a new kind of mess; and filling old saves with "most built" breaks my own rule that it never fills itself.
- Second point: right. Old saves get the same 12 as new villages, and nothing fills itself.
- First point: a real cost. I keep the shelf because without it the guide's first three buildings still sit in three tabs (Yemek, Kuleler, Köy), however well those are ordered. But it is step 4: play with the new tabs first, then decide whether it is still missed.

## 7. New combined idea: Derinlik şeridi (one strip for how deep you look)

Born from mine (a side-cut strip that picks the floor) and the bar (tools belong to a place). The mine's strip also gets the surface:

```
 ┌───────────┐
 │ Yerüstü * │  bar: the 12 tabs
 │▒ 1. kat  ▒│  bar: 1 Galeri  2 Topuk  3 Ray  4 Ocak ambarı
 │▓ 2. kat  ▓│
 │█ 3. kat  █│  small heads show how many people are at each depth
 └───────────┘
```
- **Sees and does:** one strip at the screen edge. The bottom row always holds what your hands can do *there*; coming back restores the old tab.
- **Decision or story:** at dusk the heads climb the strip. Two are still on floor 3 when the alarm sounds.
- **Builds on:** `setTab` (main.js:410), note 1.
- **Depends on:** the mine floors. **Size:** S for the strip, the mine view is L.
- **Biggest risk:** pressing 1 for Tarla while below. The row must look clearly different, and one key must bring you up.
- **Smallest version:** Yerüstü plus one floor, shown only once a mine exists. *Accepted by mine.*

## 8. What I dropped or shrank

- Queue on click: the chain numbers above.
- K search: wildcard is right, 12 ordered tabs and a shelf may leave nothing to search for. Returns only if the user still gets lost.
- Dots from `TIPS`: now from the shared trouble record.
- Faces of proposers on cards: wildcard and initiative call dots plus faces one mark too many. One mark only, the dot.
- Eternal key promise: now for El altı only.
- Faint seats on El altı, offered during the talks: 12 plain cards are simpler, and nobody can mistake them for locked ones (wildcard's worry).

**Order:** (1) tabs, cards and windows in their new order, with the texts that name tabs (city_ui.js:20, guide.js); (2) reason on locked cards, then the path card; (3) V; (4) El altı; (5) flower stack; (6) dots, after conflict B; (7) the depth strip, with the mine.

## 9. Open for the user
1. By "windows", did you mean the building tabs, the screens, or both? The proposal repairs both.
2. Number keys change once with the new order. Acceptable?
3. Fold far ages, or always show the whole future?
4. Is the El altı shelf wanted, or are well-ordered tabs enough?

**Not checked:** appearance, widths, Alt+number in browsers, real players.
