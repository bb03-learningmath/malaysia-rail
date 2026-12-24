# 1. Cross-Johor Line

**Batu Pahat - Ayer Hitam - Kluang - Kahang - Mersing - Mersing Jetty**

Draft for review, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** With today's ridership formula, this line carries about 100 to 300 riders a day west of Kluang and 30 to 85 east of it. Fares cover less than 2% of running costs. The formula leaves out feeder buses and ferry passengers, which matter here. Until those exist in the game, a timed bus is the better choice between Kluang and Mersing, and the western half needs a public-service reason to be built.

![Route map and ground profile](01-cross-johor-map.png)

## Labels

| Label | Meaning |
|---|---|
| **S** sourced | Read in the linked source, or measured from the linked map data |
| **E** estimated | Worked out from sourced facts, with the method given |
| **I** invented | Made up for play |
| **U** unverified | Seen only in a search summary; the linked page was blocked or not opened |

Distances, building counts and heights are **E** throughout: they are measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) (roads, buildings and protected areas, largely © OpenStreetMap contributors, ODbL) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) along a computer-drawn route. Nobody has surveyed it.

## 1. Route, stations and distances

| Station | Km from Batu Pahat | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| Batu Pahat | 0 | regional | 84,600 | 208,100 |
| Parit Raja (suggested extra stop, **I**) | 24.4 | halt | 24,700 | 76,500 |
| Ayer Hitam | 34.9 | local | 13,300 | 41,600 |
| Kluang | 57.4 | interchange | 88,200 | 161,400 |
| Kahang | 100.4 | local | 5,400 | 7,300 |
| Mersing | 142.0 | regional | 18,200 | 33,300 |
| Mersing Jetty | 142.8 | halt | 18,300 | 33,300 |

- Population is **E**: the game's settlement grid scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet) (Batu Pahat 513,400, Kluang 336,400, Mersing 81,700). The 8 km circles overlap, so they cannot be added up.
- Parit Raja is not in the brief. It has the university (UTHM) and more people nearby than Ayer Hitam.
- Both arms reach Kluang from the north. A train running through from Batu Pahat to Mersing would reverse there. The plan uses two services that meet at Kluang instead.

### Road corridor against new route

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves tighter than 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Batu Pahat - Parit Raja | 19.8 | 21.6 | 24.4 | 923 / 346 | 3% | 1 m |
| Parit Raja - Ayer Hitam | 10.1 | 10.9 | 10.5 | 630 / 464 | 4% | 4 m |
| Ayer Hitam - Kluang | 19.7 | 21.7 | 22.5 | 489 / 162 | 4% | 3 m |
| Kluang - Kahang | 32.2 | 36.5 | 43.0 | 668 / 29 | 15% | 6 m |
| Kahang - Mersing | 40.0 | 50.7 | 41.6 | 540 / 36 | 9% | 4 m |
| Mersing - Jetty | 0.8 | 0.9 | 0.8 | 141 / 80 | 26% | 0 m |
| **Total** | | **142.3** | **142.8** | **3,391 / 1,117** | | |

Both options were tested at a steepest gradient of 1.25% and a tightest curve of 300 m (**I**, chosen for this draft). The new route is almost all gentler than 300 m curves; the road is not.

- **West of Kluang**, neither option is clean. The new route avoids most frontage but passes closer than 20 m to about 380 buildings, against 270 for the road's centreline.
- **Kluang - Kahang** is the hardest choice. The new route is 6.5 km longer and passes about 1 km from a mapped Orang Asli village. The road is shorter and 6.6 km from that village, but it has tight curves and many more homes.
- **Kahang - Mersing** favours the new route: 9 km shorter, few buildings. It misses FELDA Nitar by 3.6 km, while the road passes through it.
- Going through Jemaluang instead of Nitar makes Kahang - Mersing 61.6 km on a new route, or 68.6 km by road, of which 11.8 km crosses the wildlife reserve. This draft does not use it.

**Former alignments.** No source was found for any earlier railway on this route. A search summary says an extension of the Muar State Railway towards Batu Pahat was proposed but not completed (**U**, [Wikipedia](https://en.wikipedia.org/wiki/Muar_State_Railway)). That belongs with line 2.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| 0 | Timed bus Kluang - Kahang - Mersing Jetty | It uses the existing road and can start within months |
| A | Railway Batu Pahat - Kluang, 57.4 km | It joins the line's two largest towns and gives Batu Pahat a train to KL and JB |
| B | Railway Kluang - Mersing, 84.6 km | Only if Stage 0 shows steady demand and the flood and land studies pass |
| C | Jetty extension, 0.8 km | Optional: a covered walkway or a shuttle does the same job |

The game should let the player stop after any stage. Staying at Stage 0 for good counts as a success if people can make their trips.

## 3. Terrain, water and sensitive areas

- **Low, soft ground.** Of the first 24 km, 61% lies below 10 m, and the real figure is probably higher because the terrain data includes some tree and roof height. Studies around Batu Pahat describe peat over soft clay, and settling roads (**U**, [one of several UTHM papers](https://publisher.uthm.edu.my/periodicals/index.php/rtcebe/article/download/14951/6139/115121)). Peat depth on this route is unknown.
- **Rivers crossed:** Simpang Kanan (km 9) and Bekok (km 18) in Stage A. Mengkibol (km 65), Sembrong Kecil (km 85), Selai (km 87), Sembrong (km 107), Lenggor (km 122), Tambang (km 125) and Mersing (km 140) in Stage B. Smaller drains are not listed.
- **Floods.** Reports describe the Kahang road under about 0.25 m of water in November 2024 (**U**, [The Star](https://thestar.com.my/news/nation/2024/11/29/floods-two-roads-in-kluang-closed-to-light-vehicles)) and evacuations in Mersing in December 2025 (**U**, [The Star](https://www.thestar.com.my/news/nation/2025/12/17/flood-victim-numbers-rise-in-mersing-johor)). Stages 0 and B share this risk.
- **Protected land.** The route crosses none on the map, but passes about 100 m from the Endau - Kota Tinggi wildlife reserve and 1.7 km from the Gunung Arong forest reserve. Boundaries need checking against official maps.
- **Elephants.** Conflicts are reported almost daily in Johor (**U**, [The Star, 27 November 2026](https://www.thestar.com.my/news/nation/2026/11/27/daily-human-elephant-conflicts-in-johor)), and a car hit an elephant in Mersing district in 2024 (**U**, [Malay Mail](https://malaymail.com/news/malaysia/2024/09/23/narrow-escape-for-teacher-after-car-crashes-into-elephant-in-mersing-fate-of-animal-unknown/151370)). Stage B needs crossings, night speed limits and an animal survey before the route is fixed.

## 4. Permits and approvals

This uses the eight stages in `DESIGN.md`. All durations are **E** or **I**, except the three-month objection window and the opening notice.

| # | Game stage | On this line | Months |
|---|---|---|---|
| 1 | Feasibility and sites | Demand, ground, flood and wildlife studies | 9-18 |
| 2 | Early talks | Two rounds, before a route is drawn | 6-12 |
| 3 | Submission | Railway scheme sent to the regulator; the federal Minister may give conditional approval (**S**, [Act 715 ss.83-84](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019) | 4-9 |
| 4 | Public display | Objections close three months after the last newspaper notice; the Minister then approves, rejects or orders a rethink (**S**, same Act, s.84) | 3, then 2-6 to decide |
| 5 | Environment | New railway routes are reported to need an assessment with public display (**U**, [ECRL assessment](https://govdocs.sinarproject.org/documents/ministry-of-natural-resources-and-environment/eia-reports/east-coast-rail-link-phase-2-project/4-ecrl-phase-2-eia-chapter-1-3.pdf)) | 9-18 |
| 6 | State land | Johor handles land; acquisition is lot by lot, or by agreement (**S**, same Act, s.88) | 12-30 |
| 7 | Funding and permits | Federal and state shares, council permits, road and river agencies | 6-18 |
| 8 | Safety inspection | At least three months' notice before opening, then an engineer's report and the Minister's approval (**S**, same Act, ss.102-103) | 3-6 |

Some stages overlap. A realistic total before construction is 3 to 6 years for Stage A and 4 to 7 for Stage B (**E**). A later change of route may need a fresh display (**S**, ss.85-86). Stage 0 needs a bus licence, not a railway scheme.

## 5. Residents and communities

All people, groups and the village named below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| Batu Pahat traders and homeowners | Customers, trips without a car | Demolition, noise, a railway cutting streets | End the line at the town edge, with a feeder bus |
| Smallholders on low ground west of Ayer Hitam | Nearby station | Split plots, blocked drains, flooding from embankments | Culverts, short viaducts, farm crossings, land swaps |
| Students and staff at Parit Raja | Cheap frequent trips | Little, unless fares or safety are poor | Halt within walking distance |
| Settlers around Nitar | Access to hospital and work | The new route passes them by | Keep a bus through Nitar even after Stage B |
| Kampung Sungai Rengas (invented Orang Asli village, Kahang area) | Possibly bus access; ask first | Loss of ancestral land, graves, forest and water; decisions made without them | Move the route, take the road corridor, or do not build |
| Jetty workers and boat operators | Steadier arrivals | Lost parking income, construction in season | Build outside the season, keep parking |

- **Consultation comes before the route.** The two mapped Orang Asli villages nearest Stage B are about 1 km and 5 km from the new route. Customary land can reach far beyond the houses, so distance does not show that land is unaffected.
- Courts have recognised Orang Asli customary land rights in Johor (**U**, [Malaysiakini](https://www.malaysiakini.com/news/374073)). In the game a village can refuse, propose another route or go to court, and each is a valid result.
- **Compensation and appeals:** offers cover land, crops, buildings and lost income. An owner can contest the amount. The player sees each claim and the reason for it.
- Skipping talks saves up to a year at first. It raises the later chance of a court case or a forced change of route (**I**).

## 6. Land acquisition and trade-offs

- A 20 to 40 m strip along 142 km takes roughly 280 to 570 hectares (**E**: length times width), plus stations and a depot.
- About 1,100 buildings stand within 50 m of the new route, 970 of them in Stage A. Many would keep their land but hear the trains.
- A road reserve is not free land. Shops, pipes, drains and customary claims can all lie inside or beside it.
- **Trade-off at Batu Pahat:** 37 of the buildings closest to the line are in its first 2 km. A town-edge station avoids most of them and makes every passenger's trip longer.

## 7. Funding, costs, income and risk

**Construction (E, not including trains or land):**

| | Low | High |
|---|---|---|
| Per km, single track, no overhead wire | RM25m (**I**) | RM46m |
| Stage A | RM1.4bn | RM2.6bn |
| Stages B and C | RM2.1bn | RM3.9bn |

The high figure divides a reported RM8.9bn by the 192 km of the Gemas - Johor Bahru project (**U**, [The Star, 12 December 2025](https://www.thestar.com.my/business/business-news/2025/12/12/sipp-ytl-jv-hands-over-rm89bil-railway-job-to-govt)). That line is electrified double track, so single track should cost less, though soft ground could use up the saving. No Malaysian price for new single track was found.

**Running, from the game's own model:**

| Service | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip |
|---|---|---|---|---|
| Stage A, hourly train | 96 / 160 / 296 | RM0.2-0.6m | RM31m | RM280-880 |
| Stage B, train every 2 hours | 31 / 50 / 84 | RM0.1-0.3m | RM28m | RM910-2,480 |
| Stage 0, bus every 2 hours | not modelled yet | not modelled yet | RM1.0-1.3m | unknown |

- Method (**E**): the new stations and track were added to a copy of the game, and its ridership formula was run with the southern shuttle fare. Low cuts all travel by 40%. High doubles how far people will come to a station, as a stand-in for feeder buses. Costs use `balance.ts`.
- More trains do not fix this. Going from 16 to 32 trains a day each way left Stage A ridership flat, because the extra trains were held longer at crossing points.
- **Missing upside:** the model has no ferry passengers. Mersing district reportedly had over 360,000 tourists by August 2025 (**U**, [Malay Mail](https://www.malaymail.com/news/malaysia/2025/11/17/johor-paradise-in-peril-mersing-struggles-as-tourism-boom-hits-reefs-and-locals-wallets/198633)), about 1,500 a day. If 2 to 10% used the link, that adds 30 to 150 riders a day in season (**E**).
- Bus cost: 3 to 4 buses including a spare, at RM327,000 per bus a year. That rate is RM78.5m over five years for 48 buses in Kota Setar (**S** for the contract, [Minister's speech, 2025](https://www.mot.gov.my/en/YBM%20Speeches/Year%202025/TEKS%20UCAPAN%20BAS.MY%20KOTA%20SETAR%5B%20latest%29%20%5D.pdf)).
- **Funding choices:** federal grant, state share, loan, or station land income. A loan cannot be repaid from fares, and the game should warn the player before they sign.

## 8. Rolling stock

| Option | Use | Against |
|---|---|---|
| Lease two-car diesel units | Best fit for the expected loads | The game has no such type at 90 km/h yet |
| Existing four-car diesel shuttle | Available in the game now | 220 seats, when the busiest train carries about 5 to 20 people |
| Existing rural railcar, 60 km/h | Cheapest: Stage A costs RM20m a year | 20 minutes slower and about 30% fewer riders |
| Refurbished units | Sooner than new ones | More breakdowns |

- Stage A needs 3 trains hourly; Stage B needs 2 every two hours. Add 1 spare each (**E**).
- Lead times: lease 6 to 18 months, refurbish 12 to 24, new 30 to 48 (**I**).
- Depot: light servicing and fuelling at Kluang, with heavy work at the game's existing Gemas or Kempas Baru depot.

## 9. Construction

- **Km 0-35, soft ground:** surcharge with drains is cheap but needs 12 to 24 months to settle. Piled embankment is faster and dearer. A viaduct is dearest and keeps drains open (**E**).
- **Km 35-57 and 57-135, rolling ground:** cuttings and banks up to about 6 m.
- **Km 135-143, Mersing river plain:** keep the line above flood level with wide openings. A solid bank could push water into homes.
- **Roads:** the route meets about 120 mapped road segments in Stage A and 20 in Stage B. Dual carriageways count twice. Main roads need bridges; small lanes can be grouped onto shared crossings, and none should close without a replacement.
- **Main materials:** rail, sleepers, ballast, fill, culverts and bridge beams. Fill is the likely bottleneck in the west.
- **Delays:** the northeast monsoon, late land, settling banks, animal movements and work beside the live line at Kluang.
- **Duration:** Stage A 3 to 5 years, Stage B 4 to 6 (**E**).
- Invented firms: Bina Selat Rail (cheap, often late), Teguh Jati Engineering (reliable, expensive), Rimba Timur Works (good on floodplains, small).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Batu Pahat | New, 2 platforms, bus bays | Town, hospital, coast to Senggarang; later line 2 |
| Parit Raja | New halt, 1 platform | Campus loop |
| Ayer Hitam | New, 2 platforms and a passing loop | Yong Peng, Machap |
| Kluang | Upgrade: extra platform, step-free link | Town, hospital, Simpang Renggam |
| Kahang | New, 2 platforms and a passing loop | Villages, by request where wanted |
| Mersing | New, 2 platforms, high ground if possible | Town, hospital, Nitar, Jemaluang |
| Mersing Jetty | Covered walk, shuttle or 1-platform halt | None |

Class follows function, as in `DESIGN.md`. Platforms of 50 to 80 m fit the short trains and can be lengthened later. No tiny halt is staffed all day.

## 11. Staff

All figures **I**. Pay is left blank because no source was found.

| Role | Stage 0 | Stage A | Stage B adds | Training |
|---|---|---|---|---|
| Bus drivers | 6-9 | feeder contract | - | 1-2 months |
| Train drivers | - | 10-14 | 8-12 | 12-18 months |
| Conductors and station staff | 1-2 | 18-28 | 12-18 | 2-3 months |
| Control and signals | - | 6-8 | 2-4 | 6-12 months |
| Track and train maintenance | contract | 20-30 | 25-35 | 6-24 months |
| Community and land officers | 1-2 | 4-6 | 4-6 | hire early |

## 12. Operations

- **Stage A:** hourly, 05:30 to 21:30, 53 minutes including 6 minutes waiting at loops.
- **Stage B:** every two hours, about 77 minutes including 9 at loops.
- **Stage 0 bus:** 87 km by road, 95 to 115 minutes (**E**, at 45 to 55 km/h). The train would save only 20 to 40 minutes.
- **Kluang:** the cross-line trains arrive 8 to 12 minutes before the main-line train and leave 8 to 12 minutes after it. The game's opening timetable has only 4 KL - JB expresses each way, so those few trains decide the pattern.
- **Loops:** at Ayer Hitam and Kahang, plus one midway in each long gap. In the test, a loop every 22 km gave Stage A the same journey time as one every 11 km.
- **Jetty:** ferry times change with tides, and monsoon sailings are fewer (**U**, [ticket site](https://www.busonlineticket.com/?p=23796)). Use a table of sailings by date. When boats are cancelled, tell passengers at Kluang, hold the last trip back, and accept tickets the next day.
- **Maintenance:** night track work, drain and culvert checks before November, settlement checks in the west every month for the first two years.

## 13. Quests and choices

These suit Act 2 and use the existing quest format. They need feeder buses, approvals and construction first. All characters are invented.

1. **The Last Boat.** Farah Idris runs a guesthouse and loses guests who miss the ferry.
   - *Choice:* timed bus, later ferry deal, or a train promise.
   - *Consequence:* the bus helps within months; the promise costs trust if Stage B is never built.
   - *Follow-up:* a storm cancels boats, and the player decides who pays for the night.
2. **Water Finds a Way.** Farmer Lim Ah Seng shows old flood marks on the cheap embankment route.
   - *Choice:* solid bank, bank with wide culverts, or viaduct.
   - *Consequence:* a solid bank floods the farms upstream in a wet year.
   - *Follow-up:* the drainage records become evidence for or against the player.
3. **Ask First.** Tok Batin Senin of Kampung Sungai Rengas asks why pegs have appeared near the graves.
   - *Choice:* stop and listen, move to the road corridor, or press on.
   - *Consequence:* pressing on brings a court case. If the village refuses, the player keeps the bus or finds another route.
   - *Follow-up:* the village may ask for a clinic bus, or for nothing at all.
4. **Bus or Rails? (the non-rail option)** Auditor Kavitha Nair compares two years of bus figures with the cost of Stage B.
   - *Choice:* build, improve the bus, or wait.
   - *Consequence:* a better bus gives full quest credit and leaves money for Stage A or another town.
   - *Follow-up:* Kavitha returns after five years with the results.

## 14. Data model needs, gaps and questions

**Data model needs**

| Need | Why |
|---|---|
| Population cells away from existing stations | `cells.json` stops about 8 km from today's stations, so Batu Pahat and Mersing count as empty |
| Planned nodes, edges and stations with a stage | `changes` can record what is built; a proposal with several routes needs a home |
| Bus services, stops and vehicles | Stage 0 cannot be modelled; `TripLeg` allows only `walk` and `train` |
| Ferry sailings by date, tide and weather | Jetty connections |
| Visitor demand by season | Island tourists are not residents |
| Flood level, soil and drainage per section | Embankment choices |
| Land lots, claims, consultation and court status | Sections 5 and 6 |
| Hold time for a connection | Kluang and the jetty |
| Depot at Kluang, and a two-car 90 km/h diesel unit | Section 8 |

**Gaps in the brief or design**

- `docs/design-additions.md` does not exist on `main`; its content appears to be in `DESIGN.md`.
- `docs/research/` was not merged when this was written, so facts here link to their original sources.
- `DESIGN.md` has no rule for replacing a planned railway with a permanent bus and still finishing the project.
- Not found: peat depth, flood levels, jetty passenger counts, railway pay, and the official form of the environmental rules.

**Questions for you**

1. Should Parit Raja be a stop? I recommend yes.
2. Should the line end at Mersing town, with a covered walk to the jetty? I recommend yes, with the rail extension as an option.
3. For Kluang - Kahang, should the default be the road corridor or the new route? I recommend showing both and fixing neither until the consultation is played.
4. May a permanent bus count as completing Stage B? I recommend yes.
5. Is this the right length and level of detail for the other five lines?
