/** Goods trains past people's homes: by day between the passenger trains, at night, with passing loops, or on a track of their own round the towns. */
import { PATHS as P, type PathId } from '../config/m11';
import { CUSTOMERS } from '../config/m4b';
import { STOCK } from '../config/balance';
import { trackCondition, type Game, type Result } from './game';
import { trust } from './projects';
import { runDay } from './operations';
import { buildTimetable } from './timetable';
import type { FreightDeal, ServiceSpec, Station } from './types';
import { nodeOf } from './world';

export const dealOf = (g: Game, id: string) => g.state.freight.deals.find((d) => d.id === id);
const regionOf = (d: FreightDeal) => CUSTOMERS.find((c) => c.id === d.id)!.region;
/** Stations whose neighbours hear the train, whether it stops there or not. */
export function townsBy(g: Game, s: ServiceSpec): Station[] {
  const w = g.graph.routeVia(s.stops); if (!w) return []; const nodes = new Set(w.steps.flatMap((x) => [x.edge.a, x.edge.b])); return [...g.graph.stations.values()].filter((x) => nodes.has(x.node) && x.playable && (x.pop1 ?? 0) >= P.townFrom);
}
/** The largest towns on the way: a track round them spares most people for the money. */
export const roundTowns = (g: Game, s: ServiceSpec) => townsBy(g, s).sort((a, b) => (b.pop1 ?? 0) - (a.pop1 ?? 0)).slice(0, P.apart.towns);
const ownParts = (g: Game, s: ServiceSpec) => { const at = new Set(roundTowns(g, s).map((x) => x.node)); return [...new Set((g.graph.routeVia(s.stops)?.steps ?? []).filter((x) => at.has(x.edge.a) || at.has(x.edge.b)).map((x) => x.edge.id))]; };
/** The longest single tracks on the way that have no passing place. */
export function longSingles(g: Game, s: ServiceSpec) { return (g.graph.routeVia(s.stops)?.steps ?? []).map((x) => x.edge).filter((e) => e.tracks === 1 && e.system !== 'road' && e.km >= P.loops.minKm && !e.id.includes('+') && !g.graph.stations.has('loop-' + e.id)).sort((a, b) => b.km - a.km).slice(0, P.loops.most); }
export const pathOf = (g: Game, d: FreightDeal): PathId => (!d.path || ((d.path === 'loops' || d.path === 'apart') && !d.pathOpen) ? 'day' : d.path);
export function pathCost(g: Game, d: FreightDeal, path: PathId): number { const s = g.service(d.service)!; return path === 'loops' ? longSingles(g, s).length * P.loops.each : path === 'apart' ? roundTowns(g, s).length * P.townKm * P.apart.perKm : 0; }
export const wallsCost = (g: Game, d: FreightDeal) => townsBy(g, g.service(d.service)!).length * P.townKm * P.walls.perKm;
/** People at home who notice the trains on an average day. */
export function disturbed(g: Game, d: FreightDeal, path: PathId = pathOf(g, d)): number {
  const s = g.service(d.service)!, n = s.tripsPerDay * 2, few = n > P.quiet ? 1 : 0.4, k = path === 'night' ? P.noise.night : P.noise.day * few, round = new Set(path === 'apart' ? roundTowns(g, s).map((x) => x.id) : []);
  return Math.round(townsBy(g, s).reduce((a, x) => a + (x.pop1 ?? 0) * (round.has(x.id) ? P.noise.apart : k), 0) * P.near * (d.walls ? P.walls.noise : 1));
}
const split = (g: Game, s: ServiceSpec) => longSingles(g, s).map((e) => ({ day: g.state.day, kind: 'addStation' as const, onEdge: e.id, atKm: e.km / 2, station: { id: 'loop-' + e.id, name: `Passing loop ${e.id}`, region: e.region, node: nodeOf('loop-' + e.id), lon: e.coords[0][0], lat: e.coords[0][1], kind: 'halt' as const, status: 'proposed' as const, loop: true, state: null, district: null, pop1: 0, pop3: 0, pop8: 0, playable: false, src: { name: 'invented' as const, kind: 'invented' as const, status: 'invented' as const, position: 'invented' as const, population: 'invented' as const, loop: 'invented' as const } } }));
export interface PathRow { path: PathId; cost: number; /** Minutes a day that the goods trains stand still, and that other trains run late because of them. */ waits: number; late: number; people: number; days: number }
const seen = new Map<string, PathRow[]>();
/** The four ways side by side. The minutes come from real timetables, made once with each of them. */
export function comparePaths(g: Game, d: FreightDeal): PathRow[] {
  const s = g.service(d.service); if (!s) return []; const key = `${g.state.seed}|${g.state.rev}|${d.id}|${s.tripsPerDay}|${d.walls}`, hit = seen.get(key); if (hit) return hit;
  const r = regionOf(d), others = g.services(r).filter((x) => x.id !== s.id), base = { ...s, firstDep: 300, lastDep: 1260, apart: undefined }, cond = trackCondition(g.state), extra = split(g, s), g2 = extra.length ? g.withChanges(extra) : g;
  const measure = (h: Game, me: ServiceSpec | null) => { const tt = buildTimetable(h.graph, me ? [...others, me] : others, cond); let late = 0; for (let i = 0; i < P.days; i++) for (const x of runDay(tt, 0x5a11, i, 0, cond, 'sample').runs) if (!STOCK[x.train.stock].freight) late += x.late / P.days; return { late, waits: tt.trains.filter((x) => x.service === s.id).reduce((a, x) => a + x.held, 0) }; };
  const none = measure(g, null), none2 = g2 === g ? none : measure(g2, null), specs: Record<PathId, ServiceSpec> = { day: base, night: { ...base, firstDep: P.night.first, lastDep: P.night.last }, loops: base, apart: { ...base, apart: ownParts(g, s) } };
  const rows: PathRow[] = (['day', 'night', 'loops', 'apart'] as PathId[]).filter((p) => (p !== 'night' || s.tripsPerDay <= P.night.most) && (p !== 'loops' || extra.length || d.path === 'loops')).map((path) => { const m = measure(path === 'loops' ? g2 : g, specs[path]), n = path === 'loops' ? none2 : none; return { path, cost: d.path === path ? 0 : pathCost(g, d, path), people: disturbed(g, d, path), days: path === 'loops' ? P.loops.days : path === 'apart' ? P.apart.days : 0, waits: Math.round(m.waits), late: Math.max(0, Math.round(m.late - n.late)) }; });
  if (seen.size > 40) seen.clear(); seen.set(key, rows); return rows;
}
export function setPath(g: Game, id: string, path: PathId): Result {
  const d = dealOf(g, id), s = d && g.service(d.service); if (!d || !s) return g.no('gone'); if ((d.path ?? 'day') === path) return g.no('already'); if ((d.path === 'loops' || d.path === 'apart') && !d.pathOpen) return g.no('pathBusy'); if (d.path === 'apart') return g.no('already');
  if (path === 'night' && s.tripsPerDay > P.night.most) return g.no('nightFull', { n: P.night.most }); if (path === 'loops' && !longSingles(g, s).length) return g.no('noLoops'); const n = pathCost(g, d, path), r = regionOf(d); if (g.state.regions[r].cash < n) return g.no('noCash');
  const v = g.editService(s.id, path === 'night' ? { firstDep: P.night.first, lastDep: P.night.last } : { firstDep: 300, lastDep: 1260 }); if (!v.ok) return v;
  if (n) g.pay(r, 'projects', id, n); d.path = path; delete d.pathOpen; d.pathDay = g.state.day + (path === 'loops' ? P.loops.days : path === 'apart' ? P.apart.days : 0); g.bump(); g.choice(); return { ok: true };
}
export function buildWalls(g: Game, id: string): Result { const d = dealOf(g, id); if (!d) return g.no('gone'); if (d.walls) return g.no('already'); const n = wallsCost(g, d), r = regionOf(d); if (g.state.regions[r].cash < n) return g.no('noCash'); g.pay(r, 'projects', id, n); d.walls = true; g.choice(); return { ok: true }; }
/** Works that are finished today. */
export function homesDay(g: Game) {
  for (const d of g.state.freight.deals) if ((d.path === 'loops' || d.path === 'apart') && !d.pathOpen && d.pathDay! <= g.state.day + 1) { const s = g.service(d.service); if (!s) continue; d.pathOpen = true; if (d.path === 'loops') { g.state.changes.push(...split(g, s)); g.remap(); } else s.apart = ownParts(g, s); g.bump(); g.alert('warning', regionOf(d), { key: 'alert.pathOpen', args: { name: CUSTOMERS.find((c) => c.id === d.id)!.name } }, { kind: 'service', id: s.id }); }
}
/** Once a month: neighbours who lie awake trust the railway less. */
export function homesMonth(g: Game) {
  const loss = new Map<string, number>();
  for (const d of g.state.freight.deals) { const s = g.service(d.service); if (!s || s.status !== 'running') continue; const p = pathOf(g, d), n = s.tripsPerDay * 2; if (p !== 'night' && n <= P.quiet) continue; const k = Math.min(P.trustMax, n * P.trust * (p === 'night' ? P.noise.night : P.noise.day) * (d.walls ? P.walls.noise : 1)); const round = new Set(p === 'apart' ? roundTowns(g, s).map((x) => x.id) : []); for (const x of townsBy(g, s)) if (!round.has(x.id)) loss.set(x.id, Math.max(loss.get(x.id) ?? 0, k)); }
  let worst = ''; for (const [id, k] of loss) { const was = g.state.trust[id] ?? 50; trust(g, id, -k); if (was >= 35 && was - k < 35) worst = id; }
  if (worst) g.alert('warning', g.graph.stations.get(worst)!.region, { key: 'alert.nightNoise', args: { name: g.graph.stations.get(worst)!.name } }, { kind: 'station', id: worst });
}
