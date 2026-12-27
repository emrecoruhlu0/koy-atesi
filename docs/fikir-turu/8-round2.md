# 8 · Wildcard, round 2

Paths are under the game's `public/src/`. All seven other notes were read in full. Code claims below were checked by reading; nothing was run or measured.

## 1. Attack on note 3 (interiors)

| # | Problem | Evidence | Instead |
|---|---|---|---|
| 1 | **Sleepers around the fire would look immortal.** They stay `inside`, so nothing can hit them, but creatures do attack the Köy Ateşi | targets include `center`: `sim/world.js:1679` | With enemies near the fire, they pull in under the lean-to and only that is drawn |
| 2 | **Daytime visitors and real lessons are thrown out at once.** By day, anyone `inside` is moved out on the next step unless they are resting, frightened or travelling | `sim/world.js:1436` | One shared rule, "inside by day, with a reason". Test it on school first: children do no work. Until then visitors stand *at* the bath or market, seen from the street |
| 3 | **Visitors who go in empty the streets,** the note's own reason for not hiding workers | note 3, section C | Same fix |
| 4 | **The chalk line half exists.** Workshops have a "Yedek %" button | `main.js:1508-1510`; `sim/world.js:208` | It replaces that button, or it is dropped |
| 5 | **It answers "flesh out more buildings" with fewer enterable ones.** Only 8 windows clearly survive | note 3, section E | Remove only tower and machine rooms, and ask first |
| 6 | **"Pick this week's teacher"** is a repeated question about one person | idea 9 | Masters take turns by themselves |

Strongest part: "the light does not lie". It is small, needs nothing else, and improves every evening.

**Outcome:** interiors accepted the attacks. The chalk line survives only as a later replacement for "Yedek %" (one village line per good). The daytime rule is tested on school first. Teacher choice and furniture are struck, roofs off is a one-house trial, the family home stays. Only towers and machines lose their room, and the user is asked first. Their correction to me: they measured that rooms are empty, not that nobody opens them.

## 2. Attack on note 5 (animation)

| # | Problem | Evidence | Instead |
|---|---|---|---|
| 1 | **A fixed 0.9 stroke does not fit the loads.** Stone takes 4.8 = 5.33 strokes; the counter restarts each load, so loads end mid-swing. With Keskin Aletler, wood is 2.77 = 3.1 strokes, not 4 | `sim/data.js:121-122`; `sim/world.js:311, 1541-1543` | Whole number of strokes per load; stroke length follows |
| 2 | **Real strokes are faster than the storyboards.** Rank 4 at morale 100 works about 1.8 times faster, before other bonuses: 0.5 s a stroke at 1x, 0.13 s at 4x (arithmetic) | `sim/world.js:1492`; `sim/data.js:665` | Limit visible strokes per real second and skip whole beats |
| 3 | **Ploughing contradicts itself:** "one load = one furrow" against "about 3 loads per row step" | note 5, C1 and idea 3 | Pick one. The furrow should follow the season's progress, not each load |
| 4 | **The farmer keeps leaving.** Grain is carried off after 1-3 loads, so near a depot the ox stands alone after each furrow | `sim/data.js:113`; `sim/world.js:1241, 1562` | The ox waits and grazes; or the second farmer keeps ploughing |
| 5 | **A forest tile is not one tree.** It draws one or two, and changes at 12 wood left | `render.js:151-156` | Small tree falls at that point, big one at the end |
| 6 | **Fourteen storyboards is a second project** | - | Four first: tree, plough, carrying, hammer by stage. Measure frames, then decide |

Strongest part: the work clock, and marks that stay on the ground.

**Outcome:** the animation designer accepted all six points and reports the fixes in `5-round2.md`: whole strokes per load, about 2 visible strokes a second at most, one load = one furrow with 48 loads for a full turn of the field, a grazing ox, two falls where two trees are drawn, and the same four scenes first. They also agree the fire ring and evening table are one scene, only for people who really shelter at the fire.

## 3. Conflicts

**B. One village voice: settled with initiative.**
- One trouble record (dert), written by real events. Random wishes retire; their rewards must move to solved troubles first.
- At most one new thing per dawn, two open, no popup, refusal is free.
- The player answers at the outline on the map. The Hedef row stays as the only list and opens the one comparing card. There is no problem desk page: inventions UI withdrew it.
- **İmece shrinks to the largest unsolved trouble**, at least 3 days old, at most once a season, yes or no. Only idle people and those who share the trouble come.
- The Lord, traders and neighbours keep their own boxes: they are other people's voices.
- Advice is signed by a villager only if it is really their trouble.

**D. One person, one place: settled; interiors owns it.**

| Scene | Who | Status |
|---|---|---|
| Fire ring: eat at dusk, lie down at night. Nobody walks there | Only people who are really sheltering in the fire | Agreed. With enemies near, they pull in under the lean-to |
| Hall | Those invited; they do not also sit at the fire | Agreed |
| Visitors | Idle adults, no effect at first | Agreed, interiors' part. They stand at the building until a daytime rule exists |
| Fire and thief | Helpers who already run to fires, now with buckets; guards on duty catch the thief | Agreed: no standing crews, nothing that costs workers before Belediye |
| Trash cart, nurse, caravans | - | Later |
| Empty seat at the fire | - | Struck |

**E. Cards: settled with the bar designer.**
- Only the five flowers become one card. Wall with rampart and road with avenue are the first candidates if their tab ever fills up.
- Day one: El altı shows 12 fixed cards, all buildable. The guide's next card gets a warm rim.
- Clicking a locked card opens a small path card (reason, steps, cost); its button queues. The first click never queues.
- Ask-by-need search is struck, to return only if the user still gets lost.

**F. Memory objects: settled with tools.**
- **Keep three:** the inherited master tool (yadigâr), the author's name on a work, kill notches on towers.
- Yadigâr: none before a smith is a master, then at most one per smith per season.
- **No question at death.** It goes to the child, else the best worker of that trade, else the grave. The funeral shows it changing hands; the player can move it later.
- **Struck:** empty seat, ribbons and drawings, choosing a keepsake, wall patches as history, stories on ordinary tools.
- Not explicitly confirmed by interiors: yadigâr as the only keepsake on the wall at home.

## 4. New ideas that need two topics

**1. Yarım kalan iş (Unfinished work)** = trouble + inherited tool + burial
- **See/do:** Boran wanted a bridge and died before it was built. His daughter takes his tool *and* his trouble. The outline stays on the map, now with her face. When it is built, it carries both names.
- **Decision/story:** A postponed proposal gains weight without any penalty. "Boran wanted it, Elif built it."
- **Builds on:** family links and burial (`sim/world.js:1155`); note 2's outline and author name; note 4's inheritance.
- **Size:** S once those three exist. **Risk:** feels like blackmail. No morale loss, and one refusal ends it.
- **Smallest version:** an open proposal passes to an adult child or partner instead of vanishing.

**2. Kökler (one darkness below, not two)** = my "deep dark" + the mine's roots. **Agreed; the mine designer owns it.**
- During the main game, roots of living cores show on the deepest mine floor. Cutting one weakens its core for a few nights.
- After victory, rifts come from *uncut* roots. Digging is the cure, not the cause; my first version punished digging.
- A village that never dug keeps today's random surface rifts.
- **Size:** L. The abandoned mine ("Eski ocak") is the first descent, with its own small floor.

## 5. What NOT to build

Struck to keep the game understandable, from all eight notes. "Later" means not in the first round.

| Strike | From | Why |
|---|---|---|
| Air as a second mine system | 1 | Water already gives the puzzle; two invisible flows are too many |
| Main gallery between mines | 1 | A third transport network beside rails and metro |
| Drawing pillars (later) | 1 | Try whether watching the mine is fun before adding tools |
| Mayor's pledge from troubles | 2 | A second political layer for the same trouble |
| Swapping homes by themselves | 2 | Easy to miss, and breaks "whose house is this" |
| Roofs off, beyond a one-house trial | 3 | Largest art cost, and it shows emptiness if the rest is not done |
| Furniture for level choices | 3 | Decoration for a choice that already works |
| Tower refits one by one | 4 | Slows a reward and adds waiting before a night |
| Village tool pattern | 4 | A percentage with a picture |
| Weapon styles per barracks (later) | 4 | Changes night balance before gear itself is proven |
| Ox costing milk | 5 | A hidden trade-off few will connect. Ox as picture only |
| Synchronised crews, boots on fishing lines, whistling | 5 | Charming, last |
| Ask-by-need search | 6 | Ordered tabs and a shelf may already solve it |
| Both dots and faces on cards | 6 | Pick one mark |
| Separate notebook of people | 7 | Its content fits on the device card, as note 7 also says |
| "Work one more day" in the trial | 7 | Two choices are enough: try, or change a part |
| My cleaner and nurse crews | 8 | Labour cost for little to see |
| My wedding ceremony | 8 | Funeral first; it carries the story |
| My building-site hauling | 8 | Slows the opening |

**Rule I propose for the first round:** at most one new recurring question, one new building (Demirci) and one new screen (the mine). Everything else must improve something already on the map.

## 6. What I dropped, and what convinced me
- **One card per role:** different footprints and jobs (note 6).
- **Cards that appear in the middle of a row:** they move the number keys (note 6).
- **Evening table for 16 neighbours:** the same scene as the fire ring, and dusk is only 25 s (note 3).
- **İmece as its own system with two choices:** it is a large trouble (note 2).
- **Service crews for every building:** staffing empty types would take dozens of people from a 60-person village (note 3).
- **Rifts at the deepest shaft:** it would teach players never to dig (mine).
- **A question at each death:** tools turned my own "too many mouths" argument against me (note 4).

**Disputed:** the mine designer argues that "goods leave the workshop on someone's back" is bigger than my size S. Their reasoning (`1-round2.md`) was not available when I finished, so treat S as unproven.

## 7. Still open for the user
1. Remove "İçeri gir" from towers and machines, or give them something to see?
2. After victory, should uncut roots bring the darkness back, or should a won village stay safe?
3. Is a farm that gives grain all year fine if ploughing is only a picture?
