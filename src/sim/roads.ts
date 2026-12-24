/** What people do when they do not take the train: car, motorcycle, or a bus or lift for those with neither. Also jams, the pump price, parking and the border. */
import { monthIndex, monthStart } from './calendar';
import { DEMAND as D } from '../config/balance';
import { AFFORD, BORDER, GROUPS, GROWTH, PULL, ROADS } from '../config/m4';
import { econ } from './economy';
import type { Game } from './game';
import { rand } from './rng';
import type { Detail, GroupKey, Station } from './types';

/** Roads near one place: 0 to 1 for jams, and RM to park a car. */
export interface Spot { jam: number; park: number }
export interface RoadNet { fuel: number; at: (id: string) => Spot; concession: boolean }
export const OPEN_ROAD: RoadNet = { fuel: 1, at: () => ({ jam: 0.3, park: 1.2 }), concession: false };
const KEYS = Object.keys(GROUPS) as GroupKey[], min = (rm: number, vot: number) => (rm / vot) * 60;

/** Door to door by road for one group, in minutes as they feel them. */
export function roadFelt(k: GroupKey, km: number, a: Spot, b: Spot, fuel: number, vot = GROUPS[k].vot): number {
  // Nobody has to ride a motorcycle for hours: there is an express bus.
  if (k === 'moto' && km > 25) { const bus = roadFelt('none', km, a, b, fuel, vot); return Math.min(bus, own(k, km, a, b, fuel, vot)); }
  return own(k, km, a, b, fuel, vot);
}
function own(k: GroupKey, km: number, a: Spot, b: Spot, fuel: number, vot: number): number {
  const g = GROUPS[k], road = km * D.roadDetour, kmh = g.shortKmh + (g.longKmh - g.shortKmh) * Math.sqrt(Math.min(1, road / 150)), jam = 1 + (ROADS.jamMax * g.jam * ((a.jam + b.jam) / 2) * Math.min(1, ROADS.jamKm / Math.max(1, road))), ride = (road / kmh) * 60 * jam;
  return g.fixedMin + ride * (1 + g.tiring * road) + min(road * (g.perKm * (1 + g.fuelPart * (fuel - 1)) + (road > 40 ? g.tollPerKm : 0)) + (k === 'car' ? b.park : 0), vot);
}
/** Share of all travellers who go by rail, the share of those without a vehicle, and the people for whom the fare is too high. `felt` holds the fare at the average value of time. */
export function railShare(felt: number, fare: number, km: number, a: Spot, b: Spot, r: RoadNet, bias: number): { share: number; none: number; priced: number } {
  let share = 0, none = 0, priced = 0; const base = min(fare, D.valueOfTimePerHour);
  for (const k of KEYS) {
    const g = GROUPS[k], pay = k === 'none' && r.concession ? fare * AFFORD.concession : fare, alt = roadFelt(k, km, a, b, r.fuel), rail = felt - base + min(pay, g.vot), go = (x: number) => g.share / (1 + Math.exp(D.logitPerMin * (x - alt) + bias)), s = go(rail);
    share += s; if (k !== 'none') continue;
    none = s; const over = Math.max(0, pay - AFFORD.base - AFFORD.perKm * km); if (over) priced = go(rail - min(over, g.vot)) - s;
  }
  return { share, none, priced };
}
export const roadAverage = (km: number, a: Spot, b: Spot, fuel: number) => KEYS.reduce((x, k) => x + GROUPS[k].share * roadFelt(k, km, a, b, fuel), 0);

/** First day of the month. Forecasts are worked out once a month, so nothing in them may depend on the day. */
const today = (g: Game) => monthStart(monthIndex(g.state.day));
const spots = new WeakMap<Station, { jam: number; park: number }>();
export function spotOf(g: Game, id: string): Spot {
  const s = g.graph.stations.get(id)!; let base = spots.get(s); if (!base) spots.set(s, (base = { jam: Math.min(1, s.pop3 / ROADS.jamPeople), park: ROADS.parking * Math.min(1, s.pop3 / ROADS.parkPeople) }));
  // A wider road is quicker until traffic has grown to fill it.
  const w = g.state.roads.wide[s.state ?? ''], relief = w === undefined ? 0 : ROADS.widen.relief * Math.pow(0.5, Math.max(0, today(g) - w) / 365 / ROADS.widen.halfYears), dev = g.state.dev[id];
  return { jam: base.jam * (1 - relief) * (1 + (dev?.cars ?? 0)), park: base.park };
}
/** Pump price against that of January 2027. */
export function fuelPrice(g: Game): number { const y = today(g) / 365, ph = rand(g.state.seed, 'pump', 0) * 6.28; return econ(g).pump * g.state.roads.fuel * (1 + ROADS.fuelSwing * (Math.sin(y * 2.7 + ph) - Math.sin(ph))); }
export const roadNet = (g: Game): RoadNet => { const m = new Map<string, Spot>(); return { fuel: fuelPrice(g), concession: g.state.concession, at: (id) => m.get(id) ?? (m.set(id, spotOf(g, id)), m.get(id)!) }; };

/** Once a year: petrol subsidies may shrink, and states widen roads. The border railway opens in its first weeks. */
export function roadsDay(g: Game) {
  const st = g.state, day = st.day;
  if (!st.roads.rts && day >= BORDER.opensDay) { st.roads.rts = true; g.bump(); g.alert('warning', 'peninsula', { key: 'alert.rts' }); }
  if (day % 365 !== 200) return; const year = Math.floor(day / 365);
  if (year >= ROADS.reform.fromYear && st.roads.fuel < ROADS.reform.max && rand(st.seed, 'reform', year) < ROADS.reform.chance) { st.roads.fuel = Math.min(ROADS.reform.max, st.roads.fuel + ROADS.reform.step); g.bump(); g.alert('warning', 'peninsula', { key: 'alert.fuel', args: { n: Math.round((st.roads.fuel - 1) * 100) } }); }
  if (rand(st.seed, 'widen', year) < ROADS.widen.chance) { const states = Object.keys(GROWTH), s = states[Math.floor(rand(st.seed, 'widenAt', year) * states.length)]; st.roads.wide[s] = day; g.bump(); g.alert('info', 'peninsula', { key: 'alert.widened', args: { state: s } }); }
}
/** People near a station against the opening day. */
export const grown = (g: Game, state: string | null) => Math.pow(1 + (GROWTH[state ?? ''] ?? 0.006), monthIndex(g.state.day) / 12);
/** Jobs, schools and hospitals draw people from elsewhere. */
export function pullOf(a: Partial<Record<string, number>> | undefined): number { return a ? 1 + Math.min(PULL.max, (['work', 'campus', 'hospital', 'shops', 'school'] as const).reduce((x, k) => x + (a[k] ?? 0) * PULL[k], 0)) : 1; }
export type Around = Detail['around'];
/** Border crossers who would go on by train, counted as people living at the station. */
export const borderPeople = (g: Game, id: string) => (g.graph.stations.get(id)?.name === BORDER.station ? (BORDER.perDay / 2) * (g.state.roads.rts ? BORDER.rtsUseful : BORDER.useful) : 0);
