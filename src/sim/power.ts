/** Power for electric trains. Each wired section belongs to its nearest feeding point, and each point can give only so much. */
import { STOCK } from '../config/balance';
import { POWER } from '../config/m4';
import type { Game } from './game';
import { haversineKm, type RailGraph } from './graph';
import { TRAM_MW } from '../config/m8';
import { vehiclesOf } from './city';
import type { Edge, RegionId } from './types';

export interface Feeder { id: string; name: string; region: RegionId; mw: number; cap: number; level: 'green' | 'amber' | 'red' }
/** Kinds of supply on rails: 25 kV on the agency's lines, a third rail on the metros of others. Trams have 750 V over the street, see TRAM_MW. */
export const powerOf = (e: Edge): 'none' | 'ac25' | 'dc750' => (e.system === 'metro' ? 'dc750' : e.electrified ? 'ac25' : 'none');
const zones = new WeakMap<RailGraph, Zone>();
interface Zone { points: { id: string; region: RegionId; lon: number; lat: number }[]; of: Map<string, string> }
const nearest = (z: Zone, region: RegionId, lon: number, lat: number) => { let best = '', bd = Infinity; for (const p of z.points) if (p.region === region) { const d = haversineKm(p.lon, p.lat, lon, lat); if (d < bd) { bd = d; best = p.id; } } return best || undefined; };
/** The feeding points of today, and one more at the far end of every electric line the agency has built. */
function zoneOf(g: Game): Zone {
  const hit = zones.get(g.graph); if (hit) return hit; const all = [...g.graph.stations.values()], names = POWER.feeders.map((n) => all.find((s) => s.name === n && s.playable && s.region === 'peninsula')?.id);
  const own = g.state.changes.map((c) => (c.kind === 'addLine' && c.how === 'rail' && c.wired ? g.net.lines![c.id].stops.at(-1)!.id : undefined)), z: Zone = { points: [], of: new Map() };
  for (const id of new Set([...names, ...own])) { const s = id && g.graph.stations.get(id); if (s) z.points.push({ id: id!, region: s.region, lon: s.lon, lat: s.lat }); }
  for (const e of g.graph.edges.values()) if (e.playable && e.electrified) { const c = e.coords[Math.floor(e.coords.length / 2)], p = nearest(z, e.region, c[0], c[1]); if (p) z.of.set(e.id, p); }
  zones.set(g.graph, z); return z;
}
export const feederOf = (g: Game, edge: string) => zoneOf(g).of.get(edge);
/** The feeding point that a tram route takes its 750 V from. */
export function feederAt(g: Game, station: string) { const s = g.graph.stations.get(station); return s && nearest(zoneOf(g), s.region, s.lon, s.lat); }
/** Whether an electric train could run anywhere in a region. */
export const wireIn = (g: Game, r: RegionId) => [...zoneOf(g).of.keys()].some((e) => g.graph.edges.get(e)!.region === r);
/** Load in the busiest hour at every feeding point, from the timetable as planned. */
export function loads(g: Game): Feeder[] {
  const z = zoneOf(g), use = new Map<string, number>(), add = (f: string | undefined, mw: number) => { if (f) use.set(f, (use.get(f) ?? 0) + mw); };
  for (const s of g.state.services) if (s.status === 'running' && STOCK[s.stock].electric) for (const { edge } of g.graph.routeVia(s.stops, true)?.steps ?? []) add(z.of.get(edge.id), ((2 * (s.tripsPerDay + (s.peakExtra ?? 0) * 2) * POWER.peak) / 17) * edge.km * (s.cars ?? STOCK[s.stock].cars) * POWER.kwhPerCarKm / 1000);
  for (const b of g.state.buses) if (b.mode === 'tram' && b.status === 'running') add(feederAt(g, b.station), vehiclesOf(b) * TRAM_MW);
  return z.points.map(({ id, region }) => { const name = g.graph.stations.get(id)!.name, cap = (POWER.bigAt.includes(name) ? POWER.big : POWER.mw) + (g.state.feeders[id] ?? 0), mw = use.get(id) ?? 0, x = mw / cap; return { id, name, region, mw, cap, level: x > POWER.red ? 'red' : x > POWER.amber ? 'amber' : 'green' }; });
}
/** Minutes added on each section of an overloaded point: trains draw less power and accelerate slowly. */
export function slowed(g: Game): Record<string, number> {
  const out: Record<string, number> = {}, over = new Map(loads(g).filter((f) => f.level === 'red').map((f) => [f.id, Math.min(POWER.slowMax, POWER.slowAt + (f.mw / f.cap - 1) * 0.5)])); if (!over.size) return out;
  for (const [e, f] of zoneOf(g).of) { const x = over.get(f); if (x) out[e] = (g.graph.edges.get(e)!.km / 90) * 60 * x; } return out;
}
