# Restoring Malayan Rail

A browser game about running a fictional rail agency in Peninsular Malaysia, Sabah and Sarawak.
**Status:** Milestone 1 is in progress. The map data, rail graph, timetable and 3D map work. Ridership, money, the calendar and saves are not written yet, so `npm start` does not open a playable game. Only `/preview.html` on the dev server works. See `DESIGN.md`.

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

## Where things are

| Path | Contents |
|---|---|
| `src/config/balance.ts` | Every balance number, commented and tagged sourced, estimated or invented |
| `src/sim/` | The simulation. No browser code, no UI imports |
| `src/ui/` | Map, trains, panels |
| `public/data/`, `public/terrain/` | Processed map data, committed so the game runs offline |
| `scripts/data/` | Scripts that rebuild that data. `run_all.sh` runs them in order |
| `DATA.md` | Sources, licences, labels and gaps |

