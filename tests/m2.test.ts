/** Milestone 2 rules that do not need a long game. */
import { describe, expect, it } from 'vitest';
import { SPEEDS } from '../src/config/balance';
import { FAULTS, XP } from '../src/config/works';
import { QUESTS_DATA } from '../src/data/quests';
import { SKILLS } from '../src/data/skills';
import { SITES } from '../src/data/sites';
import { en } from '../src/i18n/en';
import { accessGain, ownCells } from '../src/sim/buses';
import { RailGraph } from '../src/sim/graph';
import type { PopCells } from '../src/sim/types';
import { line } from './net';
import { bookWork, hazard, quote } from '../src/sim/care';
import { hoursTo, learn, monthlyXp, onOffer, pointsLeft, xpForLevel } from '../src/sim/progress';
import { propose } from '../src/sim/projects';
import { validate } from '../src/sim/quests';
import { deserialize, serialize } from '../src/sim/save';
import { fresh, net, run } from './world';

const shuttle = (g = fresh(), trips = 8) => { g.editService('sh2', { status: 'running', tripsPerDay: trips, firstDep: 330, lastDep: 1320 }); return g; };
const ends = () => { const g = shuttle(), s = g.service('sh2')!; return { g, a: s.stops[0], b: s.stops.at(-1)! }; };
describe('failures', () => {
  it('poor parts fail more often, and a part in good order still can', () => { expect(hazard(30)).toBeGreaterThan(3 * hazard(80)); expect(hazard(100)).toBeGreaterThan(0); });
  it('neglected track breaks down more often over a year, on every seed tried', () => {
    for (const seed of [1, 2]) {
      const n = [35, 90].map((c) => { const g = fresh(seed); for (const e of Object.values(g.state.edgeCondition)) for (const p of Object.values(e)) if (p) p.now = c; run(g, 60); return g.state.past.length + g.state.faults.length; });
      expect(n[0], `seed ${seed}`).toBeGreaterThan(n[1]);
    }
  }, 400_000);
  it('a shut section stops trains, and closing costs less but takes trains away', () => {
    const g = shuttle(), e = g.graph.routeVia(g.service('sh2')!.stops)!.steps[0].edge.id;
    expect(quote(g, e, 'preventive', 'full').days).toBeLessThan(quote(g, e, 'preventive', 'night').days);
    const r = bookWork(g, e, 'preventive', 'track', 'full', false); if (!r.ok) throw new Error(JSON.stringify(r));
    g.endDay(false); expect(g.disrupted('peninsula').blocked.has(e)).toBe(true); expect(FAULTS.floor).toBeGreaterThan(0);
  });
});
describe('feeder buses', () => {
  it('a timed bus beats an untimed one that costs the same', () => {
    const { g, b } = ends(), i = g.ideas(b)[0], on = (timed: boolean) => g.trial('peninsula', (s) => { s.buses.push({ id: 'x', region: 'peninsula', station: b, ...i, trips: 8, fare: 1, hold: 3, status: 'running', timedTo: timed ? g.trainsAt(b).mark : null, follow: false, council: false, since: 0 }); }).demand.boardings[b];
    const none = g.forecast('peninsula').demand.boardings[b]; expect(on(false)).toBeGreaterThan(none); expect(on(true)).toBeGreaterThan(on(false));
  });
  it('riders leave gradually after a bus is withdrawn', () => {
    // Two games on the same seed: one keeps the bus, the other withdraws it. Comparing them leaves out ordinary growth.
    const play = (keep: boolean) => { const { g, b } = ends(), at = () => g.state.regions.peninsula.riders.sh2; g.addBus(b, g.ideas(b)[0], 8, true); run(g, 90); if (!keep) g.removeBus(g.state.buses[0].id); run(g, 3); const soon = at(); run(g, 100); return { soon, later: at() }; };
    const kept = play(true), lost = play(false);
    expect(lost.soon).toBeGreaterThan(kept.soon * 0.97); expect(lost.later).toBeLessThan(kept.later * 0.95);
  }, 400_000);
});
describe('stations', () => {
  const boards = (g: ReturnType<typeof fresh>, id: string, f?: (s: any) => void) => (f ? g.trial('peninsula', f) : g.forecast('peninsula')).demand.boardings[id] ?? 0;
  it('people far from a station come only when something connects them', () => {
    const c: PopCells = [[103 + 5 / 111, 1.5, 20_000], [103.9, 1.5, 200_000]], n = line({ n: 2, km: 100 }), graph = new RailGraph(n), own = ownCells(graph, c, ['s0', 's1'], 's0');
    const route = { id: 'b', region: 'peninsula', station: 's0', to: 'x', stops: [[103 + 5 / 111, 1.5]], km: 5, trips: 20, fare: 1, hold: 3, status: 'running', timedTo: 'x', follow: false, council: false, since: 0 } as any;
    expect(own.length).toBe(1); expect(accessGain(graph, own, 's0', [{ route, wait: 5 }], 0).gain).toBeGreaterThan(1.5); expect(accessGain(graph, own, 's0', [], 0).gain).toBe(1);
  });
  it('a longer platform brings nobody without longer trains', () => { const { g, b } = ends(); expect(boards(g, b, (s) => { (s.fit[b] ??= {}).platform = 1; })).toBeCloseTo(boards(g, b), 6); });
  it('a better building brings few riders while the service is poor', () => {
    const gain = (trips: number) => { const g = shuttle(fresh(), trips), b = g.service('sh2')!.stops.at(-1)!; return boards(g, b, (s) => { s.fit[b] = { gate: true, shelter: true }; }) - boards(g, b); };
    expect(gain(2)).toBeLessThan(gain(12)); expect(gain(2)).toBeLessThan(15);
  });
});
describe('levels and quests', () => {
  it('levels take longer and longer, and the first third of the 750 is the quickest', () => { for (let l = 1; l < XP.levels; l++) expect(xpForLevel(l + 1)).toBeGreaterThanOrEqual(xpForLevel(l)); expect(xpForLevel(400)).toBeGreaterThan(2 * xpForLevel(1)); expect(hoursTo(249)).toBeLessThan(25); expect(hoursTo(499)).toBeLessThan(60); });
  it('steady good play earns XP at about the pace the curve expects', () => {
    // One hour with the planned split of speeds; Dispatcher and paused time move the calendar very little.
    const days = 3600 * (XP.playMix.dispatcher / 300 + XP.playMix.normal / SPEEDS.normal + XP.playMix.fast / SPEEDS.fast), months = days / 30.4;
    // A mid-game year: 70,000 riders a day, 85% on time, nine safe months of twelve, four projects, six station works, two requests, four promises.
    const month = monthlyXp(70_000, 0.85, false) + XP.safe * 0.75 + (4 * XP.project + 6 * XP.upgrade + 2 * XP.quest + 4 * XP.promise) / 12;
    const perHour = (month * months) / (60 * XP.perMinute); expect(perHour).toBeGreaterThan(0.8); expect(perHour).toBeLessThan(1.25);
  });
  it('no skill can be learned without a point', () => { const g = fresh(); expect(pointsLeft(g)).toBeGreaterThanOrEqual(0); while (pointsLeft(g) > 0) learn(g, onOffer(g)[0].id); expect(learn(g, onOffer(g)[0].id).ok).toBe(false); });
  it('waiting earns nothing', () => { const g = fresh(); const xp = g.state.player.xp; run(g, 10); expect(g.state.player.xp).toBe(xp); });
  it('quests are complete and every skill has a text', () => { expect(validate(QUESTS_DATA)).toEqual([]); for (const s of SKILLS) { expect(en).toHaveProperty([`sk.${s.id}`]); expect(en).toHaveProperty([`skd.${s.id}`]); } });
});
it('a sandbox game has every skill', () => { const g = fresh(); g.state.player.sandbox = true; expect(SKILLS.every((s) => g.has(s.id))).toBe(true); });
it('all halt sites can be proposed', () => { const g = fresh(); for (const s of SITES) expect(propose(g, 'halt', [s.id]).ok, s.id).toBe(true); });
it('reads a Milestone 1 save', () => {
  const g = fresh(), { rev: _r, planned: _p, faults: _f, past: _q, works: _w, buses: _b, projects: _j, standing: _s, quests: _u, player: _l, tools: _t, act: _a, relations: _e, trust: _v, fit: _i, ...old } = JSON.parse(serialize(g.state));
  const up = deserialize(JSON.stringify({ ...old, version: 2 }), net); expect(up.version).toBe(11); expect(up.act.done).toEqual([]); g.load(up); run(g, 5); expect(g.state.day).toBe(5);
});
