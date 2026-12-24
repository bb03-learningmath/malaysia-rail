// Adds Milestone 3 work to the test player: station works, a second track, crossings, grants, a supply contract. Not a script by itself.
import { answer, live, propose, survey, setMethod } from '../../../src/sim/projects';
import { askFund } from '../../../src/sim/finance';
import { signSupply } from '../../../src/sim/building';
import { edgeOf } from '../../../src/sim/crossings';
import type { Game } from '../../../src/sim/game';
export const named = (g: Game, n: string) => [...g.graph.stations.values()].find((s) => s.name === n && s.playable)!.id;
export function m3Day(g: Game) {
  const d = g.state.day, kl = named(g, 'KL Sentral'), kb = named(g, 'Kempas Baru'), line = g.graph.routeVia(g.service('sh2')!.stops)!.steps.map((s) => s.edge);
  if (d === 0) { g.state.player.sandbox = true; g.bump(); }
  if (d === 1) { askFund(g, 'peninsula', 'stations'); }
  if (d === 3) { propose(g, 'upgrade', [kl], 'bridge', { slot: 2, method: 'close' }); propose(g, 'upgrade', [kb], 'moto', { slot: 1 }); propose(g, 'upgrade', [kl], 'gates'); signSupply(g); }
  if (d === 8) { const p = live(g).find((x) => x.upgrade === 'bridge'); if (p && g.state.seed % 2) survey(g, p.id); }
  if (d === 12) { const e = line.filter((x) => x.tracks === 1).sort((a, b) => a.km - b.km)[0]; if (e) { propose(g, 'double', [e.id]); const p = live(g).find((x) => x.kind === 'double'); if (p) setMethod(g, p.id, 'close'); } }
  if (d === 15) { const n = g.trainsOver(), x = g.crossings.filter((c) => (n.get(edgeOf(g, c)) ?? 0) > 0 && c.road < 3)[0], y = g.crossings.filter((c) => (n.get(edgeOf(g, c)) ?? 0) > 0 && c.road >= 3)[0]; if (x) propose(g, 'crossing', [x.id], undefined, { guard: 'barriers' }); if (y) propose(g, 'crossing', [y.id], undefined, { guard: 'bridge' }); }
  if (d === 40) for (const u of ['shops', 'lifts', 'raise', 'drainage', 'comfort'] as const) propose(g, 'upgrade', [kl], u);
  if (d === 400) askFund(g, 'peninsula', 'track');
  for (const p of live(g)) { if (p.ask === 'tender') answer(g, p.id, 'bid:0'); if (p.ask === 'ground') answer(g, p.id, d % 2 ? 'pile' : 'drain'); if (p.ask === 'money') answer(g, p.id, 'retry'); }
}
