/** Cableways, and the border check on the way to Lawas. A cableway is a line of its own kind: `how: 'cable'` in lines.ts, section ids start with "K-". */
import { DELAY } from '../config/balance';
import { BORDER, CABLE, MOUNTAIN } from '../config/m9';
import { calendarMonth } from './calendar';
import type { Game, Result } from './game';
import { trust } from './projects';
import { rand } from './rng';
import type { LineId, RegionId } from './types';

const lineOf = (g: Game, id: LineId) => g.net.lines![id];
/** Every section of every cableway in a region: [line, section]. */
export const cableEdges = (g: Game, r: RegionId) => [...g.graph.edges.values()].filter((e) => e.system === 'cable' && e.region === r).map((e) => [e.id.split('-')[1] as LineId, e.id] as const);
export const cables = (g: Game, r: RegionId) => [...new Set(cableEdges(g, r).map(([id]) => id))];

/** Chance that wind or lightning stops a cableway for a day in this month. */
export function stopChance(g: Game, id: LineId, day = g.state.day) {
  const k = CABLE.stop, wet = DELAY.monsoon[lineOf(g, id).region ?? 'peninsula'][calendarMonth(day)];
  return k.chance * (1 + (k.monsoon - 1) * Math.min(1, wet / 0.05)) * (g.state.cableways[id]?.gear ? k.gear : 1);
}
/** Why a cableway stands still today, or null. The same seed gives the same days. */
export function cableStops(g: Game, id: LineId, day = g.state.day): 'check' | 'weather' | null {
  const y = day % 365; if (y >= CABLE.service.from && y < CABLE.service.from + CABLE.service.days) return 'check';
  return rand(g.state.seed, 'cable', day, id) < stopChance(g, id, day) ? 'weather' : null;
}
export function cableGear(g: Game, id: LineId): Result {
  const r = lineOf(g, id)?.region ?? 'sabah'; if (!cables(g, r).includes(id)) return g.no('gone'); if (g.state.cableways[id]?.gear) return g.no('already'); if (g.state.regions[r].cash < CABLE.gear.cost) return g.no('noCash');
  g.pay(r, 'projects', id, CABLE.gear.cost); g.state.cableways[id] = { gear: true }; g.bump(); g.choice(); return { ok: true };
}
/** Mountain roads closed by a landslide today: the coach cannot get through, and no other bus can. */
export const slideEdges = (g: Game, r: RegionId, day = g.state.day) => [...g.graph.edges.values()].filter((e) => { if (e.system !== 'road' || e.region !== r) return false; const id = e.id.split('-')[1] as LineId; return !!lineOf(g, id)?.climb && rand(g.state.seed, 'slide', day, id) < MOUNTAIN.slide * DELAY.monsoon[r][calendarMonth(day)]; }).map((e) => e.id);
/** Days a year on which the road is expected to be closed. */
export const slideDays = (g: Game, id: LineId) => Math.round(DELAY.monsoon[lineOf(g, id).region ?? 'peninsula'].reduce((a, x) => a + x * MOUNTAIN.slide * 30.4, 0));
/** Replacement buses and tempers on a day when the cabins hang still. */
export function cableDay(g: Game) {
  for (const r of ['sabah'] as RegionId[]) for (const e of slideEdges(g, r)) { const l = lineOf(g, e.split('-')[1] as LineId), end = l.stops[l.stops.length - 1]; g.alert('info', r, { key: 'alert.slide', args: { name: end.name } }, { kind: 'station', id: end.id }); }
  for (const r of ['sabah', 'sarawak', 'peninsula'] as RegionId[]) for (const id of cables(g, r)) {
    const why = cableStops(g, id), l = lineOf(g, id), end = l.stops[l.stops.length - 1]; if (!why || !g.state.services.some((s) => s.stock === 'cabin' && s.status === 'running' && s.stops.includes(end.id))) continue;
    g.pay(r, 'buses', id, CABLE.buses); if (why === 'weather') trust(g, end.id, -CABLE.trust * (g.state.cableways[id]?.gear ? CABLE.stop.gear : 1));
    if (why === 'weather' || g.state.day % 365 === CABLE.service.from) g.alert('info', r, { key: why === 'weather' ? 'alert.cableWind' : 'alert.cableCheck', args: { name: end.name, days: CABLE.service.days } }, { kind: 'station', id: end.id });
  }
}

/** The section where papers are checked, for every open line that crosses a state border: minutes for each. */
export function borderWait(g: Game): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, b] of Object.entries(BORDER)) for (const c of g.state.changes) if (c.kind === 'addLine' && c.id === id) { const e = [...g.graph.edges.keys()].find((x) => x.startsWith(`${c.how === 'rail' ? 'L' : 'C'}-${id}-0`)); if (e) out[e] = g.state.borderEarly ? b.early : b.min; }
  return out;
}
export const borderOpen = (g: Game) => Object.keys(borderWait(g)).length > 0;
export const borderCost = (g: Game, r: RegionId) => (g.state.borderEarly ? Object.entries(BORDER).filter(([id]) => lineOf(g, id as LineId).region === r && g.state.changes.some((c) => c.kind === 'addLine' && c.id === id)).reduce((a, [, b]) => a + b.perMonth, 0) : 0);
export function setBorder(g: Game, on: boolean): Result { if (!borderOpen(g)) return g.no('gone'); g.state.borderEarly = on; g.bump(); g.choice(); return { ok: true }; }
