/** Level crossings and trust (needs 1ef52b0 or later): why the finished line settles lower, and where trust goes over ten years. Argument: why | years | both */
import { CROSSING } from '../../../src/config/m3';
import { branchShare, lineServices } from '../../../src/sim/progress';
import type { Game } from '../../../src/sim/game';
import { fresh, id, play } from './balance-lib';
const settled = (g: Game) => { const d = g.forecast('peninsula').demand.services; return Math.round(branchShare(g) * lineServices(g).reduce((a, s) => a + (d[s.id]?.riders ?? 0), 0)); };
const tryIt = (g: Game, f: (g: Game) => void) => { const keep = g.state; g.state = structuredClone(keep); g.load(g.state); f(g); g.bump(); const v = settled(g); g.load(keep); return v; };
export default (a: string[]) => {
  if (a[0] !== 'years') for (const seed of [1, 2, 3]) {
    const list: string[] = [];
    for (const off of [false, true]) { const K = CROSSING as any, was = K.perYear; if (off) K.perYear = 0; const g = fresh(seed); let hits = 0; for (let i = 0; i < 700; i++) { play(g, {}); hits += g.endDay(false).filter((x) => x.msg.key === 'alert.crossing').length; } K.perYear = was;
      const stops = lineServices(g)[0].stops; list.push(`${off ? 'no collisions' : 'as built'}: ${hits} collisions, settles at ${settled(g)}, trust on the line ${stops.map((s) => `${g.graph.stations.get(s)!.name} ${Math.round(g.state.trust[s] ?? 50)}`).join(', ')}; without station queues ${tryIt(g, (x) => { x.state.flow = {}; })}; every station at trust 50 ${tryIt(g, (x) => { x.state.trust = {}; })}`); }
    console.log('s' + seed + '\n  ' + list.join('\n  '));
  }
  if (a[0] !== 'why') for (const seed of [1, 2]) { const g = fresh(seed); const out: string[] = []; for (let y = 1; y <= 10; y++) { let hits = 0; for (let i = 0; i < 365; i++) hits += g.endDay(false).filter((x) => x.msg.key === 'alert.crossing').length; const t = Object.values(g.state.trust); out.push(`${hits} hits, ${t.length} stations changed, lowest ${Math.round(Math.min(50, ...t))}`); } console.log('idle s' + seed, 'each year:', out.join(' | '), 'Kempas Baru', g.state.trust[id('Kempas Baru')] ?? 50, 'Pasir Gudang', g.state.trust[id('Pasir Gudang')] ?? 50); }
};
