/** Milestone 7: the factory and its accounts, the later lines, the layers of the network and the last test. */
import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { STOCK } from '../src/config/balance';
import { MAKERS, ORDER, PRICE } from '../src/config/m6';
import { FINAL, JOINS, MAKE, NEED, SITES7, STAGES, SUPPLIERS, TOPICS6, type WorksStage } from '../src/config/m7';
import { isKey } from '../src/i18n';
import * as W from '../src/sim/factory';
import * as N from '../src/sim/final';
import * as F from '../src/sim/fleet';
import type { Game } from '../src/sim/game';
import { changesFor, firstService, STORY_IDS, lineData, waitsFor } from '../src/sim/lines';
import { live, propose } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import { fresh, net, run } from './world';
import { tend } from './play2';

const rich = (seed = 1) => { const g = fresh(seed); g.state.player.sandbox = true; g.state.regions.peninsula.cash = 5e9; return g; };
/** Only the days of the fleet and the factory. */
const pass = (g: Game, days: number, each: () => void = () => {}) => { for (let i = 0; i < days; i++) { F.fleetDay(g); W.factoryDay(g); each(); g.state.day++; } };
/** A factory that stands, with people in it, without the years of building. */
function works(g: Game, stage: WorksStage, people = Math.round(STAGES[stage].people * 0.8), partner = 'longqiao', joint: 'licence' | 'even' | 'minor' = 'licence') { const f = g.state.factory; Object.assign(f, { stage, site: W.stationOf(g, 'Pasir Gudang'), people, target: people, cash: 2e7, ...(stage > 2 ? { partner, joint, share: { licence: 1, even: 0.51, minor: 0.3 }[joint] } : {}) }); return f; }
const all = (g: Game) => [...g.state.factory.books, g.state.factory.now];

describe('building the factory', () => {
  it('goes through the usual approvals once, then only permits and builders', () => {
    const g = rich(), at = W.stationOf(g, 'Kamunting'); expect(W.cannotBuild(g, 3, at)).toBe('worksOrder'); const r = propose(g, 'works', [at], undefined, { works: 2 }); expect(r.ok).toBe(true); const p = live(g).at(-1)!; expect(p.stages).toContain('talks'); expect(p.groups.length).toBeGreaterThan(3);
    for (let i = 0; i < 1500 && g.state.factory.stage === 0; i++) { tend(g); g.endDay(false); } expect(g.state.factory.stage).toBe(2); expect(g.state.factory.site).toBe(at); expect(p.paid).toBeLessThan(W.stageCost(g, 2, at) * 1.4);
    expect(propose(g, 'works', [at], undefined, { works: 3 }).ok).toBe(false); expect(W.join(g, 'norrvik', 'even').ok).toBe(false); expect(W.join(g, 'longqiao', 'even').ok).toBe(true); expect(propose(g, 'works', [W.stationOf(g, 'Gemas')], undefined, { works: 3 }).ok).toBe(false); expect(propose(g, 'works', [at], undefined, { works: 3 }).ok).toBe(true); expect(live(g).at(-1)!.stages).not.toContain('talks');
    expect(W.join(g, 'longqiao', 'licence').ok).toBe(false);
  }, 200_000);
  it('asks for skills, a track record, know-how and control', () => {
    const g = fresh(1); expect(W.needsOf(g, 2).map((n) => n.key)).toEqual(['level', 'skill', 'refits']); expect(W.needsOf(g, 2).every((n) => !n.ok)).toBe(true); g.state.fleet.know = 1; expect(W.needsOf(g, 2).find((n) => n.key === 'refits')!.ok).toBe(true);
    works(g, 5, 300, 'longqiao', 'minor'); expect(W.needsOf(g, 6).find((n) => n.key === 'lead')!.ok).toBe(false); expect(NEED[6].cars).toBeGreaterThan(NEED[5].cars!);
  });
  it('sites differ in every way that counts, and a partner carries its part of the cost', () => {
    const g = rich(), costs = SITES7.map((s) => W.stageCost(g, 3, W.stationOf(g, s.station))); expect(SITES7.every((s) => W.stationOf(g, s.station))).toBe(true); expect(new Set(costs).size).toBe(SITES7.length); const at = W.stationOf(g, 'Gemas'), alone = W.stageShare(g, 3, at); g.state.factory.share = 0.51; expect(W.stageShare(g, 3, at)).toBeCloseTo(alone + (1 - alone) * 0.49);
  });
});

describe('factory accounts', () => {
  it('add up: the money in the account is the profit plus what customers paid ahead, topped up and shared by the owners', () => {
    const g = rich(2), f = works(g, 5, 500, 'longqiao', 'even'), start = f.cash, own = () => g.state.regions.peninsula.entries.filter((e) => e.cat === 'factory' && ['topup', 'dividend'].includes(e.ref)).reduce((a, e) => a - e.amount, 0);
    F.startOrder(g, 'peninsula', 'commuterEmu', 6, []); const o = g.state.fleet.orders[0]; pass(g, 120); expect(o.bids.some((b) => b.maker === 'own')).toBe(true); F.pickBid(g, o.id, 'own'); expect(F.sign(g, o.id, []).ok).toBe(true); W.addJob(g, { kind: 'refurb', type: 'commuterEmu', name: 'x', n: 12, cars: 12, price: 1.2e7, due: 900 }); pass(g, 700);
    const profit = all(g).reduce((a, b) => a + W.profitOf(b), 0), ahead = f.jobs.reduce((a, j) => a + j.got - (j.price * j.done) / j.cars, 0); expect(f.cash).toBeCloseTo(start + profit + ahead + own() / f.share, -1); expect(g.state.fleet.orders).toHaveLength(0);
    const mine = g.state.trains.filter((t) => t.maker === 'own'); expect(mine).toHaveLength(6); const income = all(g).reduce((a, b) => a + b.income, 0); expect(income).toBeCloseTo(o.price * 6 + 1.2e7, -2); expect(o.paid).toBeCloseTo(o.price * 6, -2);
  });
  it('idle halls lose money and people, steady orders keep both', () => {
    const go = (busy: boolean) => { const g = rich(3), f = works(g, 4, 300); f.made.shuttleDmu = 80; if (busy) W.setSteady(g, 'peninsula', 'shuttleDmu', 6); pass(g, 900); return { profit: W.profitLast(g, 12), people: f.people, cars: W.madeAll(g) }; }, quiet = go(false), busy = go(true);
    expect(quiet.profit).toBeLessThan(-1e7); expect(quiet.people).toBeLessThan(230); expect(busy.cars).toBeGreaterThan(110); expect(busy.profit).toBeGreaterThan(quiet.profit + 1e7);
  });
  it('early trains are slower to build, dearer and break down more', () => { const g = rich(4), f = works(g, 4), a = W.carCost(g, 'commuterEmu'), q = W.madeQuality(g, 'commuterEmu'), r = W.rateOf(g, 'commuterEmu'); f.made.commuterEmu = 150; const b = W.carCost(g, 'commuterEmu'); expect(b.total).toBeLessThan(a.total); expect(W.madeQuality(g, 'commuterEmu').faults).toBeLessThan(q.faults * 0.7); expect(W.rateOf(g, 'commuterEmu')).toBeGreaterThan(r); });
  it('importing wins at low volume, and local building only pays with many cars a year', () => {
    const price = (cars: number, made: number, stage: WorksStage, sup: boolean) => { const g = rich(5), f = works(g, stage); f.made.commuterEmu = made; if (sup) for (const k of Object.keys(SUPPLIERS)) if (SUPPLIERS[k].from <= stage) f.suppliers[k] = { due: 0, cars: made }; f.books = Array.from({ length: 12 }, (_, i) => ({ ...f.now, month: i, cars: cars / 12 })); return W.carCost(g, 'commuterEmu').total / (PRICE.commuterEmu! / STOCK.commuterEmu.cars); };
    const cheapest = Math.min(...MAKERS.map((m) => m.price)), rows = [12, 40, 80, 120, 160].map((n) => [n, price(n, 0, 3, false), price(n, 60, 4, true), price(n, 300, 5, true)]); if (process.env.LOG) writeFileSync(process.env.LOG, JSON.stringify(rows));
    expect(price(12, 0, 3, false)).toBeGreaterThan(cheapest * 1.05); expect(price(24, 60, 4, true)).toBeGreaterThan(cheapest); expect(price(24, 300, 5, true)).toBeGreaterThan(cheapest * 0.97); expect(price(140, 300, 5, true)).toBeLessThan(cheapest); expect(price(140, 300, 5, true)).toBeLessThan(price(24, 300, 5, true) * 0.92);
  });
  it('a partner that leads teaches faster but keeps the factory out of other markets', () => { const know = (j: 'licence' | 'minor') => { const g = rich(6), f = works(g, 3, 400, 'longqiao', j); W.addJob(g, { kind: 'export', type: 'shuttleDmu', name: 'x', n: 10, cars: 40, price: 2e8, due: 999 }); pass(g, 400); return f.tech; }; expect(know('minor')).toBeGreaterThan(know('licence') * 1.5); const g = rich(6); works(g, 3, 300, 'longqiao', 'minor'); expect(W.partnerSaysNo(g)).toBe(true); expect(JOINS.norrvik).not.toContain('major'); });
  it('refits go through the own workshop, and the train comes back when the work is done', () => { const g = rich(7), f = works(g, 2, 120), t = g.state.trains.find((x) => x.tenure === 'owned' && PRICE[x.type]) ?? g.state.trains[0]; t.tenure = 'owned'; const type = t.type; expect(PRICE[type]).toBeTruthy(); expect(F.refitTrain(g, t.id).ok).toBe(true); expect(f.jobs).toHaveLength(1); pass(g, 200); expect(f.jobs).toHaveLength(0); expect(t.condition.now).toBeGreaterThan(85); expect(t.status).not.toBe('workshop'); expect(f.refurb).toBeCloseTo(t.cars); });
  it('the own design ends the fee and marks its trains', () => { const g = rich(8), f = works(g, 6, 700); f.made.commuterEmu = 250; expect(W.startDesign(g, ['light']).ok).toBe(false); expect(W.startDesign(g, ['light', 'tough']).ok).toBe(true); expect(W.feeOf(g)).toBeGreaterThan(0); pass(g, 721); expect(W.feeOf(g)).toBe(0); W.setSteady(g, 'peninsula', 'commuterEmu', 2); pass(g, 500); expect(g.state.trains.some((t) => t.design)).toBe(true); });
  it('the manager alone keeps the people and the book in step', () => { const g = rich(9), f = works(g, 3, 200); f.made.shuttleDmu = 60; W.setWorksHelp(g, true); pass(g, 1500); expect(W.madeAll(g) + f.refurb).toBeGreaterThan(110); expect(f.people).toBeGreaterThan(60); });
  it('letting people go costs pay, and dropping an order keeps what was paid', () => { const g = rich(10), f = works(g, 3, 200), cash = f.cash; W.setPeople(g, 150); expect(f.people).toBe(150); expect(f.cash).toBeCloseTo(cash - 50 * MAKE.wage * MAKE.layoff); F.startOwn(g, 'peninsula', 'shuttleDmu', 2); const o = g.state.fleet.orders[0]; expect(o.paid).toBeGreaterThan(0); F.dropOrder(g, o.id); expect(f.jobs).toHaveLength(0); expect(f.now.income).toBeCloseTo(o.paid); void ORDER; });
});

describe('the later lines', () => {
  it('join what is there, have texts, and can be laid on the map one after the other', () => {
    const g = rich(11), late = STORY_IDS.filter((l) => !['cross', 'mersing', 'pontian', 'dickson', 'melaka', 'sitiawan', 'tuaran', 'sipitang', 'kidurong', 'miri', 'serian'].includes(l)); expect(late).toHaveLength(13); expect(waitsFor(g, 'endau')).toBe('kotatinggi');
    for (const l of ['cross', 'pontian', 'dickson', 'melaka', 'sitiawan', ...late] as const) { expect(isKey('nl.why.' + l)).toBe(true); expect(waitsFor(g, l), l).toBeNull(); const how = lineData(g, l).coach ? 'coach' : 'rail'; g.state.changes.push(...changesFor(g, l, how === 'coach' ? 'bus' : 'new', how)); g.remap(); for (const s of lineData(g, l).stops) expect(g.graph.stations.has(s.id), s.id).toBe(true); const s = firstService(g, l, how); expect(g.validate({ ...s, fare: 'x' }, { base: 1, perKm: 0.1 }), l + s.stops.join()).toMatchObject({ ok: true }); }
    expect(g.graph.stations.get('s122')!.kind).toBe('station');
  });
  it('coaches can go on from coaches', () => { const g = rich(12); g.state.changes.push(...changesFor(g, 'kotatinggi', 'bus', 'coach')); g.remap(); expect(waitsFor(g, 'endau')).toBeNull(); expect(waitsFor(g, 'endau', true)).toBe('kotatinggi'); });
});

describe('the network and the last test', () => {
  it('sorts services into layers and counts smaller towns', () => { const g = rich(13), use = N.layerUse(g); expect(use.some((x) => x.layer === 'intercity')).toBe(true); const s = N.layerScores(g); expect(Object.values(s).every((n) => n >= 0 && n <= 100)).toBe(true); expect(N.townShare(g)).toBeLessThan(0.3); expect(N.towns(g).length).toBeGreaterThan(25); });
  it('makes one line of two trains that meet', () => {
    const g = rich(14), a = [...g.graph.stations.values()].filter((s) => ['Butterworth', 'Bukit Mertajam', 'Sungai Petani'].includes(s.name)), id = (n: string) => a.find((s) => s.name === n)!.id, mk = (stops: string[]) => g.addService({ region: 'peninsula', stock: 'commuterEmu', stops, tripsPerDay: 20, base: 1, perKm: 0.1 }); const x = mk([id('Butterworth'), id('Bukit Mertajam')]), y = mk([id('Sungai Petani'), id('Bukit Mertajam')]); expect(x.ok && y.ok).toBe(true); const xi = (x as { id: string }).id, yi = (y as { id: string }).id;
    const p = N.pairs(g, 'peninsula'); expect(Array.isArray(p)).toBe(true); const r = N.runThrough(g, xi, yi); expect(r.ok).toBe(true); expect(g.service(yi)).toBeUndefined(); expect(g.service(xi)!.stops).toHaveLength(3); expect(N.trackUse(g, g.service(xi)!).room).toBeGreaterThan(0);
  });
  it('the test takes 90 days, scores seven topics, and a failed one costs only time', () => {
    const g = rich(15); expect(N.startFinal(g).ok).toBe(false); g.state.acts.won5 = 1; g.state.acts.won6 = 1; g.state.acts.streak = 6; expect(N.startFinal(g).ok).toBe(true); expect(N.startFinal(g).ok).toBe(false); run(g, FINAL.days + 1); const f = g.state.last6; expect(Object.keys(f.scores).sort()).toEqual([...TOPICS6].sort()); expect(f.lost).toBeGreaterThan(0); expect(g.state.player.over).toBeNull();
    expect(f.state).toBe('none'); expect(f.again).toBeGreaterThan(g.state.day); g.state.acts.streak = 6; expect(N.canTest(g)).toBe('testLater');
  }, 90_000);
  it('endings follow what the railway does best, and every one has a text', () => { const s = (x: Partial<Record<string, number>>) => ({ ...Object.fromEntries(TOPICS6.map((k) => [k, 62])), ...x }) as Record<string, number>; expect(N.endingOf(s(Object.fromEntries(TOPICS6.map((k) => [k, 90]))))).toBe('glory'); expect(N.endingOf(s({ money: 95 }))).toBe('solid'); expect(N.endingOf(s({ trust: 90, access: 90 }))).toBe('people'); expect(N.passes(s({}))).toBe(true); expect(N.passes(s({ staff: 30 }))).toBe(false); for (const e of ['glory', 'solid', 'clock', 'hands', 'people']) expect(isKey('end.d.' + e)).toBe(true); });
});

it('saves the factory and takes saves from Milestone 6', () => {
  const g = rich(16); works(g, 4); W.setSteady(g, 'peninsula', 'shuttleDmu', 2); const back = deserialize(serialize(g.state), net); expect(back.factory).toEqual(g.state.factory); const o = JSON.parse(serialize(g.state)); delete o.factory; delete o.last6; delete o.help.works; delete o.acts.won5; delete o.acts.won7; o.version = 8; const up = deserialize(JSON.stringify(o), net); expect(up.version).toBe(13); expect(up.factory.stage).toBe(0); expect(up.last6.state).toBe('none'); g.load(up); run(g, 2);
});

it('an old save keeps its progress when the levels go from 500 to 750', () => {
  const g = fresh(3); run(g, 2); const o = JSON.parse(serialize(g.state)); o.version = 9; o.player.xp = 230_000; o.player.mastery = { wear: 20 }; o.acts = { done: ['deal', 'target6'], streak: 0, won2: 1, won3: 2, won4: 3, won5: 4, won6: 5 };
  const up = deserialize(JSON.stringify(o), net); expect(up.acts).toMatchObject({ won4: 3, won5: 4, won6: 3, won7: 5 }); expect(up.acts.done).toEqual(['deal', 'target7', 'target6', 'open-sabah', 'open-sarawak']); expect(up.player.mastery.wear).toBe(30); g.load(up); const cash = g.state.regions.sabah.cash; run(g, 2); expect(g.state.regions.sabah.cash).toBeLessThan(cash + 5e6);
});
