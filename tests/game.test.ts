import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { REGION_BUDGET, STOCK } from '../src/config/balance';
import { Game, newGame, REGIONS } from '../src/sim/game';
import { deserialize, serialize } from '../src/sim/save';
import type { GameState, MonthReport } from '../src/sim/types';

const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const net = read('network'), cells = read('cells'), open = read('services');
const fresh = (seed = 1) => new Game(net, cells, newGame(seed, net, open));
const run = (g: Game, days: number, detailed = false) => { for (let i = 0; i < days; i++) g.endDay(detailed); return g; };
const last = (g: Game, r: 'peninsula' | 'sabah' = 'peninsula') => g.state.regions[r].reports.at(-1) as MonthReport;

describe('a month of play', () => {
  let g: Game; beforeAll(() => { g = run(fresh(), 31); });
  it('closes the books: every ringgit in the ledger is in the account', () => {
    for (const r of REGIONS) {
      const m = g.state.regions[r].reports[0], sum = Object.values(m.totals).reduce((a, b) => a + b!, 0);
      expect(m.days).toBe(31); expect(REGION_BUDGET[r].cash + sum).toBeCloseTo(m.cashEnd, 2); expect(g.state.regions[r].entries).toEqual([]);
    }
  });
  it('is the same every time for one seed, and different for another', () => {
    expect(serialize(run(fresh(), 31).state)).toBe(serialize(g.state));
    expect(last(run(fresh(2), 31)).ridersPerDay).not.toBe(last(g).ridersPerDay);
  });
  it('continues identically from a save file', () => {
    const copy = new Game(net, cells, deserialize(serialize(g.state), new Set(net.stations.map((s: any) => s.id)), new Set(net.edges.map((e: any) => e.id))));
    const a = run(copy, 20), b = run(new Game(net, cells, structuredClone(g.state)), 20);
    expect(serialize(a.state)).toBe(serialize(b.state));
  });
  it('gives every running service trains of the right type', () => {
    for (const s of g.state.services) {
      const mine = g.trainsOf(s.id), need = g.forecast(s.region).shape[s.id]?.sets ?? 0;
      expect(mine.length, s.id).toBe(need); expect(mine.every((t) => t.type === s.stock && t.status === 'active')).toBe(true);
    }
  });
});

describe('dispatcher day', () => {
  const g = fresh(), run_ = g.dayRun('peninsula');
  it('never runs a train early, or two trains on one single-track section', () => {
    const use = new Map<string, [number, number, string][]>();
    for (const r of run_.runs) r.train.legs.forEach((l, i) => {
      expect(r.enter[i]).toBeGreaterThanOrEqual(l.enter - 1e-6); if (i) expect(r.enter[i]).toBeGreaterThanOrEqual(r.leave[i - 1] - 1e-6);
      if (l.step.edge.tracks === 1) (use.get(l.step.edge.id) ?? use.set(l.step.edge.id, []).get(l.step.edge.id)!).push([r.enter[i], r.leave[i], r.train.id]);
    });
    for (const [id, u] of use) { u.sort((a, b) => a[0] - b[0]); for (let i = 1; i < u.length; i++) expect(u[i][0], `${id}: ${u[i - 1][2]} and ${u[i][2]}`).toBeGreaterThanOrEqual(u[i - 1][1] - 1e-6); }
  });
  it('puts whole riders on trains that add up to the day', () => {
    const s = g.service('kv3')!, n = g.perTrain(s, 10_000, run_);
    expect(n.every(Number.isInteger)).toBe(true); expect(Math.abs(n.reduce((a, b) => a + b, 0) - 10_000)).toBeLessThan(40);
  });
});

describe('player choices', () => {
  it('more trains bring more riders, dearer fares bring fewer', () => {
    const g = fresh(), base = g.forecast('peninsula').demand.services;
    expect(g.editService('nk1', { tripsPerDay: 30 }).ok).toBe(true); expect(g.forecast('peninsula').demand.services.nk1.riders).toBeGreaterThan(base.nk1.riders);
    expect(g.editService('kv2', {}, { base: 5, perKm: 0.3 }).ok).toBe(true); expect(g.forecast('peninsula').demand.services.kv2.riders).toBeLessThan(base.kv2.riders);
    expect(g.fare(g.service('kv1')!)!.base).toBe(1); // sharing a table does not change other services
  });
  it('riders respond over months', () => {
    const g = run(fresh(), 5), was = g.state.regions.peninsula.riders.nk1; g.editService('nk1', { tripsPerDay: 30 });
    const goal = g.forecast('peninsula').demand.services.nk1.riders; run(g, 30); const now = g.state.regions.peninsula.riders.nk1;
    expect(now).toBeGreaterThan(was); expect(now).toBeLessThan(was + (goal - was) * 0.6);
  });
  it('leases trains when a service needs more and hands them back after', () => {
    const g = fresh(), n = g.state.trains.length; g.editService('nk1', { tripsPerDay: 30 });
    expect(g.state.trains.filter((t) => t.tenure === 'leased').length).toBeGreaterThan(0);
    g.editService('nk1', { tripsPerDay: 19 }); expect(g.state.trains.length).toBe(n);
  });
  it('refuses the impossible, with a reason', () => {
    const g = fresh(), why = (r: any) => r.why?.key;
    expect(why(g.editService('ec1', { stock: 'commuterEmu' }))).toBe('why.noWire'); expect(why(g.editService('kv1', { tripsPerDay: 0 }))).toBe('why.trips');
    expect(why(g.borrow('sabah', 1e9))).toBe('why.credit'); expect(why(g.repay('sabah', 1))).toBe('why.noLoan'); expect(why(g.removeService('kv1'))).toBe('why.onlyOwn');
  });
  it('a service of your own can be started and removed', () => {
    const g = fresh(), jb = g.service('sh2')!.stops, r = g.addService({ region: 'peninsula', stock: 'shuttleDmu', stops: jb, tripsPerDay: 10, base: 1, perKm: 0.1 });
    expect(r.ok).toBe(true); const id = (r as any).id; run(g, 10);
    expect(g.state.regions.peninsula.riders[id]).toBeGreaterThan(0); expect(g.removeService(id).ok).toBe(true); expect(g.trainsOf(id)).toEqual([]);
    run(g, 5);
  });
  it('out of cash and credit means a rescue with a smaller grant, not the end', () => {
    const g = fresh(), r = g.state.regions.sabah; r.cash = -20_000_000; r.loan = REGION_BUDGET.sabah.creditLimit;
    const a = g.endDay(); expect(a.some((x) => x.msg.key === 'alert.rescue')).toBe(true); expect(r.cash).toBeGreaterThan(0); expect(r.rescues).toBe(1);
  });
});

it('skip to next event stops at an alert or a month report', () => {
  const g = fresh(), a = g.skipToEvent(); expect(a.length).toBeGreaterThan(0); expect(g.state.day).toBeLessThanOrEqual(31);
});
it('explains a trip leg by leg, and the legs add up', () => {
  const g = fresh(), id = (n: string) => net.stations.find((s: any) => s.name === n && s.playable).id, t = g.trip(id('Ipoh'), id('JB Sentral'))!;
  expect(t.legs[0].kind).toBe('access'); expect(t.legs.at(-1)!.kind).toBe('onward'); expect(t.legs.some((l) => l.kind === 'change')).toBe(true);
  expect(t.legs.reduce((a, l) => a + l.felt, 0)).toBeCloseTo(t.felt, 6); expect(t.share).toBeGreaterThan(0); expect(t.share).toBeLessThan(1);
});
it('takes the direct train when there is one', () => {
  const g = fresh(), id = (n: string) => net.stations.find((s: any) => s.name === n && s.playable).id, t = g.trip(id('KL Sentral'), id('JB Sentral'))!;
  expect(t.legs.filter((l) => l.kind === 'ride').map((l) => l.service)).toEqual(['ex1']);
});
it('does not count a late first departure as time on board', () => {
  const g = fresh(); g.editService('sh2', { status: 'running', tripsPerDay: 12, firstDep: 330, lastDep: 1320 });
  const s = g.service('sh2')!, runs = g.forecast('peninsula').timetable.trains.filter((t) => t.service === 'sh2');
  expect(runs.some((t) => t.stops[0].dep - t.stops[0].arr > 5)).toBe(true);   // some are held before they start
  const all = runs.filter((t) => !t.up), mean = all.reduce((a, t) => a + t.stops[1].arr - t.stops[0].dep, 0) / all.length;
  expect(g.trip(s.stops[0], s.stops[1])!.legs.find((l) => l.kind === 'ride')!.minutes).toBeCloseTo(mean, 6);
});
it('refuses broken save files with a reason', () => {
  const key = (s: string) => { try { deserialize(s, new Set()); } catch (e: any) { return e.msg.key; } };
  const st: GameState = newGame(1, net, open);
  expect(key('{')).toBe('save.notJson'); expect(key('{"a":1}')).toBe('save.notSave'); expect(key(serialize({ ...st, version: 1 } as any))).toBe('save.version');
  expect(key(serialize({ ...st, day: NaN }))).toBe('save.damaged'); expect(key(serialize(st))).toBe('save.map');
});
it('capacity is never exceeded', () => {
  const f = fresh().forecast('peninsula'); for (const s of open.services) if (f.demand.services[s.id]) expect(f.demand.services[s.id].peakLoad).toBeLessThanOrEqual(STOCK[s.stock as 'shuttleDmu'].capacity + 1e-6);
});
