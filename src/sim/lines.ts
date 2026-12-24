/** New lines: what a study compares, what they cost, and who pays. The building itself runs through projects.ts. */
import { COSTS, STOCK, wayOf } from '../config/balance';
import { BORNEO, CUSTOMERS, freightStock, GOODS, GOV } from '../config/m4b';
import { COACH, HUB, LINE_COST as C, LINES as L } from '../config/m4';
import { fits } from './gov';
import { AFTER, ALSO, BUS_FIRST, BUS_ONLY, CABLE, CORRIDORS, HARD, LOOPS } from '../config/m9';
import { WINTER } from '../config/m11';
import { priceOf, tonnesAt } from './freight';
import { big } from './mastery';
import type { Game, Result } from './game';
import { levelOf, regionOpen } from './progress';
import { REGION_LEVEL } from '../config/works';
import { setsNeeded } from './timetable';
import type { How, CaseId, CaseOption, LineData, LineId, MapChange, RouteId, RegionId, ServiceSpec, StockId } from './types';
import { laid, stopOf, nodeOf } from './world';

export const LINE_IDS: LineId[] = ['cross', 'mersing', 'pontian', 'dickson', 'melaka', 'sitiawan', 'tuaran', 'sipitang', 'kidurong', 'miri', 'serian', 'muar', 'kukup', 'masjidtanah', 'selangor', 'telukintan', 'kotatinggi', 'endau', 'kuantan', 'penawar', 'muadzam', 'kulim', 'gerik', 'jeli',
  'yongpeng', 'yongmuar', 'tangkak', 'tanahmerah', 'tapah', 'resort', 'rengit', 'senai', 'pelepas', 'rantau', 'tebrau', 'setia', 'coast', 'desaru', 'pengerang', 'sematan', 'samarahan', 'sibu', 'betong', 'selangau', 'lawas', 'belud', 'kudat', 'tamparuli', 'ranau', 'kundasang', 'sandakan', 'tawau', 'semporna'];
/** The lines that the acts of the story are about. The others are extra. */
export const STORY_IDS = LINE_IDS.filter((l) => L.act[l] !== 8);
export const regionOfLine = (g: Game, id: LineId): RegionId => lineData(g, id).region ?? 'peninsula';
/** Why a line cannot be started yet: another line has to be there first. Coaches can go on from other coaches; rails need rails. */
export const waitsFor = (g: Game, id: LineId, rail = false): LineId | null => {
  const n = lineData(g, id).needs, later = AFTER[id]; if (later && !builtAs(g, later).length && !builtAs(g, id).length) return later;
  return n && ![n, ...(ALSO[id] ?? [])].some((q) => builtAs(g, q).some((c) => c.how === 'rail' || !rail && (regionOfLine(g, id) === 'peninsula' || L.act[id] === 8))) ? n : null;
};
/** Why no railway may be built here now: a study ruled it out, or a bus has to run first. */
export const noRail = (g: Game, id: LineId): 'busOnly' | 'busFirst' | null => (BUS_ONLY[id] ? 'busOnly' : BUS_FIRST.includes(id) && !builtAs(g, id).length ? 'busFirst' : null);
/** What the railway that the study ruled out would cost at least. */
export const ruledOut = (id: LineId) => { const b = BUS_ONLY[id]!; return Math.round((b.km * (C.perKm.new + C.wirePerKm + b.hard * HARD.bridge)) / 1e8) * 1e8; };
/** Kilometres of a route where another line has laid track between the same two stops. They are used again, not built twice. */
export const sharedKm = (g: Game, id: LineId, route: RouteId) => { const l = lineData(g, id), r = l.routes[route]!; return r.parts_km.reduce((a, km, i) => a + (laid(g.net, [...g.graph.edges.keys()], id, i, r.parts.length) ? km : 0), 0); };
/** Track gauge of a new line. A line that goes on from another new one can differ from it, and then trains cannot run through. */
export const gaugeAt = (g: Game, id: LineId) => { const c = builtAs(g, id).find((x) => x.how === 'rail'); return c?.gauge ?? 1000; };
/** Everything new is metre gauge. A line that goes on from a standard-gauge one, which older saves can hold, keeps to that. */
export const gaugeFor = (g: Game, id: LineId): 1000 | 1435 => { const n = lineData(g, id).needs; return n && gaugeAt(g, n) === 1435 ? 1435 : 1000; };
export const lineData = (g: Game, id: LineId): LineData => g.net.lines![id];
export const lineName = (g: Game, id: LineId) => { const l = lineData(g, id); return `${g.graph.stations.get(l.start)?.name ?? LINE_IDS.flatMap((x) => lineData(g, x).stops).find((s) => s.id === l.start)!.name} – ${l.stops[l.stops.length - 1].name}`; };
/** How a line has been built so far. */
export const builtAs = (g: Game, id: LineId) => g.state.changes.filter((c): c is Extract<MapChange, { kind: 'addLine' }> => c.kind === 'addLine' && c.id === id);
/** Studies open with the act they belong to, or from its first level. */
export const lineOpen = (g: Game, id: LineId): boolean => {
  const a = L.act[id], x = g.state.acts, r = lineData(g, id).region; if (r) return regionOpen(g, r);
  return g.state.player.sandbox || (a === 8 ? x.won3 : a === 7 ? x.won6 : a === 3 ? x.won2 : g.state.act.won) !== null || levelOf(g.state.player.xp).level >= L.level[a as 2 | 3 | 7 | 8];
};
/** Why a line cannot be started yet. */
export const notOpen = (g: Game, id: LineId): Result => { const r = lineData(g, id).region, a = L.act[id]; return r ? g.no('regionFirst', { name: '@region.' + r, level: REGION_LEVEL[r] }) : g.no('actFirst', { n: a === 8 ? 4 : a, level: L.level[a as 2 | 3 | 7 | 8] }); };
export const railRoutes = (g: Game, id: LineId) => (['old', 'road', 'new', 'cable'] as RouteId[]).filter((r) => lineData(g, id).routes[r] && (r === 'cable') === lineData(g, id).coach && (!BUS_ONLY[id] || builtAs(g, id).some((c) => c.route === r)));
const howOf = (r: RouteId): How => (r === 'cable' ? 'cable' : 'rail');

/** New railways have overhead wire from the first day. Only a project agreed before that rule can say `wired: false`. */
export interface LinePlan { wired?: boolean; tracks?: 1 | 2; gauge?: 1000 | 1435 }
/** What building costs in all, before offers. Homes keep going up along a route that nobody has reserved. */
export function lineCost(g: Game, id: LineId, route: RouteId, plan: LinePlan = {}): number {
  const l = lineData(g, id), r = l.routes[route]!, held = g.state.lines[id]?.reserved, mine = held?.route === route, years = (mine ? held!.day : g.state.day) / 365, homes = r.homes * (1 + L.reserve.homesGrow * years) * (mine ? 1 - L.reserve.landOff : 1);
  if (route === 'cable') return Math.round((CABLE.fixed + r.km * CABLE.perKm + homes * C.home) / 1e5) * 1e5;
  const per = (C.perKm[route as 'old'] + r.dig * C.digPerM) * (plan.tracks === 2 ? 1 + C.secondTrack : 1) + (plan.wired === false ? 0 : C.wirePerKm * (plan.tracks ?? 1));
  return Math.round((1 - sharedKm(g, id, route) / r.km) * ((r.km * per + homes * C.home + r.rivers * C.river + r.roads * C.crossing + l.stops.length * C.stop) * (l.region ? BORNEO.ground * (plan.gauge === 1435 ? L.wide.cost : 1) : 1) + (l.region ? (r.wet ?? 0) * BORNEO.wetPerKm : 0) + ((r.tunnel ?? 0) * HARD.tunnel + (r.bridge ?? 0) * HARD.bridge) * (plan.tracks === 2 ? 1 + C.secondTrack : 1)) / 1e5) * 1e5;
}
export const coachCost = (g: Game, id: LineId, lanes: boolean) => COACH.setup + (lanes ? Math.round((lineData(g, id).routes.bus!.km * COACH.lanes.perKm) / 1e5) * 1e5 : 0);
/** Part of the bill carried by the federal and state governments. A better case and better relations raise it. */
export const govShare = (g: Game, riders: number, state: string, line?: LineId, goods = 0) => { const r = g.state.relations; return Math.min(L.share.max, Math.max(0.6, L.share.base + riders * L.share.perRider + goods * L.share.perTonne + (r.federal + (r.state[state] ?? 50) - 100) * L.share.relation + (line ? (fits(g, 'federal', line) + fits(g, state, line)) * GOV.perWant : 0))); };

/** Changes to the map that open a line. */
export function changesFor(g: Game, id: LineId, route: RouteId, how: How, plan: LinePlan = {}): MapChange[] {
  const l = lineData(g, id), day = g.state.day, out: MapChange[] = [];
  if (how === 'rail' && l.join.kind === 'edge' && !g.graph.stations.has(l.stops[0].id)) { const s = l.stops[0]; out.push({ day, kind: 'addStation', station: { ...stopOf(l, s.id, s.lon, s.lat), node: nodeOf(s.id) }, onEdge: l.join.at, atKm: l.join.km! }); }
  out.push({ day, kind: 'addLine', id, route, how, wired: how === 'rail' && plan.wired !== false, tracks: plan.tracks ?? 1, ...(plan.gauge === 1435 ? { gauge: 1435 as const } : {}) }); return out;
}
/** A first timetable for a line: all stops, evenly spread. */
export function firstService(g: Game, id: LineId, how: How, stock?: StockId): ServiceSpec {
  const l = lineData(g, id), through = how === 'rail' ? L.through[id].flatMap((n) => [...g.graph.stations.values()].find((s) => s.name === n && s.playable && s.status === 'open')?.id ?? []).reverse() : [l.start], stops = [...through, ...l.stops.slice(how === 'rail' ? 0 : l.stops.length - l.routes.bus!.parts.length).map((s) => s.id)];
  // An electric train needs wire all the way. Before the line is built, the stretch that exists already decides.
  const there = stops.filter((s) => g.graph.stations.has(s)), wire = there.length < 2 || !!g.graph.routeVia(there, true);
  stock ??= how === 'cable' ? 'cabin' : how !== 'rail' ? 'coach' : gaugeAt(g, id) === 1435 || gaugeFor(g, id) === 1435 ? 'stdDmu' : wire ? 'regionalEmu' : regionOfLine(g, id) === 'sabah' ? 'ruralRailcar' : 'shuttleDmu';
  return { id: 'try-' + id, region: regionOfLine(g, id), category: 'own', stock, stops, tripsPerDay: how === 'cable' ? CABLE.trips : (l.region ? L.borneoTrips : L.study.trips)[how], firstDep: 360, lastDep: 1320, days: 127, cars: null, fare: 'try', status: 'running', src: {} };
}
const TRY = (region: RegionId) => ({ id: 'try', region, base: 1.5, perKm: 0.11, src: 'invented' as const });
/** Every answer side by side, on the same assumptions: today's timetable, one all-stops service, feeder buses at the new stops, settled ridership. */
const answers = (g: Game, id: LineId): { id: CaseId; route: RouteId; how: How }[] => [{ id: 'coach', route: 'bus', how: 'coach' }, { id: 'lanes', route: 'bus', how: 'lanes' }, ...railRoutes(g, id).map((r) => ({ id: r as CaseId, route: r, how: howOf(r) }))];
const NOTHING: CaseOption = { id: 'nothing', cost: 0, agency: 0, minutes: 0, riders: 0, perYear: 0 };
/** Goods that customers would send over a new railway at a middling price, and what is left after running the trains and the two terminals. */
export function goodsFor(g: Game, id: LineId, route: RouteId): { tonnes: number; perYear: number } {
  const l = lineData(g, id); if (!l.region) return { tonnes: 0, perYear: 0 }; const names = new Set([...l.stops.map((s) => s.name), ...L.through[id]]), own = new Set(l.stops.map((s) => s.name)), r = l.routes[route]!, k = STOCK[freightStock(1000, true)]; let tonnes = 0, perYear = 0, trips = 0;
  for (const c of CUSTOMERS) if (names.has(c.from) && names.has(c.to) && (own.has(c.from) || own.has(c.to))) { const p = priceOf(c, 1), n = tonnesAt(c, p); tonnes += n; perYear += n * p; trips = Math.max(trips, Math.ceil(n / (GOODS.load[c.region] * Math.min(1, GOODS.softGrade / r.grade) ** 0.6 * GOODS.runDays))); }
  return { tonnes: Math.round(tonnes), perYear: tonnes ? perYear - trips * 2 * r.km * 365 * k.costPerTrainKm - 12 * k.leasePerMonth : 0 };
}
function weigh(g: Game, id: LineId, o: ReturnType<typeof answers>[number]): CaseOption | null {
  const l = lineData(g, id), base = g.forecast(regionOfLine(g, id)).demand, money = (d: typeof base) => Object.values(d.services).reduce((a, s) => a + s.revenue, 0), end = l.stops[l.stops.length - 1];
  const s = firstService(g, id, o.how), f = g.imagine(changesFor(g, id, o.route, o.how), s, TRY(s.region), Object.fromEntries(l.stops.map((x) => [x.id, L.study.feeders]))), sh = f.shape[s.id]; if (!sh) return null; const k = STOCK[s.stock], riders = f.demand.services[s.id]?.riders ?? 0, cost = o.how === 'rail' || o.how === 'cable' ? lineCost(g, id, o.route) : coachCost(g, id, o.how === 'lanes');
  const goods = o.how === 'rail' ? goodsFor(g, id, o.route) : { tonnes: 0, perYear: 0 }, run = sh.km * k.costPerTrainKm * 365 + (setsNeeded(sh.tripMin, s) * k.leasePerMonth + l.stops.length * COSTS.haltPerMonth + (o.how === 'rail' ? l.routes[o.route]!.km * COSTS.trackPerKmMonth : o.how === 'cable' ? l.routes.cable!.km * CABLE.keepPerKm : 0)) * 12, share = o.how === 'coach' ? 0 : o.how === 'lanes' ? COACH.lanes.share : govShare(g, riders, end.state, id, goods.tonnes);
  // Every answer is timed over the same stretch: from the far end to the station where the line leaves the network.
  const timed = f.timetable.trains.filter((t) => t.service === s.id).map((t) => Math.abs(t.stops.find((x) => x.station === l.start)!.arr - t.stops.find((x) => x.station === end.id)!.arr)), minutes = timed.reduce((a, x) => a + x, 0) / timed.length;
  return { id: o.id, cost, agency: Math.round(cost * (1 - share)), minutes: Math.round(minutes), riders: Math.round(riders), perYear: Math.round((money(f.demand) - money(base)) * 365 - run * (1 + COSTS.overheadShare) + goods.perYear), ...(goods.tonnes ? { goods: goods.tonnes } : {}) };
}
/** Every answer side by side, on the same assumptions: today's timetable, one all-stops service, feeder buses at the new stops, settled ridership. */
export const caseFor = (g: Game, id: LineId): CaseOption[] => [NOTHING, ...answers(g, id).map((o) => weigh(g, id, o)).filter((x) => !!x)];

export const studyDays = (g: Game) => Math.round(L.study.days * (1 - big(g, 'study')));
export function studyLine(g: Game, id: LineId): Result {
  const st = g.state, x = st.lines[id], r = regionOfLine(g, id); if (!lineOpen(g, id)) return notOpen(g, id); if (waitsFor(g, id)) return g.no('lineFirst', { name: lineName(g, waitsFor(g, id)!) }); if (x?.due) return g.no('already');
  if (st.regions[r].cash < L.study.cost) return g.no('noCash'); g.pay(r, 'projects', id, L.study.cost); st.lines[id] = { ...x, due: st.day + studyDays(g) }; g.choice(); return { ok: true };
}
/** Buys the right to a strip of land long before anything is built. It lapses after some years. */
export function reserveLine(g: Game, id: LineId, route: RouteId): Result {
  const st = g.state, x = st.lines[id] ?? {}; if (!lineData(g, id).routes[route] || route === 'bus' || route === 'cable' || lineData(g, id).coach) return g.no('gone'); if (x.reserved) return g.no('already'); if (builtAs(g, id).some((c) => c.how === 'rail')) return g.no('already');
  const n = reserveCost(g, id, route), r = regionOfLine(g, id); if (st.regions[r].cash < n) return g.no('noCash'); g.pay(r, 'projects', id, n); st.lines[id] = { ...x, reserved: { route, day: st.day } }; g.choice(); return { ok: true };
}
export const reserveCost = (g: Game, id: LineId, route: RouteId) => Math.round((lineData(g, id).routes[route]!.km * L.reserve.perKm * (g.has('landTrust') ? 0.8 : 1)) / 1e4) * 1e4;
/** Loops for overtaking on a line of the west coast (its id), or passing loops on the goods line to the port ('port'). They take some months. */
export const loopsReady = (g: Game, key: string) => (g.state.loops[key] ?? Infinity) <= g.state.day;
export function buildLoops(g: Game, key: string): Result {
  const st = g.state; if (st.loops[key] !== undefined) return g.no('already'); const n = key === 'port' ? LOOPS.port.cost : LOOPS.cost; if (key !== 'port' && !builtAs(g, key as LineId).some((c) => c.how === 'rail')) return g.no('gone');
  if (st.regions.peninsula.cash < n) return g.no('noCash'); g.pay('peninsula', 'projects', key, n); st.loops[key] = st.day + LOOPS.days; g.choice(); return { ok: true };
}
/** Rules for trains, not for tracks: an express on the west coast needs somewhere to overtake, and people ride to the port only once trains can pass each other there. */
export function trackRule(g: Game, s: ServiceSpec): Result | null {
  if (!s.fare || s.status !== 'running' || STOCK[s.stock].freight || s.region !== 'peninsula') return null; const way = g.graph.routeVia(s.stops); if (!way) return null;
  if (way.steps.some((x) => x.edge.id.split('+')[0] === LOOPS.port.edge && x.edge.tracks < 2) && s.stops.some((x) => g.graph.stations.get(x)?.name === 'Tanjung Pelepas') && !loopsReady(g, 'port')) return g.no('portLoops');
  for (const id of CORRIDORS[2]) {
    if (!builtAs(g, id).some((c) => c.how === 'rail') || loopsReady(g, id)) continue; const mine = way.steps.filter((x) => x.edge.id.startsWith(`L-${id}-`)); if (!mine.length || mine.some((x) => x.edge.tracks > 1)) continue;
    const over = new Set(mine.flatMap((x) => [x.edge.a, x.edge.b])), skipped = lineData(g, id).stops.filter((x) => over.has(g.graph.stations.get(x.id)?.node ?? '') && !s.stops.includes(x.id));
    if (skipped.some((x) => g.state.services.some((o) => o.id !== s.id && o.status === 'running' && o.stops.includes(x.id) && wayless(o.stock)))) return g.no('expressLoops', { name: lineName(g, id) });
  }
  return null;
}
function portLoops(g: Game) {
  const P = LOOPS.port, [lon, lat] = [103.6, 1.45]; if (g.graph.edges.get(P.edge)?.tracks === 1) P.at.forEach((atKm, i) => { const id = `port-loop${i + 1}`; g.state.changes.push({ day: g.state.day, kind: 'addStation', onEdge: P.edge, atKm, station: { id, name: `Passing loop ${i + 1}`, region: 'peninsula', node: nodeOf(id), lon, lat, kind: 'halt', status: 'proposed', loop: true, state: 'Johor', district: 'Johor Bahru', pop1: 0, pop3: 0, pop8: 0, playable: false, src: { name: 'invented', kind: 'invented', status: 'invented', position: 'invented', population: 'invented', loop: 'invented' } } }); });
  g.remap();
}
const wayless = (k: StockId) => typeof wayOf(k) === 'boolean';
export function linesDay(g: Game) {
  if (g.state.loops.port !== undefined && loopsReady(g, 'port') && !g.graph.stations.has('port-loop1')) portLoops(g);
  for (const [k, d] of Object.entries(g.state.loops)) if (d === g.state.day) g.alert('warning', 'peninsula', { key: k === 'port' ? 'alert.portLoops' : 'alert.lineLoops', args: { name: k === 'port' ? '' : lineName(g, k as LineId) } }, { kind: 'line', id: k === 'port' ? 'pelepas' : k as LineId });
  for (const id of LINE_IDS) {
    const x = g.state.lines[id]; if (!x) continue;
    if (x.due !== undefined && g.state.day >= x.due) {
      // One answer a day, so that the calendar does not stumble.
      const list = answers(g, id), n = (x.part ??= []).length; if (n < list.length) { x.part.push(weigh(g, id, list[n]) ?? { ...NOTHING, id: list[n].id }); if (n + 1 < list.length) continue; }
      x.study = [NOTHING, ...x.part.filter((o) => o.cost > 0)]; delete x.due; delete x.part; g.alert('warning', regionOfLine(g, id), { key: 'alert.study', args: { name: lineName(g, id) } }, { kind: 'line', id }); }
    if (x.reserved && g.state.day - x.reserved.day > L.reserve.years * 365) { delete x.reserved; g.alert('warning', regionOfLine(g, id), { key: 'alert.reserveEnd', args: { name: lineName(g, id) } }, { kind: 'line', id }); }
  }
}
/** Trains that wait for each other at one station. */
export function setHub(g: Game, id: string, on: boolean): Result {
  const st = g.state, n = st.services.filter((s) => s.status === 'running' && s.fare && s.stops.includes(id)).length; if (!on) { delete st.hubs[id]; g.bump(); g.choice(); return { ok: true }; }
  if (st.hubs[id]) return g.no('already'); if (st.act.won === null && !g.has('clockface')) return g.no('skill'); if (n < 2) return g.no('hubServices'); if (st.regions[g.graph.stations.get(id)!.region].cash < HUB.setup) return g.no('noCash');
  g.pay(g.graph.stations.get(id)!.region, 'changes', id, HUB.setup); st.hubs[id] = true; g.bump(); g.choice(); return { ok: true };
}

/** A planned winter closure on the coast, with buses in place of the trains. */
export function setWinter(g: Game, id: LineId, on: boolean): Result { if (!WINTER.lines.includes(id) || !builtAs(g, id).some((c) => c.how === 'rail')) return g.no('gone'); if (on) g.state.winter[id] = true; else delete g.state.winter[id]; g.bump(); g.choice(); return { ok: true }; }
