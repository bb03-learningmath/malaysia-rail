import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { Game, newGame } from '../src/sim/game';

const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const net = read('network'), cells = read('cells'), open = read('services');
const fresh = (seed = 1) => new Game(net, cells, newGame(seed, net, open));
const run = (g: Game, days: number) => { for (let i = 0; i < days; i++) g.endDay(); return g; };

it('low upkeep wears the track down and high upkeep restores it', () => {
  const avg = (g: Game) => { const v = Object.values(g.state.edgeCondition).map((e) => e.track.now); return v.reduce((a, b) => a + b) / v.length; };
  const lo = fresh(), hi = fresh(); lo.setUpkeep('peninsula', 'low'); hi.setUpkeep('peninsula', 'high'); run(lo, 200); run(hi, 200);
  expect(avg(hi) - avg(lo)).toBeGreaterThan(12);
});
