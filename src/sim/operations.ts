/**
 * One day of trains, one by one. This is what Dispatcher speed shows, and what the averages for faster speeds are measured from.
 *
 * Some trains meet a small problem and run late. A late train keeps its planned place in the queue for each section,
 * so trains behind it, or waiting to come the other way on single track, are late too.
 */
import { DELAY, TIMETABLE } from '../config/balance';
import { rand } from './rng';
import type { Timetable, TrackCondition, Train } from './timetable';

export interface TrainRun { train: Train; /** Actual minutes, matching train.legs. */ enter: number[]; leave: number[]; late: number; cause: number }
export interface DayRun { runs: TrainRun[]; onTime: Record<string, number>; delay: Record<string, number> }

export function runDay(tt: Timetable, seed: number, day: number, extraChance: number, condition: TrackCondition, stream = 'delay', bad?: { slow: Map<string, number>; stranded: Map<string, number> }): DayRun {
  const runs: TrainRun[] = tt.trains.map((train) => ({ train, enter: [], leave: [], late: 0, cause: 0 }));
  // Each train may lose time once, before one of its sections.
  const hit = runs.map(({ train }) => {
    const hours = (train.end - train.start) / 60;
    let c = 0, km = 0; for (const l of train.legs) { c += condition(l.step.edge.id) * l.step.edge.km; km += l.step.edge.km; }
    const chance = DELAY.chance + DELAY.perHour * hours + Math.max(0, 80 - c / km) * DELAY.perConditionPoint + extraChance;
    if (rand(seed, stream, day, train.id) >= Math.min(0.9, chance)) return null;
    const secs = train.legs[train.legs.length - 1].sec + 1;
    return { sec: Math.floor(rand(seed, stream + ':where', day, train.id) * secs), min: -Math.log(1 - rand(seed, stream + ':size', day, train.id)) * DELAY.meanMin };
  });
  // Broken-down trains, and sections where every train has to slow down or stop for a signal.
  const stuck = new Map<string, number>();
  if (bad?.stranded.size) for (const [s, min] of bad.stranded) { const mine = tt.trains.filter((t) => t.service === s); if (mine.length) stuck.set(mine[Math.floor(rand(seed, 'stranded', day, s) * mine.length)].id, min); }
  // Sections in planned order. Whoever was planned first goes first, so nobody can block anybody for good.
  const jobs: { r: number; a: number; b: number; at: number }[] = [];
  runs.forEach(({ train: { legs } }, r) => { for (let a = 0; a < legs.length;) { let b = a; while (b + 1 < legs.length && legs[b + 1].sec === legs[a].sec) b++; jobs.push({ r, a, b, at: legs[a].enter }); a = b + 1; } });
  jobs.sort((x, y) => x.at - y.at || (runs[x.r].train.id < runs[y.r].train.id ? -1 : 1));
  const free = new Map<string, number>(), lane = new Map<string, [number, number]>();
  for (const j of jobs) {
    const run = runs[j.r], legs = run.train.legs, first = legs[j.a], last = legs[j.b], single = first.step.edge.tracks === 1;
    const planned = last.leave - first.enter;
    let go = first.enter;
    if (j.a > 0) go = Math.max(go, run.leave[j.a - 1] + Math.min(1, first.enter - legs[j.a - 1].leave));   // a late train cuts its stop short
    const h = hit[j.r]; if (h && h.sec === first.sec) { go += h.min; run.cause = h.min; }
    if (j.a === 0 && stuck.has(run.train.id)) { go += stuck.get(run.train.id)!; run.cause = stuck.get(run.train.id)!; }
    if (bad?.slow.size) for (let i = j.a; i <= j.b; i++) { const m = bad.slow.get(legs[i].step.edge.id); if (m) { const x = m * (0.4 + 0.6 * rand(seed, 'slow', day, run.train.id + legs[i].step.edge.id)); go += x; run.cause += x; } }
    const key = first.step.edge.id + (first.step.forward ? '>' : '<');
    if (first.own) { /* a track of its own */ } else if (single) for (let i = j.a; i <= j.b; i++) go = Math.max(go, free.get(legs[i].step.edge.id) ?? 0);
    else go = Math.max(go, (lane.get(key)?.[0] ?? -99) + TIMETABLE.headwayMin * 0.75);
    const late = go - first.enter, slack = planned * (1 - 1 / TIMETABLE.runningAllowance) * DELAY.recovery;
    let took = planned - Math.min(late, slack);
    if (!single && !first.own) took = Math.max(took, (lane.get(key)?.[1] ?? -99) + TIMETABLE.headwayMin * 0.75 - go);
    const f = took / planned;
    for (let i = j.a; i <= j.b; i++) { run.enter[i] = go + (legs[i].enter - first.enter) * f; run.leave[i] = go + (legs[i].leave - first.enter) * f; }
    if (first.own) continue;
    if (single) for (let i = j.a; i <= j.b; i++) free.set(legs[i].step.edge.id, go + took + TIMETABLE.singleClearMin * 0.5);
    else lane.set(key, [go, go + took]);
  }
  const n: Record<string, number> = {}, ok: Record<string, number> = {}, sum: Record<string, number> = {};
  for (const r of runs) {
    r.late = Math.max(0, r.leave[r.leave.length - 1] - r.train.end);
    const s = r.train.service; n[s] = (n[s] ?? 0) + 1; ok[s] = (ok[s] ?? 0) + +(r.late <= DELAY.onTimeWithin); sum[s] = (sum[s] ?? 0) + r.late;
  }
  return { runs, onTime: Object.fromEntries(Object.keys(n).map((s) => [s, ok[s] / n[s]])), delay: Object.fromEntries(Object.keys(n).map((s) => [s, sum[s] / n[s]])) };
}

/** Average punctuality and lateness of each service, measured over sample days that never appear in the game itself. */
export function averageDay(tt: Timetable, extraChance: number, condition: TrackCondition): { onTime: Record<string, number>; delay: Record<string, number> } {
  const onTime: Record<string, number> = {}, delay: Record<string, number> = {};
  if (!tt.trains.length) return { onTime, delay };
  const days = Math.min(DELAY.sampleDaysMax, Math.ceil(DELAY.sampleTrains / tt.trains.length));
  for (let d = 0; d < days; d++) {
    const r = runDay(tt, 0x5a11, d, extraChance, condition, 'sample');
    for (const s in r.onTime) { onTime[s] = (onTime[s] ?? 0) + r.onTime[s] / days; delay[s] = (delay[s] ?? 0) + r.delay[s] / days; }
  }
  return { onTime, delay };
}
