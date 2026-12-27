# Topic 4, round 2: tools and equipment

Paths are under `public/src/`. "Measured" = 8 bot games (`test/bot.js`, seeds 1-8, normal, valley, 64x64, days 1-6), run read-only with a script outside the game folder: `gecici/alet-olcum/ilk5.mjs`. A bot is not a player, and this is one map type. "Guess" = a starting value nobody has tested.

## 1. What changed in my own note

| Round 1 | Now | What changed my mind |
|---|---|---|
| First set is free with the tech | **No free set.** The tech has paid the material, but a person makes each tool | Animation's attack. A free set is "unlock and forget" again, which is what the owner objected to |
| 400 s of life | **About 200 s (guess)** | Animation: at 400 s most short games would see one refill. Measured: wood and stone take 370-450 villager-seconds a day on days 3-6, so 200 s means about 2 new tools a day (arithmetic) |
| Iron pick required for the middle layer | **Not required** | Mine's late lock, section 4 |
| Tool appears in the hand anywhere | **Swapped at a depot**, when a load is dropped anyway | Mine: otherwise it is an effect with nobody behind it |
| Plough only after the tech | **Light wooden plough on every farm**, heavy plough after the tech | Animation: a tier 3 tech is too late for most short games |
| Hoe on the rack | **Dropped** | It has no bonus today; a farm's made object is the plough |
| Up to ~20 named tools | **At most 1 per master smith per season** | Wildcard: 20 is a list, not a story |
| Demirci as an early building | **Demirci at Zanaat Çağı**, next to Dökümhane (`sim/data.js:274`) | It has no iron to work before that |

Kept: counts per family and grade instead of an item per person; rough tools are free and equal today's untooled speed, so a shortage can never go below today's base; no wear bars.

## 2. The first five days

Measured anchors: population 7 / 8 / 10 / 12 / 16 on days 1-5 (average of daily peaks). Bilge Evi stands early on day 3. Keskin Aletler finishes on day 3 in all 8 games: around second 55 in six, around second 170 in two. The day phase is 230 s. Average idle time in the day phase is only 7-12 villager-seconds a day on days 1-4 and 63 on day 5. So early tool making always takes someone away from other work.

| Day | What happens | What the player notices |
|---|---|---|
| 1 | Everyone works with rough tools: a tied stone, a crooked handle. Farms get the light wooden plough | Tools are visibly crude. The rack beside Köy Ateşi is there and **empty**. Nothing asks for attention |
| 2 | No change. Clicking a woodcutter may show "Kaba baltayla kesiyor" | A reason to want Keskin Aletler, on the villager and not in a popup |
| 3 | The tech finishes. **The best woodcutter puts down their load, sits at the bench and makes the first sharpened axe**, about 12 s of work (guess), from the wood and stone the tech has already taken (30 + 40, `sim/data.js:526`). They keep it, then make the rest | One message, once: "İlk balta: Ayla yaptı." The rack fills one by one: Balta 1/5, 2/5. That person is not cutting wood meanwhile |
| 4 | In most games the set (about 9 axes and picks) is ready on the evening of day 3; in the late ones, today. From now a new tool costs 2 wood + 2 stone (guess) | Two woodcutters side by side with different axes, one of them faster |
| 5 | First tools wear out. Someone is at the bench for part of most days | The rack is not full. First choice: axes or picks first |

Cost check (arithmetic): 9 tools x 12 s = 108 villager-seconds, against about 450 s of wood and stone work that day. A 30% faster tool earns that back in about a day. **The village still gets its +30% later than today**, by half a day to a day, so it needs an old/new run with the same bot.

Correction of my own idea: I first wanted the set made at dusk as free labour. It is not free: villagers work into dusk and leave only when they must walk home (`clocksOff`, `sim/world.js:1415`). Whittling at the fire may be a picture, not the production.

## 3. Attack on the two notes

### Note 1 (mine)
- **Weakest part: ideas 6-9.** Four dangers and systems arrive on one screen that hides the surface, where the enemy attacks. The player will leave the mine to run itself or miss an attack. Instead: one danger in the first version (props), and a visible sign on the surface shaft for everything urgent below.
- **Hidden cost: three upkeeps on one building** (prop planks, pick wear, ambar supplies). Settled: one line, "ocak takımı", which replaces today's daily plank charge.
- **"Follow the vein" may be no choice.** By the note's own numbers ore fills about 150 of 384 cells per stratum, so almost any direction hits it. Fewer, longer veins.
- **Output will drift.** Walking and barren rock cost time that today's formula does not charge. It needs a same-bot run, and `test/bot.js` builds no mine.
- **Wrong references.** `sim/mining.js` has 106 lines; the note cited up to 171. The claims I looked up were right; mine is correcting the numbers.

### Note 6 (bar)
- **Weakest idea: El altı (shelf).** Every shelf card also sits in its own tab, so one building has two places and two number keys. The bar was called messy; duplicates are a new kind of mess. Do "tabs by need" first and see whether the shelf is still missed.
- **It contradicts itself.** The bar "never fills or reorders itself", yet old saves get their seven most-built types on the shelf automatically.
- **Its first-day shelf misses its own data.** Hendek (day 1) and Kızgın Kazan (day 2) are early in its bot table but not on the shelf.
- **Demirci is not a day-one card.** It opens with Zanaat Çağı. The rack is part of Köy Ateşi: no card, no twelfth place in Atölye.
- **Alt+number is new behaviour.** Today the key handler ignores every Alt press. Prefer clicks to more hidden keys.
- **Right and worth doing now:** two different buildings are both called "Güneş Kulesi" (`sim/data.js:282`, `sim/moderndata.js:44`).

## 4. Conflicts

**A, mine decides. Settled.** Any pick digs any stratum. Iron picks earn the richness bonus and get through visible hard-rock bands, where a rough pick is about 4x slower. No steel requirement. Old saves with a shaft get picks on load. Handcart and tub share the wheel, load and push pose but are two objects: cart on the rack, tub with the rail.
*Losing argument (mine):* a closed layer with "demir kazma gerekli" is a clearer goal than a bonus. It lost because a village that runs out of iron could find the ore for new picks behind the closed layer.

**C, animation decides. I accept all four points.** (1) Every farm has a light wooden plough, no bonus. (2) The heavy plough is made, one per farm, and today's +25% (`sim/world.js:311`) applies only where it stands; old saves that know the tech start with it. (3) Who pulls is a picture only. (4) Yield unchanged, crop rows rotate. Three tool heads, no wear state in the hand.
*Losing argument (mine):* "no ox, two people pull slowly" as a rule. It would weaken old farms without cows.

**F, my decision.** Three memory objects in the whole game:
1. **Yadigâr:** a master smith's named tool, at most one per smith per season. It is also the only keepsake on a wall at home.
2. **The author's name on a work:** "Ayla'nın Geçidi".
3. **Tower notches** from `b.kills`: a glance, no text.

Struck: empty seat as its own feature, ribbons, drawings, choosing which keepsake stays, wall patches as history, memory lines on ordinary tools. Guard gear hangs on Kışla pegs and returns to the rack. On death **no question box**: child, else the best worker of that trade, else the grave; the player may move it later.
Test used (wildcard's): does it make the player do or retell something?
*Losing arguments:* wildcard wanted one question at death, because a choice makes the heirloom the player's own. It lost to wildcard's own point that too many mouths ask already. Interiors wanted one keepsake per home so that every home differs; most homes will now have an empty peg. Both wildcard and interiors agree to the three. Interiors adds that walls draw only their current damage, and that the archer tower picture already has a painted guard nobody is assigned to (their finding, `art.js:220`, not checked by me).

## 5. New ideas where topics meet

### Derdi alet olan köylü (tools + initiative + inventions UI) - my best
| Field | |
|---|---|
| Sees and does | A villager's burr can be a tool: "Derdi: kazması yok, taşı kaba kazmayla kırıyor. Bugün 41 sn." **The bench makes next whatever costs the village the most lost time.** The tech card says the same: "Keskin Aletler: biliniyor, 5/9 kullanımda" |
| Decision | Leave the order to the village's complaints, or put one family first (axes for the wall, picks for the mine) |
| Exists today | Work reasons in the villager panel (`reason`, `sim/world.js:1951`) |
| Depends on | Rack, burrs (note 2), second bar (note 7) |
| Size | S once those exist |
| Risk | Tool burrs drown out road burrs: never a proposal on the map, only the bench order |
| Smallest version | The sentence in the panel plus automatic bench order, no player control |

It removes the production queue I would otherwise need, and answers initiative's question: yes, a missing tool is a burr.

### Sert damar siparişi (tools + mine)
When the foreman meets a hard-rock band, the bench or Demirci receives the need: "Ustabaşı iki demir kazma istiyor." The player sees the pick made above and used below. Choice: make them, or dig round. Size S after both. Risk: one more request; it is a line in the mine panel, never a box.

### Az vuruş (animation's idea, checked by me)
A better tool needs **fewer strokes**, not a faster arm: a tree falls in 3 blows instead of 4, a stone in 4 instead of 5. The arithmetic holds at 0.9 s a stroke: wood 3.6 s gives 4 and 2.8 s gives 3; stone 4.8 s gives 5 and 3.7 s gives 4 (`sim/data.js:121-122`, 30% bonus). Today's speeds do not change. The player can count the difference. Limit: iron must stay "lasts longer", because one more step of speed would not show as a whole stroke for wood.

## 6. Answers to others
- **Initiative:** the village owns tools, not the person. Makeshift work uses no tool.
- **Inventions UI:** three states: known, made, in use. One bar only, for Keskin Aletler, in the first version.
- **Wildcard:** the bazaar's "El aleti" (+6%) stays a personal purchase but is renamed "Bileği taşı", so there are not two tool systems with one name.
- **Bar:** a small pick on a card when work there lacks tools is fine; it counts toward its limit of two dots.

## 7. Dropped or shrunk
Free first set; required iron; hoe family; wear pictures; two-person plough rule; 20 named tools; dusk as free labour. Göçebe ustanın torbası moves to "later".

## 8. Open for the owner
1. May the +30% come half a day to a day later than today, in exchange for seeing the tools made?
2. Should an ox ever give more food, or stay a picture?
3. Is an heirloom passing on by itself right, or does the owner want to choose each time?

## 9. Not checked
Any of the new numbers in play; larger maps, other map types and difficulties; drawing cost; games by a person. Animation says whittling at the fire is cheap only after the shared fire scene exists, so the first version makes tools at the bench by day.
