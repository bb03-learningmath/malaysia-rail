/** The inside of a station: where things stand, how people flow through, and what each work changes. Layouts are made from the track data and a template. */
import { ATTRACTION, DEMAND, STOCK } from '../config/balance';
import { CROSSINGS_AT, FLOW, MOTO, PIECE_EFFECT, PIECES, PLOTS, SIZES, STATION_METHOD } from '../config/m3';
import { UPGRADES } from '../config/works';
import { LIFT, SMALL } from '../config/m8';
import type { Game } from './game';
import { trust } from './projects';
import { rand } from './rng';
import type { OwnCell } from './buses';
import type { PieceId, StationFit, UpgradeId } from './types';

export type Size = keyof typeof SIZES;
export const isPiece = (u: UpgradeId): u is PieceId => u in PIECES;
/** Works that stand on a plot of land. The far-side entrance has the plots across the track to itself. */
export const PLOT_WORKS: UpgradeId[] = ['moto', 'busBay', 'shops'];

/** Class of a station. It follows from the tracks and the pull of the place, and cannot be bought. */
export function sizeOf(g: Game, id: string): Size {
  const s = g.graph.stations.get(id)!; if (s.kind === 'halt') return 'halt';
  return s.loop && (ATTRACTION[s.name] ?? 1) >= 1.8 || s.name === 'JB Sentral' || s.name === 'Gemas' ? 'hub' : 'local';
}
export function twoSides(g: Game, id: string) { const s = g.graph.stations.get(id)!; return s.loop || !!g.graph.adj.get(s.node)?.some((e) => e.edge.playable && e.edge.tracks === 2); }
export function platformsOf(g: Game, id: string): 1 | 2 | 6 { return sizeOf(g, id) === 'hub' ? 6 : twoSides(g, id) ? 2 : 1; }
export function pieceCost(g: Game, id: string, u: UpgradeId): { cost: number; days: number; upkeep: number } {
  if (!isPiece(u)) return UPGRADES[u]; const k = PIECES[u], f = SIZES[sizeOf(g, id)];
  return { cost: Math.round((k.cost * f) / 10_000) * 10_000, days: Math.max(20, Math.round(k.days * (0.35 + 0.65 * f))), upkeep: Math.round(k.upkeep * f) };
}
/** Why this work cannot be built here, or null. */
export function cannot(g: Game, id: string, u: UpgradeId, slot?: number): string | null {
  const f = g.state.fit[id] ?? {}; if (u === 'platform') return null; if (f[u]) return 'already'; if (!isPiece(u)) return slot !== undefined && !freeSlots(g, id, u).includes(slot) ? 'plotTaken' : null;
  if (u === 'busStation' && !f.busBay) return 'needBay'; if (u === 'busStation' && sizeOf(g, id) === 'halt') return 'needStation';
  if ((u === 'ramps' || u === 'footpath') && twoSides(g, id) && sizeOf(g, id) === 'hub') return 'noSpace'; if (u === 'footpath' && f.gate) return 'already'; if (u === 'footpath' && !quietEnough(g, id)) return 'tooBusy';
  if (PIECES[u].hubOnly && sizeOf(g, id) !== 'hub') return 'hubOnly'; if (PIECES[u].twoSides && !twoSides(g, id)) return 'onePlatform';
  const free = freeSlots(g, id, u); return PIECES[u].place !== 'hall' && (!free.length || slot !== undefined && !free.includes(slot)) ? 'plotTaken' : null;
}
/** People may cross the track on foot only where few trains pass. With more trains the crossing is closed. */
export const quietEnough = (g: Game, id: string) => g.trainsAt(id).trips <= SMALL.crossTrips;
/** A way to every platform without stairs: ramps, or lifts that are working. */
export const stepFree = (f: StationFit | undefined) => !!f && (!!f.ramps || !!f.lifts && f.liftOut === undefined);
/** Lifts fail now and then, and come back when they are mended. */
export function liftsDay(g: Game) {
  const st = g.state;
  for (const [id, f] of Object.entries(st.fit)) {
    if (!f.lifts) continue; const s = g.graph.stations.get(id); if (!s) continue;
    if (f.liftOut !== undefined) { if (f.liftOut <= st.day) { delete f.liftOut; g.bump(); } continue; }
    if (rand(st.seed, 'lift', st.day, id) >= LIFT.perMonth / 30.4) continue;
    f.liftOut = st.day + LIFT.days[0] + Math.floor(rand(st.seed, 'lift-days', st.day, id) * (LIFT.days[1] - LIFT.days[0] + 1)); g.pay(s.region, 'repairs', id, LIFT.cost); g.bump(); if (!f.ramps) trust(g, id, -LIFT.trust);
    g.alert('info', s.region, { key: f.ramps ? 'alert.liftRamp' : 'alert.lift', args: { name: s.name, days: f.liftOut - st.day } }, { kind: 'station', id });
  }
}
/** Plots, or places for a footbridge, that nothing stands on or is planned for. */
export function freeSlots(g: Game, id: string, u: UpgradeId): number[] {
  if (u === 'bridge') return CROSSINGS_AT.map((_, i) => i); if (u === 'gate') return PLOTS.map((_, i) => i); if (!PLOT_WORKS.includes(u)) return [];
  const at = placed(g, id), used = new Set(PLOT_WORKS.filter((w) => w !== u && at[w] !== undefined).map((w) => at[w])); return PLOTS.map((_, i) => i).filter((i) => !used.has(i));
}
/** Where each work stands. Works from before there was a choice take the first free plot near the hall. */
export function placed(g: Game, id: string): Partial<Record<UpgradeId, number>> {
  const f = g.state.fit[id] ?? {}, out: Partial<Record<UpgradeId, number>> = { ...f.at };
  for (const p of g.state.projects) if (p.kind === 'upgrade' && p.at === id && p.stage !== 'done' && p.slot !== undefined) out[p.upgrade!] = p.slot;
  const used = new Set(PLOT_WORKS.map((w) => out[w]).filter((x) => x !== undefined)); for (const w of PLOT_WORKS) if (f[w as 'moto'] && out[w] === undefined) { const i = [0, 1, 2, 3, 4].find((x) => !used.has(x))!; out[w] = i; used.add(i); }
  if (f.bridge && out.bridge === undefined) out.bridge = 2; if (f.gate && out.gate === undefined) out.gate = 3;
  return out;
}
export const bestSlot = (g: Game, id: string, u: UpgradeId): number | undefined => (u === 'bridge' ? 2 : u === 'gate' ? 3 : freeSlots(g, id, u)[0]);
/** Metres on foot from a plot to the nearest entrance on the near side. */
export function walkFrom(g: Game, id: string, plot: number) { return 12 + Math.abs(PLOTS[plot] - FLOW.hallAt) * g.platformM(id); }

export interface Flow {
  /** People leaving the trains at the busiest moment, and the share of them who change. */ people: number; chg: number;
  /** Minutes for all of them to pass each place. Zero where the station has none. */ stairs: number; bridge: number; gates: number;
  /** Which stairs are the busy ones: 0 for the first footbridge, 1 for the second. */ busyStairs: 0 | 1;
  weakest: 'stairs' | 'bridge' | 'gates'; clear: number;
  /** Average minutes on foot between two trains, queue included. */ change: number;
  /** Average minutes lost in queues on the way out. */ lost: number; gatesN: number }
/** The busiest quarter of an hour. `on` is people boarding in a day. */
export function flowOf(g: Game, id: string, fit: StationFit = g.state.fit[id] ?? {}, on = g.state.flow[id]?.on ?? 0, chg = g.state.flow[id]?.chg ?? FLOW.changers): Flow {
  const size = sizeOf(g, id), two = twoSides(g, id), trips = Math.max(1, g.trainsAt(id).trips), cap = Math.max(0, ...g.services(g.graph.stations.get(id)!.region).filter((s) => s.status === 'running' && s.fare && s.stops.includes(id)).map((s) => STOCK[s.stock].capacity));
  const works = g.state.projects.find((p) => p.kind === 'upgrade' && p.at === id && p.stage === 'build' && p.upgrade !== 'platform' && isPiece(p.upgrade!)), narrow = works ? (works.method === 'close' ? 0.6 : 0.85) : 1;
  const people = Math.min(cap, (on / trips / 2) * FLOW.moment) * (trips >= FLOW.pairFrom ? 2 : 1), stay = fit.cross ? chg * 0.6 : 0, over = two ? people * (1 - stay) * (size === 'hub' ? 1 : 0.5) : 0;
  // Everybody walks to the nearer footbridge. The first is at one end, so where the second stands decides how evenly they split.
  const at = fit.at?.bridge ?? 2, split = fit.bridge ? Math.min(1, Math.max(0, (FLOW.hallAt + CROSSINGS_AT[at]) / 2 + 0.5)) : 1;
  const s1 = (over * split) / (FLOW.perMetre * FLOW.stairM[size] * narrow), s2 = (over * (1 - split)) / (FLOW.perMetre * FLOW.newStairM * SIZES[size] ** 0.3), stairs = Math.max(s1, s2), bridge = (over * split) / (FLOW.perMetre * FLOW.bridgeM);
  const near = fit.shops && Math.abs(PLOTS[fit.at?.shops ?? 0] - FLOW.hallAt) < 0.2, gatesN = FLOW.gates[size] + (fit.gates ? FLOW.moreGates[size] : 0), gates = (people * (1 - chg)) / (FLOW.perGate * gatesN * (near ? FLOW.shopsNarrow : 1) * narrow * (fit.gate ? 1.35 : 1));
  const clear = Math.max(stairs, bridge, gates), weakest = clear === stairs && two ? 'stairs' : clear === bridge && two ? 'bridge' : 'gates';
  const queue = Math.max(0, Math.max(stairs, bridge) - 1) * FLOW.typical, change = Math.max(0.6, DEMAND.changeMin - (fit.bridge ? FLOW.bridgeSaves : 0) - (fit.cross ? FLOW.crossSaves : 0)) + queue * (fit.cross ? 0.4 : 1);
  return { people, chg, stairs, bridge, gates, busyStairs: s2 > s1 ? 1 : 0, weakest, clear, change, lost: Math.max(0, clear - 1) * FLOW.typical, gatesN };
}
/** Minutes saved at the door-to-door end of a trip, beyond what gates and shelters already save. */
export function comfortMin(g: Game, id: string): number { const f = g.state.fit[id]; return (f?.comfort ? PIECE_EFFECT.comfort / 2 : 0) + (f?.sheet ? SMALL.sheet : 0) + (f?.cool ? SMALL.cool : 0) + (f?.walks ? SMALL.walks / 2 : 0) - (g.state.flow[id] ? flowOf(g, id).lost / 2 : 0); }
/** How many times more people can reach the station with covered motorcycle parking, limited by the bays. */
export function motoGain(g: Game, id: string, own: OwnCell[]): number {
  const f = g.state.fit[id]; if (!f?.moto) return 1; const plot = placed(g, id).moto ?? 0, near = Math.exp(-walkFrom(g, id, plot) / MOTO.walkM), m = MOTO.share * near, D = DEMAND.catchDecayKm; let foot = 0, all = 0;
  for (const c of own) { if (c[3] > MOTO.maxKm) continue; const a = c[2] * Math.exp(-c[3] / D); foot += a; all += c[2] * ((1 - m) * Math.exp(-c[3] / D) + m * Math.max(Math.exp(-c[3] / D), Math.exp(-(MOTO.slower * c[3] + MOTO.park) / D))); }
  const gain = foot > 0 ? all / foot : 1, on = Math.max(20, g.state.flow[id]?.on ?? 20); return Math.min(gain, 1 + (2 * MOTO.bays[sizeOf(g, id)]) / on);
}
/** Factor on the number of people a station can draw on. */
export function drawOf(g: Game, id: string, own: () => OwnCell[]): number {
  const f = g.state.fit[id]; let x = 1; if (f?.moto) x *= ((1 + motoGain(g, id, own())) / 2) ** 2; if (stepFree(f)) x *= PIECE_EFFECT.lifts; if (f?.helpPoint) x *= SMALL.help; if (f?.passage) x *= SMALL.passage;
  for (const p of g.state.projects) if (p.kind === 'upgrade' && p.at === id && p.stage === 'build' && p.method) x *= STATION_METHOD[p.method].riders;
  return x;
}
export function rentPerDay(g: Game, id: string, on: number): number { const f = g.state.fit[id]; if (!f?.shops) return 0; return on * PIECE_EFFECT.rent * (Math.abs(PLOTS[placed(g, id).shops ?? 0] - FLOW.hallAt) < 0.2 ? PIECE_EFFECT.rentNearHall : 1); }
