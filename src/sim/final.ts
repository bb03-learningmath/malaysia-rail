/** Act 7: the layers of the network, small towns, trains that run through a city, and the last test, in which the railway has to work without the player. */
import { onRails } from '../config/balance';
import { ACT7, FINAL, FINAL_XP, LAYER, LAYERS, SHARED, SUITS, THROUGH, TOPICS6, TOWN_BELOW, type Layer } from '../config/m7';
import { cityLoad } from './city';
import { crewNeed, techsNeeded } from './fleet';
import { stockOf } from './demand';
import type { Game, Result } from './game';
import { STORY_IDS, lineData } from './lines';
import { trust } from './projects';
import type { BusRoute, FinalState, RegionId, ServiceSpec } from './types';

const REGS: RegionId[] = ['peninsula', 'sabah', 'sarawak'], sum = (a: number[]) => a.reduce((x, y) => x + y, 0), clamp = (n: number) => Math.max(0, Math.min(100, n));
export const newFinal = (): FinalState => ({ state: 'none', from: 0, until: 0, tries: 0, again: 0, days: 0, onTime: 0, riders: 0, before: 0, lost: 0, cash: 0, scores: {}, end: '' });

// ---- layers ----
export interface LayerUse { id: string; layer: Layer; km: number; good: boolean }
const running = (g: Game) => REGS.flatMap((r) => g.services(r).filter((s) => s.status === 'running' && s.fare));
/** Which layer a train belongs to, by its length, its stops and how often it runs. */
export function layerOf(g: Game, s: ServiceSpec): Layer | null {
  if (!onRails(s.stock)) return 'bus'; const sh = g.forecast(s.region).shape[s.id]; if (!sh || s.stops.length < 2) return null; const km = sh.km / Math.max(1, sh.trains), gap = km / (s.stops.length - 1);
  if (km >= LAYER.farKm) return 'intercity'; if (s.tripsPerDay >= LAYERS.commuter.trips * 0.6 && km <= LAYER.commuterKm) return 'commuter'; return km >= LAYER.nearKm && gap >= LAYER.spacing ? 'express' : 'regional';
}
const punctual = (g: Game, s: ServiceSpec) => g.forecast(s.region).onTime[s.id] ?? 0;
export function layerUse(g: Game): LayerUse[] {
  const out: LayerUse[] = []; for (const s of running(g)) { const l = layerOf(g, s); if (l) { const sh = g.forecast(s.region).shape[s.id]; out.push({ id: s.id, layer: l, km: sh ? sh.km / Math.max(1, sh.trains) : 0, good: s.tripsPerDay >= LAYERS[l].trips && punctual(g, s) >= LAYER.onTime }); } }
  for (const b of g.state.buses) if (b.status === 'running') { const city = !!b.mode && b.mode !== 'bus'; out.push({ id: b.id, layer: city ? 'city' : 'bus', km: b.km, good: b.trips >= LAYERS[city ? 'city' : 'bus'].trips && (city || b.timedTo !== null) }); } return out;
}
/** 0 to 100 for each layer: enough lines, and lines that come often and on time. */
export function layerScores(g: Game, use = layerUse(g)): Record<Layer, number> { return Object.fromEntries((Object.keys(LAYERS) as Layer[]).map((l) => [l, Math.round(100 * Math.min(1, sum(use.filter((x) => x.layer === l).map((x) => (x.good ? 1 : LAYER.half))) / LAYERS[l].want))])) as Record<Layer, number>; }
export const layerMean = (g: Game) => { const v = Object.values(layerScores(g)); return sum(v) / v.length; };

// ---- smaller towns ----
/** Towns on any of the lines that could be built, with fewer people than a city. */
export function towns(g: Game): { id: string; name: string; served: boolean }[] {
  const seen = new Map<string, { id: string; name: string; served: boolean }>(), on = new Set(running(g).flatMap((s) => s.stops));
  for (const l of STORY_IDS) for (const s of lineData(g, l).stops) if (s.pop[1] < TOWN_BELOW) seen.set(s.id, { id: s.id, name: s.name, served: on.has(s.id) }); return [...seen.values()];
}
export const townShare = (g: Game) => { const t = towns(g); return t.filter((x) => x.served).length / Math.max(1, t.length); };

// ---- the right size ----
/** Peak demand in an hour one way for a city route, with the range that suits its kind. */
export function sizeOf(g: Game, b: BusRoute): { lo: number; hi: number; suits: [number, number]; fits: boolean; tooBig: boolean } { const f = g.forecast(b.region), feeder = 2 * (g.state.regions[b.region].boardings[b.station] ?? 0) * (f.access[b.station]?.byRoute[b.id] ?? 0), x = cityLoad(g, b, feeder), suits = SUITS[b.mode ?? 'bus']; return { lo: x.lo, hi: x.hi, suits, fits: x.hi >= suits[0] && x.lo <= Math.min(suits[1], x.cap), tooBig: x.hi < suits[0] }; }
/** The same for a train line, from the busiest stretch of the busiest hour. */
export function trainSize(g: Game, s: ServiceSpec) { const f = g.forecast(s.region), hours = Math.max(1, (s.lastDep - s.firstDep) / 60), perHour = s.tripsPerDay / hours, load = (f.demand.services[s.id]?.peakLoad ?? 0) * perHour; return { load, cap: perHour * stockOf(s).capacity, perHour, suits: SUITS.sbahn }; }
/** Trains an hour each way on a section, against what it can carry with mixed or equal traffic. */
export function trackUse(g: Game, s: ServiceSpec): { trains: number; room: number; mixed: boolean } {
  const way = g.graph.routeVia(s.stops, stockOf(s).electric); let worst = { trains: 0, room: SHARED.alone, mixed: false }; if (!way) return worst; const all = running(g).filter((x) => x.region === s.region && onRails(x.stock)), on = new Map<string, ServiceSpec[]>();
  for (const x of all) for (const { edge } of g.graph.routeVia(x.stops, stockOf(x).electric)?.steps ?? []) (on.get(edge.id) ?? on.set(edge.id, []).get(edge.id)!).push(x);
  for (const { edge } of way.steps) { const list = on.get(edge.id) ?? [], trains = sum(list.map((x) => x.tripsPerDay / Math.max(1, (x.lastDep - x.firstDep) / 60))), mixed = new Set(list.map((x) => layerOf(g, x))).size > 1, room = (edge.tracks === 4 ? 2 : edge.tracks === 2 ? 1 : 0.25) * (mixed && edge.tracks !== 4 ? SHARED.mixed : SHARED.alone); if (trains / room > worst.trains / worst.room) worst = { trains, room, mixed }; }
  return worst;
}

// ---- trains that run through ----
export interface Pair { a: string; b: string; at: string; stops: string[]; change: number }
/** Two trains that end at the same station and could be one. */
export function pairs(g: Game, r: RegionId): Pair[] {
  const list = running(g).filter((s) => s.region === r && onRails(s.stock) && s.stops.length >= 2), out: Pair[] = [], f = g.forecast(r);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const p = meet(list[i], list[j]); if (!p || stockOf(list[i]).electric !== stockOf(list[j]).electric || (stockOf(list[i]).gauge ?? 1000) !== (stockOf(list[j]).gauge ?? 1000)) continue; const way = g.graph.routeVia(p.stops, stockOf(list[i]).electric); if (!way || way.km > LAYER.commuterKm * 1.5) continue; out.push({ a: list[i].id, b: list[j].id, ...p, change: Math.round(f.demand.changes[p.at] ?? 0) }); }
  return out.sort((x, y) => y.change - x.change).slice(0, 6);
}
function meet(a: ServiceSpec, b: ServiceSpec): { at: string; stops: string[] } | null {
  for (const x of [a.stops, [...a.stops].reverse()]) for (const y of [b.stops, [...b.stops].reverse()]) if (x[x.length - 1] === y[0]) { const stops = [...x, ...y.slice(1)]; if (new Set(stops).size === stops.length) return { at: y[0], stops }; } return null;
}
/** Makes one line out of two. People in the middle no longer change, and the trains no longer turn round in the city. */
export function runThrough(g: Game, a: string, b: string): Result {
  const x = g.service(a), y = g.service(b), p = x && y && meet(x, y); if (!x || !y || !p) return g.no('gone'); if (g.state.regions[x.region].cash < THROUGH.cost) return g.no('noCash');
  const trips = Math.max(x.tripsPerDay, y.tripsPerDay), spec = { tripsPerDay: trips, firstDep: Math.min(x.firstDep, y.firstDep), lastDep: Math.max(x.lastDep, y.lastDep), stops: p.stops, stock: stockOf(x).capacity >= stockOf(y).capacity ? x.stock : y.stock };
  const why = g.validate({ ...x, ...spec }); if (!why.ok) return why; const was = structuredClone(y), gone = g.removeService(b); if (!gone.ok) return gone; const r = g.editService(a, spec); if (!r.ok) { g.state.services.push(was); g.bump(); return r; }
  g.pay(x.region, 'changes', a, THROUGH.cost); trust(g, p.at, THROUGH.trust); if (!g.state.acts.done.includes('through')) g.state.acts.done.push('through'); g.choice(); return { ok: true, id: a };
}

// ---- the last test ----
export const away = (g: Game) => g.state.last6.state === 'on';
const since = (g: Game) => g.state.day - g.state.last6.from;
export const flooding = (g: Game) => away(g) && since(g) >= FINAL.flood[0] && since(g) < FINAL.flood[1];
/** Months without a decision change how people travel: a flood, a freeze of federal money, and people who leave. */
export const finalMood = (g: Game) => (flooding(g) ? { want: FINAL.want, late: FINAL.late } : { want: 1, late: 0 });
export function canTest(g: Game): string | null { const f = g.state.last6; return f.state === 'on' ? 'already' : f.state === 'done' ? 'already' : g.state.acts.won6 === null || g.state.acts.streak < ACT7.months ? 'testNotYet' : g.state.day < f.again ? 'testLater' : null; }
export function startFinal(g: Game): Result {
  const why = canTest(g); if (why) return g.no(why, { n: Math.max(0, g.state.last6.again - g.state.day) }); const r = REGS.map((x) => g.state.regions[x]);
  g.state.last6 = { ...newFinal(), state: 'on', from: g.state.day, until: g.state.day + FINAL.days, tries: g.state.last6.tries + 1, cash: sum(r.map((x) => x.cash - x.loan)), before: sum(r.map((x) => x.last?.riders ?? 0)) }; g.choice(); g.alert('warning', 'peninsula', { key: 'alert.testOn', args: { n: FINAL.days } }, { kind: 'quest', id: 'act' }); return { ok: true };
}
/** Coming back early ends the test. Nothing is lost but time. */
export function stopFinal(g: Game): Result { if (!away(g)) return g.no('gone'); const f = g.state.last6; f.state = 'none'; f.again = g.state.day + FINAL.retry; g.choice(); return { ok: true }; }
const costs = (g: Game, r: RegionId) => { const t = g.state.regions[r].reports.at(-1)?.totals ?? {}; return -sum(Object.entries(t).filter(([k, v]) => v! < 0 && !['projects', 'factory', 'repayment', 'reserve'].includes(k)).map(([, v]) => v!)); };
/** How the railway stands on its own, 0 to 100 for each topic. */
export function scores(g: Game): Record<string, number> {
  const st = g.state, f = st.last6, month = Math.max(1, sum(REGS.map((r) => costs(g, r)))), cash = sum(REGS.map((r) => st.regions[r].cash)), rs = running(g), on = f.days ? f.onTime / f.days : 0.9 * (rs.length ? sum(rs.map((s) => punctual(g, s))) / rs.length : 0);
  const used = new Set(rs.filter((s) => onRails(s.stock)).flatMap((s) => g.graph.routeVia(s.stops, stockOf(s).electric)?.steps.map((x) => x.edge.id) ?? [])), conds = [...used].flatMap((e) => st.edgeCondition[e]?.track.now ?? []), trains = st.trains.filter((t) => t.status !== 'retired').map((t) => t.condition.now), cond = (sum(conds) / Math.max(1, conds.length) + sum(trains) / Math.max(1, trains.length)) / 2;
  const at = [...new Set(rs.flatMap((s) => s.stops))].map((x) => st.trust[x] ?? 50), need = sum(REGS.map((r) => crewNeed(g, r) + techsNeeded(g, r))), have = sum(REGS.map((r) => Math.min(crewNeed(g, r), st.fleet.crew[r].drivers) + Math.min(techsNeeded(g, r), st.fleet.crew[r].techs)));
  const bad = st.past.filter((p) => p.day > st.day - 365 && ['avoid.condition', 'avoid.inspect', 'avoid.train'].includes(p.avoid.key)).length;
  return { money: Math.round(clamp((cash / month) * 50)), ontime: Math.round(clamp(((on - 0.55) / 0.35) * 100)), care: Math.round(clamp(((cond - 40) / 45) * 100)), trust: Math.round(clamp((sum(at) / Math.max(1, at.length)) * 1.3)), staff: Math.round(clamp((need ? have / need : 1) * 100)), safety: Math.round(clamp(100 - bad * 6)), access: Math.round(clamp(townShare(g) * 110)) };
}
const ENDS: Record<string, string> = { money: 'solid', ontime: 'clock', care: 'clock', staff: 'hands', safety: 'hands', trust: 'people', access: 'people' };
/** The name of the ending: from what the railway does best, unless it does everything well. */
export function endingOf(s: Record<string, number>): string { const v = TOPICS6.map((k) => s[k]); if (v.every((x) => x >= FINAL.high)) return 'glory'; const by = new Map<string, number[]>(); for (const k of TOPICS6) (by.get(ENDS[k]) ?? by.set(ENDS[k], []).get(ENDS[k])!).push(s[k]); return [...by].sort((a, b) => sum(b[1]) / b[1].length - sum(a[1]) / a[1].length)[0][0]; }
export const passes = (s: Record<string, number>) => TOPICS6.every((k) => s[k] >= FINAL.least) && sum(TOPICS6.map((k) => s[k])) / TOPICS6.length >= FINAL.pass;
export function finalDay(g: Game) {
  const st = g.state, f = st.last6; if (f.state !== 'on') return; const n = since(g), on = REGS.flatMap((r) => { const x = st.regions[r].days.at(-1); return x && x.riders > 0 ? [x] : []; });
  if (on.length) { f.days++; f.onTime += sum(on.map((x) => x.onTime * x.riders)) / sum(on.map((x) => x.riders)); f.riders += sum(on.map((x) => x.riders)); }
  if (n === FINAL.flood[0]) g.alert('warning', 'peninsula', { key: 'alert.testFlood' }, { kind: 'quest', id: 'act' });
  if (flooding(g)) for (const r of REGS) { const c = (costs(g, r) * FINAL.repair) / (FINAL.flood[1] - FINAL.flood[0]); if (c > 0) { g.pay(r, 'repairs', 'flood', c); f.lost += c; } }
  if (n === FINAL.freeze[0]) { for (const r of REGS) f.lost += Math.max(0, st.regions[r].reports.at(-1)?.totals.grant ?? 0); g.alert('warning', 'peninsula', { key: 'alert.testFreeze' }, { kind: 'quest', id: 'act' }); }
  if (n >= FINAL.freeze[0] && n < FINAL.freeze[1]) for (const r of REGS) { const x = (st.regions[r].reports.at(-1)?.totals.grant ?? 0) / 30; if (x > 0) g.post(r, 'grant', -x, 'freeze'); }
  if (n === FINAL.quitDay) { for (const r of REGS) { const c = st.fleet.crew[r]; c.drivers *= 1 - FINAL.quit; c.techs *= 1 - FINAL.quit; } g.alert('warning', 'peninsula', { key: 'alert.testQuit' }, { kind: 'quest', id: 'act' }); }
  if (st.day < f.until) return; f.scores = scores(g); const ok = passes(f.scores) && REGS.every((r) => st.regions[r].cash >= 0);
  if (ok) { f.state = 'done'; f.end = endingOf(f.scores); st.acts.won7 = st.day; st.acts.done.push('target7'); g.addXp(FINAL_XP); g.alert('critical', 'peninsula', { key: 'alert.act7Won' }, { kind: 'quest', id: 'act' }); } else { f.state = 'none'; f.again = st.day + FINAL.retry; g.alert('critical', 'peninsula', { key: 'alert.testFailed' }, { kind: 'quest', id: 'act' }); }
}
