# Design audit: DESIGN.md against the code, and a planner's review

Commits: first reviewed at `14de532` (Milestones 1 and 2), then rechecked in full at `1ef52b0` (Milestone 3 on main). Date: 24 December 2026.

**Unless a line names `14de532`, every statement, number and file:line below is about `1ef52b0`.**

## Summary

Milestone 3 delivers nearly everything E3 lists for it. The station queue model, restricted grants, tenders and level crossings all run, and all 17 tests in `tests/m3.test.ts` pass. No finding is Critical. Three problems matter most:

- A second track is paid for in full but reaches only part of the section if a halt opens during the work (DA-01).
- A region that never borrows can still overspend without limit (DA-02).
- In the one scenario tested, a rescue was passed by stopping most passenger trains, and that had no public cost (DA-18).

| | High | Medium | Low |
|---|---|---|---|
| Job 1 (DA) | 3 | 10 | 7 |
| Job 2 (TP) | 3 | 5 | 2 |

DA-04, DA-07 and TP-05 are not counted, because they are fixed.

Numbers marked S, D or M come from three scripts. Run each with `node docs/reviews/scripts/run.mjs docs/reviews/scripts/<file>`:

- **S**: `design-state.ts`, under a minute
- **D**: `design-demand.ts`, under a minute
- **M**: `design-m3.ts`, about two minutes, new for this recheck

"Unmerged" research is on `origin/claude/research-rail-facts` or `origin/claude/compassionate-tesla-owjfca`. I did not check its sources again.

## Status of every finding

| Finding | At `1ef52b0` | Severity now |
|---|---|---|
| DA-01 doubling and halts | Still present, now reachable in play | High |
| DA-02 finance and overdraft | Changed: restricted grants work, the overdraft gap remains | High |
| DA-03 construction stages | Changed: tender and survey built, testing is not | Low (was High) |
| DA-04 motorcycle parking | Fixed | - |
| DA-05 station condition | Still present | Medium (was High) |
| DA-06 saves and trials | Changed: version 4 and save upgrade done | Low (was Medium) |
| DA-07 walking time | Fixed | - |
| DA-08 Part C "Done" rows | Changed: class and plots exist, two rows still not done | Medium |
| DA-09 XP | Still present, larger with crossings | Medium |
| DA-10 wrong Act | Still present | Medium |
| DA-11 platform test | Still present | Medium |
| DA-12 Johor relations | Still present | Medium |
| DA-13 public support | Still present | Medium |
| DA-14, 15, 16, 17 | Still present | Low |
| DA-18 rescue conditions | New | High |
| DA-19 finance and contract tests | New | Medium |
| DA-20 gaps in the takeover | New | Medium |
| DA-21 station layout | New | Medium |
| DA-22 out-of-date lines in DESIGN.md | New | Low |
| TP-01, 02, 03 | Still present | High |
| TP-04, 06, 07 | Still present | Medium |
| TP-05 crossing data | Fixed; see TP-09 to TP-11 | - |
| TP-08 very frequent service | Still present, with a remedy at level 45 | Low |
| TP-09 crossing risk model | New | Medium |
| TP-10 crossing consequences | New | Medium |
| TP-11 no crossings on the Act 1 line | New | Low |

## Quick check on Milestone 4a (`a3180bd`)

Milestone 4a reached main while this report was being finished. The team did not review it. The lead checked a few findings on `a3180bd`; the rest of this report still describes `1ef52b0`.

- **DA-01, still present, from code.** The finished track is still applied to the section's stored id only (`src/sim/projects.ts:214`). The same line now also builds four tracks.
- **DA-02, still present.** With no loan, cash reached -RM4.5bn by day 900 at stage 2, with no rescue.
- **DA-13 and TP-03 need a recheck.** 4a adds public support for loss-making services (`src/sim/support.ts`), which was not reviewed.

## Decide now that Milestone 3 is on main

| Decision | Finding |
|---|---|
| Fix the second track before more players reach level 45 | DA-01 |
| What triggers a rescue for a region that has not borrowed | DA-02 |
| What a rescue asks for, apart from a balanced account | DA-18, DA-13, TP-03 |
| Whether a takeover also stops works already in the pipeline | DA-20 |
| Whether crossing risk is labelled invented, and what a collision costs | TP-09, TP-10 |
| Whether small works should pay XP | DA-09 |
| What workmanship and station condition do | DA-05 |

# Job 1: DESIGN.md against the code

In this report, "Affects Milestone 3 now" means that the finding concerns code, numbers or text that shipped in Milestone 3.

## High

### DA-01. A second track covers only part of the section if a halt opens during the work
- **Problem:** a new halt splits a section. The first part keeps the id and the rest becomes `<id>+<station>` (`src/sim/world.ts:40`). A `double` project keeps the id it was proposed with, and `finish` changes only that id (`src/sim/projects.ts:183-185`). The price and time were set for the whole section.
- **Confirm:** M probe 1 runs real projects on `e306` (9.35 km) with the Taman Daya halt opening first. The player pays RM139.7m. Then 4.14 km has two tracks and 5.21 km has one. During night work, only the first part carries the 3-minute slowdown. From reading the code, closing the line has the same gap, because the closure also uses the old id.
- **Reach:** all three planned Act 1 halts are on `e306` and `e307`. Second tracks need level 45, or a sandbox.
- **Smallest fix:** store the original section and its start and end in km, and apply the closure, slowdown and result to every piece in that range. Add a test with a halt opening during the work.
- **Affects Milestone 3 now:** yes.

### DA-02. A region that never borrows still has no spending limit
- **Fixed part:** grants for one purpose are a separate balance (`funds`) that only matching projects can draw on (`src/sim/finance.ts`, `drawFund`). M probe 5: after a month of running costs a RM30m station grant is untouched, and cash is the same as without it.
- **Still present:** a rescue needs the loan to be at its limit (`finance.ts:38`). M probe 2: RM3bn overdrawn with no loan stays in stage 2 for 13 months, with no rescue, and cash reaches -RM3.2bn. With the loan at its limit, the same overdraft is paid off within a day and leaves RM20m. BA-01 in `balance.md` covers the exploit.
- **Also:** `PURSE` (`src/config/m3.ts`) counts all `works` and `quests` as running costs. That includes overhauls and the RM1.8m footbridge request. Putting off overhauls therefore helps a region meet the rescue condition.
- **Smallest fix:** trigger on cash plus unused credit, and limit what one rescue pays.
- **Affects Milestone 3 now:** yes.

### DA-18. Closing the railway meets the rescue condition; running it as before does not
- **Problem:** after a rescue, cash must be positive and the running result must not be negative over the last three months. Nothing measures service. The grant also falls by 10%, about RM5.5m a month, and today's Peninsula already loses about RM0.7m a month (M probe 3).
- **Confirm:** M probe 14 starts from a forced rescue of the Peninsula, with the RM400m loan at its limit (1 seed):

| After the rescue | Outcome | Riders a day in the last month | Loan |
|---|---|---|---|
| Nothing changed | Takeover on day 301 | 57,827 | RM200m |
| Low upkeep | Takeover on day 421 | 53,750 | RM200m |
| Services that lost money in the first month paused | Condition met by day 422 | 1,767 | RM400m |

- **Public cost of closing:** none in trust or relations. No code links a paused service to either. Being taken over is also cheap: half the loan is written off and federal relations stay at 50 (M probe 4).
- **Design:** A3 says loss-making lines can be defended by what they achieve. A rescue now asks for the opposite.
- **Not tested:** higher fares, or a mix of small cuts.
- **Smallest fix:** add a minimum of train-km or riders to the agreement, compared with the year before.
- **Affects Milestone 3 now:** yes.

## Medium

### DA-05. Station condition and workmanship have no effect
- **Problem:** a station's condition wears, is inspected and is shown, but nothing reads it for riders, money or faults. E4 promised a condition for each part of the layout. Offers for station works show "Workmanship: 78 of 100" or similar. For a station that number only raises the condition (`projects.ts:181`), so it changes nothing. For a second track it does matter.
- **Confirm:** M probe 13: KL Sentral at 72 or 89 gives identical cash and riders after two months. S probe 5 finds the same for all stations at 1 of 100. S probe 6: a train's building year has no effect on wear either.
- **Smallest fix:** let poor condition slow the gates and stairs, or remove workmanship from station offers and say that station condition is only shown.
- **Affects Milestone 3 now:** yes.

### DA-08. Two rows marked "Done in Milestone 1" in Part C are still not done
- **Changed:** station class now exists, worked out from tracks and importance (`src/sim/station.ts:15`), and works have a place on the plan. DA-21 covers the layout.
- **Still present:** a service has no interval pattern and no closures of its own. Costs are kept by category and service after a month closes, so no train or station has a cost history.
- **Smallest fix:** correct Part C, and add yearly totals by asset before Milestone 6 needs whole-life cost.
- **Affects Milestone 3 now:** no.

### DA-09. XP for waiting, copied services and small works
- **Small works:** 100 crossings given barriers (RM90m) earn 6,844 XP in 110 days, against 844 without them. That is level 14 (M probe 7). 29 of the 100 have no trains. Each pays the 60 XP of a station upgrade. The balance reviewer's test at `14de532`, 162 shelters for level 20, uses the same rule.
- **Waiting:** an untouched game earns 1,113 XP in 150 days, level 3 (S probe 2). D5 says no XP for idling.
- **Copies:** a free copy of a Klang Valley service earned 2,735 XP in 90 days against 844 without it. Removing it and adding it again earned 2,210 more (S probe 8). BA-07 covers this.
- **Smallest fix:** pay for the drop in risk or the riders gained, not for completing the work.
- **Affects Milestone 3 now:** yes.

### DA-10. APPROVALS.md names the wrong Act for the Peninsula
It says a railway in Peninsular Malaysia needs approval under the Railways Act 1991 (Act 463, line 19). Milestone 3 did not change the file. The unmerged `docs/research/approvals.md` read both Acts and says the Peninsula comes under the Land Public Transport Act 2010 (Act 715). It also reports a three-month objection period, where the game has 45 days; `APPROVALS.md` admits the shorter period. **Fix:** correct the rows when the research is merged, as E1 row 10 plans. **Affects Milestone 3 now:** no new text depends on it.

### DA-11. The test for longer platforms does not lengthen a platform
"A longer platform brings nobody without longer trains" sets `fit[b].platform = 1` (`tests/m2.test.ts:55`). The field is `platformM`, so nothing changes and the test cannot fail. The rule holds in the code, because demand never reads platform length. **Fix:** set `platformM`, remove the `any`, and check that a longer train is then accepted. **Affects Milestone 3 now:** yes. The queue model has added new uses of `platformM`, such as walking distance.

### DA-12. Projects in every state depend on Johor's opinion
The land stage uses `relations.state.Johor` for every project (`projects.ts:47`), and `rel()` can change only Johor. S probe 7: a passing loop at Lumat Centre in Sabah gets its land in 155 days with Johor at 0, and 127 days at 100. Second tracks have a land stage too. **Fix:** use the state the project is in, starting at 50. **Affects Milestone 3 now:** yes.

### DA-13. The support and funding agreements promised for Milestone 3 were not built
- **Problem:** E4 puts "support agreements" in Milestone 3, and E7 puts "a funding agreement for each large project" there. E3 puts public service support in Milestone 4. Neither exists, and the "done" list in DESIGN.md does not say they moved. E7 also asks who carries overruns. In the code the region always does, with no limit or sharing.
- **Smallest fix:** say in Part E that both moved to 4a, or add the service condition from DA-18 as a first agreement.
- **Affects Milestone 3 now:** yes.

### DA-19. Some of the required finance and contract tests do not prove their rule

| Required | What exists in `tests/m3.test.ts` | Gap |
|---|---|---|
| A3: restricted grants can't pay operating costs | Line 34 checks that an access grant is not spent on seats, then is spent on parking | No running cost is ever charged. M probe 5 shows the rule holds |
| A3: each stage triggers and clears | Lines 22-33 reach stages 1 to 4. A takeover ends | No test for warning or squeeze returning to sound, or for a rescue agreement being met. In `finance.ts` all three exist |
| A3: same seed gives same result | `tests/game.test.ts:22` compares whole games. `act1-e.test.ts` continues a save with halts under way | No grant application, supply contract or trouble stage takes part |
| D14: peak crowding falls only at the real bottleneck | Line 43: more gates at KL Sentral change nothing, a second footbridge does | None. This test is real |
| D14: contract payments are correct | Offers differ and steel moves them (line 57) | Nothing compares the money paid with the accepted offer, staged payments or extra ground costs |

**Smallest fix:** four short tests. **Affects Milestone 3 now:** yes.

### DA-20. A takeover is easy to get around
- **Problem:** the game says the ministry "sets fares and allows no new works". The check runs only when a work is proposed (`projects.ts:76`).
- **Confirm:** M probe 3. During a takeover, an offer for a footbridge at KL Sentral is accepted, building starts and RM25.5m is paid. Changing a fare is refused, but adding a copy of the same service with a free fare is allowed. The squeeze has the same gap for offers, from reading the code.
- **Smallest fix:** call `capitalStop` in `startBuild` too, and refuse new fare tables during a takeover. If works already in the pipeline should go on, say so in the text.
- **Affects Milestone 3 now:** yes.

### DA-21. The station layout is a template with slots, and DESIGN.md promises more
- **E4 asks for:** platforms, stairs, bridges, gates, entrances and land, each with size, capacity and condition. **Built:** fixed widths and gate counts for each class, plus which works exist and in which slot (`StationFit`, `FLOW` in `config/m3.ts`).
- **D9 asks for:** five classes (halt, local, regional, interchange, national hub). **Built:** three. Two hubs are named in the code (JB Sentral and Gemas, `station.ts:17`).
- **Flat bonus:** lifts multiply the people a station can draw on by 1.025 everywhere (`station.ts:78`). D9 rules out flat passenger bonuses. The factor ignores how many platforms lack step-free access and who needs it.
- **Documentation:** the README and DATA.md say layouts are invented. DESIGN.md does not record the simpler model.
- **Smallest fix:** record it under Milestone 3 in Part B, and say which parts wait.
- **Affects Milestone 3 now:** yes, in the documents.

## Low

- **DA-03. No testing stage, and no crews at the worksite.** Tender, survey, offers, bad ground and late deliveries are built. E3 says "survey to testing, materials and crews at the worksite". Building steps end with "track, signals and power", then an inspection. Materials are a price and a chance of delay. **Fix:** add a testing step, or note the change. **Affects Milestone 3 now:** yes.
- **DA-06. Trial forecasts can still change the real game.** Save version 4, the upgrade from 3 and the `flow` copy are done. `Game.trial` (`src/sim/game.ts:178`) still shares nested fields: a trial that edits `trust` or `act` changes both for good (S probe 11). Nothing does this today. The test for a Milestone 2 save has no project under way. **Fix:** copy the whole state, and add a project to the test. **Affects Milestone 3 now:** the missing test does.
- **DA-14. Balance numbers in the simulation.** Examples added in Milestone 3: the chance of a grant (`fundChance` in `finance.ts`), the shape of the material price (`marketPrice` in `building.ts`), and 1.35 for a far-side entrance (`flowOf` in `station.ts`). The numbers listed at `14de532` are still there too, such as the RM3m punctuality grant. **Affects Milestone 3 now:** yes.
- **DA-15. Missing labels.** DATA.md says every value has a label. Fare income, freight income and running cost in a service's details have none (`src/ui/views.ts:177`), nor do ledger rows. QA-15 covers the Stops label. **Affects Milestone 3 now:** yes, for the new ledger rows.
- **DA-16. Newer Sabah ridership exists.** DATA.md compares about 950 a day with 1,385 in 2015 and says no newer figure was found. The unmerged `docs/research/costs.md` cites 440,500 trips in 2025, about 1,207 a day. **Affects Milestone 3 now:** no.
- **DA-17. Wording that does not match the rules.** `balance.ts:155` says a rescue brings "debt relief now", but only a takeover cuts the loan. The rescue alert always says the grant falls by 10 points, but the cuts stop after four. E7 calls road speed fixed, but it rises with distance. D5 says basic tools are not locked, yet a loop needs level 40 and a second track level 45 (both in the README). **Affects Milestone 3 now:** yes, the rescue text.
- **DA-22. DESIGN.md is out of date.** Line 10 says Milestones 1 and 2 are built, while Part B says 3 is done. Line 442 says "The game itself has not been changed". Line 424 says only nine tests exist, but the crowding test does too. E2 to E4 and E7 still describe the game before Milestone 3. **Affects Milestone 3 now:** yes.

# Job 2: planner's review

## How far E7 holds up

| Topic | E7 | At `1ef52b0` | My view |
|---|---|---|---|
| Origins and destinations | 4 | Not started | Too generous: TP-01 and TP-02 are missing |
| Singapore | 4 | Not started | Agree on importance; the RTS date falls in Act 1 (TP-04) |
| Cars and motorcycles | 4 | Parking only | Agree; do the "neither" group first (TP-07) |
| Land use | 4 | Fixed population | Agree |
| Alternatives to rail | 4 | Not started | Too late: Act 1 already poses the question (TP-06) |
| Governance | 3 | Tenders built, funding agreement not | See DA-13 and DA-18 |
| Fares | 4 | Not started | Needed with the finance stages (TP-03) |
| Level crossings | 3 | Built | Right start, weak risk model (TP-09, TP-10) |

## High

### TP-01. Adding stations creates travel out of nothing
- **Problem:** travel between two places grows with the square root of each catchment (`gravityA` 0.5). Dividing one catchment between n stations gives √n times the travel before anybody chooses rail.
- **Confirm:** D probe 6. With the same 100,000 people served by 1, 2 or 4 stations, all travel to the town is 424, 601 or 854 trips, and rail riders are 61, 84 or 114.
- **Smallest addition:** fixed zones with their own total travel, shared between the stations people can reach.
- **Milestone:** 4, before any new line is judged. **Affects Milestone 3 now:** no.

### TP-02. The model has no time of day
- **Problem:** waiting uses trips a day over a fixed 17 hours. First and last departure affect only the trains needed and conflicts on the track.
- **Confirm:** D probe 11. Moving the last train on the first Klang Valley service from 21:30 to 14:00 changes riders from 7,274 to 7,369. Commuters would have no train home.
- **New effect:** the station queue is built from a daily total and a fixed peak factor (`moment` 4.5, labelled estimated). A better spread of trains cannot relieve it; only more trains a day or building can.
- **Smallest addition:** morning, day and evening, with a return trip needing a later train.
- **Milestone:** 4, with interval timetables. **Affects Milestone 3 now:** yes, the queue model.

### TP-03. Raising fares has no public cost, and the ministry does it too
- **Problem:** fares change riders and income, but not trust, relations or grants. The overdraft alert advises raising them, and a takeover raises the region's fares by 10%.
- **Confirm:** D probe 10. Commuter fares 50% higher bring 7% more income and lose 19% of riders, and nobody else reacts. Express fares 25% higher lose 54% of riders and 57% of income. I have no sourced figure for how strong the response should be.
- **Smallest addition:** a fare limit and a concession fare as conditions of the agreement in DA-18, and a loss of trust after a sharp rise.
- **Milestone:** 4a at the latest. **Affects Milestone 3 now:** yes.

## Medium

### TP-04. The RTS Link is due in the second month of the game
- **Fact (sourced):** operations are targeted for February 2027, with 40,000 passengers a day expected at launch. The link is expected to replace the KTM Shuttle Tebrau by June 2027. [Wikipedia](https://en.wikipedia.org/wiki/Johor_Bahru%E2%80%93Singapore_Rapid_Transit_System), read 24 December 2026. The date has moved before.
- **In the game:** Bukit Chagar stays under construction for good. It is about 0.45 km from JB Sentral, where the model has 472 boardings a day (D probe 9).
- **Smallest addition:** a dated event that opens it, labelled as a planned date, with a line saying that it has no effect on riders yet.
- **Milestone:** 4a. **Affects Milestone 3 now:** no.

### TP-06. The game never asks whether a bus would serve Pasir Gudang better
At eight trips each way before any halt, the model gives 47 riders and RM371 in fares a day. Trains cost about RM9,150 a day to run (16 trips, 28.6 km, RM20 a km). A bus with the same trips would cost about RM2,800 at the game's own rates, if the road is as long as the railway (estimated). **Smallest addition:** cost per rider for rail, bus and doing nothing in the study report. **Milestone:** 4a. **Affects Milestone 3 now:** no.

### TP-07. Captive riders are invisible
Everyone is compared with a road trip costed as a car, so people with no vehicle are treated like drivers. In Sabah, a built-in preference makes 88% choose rail when train and road feel equal, against 18% in the Peninsula (D probe 7). It probably stands in for missing roads and people without cars (inferred). **Smallest addition:** the "neither" group first. Replace the Sabah preference before Act 4 is balanced. **Milestone:** 4. **Affects Milestone 3 now:** no.

### TP-09. The crossing risk is invented but shown as estimated, and it leaves out speed
- **Label:** the rate `perYear` is marked invented in `src/config/m3.ts:88`. The game shows "One collision in about N years" with the label **estimated**, and DATA.md also says estimated. I found no national figures for level-crossing collisions.
- **Responds to:** trains a day (in proportion), class of road (squared) and protection.
- **Does not respond to:** train speed, number of tracks, sight lines, motorcycles or people on foot. M probe 12: the same crossing has the same risk at its present speed and at 40 km/h. So a slow order, the cheapest real remedy, does nothing.
- **Weight of traffic:** squaring makes the largest road class 1,600 times as risky as the smallest before protection. A planner would ask for the source.
- **Total:** the opening map has 1.0 collision a year (M probe 6). The comment beside the rate says it is set for three or four, and the test accepts 0.8 to 5.
- **Smallest fix:** label it invented in the game and DATA.md, add a speed factor, and correct the comment or the rate.
- **Affects Milestone 3 now:** yes.

### TP-10. A collision costs so little that safety is never worth paying for
- **Problem:** a collision costs RM120,000, 4 points of trust and one day's closure. The game never says whether anybody was hurt. On the busiest class of road with 20 trains a day, repairs are expected to cost about RM21,000 a year. A bridge costs RM18m (M probe 12).
- **XP:** the monthly award for safe running ignores collisions (`awardMonth` in `src/sim/progress.ts`). It counts only faults from neglect.
- **Good parts:** protection reduces risk, a bridge removes it, and adding trains raises it.
- **Smallest fix:** say plainly when people are hurt, without detail. Make collisions count against safe running and relations. Show risk removed per ringgit, so that the player can compare crossings.
- **Affects Milestone 3 now:** yes.

## Low

- **TP-08. Very frequent service on single track gives no warning before saving.** On the Pasir Gudang line 60 trips need 81 train sets and carry 32 riders. With both sections doubled (about RM376m) they need 8 sets and carry 77 (M probe 10). The sets and waiting time appear only after saving. **Fix:** show both before saving. **Affects Milestone 3 now:** yes, since second track is the remedy.
- **TP-11. The Act 1 line has no level crossings.** None of the 209 lies on `e306` or `e307` (M probe 6). A player who adds trains there never sees the risk that E7 wanted to show. I could not tell whether the line really has none or the extraction missed them. **Fix:** check the line against the map, and state the answer in DATA.md. **Affects Milestone 3 now:** yes.

# Fixed in Milestone 3

| Finding at `14de532` | How it was fixed |
|---|---|
| DA-04 Parking would be a flat bonus | It now depends on who lives within 8 km, a 16% share with a motorcycle (estimated), distance from the entrance and a number of bays. At Kulai, 350 boardings become 367 beside the entrance and 358 far away (M probe 8) |
| DA-07 Walking time would disturb the calibration | Only the difference from the standard walk is added, in the search, the total and the trip view (`src/sim/demand.ts:131, 155, 202, 232`). Peninsula ridership moves 0.7% after the first month (M probe 9) |
| TP-05 No crossing data | 209 crossings extracted from Overture Maps, with trains counted over each |

# Checked and consistent

- **A3:** running, building and finance totals add up to the change in cash. There is a look ahead, shop income, hard mode and a sandbox without money. Warning and squeeze come before a rescue. An untouched Peninsula and Sabah stay sound for a year (M probe 3).
- **Bottleneck:** at KL Sentral the stairs take 5.5 minutes. More gates leave that unchanged, and a second footbridge cuts it to 2.9 (M probe 9).
- **Labels:** Unverified exists and is used for the three planned halts.
- **E2:** from reading the code, there are buildings near stations, a flight that any key skips, a 3D view with a top-down plan, and a low-detail mode without hills, buildings or shadows.
- **E5 and E6:** the hours to each level and the distances of the two Johor Bahru halts are unchanged (S probes 1 and 9).
- **Saves:** versions 2 and 3 are read and upgraded. From reading the code, works under way carry on as agreed.

# Not checked

- The game in a browser, accessibility and performance (QA).
- Whether Act 1 is still fair after the ridership change (balance).
- DA-18 on more than one seed, or from a rescue reached through normal play.
- The Malay text, and the sources used on the research branches.
