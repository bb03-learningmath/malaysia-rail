# 5. Johor X

**West: Kukup - Pontian - Skudai - Kempas Baru, and Port of Tanjung Pelepas - Skudai - Kempas Baru. East: Kempas Baru - Pasir Gudang, and Desaru. Link to JB Sentral**

Reviewed, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** Four direct routes to JB Sentral carried about 50% more riders than two through services with a change at Kempas Baru, at a slightly lower running cost. The port branch works only after passing loops are added to the freight line: with three loops, the trip from JB falls from 133 to 55 minutes.

![Route map](05-johor-x-map.png)

Labels, measuring method and test assumptions are the same as in [line 1](01-cross-johor.md#labels): **S** sourced, **E** estimated, **I** invented, **U** unverified. Distances, building counts and heights are **E**, measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Population is **E**, scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet).

## 1. Route, stations and distances

| Station | Km | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| JB Sentral | 0 | hub | existing station | |
| Kempas Baru | 9.9 | interchange | 104,700 | 679,300 |
| Skudai | 20.9 | junction, on the existing freight line | 83,500 | 543,300 |
| Pontian | 54.0 | regional, shared with line 2 | 25,200 | 55,500 |
| Kukup | 74.5 | ferry terminal | 4,100 | 13,000 |
| Tanjung Pelepas | 49.7 from JB | port | existing station | |
| Seri Alam | 29.5 from JB | junction | 86,500 | 420,400 |
| Pasir Gudang | 38.5 from JB | local | existing station | |
| Bandar Penawar | 72.6 by the river crossing | local, shared with line 4 | 7,800 | 10,800 |
| Desaru | 77.1 by the river crossing | resort | 1,100 | 9,800 |

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves under 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Skudai - Pontian | 31.0 | 41.4 | 33.1 | 1,267 / 351 | 5% | 7 m |
| Pontian - Kukup | 18.7 | 21.0 | 20.5 | 1,236 / 220 | 1% | 0 m |
| **West arm, new track** | | **62.4** | **53.6** | **2,503 / 571** | | |
| Seri Alam - Bandar Penawar | 38.4 | 47.8 | 43.1 | 741 / 90 | 5% | 6 m |
| Bandar Penawar - Desaru | 4.4 | 6.6 | 4.5 | 53 / 31 | 11% | 3 m |
| **Desaru by river crossing** | | **54.4** | **47.6** | **794 / 121** | | |
| Seri Alam - Kota Tinggi | 25.3 | 39.1 | 28.4 | 1,210 / 131 | 8% | 10 m |
| Kota Tinggi - Bandar Penawar | 41.1 | 47.2 | 42.2 | 759 / 66 | 3% | 6 m |
| Bandar Penawar - Desaru | 4.4 | 6.6 | 4.5 | 53 / 31 | 11% | 3 m |
| **Desaru by Kota Tinggi** | | **92.9** | **75.1** | **2,022 / 228** | | |

**Existing track, as recorded in the game's map:**

| Section | Km | Track |
|---|---|---|
| JB Sentral - Kempas Baru | 9.9 | double, electrified |
| Kempas Baru - Tanjung Pelepas | 39.8 | first 7.6 km double and electrified; then single freight track with one 31.7 km stretch without a loop |
| Kempas Baru - Pasir Gudang | 28.6 | single, not electrified |

**Reaching Desaru**

| | River crossing | By Kota Tinggi |
|---|---|---|
| New track from Seri Alam | 47.6 km | 75.1 km |
| JB Sentral - Desaru | 77.1 km, 89 minutes | 104.6 km, 116 minutes |
| Riders a day, low / central / high | 175 / 288 / 572 | 186 / 307 / 609 |
| Main difficulty | about 2.3 km of open water | 27.5 km more track |
| Side benefit | shorter trips | serves Kota Tinggi and shares cost with line 4 |

The Kota Tinggi route carries as many people, avoids a very large bridge and helps line 4. It is the recommended first choice. The river crossing stays an option for later.

**Former alignments.** None was found for the new sections.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| A | Loops on the port line and stops at Skudai | Uses existing track; helps freight at once |
| B | JB - Pontian, 33.1 km of new track | Shared with line 2, stage C |
| C | Pontian - Kukup, 20.5 km | Ferry terminal; a bus may do the job |
| D | Seri Alam - Kota Tinggi, 28.4 km | Same as line 4, stage A1 |
| E | Kota Tinggi - Bandar Penawar - Desaru, 46.7 km | Resort and Pengerang workers; a bus from Kota Tinggi comes first |

Pasir Gudang passenger trains and halts belong to the game's existing Act 1. This line should not change that story.

## 3. Terrain, water and sensitive areas

- **West:** flat, wet farmland. Near Kukup the route ends about 0.4 km from the Pulau Kukup park shown on the map. The terminal should stay on the town side.
- **Port line:** passes the Pulai river mangroves. New loops should stay inside the existing railway land.
- **East:** low hills and the wide Johor River. The existing road bridge there is 1,708 m long with a 500 m main span (**U**, [Structurae](https://structurae.net/en/structures/sungai-johor-bridge)). It shows the scale of a railway crossing.
- **Settlement:** the river route passes about 1.7 km from a village the map names Kampung Orang Asli Sungai Layau.
- **Floods:** Kota Tinggi has a history of river floods (**U**, general reports; no level found).

## 4. Permits and approvals

The eight stages, the federal steps and their sources are in [line 1, section 4](01-cross-johor.md#4-permits-and-approvals). They apply here because the federal land transport law covers the whole Peninsula (**S**, [Act 715](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019). What differs on this line:

- **State land:** only Johor is involved, which is simpler than most other lines.
- **Time before construction (E):** 1 to 2 years for Stage A, 3 to 5 for B to E.
- **Port:** agreement with the port and the freight operator before passenger trains share the track (**I**).
- **River crossing:** clearance for ships from the marine authority (**E**).

## 5. Residents and communities

All people and groups below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| Port and factory workers | A cheaper trip to work | Trains that miss shift changes | Shift-time trains, buses inside the port |
| Freight customers | More loops, fewer waits | Passenger trains taking their time slots | Guaranteed freight times |
| Kukup seafood and ferry traders | More visitors | Loss of parking, crowds at weekends | Small terminal, bus trial first |
| Sungai Layau residents (Orang Asli village) | Unknown; ask first | Loss of land, river access and quiet | Route by Kota Tinggi, or no railway if they refuse |
| Resort staff at Desaru | A way to reach work without a van | Trains timed only for tourists | Early and late trains |

## 6. Land acquisition and trade-offs

- The west arm has 571 buildings within 50 m of the new route, against 2,503 beside the road.
- The Kota Tinggi route has 228 within 50 m, against 2,022 beside the road. The river route has 121 against 794.
- Skudai is fully built up, so the junction with the Pontian line is the hardest piece of land on the west side.
- **Trade-off:** loops for the port need little land and help every train. They give more for the money than a new branch.

## 7. Funding, costs, income and risk

Construction is **E**, at RM25m (**I**) to RM46m (**U**, method in line 1) per km of single track, without trains or land.

| Stage | New track, km | Low | High |
|---|---|---|---|
| B Skudai - Pontian | 33.1 | RM0.8bn | RM1.5bn |
| C Pontian - Kukup | 20.5 | RM0.5bn | RM0.9bn |
| D Seri Alam - Kota Tinggi | 28.4 | RM0.7bn | RM1.3bn |
| E Kota Tinggi - Desaru | 46.7 | RM1.2bn | RM2.1bn |
| Alternative to D and E: river crossing | 47.6 | RM1.2bn | RM2.2bn |

- The river figure leaves out the extra cost of about 2.3 km of long bridge.
- Three loops for Stage A would cost about RM54m at the game's RM18m each (**I**, `works.ts`).

**Running, from the game's own formula:**

| Service tested | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip | Trains, without spares |
|---|---|---|---|---|---|
| Four direct routes, hourly each, with 3 port loops | 362 / 599 / 1,161 | RM0.56-1.7m | RM108m | RM250-810 | 13 |
| Two through services and a JB shuttle, with 3 port loops | 239 / 397 / 814 | RM0.30-1.0m | RM113m | RM380-1,300 | 17 |
| Four direct routes, port line as it is today | 372 / 615 / 1,193 | RM0.56-1.8m | RM118m | RM270-860 | 16 |
| Two western routes only, with 3 port loops | 202 / 334 / 697 | RM0.28-1.0m | RM53m | RM210-720 | 6 |
| Desaru by river, alone | 175 / 288 / 572 | RM0.30-0.92m | RM37m | RM170-580 | 4 |
| Desaru by Kota Tinggi, alone | 186 / 307 / 609 | RM0.32-1.0m | RM53m | RM240-780 | 6 |

- In the first four rows Desaru trains use the river crossing.
- Riders who change trains count once on each service, so the two-service result is, if anything, flattering.
- **Port demand:** the Tanjung Pelepas trains drew 73 / 120 / 248 riders a day. The formula knows residents, not workers, and no count of port workers' travel was found. Hotels at Desaru and the ferry at Kukup are missing in the same way.

## 8. Rolling stock

- Four direct routes with loops need 13 trains; two through services need 17, because long single-track trips wait more.
- Diesel units are needed west of Skudai and on the Pasir Gudang line. Two or four cars are enough: the busiest train carries fewer than 20 people in the central case.
- Freight locomotives and wagons stay with the existing freight operation.
- **Depot:** Kempas Baru is the natural place for all four routes.

## 9. Construction

- **Stage A:** three loops, signals and a platform at the port, built between freight trains. 1 to 2 years (**E**).
- **Skudai junction:** work beside a live main line, mostly at night. Mistakes here delay the whole of southern Johor.
- **Pontian and Kukup:** soft ground, as on line 2. 3 to 5 years.
- **Desaru:** 4 to 6 years by Kota Tinggi, 5 to 8 with the river bridge (**E**).
- **Invented firms:** Selat Rail Systems (signals, reliable), Bakau Civil (cheap, careless near mangroves).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Kempas Baru | Platforms where trains stand on opposite sides, step-free | City buses |
| Skudai | New, 2 platforms at the junction | University, hospital, housing |
| Pontian | Shared with line 2 | Town, coast |
| Kukup | Small terminal | Ferry walk, village |
| Tanjung Pelepas | 1 platform outside the port gate | Shuttle inside the port |
| Kota Tinggi, Bandar Penawar | Shared with line 4 | Town, Pengerang |
| Desaru | 1 or 2 platforms | Hotel shuttles |

## 11. Staff

All figures **I**, using about 4 to 5 drivers per train in service. Pay is blank because no source was found.

| Stage | Drivers | Station and train staff | Control | Track and train upkeep | Community and land |
|---|---|---|---|---|---|
| A and port trains | 12-15 | 19-28 | 6-10 | 18-29 | 4-8 |
| B and C | 12-15 | 19-28 | 6-10 | 22-36 | 4-8 |
| D and E | 24-30 | 33-48 | 6-10 | 34-56 | 4-8 |

The control room needs 2 to 4 extra people once all branches share Kempas Baru.

## 12. Operations

**Two ways to run it**

| | Four direct routes | Two through services |
|---|---|---|
| Pattern | Each branch runs to JB Sentral | Kukup - Pasir Gudang and Port - Desaru, with a JB shuttle |
| Riders a day, central | 599 | 397 |
| Trains between Kempas Baru and JB, each way a day | 64 | 32 |
| Average waiting at loops per trip | 7 to 42 minutes | 53 to 77 minutes |
| Change needed for JB | none | yes, across the platform |

Both columns include the three port loops.

- **Why direct wins here:** most passengers want JB. Through trains spend longer on single track, so one late train affects both arms.
- **When through trains may win:** if the track between Kempas Baru and JB is full, or if many people work across the city.
- **Freight:** give freight fixed times on the port line. The game's freight share of the port line needs checking before passenger trains are sold there.
- **Delays spreading:** a train late at one loop delays the train waiting for it. Four routes meeting at Kempas Baru can pass a delay from Pontian to Desaru. Spare minutes at Kempas Baru limit this.
- **Connections:** main-line trains at Kempas Baru, line 2 at Pontian, line 4 at Bandar Penawar.

## 13. Quests and choices

1. **Shift Change.** Port worker Kumaresan Raju shows that no train fits the 7 am shift.
   - *Choice:* add a loop, move a freight train, or run a staff bus.
   - *Consequence:* moving freight costs income; the bus works at once; the loop helps everyone later.
   - *Follow-up:* the next shift change shows whether workers switched.
2. **Four Lines, One Platform.** Controller Goh Pei Shan has two late trains and one free platform.
   - *Choice:* hold the connection, send the first train, or turn one back early.
   - *Consequence:* each choice moves the delay to a different group of passengers.
   - *Follow-up:* a new timetable can prevent it.
3. **The Kukup Bus (the non-rail option).** Ferry agent Noraini Bakar asks for a bus timed to the boats.
   - *Choice:* a timed bus from Pontian, a railway, or both in turn.
   - *Consequence:* the bus costs far less and can change with ferry times.
   - *Follow-up:* if the bus fills, Stage C can be proposed.
4. **Across the Johor.** Engineer Vincent Tan loves the big bridge. Villagers at Sungai Layau have not been asked.
   - *Choice:* talk first, use the Kota Tinggi route, or start the design.
   - *Consequence:* starting without them brings objections and delay.
   - *Follow-up:* their answer decides which route stays open.

## 14. Data model needs, gaps and decisions

**Data model needs** (beyond those in line 1): workers as a source of trips; new loops on lines without a station; a map junction at Skudai; freight times that passenger trains cannot take; cross-platform changes with a lower penalty than ordinary ones; delays passed between routes at a junction.

**Gaps:** port worker numbers; Desaru visitor numbers; freight trains a day on the port line; bridge costs.

**Conflicts**
- Pontian track is shared with line 2, and Kota Tinggi track with line 4. Each should be built once.
- The brief asks for passenger trains to the port, but the port line is freight-only and has no loop for 31.7 km.
- The Pasir Gudang line is the subject of Act 1, so its halts and quests must stay as they are.

**Decided by the owner, 24 December 2026** (recommended choices accepted)

1. Four direct routes are the default. Through trains are the player's option.
2. Desaru goes by Kota Tinggi. The river bridge is kept for later.
3. The port line gets its passing loops before passenger trains start.
