# 5. Animation, round 2

Paths under `public/src/`. "Measured" = headless run of the real simulation with test/bot.js (normal, valley, 64 tiles, seeds 1-8, at most day 14). Script: `scratchpad/anim-olcum/farm.mjs`. It writes nothing to the game folder. A bot, not a player. Nothing was seen on screen.

## 1. Errors in my own first note, now corrected

| First note said | Correct | Found by |
|---|---|---|
| Stroke is always 0.9 of work | Loads are not multiples of 0.9 (stone 4.8 = 5.33) and `j.t` restarts each load (world.js:1542-1543), so loads would end mid-stroke. **Strokes = round(workTime / 0.9), stroke length = workTime / strokes.** The chip and sound event must use the same number: a small change in the simulation's event timing, no effect on balance | wildcard |
| At 4x, show every second beat | Not enough. Morale, skill and vigor also speed work (world.js:1492). **Show at most about 2 strokes per real second; skip whole beats, never cut one** | wildcard |
| 15-25 farm loads per farmer per day | Measured: the first farm gives 50-54 loads on day 1, later main farms mostly 40-120, second farms often 1-30 | measurement |
| Ploughing on spring day 1, plough after the `plough` tech | The tech was learned in **none** of the finished runs, one of which had 51 techs. The user's own example would almost never have appeared | measurement |
| "One load = one furrow" and "3 loads per row" | Contradiction. Fixed in section 2 | wildcard |
| Forest tile = one tree | It draws one or two, and changes at 12 wood left (render.js:151-156). Two falls: the small one at that point, the big one at the end. Tiles showing one tree: it is notched at 12 and falls at the end | wildcard |

## 2. Conflict C settled: the plough (with tools, both agree)

1. **Karasaban:** every farm includes a light wooden plough in its existing 25 wood. No bonus. Ploughing is visible from the first farm on day 1.
2. **Ağır Saban:** a made object, one per farm, standing at the field edge. The existing +25% (world.js:311) applies only where one stands. Farms in old saves that know the tech start with one. The delay until it is made is the only balance change; one same-bot run needed.
3. **Who pulls:** picture only. Ox if a cow pen is near, else the second farmer, else the farmer alone. Between loads the ox waits at the row end and grazes.
4. **Food:** unchanged. My "early strip" is replaced by **rotating rows**: each of the 6 rows is at its own stage (bare, ploughed, sown, green, ripe, stubble).
   - One load = one furrow or half a row of other work, then an armful from the ripe row.
   - Two loads finish a step; 6 rows x 4 steps x 2 = 48 loads for a full turn, about a day on a busy farm (measured range above).
   - Ploughing is about a quarter of field work all year, more in spring; more reaping in autumn; winter shows snow, manure and fence repair.
   - A farm nobody works stays where it stopped and grows weeds.
   - Needs one optional number per farm.

**Losing arguments, recorded.** Tools: "two people pull, slowly" as a rule, dropped because a farm has 2 slots and old villages without cows would lose strength. Mine: season-led ploughing, dropped because a 7-12 day game sees one spring. Real yearly harvest: still the user's choice, still a food rebalance.

## 3. Merged action table

**Postures (body):** walk (4 existing frames), upright, back-lean, forward-lean, stoop, kneel, brace, sit, lie. **Clock** always comes from the simulation, so pause stops everything. Walk frames use game time instead of wall time.

### Shared rows
| Row | Postures | Clock | Used by |
|---|---|---|---|
| **R1 Heavy strike** | back-lean → forward-lean | load `j.t`, rounded strokes | axe, pick on rock, pick in the mine, spade, sledge |
| **R2 Light strike** | upright, small nod | same | hammer, chisel, smith's taps, whittling and sharpening (with sit) |
| **R3 Drag loop** | brace, walk frames | share of load, or distance | plough, saw, hand cart, mine tub, net |
| **R4 Sweep loop** | upright ↔ forward-lean | share of load | sowing, scythe, stirring, trowel, broom |
| **R5 Low work** | stoop or kneel | share of load | weeding, binding, lifting ore, planting, chalk on the ground, laying a plank or sleeper |
| **R6 Wait and catch** | sit or upright | share of load, event near the end | fishing, listening at the rock, lookout |
| **R7 Carry** | walk + shoulder / belly / back | movement | all loads, bucket |
| **R8 Tend** | forward-lean, small arm move | `v.toil`, which every normal job advances (world.js:1491) | healer, sage, priest, gardener, weaver, baker |
| **R9 Fight** | brace → forward-lean | `v.swing` (world.js:1014); bow uses hunt `j.t` / 1.3 | guard, scout, hunter |
| **R10 Social** | upright, sit | game time | talk, eat, mourn, scratch the head, watch |

### By place
| Place | Action | Row | Tool | Mark left | Sound |
|---|---|---|---|---|---|
| Surface | Fell | R1 | axe, 3 heads | notch, stump | `chop` |
| Surface | Quarry | R1 | pick, 3 heads | smaller rock | `pick` |
| Surface | Plough | R3 | karasaban / ağır saban | furrow | new, low scrape |
| Surface | Sow, reap | R4 | bag, scythe | sown row, stubble | new, soft; swish |
| Surface | Weed, bind | R5 | hoe, none | clean row, sheaf | none |
| Surface | Fish | R6 | rod, net | none | `fish` |
| Site | Dig / frame / wall / roof | R1 / R2 / R4 / R2 | spade, hammer, trowel, hammer | stages in site.js | `hammer` |
| Site | Fight a fire | R7 + R4 | bucket | wet, dark patch | `splash`, quieter |
| Paths | Haul, cart | R7, R3 | load, cart | trail (exists) | none; wheel creak near only |
| Porch | Smith | R2 | hammer, tongs | piece on the rack | `hammer`, deeper |
| Porch | Saw | R3 short | saw | shavings, plank pile | `sawmill` |
| Porch | Bake, cook, weave | R4 / R8 | peel, ladle, shuttle | goods on the rack | exists per shop |
| Mine floor | Dig rock or ore | R1 | pick, 3 heads | the cell opens | `pick`, with echo |
| Mine floor | Lift ore | R5 | basket | spoil heap | none |
| Mine floor | Push a tub | R3 | tub = hand cart | full crates at the store | wheel |
| Mine floor | Prop, lay rail | R2, R5 | hammer, plank | prop, rail | `hammer` |
| Mine strip | Climb | own 2 frames, seen from behind | ladder | none | none |
| Fire scene | Eat, whittle, sleep | R10, R2, lie | bowl, knife | made tool on the rack | low |

Total: 10 rows, one exception (ladder). A new job should be a line here, not new art.

**Top-down mine floor breaks one thing:** figures only face left or right, but a face can be above or below them. The same fault exists on the surface with trees. Answer: stand the worker left or right of the target when there is room; in a one-tile vertical gallery use two extra arm sprites for R1 only, "strike up" (behind the body) and "strike down" (in front).

**First four scenes**, if only four are built: tree, plough, carrying, building by stage. I accept wildcard's list. Quarry and mine digging come almost free with the tree, since they share R1.

## 4. Conflict D: where a person is (my answer; interiors decides)

1. The map shows everyone who is not `inside`. A room window may show a worker only as a **close-up of the porch**: same clock, same moment.
2. **Porch:** 28x12 px is too low for a whole figure (visible person about 19 px). Works with the worker behind a bench, showing head, chest and arms: about 28x16 opening, one worker, two at most. `rider` already crops this way (render.js:631). Kneeling and long pushes happen in front of the building.
3. **One fire scene, three states:** sit and eat at dusk, lie at night, stand behind the stones when raiders are near. Cast: only people whose `inside` really is the fire, or who have a job at it.
4. Visitors (R10) and service crews (R3, R4, R7) need no new rows.

## 5. Attacks

**Interiors (3)**
- **Weakest: Çatıyı kaldır.** The "14 px figures" do not exist; adults are about 19 px, so a 32x32 floor holds two or three. High art cost for a view the porch, windows and fire already give. Trial of one house at most.
- **Ateş başı can lie too.** Sleepers in the open cannot be hurt by the rules. Without the "stand behind the stones" state, crawlers run past sleeping children.
- **Işık yalan söylemez** is the best small idea in the set. Note that dusk is 25 s, about 6 s at 4x: the message must sit in the exceptions, one dark window among lit ones.

**Tools (4)**
- **Free first set + 5 and 15 days of life** meant one refill in a short game: "unlock and forget" again. Accepted: no free set, about 200 worked seconds of life as a starting guess.
- **Rack counts hoes, but a hoe has no bonus today.** Accepted: no iron hoe in version 1.
- **Hand grade multiplies villager sprites:** only if figures stay in one piece. With the split figure only the arm sheet grows.
- **Still a risk:** 3 heads in the hand are 2-4 px. At zoom 1 only the shape can tell them apart.

## 6. New idea from two topics

**Üç vuruşta (three strokes instead of four)** | tools + animation | A better tool does not make the arm faster, it needs fewer blows. Skill and morale make the arm faster. | The player reads two different causes by eye and ear: "she is strong" or "she has a good axe". | Falls out of the rounding rule: wood 3.6 / 0.9 = 4 strokes, with the 30% bonus 2.77 = 3; stone 5 becomes 4 | Depends on work clock, Alet Rafı | **S** | Risk: speeds between steps round to the same count, so small bonuses stay invisible; that is fine | First version: axe and pick, plus a duller sound for rough heads

**Second, smaller: Akşam yontusu (whittling at dusk)** | tools + interiors + animation | The first axes are made at the fire by people who sit and whittle; a finished one is hung on the rack | Cheap as a picture (sit + R2) once the fire scene exists. Expensive if built before it. The making must be a real job at the fire, so the maker is in one place | **S** after the fire scene

## 7. Dropped or shrunk
- Early strip → rotating rows.
- Season calendar for fields → only a change in the mix.
- Two wear states on tools: nothing the player can do about them.
- Gallery height, low-gallery kneeling, ladder scenes: top-down floor makes most of it unnecessary.
- 14 storyboards → 10 shared rows, 4 scenes first.
- Ox as a rule: not in version 1.
- Carrying in pairs: only as a still picture at building sites.

## 8. Still open
- **User:** all-year rotating rows, or a real yearly harvest with rebalanced food?
- **User:** should an ox ever cost something (milk, feed)?
- **Not measured:** frame rate of split figures, how rows look at 7 px height, how the porch crop looks.

## 9. What the player actually looks at (measured, same 8 runs, daytime)

Share of all villager time: walking 25%, children 15%, carrying 15%, woodcutting 8%, farm 6%, shrine 5%, stone 5%, library 5%, garden 4%, dock 4%, building 4%, each workshop 0.5% or less. Interiors measured separately and also found walking and carrying the most seen motion.

What this changes in my order:
- **Walking and carrying are 40% of what is on screen.** Load postures and body language move up to second place.
- **Children are as visible as all carriers.** Copying nearby adults is worth more than I ranked it.
- **Workshops are almost never seen working early on.** Porches are right for looks, but not first. Cities were not in my measurement.
- `plough` was learned in none of the 8 runs, `tools` on day 3 in every one.

**Revised order:** 1 work clock (S) → 2 split figure with carry postures and body language (M) → 3 tree and quarry → 4 farm rows and karasaban → 5 building by stage, buckets → 6 children copying → 7 fire scene, whittling → 8 porches → 9 mine floor, whenever the mine is built. Measure frame rate after step 2.

## 10. Conflict D: interiors' rule, accepted

- The simulation position is the truth. A figure may be shown only on the footprint, porch or edge of the building they work at. This **replaces my "up to 3 tiles away"**; a farmer inside the 3x3 fence is allowed.
- Workshop worker drawn once, on the map; the window is a close-up of the same person and clock.
- Hidden people (sleep, Köy Odası, lessons, sick beds, bath and market visitors) show as light and silhouettes.
- Fire: one scene. I ask for a third moment, "behind the stones" when raiders are near.
- First fronts: Demirci, Fırın, Bıçkıhane. The long saw needs its worker in front of the bench, not behind it.
