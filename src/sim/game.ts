/** Game state, player actions and the daily calendar. No browser code in this folder. */
import { CALENDAR, CONDITION, COSTS, DELAY, DEMAND, FARE_LIMITS, FREIGHT, LOAN, MAINTENANCE, REGION_BUDGET, RESCUE, STOCK, TIMETABLE } from '../config/balance';
import { ageAssets, firstCondition, firstEdgeConditions, makeDepots, makeTrain, nearestDepot } from './assets';
import { calendarMonth, dayOfMonth, isMonthEnd, monthIndex, weekday } from './calendar';
import { catchments, computeDemand, planTrip, type DemandResult } from './demand';
import { RailGraph } from './graph';
import { averageDay, runDay, type DayRun } from './operations';
import { rand, signed } from './rng';
import { buildTimetable, setsNeeded, type Timetable, type TrackCondition } from './timetable';
import type { Alert, AlertLevel, Category, DayResult, FareTable, GameState, MonthReport, Msg, Network, PopCells, RegionId, RegionState, ServiceSpec, ServiceStats, StockId } from './types';

export const REGIONS: RegionId[] = ['peninsula', 'sabah', 'sarawak'];
/** Average days in a month, used to spread monthly costs. */
export const DAYS = 30.4;
export type Result = { ok: true; id?: string } | { ok: false; why: Msg };
const OK: Result = { ok: true };
const no = (key: string, args?: Msg['args']): Result => ({ ok: false, why: { key: 'why.' + key, args } });
const LEVELS: AlertLevel[] = ['info', 'warning', 'critical'];

export interface Forecast { timetable: Timetable; demand: DemandResult; onTime: Record<string, number>; delay: Record<string, number>; shape: Record<string, Shape> }
/** Fixed facts about a service on the current timetable. */
export interface Shape { km: number; tripMin: number; heldMin: number; sets: number; trains: number }
export interface OpeningData { services: ServiceSpec[]; fares: FareTable[] }

export function newGame(seed: number, net: Network, open: OpeningData): GameState {
  const region = (r: RegionId): RegionState => ({ cash: REGION_BUDGET[r].cash, loan: 0, upkeep: 'normal', rescues: 0, entries: [], days: [], reports: [], last: null, riders: {}, boardings: {} });
  const g = new RailGraph(net);
  const st: GameState = {
    version: 2, seed, day: 0, minute: CALENDAR.dayStart,
    regions: { peninsula: region('peninsula'), sabah: region('sabah'), sarawak: region('sarawak') },
    services: structuredClone(open.services), fares: structuredClone(open.fares), trains: [], depots: makeDepots(g),
    edgeCondition: firstEdgeConditions(seed, g), stationCondition: Object.fromEntries(net.stations.filter((s) => s.playable && s.status === 'open').map((s) => [s.id, firstCondition(seed, s.id)])),
    changes: [], alerts: [], pauseAt: 'warning', nextId: 1,
    projects: [], quests: {}, relations: { federal: 50, state: {} }, player: { xp: 0, skills: [] },
  };
  // Opening fleet: enough of each type for every service, paused ones included.
  const tt = buildTimetable(g, st.services.map((s) => ({ ...s, status: 'running' as const })), trackCondition(st));
  for (const s of st.services) {
    const trips = tt.trains.filter((t) => t.service === s.id); if (!trips.length) continue;
    const n = setsNeeded(trips.reduce((x, t) => x + t.end - t.start, 0) / trips.length, s), depot = nearestDepot(g, st.depots, s);
    for (let i = 0; i < n; i++) st.trains.push(makeTrain(st, st.nextId++, s.stock, s.region, depot, s.status === 'running' ? s.id : null, 'owned'));
  }
  return st;
}
const trackCondition = (st: GameState): TrackCondition => (id) => st.edgeCondition[id]?.track.now ?? CONDITION.slowBelow;

/** Joins the fixed map data to the changing game state. */
export class Game {
  readonly graph: RailGraph;
  private memo = new Map<string, Forecast>();
  private catchMemo = new Map<string, Map<string, number>>();
  private today = new Map<string, DayRun>();
  constructor(readonly net: Network, readonly cells: PopCells, public state: GameState) {
    this.graph = new RailGraph(net);
    for (const r of REGIONS) this.staff(r);
  }

  services(r: RegionId) { return this.state.services.filter((s) => s.region === r); }
  service(id: string) { return this.state.services.find((s) => s.id === id); }
  fare(s: ServiceSpec): FareTable | undefined { return this.state.fares.find((f) => f.id === s.fare); }
  trainsOf(id: string) { return this.state.trains.filter((t) => t.service === id); }

  // ---- forecast ----

  /** What today's timetable would settle at, before daily variation. Refreshed on any change and at the start of each month. */
  forecast(r: RegionId): Forecast {
    const st = this.state, services = this.services(r);
    const key = JSON.stringify([r, monthIndex(st.day), services, services.map((s) => this.fare(s))]);
    const hit = this.memo.get(key); if (hit) return hit;
    const cond = trackCondition(st), timetable = buildTimetable(this.graph, services, cond);
    const { onTime, delay } = averageDay(timetable, this.monsoon(r), cond);
    const served = this.served(r, timetable), ck = served.join();
    if (!this.catchMemo.has(ck)) this.catchMemo.set(ck, catchments(this.graph, this.cells, served));
    const demand = computeDemand(this.graph, this.catchMemo.get(ck)!, { services, fares: st.fares, timetable, onTime });
    const shape: Record<string, Shape> = {};
    for (const s of services) {
      const t = timetable.trains.filter((x) => x.service === s.id); if (!t.length) continue;
      const avg = (f: (x: (typeof t)[0]) => number) => t.reduce((a, x) => a + f(x), 0) / t.length, tripMin = avg((x) => x.end - x.start);
      shape[s.id] = { km: t.reduce((a, x) => a + x.legs.reduce((b, l) => b + l.step.edge.km, 0), 0), tripMin, heldMin: avg((x) => x.held), sets: setsNeeded(tripMin, s), trains: t.length };
    }
    const f = { timetable, demand, onTime, delay, shape };
    if (this.memo.size > 12) this.memo.delete(this.memo.keys().next().value!);
    this.memo.set(key, f);
    return f;
  }
  private monsoon(r: RegionId) { return DELAY.monsoon[r][calendarMonth(this.state.day)]; }
  private served(r: RegionId, tt: Timetable) {
    return [...new Set(this.services(r).filter((s) => s.status === 'running' && s.tripsPerDay > 0 && !STOCK[s.stock].freight && !tt.failed.includes(s.id)).flatMap((s) => s.stops))].sort();
  }
  /** One door-to-door trip on today's timetable. */
  trip(from: string, to: string) {
    const r = this.graph.stations.get(from)!.region, f = this.forecast(r), served = this.served(r, f.timetable), c = this.catchMemo.get(served.join())!;
    return planTrip(this.graph, c, { services: this.services(r), fares: this.state.fares, timetable: f.timetable, onTime: f.onTime }, from, to);
  }

  /** Every train of today, one by one. */
  dayRun(r: RegionId): DayRun {
    const key = `${r}|${this.state.day}`, f = this.forecast(r), hit = this.today.get(key);
    if (hit && hit.runs.length === f.timetable.trains.length && hit.runs[0]?.train === f.timetable.trains[0]) return hit;
    const run = runDay(f.timetable, this.state.seed, this.state.day, this.monsoon(r), trackCondition(this.state));
    this.today.clear(); this.today.set(key, run);
    return run;
  }

  // ---- calendar ----

  /**
   * Closes the current day and moves to the next.
   * `detailed` simulates each train (Dispatcher speed). Otherwise daily averages are used. Costs are identical either way;
   * punctuality and riders differ only by the luck of the day.
   */
  endDay(detailed = false): Alert[] {
    const before = this.state.alerts.length, st = this.state, kmToday: Record<string, number> = {};
    for (const r of REGIONS) this.runRegion(r, detailed, kmToday);
    ageAssets(st, kmToday, (kind, id, part, value, region) => {
      if (kind === 'edge') this.alert('warning', region, { key: 'alert.poorTrack', args: { part: '@part.' + part, value } }, { kind: 'edge', id });
      else this.alert('info', region, { key: 'alert.poorTrain', args: { id, value } });
    }, (id) => this.graph.edges.get(id)!.region);
    if (isMonthEnd(st.day)) for (const r of REGIONS) this.closeMonth(r);
    st.day++; st.minute = CALENDAR.dayStart; this.today.clear();
    const fresh = st.alerts.slice(before);
    if (st.alerts.length > 200) st.alerts.splice(0, st.alerts.length - 200);
    return fresh;
  }
  /** True when the player asked to be stopped for this. */
  stops(alerts: Alert[]) { return alerts.some((a) => LEVELS.indexOf(a.level) >= LEVELS.indexOf(this.state.pauseAt)); }
  /** Runs until something worth a look happens, or the month closes. */
  skipToEvent(max = 62): Alert[] {
    for (let i = 0; i < max; i++) { const a = this.endDay(); if (this.stops(a) || a.some((x) => x.target?.kind === 'report')) return a; }
    return [];
  }

  private runRegion(r: RegionId, detailed: boolean, kmToday: Record<string, number>) {
    const st = this.state, rs = st.regions[r], services = this.services(r), day = st.day, wd = weekday(day), season = DEMAND.season[calendarMonth(day)];
    const f = this.forecast(r), run = detailed ? this.dayRun(r) : null;
    const add = (cat: Category, ref: string, amount: number) => { if (amount) { rs.entries.push({ day, cat, ref, amount }); rs.cash += amount; } };
    const spent = { v: 0 }, cost = (cat: Category, ref: string, amount: number) => { spent.v += amount; add(cat, ref, -amount); };
    if (dayOfMonth(day) === 1) add('grant', r, REGION_BUDGET[r].grantPerMonth * (1 - RESCUE.grantCut * Math.min(RESCUE.maxCuts, rs.rescues)));
    const out: DayResult = { day, riders: 0, onTime: 0, services: {} };
    let okKm = 0, allKm = 0, settled = 0, target = 0;
    for (const s of services) {
      const sh = f.shape[s.id], k = STOCK[s.stock], d = f.demand.services[s.id];
      const fleet = this.trainsOf(s.id);
      if (!sh || !(s.days & (1 << wd))) { if (!sh) this.fade(rs, s.id); continue; }
      const onTime = run ? run.onTime[s.id] : Math.min(1, Math.max(0, f.onTime[s.id] + signed(st.seed, 'ontime', day, s.id) * 0.04));
      const delayMin = run ? run.delay[s.id] : Math.max(0, f.delay[s.id] * (1 + signed(st.seed, 'late', day, s.id) * 0.25));
      const wobble = 1 + signed(st.seed, 'riders', day, s.id) * DEMAND.noise;
      let riders = 0, fares = 0;
      const running = sh.km * k.costPerTrainKm;
      if (k.freight) { fares = sh.km * FREIGHT.revenuePerTrainKm * FREIGHT.weekday[wd] * wobble; add('freight', s.id, fares); }
      else if (d) {
        // Opening services start at their settled level. After a change riders respond over months.
        const from = rs.riders[s.id] ?? (day === 0 ? d.riders : 0);
        const level = from + (d.riders - from) * (1 - Math.pow(1 - DEMAND.adjustPerMonth, 1 / 30));
        rs.riders[s.id] = level; settled += level; target += d.riders;
        const week = (s.category === 'express' || s.category === 'night' || s.category === 'eastcoast' ? DEMAND.weekdayLong : DEMAND.weekdayCommuter)[wd];
        const want = level * week * season * wobble;
        riders = run ? this.perTrain(s, want, run).reduce((a, b) => a + b, 0) : want;
        riders = Math.min(riders, k.capacity * sh.trains * 2);
        fares = d.riders > 0 ? riders * (d.revenue / d.riders) : 0;
        add('fares', s.id, fares);
      }
      cost('trains', s.id, running);
      for (const t of fleet) kmToday[t.id] = sh.km / fleet.length;
      out.riders += riders; okKm += onTime * sh.km; allKm += sh.km;
      out.services[s.id] = { riders, fares, cost: running, trains: sh.trains, onTime, delayMin, km: sh.km };
    }
    for (const t of st.trains) if (t.region === r && t.status !== 'retired') {
      const c = (t.tenure === 'leased' ? STOCK[t.type].leasePerMonth : STOCK[t.type].keepPerMonth) / DAYS;
      cost('leases', t.id, c); if (t.service && out.services[t.service]) out.services[t.service].cost += c;
    }
    let stations = 0;
    for (const id of this.served(r, f.timetable)) { const s = this.graph.stations.get(id)!; stations += s.kind === 'halt' || s.pop3 < COSTS.smallStationPeople ? COSTS.haltPerMonth : COSTS.stationPerMonth; }
    cost('stations', r, stations / DAYS);
    cost('track', r, (this.trackCost(r) * MAINTENANCE[rs.upkeep].cost) / DAYS);
    add('overhead', r, -spent.v * COSTS.overheadShare);
    // Overdrawn accounts pay interest too, at the same rate.
    add('interest', r, (-(rs.loan + Math.max(0, -rs.cash)) * LOAN.annualRate) / 365);
    out.onTime = allKm ? okKm / allKm : 0;
    rs.days.push(out); rs.last = out;
    const scale = target ? (settled / target) : 0;
    rs.boardings = Object.fromEntries(Object.entries(f.demand.boardings).map(([id, v]) => [id, v * scale]));
    this.watchMoney(r);
  }
  /** Splits a day's riders over its trains: more at the peaks, whole people only. */
  perTrain(s: ServiceSpec, riders: number, run: DayRun): number[] {
    const runs = run.runs.filter((x) => x.train.service === s.id), peak = (m: number) => 1 + 1.4 * Math.exp(-(((m - 450) / 70) ** 2)) + 1.3 * Math.exp(-(((m - 1080) / 85) ** 2));
    const w = runs.map((x) => peak(x.train.start)), sum = w.reduce((a, b) => a + b, 0);
    return runs.map((x, i) => Math.floor((riders * w[i]) / sum + rand(this.state.seed, 'boarding', this.state.day, x.train.id)));
  }
  private fade(rs: RegionState, id: string) {
    // People keep the habit for a while: a paused service that comes back soon finds part of its riders still there.
    if (rs.riders[id]) { rs.riders[id] *= Math.pow(1 - DEMAND.adjustPerMonth, 1 / 30); if (rs.riders[id] < 0.05) delete rs.riders[id]; }
  }
  private watchMoney(r: RegionId) {
    const rs = this.state.regions[r], limit = REGION_BUDGET[r].creditLimit, seen = this.state.alerts.some((a) => a.region === r && a.msg.key === 'alert.overdrawn' && monthIndex(a.day) === monthIndex(this.state.day));
    if (rs.cash < 0 && rs.loan >= limit && rs.cash < -limit * RESCUE.overdraftShare) {
      const give = limit * RESCUE.cashAfter - rs.cash;
      rs.entries.push({ day: this.state.day, cat: 'rescue', ref: r, amount: give }); rs.cash += give; rs.rescues++;
      this.alert('critical', r, { key: 'alert.rescue', args: { cut: Math.round(RESCUE.grantCut * 100) } }, { kind: 'money', id: r });
    } else if (rs.cash < 0 && !seen) this.alert('critical', r, { key: rs.loan < limit ? 'alert.overdrawn' : 'alert.overdrawnNoCredit' }, { kind: 'money', id: r });
  }
  private closeMonth(r: RegionId) {
    const rs = this.state.regions[r], totals: MonthReport['totals'] = {}, by: Record<string, ServiceStats> = {}, n = rs.days.length;
    for (const e of rs.entries) totals[e.cat] = (totals[e.cat] ?? 0) + e.amount;
    for (const d of rs.days) for (const [id, s] of Object.entries(d.services)) {
      const b = (by[id] ??= { riders: 0, fares: 0, cost: 0, trains: 0, onTime: 0, delayMin: 0, km: 0 });
      b.fares += s.fares; b.cost += s.cost; b.trains += s.trains; b.km += s.km; b.riders += s.riders / n; b.onTime += s.onTime * s.trains; b.delayMin += s.delayMin * s.trains;
    }
    for (const b of Object.values(by)) if (b.trains) { b.onTime /= b.trains; b.delayMin /= b.trains; }
    const km = Object.values(by).reduce((x, b) => x + b.km, 0);
    rs.reports.push({ month: monthIndex(this.state.day), days: n, totals, byService: by, cashEnd: rs.cash, ridersPerDay: rs.days.reduce((x, d) => x + d.riders, 0) / Math.max(1, n), onTime: km ? Object.values(by).reduce((x, b) => x + b.onTime * b.km, 0) / km : 0 });
    if (rs.reports.length > 240) rs.reports.shift();
    rs.entries = []; rs.days = [];
    this.alert('info', r, { key: 'alert.month', args: { month: monthIndex(this.state.day) } }, { kind: 'report', id: r });
  }
  private alert(level: AlertLevel, region: RegionId, msg: Msg, target?: Alert['target']) { this.state.alerts.push({ day: this.state.day, level, region, msg, target }); }

  /** Track upkeep a month at the normal level. */
  trackCost(r: RegionId): number {
    let c = 0;
    for (const e of this.net.edges)
      if (e.region === r && e.playable && e.status === 'open' && e.use !== 'none') c += e.km * e.tracks * (COSTS.trackPerKmMonth + (e.electrified ? COSTS.wirePerKmMonth : 0));
    return c;
  }
  /** Average true condition of a region's track, weighted by length, from what inspections have found. */
  knownTrack(r: RegionId): { average: number | null; unknownShare: number } {
    let sum = 0, km = 0, unknown = 0;
    for (const [id, c] of Object.entries(this.state.edgeCondition)) { const e = this.graph.edges.get(id)!; if (e.region !== r) continue; if (c.track.known === null) unknown += e.km; else { sum += c.track.known * e.km; km += e.km; } }
    return { average: km ? sum / km : null, unknownShare: km + unknown ? unknown / (km + unknown) : 0 };
  }

  // ---- player actions ----

  /** Gives every running service the trains it needs: spares first, then leased ones. Surplus trains go back. */
  private staff(r: RegionId) {
    const st = this.state, f = this.forecast(r);
    for (const s of this.services(r)) {
      const mine = this.trainsOf(s.id).sort((a, b) => +(a.tenure === 'owned') - +(b.tenure === 'owned')), need = f.shape[s.id]?.sets ?? 0;
      for (const t of mine) if (t.type !== s.stock) { t.service = null; t.status = 'spare'; }
      const fit = mine.filter((t) => t.type === s.stock);
      while (fit.length > need) { const t = fit.shift()!; t.service = null; t.status = 'spare'; }
    }
    for (const s of this.services(r)) {
      let have = this.trainsOf(s.id).length; const need = f.shape[s.id]?.sets ?? 0;
      for (; have < need; have++) {
        let t = st.trains.find((x) => x.region === r && x.type === s.stock && !x.service && x.status === 'spare');
        if (!t) st.trains.push((t = makeTrain(st, st.nextId++, s.stock, r, nearestDepot(this.graph, st.depots, s), null, 'leased')));
        t.service = s.id; t.status = 'active';
      }
    }
    st.trains = st.trains.filter((t) => !(t.region === r && t.tenure === 'leased' && !t.service));    // hand back leased trains that are not needed
  }

  validate(s: ServiceSpec, fare?: Pick<FareTable, 'base' | 'perKm'>): Result {
    if (s.stops.length < 2) return no('twoStops');
    if (new Set(s.stops).size !== s.stops.length) return no('repeatStop');
    if (!Number.isInteger(s.tripsPerDay) || s.tripsPerDay < 1 || s.tripsPerDay > TIMETABLE.sampleTripsMax) return no('trips', { max: TIMETABLE.sampleTripsMax });
    if (!(s.firstDep >= CALENDAR.dayStart && s.lastDep < 24 * 60 && s.firstDep <= s.lastDep)) return no('times');
    if (fare && !(fare.base >= 0 && fare.base <= FARE_LIMITS.baseMax && fare.perKm >= 0 && fare.perKm <= FARE_LIMITS.perKmMax)) return no('fares', { base: FARE_LIMITS.baseMax, km: FARE_LIMITS.perKmMax });
    for (const id of s.stops) {
      const st = this.graph.stations.get(id);
      if (!st || st.region !== s.region) return no('region');
      if (st.status !== 'open') return no('closed', { name: st.name });
    }
    const way = this.graph.routeVia(s.stops);
    if (!way) return no('noTrack');
    if (STOCK[s.stock].electric && !this.graph.routeVia(s.stops, true)) return no('noWire');
    if (way.steps.some((x) => x.edge.gaugeMm !== null && x.edge.gaugeMm !== 1000)) return no('gauge');
    return OK;
  }

  editService(id: string, patch: Partial<Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep' | 'status' | 'stock'>>, fare?: { base: number; perKm: number }): Result {
    const s = this.service(id); if (!s) return no('gone');
    const next = { ...s, ...patch };
    const v = this.validate(next, fare); if (!v.ok) return v;
    const changed = (['tripsPerDay', 'firstDep', 'lastDep', 'status', 'stock'] as const).some((k) => next[k] !== s[k]);
    const src = { ...s.src }; if (next.tripsPerDay !== s.tripsPerDay) src.trips = 'invented'; if (next.stock !== s.stock) src.stock = 'invented'; if (next.status !== s.status) src.status = 'invented';
    const old = this.fare(s);
    if (fare && old && (fare.base !== old.base || fare.perKm !== old.perKm)) {
      // A fare table can be shared. Changing it for one service gives that service its own table.
      const shared = this.state.services.some((x) => x !== s && x.fare === s.fare);
      if (shared) { const f: FareTable = { id: `f${this.state.nextId++}`, region: s.region, ...fare, src: 'invented' }; this.state.fares.push(f); s.fare = f.id; } else Object.assign(old, fare, { src: 'invented' });
    }
    Object.assign(s, patch, { src });
    if (changed) { this.spend(s.region, s.id, COSTS.changeServiceFee); this.staff(s.region); }
    return OK;
  }

  addService(spec: { region: RegionId; stock: StockId; stops: string[]; tripsPerDay: number; base: number; perKm: number }): Result {
    const id = `own${this.state.nextId}`;
    const s: ServiceSpec = { id, region: spec.region, category: 'own', stock: spec.stock, stops: spec.stops, tripsPerDay: spec.tripsPerDay, firstDep: 360, lastDep: 1320, days: 127, cars: null, fare: `f-${id}`, status: 'running', src: { trips: 'invented', stops: 'invented', status: 'invented', stock: 'invented' } };
    const v = this.validate(s, spec); if (!v.ok) return v;
    this.state.nextId++; this.state.fares.push({ id: s.fare, region: s.region, base: spec.base, perKm: spec.perKm, src: 'invented' }); this.state.services.push(s);
    this.spend(s.region, id, COSTS.newServiceFee); this.staff(s.region);
    return { ok: true, id };
  }
  removeService(id: string): Result {
    const s = this.service(id); if (!s || s.category !== 'own') return no('onlyOwn');
    for (const t of this.trainsOf(id)) { t.service = null; t.status = 'spare'; }
    this.state.services = this.state.services.filter((x) => x !== s); this.state.fares = this.state.fares.filter((f) => f.id !== s.fare);
    delete this.state.regions[s.region].riders[id]; this.staff(s.region);
    return OK;
  }
  setUpkeep(r: RegionId, u: RegionState['upkeep']) { this.state.regions[r].upkeep = u; }
  borrow(r: RegionId, amount: number): Result {
    const rs = this.state.regions[r];
    if (!(amount > 0)) return no('amount');
    if (rs.loan + amount > REGION_BUDGET[r].creditLimit) return no('credit');
    rs.loan += amount; this.post(r, 'loan', amount); return OK;
  }
  repay(r: RegionId, amount: number): Result {
    const rs = this.state.regions[r], a = Math.min(amount, rs.loan);
    if (!(a > 0)) return no('noLoan');
    if (a > rs.cash) return no('noCash');
    rs.loan -= a; this.post(r, 'repayment', -a); return OK;
  }
  private spend(r: RegionId, ref: string, amount: number) { this.post(r, 'changes', -amount, ref); }
  private post(r: RegionId, cat: Category, amount: number, ref: string = r) { const rs = this.state.regions[r]; rs.entries.push({ day: this.state.day, cat, ref, amount }); rs.cash += amount; }
}

/** All open stations on the way between two stations, in order: used to build a stopping service. */
export function stationsBetween(g: RailGraph, from: string, to: string): string[] | null {
  const r = g.route(g.stations.get(from)!.node, g.stations.get(to)!.node);
  if (!r) return null;
  const out = [from];
  for (const st of r.steps) {
    const id = g.stationAtNode.get(st.forward ? st.edge.b : st.edge.a);
    if (id && g.stations.get(id)!.status === 'open' && g.stations.get(id)!.playable) out.push(id);
  }
  return out;
}
