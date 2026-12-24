import type { Game } from '../src/sim/game';
import { ACT6 } from '../src/config/m7';
import { firstService, LINE_IDS, lineData, lineOpen, waitsFor } from '../src/sim/lines';
import { live, propose } from '../src/sim/projects';
import { canTest, passes, scores, startFinal, away } from '../src/sim/final';
import { setCare } from '../src/sim/city';
import { xpForLevel } from '../src/sim/progress';
import { SKILLS } from '../src/data/skills';
import { buses, id, purse, rapidBus, setHub, tend } from './play2';
import { after5 } from './play5';

/** A game as it stands when Act 6 opens. The scripted player has not built the lines of the earlier acts, so it does that first. */
export function after6(g: Game): Game {
  after5(g); const st = g.state; st.acts.won5 = 1; st.player.xp = 0; for (let l = 1; l < 410; l++) st.player.xp += xpForLevel(l); st.player.skills = SKILLS.filter((s) => s.branch !== 'major' && s.level < 400).map((s) => s.id); st.regions.peninsula.cash = 4e8; st.regions.sabah.cash = 6e7; st.regions.sarawak.cash = 6e7; st.help.buses = true; st.help.timetable = true; st.help.fleet = false; return g;
}
/** One day of Act 6 with coaches only: a timed coach counts as much as a train. */
export function playAct6(g: Game) {
  if (away(g)) return; tend(g); if (g.state.day % 10) return; const st = g.state; purse(g); setCare(g, 1); for (const r of ['sabah', 'sarawak'] as const) if (st.regions[r].cash < 6e6) g.borrow(r, 5e6);
  for (const l of LINE_IDS) { if (!lineOpen(g, l) || waitsFor(g, l)) continue; const end = lineData(g, l).stops.at(-1)!.id; if (st.lines[l]?.since === undefined) { if (!live(g).some((p) => p.at === l) && live(g).filter((p) => p.kind === 'coach').length < 4) propose(g, 'coach', [l], undefined, { lanes: false }); } else if (!st.services.some((s) => s.stops.includes(end) && s.stops.includes(lineData(g, l).start) && s.stock === 'coach')) { const s = firstService(g, l, 'coach'); g.addService({ region: s.region, stock: s.stock, stops: s.stops, tripsPerDay: 8, base: 1.5, perKm: 0.11 }); } if (lineData(g, l).region === undefined) buses(g, l, 20); }
  for (const n of ['Kluang', 'Kempas Baru', 'Seremban', 'Pulau Sebang/Tampin', 'Taiping', 'Ipoh', 'Klang', 'Sungai Petani']) if (Object.keys(st.hubs).length < ACT6.hubs + 1) setHub(g, id(g, n), true);
  for (const n of ['JB Sentral', 'Ipoh', 'Seremban', 'Klang', 'Butterworth']) if (st.buses.filter((b) => b.mode === 'brt').length + live(g).filter((p) => p.kind === 'urban').length < 5) rapidBus(g, id(g, n));
  if (canTest(g) === null && passes(scores(g))) startFinal(g);
}
