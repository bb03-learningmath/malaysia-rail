/** Milestone 9: more lines, tunnels and bridges, the state border, cableways. */
import { describe, expect, it } from 'vitest';
import { BORDER, CABLE, CORRIDORS, RAIL_CLIMB } from '../src/config/m9';
import { STOCK } from '../src/config/balance';
import { SERVES } from '../src/config/m4b';
import { LINES } from '../src/config/m4';
import { borderCost, cableEdges, cableGear, cableStops, setBorder, slideEdges, stopChance } from '../src/sim/cable';
import { FIRST_DEAL, scoreDeal } from '../src/sim/gov';
import { builtAs, caseFor, changesFor, firstService, LINE_IDS, lineCost, lineData, lineOpen, STORY_IDS, waitsFor } from '../src/sim/lines';
import { towns } from '../src/sim/final';
import { propose } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import type { LineId } from '../src/sim/types';
import { isKey } from '../src/i18n';
import { negotiate, tend } from './play2';
import { fresh, net, run } from './world';

type G = ReturnType<typeof fresh>;
const east = (seed = 1) => { const g = fresh(seed), st = g.state; st.player.sandbox = true; st.services = st.services.filter((s) => s.region !== 'peninsula'); st.trains = st.trains.filter((t) => t.region !== 'peninsula'); for (const r of ['peninsula', 'sabah', 'sarawak'] as const) st.regions[r].cash = 9e9; return g; };
const lay = (g: G, l: LineId, how: 'rail' | 'coach' | 'cable' = 'rail') => { g.state.changes.push(...changesFor(g, l, how === 'rail' ? 'new' : how === 'cable' ? 'cable' : 'bus', how)); g.remap(); for (const [e, x] of g.graph.edges) if (e.startsWith('L-') && !g.state.edgeCondition[e]) { const c = { now: 95, known: 95, seen: 0 }; g.state.edgeCondition[e] = { track: c, signals: c, wire: x.electrified ? c : null, bridges: c }; g.state.planned[e] = 95; } return g; };
const NEW = LINE_IDS.filter((l) => LINES.act[l] === 8);
const toRanau = (g: G) => { for (const l of ['tuaran', 'tamparuli', 'ranau'] as const) lay(g, l); return g; };

describe('the extra lines', () => {
  it('belong to exactly one corridor, have texts, and are in no act', () => {
    expect(NEW).toHaveLength(29); expect(Object.values(CORRIDORS).flat().sort()).toEqual([...LINE_IDS].sort()); for (const l of NEW) { expect(isKey('nl.why.' + l), l).toBe(true); expect(SERVES[l], l).toBeTruthy(); }
    const g = fresh(1), t = new Set(towns(g).map((x) => x.id)); for (const l of NEW) for (const s of lineData(g, l).stops) if (!STORY_IDS.some((q) => lineData(g, q).stops.some((x) => x.id === s.id))) expect(t.has(s.id), s.id).toBe(false);
  });
  it('can each carry a train or a coach over their whole length', () => {
    const g = east(); for (const l of LINE_IDS) lay(g, l, lineData(g, l).coach ? 'coach' : 'rail');
    for (const l of NEW) { expect(waitsFor(g, l)).toBeNull(); const how = lineData(g, l).coach ? 'coach' : 'rail', s = firstService(g, l, how); expect(g.graph.routeVia(s.stops, how === 'coach' ? 'road' : STOCK[s.stock].electric), l).not.toBeNull(); expect(s.stops).toContain(lineData(g, l).stops.at(-1)!.id); }
  });
  it('wait for the line they go on from; far lines open with their region', () => { const g = fresh(1); expect(lineOpen(g, 'senai')).toBe(false); expect(lineOpen(g, 'kudat')).toBe(false); g.state.player.sandbox = true; expect(lineOpen(g, 'senai')).toBe(true); expect(waitsFor(g, 'kudat')).toBe('belud'); lay(g, 'tuaran', 'coach'); expect(waitsFor(g, 'belud')).toBeNull(); expect(waitsFor(g, 'belud', true)).toBe('tuaran'); });
  it('tunnels and bridges make the mountain line dear, and no train climbs more than the limit', () => {
    const g = east(), r = lineData(g, 'ranau').routes.new!; expect(r.tunnel! + r.bridge!).toBeGreaterThan(30); expect(r.grade).toBeLessThanOrEqual(RAIL_CLIMB + 0.1); const perKm = (l: LineId) => lineCost(g, l, 'new') / lineData(g, l).routes.new!.km; expect(perKm('ranau')).toBeGreaterThan(perKm('belud') * 1.8);
  });
});

describe('the border at Sindumin', () => {
  it('needs both states, costs minutes, and earlier checks save most of them for money', () => {
    const g = east(3); expect(scoreDeal(g, 'lawas', 'Sarawak', FIRST_DEAL).map((x) => x.name ?? x.who)).toEqual(['federal', 'state', 'Sabah']); expect(scoreDeal(g, 'sipitang', 'Sabah', FIRST_DEAL)).toHaveLength(2);
    lay(g, 'sipitang'); lay(g, 'lawas'); const s = firstService(g, 'lawas', 'rail'), r = g.addService({ region: 'sabah', stock: s.stock, stops: ['n-sipitang', ...s.stops.filter((x) => ['n-sindumin', 'n-lawas'].includes(x))], tripsPerDay: 6, base: 1, perKm: 0.1 }); expect(r).toMatchObject({ ok: true }); const rid = g.state.services.at(-1)!.id;
    const mins = () => { const t = g.forecast('sabah').timetable.trains.find((x) => x.service === rid)!; return t.end - t.start; }, slow = mins(); expect(borderCost(g, 'sabah')).toBe(0); expect(setBorder(g, true).ok).toBe(true); expect(slow - mins()).toBeCloseTo(BORDER.lawas!.min - BORDER.lawas!.early, 3); expect(borderCost(g, 'sabah')).toBe(BORDER.lawas!.perMonth);
  });
});

describe('cableways', () => {
  it('is weighed against a bus, and the climb rules a railway out', () => {
    const g = toRanau(east(4)), l = lineData(g, 'kundasang'), c = l.climb!; expect(c.railKm).toBeGreaterThan(c.km * 2); expect((c.high - c.low) / c.km).toBeGreaterThan(RAIL_CLIMB); const list = caseFor(g, 'kundasang'); expect(list.map((x) => x.id)).toEqual(['nothing', 'coach', 'lanes', 'cable']); for (const x of list) expect(Number.isFinite(x.riders + x.perYear + x.cost)).toBe(true); expect(list[3].cost).toBeGreaterThan(list[1].cost); expect(list[3].riders).toBeGreaterThan(0);
    expect(propose(g, 'line', ['kundasang'], undefined, { route: 'new' }).ok).toBe(false);
  }, 200_000);
  it('goes through talks and agreements like a railway, then carries people', () => {
    const g = toRanau(east(5)); g.state.lines.kundasang = { study: [{ id: 'cable', cost: 1, agency: 1, minutes: 1, riders: 900, perYear: 0 }] }; expect(propose(g, 'line', ['kundasang'], undefined, { route: 'cable' })).toMatchObject({ ok: true }); const p = g.state.projects.at(-1)!;
    for (let i = 0; i < 4000 && p.stage !== 'done'; i++) { tend(g); if (p.stage === 'submission' && !p.deal) negotiate(g, p.id); g.endDay(false); } expect(p.stage).toBe('done'); expect(builtAs(g, 'kundasang')[0].how).toBe('cable'); expect(cableEdges(g, 'sabah')).toHaveLength(1); expect(Object.keys(g.state.edgeCondition).some((e) => e.startsWith('K-'))).toBe(false);
    const s = firstService(g, 'kundasang', 'cable'); expect(s.stock).toBe('cabin'); const r = g.addService({ region: 'sabah', stock: s.stock, stops: s.stops, tripsPerDay: s.tripsPerDay, base: 1.5, perKm: 0.2 }); expect(r).toMatchObject({ ok: true }); const rid = g.state.services.at(-1)!.id; run(g, 200); expect(g.state.regions.sabah.riders[rid]).toBeGreaterThan(50);
    expect(g.graph.routeVia(s.stops)).toBeNull(); expect(g.graph.routeVia(s.stops, 'road')).toBeNull();
    const back = deserialize(serialize(g.state), net); expect(back.version).toBe(13); expect(back.changes.some((c) => c.kind === 'addLine' && c.how === 'cable')).toBe(true);
  }, 400_000);
  it('stands still on the same days for the same seed, more in wet months, and less with better gear', () => {
    const g = lay(toRanau(east(6)), 'kundasang', 'cable'), days = () => [...Array(3650).keys()].filter((d) => cableStops(g, 'kundasang', d) === 'weather').length, a = days(); expect(days()).toBe(a); expect(a).toBeGreaterThan(80); expect(stopChance(g, 'kundasang', 320)).toBeGreaterThan(stopChance(g, 'kundasang', 90)); expect(cableStops(g, 'kundasang', CABLE.service.from)).toBe('check');
    expect(cableGear(g, 'kundasang').ok).toBe(true); expect(cableGear(g, 'kundasang').ok).toBe(false); expect(days()).toBeLessThan(a * 0.7);
  });
  it('the mountain road closes on some wet days', () => { const g = lay(toRanau(east(8)), 'kundasang', 'coach'), n = [...Array(3650).keys()].filter((d) => slideEdges(g, 'sabah', d).length).length; expect(n).toBeGreaterThan(20); expect(n).toBeLessThan(200); });
  it('sends buses on a day when it stands still', () => {
    const g = lay(toRanau(east(7)), 'kundasang', 'cable'), s = firstService(g, 'kundasang', 'cable'), r = g.addService({ region: 'sabah', stock: s.stock, stops: s.stops, tripsPerDay: 60, base: 1.5, perKm: 0.2 }); expect(r.ok).toBe(true); const rid = g.state.services.at(-1)!.id; run(g, CABLE.service.from + 1); expect(g.state.alerts.some((a) => a.msg.key === 'alert.cableCheck')).toBe(true); expect(g.disrupted('sabah').blocked.has(cableEdges(g, 'sabah')[0][1])).toBe(true); expect(g.trainsToday('sabah').some((t) => t.service === rid)).toBe(false);
  }, 200_000);
});
