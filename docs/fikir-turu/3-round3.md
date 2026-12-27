# 3 · Interiors, round 3: the 100-person city (gap 4) and its nights (gap 5)

Paths under `public/src/`. **Measured** = five saved cities (seeds 1, 2, 4, 5, 7; normal, valley, 64 tiles; days 20-28; 51-98 people), continued headless for one to four days with the city player from `test/sehir.js`, not only the defence bot. Scripts `scratchpad/olcum/city4.mjs`, `night3.mjs`, `vic.mjs`. All five are **after victory**. A scripted player, one map type. Section 3 is imagined.

## 1. What the standing people are really doing: nothing, because the land is used up

| City | People at the end | Trees / rock tiles at the save | Standing without a job (visible, by day) | Working |
|---|---|---|---|---|
| 4 | 89 | 30 / 378 | **3%** | 28% |
| 7 | 77 | 43 / 270 | **1%** | 35% |
| 5 | 111 | 0 / 38 | **45%** | 10% |
| 2 | 51 | 0 / 4 | **57%** | 15% |
| 1 | 57 | 1 / 5 | **59%** | 12% |

- My "36%" averaged two opposite kinds of city.
- In city 5 about 46 of 99 adults have no job. Their job search almost always fails everywhere: no tree or rock to reach, nothing to build, research finished, no patients, food stores full or places taken, most workshops blocked. Weaver, sawmill, charcoal and smelter mostly wait for material.
- Places are short too: 92 adults and 66 building places at the save (guards not counted).
- They do not stroll. They stay where the last job ended and search again each second (`sim/world.js:1391`), mostly near tunnels, stops, the depot and the market. Median spell 8-11 s; one in ten lasts more than 37-57 s.
- **A forest cut to the last tree does not regrow:** regrowth needs a neighbouring tree (`sim/world.js:2035`). A green zone can still plant (`sim/city.js:233`); this player drew none. I found no regrowth for rock, but did not search every power.
- Limit: people may leave forests, zone green areas or play larger maps. How often this happens to a human is unknown.

**What follows**
1. The mine is not only an early toy. By day 25 hands are free and the surface is empty.
2. Rails can then be paid for with idle hands.
3. Visitors, pupils and helpers cost no labour in cities 1, 2 and 5, but would in 4 and 7. So they must always yield to a real job.

## 2. What makes that time worth watching
| # | Idea | Sees / does | Decision | Size, first version |
|---|---|---|---|---|
| 1 | **Son ağaç** (new) | When few trees are left near the village, a woodcutter draws a chalk ring: "Bunları da kesersek orman dönmez." | Keep a seed grove, or cut it all | S-M. Uses the green zone and note 2's outline. Once per game |
| 2 | **Boş eller ocağa** (new; mine + initiative + rails) | One Hedef row that says *why*: "40 kişinin işi yok: odun bitti, taş bitti." Card: open a gallery, lay a rail, plant a grove, trade | Where the city's hands go | S after the mine floor |
| 3 | **Kapıdan içeri** | Jobless adults go into bath, market, theatre, Köy Odası: at most 3 each, out as soon as a job exists | None; it fills rooms and thins the crowd at stops | S-M. One exception to `sim/world.js:1436` |
| 4 | **Ustalar bekliyor** | A smith without coal sits on the step by an empty basket. The panel says "Kömür yok" instead of "malzeme eksik ya da depo dolu" | Fix the shortage | S. The game already knows the block (`craftBlock`) |
| 5 | **Two standing poses and a bench** | Pairs talk, sit, watch a building site | None | S, with animation |

Rejected: leisure that raises morale (rewards an idle city), invented work for everyone (hides the shortage), a new building that only employs people.

## 3. Day 25 in a city of 111, if our ideas existed (imagined)
| When | Seen | Done |
|---|---|---|
| Dawn | Smoke only where someone cooks. One apartment window is dark: that person is still on guard | Click the window: name and post |
| Morning | Students walk to Üniversite, children to Okul, miners go down. Two weavers sit on the step by an empty wool basket | Open the weaver in place: "Yün yok". Sheep, trade, or leave it |
| Noon | A tub rolls out of the hill; crates pile up at Durak. Three people in the bath | A second tub, or a cart line |
| Afternoon | Hedef: "46 kişinin işi yok" | New gallery, or a grove |
| Late day | Fabrika runs without people; its room shows the product and what it lacks | Change the product (exists) |
| Dusk | Gates close, homes light one by one, Köy Odası fills. A home that wants to rise shows an empty water jug | Build the missing thing nearby |
| Night | 12 guards at their posts, about 75 people in homes, a few lit workplaces | Move a post, or let it run |
| Rift night | Fire sleepers go behind the stones, buckets at a burning roof, empty pegs in Kışla | Refill gear in the morning |

## 4. Night, the interiors side
- **Measured, city 5 with 106 people:** about 74 in homes, 12 on guard, 13 outside, 3 in Köy Odası. All five saves have 12 guards, with 51 people or with 98.
- No raiders in the short night samples of cities 5 and 7, some in city 2. After victory attacks come from rifts, with a rest between them (`AFTER.rest` 4, `sim/moderndata.js:8`). So interiors must carry quiet nights too.
- My counters for fighting guards and firing towers read stale timers. Not usable, not reported.

| Place | Quiet night | Attack night | Decision |
|---|---|---|---|
| **Kışla** | Filled peg = guard resting; empty = guard outside; bare = no gear | Wounded on the beds | Number of guards (exists); who gets gear first (new, with tools) |
| **Nöbet yeri** | Small brazier and stool, outdoor picture | Brazier knocked over | Where the post is (exists, `setPost`) |
| **Homes as shelter** | Lit, then dark | Shutters closed | None |
| **Şifahane** | One lamp | Beds fill by name | None; first place to look at dawn |

**Sabah kışlası** (new; interiors + tools + mine): after an attack Kışla carries a mark. Inside, the bare pegs show what was lost, and the smith's list holds exactly those pieces. Decision: iron for spears or for picks. Size S after gear exists. Never a window that opens itself.

## 5. Late city: real decision, only worth watching, or never
**Real decision**
| Building | Decision | Today |
|---|---|---|
| **Ev, Apartman, Gökdelen** | What to build so this home rises; the missing need is drawn as an absent object | Text only (`homeNeeds`). 28 of 45 homes in the five saves are in the lowest class, so this is the most useful room |
| **Üniversite** | Which degree: two students at a time, 3 days, 40 gold each | Exists (`setCourse`) |
| **Fabrika** | What to make, seen beside what it lacks | Exists. No people inside, rightly |
| **Kışla** | Guards, post, gear first | First two exist |
| **Workshops** | Run or stop, how much to leave in store; later what the smith makes | Mostly exists |
| **Belediye** | Services and laws | On the city screen; the room only leads there |
| **Ocak ambarı** | What waits below, what goes up | New, in the mine |

**Worth watching, no decision:** Okul, Hamam, Pazar, Tiyatro, Sinema, Otel, Şifahane, Bilge Evi, Durak. Hastane cures by count at dawn (`sim/modern.js:33`), so patients drawn in its beds would be false today.

**Never:** towers; mills, boilers, reactor and other machines; Banka, Postane, Gazete, Radyo. Outdoor detail or one line of text; do not invent a choice for them.

## 6. Agreed with the sceptic; I changed my position
1. **Jobless adults go inside by day in the first version,** at most 3 per building, out when a job appears. Early only about 1% are idle, so these rooms fill from about town size, or when land runs out. The owner should hear this.
2. **Rooms open enlarged in place** with the existing 300x170 art; roofs-off is dropped. At zoom 1 that is about 19 x 11 tiles, so it must be scaled down, and shrink on alarm. Not checked on screen.
3. **Promise:** *whenever "İçeri gir" is offered, a real person is inside, or the room shows something you can decide or count.* Otherwise one line says why: "Kimse yok: kömür bekleniyor".
4. Nothing loses its button by type any more. The promise decides, moment by moment.

**Types that can keep the promise** (a list of possibilities from the code and my runs, not a simulation; never all at once)
| How | Types |
|---|---|
| People live or sleep there | Ev, Apartman, Gökdelen, Köy Odası, Şifahane, Kışla (resting guards) |
| People work there | Workshops with a craft, Tapınak, Bilge Evi, İskele, pits until the mine floor replaces them |
| Visitors, once the rule exists | Hamam, Pazar, Tiyatro, Sinema; Okul when lessons are real |
| Decide or count, no people needed | Fabrika, Üniversite, Belediye, Depo, Soğuk depo, Durak (`b.hold`), Ahır (horses) |
| **Cannot today** | Towers, machines, Banka, Postane, Gazete, Radyo, Hastane, Otel (guests are drawn outside; not checked further) |

First version, five rooms: Ev, Demirci (when built; Dökümhane until then), Fırın, Hamam, Pazar.

## 7. Dropped or shrunk
Roofs off; removing buttons by type; "36% idle" as one figure; patients in Hastane; visitors "later".

## 8. Open
- **Disagreement, small:** wildcard's round 2 text still has visitors standing at the door first. The sceptic and I now want them inside at once.
- **For the user:** when the trees run out, warn once (my recommendation), let forests return slowly by themselves, or leave it as a consequence?
- **Not known:** human cities at day 25, larger maps, frame cost, how a room reads over a running map.
