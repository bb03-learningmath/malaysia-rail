# Restoring Malayan Rail: design

This file merges the original prompt and the additions of 24 December 2026. It is the single source of truth.
Parts A to C were approved on 24 December 2026, including the slower speeds. Part D holds the requirements.

**What is built:** Milestones 1 and 2 of seven (D1). README.md describes the game as it plays today.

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

The speed table is correct in itself, but it does not fit 100 hours to level 500. Assume 40% of play is
paused or at Dispatcher speed, 45% Normal and 15% Fast.

| | One day at Normal | One day at Fast | Game years in 100 hours |
|---|---|---|---|
| As written | 2 s | 0.25 s | about 810 |
| Proposed | 10 s | 2 s | about 120 |

At the written speeds a three-year train order arrives after 37 minutes at Normal, and the campaign would end around the year 2840.
**Decision:** 10 seconds and 2 seconds as defaults, with "skip to next event" for quiet stretches. Speeds stay in config either way.
120 years is still long, so Milestone 5 should check pace again.

## Cut or postponed

Nothing is cut. Postponed: old Kuching line scenario (Milestone 4, optional); individual people in the station view (Milestone 3);
KTMB's GTFS timetable and monthly ridership (until data.gov.my can be reached; noted trip counts are used until then).

## Facts checked again on 24 December 2026

These come from search summaries, because the news sites are blocked from the build machine.

- **ECRL:** opened 12 December 2026 from Kota Bharu to Gombak, 523 km and 16 stations. The Port Klang section is targeted for January 2028. [Business Today](https://www.businesstoday.com.my/2026/12/12/ecrl-is-about-to-reshape-east-coast-moving-people-and-goods-faster-than-ever-before/), [NST](https://www.nst.com.my/amp/news/nation/2026/12/1597402/first-ecrl-passengers-excited-commercial-services-begin). The game map already has 519 km of it as open.
- **Shuttle Selatan trains:** 10 new electric sets for more than RM200 million, in two to three years. [Bernama](https://bernama.com/en/news.php?id=2569271). One outlet printed RM2 billion, which looks like an error.
- **Trans-Borneo Railway:** study finished 7 August 2026 and found it technically feasible. The same report says the full network is **not** commercially viable on its own and needs heavy government support. [The Star](https://www.thestar.com.my/news/nation/2026/10/14/federal-study-found-trans-borneo-railway-project-feasible-s039wak-assembly-told). No source was found for a Bintulu-Kidurong rail proposal, so that mission will be labelled invented unless one turns up.
- **Sarawak law:** the working assumptions in D4 are not verified yet. That research belongs in `APPROVALS.md` before Milestone 4.

# Part B. Revised plan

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


**Before Milestone 3:** show a sketch of a national hub.
**Milestones 3 to 7:** as in the table in D1.

# Part C. Milestone 1 data model changes

Done in Milestone 1. "Now" means the code before it.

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

- TypeScript, Vite and MapLibre GL JS. No backend. Save locally, with export and import to a file.
- Simulation separate from the UI, deterministic from a seed, and unit tested. All balance numbers in commented config files.
- Label every value sourced, estimated or invented. Never present an estimate as fact.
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
- No rail link between regions. Each has its own budget, terrain, demand and approval rules.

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

| Milestone | From the original prompt | Added on 24 December 2026 |
|---|---|---|
| 1 | Map of all three regions, lines, stations, basic timetable, ridership, money | Time controls; every train stored as an individual asset; data model ready for later systems |
| 2 | Southern Johor scenario, approvals | Maintenance and breakdowns; levels and quest framework; Act 1; basic feeder buses; basic station view |
| 3 | Contractors, materials, construction | Full station upgrades |
| 4 | Rest of the Peninsula, Sabah, Sarawak, trams, closed lines | Sarawak process; Acts 2 to 4; full last-mile systems and quest chain; national timetable tools |
| 5 | Balancing, tutorial, events, languages | Complete translation; check levelling pace |
| 6 | - | Rolling stock and contracts |
| 7 | - | Local manufacturing; Acts 5 and 6; final balancing |

Act 1 must be finishable with Milestone 2 systems only. Where it needs a station improvement or a new halt, use a small fixed set of options until Milestone 3 supplies the full systems.

### Show me before building

- **Milestone 2:** the ridership formula with one worked example; the unlock list for levels 1 to 50; five complete sample side quests; a sketch of the station view for a small halt.
- **Milestone 3:** a sketch of the station view for a national hub.

## D2. Time

- Use a continuous calendar with pause and three speeds:

| Speed | One game day | One game year |
|---|---|---|
| Dispatcher | 5 minutes | about 30 hours |
| Normal | 10 seconds (first written as 2) | about 1 hour |
| Fast | 2 seconds (first written as 0.25) | about 12 minutes |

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

- Research and cite the legal position in `APPROVALS.md`: the Ninth Schedule of the Federal Constitution, Railways Act 1991, Sarawak Land Code, environmental rules and MA63.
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

- 500 main levels, then unlimited prestige levels with cosmetic rewards only.
- A major unlock every 10 levels. Other levels give a skill point.
- Skill branches: Operations, Engineering, Finance, Community, Manufacturing.
- XP comes from outcomes: passengers carried, reliability, projects finished well, promises kept, safe operation.
- No XP for repetitive clicking, idling, or building and demolishing.
- Target about 100 hours to level 500. Put the curve in config, and simulate it to check for grind or runaway levelling.
- Skills open new options or modest bonuses. They must never replace good planning.
- Do not lock basic tools such as timetables, maintenance or pausing behind levels.
- Sandbox mode unlocks everything.

## D6. Main quest: "Restore the Line"

| Act | Levels | Goal |
|---|---|---|
| 1. Six Passengers | 1-50 | Save the Pasir Gudang line |
| 2. Southern Network | 51-120 | Connect Johor with new stations, feeder buses and trams |
| 3. Lost Lines | 121-220 | Reopen closed routes such as Tampin-Melaka and Taiping-Port Weld |
| 4. Across the Sea | 221-330 | Renew Sabah's line and build Sarawak's first modern railway |
| 5. Made in Malaysia | 331-430 | Grow from repair workshop to own train design |
| 6. Former Glory | 431-500 | Run a reliable layered national network, tested by a final crisis |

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
- **Festive:** handle the balik kampung rush.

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

Milestone 2 needs walking, feeder buses, timed transfers and the ridership formula. The rest can wait for Milestone 4.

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

- Clicking a station opens a 2D top-down plan with tracks, platforms, bridges or subways, entrances, ticketing, waiting areas, bus bays and nearby land.
- Generate layouts from track data plus templates, then allow hand editing. Label invented layouts as such.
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

- The near-endgame goal is a layered network inspired by German-speaking Europe: intercity, regional express, regional, commuter, tram and bus. Build the tools in Milestone 4. Act 6 uses them as its main goal.
- Add regular-interval timetables, with 60, 30 and 15 minute patterns.
- Add hub stations where services arrive just before and leave just after a shared time.
- Check whether journey times between hubs fit, and suggest where small speed gains matter most.
- Add through tickets, coordinated fares and connection guarantees.
- Score by share of people within 30 minutes of a useful service, door-to-door time, punctuality, transfer success, cost, and access for smaller towns. Do not score by track length alone.
- Respect geography: Sabah and Sarawak have separate networks, and thinly populated areas may be served better by buses.
- Add optional "Verspätung mode" with tighter capacity, an ageing network and knock-on delays.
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
- The XP curve reaches level 500 in about 100 hours of simulated normal play.
- Better-timed buses increase ridership at the same cost.
- An unconnected distant station underperforms a connected one with the same population.
- Removing a feeder route lowers train ridership over time, not instantly.
- Lengthening platforms has no effect unless longer trains run.
- A better station with poor service gains few riders.
- A timed hub shortens total trip time without faster trains.
- Peak crowding falls when the actual bottleneck is fixed, not when another part is upgraded.
- Contract payments, fleet availability and factory profitability are calculated correctly.
