# 6. North West Coast Line

**KL - Setia Alam - Kapar - Kuala Selangor - Sekinchan - Sungai Besar - Teluk Intan - Sitiawan - Pantai Remis - Taiping**

Reviewed, 24 December 2026. Planning only: the line is invented and none of it is promised to the player.

**Main finding.** This line carries the most riders of the six: about 2,050 a day on the full route, 1,390 to 2,390 across the range. The best first step is a suburban service from KL through Shah Alam to Setia Alam and Kapar, which needs only 23.1 km of new track. Fares cover 2 to 6% of that service's running cost, and 10 to 15% on the full line.

![Route map](06-north-west-coast-map.png)

Labels, measuring method and test assumptions are the same as in [line 1](01-cross-johor.md#labels): **S** sourced, **E** estimated, **I** invented, **U** unverified. Distances, building counts and heights are **E**, measured from [Overture Maps, 16 December 2026 release](https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/2026-12-16.0/) and [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). Population is **E**, scaled to [DOSM 2026 district totals](https://storage.dosm.gov.my/population/population_district.parquet).

## 1. Route, stations and distances

| Station | Km | Class | People within 3 km | Within 8 km |
|---|---|---|---|---|
| KL Sentral | 0 | hub | existing station | |
| Shah Alam | 23.2 | existing, junction | 131,500 | 856,600 |
| Setia Alam | 33.8 | suburban | 71,500 | 495,700 |
| Kapar | 46.3 | regional, later ECRL transfer | 28,000 | 214,400 |
| Kuala Selangor | 73.0 | regional | 22,000 | 54,000 |
| Tanjong Karang | 87.3 | halt (suggested, **I**) | 15,400 | 48,200 |
| Sekinchan | 100.9 | local | 9,300 | 30,900 |
| Sungai Besar | 126.1 | local | 15,700 | 37,800 |
| Teluk Intan | 167.0 | regional | 43,300 | 93,100 |
| Sitiawan | 211.9 | regional | 48,200 | 136,700 |
| Pantai Remis | 244.2 | halt | 11,900 | 20,800 |
| Taiping | 295.5 | interchange | 104,800 | 280,300 |

| Section | Straight line, km | Beside the road, km | New route, km | Buildings within 50 m: road / new | Road on curves under 300 m | Deepest cutting, new route |
|---|---|---|---|---|---|---|
| Shah Alam - Setia Alam | 9.1 | 13.0 | 10.6 | 176 / 115 | 22% | 6 m |
| Setia Alam - Kapar | 10.4 | 12.8 | 12.5 | 722 / 57 | 5% | 0 m |
| **KL suburban, by Shah Alam** | | **25.8** | **23.1** | **898 / 172** | | |
| Sungai Buloh - Setia Alam | 17.1 | 24.0 | 25.5 | 417 / 135 | 11% | 10 m |
| Kapar - Kuala Selangor | 25.4 | 28.5 | 26.7 | 1,164 / 135 | 3% | 0 m |
| Kuala Selangor - Tanjong Karang | 13.3 | 15.4 | 14.3 | 529 / 106 | 9% | 0 m |
| Tanjong Karang - Sekinchan | 12.2 | 13.0 | 13.6 | 669 / 127 | 4% | 0 m |
| Sekinchan - Sungai Besar | 22.9 | 23.9 | 25.2 | 1,471 / 183 | 0% | 0 m |
| Sungai Besar - Teluk Intan | 38.5 | 45.5 | 40.9 | 959 / 166 | 3% | 1 m |
| Teluk Intan - Sitiawan | 42.6 | 58.1 | 44.9 | 1,772 / 98 | 2% | 0 m |
| **Kapar - Sitiawan** | | **184.4** | **165.6** | **6,564 / 815** | | |
| Sitiawan - Pantai Remis | 27.6 | 32.8 | 32.3 | 833 / 137 | 3% | 1 m |
| Pantai Remis - Taiping | 45.6 | 50.4 | 51.3 | 2,733 / 322 | 7% | 1 m |
| **Sitiawan - Taiping** | | **83.2** | **83.6** | **3,566 / 459** | | |

**Leaving KL.** Two joins to the existing network were compared:

| | From Shah Alam (chosen) | From Sungai Buloh |
|---|---|---|
| New track to Setia Alam | 10.6 km | 25.5 km |
| Main worry | A busy existing line | Forest reserve edges, and an Orang Asli prayer hall about 0.3 km away on the map |

**Former alignments**

| Old line | What the map shows | What is known |
|---|---|---|
| Klang - Kapar - Kuala Selangor | 33.9 km in 6 pieces, abandoned; 323 buildings within 20 m | Opened 1911 to 1913 and removed in the early 1930s; accounts differ (**U**, [Selangor Journal](https://selangorjournal.my/?p=326548)) |
| Tapah Road - Teluk Intan | 27.8 km in 2 pieces, abandoned; 147 buildings within 20 m | Tapah Road station opened in 1893 (**S**, [Wikipedia](https://en.wikipedia.org/wiki/Tapah_Road_railway_station)); sources disagree on the closing date |
| Taiping - Port Weld | See the game's plans | Removed in the 1980s; a federal road now runs to Kuala Sepetang (**U**, [Wikipedia](https://en.wikipedia.org/wiki/Malaysia_Federal_Route_74)) |

Some of the Kuala Selangor bed is now a road called Jalan Keretapi Lama ("old railway road"). It can guide the route, but it cannot simply be reopened.

## 2. Stages

| Stage | What opens | Works on its own because |
|---|---|---|
| A | KL - Shah Alam - Setia Alam - Kapar, 23.1 km new | Suburban line into KL |
| A2 | Kapar - Kuala Selangor, 26.7 km | Natural extension of the suburban line |
| B | Taiping - Pantai Remis - Sitiawan, 83.6 km | Connects the Manjung area to the main line |
| C1 | Tapah Road - Teluk Intan, about 29 km | Links Teluk Intan to the main line on the old bed |
| C2 | Kuala Selangor - Teluk Intan - Sitiawan, 138.9 km | Closes the gap |

- The order follows the brief; A2 and C1 are additions.
- Stage C1 alone drew only 4 to 13 riders a day in the test. A timed bus to Tapah Road is the better first step there.

## 3. Terrain, water and sensitive areas

- **Fireflies.** The Kuala Selangor fireflies live in trees along the Selangor river. A 1,104-hectare area was reported as a restricted zone in 2010 (**U**, [reprint of The Star](https://wildsingaporenews.blogspot.com/2010/11/fireflies-sanctuary-gazetted-in.html?m=1)). The exact boundary was not found. The route crosses the river about 3 km north of the station, so the crossing must be checked against the zone.
- **Rule for the game:** no station lights, night work or tree clearing near the river, and a crossing away from the firefly trees.
- **Parks and reserves:** the route passes about 0.4 km from Taman Alam Kuala Selangor and 0.2 km from the Bukit Cherakah reserve and botanical garden at Shah Alam.
- **Soft ground and floods:** flat coast behind sea walls, with rice fields around Sekinchan and Sungai Besar.
- **Rivers:** Selangor, Bernam and Perak are the three large crossings, followed by the Dinding, Beruas and Larut.
- **Mangroves:** the Matang forest lies west of the Sitiawan - Taiping route. Keep the line inland of it.

## 4. Permits and approvals

The eight stages, the federal steps and their sources are in [line 1, section 4](01-cross-johor.md#4-permits-and-approvals). They apply here because the federal land transport law covers the whole Peninsula (**S**, [Act 715](https://www.mot.gov.my/en/Documents/Akta%20715%20%28MUKTAMAD%29.pdf), text as at 15 January 2019). What differs on this line:

- **State land:** Selangor and Perak each control their own land.
- **Time before construction (E):** 2 to 4 years for Stage A, 3 to 5 for B, 5 to 8 for C2.
- **ECRL at Kapar:** planned as part of its second phase (**U**, [The Star, 20 October 2026](https://www.thestar.com.my/news/nation/2026/10/20/first-phase-of-ecrl-to-open-by-dec-12)). `DESIGN.md` gives January 2028 as the target for the Port Klang section.
- **River protection:** state water authority approval near the firefly zone (**E**).
- **Shared line:** proof that the KL - Port Klang line has room for more trains (**I**).

## 5. Residents and communities

All people and groups below are invented. No real community's opinion is described.

| Group | What they may support | What they may object to, and why | How the plan can change |
|---|---|---|---|
| Setia Alam commuters | A train to KL | Parking on their streets, noise | Feeder buses, noise walls, small car park |
| Rice farmers at Sekinchan | Visitors, transport of produce | Changed water levels, split fields | Many culverts, follow field edges, no work at planting |
| Boat operators at the firefly river | More visitors | Lights and noise driving fireflies away | River bridge elsewhere, shuttle, no night work |
| Residents beside the old Kapar bed | A nearby station | Losing homes or a local road | New route, keep the road |
| Fishing towns near Pantai Remis | Easier trips to hospital | Loss of land near the harbour | Halt inland with a feeder bus |
| Orang Asli community near Sungai Buloh | Unknown; ask first | Loss of forest and quiet | Use the Shah Alam route |

## 6. Land acquisition and trade-offs

- Stage A has 172 buildings within 50 m of the new route, against 898 beside the road.
- Kapar - Sitiawan has 815 against 6,564; Sitiawan - Taiping has 459 against 3,566.
- Land around Setia Alam is the most expensive on the line, although no price was found.
- **Trade-off in the rice area:** a small strip can disturb the water supply of many fields, so paying only for the strip is not fair payment.
- **Trade-off at Shah Alam:** the short route saves about 15 km of new track but adds trains to a busy line.

## 7. Funding, costs, income and risk

Construction is **E**, at RM25m (**I**) to RM46m (**U**, method in line 1) per km of single track, without trains or land.

| Stage | New track, km | Low | High |
|---|---|---|---|
| A Shah Alam - Kapar | 23.1 | RM0.6bn | RM1.1bn |
| A2 Kapar - Kuala Selangor | 26.7 | RM0.7bn | RM1.2bn |
| B Sitiawan - Taiping | 83.6 | RM2.1bn | RM3.8bn |
| C1 Tapah Road - Teluk Intan | 29 | RM0.7bn | RM1.3bn |
| C2 Kuala Selangor - Sitiawan | 138.9 | RM3.5bn | RM6.4bn |

Stage A crosses a built-up area and may cost more than this range.

**Running, from the game's own formula:**

| Service tested | Riders a day: low / central / high | Fares a year | Running cost a year | Public support per trip | Trains, without spares |
|---|---|---|---|---|---|
| A, KL - Kapar, every 30 minutes | 478 / 747 / 1,557 | RM0.74-2.4m | RM43m | RM70-240 | 6 |
| A and A2, KL - Kuala Selangor, hourly | 506 / 789 / 1,688 | RM0.88-2.8m | RM34m | RM50-180 | 3 |
| B, Taiping - Sitiawan, hourly | 101 / 139 / 196 | RM0.35-0.68m | RM40m | RM560-1,100 | 3 |
| C1, Teluk Intan - Tapah Road, hourly | 4 / 7 / 13 | RM0.01-0.02m | RM17m | RM3,500-11,400 | 2 |
| Full line, every 2 hours | 1,390 / 2,051 / 2,385 | RM9.2-14.1m | RM92m | RM90-160 | 6 |

- The full line does better than its parts because it carries long trips, at an average fare of about RM18.
- An hourly train to Kuala Selangor carried slightly more riders than a half-hourly one to Kapar, and cost less to run.
- Some suburban riders come from existing trains and the test could not separate them reliably. It also leaves out ECRL transfers and weekend visitors.

## 8. Rolling stock

- Stage A needs 6 trains at half-hourly service, or 3 for an hourly train to Kuala Selangor. B needs 3 and the full line 6. Add 1 spare per stage.
- **Stage A:** electric trains, if the new track is wired; the line through Shah Alam already is. The test used diesel units.
- **Stages B and C:** diesel units with good seats, because trips are long.
- **Depot:** a new one near Kapar, with light servicing at Taiping.
- The busiest train on the full line carries about 150 people, so four cars are needed there.

## 9. Construction

- **Stage A:** urban work with many road crossings by bridge. 3 to 5 years (**E**).
- **Coast:** drained surcharge where time allows, piles near bridges. Keep farm water moving during the work.
- **Three large bridges:** Selangor, Bernam and Perak, 2 to 4 years each.
- **Season:** the west coast has rain in two seasons, so plan earthworks around both.
- **Duration (E):** A2 3 to 4 years, B 4 to 6, C2 6 to 9.
- **Invented firms:** Bernam Bridges (excellent, one job at a time), Sawah Civil (good with drains), Metro Lintas (fast, noisy).

## 10. Stations and feeder buses

| Station | Work | Feeder buses |
|---|---|---|
| Shah Alam | Extra platform and junction | Existing city buses |
| Setia Alam | New, 2 platforms | Housing areas, offices |
| Kapar | New, 2 platforms, covered link to the ECRL later | Meru, Klang north |
| Kuala Selangor | New, 2 platforms, low lighting | Old town, firefly jetty, hospital |
| Sekinchan, Sungai Besar | New, loop | Beach, rice mills, villages |
| Teluk Intan | New, 2 platforms | Town, bus to Tapah Road |
| Sitiawan | New, 2 platforms | Lumut ferry, Manjung hospital |
| Pantai Remis | Halt | Harbour |
| Taiping | Extra platform | Later Port Weld service |

## 11. Staff

All figures **I**, using about 4 to 5 drivers per train in service. Pay is blank because no source was found.

| Stage | Drivers | Station and train staff | Control | Track and train upkeep | Community and land |
|---|---|---|---|---|---|
| A | 24-30 | 28-40 | 6-10 | 19-30 | 4-8 |
| A2 adds | 4-5 | 8-12 | 6-10 | 10-16 | 4-8 |
| B | 12-15 | 19-28 | 6-10 | 31-51 | 4-8 |
| C2 adds | 20-25 | 40-60 | 6-10 | 52-84 | 4-8 |

## 12. Operations

- **Journey times from the test:** KL - Kapar 48 minutes, KL - Kuala Selangor 70, Taiping - Sitiawan 77, KL - Taiping by the coast 4 h 19.
- The main line stays the quick way from KL to Taiping. This line serves the coast between them.
- **Shared section:** trains between KL Sentral and Shah Alam mix with the existing Port Klang service. In the test, each Kapar trip lost about 17 minutes waiting.
- **Delays:** a late coast train should wait at Shah Alam, not hold up the suburban line.
- **Connections:** ECRL at Kapar, ferries at Lumut by bus, main line at Taiping, and Port Weld trains if that line reopens.
- **Maintenance:** settlement checks, culverts before each wet season, bridge inspections.

## 13. Quests and choices

1. **Little Lights.** Boatman Rahim Jantan counts fewer fireflies each year and fears the bridge.
   - *Choice:* move the crossing, build only by day, or stop the line at Kuala Selangor.
   - *Consequence:* moving it costs time and money; ignoring him harms the river and visitor income.
   - *Follow-up:* the yearly count shows the result.
2. **Water Before Trains.** Rice farmer Tan Ah Kow asks who will pay if his field dries out.
   - *Choice:* more culverts, a water agreement for the whole area, or payment for the strip only.
   - *Consequence:* paying only for the strip leads to objections from the neighbours.
   - *Follow-up:* the next harvest is compared with earlier ones.
3. **The Tapah Road Bus (the non-rail option).** Teacher Meena Pillai wants students to reach the main line from Teluk Intan.
   - *Choice:* a timed bus, the old branch, or wait for the coast line.
   - *Consequence:* the bus costs least and can start in months.
   - *Follow-up:* the bus may become the permanent link.
4. **Old Railway Road.** Residents of an old track bed learn that their street once carried trains.
   - *Choice:* mark the history, reuse the bed, or take the new route.
   - *Consequence:* reuse takes homes; a small display wins goodwill.
   - *Follow-up:* an old photograph turns up, and the station can show it.

## 14. Data model needs, gaps and decisions

**Data model needs** (beyond those in line 1): limits on night work and lighting; field water levels affected by an embankment; ECRL transfers; visitor and ferry demand; room for extra trains on the KL suburban lines; protected zones with real boundaries.

**Gaps:** firefly zone boundary; spare capacity between KL and Shah Alam; ECRL passengers at Kapar; land prices at Setia Alam.

**Conflicts**
- The brief starts at KL without naming a junction. Shah Alam is this draft's choice.
- No 2025 or 2026 plan to reopen Taiping - Port Weld was found. The link depends on the game's own plan for that line.
- The brief's order puts Taiping - Sitiawan second. The test suggests that Kuala Selangor should come before it.

**Decided by the owner, 24 December 2026** (recommended choices accepted)

1. The line leaves the existing network at Shah Alam.
2. The suburban line may reach Kuala Selangor before Taiping - Sitiawan is started.
3. Teluk Intan gets a timed bus to Tapah Road first. The old branch stays optional.
