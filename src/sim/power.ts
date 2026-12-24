/** Power for electric trains. Each wired section belongs to its nearest feeding point, and each point can give only so much. */
import { STOCK } from '../config/balance';
import { POWER } from '../config/m4';
import type { Game } from './game';
import { haversineKm, type RailGraph } from './graph';
import type { Edge } from './types';

export interface Feeder { id: string; name: string; mw: number; cap: number; level: 'green' | 'amber' | 'red' }
/** Kinds of supply. Only 25 kV exists on the player's lines; the metros of others use a third rail. */
export const powerOf = (e: Edge): 'none' | 'ac25' | 'dc750' => (e.system === 'metro' ? 'dc750' : e.electrified ? 'ac25' : 'none');
const zones = new WeakMap<RailGraph, { ids: string[]; of: Map<string, string> }>();
function zoneOf(g: RailGraph) {
  const hit = zones.get(g); if (hit) return hit; const at = POWER.feeders.map((n) => [...g.stations.values()].find((s) => s.name === n && s.playable && s.region === 'peninsula')).filter((s) => !!s), of = new Map<string, string>();
  if (at.length) for (const e of g.edges.values()) if (e.playable && e.electrified && e.region === 'peninsula') { const c = e.coords[Math.floor(e.coords.length / 2)]; let best = at[0]!, bd = Infinity; for (const s of at) { const d = haversineKm(s!.lon, s!.lat, c[0], c[1]); if (d < bd) { bd = d; best = s!; } } of.set(e.id, best.id); }
  const z = { ids: at.map((s) => s!.id), of }; zones.set(g, z); return z;
}
export const feederOf = (g: Game, edge: string) => zoneOf(g.graph).of.get(edge);
/** Load in the busiest hour at every feeding point, from the timetable as planned. */
export function loads(g: Game): Feeder[] {
  const z = zoneOf(g.graph), use = new Map<string, number>();
  for (const s of g.services('peninsula')) if (s.status === 'running' && STOCK[s.stock].electric) for (const { edge } of g.graph.routeVia(s.stops, true)?.steps ?? []) { const f = z.of.get(edge.id); if (f) use.set(f, (use.get(f) ?? 0) + ((2 * (s.tripsPerDay + (s.peakExtra ?? 0) * 2) * POWER.peak) / 17) * edge.km * (s.cars ?? STOCK[s.stock].cars) * POWER.kwhPerCarKm / 1000); }
  return z.ids.map((id) => { const name = g.graph.stations.get(id)!.name, cap = (POWER.bigAt.includes(name) ? POWER.big : POWER.mw) + (g.state.feeders[id] ?? 0), mw = use.get(id) ?? 0, x = mw / cap; return { id, name, mw, cap, level: x > POWER.red ? 'red' : x > POWER.amber ? 'amber' : 'green' }; });
}
/** Minutes added on each section of an overloaded point: trains draw less power and accelerate slowly. */
export function slowed(g: Game): Record<string, number> {
  const out: Record<string, number> = {}, over = new Map(loads(g).filter((f) => f.level === 'red').map((f) => [f.id, Math.min(POWER.slowMax, POWER.slowAt + (f.mw / f.cap - 1) * 0.5)])); if (!over.size) return out;
  for (const [e, f] of zoneOf(g.graph).of) { const x = over.get(f); if (x) out[e] = (g.graph.edges.get(e)!.km / 90) * 60 * x; } return out;
}
