/** Level crossings: how risky each one is, and what happens when a train and a vehicle meet. */
import { CROSSING } from '../config/m3';
import type { Game } from './game';
import { trust } from './projects';
import { rand } from './rng';
import type { Crossing } from './types';

export const guardOf = (g: Game, x: Crossing): 'signs' | 'barriers' | 'bridge' => g.state.guards[x.id] ?? (x.road >= CROSSING.barriersFrom ? 'barriers' : 'signs');
/** Section of today's map that a crossing lies on. */
export const edgeOf = (g: Game, x: Crossing) => g.edgeAt(x.edge, x.share * (g.rootKm(x.edge) ?? 0));
export function trainsOver(g: Game): Map<string, number> { const n = new Map<string, number>(); for (const r of ['peninsula', 'sabah'] as const) for (const t of g.forecast(r).timetable.trains) for (const l of t.legs) n.set(l.step.edge.id, (n.get(l.step.edge.id) ?? 0) + 1); return n; }
/** Chance of a collision in a year. It grows with the trains, and faster with the road traffic. */
export const yearlyRisk = (g: Game, x: Crossing, trains: number) => CROSSING.perYear * trains * CROSSING.road[x.road] ** 2 * 100 / CROSSING.road[5] * CROSSING.guard[guardOf(g, x)];
export function crossingsDay(g: Game, trains: Map<string, number>) {
  const st = g.state;
  for (const x of g.crossings) {
    const e = edgeOf(g, x), n = trains.get(e); if (!n || rand(st.seed, 'crossing', st.day, x.id) >= yearlyRisk(g, x, n) / 365 || st.faults.some((f) => f.at === e)) continue;
    const edge = g.graph.edges.get(e)!, guard = guardOf(g, x);
    st.faults.push({ id: `f${st.nextId++}`, day: st.day, region: edge.region, kind: 'crossing', part: 'track', at: e, left: 1, cost: CROSSING.repair, steady: false, buses: true, condition: Math.round(st.edgeCondition[e]?.track.now ?? 80), known: null, cause: { key: guard === 'signs' ? 'cause.crossingSigns' : 'cause.crossing' }, avoid: { key: guard === 'signs' ? 'avoid.crossingSigns' : 'avoid.crossing' } });
    g.pay(edge.region, 'repairs', e, CROSSING.repair); const near = g.nearStation(edge); if (near) trust(g, near, -CROSSING.trust);
    g.alert('warning', edge.region, { key: 'alert.crossing', args: { road: x.n || '@xg.road', near: g.nearName(edge) } }, { kind: 'edge', id: e });
  }
}
