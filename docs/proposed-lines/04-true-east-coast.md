# 4. True East Coast Line

**Kuantan - Pekan - Kuala Rompin - Endau - Mersing - Tanjung Sedili - Bandar Penawar - Kota Tinggi - Pasir Gudang line - JB, with a Muadzam Shah branch**

Reviewed, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** Only the southern end, JB - Kota Tinggi, looks like a useful local railway: 165 to 550 riders a day in the test. The 256 km between Kuantan and Mersing, with the branch, drew 60 to 200. That middle section is also the hardest to keep open in the monsoon. A coast bus should run first and may be the final answer.

![Route map](04-true-east-coast-map.png)

Labels, measuring method and test assumptions are the same as in [line 1](01-cross-johor.md#labels): **S** sourced, **E** estimated, **I** invented, **U** unverified. Distances, building counts and heights are **E**, measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Population is **E**, scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet).

## 1. Route, stations and distances

| Station | Km | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| Kota SAS | 0 | ECRL transfer | 15,100 | 200,900 |
| Kuantan | 12.8 | hub | 72,400 | 273,000 |
| Pekan | 49.3 | regional | 20,900 | 49,200 |
| Nenasi | 90.9 | halt | 2,200 | 4,500 |
| Kuala Rompin | 133.5 | local, junction | 11,900 | 20,200 |
| Endau | 157.2 | local | 11,500 | 25,900 |
| Mersing | 198.4 | regional, line 1 transfer | 17,100 | 31,400 |
| Tanjung Sedili | 270.0 | halt | 4,700 | 9,300 |
| Bandar Penawar | 316.9 | local, line 5 transfer | 7,800 | 10,800 |
| Kota Tinggi | 359.1 | regional | 36,400 | 61,700 |
| Seri Alam | 387.5 | joins the Pasir Gudang line | 86,500 | 420,400 |
| Muadzam Shah | branch, 58.1 | local | 6,300 | 9,400 |

- JB Sentral is about 417 km from Kota SAS by this route.
- The game's formula has no trips on trains run by others, so ECRL passengers changing at Kota SAS are not counted.

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves under 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Kota SAS - Kuantan | 8.1 | 11.9 | 12.8 | 284 / 239 | 16% | 5 m |
| Kuantan - Pekan | 34.9 | 44.6 | 36.5 | 1,277 / 215 | 3% | 1 m |
| **Kota SAS - Pekan** | | **56.5** | **49.3** | **1,561 / 454** | | |
| Pekan - Nenasi | 39.4 | 43.8 | 41.6 | 824 / 207 | 4% | 0 m |
| Nenasi - Kuala Rompin | 39.1 | 44.7 | 42.6 | 866 / 105 | 3% | 3 m |
| Kuala Rompin - Endau | 21.0 | 23.8 | 23.7 | 757 / 88 | 3% | 1 m |
| Endau - Mersing | 33.8 | 36.8 | 41.2 | 830 / 59 | 5% | 2 m |
| **Pekan - Mersing** | | **149.1** | **149.1** | **3,277 / 459** | | |
| Mersing - Tanjung Sedili | 63.7 | 83.5 | 71.6 | 546 / 158 | 8% | 8 m |
| Tanjung Sedili - Bandar Penawar | 43.0 | 52.2 | 46.9 | 478 / 69 | 4% | 7 m |
| Bandar Penawar - Kota Tinggi | 41.1 | 47.2 | 42.2 | 759 / 66 | 3% | 6 m |
| **Mersing - Kota Tinggi** | | **182.9** | **160.7** | **1,783 / 293** | | |
| Kota Tinggi - Seri Alam | 25.3 | 39.1 | 28.4 | 1,210 / 131 | 8% | 10 m |
| Kuala Rompin - Muadzam Shah | 54.6 | 71.2 | 58.1 | 803 / 77 | 2% | 3 m |

**Road or new route.** The coast road is often the highest dry ground, which is why villages stand on it. A new route avoids most homes and pays for it with wetter ground. South of Endau, the road runs for 8.5 km through the Gunung Arong forest reserve; the new route goes around it.

**Former alignments.** None was found on the map or in the searches made for this draft. No official proposal for a Kuantan - JB coast railway was found either.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| 0 | Coast bus Kuantan - Mersing - Kota Tinggi | Uses the existing road |
| A1 | JB - Kota Tinggi, 28.4 km of new track | Commuter line using the Pasir Gudang track |
| A2 | Kota SAS - Kuantan - Pekan, 49.3 km | Brings ECRL passengers into Kuantan city |
| B | Pekan - Mersing, 149.1 km | Only if the bus fills and the peat studies pass |
| C | Mersing - Kota Tinggi, 160.7 km | Links Mersing to JB; joins line 1 |
| D | Kuala Rompin - Muadzam Shah, 58.1 km | Not recommended: about 3 riders a day in the test |

Stage A2 is cut off from the rest of the metre-gauge network until B and C are built. It needs its own small depot, and its trains must arrive by road.

## 3. Terrain, water and sensitive areas

- **Peat swamp.** The forest from Pekan to Rompin is described as about 160,000 hectares (**U**, [BirdLife](https://datazone.birdlife.org/site/factsheet/south-east-pahang-peat-swamp-forest-iba-malaysia)). The map data does not mark these reserves as protected, so the route may cross them. Treat Pekan - Nenasi as unproven until state forest maps are checked.
- **Low ground:** 89% of the route between Pekan and Nenasi is below 10 m.
- **Rivers:** Kuantan, Pahang, Bebar, Rompin, Pontian, Endau, Mersing, Sedili Besar and Johor. The Pahang crossing near Pekan is the largest.
- **Wildlife:** the route skirts the Gunung Arong reserve, 0.1 km away at the nearest point, and passes about 0.4 km from the Endau - Kota Tinggi wildlife reserve. Mangroves line the Sedili and Endau river mouths.

### Embankment choices

| Choice | Flooding of the railway | Effect on villages | Building cost against a low embankment (**I**) |
|---|---|---|---|
| Low embankment | Goes under in a bad year; trains stop | Smallest barrier to water | 1 |
| High embankment, few culverts | Stays dry | Holds water back and can worsen village floods | 1.2 to 1.4 |
| High embankment, many culverts and flood openings | Mostly dry, if culverts are kept clear | Smaller effect, never zero | 1.4 to 1.8 |
| Viaduct | Stays dry | Least effect on water and wildlife | 2.5 to 4 |

**Recommendation:** viaduct over peat and main river plains, high embankment with many openings elsewhere, and a low embankment only where a planned winter closure is acceptable. The player should see the village flood result before choosing.

## 4. Permits and approvals

The eight stages, the federal steps and their sources are in [line 1, section 4](01-cross-johor.md#4-permits-and-approvals). They apply here because the federal land transport law covers the whole Peninsula (**S**, [Act 715](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019). What differs on this line:

- **State land:** Pahang and Johor each control their own land.
- **Time before construction (E):** 2 to 4 years for A1 and A2, 5 to 8 for B and C.
- **Peat and forest:** state forestry approval and a detailed environmental study (**E**).
- **ECRL transfer:** an agreement with the ECRL's owner and operator at Kota SAS (**I**).

## 5. Residents and communities

All people and groups below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| River and coast villages | Transport when the road floods | An embankment that sends water into homes | Flood openings chosen with them, viaduct, independent flood checks |
| Orang Asli villages near Rompin | School and clinic trips, if they want them | Damage to swamp forest, fishing and graves | Move the route, keep the bus, or do not build if they refuse |
| Fishing families at Endau and Sedili | Ice and fish transport, visitors | River works, blocked jetties | Bridge clearance, work outside main fishing months |
| Palm oil smallholders | Easier access to town | Split plots, higher water in drains | Follow plot edges, water gates, land swaps |
| Kota Tinggi commuters | A trip to JB without a car | Few parking spaces, crowded trains | Feeder buses, more peak trains |

The map shows a named Orang Asli village about 0.9 km from the route south of Rompin and a learning centre about 0.6 km from it further north. Their views are unknown. In the game, consultation there comes before survey work, and a refusal ends that route.

## 6. Land acquisition and trade-offs

- Between Kota SAS and Seri Alam, 1,337 buildings stand within 50 m of the new route and 7,831 beside the road.
- The 387.5 km of new track would take about 780 to 1,550 hectares at 20 to 40 m wide (**E**), much of it plantation or forest.
- **Trade-off:** oil palm land is simpler to buy than homes, but drains and access roads for a whole estate can depend on the strip taken.
- **Trade-off:** following the road saves forest and takes about six times as many homes.

## 7. Funding, costs, income and risk

Construction is **E**, at RM25m (**I**) to RM46m (**U**, method in line 1) per km of single track, without trains or land.

| Stage | New track, km | Low | High |
|---|---|---|---|
| A1 Kota Tinggi - Seri Alam | 28.4 | RM0.7bn | RM1.3bn |
| A2 Kota SAS - Pekan | 49.3 | RM1.2bn | RM2.3bn |
| B Pekan - Mersing | 149.1 | RM3.7bn | RM6.9bn |
| C Mersing - Kota Tinggi | 160.7 | RM4.0bn | RM7.4bn |
| D Muadzam Shah branch | 58.1 | RM1.5bn | RM2.7bn |

These figures are too low where viaducts are chosen. With half of Stage B on viaduct, its cost would rise to roughly RM7-17bn (**E**, using the ratios in section 3).

**Running, from the game's own formula:**

| Service tested | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip | Trains, without spares |
|---|---|---|---|---|---|
| A1, JB - Kota Tinggi, hourly | 165 / 273 / 554 | RM0.25-0.82m | RM27m | RM130-440 | 3 |
| A2, Kota SAS - Pekan, hourly | 23 / 38 / 85 | RM0.04-0.13m | RM25m | RM810-3,000 | 2 |
| A2, B and D, every 2 hours, branch 4 trains | 61 / 102 / 201 | RM0.26-0.85m | RM75m | RM1,000-3,400 | 4 |
| A1 and C, Mersing - JB, every 2 hours | 156 / 257 / 510 | RM0.29-0.90m | RM64m | RM340-1,100 | 4 |

- Through trains from Kuantan to JB were not tested as one service.
- **Bus instead (E):** Kuantan - Mersing is about 194 km by road and 3.5 to 4.5 hours. Four trips each way need 5 to 6 buses with a spare, or RM1.6-2.0m a year at the rate used in line 1.
- **Risk:** monsoon repairs and lost income return every year. Keep a reserve for them.

## 8. Rolling stock

- A1 needs 3 trains, A2 needs 2, the B service 3 plus 1 for the branch, and Mersing - JB 4. Keep 1 spare for each separate line.
- Two-car diesel units are enough. The busiest train in the central case carries about 31 people.
- Equipment under the floor should be sealed or raised, because trains may cross shallow water at low speed (**I**).
- **Emergency stock:** two flat wagons and one locomotive for ballast and supplies.
- **Depots:** Kempas Baru for the south, a small depot at Kuantan for the north, and stabling at Mersing.

## 9. Construction

- **Peat:** piled slab or viaduct. Draining peat makes it sink and raises fire risk.
- **Large bridges:** Pahang, Rompin, Endau, Sedili Besar and Johor rivers.
- **Season:** earthworks mainly from March to October. The game already slows building in wet months.
- **Duration (E):** A1 3 to 4 years, A2 3 to 5, B 6 to 9, C 5 to 8.
- **Sand and rock** must come by road or barge. Late barges are a good supply problem for the player.
- **Invented firms:** Muara Flood Works (careful, slow), Pantai Timur Earthmovers (fast, blocks culverts).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Kota SAS | Metre-gauge platforms beside the ECRL station, covered link | None needed |
| Kuantan | New, 2 or 3 platforms | Hospital, beach, port |
| Pekan | New, 2 platforms | Town, university, car plant |
| Kuala Rompin | New, 2 platforms | Muadzam Shah bus instead of the branch |
| Endau, Tanjung Sedili, Nenasi | Halts | Village minibuses |
| Mersing | Shared with line 1 | Jetty walk or shuttle |
| Bandar Penawar | New, shared with line 5 | Desaru, Pengerang |
| Kota Tinggi | New, 2 platforms | Town, waterfalls, schools |

Halts on flood plains need raised floors, so they can act as shelters.

## 11. Staff

All figures **I**, using about 4 to 5 drivers per train in service. Pay is blank because no source was found.

| Stage | Drivers | Station and train staff | Control | Track and train upkeep | Community and land |
|---|---|---|---|---|---|
| A1 | 12-15 | 19-28 | 6-10 | 14-23 | 4-8 |
| A2 | 8-10 | 21-32 | 6-10 | 19-30 | 4-8 |
| B and D | 16-20 | 32-48 | 6-10 | 70-116 | 4-8 |
| C | 16-20 | 22-32 | 6-10 | 56-92 | 4-8 |

Add a monsoon crew of 10 to 20 from November to March.

## 12. Operations

**Journey times from the test:** JB - Kota Tinggi 67 minutes, Kota SAS - Pekan 41, Kota SAS - Mersing 2 h 52, Mersing - JB 3 h 23.

**Monsoon plan, November to March**

| Level | Trigger | What happens |
|---|---|---|
| 1 Watch | Heavy rain warning | Daily patrols, culverts cleared |
| 2 Slow | Water at the embankment foot | Low speed limit, fewer trains |
| 3 Suspend | Water on the track or a washout | Trains turn back at the last safe station; buses take over if the road is open |
| 4 Supply | Town cut off by rail and road | A train carries food, water and medicine as far as it can, then boats |
| 5 Return | Water gone | Inspection, repair, slow first train |

- The game already has washouts, floods, replacement buses and trains that turn back at a closed section. Levels 1 and 4 are new.
- If the road floods too, replacement buses cannot run. Rail and road need separate flood states.
- **Connections:** ECRL at Kota SAS, line 1 at Mersing, line 5 at Bandar Penawar, main line at Kempas Baru.

## 13. Quests and choices

1. **Water at the Door.** Penghulu Hassan Muda shows flood marks on his house that are higher than the engineers' maps.
   - *Choice:* add flood openings, move the line, pay for raised houses, or carry on.
   - *Consequence:* carrying on is cheapest until the first bad monsoon floods the village.
   - *Follow-up:* two monsoons later, the marks on the house are checked again.
2. **The Last Train to Rompin.** Shopkeeper Lim Siew Hoon asks for one supply run before the line closes.
   - *Choice:* run it slowly, send a boat, or wait.
   - *Consequence:* the train may be stranded; the boat carries less; waiting costs trust.
   - *Follow-up:* the town helps the repair crew, or refuses them lodging.
3. **Pekan's Own Bus (the non-rail option).** Driver Azlan Musa proposes a coast bus with four fixed connections.
   - *Choice:* contract the bus, build Stage B, or try the bus for two years.
   - *Consequence:* a well-used bus completes the coast link with full credit.
   - *Follow-up:* the player can still propose the railway, using real passenger counts.
4. **The Swamp Keeps Its Water.** Researcher Farah Idris warns that drains for the railway would dry the peat.
   - *Choice:* viaduct, a longer route, or cancel the section.
   - *Consequence:* the cheapest drains lead to sinking track and fires.
   - *Follow-up:* water levels in the peat are reported each dry season.

## 14. Data model needs, gaps and decisions

**Data model needs** (beyond those in line 1): embankment type for each section and its effect on village flooding; separate flood states for road and rail; supply trains and boats; a line cut off from the network with its own depot; transfers to the ECRL.

**Gaps:** peat reserve boundaries; flood levels by village; ECRL passengers at Kota SAS; pay and bridge costs.

**Conflicts**
- The game models floods as faults on track that exists. It has no way for a player's embankment to flood a village.
- Kota Tinggi - Bandar Penawar is shared with line 5's longer Desaru route. Only one of them should pay for it.
- The brief treats Muadzam Shah as a rail branch. This draft recommends a bus.

**Decided by the owner, 24 December 2026** (recommended choices accepted)

1. JB - Kota Tinggi comes first. The coast bus runs before any railway between Pekan and Mersing and can be the final answer. Stage B stays as an option.
2. Muadzam Shah gets a bus, not a rail branch.
3. A planned winter closure is an acceptable result where buses or boats cover it.
