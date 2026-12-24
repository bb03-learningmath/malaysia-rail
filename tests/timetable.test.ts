import { describe, expect, it } from 'vitest';
import { RailGraph } from '../src/sim/graph';
import { buildTimetable, positionAt, setsNeeded, type Timetable } from '../src/sim/timetable';
import type { Network } from '../src/sim/types';
import { line, svc } from './net';
const at = (c: number) => () => c;

/** Two trains clash if both are inside the same single-track edge at once, or overtake on double track. */
function conflicts(net: Network, tt: Timetable): string[] {
  const by = new Map<string, { id: string; f: boolean; a: number; b: number }[]>(), out: string[] = [];
  for (const t of tt.trains) for (const l of t.legs) { const k = l.step.edge.id; (by.get(k) ?? by.set(k, []).get(k)!).push({ id: t.id, f: l.step.forward, a: l.enter, b: l.leave }); }
  for (const e of net.edges) {
    const v = (by.get(e.id) ?? []).sort((x, y) => x.a - y.a);
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
      if (e.tracks === 1 && v[j].a < v[i].b - 1e-6) out.push(`${e.id}: ${v[i].id} and ${v[j].id}`);
      if (e.tracks === 2 && v[i].f === v[j].f && (v[j].b < v[i].b - 1e-6 || v[j].a - v[i].a < 1)) out.push(`${e.id}: ${v[j].id} passes ${v[i].id}`);
    }
  }
  return out;
}

describe('timetable', () => {
  it('keeps opposing trains apart on single track', () => {
    const net = line({ n: 5, km: 8, loops: [2] });
    const tt = buildTimetable(new RailGraph(net), [svc({ stops: ['s0', 's1', 's2', 's3', 's4'], tripsPerDay: 20 }), svc({ id: 'f', stock: 'freightLoco', stops: ['s0', 's4'], tripsPerDay: 6 })], at(80));
    expect(tt.trains).toHaveLength(52);
    expect(conflicts(net, tt)).toEqual([]);
  });
  it('holds trains less when there is a passing loop', () => {
    const held = (loops: number[]) => buildTimetable(new RailGraph(line({ n: 5, km: 8, loops })), [svc({ stops: ['s0', 's4'], tripsPerDay: 20 })], at(80)).trains.reduce((x, t) => x + t.held, 0);
    expect(held([2])).toBeLessThan(held([]));
  });
  it('does not let a fast train overtake on double track', () => {
    const net = line({ n: 6, km: 10, tracks: 2, electrified: true });
    const tt = buildTimetable(new RailGraph(net), [svc({ stock: 'freightLoco', stops: ['s0', 's5'], tripsPerDay: 8 }), svc({ id: 'x', stock: 'expressEmu', stops: ['s0', 's5'], tripsPerDay: 8, firstDep: 363 })], at(80));
    expect(conflicts(net, tt)).toEqual([]);
  });
  it('gives the same result whatever order services are listed in', () => {
    const net = line({ n: 5, km: 8, loops: [2] }), a = svc({ stops: ['s0', 's4'] }), b = svc({ id: 'b', stops: ['s1', 's3'], tripsPerDay: 7 });
    expect(buildTimetable(new RailGraph(net), [a, b], at(80))).toEqual(buildTimetable(new RailGraph(net), [b, a], at(80)));
  });
  it('refuses electric trains where there is no wire', () => {
    expect(buildTimetable(new RailGraph(line({ n: 3, km: 5 })), [svc({ stock: 'commuterEmu' })], at(80)).failed).toEqual(['a']);
  });
  it('is slower on track in poor condition', () => {
    const g = new RailGraph(line({ n: 3, km: 5 })), dur = (c: number) => { const t = buildTimetable(g, [svc({ tripsPerDay: 1 })], at(c)).trains[0]; return t.end - t.start; };
    expect(dur(30)).toBeGreaterThan(dur(80)); expect(dur(80)).toBe(dur(70));
  });
  it('places a train at its start and end', () => {
    const t = buildTimetable(new RailGraph(line({ n: 3, km: 5 })), [svc({ tripsPerDay: 1 })], at(80)).trains[0];
    expect(positionAt(t, t.start)!.frac).toBeCloseTo(t.legs[0].step.forward ? 0 : 1);
    expect(positionAt(t, t.end + 1)).toBeNull();
  });
  it('needs more trains for a busier service', () => {
    expect(setsNeeded(60, svc({ tripsPerDay: 30 }))).toBeGreaterThan(setsNeeded(60, svc({ tripsPerDay: 6 })));
  });
});
