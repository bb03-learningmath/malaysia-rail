/**
 * Ridership, from the full door-to-door trip.
 *
 * 1. People in each populated grid cell belong to the nearest served station, fading with distance.
 * 2. For every pair of served stations, find the rail trip that feels cheapest, adding up its legs:
 *    access, waiting, riding, changing and onward travel, each with time and money, all in felt minutes.
 * 3. Compare it with the road trip. A logit curve turns the difference into the share going by rail.
 * 4. Multiply by the total travel between the two places (a gravity model) and load it on the trains.
 */
import { ATTRACTION, DEMAND as D, STOCK, wayOf } from '../config/balance';
import { CARS } from '../config/works';
import { AFFORD, HUB } from '../config/m4';
import { TICKET } from '../config/m4b';
import { OPEN_ROAD, railShare, roadAverage, type RoadNet } from './roads';
import { haversineKm, MinHeap, type RailGraph } from './graph';
import type { Timetable, Train } from './timetable';
import type { FareTable, PopCells, ServiceSpec, TripLeg } from './types';

const fareMin = (rm: number) => (rm / D.valueOfTimePerHour) * 60;

/** Train type with the length this service uses. */
export function stockOf(s: Pick<ServiceSpec, 'stock' | 'cars'>) { const k = STOCK[s.stock], f = s.cars ? s.cars / k.cars : 1; return f === 1 ? k : { ...k, capacity: Math.round(k.capacity * f), seats: Math.round(k.seats * f), costPerTrainKm: k.costPerTrainKm * f ** CARS.costPower, cars: s.cars! }; }
/** Trips as travellers count them: a peak trip is worth a little more, because more people travel then. */
const trips = (s: ServiceSpec) => s.tripsPerDay + 1.2 * (s.peakExtra ?? 0);
/** What fare offers do: [share of the fare people feel, share the agency earns]. */
const fareCut = (s: ServiceSpec, f: FareTable): [number, number] => { const off = 1 - 0.35 * (f.offPeak ?? 0); return [off * (s.pass ? 0.8 : 1), off * (s.pass ? 0.88 : 1)]; };
/** Average minutes until the next train, and how long that feels, for this many trips a day each way. */
export function wait(tripsPerDay: number): { minutes: number; felt: number } {
  if (tripsPerDay <= 0) return { minutes: Infinity, felt: Infinity };
  const half = D.operatingMinutes / tripsPerDay / 2;
  return { minutes: half, felt: Math.min(half, D.waitShortCap) * D.waitWeightShort + Math.max(0, half - D.waitShortCap) * D.waitWeightLong };
}
/** Getting to the station and away from it on foot. Buses act through the number of people who can reach the station: see buses.ts. */
export const accessLeg = (to: string): TripLeg => ({ kind: 'access', mode: 'walk', minutes: D.accessMin, fare: 0, felt: D.accessMin, to });
export const onwardLeg = (from: string): TripLeg => ({ kind: 'onward', mode: 'walk', minutes: D.egressMin, fare: 0, felt: D.egressMin, from });

/** Weighted population of each served station. */
export function catchments(g: RailGraph, cells: PopCells, served: Iterable<string>): Map<string, number> {
  const grid = new Map<string, string[]>(), size = 0.08, out = new Map<string, number>();
  const key = (x: number, y: number) => `${x},${y}`, cell = (v: number) => Math.floor(v / size);
  for (const id of served) {
    const s = g.stations.get(id)!, k = key(cell(s.lon), cell(s.lat));
    (grid.get(k) ?? grid.set(k, []).get(k)!).push(id);
    out.set(id, 0);
  }
  for (const [lon, lat, pop] of cells) {
    let best = '', bd = D.catchMaxKm;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++)
      for (const id of grid.get(key(cell(lon) + dx, cell(lat) + dy)) ?? []) {
        const s = g.stations.get(id)!, d = haversineKm(lon, lat, s.lon, s.lat);
        if (d < bd) { bd = d; best = id; }
      }
    if (best) out.set(best, out.get(best)! + pop * Math.exp(-bd / D.catchDecayKm));
  }
  for (const [id, p] of out) out.set(id, p * (ATTRACTION[g.stations.get(id)!.name] ?? 1));
  return out;
}

export interface DemandInput { services: ServiceSpec[]; fares: FareTable[]; timetable: Timetable; onTime: Record<string, number>; /** Minutes saved on foot or while waiting, by station. */ saved?: Record<string, number>; /** Minutes on foot between trains, where it differs from the usual time. */ change?: Record<string, number>; road?: RoadNet; /** Stations where trains wait for each other. */ hubs?: Set<string>; /** One ticket for all trains: only the first one costs a base fare. */ ticket?: 0 | 1 | 2 }
export interface ServiceDemand { riders: number; revenue: number; peakLoad: number }
export interface DemandResult { services: Record<string, ServiceDemand>; boardings: Record<string, number>; /** People a day who change trains, by station. */ changes: Record<string, number>; total: number; /** Door-to-door trips, however many trains each one uses. */ trips: number; /** Trips by people without a vehicle, and trips they would make if the fare were lower. */ none: number; priced: number }

/** One service in one direction. */
interface Pattern { s: ServiceSpec; stops: string[]; ride: number[]; km: number[]; fare: FareTable; /** share of the fare felt, and earned */ feels: number; earns: number; /** felt cost of boarding, without the wait */ board: number; express: boolean }

/** Minutes between stops come from the timetable itself, so time spent waiting for other trains counts. */
function patterns(g: RailGraph, inp: DemandInput): Pattern[] {
  const out: Pattern[] = [], byKey = new Map<string, Train[]>(), fares = new Map(inp.fares.map((f) => [f.id, f]));
  for (const t of inp.timetable.trains) { const k = t.service + (t.up ? 'u' : 'd'); (byKey.get(k) ?? byKey.set(k, []).get(k)!).push(t); }
  for (const s of inp.services) {
    if (s.status !== 'running' || STOCK[s.stock].freight) continue;
    const fare = fares.get(s.fare)!, fast = s.category === 'express' || s.category === 'night';
    for (const up of [false, true]) {
      const trains = byKey.get(s.id + (up ? 'u' : 'd'));
      if (!trains?.length) continue;
      const stops = up ? [...s.stops].reverse() : s.stops, ride: number[] = [], km: number[] = [];
      for (let i = 1; i < stops.length; i++) {
        // Waiting to leave the first station is not time on board: the published departure is simply later.
        let sum = 0; for (const t of trains) sum += t.stops[i].arr - (i === 1 ? t.stops[0].dep : t.stops[i - 1].arr);
        ride.push(sum / trains.length);
        km.push(g.route(g.stations.get(stops[i - 1])!.node, g.stations.get(stops[i])!.node, wayOf(s.stock))!.km);
      }
      const [feels, earns] = fareCut(s, fare);
      out.push({ s, stops, ride, km, fare, feels, earns, board: fareMin(fare.base * feels) + (1 - (inp.onTime[s.id] ?? 0.95)) * D.latePenaltyMin, express: fast });
    }
  }
  return out;
}

export function computeDemand(g: RailGraph, catch_: Map<string, number>, inp: DemandInput): DemandResult {
  const pats = patterns(g, inp), crowd: Record<string, number> = {};
  let res = assign(g, catch_, pats, crowd, inp);
  // People avoid crowded trains, which makes them less crowded. Two passes show how strongly each service reacts, and the third uses the balance between the two.
  // Express seats are reserved, so those trains sell out instead of getting crowded.
  const first: Record<string, { load: number; seats: number }> = {}, most = 3 * D.crowdPenaltyMin;
  for (const s of inp.services) { const r = res.services[s.id], seats = stockOf(s).seats; if (r && s.category !== 'express' && r.peakLoad > seats) { first[s.id] = { load: r.peakLoad, seats }; crowd[s.id] = Math.min(most, (r.peakLoad / seats - 1) * D.crowdPenaltyMin); } }
  if (Object.keys(crowd).length) {
    res = assign(g, catch_, pats, crowd, inp);
    for (const [id, { load, seats }] of Object.entries(first)) { const slope = Math.min(0, (res.services[id].peakLoad - load) / crowd[id]); crowd[id] = Math.min(most, Math.max(0, ((load / seats - 1) * D.crowdPenaltyMin) / (1 - (slope * D.crowdPenaltyMin) / seats))); }
    res = assign(g, catch_, pats, crowd, inp);
  }
  // A train cannot carry more than its capacity.
  for (const s of inp.services) {
    const r = res.services[s.id]; if (!r) continue;
    const cap = stockOf(s).capacity;
    if (r.peakLoad > cap) { const f = cap / r.peakLoad; r.riders *= f; r.revenue *= f; r.peakLoad = cap; }
  }
  res.total = Object.values(res.services).reduce((x, r) => x + r.riders, 0);
  return res;
}

/** Part of a trip on one train. `alts` are the services a traveller would take, whichever comes first, with their share. */
interface Ride { from: number; to: number; k: number; i: number; j: number; trips: number; alts: { k: number; i: number; j: number; share: number }[] }

/** The network as travellers see it: platforms, plus one node per service, direction and stop. */
class TravelNet {
  readonly plat: Map<string, number>; readonly start: number[] = []; readonly n: number;
  readonly patOf: Int32Array; readonly idxOf: Int32Array;
  /** Extra felt minutes for changing at each station. */
  readonly extra: number[];
  private hub: boolean[]; private late: number[]; private one: boolean;
  private boardAt: { k: number; i: number; trips: number }[][];
  /** Cumulative felt riding cost along each pattern. */
  private ridden: Float64Array[];
  private pairs = new Map<number, Omit<Ride, 'from' | 'to' | 'k' | 'i' | 'j'>>();
  constructor(readonly ids: string[], readonly pats: Pattern[], private crowd: Record<string, number>, change: Record<string, number> = {}, inp?: Pick<DemandInput, 'hubs' | 'onTime' | 'ticket'>) {
    this.one = !!inp?.ticket;
    this.hub = ids.map((id) => !!inp?.hubs?.has(id)); this.late = pats.map((p) => (1 - (inp?.onTime[p.s.id] ?? 0.95)) * HUB.lateMin * (inp?.ticket === 2 ? TICKET.late : 1));
    this.extra = ids.map((id) => (change[id] ?? D.changeMin) - D.changeMin);
    this.plat = new Map(ids.map((id, i) => [id, i]));
    let n = ids.length;
    for (const p of pats) { this.start.push(n); n += p.stops.length; }
    this.n = n; this.patOf = new Int32Array(n).fill(-1); this.idxOf = new Int32Array(n); this.boardAt = ids.map(() => []);
    // Services of one category heading for the same next stop share the waiting: people take the first one.
    // Different categories do not, because their fares and speeds differ too much to be interchangeable.
    const freq = new Map<string, number>(), key = (p: Pattern, i: number) => `${p.stops[i]}>${p.stops[i + 1]}|${p.s.category}`;
    for (const p of pats) for (let i = 0; i < p.stops.length - 1; i++) freq.set(key(p, i), (freq.get(key(p, i)) ?? 0) + trips(p.s));
    pats.forEach((p, k) => p.stops.forEach((st, i) => {
      this.patOf[this.start[k] + i] = k; this.idxOf[this.start[k] + i] = i;
      if (i < p.stops.length - 1) this.boardAt[this.plat.get(st)!].push({ k, i, trips: freq.get(key(p, i))! });
    }));
    this.ridden = pats.map((p) => { const c = new Float64Array(p.stops.length); for (let i = 1; i < c.length; i++) c[i] = c[i - 1] + p.ride[i - 1] * (p.express ? D.expressMinute : 1) + fareMin(p.km[i - 1] * p.fare.perKm * p.feels); return c; });
  }
  private get(k: number) { return this.pats[k].board + (this.crowd[this.pats[k].s.id] ?? 0); }
  /** The base fare that a second train does not cost with one ticket. */
  private off(k: number) { return this.one ? fareMin(this.pats[k].fare.base * this.pats[k].feels) : 0; }
  /** Cheapest felt cost from one station to everywhere. */
  search(o: number) {
    const { n, ids, pats, start, patOf, idxOf } = this;
    const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n);
    const heap = new MinHeap<number>(); dist[o] = 0; heap.push(0, o);
    while (heap.size) {
      const u = heap.pop()!; if (done[u]) continue; done[u] = 1;
      const relax = (v: number, c: number) => { const d = dist[u] + c; if (d < dist[v]) { dist[v] = d; prev[v] = u; heap.push(d, v); } };
      if (u < ids.length) for (const b of this.boardAt[u]) relax(start[b.k] + b.i, this.get(b.k) - (u === o ? 0 : this.off(b.k)) + (u === o ? wait(b.trips).felt : this.waitAt(u, b.k, b.trips)) + (u === o ? 0 : D.transferPenaltyMin + this.extra[u]));
      else {
        const k = patOf[u], i = idxOf[u];
        if (i < pats[k].stops.length - 1) relax(u + 1, this.ridden[k][i + 1] - this.ridden[k][i]);
        if (prev[u] >= ids.length) relax(this.plat.get(pats[k].stops[i])!, 0);
      }
    }
    return { dist, prev };
  }
  /** The rides that make up the cheapest trip, with every service that would do for each one. */
  rides(o: number, d: number, prev: Int32Array): Ride[] {
    const out: Ride[] = [];
    for (let to = d; to !== o;) {
      let v = prev[to]; const k = this.patOf[v], j = this.idxOf[v];
      while (prev[v] >= this.ids.length) v = prev[v];
      const i = this.idxOf[v], from = prev[v];
      out.push({ from, to, k, i, j, ...this.choices(from, to, k, i, j) }); to = from;
    }
    return out.reverse();
  }
  private choices(from: number, to: number, k: number, i: number, j: number) {
    const key = from * this.ids.length + to, hit = this.pairs.get(key); if (hit) return hit;
    const best = this.get(k) + this.ridden[k][j] - this.ridden[k][i], alts: Ride['alts'] = []; let all = 0;
    for (const b of this.boardAt[from]) {
      const p = this.pats[b.k], x = p.stops.indexOf(this.ids[to], b.i + 1); if (x < 0) continue;
      if (this.get(b.k) + this.ridden[b.k][x] - this.ridden[b.k][b.i] > best * 1.2 + 6) continue;
      alts.push({ k: b.k, i: b.i, j: x, share: trips(p.s) }); all += trips(p.s);
    }
    for (const a of alts) a.share /= all;
    const r = { trips: all, alts }; this.pairs.set(key, r); return r;
  }
  /** Waiting to change. Where trains meet by plan the wait is short, unless the first one is late. */
  waitAt(node: number, k: number, trips: number) { const w = wait(trips).felt; return this.hub[node] ? Math.min(w, HUB.wait * D.waitWeightShort + this.late[k]) : w; }
  fareOf(r: Ride, later = false) { return r.alts.reduce((x, a) => { const p = this.pats[a.k]; let km = 0; for (let i = a.i; i < a.j; i++) km += p.km[i]; return x + a.share * ((later && this.one ? 0 : p.fare.base) + km * p.fare.perKm) * p.feels; }, 0); }
  /** Felt cost of one ride: wait, board and travel, averaged over the services that would do. */
  cost(r: Ride, change = false) { return (change ? this.waitAt(r.from, r.k, r.trips) : wait(r.trips).felt) + r.alts.reduce((x, a) => x + a.share * (this.get(a.k) - (change ? this.off(a.k) : 0) + this.ridden[a.k][a.j] - this.ridden[a.k][a.i]), 0); }
}

function assign(g: RailGraph, catch_: Map<string, number>, pats: Pattern[], crowd: Record<string, number>, inp: DemandInput): DemandResult {
  const { saved = {}, change = {}, road = OPEN_ROAD } = inp;
  const services: Record<string, ServiceDemand> = {}, boardings: Record<string, number> = {}, changes: Record<string, number> = {}; let count = 0, poor = 0, out = 0;
  const ids = [...catch_.keys()].sort(), net = new TravelNet(ids, pats, crowd, change, inp), load = pats.map((p) => new Float64Array(p.stops.length));
  for (const p of pats) services[p.s.id] ??= { riders: 0, revenue: 0, peakLoad: 0 };
  const region = pats[0]?.s.region, tune = D.region[region] ?? D.region.peninsula, ends = accessLeg('').felt + onwardLeg('').felt;
  for (let o = 0; o < ids.length; o++) {
    const pa = catch_.get(ids[o])!; if (pa <= 0) continue;
    const so = g.stations.get(ids[o])!, { dist, prev } = net.search(o);
    for (let d = 0; d < ids.length; d++) {
      const pb = catch_.get(ids[d])!; if (d === o || !isFinite(dist[d]) || pb <= 0) continue;
      const sd = g.stations.get(ids[d])!, km = haversineKm(so.lon, so.lat, sd.lon, sd.lat);
      const rides = net.rides(o, d, prev);
      let felt = ends - (saved[ids[o]] ?? 0) - (saved[ids[d]] ?? 0) + (rides.length - 1) * D.transferPenaltyMin; let fare = 0; rides.forEach((r, i) => { felt += net.cost(r, i > 0) + (i ? net.extra[r.from] : 0); fare += net.fareOf(r, i > 0); });
      const { share, none, priced } = railShare(felt, fare, km, road.at(ids[o]), road.at(ids[d]), road, tune.railBias); if (share < D.minShare) continue;
      const flow = (D.gravityK * tune.travel * Math.pow(pa * pb, D.gravityA) * share) / Math.pow(km + D.kmOffset, D.gravityB);
      count += flow; poor += (flow * none) / share; out += (flow * priced) / share; const pays = road.concession ? 1 - (none / share) * (1 - AFFORD.concession) : 1;
      for (const r of rides) {
        if (r !== rides[0]) changes[ids[r.from]] = (changes[ids[r.from]] ?? 0) + flow;
        boardings[ids[r.from]] = (boardings[ids[r.from]] ?? 0) + flow;
        for (const a of r.alts) {
          const p = pats[a.k], sv = services[p.s.id], f = flow * a.share; let dist = 0;
          for (let i = a.i; i < a.j; i++) { load[a.k][i + 1] += f; dist += p.km[i]; }
          sv.riders += f; sv.revenue += f * ((inp.ticket && r !== rides[0] ? 0 : p.fare.base) + dist * p.fare.perKm) * p.earns * pays;
        }
      }
    }
  }
  pats.forEach((p, k) => {
    const peak = (Math.max(...load[k]) / (p.s.tripsPerDay + 2 * (p.s.peakExtra ?? 0))) * (p.express ? D.peakShare.express : p.s.tripsPerDay > 6 ? D.peakShare.frequent : D.peakShare.sparse);
    services[p.s.id].peakLoad = Math.max(services[p.s.id].peakLoad, peak);
  });
  return { services, boardings, changes, total: 0, trips: count, none: poor, priced: out };
}

export interface Trip { legs: TripLeg[]; felt: number; share: number; roadFelt: number }
/** One trip, door to door, leg by leg. Null when no train goes there. The felt minutes are exactly what the ridership model uses. */
export function planTrip(g: RailGraph, catch_: Map<string, number>, inp: DemandInput, from: string, to: string): Trip | null {
  const ids = [...catch_.keys()].sort(), pats = patterns(g, inp), net = new TravelNet(ids, pats, {}, inp.change, inp), o = net.plat.get(from), d = net.plat.get(to);
  if (o === undefined || d === undefined || o === d) return null;
  const { dist, prev } = net.search(o); if (!isFinite(dist[d])) return null;
  const cut = (l: TripLeg, id: string): TripLeg => { const x = inp.saved?.[id] ?? 0; return x ? { ...l, minutes: l.minutes - x, felt: l.felt - x } : l; }, legs: TripLeg[] = [cut(accessLeg(from), from)];
  net.rides(o, d, prev).forEach((r, x) => {
    if (x) legs.push({ kind: 'change', mode: 'walk', minutes: D.changeMin + net.extra[r.from], fare: 0, felt: D.transferPenaltyMin + net.extra[r.from], from: ids[r.from] });
    const w = { ...wait(r.trips) }, full = w.felt; if (x) { w.felt = net.waitAt(r.from, r.k, r.trips); if (w.felt < full) w.minutes = Math.min(w.minutes, HUB.wait); } legs.push({ kind: 'wait', mode: 'train', minutes: w.minutes, fare: 0, felt: w.felt, from: ids[r.from] });
    let minutes = 0, fare = 0;
    for (const a of r.alts) { const p = pats[a.k]; fare += x && inp.ticket ? 0 : a.share * p.fare.base * p.earns; for (let i = a.i; i < a.j; i++) { minutes += a.share * p.ride[i]; fare += a.share * p.km[i] * p.fare.perKm * p.earns; } }
    legs.push({ kind: 'ride', mode: 'train', minutes, fare, felt: net.cost(r, x > 0) - w.felt, from: ids[r.from], to: ids[r.to], service: pats[r.k].s.id });
  });
  legs.push(cut(onwardLeg(to), to));
  const a = g.stations.get(from)!, b = g.stations.get(to)!, km = haversineKm(a.lon, a.lat, b.lon, b.lat), felt = legs.reduce((x, l) => x + l.felt, 0);
  const road = inp.road ?? OPEN_ROAD, paid = net.rides(o, d, prev).reduce((x, r, i) => x + net.fareOf(r, i > 0), 0);
  return { legs, felt, share: railShare(felt, paid, km, road.at(from), road.at(to), road, D.region[a.region].railBias).share, roadFelt: roadAverage(km, road.at(from), road.at(to), road.fuel) };
}
