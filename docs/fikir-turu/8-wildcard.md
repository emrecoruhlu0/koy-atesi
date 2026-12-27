# 8 · Wildcard: what the user did not say but would want

Paths are relative to `public/src/` unless noted. Counts of buildings, techs and level features come from importing `sim/data.js` in Node (nothing changed). "Inference" marks my reading. No play session was run.

## 1. The taste behind the seven requests

1. **A thing should be somewhere, not just be a number** (ore, tools, supplies).
2. **A person should be doing it** (ploughing, rails, empty interiors).
3. **An unlock is the start of something, not the end** (tools, inventions).
4. **The village should surprise the owner** (shortcuts they thought of).

Test for every idea on the final list: *can I point at it on the map, at who is doing it, and at what happens if they stop?*

## 2. Where the game fails that test today

### 2a. Everything happens at the stroke of dawn or dusk
- `startDay` (`sim/world.js:1911-1949`) runs dozens of routines in one instant: births, weddings, healing, tax, treaties, theatre, bank, mines. `startDusk` (1881-1900) does food, fodder, heating and arming.
- 28 of the 148 level features say "every morning" (`sim/featdata.js`), and so do about 26 building descriptions.
- The player sees the result as report rows (`main.js:1642`) and log lines. **"Her sabah" is where features go to be forgotten.**

### 2b. Effects with nobody behind them
| Feature | What really happens | Where |
|---|---|---|
| Evening meal | Stock is subtracted; nobody sits or eats | `sim/world.js:1993` |
| Wedding | Two fields set, one message, +morale if there is an elder tree | `sim/world.js:1084` |
| Death | A grave record appears at once | `sim/world.js:1155` |
| Migrants | Appear beside the fire | `sim/world.js:1207-1217, 1925` |
| Fire brigade | Fire timer drops; no crew exists. Ordinary villagers do run to a fire | `sim/city.js:180`; `sim/build.js:51` |
| Thief | One dice roll, gold minus, message | `sim/city.js:171-174` |
| Theatre, bath | Added to morale by building count | `sim/city.js:164` |
| Hospital | Cures 3 people at dawn | `sim/modern.js:33` |
| Rubbish | Drawn on the map, but collected by arithmetic | `render.js:705`; `sim/services.js:27` |
| University | A day counter; the student keeps working elsewhere | `sim/scholars.js:17-24` |
| School interior | Shows the first N children as "in class", even while they play outside | `inside.js`, `people()`; `sim/world.js:1198` |
| Trade treaty | Goods swap at dawn, though walking caravans already exist | `sim/treaty.js:21`; `sim/politics.js:25` |
| Workshop output | Raw wood is carried on a back, planks go straight into stock | `sim/world.js:1534-1535` vs 1458 |
| Building materials | Whole cost vanishes on placement | `sim/world.js:709` |

### 2c. Techs
- 128 techs; **91 open no building**. Most are a percentage or +N.
- Disease alone is multiplied by well over ten separate factors (`sim/world.js:1180-1185`, `sim/city.js:108-111`, `sim/modern.js:29`). No player can tell which one saved a child.

### 2d. The arc runs out before the content does
- `docs/gelistirme.md`: bot games on small maps ended around days 7-12 after the day was lengthened, with 4-12 techs in an earlier measurement. The city bot reached the Modern Age around days 20-24.
- 48 of 128 techs are tier 5-7. **Inference:** much of the late game arrives after the darkness is beaten.
- After victory the threat is a rift reopening at a random spot every few days (`sim/after.js:15-32`).
- Caveat: these are bots on mostly small maps. A human on a large map will differ.

### 2e. Too many mouths asking
Decisions reach the player through orders (`sim/bonds.js:22`), events (`sim/world.js:417`), `askPlayer` boxes (Plan, Pact, Nomads, Help, Road, Vote, Town, Strike), boons, age paths, level specialisations, laws, budget, funds and inventor requests. Order-givers are picked at random (`sim/bonds.js:28`): "my relatives are coming, build a house" comes from someone with no relatives on the way. **Villager shortcut ideas must not become one more box.**

### 2f. Systems that exist but never meet
| A | B | Meeting |
|---|---|---|
| "Abandoned mine" ruin (`RUINS.mine`) | Mine layer | It is the natural first way down |
| Burrower enemy, Tunnel, Metro | Mine layer | All are already "underground"; they should share it |
| Dam and flood (`sim/river.js:125`) | Mine layer | A mine near water can flood |
| Işık kanı / Gölge kanı | Mine layer | Bloodlines that finally matter in the dark |
| `GOODS.tool` "El aleti", +6% (`BAZAAR.tool`) | Craftable tools | A second tool system already exists: merge it |
| Books left by dead masters | School, library interior | The book should be on the shelf and read |
| Neighbours' orders | Tools | Outside demand for what is manufactured |

## 3. Ideas, ranked

### 1. Karanlık derine çekilir (The dark goes deep)
- **See/do:** When the last surface core dies, dawn breaks as today. If the player carries on, the darkness has sunk to the deepest mine stratum. Miners hear knocking, lamps dim, veins turn violet. Rifts open from below, through shafts, instead of at random spots.
- **Decision/story:** Late ages want the richest ore. How deep do you dig, and what do you seal? "We woke it at the third level."
- **Builds on:** rifts (`sim/after.js`), three strata (`sim/minedata.js`, `lay`), daily shaft risk (`sim/mining.js:68`), burrowers.
- **Depends on:** mine layer. **Size:** L.
- **Risk:** punishes mining. Warnings must come first, and sealing must always work.
- **Smallest version:** after victory, the rift opens at the village's deepest shaft if it has one. A sealed shaft delays it.

### 2. İnsansız etki yok (No effect without a person)
- **See/do:** City services get real crews. Firefighters run with buckets, a cleaner pushes a cart from house to house, a thief is a figure who creeps in and can be caught, a nurse walks to the sick.
- **Decision/story:** Each service takes villagers from work. A far-off district really is served later. "Elif caught the thief at the bank door."
- **Builds on:** existing buildings and figures: tourists already walk, look and pay (`sim/tourism.js:42`). An older measurement found villagers idle 25% of the day (`docs/plan-koyluler.md`).
- **Depends on:** interiors, animation. **Size:** M, one service at a time.
- **Risk:** frame cost and labour shortage. Cap visible crews; keep today's formula as the off-screen fallback.
- **Smallest version:** thief and fire crew only. Both are already events.

### 3. Akşam sofrası (The evening table)
- **See/do:** At dusk people collect bowls at the fire or Aşevi and sit down. The table shows what is really eaten: bread, fish, vegetables. The hungry hold an empty bowl. After a death, one place stays empty for a night.
- **Decision/story:** Where to put the table, and who eats first when food is short (order is fixed today: children, guards, the rest: `sim/world.js:2022`).
- **Builds on:** `dine()`, table variety, Köy Odası seating (`sim/hall.js`).
- **Depends on:** animation. **Size:** M.
- **Risk:** dusk lasts 25 seconds and people must be home by night. Seat only those nearby; others eat at home.
- **Smallest version:** picture only. `dine()` keeps deciding; up to 16 nearby villagers sit at a table drawn from its result.

### 4. İmece günü (Everyone turns out)
- **See/do:** Once a season the village proposes two shared works drawn from its real troubles: a canal after drought, rails after long hauling, a wall where the line broke. The player picks one; for half a day everybody comes, sings and builds.
- **Decision/story:** Which work, and which half day of harvest to give up. It fills the mid-game lull with something the village wanted.
- **Builds on:** average haul distance (`haul`, `sim/world.js:1463`), passage hints (`TRAIL.detour`), drought event, great nights as the seasonal beat (`sim/boons.js`).
- **Depends on:** villager initiative (this is its large form). **Size:** M.
- **Risk:** becomes a chore. Never more than one a season; refusing costs nothing.
- **Smallest version:** one work type, "road along the most-walked trail", using the existing tread map.

### 5. Yoldan gelenler (Arrivals by road)
- **See/do:** Migrants walk in from the map edge or a neighbour's road with bundles and children. The founding seven do the same in the opening seconds, carrying the ember that lights the fire.
- **Decision/story:** Late arrivals may be caught by dusk. Send a guard, light the road, or hope.
- **Builds on:** tribe families, caravans and tourists already walk. **Size:** S.
- **Risk:** deaths the player could not prevent. On Easy and in the first days they always arrive safely.
- **Smallest version:** morning migrants start at the edge of the safe area and walk to the fire. No danger.

### 6. Düğün ve cenaze (Weddings and funerals)
- **See/do:** The dead are carried to the graveyard with family behind. Weddings gather people under the elder tree or by the fire.
- **Decision/story:** After a hard night: the whole village attends (work stops, grief shortens) or family only.
- **Builds on:** kin and grief (`sim/world.js:1155`), elder tree wedding, graveyard. RimWorld treats funerals as a ritual whose outcome improves when the body is buried ([RimWorld Wiki](https://rimworldwiki.com/wiki/Ideoligion), seen in search results only).
- **Size:** M. **Risk:** repetitive in a big city; past 40 people only masters, guards and founders get the full one.
- **Smallest version:** four mourners walk from the place of death to the graveyard.

### 7. Köyün yüzü (Read the village without a panel)
- **See/do:** A house without fuel has no smoke; woodpiles shrink through winter; shutters close on the sick; black cloth hangs in mourning; laundry shows contentment.
- **Decision/story:** The player spots the cold house and fixes it before opening a panel.
- **Builds on:** house smoke already appears in winter and at night but ignores whether wood ran out (`render.js:365`; `cold`, `sim/world.js:1894`).
- **Size:** S. **Risk:** clutter. At most one sign per house, worst first.
- **Smallest version:** no smoke when the village ran out of fuel; closed shutters on homes of the sick.

### 8. Eşyanın hatırası (Things remember)
- **See/do:** Walls show patches, towers carry notches for kills, a master's hammer passes to a child or lies on the grave. Clicking says who made it and what it saw.
- **Decision/story:** Do you demolish the wall Ayşe's grandfather built?
- **Builds on:** tower kills (`b.kills`), chronicle, books left by masters, inventor names (`tech.by`). Dwarf Fortress gives artefacts unique names and value ([DF Wiki](https://dwarffortresswiki.org/index.php/DF2014:Mood), search results only).
- **Depends on:** tools. **Size:** S-M. **Risk:** save size; store only for masters' tools and buildings with a story.
- **Smallest version:** notches on towers, plus one inherited master tool.

### 9. Mal elde taşınır (Goods leave the workshop on someone's back)
- **See/do:** Planks, iron and tools are carried from workshop to depot. Later, builders fetch material to the site.
- **Decision/story:** Workshop placement starts to matter as much as forest depots do.
- **Builds on:** villager carrying, wonder hauling (`sim/wonders.js:44`), the hauling map layer.
- **Size:** S for workshop output, L for building sites.
- **Risk:** slows production; needs before/after runs with the same bot.
- **Smallest version:** workshop output only.

## 4. The arc of one playthrough

| Moment | Today | Proposal |
|---|---|---|
| First 10 minutes | 54 building types need no age or tech, so the bar opens nearly full. The 13-step guide is good | Arrivals with the ember (5). Show about 10 cards; the rest appear when the need does |
| First night | One direction, few crawlers, everyone hides | Someone volunteers for the first watch by name; the first kill enters the chronicle; at dawn people come out and look |
| Days 4-10 | Survival settles | Evening table (3), first tools, first descent through the abandoned mine |
| Mid-game lull | Many +% unlocks and boxes | İmece (4) as the seasonal beat; fewer, better questions |
| Victory | A card: continue or migrate | The village celebrates on the map first, then the choice |
| Late city | Numbers without an opponent | Service crews (2) and the deep dark (1) |

Reference: Against the Storm disrupts stability with seasons and events, then ends a run before it turns tedious ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-against-the-storm-managed-to-mix-city-building-and-roguelite-play)). We keep one village, so our answer has to be a new front, not a reset.

## 5. Cut, merge, simplify

Building ids stay in the code so old saves load. Only what the player is offered changes.

1. **One card per role, newest generation shown, older ones upgraded in place.** About 20 fewer cards: five flowers into one; wall/rampart; bridge/deck; road/avenue; lantern/street lamp/floodlight; light tower/sun lamp; house/apartment/skyscraper; depot/cold store; infirmary/hospital; theatre/cinema; cannon/howitzer; steam engine/boiler/power plant; mine/open pit/shaft. Footprints differ in several, so "in place" needs a rule.
2. **Laws, budget and funds into one budget.** 10 laws, 6 services and 5 funds cover the same themes: health and cleaning (`clean` appears in both), defence (`reserve`, `order`, `arms`), learning (`study`, `learn`, `scholar`), transport (`freight`, `roads`), joy (`fete`, `culture`). `sim/citydata.js:28-58`.
3. **Percentage techs.** Each one becomes an object someone makes, a practice someone teaches, or is folded into a neighbour. Start with the war branch, where arrows, gears, steel, rifling, autoload and deepwar all raise tower output.
4. **Disease** down to four causes the player can see: dirty water, crowding, cold, poor food.
5. **Copy-paste level features.** "+1 friendship each morning" is on four buildings, "clears some fog" on four, night work on ten, random by-products on 21. Keep one owner for each.
6. **One voice for the village.** Orders, events, town events and villager ideas share one place, with a named person and a real reason, and a daily limit. The Lord's plans and pacts stay separate because they are the enemy's voice.
7. **Treaties use the walking caravans** and drop the dawn swap.

## 6. Rejected

| Idea | Why |
|---|---|
| Thirst, sleep, hygiene bars | Already refused in `docs/fikirler.md`; walking, not decisions |
| Every villager physically eats every meal | Dusk is too short and 100+ paths at once is costly |
| All building material hauled from day one | Slows the opening, the most fragile part |
| Resetting the village each season | Destroys the families the game is about |
| More enemy types or towers | Ten types exist; the lack is meaning, not variety |
| Removing magic, god powers or breeding | Not checked how much the user plays them; ask first |
| Living underground city | Doubles the game; the mine should stay a place you visit |

## 7. Questions for the other designers

- **Mine:** Can the abandoned mine ruin be the first entrance? Do tunnel, metro and burrowers share your layer? Is there a stratum where the deep dark can live, and a way to seal it?
- **Villager initiative:** Can your large proposals become the İmece day? Can random orders be retired in favour of requests with a real cause?
- **Interiors:** Who is truly inside, by day and by night? Can school and university hold the actual pupils? Could service crews start from their building?
- **Tools:** Do you absorb the bazaar's "El aleti"? Which of the 91 techs that open nothing become a made object? Can a master's tool be inherited?
- **Animation:** Which shared poses cover sitting and eating, carrying in pairs, bucket throwing and mourning? What is the budget at 100+ villagers?
- **Bottom bar:** Does "one card per role" fit your order? Can cards appear by need instead of all at once?
- **Inventions UI:** Can each tech show where it is in use now, and by whom? How would you show merged percentage techs?

## 8. Limits of this note
- Bot timings are quoted from `docs/gelistirme.md`, not re-measured. No frame cost was measured for any idea.
- Several web searches gave little on comparable games; only the Game Developer article was opened and read.
