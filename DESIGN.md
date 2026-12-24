# Restoring Malayan Rail: design

The player runs a fictional public rail agency in Peninsular Malaysia, Sabah and Sarawak: setting timetables, winning approval for
projects, building them, and keeping trains and track in order. New readers should start with Part D, which has the requirements. Part B lists what is built. Parts A and C record how the plan was made and can be skipped.

This file merges two briefs from the game's owner: the original prompt, and additions of 24 December 2026. It is the single source of truth for the design. Where Part E differs from Part D, Part E wins.
The owner has approved all parts. Part E records later
changes from `docs/chat-essentials.md`. Its last section, E9, holds the items that became Milestones 8 to 11. The additions are kept in `docs/design-additions.md`.

**What is built:** Milestones 1 to 11 (Part B). README.md describes the game as it plays today.

# Part A. Contradictions and how they are resolved

| # | Original prompt | Additions | Resolution |
|---|---|---|---|
| 1 | Monthly turns | Continuous calendar | Continuous calendar. Accounts still close each month, as a report rather than a turn |
| 2 | Five milestones | Seven | Seven |
| 3 | Build Milestone 1 without waiting | Show the plan and wait | Wait now. Afterwards, stop at each milestone and before the "show me" items |
| 4 | Trains move on the map from the timetable | Trains simulated one by one only at Dispatcher speed | At Normal and Fast, the map plays one sample day at a readable pace, marked "illustration". A 2-second day cannot be drawn literally |
| 5 | Winning means a ridership target without running out of money | Failure is a setback, not game over | Running out of money brings a rescue deal with conditions. The scenario can be failed; the campaign goes on |
| 6 | Eight approval stages | Nine different stages for Sarawak | One approvals engine that reads its stages from data files, one file per process |
| 7 | Malay and English in Milestone 5 | Both from the start | Every visible text goes in string files from Milestone 1. Milestone 5 completes and reviews the Malay |
| 8 | Passing loops, spreading delays, breakdowns and express trains, with no milestone given | Breakdowns in Milestone 2 | Loops and express trains in Milestone 1. Breakdowns in Milestone 2. Simple spreading delays came with the Dispatcher simulation in Milestone 1 |
| 9 | Feeder buses, with no milestone given | Basic in Milestone 2, full in Milestone 4 | As in the additions |
| 10 | Old Kuching line as a historical scenario | Bintulu-Kidurong freight line is Sarawak's first mission | Both in Milestone 4. The historical scenario is optional and comes second |
| 11 | No real operator logos | Include the ECRL | The ECRL appears as a neutral map label for a line run by others. No logo, livery or endorsement |

## A problem in the additions: the calendar against the 100-hour target

The speed table is correct in itself, but it does not fit a campaign of 100 hours. Assume 40% of play is
paused or at Dispatcher speed, 45% Normal and 15% Fast.

| | One day at Normal | One day at Fast | Game years in 100 hours |
|---|---|---|---|
| As written | 2 s | 0.25 s | about 810 |
| Proposed | 10 s | 2 s | about 120 |

At the written speeds a three-year train order arrives after 37 minutes at Normal, and the campaign would end around the year 2840.
**Decision:** 10 seconds and 2 seconds as defaults, with "skip to next event" for quiet stretches. Speeds stay in config either way.
120 years is still long. Measured with scripted players, the last level comes after about 91 game years, see Part B.

## Cut or postponed

Nothing is cut. Postponed: old Kuching line scenario (optional in Milestone 4b, not built);
KTMB's GTFS timetable and monthly ridership (until data.gov.my can be reached; noted trip counts are used until then).

## Facts checked again on 24 December 2026

These come from search summaries, because the news sites are blocked from the build machine.

- **ECRL:** opened 12 December 2026 from Kota Bharu to Gombak, 523 km and 16 stations. The Port Klang section is targeted for January 2028. [Business Today](https://www.businesstoday.com.my/2026/12/12/ecrl-is-about-to-reshape-east-coast-moving-people-and-goods-faster-than-ever-before/), [NST](https://www.nst.com.my/amp/news/nation/2026/12/1597402/first-ecrl-passengers-excited-commercial-services-begin). The game map already has 519 km of it as open.
- **Shuttle Selatan trains:** 10 new electric sets for more than RM200 million, in two to three years. [Bernama](https://bernama.com/en/news.php?id=2569271). One outlet printed RM2 billion, which looks like an error.
- **Trans-Borneo Railway:** study finished 7 August 2026 and found it technically feasible. The same report says the full network is **not** commercially viable on its own and needs heavy government support. [The Star](https://www.thestar.com.my/news/nation/2026/10/14/federal-study-found-trans-borneo-railway-project-feasible-s039wak-assembly-told). A railway from Bintulu to Samalaju is a reported proposal of the Sarawak government: [The Borneo Post](https://www.theborneopost.com/2026/05/30/sarawak-to-prioritise-bintulu-samalaju-rail-link-under-trans-borneo-railway-plan/). The route in the game is invented.
- **Sarawak law:** checked as far as search summaries allow. `APPROVALS.md` lists what was reported and what was not found.

# Part B. Plan and progress

**Milestone 1: done on 24 December 2026**
1. Data model changes from Part C.
2. Calendar with pause, three speeds and skip to next event.
3. Daily simulation: ridership, money, monthly close. Dispatcher simulation of individual trains, with a test that both agree (`tests/speeds.test.ts`).
4. Every train as an asset, assigned to services.
5. Panels, string files in both languages, saves with export and import.
6. Playthrough in a browser, README and DATA.md.

**Milestone 2: done on 24 December 2026**
1. Faults, repairs, crews and closures (`src/sim/care.ts`).
2. Building halts and passing loops, and small station works, with residents, approvals and objections (`src/sim/projects.ts`).
3. Feeder buses timed to trains (`src/sim/buses.ts`).
4. Levels, skills for levels 1 to 50, a request system with five side quests, and Act 1 (`src/sim/progress.ts`, `src/sim/quests.ts`).
5. Station plan for halts and stations.
6. Playthrough in a browser, APPROVALS.md.

The previews approved before this milestone are in `docs/milestone-2-preview.html`. One rule was added while building: a skill can be bought up to five levels early, so there is always a choice of skills.

**Before Milestone 3:** show a sketch of a national hub (`docs/milestone-3-preview.html`, approved).

**Milestone 3: done on 24 December 2026**
1. Station view in 3D with a top-down plan, 13 kinds of work, and a queue model that finds the weakest point (`src/sim/station.ts`, `src/ui/station3d.ts`).
2. Running and building money kept apart, a look ahead, grants for works, four stages of money trouble, hard mode, and a sandbox without money (`src/sim/finance.ts`).
3. Building with a ground survey, offers from five invented firms, material prices and a fixed-price supply contract (`src/sim/building.ts`).
4. Second track, and level crossings with a risk of collision (`src/sim/crossings.ts`).
5. Buildings on the map near stations, a flight from the map into the station, and a low-detail setting.

How crowding affects ridership: full trains put some people off, which makes room for others. The forecast looks for the point where the two balance (`src/sim/demand.ts`).

**Milestone 4a, the Peninsula: done on 24 December 2026**
1. Trips by car, motorcycle or neither, with jams, petrol, tolls, parking, low incomes and travellers from Singapore (`src/sim/roads.ts`).
2. Six new lines with studies, reserved land, coach or railway, and government shares (`src/sim/lines.ts`).
3. City routes along real streets by bus, rapid bus or tram, with bus firms, drivers and managers (`src/sim/city.ts`, `src/sim/streets.ts`).
4. Places where trains meet, four tracks, overhead wire and power supply (`src/sim/power.ts`).
5. Land plans around stations and the trust of local councils (`src/sim/develop.ts`), and public support for services that lose money (`src/sim/support.ts`).
6. Acts 2 and 3 (`src/sim/acts.ts`) and the quest chain "The Last 25 Kilometres".

Two choices were made while building. Governments pay about 80 to 90% of a new railway, because the agency's yearly budget could never carry one alone. Acts 2 and 3 can be won with coaches and rapid buses, so that a railway is never the only right answer.

Simplified against the plan: trams do not have depots or conflicts at single junctions, and the rail link to Singapore changes demand but shows no trains.

**Milestone 4b, Sabah and Sarawak: done on 24 December 2026**
1. Five new lines, two gauges, and early work with communities and landholders (`src/sim/borneo.ts`).
2. Agreements between the federal government, the state and the agency, with elections that change what a government wants (`src/sim/gov.ts`).
3. Renewal of the old line in Sabah in three parts.
4. Goods: customers who compare the whole price by train and by road, terminals, contracts and loads for the way back (`src/sim/freight.ts`).
5. The acts in Sabah and Sarawak, now 4 and 6 (`src/sim/acts.ts`).
6. The tools of D8 and D10 that 4a had left out (`src/sim/last.ts`): bicycles, booked cars and vans on demand; live times; a map of who can reach a station in 15, 30 and 45 minutes; the quests School Run, Clinic Day and Island Connection; ready-made hourly, half-hourly and quarter-hourly timetables; a check of ride times between meeting points; one ticket with a promise; and a score for people within 30 minutes of a useful train.

Choices made while building: both governments pay a monthly sum towards trains on agreed lines and renewed track, because Sabah otherwise ran out of money after every improvement. Winning Act 3 also brings a building grant to Sabah and Sarawak. The scenario about the old line in Kuching was optional and is not built.

**Milestone 5, balance and content: done on 24 December 2026**
1. Eight first steps for new players, in English and Malay (`src/ui/season.ts`).
2. Long holidays with extra trains, and ten kinds of events (`src/sim/season.ts`).
3. Twenty more written requests, 30 in all, and five kinds that repeat at different stations (`src/data/quests5.ts`).
4. Staff who look after timetables or feeder buses for a wage (`src/sim/staff.ts`).
5. Lasting small gains from level 51, large skills up to level 750, and train colours after that (`src/sim/mastery.ts`).
6. Balance: XP for good months was cut after scripted players rose too fast, and a year of sound accounts wins back part of a grant that a rescue had cut. A test follows every land plan near a station for 15 years.

The pace for the whole game is under Milestone 7.


**Milestone 6, rolling stock and contracts: done on 24 December 2026**
1. Orders in seven steps with offers from invented builders, a comparison over the whole life, nine contract terms, exchange rates and four payments (`src/sim/fleet.ts`).
2. Used trains, five-year hire, rebuilding, selling, and wagons and coaches of the agency's own.
3. Depot places, skipped or extra checks, an inspector, drivers and technicians who need training, and four posts for named managers.
4. Buses and trams the agency owns, with places, spare parts and an age limit (`src/sim/volt.ts`).
5. Electricity: bills, a price that moves, faults at feeding points, second supplies, solar roofs and braking power (`src/sim/volt.ts`).
6. A fleet office that does all the buying, as the simple mode of E4.

Choices made while building: leasing by the month stays, so nobody has to order trains to win an act. Borrowed drivers fill gaps by default at a price, and a player who turns that off loses trains instead. The ministry pays about half of a passenger train, and a little more in the year before an election. General inflation is left out because all money in the game is in 2027 ringgit. Train prices rise by 1.5% a year on top of that.

**Milestone 7, local manufacturing and the end of the story: done on 24 December 2026**
1. A train factory in six stages with sites, approvals, foreign partners, a learning curve, an order book, local suppliers, exports and an own design (`src/sim/factory.ts`). A manager can run it, as D13 asks.
2. Act 5, "Made in Malaysia".
3. Thirteen more lines, which finish the six invented lines of E3 as far as the map data allows, with the Northern Line and the East Coast.
4. A metro, trains that run through a city, a check of demand against size, and limits on shared track (`src/sim/final.ts`).
5. The last act, "Former Glory": a score for six layers of the network, a last test without the player, and five endings.
6. Balance: see the pace below.

Choices made while building: a partner builder is needed from the third stage, because the agency has no plans of its own at first. Importing stays cheaper when few trains are ordered: at 24 cars a year a home-built train costs about as much as the average import, and at 140 a year a little less than the cheapest one. The last test can be repeated without limit. The timetable staff of Milestone 5 now add trains only where the fares cover the whole cost, because they otherwise drained the budget.

Pace, with 750 levels (E5):

| Act | Game years for the scripted player | Level at the end |
|---|---|---|
| 1 to 3 | 6 | 272 |
| 4 | 4 | 356 |
| 5 | 12 | 483 |
| 6 | 5, after a wait of under 3 for level 500 | 557 |
| 7 | 3 | 629 |

The story takes about 27 hours of running time, and steady play brings level 750 after about 76 hours, or 91 game years. The target is about 100 hours (D14). A person who pauses, reads and makes mistakes needs longer, but how much longer has not been measured. The pace is set by `XP.minutes` in `src/config/works.ts`.

**Milestone 8, electric metre-gauge lines, power failures and station features: done on 24 December 2026**
1. Every railway line the player builds is 1,000 mm and has 25 kV wire from opening. The exceptions are in point 5 and in the choices below. Trams are 1,000 mm and 750 V DC.
2. An electric regional train and an electric goods engine, on sale wherever there is wire. Feeding points now exist in Sabah and Sarawak, with one at the far end of each line the agency builds. Old diesel lines in every region can be wired piece by piece.
3. When a feeding point fails, the player can tell passengers, hold trains at platforms, borrow power from the next point, send a diesel engine or run buses (`src/sim/volt.ts`). A second supply prevents failures and batteries reduce the harm. Random failures can be switched off.
4. Nine small station works, and lifts that break: departure sheet, help button, coach position boards, fans with drinking water, covered walks, ramps, a public way through the station, a crossing on foot, and a bus station next door (`src/sim/station.ts`).
5. Saves from earlier versions still load. A line that was built or agreed as diesel or in 1,435 mm stays as it was, and a line that goes on from a 1,435 mm one is built in 1,435 mm.

Choices made while building, confirmed by the owner: closed lines that the player reopens, such as Tampin to Melaka, are electric too. Metros the player builds are exempt from the gauge rule, and the existing urban and airport lines stay as they are.

**Milestone 9, more lines and cableways: done on 24 December 2026**
1. 23 more lines to build. Together with the 24 from earlier milestones they make up the eleven long lines that E9 lists. The new ones are extra: no act asks for them. The stretch from Kluang to Mersing, until then only a coach, can now be a railway. The coast between Kota Tinggi and Mersing has its own line beside the inland one, and the player can build either or both.
2. Routes through mountains with tunnels and long bridges, held to a slope of 25 in 1,000. The map script (`scripts/data/9_build_lines.py`) also counts the length through protected land, which makes the environment stage longer.
3. A state border on the line to Lawas. The line crosses from Sabah into Sarawak, so both states have to agree on who pays and who runs it. Sabah and Sarawak check the papers of travellers, either at the border or before boarding (`src/sim/cable.ts`).
4. A cableway from Ranau to Kundasang, compared with a coach. The study shows why a railway cannot make the climb. It stops for wind, lightning and a yearly check. All its figures are invented.
5. The station of Mersing is about 700 m from the jetty and serves it. Lundu serves Stunggang, about 2 km away. Shops and housing estates that carry company names have neutral names in the game: Desa Tebrau for AEON Tebrau/IKEA, and Taman Sutera for Sutera Mall. Taman Scientex is left out, because it is close to the halts at Bandar Baru Seri Alam and Pasir Putih.

**Milestone 10, train museum and buying trains: done on 24 December 2026**
1. A museum with a metre gauge wing and a standard gauge wing (`src/data/museum.ts`). Real trains are shown with maker and year, a source, and the label unverified. They cannot be ordered. The standard gauge wing is only for reading, because the player's lines are metre gauge.
2. Ten invented designs to order in the museum. Each is better at some things and worse at others than the usual train of its kind.
3. Joint orders with three invented railways, one of them on 1,067 mm track, whose trains get other wheelsets. Four groups of old trains also wait in store, and each group can be restored once in a game (`src/sim/museum.ts`).
4. Nine checks for whether a train fits: gauge, width and height, axle load, platform height, couplers, wire, signals, climate and spare parts. A used train must have its gauge, platform height and signals changed where they differ. Changes to couplers and climate can be left out, and then it breaks down more.
5. At most 50 types of train, counted over trains in service and on order. A type from a family the agency already has costs less to add and to keep.

**The owner's decisions for lines 1 to 6: done on 24 December 2026**

The files in [docs/proposed-lines](docs/proposed-lines/README.md) hold the decisions, and the eleven lines are listed in E9. The numbers below are the numbers of the lines. The game follows the decisions like this (`src/config/m9.ts` and `src/sim/lines.ts`):
1. Cross-Johor, the line from Kluang, has two branches at Ayer Hitam, to Batu Pahat and to Yong Peng. From Yong Peng a line can go on to Muar, and the game warns when it would run beside the west coast line. Tangkak gets a line from Muar, and no link from there to the main line.
2. On the west coast the game suggests Tampin to Melaka first. Trains that skip stations need passing loops or a second track.
3. Northern: between Gerik and Jeli only a bus runs. The railway stays in the game as a rejected study with its price. A railway from Jeli to Tanah Merah is optional. Older saves that already have a railway there keep it.
4. True East Coast: the line from Johor Bahru to Kota Tinggi comes first. The coast north of it and Muadzam Shah get a bus before any railway. The player can close the coast lines from November to January, with buses in their place.
5. Johor X runs as four direct routes to JB Sentral: from Kukup, the Port of Tanjung Pelepas, Pasir Gudang and Desaru. Desaru is reached by way of Kota Tinggi, and the bridge comes later. Passenger trains to the port wait for passing loops.
6. The north-west coast line leaves the existing railway at Shah Alam. Teluk Intan gets a bus to Tapah Road first.

Six lines were added for this, which makes 53 with the 47 of Milestone 9. No line of Milestone 9 changed its route.

**Milestone 11, economy, goods trains near homes and workers: done on 24 December 2026**
1. Seven kinds of good and bad times, drawn from the seed (`src/sim/economy.ts`): boom, slump, high interest, dear oil, weak ringgit, short supplies and trade that moves away. None starts before March 2028. Each is announced three months ahead, and 78% of the forecasts come true. Each hurts somewhere and helps somewhere, and has one or two answers. Calm mode switches them off.
2. Four ways past people's homes for the goods trains of a contract (`src/sim/homes.ts`). The minutes in the comparison come from the real timetable, run on eight sample days for each way. Goods trains always wait for passenger trains, so the table shows both how long goods trains wait and how late they make others.
3. Rules for the workers of building firms, an own crew, apprentices, housing and four invented people with goals (`src/sim/workers.ts`). A test over 40 seeds checks that recruiting through a cheap agent costs more for the same work than fair recruitment.
4. Until the player decides something about workers or goods trains, neither changes any cost. Good and bad years affect every game, and the scripted players still have to win each act with them.

# Part C. Milestone 1 data model changes

A record of the plan made before Milestone 1 was written. "Now" in this part means the code as it stood then.

| Now | Change | Needed for |
|---|---|---|
| `month` counter | `day` since 1 January 2027, plus `minute` at Dispatcher speed | Calendar |
| Train sets are a number worked out from the timetable | `trains[]`: type, build year, km, condition, gauge, power, length, axle load, depot, assigned service, status. Plus `depots[]` | Breakdowns, contracts, factories |
| One track condition per region | Condition per asset: track, signals, wire and bridges on each section, plus stations and trains. True value and last inspected value kept apart, so unknown can show as unknown | Maintenance |
| Map data is fixed | Map data stays read-only. The save holds a list of changes: opened, built, upgraded, closed | Approvals, construction |
| Services have one first and last train | Add interval pattern, days of the week, train length and a list of closures | National timetable, station works |
| Fare belongs to a service | Fare tables that services point to | Through tickets |
| Ridership uses a fixed access time | Trip made of legs (access, wait, ride, change, onward), each with time and cost. Milestone 1 fills in walking only | Last mile |
| Station is a point | Add class, platform lengths and an optional layout | Station view |
| Monthly ledger per region | Daily entries with a category and the asset or service they belong to, summed monthly | Whole-life cost, factories |
| One random number stream | One stream per system, keyed by day | Same results at every speed; adding a system does not change old results |
| English text inside code | Text keys with `en` and `ms` files | Languages, quests |
| Nothing | Empty `projects`, `relations` (federal and state), `quests`, `player` (xp, skills), `alerts` | Later milestones |

**What this does to work already built**

- Kept as it is: map data and its scripts, rail graph, conflict-free timetable, 3D map and train drawing.
- Changed: `types.ts`, `balance.ts` (monthly figures become daily).
- Rewritten: the side panels, which assume monthly turns and hold English text.
- Written after this, to the new model: ridership, money, calendar and saves.

# Part D. Requirements

## Working style and rules

- The game is 3D. TypeScript, Vite and MapLibre GL JS. No backend. Save locally, with export and import to a file.
- Simulation separate from the UI, deterministic from a seed, and unit tested. All balance numbers in commented config files.
- Label every value sourced, estimated, invented or unverified. Never present an estimate as fact.
- Fictional politicians, officials, companies and residents. No real people, and no accusations against real firms.
- No real operator names, brands, logos or liveries for the player's agency or trains. No implied endorsement.
- Handle ethnicity and religion respectfully, and never use them as predictors of support or opposition.
- Readable on a laptop, usable by keyboard, not reliant on colour alone.
- Realistic but playable, not a spreadsheet.
- Do not build later milestones early.
- **Done for each milestone:** tests pass, the game runs with one command, the main path has been played in a browser, and the README lists known limitations. Then stop, say how to run it, and list what to playtest.

## Data

- OpenStreetMap: existing, disused, abandoned, under-construction and proposed rail, stations and halts, town names. Show attribution and follow the ODbL.
- data.gov.my and OpenDOSM: KTMB GTFS, rail ridership, population by district.
- Repeatable download scripts. Processed data committed so the game runs offline. Gaps listed in `DATA.md`.
- A connected graph with junctions, single or double track, electrification, gauge, and passenger or freight use.

## Regions

- Peninsula: current network plus closed lines such as Tampin-Melaka and Taiping-Port Weld.
- Sabah: the separate Tanjung Aru-Beaufort-Tenom line.
- Sarawak: mainly new-build, with the old Kuching line as a historical scenario.
- No rail link between the Peninsula, Sabah and Sarawak, except the line to Lawas that Milestone 9 added. Each has its own budget, terrain, demand and approval rules.

## Core loop

Study demand, propose projects, get approval, tender, build, operate, review. Income from fares, freight, grants and loans.

## Approvals

Research the real process first: railway approval, land acquisition, environmental assessment, local planning, state land powers, and how Sabah and Sarawak differ. Sources and simplifications go in `APPROVALS.md`. Stages:

1. Feasibility study and site choice
2. Early talks with residents, the local council and the MP or assemblyman
3. Submission to the transport regulator and ministry
4. Public display and objection period
5. Environmental assessment, where required
6. State land approval, acquisition and compensation
7. Funding approval and permits
8. Safety inspection before opening

- Small halts take a shorter route than new lines.
- Resident groups: homeowners, traders, commuters, landowners, people living on the railway reserve. Concerns include noise, compensation, flooding, parking, jobs and access.
- No automatic veto. Opposition causes delay, redesign, legal challenge or political pressure.
- The player can hold town halls, move the site, add noise barriers, offer fair relocation or change the design.
- Skipping consultation is faster at first but riskier later.
- Always show the stage, what is blocking it, and what the player can do.

## Contractors and materials

- Open tenders with fictional firms that differ in price, speed, quality, safety and reliability. Firms can run late, do poor work or go bust.
- Contracts have milestones, penalties, variation orders and inspections.
- Rails, sleepers, ballast, concrete, steel, signalling and overhead wire each have suppliers, prices, lead times and storage. Late deliveries leave crews idle.
- Monsoon, terrain and work beside live track affect progress.

## Operations

- Single track needs passing loops. Trains must not conflict, and delays spread. Freight and passenger trains compete for slots.
- Ridership depends on nearby population, frequency, travel time, fares, feeder buses, connections and reliability. Two trains a day should attract very few riders even in a populated area.
- Include maintenance, breakdowns, floods, and express trains that skip local stations.
- Trams in Milestone 4: street routes, traffic conflicts and depots.

## First scenario: "Save the Pasir Gudang Line"

Southern Johor, starting January 2027. The passenger service is paused after averaging about six riders a day on two trips each way. Planned halts: Taman Daya, Bandar Baru Seri Alam and Pasir Putih. The player can also propose Taman Abad, Kampung Melayu Majidee and Larkin (no source found for these, so labelled invented), or extend passenger service west towards Tanjung Pelepas. Winning means reaching a ridership target while staying solvent. This scenario is Act 1 of the main quest.

## D1. Milestones

Milestones 1 to 7 come from the two briefs. Milestones 8 to 11 were added later and are listed in E9.

| Milestone | From the original prompt | Added on 24 December 2026 |
|---|---|---|
| 1 | Map of all three regions, lines, stations, basic timetable, ridership, money | Time controls; every train stored as an individual asset; data model ready for later systems |
| 2 | Southern Johor scenario, approvals | Maintenance and breakdowns; levels and quest framework; Act 1; basic feeder buses; basic station view |
| 3 | Contractors, materials, construction | Full station upgrades |
| 4 | Rest of the Peninsula, Sabah, Sarawak, trams, closed lines | Sarawak process; Acts 2, 3, 4 and 6; full last-mile systems and quest chain; national timetable tools |
| 5 | Balancing, tutorial, events, languages | Complete translation; check levelling pace |
| 6 | - | Rolling stock and contracts |
| 7 | - | Local manufacturing; Acts 5 and 7; final balancing |

Act 1 must be finishable with Milestone 2 systems only. Where it needs a station improvement or a new halt, use a small fixed set of options until Milestone 3 supplies the full systems.

### Show me before building

- **Milestone 2:** the ridership formula with one worked example; the unlock list for levels 1 to 50; five complete sample side quests; a sketch of the station view for a small halt.
- **Milestone 3:** a sketch of the station view for a national hub, in 3D. See `docs/milestone-3-preview.html`.

## D2. Time

- Use a continuous calendar with pause and three speeds:

| Speed | One game day | One game year |
|---|---|---|
| Dispatcher | 5 minutes | about 30 hours |
| Normal | 10 seconds | about 1 hour |
| Fast | 2 seconds | about 12 minutes |

- Make speeds configurable.
- Simulate individual trains only at Dispatcher speed. At other speeds use daily totals, and treat trains moving on the map as illustration.
- Both methods must give consistent ridership, delay and cost results. Test this.
- Auto-pause on important decisions, with alert levels set by the player. Add "skip to next event".
- Long approvals run in the background, so the player always has several projects or operations to manage.

## D3. Maintenance and breakdowns

- Track, bridges, signals, overhead wire, stations and trains each have a condition from 0 to 100. Age, use, axle load, weather and build quality reduce it.
- Failure chance rises as condition falls. Use the seeded random generator. Well-maintained assets rarely fail, but never have zero risk.
- Inspections reveal hidden defects and give early warnings. Show unknown condition as unknown.
- Work types: routine, preventive, major overhaul, emergency repair. Each needs crew, parts, money and a track closure.
- Closures compete with trains. The player chooses night work, weekend closures, or full closure with replacement buses.
- Failures include train faults, signal faults, broken rail, washouts, landslides and flooding.
- Responses include speed limits, rescue locomotives, single-line working and buses.
- After each failure, show the cause and what could have prevented it.
- Deferred maintenance saves money now and costs more later.
- Use a simple version of crews, parts and depots until Milestone 6 adds full depot management.

## D4. Sarawak

### Research first

- Research and cite the legal position in `APPROVALS.md`: the Ninth Schedule of the Federal Constitution, Railways Act 1991, Sarawak Land Code, environmental rules and the Malaysia Agreement 1963 (MA63).
- Confirm which federal transport laws apply in Sarawak. Mark anything uncertain.
- Working assumptions to verify:
  - Railways are on the Federal List.
  - Land is a state matter.
  - The Sabah Railway is a state matter under the supplement to the State List. There is no matching entry for Sarawak.
  - Under the Sarawak Land Code, section 47 covers survey and section 48 covers compulsory acquisition. Native customary rights have a separate claims and compensation process.

### Game systems

- Track two separate relationships, federal and state. Major projects need both. Neither side is a villain.
- Stages: joint study, route agreement, funding and ownership deal, railway and environmental approval, land acquisition, tender, construction, inspection, opening.
- The funding deal covers cost split, ownership, operator, local jobs and contractors, revenue share, and who pays for overruns.
- Treat native customary rights land with care: early consultation, evidence of claims, fair compensation, route changes and court review.
- Never present communities as obstacles. Forced acquisition is slow, costly and damages trust.
- Terrain matters: peat, rivers, hills, heavy rain and long distances between towns.

### First mission

- Build a Bintulu-Kidurong line focused on freight, with later extensions.
- Context to check for updates: the federal Trans-Borneo Railway feasibility study was completed in August 2026 and reported as technically feasible. In October 2026 the federal government was still considering funding, governance and land.
- Treat Kuching's ART as a separate trackless urban system that can connect with rail.

## D5. Levels and skills

- 750 main levels, then unlimited prestige levels with cosmetic rewards only.
- A major unlock every 10 levels. Other levels give a skill point.
- Skill branches: Operations, Engineering, Finance, Community, Manufacturing.
- XP comes from outcomes: passengers carried, reliability, projects finished well, promises kept, safe operation.
- No XP for repetitive clicking, idling, or building and demolishing.
- Target about 100 hours to level 750. Put the curve in config, and simulate it to check for grind or runaway levelling.
- Skills open new options or modest bonuses. They must never replace good planning.
- Do not lock basic tools such as timetables, maintenance or pausing behind levels.
- Sandbox mode unlocks everything.

## D6. Main quest: "Restore the Line"

| Act | Levels | Goal |
|---|---|---|
| 1. Six Passengers | 1-70 | Save the Pasir Gudang line |
| 2. Southern Network | 71-150 | Connect Johor with new stations, feeder buses and trams |
| 3. Lost Lines | 151-249 | Reopen closed routes such as Tampin-Melaka and Taiping-Port Weld. Part E3 lists the lines built for this act |
| 4. Across the Sea | 250-350 | Renew Sabah's line and take it through Kota Kinabalu |
| 5. Made in Malaysia | 351-499 | Grow from repair workshop to own train design |
| 6. First Rails | 500-620 | Build Sarawak's first modern railway |
| 7. Former Glory | 621-750 | Run a reliable layered national network, tested by a final crisis |

- Acts are gated by goals, with levels as a guide. Allow more than one route to each goal.
- In Act 1 the player must run at least one feeder bus route. More trains alone should raise ridership only partly. More trains plus timed buses should do clearly better.
- Failure leads to a setback or a different path, not an instant game over.
- The final test asks whether the railway still works without the player: funded, maintained, trusted and well staffed.
- Endings depend on finances, reliability, public trust, safety and access for smaller towns.

## D7. Side quests

### Types

- **Community:** a school needs a safe crossing, or a village wants its halt back.
- **Heritage:** restore a steam locomotive, or collect old workers' stories.
- **Freight:** win a factory's cargo from the lorries.
- **Emergency:** reopen a flooded line before supplies run out.
- **Investigation:** find out why one bridge keeps failing, or who is padding invoices.
- **People:** train an apprentice who later becomes chief engineer.
- **Festive:** handle the balik kampung rush, when people travel to their home towns for a holiday.

### Rules

- Write 30 handmade quests first, spread across the milestones that supply their systems.
- Then add templates driven by the live game state, such as a neglected bridge or an underserved town.
- Each quest needs a cause, a real choice, a consequence and a follow-up. Avoid "deliver X of Y" filler.
- Limit active offers to 5. Never repeat a template within 10 game years unless its circumstances differ.
- Recurring fictional characters remember past decisions.
- Check historical details against sources and label fictional parts.

### Technical

- Define quests as data files with triggers, stages, choices, effects, and text in Malay and English.
- Add a validator for unreachable stages, missing text and impossible conditions.
- Automatically play through Act 1 on several seeds to confirm it can be completed.

## D8. Last-mile connectivity

### Simulation

- Calculate ridership from the full door-to-door trip: getting to the station, waiting, train, transfer, onward travel, walking, and total cost.
- Access options: walking, cycling, feeder bus, on-demand van, taxi or e-hailing, park-and-ride, drop-off.
- Buses have routes, stops, frequency, operating hours, capacity, fares, reliability, vehicles and drivers.
- Transfer quality depends on timing, walking distance, shelter, signs, live information and combined tickets.
- Late trains can break connections. The player sets how long buses wait, and waiting delays other riders.
- Ridership builds over months as people learn to trust a service. Cutting it early resets that trust.
- Add a "follow a passenger" view showing one trip door to door, with time and cost for each part. Also show why people chose not to travel.
- Add a station access score, and a map layer showing how many people can reach each station within 15, 30 and 45 minutes.

Milestone 2 needs walking, feeder buses, timed transfers and the ridership formula. The rest belongs to Milestone 4; Milestones 4a and 4b built it (Part B).

### Quest chain: "The Last 25 Kilometres"

1. **Grand Opening:** a distant station opens to cheering crowds, and a passenger is stranded.
2. **Quick Fix:** free shuttle, taxi deal or nothing.
3. **Ask Around:** survey students, traders, hospital patients and tourists, who all need different stops.
4. **Who Pays?:** split the cost between the railway, the state, the council and a bus company.
5. **The Missed Train:** a train runs 20 minutes late. Decide whether the last bus waits.
6. **Lasting Link:** permanent network, on-demand service, or development around the station.

- Several solutions can work. A poorly timed free bus should run nearly empty.
- Show the trade-off behind a distant station: cheaper land and an easier route, against worse access and higher running costs.
- Use a fictional town and characters. The ECRL's Kuala Terengganu station is the inspiration.
- Any real-world note must be neutral, dated and sourced, because this situation is changing.

### Other last-mile side quests

- **Night Shift:** factory workers finish after the last bus.
- **School Run:** a safe and punctual route for pupils.
- **Clinic Day:** accessible transport for older patients.
- **Island Connection:** link train, bus and ferry times.

## D9. Stations

### Station view

- Clicking a station opens a 3D view in simple blocks, with a top-down plan for building. Both show tracks, platforms, bridges or subways, entrances, ticketing, waiting areas, bus bays and nearby land.
- Generate layouts from track data plus templates, then allow hand editing in the top-down plan. Label invented layouts as such.
- Show passenger flows, crowding, transfer walking times and problem spots.
- Use flow simulation at normal speeds, and individual people only when zoomed in at Dispatcher speed.
- Station classes: halt, local, regional, interchange, national hub. Class follows from function and is not a purchased level.

### Upgrades

- **Track and platforms:** length, height, extra platforms, passing loops, crossovers.
- **Movement:** stairs, lifts, ramps, bridges, subways, gates, extra entrances.
- **Comfort:** shelter, seats, toilets, lighting, cooling, signs, live information, prayer room, baby care.
- **Access:** tactile paving, bus bays, bike parking, drop-off, park-and-ride, safe walking routes.
- **Commercial:** shops, offices, housing, freight and parcels.
- **Resilience:** drainage, backup power, fire safety.

### Rules

- Never use flat "+X passengers" bonuses. Every upgrade changes a real variable such as capacity, walking time, accessibility, reliability, comfort or income.
- Each upgrade has build cost, upkeep, wear, space needs and construction disruption. Allow staged or full-closure work.
- Overbuilding is possible and wastes money. Heritage buildings need sensitive upgrades.
- Before spending, show the bottleneck and the expected effect as a range.

## D10. National network

- The near-endgame goal is a layered network inspired by German-speaking Europe: intercity, regional express, regional, commuter, tram and bus. Build the tools in Milestone 4. Act 7 uses them as its main goal.
- Add regular-interval timetables, with 60, 30 and 15 minute patterns.
- Add hub stations where services arrive just before and leave just after a shared time.
- Check whether journey times between hubs fit, and suggest where small speed gains matter most.
- Add through tickets, coordinated fares and connection guarantees.
- Score by share of people within 30 minutes of a useful service, door-to-door time, punctuality, transfer success, cost, and access for smaller towns. Do not score by track length alone.
- Respect geography: Sabah and Sarawak have separate networks, and thinly populated areas may be served better by buses.
- Add optional "Verspätung mode" (German for delay) with tighter capacity, an ageing network and knock-on delays.
- Include the ECRL, whose first phase opened in December 2026. It is standard gauge, unlike the metre-gauge main network, so trains cannot run through between them. Verify its current stations and status.
- Do not use real operator names, train brands, logos or liveries for the player's agency or trains.

## D11. Milestone 6: rolling stock and contracts

- From Milestone 1, every train is an individual asset with type, age, mileage, condition, gauge, power type and depot.
- Ways to get trains: buy new, buy used, lease, refurbish.
- Types: diesel and electric multiple units, locomotives, coaches, freight wagons, trams. Enforce gauge, electrification, platform length and axle load limits.
- Procurement stages: specification, tender, bid evaluation, negotiation, deposit, production, delivery, testing, entry into service.
- New trains take years. Used ones arrive sooner but cost more to maintain.
- Compare bids on whole-life cost: price, energy, maintenance, spares, reliability and lifespan.
- Contract terms: milestone payments, late penalties, warranty, spares, maintenance, currency, local content, technology transfer, and options for more units.
- Custom specifications cost more and add risk. Mixed fleets raise spares and training costs.
- Depots have limited capacity. Skipped maintenance lowers availability and safety. Retired trains can be stripped for parts.
- Drivers and technicians need recruiting and training before new trains can run.
- Exchange rates, inflation and elections affect costs and funding.
- Price reference to verify: in June 2026, 10 new sets for the Shuttle Selatan were reported at more than RM200 million, or roughly RM20 million or more per set.

## D12. Milestone 7: local manufacturing

- Stages: depot, overhaul workshop, kit assembly, local component supply, full manufacturing, own design. Each needs skills, capital, suppliers and a track record.
- Site choice depends on land, rail access, port access, power, skilled labour, incentives and local approval, using the existing approvals system.
- Joint ventures with fictional foreign manufacturers trade control and profit for technology and training.
- Productivity improves with units built. Early units are slower, costlier and more fault-prone.
- The factory needs a steady order book. Idle lines lose money and skilled workers leave. The player can smooth orders, take refurbishment work or bid for exports.
- Importing must often remain the better choice. Local production should pay off only with enough volume over time.
- Use fictional manufacturers. Research real prices, lead times and Malaysian rolling stock history for calibration, and record sources in `DATA.md`.

## D13. Simple modes

Give each major system a simple mode that automates it, so players can focus on what they enjoy. This covers maintenance, procurement, manufacturing, feeder buses and timetables.

## D14. Tests

The first nine exist, in `tests/`. The rest come with the systems they test.

- Dispatcher and faster speeds give consistent results over the same period.
- Assets in poor condition fail more often than well-maintained ones across many seeds.
- Act 1 can be completed on several seeds.
- The XP curve reaches level 750 in about 100 hours of simulated normal play.
- Better-timed buses increase ridership at the same cost.
- An unconnected distant station underperforms a connected one with the same population.
- Removing a feeder route lowers train ridership over time, not instantly.
- Lengthening platforms has no effect unless longer trains run.
- A better station with poor service gains few riders.
- A timed hub shortens total trip time without faster trains.
- Peak crowding falls when the actual bottleneck is fixed, not when another part is upgraded.
- Contract payments, fleet availability and factory profitability are calculated correctly.

# Part E. Design changes from the essentials file

Recorded on 24 December 2026 from [docs/chat-essentials.md](docs/chat-essentials.md), Part A. **Status: approved on 24 December 2026, with the recommendations in E3 and E5.**
Only the 3D wording has been changed in Part D so far. The game itself has not been changed. Item numbers such as A3 are those of the essentials file.

## E1. Contradictions and how they are resolved

| # | Conflict | Resolution |
|---|---|---|
| 1 | D9 asked for a 2D station plan. The game is now 3D | 3D blocks to look at, a top-down plan to build in. D9 is changed |
| 2 | The file speaks of the Milestone 1 data model and of what to keep in Milestone 2 | Both milestones are already finished, so new work starts in Milestone 3 and changes are measured against the current model (E4) |
| 3 | Taman Abad and Kampung Melayu Majidee are "proposed" stations; the game labels them invented | Both are true. Show "proposed by the agency", with the label invented, because no public proposal was found |
| 4 | The three Pasir Gudang halts are "unverified"; the game labels their plan sourced | Three newspapers report them, but only search summaries were read. Label them unverified until the research session confirms them. This needs a fourth label in the game |
| 5 | Insolvency in four stages; the game gives a rescue payment and cuts the grant a little more each time | The four stages replace the rescue. The optional hard mode that ends at takeover does not break "no instant game over", because it is chosen at the start |
| 6 | Sabah near level 170 and Sarawak near level 330; Act 4 covers both at levels 221 to 330, and Sabah already runs from the first day | Replaced by 750 levels, with Sabah at 250 and Sarawak at 500. See E5 |
| 7 | "Every trip starts by car, motorcycle or existing bus"; D8 starts trips on foot too | People choose between the trip they make now and rail. Walking stays the way to reach a nearby station |
| 8 | Real power companies appear in the facts; no real companies as characters | The game says "the grid company" |
| 9 | The player can build MRT; metro lines on the map are run by others | Existing metros stay with their operators. The player can build new ones |
| 10 | The research session writes `docs/research/approvals.md`; the game has `APPROVALS.md` | `APPROVALS.md` stays the game's version and is corrected from the research after its pull request is reviewed |
| 11 | Full bus operations; the simple modes in D13 | The same idea. A10's three steps of delegation become the simple mode for buses |

Checked and consistent: stopping after each milestone, fictional people, trams in Milestone 4, Kuching's ART as a separate system, and scoring by access as well as money.

## E2. What is 3D already

| Built | Still to do in Milestone 3 |
|---|---|
| Tilted map with terrain, 3D trains and simple station buildings | Extruded buildings near stations. This needs building outlines from OpenStreetMap |
| Smooth flight from country to region, line and station, off when the device asks for less motion | Continue the flight into the station, and let any key skip it |
| Station plan as a flat drawing | Replace it with 3D blocks: platforms, tracks, entrances and crowding, plus the top-down view |
| One level of detail | A low-detail mode without terrain, buildings or shadows |

MapLibre can do all of this, together with the 3D library already in use, so neither needs replacing. Detailed station models wait until after Milestone 5. Map and terrain licences are in `DATA.md`; any model added later will be listed there too.

Lines changed for 3D: the first two points of "Station view" in D9, the first point of "Working style and rules", and the Milestone 3 line under "Show me before building".

## E3. Which milestone each item belongs in

| Item | Milestone 3 | Milestone 4 | Milestones 5 to 7 |
|---|---|---|---|
| A1 3D | Everything in E2 | | Detailed models after 5 |
| A2 Stations | Motorcycle parking, first in the upgrade list | | |
| A3 Finance | Operating and capital budgets, forecast, four stages, shop income | Public service support for loss-making lines | 5: balance the thresholds |
| A4 Roads and new lines | | Trips by car, motorcycle and bus; congestion, fuel, tolls, parking; the case for a new line; early corridor reservation | |
| A4 Construction | Survey to testing, materials and crews at the worksite | Used for whole new lines | |
| A4 Inland freight | | Customers, contracts, sidings, lorry legs | 6: wagons and locomotives |
| A5 Proposed lines | | Tools for new lines; the first stages of the six | 7: the full lines in Act 7 |
| A6 Sabah and Sarawak corridors | | All | |
| A7 Urban rail | | BRT and trams; demand against capacity | 7: S-Bahn and MRT |
| A8 Station development | Space at the station for shops | Land value, developers, displacement, flood runoff | 5: balance the long-term effects |
| A9 Track | Double track | Quadruple and other-gauge lines | |
| A9 Government | Construction and supply contracts | Federal, state and local relations; elections | |
| A10 Buses | | Route editor, streets, stops, operators, drivers, delegation | 6: buying buses, depots and spares in full |
| A11 Traction power | | Which trains can run where; load shown as green, amber or red | 6: substations, faults, energy bills |

**Fitting the six lines to the acts** (all six are invented and none is guaranteed):

| Act | Line stages |
|---|---|
| 2. Southern Network | Cross-Johor from Batu Pahat to Kluang, with a timed bus to Mersing; JB to Pontian; the Kempas Baru interchange of Johor X |
| 3. Lost Lines | Port Dickson branch; Tampin to Melaka; Taiping to Sitiawan |
| 7. Former Glory | The remaining stages, the Northern Line and the True East Coast Line. A timed bus counts where it is the better answer |

Acts 4, 5 and 6 have none, because they are about Sabah, Sarawak and train building. High-speed rail proposals by others stay separate, shown as neutral map labels.

**Cut:** nothing. **Postponed:** real bus routes until their data can be downloaded, because this network blocks data.gov.my; detailed models; the parts of A7, A10 and A11 marked 6 and 7.

**Risk:** Milestone 4 becomes much larger than the others. Recommendation: build it in two parts with a stop after each. 4a covers the Peninsula: roads, buses, new lines, trams and station development. 4b covers Sabah and Sarawak: corridors, government and freight.

## E4. Data model changes

The map can already hold a section with the status "proposed", but the player's changes can only alter sections or add a station. This was so until Milestone 4a, which added a change that lays a whole line.

| Now | Change | Needed for | Milestone |
|---|---|---|---|
| One list of money entries | Mark each as operating or capital, and mark grants that may be spent on only one thing | A3 | 3 |
| Count of rescues | Stage of insolvency, control kept by the player, support agreements | A3 | 3 |
| Station works as four fixed options | A layout: platforms, stairs, bridges, gates, entrances and land, each with size, capacity and condition | Stations | 3 |
| A fixed 12-minute penalty for every change of train | A walking time for each station, taken from its layout. Today the walk is shown but does not affect ridership | Hubs | 3 |
| Projects as a halt, loop or small upgrade | Work packages with a contractor, materials, progress and closures | A4 | 3 |
| Track count of 1 or 2 | Any number of tracks, and lines of another gauge beside them | A9 | 3 for double, 4 for more |
| Labels sourced, estimated, invented | Add unverified | Facts | 3 |
| Changes: alter a section, add a station | Add a new section with its route, slopes, curves and type: beside a road, new route or in the street | A5, A6 | 4 |
| Overhead wire yes or no | Power type: none, 25 kV overhead or 750 V third rail. Later the substation that feeds it | A11 | 4, then 6 |
| One road alternative for all trips | Groups of travellers with car, motorcycle or bus | A4 | 4 |
| Federal and state relations | Add local councils | A9 | 4 |
| Bus route as a line of stops | Streets, stops, vehicles, drivers, depot, operator and degree of automation | A10 | 4 |
| Nothing | Land value and use around stations; freight customers and contracts | A4, A8 | 4 |

Every step will read older saves, as Milestone 2 does with those of Milestone 1. The random number streams, the calendar, the fault system and the approval stages need no change.

## E5. 750 levels, one third for each region

The owner decided this on 24 December 2026. It replaces the 500 levels of the original prompt.

| Levels | Region | Acts |
|---|---|---|
| 1 to 249 | Peninsula | 1 Six Passengers, 2 Southern Network, 3 Lost Lines |
| 250 to 499 | Sabah | 4 Across the Sea, 5 Made in Malaysia |
| 500 to 750 | Sarawak | 6 First Rails, 7 Former Glory |

- Large projects in Sabah and Sarawak open only by level (`REGION_LEVEL` in `src/config/works.ts`). Winning an act early does not open them. Each region gets one grant on the day it opens.
- Sabah's existing trains are in the player's hands from the first day, because they run today.
- Goals still decide when each act ends. If the next act has to wait for its region, the Story tab says so and names the level.
- Levels are quick at first and slow at the end, so that the levels of each region fit its acts. The scripted players end Act 3 at about level 270 and Act 5 at about level 480.
- Saves from the time of 500 levels keep their XP and their finished acts.

## E6. Two station ideas checked against real track

| Place | Nearest existing track | Finding |
|---|---|---|
| Taman Abad | JB Sentral to Kempas Baru, double track with overhead wire, about 1.3 km away | No branch is needed for a halt on that line, but 1.3 km is a long walk, so it depends on a bus or motorcycle parking |
| Kampung Melayu Majidee | The same line, about 0.9 km away | The same, with a shorter walk |

A station inside either neighbourhood would need a new branch about as long as those distances, through built-up land. That is not recommended. No existing line has been moved.
The positions of the neighbourhoods are estimates, because the map data has no point for either, so the distances could be wrong by a few hundred metres.

## E7. Planner's review

The view of a sceptical transport planner, as asked for in A12.

| Question | Covered | Missing | Smallest useful addition | Milestone |
|---|---|---|---|---|
| Who travels from where to where | Every pair of stations, from population, distance and door-to-door time | Jobs, schools, hospitals and visitors. Pasir Gudang's factories attract riders only through one side quest | A weight for places that attract trips, from OpenStreetMap land use | 4 |
| Travel to Singapore | The RTS Link is on the map as being built, but does nothing. The README says the cross-border shuttle is left out | A large part of travel around Johor Bahru, so ridership there is likely to be wrong | A border point with a daily number of travellers, and the RTS Link as an outside service | 4 |
| Cars and motorcycles | One road alternative with fixed speed and cost | Motorcycles, congestion, parking, tolls and who owns a vehicle | Three groups: car, motorcycle, neither | 4 |
| Wider land use | Population near stations, fixed for good | Growth, decline, and what a station does to its surroundings | Slow yearly change by area, before the full system in A8 | 4 |
| Alternatives to rail | Feeder buses to stations | Any answer other than rail to a travel need | Every study of a new line also shows express bus, BRT and doing nothing | 4 |
| Governance | Trust near stations, relations with the ministry and the state, objections and court | Local councils, contracts, and who carries overruns | A funding agreement for each large project | 3 |
| Fares people can afford | Fares set by distance, passes, off-peak discounts | Who is priced out. The model has no incomes | A concession fare, and a count of people for whom the bus or train is too dear | 4 |
| Level crossings | One request about an unsafe crossing | Crossings elsewhere, and the risk from adding trains | Crossings from OpenStreetMap, with a risk that grows with trains and traffic | 3 |

The most serious gap is Singapore, because Act 2 takes place in Johor.

## E8. Fewer words on screen

The owner asked on 24 December 2026 for about half the words on the interface, with less relevant information behind buttons.

| | New game | Act 5 |
|---|---|---|
| Words in the left panel before, all 13 tabs added up | 3,621 | 4,670 |
| After | 946 | 815 |

These are the English counts in a window 1,440 pixels wide, without the closed drop-down lists and with every section as the game first shows it.

- Six tabs are always in view. The others stand behind **More**, and Lines, Factory and Goods come forward in the acts that need them (`wanted` in `src/ui/views.ts`).
- `fold` in `src/ui/dom.ts` turns every section with an `<h3>` heading into one that opens and closes. A section stays open when its heading has `data-open`. Use that for anything the player has to act on now, such as an event with an answer to pay for.
- A sentence that only explains gets `class="why"`. The **?** button shows or hides all of them, and the choice is kept in the browser.
- Labels such as "estimated" and "invented" stay beside their figures. They are never part of a `why` sentence.
- New features follow the same rules.

## E9. New items from the updated essentials file

Recorded on 24 December 2026 from [docs/chat-essentials.md](docs/chat-essentials.md), sections 1, 2 and Part A. **Status:** the items with proposed Milestones 8, 9 and 10 were approved and built the same day, see Part B. Milestone 11 followed later the same day. Rows marked **built** are done. The first table and the one on station features describe the game as it was before Milestone 8. Two files support this section: [docs/ktmb-fleet.md](docs/ktmb-fleet.md), a list of real train classes, and [the map of the eleven lines](docs/maps/malayan-rail-proposed-lines.png), drawn by `docs/maps/map-proposed-lines.py`. That script also needs a coastline file, `land.json`, which is not in the repository.

Item numbers from A1 to A17 are those of the essentials file, not parts of this one. When this was recorded, Milestones 1 to 7 were finished, so new work needed new milestones. Four were proposed: 8 for track, power and stations, 9 for lines and cableways, 10 for trains and the museum, and 11 for the economy and workers.

### Items and milestones

| Item | What the owner asks for | The game before Milestone 8 | Extends milestone | Proposed milestone |
|---|---|---|---|---|
| Metre gauge (section 1 of the essentials file) | Everything the player builds is metre gauge, trams included. The ECRL and the existing urban and airport lines keep their own gauge (question 3) | New lines are metre gauge by default. In Sarawak the player can choose standard gauge, with two train types for it | 4 | 8, **built** |
| Electric from opening (A11) | New railways open with 25 kV overhead wire, new trams with 750 V DC. Diesel services can be upgraded in stages | Wire on a new line is an option, off by default. Trams have no power supply in the model | 4, 6 | 8, **built** |
| Power outages (A11) | Random local outages that repeat with the same game seed and can be switched off. The player can hold trains, switch to a backup feed, send a rescue engine, run buses, inform passengers, and invest later | The points in the Peninsula that feed the wires fail at random, repeatable with the seed, and trains there crawl for one to three days. Buying a second supply, which is the backup feed, prevents it. There is no switch and no other answer | 6 | 8, **built** |
| Station features (A13) | Separate small upgrades for halts and interchanges, and lifts that can break | See "Station features" below | 3 | 8, **built** |
| Lines 7 to 11 (A5) | Western Sarawak, Kuching-Miri, Lawas-Kota Kinabalu, Kota Kinabalu-Kudat, Kota Kinabalu-East Sabah | See "The eleven lines" below | 4, 7 | 9, **built** |
| Missing parts and new stops of lines 1 to 6 (A5) | Senai Airport, Taman Gaya, Gelang Patah and others | Partly there. See "The eleven lines" below | 4, 7 | 9, **built** |
| Cableways, Sabah only (A15) | A feeder for steep places, first at Kundasang, compared with rail and with a bus | Nothing | 4 | 9, **built** |
| Train museum (A16) | A catalogue in two wings, metre and standard gauge, with real classes to read about and invented trains to order | Orders are placed in the Trains tab, for general types | 6 | 10, **built** |
| Buying trains (A17) | New, joint order, local assembly, lease, used or rebuilt, with checks that a train fits | All routes except the joint order. Gauge, wire and axle load are checked, and platform length when a train is made longer. The outline of the train, platform height, couplers, signalling and climate are not | 6, 7 | 10, **built** |
| At most 50 train types (A17) | A limit on types, not on the number of trains, with families that share parts | 8 general types and no limit | 6 | 10, **built** |
| Economy (A14) | Warnings of booms, recessions and changes in prices and interest, with choices and a calm mode | Diesel, electricity and exchange rates move. The basic interest rate does not. There are no booms, recessions or calm mode | 5, 6 | 11, **built** |
| Freight near homes (A14) | Freight only after a customer signs. Compare loops, night paths and separate routes | New goods traffic starts with a contract. The comparison is missing | 4 | 11, **built** |
| Workers (A14) | Migrant and local workers, fair recruitment, welfare, apprentices, responsibility for subcontractors | Drivers and technicians are hired and trained. The rest is missing | 6 | 11, **built** |

All figures for cableways are invented until they are researched. The owner's estimate for lines 1 to 11 is about 150 trains for an hourly service and about 300 for a half-hourly one.

### The eleven lines

All eleven are invented and none is guaranteed. The table shows the state before Milestone 9, which added the missing parts.

| Line | In the game before Milestone 9 | Missing before Milestone 9 |
|---|---|---|
| 1 Cross-Johor | Rail from Kluang to Batu Pahat, a timed coach to Mersing | Rail from Kluang to Mersing, Mersing Jetty |
| 2 West Coast | Rail from Kempas Baru to Pontian, Batu Pahat to Melaka, and Melaka to Port Dickson and Seremban | Pontian to Batu Pahat; Skudai and Senai Airport |
| 3 Northern | Sungai Petani to Tanah Merah, and the Kulim branch | The Rantau Panjang branch as a project |
| 4 True East Coast | Kempas Baru to Kota Tinggi, Mersing, Endau and Kuantan, inland by way of Jemaluang. Coaches to Bandar Penawar, Tanjung Sedili and Muadzam Shah | The coastal route by way of Tanjung Sedili; Taman Sri Saujana, Taman Gaya, AEON Tebrau/IKEA and Johor Jaya. "AEON Tebrau/IKEA" needs a neutral name |
| 5 Johor X | The Kukup branch | The branch to the Port of Tanjung Pelepas for passengers, Desaru, Pengerang, and new urban stops (A5) |
| 6 North West Coast | Klang to Teluk Intan, Sitiawan and Taiping | Setia Alam |
| 7 Western Sarawak | Nothing | All of it |
| 8 Kuching-Miri | Kuching to Serian by way of Siburan, Bintulu to Samalaju and on to Miri | Serian to Bintulu; Kota Samarahan |
| 9 Lawas-Kota Kinabalu | Beaufort to Sipitang and Sindumin | Sindumin to Lawas, with the crossing between Sabah and Sarawak |
| 10 Kota Kinabalu-Kudat | Kota Kinabalu to Tuaran | Tuaran to Kudat |
| 11 Kota Kinabalu-East Sabah | Nothing | All of it, with the branches to Tawau and Semporna |

The data model can hold the track, stops and slopes of all these lines. Each needs an entry in `public/data/lines.json`, which `scripts/data` makes from map data. The state border at Sindumin, on line 9, and the cableways needed new fields, which Milestone 9 added.

### Station features

| In the game before Milestone 8 | Partly in the game | Missing before Milestone 8 |
|---|---|---|
| Motorcycle parking, level boarding, lifts, same-platform changes, station drains, bus bay, places for booked cars | Live times are bought for the whole region. Seats, toilets, prayer room and signs come as one package | Posted departure sheet, help button, coach position boards, a bus station next door, a public way through the station, fans, drinking water, covered walks, ramps, level crossings for people on foot. Lifts never break |

### Conflicts and what this file assumes until the owner decides

| # | Conflict | Assumed for now |
|---|---|---|
| 1 | A9 of the essentials file says to keep 500 player levels, with Sabah opening near level 170 and Sarawak near 330. The owner chose 750 on the same day | E5 stands: 750 levels, Sabah at 250, Sarawak at 500 |
| 2 | The essentials file speaks of a story in six acts, with the goal of a national network in Act 6 | Seven acts, as in D6. The network goal is in Act 7 |
| 3 | Metre gauge only, but Sarawak offers standard gauge | The rule wins. Settled in Milestone 8: the choice is gone, and older saves that used it still work |
| 4 | Electric from opening, but the game's default is diesel and its first trains on new lines are diesel | The rule wins. It raises the price of a line by RM3.2 million a kilometre in the game, so the opening grants for Sabah and Sarawak were raised in Milestone 8. The scripted players win every act again |
| 5 | New lines in Sabah and Sarawak must be electric. The game does not offer electric trains for sale there, there is no electric train for goods, and feeding points exist only in the Peninsula | Settled in Milestone 8, which added all three |
| 6 | The new wire in Sabah joins the old diesel line | Diesel trains may run under the wire, so services can still run through |
| 7 | The halts at Taman Daya, Bandar Baru Seri Alam and Pasir Putih are labelled unverified in the game | The plan for the three halts can be labelled sourced. The [New Straits Times report](https://www.nst.com.my/news/regional/2026/12/1604087/kempas-baru-pasir-gudang-train-service-temporarily-suspended-jan-1) was read in full on 24 December 2026: the national railway company, KTMB, expects them to be completed in 2028. Their exact positions stay estimated |
| 8 | The museum shows real classes with real makers, while D10 and D12 keep real train brands and makers out of the game | Real names may appear in an exhibit as history, without logos or liveries. Trains to order stay invented |
| 9 | The fleet list rests on one Wikipedia page whose counts do not all agree | Each exhibit is labelled unverified until a primary source confirms it |

### Questions for the owner

Questions 1 to 3 are answered. For questions 4 to 7 the game uses the answers in brackets until the owner decides.

1. Should Milestone 8 come first, before any new line is added? **Yes. It is built.**
2. Does "electric from opening" also cover closed lines that the player reopens, such as Tampin to Melaka? **Yes.**
3. Do the metros that the player builds follow the metre gauge rule too? May the existing urban and airport lines stay as they are? **Metros are exempt from the rule, and the existing lines stay as they are.**
4. Should the coastal route of line 4 replace the inland one by way of Jemaluang, or stand beside it as a choice? (Beside it, as a choice.)
5. Are lines 7 to 11 needed to win Act 7, or extra? (The parts added in Milestone 9 are extra.)
6. May the museum name real makers in its exhibits? (Yes, as history only, without logos or liveries.)
7. Do trams, buses and the player's own design count towards the 50 types? (Trams, buses and cableway cabins do not count. The player's own design counts as one type.)
