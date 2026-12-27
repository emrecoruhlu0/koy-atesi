# Topic 2: villager initiative ("Köyün sözü")

All `file:line` are under `public/src/`. Thresholds marked (guess) are starting points; nothing here was measured or run.

## 1. What exists, and what is really missing

| Neighbour | What it does today | Gap |
|---|---|---|
| Wishes `ORDERS` (`sim/data.js:600`, `sim/bonds.js:22-34`) | Up to 2 at a time, 4 days, no penalty. Shown in the Hedef tab | Wish **and** asker are drawn at random. "Karanlıktan korkuyorum" may come from someone who was never near the dark. No place on the map |
| `passSpots` (`sim/trails.js:14`) | The only real "people walk here, open it" logic: trodden both sides + detour over 9 tiles | Only visible in the paths layer or with the Geçit tool in hand. Nobody says it. Only 1x1 buildings, walls excluded (`trails.js:16`) |
| Trails `tread` (`trails.js:8`) | Records where people walked, on grass only | Does not know who, why, or where they *wished* to walk |
| `haul` (`sim/world.js:1463`) and `advice()` (`world.js:2145`) | One village-wide running average of straight-line carry distance; one generic sentence in the morning report | No place, no person |
| `siteWatch` (`sim/services.js:40`) | Announces unreachable sites once | Warns, proposes nothing |
| `PROBLEMS` / `askInventor` (`data.js:809`, `sim/inventions.js:98`) | Player picks a trouble for the inventor from 9 village-wide conditions | The trouble has no owner. It goes player -> villager, never the reverse |
| `deed` / `inspire` (`sim/ideas.js:30-44`) | Work done gives tech ideas | Counts output, not suffering. 1600 stone gives "rails", however painful the road was |
| Hall (`sim/hall.js:28`, `sim/talk.js:4`) | Real people gather and talk about real facts; 7 themes | No theme where they talk about a problem and something comes out of it |
| Wards, mayor, strike (`sim/wards.js:73-131`) | Late game politics; mayor's pledge is a fixed building count per platform | Pledge is unrelated to what residents suffer |
| `askPlayer` (`sim/lord.js:16`) | Right-hand box, timed, warning-level message | Right for "tonight the enemy...", wrong for "we could use a gate here" |
| `zoneBuild` (`sim/city.js:213`) | **Precedent:** villagers already build houses by themselves, but only in areas the player painted | Shows the right permission idea: player gives the area, village does the rest |

**The missing link is one thing: no villager remembers that something in *their* day was bad.** Everything else (a person, a voice, a place to talk, a plan queue, an inventor) exists and runs on dice or village averages. So the job is not a tenth system. It is a shared source of true grievances that the existing ones drink from.

Two facts that limit the design:
- **There are no queues.** When a workplace is full, `findJob` skips it and the villager takes other work or gets `v.wait = 1` (`world.js:1391`). So "waiting" has to be measured as "found no work, because...", not as people in a line.
- **Workshops take materials from the common stock by magic** (`world.js:1534`). A store next to a workshop saves nobody a step. Only gathered goods are carried (`world.js:1458-1463`). Villagers must not propose things that cannot help.

## 2. Chosen model: Dert -> Çare -> Söz -> İş -> Hüküm

### Dert (the burr)
Each adult carries **at most one** burr: `{kind, place, seconds lost, days, why}`. A bigger one replaces it. It is written only where the game already does the work, so no scanning per frame:

| Event already happening | Burr |
|---|---|
| A path was just found (`world.js:1271`): path length vs straight distance | `detour` |
| A load was delivered (`world.js:1461-1463`), origin `px,py` known | `haul` |
| `seekJob` found nothing (`world.js:1391`) | `idle`, with reason: store full / slots full / nothing left |
| Fear starts (`world.js:1448`) | `scare` |
| Night begins and the villager is still outside (`startNight`, `world.js:1905`) | `late` |
| Sick and no bed (`bedFor`, `world.js:1397`) | `bed` |
| Fire put out (`sim/build.js:68`) | `fire` |

The villager panel already explains what someone does and why (`reason`, `world.js:1951`). Add one line: *"Derdi: Taşlığa giderken surun çevresini dolanıyor. Bugün 38 sn."* **This line alone is worth playing**: clicking anybody tells you something true about your layout.

### Çare (the remedy)
At dawn, burrs within ~5 tiles of each other and of the same kind are pooled. For the single worst pool, 1-3 remedies are tried with the real `findPath`, before and after. No saving, no proposal. That is at most a handful of path searches a day, spread over steps through the existing quota (`data.js:455`).

If no known remedy fits, the burr is not wasted:
- Remedy needs an unknown tech -> it becomes a head start on that tech through `inspire` ("Ray diye bir şey olsa...").
- Nothing fits at all -> it becomes a named trouble in the inventor's list: *"Yollar çok uzun. (Ayla, Boran ve 4 kişi)"*.

### Söz: who decides? By footprint, not by mood

| Rung | What | Who decides |
|---|---|---|
| **0 Huy** | A change in their own habits: other route, swapped houses, picking which trees first | They just do it. Seen in the villager panel |
| **1 Derme çatma** | Makeshift things: plank, rope, rag flag, stepping stones, sitting log. **Never block building**: build over it and it vanishes. Fade if unused, like trails | They just do it, in idle time, from raw stock within a small daily share |
| **2 Teklif** | Anything that uses a tile for good, costs refined goods, changes a building, or opens a defence line | Always asks. Appears as a chalk outline **at the place** |
| **Never** | Tearing down, moving or replacing the player's building by themselves | - |

Trust and personality move things only *inside* these limits. The player never has to wonder "will they wreck my wall?".

One village setting, in the Plan tab: **"Köylü girişimi": Sorsunlar / Ufak işleri kendileri yapsın (default) / Serbest.** "Serbest" also lets rung-2 ideas be built without asking, but only by people with a good record, and never on a defence line. Plus one brush, **"Buraya dokunmayın"**, for decorated quarters. (The `zone` array holds one value per tile, so this needs its own flag or a fourth zone; not decided.)

### İş (the work)
Approved proposals go into the **existing plan queue** (`world.js:750-784`), with `by: villager`. The proposer goes to work on their own idea first, with up to two people who shared the burr. The outline carries their small portrait until finished.

### Hüküm (the verdict)
Two days later the same pool is measured again: *"Ayla'nın Geçidi: günde 74 sn söz vermişti, 61 sn kazandırdı."* At least half of the promise = it worked. The work keeps its author's name on the map (as wards do, `wards.js:39`); a good one goes into the chronicle. Record per person: worked / failed. This **is** trust, shown as a sentence, not as a new bar: *"Üç fikri tuttu, biri tutmadı."*

### Trust, trait, skill, refusal
- **Record:** 2 successes and no recent failure -> may use the "Serbest" setting, and their proposal is chosen first when several compete. A failure costs them priority for a few days, nothing else.
- **Trait changes what they propose and how**, not a percentage (`data.js:713`): *diligent* has already stacked wood at the site; *timid/prudent* thinks of safety first and mentions the risk; *bold* mentions no risk at all; *stingy* offers the cheap version; *generous* pays part from their own purse (`v.coin`); *merry* wants a bench on it; *glutton* wants a shorter way to the kitchen.
- **Skill decides what they notice.** A master builder or miner checks the second question (will the forest last? does the raid come this way?) and warns. A beginner does not. So wrongness comes from **limited view, not from a hidden dice roll**.
- **Refusal is free.** No morale loss, as with wishes. The burr remains and the idea sleeps until the measured cost has doubled or 5 days passed. Refused twice -> they never bring up that place again. A bold villager may answer with a rung-1 version (a rope over the wall is not allowed; a plank over a ditch is).
- **"Ben demiştim":** if someone dies within 5 tiles of a refused *safety* idea within 3 days, the proposer's memory (`remember`) and the mourning talk in the hall mention it once. No penalty. It is a story, and it teaches.

### Against nagging
- At most **1 new proposal per dawn, 2 open in total**, sharing the two slots of `ORDER.max`. Real proposals take the slot; random wishes fill it only when nobody has a real burr. **Net number of requests does not grow.**
- No pause, no sound, no `askPlayer`. A chalk outline on the map, one row in Hedef > İstekler. It leaves silently after 4 days.
- Not before day 3 and not the morning after losses, except `scare`, `bed` and `fire`.
- Minimum weight (guess): 60 villager-seconds a day in total, felt by 3 people, or by one person for 3 days.
- Same kind refused twice in the village -> that kind is quiet for 6 days.

### The proposal card (opened from the outline or the row)
> **Ayla bir geçit istiyor.**
> "Her gün surun ucuna kadar yürüyoruz. Şuraya bir kapı olsa."
> Ayla, Boran ve 5 kişi. Bugün 210 sn. Beklenen kazanç: 130 sn.
> *Ayla söylemiyor ama: dün gece saldırı bu yandan geldi.* (only if a master is among the supporters, or the player turns on the threat layer)
> [Yapın] [Yerini ben seçeyim] [Olmasın]

On the map: today's way in red, tomorrow's in green. **"Yerini ben seçeyim"** gives the build tool with live before/after seconds. This is what protects the layout: accept the *problem*, choose your own *solution*. Any solution that removes the burr counts as "sözleri dinlendi", even if the player simply built something else.

### Undo
- Rung 1: build over it, or it fades after 3 unused days.
- Rung 2: the work stores what stood there (type, material, level). **"Eski hâline getir"** within 3 days returns everything in full; afterwards normal demolition rules apply (half, `world.js:878`).
- Undoing counts as a refusal for that place. Undoing a rung-1 thing twice in an area makes them ask "Buraya hiç dokunmayalım mı?" once.
- If a work is unused, **the author takes it down themselves** and is a bit embarrassed. Best cleanup is one the player need not do.

## 3. Fourteen proposals with triggers

"Detour" = path tiles minus straight distance at the moment the path is found. "People" = different villagers in one day.

| # | Proposal | Exact trigger | Rung | How it can be wrong |
|---|---|---|---|---|
| 1 | **Geçit through a small building** | `passSpots()` returns b (trodden >= 60, way round > 9) **and** 3+ people have a detour burr within 5 tiles | 2 | The building behind it was the only thing blocking a raid path |
| 2 | **Kapı in our own wall** | Pooled detour >= 10 tiles, 3+ people; repeating `findPath` with wall tiles passable saves >= 60%, and the new path crosses exactly 1-2 wall tiles | 2, never automatic | Weak point in the wall: compare with last night's direction (`forecast.from`). *Rule needed: today a gate cannot be placed on a built wall (`taken`, `world.js:669`), so this is a swap* |
| 3 | **Köprü** | Path >= 2.5x straight distance and >= 15 longer; straight line crosses <= 3 water tiles; 3+ people for 2 days | 2 | Enemies cross it too (`siegeCost`, `world.js:554`) |
| 4 | **Depo near the work** | One source area (8x8): 6+ deliveries a day averaging >= 10 tiles; `amount` within 6 tiles >= 3 days at this pace | 2 | A novice skips the last check: the forest is gone the day the store opens |
| 5 | **Taş döşeme** | 8+ joined tiles at trail degree 2 for 3 dawns; stone > half of the store limit | 1 (costs 1 stone a tile) | Enemies are faster on road too (0.7, `world.js:558`) |
| 6 | **Orman içinden kestirme** | The same 4+ forest tiles on 10+ paths in a day; not a green zone | 0: they fell those trees first, through the existing priority mark (`favor`) | They cut the player's pretty tree line. Hence the brush |
| 7 | **Tünel** | Detour >= 12 around cliff or rock; both mouths within 10 tiles and `dryUnder` true (`tunnels.js:14`); 4+ people | 2 | Two mouths cost 50 wood + 80 stone; two people used it |
| 8 | **Ray / araba hattı** | A far store (`isFar`, maps of 128+) loses >= 40 units a day by hand carrying (half is lost, `routes.js:18`) for 2 days. Tech unknown -> idea for `carts` / `rails` | 2 | Straight through where the player planned a quarter. *Surface freight lines do nothing within 26 tiles of the hearth* |
| 9 | **Maden içi ray** | In the mine layer: one corridor with N loaded passes a day (needs the mine design) | 2, maybe 1 for wooden rails | The seam ends next week |
| 10 | **Ev değiş tokuşu** | Home to usual workplace >= 18 tiles for 3 days, and a willing pair whose combined way drops >= 30%; couples and children move together | 0 | They miss the old neighbour and swap back. (Today homes follow family and nearest free place, never work: `night.js:50-74`) |
| 11 | **Fener on the way home** | At nightfall 2+ people outside on the same stretch, on 3 nights in 5, tiles not lit (`glow`) | 2 | They like staying out late now |
| 12 | **Kırmızı çaput: "buradan gitmeyelim"** | 3+ frights within 6 tiles in 2 days, or one daytime death | 1: flags raise walking cost for 2 days. If the burr stays -> asks for a tower | The detour makes everybody late for supper |
| 13 | **"Elimiz boş"** | 4+ adults with an `idle` burr of the same reason on one day. Slots full -> raise that building; store full -> build something from the surplus (bench, fountain, park), their choice by trait | 2 | They choose a bench while the food runs low |
| 14 | **Çeşme after a fire / second bed row** | Fire with no well within 9 tiles (`WELL.reach`), next dawn; or 2+ sick without bed on 2 dawns | 2 | The well stands where the fire was, not where the next will be |

Why #13 matters: the last recorded measurement had villagers idle 25% of the daytime, because the store was full or no workplace was left (`docs/plan-koyluler.md:7`, measured before animals were added). Idle hands are both the best signal and the free labour for rung 1.

### Odd ideas (rare, always real objects, at most one alive)
Not nonsense by dice, but one person's burr taken too seriously:
- **Kestirme merdiven:** a merry person's crooked ladder on a cliff saves 3 tiles. Only they use it; children discover it.
- **Köprünün ortasına sedir:** the bridge works, and there is a bench on it. Pretty, slightly in the way.
- **Karanlığa korkuluk:** a timid person puts a scarecrow at the place of the fright. It does nothing to enemies. They are less afraid there, really. Next morning it may be found knocked over: readable proof of where the raid passed.
- **Yanlış yere depo:** the store with no forest left becomes the children's playhouse unless the player wants it back.

## 4. Ideas in the required format

### A. Dert satırı
See: one true sentence in the villager panel, and a "dertler" view in the existing paths layer (dots where time is lost). | Story/decision: find faults in your own layout by looking at a face | Builds on: `reason` (`world.js:1951`), path and delivery events (`world.js:1271, 1463`) | Depends on: nothing | **S** | Risk: wrong attribution looks like a bug | First version: detour and haul only.

### B. Tebeşir teklif
See: chalk outline with a portrait at the place, before/after route, three buttons | Decision: accept, solve it your own way, or refuse | Builds on: plans (`world.js:750`), `passSpots` (`trails.js:14`), wishes panel (`main.js:1023`) | Depends on: A | **M** | Risk: ghost clutter; hence max 2 | First version: only #1 geçit and #4 depo.

### C. Derme çatma
See: planks, rags, stepping stones appear by themselves; fade when unused | Story: the village looks lived in and shows its habits | Builds on: trail fading (`trails.js:10`), `zoneBuild` precedent (`city.js:213`) | Depends on: A; animation for the makeshift work | **M** | Risk: drawing cost and visual noise; a short list (about 40), not a map array | First version: #5 road stones and #12 rags.

### D. Hüküm ve isim
See: "Ayla'nın Geçidi", promised vs achieved, the author's record | Story: a passer-by becomes someone you know | Builds on: `remember`, `chronicle` (`bonds.js:10`), clickable names (`ideas.js:21`) | Depends on: B | **S** | Risk: long lists of names; only the 6 most used are labelled | First version: message plus name in the building panel.

### E. Köy Odası "Dert" theme
See: at dusk the proposer speaks, others object or agree with real facts; who sat there becomes a supporter. Without a hall, a small group at the hearth | Decision: choosing this theme gives **one better proposal** (a master checks its weak side) instead of morale or training | Builds on: `themeOf`, `talkFacts` (`hall.js:28, 69`) | Depends on: B | **S-M** | Risk: evening is only 25 s | First version: 1 opening, 6 lines, 1 closing.

### F. Derdi mucide ver
See: inventor's troubles carry real names and places; tech ideas are born from pain ("Çamura batan arabayı...", already in `techs.js:80`) | Decision: solve it with stones now, or let the inventor try | Builds on: `PROBLEMS`, `design`, `inspire` | Depends on: A, inventions UI | **S** | Risk: `PROBLEMS` keys are used in saves and tests; keep keys, add names | First version: names beside the existing 9 lines.

### G. Muhtarın sözü from real burrs
Pledge = the biggest burr of the wards, not "iki ev kurmak" | Builds on `pledge` (`wards.js:93`) | Depends on A, B | **S** | Risk: impossible pledges; only solvable burrs | Later, not first.

## 5. Order I recommend
1. **A + B (geçit, depo) + D.** One evening of play tells whether it is fun.
2. **C + the setting + the brush.**
3. **F and E.** Then #2, #3, #7, #12.
4. #8 and #9 together with the mine.

Technical notes: burrs live on the villager, so they are saved with them; a village list needs `??= []` in `load`, like the others (`world.js:2224`). Use `dice(seed, ...)` (as wards do), not the game's random sequences, so seeds stay the same. Balance is touched in two ways: rung 1 changes walking, and real proposals push out random wishes, some of which complete by themselves and pay the bot (`checkOrders`, `bonds.js:52`; `test/bot.js` never calls `fulfil`). Both need measuring with the same bot on both sides, and the bot must learn to answer proposals.

## 6. Rejected
- **Trust bar per villager:** another number. A sentence with their record says more.
- **Morale penalty for refusing:** turns good will into blackmail; strikes already do this job, late.
- **Percent chance that an idea is secretly bad:** unfair, cannot be learned. Limited view is visible.
- **Ideas through `askPlayer`:** timed, warning-coloured; would hide the Lord's news behind a gate request.
- **Villagers tearing down or moving buildings:** breaks the player's layout, no gain worth it.
- **Fully free villagers with their own town plan:** the zones already do this where wanted.
- **Voting on every idea:** politics exists; slow and dull for a plank.
- **A* for every villager and every remedy each dawn:** 256x256 cost for little; one worst pool is enough.
- **"Store next to the workshop":** cannot help, materials are not carried.
- **"Queue" complaints:** there are no queues to see. If the interiors topic adds waiting people, reconsider.
- **A separate "Fikirler" window:** the bottom bar is already full.

## 7. Questions for the others
- **Mine:** Can every corridor tile count loaded passes (like `tread`)? Then rails, props, a second ladder and an underground store follow the same trigger. May miners lay *wooden* rails without asking (rung 1), iron ones by proposal? Is digging out of the plan ever allowed? I suggest never.
- **Interiors:** Can the proposer's sketch hang on the wall in the hall or at home? If people will really wait inside, I need "minutes waited" per building.
- **Tools:** Is a missing or worn tool a burr ("Kazmam köreldi, yarım gün demirci bekledim")? Who owns the tool: person or store? Does rung-1 work use up a tool?
- **Animation:** Need five small acts: scratching the head at a detour, pacing out a distance, drawing chalk on the ground, laying a plank, showing a finished work to two friends. Which are cheap?
- **Bottom bar:** I add no window. The setting and the brush should sit in the left Plan tab. Is that tab staying?
- **Inventions UI:** Can troubles show a face, a place and "since 3 days"? Can a tech show "Boran's pain gave 20%"?
- **Wildcard:** Should a neighbour village or the Lord notice makeshift things, for example a rope someone forgot at the wall? Tempting, but it may punish a thing the player did not order.
