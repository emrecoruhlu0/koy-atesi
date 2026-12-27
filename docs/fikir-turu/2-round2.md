# Topic 2, round 2: one village voice

> Corrected in `2-round3.md`: the finding that a Depo is the usual obstacle holds only for tightly packed bot villages, so Arka kapı is no longer the best idea.

Code claims were checked by reading. Measurements are read-only bot runs (scripts in `../soz-olcum/`, valley map, 64x64, 6 to 8 seeds, up to day 9). The bot packs buildings tightly and never opens a gate for a complaint, so treat numbers as a guide, not as player behaviour.

## 1. What I measured, and what it changed

**How often the player is addressed today** (average per game-day; tips are an upper bound, because the real game leaves 25 s between them)

| Day | Tips | Wishes | Question boxes | Events | Sum | Log lines |
|---|---|---|---|---|---|---|
| 2 | 4.0 | 1.0 | 0 | 0 | 5.0 | 12 |
| 3 | 5.8 | 1.0 | 0 | 0.8 | 7.7 | 26 |
| 5 | 3.0 | 0.5 | 1.3 | 1.0 | 5.8 | 44 |
| 6 | 4.0 | 0.6 | 1.4 | 0.2 | 6.2 | 52 |
| 7 | 0.4 | 0.8 | 1.4 | 0.4 | 3.0 | 52 |
| 8 | 0.4 | 0.8 | 1.0 | 0.4 | 2.6 | 43 |

So a new voice cannot simply be added. It must replace something, and it should start late: days 2 to 6 belong to the tips.

**Do my burrs fire?**

| Burr | Result | Consequence |
|---|---|---|
| Detour by path length (my round 1 rule) | From day 4, usually 2 to 10 places a day pass my own 60 s threshold | It nags. Inventions UI's attack was right |
| Detour by real walking cost, one building opened | Passes 60 s on 0 of 24 game-days in days 1-3, then 20 of 39 in days 4-9 | About every second day from day 5. This is the rule |
| Idle ("elimiz boş") | Never reached 4 idle people | Rare in bot games; keep it, expect little |
| Scare, 3 or more in one place | Most days from day 5 | Must not propose daily; needs the sleep rule |

**The gate, my headline proposal, solves almost none of it.** On those 20 days the most costly building was a Depo 13 times, Ahır 3, Bilge Evi 2, Bıçkıhane 1, Ev 1. All are 2x2 or larger. A Geçit only replaces 1x1 buildings (`sim/trails.js:12`). So the village would complain about a depot and have no answer. That gap produced my best new idea (section 6).

## 2. Conflict B: decided

Agreed by inventions UI and wildcard.

1. **One record:** dert = {kind, place, people, cost, since, state}. Villagers' burrs and village facts (raid, food, beds) write it. Nothing else keeps its own list. Of the inventor's `PROBLEMS`, only repaired rules may write; "slow", "dark" and "stone" may not yet (section 8b).
2. **Two places, one card.**
   - Chalk outline on the map: the player answers a villager's proposal here.
   - Hedef row: the only list, at most 2 open, empty when calm.
   - Clicking a row opens one card with up to four answers: **Elindekiyle / Köylü / Bilgeler / Mucit**. Kinds with no answer are not shown. The villager's line there has only [Yerini göster].
   - No problem desk page. Gelişim always opens on the tree.
3. **Rate:** at most one new per dawn, two open. Refusing is free.
4. **İmece** is the large size of a proposal: a trouble at least 3 days old, once a season, yes or no, only idle people and sharers come. "8 or more people" is wildcard's guess.
5. **Outsiders keep their boxes:** Lord, pacts, nomads, neighbours, vote, strike, trader.
6. **Advice** (`advice()`, `sim/world.js:2115`) is signed by a person only when it is that person's trouble.
7. **What it replaces:** random wishes. Their gift and morale move to solved troubles *first*; otherwise the bot and the player both lose income. Must be measured with the same bot.
8. **Tips stay but win.** On a day with a new tip about the same subject, the trouble waits. Tips and advice were a sixth and seventh voice nobody had counted.

**Losing arguments, recorded**
- *Inventions UI, problem desk as front page:* comparing answers in one place teaches that tech and invention solve the same need. Lost because it is empty before days 3-5. The comparison survives as the card.
- *Initiative (me), desk appears once a trouble has two kinds of answer:* lost because a front page that changes by itself confuses.
- *Wildcard, remove the İstekler list and keep the desk:* the aim (one inbox) won, with the other survivor.
- *Wildcard, İmece as a choice between two works:* more choice, but one more recurring question.
- *Initiative (me), "61 sn kazandırdı" as verdict:* a stronger number, but jobs and trees change in two days, so it would sometimes be false. Uses are counted instead: "dün 43 kez geçildi".

## 3. One full season, as the player hears it

Summer, days 5 to 8. A season is 4 days and a day is 345 s at 1x. Names, places and numbers are invented; rates follow section 1. "Default" setting: small makeshift things are done without asking.

**Before it (days 1-4):** no proposals. On day 4 one plank appears over a muddy step, with no message.

### Day 5
| When | Where | What the player gets |
|---|---|---|
| Dawn | Morning report | "Yaz geldi." Losses and stock as today |
| Dawn | Chalk on the ground behind the Depo, Elif standing by it for a few seconds | No sound beyond a soft tap. Hedef row: **"Deponun arkası: yol dolanıyor · 11 kişi"** |
| If clicked | Card | *Elif: "Dereden gelen her yük deponun çevresini dolanıyor. Arkasına bir kapı açsak içinden geçeriz."* 15 odun, 4 taş. [Yapın] [Yerini ben seçeyim] [Olmasın] |
| Noon | Question box | Outsider: a neighbour asks for help. Not the village's voice |
| Night | - | Nothing from the village |

Player presses [Yapın].

### Day 6
| When | Where | What |
|---|---|---|
| Morning | Map | Elif and one other cut the door. People start walking through |
| Dawn | Hedef | **No new row.** One is still being built |
| Afternoon | Map | Makeshift: a red rag on a stick where three people were frightened last night. Hover: *"Boran bağladı: burada kurt gördük."* |
| Dusk | Log | "İki gün sonra büyük gece" (exists today) |

### Day 7
| When | Where | What |
|---|---|---|
| Dawn | Chalk by the rag | Row: **"Kuzey patikası: gece korkutuyor · 4 kişi, 2 gece"** |
| If clicked | Card with two answers | **Elindekiyle:** "Okçu Kulesi'ni buraya kur" [Kartı seç]. **Köylü:** *Boran: "Şuraya bir fener assak yeter."* [Yerini göster] |
| Noon | - | Nothing |
| Dusk | Log | "Yarın büyük gece" |

Player is busy with walls and ignores it. No reminder comes.

### Day 8, great night
| When | Where | What |
|---|---|---|
| Dawn | Hedef | The door's row turns to a tick: **"Elif'in kapısı: dün 43 kez geçildi."** The small gift that a wish gives today. The row is gone by noon |
| Day | - | No new proposal: the day before a great night is silent by rule |
| Night | Map | Raid. Boran's path is attacked |
| After | Boon choice | As today |

### Day 9, first morning of autumn
Either nobody was hurt there and the row simply stays; or someone was, and Boran says once: **"Fener demiştim."** No penalty, no second line.

### Count
| Day | New things from the village | Lines that need an answer | Same day today (tips left out) |
|---|---|---|---|
| 5 | 1 | 1 | 2.8 |
| 6 | 1 makeshift, silent | 0 | 2.2 |
| 7 | 1 | 1 | 2.6 |
| 8 | 1 good news | 0 | 2.2 |

Today's figures include outsiders, who remain. The village itself goes from about 0.7 random wishes a day to about 0.5 real ones.

### Verdict: does it nag or bore?
- **It does not nag.** Two answers in four days, both optional, both at a place.
- **It risks being missed.** With no sound and no badge, a player looking at the wall will not see chalk. Fix: the morning report's one advice sentence points to it, if and only if it is the top trouble.
- **It will bore in the second season.** The measured troubles are nearly all "this building is in the way". Four seasons of that is the same card with a new name. Fixes:
  1. The same *kind* cannot be proposed twice in one season.
  2. After two accepted works of one kind, the village does the third small one itself and only reports it.
  3. Different troubles must come from the mine, tools and homes, so this feature gets better after those, not before.
- **The best moments cost no click:** the rag, people walking through the new door, "Fener demiştim". If time is short, build those and skip half the proposals.

## 4. Attack on note 7 (inventions UI)

Checked and right: the silent rival failure (`sim/ages.js:56`) with the sound still playing (`tech_ui.js:86`), "Fikir %40" hiding a lock, inventions not saving *why* they were made.

| # | Problem | Instead |
|---|---|---|
| 1 | **Problem desk as front page.** Median Bilge Evi day 3, Mucit Atölyesi day 5: for the first days it has one kind of answer or none | Withdrawn by its author; now one card |
| 2 | **Deneme günü asks too often.** An idle inventor starts work alone at dawn (`sim/inventions.js:187-189`), so its three-way question could come almost daily. It becomes the loudest voice in the village | Default "Mucit kendi karar versin". Ask only when the player ordered that invention |
| 3 | **"Bu köyde" lines for every tech are 115-128 hand-made rules** that go stale when a tech changes. A wrong line is worse than a generic one | Only for techs that touch a building or trade that can be counted. Silent for the rest |
| 4 | **Answers on one card differ in time.** A door takes minutes, a tech days, an invention may fail. Side by side they look equal | Each line starts with when: "bugün", "2-3 gün", "belki" |
| 5 | "Only the first obstacle is given" is too strong: the panel also shows "Gereken" chips (`tech_ui.js:76`) | Fix the order of obstacles, which is really wrong |

**Strongest part:** repairing the tree. It needs none of this and should go first.

## 5. Attack on note 1 (mine)

Its line numbers were wrong and are now corrected by its author; the claims I checked hold. I attack the round 2 version (top-down floor).

| # | Problem | Instead |
|---|---|---|
| 1 | **Rails may not pay.** A basin floor is about 48 tiles, so a haul is perhaps 10 tiles: about 4 s at speed 2.4 (arithmetic). On the surface, freight only matters beyond 26 tiles (`sim/routes.js:13-18`). The owner's favourite example would be decoration | A tub must carry several loads per trip, or ore must be too heavy to carry far by hand. Decide this before drawing anything |
| 2 | **Most games may end before it.** 4 of 6 bot games were won by day 9; the shaft needs age 2 | Eski ocak (days 4-10) should be the *first* version, not an extra |
| 3 | **The foreman digs by himself,** so doing nothing is the best play for a busy player. That is how rooms became pointless | The foreman stops at each fork and hard band and waits. One tap decides. That is the game |
| 4 | **Two places at dusk.** The player underground cannot see the wall | Agree with the strip, but the alarm must also offer [Yukarı çık] |
| 5 | Rail proposals as the only source of rails would hide the wish behind my system | Rails must be placeable by hand; villagers only suggest where |

**Strongest part:** "one finished still picture before any rule work".

## 6. New ideas where topics meet

### Arka kapı (Back door): initiative + interiors, my best
| Field | |
|---|---|
| Sees and does | People stop circling the depot and walk **through** it: in one door, past the sacks, out the other. Open the inside view and someone crosses the room every few seconds |
| Decision | A shorter road, or a weaker building: the second door is where a raider breaks in, and the room loses some storage or one worker's place |
| Why it matters | Answers the most common real trouble found, which no existing building solves. It also puts people inside rooms for a true reason |
| Builds on | Geçit's rule: villagers pass, enemies must break it |
| Depends on | Nothing. Players can add it from the building panel; villagers only suggest it |
| Size | M (est.): 2x2 paths, drawing, inside view |
| Risk | If every building gets one, walls of houses stop mattering. Limit: Depo, Ahır and workshops; never homes |
| Old saves | No door, nothing changes |
| Smallest version | Depo only |

Measured upper limit: opening the one worst building saves about 60 to 230 s of walking on the days it matters, out of about 1,250 to 3,800 s in total. Useful, not huge. The visible crossing is the larger gain.

### Yarım kalan iş (wildcard's idea, adopted)
An unanswered proposal passes to a grown child or partner when its author dies. One refusal ends it.

### Ustabaşı durdu (mine + initiative)
A fork or hard band underground *is* a trouble: it uses the same outline and card, drawn on the mine floor. No second question system for the mine. It counts toward the limit of two.

## 7. Answers to questions
- **Mine:** rails, yes, as a suggestion only; see attack 5.
- **Interiors:** "found it full" counts are enough for a burr; no waiting time needed. No sketches on the Köy Odası wall for now: it would be a second list.
- **Tools:** a missing tool is a burr that orders the bench and never becomes an outline. Agreed. Köy deseni: not as a proposal.
- **Animation:** yes, the idea starts at the place; one a day at most. Chalk, pointing and laying a plank are the only three poses needed.
- **Bar:** no tab. The proposer's face on a matching card is dropped; wildcard is right that dots and faces are one mark too many.
- **Wildcard:** see section 2.

## 8. Dropped or shrunk

| What | Why |
|---|---|
| Detour by path length | Measured: fires everywhere |
| Gate as the main proposal | Measured: the culprits are too large for it |
| Seconds saved as verdict | Not trustworthy after two days |
| "Serbest" (villagers build everything alone) | Two settings are enough; the owner asked for both "tell me" and "build it", and size decides which |
| Mayor's pledge, own Köy Odası theme | A second layer over the same trouble |
| Home swaps by themselves | Breaks "whose house is this" |
| Odd ideas (ladder, scarecrow, wrong depot) | Later. The village must first be right before it is funny |
| Fourteen proposals | First round: back door, lantern, plank, rag, near depot. The rest when their topic exists |

## 8b. Two late attacks by inventions UI, both accepted (code checked)

| Attack | Checked | Decision |
|---|---|---|
| Felling a line through the forest without asking cannot be undone, and uses the player's own marks | `favor` is one flag per tile (`sim/works.js:27-30`) and is served first (`sim/world.js:1351-1356`) | **Dropped as self-done.** If it returns, it always asks and has its own mark |
| An approved proposal can block the plan queue | A plan short of wood or stone stops every plan behind it; a shortage of refined goods stops only other refined plans (`runPlans`, `sim/world.js:774-786`) | An approved proposal waits **outside** the queue and enters when affordable. The player's own plans always go first. The outline says "odun bekliyor" |

Which `PROBLEMS` rules may write records: "raid" and "sick" once they have a place. Not "dark", "stone", "slow"; "hunger" gives a false alarm on day 1. These are inventions UI's measurements (`7-round2.md`, section 1), not mine.

## 9. Open for the user
1. Should small makeshift things appear without asking? I say yes, with one setting to turn it off.
2. May random wishes disappear completely? Real ones will be fewer, and some days silent.
3. Back door: is a weaker depot an acceptable price for a shorter road?
