/** The way to the station: bicycles, booked cars and vans. Also one ticket for everything, live times, and how many people a useful train can be reached by. */
import { DEMAND as D } from '../config/balance';
import { ACCESS, BUS } from '../config/works';
import { LAST as L, LIVE, TICKET } from '../config/m4b';
import type { OwnCell } from './buses';
import { modeOf, speedOf } from './city';
import type { Game, Result } from './game';
import { haversineKm } from './graph';
import type { RegionId } from './types';

const money = (rm: number) => (rm / D.valueOfTimePerHour) * 60, pull = (felt: number) => Math.exp(-ACCESS.perMin * Math.max(0, felt));
/** How many times more people can reach a station with bicycles, booked cars and vans. Vans can only carry so many. */
export function lastGain(g: Game, id: string, own: OwnCell[]): { gain: number; vanWant: number; vanCap: number } {
  const x = g.state.last[id]; if (!x) return { gain: 1, vanWant: 0, vanCap: 0 }; let foot = 0, more = 0, van = 0;
  for (const [, , p, d] of own) {
    const walk = Math.exp(-d / D.catchDecayKm); foot += p * walk; let best = walk;
    if (x.bike && d < L.bikes.maxKm) { const v = Math.max(walk, pull(L.bikes.park + d * L.bike * 1.2)); best += L.bikes.share * (v - walk); }
    if (x.hail) { const v = Math.max(walk, pull(L.hail.wait * 1.5 + d * L.ride * 1.3 + money(L.hail.fare + L.hail.perKm * d))); best += L.hail.share * (v - walk); }
    more += p * (best - walk); if (x.vans) van += p * Math.max(0, pull(L.vans.wait * 1.4 + d * L.vans.detour * L.ride + money(L.vans.fare)) - best);
  }
  const on = Math.max(30, g.state.flow[id]?.on ?? 30), cap = (x.vans ?? 0) * L.vans.trips, want = foot ? (2 * on * van) / (foot + more) : 0, fit = want > cap ? cap / want : 1;
  return { gain: foot ? 1 + (more + van * fit) / foot : 1, vanWant: want, vanCap: cap };
}
export const lastPerMonth = (g: Game, r: RegionId) => Object.entries(g.state.last).reduce((a, [id, x]) => a + (g.graph.stations.get(id)?.region === r ? (x.bike ? L.bikes.perMonth : 0) + (x.hail ? L.hail.perMonth : 0) + (x.vans ?? 0) * L.vans.perMonth : 0), 0);
export function setLast(g: Game, id: string, what: 'bike' | 'hail' | 'vans', n: number): Result {
  const s = g.graph.stations.get(id), st = g.state; if (!s || s.status !== 'open' || !s.playable) return g.no('gone'); const x = (st.last[id] ??= {}), cash = st.regions[s.region].cash;
  if (what === 'vans') { const now = x.vans ?? 0, to = Math.max(0, Math.min(L.vans.max, n)), cost = Math.max(0, to - now) * L.vans.start; if (cash < cost) return g.no('noCash'); if (cost) g.pay(s.region, 'buses', id, cost); if (to) x.vans = to; else delete x.vans; }
  else { const k = what === 'bike' ? L.bikes : L.hail; if (n && x[what]) return g.no('already'); if (n) { if (cash < k.cost) return g.no('noCash'); g.pay(s.region, 'projects', id, k.cost); x[what] = true; } else delete x[what]; }
  if (!Object.keys(x).length) delete st.last[id]; g.bump(); g.choice(); return { ok: true };
}
export function setTicket(g: Game, n: 0 | 1 | 2): Result { const st = g.state, cost = [0, 1, 2].filter((i) => i <= n && i > st.ticket).reduce((a, i) => a + TICKET.cost[i], 0); if (st.regions.peninsula.cash < cost) return g.no('noCash'); if (cost) g.pay('peninsula', 'changes', 'ticket', cost); st.ticket = n; g.bump(); g.choice(); return { ok: true }; }
export function setLive(g: Game, on: boolean): Result { const st = g.state; if (on && st.regions.peninsula.cash < LIVE.cost) return g.no('noCash'); if (on) g.pay('peninsula', 'changes', 'live', LIVE.cost); st.live = on; g.bump(); g.choice(); return { ok: true }; }

// ---- who can get there ----
/** Minutes from a home to the platform by the quickest way there is. */
export function minutesTo(g: Game, id: string, lon: number, lat: number, km: number): number {
  const x = g.state.last[id]; let m = km * 1.15 * L.walk;
  if (x?.bike) m = Math.min(m, L.bikes.park + km * 1.2 * L.bike); if (x?.hail) m = Math.min(m, L.hail.wait + km * 1.3 * L.ride); if (x?.vans) m = Math.min(m, L.vans.wait + km * L.vans.detour * L.ride);
  const s = g.graph.stations.get(id)!; for (const b of g.state.buses) if (b.station === id && b.status === 'running') b.stops.forEach((q) => { const w = haversineKm(lon, lat, q[0], q[1]); if (w < BUS.stopReachKm) m = Math.min(m, w * 1.15 * L.walk + BUS.timedWait + ((haversineKm(q[0], q[1], s.lon, s.lat) * BUS.detour) / speedOf({ mode: b.mode, narrow: b.narrow }, 0.3)) * 60 + 0 * modeOf(b).kmh); });
  return m;
}
/** Homes around a station by minutes to the platform: 0 within 15, 1 within 30, 2 within 45, 3 further. */
export function rings(g: Game, id: string): { at: [number, number]; people: number; ring: number }[] { const s = g.graph.stations.get(id)!, out: { at: [number, number]; people: number; ring: number }[] = []; for (const [lon, lat, p] of g.cells) { if (Math.abs(lon - s.lon) > 0.075 || Math.abs(lat - s.lat) > 0.075) continue; const km = haversineKm(lon, lat, s.lon, s.lat); if (km > D.catchMaxKm) continue; const m = minutesTo(g, id, lon, lat, km), r = L.shown.findIndex((x) => m <= x); out.push({ at: [lon, lat], people: p, ring: r < 0 ? 3 : r }); } return out; }
const scores = new Map<string, { near: number; all: number }>();
/** Of the people who live within 8 km of an open station, how many reach a useful train within 30 minutes. */
export function reachScore(g: Game, region: RegionId): { near: number; all: number } {
  const st = g.state, key = JSON.stringify([region, st.rev, g.cells.length, st.last, st.buses.map((b) => [b.station, b.status, b.stops]), g.services(region).map((s) => [s.status, s.stops, s.tripsPerDay])]), hit = scores.get(key); if (hit) return hit;
  const grid = new Map<string, string[]>(), size = 0.08, all = [...g.graph.stations.values()].filter((s) => s.region === region && s.playable && s.status === 'open'), good = new Set(all.filter((s) => g.trainsAt(s.id).trips >= L.useful).map((s) => s.id)); for (const s of all) { const k = `${Math.floor(s.lon / size)},${Math.floor(s.lat / size)}`; (grid.get(k) ?? grid.set(k, []).get(k)!).push(s.id); }
  let near = 0, sum = 0; for (const [lon, lat, p] of g.cells) { let here = false, ok = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const id of grid.get(`${Math.floor(lon / size) + a},${Math.floor(lat / size) + b}`) ?? []) { const s = g.graph.stations.get(id)!, km = haversineKm(lon, lat, s.lon, s.lat); if (km > D.catchMaxKm) continue; here = true; if (!ok && good.has(id) && minutesTo(g, id, lon, lat, km) <= 30) ok = true; } if (here) sum += p; if (ok) near += p; }
  if (scores.size > 8) scores.clear(); const r = { near, all: sum }; scores.set(key, r); return r;
}

// ---- timetable patterns ----
/** Trains every 60, 30 or 15 minutes, from six in the morning to ten at night, on the hour. */
export const patternOf = (every: 60 | 30 | 15) => ({ firstDep: 360, lastDep: 1320, tripsPerDay: 960 / every + 1 });
/** Whether the time between two meeting points fits the timetable: trains the opposite way meet every half interval, so the ride should be a little shorter than a multiple of that. */
export function hubFits(g: Game, service: string): { a: string; b: string; min: number; want: number; ok: boolean }[] {
  const s = g.service(service); if (!s || s.tripsPerDay < 2 || s.status !== 'running') return []; const hubs = s.stops.filter((x) => g.state.hubs[x] || x === s.stops[0] || x === s.stops[s.stops.length - 1]); if (!s.stops.some((x) => g.state.hubs[x])) return [];
  const half = (s.lastDep - s.firstDep) / (s.tripsPerDay - 1) / 2, t = g.forecast(s.region).timetable.trains.filter((x) => x.service === service && !x.up); if (!t.length || half < 5) return [];
  return hubs.slice(1).map((b, i) => { const a = hubs[i], min = t.reduce((x, r) => x + r.stops.find((q) => q.station === b)!.arr - r.stops.find((q) => q.station === a)!.dep, 0) / t.length, want = Math.max(1, Math.ceil((min + 2) / half - 0.02)) * half; return { a, b, min, want, ok: want - min <= 8 }; });
}
