/** Trains, depots and the condition of every asset. */
import { CONDITION as K, MAINTENANCE, STOCK } from '../config/balance';
import { rand } from './rng';
import type { RailGraph } from './graph';
import type { Condition, Depot, EdgeCondition, GameState, RegionId, ServiceSpec, StockId, TrainUnit } from './types';

/** Opening condition. `known` is an older inspection, so it can differ from the truth, or be missing. */
export function firstCondition(seed: number, id: string): Condition {
  const now = K.startMin + rand(seed, 'condition', 0, id) * (K.startMax - K.startMin);
  if (rand(seed, 'inspected', 0, id) < K.neverInspected) return { now, known: null, seen: -1 };
  const ago = Math.floor(rand(seed, 'inspected-when', 0, id) * K.inspectEvery);
  return { now, known: Math.min(99, now + ago * 0.03), seen: -ago };
}
export function firstEdgeConditions(seed: number, g: RailGraph): Record<string, EdgeCondition> {
  const out: Record<string, EdgeCondition> = {};
  for (const e of g.net.edges) if (e.playable && e.status === 'open' && e.use !== 'none')
    out[e.id] = { track: firstCondition(seed, e.id + 't'), signals: firstCondition(seed, e.id + 's'), wire: e.electrified ? firstCondition(seed, e.id + 'w') : null, bridges: firstCondition(seed, e.id + 'b') };
  return out;
}

/** Where trains are kept. The map does not say, so these are placed by hand. [I] */
const DEPOTS: [RegionId, string][] = [['peninsula', 'Sentul'], ['peninsula', 'Bukit Mertajam'], ['peninsula', 'Ipoh'], ['peninsula', 'Gemas'], ['peninsula', 'Kempas Baru'], ['peninsula', 'Tumpat'], ['sabah', 'Tanjung Aru'], ['sabah', 'Beaufort']];
export function makeDepots(g: RailGraph): Depot[] {
  const out: Depot[] = [];
  for (const [region, name] of DEPOTS) { const s = g.net.stations.find((x) => x.region === region && x.name === name); if (s) out.push({ id: `d${out.length + 1}`, region, station: s.id, src: 'invented' }); }
  return out;
}
export function nearestDepot(g: RailGraph, depots: Depot[], s: ServiceSpec): string {
  let best = '', bd = Infinity;
  for (const d of depots) if (d.region === s.region) for (const end of [s.stops[0], s.stops[s.stops.length - 1]]) {
    const a = g.stations.get(end)!, b = g.stations.get(d.station)!, km = Math.hypot(a.lon - b.lon, a.lat - b.lat);
    if (km < bd) { bd = km; best = d.id; }
  }
  return best;
}
export function makeTrain(st: Pick<GameState, 'seed' | 'day'>, n: number, type: StockId, region: RegionId, depot: string, service: string | null, tenure: TrainUnit['tenure']): TrainUnit {
  const k = STOCK[type], id = `t${n}`, year = k.builtFrom + Math.floor(rand(st.seed, 'built', 0, id) * (k.builtTo - k.builtFrom + 1));
  return {
    id, region, type, gaugeMm: 1000, power: k.electric ? 'electric' : 'diesel', cars: k.cars, lengthM: k.cars * k.carM, axleLoadT: k.axleLoadT,
    builtYear: year, km: Math.round((2027 - year) * 90_000 * (0.8 + 0.4 * rand(st.seed, 'km', 0, id))), condition: { ...firstCondition(st.seed, id), ...(tenure === 'leased' ? { now: 85, known: 85, seen: st.day } : {}) },
    depot, service, tenure, status: service ? 'active' : 'spare', src: 'invented',
  };
}

/** One day of wear, upkeep and routine inspection. Calls back when an inspection finds something in poor shape. */
export function ageAssets(st: GameState, kmToday: Record<string, number>, poor: (kind: 'edge' | 'train', id: string, part: string, value: number, region: RegionId) => void, regionOf: (edge: string) => RegionId, wearOf: (edge: string) => number = () => 0, miss = 0, careOf: (t: TrainUnit) => number = () => 0) {
  const step = (c: Condition, id: string, settle: number, wear: number): boolean => {
    c.now = Math.min(99, Math.max(1, c.now + (settle - c.now) * K.driftPerDay - wear));
    if ((st.day + Math.floor(rand(st.seed, 'inspect-slot', 0, id) * K.inspectEvery)) % K.inspectEvery !== 0) return false;
    // A routine inspection can miss damage, so the figure is never lower than the truth.
    c.known = Math.min(99, Math.round(c.now + (c.now < 80 ? miss * rand(st.seed, 'misread', st.day, id) : 0))); c.seen = st.day; return c.known < K.warnBelow;
  };
  for (const [id, e] of Object.entries(st.edgeCondition)) {
    const r = regionOf(id), settle = MAINTENANCE[st.regions[r].upkeep].settle;
    for (const part of ['track', 'signals', 'wire', 'bridges'] as const) { const c = e[part]; if (c && step(c, id + part, settle, wearOf(id))) poor('edge', id, part, c.known!, r); }
  }
  for (const [id, c] of Object.entries(st.stationCondition)) step(c, id, 78, 0);
  for (const t of st.trains) {
    if (t.status === 'retired') continue;
    const km = kmToday[t.id] ?? 0; t.km += km;
    // Workshops make good most wear as it happens; the settling point follows the region's upkeep level.
    if (step(t.condition, t.id, MAINTENANCE[st.regions[t.region].upkeep].settle + careOf(t), (km / 100_000) * STOCK[t.type].wearPer100k * 0.25)) poor('train', t.id, 'train', t.condition.known!, t.region);
  }
}
