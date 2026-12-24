# Restoring Malayan Rail: design additions

You already have the original prompt for this game. This file adds to it. Where the two disagree, this file wins.

## 0. What to do with this file

1. Merge the original prompt and this file into one `DESIGN.md`. Treat it as the single source of truth from then on.
2. List any contradictions you resolved, and anything you cut or postponed.
3. Show me the revised plan and any changes needed to the Milestone 1 data model. Wait for my reply before changing work that is already built.
4. Then continue with the current milestone. Do not build later milestones early, but make sure the data model can support them.
5. Stop after each milestone, tell me how to run it, and list what to playtest.

All rules in the original prompt still apply: deterministic seeded simulation, simulation separate from UI, commented config files, sourced/estimated/invented labels, fictional people and companies, and accessibility.

### Changes to the original prompt

- **Time:** the continuous calendar in section 2 replaces "monthly turns".
- **Milestones:** there are now seven, not five. See section 1.
- **Balancing:** Milestone 5 balances what exists by then. Do another balancing pass after Milestone 7.
- **Languages:** keep all text in Malay and English string files from the start. Quests ship in both languages. Milestone 5 completes the rest.

## 1. Milestones

| Milestone | From the original prompt | Added by this file |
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

## 2. Time

- Use a continuous calendar with pause and three speeds:

| Speed | One game day | One game year |
|---|---|---|
| Dispatcher | 5 minutes | about 30 hours |
| Normal | 2 seconds | about 12 minutes |
| Fast | 0.25 seconds | about 1.5 minutes |

- Make speeds configurable.
- Simulate individual trains only at Dispatcher speed. At other speeds use daily totals, and treat trains moving on the map as illustration.
- Both methods must give consistent ridership, delay and cost results. Test this.
- Auto-pause on important decisions, with alert levels set by the player. Add "skip to next event".
- Long approvals run in the background, so the player always has several projects or operations to manage.

## 3. Maintenance and breakdowns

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

## 4. Sarawak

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

## 5. Levels and skills

- 500 main levels, then unlimited prestige levels with cosmetic rewards only.
- A major unlock every 10 levels. Other levels give a skill point.
- Skill branches: Operations, Engineering, Finance, Community, Manufacturing.
- XP comes from outcomes: passengers carried, reliability, projects finished well, promises kept, safe operation.
- No XP for repetitive clicking, idling, or building and demolishing.
- Target about 100 hours to level 500. Put the curve in config, and simulate it to check for grind or runaway levelling.
- Skills open new options or modest bonuses. They must never replace good planning.
- Do not lock basic tools such as timetables, maintenance or pausing behind levels.
- Sandbox mode unlocks everything.

## 6. Main quest: "Restore the Line"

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

## 7. Side quests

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

## 8. Last-mile connectivity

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

## 9. Stations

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

## 10. National network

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

## 11. Milestone 6: rolling stock and contracts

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

## 12. Milestone 7: local manufacturing

- Stages: depot, overhaul workshop, kit assembly, local component supply, full manufacturing, own design. Each needs skills, capital, suppliers and a track record.
- Site choice depends on land, rail access, port access, power, skilled labour, incentives and local approval, using the existing approvals system.
- Joint ventures with fictional foreign manufacturers trade control and profit for technology and training.
- Productivity improves with units built. Early units are slower, costlier and more fault-prone.
- The factory needs a steady order book. Idle lines lose money and skilled workers leave. The player can smooth orders, take refurbishment work or bid for exports.
- Importing must often remain the better choice. Local production should pay off only with enough volume over time.
- Use fictional manufacturers. Research real prices, lead times and Malaysian rolling stock history for calibration, and record sources in `DATA.md`.

## 13. Simple modes

Give each major system a simple mode that automates it, so players can focus on what they enjoy. This covers maintenance, procurement, manufacturing, feeder buses and timetables.

## 14. Tests to add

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

## 15. Start here

Create `DESIGN.md`, then show me the resolved contradictions, the revised plan and the Milestone 1 data model changes. Real-world facts in this file were current on 24 December 2026. Check them again before using them in the game.
