# 9. Sceptic: speaking for the owner

Sections 1-6 judge the state after **round 2**. Section 0 says what has changed since, after I challenged six designers.

I took no part in rounds 1-2. I read all round 2 notes, notes 1 and 3 of round 1 and parts of the others. I did not play the game and I have not spoken to the owner. What the owner enjoys is **inferred** from the seven wishes, from what is already built (metro, elections, animal genetics, part-based inventions) and from the project's idea list. Code paths are under `public/src/`.

## 0. After my challenges (round 3)

| Topic | Now | My view |
|---|---|---|
| Mine | Every Maden enterable the day it is built, no tech. One track from the face, up a sloped mouth, to a Depo. Ore becomes heavy; on paper the rail gives 1.8x hand carrying at 12 tiles and 2.6x at 30 (`1-round3.md`, arithmetic on guessed values) | Wish 1 answered. **Watch:** part of the gain comes from making hand carrying worse than today. On paper the railed mine still beats today's output, but far pits without a rail weaken. Same-bot run needed |
| Mine, correction to me | Track ends at a **Depo**, not the Dökümhane: workshops draw on common stock (`sim/world.js:1534`) | Accepted |
| Gathering | "What glows is what you get. The thread shows who takes it. The blow lands there." The worker works at the source | The best answer to the surface half. Build it before the mine floor |
| Villagers | One trusted "yolcu" builds real things from a reserved share, one at a time, refund for 3 days. Gates, bridges and back doors still ask | Accepted, the limits are right. Bridge, gate, tunnel and rail are back by design |
| Tools | Order buttons at the Demirci; guard gear in the same release as the iron pick | Accepted. **A new measurement hurts my argument:** in 8 bot games guards dealt 3% of night damage, because the bot had about 30 towers. A bot again, but a spear may change nothing you can see. Gear needs a place without towers: the mine |
| Animation | A real cow from your pen (M, not S); the falling tree shipped as one complete scene; feet that match the ground; each new workshop gets a scene on its first day | Accepted |
| Inventions | A drawn screen in `7-round3.md`: sorted by need, today/after pictures, a wall of what was learned, and a workbench where you see a device's three parts and may swap one before the trial | No longer only repair. The workbench is the fun part. I read about half of the note |
| Interiors | Jobless adults really go in by day, at most 3 per building, and leave when a job appears. Buildings open in place with the existing room art; roofs off is dropped. Promise: "whenever İçeri gir is offered, a real person is inside, or the room shows something you can decide or count" | Accepted. **Honest limits:** early on only about 1% are idle, so rooms stay mostly empty until town size. The room covers about 19 x 11 tiles at zoom 1, so it must be scaled down, and it must close or shrink on an alarm |
| Day 25 | Interiors report that people stand idle in some saved cities because trees and rocks are used up and workshops lack material; where material is left only 1-3% stand (bot cities) | The best reason so far to go down in a big city: the surface runs out, the mine does not yet |

## 1. The verdict in five lines
- The analysis is good. The offer has become timid: round 2 mostly removed things.
- The most repeated shape is "picture only, no effect, one trial, later".
- Three wishes shrank: villagers building by themselves (2), people inside buildings (3), manufacturing (4).
- One arrives too late: the mine (1).
- The lists have grown an "open for the user" section each. The owner should get about five real questions, with a recommendation for each, not thirty.

## 2. Wish by wish

| Wish | Verdict | What was asked | What is on offer | What is wrong |
|---|---|---|---|---|
| 1 Mine layer, clear gathering, rails, supplies | **Delivered, too late** | Go down, lay rails, find a store | Top-down floor, rails, store, Eski ocak on days 4-10 | A plain Maden needs no age or tech (`sim/data.js:270`), yet its floor is not the first thing you enter. Rails have no proven purpose. The surface half ("which rock gives what") is one S idea |
| 2 Villagers' own ideas | **Shrunk** | Present them **or just build them** | A chalk outline every few days; a plank and a rag built alone | The "or build them" half is nearly gone. "Serbest" was dropped in one line |
| 3 Going inside; flesh out the rest | **Half dodged** | People in the rooms | Outdoor details, light in windows, fewer enterable buildings | Outdoor details do answer the second sentence well. For the first, the complaint is solved by removing the feature |
| 4 Craftable tools and equipment | **Delivered, dulled** | Things that must be manufactured | Bench picks what to make; tools swap at a depot; no control in the first version | Nothing for the player to order. Guard equipment waits, though "equipment" was in the sentence |
| 5 Animations | **Best thought through, badly wrapped** | A detailed plough scene, and not only farming | Ten posture rows, four scenes first, plough on every farm from day 1 | Starts with an invisible layer (work clock). Movement itself is thin, as the lead also says |
| 6 Bar order | **Delivered**, then a hobby | Early needs on the left | New order, clear reasons, seven windows | The order is a small job and could come at once. The shelf, stacks, path cards and key promises are the designer's own project |
| 7 Better inventions interface | **Shrunk to repair** | Better | Honest states, path card, "Bu köyde" line | All correct, none of it visible as "better". No picture of the screen exists |

## 3. Where a bot argues against a human

| Bot measurement | Used to conclude | Why it does not carry |
|---|---|---|
| Games end on days 6-14 | Plough tech, shaft, trust and late things "almost nobody sees" | Bots rush victory on small maps. The project's own long run went 26-29 days (`docs/gelistirme.md:95`). The owner built late-game systems, so probably plays late (inference) |
| Depo caused the worst detour on 13 of 20 days | Gate, bridge, tunnel and rails leave the first round of proposals | The bot packs buildings tightly, as the author says. People leave streets, and build walls |
| Each workshop is 0.5% or less of villager time | Smithy and sawmill scenes come eighth | Time on screen is not attention. A player zooms in on what they just built |
| Idle people are about 1% early | Visitors get no effect and little space | The city sample shows 36% standing (upper bound). The city is where rooms are empty |
| Rooms empty 93% of the time by day in cities | Remove rooms | It proves the owner right. It does not say which fix is fun |
| The bot builds no mine, wall, gate or stop | "Not measured", so cautious | No evidence either way. Do not treat it as a warning |

**Where the bot is right:** food and night balance, the +30% arriving late, trouble rules that never go quiet, and path-length detours that fire everywhere. Keep it for those.

## 4. Given up too early, with a better version

| Given up | Why they dropped it | Better version |
|---|---|---|
| **Villagers building alone** | Fear of clutter and lost control | **Elif karar versin.** After you accept an idea, its card offers "bundan sonra sen karar ver". That person builds paths, back doors, lanterns, footbridges and mine rails from a share you set. Never touches your buildings. You find it in the morning; one click removes it with a refund |
| **Roofs off** | A 32x32 px floor holds 2-3 figures | **Bina yerinde açılır.** The room opens enlarged over its own spot, using the existing 300x170 room art, while the village keeps running around it. No second set of floors to draw |
| **Side view** | Worse to play on than a floor | Keep the floor for orders. Click the strip and it widens into a live cross-section to watch, best at dusk: miners climbing, enemies walking overhead. Second stage. The mine designer calls the full version a second art project and promises nothing until the floor is played; I agree with the order |
| **The ox** | "A trade-off few will connect" | The game already has animals with an id, genes and parents (`sim/breeding.js`, `flockOf`). **That cow** leaves its pen, ploughs, goes home at dusk. Click it for its lineage. No yield effect needed at first |
| **People inside by day** | One rule throws them out (`sim/world.js:1436`) | Allow it with a reason and a cap of 2-3 visitors for Hamam, Pazar, Tiyatro and Okul, in the first version |
| **Guard styles and gear** | Night balance | Gear only, no styles, and iron use kept level as note 4 already calculated. In the same release as the Demirci |
| **Trial of an invention** | One more recurring question | Keep the scene, drop the question: people gather and it works, limps or blows up |

Rightly dropped: air in mines, wear bars, furniture, home swaps, teacher choice, problem desk as front page, queue on click, a second full map, the empty seat.

## 5. Tonight or never

**Would make the owner open the game tonight**
1. "Your Maden has an inside. Go down."
2. A track laid by you, a tub pushed out of the hill and down to the Depo.
3. A morning when a villager has built a footbridge you did not ask for.
4. Your own ox ploughing your own field.
5. A guard at the wall holding the spear your smith made that day.

**Would never be noticed** (may still be worth doing, but must not be sold as an answer)
- Work clock on its own; fewer strokes with a better axe; tool swap at the depot.
- Tower notches; hay rack levels; crates on a stop.
- One trouble record; which rules may write to it; dots on cards.
- Three tool heads at 2-4 px.
- Merged flower card; seven windows instead of eight.

## 6. Missing, though the owner obviously expects it
After round 2. Points 1-3 and part of 5 were answered in round 3. For 6 there is now a lead (section 0, Day 25). I have not seen answers to 4 and 7.

1. **A mine from the first Maden,** small lodes included.
2. **An order button at the smithy.** "Craftable" means the player can say: make this.
3. **Seeing which rock holds what, before building,** and a clear refusal elsewhere. The wish was about the surface too.
4. **Danger below at night.** This is a tower defence game; a mine with only props and water is a second economy. One burrower breaking into a gallery is enough.
5. **A finished picture** of the mine floor, the inventions page and the plough. The owner chooses with the eyes; eight notes of tables will not help.
6. **A reason to go down in a 100-person city.** Not answered yet.
7. **Links between the wishes that the player can follow:** ore dug below, tub to the Depo, smelted, smith makes a spear, guard carries it at night. All pieces exist in separate notes; nobody presents the chain as the headline. I think it is the headline.

## 7. The ten I would fight for

| # | Idea | Wish | Size (their estimate or mine) | First version |
|---|---|---|---|---|
| 1 | **Every Maden has a floor you enter** | 1 | L | One floor, lamps, ore cells, store corner, foreman who stops at forks |
| 2 | **Rail from the face out to the surface** | 1, 2 | M-L, mine | Player-laid track, one tub, ore too heavy to carry far |
| 3 | **Demirci with orders, tools and guard gear together** | 4 | M-L | Iron axe, pick, spear. Automatic if you order nothing. Gear must matter somewhere towers cannot stand |
| 4 | **Villager who may build alone** | 2 | M | Accept once, then trust one person; undo with refund |
| 5 | **Plough with your own animal, rotating rows** | 5 | M | Karasaban on every farm, cow from the pen if near |
| 6 | **New bar order** | 6 | S | Order only. No shelf, no stacks. Ship first |
| 7 | **Building opens in place, with people in it** | 3 | M-L | Smithy, bakery, bath, market, house |
| 8 | **The tree falls; loads are carried on shoulder, belly, back** | 5 | S-M | One complete scene, sound included |
| 9 | **Inventions page you want to look at** | 7 | M | Drawn before/after on each card, "Bu köyde" line, device workbench |
| 10 | **The light does not lie, and one fire scene at dusk** | 3 | S-M | Lit only if somebody is home; people eating, sleeping, hiding behind the stones |

Close behind: Eski ocak as a story, the back door, roots on the deepest floor, yadigâr.

**Order for the owner's sake:** 6 and 10 first, because they are small and visible. Then 1 + 2 as the big one. Then 3, whose iron comes from it. 5 and 8 can run beside them.

## 8. Five questions worth the owner's time
1. Mine floor from above, or side view? Show one still picture of each. My recommendation: floor to play on, side view to watch.
2. May a villager you trust build without asking? Recommendation: yes, with undo.
3. May a cave-in kill? Recommendation: no.
4. Shall fields keep giving grain all year, with ploughing always visible somewhere? Recommendation: yes.
5. Rooms: open in place over the map, or keep the separate window? Recommendation: in place, five buildings first.

Everything else the designers can decide themselves.

## 9. Not checked
Sizes marked "mine" are guesses. I did not check whether enlarged rooms over a running map read well, whether a cow can walk from pen to field without breaking herd rules, or frame cost. The owner's real session length and map size are unknown to me; asking would settle half of section 3.
