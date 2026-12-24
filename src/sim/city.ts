/** Bus rapid transit, trams, ring routes, operators and drivers, and the managers who can run them for the player. */
import { DEMAND as D } from '../config/balance';
import { BUS } from '../config/works';
import { CITY, DELEGATE, DRIVERS, METRO, OPERATORS, URBAN, URBAN_SHARE } from '../config/m4';
import { isMonthEnd } from './calendar';
import type { Game, Result } from './game';
import { feederAt } from './power';
import { outageOf } from './volt';
import { haversineKm } from './graph';
import type { BusRoute, UrbanMode } from './types';

export const modeOf = (b: Pick<BusRoute, 'mode'>) => URBAN[b.mode ?? 'bus'];
/** km/h between stops, after jams and narrow streets. */
export const speedOf = (b: Pick<BusRoute, 'mode' | 'narrow'>, jam = 0) => modeOf(b).kmh * (1 - 0.45 * jam * modeOf(b).jam) * (1 - 0.15 * (b.narrow ?? 0));
/** Length of one round. */
export const roundKm = (b: Pick<BusRoute, 'km' | 'loop'>) => (b.loop ? b.km : 2 * b.km);
export const operatorOf = (b: Pick<BusRoute, 'operator'>) => OPERATORS[b.operator ?? 'own'];
export const cityCost = (mode: UrbanMode, km: number) => URBAN[mode].build * km;
export const cityShare = (g: Game, station: string) => Math.min(0.85, Math.max(0.5, URBAN_SHARE + (council(g, g.graph.stations.get(station)?.district) - 50) / 400));
/** How well the council of a district knows and trusts the agency. */
export const council = (g: Game, district: string | null | undefined) => g.state.relations.council[district ?? ''] ?? 50;
export function relCouncil(g: Game, district: string | null | undefined, by: number) { if (district) g.state.relations.council[district] = Math.max(0, Math.min(100, council(g, district) + by)); }

const reach = new Map<string, number>();
/** People within reach of the stops, whichever station they belong to. */
export function reached(g: Game, b: Pick<BusRoute, 'stops'>): number {
  const key = g.cells.length + JSON.stringify(b.stops), hit = reach.get(key); if (hit !== undefined) return hit; let n = 0;
  const x0 = Math.min(...b.stops.map((s) => s[0])) - 0.01, x1 = Math.max(...b.stops.map((s) => s[0])) + 0.01, y0 = Math.min(...b.stops.map((s) => s[1])) - 0.01, y1 = Math.max(...b.stops.map((s) => s[1])) + 0.01;
  for (const [lon, lat, p] of g.cells) if (lon > x0 && lon < x1 && lat > y0 && lat < y1 && b.stops.some((s) => haversineKm(lon, lat, s[0], s[1]) < CITY.reachKm)) n += p;
  if (reach.size > 400) reach.clear(); reach.set(key, n); return n;
}
/** People a day who use the route on its own, without a train: more with frequent service and low fares. */
export function localRiders(g: Game, b: BusRoute): number { return b.stops.length < 2 ? 0 : reached(g, b) * modeOf(b).local * (1 - Math.exp(-(b.trips * running(g, b)) / 55)) * Math.exp(-(b.fare - 1) * 0.22); }
/** Demand in the busiest hour one way against what the route can carry, with the range the estimate allows. */
export function cityLoad(g: Game, b: BusRoute, feeder: number) { const day = localRiders(g, b) + feeder, peak = (day * CITY.peakShare) / 2 / Math.max(1, b.stops.length > 6 ? 1.5 : 1.1), cap = ((b.trips * running(g, b)) / (D.operatingMinutes / 60)) * 1.6 * modeOf(b).capacity; return { day, lo: peak * 0.7, hi: peak * 1.4, cap }; }
/** What the size of a town suggests. Peak demand and street space decide in the end. */
export const suggested = (people: number): UrbanMode => (people < CITY.busBelow ? 'bus' : people < METRO.from ? 'tram' : 'metro');

// ---- drivers ----
export const vehiclesOf = (b: BusRoute, jam = 0.3) => Math.max(1, Math.ceil((((roundKm(b) / speedOf(b, jam)) * 60 + 2 * BUS.layoverMin) * b.trips) / D.operatingMinutes));
export const driversNeeded = (g: Game) => Math.ceil(g.state.buses.filter((b) => b.status === 'running' && (b.operator ?? 'own') === 'own').reduce((a, b) => a + vehiclesOf(b) * DRIVERS.perVehicle, 0));
/** Share of the trips that really run: the operator's record, and a driver for every bus. */
export const running = (g: Game, b: BusRoute) => operatorOf(b).reliable * ((b.operator ?? 'own') === 'own' ? Math.min(1, g.state.buses2.drivers / Math.max(1, driversNeeded(g))) : 1) * tramPower(g, b);
/** Trams stand still where the feeding point of their 750 V is out. */
const tramPower = (g: Game, b: BusRoute) => (b.mode === 'tram' && Object.keys(g.state.fleet.volt.out).length ? outageOf(g, feederAt(g, b.station)) : 1);
export function hireDrivers(g: Game, n: number): Result { const cost = n * DRIVERS.cost; if (!(n > 0 && n <= 400)) return g.no('amount'); if (g.state.regions.peninsula.cash < cost) return g.no('noCash'); g.pay('peninsula', 'buses', 'drivers', cost); g.state.buses2.training.push({ day: g.state.day + DRIVERS.train, n }); g.choice(); return { ok: true }; }

export function setOperator(g: Game, id: string, op: string): Result { const b = g.state.buses.find((x) => x.id === id); if (!b || !OPERATORS[op]) return g.no('gone'); if ((b.mode === 'tram' || b.mode === 'metro') && op !== 'own') return g.no('tramOwn'); const spare = g.state.buses2.drivers - driversNeeded(g); b.operator = op; g.crewUp(spare); if (OPERATORS[op].local) relCouncil(g, g.graph.stations.get(b.station)?.district, 2); g.bump(); g.choice(); return { ok: true }; }
export function setCare(g: Game, level: 0 | 1 | 2, budget = g.state.buses2.budget): Result { if (level > 0 && !g.has('depotManager') || level > 1 && !g.has('networkTargets')) return g.no('skill'); if (!(budget >= 0 && budget <= 20e6)) return g.no('amount'); g.state.buses2.care = level; g.state.buses2.budget = budget; g.choice(); return { ok: true }; }

export function cityDay(g: Game) {
  const st = g.state, b2 = st.buses2;
  for (const t of b2.training) if (t.day === st.day) { b2.drivers += t.n; g.bump(); g.alert('info', 'peninsula', { key: 'alert.drivers', args: { n: t.n } }, { kind: 'bus', id: '' }); } b2.training = b2.training.filter((t) => t.day > st.day);
  if (!isMonthEnd(st.day)) return;
  if (b2.drivers > 0) b2.drivers = Math.max(0, Math.round((b2.drivers - Math.min(b2.drivers, driversNeeded(g)) * (DRIVERS.quitYear / 12)) * 10) / 10);
  const run = b2.drivers / Math.max(1, driversNeeded(g)); if (b2.care === 0 && run < 0.95 && !b2.training.length) g.alert('warning', 'peninsula', { key: 'alert.driverShort', args: { n: Math.ceil(driversNeeded(g) - b2.drivers) } }, { kind: 'bus', id: '' });
  if (b2.care > 0) manage(g);
}
/** The depot manager keeps the timetable and the drivers in order. With network targets, new routes open too. Competent, not perfect: it looks once a month and changes a little at a time. */
function manage(g: Game) {
  const st = g.state, b2 = st.buses2, f = g.forecast('peninsula'), mine = st.buses.filter((b) => b.region === 'peninsula' && b.status === 'running' && !b.hands); let acted = 0;
  for (const b of mine) {
    if (b.timedTo !== null && !g.inStep(b)) { g.editBus(b.id, { timed: true }); acted++; }
    const a = f.access[b.station], load = cityLoad(g, b, 2 * (st.regions.peninsula.boardings[b.station] ?? 0) * (a?.byRoute[b.id] ?? 0)), use = (load.lo + load.hi) / 2 / Math.max(1, load.cap), step = Math.max(1, Math.round(b.trips * DELEGATE.step));
    if (st.day - b.since < 180) continue;
    if ((a?.full.includes(b.id) || use > DELEGATE.fullAt) && b.trips + step <= modeOf(b).tripsMax) { g.editBus(b.id, { trips: b.trips + step, timed: b.timedTo !== null }); acted++; } else if (use < DELEGATE.emptyAt && b.trips - step >= 6) { g.editBus(b.id, { trips: b.trips - step, timed: b.timedTo !== null }); acted++; }
  }
  const need = driversNeeded(g) * 1.04 - b2.drivers - b2.training.reduce((x, t) => x + t.n, 0); if (need > 0.5) hireDrivers(g, Math.ceil(need));
  if (b2.care === 2 && st.day % 91 < 31) {
    const spend = mine.reduce((x, b) => x + g.busCost(b), 0); let best: { id: string; more: number } | null = null;
    for (const [id, n] of Object.entries(st.regions.peninsula.boardings)) if (n > 60 && !st.buses.some((b) => b.station === id)) if (!best || n > best.more) best = { id, more: n };
    if (best && spend < b2.budget * 0.9) { const i = g.ideas(best.id)[0], trips = Math.min(40, Math.max(10, g.trainsAt(best.id).trips)); if (i && spend + g.busCost({ ...i, trips, council: false } as unknown as BusRoute) <= b2.budget && g.addBus(best.id, i, trips, true).ok) { acted++; g.alert('info', 'peninsula', { key: 'alert.busNew', args: { name: g.graph.stations.get(best.id)!.name, to: i.to } }, { kind: 'bus', id: '' }); } }
  }
  if (acted) { b2.drivers = Math.max(0, b2.drivers); g.alert('info', 'peninsula', { key: 'alert.busCare', args: { n: acted } }, { kind: 'bus', id: '' }); }
}
