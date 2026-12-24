/**
 * Builds one day's timetable.
 *
 * Trains are placed one at a time: express trains first, then local passenger trains, then freight, each in order of
 * departure. So a freight train makes way for a passenger train, and a local waits in a station for an express. Each train takes the earliest path that does not
 * clash with trains already placed, waiting where it has to:
 *  - single track: one train at a time in a section. A section runs between two places where trains can pass.
 *  - double track: trains the same way keep a minimum gap and cannot overtake between nodes.
 * A train only ever waits at a place where others can pass it, so the result cannot deadlock.
 * Simplification: a passing place can hold any number of waiting trains.
 */
import { CONDITION, STOCK, TIMETABLE, wayOf } from '../config/balance';
import type { RailGraph, RouteStep } from './graph';
import type { ServiceSpec } from './types';

/** Small changes to how trains run, from skills and decisions. */
export interface Tune { turnround: number; stop: number; run: number; /** Minutes added to every train on a section. */ extra: Record<string, number>; /** Stations with level boarding, where stops are shorter. */ quick?: { at: Set<string>; stop: number; /** Stations with coach position boards. */ boards?: Set<string>; board?: number } }
export const PLAIN: Tune = { turnround: TIMETABLE.turnroundMin, stop: 1, run: 1, extra: {} };

/** `sec` groups legs that are entered as one section: a train may only wait before a section, never inside it. */
export interface TrainLeg { step: RouteStep; enter: number; leave: number; sec: number; /** On a track of its own. */ own?: boolean }
/** Condition of the track on a section, 0 to 100. */
export type TrackCondition = (edgeId: string) => number;
export interface Train {
  id: string; service: string; up: boolean; stock: ServiceSpec['stock'];
  legs: TrainLeg[]; start: number; end: number; held: number;
  stops: { station: string; arr: number; dep: number }[];
}
export interface Timetable { trains: Train[]; failed: string[] }

/** Busy periods kept sorted by start; no two overlap. */
class Slots {
  s: [number, number][] = [];
  earliest(t: number, dur: number): number {
    for (const [a, b] of this.s) { if (b <= t) continue; if (a >= t + dur) break; t = b; }
    return t;
  }
  add(a: number, b: number) {
    let i = this.s.length; while (i > 0 && this.s[i - 1][0] > a) i--;
    this.s.splice(i, 0, [a, b]);
  }
}
/** Same-direction traffic over a double-track edge: [enter, leave], in order. */
class Lane {
  t: [number, number][] = [];
  earliest(t: number, run: number, gap: number): number {
    for (const [a, b] of this.t) {
      const fitsBefore = t + gap <= a && t + run + gap <= b;
      if (fitsBefore) return t;
      const clearAfter = Math.max(a + gap, b + gap - run);
      if (t < clearAfter) t = clearAfter;
    }
    return t;
  }
  add(a: number, b: number) {
    let i = this.t.length; while (i > 0 && this.t[i - 1][0] > a) i--;
    this.t.splice(i, 0, [a, b]);
  }
}

export function edgeSpeed(g: RailGraph, step: RouteStep, stock: ServiceSpec['stock']): number {
  const e = step.edge, f = TIMETABLE.fallbackMaxKmh;
  const limit = e.maxKmh ?? (e.region === 'sabah' ? f.sabah : e.electrified ? f.mainElectric : e.use === 'freight' ? f.branch : f.mainDiesel);
  return Math.min(limit, STOCK[stock].maxKmh);
}
export function conditionFactor(condition: number): number {
  return 1 + Math.max(0, CONDITION.slowBelow - condition) * CONDITION.slowPerPoint;
}
export function runMinutes(g: RailGraph, step: RouteStep, stock: ServiceSpec['stock'], condition: TrackCondition, tune: Tune = PLAIN): number {
  return (tune.extra[step.edge.id] ?? 0) + tune.run * (step.edge.km / edgeSpeed(g, step, stock)) * 60 * TIMETABLE.runningAllowance * conditionFactor(condition(step.edge.id));
}

type Times = Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep' | 'peakExtra'>;
/** Extra peak trips: half in the morning, half in the evening. */
function peakTimes(n: number): number[] { const am = Math.ceil(n / 2), at = (from: number, k: number, i: number) => Math.round(from + (90 * (i + 0.5)) / k); return Array.from({ length: n }, (_, i) => (i < am ? at(400, am, i) : at(1020, n - am, i - am))); }
export function departures(s: Times): number[] {
  const n = s.tripsPerDay;
  if (n <= 0) return [];
  const base = n === 1 ? [s.firstDep] : Array.from({ length: n }, (_, i) => Math.round(s.firstDep + ((s.lastDep - s.firstDep) * i) / (n - 1)));
  return s.peakExtra ? [...base, ...peakTimes(s.peakExtra)].sort((a, b) => a - b) : base;
}

const interval = (s: Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep'>) => (s.tripsPerDay > 1 ? (s.lastDep - s.firstDep) / (s.tripsPerDay - 1) : 24 * 60);
/**
 * On a quiet line one train goes out and comes back before the next departure, so the return trips leave later.
 * Otherwise trains leave both ends at the same time (offset 0).
 */
export function returnOffset(s: Times, tripMin: number, turn = TIMETABLE.turnroundMin): number {
  const cycle = 2 * (tripMin + turn);
  return !s.peakExtra && interval(s) >= cycle && s.lastDep + cycle <= 27 * 60 ? Math.ceil((tripMin * 1.1 + turn) / 5) * 5 : 0;
}

export function buildTimetable(g: RailGraph, services: ServiceSpec[], condition: TrackCondition, tune: Tune = PLAIN): Timetable {
  const single = new Map<string, Slots>(), lanes = new Map<string, Lane>();
  const failed: string[] = [];
  type Plan = { s: ServiceSpec; dep: number; up: boolean; n: number; steps: RouteStep[]; stops: string[] };
  const plans: Plan[] = [];
  for (const s of services) {
    if (s.status !== 'running' || s.tripsPerDay <= 0) continue;
    const el = wayOf(s.stock);
    const down = g.routeVia(s.stops, el), up = g.routeVia([...s.stops].reverse(), el);
    if (!down || !up || !down.steps.length) { failed.push(s.id); continue; }
    const free = down.steps.reduce((x, st) => x + runMinutes(g, st, s.stock, condition, tune), 0) + (s.stops.length - 2) * STOCK[s.stock].stopPenaltyMin * tune.stop;
    const back = returnOffset(s, free, tune.turnround);
    departures(s).forEach((dep, n) => {
      plans.push({ s, dep, up: false, n, steps: down.steps, stops: s.stops });
      plans.push({ s, dep: dep + back, up: true, n, steps: up.steps, stops: [...s.stops].reverse() });
    });
  }
  const rank = (s: ServiceSpec) => (s.priority ? -1 : STOCK[s.stock].freight ? 2 : s.category === 'express' || s.category === 'night' ? 0 : 1);
  // Ids break ties, so the order never depends on input order.
  plans.sort((a, b) => rank(a.s) - rank(b.s) || a.dep - b.dep || (a.s.id < b.s.id ? -1 : a.s.id > b.s.id ? 1 : 0) || +a.up - +b.up);

  const trains: Train[] = [];
  for (const p of plans) {
    const stock = STOCK[p.s.stock];
    const legs: TrainLeg[] = [];
    const stops: Train['stops'] = [{ station: p.stops[0], arr: p.dep, dep: p.dep }];
    let t = p.dep, held = 0, next = 1, i = 0, sec = 0, atStop = true;
    const endNode = (st: RouteStep) => (st.forward ? st.edge.b : st.edge.a);
    while (i < p.steps.length) {
      // Collect one section: a double-track edge, or single-track edges up to the next passing place.
      let j = i;
      if (p.steps[i].edge.tracks === 1)
        while (j + 1 < p.steps.length && p.steps[j + 1].edge.tracks === 1 && !g.nodes.get(endNode(p.steps[j]))!.loop) j++;
      const parts: { step: RouteStep; run: number; dwell: number; stop: string | null }[] = [];
      let nx = next;
      for (let k = i; k <= j; k++) {
        const st = g.stationAtNode.get(endNode(p.steps[k]));
        const isStop = nx < p.stops.length && st === p.stops[nx];
        if (isStop) nx++;
        parts.push({ step: p.steps[k], run: runMinutes(g, p.steps[k], p.s.stock, condition, tune), dwell: isStop && k < p.steps.length - 1 ? stock.stopPenaltyMin * tune.stop * (tune.quick?.at.has(st!) ? tune.quick.stop : 1) * (tune.quick?.boards?.has(st!) ? tune.quick.board! : 1) : 0, stop: isStop ? st! : null });
      }
      const total = parts.reduce((x, q) => x + q.run + q.dwell, 0) - parts[parts.length - 1].dwell;
      let go: number;
      const own = !!p.s.apart && parts.every((q) => p.s.apart!.includes(q.step.edge.id));
      if (own) go = t; else if (p.steps[i].edge.tracks === 1) {
        // Every edge in the section must be free for the whole passage (token working).
        go = t;
        for (let again = true; again;) {
          again = false;
          for (const q of parts) {
            const e = (single.get(q.step.edge.id) ?? new Slots()).earliest(go, total + TIMETABLE.singleClearMin);
            if (e > go) { go = e; again = true; }
          }
        }
        for (const q of parts) {
          if (!single.has(q.step.edge.id)) single.set(q.step.edge.id, new Slots());
          single.get(q.step.edge.id)!.add(go, go + total + TIMETABLE.singleClearMin);
        }
      } else {
        // On four tracks the fast trains have a pair of their own.
        const key = p.steps[i].edge.id + (p.steps[i].forward ? '>' : '<') + (p.steps[i].edge.tracks === 4 && (p.s.category === 'express' || p.s.category === 'night') ? 'f' : '');
        if (!lanes.has(key)) lanes.set(key, new Lane());
        go = lanes.get(key)!.earliest(t, total, TIMETABLE.headwayMin);
        lanes.get(key)!.add(go, go + total);
      }
      held += go - t;
      if (atStop) stops[stops.length - 1].dep = go;   // held at a station: its departure moves too
      t = go;
      for (const q of parts) {
        atStop = q.stop !== null;
        legs.push({ step: q.step, enter: t, leave: t + q.run, sec, ...(own ? { own } : {}) });
        t += q.run;
        if (q.stop) { stops.push({ station: q.stop, arr: t, dep: t + q.dwell }); next++; }
        t += q.dwell;
      }
      i = j + 1; sec++;
    }
    const last = legs[legs.length - 1].leave;
    trains.push({ id: `${p.s.id}#${p.n}${p.up ? 'u' : 'd'}`, service: p.s.id, up: p.up, stock: p.s.stock, legs, start: legs[0].enter, end: last, held, stops });
  }
  return { trains, failed };
}

export interface TrainPos { edge: RouteStep; frac: number }
/** Where a train is at a given minute, or null when it is not out on the line. */
export function positionAt(train: Train, minute: number): TrainPos | null {
  if (minute < train.start || minute > train.end) return null;
  let lo = 0, hi = train.legs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (train.legs[m].enter <= minute) lo = m; else hi = m - 1; }
  const l = train.legs[lo];
  const f = l.leave > l.enter ? Math.min(1, (minute - l.enter) / (l.leave - l.enter)) : 1;
  return { edge: l.step, frac: l.step.forward ? f : 1 - f };
}

/** Train sets needed to run a service, from the longest trip in the timetable. */
export function setsNeeded(tripMin: number, s: Times, turn = TIMETABLE.turnroundMin): number {
  if (s.tripsPerDay <= 0) return 0;
  if (returnOffset(s, tripMin, turn)) return 1;
  // Trains leave both ends together, so one set can only cover a pair of trips when the gap allows it.
  const sets = Math.min(2 * s.tripsPerDay, Math.max(2, Math.ceil((2 * (tripMin + turn)) / Math.max(1, interval(s))))) + Math.ceil(((s.peakExtra ?? 0) / 2) * Math.min(1, (2 * (tripMin + turn)) / 90));
  return Math.ceil(sets * (1 + TIMETABLE.spareRatio) - 0.5);
}
