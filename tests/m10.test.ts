/** Milestone 10: the museum, types and families, fit checks, joint orders, trains out of store. */
import { describe, expect, it } from 'vitest';
import { STOCK } from '../src/config/balance';
import { DESIGNS, FIT, JOINT_ORDER, NEW_TYPE, PARTNERS, STORED, TYPE_CAP } from '../src/config/m10';
import { MAKERS, ORDER, PRICE, USED } from '../src/config/m6';
import { EXHIBITS, MUSEUM_SOURCE } from '../src/data/museum';
import * as F from '../src/sim/fleet';
import * as M from '../src/sim/museum';
import { deserialize, serialize } from '../src/sim/save';
import type { StockId } from '../src/sim/types';
import { fresh, net } from './world';

const rich = (seed = 1) => { const g = fresh(seed); g.state.player.sandbox = true; for (const r of ['peninsula', 'sabah', 'sarawak'] as const) g.state.regions[r].cash = 9e9; return g; };
type G = ReturnType<typeof fresh>;
/** Only the fleet office works: days of a whole railway are not needed here. */
const pass = (g: G, n: number) => { for (let i = 0; i < n; i++) { g.state.day++; F.fleetDay(g); } };
const upTo = (g: G, stage: string) => { const o = g.state.fleet.orders.at(-1)!; for (let i = 0; i < 2500 && o.stage !== stage && g.state.fleet.orders.includes(o); i++) pass(g, 1); return o; };
const get = (g: G, type: StockId, n: number, more = {}, maker?: string) => { expect(F.startOrder(g, 'peninsula', type, n, [], more)).toMatchObject({ ok: true }); const o = upTo(g, 'bids'), b = o.bids.find((x) => x.maker === maker) ?? o.bids[0]; F.pickBid(g, o.id, b.maker); expect(F.sign(g, o.id, [])).toMatchObject({ ok: true }); return { o, b }; };

describe('the museum', () => {
  it('shows real trains with a source, and none of them can be ordered', () => {
    const ids = EXHIBITS.map((e) => e.id); expect(new Set(ids).size).toBe(ids.length); expect(EXHIBITS.filter((e) => e.wing === 'standard').length).toBeGreaterThan(5); for (const e of EXHIBITS) expect(MUSEUM_SOURCE[e.src].url).toMatch(/^https:/);
    const real = EXHIBITS.flatMap((e) => [e.name, ...e.maker.split(' / ')]).filter((x) => x.length > 3).map((x) => x.toLowerCase()); for (const n of [...DESIGNS, ...MAKERS, ...PARTNERS].map((x) => x.name.toLowerCase())) expect(real.some((x) => x.includes(n) || n.includes(x)), n).toBe(false);
  });
  it('every design comes from an exhibit on metre gauge, and none is better at everything', () => { for (const d of DESIGNS) { expect(EXHIBITS.find((e) => e.id === d.after)?.wing, d.id).toBe('metre'); expect(STOCK[d.type].gauge).toBeUndefined(); expect([d.price, d.energy, d.keep, d.faults].some((x) => x > 1), d.id).toBe(true); expect([d.price, d.energy, d.keep, d.faults].some((x) => x < 1), d.id).toBe(true); } });
  it('a design changes the price, and the trains that arrive', () => {
    const g = rich(2), d = DESIGNS.find((x) => x.id === 'tenggiri')!; expect(F.startOrder(g, 'peninsula', 'commuterEmu', 2, [], { model: d.id }).ok).toBe(false); const { b } = get(g, 'shuttleDmu', 2, { model: d.id }); const n = g.state.trains.length; pass(g, 1500); const t = g.state.trains.slice(n); expect(t).toHaveLength(2); expect(t[0].model).toBe(d.id); expect(t[0].energy).toBeCloseTo(MAKERS.find((m) => m.id === b.maker)!.energy * d.energy, 6);
    const o = { maker: b.maker, price: 1e7 }; expect(F.wholeLife('shuttleDmu', [], o, 30, d.id).energy).toBeCloseTo(F.wholeLife('shuttleDmu', [], o).energy * d.energy, 2); const back = deserialize(serialize(g.state), net); expect(back.trains.some((x) => x.model === d.id)).toBe(true);
  });
});

describe('types and families', () => {
  it('at most fifty types, counted over service, orders and purchases', () => {
    const g = rich(3), first = M.typesHeld(g).size; expect(first).toBeLessThan(12); const t0 = g.state.trains[0]; let i = 0; while (M.typesHeld(g).size < TYPE_CAP) g.state.trains.push({ ...t0, id: 'x' + i, maker: 'm' + i++, service: null, status: 'spare' });
    expect(M.roomFor(g, { type: 'shuttleDmu', maker: 'new' })).toMatchObject({ ok: false, why: { key: 'why.typeCap' } }); expect(M.roomFor(g, { type: t0.type, maker: 'm1' }).ok).toBe(true); expect(F.hireTrains(g, 'peninsula', 'stdDmu', 1)).toMatchObject({ ok: false, why: { key: 'why.typeCap' } });
    F.startOrder(g, 'peninsula', 'commuterEmu', 2, []); const o = upTo(g, 'bids'); F.pickBid(g, o.id, o.bids[0].maker); expect(F.sign(g, o.id, [])).toMatchObject({ ok: false, why: { key: 'why.typeCap' } }); g.state.trains = g.state.trains.filter((t) => t.id !== 'x0'); expect(F.sign(g, o.id, []).ok).toBe(true);
    expect(M.typesHeld(g).size).toBe(TYPE_CAP); g.state.trains.push({ ...t0, id: 'cabin', type: 'cabin' }, { ...t0, id: 'coach', type: 'coach' }); expect(M.typesHeld(g).size).toBe(TYPE_CAP);
  });
  it('a relative costs less to take on and to keep than a stranger', () => {
    const g = rich(4), t0 = g.state.trains[0], add = (type: StockId, maker: string) => g.state.trains.push({ ...t0, id: type + maker, type, maker }); add('commuterEmu', 'norrvik'); expect(F.mixCost(g, 'peninsula')).toBe(0);
    expect(M.startCost(g, 'peninsula', { type: 'commuterEmu', maker: 'norrvik' })).toBe(0); expect(M.startCost(g, 'peninsula', { type: 'regionalEmu', maker: 'norrvik' })).toBe(NEW_TYPE.sibling); expect(M.startCost(g, 'peninsula', { type: 'regionalEmu', maker: 'taegang' })).toBe(NEW_TYPE.alone);
    add('regionalEmu', 'norrvik'); const kin = F.mixCost(g, 'peninsula'); g.state.trains.pop(); add('regionalEmu', 'taegang'); expect(kin).toBeGreaterThan(0); expect(F.mixCost(g, 'peninsula')).toBeGreaterThan(kin);
  });
});

describe('does it fit?', () => {
  it('has nine checks; the wrong gauge, no wire and too much weight rule a train out', () => {
    const g = rich(5), bad = (r: 'peninsula' | 'sabah', t: StockId) => M.fitNew(g, r, t).filter((l) => l.state === 'no').map((l) => l.id); expect(M.fitNew(g, 'peninsula', 'shuttleDmu')).toHaveLength(9); expect(bad('peninsula', 'shuttleDmu')).toEqual([]); expect(bad('peninsula', 'stdDmu')).toContain('gauge'); expect(bad('sabah', 'commuterEmu')).toContain('wire'); expect(bad('sabah', 'dieselLoco')).toContain('axle');
  });
  it('used trains pay for changes; leaving out the optional ones is cheaper and breaks down more', () => {
    let seen = 0, wide = 0; for (let s = 1; s < 40; s++) { const g = rich(s); for (const o of F.usedOffers(g, 'peninsula')) { const all = M.fitWork(o.fit, true), must = M.fitWork(o.fit, false); if (o.fit.some((l) => l.state === 'no')) { wide++; expect(F.buyUsed(g, 'peninsula', o.key)).toMatchObject({ ok: false, why: { key: 'why.unfit' } }); continue; } if (all.price === must.price || seen > 5) continue; seen++; expect(must.faults).toBeGreaterThan(1); expect(must.price).toBeLessThan(all.price);
      const cash = g.state.regions.peninsula.cash; expect(F.buyUsed(g, 'peninsula', o.key, false).ok).toBe(true); expect(cash - g.state.regions.peninsula.cash).toBeCloseTo((o.price + must.price) * o.n + NEW_TYPE.alone, -1); expect(g.state.fleet.coming.at(-1)!.faults).toBeCloseTo(USED.faults * must.faults, 6); } }
    expect(seen).toBeGreaterThan(3); expect(wide).toBeGreaterThan(3); expect(FIT.gauge.must).toBe(true);
  });
});

describe('other ways to get trains', () => {
  it('a joint order is cheaper, takes longer to agree, and a partner can pull out', () => {
    let stay = 0, left = 0; for (let s = 1; s < 14; s++) {
      const g = rich(s), p = M.partnersFor(g, 'shuttleDmu')[0]; if (!p) continue; expect(F.startOrder(g, 'peninsula', 'shuttleDmu', 4, ['custom'], { joint: p.id })).toMatchObject({ ok: false, why: { key: 'why.jointPlain' } }); F.startOrder(g, 'peninsula', 'shuttleDmu', 4, [], { joint: p.id }); expect(g.state.fleet.orders[0].left).toBe(ORDER.spec + JOINT_ORDER.spec); const o = upTo(g, 'bids'), id = o.id;
      const g2 = rich(s); F.startOrder(g2, 'peninsula', 'shuttleDmu', 4, []); g2.state.fleet.orders[0].id = id; const o2 = upTo(g2, 'bids'), a = o.bids.find((b) => b.maker === o2.bids[0].maker)!.price; if (o.jointLeft) { left++; expect(a / o2.bids[0].price).toBeGreaterThan(0.93); expect(g.state.alerts.some((x) => x.msg.key === 'alert.partnerLeaves')).toBe(true); } else { stay++; expect(a).toBeLessThan(o2.bids[0].price * 0.95); }
    } expect(stay).toBeGreaterThan(4); expect(left).toBeGreaterThan(0);
  });
  it('trains come out of store once, sooner than new ones', () => {
    for (const s of STORED) { const g = rich(6), n = g.state.trains.length; if (s.region === 'sabah') expect(STOCK[s.type].axleLoadT).toBeLessThan(15); expect(M.restoreCost(g, s.id)).toBeLessThan(PRICE[s.type]! * s.n * 0.4); expect(M.restore(g, s.id)).toMatchObject({ ok: true }); expect(M.restore(g, s.id).ok).toBe(false); pass(g, 261); expect(g.state.trains.length).toBe(n + s.n); expect(g.state.trains.at(-1)!.maker).toBe('store'); }
  });
});
