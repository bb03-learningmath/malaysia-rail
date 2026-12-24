# 2. West Coast Line

**JB - Pontian - Batu Pahat - Muar - Melaka - Port Dickson - Seremban, with Tampin - Melaka**

Reviewed, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** The full line carries the second-highest ridership of the six in the game's formula: about 1,200 riders a day, 840 to 2,170 across the range. It is also the longest, and fares still cover only 2 to 5% of running costs. The short stages at each end give more riders for their cost than the middle does, so they come first.

![Route map](02-west-coast-map.png)

Labels, measuring method and test assumptions are the same as in [line 1](01-cross-johor.md#labels): **S** sourced, **E** estimated, **I** invented, **U** unverified. Distances, building counts and heights are **E**, measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Population is **E**, scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet).

## 1. Route, stations and distances

| Station | Km | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| Kempas Baru | 0 | interchange | 104,700 | 679,300 |
| Skudai | about 11, on the existing freight line | local | 83,500 | 543,300 |
| Pontian | 44 | regional | 25,200 | 55,500 |
| Ayer Baloi | 60 | halt | 5,900 | 25,600 |
| Benut | 72 | halt | 6,400 | 25,000 |
| Rengit | 87 | halt | 9,300 | 30,300 |
| Senggarang | 101 | halt | 8,400 | 29,300 |
| Batu Pahat | 129 | regional | 82,300 | 202,300 |
| Parit Jawa | 164 | halt | 8,900 | 35,700 |
| Muar | 182 | regional | 74,300 | 171,500 |
| Merlimau | 203 | local | 25,200 | 58,100 |
| Melaka | 227 | hub | 145,500 | 476,800 |
| Port Dickson | 295 | regional | 16,700 | 63,600 |
| Seremban | 330 | interchange | existing station | |

- Trains start at JB Sentral, about 10 km before Kempas Baru, and use the existing freight line to Skudai.
- Kilometres are rounded and follow the new route.

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves under 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Skudai - Pontian | 31.0 | 41.4 | 33.1 | 1,267 / 351 | 5% | 7 m |
| Pontian - Ayer Baloi | 12.2 | 12.5 | 16.3 | 929 / 165 | 2% | 0 m |
| Ayer Baloi - Benut | 11.5 | 12.0 | 11.9 | 934 / 95 | 1% | 0 m |
| Benut - Rengit | 13.0 | 13.3 | 14.5 | 707 / 113 | 0% | 0 m |
| Rengit - Senggarang | 12.9 | 13.4 | 13.8 | 866 / 81 | 2% | 0 m |
| Senggarang - Batu Pahat | 17.9 | 21.6 | 28.6 | 822 / 155 | 9% | 0 m |
| Batu Pahat - Parit Jawa | 33.9 | 37.6 | 34.9 | 2,562 / 173 | 2% | 0 m |
| Parit Jawa - Muar | 12.8 | 13.0 | 18.3 | 1,305 / 259 | 2% | 0 m |
| **Skudai - Muar** | | **164.8** | **171.4** | **9,392 / 1,392** | | |
| Muar - Merlimau | 19.4 | 22.6 | 20.7 | 1,641 / 259 | 5% | 0 m |
| Merlimau - Melaka | 21.3 | 23.4 | 23.4 | 2,120 / 459 | 4% | 1 m |
| Melaka - Port Dickson | 60.6 | 77.8 | 68.7 | 3,017 / 290 | 10% | 7 m |
| **Muar - Port Dickson** | | **123.8** | **112.8** | **6,778 / 1,008** | | |

**Road or new route.** The coast road is straight and level but lined with buildings, so widening it for a railway would affect about eight times as many as the new route. The new route runs 1 to 5 km inland, which puts small towns at the end of a feeder bus.

**Former alignments**

| Old line | What the map shows | What is known |
|---|---|---|
| Seremban - Port Dickson | 34.7 km marked disused; 109 buildings within 20 m | Freight only from 1972 (**S**, [Wikipedia](https://en.wikipedia.org/wiki/Keretapi_Tanah_Melayu)). Closed in 2008 after an oil train derailed (**U**, [The Star, 2016](https://www.thestar.com.my/news/nation/2016/02/18/cargo-hub-planned-along-rail-line-pdseremban-track-upgrade-has-high-freight-and-passenger-potential)) |
| Tampin - Melaka | 29.8 km in 12 pieces, abandoned; 454 buildings within 20 m | Dismantled by Japanese forces in the Second World War (**S**, [Wikipedia](https://en.wikipedia.org/wiki/Pulau_Sebang)) |
| Muar State Railway | Not on the map | Ran 1890 to 1929; little remains (**S**, [Wikipedia](https://en.wikipedia.org/wiki/Muar_State_Railway)) |

The Port Dickson bed could largely be reused. The Melaka bed is a route idea, not a free corridor: homes stand on or beside much of it.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| A | Seremban - Port Dickson, 34.7 km on the old bed | Beach town and commuters reach the KL trains |
| B | Tampin - Melaka, about 33 km | Puts Melaka city back on the network |
| C | JB - Pontian, 33.1 km of new track | Commuter line into JB; shared with line 5 |
| D | Pontian - Muar, 138.3 km | Joins four towns to JB. Can open to Batu Pahat first |
| E | Muar - Port Dickson, 112.8 km | Closes the gap and allows the express |

Stages A, B and C are in the brief's order. Stage B gives the best result of the three for its cost, so the player may start there.

## 3. Terrain, water and sensitive areas

- **Soft, low coast.** Between Ayer Baloi and Rengit, 70 to 99% of the route lies below 10 m. UTHM studies describe settlement on the coast road at Rengit and Semerah (**U**, [one of several papers](https://publisher.uthm.edu.my/periodicals/index.php/rtcebe/article/download/14951/6139/115121)).
- **Drains.** The coast is cut by hundreds of farm drains (parit). An embankment that blocks them floods fields on the inland side.
- **Rivers:** Pulai, Pontian Besar, Benut, Batu Pahat, Muar, Kesang, Melaka, Linggi and others. The Batu Pahat, Muar and Linggi crossings are the largest and need boat clearance.
- **Protected land:** none crossed on the map. Mangroves near the Pulai and Linggi river mouths need checking.
- **Heritage:** central Melaka. The station is placed north of the old town, near the bus terminal, to stay out of it.

## 4. Permits and approvals

The eight stages, the federal steps and their sources are in [line 1, section 4](01-cross-johor.md#4-permits-and-approvals). They apply here because the federal land transport law covers the whole Peninsula (**S**, [Act 715](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019). What differs on this line:

- **State land:** Johor, Melaka and Negeri Sembilan each control their own land, so three states must agree.
- **Time before construction (E):** 2 to 4 years for Stage A, 3 to 6 for B and C, 4 to 7 for D and E.
- **Reopening Port Dickson:** whether a closed line needs a full new scheme is unknown.
- **Heritage:** a check with heritage officials before any work near central Melaka (**I**).

## 5. Residents and communities

All people and groups below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| People living on or beside the old Melaka bed | A nearby station | Losing homes built over decades; unclear land titles | New route on the outskirts, rehousing nearby before work starts |
| Coconut, palm and pineapple growers | Jobs, quicker trips to town | Blocked drains, split plots | Wide culverts, farm crossings, land swaps |
| Fishing villages | Visitors, access to clinics | River works, fewer landing places | Bridges with boat clearance, work outside main fishing months |
| Bus and van operators | Feeder contracts | Lost long-distance fares | Contracts to run feeders before trains start |
| Old-town residents in Melaka | Less car traffic | Crowds, vibration, higher rents | Station outside the core, shuttle buses, no track in the old town |

A family that has lived on railway land for many years has a real claim to be heard, even without a title. The game should show that history before it offers a choice.

## 6. Land acquisition and trade-offs

- The new route has about 2,400 buildings within 50 m between Skudai and Port Dickson, against about 16,000 beside the road.
- A 20 to 40 m strip over 284 km of new route takes roughly 570 to 1,140 hectares (**E**).
- **Trade-off in Melaka:** the old bed reaches closer to the city, but 454 mapped buildings lie within 20 m of it.
- **Trade-off on the coast:** a line further inland takes fewer homes and serves the small towns less well.

## 7. Funding, costs, income and risk

Construction is **E**, at RM25m (**I**) to RM46m (**U**, method in line 1) per km of single track, without trains or land.

| Stage | New track, km | Low | High |
|---|---|---|---|
| A Seremban - Port Dickson (price if rebuilt from scratch) | 34.7 | RM0.9bn | RM1.6bn |
| B Tampin - Melaka | 33 | RM0.8bn | RM1.5bn |
| C Skudai - Pontian | 33.1 | RM0.8bn | RM1.5bn |
| D Pontian - Muar | 138.3 | RM3.5bn | RM6.4bn |
| E Muar - Port Dickson | 112.8 | RM2.8bn | RM5.2bn |

Reusing the Port Dickson bed should cost less, but no Malaysian price for rebuilding a closed line was found.

**Running, from the game's own formula:**

| Service tested | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip | Trains, without spares |
|---|---|---|---|---|---|
| A, hourly | 46 / 57 / 78 | RM0.09-0.15m | RM19m | RM660-1,100 | 2 |
| B, hourly | 196 / 223 / 242 | RM0.35-0.44m | RM18m | RM200-250 | 2 |
| C, JB - Pontian, hourly | 163 / 271 / 573 | RM0.21-0.72m | RM27m | RM120-440 | 3 |
| C and D, JB - Muar, hourly | 315 / 522 / 1,087 | RM0.77-2.6m | RM96m | RM230-820 | 8 |
| Full line, hourly stopping train and 4 expresses each way | 844 / 1,225 / 2,173 | RM4.5-9.9m | RM195m | RM230-620 | 16 |

- Port Dickson is low because the formula counts residents only. Weekend beach visitors are missing, and they are the main reason to reopen it.
- The full line takes some riders from existing expresses. That loss was not separated out.
- **Risk:** building Stages D and E together commits RM6 to 12 billion before the demand is known.

## 8. Rolling stock

- Stage A needs 2 trains, B needs 2, C needs 3, C and D together 8, and the full service 16. Add 1 spare for every 8 trains, and at least 1 for each stage run separately.
- **Stopping trains:** two- or four-car diesel units. **Expresses:** diesel units with better seats; there is no overhead wire west of the main line.
- **Lease, refurbish or buy:** lease for A to C, then decide on new trains before D. Lead times are as in line 1.
- **Depots:** light servicing at Seremban and Kempas Baru, then a new depot near Batu Pahat or Muar for Stage D.

## 9. Construction

- **Coastal clay:** drained surcharge where there is time, piled embankment near bridges, short viaducts across the main drains.
- **Large bridges:** Batu Pahat, Muar and Linggi rivers. Each is 2 to 4 years of work and sets the opening date (**E**).
- **Old beds:** clear, survey the bridges, renew drainage, then lay track. Trees and buildings on the Melaka bed need a decision one by one.
- **Double track** only where the timetable proves it, starting between Skudai and Kempas Baru.
- **Duration (E):** A 2 to 3 years, B 3 to 5, C 3 to 5, D 5 to 8, E 5 to 8.
- **Invented firms:** Pesisir Marine Piling (skilled, booked up), Lorong Selatan Construction (cheap, weak on drainage).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Melaka | New hub, 3 or 4 platforms | Old town, hospitals, airport, industrial estates |
| Muar, Batu Pahat, Pontian | New, 2 platforms with a loop | Town, hospital, coast villages |
| Port Dickson | Rebuild, 2 platforms | Beach shuttle along the coast road |
| Merlimau | New, 1 or 2 platforms | Town, polytechnic, Jasin |
| Ayer Baloi, Benut, Rengit, Senggarang, Parit Jawa | Halts, 1 platform, loop at every second one | Timed bus to the town on the coast road |
| Seremban, Tampin, Kempas Baru | Extra platform or bay | Existing networks |

Expresses stop at Pontian, Batu Pahat, Muar, Melaka and Port Dickson, as in the brief.

## 11. Staff

All figures **I**, using about 4 to 5 drivers per train in service. Pay is blank because no source was found.

| Stage | Drivers | Station and train staff | Control | Track and train upkeep | Community and land |
|---|---|---|---|---|---|
| A | 8-10 | 11-16 | 6-10 | 14-24 | 4-8 |
| B | 8-10 | 11-16 | 6-10 | 14-22 | 4-8 |
| C | 12-15 | 19-28 | 6-10 | 16-26 | 4-8 |
| D adds | 20-25 | 50-76 | 6-10 | 51-84 | 4-8 |
| E adds | 32-40 | 34-48 | 6-10 | 50-80 | 4-8 |

## 12. Operations

- **Journey times from the test:** Seremban - Port Dickson 31 minutes, Tampin - Melaka 30, JB - Pontian 55, JB - Muar 3 h 13, and the full line 5 h 41.
- On one track, the express was no faster than the stopping train: it lost 82 minutes waiting at loops. It needs loops placed for it, or two passing sections of double track. This is a good puzzle for the player.
- Through trips from JB to KL stay faster on the main line. This line serves places along the coast, not end-to-end traffic.
- **Connections:** timed at Seremban, Tampin and Kempas Baru. In the test, holding a stopping train for a late main-line train passes the delay on to every loop.
- **Maintenance:** settlement checks on the coast, bridge inspections after high tides and floods, drains cleared before October.

## 13. Quests and choices

1. **The House on the Line.** Puan Rokiah Salleh's kitchen stands on the old Melaka track bed.
   - *Choice:* rehouse the row together nearby, move the route, or pay each family separately.
   - *Consequence:* separate payments are quicker and split the street; moving the route costs a year.
   - *Follow-up:* the neighbours decide whether to speak for or against Stage E.
2. **Weekend at the Beach.** Hotelier Daniel Pereira wants Port Dickson trains only on weekends.
   - *Choice:* daily commuter trains, weekend trains, or both with fewer weekday runs.
   - *Consequence:* weekend-only fills trains and leaves workers without a service.
   - *Follow-up:* a commuter group returns with a petition or a thank-you.
3. **Express Coach (the non-rail option).** Coach owner Suresh Maniam offers a timed coach from Muar and Batu Pahat to the main line.
   - *Choice:* contract the coach, build Stage D, or do both in turn.
   - *Consequence:* the coach serves the towns within months and can stay as the permanent answer.
   - *Follow-up:* its passenger counts decide whether Stage D is worth proposing.

## 14. Data model needs, gaps and decisions

**Data model needs** (beyond those in line 1): weekend and visitor demand; reuse of an old track bed with buildings on it; projects that cross three states; loops placed for a chosen timetable; an express that overtakes.

**Gaps:** price of rebuilding a closed line; condition of the Port Dickson bed; land titles on the Melaka bed; peat and clay depth.

**Conflicts**
- Lines 1 and 2 both serve Muar and Batu Pahat. The two should share stations. If both are built in full, they compete for the same riders.
- Stage C is the same track as line 5's Pontian arm. It must be built and paid for once.
- A bypass line from Senawang to Port Klang, reported in July 2026 (**U**, [NST](https://www.nst.com.my/amp/news/nation/2026/07/1493752/loke-senawang%E2%80%93port-klang-rail-bypass-spur-negri-economy)), may change the case for Stage A.

**Decided by the owner, 24 December 2026** (recommended choices accepted)

1. The short end stages come first, and Tampin - Melaka (Stage B) is the suggested start. The player may still open Port Dickson first.
2. The express starts only when it has places to overtake: loops set for it, or sections of double track.
