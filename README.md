# Restoring Malayan Rail

A browser game about running a fictional rail agency in Peninsular Malaysia, Sabah and Sarawak.
**Status:** the game is being built in seven stages, called milestones. Milestones 1 and 2 are playable. You run
the existing network and work through Act 1, saving a small line in southern Johor. Laying new lines, bigger stations and later acts are still to come. Milestones 3 to 7 add construction, new lines, balancing, train orders and local factories. [DESIGN.md](DESIGN.md) has the full plan.

The agency, its budget and its decisions are fictional. The game has no link to any real operator or
government body.

## Run it

You need Node.js 22 or later.

```bash
npm install
```

```bash
npm start
```

The game opens at http://localhost:5173. After installing, it needs no internet connection.

Run the tests:

```bash
npm test
```

## How to play

The calendar starts paused on 1 January 2027. A service is a train route with its own timetable and fares.
Choose one in the left panel to change it, or start a new one between two stations on working track. Then pick a speed:

| Speed | One day takes | What you see |
|---|---|---|
| Dispatcher | 5 minutes | Every train of that day, with its delays |
| Normal | 10 seconds | Trains running to the timetable without delays, because a real day would pass too fast to draw |
| Fast | 2 seconds | The same, quicker |

The **Next event** button in the bottom bar runs to the next alert or the end of the month. The Alerts tab sets which alerts pause the
game. The Peninsula, Sabah and Sarawak each have their own money, with a report every month. Sarawak has no trains at the start, so there is nothing to run there yet.

### Act 1: Six Passengers

The line from Kempas Baru to Pasir Gudang in southern Johor is paused, because it carried about six people a day. This is
also the real situation in January 2027. Win by reaching 500
riders a day for three months in a row, with at least one feeder bus running and the Peninsula's cash above zero. The Story tab lists the steps.
The names in bold are tabs in the left panel.

1. **Services:** choose **South: Kempas Baru – Pasir Gudang**, set about 8 trips each way, save, and press **Restart service**.
2. **Projects:** propose halts (small stations) at Taman Daya, Bandar Baru Seri Alam and Pasir Putih. Each needs a study, talks with
   residents, approvals and building work, about 14 to 16 months in all. Several can run at once.
3. **Buses:** add feeder buses and time them to the trains.
4. When a halt opens, choose it on the map, open its **Station plan** and press **Make this train stop here** beside the Pasir Gudang service.

A win takes about two game years. Everything below also goes on while you play:

- **Repairs:** track, signals, wires, bridges and trains wear out and break down. The game plans the repairs for you unless you
  turn that off in the Repairs tab. To plan a job yourself, choose a piece of track on the map.
- **Story:** people ask for help. You can say no. Some promises cost money every month.
- **Skills:** good results earn XP. Each level brings a point to spend in the Skills tab, and larger unlocks come at levels 10, 20, 30, 40 and 50. Levels go on after 50, but Milestone 2 has no skills beyond it.

A sandbox game, with every skill open, starts from the Menu.

The game saves in the browser. The Menu at the top right can save it to a file or
load one, switch between English and Malay, and list the keyboard shortcuts.

## Known limitations

**The game and its rules**

- New halts can be built at only six places in southern Johor. Three are real proposals. Taman Abad, Kampung Melayu Majidee and Larkin are invented.
- For the first 16 months of Act 1 the line stays below about 80 riders a day, because no halt is open yet.
- Act 1 may be too easy if trains to Pasir Gudang start at JB Sentral, the main station of Johor Bahru, instead of Kempas Baru. In a test, eight trips each way settled at about 510 riders a day with three halts and 700 with six.
- The skill for building a passing loop, where trains on single track can pass each other, comes at level 40. A scripted test player won Act 1 at about level 30, so you will probably win before you can build one.
- A service that needs more trains leases them at once. Ordering trains comes in Milestone 6, and so do depots and named staff.
- Feeder buses are drawn as straight lines between stops and do not follow roads.
- Approvals are simplified, and the laws behind them were not read in full. See [APPROVALS.md](APPROVALS.md).
- The game has 500 levels and aims for about 100 hours of play. A calculation from an assumed good year of play gives about 86 hours. Only the first two game years have been played through.
- An overnight train and an early train of the next day can overlap on single track, because each game day starts at 4 am.

**The numbers**

- Express ridership is too low: about 10,000 riders a day against about 17,000 in reality. The timetable comes from news reports, not the official one, so it may have too few trains.
- Passenger income is about RM23 million a month. The published figure is about RM49 million, which
  includes services the game leaves out, such as the cross-border shuttle to Singapore.
- The Paloh - JB Sentral shuttle in Johor carries about 540 riders a day. Reports suggest the real figure is lower.
- How often things break, repair times and most project costs are invented, because no public figures were found. Bus ridership is estimated.

**Language and browsers**

- The Malay text is a draft that no fluent speaker has reviewed. Station names, map labels and sources are not translated.
- Tested in Chromium at 1366 x 768, and in Milestone 1 also at 1440 x 860 and 1280 x 680. Other browsers and phones are untested.

## Where things are

| Path | Contents |
|---|---|
| `src/config/balance.ts` | Balance numbers for trains, riders and money, commented and tagged sourced, estimated or invented |
| `src/config/works.ts` | The same for repairs, buses, projects, levels and Act 1 |
| `src/data/` | Halt sites, skills, story steps and requests |
| `src/sim/` | The simulation. No browser code, no UI imports |
| `src/i18n/` | All English and Malay text |
| `src/ui/` | Map, trains, panels |
| `public/data/`, `public/terrain/` | Processed map data, committed so the game runs offline |
| `scripts/data/` | Scripts that rebuild that data. `run_all.sh` runs them in order |
| `tests/` | Tests, including checks against real figures |
| `DESIGN.md` | Full plan and requirements |
| `DATA.md` | Sources, licences, labels and gaps |
| `APPROVALS.md` | How railway approval works in life, and how the game simplifies it |

