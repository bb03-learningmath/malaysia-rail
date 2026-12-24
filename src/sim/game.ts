/** Game state, player actions and the daily calendar. No browser code in this folder. */
import { ATTRACTION, CALENDAR, CONDITION, COSTS, DELAY, DEMAND, FARE_LIMITS, FREIGHT, LOAN, MAINTENANCE, REGION_BUDGET, RESCUE, STOCK, TIMETABLE, wayOf } from '../config/balance';
import { ACCESS, ACT1, BUS, CARS, CLOSED_HABIT, CREWS, DIESEL, MISREAD, PLATFORM, REPLACEMENT, UPGRADES, XP } from '../config/works';
import { FLOW, PIECE_EFFECT, TROUBLE } from '../config/m3';
import { DELEGATE, DRIVERS, HUB, URBAN } from '../config/m4';
import { GOODS, LATE_MODE, LIVE, TICKET } from '../config/m4b';
import { dealsMonth, ownerPays } from './borneo';
import { freightDay, freightMonth } from './freight';
import { govDay, newGovs } from './gov';
import { lastGain, lastPerMonth } from './last';
import { SKILLS } from '../data/skills';
import { ageAssets, firstCondition, firstEdgeConditions, makeDepots, makeTrain, nearestDepot } from './assets';
import { accessGain, busCostPerMonth, changeWait, ownCells, routeIdeas, type OwnCell, type Place, type RouteIdea } from './buses';
import { calendarMonth, dayOfMonth, isMonthEnd, monthIndex, weekday } from './calendar';
import { disruption, evening, morning, piecesOf, type Disruption } from './care';
import { actsDay, actsMonth } from './acts';
import { cityDay, localRiders, modeOf, reached, running, driversNeeded } from './city';
import { devDay, devPeople } from './develop';
import { linesDay, trackRule } from './lines';
import { econ, econDay } from './economy';
import { homesDay, homesMonth } from './homes';
import { crewPerMonth, newWorkers, workersDay, workersMonth } from './workers';
import { ECON } from '../config/m11';
import { slowed } from './power';
import { borderPeople, grown, pullOf, roadNet, roadsDay } from './roads';
import { supportMonth } from './support';
import { big, gain, less } from './mastery';
import { countRush, goodsMood, holidayOn, moodOf, seasonDay } from './season';
import { helpMonth } from './staff';
import { crossingsDay, trainsOver } from './crossings';
import { fundsDay, moneyDay, moneyMonth } from './finance';
import { liftsDay, quietEnough, comfortMin, drawOf, flowOf, isPiece, pieceCost, rentPerDay } from './station';
import { SMALL } from '../config/m8';
import { CABLE } from '../config/m9';
import { borderCost, borderWait, cableDay } from './cable';
import { catchments, computeDemand, planTrip, stockOf, type DemandResult } from './demand';
import { haversineKm, RailGraph, type Way } from './graph';
import { averageDay, runDay, type DayRun } from './operations';
import { lifeDay } from './life';
import { actDay, actMonth, awardMonth, levelOf, lineServices, majors } from './progress';
import { projectsDay } from './projects';
import { questsDay } from './quests';
import { rand, signed } from './rng';
import { REGION_LIMIT } from '../config/m6';
import { careOf, energyOf, fleetDay, fleetPerMonth, keepOf, newFleet, noDriver, tooHeavy } from './fleet';
import { factoryDay, newFactory } from './factory';
import { finalDay, newFinal } from './final';
import { roadDay, roadPerMonth, solarSaves, voltCost, voltDay } from './volt';
import { buildTimetable, setsNeeded, type Timetable, type TrackCondition, type Train, type Tune } from './timetable';
import { applyChanges } from './world';
import type { Alert, AlertLevel, BusRoute, Category, Crossing, DayResult, Detail, Edge, FareTable, GameState, MonthReport, Msg, Network, PopCells, RegionId, RegionState, ServiceSpec, ServiceStats, StockId } from './types';

export const REGIONS: RegionId[] = ['peninsula', 'sabah', 'sarawak'];
/** Average days in a month, used to spread monthly costs. */
export const DAYS = 30.4;
export type Result = { ok: true; id?: string } | { ok: false; why: Msg };
const OK: Result = { ok: true };
const no = (key: string, args?: Msg['args']): Result => ({ ok: false, why: { key: 'why.' + key, args } });
const GOODS_UPKEEP = GOODS.terminal.cost * 0.0015;
const LEVELS: AlertLevel[] = ['info', 'warning', 'critical'];

/** How well a station can be reached: gain from buses, share of users who come by bus, wait to change and share of missed connections by route. */
export interface Access { gain: number; busShare: number; byRoute: Record<string, number>; waits: Record<string, { wait: number; missed: number }>; full: string[] }
export interface Forecast { timetable: Timetable; demand: DemandResult; onTime: Record<string, number>; delay: Record<string, number>; shape: Record<string, Shape>; access: Record<string, Access>; wear: Record<string, number> }
/** Fixed facts about a service on the current timetable. */
export interface Shape { km: number; tripMin: number; heldMin: number; sets: number; trains: number }
export interface OpeningData { services: ServiceSpec[]; fares: FareTable[] }

export const newMoney = () => ({ trouble: 0 as const, until: -1, funds: [], bid: null, lastBid: -999 });
export const newRules = () => ({ hard: false, over: null, freeMoney: false });
export function newRegion(r: RegionId): RegionState { return { cash: REGION_BUDGET[r].cash, loan: 0, upkeep: 'normal', rescues: 0, entries: [], days: [], reports: [], last: null, riders: {}, boardings: {}, crews: CREWS[r].crews, parts: CREWS[r].parts, partsOnOrder: [], autoCare: true, reserve: 0, ...newMoney() }; }
/** Everything Milestone 4a added to a saved game. */
export const newSouth = () => ({ lines: {}, hubs: {}, roads: { fuel: 1, wide: {}, rts: false }, concession: false, dev: {}, support: [], feeders: {}, buses2: { care: 0 as const, budget: 1_500_000, drivers: DRIVERS.start, training: [] }, acts: { done: [], streak: 0, won2: null, won3: null, won4: null, won5: null, won6: null, won7: null } });
/** Everything Milestone 4b added. */
export const newSeason = () => ({ rush: 0 as const, events: { active: [], last: {}, count: {} }, help: { buses: false, timetable: false, fleet: false, works: false } });
export const newBorneo = (seed: number, day = 0) => ({ gov: newGovs(seed, day), deals: {}, freight: { deals: [], terminals: {} }, last: {}, ticket: 0 as const, live: false, cableways: {}, borderEarly: false, loops: {}, winter: {}, economy: { calm: false, done: {} }, workers: newWorkers() });
/** Everything Milestone 2 added to a saved game. Also used to bring older saves up to date. */
export function newExtras(seed: number, net: Network, cond: GameState['edgeCondition'], day: number) {
  // One culvert has a hidden fault: somebody upstream filled in a drain. It is always on a busy enough single-track line away from Johor.
  const pool = net.edges.filter((e) => cond[e.id] && e.region === 'peninsula' && e.tracks === 1 && e.use === 'passenger' && e.km > 4 && e.km < 30 && e.coords[0][1] > 2.6);
  const weak = pool.length ? pool[Math.floor(rand(seed, 'weak', 0) * pool.length)].id : '';
  return {
    planned: Object.fromEntries(Object.entries(cond).map(([id, c]) => [id, c.track.now])), rev: 0, faults: [], past: [], works: [], protect: {}, weak: weak ? { [weak]: true } : {}, slow: {}, buses: [], fit: {}, extra: {},
    projects: [], quests: { offers: [], active: [], past: [], flags: {}, lastOffer: day - 99 }, standing: [], relations: { federal: 50, state: { Johor: 50 }, council: {} }, trust: {},
    act: { done: [], streak: 0, target: ACT1.target, won: null, reviewed: false },
    player: { xp: 0, skills: [], sandbox: false, best: {}, mastery: {}, paint: 0, lastChoice: day, punctual: 0, ...newRules() },
    tools: { fuelFixed: -1, schoolAt: '', schoolUntil: -1, pool: '', watch: '', cheapLoan: [], crewsDue: 0, types: {}, council: false, supplyUntil: -1, supplyPrice: 1 }, flow: {}, guards: {}, ...newSouth(), ...newBorneo(seed, day), ...newSeason(),
  } satisfies Partial<GameState>;
}

export function newGame(seed: number, net: Network, open: OpeningData): GameState {
  const g = new RailGraph(net), edgeCondition = firstEdgeConditions(seed, g);
  const st: GameState = {
    version: 13, seed, day: 0, minute: CALENDAR.dayStart,
    regions: { peninsula: newRegion('peninsula'), sabah: newRegion('sabah'), sarawak: newRegion('sarawak') },
    services: structuredClone(open.services), fares: structuredClone(open.fares), trains: [], depots: makeDepots(g), fleet: null as unknown as GameState['fleet'],
    edgeCondition, stationCondition: Object.fromEntries(net.stations.filter((s) => s.playable && s.status === 'open').map((s) => [s.id, firstCondition(seed, s.id)])),
    changes: [], alerts: [], pauseAt: 'warning', nextId: 1, factory: newFactory(), last6: newFinal(),
    ...newExtras(seed, net, edgeCondition, 0),
  };
  // Opening fleet: enough of each type for every service, paused ones included.
  const tt = buildTimetable(g, st.services.map((s) => ({ ...s, status: 'running' as const })), trackCondition(st));
  for (const s of st.services) {
    const trips = tt.trains.filter((t) => t.service === s.id); if (!trips.length) continue;
    const n = setsNeeded(trips.reduce((x, t) => x + t.end - t.start, 0) / trips.length, s), depot = nearestDepot(g, st.depots, s);
    for (let i = 0; i < n; i++) st.trains.push(makeTrain(st, st.nextId++, s.stock, s.region, depot, s.status === 'running' ? s.id : null, 'owned'));
  }
  st.fleet = newFleet(st); return st;
}
export const trackCondition = (st: GameState): TrackCondition => (id) => Math.max(5, (st.planned[id] ?? CONDITION.slowBelow) - (st.player.late ? LATE_MODE.condition : 0));

/** Joins the fixed map data to the changing game state. */
export class Game {
  graph!: RailGraph;
  private memo = new Map<string, Forecast>();
  private catchMemo = new Map<string, Map<string, number>>();
  private ownMemo = new Map<string, OwnCell[]>();
  private today = new Map<string, DayRun>();
  private cutMemo: { key: string; d: Disruption } | null = null;
  readonly no = no;
  /** `net` is the original map. `graph` has the player's changes on it. */
  constructor(readonly net: Network, readonly cells: PopCells, public state: GameState, readonly places: Place[] = [], readonly detail: Detail = { crossings: [], around: {} }) { this.crossings = detail.crossings; this.load(state); }
  readonly crossings: Crossing[];
  private over: { f: Forecast[]; n: Map<string, number> } | null = null;
  /** Trains a day over each section, both ways. */
  trainsOver() { const f = [this.forecast('peninsula'), this.forecast('sabah')]; if (!this.over || this.over.f.some((x, i) => x !== f[i])) this.over = { f, n: trainsOver(this) }; return this.over.n; }
  rootKm(edge: string) { return this.net.edges.find((e) => e.id === edge)?.km; }
  /** The nearest end of a section that is a station. */
  nearStation(e: Edge) { return this.graph.stationAtNode.get(e.a) ?? this.graph.stationAtNode.get(e.b); }
  /** Has a station at either end that has been drained. */
  drained(e: Edge) { return [e.a, e.b].some((n) => { const s = this.graph.stationAtNode.get(n); return !!s && !!this.state.fit[s]?.drainage; }); }
  load(state: GameState) { this.state = state; this.ownMemo.clear(); this.catchMemo.clear(); this.memo.clear(); this.today.clear(); this.cutMemo = null; this.graph = new RailGraph(applyChanges(this.net, state.changes)); /* Only a new game gets its first trains here: loading a save must not change it. */ if (state.day === 0) for (const r of REGIONS) this.staff(r); }
  /** The map has changed: a halt or a passing loop has opened. */
  remap() { this.graph = new RailGraph(applyChanges(this.net, this.state.changes)); this.ownMemo.clear(); this.catchMemo.clear(); this.bump(); }
  /** Something that affects ridership or the timetable has changed. */
  bump() { this.state.rev++; }
  /** The most a region may borrow. */
  creditOf(r: RegionId) { return REGION_BUDGET[r].creditLimit * (1 + big(this, 'credit')); }
  /** Stations with the most people, for things that touch a whole region. */
  busiest(r: RegionId, n: number) { return Object.entries(this.state.flow).filter(([id]) => this.graph.stations.get(id)?.region === r).sort((a, b) => b[1].on - a[1].on).slice(0, n).map(([id]) => id); }
  private get holiday() { return REGIONS.some((r) => holidayOn(this.state.day, r)); }
  /** The player made a decision. */
  choice() { this.state.player.lastChoice = this.state.day; }

  has(skill: string): boolean {
    const p = this.state.player; if (p.sandbox) return true;
    const s = SKILLS.find((x) => x.id === skill)!; return s.branch === 'major' ? levelOf(p.xp).level >= s.level : p.skills.includes(skill);
  }
  addXp(n: number) {
    const p = this.state.player, was = levelOf(p.xp).level; p.xp += Math.max(0, n); const now = levelOf(p.xp).level; if (now === was) return;
    const m = majors.filter((x) => x.level > was && x.level <= now); if (m.length) this.bump(); // other levels only bring a point to spend
    for (const x of m) { this.alert('warning', 'peninsula', { key: 'alert.major', args: { level: x.level, name: `@sk.${x.id}` } }, { kind: 'skills', id: x.id }); if (/^crew\d/.test(x.id)) for (const r of REGIONS) if (this.state.regions[r].crews) this.state.regions[r].crews++; if (x.id === 'partnership') this.state.relations.state.Johor = Math.min(100, (this.state.relations.state.Johor ?? 50) + 10); }
    if (!m.length) this.alert('info', 'peninsula', { key: 'alert.level', args: { level: now } }, { kind: 'skills', id: '' });
  }
  xp(kind: 'project' | 'upgrade' | 'promise', times = 1) { this.addXp(XP[kind] * times); }

  services(r: RegionId) { return this.state.services.filter((s) => s.region === r); }
  service(id: string) { return this.state.services.find((s) => s.id === id); }
  fare(s: ServiceSpec): FareTable | undefined { return this.state.fares.find((f) => f.id === s.fare); }
  trainsOf(id: string) { return this.state.trains.filter((t) => t.service === id); }
  /** Shares the trains out again after some have come or gone. */
  refit(r: RegionId) { this.staff(r); }
  setsFor(id: string) { const s = this.service(id); return s ? this.forecast(s.region).shape[id]?.sets ?? 0 : 0; }
  /** Share of a service that cannot run for want of trains. The usual reserve covers the first gaps. */
  shortOf(id: string) { const need = this.setsFor(id), on = this.trainsOf(id).filter((t) => t.status === 'active').length; return need ? Math.max(0, noDriver(this, this.service(id)!.region), 1 - on / Math.max(1, Math.floor(need / (1 + TIMETABLE.spareRatio) + 0.5))) : 0; }
  platformM(id: string) { return this.state.fit[id]?.platformM ?? (this.graph.stations.get(id)?.kind === 'halt' ? PLATFORM.halt : PLATFORM.station); }
  /** On the Pasir Gudang line, which the player looks after in person. */
  focus(edge: string) { const s = this.service('sh2'); return !!s && !!this.graph.routeVia(s.stops)?.steps.some((x) => x.edge.id === edge); }
  isEast(edge: string) { const c = this.graph.edges.get(edge)?.coords[0]; return !!c && c[0] > 101.9 && c[1] > 3.3; }
  nearName(e: Edge) { const at = (n: string) => this.graph.stationAtNode.get(n), id = at(e.a) ?? at(e.b); if (id) return this.graph.stations.get(id)!.name; const c = e.coords[Math.floor(e.coords.length / 2)]; let best = '', bd = Infinity; for (const s of this.graph.stations.values()) if (s.playable) { const d = Math.abs(s.lon - c[0]) + Math.abs(s.lat - c[1]); if (d < bd) { bd = d; best = s.name; } } return best; }
  nearPool(e: Edge) { const d = this.state.depots.find((x) => x.id === this.state.tools.pool); if (!d || !this.has('rapid')) return false; const s = this.graph.stations.get(d.station)!, c = e.coords[0]; return haversineKm(s.lon, s.lat, c[0], c[1]) < 120; }
  /** Section of today's map at a distance along a section of the original map. */
  edgeAt(root: string, km: number) { let best = root, from = 0; for (const c of this.state.changes) if (c.kind === 'addStation' && c.onEdge === root && c.atKm < km && c.atKm > from) { from = c.atKm; best = `${root}+${c.station.id}`; } return best; }
  private tune(): Tune { const low = { ...slowed(this) }; for (const [e, m] of Object.entries(borderWait(this))) low[e] = (low[e] ?? 0) + m; const extra = Object.keys(low).length ? { ...this.state.slow } : this.state.slow; for (const e in low) extra[e] = (extra[e] ?? 0) + low[e]; return { turnround: this.has('turnround') ? 13 : TIMETABLE.turnroundMin, stop: this.has('boarding') ? 0.95 : 1, run: (this.has('gentle') ? 1.01 : 1) * (this.state.player.late ? LATE_MODE.run : 1), extra, quick: { at: new Set(Object.entries(this.state.fit).filter(([, f]) => f.raise).map(([id]) => id)), stop: PIECE_EFFECT.raiseStop, boards: new Set(Object.entries(this.state.fit).filter(([, f]) => f.boards).map(([id]) => id)), board: SMALL.boards } }; }

  // ---- forecast ----

  /** What today's timetable would settle at, before daily variation. Refreshed on any change and at the start of each month. */
  forecast(r: RegionId): Forecast {
    const st = this.state, services = this.services(r);
    const key = JSON.stringify([r, monthIndex(st.day), st.rev, services, services.map((s) => this.fare(s)), st.buses, st.fit, st.extra, st.last, st.ticket, st.live, !!st.player.late]);
    const hit = this.memo.get(key); if (hit) return hit;
    const cond = trackCondition(st), tune = this.tune(), timetable = buildTimetable(this.graph, services, cond, tune);
    const { onTime, delay } = averageDay(timetable, this.extraChance(r), cond);
    const served = this.served(r, timetable), ck = served.join();
    if (!this.catchMemo.has(ck)) this.catchMemo.set(ck, catchments(this.graph, this.cells, served));
    const people = new Map(this.catchMemo.get(ck)!), saved: Record<string, number> = {}, access: Record<string, Access> = {};
    for (const id of served) {
      const trust = st.trust[id], place = this.graph.stations.get(id)!; people.set(id, people.get(id)! * grown(this, place.state) * (ATTRACTION[place.name] === undefined ? pullOf(this.detail.around[id] ?? place.around) : 1) + borderPeople(this, id) + devPeople(this, id)); if (this.reach[id]) people.set(id, people.get(id)! * this.reach[id] ** 2); if (st.extra[id]) people.set(id, people.get(id)! + st.extra[id]); if (trust !== undefined) people.set(id, people.get(id)! * (0.9 + trust / 500));
      const x = this.savedAt(id, served); if (x) saved[id] = x;
      if (st.buses.some((b) => b.station === id && b.status === 'running')) { access[id] = this.accessOf(id, served, services, onTime, delay); people.set(id, people.get(id)! * access[id].gain ** 2); }
    }
    const change: Record<string, number> = {};
    for (const id of served) {
      const x = drawOf(this, id, () => this.own(id, served)); if (x !== 1) people.set(id, people.get(id)! * x); if (st.last[id]) people.set(id, people.get(id)! * lastGain(this, id, this.own(id, served)).gain ** 2);
      if (st.flow[id] || st.fit[id]) change[id] = flowOf(this, id).change;
    }
    const input = { services, fares: st.fares, timetable, onTime, saved, change, road: roadNet(this), hubs: new Set(Object.keys(st.hubs)), ticket: st.ticket };
    let demand = computeDemand(this.graph, people, input), again = false;
    // A full bus leaves people behind: the gain shrinks to what the buses can carry.
    for (const [id, a] of Object.entries(access)) for (const [b, share] of Object.entries(a.byRoute)) {
      const route = st.buses.find((x) => x.id === b)!, want = 2 * (demand.boardings[id] ?? 0) * share, cap = 2 * route.trips * running(this, route) * modeOf(route).capacity * 0.6;
      if (want > cap) { a.full.push(b); const g2 = 1 + (a.gain - 1) * (cap / want); people.set(id, people.get(id)! * (g2 / a.gain) ** 2); a.gain = g2; again = true; }
    }
    if (again) demand = computeDemand(this.graph, people, input);
    const shape: Record<string, Shape> = {}, wear: Record<string, number> = {};
    for (const t of timetable.trains) for (const l of t.legs) wear[l.step.edge.id] = (wear[l.step.edge.id] ?? 0) + STOCK[t.stock].axleLoadT / 14;
    for (const e of Object.keys(wear)) wear[e] *= CONDITION.wearPerTrain / this.graph.edges.get(e)!.tracks;
    for (const s of services) {
      const t = timetable.trains.filter((x) => x.service === s.id); if (!t.length) continue;
      const avg = (f: (x: (typeof t)[0]) => number) => t.reduce((a, x) => a + f(x), 0) / t.length, tripMin = avg((x) => x.end - x.start);
      shape[s.id] = { km: t.reduce((a, x) => a + x.legs.reduce((b, l) => b + l.step.edge.km, 0), 0), tripMin, heldMin: avg((x) => x.held - (x.stops[0].dep - x.stops[0].arr)) /* waiting on the way, not before the start */, sets: setsNeeded(tripMin, s, tune.turnround), trains: t.length };
    }
    const f = { timetable, demand, onTime, delay, shape, access, wear };
    if (this.memo.size > 12) this.memo.delete(this.memo.keys().next().value!);
    this.memo.set(key, f);
    return f;
  }
  /** Riders a day the region would settle at after a trial change. The game itself is not touched. */
  trial(r: RegionId, change: (st: GameState) => void): Forecast {
    const keep = this.state, st = { ...keep, services: structuredClone(keep.services), fares: structuredClone(keep.fares), buses: structuredClone(keep.buses), fit: structuredClone(keep.fit), extra: { ...keep.extra }, hubs: { ...keep.hubs }, dev: { ...keep.dev }, feeders: { ...keep.feeders }, flow: { ...keep.flow }, rev: keep.rev + 0.5 };
    this.state = st; try { change(st); return this.forecast(r); } finally { this.state = keep; }
  }
  /** Only in a study: how much further buses would make new stops reach. */
  private reach: Record<string, number> = {};
  /** What the region would settle at with other lines on the map and one more service. The game itself is not touched. */
  imagine(changes: GameState['changes'], service: ServiceSpec, fare: FareTable, reach: Record<string, number> = {}): Forecast {
    const keep = this.state, all = [...keep.changes, ...changes], h = Object.assign(Object.create(Game.prototype) as object, this, { graph: new RailGraph(applyChanges(this.net, all)), memo: new Map(), catchMemo: new Map(), ownMemo: new Map(), today: new Map(), cutMemo: null, over: null, reach, state: { ...keep, changes: all, services: [...keep.services, service], fares: [...keep.fares, fare] } });
    return (h as unknown as Game).forecast(service.region);
  }
  /** A copy with its own state on the same map, to try something out. The slow work about people near stations is shared. */
  copy(): Game { return Object.assign(Object.create(Game.prototype) as object, this, { state: structuredClone(this.state), memo: new Map(), today: new Map(), cutMemo: null, over: null }) as Game; }
  /** The same game with other tracks, to try something out. */
  withChanges(changes: GameState['changes']): Game { const all = [...this.state.changes, ...changes]; return Object.assign(Object.create(Game.prototype) as object, this, { graph: new RailGraph(applyChanges(this.net, all)) }) as Game; }
  own(id: string, served = this.served(this.graph.stations.get(id)!.region, this.forecast(this.graph.stations.get(id)!.region).timetable)): OwnCell[] {
    const key = id + '|' + served.join(), hit = this.ownMemo.get(key); if (hit) return hit;
    const v = ownCells(this.graph, this.cells, served, id); if (this.ownMemo.size > 40) this.ownMemo.clear(); this.ownMemo.set(key, v); return v;
  }
  /** Share of people within 1 km who live on the far side of the track from the gate. The gate is on the busier side. */
  farSide(id: string, served?: string[]): number {
    const s = this.graph.stations.get(id)!, e = this.graph.adj.get(s.node)?.find((x) => x.edge.playable)?.edge; if (!e) return 0;
    const at = e.a === s.node ? [e.coords[0], e.coords[Math.min(3, e.coords.length - 1)]] : [e.coords[e.coords.length - 1], e.coords[Math.max(0, e.coords.length - 4)]], dx = at[1][0] - at[0][0], dy = at[1][1] - at[0][1];
    let a = 0, b = 0; for (const [lon, lat, p, km] of this.own(id, served)) if (km < 1) { if (dx * (lat - s.lat) - dy * (lon - s.lon) > 0) a += p; else b += p; }
    return a + b ? Math.min(a, b) / (a + b) : 0;
  }
  private savedAt(id: string, served: string[]) { const f = this.state.fit[id]; return comfortMin(this, id) + (this.state.live ? LIVE.saves : 0) + (f ? (f.gate || f.footpath && quietEnough(this, id) ? ACCESS.gateSaveMin * (f.gate ? 1 : 0.7) * this.farSide(id, served) : 0) + (f.shelter ? ACCESS.shelterSaveMin / 2 : 0) : 0); }
  /** Trains a day each way at a station, and a mark of their timetable that buses can be timed to. */
  trainsAt(id: string): { trips: number; mark: string } { const s = this.state.services.filter((x) => x.status === 'running' && x.fare && x.stops.includes(id)); return { trips: s.reduce((a, x) => a + x.tripsPerDay, 0), mark: s.map((x) => `${x.id}:${x.tripsPerDay}:${x.firstDep}:${x.lastDep}:${x.peakExtra ?? 0}`).sort().join() }; }
  inStep(b: BusRoute) { return b.timedTo !== null && (b.timedTo === this.trainsAt(b.station).mark || (b.follow && this.has('follow'))); }
  private accessOf(id: string, served: string[], services: ServiceSpec[], onTime: Record<string, number>, delay: Record<string, number>): Access {
    const here = services.filter((s) => s.status === 'running' && s.stops.includes(id) && onTime[s.id] !== undefined), n = here.reduce((a, s) => a + s.tripsPerDay, 0) || 1;
    const share = here.reduce((a, s) => a + (1 - onTime[s.id]) * s.tripsPerDay, 0) / n, mean = here.reduce((a, s) => a + delay[s.id] * s.tripsPerDay, 0) / n, late = { share, min: share > 0.01 ? Math.min(60, Math.max(5, mean / share)) : 5 };
    const trips = this.trainsAt(id).trips, routes = this.state.buses.filter((b) => b.station === id && b.status === 'running'), waits = Object.fromEntries(routes.map((b) => [b.id, changeWait({ ...b, trips: b.trips * running(this, b) }, trips, this.inStep(b), late)]));
    const saved = this.state.fit[id]?.busBay ? ACCESS.bayWalkMin + ACCESS.bayCoverMin + (this.state.fit[id].busStation ? SMALL.station : 0) + (this.state.fit[id].walks ? SMALL.walks / 2 : 0) : 0;
    return { ...accessGain(this.graph, this.own(id, served), id, routes.map((b) => (this.state.ticket ? { ...b, fare: b.fare * TICKET.bus } : b)).map((route) => ({ route, wait: waits[route.id].wait })), saved, roadNet(this).at(id).jam), waits, full: [] };
  }
  private extraChance(r: RegionId) { return (this.monsoon(r) + (this.state.player.late ? LATE_MODE.chance : 0)) * less(this, 'recovery') - DELAY.chance * gain(this, 'recovery'); }
  private monsoon(r: RegionId) { return DELAY.monsoon[r][calendarMonth(this.state.day)]; }
  served(r: RegionId, tt: Timetable) {
    return [...new Set(this.services(r).filter((s) => s.status === 'running' && s.tripsPerDay > 0 && !STOCK[s.stock].freight && !tt.failed.includes(s.id)).flatMap((s) => s.stops))].sort();
  }
  /** One door-to-door trip on today's timetable. */
  trip(from: string, to: string) {
    const r = this.graph.stations.get(from)!.region, f = this.forecast(r), served = this.served(r, f.timetable), c = this.catchMemo.get(served.join())!, saved = Object.fromEntries(served.map((x) => [x, this.savedAt(x, served)]));
    return planTrip(this.graph, c, { services: this.services(r), fares: this.state.fares, timetable: f.timetable, onTime: f.onTime, saved, change: Object.fromEntries(served.filter((x) => this.state.flow[x] || this.state.fit[x]).map((x) => [x, flowOf(this, x).change])), road: roadNet(this), hubs: new Set(Object.keys(this.state.hubs)), ticket: this.state.ticket }, from, to);
  }

  /** What is broken or shut today. */
  disrupted(r: RegionId): Disruption {
    const st = this.state, key = `${r}|${st.day}|${st.rev}|${st.faults.map((f) => f.id + f.buses + (f.heldBy ?? '')).join()}|${st.works.map((w) => w.id).join()}|${st.regions[r].crews}|${Object.keys(st.fleet.volt.out)}`;
    if (this.cutMemo?.key !== key) this.cutMemo = { key, d: disruption(this, r) }; return this.cutMemo.d;
  }
  /** Today's trains: cut back where there is no train or no way through. */
  trainsToday(r: RegionId): Train[] {
    const f = this.forecast(r), d = this.disrupted(r), short = new Map(this.services(r).map((s) => [s.id, this.shortOf(s.id)])), n: Record<string, number> = {};
    if (!d.blocked.size && ![...short.values()].some((x) => x > 0)) return f.timetable.trains;
    return f.timetable.trains.filter((t) => { const k = t.service + t.up, i = (n[k] = (n[k] ?? 0) + 1), x = short.get(t.service)!; return Math.floor(i * x + 1e-9) === Math.floor((i - 1) * x + 1e-9); })
      .flatMap((t) => piecesOf(t, (e) => { const b = d.blocked.get(e); return b === 'all' || (b === 'wire' && STOCK[t.stock].electric); }));
  }
  /** Every train of today, one by one. */
  dayRun(r: RegionId): DayRun {
    const f = this.forecast(r), d = this.disrupted(r), key = `${r}|${this.state.day}|${this.cutMemo!.key}|${this.services(r).map((s) => this.shortOf(s.id).toFixed(2)).join()}`, hit = this.today.get(key);
    if (hit && this.runOf === f) return hit;
    const run = runDay({ trains: this.trainsToday(r), failed: f.timetable.failed }, this.state.seed, this.state.day, this.extraChance(r), trackCondition(this.state), 'delay', d);
    this.runOf = f; this.today.clear(); this.today.set(key, run);
    return run;
  }
  private runOf: Forecast | null = null;
  /** Share of a service's riders whose trip crosses a shut section, and how many of them have a replacement bus. */
  private lost(s: ServiceSpec, d: Disruption): { cut: number; bused: number } {
    if (!d.blocked.size) return { cut: 0, bused: 0 };
    const n = s.stops.length, el = wayOf(s.stock); let keep = 1, bus = 0, tot = 0;
    for (let i = 1; i < n; i++) {
      const way = this.graph.routeVia([s.stops[i - 1], s.stops[i]], el); if (!way) continue;
      for (const { edge } of way.steps) { const b = d.blocked.get(edge.id); if (!b || (b === 'wire' && el !== true)) continue; const x = (i * (n - i)) / ((n * (n - 1)) / 2); keep *= 1 - x; tot += x; if (d.buses.has(edge.id)) bus += x; break; }
    }
    return { cut: 1 - keep, bused: tot ? bus / tot : 0 };
  }

  // ---- calendar ----

  /**
   * Closes the current day and moves to the next.
   * `detailed` simulates each train (Dispatcher speed). Otherwise daily averages are used. Costs are identical either way;
   * punctuality and riders differ only by the luck of the day.
   */
  endDay(detailed = false): Alert[] {
    const last = this.state.alerts.at(-1), st = this.state, kmToday: Record<string, number> = {}, wear = Object.assign({}, ...REGIONS.map((r) => this.forecast(r).wear)) as Record<string, number>;
    for (const r of REGIONS) this.runRegion(r, detailed, kmToday);
    ageAssets(st, kmToday, (kind, id, part, value, region) => {
      if (kind === 'edge') this.alert(st.regions[region].autoCare && !this.focus(id) ? 'info' : 'warning', region, { key: 'alert.poorTrack', args: { part: '@part.' + part, value } }, { kind: 'edge', id });
      else this.alert('info', region, { key: 'alert.poorTrain', args: { id: id.toUpperCase(), value } });
    }, (id) => this.graph.edges.get(id)!.region, (id) => (wear[id] ?? 0) * less(this, 'wear') + this.monsoon(this.graph.edges.get(id)!.region) * CONDITION.wetWear + (st.player.late ? LATE_MODE.wear : 0), MISREAD * (this.has('trackWalk') ? 0.5 : 1), (t) => careOf(this, t));
    crossingsDay(this, this.trainsOver()); evening(this); projectsDay(this); fundsDay(this); questsDay(this); actDay(this); lifeDay(this); linesDay(this); govDay(this); roadsDay(this); cityDay(this); actsDay(this); seasonDay(this); roadDay(this); fleetDay(this); factoryDay(this); voltDay(this); cableDay(this); liftsDay(this); finalDay(this); homesDay(this); workersDay(this); econDay(this);
    if (st.tools.watch && this.has('bridgeWatch')) { const c = st.edgeCondition[st.tools.watch]?.bridges; if (c) { c.known = Math.round(c.now); c.seen = st.day; } }
    if (st.tools.crewsDue === st.day && st.day > 0) { st.regions.peninsula.crews++; this.alert('info', 'peninsula', { key: 'alert.crew' }, { kind: 'care', id: '' }); }
    if (isMonthEnd(st.day)) {
      const reps: Partial<Record<RegionId, MonthReport>> = {};
      for (const r of REGIONS) { this.closeMonth(r); reps[r] = st.regions[r].reports.at(-1)!; }
      this.countFlow(); actMonth(this, reps.peninsula!); supportMonth(this); freightMonth(this, reps.peninsula!.days); dealsMonth(this); homesMonth(this); workersMonth(this); helpMonth(this); actsMonth(this, reps.peninsula!); devDay(this); awardMonth(this, reps); this.punctualGrant(reps.peninsula!);
      if (this.has('haltHosts')) for (const s of this.graph.stations.values()) if (s.kind === 'halt' && st.stationCondition[s.id]) { const c = st.stationCondition[s.id]; c.known = Math.round(c.now); c.seen = st.day; }
    }
    st.day++; st.minute = CALENDAR.dayStart; this.today.clear();
    // Slower track means longer trips, so a service can need another train although nobody changed it.
    if (dayOfMonth(st.day) === 1) { for (const [id, c] of Object.entries(st.edgeCondition)) st.planned[id] = c.track.now; for (const r of REGIONS) this.staff(r); }
    morning(this);
    const fresh = st.alerts.slice(last ? st.alerts.indexOf(last) + 1 : 0);
    if (st.alerts.length > 200) st.alerts.splice(0, st.alerts.length - 200);
    return fresh;
  }
  /** Once a month: how many people use each station, and how many change there. Queues in the next month follow from it. */
  private countFlow() {
    const st = this.state; st.flow = {};
    for (const r of REGIONS) { const f = this.forecast(r), on = st.regions[r].boardings; for (const [id, n] of Object.entries(on)) if (n > 0) st.flow[id] = { on: Math.round(n * 10) / 10, chg: Math.round(Math.max(FLOW.changers / 10, (f.demand.changes[id] ?? 0) / Math.max(1, f.demand.boardings[id] ?? 1)) * 1000) / 1000 }; }
  }
  private punctualGrant(rep: MonthReport) { const p = this.state.player; p.punctual = rep.onTime >= 0.85 ? p.punctual + 1 : 0; if (p.punctual >= 12 && this.has('grantCase')) { p.punctual = 0; this.post('peninsula', 'grant', 3_000_000); this.alert('info', 'peninsula', { key: 'alert.bonus' }, { kind: 'money', id: 'peninsula' }); } }
  /** True when the player asked to be stopped for this. */
  stops(alerts: Alert[]) { return alerts.some((a) => LEVELS.indexOf(a.level) >= LEVELS.indexOf(this.state.pauseAt)); }
  /** Runs until something worth a look happens, or the month closes. */
  skipToEvent(max = 62): Alert[] {
    for (let i = 0; i < max; i++) { const a = this.endDay(); if (this.stops(a) || a.some((x) => x.target?.kind === 'report')) return a; }
    return [];
  }

  private runRegion(r: RegionId, detailed: boolean, kmToday: Record<string, number>) {
    const st = this.state, rs = st.regions[r], services = this.services(r), day = st.day, wd = weekday(day), season = DEMAND.season[calendarMonth(day)];
    const f = this.forecast(r), cuts = this.disrupted(r);
    // On a day with something broken every speed simulates each train, so the results are the same.
    const run = detailed || cuts.any ? this.dayRun(r) : null;
    const add = (cat: Category, ref: string, amount: number) => { if (amount) { rs.entries.push({ day, cat, ref, amount }); rs.cash += amount; } };
    const spent = { v: 0 }, cost = (cat: Category, ref: string, amount: number) => { spent.v += amount; add(cat, ref, -amount); };
    if (dayOfMonth(day) === 1) add('grant', r, REGION_BUDGET[r].grantPerMonth * (1 - RESCUE.grantCut * Math.min(RESCUE.maxCuts, rs.rescues)));
    const out: DayResult = { day, riders: 0, onTime: 0, services: {} };
    const volts = voltCost(this);
    let okKm = 0, allKm = 0, settled = 0, target = 0;
    for (const s of services) {
      const sh = f.shape[s.id], k = stockOf(s), d = f.demand.services[s.id];
      const fleet = this.trainsOf(s.id);
      if (!sh || !(s.days & (1 << wd))) { if (!sh) this.fade(rs, s.id); continue; }
      const short = this.shortOf(s.id), lost = this.lost(s, cuts), out_ = run?.onTime[s.id] !== undefined, runs = 1 - (1 - short) * (1 - lost.cut * 0.8);
      const wobble = 1 + signed(st.seed, 'riders', day, s.id) * DEMAND.noise, mood = moodOf(this, r, s, sh.km / Math.max(1, sh.trains));
      const onTime = Math.max(0, (out_ ? run!.onTime[s.id] : Math.min(1, Math.max(0, f.onTime[s.id] + signed(st.seed, 'ontime', day, s.id) * 0.04))) - mood.late);
      const delayMin = out_ ? run!.delay[s.id] : Math.max(0, f.delay[s.id] * (1 + signed(st.seed, 'late', day, s.id) * 0.25));
      let riders = 0, fares = 0;
      const km = sh.km * (1 - runs), running = km * k.costPerTrainKm * (k.electric ? 1 : this.fuel()) * (this.has('gentle') ? 0.98 : 1) * less(this, 'energy') * mood.cost * (k.electric ? volts : 1) * energyOf(this, fleet);
      if (k.freight) { fares = freightDay(this, s, 1 - runs, FREIGHT.weekday[wd] * goodsMood(this, r)) ?? (s.category === 'freight' ? km * FREIGHT.revenuePerTrainKm * FREIGHT.weekday[wd] * wobble : 0); add('freight', s.id, fares); }
      else if (d) {
        // Opening services start at their settled level. After a change riders respond over months.
        const from = rs.riders[s.id] ?? (day === 0 ? d.riders : 0);
        const level = from + (d.riders - from) * (1 - Math.pow(1 - DEMAND.adjustPerMonth * (this.has('notice') ? 1.05 : 1) * (st.tools.schoolUntil > day && s.stops.includes(st.tools.schoolAt) ? 1.3 : 1), 1 / 30)) - from * CLOSED_HABIT * (lost.cut * (1 - lost.bused * 0.7) + short);
        rs.riders[s.id] = level; settled += level; target += d.riders;
        const week = (s.category === 'express' || s.category === 'night' || s.category === 'eastcoast' ? DEMAND.weekdayLong : DEMAND.weekdayCommuter)[wd];
        const all = level * week * season * wobble * mood.want, bus = all * lost.cut * lost.bused * REPLACEMENT.keeps, want = all * (1 - lost.cut) * (1 - short);
        if (bus > 0) cost('buses', s.id, bus * REPLACEMENT.perRider);
        riders = run ? this.perTrain(s, want, run).reduce((a, b) => a + b, 0) : want;
        riders = Math.min(riders, k.capacity * sh.trains * 2 * mood.room) + bus; if (this.holiday) countRush(this, r, riders, Math.max(0, want + bus - riders));
        fares = d.riders > 0 ? riders * (d.revenue / d.riders) : 0;
        add('fares', s.id, fares);
      }
      cost('trains', s.id, running);
      for (const t of fleet) kmToday[t.id] = t.status === 'active' ? km / Math.max(1, fleet.filter((x) => x.status === 'active').length) : 0;
      out.riders += riders; okKm += onTime * km; allKm += km;
      out.services[s.id] = { riders, fares, cost: running, trains: Math.round(sh.trains * (1 - runs)), onTime, delayMin, km };
    }
    for (const t of st.trains) if (t.region === r && t.status !== 'retired') {
      const c = (t.tenure === 'leased' ? STOCK[t.type].leasePerMonth : STOCK[t.type].keepPerMonth) * (t.cars / STOCK[t.type].cars) ** CARS.costPower / DAYS * less(this, 'lease') * keepOf(this, t);
      cost('leases', t.id, c); if (t.service && out.services[t.service]) out.services[t.service].cost += c;
    }
    cost('leases', 'fleet', fleetPerMonth(this, r) / DAYS); cost('stations', 'border', borderCost(this, r) / DAYS); if (r === 'peninsula') cost('projects', 'crew', crewPerMonth(this) / DAYS); if (r === 'peninsula') { cost('buses', 'fleet', roadPerMonth(this) / DAYS); cost('trains', 'solar', -solarSaves(this) / DAYS); }
    let stations = 0;
    for (const id of this.served(r, f.timetable)) { const s = this.graph.stations.get(id)!; stations += s.kind === 'halt' || s.pop3 < COSTS.smallStationPeople ? COSTS.haltPerMonth : COSTS.stationPerMonth; }
    for (const [id, x] of Object.entries(st.fit)) if (this.graph.stations.get(id)?.region === r) for (const u of ['gate', 'shelter', 'busBay'] as const) if (x[u]) stations += UPGRADES[u].upkeep;
    for (const [id, x] of Object.entries(st.fit)) if (this.graph.stations.get(id)?.region === r) { for (const u of Object.keys(x) as (keyof typeof x)[]) if (u !== 'at' && u !== 'platformM' && u !== 'liftOut' && isPiece(u)) stations += pieceCost(this, id, u).upkeep; if (x.shops) add('shops', id, rentPerDay(this, id, rs.boardings[id] ?? 0)); }
    cost('stations', r, (stations / DAYS) * less(this, 'stations'));
    cost('track', r, (this.trackCost(r) * MAINTENANCE[rs.upkeep].cost) / DAYS);
    for (const b of st.buses) if (b.region === r && b.status === 'running') {
      cost('buses', b.id, (busCostPerMonth(b) / DAYS) * less(this, 'buses')); const a = f.access[b.station], on = rs.boardings[b.station] ?? 0; if (a) add('buses', b.id, 2 * on * (a.byRoute[b.id] ?? 0) * b.fare * (st.ticket ? TICKET.bus : 1)); const own = localRiders(this, b); add('buses', b.id, own * b.fare); if (b.mode && b.mode !== 'bus') out.riders += own;
    }
    const way = lastPerMonth(this, r) + Object.keys(st.freight.terminals).filter((id) => this.graph.stations.get(id)?.region === r).length * GOODS_UPKEEP; if (way) cost('buses', 'last', way / DAYS); if (r === 'peninsula' && (st.ticket || st.live)) cost('stations', 'ticket', (TICKET.perMonth[st.ticket] + (st.live ? LIVE.perMonth : 0)) / DAYS);
    if (r === 'peninsula') { cost('stations', r, (Object.keys(st.hubs).length * HUB.perMonth) / DAYS); cost('buses', 'care', DELEGATE.perMonth[st.buses2.care] / DAYS); }
    for (const x of st.standing) if (x.region === r) cost('quests', x.quest, x.perMonth / DAYS);
    add('overhead', r, -spent.v * COSTS.overheadShare);
    // Overdrawn accounts pay interest too, at the same rate.
    add('interest', r, (-(rs.loan + Math.max(0, -rs.cash)) * this.loanRate(r) + Math.max(0, rs.cash - ECON.depositFrom) * econ(this).deposit) / 365);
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
    moneyDay(this, r); const rs = this.state.regions[r], limit = this.creditOf(r), seen = this.state.alerts.some((a) => a.region === r && a.msg.key.startsWith('alert.overdrawn') && monthIndex(a.day) === monthIndex(this.state.day));
    if (rs.cash < 0 && !seen) this.alert('critical', r, rs.loan < limit ? { key: 'alert.overdrawn2', args: { n: `@rm:${-Math.round(rs.cash)}` } } : { key: 'alert.overdrawnNoCredit' }, { kind: 'money', id: r });
  }
  loanRate(r: RegionId) { return LOAN.annualRate + econ(this).rate / 100 - (this.state.tools.cheapLoan.includes(r) ? 0.003 : 0) + (this.state.regions[r].trouble >= 2 ? TROUBLE.extraRate : 0); }
  /** Diesel price against the average: it swings over the years unless a contract fixes it. */
  dieselPrice() { return this.diesel0() * econ(this).diesel; }
  private diesel0() { const m = this.state.day / 365, ph = rand(this.state.seed, 'diesel', 0) * 6.28; return 1 + DIESEL.swing * (0.7 * Math.sin(m * 3.1 + ph) + 0.3 * Math.sin(m * 7.7 + 2 * ph)); }
  fuel() { return 1 + DIESEL.share * ((this.state.tools.fuelFixed > this.state.day ? 1 : this.dieselPrice()) - 1); }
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
    rs.entries = []; rs.days = []; moneyMonth(this, r, rs.reports.at(-1)!);
    this.alert('info', r, { key: 'alert.month', args: { month: monthIndex(this.state.day) } }, { kind: 'report', id: r });
  }
  alert(level: AlertLevel, region: RegionId, msg: Msg, target?: Alert['target']) { this.state.alerts.push({ day: this.state.day, level, region, msg, target }); }

  /** Track upkeep a month at the normal level. */
  trackCost(r: RegionId): number {
    let c = 0;
    for (const e of this.graph.edges.values())
      if (e.region === r && e.playable && e.status === 'open' && e.use !== 'none' && e.system === 'cable') c += e.km * CABLE.keepPerKm; else if (e.region === r && e.playable && e.status === 'open' && e.use !== 'none' && e.system !== 'road') c += e.km * e.tracks * (1 - ownerPays(this, e.id)) * (COSTS.trackPerKmMonth + (e.electrified ? COSTS.wirePerKmMonth : 0));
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
    const rank = (t: { tenure: string; until?: number }) => (t.tenure === 'owned' ? 2 : t.until ? 1 : 0), st = this.state, f = this.forecast(r);
    for (const s of this.services(r)) {
      const mine = this.trainsOf(s.id).sort((a, b) => rank(a) - rank(b)), need = f.shape[s.id]?.sets ?? 0;
      for (const t of mine) if (t.type !== s.stock) { t.service = null; if (t.status !== 'workshop') t.status = 'spare'; }
      const fit = mine.filter((t) => t.type === s.stock);
      // A train in the workshop keeps its place, and the spare that stands in for it is not one too many.
      const on = fit.filter((t) => t.status !== 'workshop'); while (on.length > need) { const t = on.shift()!; t.service = null; t.status = 'spare'; }
      const kept = fit.filter((t) => t.service);
      // Trains that were bought or hired for a term take over from those hired by the month, and trains of the own design from all others.
      for (let i = 0; i < kept.length; i++) if (!kept[i].design && kept[i].status !== 'workshop') { const own = st.trains.find((x) => x.region === r && x.type === s.stock && !x.service && x.status === 'spare' && (x.design || rank(kept[i]) === 0 && (x.maker || x.until))); if (own) { kept[i].service = null; kept[i].status = 'spare'; own.service = s.id; own.status = 'active'; kept[i] = own; } }
      for (const t of kept) t.cars = s.cars ?? STOCK[t.type].cars;
    }
    for (const s of this.services(r)) {
      let have = this.trainsOf(s.id).length; const need = f.shape[s.id]?.sets ?? 0;
      for (; have < need; have++) {
        let t = st.trains.find((x) => x.region === r && x.type === s.stock && !x.service && x.status === 'spare');
        if (!t) st.trains.push((t = makeTrain(st, st.nextId++, s.stock, r, nearestDepot(this.graph, st.depots, s), null, 'leased')));
        t.service = s.id; t.status = 'active'; t.cars = s.cars ?? STOCK[t.type].cars;
      }
    }
    st.trains = st.trains.filter((t) => !(t.region === r && t.tenure === 'leased' && !t.until && !t.service && t.status !== 'workshop'));    // hand back leased trains that are not needed
  }

  validate(s: ServiceSpec, fare?: Pick<FareTable, 'base' | 'perKm'>): Result {
    if (s.stops.length < 2) return no('twoStops');
    if (s.cars !== null && (s.cars < CARS.min || s.cars > CARS.max || !Number.isInteger(s.cars))) return no('cars', { min: CARS.min, max: CARS.max });
    if (new Set(s.stops).size !== s.stops.length) return no('repeatStop');
    if (!Number.isInteger(s.tripsPerDay) || s.tripsPerDay < 1 || s.tripsPerDay > TIMETABLE.sampleTripsMax) return no('trips', { max: TIMETABLE.sampleTripsMax });
    if (!(s.firstDep >= CALENDAR.dayStart && s.lastDep < 24 * 60 && s.firstDep <= s.lastDep)) return no('times');
    if (fare && !(fare.base >= 0 && fare.base <= FARE_LIMITS.baseMax && fare.perKm >= 0 && fare.perKm <= FARE_LIMITS.perKmMax)) return no('fares', { base: FARE_LIMITS.baseMax, km: FARE_LIMITS.perKmMax });
    for (const id of s.stops) {
      const st = this.graph.stations.get(id);
      if (!st || st.region !== s.region) return no('region');
      if (st.status !== 'open') return no('closed', { name: st.name });
      const k = STOCK[s.stock]; if (s.cars && s.cars > k.cars && !k.freight && s.cars * k.carM > this.platformM(id)) return no('platform', { name: st.name, m: this.platformM(id), need: s.cars * k.carM });
    }
    const way = this.graph.routeVia(s.stops, typeof wayOf(s.stock) === 'string' && wayOf(s.stock));
    if (!way) return no('noTrack');
    if (STOCK[s.stock].electric && !this.graph.routeVia(s.stops, true)) return no('noWire');
    if (way.steps.some((x) => x.edge.gaugeMm !== null && x.edge.gaugeMm !== (STOCK[s.stock].gauge ?? 1000))) return no('gauge');
    if (tooHeavy(this, s.region, s.stock)) return no('axle', { n: REGION_LIMIT[s.region]! });
    return trackRule(this, s) ?? OK;
  }

  editService(id: string, patch: Partial<Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep' | 'status' | 'stock' | 'stops' | 'cars' | 'peakExtra' | 'priority' | 'pass'>>, fare?: { base: number; perKm: number; offPeak?: number }): Result {
    const s = this.service(id); if (!s) return no('gone');
    const next = { ...s, ...patch };
    if (patch.peakExtra && !this.has('peak') || patch.priority && !this.has('priority') || patch.pass && !this.has('pass') || fare?.offPeak && !this.has('offPeak')) return no('skill');
    const v = this.validate(next, fare); if (!v.ok) return v;
    const changed = (['tripsPerDay', 'firstDep', 'lastDep', 'status', 'stock', 'cars', 'peakExtra', 'priority'] as const).some((k) => (next[k] || null) !== (s[k] || null)) || next.stops.join() !== s.stops.join();
    const src = { ...s.src }; if (next.tripsPerDay !== s.tripsPerDay) src.trips = 'invented'; if (next.stock !== s.stock) src.stock = 'invented'; if (next.status !== s.status) src.status = 'invented';
    const old = this.fare(s); if (fare && old && this.state.regions[s.region].trouble === 4 && (fare.base !== old.base || fare.perKm !== old.perKm)) return no('takeover');
    if (fare && old && (fare.base !== old.base || fare.perKm !== old.perKm || (fare.offPeak ?? 0) !== (old.offPeak ?? 0))) {
      // A fare table can be shared. Changing it for one service gives that service its own table.
      const shared = this.state.services.some((x) => x !== s && x.fare === s.fare);
      if (shared) { const f: FareTable = { id: `f${this.state.nextId++}`, region: s.region, ...fare, src: 'invented' }; this.state.fares.push(f); s.fare = f.id; } else Object.assign(old, fare, { src: 'invented' });
    }
    Object.assign(s, patch, { src }); this.choice();
    if (changed) { for (const b of this.state.buses) if (b.timedTo !== null && s.stops.includes(b.station) && !this.inStep(b)) this.alert('warning', s.region, { key: 'alert.outOfStep', args: { to: b.to, name: this.graph.stations.get(b.station)!.name } }, { kind: 'bus', id: b.id }); this.spend(s.region, s.id, COSTS.changeServiceFee); this.staff(s.region); }
    return OK;
  }

  addService(spec: { region: RegionId; stock: StockId; stops: string[]; tripsPerDay: number; base: number; perKm: number }): Result {
    const id = `own${this.state.nextId}`;
    const s: ServiceSpec = { id, region: spec.region, category: 'own', stock: spec.stock, stops: spec.stops, tripsPerDay: spec.tripsPerDay, firstDep: 360, lastDep: 1320, days: 127, cars: null, fare: `f-${id}`, status: 'running', src: { trips: 'invented', stops: 'invented', status: 'invented', stock: 'invented' } };
    const v = this.validate(s, spec); if (!v.ok) return v;
    this.state.nextId++; this.state.fares.push({ id: s.fare, region: s.region, base: spec.base, perKm: spec.perKm, src: 'invented' }); this.state.services.push(s);
    this.choice(); this.spend(s.region, id, COSTS.newServiceFee); this.staff(s.region);
    return { ok: true, id };
  }
  /** A goods train for a customer with a contract. It has no fare table. */
  addFreight(region: RegionId, stock: StockId, stops: string[], tripsPerDay: number): Result {
    const id = `own${this.state.nextId}`, s: ServiceSpec = { id, region, category: 'own', stock, stops, tripsPerDay, firstDep: 300, lastDep: 1260, days: 127, cars: null, fare: '', status: 'running', src: { trips: 'invented', stops: 'invented', status: 'invented', stock: 'invented' } };
    const v = this.validate(s); if (!v.ok) return v; this.state.nextId++; this.state.services.push(s); this.choice(); this.staff(region); return { ok: true, id };
  }
  removeService(id: string): Result {
    const s = this.service(id); if (!s || s.category !== 'own') return no('onlyOwn');
    for (const t of this.trainsOf(id)) { t.service = null; t.status = 'spare'; }
    this.state.services = this.state.services.filter((x) => x !== s); this.state.fares = this.state.fares.filter((f) => f.id !== s.fare);
    this.state.freight.deals = this.state.freight.deals.filter((d) => d.service !== id); delete this.state.regions[s.region].riders[id]; this.staff(s.region);
    return OK;
  }
  setUpkeep(r: RegionId, u: RegionState['upkeep']) { this.state.regions[r].upkeep = u; this.choice(); }
  // ---- buses ----
  /** The nearest named place, for stops and directions. */
  placeNear(p: [number, number]): string | null { let best: string | null = null, bd = 6; for (const x of this.places) { if (Math.abs(x.lat - p[1]) > 0.055 || Math.abs(x.lon - p[0]) > 0.055) continue; const d = haversineKm(p[0], p[1], x.lon, x.lat); if (d < bd) { bd = d; best = x.n; } } return best; }
  ideas(station: string): RouteIdea[] { return routeIdeas(this.graph, this.own(station), station, this.places, this.state.buses.filter((b) => b.station === station)); }
  addBus(station: string, idea: RouteIdea, trips: number, timed: boolean): Result {
    const s = this.graph.stations.get(station)!, st = this.state; if (st.buses.filter((b) => b.station === station).length >= BUS.maxRoutes) return no('busRoom', { max: BUS.maxRoutes });
    if (!Number.isInteger(trips) || trips < 1 || trips > BUS.tripsMax) return no('trips', { max: BUS.tripsMax }); if (idea.stops.length > 14) return no('busStops', { max: 14 }); if (st.regions[s.region].cash < BUS.setup) return no('noCash');
    const b: BusRoute = { id: `b${st.nextId++}`, region: s.region, station, to: idea.to, stops: idea.stops, km: idea.km, people: idea.people, trips, fare: BUS.fare, hold: BUS.holdDefault, status: 'running', timedTo: timed ? this.trainsAt(station).mark : null, follow: false, council: false, since: st.day, ...(idea.path ? { path: idea.path, narrow: idea.narrow } : {}), ...(idea.loop ? { loop: true } : {}), operator: 'own' };
    const spare = st.buses2.drivers - driversNeeded(this); st.buses.push(b); this.pay(s.region, 'buses', b.id, BUS.setup); this.crewUp(spare); this.bump(); this.choice(); return { ok: true, id: b.id };
  }
  editBus(id: string, p: Partial<Pick<BusRoute, 'trips' | 'fare' | 'status' | 'hold' | 'follow' | 'council' | 'hands'>> & { timed?: boolean }): Result {
    const b = this.state.buses.find((x) => x.id === id); if (!b) return no('gone'); const most = URBAN[b.mode ?? 'bus'].tripsMax;
    const trips = p.trips ?? b.trips, fare = p.fare ?? b.fare; if (!Number.isInteger(trips) || trips < 1 || trips > most) return no('trips', { max: most }); if (!(fare >= 0 && fare <= BUS.fareMax)) return no('busFare', { max: BUS.fareMax });
    if (p.hold !== undefined && p.hold !== b.hold && !this.has('connection') || p.follow && !this.has('follow') || p.council && !b.council && !this.has('councilShare')) return no('skill');
    if (p.hold !== undefined && !(p.hold >= 0 && p.hold <= BUS.holdMax)) return no('hold', { max: BUS.holdMax });
    if (p.council && !b.council) { if (this.state.buses.some((x) => x.council)) return no('oneCouncil'); if ((this.state.relations.state.Johor ?? 50) < 50) return no('relation'); }
    const { timed, ...rest } = p, was = b.trips, spare = this.state.buses2.drivers - driversNeeded(this); Object.assign(b, rest); this.crewUp(spare);
    if (timed === false) b.timedTo = null; else if (timed) { const m = this.trainsAt(b.station).mark; if (b.timedTo !== m) this.pay(b.region, 'buses', id, BUS.retime); b.timedTo = m; }
    if (was !== b.trips && !timed) this.pay(b.region, 'buses', id, BUS.retime);
    this.bump(); this.choice(); return OK;
  }
  /** New trips come with their own drivers. A shortage from people who left stays until the player hires. */
  crewUp(spare: number) { const b = this.state.buses2; b.drivers = Math.max(b.drivers, driversNeeded(this) + Math.min(0, spare)); }
  busCost(b: BusRoute) { return busCostPerMonth(b); }
  reached(b: Pick<BusRoute, 'stops'>) { return reached(this, b); }
  removeBus(id: string) { this.state.buses = this.state.buses.filter((b) => b.id !== id); this.bump(); this.choice(); }

  // ---- options that skills open ----
  useTool(tool: 'fuel' | 'school' | 'pool' | 'watch' | 'culvert' | 'strip' | 'reserveIn' | 'reserveOut', arg = ''): Result {
    const st = this.state, t = st.tools, r = st.regions.peninsula; if (!this.has(tool === 'pool' ? 'rapid' : tool === 'watch' ? 'bridgeWatch' : tool.startsWith('reserve') ? 'reserve' : tool)) return no('skill');
    if (tool === 'fuel') { if (t.fuelFixed > st.day) return no('already'); if (r.cash < 100_000) return no('noCash'); t.fuelFixed = st.day + 365; this.pay('peninsula', 'changes', 'fuel', 100_000); }
    if (tool === 'school') { if (r.cash < 40_000) return no('noCash'); t.schoolAt = arg; t.schoolUntil = st.day + 180; this.pay('peninsula', 'changes', arg, 40_000); }
    if (tool === 'pool') { t.pool = arg; this.pay('peninsula', 'works', arg, 250_000); }
    if (tool === 'watch') { t.watch = arg; this.pay('peninsula', 'works', arg, 30_000); }
    if (tool === 'culvert') { const e = this.graph.edges.get(arg); if (!e) return no('gone'); if (st.regions[e.region].cash < 60_000) return no('noCash'); let worst = { n: 101, id: arg }; for (const [id, c] of Object.entries(st.edgeCondition)) if (c.bridges && this.graph.edges.get(id)!.line === e.line) { c.bridges.known = Math.round(c.bridges.now); c.bridges.seen = st.day; if (c.bridges.known < worst.n) worst = { n: c.bridges.known, id }; } this.pay(e.region, 'works', arg, 60_000); this.alert('info', e.region, { key: 'alert.surveyed', args: { value: Math.min(100, worst.n), near: this.nearName(this.graph.edges.get(worst.id)!) } }, { kind: 'edge', id: worst.id }); }
    if (tool === 'strip') { const x = st.trains.find((y) => y.id === arg); if (!x || x.service || x.status !== 'spare' || x.tenure !== 'owned') return no('notSpare'); x.status = 'retired'; const q = st.regions[x.region]; q.parts = Math.min(CREWS[x.region].partsMax, q.parts + 6); }
    if (tool === 'reserveIn') { if (r.cash < 5_000_000) return no('noCash'); r.reserve += 5_000_000; this.post('peninsula', 'reserve', -5_000_000); }
    if (tool === 'reserveOut') { if (!r.reserve) return no('noCash'); this.post('peninsula', 'reserve', r.reserve); r.reserve = 0; }
    this.choice(); return OK;
  }
  /** Spends money. Repairs come out of the emergency reserve first. */
  pay(r: RegionId, cat: Category, ref: string, amount: number) {
    const rs = this.state.regions[r]; if (cat === 'repairs' && rs.reserve > 0) { const x = Math.min(rs.reserve, amount); rs.reserve -= x; this.post(r, 'reserve', x); }
    this.post(r, cat, -amount, ref);
  }
  lineIds() { return lineServices(this).map((s) => s.id); }
  borrow(r: RegionId, amount: number): Result {
    const rs = this.state.regions[r];
    if (!(amount > 0)) return no('amount');
    if (rs.loan + amount > this.creditOf(r)) return no('credit');
    rs.loan += amount; this.post(r, 'loan', amount); return OK;
  }
  repay(r: RegionId, amount: number): Result {
    const rs = this.state.regions[r], a = Math.min(amount, rs.loan);
    if (!(a > 0)) return no('noLoan');
    if (a > rs.cash) return no('noCash');
    rs.loan -= a; this.post(r, 'repayment', -a); return OK;
  }
  private spend(r: RegionId, ref: string, amount: number) { this.post(r, 'changes', -amount, ref); }
  post(r: RegionId, cat: Category, amount: number, ref: string = r) { const rs = this.state.regions[r]; rs.entries.push({ day: this.state.day, cat, ref, amount }); rs.cash += amount; }
}

/** All open stations on the way between two stations, in order: used to build a stopping service. */
export function stationsBetween(g: RailGraph, from: string, to: string, way: Way = false): string[] | null {
  const r = g.route(g.stations.get(from)!.node, g.stations.get(to)!.node, way);
  if (!r) return null;
  const out = [from];
  for (const st of r.steps) {
    const id = g.stationAtNode.get(st.forward ? st.edge.b : st.edge.a);
    if (id && g.stations.get(id)!.status === 'open' && g.stations.get(id)!.playable) out.push(id);
  }
  return out;
}

