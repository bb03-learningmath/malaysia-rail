// Data-model and rule probes for docs/reviews/design-audit.md. Run: node docs/reviews/scripts/run.mjs docs/reviews/scripts/design-state.ts
import { hoursTo, levelOf } from '../../../src/sim/progress';
import { propose, siteOn } from '../../../src/sim/projects';
import { bookWork } from '../../../src/sim/care';
import { deserialize, serialize } from '../../../src/sim/save';
import { applyChanges } from '../../../src/sim/world';
import { SITES } from '../../../src/data/sites';
import type { MapChange, Station } from '../../../src/sim/types';
import { fresh, net, run } from '../../../tests/world';

export default function () {
  console.log('1. Hours to level', [170, 221, 250, 330, 500].map((l) => `${l}: ${hoursTo(l).toFixed(1)}`).join(', '));
  { const g = fresh(); run(g, 31); const a = g.state.player.xp; run(g, 119); console.log('2. No decision at all: XP after 1 month', Math.round(a), 'after 150 days', Math.round(g.state.player.xp), 'level', levelOf(g.state.player.xp).level); }
  { // Doubling a section, before and after a halt has cut it in two.
    const g = fresh(), s = siteOn(g, 'h-daya')!, st = { id: 'h-daya', name: 'x', region: 'peninsula', node: 'n-h', lon: s.lon, lat: s.lat, kind: 'halt', status: 'open', loop: false, state: null, district: null, pop1: 0, pop3: 0, pop8: 0, playable: true, src: {} } as Station;
    const add: MapChange = { day: 1, kind: 'addStation', station: st, onEdge: s.edge, atKm: s.km }, dbl: MapChange = { day: 1, kind: 'edge', id: s.edge, set: { tracks: 2, electrified: true } };
    for (const [n, c] of [['double, then halt', [dbl, add]], ['halt, then double', [add, dbl]]] as [string, MapChange[]][]) console.log('3.', n, applyChanges(net, c).edges.filter((e) => e.id.startsWith(s.edge) && (e.id === s.edge || e.id[s.edge.length] === '+')).map((e) => `${e.id} ${e.km.toFixed(2)} km tracks ${e.tracks} label ${e.src.tracks}`).join(' | '));
    g.state.changes.push(dbl); g.remap(); console.log('   newly wired section: electrified', g.graph.edges.get(s.edge)!.electrified, 'wire condition', g.state.edgeCondition[s.edge].wire);
    try { run(g, 31); console.log('   31 days run with the change; saved and read:', deserialize(serialize(g.state), net).changes.length === 1); } catch (e) { console.log('   failed', String(e)); }
  }
  { const g = fresh(), o = JSON.parse(serialize(g.state)); for (const v of [3, 4]) { try { deserialize(JSON.stringify({ ...o, version: v }), net); console.log('4. version', v, 'read'); } catch (e) { console.log('4. version', v, 'refused:', String(e)); } }
    o.regions.peninsula.entries = [{ day: 0, cat: 'nonsense', ref: 'x', amount: 1 }]; console.log('   entry with an unknown category accepted:', !!deserialize(JSON.stringify(o), net));
    const { act: _a, ...m1 } = o; const x = deserialize(JSON.stringify({ ...m1, version: 2 })); console.log('   Milestone 1 save read without the map: version', x.version); }
  { const a = fresh(), b = fresh(); for (const c of Object.values(b.state.stationCondition)) c.now = 1; const m = (g: typeof a) => { run(g, 31); return [g.state.regions.peninsula.cash, g.state.regions.peninsula.reports[0].ridersPerDay].map((x) => Math.round(x)); }; console.log('5. Station condition normal / 1 of 100: cash, riders', m(a), m(b)); }
  { const a = fresh(), b = fresh(); for (const t of b.state.trains) t.builtYear = 1960; const m = (g: typeof a) => { run(g, 60); return g.state.trains.reduce((x, t) => x + t.condition.now, 0) / g.state.trains.length; }; console.log('6. Average train condition after 60 days, real ages / all built 1960', m(a).toFixed(3), m(b).toFixed(3)); }
  { // Land stage for a passing loop far from Johor follows Johor's opinion.
    const days = (j: number) => { const g = fresh(); g.state.player.sandbox = true; g.state.relations.state.Johor = j; const s = [...g.graph.stations.values()].find((x) => x.region === 'sabah' && x.playable && x.status === 'open' && !x.loop)!; propose(g, 'loop', [s.id]); const p = g.state.projects[0]; let n = 0; while (p.stage !== 'permits' && n++ < 400) run(g, 1); return `${s.name} ${n}`; }; console.log('7. Days to land approval for a Sabah loop when Johor relations are 0 / 100:', days(0), '/', days(100)); }
  { const g = fresh(), xp = () => Math.round(g.state.player.xp), sv = g.services('peninsula').find((s) => s.id.startsWith('kv'))!; const mk = () => g.addService({ region: 'peninsula', stock: sv.stock, stops: [...sv.stops], tripsPerDay: 30, base: 0, perKm: 0 }); let was = xp();
    const base = fresh(); base.setUpkeep('peninsula', 'normal'); run(base, 90); const plain = Math.round(base.state.player.xp);
    for (let k = 0; k < 2; k++) { const r = mk(); if (!r.ok) { console.log(r); break; } run(g, 90); console.log(`8. Own copy of ${sv.id}, round ${k + 1}: XP in 90 days`, xp() - was, '(without it', plain + ')'); was = xp(); g.removeService(r.id!); } }
  { const g = fresh(), s = g.graph.routeVia(g.service('sh2')!.stops)!.steps; const at = SITES.map((x) => { const q = siteOn(g, x.id); const e = q && g.graph.edges.get(q.edge)!; return `${x.name}: ${q ? `${Math.hypot((q.lon - x.lon) * 111.3, (q.lat - x.lat) * 111.3).toFixed(2)} km from track, tracks ${e!.tracks}, wire ${e!.electrified}` : 'none'}`; }); console.log('9.', at.join('; '), '| sections on sh2', s.length);
    const e = siteOn(g, 'h-daya')!.edge; console.log('   works carry one edge id:', bookWork(g, e, 'overhaul', 'track', 'full', false)); }
  { const g = fresh(), r = g.state.regions.peninsula; r.cash = -3e9; run(g, 90); const no = [r.rescues, Math.round(r.cash / 1e6)]; const h = fresh(), q = h.state.regions.peninsula; q.loan = 4e8; q.cash = -1.01e8; run(h, 1); console.log('10. RM3bn overdrawn with no loan, after 90 days: rescues, cash RMm', no, '| at the credit limit and RM101m overdrawn: rescues, cash, loan RMm', q.rescues, Math.round(q.cash / 1e6), q.loan / 1e6); }
  { const g = fresh(), s = [...g.graph.stations.values()].find((x) => x.name === 'Pasir Gudang' && x.playable)!, roots = SITES.slice(0, 3).map((x) => `${x.name} on ${siteOn(g, x.id)!.edge}`); console.log('11.', roots.join(', '));
    g.trial('peninsula', (st) => { (st.fit[s.id] ??= {}).gate = true; st.trust[s.id] = 1; (st as any).act.target = 1; }); console.log('    after a trial: fit', JSON.stringify(g.state.fit), 'trust', JSON.stringify(g.state.trust), 'act target', g.state.act.target); }
}
