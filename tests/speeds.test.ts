import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { Game, newGame } from '../src/sim/game';
import type { MonthReport } from '../src/sim/types';

const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const net = read('network'), cells = read('cells'), open = read('services');
const fresh = (seed = 1) => new Game(net, cells, newGame(seed, net, open));
const run = (g: Game, days: number, detailed = false) => { for (let i = 0; i < days; i++) g.endDay(detailed); return g; };
const last = (g: Game, r: 'peninsula' | 'sabah' = 'peninsula') => g.state.regions[r].reports.at(-1) as MonthReport;

it('Dispatcher and faster speeds agree on riders, money and punctuality', () => {
  const a = run(fresh(), 59, true), b = run(fresh(), 59, false);
  for (const r of ['peninsula', 'sabah'] as const) {
    const x = last(a, r), y = last(b, r);
    expect(x.ridersPerDay / y.ridersPerDay).toBeGreaterThan(0.99); expect(x.ridersPerDay / y.ridersPerDay).toBeLessThan(1.01);
    expect(x.totals.trains).toBeCloseTo(y.totals.trains!, 2); expect(x.totals.fares! / y.totals.fares!).toBeCloseTo(1, 1);
    expect(Math.abs(x.onTime - y.onTime)).toBeLessThan(0.03);
  }
  const big = Object.entries(last(b).byService).filter(([, v]) => v.trains > 500);
  for (const [id, v] of big) expect(Math.abs(last(a).byService[id].delayMin - v.delayMin), id).toBeLessThan(1.2);
});

