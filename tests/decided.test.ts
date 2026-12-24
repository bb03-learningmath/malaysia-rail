/** The owner's decisions for lines 1 to 6 (docs/proposed-lines), and what saves from before them keep. */
import { describe, expect, it } from 'vitest';
import { LOOPS } from '../src/config/m9';
import { buildLoops, builtAs, changesFor, lineCost, lineData, LINE_IDS, noRail, railRoutes, ruledOut, sharedKm, trackRule, waitsFor } from '../src/sim/lines';
import { propose } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import type { LineId } from '../src/sim/types';
import { fresh, net, run } from './world';
import { id } from './play2';

type G = ReturnType<typeof fresh>;
const free = () => { const g = fresh(1); g.state.player.sandbox = true; g.state.regions.peninsula.cash = 5e9; return g; };
const lay = (g: G, l: LineId, how: 'rail' | 'coach' = 'rail') => { g.state.changes.push(...changesFor(g, l, how === 'rail' ? 'new' : 'bus', how)); g.remap(); return g; };
const seen = (g: G, l: LineId) => { g.state.lines[l] = { study: [] }; return propose(g, 'line', [l], undefined, { route: 'new' }); };
const fail = (r: { ok: boolean; why?: any }) => (r.ok ? 'ok' : JSON.stringify(r));

describe('decisions about lines', () => {
  it('Gerik to Jeli is a bus for good, and the railway is only a rejected study', () => {
    const g = lay(free(), 'gerik'); expect(railRoutes(g, 'jeli')).toEqual([]); expect(noRail(g, 'jeli')).toBe('busOnly'); expect(fail(seen(g, 'jeli'))).toContain('busOnly'); expect(ruledOut('jeli')).toBeGreaterThan(5e9); expect(propose(g, 'coach', ['jeli'], undefined, { lanes: false }).ok).toBe(true);
    expect(railRoutes(g, 'tanahmerah')).toContain('new'); expect(waitsFor(g, 'tanahmerah')).toBeNull();
  });
  it('a railway there from an older save stays and still works', () => {
    const g = lay(lay(free(), 'gerik'), 'jeli'), n = g.graph.edges.size, o = { ...JSON.parse(serialize(g.state)), version: 12 }; delete o.loops; const s = deserialize(JSON.stringify(o), net); expect(s.version).toBe(13); expect(s.loops).toEqual({}); g.state.changes = s.changes; g.remap(); expect(g.graph.edges.size).toBe(n); expect(builtAs(g, 'jeli')).toHaveLength(1);
  });
  it('the coast and Teluk Intan get a bus before any railway', () => { const g = lay(free(), 'kotatinggi'); expect(fail(seen(g, 'endau'))).toContain('busFirst'); lay(g, 'endau', 'coach'); expect(noRail(g, 'endau')).toBeNull(); expect(noRail(g, 'tapah')).toBe('busFirst'); expect(seen(g, 'endau').ok).toBe(true); });
  it('Desaru goes by Kota Tinggi, and the bridge waits for that line', () => {
    const g = free(); expect(waitsFor(g, 'desaru')).toBe('resort'); expect(waitsFor(g, 'resort')).toBe('kotatinggi'); lay(lay(g, 'kotatinggi'), 'resort'); expect(waitsFor(g, 'desaru')).toBeNull();
    // Bandar Penawar to Desaru is there already, so the bridge line pays only for its own part.
    const km = sharedKm(g, 'desaru', 'new'), part = lineData(g, 'desaru').routes.new!.parts_km.at(-1)!; expect(km).toBeCloseTo(part, 1); expect(lineCost(g, 'desaru', 'new')).toBeLessThan(lineCost(free(), 'desaru', 'new')); lay(g, 'desaru'); expect([...g.graph.edges.keys()].some((e) => e.startsWith('L-desaru-1'))).toBe(false); expect(g.graph.routeVia([id(g, 'Plentong'), id(g, 'Bandar Penawar')])).not.toBeNull();
  });
  it('Cross-Johor has two branches at Ayer Hitam, and the way through Batu Pahat reaches Tangkak too', () => {
    const g = lay(free(), 'cross'); expect(waitsFor(g, 'yongpeng')).toBeNull(); expect(waitsFor(g, 'yongmuar')).toBe('yongpeng'); expect(waitsFor(g, 'tangkak')).toBe('muar'); const h = lay(lay(lay(free(), 'cross'), 'yongpeng'), 'yongmuar'); expect(waitsFor(h, 'tangkak', true)).toBeNull(); lay(g, 'muar'); expect(waitsFor(g, 'tangkak', true)).toBeNull();
  });
  it('passenger trains to the port wait for the passing loops, which split the long single track', () => {
    const g = free(), spec = { region: 'peninsula' as const, stock: 'shuttleDmu' as const, stops: [id(g, 'JB Sentral'), id(g, 'Kempas Baru'), id(g, 'Tanjung Pelepas')], tripsPerDay: 4, base: 1, perKm: 0.1 }; expect(fail(g.addService(spec))).toContain('portLoops');
    expect(buildLoops(g, 'port').ok).toBe(true); expect(buildLoops(g, 'port').ok).toBe(false); run(g, LOOPS.days + 1); expect(g.graph.stations.has('port-loop2')).toBe(true); expect(g.addService(spec).ok).toBe(true); run(g, 2); const s = deserialize(serialize(g.state), net); expect(s.loops.port).toBeGreaterThan(0);
  });
  it('an express on the west coast needs loops to overtake; a stopping train does not', () => {
    const g = lay(free(), 'pontian'), ids = ['JB Sentral', 'Kempas Baru', 'Kangkar Pulai', 'Pekan Nanas', 'Pontian'].map((n) => id(g, n)), base = { region: 'peninsula' as const, stock: 'shuttleDmu' as const, tripsPerDay: 6, base: 1, perKm: 0.1 };
    expect(g.addService({ ...base, stops: ids }).ok).toBe(true); const fast = { ...base, stops: [ids[0], ids[4]] }; expect(fail(g.addService(fast))).toContain('expressLoops'); expect(buildLoops(g, 'pontian').ok).toBe(true); g.state.loops.pontian = g.state.day; expect(g.addService(fast).ok).toBe(true); for (const s of g.state.services) expect(trackRule(g, s)).toBeNull();
  });
  it('53 lines are there', () => expect(LINE_IDS).toHaveLength(53));
});
