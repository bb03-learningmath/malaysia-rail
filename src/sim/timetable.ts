/**
 * Builds one day's timetable.
 *
 * Trains are placed one at a time in order of departure. Each train takes the earliest path that does not
 * clash with trains already placed, waiting where it has to:
 *  - single track: one train at a time in a section. A section runs between two places where trains can pass.
 *  - double track: trains the same way keep a minimum gap and cannot overtake between nodes.
 * A train only ever waits at a place where others can pass it, so the result cannot deadlock.
 * Simplification: a passing place can hold any number of waiting trains.
 */
import { CONDITION, STOCK, TIMETABLE } from '../config/balance';
import type { RailGraph, RouteStep } from './graph';
import type { ServiceSpec } from './types';

export interface TrainLeg { step: RouteStep; enter: number; leave: number }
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
export function runMinutes(g: RailGraph, step: RouteStep, stock: ServiceSpec['stock'], condition: number): number {
  return (step.edge.km / edgeSpeed(g, step, stock)) * 60 * TIMETABLE.runningAllowance * conditionFactor(condition);
}

export function departures(s: Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep'>): number[] {
  const n = s.tripsPerDay;
  if (n <= 0) return [];
  if (n === 1) return [s.firstDep];
  return Array.from({ length: n }, (_, i) => Math.round(s.firstDep + ((s.lastDep - s.firstDep) * i) / (n - 1)));
}

export function buildTimetable(g: RailGraph, services: ServiceSpec[], condition: number): Timetable {
  const single = new Map<string, Slots>(), lanes = new Map<string, Lane>();
  const failed: string[] = [];
  type Plan = { s: ServiceSpec; dep: number; up: boolean; n: number; steps: RouteStep[]; stops: string[] };
  const plans: Plan[] = [];
  for (const s of services) {
    if (s.status !== 'running' || s.tripsPerDay <= 0) continue;
    const el = STOCK[s.stock].electric;
    const down = g.routeVia(s.stops, el), up = g.routeVia([...s.stops].reverse(), el);
    if (!down || !up || !down.steps.length) { failed.push(s.id); continue; }
    departures(s).forEach((dep, n) => {
      plans.push({ s, dep, up: false, n, steps: down.steps, stops: s.stops });
      plans.push({ s, dep, up: true, n, steps: up.steps, stops: [...s.stops].reverse() });
    });
  }
  // Freight gives way at equal times; ids break ties so the order never depends on input order.
  plans.sort((a, b) => a.dep - b.dep || +STOCK[a.s.stock].freight - +STOCK[b.s.stock].freight || (a.s.id < b.s.id ? -1 : a.s.id > b.s.id ? 1 : 0) || +a.up - +b.up);

  const trains: Train[] = [];
  for (const p of plans) {
    const stock = STOCK[p.s.stock];
    const legs: TrainLeg[] = [];
    const stops: Train['stops'] = [{ station: p.stops[0], arr: p.dep, dep: p.dep }];
    let t = p.dep, held = 0, next = 1, i = 0;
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
        parts.push({ step: p.steps[k], run: runMinutes(g, p.steps[k], p.s.stock, condition), dwell: isStop && k < p.steps.length - 1 ? stock.stopPenaltyMin : 0, stop: isStop ? st! : null });
      }
      const total = parts.reduce((x, q) => x + q.run + q.dwell, 0) - parts[parts.length - 1].dwell;
      let go: number;
      if (p.steps[i].edge.tracks === 1) {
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
        const key = p.steps[i].edge.id + (p.steps[i].forward ? '>' : '<');
        if (!lanes.has(key)) lanes.set(key, new Lane());
        go = lanes.get(key)!.earliest(t, total, TIMETABLE.headwayMin);
        lanes.get(key)!.add(go, go + total);
      }
      held += go - t;
      if (go > t) stops.filter((q) => q === stops[stops.length - 1] && legs.length > 0 && q.arr === stopArrival(legs)).forEach((q) => { q.dep = go; });
      t = go;
      for (const q of parts) {
        legs.push({ step: q.step, enter: t, leave: t + q.run });
        t += q.run;
        if (q.stop) { stops.push({ station: q.stop, arr: t, dep: t + q.dwell }); next++; }
        t += q.dwell;
      }
      i = j + 1;
    }
    const last = legs[legs.length - 1].leave;
    trains.push({ id: `${p.s.id}#${p.n}${p.up ? 'u' : 'd'}`, service: p.s.id, up: p.up, stock: p.s.stock, legs, start: legs[0].enter, end: last, held, stops });
  }
  return { trains, failed };
}
const stopArrival = (legs: TrainLeg[]) => legs[legs.length - 1].leave;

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
export function setsNeeded(tripMin: number, s: Pick<ServiceSpec, 'tripsPerDay' | 'firstDep' | 'lastDep'>): number {
  if (s.tripsPerDay <= 0) return 0;
  const gap = s.tripsPerDay > 1 ? (s.lastDep - s.firstDep) / (s.tripsPerDay - 1) : 24 * 60;
  // Trains leave both ends at the same time, so one set can only cover a pair of trips when the gap allows it.
  const cycle = 2 * (tripMin + TIMETABLE.turnroundMin);
  const sets = Math.min(2 * s.tripsPerDay, Math.max(2, Math.ceil(cycle / Math.max(1, gap))));
  return Math.ceil(sets * (1 + TIMETABLE.spareRatio) - 0.5);
}
