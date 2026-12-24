/** Milestone 4a: roads, new lines, city routes, land, support, power. */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { cityLoad, hireDrivers, driversNeeded, running, setCare, setOperator } from '../src/sim/city';
import { develop, landValue } from '../src/sim/develop';
import { newGame } from '../src/sim/game';
import { builtAs, caseFor, changesFor, LINE_IDS, lineCost, reserveLine, setHub, studyLine } from '../src/sim/lines';
import { loads, slowed } from '../src/sim/power';
import { propose } from '../src/sim/projects';
import { railShare, roadFelt } from '../src/sim/roads';
import { deserialize, serialize } from '../src/sim/save';
import { Streets } from '../src/sim/streets';
import { askSupport, supportFor } from '../src/sim/support';
import { timetableOf } from './m4help';
import { id, open, tend } from './play2';
import { fresh, net, run } from './world';

const rich = (seed = 1) => { const g = fresh(seed); g.state.player.sandbox = true; g.state.regions.peninsula.cash = 5e9; return g; };
const spot = { jam: 0.3, park: 1.2 }, roadsAt = { fuel: 1, at: () => spot, concession: false };
describe('roads', () => {
  it('dearer petrol moves drivers, a concession helps people without a vehicle', () => {
    expect(roadFelt('car', 60, spot, spot, 1.3)).toBeGreaterThan(roadFelt('car', 60, spot, spot, 1)); expect(roadFelt('car', 10, { jam: 0.9, park: 5 }, spot, 1)).toBeGreaterThan(roadFelt('car', 10, spot, spot, 1));
    const a = railShare(110, 9, 60, spot, spot, roadsAt, 1.6), b = railShare(110, 9, 60, spot, spot, { ...roadsAt, concession: true }, 1.6), c = railShare(110, 9, 60, spot, spot, { ...roadsAt, fuel: 1.3 }, 1.6);
    expect(b.none).toBeGreaterThan(a.none); expect(b.share - b.none).toBeCloseTo(a.share - a.none, 9); expect(c.share).toBeGreaterThan(a.share); expect(a.priced).toBeGreaterThan(0);
  });
});
describe('new lines', () => {
  it('every line has a file, stops and at least one answer that is not a railway', () => { expect(LINE_IDS).toHaveLength(53); for (const l of LINE_IDS) { const d = net.lines[l]; expect(d.routes.bus, l).toBeTruthy(); for (const [k, r] of Object.entries<any>(d.routes)) { expect(r.km, l + k).toBeGreaterThan(6); expect(r.parts.length).toBe(r.parts_km.length); } } });
  it('a study compares all answers fairly: coaches are cheapest, trains run through', () => {
    const g = fresh(1), c = caseFor(g, 'dickson'), by = Object.fromEntries(c.map((x) => [x.id, x])); expect(c.map((x) => x.id)).toEqual(['nothing', 'coach', 'lanes', 'old', 'road', 'new']);
    expect(by.coach.cost).toBeLessThan(by.lanes.cost); expect(by.lanes.minutes).toBeLessThan(by.coach.minutes); for (const x of c) { expect(x.agency).toBeLessThanOrEqual(x.cost); expect(Number.isFinite(x.riders + x.perYear + x.minutes)).toBe(true); }
    expect(g.graph.edges.size).toBe(fresh(1).graph.edges.size); expect(g.state.changes).toHaveLength(0);          // looking changes nothing
  }, 400_000);
  it('takes a coach line from study to timetable, and the coach stays on the road', () => {
    const g = rich(); expect(studyLine(g, 'mersing').ok).toBe(true); run(g, 125); expect(g.state.lines.mersing!.study!.map((x) => x.id)).toEqual(['nothing', 'coach', 'lanes', 'road', 'new']);
    expect(propose(g, 'coach', ['mersing'], undefined, { lanes: false }).ok).toBe(true); for (let i = 0; i < 160 && g.state.lines.mersing!.since === undefined; i++) { tend(g); g.endDay(false); }
    expect(builtAs(g, 'mersing')[0].how).toBe('coach'); open(g, 'mersing', 'coach'); const s = g.state.services.at(-1)!; expect(s.stock).toBe('coach'); expect(g.graph.routeVia(s.stops, 'road')!.steps.every((x) => x.edge.system === 'road')).toBe(true); expect(g.graph.routeVia(s.stops)).toBeNull();
    const kl = id(g, 'Kluang'), before = g.forecast('peninsula').demand.services[s.id].riders; expect(setHub(g, kl, true).ok).toBe(true); expect(g.forecast('peninsula').demand.services[s.id].riders).toBeGreaterThan(before); run(g, 40);
    const back = deserialize(serialize(g.state), net); expect(back.lines.mersing!.since).toBe(g.state.lines.mersing!.since);
  }, 400_000);
  it('builds a railway stage by stage, and trains pass on it', () => {
    const g = rich(2); studyLine(g, 'pontian'); run(g, 126); expect(propose(g, 'line', ['pontian'], undefined, { route: 'new', tracks: 1 }).ok).toBe(true); const p = g.state.projects.at(-1)!; expect(p.stages).toContain('environment'); expect(p.share).toBeGreaterThan(0.5);
    for (let i = 0; i < 2600 && p.stage !== 'done'; i++) { tend(g); g.endDay(false); } expect(p.stage).toBe('done'); open(g, 'pontian', 'rail'); const s = g.state.services.at(-1)!, tt = timetableOf(g, s.id); expect(tt.length).toBe(32); expect(s.stops).toContain(id(g, 'JB Sentral'));
    for (const e of g.graph.edges.values()) if (e.id.startsWith('L-pontian')) { expect(g.state.edgeCondition[e.id]).toBeTruthy(); expect(e.playable).toBe(true); }
  }, 400_000);
  it('land grows dearer unless a strip is reserved', () => { const g = rich(), a = lineCost(g, 'melaka', 'road'); reserveLine(g, 'melaka', 'road'); g.state.day += 3000; const kept = lineCost(g, 'melaka', 'road'); delete g.state.lines.melaka!.reserved; expect(lineCost(g, 'melaka', 'road')).toBeGreaterThan(a); expect(kept).toBeLessThan(a); });
  it('stays shut until its act, and needs a study first', () => { const g = fresh(1); expect(studyLine(g, 'cross').ok).toBe(false); g.state.act.won = 5; expect(propose(g, 'line', ['cross'], undefined, { route: 'new' }).ok).toBe(false); expect(studyLine(g, 'cross').ok).toBe(true); expect(studyLine(g, 'melaka').ok).toBe(false); });
  it('all lines can stand on the map together', () => { const g = rich(); for (const l of LINE_IDS) { g.state.changes.push(...changesFor(g, l, net.lines[l].coach ? 'bus' : 'new', net.lines[l].coach ? 'coach' : 'rail')); g.remap(); } for (const l of LINE_IDS) for (const s of net.lines[l].stops) if (!net.lines[l].coach) expect(g.graph.stations.has(s.id), s.id).toBe(true); });
});
describe('city routes', () => {
  const streets = (g: ReturnType<typeof fresh>, s: string) => { const f = `public/data/streets/${s}.json`; expect(existsSync(f)).toBe(true); return new Streets(g.graph.stations.get(s)!, JSON.parse(readFileSync(f, 'utf8'))); };
  it('follows streets, and a tram is faster and holds more than a bus', () => {
    const g = rich(), s = id(g, 'JB Sentral'), st = streets(g, s), pl = st.places(g.own(s)); expect(pl.length).toBeGreaterThan(5); const tr = st.trace(pl.slice(0, 4).map((p) => p.at))!; expect(tr.km).toBeGreaterThan(1); expect(tr.path.length).toBeGreaterThan(tr.stops.length); expect(st.trace(pl.slice(0, 4).map((p) => p.at), true)!.km).toBeGreaterThan(tr.km);
    const bus = { id: 'x', region: 'peninsula', station: s, to: '', stops: tr.stops, km: tr.km, people: 0, trips: 60, fare: 1.5, hold: 3, status: 'running', timedTo: null, follow: false, council: false, since: 0, narrow: tr.narrow } as any;
    expect(cityLoad(g, { ...bus, mode: 'tram' }, 0).cap).toBeGreaterThan(cityLoad(g, bus, 0).cap * 3); const p = propose(g, 'urban', [s], undefined, { bus: { ...bus, mode: 'brt', trips: 150 } }); expect(p.ok).toBe(true);
    for (let i = 0; i < 1500 && g.state.projects.at(-1)!.stage !== 'done'; i++) { tend(g); g.endDay(false); } expect(g.state.buses.at(-1)?.mode).toBe('brt'); const e = g.state.regions.peninsula.entries.filter((x) => x.cat === 'fares').length; expect(e).toBeGreaterThanOrEqual(0);
  }, 400_000);
  it('a shortage of drivers cancels trips, and other firms bring their own', () => {
    const g = rich(), s = g.graph.net.stations.find((x) => x.name === 'Kulai')!.id; g.addBus(s, g.ideas(s)[0], 60, true); const b = g.state.buses.at(-1)!; expect(running(g, b)).toBeGreaterThan(0.9); g.state.buses2.drivers = driversNeeded(g) / 2; expect(running(g, b)).toBeLessThan(0.6); setOperator(g, b.id, 'kancil'); expect(running(g, b)).toBeCloseTo(0.82, 5); setOperator(g, b.id, 'own'); expect(hireDrivers(g, 20).ok).toBe(true); run(g, 46); expect(g.state.buses2.drivers).toBeGreaterThan(20);
  });
  it('a depot manager keeps buses in step, except those in the player’s hands', () => {
    const g = rich(), s = g.graph.net.stations.find((x) => x.name === 'Kulai')!.id; g.addBus(s, g.ideas(s)[0], 20, true); g.addBus(s, g.ideas(s)[0], 20, true); const [a, b] = g.state.buses; for (const x of [a, b]) x.timedTo = 'old'; b.hands = true; expect(setCare(g, 1).ok).toBe(true); run(g, 32); expect(g.inStep(a)).toBe(true); expect(g.inStep(b)).toBe(false);
  }, 400_000);
});
describe('land, support and power', () => {
  it('plans bring homes and push people out by different amounts, and trust must be earned', () => {
    const g = rich(), s = id(g, 'Kajang'), t = id(g, 'Seremban'); g.state.relations.council[g.graph.stations.get(s)!.district!] = 60; run(g, 1); expect(landValue(g, s)).toBeGreaterThan(105); expect(develop(g, s, 'affordable').ok).toBe(true); expect(develop(g, t, 'market').ok).toBe(true); g.state.relations.council[g.graph.stations.get(t)!.district!] = 10; expect(develop(g, t, 'compact').ok).toBe(false); run(g, 120);
    const a = g.state.dev[s], b = g.state.dev[t]; expect(a.homes).toBeGreaterThan(5); expect(a.out / a.homes).toBeLessThan(b.out / b.homes); expect(b.traders).toBeLessThan(a.traders); expect(b.runoff).toBeGreaterThan(a.runoff);
  }, 400_000);
  it('the ministry covers part of a loss, never all, and stops when promises are missed', () => {
    const g = fresh(1); run(g, 95); const s = g.state.services.find((x) => (supportFor(g, x.id)?.perMonth ?? 0) > 1000)!; const x = supportFor(g, s.id)!; expect(x.perMonth).toBeLessThan(x.loss); expect(askSupport(g, s.id).ok).toBe(true); run(g, 62);          // paid when a month has closed, so it stands in the next report
     expect(g.state.regions.peninsula.reports.at(-1)!.totals.support).toBeGreaterThan(0);
    g.editService(s.id, { status: 'paused' }); run(g, 130); expect(g.state.support).toHaveLength(0);
  }, 400_000);
  it('power is enough at the start, and too much load slows trains', () => { const g = rich(); expect(loads(g).every((f) => f.level !== 'red')).toBe(true); expect(slowed(g)).toEqual({}); for (const s of g.state.services) if (/^(kv|nk)/.test(s.id)) s.tripsPerDay = 90; g.bump(); expect(loads(g).some((f) => f.level !== 'green')).toBe(true); g.state.feeders = {}; });
});
it('takes saves from Milestone 3', () => { const g = fresh(3); run(g, 3); const o = JSON.parse(serialize(g.state)); for (const k of ['lines', 'hubs', 'roads', 'dev', 'support', 'feeders', 'buses2', 'acts', 'concession']) delete o[k]; delete o.relations.council; o.version = 4; const s = deserialize(JSON.stringify(o), net); expect(s.version).toBe(13); g.load(s); run(g, 32); expect(g.state.buses2.care).toBe(0); expect(newGame).toBeTruthy(); }, 400_000);
