/** Milestone 11: good and bad years, goods trains past homes, the people who build, and winter closures. */
import { describe, expect, it } from 'vitest';
import { CALM_FX, CREWS, ECON, PATHS, SPELLS } from '../src/config/m11';
import { CUSTOMERS } from '../src/config/m4b';
import { disruption, winterEdges } from '../src/sim/care';
import { monthIndex } from '../src/sim/calendar';
import { answerEcon, answerPrice, econ, outlookOn, setCalmEcon, spellNo } from '../src/sim/economy';
import { offerFor, signFreight } from '../src/sim/freight';
import { buildWalls, comparePaths, dealOf, disturbed, pathOf, setPath, townsBy } from '../src/sim/homes';
import { changesFor, setWinter } from '../src/sim/lines';
import { deserialize, serialize } from '../src/sim/save';
import { crewPace, crewPerMonth, crewPower, labourCost, recruit, setHomes, takeApprentices, workersDay, workersMonth } from '../src/sim/workers';
import { fresh, net, run } from './world';

type G = ReturnType<typeof fresh>;
const rich = (seed = 1) => { const g = fresh(seed); g.state.player.sandbox = true; for (const r of ['peninsula', 'sabah', 'sarawak'] as const) g.state.regions[r].cash = 9e9; return g; };
const at = (g: G, month: number) => { let d = g.state.day; while (monthIndex(d) < month) d++; g.state.day = d; return g; };
const withDeal = () => { const g = rich(); for (const c of CUSTOMERS) { const o = offerFor(g, c); if (!o.ends || !o.load || o.load.mixed) continue; g.state.freight.terminals[o.ends[0]] = g.state.freight.terminals[o.ends[1]] = true; if (signFreight(g, c.id, 0).ok) { const d = dealOf(g, c.id)!; if (townsBy(g, g.service(d.service)!).length > 1) return { g, d }; } } throw new Error('no customer passes a town'); };

describe('good and bad years', () => {
  it('follow from the seed, never overlap, and leave the first year alone', () => {
    for (let s = 1; s <= 60; s++) for (let k = 0; k < 12; k++) { const a = spellNo(s, k), b = spellNo(s, k + 1); expect(spellNo(s, k)).toEqual(a); expect(a.from).toBeGreaterThanOrEqual(14); expect(b.from).toBeGreaterThanOrEqual(a.from + ECON.every - ECON.jitter); expect(a.id).not.toBe(b.id); }
  });
  it('every kind comes up, and about three forecasts in four come true', () => { const all = Array.from({ length: 400 }, (_, s) => [0, 1, 2, 3].map((k) => spellNo(s, k))).flat(); expect(new Set(all.map((x) => x.id)).size).toBe(Object.keys(SPELLS).length); const n = all.filter((x) => x.comes).length / all.length; expect(n).toBeGreaterThan(0.73); expect(n).toBeLessThan(0.83); });
  it('no spell runs into the warning of the next one', () => { for (let s = 1; s < 200; s++) for (let k = 0; k < 6; k++) expect(spellNo(s, k).to).toBeLessThanOrEqual(spellNo(s, k + 1).from); });
  it('each kind hurts somewhere and helps somewhere', () => { const good = { local: 1, long: 1, goods: 1, build: -1, pace: 1, rate: -1, deposit: 1, diesel: -1, pump: 1, abroad: -1, quit: -1 } as Record<string, number>; for (const [id, s] of Object.entries(SPELLS)) { const v = Object.entries(s.fx).map(([k, x]) => Math.sign(x - (CALM_FX as any)[k]) * good[k]); expect(v, id).toContain(1); expect(v, id).toContain(-1); } });
  it('is announced first, changes the world only while it lasts, and calm mode ends it', () => {
    let seed = 1; while (!spellNo(seed, 0).comes || spellNo(seed, 0).id !== 'slump') seed++; const g = rich(seed), o = spellNo(seed, 0); expect(outlookOn(g)).toBeNull(); at(g, o.from - 1); expect(outlookOn(g)).toMatchObject({ id: 'slump', now: false }); expect(econ(g)).toEqual(CALM_FX); const early = answerPrice(g, outlookOn(g)!, 'tickets');
    at(g, o.from); expect(econ(g).long).toBeLessThan(1); expect(answerPrice(g, outlookOn(g)!, 'tickets')).toBeGreaterThan(early); expect(answerEcon(g, 'tickets').ok).toBe(true); expect(econ(g).local).toBe(0.99); expect(answerEcon(g, 'works').ok).toBe(false);
    setCalmEcon(g, true); expect(econ(g)).toEqual(CALM_FX); setCalmEcon(g, false); expect(econ(g).local).toBe(0.99); at(g, o.to); expect(econ(g)).toEqual(CALM_FX);
  });
  it('dear loans can be fixed', () => { let seed = 1; while (!spellNo(seed, 0).comes || spellNo(seed, 0).id !== 'rates') seed++; const g = rich(seed), was = g.loanRate('peninsula'); at(g, spellNo(seed, 0).from); expect(g.loanRate('peninsula')).toBeCloseTo(was + 0.02, 5); answerEcon(g, 'fix'); expect(g.loanRate('peninsula')).toBeCloseTo(was, 5); });
});

describe('goods trains past homes', () => {
  it('four ways: night frees the day and wakes people, a track of its own does neither and costs most', () => {
    const { g, d } = withDeal(), rows = comparePaths(g, d), by = Object.fromEntries(rows.map((r) => [r.path, r])); expect(by.apart.cost).toBeGreaterThan(by.loops?.cost ?? 0); expect(by.night.cost).toBe(0); expect(by.night.people).toBeGreaterThan(by.day.people); expect(by.night.waits).toBeLessThan(by.day.waits); expect(by.day.waits).toBeGreaterThan(0); expect(by.apart.people).toBeLessThan(by.day.people); expect(by.apart.waits).toBeLessThanOrEqual(by.day.waits);
  });
  it('night trains cost trust every month, less behind walls', () => {
    const lose = (walls: boolean) => { const { g, d } = withDeal(); if (walls) expect(buildWalls(g, d.id).ok).toBe(true); expect(setPath(g, d.id, 'night').ok).toBe(true); const s = g.service(d.service)!; expect(s.firstDep).toBe(PATHS.night.first); const town = townsBy(g, s)[0].id; g.state.trust[town] = 60; const heard = disturbed(g, d); run(g, 62); return { t: g.state.trust[town], heard }; };
    const a = lose(false), b = lose(true); expect(a.t).toBeLessThan(60); expect(b.t).toBeGreaterThan(a.t); expect(b.heard).toBeLessThan(a.heard);
  });
  it('a track of its own takes time, and then nobody waits for the train', () => { const { g, d } = withDeal(); expect(setPath(g, d.id, 'apart').ok).toBe(true); expect(pathOf(g, d)).toBe('day'); g.state.day = d.pathDay! - 1; g.endDay(false); expect(pathOf(g, d)).toBe('apart'); expect(g.service(d.service)!.apart!.length).toBeGreaterThan(0); expect(setPath(g, d.id, 'day').ok).toBe(false); expect(deserialize(serialize(g.state), net).freight.deals[0].path).toBe('apart'); });
  it('loops are laid on the long single tracks', () => { const { g, d } = withDeal(), r = setPath(g, d.id, 'loops'); if (!r.ok) { expect(JSON.stringify(r)).toContain('noLoops'); return; } g.state.day = d.pathDay! - 1; g.endDay(false); expect([...g.graph.stations.keys()].some((x) => x.startsWith('loop-'))).toBe(true); run(g, 2); });
});

describe('the people who build', () => {
  const months = (g: G, n: number) => { for (let i = 0; i < n; i++) { g.state.day += 30; workersDay(g); workersMonth(g); } return g; };
  it('a crew needs a quota, then builds faster and cheaper', () => { const g = rich(); expect(recruit(g, 'fair').ok).toBe(true); expect(g.state.workers.crew).toBe(0); months(g, 6); expect(g.state.workers.crew).toBeGreaterThan(15); expect(crewPower(g)).toBeGreaterThan(0); expect(crewPace(g)).toBeGreaterThan(1); expect(labourCost(g)).toBeLessThan(1); });
  it('apprentices learn for a year and stay', () => { const g = rich(), was = g.state.fleet.crew.peninsula.techs; takeApprentices(g); months(g, 13); expect(g.state.workers.local).toBe(5); expect(g.state.fleet.crew.peninsula.techs).toBe(was + 5); expect(crewPerMonth(g)).toBe(5 * CREWS.wage); });
  it('cheap recruitment does not pay: more money for less work', () => {
    const three = (how: 'fair' | 'cheap') => { let cost = 0, work = 0; for (let seed = 1; seed <= 40; seed++) { const g = rich(seed); const cash = g.state.regions.peninsula.cash; for (let i = 0; i < 3; i++) recruit(g, how); for (let m = 0; m < 36; m++) { months(g, 1); work += crewPower(g); cost += crewPerMonth(g); } cost += cash - g.state.regions.peninsula.cash; } return cost / work; };
    expect(three('cheap')).toBeGreaterThan(three('fair') * 1.1);
  });
  it('good rooms keep people, and people reach their goals', () => { const g = rich(4), h = rich(4); for (const x of [g, h]) { recruit(x, 'fair'); recruit(x, 'fair'); } setHomes(h, 'basic'); months(g, 30); months(h, 30); expect(g.state.workers.crew).toBeGreaterThan(h.state.workers.crew); expect(g.state.workers.met.length).toBeGreaterThan(0); expect(h.state.workers.met).toEqual([]); });
  it('changes nothing until the player decides something', () => { const g = fresh(1); expect(labourCost(g)).toBe(1); expect(crewPace(g)).toBe(1); expect(crewPerMonth(g)).toBe(0); expect(recruit(g, 'fair').ok).toBe(false); });
});

describe('winter on the coast', () => {
  it('a line can close from November to January with buses in place of trains', () => {
    const g = rich(); for (const l of ['kotatinggi', 'endau'] as const) g.state.changes.push(...changesFor(g, l, 'new', 'rail')); g.remap(); expect(setWinter(g, 'kotatinggi', true).ok).toBe(false); expect(setWinter(g, 'endau', true).ok).toBe(true); at(g, 5); expect(winterEdges(g, 'peninsula')).toEqual([]);
    at(g, 10); const e = winterEdges(g, 'peninsula'); expect(e.length).toBeGreaterThan(0); const d = disruption(g, 'peninsula'); for (const x of e) { expect(d.blocked.get(x)).toBe('all'); expect(d.buses.has(x)).toBe(true); } at(g, 14); expect(winterEdges(g, 'peninsula')).toEqual([]); setWinter(g, 'endau', false); expect(g.state.winter).toEqual({});
  });
  it('saves from before keep working', () => { const g = fresh(2); run(g, 2); const o = JSON.parse(serialize(g.state)); for (const k of ['loops', 'winter', 'economy', 'workers']) delete o[k]; o.version = 12; const up = deserialize(JSON.stringify(o), net); expect(up.workers.rule).toBe('promise'); g.load(up); run(g, 2); });
});
