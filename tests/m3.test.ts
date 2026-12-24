/** Milestone 3 rules that do not need a long game. */
import { describe, expect, it } from 'vitest';
import { REGION_BUDGET } from '../src/config/balance';
import { BUILD, FUND_RULES, PIECES, TROUBLE } from '../src/config/m3';
import { capitalStop, askFund, fundLeft, outlook, split } from '../src/sim/finance';
import { answer, live, propose, survey } from '../src/sim/projects';
import { cannot, flowOf, sizeOf } from '../src/sim/station';
import { drawBids, materialPrice, signSupply } from '../src/sim/building';
import { guardOf, yearlyRisk } from '../src/sim/crossings';
import { deserialize, serialize } from '../src/sim/save';
import type { Game } from '../src/sim/game';
import type { PieceId, UpgradeId } from '../src/sim/types';
import { fresh, net, run } from './world';

const at = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name)!.id;
const month = (g: Game) => run(g, 31);
describe('money', () => {
  it('keeps running money and building money apart', () => {
    const g = fresh(), id = at(g, 'Kempas Baru'); propose(g, 'upgrade', [id], 'moto'); month(g); const s = split(g.state.regions.peninsula.reports[0].totals), all = Object.values(g.state.regions.peninsula.reports[0].totals).reduce((a, b) => a + b, 0);
    expect(s.building).toBeLessThan(0); expect(s.running + s.building + s.finance).toBeCloseTo(all, 4);
  });
  it('warns, then holds back new building, long before a rescue', () => {
    const g = fresh(), r = g.state.regions.peninsula; g.state.services.forEach((s) => (s.status = 'paused')); g.bump(); r.cash = 20_000_000; r.rescues = 4; r.loan = 4e8; g.setUpkeep('peninsula', 'high'); g.state.standing.push({ id: 'x', region: 'peninsula', perMonth: 25e6, name: { key: 'x' }, quest: 'x', flag: '' }); month(g); expect(outlook(g, 'peninsula').running).toBeLessThan(0);
    const seen = [r.trouble]; for (let i = 0; i < 6; i++) { month(g); seen.push(r.trouble); } expect(seen).toContain(1); expect(seen.at(-1)).toBeGreaterThanOrEqual(2); expect(capitalStop(g, 'peninsula', 9e6)).not.toBeNull();
  }, 400_000);
  it('a rescue that is not used well leads to a takeover, and hard mode ends there', () => {
    for (const hard of [false, true]) {
      const g = fresh(), r = g.state.regions.sabah; g.state.player.hard = hard; r.loan = REGION_BUDGET.sabah.creditLimit; r.cash = -12_000_000; run(g, 1); expect(r.trouble).toBe(3);
      r.until = g.state.day; r.cash = -1_000_000; month(g); expect(r.trouble).toBe(4); expect(g.state.player.over !== null).toBe(hard);
      const s = g.services('sabah')[0], f = g.fare(s)!; expect(g.editService(s.id, {}, { base: f.base + 1, perKm: f.perKm }).ok).toBe(false); expect(g.editService(s.id, { tripsPerDay: s.tripsPerDay + 1 }).ok).toBe(true);
    }
  }, 400_000);
  it('a takeover ends by itself and gives control back', () => { const g = fresh(), r = g.state.regions.sabah; r.trouble = 4; r.until = 20; month(g); expect(r.trouble).toBeLessThan(4); expect(TROUBLE.takeoverMonths).toBe(12); });
  it('a grant pays only for its own kind of work', () => {
    const g = fresh(), r = g.state.regions.peninsula; r.funds.push({ purpose: 'access', left: 8e6, until: 999 }); const cash = r.cash;
    propose(g, 'upgrade', [at(g, 'Kempas Baru')], 'comfort'); expect(fundLeft(g, 'peninsula', 'access')).toBe(8e6); expect(r.cash).toBeLessThan(cash); const c2 = r.cash; propose(g, 'upgrade', [at(g, 'Kempas Baru')], 'moto'); expect(r.cash).toBe(c2); expect(fundLeft(g, 'peninsula', 'access')).toBeLessThan(8e6);
    expect(askFund(g, 'peninsula', 'track').ok).toBe(true); expect(askFund(g, 'peninsula', 'track').ok).toBe(false); expect(FUND_RULES.gap).toBe(365);
  });
  it('a sandbox can run without money', () => { const g = fresh(); g.state.player.sandbox = g.state.player.freeMoney = true; g.state.regions.peninsula.cash = -5e8; run(g, 2); expect(g.state.regions.peninsula.cash).toBeGreaterThan(0); expect(g.state.regions.peninsula.trouble).toBe(0); });
});
describe('stations', () => {
  const kl = (fit = {}, on = 10_500) => { const g = fresh(), id = at(g, 'KL Sentral'); return flowOf(g, id, fit, on, 0.4); };
  it('has one weakest point, and mending another place does not shorten the queue', () => { const a = kl(); expect(a.weakest).toBe('stairs'); expect(kl({ gates: true }).clear).toBeCloseTo(a.clear, 6); expect(kl({ bridge: true }).clear).toBeLessThan(a.clear); });
  it('where a second footbridge stands matters', () => { expect(kl({ bridge: true, at: { bridge: 2 } }).stairs).toBeLessThan(kl({ bridge: true, at: { bridge: 0 } }).stairs); });
  it('shops beside the hall narrow the way out', () => { expect(kl({ shops: true, at: { shops: 0 } }).gates).toBeGreaterThan(kl({ shops: true, at: { shops: 4 } }).gates); });
  it('shorter changes bring riders at a hub, and none without passengers', () => {
    const g = fresh(), id = at(g, 'KL Sentral'), base = g.forecast('peninsula').demand.total, more = g.trial('peninsula', (s) => { s.fit[id] = { bridge: true, cross: true, gates: true }; }).demand.total; expect(more).toBeGreaterThan(base); expect(more).toBeLessThan(base * 1.05); expect(kl({}, 0).clear).toBe(0);
  });
  it('motorcycle parking helps more beside the entrance than far away', () => { const g = fresh(), id = at(g, 'Kulai'), on = (i: number) => g.trial('peninsula', (s) => { s.fit[id] = { moto: true, at: { moto: i } }; }).demand.boardings[id]; expect(on(0)).toBeGreaterThan(on(4)); expect(on(4)).toBeGreaterThan(g.forecast('peninsula').demand.boardings[id]); });
  it('one plot holds one thing, and every work can be built somewhere', () => {
    const g = fresh(), id = at(g, 'KL Sentral'); g.state.player.sandbox = true; g.state.regions.peninsula.cash = 1e9; expect(propose(g, 'upgrade', [id], 'moto', { slot: 1 }).ok).toBe(true); expect(propose(g, 'upgrade', [id], 'shops', { slot: 1 }).ok).toBe(false);
    const other: PieceId[] = ['ramps', 'footpath', 'busStation'];
    for (const u of Object.keys(PIECES).filter((x) => x !== 'moto' && !other.includes(x as PieceId)) as PieceId[]) expect(propose(g, 'upgrade', [id], u as UpgradeId).ok, u).toBe(true); expect(sizeOf(g, id)).toBe('hub');
    // Ramps and a crossing on foot are for smaller stations, and a bus station needs its bay first.
    const open = [...g.graph.stations.values()].filter((s) => s.playable && s.region === 'peninsula' && g.trainsAt(s.id).trips > 0).map((s) => s.id); for (const u of ['ramps', 'footpath'] as const) { const s = open.find((x) => !cannot(g, x, u)); expect(s, u).toBeTruthy(); expect(propose(g, 'upgrade', [s!], u).ok, u).toBe(true); }
    (g.state.fit[id] ??= {}).busBay = true; expect(propose(g, 'upgrade', [id], 'busStation').ok).toBe(true);
  });
});
describe('building', () => {
  const finish = (g: Game, o: { late?: boolean } = {}) => { for (let i = 0; i < 2500 && live(g).length; i++) { for (const p of live(g)) { if (p.ask === 'tender') answer(g, p.id, 'bid:0'); if (p.ask === 'ground') answer(g, p.id, 'drain'); if (p.ask === 'money') g.state.regions[p.region].cash = 1e9; if (p.ask === 'money') answer(g, p.id, 'retry'); } g.endDay(); } return o; };
  it('three builders make offers that differ, and dear steel raises them all', () => {
    const g = fresh(), id = at(g, 'KL Sentral'); propose(g, 'upgrade', [id], 'bridge'); const p = live(g)[0], b = drawBids(g, p, 480); expect(b).toHaveLength(BUILD.bids); expect(new Set(b.map((x) => x.price)).size).toBe(3);
    g.state.tools.supplyUntil = 9999; g.state.tools.supplyPrice = 1.3; expect(drawBids(g, p, 480)[0].price).toBeGreaterThan(b[0].price); g.state.tools.supplyUntil = -1; expect(signSupply(g).ok).toBe(true); expect(materialPrice(g, 300)).toBe(materialPrice(g, 0));
  });
  it('a ground survey removes the surprise', () => {
    for (let seed = 1; seed < 30; seed++) { const g = fresh(seed), id = at(g, 'KL Sentral'); propose(g, 'upgrade', [id], 'bridge'); const p = live(g)[0]; if (p.soil !== 'soft' && p.soil !== 'peat') continue; survey(g, p.id); g.state.regions.peninsula.cash = 1e9; let asked = false; for (let i = 0; i < 260; i++) { if (p.ask === 'tender') answer(g, p.id, 'bid:0'); asked ||= p.ask === 'ground'; run(g, 1); } expect(asked).toBe(false); return; }
    throw new Error('no bad ground on any seed');
  }, 400_000);
  it('a second track opens, once, and lets more trains through', () => {
    const g = fresh(); g.state.player.sandbox = true; const e = g.graph.routeVia(g.service('sh2')!.stops)!.steps.map((s) => s.edge).filter((x) => x.tracks === 1).sort((a, b) => a.km - b.km)[0]; g.state.regions.peninsula.cash = 1e9;
    expect(propose(g, 'double', [e.id]).ok).toBe(true); finish(g); expect(g.graph.edges.get(e.id)!.tracks).toBe(2); expect(g.state.slow[e.id]).toBeUndefined(); expect(live(g)).toHaveLength(0); expect(deserialize(serialize(g.state), net).changes).toHaveLength(1);
  }, 400_000);
});
describe('level crossings', () => {
  it('are fewer than five collisions a year, and barriers cut the risk', () => {
    const g = fresh(), n = g.trainsOver(), all = g.crossings.reduce((a, x) => a + yearlyRisk(g, x, n.get(x.edge) ?? 0), 0); expect(all).toBeGreaterThan(0.8); expect(all).toBeLessThan(5);
    const x = g.crossings.find((c) => c.road === 2 && guardOf(g, c) === 'signs')!, was = yearlyRisk(g, x, 10); expect(propose(g, 'crossing', [x.id], undefined, { guard: 'barriers' }).ok).toBe(true); run(g, 110); expect(yearlyRisk(g, x, 10)).toBeLessThan(was / 4);
  });
});
it('reads a Milestone 2 save', () => {
  const g = run(fresh(), 3), o = JSON.parse(serialize(g.state)); o.version = 3; delete o.flow; delete o.guards; for (const r of Object.values<any>(o.regions)) for (const k of ['trouble', 'until', 'funds', 'bid', 'lastBid']) delete r[k]; for (const k of ['hard', 'over', 'freeMoney']) delete o.player[k]; delete o.tools.supplyUntil; delete o.tools.supplyPrice;
  const up = deserialize(JSON.stringify(o), net); expect(up.version).toBe(11); g.load(up); run(g, 40); expect(g.state.regions.peninsula.trouble).toBe(0); expect(Object.keys(g.state.flow).length).toBeGreaterThan(20);
});
