/** Why cheap KL - JB express fares fill the Pasir Gudang shuttle: one fare changed at a time, no halts, no buses. */
import { STOCK } from '../../../src/config/balance';
import { fresh, id, M, ok, runPlan, line } from './balance-lib';
export default (args: string[]) => {
  for (const [ex, sh] of [[1, 1], [1, 0], [0.9, 1], [0.8, 1], [0.7, 1], [0.5, 1], [0.5, 0], [0, 1], [0, 0]]) {
    const g = fresh(1); ok(g.editService('sh2', { status: 'running', tripsPerDay: 8, firstDep: 330, lastDep: 1320 }, { base: sh, perKm: 0.24 * sh })); const f = g.fare(g.service('ex1')!)!; ok(g.editService('ex1', {}, { base: +(f.base * ex).toFixed(2), perKm: f.perKm * ex }));
    const d = g.forecast('peninsula').demand, kl = g.trip(id('KL Sentral'), id('Pasir Gudang')), all = Object.values(d.services).reduce((a, x) => a + x.revenue, 0) * 30.4;
    console.log(`KL-JB fare x${ex}, shuttle fare x${sh}: shuttle settles at ${Math.round(d.services.sh2.riders)} riders, ex1 ${Math.round(d.services.ex1.riders)}, ex1 income RM${M(d.services.ex1.revenue * 30.4)}m, all fares RM${M(all)}m a month; KL Sentral to Pasir Gudang: rail share ${(kl!.share * 100).toFixed(1)}%, felt ${Math.round(kl!.felt)} min against ${Math.round(kl!.roadFelt)} by road, fare RM${kl!.legs.reduce((a, l) => a + l.fare, 0).toFixed(0)}`);
  }
  // How many people want the express, if its trains were never full (capacity raised in memory only)?
  for (const ex of [1, 0.8, 0.5, 0]) { const K = STOCK.expressEmu, was = K.capacity; const seen: string[] = []; for (const cap of [was, 1e9]) { K.capacity = cap; const g = fresh(1); ok(g.editService('sh2', { status: 'running', tripsPerDay: 8, firstDep: 330, lastDep: 1320 })); const f = g.fare(g.service('ex1')!)!; ok(g.editService('ex1', {}, { base: +(f.base * ex).toFixed(2), perKm: f.perKm * ex })); const d = g.forecast('peninsula').demand.services; seen.push(`ex1 ${Math.round(d.ex1.riders)}, shuttle ${Math.round(d.sh2.riders)}`); } K.capacity = was; console.log(`KL-JB fare x${ex}: with real capacity ${seen[0]}; with no capacity limit ${seen[1]}`); }
  if (args[0] === 'forecast') return;
  for (const [n, ex] of [['x0.8', 0.8], ['x0.7', 0.7], ['x0.5', 0.5]] as const) for (const s of (args[0] ?? '1,2').split(',').map(Number)) console.log(line(runPlan('express ' + n, s, 500, { halts: [], start: (g) => { const f = g.fare(g.service('ex1')!)!; ok(g.editService('ex1', {}, { base: +(f.base * ex).toFixed(2), perKm: f.perKm * ex })); } })).slice(0, 300));
};
