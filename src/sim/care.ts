/** Failures, repairs and planned work. Each day has a morning (what breaks) and an evening (what gets repaired). */
import { DELAY, MAINTENANCE, STOCK } from '../config/balance';
import { CONDITION } from '../config/balance';
import { CREWS, FAULTS, METHODS, PARTS, PROTECT, WORKS } from '../config/works';
import { WINTER } from '../config/m11';
import { PIECE_EFFECT } from '../config/m3';
import { runoffAt } from './develop';
import { DEAL6 } from '../config/m6';
import { partsFactor } from './building';
import { faultsOf, holds } from './fleet';
import { cableEdges, cableStops, slideEdges } from './cable';
import { voltSlow } from './volt';
import { calendarMonth, dayOfMonth, weekday } from './calendar';
import { less } from './mastery';
import type { Game, Result } from './game';
import { rand } from './rng';
import type { Train } from './timetable';
import type { Condition, Edge, Fault, FaultKind, LineId, Msg, Part, RegionId, Work, WorkMethod, WorkType } from './types';

const PARTS_OF: Part[] = ['track', 'signals', 'wire', 'bridges'];
/** Risk of failure against the risk at the reference condition. Never zero. */
export const hazard = (condition: number) => FAULTS.floor + (1 - FAULTS.floor) * Math.exp((FAULTS.at - condition) / FAULTS.scale);

export interface Disruption {
  /** Sections no train can pass; 'wire' stops electric trains only. */
  blocked: Map<string, 'all' | 'wire'>;
  /** Longest delay in minutes to each train passing. */
  slow: Map<string, number>;
  /** Services with a broken-down train today, and the minutes it is stuck. */
  stranded: Map<string, number>;
  buses: Set<string>; any: boolean;
}

/** Repairs and work that have a crew today. Repairs go first, then work in the order it was booked. */
export function staffed(g: Game, r: RegionId): Set<string> {
  const st = g.state, out = new Set<string>(); let left = st.regions[r].crews;
  for (const f of st.faults) if (f.region === r && f.part !== 'train' && !f.heldBy && left > 0) { out.add(f.id); left--; }
  for (const w of st.works) if (w.region === r && left > 0) { out.add(w.id); left--; }
  return out;
}
export const crewsFree = (g: Game, r: RegionId) => Math.max(0, g.state.regions[r].crews - g.state.faults.filter((f) => f.region === r && f.part !== 'train' && !f.heldBy).length - g.state.works.filter((w) => w.region === r).length);

export function disruption(g: Game, r: RegionId): Disruption {
  const st = g.state, d: Disruption = { blocked: new Map(), slow: new Map(), stranded: new Map(), buses: new Set(), any: false };
  for (const f of st.faults) {
    if (f.region !== r) continue;
    if (f.part === 'train') { const t = st.trains.find((x) => x.id === f.at); if (t?.service && f.day === st.day) d.stranded.set(t.service, FAULTS.stranded * (g.has('spareRota') ? 0.45 : 1) * (g.has('rapid') ? 0.6 : 1)); continue; }
    const k = FAULTS.kinds[f.kind], e = g.graph.edges.get(f.at)!;
    if (k.blocks && !(e.tracks >= 2 && g.has('singleLine') && f.kind !== 'wireDown' && f.kind !== 'crossing')) { d.blocked.set(f.at, f.kind === 'wireDown' ? 'wire' : 'all'); if (f.buses) d.buses.add(f.at); }
    else d.slow.set(f.at, Math.max(d.slow.get(f.at) ?? 0, k.blocks ? 14 : k.slowMin));
  }
  const crew = st.works.length ? staffed(g, r) : null;
  for (const w of st.works) if (w.region === r && w.method !== 'night' && crew!.has(w.id) && (w.method === 'full' || weekday(st.day) >= 5)) { d.blocked.set(w.edge, 'all'); if (w.buses) d.buses.add(w.edge); }
  for (const p of st.projects) if (p.region === r && (p.kind === 'double' || p.kind === 'wire') && p.stage === 'build' && p.method === 'close' && !p.ask) { d.blocked.set(p.at, 'all'); d.buses.add(p.at); }
  for (const [id, e] of cableEdges(g, r)) if (cableStops(g, id)) { d.blocked.set(e, 'all'); d.buses.add(e); }
  for (const e of slideEdges(g, r)) d.blocked.set(e, 'all');
  for (const e of winterEdges(g, r)) { d.blocked.set(e, 'all'); d.buses.add(e); }
  for (const [e, min] of Object.entries(voltSlow(g, r))) d.slow.set(e, (d.slow.get(e) ?? 0) + min);
  d.any = !!(d.blocked.size || d.slow.size || d.stranded.size);
  return d;
}

/** Splits a train at closed sections: it turns back at the last stop before one, and another starts after it. */
export function piecesOf(t: Train, closed: (edge: string) => boolean): Train[] {
  if (!t.legs.some((l) => closed(l.step.edge.id))) return [t];
  const out: Train[] = []; let leg = 0, from = 0, cur: { a: number; s: number } | null = null;
  const flush = (endLeg: number, endStop: number) => {
    if (!cur) return;
    const legs = t.legs.slice(cur.a, endLeg), first = legs[0].sec;
    out.push({ ...t, id: out.length ? `${t.id}~${out.length}` : t.id, legs: legs.map((l) => ({ ...l, sec: l.sec - first })), start: legs[0].enter, end: legs[legs.length - 1].leave, stops: t.stops.slice(cur.s, endStop + 1) });
    cur = null;
  };
  for (let s = 1; s < t.stops.length; s++) {
    from = leg; while (leg < t.legs.length && t.legs[leg].leave < t.stops[s].arr - 1e-9) leg++; leg++;
    if (t.legs.slice(from, leg).some((l) => closed(l.step.edge.id))) flush(from, s - 1); else cur ??= { a: from, s: s - 1 };
  }
  flush(leg, t.stops.length - 1);
  return out;
}

/** What a failure in this part would be called, and why it happened. */
function describe(g: Game, e: Edge, part: Part, c: Condition, weak: boolean): Pick<Fault, 'kind' | 'cause' | 'avoid'> {
  const st = g.state, wet = DELAY.monsoon[e.region][calendarMonth(st.day)] > 0.015, u = rand(st.seed, 'kind', st.day, e.id);
  const kind: FaultKind = part === 'track' ? 'brokenRail' : part === 'signals' ? 'signalFault' : part === 'wire' ? 'wireDown' : weak || !wet || u < 0.5 ? 'washout' : u < 0.8 ? 'flood' : 'landslide';
  const cause: Msg = { key: `cause.${weak ? 'weak' : kind}` }, value = Math.round(c.now);
  const avoid: Msg = weak ? { key: 'avoid.weak' } : c.known === null ? { key: 'avoid.inspect', args: { value } } : c.now < 65 ? { key: 'avoid.condition', args: { value } } : part === 'bridges' && !protectedBy(g, e.id, 'drains') ? { key: 'avoid.drains', args: { value } } : { key: 'avoid.luck', args: { value } };
  return { kind, cause, avoid };
}
export const protectedBy = (g: Game, edge: string, how: 'drains' | 'ultrasonic' | 'clearing') => (g.state.protect[edge]?.[how] ?? -1) >= g.state.day;

/** Coast lines that the player closes from November to January. No train runs, so no train is caught by a washout. */
export const winterShut = (g: Game, edge: string, day = g.state.day) => { const m = /^L-(\w+)-/.exec(edge); return !!m && !!g.state.winter[m[1] as LineId] && WINTER.months.includes(calendarMonth(day)); };
export const winterEdges = (g: Game, r: RegionId) => (r === 'peninsula' && Object.keys(g.state.winter).length ? [...g.graph.edges.keys()].filter((e) => winterShut(g, e)) : []);
/** Chance that a part of a section fails on a given day. */
export function edgeRisk(g: Game, e: Edge, part: Part, day = g.state.day): number {
  const st = g.state, c = st.edgeCondition[e.id][part]; if (!c || winterShut(g, e.id, day)) return 0;
  const weak = part === 'bridges' && st.weak[e.id];
  let p = (FAULTS.perKmYear[part] * (weak ? Math.max(FAULTS.weakKm, e.km) : e.km) * hazard(c.now)) / 365;
  if (part === 'bridges') p *= (0.4 + FAULTS.rain * DELAY.monsoon[e.region][calendarMonth(day)]) * (weak ? FAULTS.weakSpot : 1) * (protectedBy(g, e.id, 'drains') ? PROTECT.drains : 1) * (g.drained(e) ? PIECE_EFFECT.drainage : 1) * runoffAt(g, g.nearStation(e));
  if (part === 'track' && protectedBy(g, e.id, 'ultrasonic')) p *= PROTECT.ultrasonic;
  if ((part === 'wire' || part === 'signals') && protectedBy(g, e.id, 'clearing')) p *= PROTECT.clearing;
  return p;
}
const breaks = (g: Game, e: Edge, part: Part, day: number) => rand(g.state.seed, 'fault', day, e.id + part) < edgeRisk(g, e, part, day);

export function startFault(g: Game, e: Edge, part: Part): Fault {
  const st = g.state, c = st.edgeCondition[e.id][part]!, d = describe(g, e, part, c, part === 'bridges' && !!st.weak[e.id]), k = FAULTS.kinds[d.kind], rs = st.regions[e.region];
  let days = k.days * (part === 'signals' ? (st.quests.flags.signalSkill ? 0.5 : 1) * (g.has('signalSpares') ? 0.85 : 1) * (st.quests.flags.teaching && st.quests.flags.teaching > st.day ? 1.15 : 1) : 1);
  if (k.blocks && g.nearPool(e)) days *= 0.7;
  if (rs.parts > 0) rs.parts--; else days += FAULTS.noParts;
  const f: Fault = { id: `f${st.nextId++}`, day: st.day, region: e.region, kind: d.kind, part, at: e.id, left: Math.max(1, Math.round(days)), cost: k.cost, steady: false, buses: k.blocks, condition: Math.round(c.now), known: c.known, cause: d.cause, avoid: d.avoid };
  st.faults.push(f); g.pay(e.region, 'repairs', e.id, k.cost);
  st.tools.types[d.kind] = (st.tools.types[d.kind] ?? 0) + 1;
  const mine = rs.autoCare && !g.focus(e.id);
  g.alert(k.blocks && !mine ? 'warning' : 'info', e.region, { key: 'alert.fault', args: { kind: '@fault.' + d.kind, line: e.line || '@line.some', near: g.nearName(e), days: f.left } }, { kind: 'edge', id: e.id });
  return f;
}

export function morning(g: Game) {
  const st = g.state, day = st.day;
  for (const r of ['peninsula', 'sabah', 'sarawak'] as RegionId[]) {
    const rs = st.regions[r];
    for (const o of rs.partsOnOrder) if (o.day <= day) rs.parts = Math.min(CREWS[r].partsMax, rs.parts + o.n);
    rs.partsOnOrder = rs.partsOnOrder.filter((o) => o.day > day);
    if (rs.autoCare && rs.parts + rs.partsOnOrder.reduce((a, o) => a + o.n, 0) < CREWS[r].partsMax * 0.35 && rs.cash > 0) orderParts(g, r);
  }
  const busy = new Set(st.faults.map((f) => f.at));
  for (const [id, c] of Object.entries(st.edgeCondition)) {
    const e = g.graph.edges.get(id)!; if (busy.has(id)) continue;
    for (const part of PARTS_OF) if (c[part] && breaks(g, e, part, day)) { startFault(g, e, part); break; }
    // The same dice for the day after tomorrow, so the warning is right unless somebody clears the drains first.
    if (c.bridges && g.has('weather') && breaks(g, e, 'bridges', day + 2)) g.alert('warning', e.region, { key: 'alert.rain', args: { line: e.line || '@line.some', near: g.nearName(e) } }, { kind: 'edge', id });
  }
  for (const t of st.trains) {
    if (t.status !== 'active' || rand(st.seed, 'breakdown', day, t.id) >= FAULTS.perTrainDay * hazard(t.condition.now) * faultsOf(t) * (t.cars / STOCK[t.type].cars)) continue;
    const k = FAULTS.kinds.trainFault, rs = st.regions[t.region]; let days = k.days * (g.has('partsShelf') ? 0.67 : 1) * (g.has('nightShop') ? 0.9 : 1) * (1 - holds(g, 'shop')) * DEAL6.knowShop ** Math.min(4, st.fleet.know);
    if (rs.parts > 0) rs.parts--; else days += FAULTS.noParts;
    st.faults.push({ id: `f${st.nextId++}`, day, region: t.region, kind: 'trainFault', part: 'train', at: t.id, left: Math.max(1, Math.round(days)), cost: k.cost, steady: false, buses: false, condition: Math.round(t.condition.now), known: t.condition.known, cause: { key: 'cause.trainFault' }, avoid: { key: t.condition.now < 65 ? 'avoid.train' : 'avoid.luck', args: { value: Math.round(t.condition.now) } } });
    t.status = 'workshop'; st.tools.types[t.type] = (st.tools.types[t.type] ?? 0) + 1; if (!(t.cover! > day)) g.pay(t.region, 'repairs', t.id, k.cost * (g.has('nightShop') ? 1.1 : 1));
    const spare = st.trains.find((x) => x.region === t.region && x.type === t.type && x.status === 'spare' && !x.service);
    if (spare) { spare.service = t.service; spare.status = 'active'; spare.cars = t.cars; }
    else if (g.shortOf(t.service!) > 0) g.alert('info', t.region, { key: 'alert.noTrain', args: { id: t.id.toUpperCase() } }, { kind: 'service', id: t.service! });
  }
  if (dayOfMonth(day) === 3) for (const r of ['peninsula', 'sabah'] as RegionId[]) if (st.regions[r].autoCare) autoPlan(g, r);
}

export function evening(g: Game) {
  const st = g.state, wd = weekday(st.day), done: Fault[] = [];
  for (const r of ['peninsula', 'sabah', 'sarawak'] as RegionId[]) {
    if (!st.faults.some((f) => f.region === r) && !st.works.some((w) => w.region === r)) continue;
    const crew = staffed(g, r);
    for (const f of st.faults) if (f.region === r && !f.heldBy && (f.part === 'train' || crew.has(f.id))) { f.left -= f.steady ? 1 / FAULTS.steady.days : 1; if (f.left <= 0.01) done.push(f); }
    for (const w of [...st.works]) if (w.region === r && crew.has(w.id) && (w.method !== 'weekend' || wd >= 5)) { w.left--; if (w.left <= 0) finishWork(g, w); }
  }
  for (const f of done) endFault(g, f);
  st.past = st.past.filter((p) => p.day > st.day - FAULTS.history);
}
export function endFault(g: Game, f: Fault) {
  const st = g.state; st.faults = st.faults.filter((x) => x !== f);
  st.past.push({ day: f.day, region: f.region, kind: f.kind, at: f.at, condition: f.condition, cause: f.cause, avoid: f.avoid, days: st.day - f.day + 1 });
  if (f.part === 'train') {
    const t = st.trains.find((x) => x.id === f.at); if (!t) return;
    t.condition.now = Math.min(95, t.condition.now + FAULTS.after); t.condition.known = Math.round(t.condition.now); t.condition.seen = st.day;
    const active = t.service ? st.trains.filter((x) => x.service === t.service && x.status === 'active').length : 0;
    if (t.service && active < g.setsFor(t.service)) t.status = 'active'; else { t.service = null; t.status = 'spare'; }
  } else {
    const c = st.edgeCondition[f.at]?.[f.part]; if (c) { c.now = Math.min(95, c.now + FAULTS.after); c.known = Math.round(c.now); c.seen = st.day; }
    if (FAULTS.kinds[f.kind].blocks) g.alert('info', f.region, { key: 'alert.fixed', args: { kind: '@fault.' + f.kind, near: g.nearName(g.graph.edges.get(f.at)!) } }, { kind: 'edge', id: f.at });
  }
}

// ---- planned work ----

export function quote(g: Game, edge: string, type: WorkType, method: WorkMethod): { days: number; cost: number; parts: number } {
  const w = WORKS[type], e = g.graph.edges.get(edge)!, m = w.track ? METHODS[method] : { days: 1, cost: 1 }, km = e.km * e.tracks;
  const late = method === 'night' && g.state.quests.flags.lateTrain && g.focus(edge) ? 1.5 : 1;
  return { days: Math.max(1, Math.ceil((w.crewDays + km / w.kmPerDay) * m.days * late)), cost: Math.round((w.fixed + w.perKm * km) * m.cost * less(g, 'repair') / 1000) * 1000, parts: w.parts };
}
export function bookWork(g: Game, edge: string, type: WorkType, part: Part, method: WorkMethod, buses: boolean, auto = false): Result {
  const st = g.state, e = g.graph.edges.get(edge), c = st.edgeCondition[edge]; if (!e || !c || !c[part]) return g.no('gone');
  if (type === 'drains' && !g.has('drains') || type === 'ultrasonic' && !g.has('ultrasonic') || type === 'clearing' && !g.has('clearing')) return g.no('skill');
  if (st.works.some((w) => w.edge === edge)) return g.no('working');
  const rs = st.regions[e.region], q = quote(g, edge, type, method); if (!rs.crews) return g.no('noCrew');
  if (rs.parts < q.parts) return g.no('noParts', { n: q.parts, have: rs.parts });
  if (rs.cash < q.cost) return g.no('noCash');
  rs.parts -= q.parts; g.pay(e.region, 'works', edge, q.cost);
  st.works.push({ id: `w${st.nextId++}`, region: e.region, edge, type, part, method: WORKS[type].track ? method : 'night', buses, days: q.days, left: q.days, cost: q.cost, auto });
  return { ok: true };
}
function finishWork(g: Game, w: Work) {
  const st = g.state, c = st.edgeCondition[w.edge], k = WORKS[w.type], e = g.graph.edges.get(w.edge)!; st.works = st.works.filter((x) => x !== w);
  const see = (x: Condition | null) => { if (x) { x.known = Math.round(x.now); x.seen = st.day; } };
  if (w.type === 'inspect') PARTS_OF.forEach((p) => see(c[p]));
  else if (!k.track) { (st.protect[w.edge] ??= {})[w.type as 'drains'] = st.day + PROTECT.days; if (w.type === 'ultrasonic') see(c.track); }
  else { const x = c[w.part]!; x.now = Math.min(97, k.to ? Math.max(x.now, k.to) : x.now + k.gain + (g.has('tamping') && w.part === 'track' ? 5 : 0)); see(x); if (w.type === 'overhaul' && g.has('ballast')) (st.protect[w.edge] ??= {}).ultrasonic = st.day + 720; }
  st.planned[w.edge] = c.track.now; g.bump();
  if (!w.auto) g.alert('info', w.region, { key: 'alert.workDone', args: { type: '@work.' + w.type, near: g.nearName(e) } }, { kind: 'edge', id: w.edge });
}
export function cancelWork(g: Game, id: string) { g.state.works = g.state.works.filter((w) => w.id !== id); }
export function orderParts(g: Game, r: RegionId): Result {
  const rs = g.state.regions[r], cost = PARTS.batch * PARTS.price * partsFactor(g); if (!rs.crews) return g.no('noCrew'); if (rs.cash < cost) return g.no('noCash');
  rs.partsOnOrder.push({ day: g.state.day + PARTS.leadDays, n: PARTS.batch }); g.pay(r, 'works', 'parts', cost); return { ok: true };
}
/** Area managers mend the worst sections they know of, by night, and keep some crews free for failures. */
function autoPlan(g: Game, r: RegionId) {
  const st = g.state, rs = st.regions[r], poor: { id: string; part: Part; v: number }[] = [];
  for (const [id, c] of Object.entries(st.edgeCondition)) if (g.graph.edges.get(id)!.region === r) for (const p of PARTS_OF) { const v = c[p]?.known; if (v != null && v < CONDITION.warnBelow) poor.push({ id, part: p, v }); }
  poor.sort((a, b) => a.v - b.v || (a.id < b.id ? -1 : 1));
  let free = crewsFree(g, r) - Math.ceil(rs.crews / 3);
  for (const x of poor) { if (free <= 0 || rs.cash < 5_000_000 * (r === 'sabah' ? 0.2 : 1)) break; if (bookWork(g, x.id, 'preventive', x.part, 'night', false, true).ok) free--; }
}
export const settleOf = (g: Game, r: RegionId) => MAINTENANCE[g.state.regions[r].upkeep].settle;
