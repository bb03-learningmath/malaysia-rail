/**
 * Feeder buses. A route lets people beyond walking distance reach a station.
 * The access gain G compares how strongly a station pulls people with its buses and without them.
 * Ridership between two places is multiplied by G at each end.
 */
import { DEMAND as D } from '../config/balance';
import { ACCESS, BUS } from '../config/works';
import { modeOf, operatorOf, roundKm, speedOf, vehiclesOf } from './city';
import { wait } from './demand';
import { haversineKm, type RailGraph } from './graph';
import type { BusRoute, PopCells } from './types';

export type Place = { n: string; lon: number; lat: number };
export type OwnCell = [lon: number, lat: number, people: number, km: number];

/** People who have this station as their nearest served one. */
export function ownCells(g: RailGraph, cells: PopCells, served: string[], id: string): OwnCell[] {
  const s = g.stations.get(id)!, rivals = served.filter((o) => o !== id).map((o) => g.stations.get(o)!).filter((o) => haversineKm(o.lon, o.lat, s.lon, s.lat) < 2 * D.catchMaxKm), out: OwnCell[] = [];
  for (const [lon, lat, p] of cells) {
    if (Math.abs(lat - s.lat) > 0.075 || Math.abs(lon - s.lon) > 0.075) continue;
    const km = haversineKm(lon, lat, s.lon, s.lat);
    if (km < D.catchMaxKm && !rivals.some((o) => haversineKm(lon, lat, o.lon, o.lat) < km)) out.push([lon, lat, p, km]);
  }
  return out;
}
const legKm = (s: { lon: number; lat: number }, stops: [number, number][]) => { let km = 0, a: [number, number] = [s.lon, s.lat]; return stops.map((b) => { km += haversineKm(a[0], a[1], b[0], b[1]) * BUS.detour; a = b; return km; }); };

/** Felt minutes from a stop to the platform: walk to the stop, change, ride and fare. */
export const busFelt = (rideKm: number, waitMin: number, fare: number, saved = 0, kmh: number = BUS.kmh) => BUS.stopWalkMin + wait4(waitMin) + (rideKm / kmh) * 60 + (fare / D.valueOfTimePerHour) * 60 - saved;
const wait4 = (m: number) => Math.min(m, D.waitShortCap) * D.waitWeightShort + Math.max(0, m - D.waitShortCap) * D.waitWeightLong;

export interface Connection { route: BusRoute; wait: number }
/** Access gain of a station, and the share of its users who come by bus. */
export function accessGain(g: RailGraph, own: OwnCell[], id: string, routes: Connection[], saved: number, jam = 0): { gain: number; busShare: number; byRoute: Record<string, number> } {
  const s = g.stations.get(id)!, km = routes.map(({ route: r }) => { const k = legKm(s, r.stops), all = k[k.length - 1] || 1; return k.map((x) => (r.loop ? r.km / 2 : (x / all) * r.km)); }), kmh = routes.map((r) => speedOf(r.route, jam)), byRoute: Record<string, number> = {}; let foot = 0, all = 0;
  for (const [lon, lat, p, d] of own) {
    const walk = Math.exp(-d / D.catchDecayKm); foot += p * walk; let best = walk, who = '';
    if (d > BUS.innerKm) routes.forEach((r, k) => r.route.stops.forEach((q, i) => {
      if (haversineKm(lon, lat, q[0], q[1]) > BUS.stopReachKm) return;
      const v = Math.exp(-ACCESS.perMin * Math.max(0, busFelt(km[k][i], r.wait, r.route.fare, saved + modeOf(r.route).like, kmh[k]))); if (v > best) { best = v; who = r.route.id; }
    }));
    all += p * best; if (who) byRoute[who] = (byRoute[who] ?? 0) + p * best;
  }
  for (const k in byRoute) byRoute[k] /= all || 1;
  return { gain: foot > 0 ? all / foot : 1, busShare: Object.values(byRoute).reduce((a, b) => a + b, 0), byRoute };
}

export interface RouteIdea { to: string; stops: [number, number][]; km: number; people: number; path?: [number, number][]; narrow?: number; loop?: boolean }
/** Possible routes from a station, best first: up to six stops through the busiest areas in one direction. Drawn as straight lines, so only a sketch. */
export function routeIdeas(g: RailGraph, own: OwnCell[], id: string, places: Place[], taken: BusRoute[]): RouteIdea[] {
  const s = g.stations.get(id)!, out: (RouteIdea & { score: number })[] = [], cos = Math.cos((s.lat * Math.PI) / 180);
  const free = own.filter(([lon, lat, , d]) => d > BUS.innerKm && !taken.some((r) => r.stops.some((q) => haversineKm(lon, lat, q[0], q[1]) < BUS.stopReachKm)));
  const near = (a: [number, number], b: OwnCell) => Math.abs(a[1] - b[1]) < 0.011 && Math.abs(a[0] - b[0]) < 0.011 && haversineKm(a[0], a[1], b[0], b[1]) <= BUS.stopReachKm;
  for (let k = 0; k < 8; k++) {
    const dir = (k * Math.PI) / 4, sector = free.filter(([lon, lat]) => { const a = Math.atan2(lat - s.lat, (lon - s.lon) * cos) - dir; return Math.cos(a) > 0.82; });
    const stops: [number, number][] = []; let left = sector;
    for (let n = 0; n < 6 && left.length; n++) {
      let best: OwnCell | null = null, bv = 0;
      for (const c of left) { if (c[3] > 6.5) continue; const at: [number, number] = [c[0], c[1]]; let v = 0; for (const x of left) if (near(at, x)) v += x[2]; v *= Math.exp(-ACCESS.perMin * busFelt(c[3] * BUS.detour, BUS.timedWait, BUS.fare)); if (v > bv) { bv = v; best = c; } }
      if (!best || (n > 1 && bv < 60)) break;
      const at: [number, number] = [best[0], best[1]]; stops.push(at); left = left.filter((x) => !near(at, x));
    }
    if (!stops.length) continue;
    stops.sort((a, b) => haversineKm(a[0], a[1], s.lon, s.lat) - haversineKm(b[0], b[1], s.lon, s.lat));
    const km = legKm(s, stops), idea = { stops, km: km[km.length - 1], people: 0, to: '', score: 0 };
    for (const x of free) for (let i = 0; i < stops.length; i++) if (near(stops[i], x)) { idea.people += x[2]; idea.score += x[2] * (Math.exp(-ACCESS.perMin * busFelt(km[i], BUS.timedWait, BUS.fare)) - Math.exp(-x[3] / D.catchDecayKm)); break; }
    if (idea.score > 0) out.push(idea);
  }
  out.sort((a, b) => b.score - a.score);
  // Each route is named after the nearest place that no other route from this station uses.
  const names = new Set(taken.map((r) => r.to));
  return out.slice(0, 4).map(({ score: _s, ...x }) => {
    const end = x.stops[x.stops.length - 1]; let bd = Infinity;
    for (const p of places) { const d = haversineKm(p.lon, p.lat, end[0], end[1]); if (d < bd && !names.has(p.n)) { bd = d; x.to = p.n; } }
    names.add(x.to); return x;
  });
}
/** Buses needed: how many round trips overlap. */
export const vehicles = (r: BusRoute) => vehiclesOf(r, 0);
export const busCostPerMonth = (r: BusRoute) => (roundKm(r) * r.trips * 30.4 * modeOf(r).costPerKm + vehicles(r) * modeOf(r).vehicle) * operatorOf(r).cost * (r.council ? 1 - BUS.councilShare : 1);

/**
 * Average wait to change between bus and train.
 * Untimed: half the gap between buses. Timed: a few minutes, unless the train runs later than the bus will wait.
 */
export function changeWait(r: BusRoute, trainTrips: number, inStep: boolean, late: { share: number; min: number }): { wait: number; missed: number } {
  const half = wait(r.trips).minutes; if (!r.trips) return { wait: 999, missed: 1 };
  if (!inStep || trainTrips <= 0) return { wait: half, missed: 0 };
  const met = Math.min(1, r.trips / trainTrips), miss = late.share * Math.exp(-r.hold / Math.max(1, late.min));
  // Holding the bus keeps the people already on it waiting too.
  const timed = BUS.timedWait + late.share * Math.min(r.hold, late.min) * 0.5;
  return { wait: met * ((1 - miss) * timed + miss * Math.min(BUS.missHeadwayCap, 2 * half)) + (1 - met) * half, missed: miss };
}
