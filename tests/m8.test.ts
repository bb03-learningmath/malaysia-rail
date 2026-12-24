import { describe, expect, it } from 'vitest';
import { ANSWERS, LIFT, OUTAGE, SMALL } from '../src/config/m8';
import { changesFor, firstService, gaugeFor, lineCost } from '../src/sim/lines';
import { feederAt, loads, wireIn } from '../src/sim/power';
import { live, propose } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import { cannot, liftsDay, quietEnough, stepFree } from '../src/sim/station';
import { buildTimetable, type Tune } from '../src/sim/timetable';
import * as V from '../src/sim/volt';
import type { LineId } from '../src/sim/types';
import { fresh, net, run } from './world';

const rich = (seed = 1) => { const g = fresh(seed), st = g.state; st.player.sandbox = true; for (const r of ['peninsula', 'sabah', 'sarawak'] as const) st.regions[r].cash = 2e9; g.bump(); return g; };
const study = (g: ReturnType<typeof fresh>, l: LineId) => { g.state.lines[l] = { study: [{ id: 'new', cost: 1, agency: 1, minutes: 1, riders: 300, perYear: 0 }] }; };
const lay = (g: ReturnType<typeof fresh>, l: LineId, plan = {}) => { g.state.changes.push(...changesFor(g, l, 'new', 'rail', plan)); g.remap(); const c = { now: 95, known: 95, seen: 0 }; for (const [e, x] of g.graph.edges) if (e.startsWith('L-')) g.state.edgeCondition[e] ??= { track: { ...c }, signals: { ...c }, wire: x.electrified ? { ...c } : null, bridges: { ...c } }; for (const s of g.graph.stations.keys()) if (s.startsWith('n-')) g.state.stationCondition[s] ??= { ...c }; return g; };
const failed = (seed = 1) => { const g = rich(seed), f = loads(g).filter((x) => x.region === 'peninsula' && x.mw > 0.5).find((x) => { g.state.fleet.volt.out = { [x.id]: 9 }; return V.lender(g, x.id); })!; g.state.fleet.volt.out = { [f.id]: 9 }; g.bump(); return { g, id: f.id }; };
const slow = (g: ReturnType<typeof fresh>) => Object.values(V.voltSlow(g, 'peninsula')).reduce((a, b) => a + b, 0);

describe('new railways', () => {
  it('are 1,000 mm and electric, whatever the plan says', () => {
    const g = rich(); study(g, 'kidurong'); expect(propose(g, 'line', ['kidurong'], undefined, { route: 'new', wired: false, gauge: 1435 })).toMatchObject({ ok: true }); expect(live(g)[0]).toMatchObject({ wired: true, gauge: 1000 });
    expect(lineCost(g, 'kidurong', 'new')).toBeGreaterThan(lineCost(g, 'kidurong', 'new', { wired: false }));
  });
  it('get electric trains and a feeding point of their own in Sarawak', () => {
    const g = lay(rich(), 'kidurong'); expect(wireIn(g, 'sarawak')).toBe(true); expect(firstService(g, 'kidurong', 'rail').stock).toBe('regionalEmu'); const f = loads(g).filter((x) => x.region === 'sarawak'); expect(f.length).toBeGreaterThan(0); expect(wireIn(rich(), 'sabah')).toBe(false);
  });
  it('a line from an old save keeps its diesel trains and its gauge', () => {
    const g = lay(rich(), 'kidurong', { wired: false, gauge: 1435 }); expect(firstService(g, 'kidurong', 'rail').stock).toBe('stdDmu'); expect(gaugeFor(g, 'miri')).toBe(1435); expect(wireIn(g, 'sarawak')).toBe(false);
  });
});
describe('power outages', () => {
  it('each answer helps in its own way, once', () => {
    const { g, id } = failed(), base = slow(g); expect(base).toBeGreaterThan(0); g.state.trust[id] = 50;
    expect(V.answerOutage(g, id, 'inform').ok).toBe(true); expect(slow(g)).toBeCloseTo(base); expect(g.state.trust[id]).toBeGreaterThan(50); expect(V.answerOutage(g, id, 'inform').ok).toBe(false);
    expect(V.answerOutage(g, id, 'hold').ok).toBe(true); expect(slow(g)).toBeCloseTo(base * ANSWERS.hold.slow);
    const cash = g.state.regions.peninsula.cash; expect(V.answerOutage(g, id, 'rescue').ok).toBe(true); expect(g.state.regions.peninsula.cash).toBeCloseTo(cash - ANSWERS.rescue.cost); expect(slow(g)).toBeCloseTo(base * ANSWERS.hold.slow * ANSWERS.rescue.slow);
    const now = slow(g); expect(V.answerOutage(g, id, 'feed').ok).toBe(true); expect(slow(g)).toBeCloseTo(now); g.state.day++; expect(slow(g)).toBeCloseTo(now * ANSWERS.feed.slow);
  });
  it('without money or a neighbour with power, some answers are not there', () => {
    const { g, id } = failed(); g.state.regions.peninsula.cash = 0; expect(V.answerOutage(g, id, 'buses').ok).toBe(false); expect(V.answerOutage(g, id, 'hold').ok).toBe(true);
    for (const x of loads(g)) g.state.fleet.volt.out[x.id] = 9; g.state.regions.peninsula.cash = 1e9; expect(V.answerOutage(g, id, 'feed')).toMatchObject({ ok: false, why: { key: 'why.noLender' } }); expect(V.answerOutage(g, 'nowhere', 'hold').ok).toBe(false);
  });
  it('batteries cut the harm', () => { const { g, id } = failed(), base = slow(g); expect(V.voltWork(g, 'battery', id).ok).toBe(true); g.state.day += OUTAGE.battery.days + 1; g.state.fleet.volt.out[id] = g.state.day + 5; V.voltDay(g); expect(g.state.fleet.volt.battery[id]).toBe(true); expect(slow(g)).toBeCloseTo(base * OUTAGE.battery.slow); });
  it('come from the seed, end by themselves, and can be switched off', () => {
    const play = (calm: boolean) => { const g = rich(5); g.state.fleet.volt.calm = calm; const log: string[] = []; for (let i = 0; i < 900; i++) { V.voltDay(g); log.push(Object.keys(g.state.fleet.volt.out).join()); g.state.day++; } return { log: log.join('|'), did: Object.keys(g.state.fleet.volt.did).length, any: log.some(Boolean), end: log.some((x, i) => !x && !!log[i - 1]) }; };
    const a = play(false); expect(a.any).toBe(true); expect(a.end).toBe(true); expect(play(false).log).toBe(a.log); expect(play(true).any).toBe(false);
  });
  it('the fleet office tells passengers without being asked', () => { const g = rich(5); g.state.help.fleet = true; let seen = false; for (let i = 0; i < 900 && !seen; i++) { V.voltDay(g); const id = Object.keys(g.state.fleet.volt.out)[0]; if (id) { seen = true; expect(g.state.fleet.volt.did[id].inform).toBe(g.state.day); expect(g.state.fleet.volt.did[id].buses).toBeUndefined(); } g.state.day++; } expect(seen).toBe(true); });
  it('trams slow down when their point is out', () => { const g = rich(), s = g.state.services[0].stops[0], id = feederAt(g, s)!; expect(V.outageOf(g, id)).toBe(1); g.state.fleet.volt.out[id] = 9; expect(V.outageOf(g, id)).toBe(OUTAGE.tram); });
});
describe('small station works', () => {
  const g = rich(), id = g.state.services.find((s) => s.region === 'peninsula')!.stops[0];
  it('each changes something real', () => {
    const saved = () => (g as unknown as { savedAt(x: string, y: string[]): number }).savedAt(id, []); let last = saved();
    for (const u of ['sheet', 'cool', 'walks'] as const) { g.state.fit[id] = { ...g.state.fit[id], [u]: true }; expect(saved(), u).toBeGreaterThan(last); last = saved(); }
    const list = g.state.services.filter((x) => x.status === 'running' && x.region === 'peninsula'), all = new Set(list.flatMap((x) => x.stops)), time = (tune?: Tune) => buildTimetable(g.graph, list, () => 95, tune).trains.reduce((a, t) => a + t.end - t.start - t.held, 0);
    const plain: Tune = { turnround: 20, stop: 1, run: 1, extra: {} }; expect(time({ ...plain, quick: { at: new Set(), stop: 1, boards: all, board: SMALL.boards } })).toBeLessThan(time(plain));
  });
  it('ramps keep a station step-free when the lifts fail', () => { expect(stepFree({ lifts: true })).toBe(true); expect(stepFree({ lifts: true, liftOut: 9 })).toBe(false); expect(stepFree({ lifts: true, liftOut: 9, ramps: true })).toBe(true); });
  it('lifts fail now and then and are mended', () => {
    const h = rich(3), sts = [...new Set(h.state.services.filter((s) => s.region === 'peninsula').flatMap((s) => s.stops))].slice(0, 12); for (const s of sts) h.state.fit[s] = { lifts: true }; let out = 0, back = 0; for (let i = 0; i < 700; i++) { const b = sts.filter((s) => h.state.fit[s].liftOut !== undefined).length; liftsDay(h); const n = sts.filter((s) => h.state.fit[s].liftOut !== undefined).length; if (n > b) out++; if (n < b) back++; h.state.day++; } expect(out).toBeGreaterThan(3); expect(back).toBeGreaterThan(3); expect(LIFT.days[1]).toBeLessThan(30);
  });
  it('people cross on foot only where few trains pass, and a bus station needs a bay', () => { const busy = [...g.graph.stations.keys()].find((s) => !quietEnough(g, s)); if (busy) expect(['tooBusy', 'noSpace', 'oneSide', 'already', 'onePlatform']).toContain(cannot(g, busy, 'footpath')); expect(cannot(g, id, 'busStation')).toBe('needBay'); expect(SMALL.crossTrips).toBeLessThan(100); });
});
it('takes saves from before Milestone 8', () => { const g = rich(); run(g, 2); const o = JSON.parse(serialize(g.state)); o.version = 10; for (const k of ['did', 'battery', 'calm']) delete o.fleet.volt[k]; const up = deserialize(JSON.stringify(o), net); expect(up.version).toBe(13); expect(up.fleet.volt).toMatchObject({ did: {}, battery: {}, calm: false }); g.load(up); run(g, 2); expect(serialize(deserialize(serialize(g.state), net))).toBe(serialize(g.state)); });
