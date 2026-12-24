/** New lines: what a study compares, what they cost, and who pays. The building itself runs through projects.ts. */
import { COSTS, STOCK } from '../config/balance';
import { COACH, HUB, LINE_COST as C, LINES as L } from '../config/m4';
import type { Game, Result } from './game';
import { levelOf } from './progress';
import { setsNeeded } from './timetable';
import type { CaseId, CaseOption, LineData, LineId, MapChange, RouteId, ServiceSpec, StockId } from './types';
import { stopOf, nodeOf } from './world';

export const LINE_IDS: LineId[] = ['cross', 'mersing', 'pontian', 'dickson', 'melaka', 'sitiawan'];
export const lineData = (g: Game, id: LineId): LineData => g.net.lines![id];
export const lineName = (g: Game, id: LineId) => { const l = lineData(g, id); return `${g.graph.stations.get(l.start)!.name} – ${l.stops[l.stops.length - 1].name}`; };
/** How a line has been built so far. */
export const builtAs = (g: Game, id: LineId) => g.state.changes.filter((c): c is Extract<MapChange, { kind: 'addLine' }> => c.kind === 'addLine' && c.id === id);
/** Studies open with the act they belong to, or from its first level. */
export const lineOpen = (g: Game, id: LineId) => { const a = L.act[id], p = g.state.player; return p.sandbox || (a === 2 ? g.state.act.won !== null : g.state.acts.won2 !== null) || levelOf(p.xp).level >= L.level[a]; };
export const railRoutes = (g: Game, id: LineId) => (['old', 'road', 'new'] as RouteId[]).filter((r) => lineData(g, id).routes[r]);

export interface LinePlan { wired?: boolean; tracks?: 1 | 2 }
/** What building costs in all, before offers. Homes keep going up along a route that nobody has reserved. */
export function lineCost(g: Game, id: LineId, route: RouteId, plan: LinePlan = {}): number {
  const l = lineData(g, id), r = l.routes[route]!, held = g.state.lines[id]?.reserved, mine = held?.route === route, years = (mine ? held!.day : g.state.day) / 365, homes = r.homes * (1 + L.reserve.homesGrow * years) * (mine ? 1 - L.reserve.landOff : 1);
  const per = (C.perKm[route as 'old'] + r.dig * C.digPerM) * (plan.tracks === 2 ? 1 + C.secondTrack : 1) + (plan.wired ? C.wirePerKm * (plan.tracks ?? 1) : 0);
  return Math.round((r.km * per + homes * C.home + r.rivers * C.river + r.roads * C.crossing + l.stops.length * C.stop) / 1e5) * 1e5;
}
export const coachCost = (g: Game, id: LineId, lanes: boolean) => COACH.setup + (lanes ? Math.round((lineData(g, id).routes.bus!.km * COACH.lanes.perKm) / 1e5) * 1e5 : 0);
/** Part of the bill carried by the federal and state governments. A better case and better relations raise it. */
export const govShare = (g: Game, riders: number, state: string) => { const r = g.state.relations; return Math.min(L.share.max, Math.max(0.6, L.share.base + riders * L.share.perRider + (r.federal + (r.state[state] ?? 50) - 100) * L.share.relation)); };

/** Changes to the map that open a line. */
export function changesFor(g: Game, id: LineId, route: RouteId, how: 'rail' | 'coach' | 'lanes', plan: LinePlan = {}): MapChange[] {
  const l = lineData(g, id), day = g.state.day, out: MapChange[] = [];
  if (how === 'rail' && l.join.kind === 'edge' && !g.graph.stations.has(l.stops[0].id)) { const s = l.stops[0]; out.push({ day, kind: 'addStation', station: { ...stopOf(l, s.id, s.lon, s.lat), node: nodeOf(s.id) }, onEdge: l.join.at, atKm: l.join.km! }); }
  out.push({ day, kind: 'addLine', id, route, how, wired: !!plan.wired, tracks: plan.tracks ?? 1 }); return out;
}
/** A first timetable for a line: all stops, evenly spread. */
export function firstService(g: Game, id: LineId, how: 'rail' | 'coach' | 'lanes', stock: StockId = how === 'rail' ? 'shuttleDmu' : 'coach'): ServiceSpec {
  const l = lineData(g, id), through = how === 'rail' ? L.through[id].map((n) => [...g.graph.stations.values()].find((s) => s.name === n && s.playable)!.id).reverse() : [l.start], stops = [...through, ...l.stops.slice(how === 'rail' ? 0 : l.stops.length - l.routes.bus!.parts.length).map((s) => s.id)];
  return { id: 'try-' + id, region: 'peninsula', category: 'own', stock, stops, tripsPerDay: L.study.trips[how], firstDep: 360, lastDep: 1320, days: 127, cars: null, fare: 'try', status: 'running', src: {} };
}
const TRY = { id: 'try', region: 'peninsula' as const, base: 1.5, perKm: 0.11, src: 'invented' as const };
/** Every answer side by side, on the same assumptions: today's timetable, one all-stops service, feeder buses at the new stops, settled ridership. */
const answers = (g: Game, id: LineId): { id: CaseId; route: RouteId; how: 'rail' | 'coach' | 'lanes' }[] => [{ id: 'coach', route: 'bus', how: 'coach' }, { id: 'lanes', route: 'bus', how: 'lanes' }, ...(lineData(g, id).coach ? [] : railRoutes(g, id).map((r) => ({ id: r as CaseId, route: r, how: 'rail' as const })))];
const NOTHING: CaseOption = { id: 'nothing', cost: 0, agency: 0, minutes: 0, riders: 0, perYear: 0 };
function weigh(g: Game, id: LineId, o: ReturnType<typeof answers>[number]): CaseOption | null {
  const l = lineData(g, id), base = g.forecast('peninsula').demand, money = (d: typeof base) => Object.values(d.services).reduce((a, s) => a + s.revenue, 0), end = l.stops[l.stops.length - 1];
  const s = firstService(g, id, o.how), f = g.imagine(changesFor(g, id, o.route, o.how), s, TRY, Object.fromEntries(l.stops.map((x) => [x.id, L.study.feeders]))), sh = f.shape[s.id]; if (!sh) return null; const k = STOCK[s.stock], riders = f.demand.services[s.id]?.riders ?? 0, cost = o.how === 'rail' ? lineCost(g, id, o.route) : coachCost(g, id, o.how === 'lanes');
  const run = sh.km * k.costPerTrainKm * 365 + (setsNeeded(sh.tripMin, s) * k.leasePerMonth + l.stops.length * COSTS.haltPerMonth + (o.how === 'rail' ? l.routes[o.route]!.km * COSTS.trackPerKmMonth : 0)) * 12, share = o.how === 'coach' ? 0 : o.how === 'lanes' ? COACH.lanes.share : govShare(g, riders, end.state);
  // Every answer is timed over the same stretch: from the far end to the station where the line leaves the network.
  const timed = f.timetable.trains.filter((t) => t.service === s.id).map((t) => Math.abs(t.stops.find((x) => x.station === l.start)!.arr - t.stops.find((x) => x.station === end.id)!.arr)), minutes = timed.reduce((a, x) => a + x, 0) / timed.length;
  return { id: o.id, cost, agency: Math.round(cost * (1 - share)), minutes: Math.round(minutes), riders: Math.round(riders), perYear: Math.round((money(f.demand) - money(base)) * 365 - run * (1 + COSTS.overheadShare)) };
}
/** Every answer side by side, on the same assumptions: today's timetable, one all-stops service, feeder buses at the new stops, settled ridership. */
export const caseFor = (g: Game, id: LineId): CaseOption[] => [NOTHING, ...answers(g, id).map((o) => weigh(g, id, o)).filter((x) => !!x)];

export function studyLine(g: Game, id: LineId): Result {
  const st = g.state, x = st.lines[id]; if (!lineOpen(g, id)) return g.no('actFirst', { n: L.act[id], level: L.level[L.act[id]] }); if (x?.due) return g.no('already');
  if (st.regions.peninsula.cash < L.study.cost) return g.no('noCash'); g.pay('peninsula', 'projects', id, L.study.cost); st.lines[id] = { ...x, due: st.day + L.study.days }; g.choice(); return { ok: true };
}
/** Buys the right to a strip of land long before anything is built. It lapses after some years. */
export function reserveLine(g: Game, id: LineId, route: RouteId): Result {
  const st = g.state, x = st.lines[id] ?? {}; if (!lineData(g, id).routes[route] || route === 'bus' || lineData(g, id).coach) return g.no('gone'); if (x.reserved) return g.no('already'); if (builtAs(g, id).some((c) => c.how === 'rail')) return g.no('already');
  const n = reserveCost(g, id, route); if (st.regions.peninsula.cash < n) return g.no('noCash'); g.pay('peninsula', 'projects', id, n); st.lines[id] = { ...x, reserved: { route, day: st.day } }; g.choice(); return { ok: true };
}
export const reserveCost = (g: Game, id: LineId, route: RouteId) => Math.round((lineData(g, id).routes[route]!.km * L.reserve.perKm * (g.has('landTrust') ? 0.8 : 1)) / 1e4) * 1e4;
export function linesDay(g: Game) {
  for (const id of LINE_IDS) {
    const x = g.state.lines[id]; if (!x) continue;
    if (x.due !== undefined && g.state.day >= x.due) {
      // One answer a day, so that the calendar does not stumble.
      const list = answers(g, id), n = (x.part ??= []).length; if (n < list.length) { x.part.push(weigh(g, id, list[n]) ?? { ...NOTHING, id: list[n].id }); if (n + 1 < list.length) continue; }
      x.study = [NOTHING, ...x.part.filter((o) => o.cost > 0)]; delete x.due; delete x.part; g.alert('warning', 'peninsula', { key: 'alert.study', args: { name: lineName(g, id) } }, { kind: 'line', id }); }
    if (x.reserved && g.state.day - x.reserved.day > L.reserve.years * 365) { delete x.reserved; g.alert('warning', 'peninsula', { key: 'alert.reserveEnd', args: { name: lineName(g, id) } }, { kind: 'line', id }); }
  }
}
/** Trains that wait for each other at one station. */
export function setHub(g: Game, id: string, on: boolean): Result {
  const st = g.state, n = st.services.filter((s) => s.status === 'running' && s.fare && s.stops.includes(id)).length; if (!on) { delete st.hubs[id]; g.bump(); g.choice(); return { ok: true }; }
  if (st.hubs[id]) return g.no('already'); if (st.act.won === null && !g.has('clockface')) return g.no('skill'); if (n < 2) return g.no('hubServices'); if (st.regions.peninsula.cash < HUB.setup) return g.no('noCash');
  g.pay('peninsula', 'changes', id, HUB.setup); st.hubs[id] = true; g.bump(); g.choice(); return { ok: true };
}
