/** What the Pasir Gudang service settles at (forecast, no daily luck) after sensible play, under one change at a time. */
import { DEMAND, TIMETABLE } from '../../../src/config/balance';
import { fresh, play, id } from './balance-lib';
import { branchShare, lineServices } from '../../../src/sim/progress';
import type { Game } from '../../../src/sim/game';
const settled = (g: Game) => { const d = g.forecast('peninsula').demand.services; return branchShare(g) * lineServices(g).reduce((a, s) => a + (d[s.id]?.riders ?? 0), 0); };
/** Applies a change to the live game after the act is ready, and puts it back afterwards. */
const tryIt = (g: Game, f: () => void) => { const keep = g.state; g.state = structuredClone(keep); g.load(g.state); f(); g.bump(); const v = settled(g), s = g.forecast('peninsula').shape.sh2; g.load(keep); return `${Math.round(v)} riders` + (s ? `, ${s.sets} trains, trip ${Math.round(s.tripMin)} min, held ${Math.round(s.heldMin)}` : ''); };
export default (args: string[]) => {
  for (const seed of (args[0] ?? '1,2').split(',').map(Number)) {
    const g = fresh(seed); for (let i = 0; i < 700; i++) { play(g, {}); g.endDay(false); }
    console.log('seed', seed, 'as played', tryIt(g, () => {}), 'on time', g.forecast('peninsula').onTime.sh2.toFixed(2));
    const bus = (n: number) => { for (const b of g.state.buses) g.editBus(b.id, { trips: Math.min(60, n), timed: true }); };
    for (const n of [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 30]) console.log('  trips', n, tryIt(g, () => { g.editService('sh2', { tripsPerDay: n }); bus(n); }));
    for (const n of [6, 8, 12]) console.log('  trips', n, 'buses not retimed', tryIt(g, () => { g.editService('sh2', { tripsPerDay: n }); }));
    for (const [first, last] of [[360, 1320], [300, 1380], [330, 1200], [420, 1140]]) console.log('  8 trips, first', first, 'last', last, tryIt(g, () => { g.editService('sh2', { firstDep: first, lastDep: last }); bus(8); }));
    for (const [b, k] of [[0, 0], [1, 0.12], [1, 0.24], [1, 0.36], [2, 0.24], [3, 0.24]]) console.log('  fare', b, '+', k, 'a km', tryIt(g, () => { g.editService('sh2', {}, { base: b, perKm: k }); }));
    for (const fare of [0, 1, 2]) console.log('  bus fare', fare, tryIt(g, () => { for (const x of g.state.buses) g.editBus(x.id, { fare }); }));
    for (const t of [16, 24, 40]) console.log('  bus trips', t, tryIt(g, () => { for (const x of g.state.buses) g.editBus(x.id, { trips: t, timed: true }); }));
    console.log('  no shelters', tryIt(g, () => { g.state.fit = {}; }), '| no school promise of 3,000 people', tryIt(g, () => { g.state.extra = {}; }));
    for (const h of ['h-daya', 'h-alam', 'h-putih']) console.log('  without', h, tryIt(g, () => { g.editService('sh2', { stops: g.service('sh2')!.stops.filter((x) => x !== h) }); bus(8); }));
    const D = DEMAND as any; for (const [k, list] of [['gravityK', [0.9, 0.95, 1.05, 1.1]], ['valueOfTimePerHour', [0.8, 1.2]], ['logitPerMin', [0.9, 1.1]], ['transferPenaltyMin', [0.75, 1.25]], ['waitWeightLong', [0.8, 1.2]], ['catchDecayKm', [0.9, 1.1]], ['roadCostPerKm', [0.8, 1.2]]] as const) for (const x of list) { const was = D[k]; D[k] = was * x; g.load(g.state); console.log('  constant', k, 'x', x, tryIt(g, () => {})); D[k] = was; }
    const T = TIMETABLE as any, w = T.singleClearMin; T.singleClearMin = 4; console.log('  single-track release 4 min', tryIt(g, () => {})); T.singleClearMin = w; g.load(g.state); void id;
  }
};
