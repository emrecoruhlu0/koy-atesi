# 4. Tools and equipment

Paths are under public/src/sim/ unless noted. "Arithmetic" means I calculated it from the code's constants; nothing here was played or measured.

## A. What the code does today

### A1. Invisible tool and weapon upgrades
Learning a tech changes a number for everyone at once. Nothing is made.

| Tech | Effect today | Where | Verdict |
|---|---|---|---|
| tools, Keskin Aletler | wood and stone work 30% faster; pits too, through a separate hard-coded 1.3 | world.js:311, goods.js:51, data.js:526 | OBJECT |
| carts, El Arabası | +2 wood/stone per trip; not applied to pits | world.js:312, data.js:528 | OBJECT |
| plough, Ağır Saban | farms 25% faster | world.js:311, techs.js:16 | OBJECT, one per farm |
| tractor | farm work +35% | moderndata.js MODERN_TECHS | OBJECT, one per farm (late) |
| nets, Ağ Örme | +2 fish | world.js:313, data.js:535 | OBJECT, one per dock |
| armor, Bekçi Zırhı | guards +40% hp, +30% damage | world.js:299-300, data.js:525 | OBJECT, per guard |
| steel, Çelik | towers +20%; guard damage and hp +25% | techs.js:14, world.js:299-300 | guard half OBJECT, tower half FITTING |
| rifling, deepwar | tower and guard damage (guard hp too, same `guard` key) | moderndata.js, techs.js:66 | rifling FITTING; deepwar stays a number |
| arrows, bows, gears, flame, lockshot, autoload | tower damage, range, rate, burn, fifth shot | world.js:189, 194, 1761, 1768; lore.js:63 | FITTING |
| traps | trap hits 80% harder, wears half | world.js:1723, 1730 | FITTING |
| crane, Vinç | building 35% faster | world.js:1724 | OBJECT, a few shared cranes |
| saddlery | riders 20% faster, stronger charge | world.js:1012, 1037 | OBJECT, per horse |
| surgery, herbs, medic | healing, health | lore.js:92, world.js:1432, 956 | knowledge; surgery could own a bag |
| lens, dawnfire | light range, purifying | world.js:193, 1803 | FITTING |
| kiln, glass, assembly | workshop speed, double output, extra slot | folk.js:35, world.js:1535, 197 | knowledge |
| geology, ventilation, deepmine | pit pace, accident risk, depth | mining.js:54, 68, 47 | knowledge, except ventilation (mine designer) |
| bicycle, automobile | faster travel for better homes | street.js:11-24 | already drawn as vehicles; leave |

horses.js and machines.js contain no tool tech of their own (the only tech test in machines.js is oil fuel, line 64). Level features in featdata.js:53-65 (Çift yay, Meşaleli kılıç and so on) are bought per building, so they are already specific and visible enough.

### A2. Production that exists
- CRAFT, data.js:139-150, and PIT_CRAFT: wood>coal, ore+coal>iron, wool or grain>cloth, wood>plank, stone>block, food chains, iron+coal>steel. One recipe per building, some with an alternative.
- **No chain ends in a tool, weapon or armour.** docs/cografya.md:77 already reserves iron veins "for a future Demirci".
- Iron arms people by evaporating: every evening 0.25 iron per guard and per tower gives +20% that night (goods.js:74-81, data.js:164).
- Villagers already make and sell a personal "El aleti" at home: 5 days, +6% work (data.js:742, folk.js:88-99). It is stored as `v.own.tool`. **A new tool system collides with this name.**
- Everyone is already drawn holding a tool, and its head is iron-coloured from day 1, before any tech (public/src/people.js:9, 27-67). The picture promises a system that does not exist.
- The smelter interior already has an anvil (public/src/inside.js:72).

### A3. Constraint that decides the depth
Villagers are not fixed to a trade. After every job `seekJob` picks among nine kinds of work by need (world.js:1380-1393) and sets `v.trade` from that job. Woodcutting and stonecutting have no workplace at all, only a tile (world.js:1376). So:
- "an axe belongs to Ayla" breaks when Ayla goes ploughing two minutes later;
- "a set per workplace" has nowhere to hang the axes.
- Guards are the exception: `v.guard` is a lasting assignment (world.js:965-976).

## B. Depth comparison

| | 1. Village counter | 2. Set per workplace | 3. Item per person | **4. Shared rack + personal exceptions (chosen)** |
|---|---|---|---|---|
| Model | "Tools 34/40" | each building holds a set | each villager owns items with wear | counts per family and grade; a worker borrows for the length of a job |
| Visible? | no, another number | yes, in buildings | yes | yes: rack empties by day, head colour in the hand |
| Job switching | fine | no home for axe and pick | constant swapping or walking | free |
| Cost at 100+ people | nil | about one record per building | 100-300 records, plus fetch trips and path searches (only 8 per step, data.js:455) | about 15 counters, plus one small record per guard and up to 20 named tools |
| Player's attention | none | medium | high; pushes toward managing individuals | low: one priority choice |
| Spiral risk | low | medium | high: a naked worker must walk for a tool | low, see C |
| Stories | none | few | many, mostly noise | concentrated in a few named objects |

**Choice: 4.** Ordinary tools are interchangeable and sit on a rack. Only things with a lasting owner are personal: guard gear and rare masterworks. Things with a lasting place (plough, net) belong to that building.
How borrowing works: a woodcutter who starts a job takes the best free axe; when the job ends it is free again. No trip is simulated. With 6 good axes and 8 woodcutters, two visibly work with stone axes.

## C. Rules that prevent a death spiral
1. **The floor is today's untooled speed.** Rough stone tools are free and endless. A shortage removes a bonus; it never stops work or goes below the present base.
2. **The first set is free.** Finishing Keskin Aletler puts enough tools on the rack for the current workers: the research price paid for them. Day-one strength equals today's.
3. **No building is needed to begin.** A workbench at the Köy Ateşi makes the wood-and-stone grade. The iron grade needs the Demirci.
4. **Tools repay themselves.** Arithmetic: at 400 s of life, a 30% faster axe yields about 130 extra wood of pure cutting time (4 wood per 3.6 s, data.js:121; walking ignored). Suggested price: 2 wood + 2 stone.
5. **The bench works only below target** (target = recent peak number of users) and takes one person.
6. **A guard's death does not destroy the gear.** It lies where they fell and is fetched in the morning.

Starting values to test: sharpened grade lasts about 400 s of work, iron about three times that. The old time study had 36% of the day spent working (docs/plan-koyluler.md:7), about 83 s a day, so roughly 5 and 15 days. Then 30 tool users need about 6 sharpened kits a day, or 2 iron ones.
Power rule: sharpened = today's +30%. Iron is mainly **longer lasting**, with a small speed gain, so the grades do not add a new layer of power.

## D. What happens to a tech
**Bilinir > Yapılır > Yayılır** (known > made > in use). Research gives the recipe. The card then shows "Balta 5/8 kullanımda". Knowledge techs (Nadas, Yazı, Hekimlik) work at once as today, and their card says so. Only the OBJECT rows above change; FITTING is a later step.

## E. Ideas, ranked
Format: Name | sees/does | decision or story | builds on | depends on | size | biggest risk | smallest version

1. **Alet Rafı** | A rack beside the depot or Köy Ateşi with real axes, picks and hoes. It empties in the morning and fills at dusk. Head colour in the hand shows rough stone, sharpened, iron or steel. Panel: "Kazma 5/8: üç taşçı kaba kazmayla çalışıyor" | which family is made first when material is short | world.js:311, 1376-1393; people.js:27-67 | nothing | M | becomes a hidden number if the rack and hands are not drawn | axe and pick only, two grades, bench at the fire, one "önce bunu yap" button

2. **Demirci** | A smithy with a forge, a smith who is really there, and a queue filled automatically by the biggest shortage | iron goes to tools, guard gear, buildings or techs: a visible competition for one scarce metal | smelter data.js:141, 274; reserved in docs/cografya.md:77; anvil in inside.js | 1 | M | one more building between ore and benefit; a village without ore feels punished | makes iron axes and picks, sharpens worn tools when nothing is missing. No ore: buy iron at the Pazar

3. **Bekçi takımı** | Each guard wears what was made for them: padded, iron or steel. A rack in the Kışla shows empty pegs. Per barracks choose Mızrak (holds a line), Kılıç-kalkan (survives) or Yay (weaker, hits from behind the wall) | which barracks gets the three good sets; what style the front needs tonight | world.js:299-300, 965-1018; goods.js:74 | 2 | M, styles L | night balance | one set type, no styles. 2 iron lasting 8 nights equals today's 0.25 a night, so iron use stays level. Towers get arrow bundles at the same rate

4. **Usta işi ve yadigâr** | Rarely, a master smith makes a named tool: "Ayla'nın Kazması", with maker, owners and deeds. It follows one person and does not wear out | when the owner dies: give it to the child, to the best apprentice, or bury it with them. Unanswered: goes to the child | ranks world.js:362-394; bury 1155; comeOfAge 1135; graves; askPlayer box; genitive() ideas.js:13 | 1 | M | too many and nobody cares: cap about 20, small bonus (~10%), at most one question per few days | named tool, automatic inheritance, line in the kronik and on the grave

5. **Gerçek el arabası** | A limited number of handcarts, pushed by the villagers with the longest hauls. Much better on roads and trails | build more carts, or shorten the road? Makes roads and paths matter | world.js:312; trails and roads | animation | M | shared code with mine tubs should be agreed first | existing +2 applies only to those who have a cart; 1 cart per 4 haulers after the tech

6. **Saban ve öküz** | A plough stands at the field edge. With a cow in a nearby Ağıl an ox pulls it, otherwise two people do, slowly | first plough to which field; keep the ox or slaughter it | plough world.js:311; herds data.js:195 | animation | M | farms already carry many modifiers | plough as a farm fixture with its own animation; ox later

7. **Madenci takımı** | Iron picks are required for the middle layer. In the deep layer iron picks wear three times faster and steel ones normally. Lamps are drawn on every miner | dig rich and burn picks, or stay shallow | strata minedata.js:13-17; mining.js:47-68 | 1, 2, mine layer | S | stacks with the daily prop planks | the iron requirement only; existing shafts stay open

8. **Kule donatımı** | After Gergin Yaylar, villagers restring towers one by one; a restrung tower looks different | which side is ready before tonight? Default order follows the attack forecast | world.js:189, 194 | 1 | M | chore, and a slower reward for war techs | arrows and bows only, no extra material

9. **Köy deseni** | After many picks the smith proposes one of two patterns: "sivri uç" (ore) or "geniş ağız" (stone and clay). Permanent, visible in every hand | a village style; a natural villager proposal | PATHS-style choice, ideas.js inspire | 1, villager initiative | S-M | bland if only percentages | one choice, for the pick

10. **Göçebe ustanın torbası** | The master nomad who finds no empty house leaves a named tool instead of 10 planks. The text already says "Aletlerini size bıraktı" | small story | nomads.js:36 | 4 | S | none notable | exactly this

Late game: the Fabrika can take over ordinary kits, so 100+ people need no attention, while masterworks still come only from a smith. Machines such as Matkap and Buharlı Testere need no hand tools, which gives them a second purpose.

## F. How a shortage shows, in order
1. rough stone heads in hands; 2. empty pegs on the rack; 3. one line in the building and villager panels; 4. a single adviser sentence (advice(), world.js:2115) only if coverage stays under half for a full day. No alarm, no icon over every head.

## G. Old saves, seeds, bot
- Add the counters to PLAIN (world.js:61) and default them in load. When absent, fill the rack to match the techs the save already knows, and give guards gear if Bekçi Zırhı is known. An old village then loads at its present strength. SAVE_VERSION need not change.
- Masterwork chance should use the seed-based `dice` (lore.js:6), not the shared random streams, so maps and raids of existing seeds stay the same.
- Keep the key `v.own.tool`, but rename the item "Bileği taşı" with the same +6%.
- Both 1.3 factors (world.js:311 and goods.js:51) must change together.
- Hand grade enters the sprite cache key (people.js:71), which multiplies villager sprites; frame effect not measured.
- Bot: version 1 runs itself, so the unchanged bot can play old and new rules, as the project's rule demands (same bot, at least 24 games per map). Things to watch: tool coverage by day, stone on days 3-8, wins and losses.
- test/bot.js builds neither mine nor smelter, so it cannot judge iron grades or guard gear. test/sehir.js does build smelters (line 13) and suits those. Fights need a new bot step.

## H. Rejected
| Idea | Why |
|---|---|
| Wear bar on every tool | hundreds of numbers, no decision |
| Villagers walk to fetch and return tools | walking and hauling already took 40% of the day (plan-koyluler.md:7) |
| Work impossible without a tool | direct route to a death spiral |
| Five quality levels on everything | noise; ordinary and masterwork are enough |
| Separate handle, head and binding parts | recipe depth the player never sees |
| Repair as a player order | chore; the smith does it when idle |
| Lamp oil as another daily consumable | mines already use planks daily; draw lamps, do not count them |
| Tools for priests, sages, healers | they become costumes, not equipment |
| Selling tools to neighbours in version 1 | trade loop to balance before the base works |

## I. Order
Step 1: ideas 1 + D. Step 2: 2 + 7. Step 3: 3. Step 4: 4 + 10. Then 5 and 6 with animation. 8 and 9 only if the earlier steps feel good.

## J. Open for the owner
- Should iron tools be faster or mostly longer lasting? I recommend longer lasting.
- Should war techs also wait for manufacture (idea 8)? I recommend after guard gear.
