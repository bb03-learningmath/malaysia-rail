# Restoring Malayan Rail

A browser game about running a fictional rail agency in Peninsular Malaysia, Sabah and Sarawak.
**Status:** the game is being built in seven stages, called milestones. Milestone 1 is playable: running today's
network, with timetables, fares, money and upkeep. Building lines, missions and approvals come later. [DESIGN.md](DESIGN.md) has the full plan.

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

**Next event** runs to the next alert or the end of the month. The Alerts tab sets which alerts pause the
game. The Peninsula, Sabah and Sarawak each have
their own money, with a report every month.

The game saves in the browser. The Menu at the top right can save it to a file or
load one, switch between English and Malay, and list the keyboard shortcuts.

## Known limitations

- Express ridership is too low: about 10,000 riders a day against about 17,000 in reality. In the
  model the trains to Padang Besar are full. The timetable comes from news reports, not the official one, so it may have too few trains.
- Passenger income is about RM23 million a month. The published figure is about RM49 million, which
  includes services the game leaves out, such as the cross-border shuttle to Singapore.
- The Paloh - JB Sentral shuttle carries about 540 riders a day. Reports suggest the real figure is lower.
- Passengers can only walk to and from stations. Feeder buses come in Milestone 2.
- Small delays happen and spread to other trains. Breakdowns, staff and repairs come in Milestone 2.
- A service that needs more trains leases them at once. Orders with waiting times come in Milestone 2.
- The game day starts at 4 am. An overnight train and an early train of the next day can overlap on single track.
- The Malay text is a draft that no fluent speaker has reviewed. Station names, map labels and sources are not translated.
- Tested in Chromium at 1440 x 860 and 1280 x 680. Other browsers and phones are untested.

## Where things are

| Path | Contents |
|---|---|
| `src/config/balance.ts` | Every balance number, commented and tagged sourced, estimated or invented |
| `src/sim/` | The simulation. No browser code, no UI imports |
| `src/i18n/` | All English and Malay text |
| `src/ui/` | Map, trains, panels |
| `public/data/`, `public/terrain/` | Processed map data, committed so the game runs offline |
| `scripts/data/` | Scripts that rebuild that data. `run_all.sh` runs them in order |
| `tests/` | Tests, including checks against real figures |
| `DESIGN.md` | Full plan and requirements |
| `DATA.md` | Sources, licences, labels and gaps |

