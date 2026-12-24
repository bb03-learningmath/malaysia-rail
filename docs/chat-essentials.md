# Restoring Malayan Rail: essentials and prompts

Compiled 24 December 2026 from the planning chat. It replaces `proposed-lines.md`.

## Who follows what

| Session | Follows | Writes to |
|---|---|---|
| Building | Sections 1, 2 and Part A | Code, `DESIGN.md`, `docs/` except the two folders below |
| Research | Sections 1, 2 and Part B | `docs/research/` only |
| Line planning (optional, later) | Sections 1, 2 and Part C | `docs/proposed-lines/` only |

Each session ignores the other parts.

## 1. The game

- Browser game about managing and restoring railways in Peninsular Malaysia, Sabah and Sarawak. TypeScript, Vite, MapLibre, OpenStreetMap data, no backend.
- **The game is 3D.** The owner changed this from 2D when handing over to Claude Code. This overrides any 2D wording elsewhere.
- `DESIGN.md` is the single source of truth. The additions file (`restoring-malayan-rail-additions.md`) wins over the original prompt, except on 2D or 3D.
- Seven milestones. Stop after each one for the owner to playtest.
- Main ideas: realistic approvals, contractors and materials, maintenance and breakdowns, rolling stock, a later train factory, buses, stations with real bottlenecks, 500+ levels, six-act main quest.
- First scenario: save the Kempas Baru-Pasir Gudang line.
- Gauge: anything the player builds from scratch is metre gauge, including new trams and all new Peninsula lines (owner's rule, 24 December 2026). ECRL is the standard gauge exception. Existing standard gauge urban and airport lines are assumed to stay as they really are (chat's reading, owner to confirm).
- Long-term goal: a layered network like Germany's, without the Verspätung.
- Owner's station ideas: Taman Abad and Kampung Melayu Majidee.
- Time runs continuously at adjustable speeds.
- No real politicians or companies as characters.
- Design intent: a railway is only as good as the trip it makes possible and the care that continues after it opens. Not every place needs rail. Don't preach this on screen.

## 2. Rules for facts

Label facts and figures **sourced** (link and date), **estimated** or **invented**. Mark unchecked claims **unverified**. Never present a guess as fact.

Checked in the chat (recheck before use):
- DPN3 (PLANMalaysia, under KPKT) and RFN5 were approved 12 October 2026 and launched 4 November 2026. Coverage attributes a high-speed rail alignment study and transit-oriented development to RFN5. Neither full text was read.
- KTM East Coast Line (Gemas-Tumpat, metre gauge) and ECRL (standard gauge) are separate. ECRL's Kota Bharu station is at Tunjong, not Wakaf Bharu.
- KTMB's 25 kV AC traction power is supplied by TNB ([Railway Assets Corporation](https://rac.gov.my/en/assets/rails/types-assets)). TNB agreed to supply 132 kV to the Shah Alam LRT ([BusinessToday, 2022](https://www.businesstoday.com.my/2022/10/02/tnb-guarantees-supply-of-high-voltage-lrt-shah-alam-line-in-line-with-esg-commitment/)).
- data.gov.my publishes [bus routes and timetables](https://developer.data.gov.my/realtime-api/gtfs-static), including Johor Bahru. No stop or station boardings were found.
- No open-licensed Blender model of a real Malaysian station turned up in a quick search.

---

# Part A: building session

Treat each item below as a design change to record, not an order to build. Start with A0.

## A0. First

```
Stop after your current step. Tell me how to run what you have and what to playtest.
Save this file as docs/chat-essentials.md. Save the additions file as docs/design-additions.md if you haven't.
Create or update DESIGN.md from the original prompt, the additions file and Part A, following section 0 of the additions file.
Don't edit docs/research/ or docs/proposed-lines/.
Then show me: contradictions resolved, anything cut or postponed, which milestone each new item belongs in, and changes needed to the Milestone 1 data model.
Wait for my reply before changing built work or starting another milestone.
```

## A1. 3D

- Update `DESIGN.md` and list every line changed. Say what is already built in 2D and what must change.
- Keep MapLibre if it can do the job: tilted map, terrain, extruded buildings, smooth zoom from country to region to town to station, with a skippable transition.
- Stations start as simple 3D blocks showing platforms, tracks, entrances and crowding. Detailed models later.
- Top-down view for building and editing. Low-detail mode for weaker devices.
- Record map, terrain and model sources and licences.

## A2. Stations and first scenario

- Add Taman Abad and Kampung Melayu Majidee as **proposed** stations. Check them against real alignments and say if either needs a new branch. Don't move an existing line to fit them.
- KTMB's planned halts at Taman Daya, Bandar Baru Sri Alam and Pasir Putih are expected in 2028 ([NST](https://www.nst.com.my/news/regional/2026/12/1604087/kempas-baru-pasir-gudang-train-service-temporarily-suspended-jan-1), December 2026). Show them as planned, not open.
- Make motorcycle parking an early station upgrade.

## A3. Finance

- Separate operating and capital budgets.
- Income: fares, freight, commercial, public service support, grants, loans.
- Cash-flow forecast with months of cash left.
- Insolvency in four stages: warning, squeeze, conditional rescue, partial takeover with a way to earn control back. No instant game over by default. Optional hard mode ends at takeover. Sandbox can turn money off.
- Loss-making lines can be defended by what they achieve, within a limited support budget.
- Thresholds, rates and prices go in commented config files with labels.
- Tests: restricted grants can't pay operating costs, each stage triggers and clears, same seed gives same result.

## A4. Road competition, new line case, construction, freight

- Every trip starts by car, motorcycle or existing bus. Rail wins through door-to-door time, cost, reliability and comfort.
- Aggregate traveller groups, some shown as map vehicles and followable characters. Include congestion, fuel price and subsidy, tolls, parking, and road widening that fills up again. Roads are competition, not villains.
- New line approval shows demand, road conditions, and comparison with express bus, BRT, upgrading and doing nothing.
- Construction: survey, soil testing, land, earthworks, drainage, bridges, track, signalling, testing. Terrain changes cost, time and risk. Materials and crews must reach the worksite.
- Inland freight: fictional customers, origin and destination, volume, contracts, sidings and terminals, lorry legs, transfer costs, axle load, train length, gradients, passing loops, path conflicts, empty wagons.
- Option to reserve a corridor early and cheaply, which may or may not pay off.

## A5. Proposed lines

Record these eleven as **invented** and never guaranteed. Details come from Part C.

1. **Cross-Johor:** Batu Pahat - Ayer Hitam - Kluang - Kahang - Mersing - Mersing Jetty
2. **West Coast:** JB - Skudai - Senai Airport - Kangkar Pulai - Pekan Nanas - Pontian - Batu Pahat - Muar - Melaka - Port Dickson - Seremban
3. **Northern:** Sungai Petani - Baling - Gerik - Jeli - Tanah Merah, with branches Bukit Mertajam - Kulim and Pasir Mas - Rantau Panjang
4. **True East Coast:** Kuantan - Pekan - Kuala Rompin - Endau - Mersing - Tanjung Sedili - Bandar Penawar - Kota Tinggi - Taman Sri Saujana - Ulu Tiram - Taman Gaya - AEON Tebrau/IKEA - Johor Jaya - Taman Daya - Kempas Baru - JB, with a Muadzam Shah branch
5. **Johor X:** Kukup - Pontian - Pekan Nanas - Kangkar Pulai - Skudai - Kempas Baru and Port of Tanjung Pelepas - Gelang Patah - Bukit Indah - Sutera Mall - Skudai - Kempas Baru, continuing to Pasir Gudang (Taman Daya - Johor Jaya - Plentong - Bandar Seri Alam - Taman Scientex - Pasir Putih) or to Desaru from Plentong, with a branch east of the Johor River to Tanjung Belungkor - Pengerang - Sungai Rengit
6. **North West Coast:** KL - Setia Alam - Kapar - Kuala Selangor - Sekinchan - Sungai Besar - Teluk Intan - Sitiawan - Pantai Remis - Taiping
7. **Western Sarawak:** Sematan - Lundu - Stunggang (assumed; the owner wrote "Senggang") - Bau - Siniawan - Greater Kuching
8. **Kuching-Miri:** Kuching - Kota Samarahan - Serian - Sri Aman - Betong - Sarikei - Sibu - Selangau - Bintulu - Batu Niah - Miri (no Kapit: too far inland to justify)
9. **Lawas-KK:** Lawas - Sindumin - Sipitang - Beaufort - Papar - Kota Kinabalu (Beaufort-KK uses the existing Sabah Railway)
10. **KK-Kudat:** Kota Kinabalu - Tuaran - Kota Belud - Kota Marudu - Kudat
11. **KK-East Sabah:** Kota Kinabalu - Tamparuli - Kundasang - Ranau - Telupid - Sandakan, with a later branch Telupid - Kinabatangan - Lahad Datu - Kunak - Tawau (branch suggested in chat) and a Kunak - Semporna spur

Include them in the Act 6 network goal and fit earlier stages into suitable acts. Keep real high-speed rail proposals separate. Say whether the data model supports proposed lines.

## A6. Sabah and Sarawak corridors

- Per section: beside an existing road, a new alignment, or street-running (trams or ART only).
- Compare land, earthworks, gradient, curves, speed, freight capacity, level crossings, utilities, road disruption and station access.
- Rail gradient and curve limits still apply. A road reserve never removes land or native customary rights claims beside it.
- Show cost and journey time as ranges. No option is always best.

## A7. Urban rail

- Bus or BRT, tram, Stadtbahn, S-Bahn (through-running regional trains) and MRT.
- Population is only a first guide: under 150k bus, 150k-600k tram, above that consider higher capacity. Peak corridor demand, density, cost and street space decide.
- Show demand against capacity as a range, and the losses from overbuilding.
- Model shared-track limits: gauge, platform height, electrification, delays spreading.
- Kuching's ART stays a separate trackless system. Trams stay in Milestone 4.

## A8. Station development

- Announcing a station raises land value and speculation, based on real walking access.
- With state and council: compact development, affordable housing, space for existing traders, land value capture, or leave it to the market.
- Fictional developers with their own aims, not villains.
- Effects over years: ridership, income, rents, displacement, car traffic, flood runoff, trust. Unused buildings are possible.
- Protecting a kampung or farmland is a valid choice.

## A9. Track, levels, government

The level numbers are suggestions the owner hasn't confirmed. Show the effect before changing anything.

- Track: single, passing loop, double, quadruple and parallel other-gauge lines, with land, bridges, signals, closures and capacity.
- Levels: keep 500 (the owner raised 750). Test unlocking Sabah near 170 and Sarawak near 330, and show how Acts 3 and 4 and the first Sarawak mission change. XP comes from outcomes. Goals still gate acts.
- Government: separate federal, state and local relationships. Funding, land, operating, construction and supply contracts, deadlines, penalties, delays, renegotiation, policy changes after elections. Fictional people.

## A10. Buses

Part of the main game, centred on each station. Keep only Act 1 needs in Milestone 2.

- Import GTFS routes and OpenStreetMap streets where available, with licences. Label estimated ridership.
- Route and loop editor with ranges for riders, journey time, cost and station access.
- Buy, lease or contract an operator. Depots, fuel or charging, spares, drivers, rosters, training.
- Also: jams, narrow streets, turning places, stops, safe crossings, accessibility, operating permission.
- Delegation: manual, then depot manager, then network targets. Override at any time. Alert only on exceptions. Automation is competent, not perfect.

## A11. Traction power

- Diesel, 25 kV AC overhead or 750 V DC third rail, with compatible rolling stock only.
- Substations and grid connections have capacity, cost, maintenance and lead time. Each section shows load: green, amber or red.
- Overload slows service before stopping trains. Lightning, flooded substations, cable theft, outages, backup feeds.
- Energy bills depend on trains, distance and load. Regenerative braking and depot solar are upgrades.
- Simple mode proposes upgrades for approval.
- Owner's rule, 24 December 2026: new lines are electric from the day they open. Assumed by chat: 25 kV AC overhead for railways, 750 V DC for trams. Existing diesel services can be upgraded in stages.
- Random local power outages, seeded and switchable off. Player responses: hold trains at platforms where possible, switch to a backup feed, send a diesel rescue locomotive, run replacement buses, keep passengers informed, then invest (second feed, battery backup for signals and stations). Each has a cost, delay and effect on trust.

## A12. Planner's review

```
Review DESIGN.md as a sceptical transport planner. Check: origin-destination demand, Singapore cross-border travel including the RTS Link, competition from cars and motorcycles, wider land use, comparison with non-rail alternatives, governance, fare affordability and fairness, and level crossing safety. For each, say what is covered, what is missing, the smallest useful addition and which milestone it belongs in. Don't build anything yet.
```

## A13. Station features

Separate upgrades, not one station level. A small halt with shade, a timed bus and good lighting can beat a grand station that is hard to reach.

- Halts: bus stop at the entrance, posted departure sheet, live delay notices, help button, level boarding, secure motorcycle parking.
- Interchanges: cross-platform transfers, shared signage, coach position boards, adjacent bus station, public passage through the station.
- Avoid: stairs-only platforms and footbridges, neglected halts, late platform changes, poor shelter, prestige rebuilds.
- Local needs: surau, toilets, drinking water, fans, covered walks, e-hailing bays, drainage.
- Access: street-level crossing where safe, lifts that need maintenance and can break, or long ramps. No informal walks across tracks.

## A14. Economy, freight and labour

- External forces (fuel price, exchange rate, interest, recession, boom, supply disruption, trade shifts): forecast warning, both harm and opportunity, player choices, seeded, optional calm mode.
- Freight starts only after a fictional customer signs. Compare passing loops, night paths and separate freight routes near homes.
- Migrant and local workers: quota lead times, fair or cheap recruitment, welfare, training, apprenticeships, subcontractor responsibility. Exploitation must not quietly pay off. Give some workers names and goals.

## A15. Cableways (Sabah only)

Owner's addition, 24 December 2026. All game figures are invented until researched.

- A feeder mode for steep places where rail is impractical. Kundasang is the first candidate: compare a cableway from a lower station with rail all the way and with a bus.
- Trade-offs: short, steep links and little land per pylon, against limited capacity, no freight, stoppages for wind and lightning, specialist maintenance and evacuation plans.
- Timed transfer and one ticket with the train. Needs access for people with disabilities and space for goods and luggage.
- Consultation on native land, views and protected areas. Keep clear of Kinabalu Park unless research shows it is allowed.

## A16. Train museum

Owner's idea, 24 December 2026. A museum-like catalogue where the player reads about real trains and orders unique ones.

- Two wings: metre gauge (KTMB and Sabah) and standard gauge (ECRL, ERL, urban rail). All KTMB stock is metre gauge.
- Real classes are exhibits with sourced history (list in the project doc `claude/ktmb-fleet.md`). Orderable trains are fictional designs or refurbishments inspired by them, with cost, lead time and compatibility (gauge, power, platforms).
- Check names, liveries and maker branding before using them in the game.

## A17. Procurement and fleet cap

Owner's idea, 24 December 2026. At most **50 unique train types** overall. The number of trainsets is not capped.

- Routes: new build to order, joint order or local assembly, lease, second-hand from other metre gauge railways, refurbish retired stock.
- Fit checks: 1,000 mm gauge (1,067 mm stock needs new bogies or wheelsets), loading gauge, axle load, platform height, couplers, 25 kV AC, signalling, heat and humidity, spares.
- Trade-offs: price, lead time, reliability, training. Fictional makers in the game.
- Fleet size for lines 1-11 only (estimate): about 150 sets for hourly service, about 300 for half-hourly. Assumes real track 1.25 times the straight-line distance, 70 km/h average including stops, 15% turnaround and 15% spares. Excludes existing KTM lines, ECRL, trams and urban S-Bahn services.
- Group types into families with shared parts; each extra type adds spares and training cost.

---

# Part B: research session

```
Research for "Restoring Malayan Rail", a 3D railway management game set in Peninsular Malaysia, Sabah and Sarawak. Create an agent team of three teammates using Sonnet 5.6. They write only to docs/research/, one file each. Don't touch code, DESIGN.md or any other file.

approvals.md: the Ninth Schedule of the Federal Constitution, Railways Act 1991, Sarawak Land Code (including ss. 47 and 48 and native customary rights), environmental approval rules, MA63, and which federal transport laws apply in Sarawak. Cover the Peninsula, Sabah and Sarawak separately.

history.md: closed lines (including Tampin-Melaka, Taiping-Port Weld, the Port Dickson branch, the old Muar State Railway and the Tapah Road-Teluk Intan branch), the Kempas Baru-Pasir Gudang line, the Sabah Railway, and Malaysian rolling stock history. Also find the official full texts of DPN3 and RFN5 and list every rail, tram, transit and station proposal with document name, page number and status (study, proposed, approved or under construction). Don't attribute an item to a document unless you've read it there. If you can't open a document, say so.

costs.md: construction, maintenance, rolling stock, bus and traction power prices, and procurement lead times. Include who owns and maintains traction substations, and how power is supplied in Sabah and Sarawak.

Check these claims, which are unverified:
- Kempas Baru-Pasir Gudang passenger trains pause from 1 January 2027 after averaging about six riders a day; three new halts are expected in 2028.
- ECRL phase 1 opened in December 2026 (reported as 12 December). Find its stations and gauge. Kuala Terengganu station is reportedly 22-30 km from the city, with a free trial shuttle until 31 December. Check the proposed extension from Kota Bharu to Rantau Panjang.
- Pasir Mas-Rantau Panjang: an RM264 million upgrade was announced. Has work started?
- Railways are on the Federal List, land is a state matter, and the Sabah Railway is a state matter with no equivalent entry for Sarawak.
- The Trans-Borneo Railway study was completed in August 2026 and found feasible; federal decisions on funding, governance and land are pending.
- In June 2026, 10 new Shuttle Selatan train sets were reported at more than RM200 million.

For every fact give the source link, its date and a label: sourced, estimated or invented. Prefer official and primary sources. Mark each claim as confirmed, wrong or unconfirmed.

When all three are done, check them against each other, then open a pull request summarising what was wrong or uncertain. Don't merge it.
```

---

# Part C: line planning session

## Instructions

Planning documents only.

- Work on your own branch. Write only to `docs/proposed-lines/`. Don't edit code, `DESIGN.md`, `docs/research/` or other files.
- Read `DESIGN.md`, `docs/design-additions.md` and any merged research. Reuse the game's systems. List missing or unclear systems as gaps.
- Use fictional people and companies.
- Write the Cross-Johor Line first, then stop for review. It is the template for the rest.
- When all are done, open a pull request summarising conflicts, gaps and data model needs. Don't merge it.

## Each line document covers

1. Route, station order and distances, checked against map data
2. Stages, each useful on its own
3. Terrain, floods, rivers, soft ground, protected areas
4. Studies, federal and state roles, approvals, order and duration
5. Residents: who is affected, what they support or object to and why, how consultation changes the route, compensation, appeals. Objections are legitimate concerns.
6. Land acquisition and trade-offs
7. Funding, construction and running costs, income, risk of losing money
8. Rolling stock: buy, lease or refurbish, lead times, depot
9. Construction methods, contractors, materials, delays, difficult terrain
10. Stations (halt to hub), access, feeder buses
11. Staff roles, numbers, training, pay
12. Timetable, connections, passing loops, maintenance
13. Quests and choices, including at least one option that isn't rail
14. Data model needs and open questions

Show costs, demand and durations as ranges.

## Shared rules

- Metre gauge unless stated. ECRL is standard gauge, so passengers transfer.
- Each line must work even if the others are never built.
- Compare following a road with a new alignment for each section.
- Real former alignments must be researched and cited.

## Line notes (routes are in A5)

1. **Cross-Johor:** timed interchange at Kluang. Two stages; Kluang-Mersing may start as a timed bus. Jetty links train and ferry times, including weather disruption, and the Island Connection quest.
2. **West Coast:** hourly stopping train calls at Skudai, Senai Airport, Kangkar Pulai, Pekan Nanas, Pontian, Ayer Baloi, Benut, Rengit, Senggarang, Batu Pahat, Parit Jawa, Muar, Merlimau, Melaka, Port Dickson. Express calls at Pontian, Batu Pahat, Muar, Melaka, Port Dickson. Passing loops where the timetable needs them. Stages: Port Dickson branch, Melaka link from Tampin, JB-Pontian commuter, Pontian-Muar, Muar-Port Dickson. Village stops can start as halts.
3. **Northern:** joins the KTM line at Tanah Merah. Gerik-Jeli crosses mountain forest: wildlife crossings and Orang Asli consultation, including the right to refuse or challenge. A timed bus is a valid long-term answer. Score access for small towns as well as money.
4. **True East Coast:** monsoon about November to March, with floods, washouts, suspensions, replacement transport and emergency supply quests. Compare low embankment, high embankment with culverts, and viaduct. Poor drainage can worsen village flooding. Check peat, mangrove and protected areas. South of Kota Tinggi the line runs via Ulu Tiram and joins the Pasir Gudang line at Johor Jaya, not Plentong. These stops are imaginary and their order approximate. AEON Tebrau/IKEA is very close to Johor Jaya: compare two stops with one combined stop plus walkways.
5. **Johor X:** compare four direct routes with two through services and a cross-platform change at Kempas Baru, plus a link to JB Sentral. Desaru needs a Johor River crossing or a route via Kota Tinggi, and connects to line 4 at Bandar Penawar. Kangkar Pulai-Pekan Nanas-Pontian is shared with line 2; model its capacity. Compare line 2's Senai Airport detour with a direct route or an airport branch. Model shared capacity and freight. Test passenger demand at the port. Proposed urban stops: Gelang Patah, Bukit Indah, Sutera Mall, Johor Jaya, Plentong, Taman Scientex (assumed to be the Pasir Gudang township). Taman Daya, Bandar Seri Alam and Pasir Putih are real planned halts. Station order is approximate. Serve Permas Jaya by feeder bus or a separate eastern JB line. The Pengerang branch is invented: compare it with running all Desaru trains via Pengerang, and verify whether the Belungkor-Changi ferry is operating (sources disagree). Check locations, walking access, stop spacing against freight, and overlap with any BRT or ART proposals.
6. **North West Coast:** stages KL-Kapar suburban, Taiping-Sitiawan, then close the gap. Expresses once demand justifies them. ECRL transfer at Kapar when its second phase opens. River crossings (especially the Perak), soft ground, coastal flooding. Keep clear of the Kuala Selangor firefly mangroves. Links to the Taiping-Port Weld reopening.
7. **Western Sarawak:** about 90 km in straight lines between stops (estimated); a real alignment would be longer. Compare following the Sematan-Lundu-Bau-Kuching road with a new alignment, and include a bus option. River crossings, flooding, and native customary rights consultation. Stunggang is very close to Lundu, so compare a halt with a feeder stop. The Kuching terminus and Greater Kuching stops are undecided; show the link to the ART, which stays a separate system.
8. **Kuching-Miri:** about 635 km in straight lines between stops (estimated); a real alignment would be longer. Suggested stages, each useful alone: Kuching-Serian commuter, Sarikei-Sibu, Bintulu-Miri, then close the gaps, with timed buses meanwhile. Rajang and other river crossings, peat and soft ground, flooding, native customary rights. Compare following the Pan Borneo Highway with a new alignment. Test freight at Bintulu. Kapit connects at Sibu by river or bus; Mukah by bus from Selangau.

Lines 9-11 all call at Kota Kinabalu, the Sabah hub. Straight-line estimates: 9 about 145 km, 10 about 140 km; 11 was about 240 km to Sandakan plus 250 km to Tawau before the added stops, so both are now somewhat longer.
- The existing Sabah Railway runs Sembulan - Tanjung Aru - Beaufort - Tenom, 15 stations ([Bernama, April 2026](https://bernama.com/en/news.php?id=2549555)). Keep Tenom. Floods have suspended Beaufort-Tenom services ([The Star, September 2025](https://www.thestar.com.my/news/nation/2025/09/15/floods-beaufort-tenom-rail-services-suspended)).
9. Upgrade the existing Beaufort-KK section first, then extend to Sipitang and Lawas. The Sindumin crossing needs Sarawak-Sabah immigration checks and two state governments. Brunei separates Lawas from Miri, so line 8 does not connect.
10. Could through-run with line 9 at KK. Kudat end may suit a timed bus at first.
11. Hardest: mountains near Kinabalu, protected areas, landslides, Orang Asal (native) land rights. Compare routes and a bus option. Test freight to Sandakan and Tawau ports. Kundasang is high in the hills (about 1,500 m, unverified): test whether rail can climb to it at all, against a lower alignment with a feeder bus or cableway. Kinabatangan: wildlife corridors and river flooding. Semporna: compare the spur with a timed bus from Kunak. Tamparuli could be an early commuter stage from KK.
