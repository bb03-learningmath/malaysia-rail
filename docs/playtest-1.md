# First swarm playtest, 24 December 2026

30 Haiku players and 272 scripted games on version 0.4.0. 29 players reported 129 findings. The swarm was stopped at 20 minutes, before the
Sonnet checkers had given a verdict, so the findings below were checked by hand against the code or by replaying them. The rest are unchecked: [playtest-1-findings.json](playtest-1-findings.json) has all of them as reported.

## Fixed

| Fault | Cause |
|---|---|
| Loading a save could change the game: a train standing in for a broken one was sent away, or trains were leased or handed back (11 of 272 scripted games) | Loading assigned all trains again. Now only a new game does, and the check runs on the first of each month |
| Changing any service could also send a stand-in train away | The broken train was counted as well |
| On a phone the menu opened at the bottom, below saving, loading and language | The focus went to the Close button |
| Butterworth, Padang Besar, Sembulan, Tanjung Aru and Putatan had no people around them | These stations lie just outside the land outline. The map data was repaired from the population cells. The script is changed too, but has not been run, because its raw data is not in the repository |
| Track through towns was shown as up to 1030% | Kilometres shown as a share |
| Every Night Shift promise was called "factory vans" | Three choices shared one text |
| "Paused from 1 January 2027" stayed on a running service | The opening note never went away |
| A paused bus route was shown as timed to the trains | No text for paused routes |
| Loss "for each trip" was the loss for each rider | Wrong word |
| Diesel and steel contracts were booked as "Timetable changes" | Label now names contracts |
| A service could be saved with 0 carriages | Zero passed the check |

## Choices, not changed

- **Debt after a takeover.** The ministry writes off half the loans, and the region can borrow the same amount again at once.
- **Neglect pays.** With low upkeep and no repairs, two players built up RM278 million to RM334 million in about two years, and riders fell by only 15%.
- **Cutting trains pays.** Pausing the three Klang Valley services raised the monthly result from RM7.9 million to RM12.2 million, and the grant stayed the same.
- **Act 1 is hard to read.** Five players stayed near 70 to 105 riders for years. The game does not say that halts and feeder buses are what closes the gap.
- **New coach lines start with 24 trips each way**, far above demand on some lines, without a warning about the cost.
- **Very large timetables are accepted without a warning.** 90 trips on single track gave a journey of 17 hours.
- **Building in the monsoon** takes longer than the days shown, because the countdown leaves the rain out.
- **Sabah and Sarawak** show the Peninsula's story and goal, and have little to do early on.

## Reported, but not faults

Lease charges that keep rising, too few trains on the Sabah line, "Kota Bharu (Perak)" (a real station), a cash drop of RM53 million (the grant arrives
on the 1st), hard mode going on after game over (the player can choose to), and several crashes that came from the test commands.
