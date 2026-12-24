// Demand-model probes for docs/reviews/design-audit.md. Run: node docs/reviews/scripts/run.mjs docs/reviews/scripts/design-demand.ts
import { DEMAND as D } from '../../../src/config/balance';
import { catchments, computeDemand, railShare, roadCost, wait } from '../../../src/sim/demand';
import { RailGraph } from '../../../src/sim/graph';
import { buildTimetable } from '../../../src/sim/timetable';
import type { Edge, NetNode, Network, PopCells, Station } from '../../../src/sim/types';
import { fresh } from '../../../tests/world';

const f1 = (n: number) => n.toFixed(1), p = (n: number) => (100 * n).toFixed(1) + '%';
export default function () {
  const g = fresh(), sh = g.service('sh2')!, A = sh.stops[0], B = sh.stops.at(-1)!, fare = g.fare(sh)!;
  console.log('fare table sh2', fare.base, fare.perKm, 'opening', sh.tripsPerDay, sh.firstDep, sh.lastDep, 'trips');
  console.log('\n1. Kempas Baru - Pasir Gudang: trips each way, average wait, felt wait, share by rail, riders a day (settled), train sets');
  const line = (o: object, fa?: object) => g.trial('peninsula', (s) => { const x = s.services.find((y) => y.id === 'sh2')!; Object.assign(x, { status: 'running', firstDep: 330, lastDep: 1320 }, o); if (fa) { s.fares.push({ ...fare, id: 'probe', ...fa }); x.fare = 'probe'; } });
  const share = (n: number, fa?: object) => { const keep = g.state; g.state = { ...keep, services: structuredClone(keep.services), fares: structuredClone(keep.fares), rev: keep.rev }; try { const x = g.service('sh2')!; Object.assign(x, { status: 'running', firstDep: 330, lastDep: 1320, tripsPerDay: n }); if (fa) { g.state.fares.push({ ...fare, id: 'probe', ...fa }); x.fare = 'probe'; } return g.trip(A, B)!; } finally { g.state = keep; } };
  for (const n of [2, 4, 8, 16, 30, 60, 90]) { const w = wait(n), t = share(n), r = line({ tripsPerDay: n }); console.log(n, f1(w.minutes), f1(w.felt), p(t.share), 'rail', f1(t.felt), 'road', f1(t.roadFelt), 'riders', f1(r.demand.services.sh2.riders), 'sets', r.shape.sh2.sets); }
  console.log('\n2. Fares on sh2 at 8 trips: riders, revenue a day');
  for (const [b, k] of [[0, 0], [1, 0.05], [fare.base, fare.perKm], [2, 0.3], [10, 0.5], [20, 1]]) { const r = line({ tripsPerDay: 8 }, { base: b, perKm: k }).demand.services.sh2; console.log(`base ${b} perKm ${k}`, f1(r.riders), f1(r.revenue), 'share', p(share(8, { base: b, perKm: k }).share)); }
  console.log('\n3. Whole Peninsula, every fare scaled');
  for (const m of [0, 0.5, 1, 1.5, 2, 3, 4]) { const r = g.trial('peninsula', (s) => { for (const x of s.fares) { x.base *= m; x.perKm *= m; } }).demand; console.log('x' + m, Math.round(r.total), 'RM/day', Math.round(Object.values(r.services).reduce((a, x) => a + x.revenue, 0))); }
  console.log('\n4. Same 8 trips, different operating window: riders, sets');
  for (const [a, b] of [[330, 1320], [600, 720], [240, 270], [1200, 1320]]) { const r = line({ tripsPerDay: 8, firstDep: a, lastDep: b }); console.log(a / 60, b / 60, f1(r.demand.services.sh2.riders), r.shape.sh2.sets, 'on time', p(r.onTime.sh2)); }
  console.log('\n5. Monthly pass at an unchanged fare: riders, revenue');
  for (const pass of [false, true]) { const r = line({ tripsPerDay: 8, pass }).demand.services.sh2; console.log(pass, f1(r.riders), f1(r.revenue)); }
  console.log('\n6. Splitting one catchment between n stations: 100,000 people, everyone 1 km from a station, 25 km from a town of 100,000');
  for (const n of [1, 2, 4]) {
    const lon = (km: number) => 103 + km / 111.12, nodes: NetNode[] = [], edges: Edge[] = [], stations: Station[] = [], cells: PopCells = [];
    const at = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 2.5).concat(25);
    at.forEach((km, i) => { nodes.push({ id: `n${i}`, lon: lon(km), lat: 1.5, region: 'peninsula', station: `s${i}`, loop: true }); stations.push({ id: `s${i}`, name: `S${i}`, region: 'peninsula', node: `n${i}`, lon: lon(km), lat: 1.5, kind: 'station', status: 'open', loop: true, state: null, district: null, pop1: 0, pop3: 0, pop8: 0, playable: true, src: {} }); cells.push([lon(km), 1.5 + 1 / 111.12, i === n ? 100_000 : 100_000 / n]); if (i) edges.push({ id: `e${i}`, a: `n${i - 1}`, b: `n${i}`, region: 'peninsula', line: '', km: km - at[i - 1], tracks: 2, electrified: false, gaugeMm: 1000, status: 'open', use: 'passenger', maxKmh: 90, playable: true, system: 'metre', coords: [[lon(at[i - 1]), 1.5], [lon(km), 1.5]], src: {} }); });
    const net: Network = { meta: { osmDate: '', built: '' }, nodes, edges, stations }, gr = new RailGraph(net), ids = stations.map((s) => s.id);
    const s = { id: 'a', region: 'peninsula', category: 'own', stock: 'shuttleDmu', stops: ids, tripsPerDay: 20, firstDep: 330, lastDep: 1320, days: 127, cars: null, fare: 'f', status: 'running', src: {} } as any, tt = buildTimetable(gr, [s], () => 90);
    const c = catchments(gr, cells, ids), d = computeDemand(gr, c, { services: [s], fares: [{ id: 'f', region: 'peninsula', base: 1, perKm: 0.1, src: 'invented' }], timetable: tt, onTime: {} });
    let all = 0; for (let i = 0; i < n; i++) { const km = 25 - at[i]; all += 2 * D.gravityK * Math.sqrt(c.get(ids[i])! * c.get(ids[n])!) / (km + D.kmOffset) ** D.gravityB; }
    console.log(n, 'stations: catchment', Math.round([...c.values()].slice(0, n).reduce((a, x) => a + x, 0)), 'total travel to the town by all modes', Math.round(all), 'riders whose trip touches the town', Math.round(2 * (d.boardings[ids[n]] ?? 0)));
  }
  console.log('\n7. Built-in preference: share by rail when the train and the road feel equal');
  for (const r of ['peninsula', 'sabah'] as const) console.log(r, p(railShare(roadCost(30), 30, D.region[r].railBias)));
  const sb = g.services('sabah'); for (const m of [1, 2, 4, 8]) { const r = g.trial('sabah', (s) => { for (const x of s.services) if (x.region === 'sabah') x.tripsPerDay = Math.min(90, x.tripsPerDay * m); }).demand; console.log('sabah trips x' + m, Math.round(r.total)); }
  console.log(sb.map((s) => `${s.id}:${s.tripsPerDay}`).join(' '));
  console.log('\n8. Road felt cost by straight-line km: minutes, of which money');
  for (const km of [5, 10, 25, 50, 200]) console.log(km, f1(roadCost(km)), f1((km * D.roadDetour * D.roadCostPerKm / D.valueOfTimePerHour) * 60));
  console.log('\n9. Johor stations: riders boarding a day');
  const b0 = g.forecast('peninsula').demand.boardings; for (const s of g.graph.stations.values()) if (s.playable && s.state === 'Johor' && b0[s.id]) console.log(s.name, f1(b0[s.id]));
  console.log('\n10. Fare change by kind of service, every other fare unchanged: riders, revenue a day, elasticity of riders');
  const kinds: [string, RegExp][] = [['commuter', /^(kv|nk)/], ['express', /^ex/], ['southern shuttles', /^sh/]];
  for (const [n, re] of kinds) { const ids = new Set(g.services('peninsula').filter((s) => re.test(s.id)).map((s) => s.fare)); let r1 = 0;
    for (const m of [1, 0.7, 0.8, 0.9, 1.1, 1.25, 1.5]) { const r = g.trial('peninsula', (s) => { for (const x of s.fares) if (ids.has(x.id)) { x.base *= m; x.perKm *= m; } }).demand.services, l = Object.entries(r).filter(([k]) => re.test(k)), q = l.reduce((a, [, v]) => a + v.riders, 0), rev = l.reduce((a, [, v]) => a + v.revenue, 0); if (m === 1) r1 = q; console.log(n, 'x' + m, Math.round(q), Math.round(rev), m === 1 ? '' : (Math.log(q / r1) / Math.log(m)).toFixed(2)); } }
  console.log('\n11. Four trips each way: all day against a morning-only window');
  for (const [a, b] of [[330, 1320], [360, 780]]) { const r = line({ tripsPerDay: 4, firstDep: a, lastDep: b }); console.log(a / 60, b / 60, f1(r.demand.services.sh2.riders), 'sets', r.shape.sh2.sets, 'held', f1(r.shape.sh2.heldMin)); }
  const kv = g.services('peninsula').find((s) => s.id === 'kv1')!; console.log('kv1 opens with', kv.tripsPerDay, 'trips', kv.firstDep / 60, kv.lastDep / 60);
  for (const [a, b] of [[kv.firstDep, kv.lastDep], [kv.firstDep, 840]]) { const r = g.trial('peninsula', (s) => { Object.assign(s.services.find((x) => x.id === 'kv1')!, { firstDep: a, lastDep: b }); }); console.log(a / 60, b / 60, Math.round(r.demand.services.kv1.riders), 'sets', r.shape.kv1.sets); }
  console.log('\n12. Feeder bus at Pasir Gudang, 8 trains each way: bus trips a day, fare, line riders');
  const idea = (() => { const keep = g.state; g.state = structuredClone(keep); Object.assign(g.service('sh2')!, { status: 'running', tripsPerDay: 8, firstDep: 330, lastDep: 1320 }); g.bump(); try { return g.ideas(B)[0]; } finally { g.state = keep; } })();
  const mark = (s: any) => { const keep = g.state; g.state = s; try { return g.trainsAt(B).mark; } finally { g.state = keep; } };
  for (const [n, fa] of [[0, 1], [8, 1], [8, 0], [8, 5], [60, 1]]) { const r = g.trial('peninsula', (s) => { Object.assign(s.services.find((y) => y.id === 'sh2')!, { status: 'running', tripsPerDay: 8, firstDep: 330, lastDep: 1320 }); if (n) s.buses.push({ id: 'x', region: 'peninsula', station: B, ...idea, trips: n, fare: fa, hold: 3, status: 'running', timedTo: mark(s), follow: false, council: false, since: 0 }); }); console.log(n, 'RM' + fa, f1(r.demand.services.sh2.riders)); }
}
