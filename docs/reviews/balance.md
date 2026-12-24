# Balance review: Act 1

Commits: this review is of **1ef52b0** (Milestone 3). It replaces an earlier one of 14de532 (Milestone 2). Date: 24 December 2026. The game was played headlessly by scripts against its own source. No code or number was changed on disk.

**Every number is from 1ef52b0 unless it is marked "at 14de532".**

## Summary

- **Act 1 can still be won, with a smaller margin.** The sensible test player won on all 10 seeds, on days 762 to 851 (700 to 762 at 14de532). Its best month was 502 to 536 riders a day against a target of 500, and the finished line settles at about 493.
- **Careful players are safe from the new money stages.** None of the 10 sensible runs met even the first warning. Doing nothing in hard mode for 20 years brought warnings after 15 years, and no takeover (2 seeds).
- **No permanent dead end was found.** A takeover always ends after 12 months. After a rescue, however, going back to the opening timetable is not enough: the region falls into a second rescue unless it cuts a lot (BA-20).
- **The stages miss the worst overspending.** A region that never borrows can be RM3.9bn overdrawn and never be rescued or taken over, even in hard mode (BA-01).
- **The shortcuts remain.** Half-price express fares win without a halt on day 212, a month-end timetable trick wins on day 90, and copied services or small station works give 50 or more levels.

Nothing is rated Critical, because the main path was winnable on every seed.

## Quick check on Milestone 4a (`a3180bd`)

Milestone 4a reached main while this report was being finished. The team did not review it. The lead checked a few findings on `a3180bd`; the rest of this report still describes `1ef52b0`.

- **BA-01, still present.** With no loan, cash reached -RM4.5bn by day 900 at stage 2, in normal and hard mode.
- **BA-05, eased.** The sensible player won on days 700 and 731, with best months of 577 and 570 riders (seeds 1 and 2). The advice to lower the target may no longer be needed; run more seeds first.
- **BA-06, the full-train error is still in the code** (`src/sim/demand.ts:105`). The half-fare win was not rerun.
- **BA-08, still present.** The month-end trick won on day 90 (seed 1).

## Settle now that Milestone 3 is on main

1. **BA-01:** start the rescue from cash, whether or not the player has borrowed. This also decides whether hard mode means anything.
2. **BA-20 and BA-22:** choose what a rescue and a takeover are for. At present the grant cut and the fare rise deepen the loss, while the debt write-off rewards borrowing.
3. **BA-05:** lower the Act 1 target or raise ridership a little. The margin is now about 1% on some seeds.
4. **BA-10 and BA-07:** decide how works and copied services earn XP. There are now 1,944 station works on sale.
5. **BA-02:** closing services is still the strongest financial move, and it is now also the surest way out of a rescue.
6. **BA-21:** closing a station beats night work on both price and time.

## Strategy results at 1ef52b0

Three seeds (1, 2, 3) and up to 1,500 days unless stated. "Best" is the highest month-end estimate of riders a day on the line; it can differ from the game's own count by about 1%. Cash is for the Peninsula, in RM million. "Stage" is the worst reached: 0 sound, 1 warning, 2 squeeze, 3 rescue, 4 takeover. The sensible player surveys the ground, takes the middle offer and applies for a station grant every year until it gets one.

| Strategy | Won on day | Level | Lowest cash | Worst stage / takeovers | Best riders | Trust |
|---|---|---|---|---|---|---|
| Sensible (10 seeds) | 762 to 851 | 33 to 35 | 57 to 88 | 0 / 0 | 502 to 536 | 55 to 67 |
| Do nothing (2 seeds, 3,650 days) | no | - | 49 to 59 in year 10 | 0 / 0 | 0 | - |
| Hesitant | no in 1,500 days | 32 to 33 | 92 to 96 | 0 / 0 | 370 to 377 | 48 to 49 |
| Hesitant, accepts the lower target at the review | 1,551 | 38 | 92 to 94 | 0 / 0 | 370 to 377 | 48 to 49 |
| One bus route at each station | **no** | 31 | 82 to 84 | 0 / 0 | 465 to 475 | 53 to 56 |
| Trains and buses, no halts | no | 15 to 16 | 55 to 56 | 0 / 0 | 77 to 79 | 49 to 50 |
| Two halts | no | 30 to 31 | 69 to 70 | 0 / 0 | 430 to 435 | 52 to 55 |
| From JB Sentral, three halts | 639 to 700 | 32 to 33 | 97 to 100 | 0 / 0 | 780 to 851 | 56 to 63 |
| From Kluang, three halts | 609 to 639 | 32 | 82 to 87 | 0 / 0 | 1,214 to 1,312 | 56 to 61 |
| KL - JB express at half fare, no halts (2 seeds) | 212 | 17 to 18 | 113 to 115 | 0 / 0 | 603 to 617 | 52 to 58 |
| The same with a free shuttle | 151 | 17 to 18 | 112 to 117 | 0 / 0 | 883 to 909 | 52 to 58 |
| 7 trips | 1,096 to 1,308, 2 of 3 seeds | 31 to 36 | 87 to 90 | 0 / 0 | 501 to 511 | 52 to 58 |
| 10 trips | 731 to 762 | 33 to 34 | 78 to 81 | 0 / 0 | 518 to 538 | 56 to 63 |
| 90 trips | no | 17 to 18 | -2,342 to -2,334 | 2 / 0 | 58 to 59 | 50 to 51 |
| Low upkeep | no | 26 to 27 | 127 to 130 | 0 / 0 | 355 to 371 | 53 to 55 |
| High upkeep (2 seeds, 700 days) | no | 24 to 25 | -234 to -226 | 2 / 0 | 391 to 395 | 56 to 59 |
| Close loss-making services outside Johor | 943 to 1,461 | 30 to 32 | 114 to 117 | 0 / 0 | 505 to 526 | 57 to 63 |
| Overspender: all trains doubled, borrows to the limit | no | 32 to 33 | -100 | 4 / 3 | 372 to 379 | 52 to 53 |
| Skip all talks | 762 to 943 | 32 to 34 | 80 to 83 | 0 / 0 | 500 to 538 | 50 to 55 |
| Cheapest builder | 790 to 851 | 33 to 35 | 81 to 84 | 0 / 0 | 506 to 532 | 56 to 63 |
| Dearest builder | 762 to 851 | 33 to 35 | 82 to 84 | 0 / 0 | 503 to 526 | 56 to 63 |
| No ground survey | 762 to 851 | 32 to 35 | 82 to 84 | 0 / 0 | 496 to 533 | 56 to 63 |
| Cheapest builder, no survey | 762 to 851 | 32 to 35 | 81 to 84 | 0 / 0 | 524 to 534 | 56 to 63 |
| No grant application | 762 to 851 | 33 | 55 to 62 | 0 / 0 | 510 to 533 | 56 to 63 |
| Hard mode, sensible | 762 to 851 | 33 to 35 | 81 to 85 | 0 / 0 | 504 to 532 | 56 to 63 |
| Hard mode, overspender | **game over on day 387 to 394** | 16 | -99 to -98 | 4 / 1 | 133 to 136 | 54 to 57 |

The sensible player's own win days differ by 89 days between seeds. Differences of that size between rows should not be read as effects. The builder, survey and grant choices are all inside it.

### Earlier results, at 14de532 only

These rows were not all rerun. They are kept for comparison and do not describe the current game.

| Strategy at 14de532 | Won on day | Best riders |
|---|---|---|
| Sensible (8 seeds) | 700 to 762 | 514 to 539 |
| One bus route at each station | no | 471 to 485 |
| From JB Sentral, three / six halts | 609 to 639 / 609 | 801 to 870 / 1,129 to 1,250 |
| Express at half fare, no halts (2 seeds) | 243 | not kept |
| Trains and halts, no buses | no | 454 to 460 |
| 20 trips | no, overdrawn | 553 to 573 |
| Overspender | no, 23 rescues | 628 to 629 |

## High

### BA-01. A region can overspend without limit (still present)
- **What happens:** the rescue needs the loan to be at its limit. A player who never borrows stops at the squeeze, whatever the overdraft. The squeeze blocks works above RM1m, but not more trains or new services.
- **Without a loan (1 seed each mode):** with triple passenger trains, cash was -RM3.9bn after 900 days, at stage 2, in both normal and hard mode. Hard mode never ended.
- **Borrowing then clears the debt:** at -RM2.5bn on day 600, borrowing RM400m brought a rescue the next day, worth RM2.15bn.
- **With borrowing (1 seed each mode):** the same railway was rescued on day 148 and taken over on day 176. In normal mode it then repeated that cycle, and the ministry paid RM10.2bn in 2,200 days. In hard mode the game ended on day 175.
- **So hard mode punishes borrowing, not overspending.** The 90-trip player ended RM2.3bn overdrawn at stage 2.
- **Reproduce:** `... balance-takeover.ts spender never`
- **Cause:** `moneyDay`, src/sim/finance.ts:38. `editService` and `addService` do not look at the stage.
- **Smallest change:** compare cash plus unused credit with the threshold, and refuse extra trains from stage 2.
- **Affects Milestone 3 now: yes.** It bypasses stages 3 and 4.

### BA-02. Closing services and low upkeep bring money with little consequence (still present)
- **What happens:** the grant does not depend on trains run or riders carried.
- **Numbers (1 seed):** the first month's result was -RM2.2m as it stands, +RM9.8m with loss-making services paused, +RM19.1m with all passenger trains paused, and +RM9.9m on low upkeep.
- **In Act 1:** closing loss-making services outside Johor still won on 3 of 3 seeds, with RM428m to RM569m in hand and about 4,900 riders a day on the network instead of about 58,000. Low upkeep throughout still blocks the win.
- **After a rescue:** running only the paying expresses restored a sound account in 4 of 4 tests (BA-20).
- **Reproduce:** `... balance-probe.ts` and `... balance-act1.ts cutterNorth,lowUpkeep 1,2,3 1500`
- **Cause:** the fixed grant, src/sim/game.ts:297; `setUpkeep`, game.ts:476.
- **Smallest change:** tie part of the grant to trains run or riders carried, and lower trust where a service stops.
- **Affects Milestone 3 now: yes.** It passes every test in the new stages.

### BA-05. The normal way to win has a margin of about 1% (still present, narrower)
- **What happens:** the finished line settles at 493 riders on seed 1 (513 at 14de532), below the target. The win depends on the strong season, so 8 of 10 seeds now wait until day 851.
- **Settled riders with one change (seed 1):**

| Change | Riders | Change | Riders |
|---|---|---|---|
| None | 493 | Without Taman Daya | 285 |
| 6 trips | 408 | Without Seri Alam | 337 |
| 7 trips | 449 | Without Pasir Putih | 376 |
| 9 or 10 trips | 521 | Shuttle fare + RM1 | 440 |
| 12 trips | 444 | Bus fare RM2 instead of RM1 | 449 |
| No shelters | 477 | Free shuttle | 806 |

- **Whole games (2 seeds each):** with travel volume x0.95 the win came on days 943 and 1,004. With a target of 550 neither won in 1,500 days. With a target of 450 they won on days 731 and 762.
- **Not the cause:** level crossing collisions (none against 1 to 4 gave the same figure on 3 seeds). Station queues cost 4 to 5 riders. The rest of the fall was not traced; the crowding estimate in src/sim/demand.ts changed in this milestone.
- **Reproduce:** `... balance-settle.ts 1`, `... balance-more.ts sensitivity`, `... balance-trust.ts why`
- **Cause:** `ACT1.target`, src/config/works.ts:123.
- **Smallest change:** a target of 450, or a line in the Story tab that names the largest remaining gain.
- **Affects Milestone 3 now: yes.** This milestone reduced the margin.

### BA-06. Cheap express fares win Act 1 without any halt (still present)
- **What happens:** halving the KL - JB express fare fills the shuttle with passengers from Kuala Lumpur.
- **Numbers:** the win came on day 212 (2 seeds), or day 151 with a free shuttle as well (3 seeds). It costs nothing: all fares together forecast RM24.4m a month at half price against RM24.0m now. A 10% cut forecasts RM25.3m.
- **The full-train error is still there.** At half fare 9,203 people a day want an express that carries 2,426, but the shuttle keeps all 459 riders in both cases. Each service is cut to capacity separately (src/sim/demand.ts:107-111).
- **Long-distance riders are very sensitive to fares:** the rail share from KL Sentral to Pasir Gudang goes from 1.0% to 39.1% at half fare.
- **Reproduce:** `... balance-express.ts 1,2` and `... balance-act1.ts halfExpress 1,2,3 1500`
- **Smallest change:** when a train is full, also cut the riders' other legs. Then recheck long-distance fare sensitivity.
- **Affects Milestone 3 now: yes.** Station crowding now uses rider counts, and these may include people who never arrived.

### BA-07. Copying a busy service gives levels for nothing (still present)
- **What happens:** a copy is a new service with its own "best month", so it earns growth XP for riders taken from the original.
- **Numbers (1 seed):** 28 copies in one year reached level 60, against level 3 for doing nothing. The account was RM151m lower than with doing nothing. Level 42 came on day 239.
- **Reproduce:** `... balance-exploits.ts copies`. **Cause:** `awardMonth`, src/sim/progress.ts:39-44.
- **Smallest change:** award growth on the region's total riders, or on station pairs not served before.
- **Affects Milestone 3 now: yes.** Second tracks open at level 45.

### BA-10. Station works anywhere give XP (still present, larger; was Medium)
- **What happens:** each finished work gives 60 XP at any station, useful or not. Small stations pay a small share of the price.
- **Numbers (1 seed):** 1,944 works are now on sale to the Peninsula. The cheapest 885 cost RM519m and would give 53,100 XP. Ordering 648 of them on day 1, for RM346m with borrowed money, reached level 51 after 110 days. At 14de532 the best such run reached level 37.
- **Why it matters now:** it opens passing loops (level 40) and second tracks (level 45) in the first four months, against level 33 to 35 for a normal win.
- **Reproduce:** `... balance-takeover.ts xp`. **Cause:** `finish`, src/sim/projects.ts:179.
- **Smallest change:** give the XP when the station's riders or queue improve afterwards, or scale it with the price.
- **Affects Milestone 3 now: yes.**

### BA-20. A rescue makes the loss worse, so a second one usually follows (new)
- **What happens:** the rescue cuts the grant by RM5.5m a month and leaves the loan at RM400m with dearer interest. The opening railway already loses about RM0.5m to RM1m a month, so it cannot pass a test that asks for no running loss.
- **Test (2 seeds):** passenger trains were tripled until the rescue on day 148. Then one way of saving was tried and kept for 1,500 days.

| After the rescue | Result |
|---|---|
| Change nothing | Taken over on day 176, then a new rescue and takeover each time control returns |
| Opening timetable, normal upkeep | Taken over on day 517, second rescue on day 1,487 |
| The same, express fare x0.9 | Taken over on day 517, second rescue on day 1,609 or 1,610 |
| The same, worst losers paused | Taken over on day 517, then warning and squeeze by turns to the end |
| Opening timetable, low upkeep kept on | Sound on day 517 (seed 1); taken over, then up and down (seed 2) |
| Only the paying expresses run | Sound on day 517, both seeds |

- **Can control always be earned back?** Yes. The takeover ends after 12 months with no condition. Only closing most passenger services kept the account sound on both seeds.
- **How ordinary play gets here:** it does not, in these tests. It took doubled trains and a full loan. The doubled-train player had a warning on day 31, a squeeze on day 304 and the takeover on days 388 to 395.
- **Reproduce:** `... balance-takeover.ts comeback milder`
- **Cause:** `RESCUE.grantCut` in src/config/balance.ts:156, with the test in src/sim/finance.ts:23-26.
- **Smallest change:** restore the grant step by step while the agreement holds, or judge improvement instead of a zero loss.
- **Affects Milestone 3 now: yes.**

## Medium

### BA-03. The Peninsula still loses money from the start (changed, milder)
- **Numbers:** the opening railway loses about RM0.5m to RM1m a month. Doing nothing left RM49m to RM59m after 10 years, where at 14de532 it was overdrawn after 8 to 9 years. The sensible player still had RM42.6m on day 2,953 (1 seed); at 14de532 it was overdrawn by day 1,978.
- **Hard mode (2 seeds):** doing nothing, and borrowing RM10m when overdrawn, brought the first warning on days 5,479 and 6,148. After 20 years the loan was RM30m to RM50m, with no rescue. A careful game does not end within 20 years.
- **Reproduce:** `... balance-takeover.ts careful`, `... balance-long.ts idle 1,2 3650`
- **Smallest change:** decide whether this loss is intended. If not, raise the grant by about RM1m a month (src/config/balance.ts:151).
- **Affects Milestone 3 now: only through BA-20.**

### BA-04. The months of cash shown jump by half within days (changed)
- **What happens:** the stages are judged at month end, so the monthly swing no longer gives false alarms. The Money tab still divides today's cash by the average loss. The grant of RM55m arrives on day 1 of the month.
- **Numbers (1 seed, doing nothing):** around day 760 the figure went from 79 to 188 months in two days, then fell by about 2 a day.
- **Reproduce:** `... balance-takeover.ts months`. **Cause:** `outlook`, src/sim/finance.ts:15.
- **Smallest change:** use cash at the last month end in the forecast.
- **Affects Milestone 3 now: yes.** The forecast is new.

### BA-08. A month-end timetable change wins Act 1 on day 90 (still present)
- **Numbers:** 8 trips from Segamat, cut to the two ends on the last day of each month, won on day 90 on 3 of 3 seeds. Left alone, the service showed at most 318.
- **Reproduce:** `... balance-trick.ts Segamat 8 1,2,3`. **Cause:** `actMonth` with `branchShare`, src/sim/progress.ts:53 and 79.
- **Smallest change:** record branch riders every day and average them.
- **Affects Milestone 3 now: no.** The fix is separate.

### BA-09. The four-year review is offered once and can be ignored (still present)
- **What happens:** the lower target of 320 is offered at about day 1,460. If ignored, it does not return. Accepting it won the game for the hesitant player on day 1,551 (3 of 3 seeds).
- **Reproduce:** `... balance-act1.ts hesitantTrim 1,2,3 1800`. **Cause:** src/sim/quests.ts:69.
- **Smallest change:** offer it again each year. **Affects Milestone 3 now: no.**

### BA-11. The emergency reserve hides money from the stages (still present)
- **Numbers (1 seed):** RM520m was put away at the start. After 400 days the region was RM1.6bn overdrawn with RM556m in the reserve. The skill was given directly in the test; it is normally on sale from level 33.
- **Reproduce:** `... balance-exploits.ts reserve`. **Cause:** `useTool`, src/sim/game.ts:508; the stages read `rs.cash` only.
- **Smallest change:** count the reserve as cash in src/sim/finance.ts. **Affects Milestone 3 now: yes.**

### BA-12. Very large timetables are accepted without a price (still present)
- **Numbers:** 90 trips lease 202 trains at once for RM34.3m a month and 38 riders. The last train arrives at hour 87. The first warning came on day 31 and the squeeze on day 90, but nothing stops the timetable. 20 trips is no longer a trap: it won on days 762 and 851 without borrowing (2 seeds).
- **Reproduce:** `... balance-more.ts ninety cashgate`. **Cause:** `staff` and `validate`, src/sim/game.ts:403 and 423.
- **Smallest change:** show trains needed and monthly cost before saving, and refuse timetables that run past the end of the day.
- **Affects Milestone 3 now: yes.** The remedy, a passing loop or second track, opens after the usual win level.

### BA-13. An unanswered flood request keeps a line shut for years (still present)
- **Numbers:** still shut after 773, 1,137 and 1,182 days (3 seeds). **Reproduce:** `... balance-more.ts ignored`. **Cause:** `heldBy`, src/sim/quests.ts:70 and src/sim/care.ts:30.
- **Smallest change:** choose emergency repair after a few days. **Affects Milestone 3 now: no.**

### BA-15. Long empty stretches before the first halt (still present)
- **Numbers (3 seeds):** the first halt opened on days 498 to 517, about 84 minutes at Normal speed (480 to 485 at 14de532). The longest stretch without a decision was 147, 141 and 141 days, or about 24 minutes. The tender adds three decisions, but the stretch from day 100 to 240 has none on two seeds.
- **Reproduce:** `... balance-more.ts pace`. **Smallest change:** one or two requests between days 100 and 340.
- **Affects Milestone 3 now: yes.** The tender stage moved the first halt back by 2 to 5 weeks.

### BA-21. Closing a station beats night work (new)
- **Numbers (second footbridge, middle offer, 1 seed):**

| Station | Method | Price | Building days | Fares lost during the works |
|---|---|---|---|---|
| Kempas Baru | Night | RM7.7m | 310 | under RM0.1m |
| Kempas Baru | Closed | RM6.3m | 152 | RM0.2m |
| KL Sentral | Night | RM25.6m | 579 | RM0.1m |
| KL Sentral | Closed | RM21.0m | 272 | RM1.1m |

- **What happens:** closing saves 18% and half the time, and costs far less than that in fares even at the largest station. No effect of the method on trust was found in the code.
- **Reproduce:** `... balance-takeover.ts method`. **Cause:** `STATION_METHOD`, src/config/m3.ts:57.
- **Smallest change:** make closing cost more riders and some trust, or night work only slightly dearer and slower.
- **Affects Milestone 3 now: yes.** Second tracks have their own factors and were not tested.

### BA-22. A takeover writes off half the debt, even when the money is still there (new)
- **Numbers (1 seed):** a player borrowed RM400m, moved all RM520m into the reserve, overspent until the takeover and then returned to the opening timetable on low upkeep. On day 700 cash and reserve minus loan was RM334m, against RM120m at the start. The account was sound again on day 456.
- **Limits:** this needs the reserve skill, which was given directly. Without it, the write-off of up to RM200m still pays for works bought with the loan.
- **Reproduce:** `... balance-takeover.ts debt`. **Cause:** `takeover`, src/sim/finance.ts:46.
- **Smallest change:** take the reserve first and write off only what remains.
- **Affects Milestone 3 now: yes.** In hard mode the takeover ends the game, so this applies to normal mode.

### BA-23. The ministry's fare rise lowers income (new)
- **Numbers (forecast, 1 seed):** raising all fares by 10% lowers fare income from RM23.9m to RM20.9m a month and riders from 58,300 to 51,100. A second takeover brings income to RM15.3m. The rise stays after control returns, and nothing tells the player to undo it.
- **Reproduce:** `... balance-takeover.ts fares`. **Cause:** src/sim/finance.ts:47 with `TROUBLE.fareRise`; express demand is very sensitive to fares (BA-06).
- **Smallest change:** raise commuter fares only, and restore the old fares when the takeover ends.
- **Affects Milestone 3 now: yes.** It adds to BA-20.

## Low

- **BA-16. Skipping talks and fighting objections cost little (still present).** Skipping talks won on days 762 to 943 (3 seeds). A court fight still always succeeds (src/sim/projects.ts:127 and 166). Affects Milestone 3 now: no.
- **BA-17. Promises can be dropped after the reward (still present).** Stopping the crossing keeper and night service cost 12 trust each and about 3 riders a day (1 seed). Affects Milestone 3 now: no.
- **BA-18. The README understates the start from JB Sentral (still present, README.md line 87).** It says about 510 riders with three halts; these runs reached 780 to 851 with buses and shelters. Affects Milestone 3 now: no.
- **BA-19. Sarawak collects money it cannot use (still present).** It held RM97m after 10 years. It can now buy station works, but nothing asks it to. Affects Milestone 3 now: slightly.
- **BA-24. The rescue year can end within weeks (new).** The Money tab gives a date 12 months away. If cash falls below -RM100m again with the loan at its limit, the takeover comes at once: 18 to 28 days later with tripled trains, 38 to 61 with doubled trains. Smallest change: say so in the text for stage 3 (src/i18n/m3.ts:9). Affects Milestone 3 now: yes, and most in hard mode.
- **BA-25. The stage flips back and forth near the limit (new).** In the 20-year run on seed 1 the stage changed 28 times in 5 years, each with a message. Smallest change: clear a warning only above 9 months of cash. Affects Milestone 3 now: yes.
- **BA-26. A ground survey is hardly worth buying (new).** On four seeds with bad ground, a surveyed halt cost RM0.2m to RM0.85m more than one that met the bad ground and used piles, and opened between 24 days earlier and 3 days later. Drains were cheapest, but 58 to 72 days slower. The builders add the bad ground and a margin to their price once it is known (src/sim/building.ts:20). Reproduce: `... balance-takeover.ts survey`. Smallest change: remove that margin. Affects Milestone 3 now: yes.

## Fixed in Milestone 3

| Finding | What changed |
|---|---|
| BA-14, high upkeep empties the account in 8 months | It still does (below zero on days 242 and 243, 2 seeds), but the player is warned 5 to 7 months earlier and can see months of cash left |
| BA-03, in part | The Money tab now shows the monthly loss and how long cash lasts |
| BA-04, in part | The stages use month-end figures, so the monthly swing raises no false alarm |

## Checked and fine

- Applying for a grant is worth it but is not an exploit. It saved RM20m to RM26m when won and did not change the win day. A refusal costs 1 point of federal relations. There is one application a year for each region.
- The three offers give a fair choice: the dearest builder opened the first halt 32 to 40 days earlier than the cheapest.
- Hard mode plays exactly like normal mode until a takeover (same results on 3 seeds).
- Trust fell at 8 to 10 stations in 10 idle years because of level crossing collisions. The lowest was 38, and nothing collapsed.
- Pausing trains to save money for one bad month is possible at any stage, including a takeover.
- Night work or closing can be chosen in the simulation for halts and loops, but the interface does not offer it, so it is not counted as an exploit.

## Not tested, and limits of the method

- The test player acts at once and never forgets. Real win days will be later.
- Most rows have 3 seeds, and exploits often have 1 or 2. The seed changes faults, objections, offers and daily luck, but not the map or population.
- Overspending strategies never changed course unless the test says so. A person could stop earlier.
- Second tracks, bridges at level crossings, sandbox mode, skills above level 40 and takeovers in Sabah or Sarawak were not tested.
- How clearly the screens warn the player was judged from the texts, not by watching anyone play.
- Settled figures are forecasts without daily luck.

## How to rerun

From the repository root, after `npm ci`. Results go to `/tmp/balance`, or to the folder in `BALANCE_OUT`. A game of 800 days takes about 30 seconds. In the findings, `...` stands for `node docs/reviews/scripts/run.mjs docs/reviews/scripts/`.

```bash
node docs/reviews/scripts/run.mjs docs/reviews/scripts/balance-act1.ts list
node docs/reviews/scripts/run.mjs docs/reviews/scripts/balance-act1.ts sensible 1,2,3 1500
node docs/reviews/scripts/run.mjs docs/reviews/scripts/balance-takeover.ts spender never
```

The scripts now need 1ef52b0 or later and will not reproduce the 14de532 numbers. `balance-lib.ts` holds the test player, `balance-act1.ts` makes the strategy table, and `balance-takeover.ts` tests the money stages and building choices. The other `balance-*.ts` files say what they do in their first lines.
