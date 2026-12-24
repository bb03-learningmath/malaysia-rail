/** What would help a service, tried out on copies of the game: more people, or less money lost. Nothing here changes the game. */
import { STOCK } from '../config/balance';
import { SITES } from '../data/sites';
import type { Game } from './game';
import { lineServices, lineStations } from './progress';
import { outlook, tryOut, type Patch } from './preview';
import { siteOn } from './projects';
import type { ServiceSpec, Station, StockId } from './types';

/** Adds a stop where the line passes it. */
export function withStop(g: Game, stops: string[], id: string): string[] {
  const node = g.graph.stations.get(id)!.node;
  for (let i = 1; i < stops.length; i++) if (g.graph.routeVia([stops[i - 1], stops[i]])?.steps.slice(0, -1).some((s) => (s.forward ? s.edge.b : s.edge.a) === node)) return [...stops.slice(0, i), id, ...stops.slice(i)];
  return stops;
}
/** Riders the Pasir Gudang line would settle at. */
const settled = (h: Game) => { const l = lineStations(h), on = lineServices(h).filter((s) => s.status === 'running'), d = h.forecast('peninsula').demand; return on.length ? Math.min(on.reduce((a, s) => a + (d.services[s.id]?.riders ?? 0), 0), 2 * [...l].reduce((a, id) => a + (d.boardings[id] ?? 0), 0)) : 0; };
/** The game with a halt already built and served by the trains that pass it. */
function withHalt(g: Game, id: string): Game {
  const h = Object.assign(g.copy() as object, { ownMemo: new Map(), catchMemo: new Map() }) as unknown as Game, s = siteOn(h, id)!, site = SITES.find((x) => x.id === id)!;
  h.state.changes.push({ day: h.state.day, kind: 'addStation', onEdge: s.edge, atKm: s.km, station: { id, name: site.name, region: 'peninsula', node: 'n-' + id, lon: s.lon, lat: s.lat, kind: 'halt', status: 'open', loop: false, state: 'Johor', district: 'Johor Bahru', ...s.pop, playable: true, src: { name: 'invented', kind: 'invented', status: 'invented', position: 'estimated', loop: 'invented', population: 'estimated' } } as Station });
  const before = new Set(h.graph.edges.keys()), parent = h.edgeAt(s.edge, s.km); h.remap();
  for (const e of h.graph.edges.keys()) if (!before.has(e)) { h.state.edgeCondition[e] = structuredClone(h.state.edgeCondition[parent]); h.state.planned[e] = h.state.planned[parent]; }
  return h;
}
export interface GrowIdea { kind: 'halt' | 'bus' | 'trips' | 'both'; id?: string; name: string; more: number; trips?: number }
/** Everything that could bring people to the Pasir Gudang line, the strongest first. */
export function growIdeas(g: Game): { now: number; list: GrowIdea[] } {
  const sh = lineServices(g).find((s) => s.status === 'running') ?? g.service('sh2'); if (!sh) return { now: 0, list: [] };
  const run = (h: Game) => { const s = h.service(sh.id)!; s.status = 'running'; h.bump(); return h; }, base = run(g.copy()), now = settled(base), list: GrowIdea[] = [];
  const call = (h: Game, id: string) => { const s = h.service(sh.id)!; s.stops = withStop(h, s.stops, id); h.bump(); return h; };
  const open = SITES.filter((s) => s.branch && !g.graph.stations.has(s.id) && !g.state.projects.some((p) => p.at === s.id && !['done', 'dropped'].includes(p.stage)));
  for (const s of open) list.push({ kind: 'halt', id: s.id, name: s.name, more: settled(call(run(withHalt(g, s.id)), s.id)) - now });
  const pg = g.net.stations.find((x) => x.name === 'Pasir Gudang' && x.playable); if (pg && g.state.buses.filter((b) => b.station === pg.id).length < 3) { const i = g.ideas(pg.id)[0]; if (i) { const h = run(g.copy()); h.state.regions.peninsula.cash = 1e9; h.addBus(pg.id, i, Math.max(6, sh.tripsPerDay), true); list.push({ kind: 'bus', id: pg.id, name: i.to, more: settled(h) - now }); } }
  const trips = Math.min(30, Math.max(8, sh.tripsPerDay * 2)); if (trips > sh.tripsPerDay) { const h = run(g.copy()); h.service(sh.id)!.tripsPerDay = trips; h.bump(); list.push({ kind: 'trips', id: sh.id, name: '', trips, more: settled(h) - now }); }
  return { now, list: list.filter((x) => x.more >= 1).sort((a, b) => b.more - a.more) };
}
export interface SaveIdea { kind: 'fewer' | 'more' | 'cars' | 'dearer' | 'cheaper' | 'stock'; patch: Patch; fare?: { base: number; perKm: number; offPeak?: number }; n: number | string; riders: number; net: number }
/** Small changes that would leave more money each month, the best first, and at most one of each kind. */
export function saveIdeas(g: Game, id: string): { riders: number; net: number; list: SaveIdea[] } | null {
  const s = g.service(id); if (!s?.fare || s.status !== 'running') return null; const now = outlook(g, id); if (!now) return null; const net = now.fares - now.cost, f = g.fare(s)!, cars = s.cars ?? STOCK[s.stock].cars, tries: Omit<SaveIdea, 'riders' | 'net'>[] = [];
  if (s.tripsPerDay > 3) tries.push({ kind: 'fewer', n: Math.max(2, Math.round(s.tripsPerDay * 0.6)), patch: { tripsPerDay: Math.max(2, Math.round(s.tripsPerDay * 0.6)) } });
  tries.push({ kind: 'more', n: Math.ceil(s.tripsPerDay * 1.4), patch: { tripsPerDay: Math.ceil(s.tripsPerDay * 1.4) } });
  if (cars > 2) tries.push({ kind: 'cars', n: Math.max(2, Math.floor(cars / 2)), patch: { cars: Math.max(2, Math.floor(cars / 2)) } });
  for (const [kind, k] of [['dearer', 1.25], ['cheaper', 0.8]] as const) { const fare = { ...f, base: Math.round(f.base * k * 10) / 10, perKm: Math.round(f.perKm * k * 100) / 100 }; tries.push({ kind, n: fare.perKm, patch: {}, fare: { base: fare.base, perKm: fare.perKm, offPeak: f.offPeak } }); }
  const alike = (Object.keys(STOCK) as StockId[]).filter((k) => k !== s.stock && !STOCK[k].freight && STOCK[k].costPerTrainKm < STOCK[s.stock].costPerTrainKm && canRun(g, s, k)).sort((a, b) => STOCK[a].costPerTrainKm - STOCK[b].costPerTrainKm)[0]; if (alike) tries.push({ kind: 'stock', n: alike, patch: { stock: alike, cars: null } });
  const list: SaveIdea[] = []; for (const x of tries) { const o = tryOut(g, id, x.patch, x.fare); if (o) list.push({ ...x, riders: o.riders, net: o.fares - o.cost }); }
  return { riders: now.riders, net, list: list.filter((x) => x.net > net + Math.max(2000, Math.abs(net) * 0.03)).sort((a, b) => b.net - a.net).slice(0, 3) };
}
/** Only trains that the region already has standing by or that it can lease. */
const canRun = (g: Game, s: ServiceSpec, k: StockId) => (STOCK[k].gauge ?? 1000) === (STOCK[s.stock].gauge ?? 1000) && (!STOCK[k].electric || !!g.graph.routeVia(s.stops, true)) && g.state.trains.some((t) => t.region === s.region && t.type === k);
