/** Measures positions along a train's route, so carriages can follow the curves behind the front one. */
import type { Train } from '../sim/timetable';
export class RoutePath {
  readonly km: number;
  readonly legStart: number[] = [];
  /** Section found by the last call to progress(). */
  leg = 0;
  readonly legs: number; readonly end: string;
  private d: number[] = []; private lon: number[] = []; private lat: number[] = [];
  constructor(train: Train) {
    this.legs = train.legs.length; this.end = train.stops[train.stops.length - 1].station;
    let base = 0;
    for (const { step } of train.legs) {
      this.legStart.push(base);
      const c = step.forward ? step.edge.coords : [...step.edge.coords].reverse();
      const seg: number[] = [0];
      for (let i = 1; i < c.length; i++) seg.push(seg[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
      const f = seg[seg.length - 1] ? step.edge.km / seg[seg.length - 1] : 0;
      c.forEach((p, i) => { this.d.push(base + seg[i] * f); this.lon.push(p[0]); this.lat.push(p[1]); });
      base += step.edge.km;
    }
    this.km = base; this.legStart.push(base);
  }
  at(km: number, out: [number, number]): [number, number] {
    const d = this.d, x = Math.min(this.km, Math.max(0, km));
    let lo = 0, hi = d.length - 1;
    while (lo < hi - 1) { const m = (lo + hi) >> 1; if (d[m] <= x) lo = m; else hi = m; }
    const f = d[hi] > d[lo] ? (x - d[lo]) / (d[hi] - d[lo]) : 0;
    out[0] = this.lon[lo] + (this.lon[hi] - this.lon[lo]) * f; out[1] = this.lat[lo] + (this.lat[hi] - this.lat[lo]) * f;
    return out;
  }
  /** Distance travelled at a given minute, or -1 when the train is not out. `enter` and `leave` are the times on each section. */
  progress(enter: number[], leave: number[], minute: number): number {
    if (minute < enter[0] || minute > leave[leave.length - 1]) return -1;
    let lo = 0, hi = enter.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (enter[m] <= minute) lo = m; else hi = m - 1; }
    const f = leave[lo] > enter[lo] ? Math.min(1, (minute - enter[lo]) / (leave[lo] - enter[lo])) : 1;
    this.leg = lo;
    return this.legStart[lo] + f * (this.legStart[lo + 1] - this.legStart[lo]);
  }
}
