import { expect, it } from 'vitest';
import { RailGraph } from '../src/sim/graph';
import { Rng } from '../src/sim/rng';
import { line } from './net';
it('repeats the same random numbers from the same seed', () => {
  const a = new Rng(7), b = new Rng(7), c = new Rng(8);
  const x = Array.from({ length: 50 }, () => a.next());
  expect(Array.from({ length: 50 }, () => b.next())).toEqual(x); expect(c.next()).not.toBe(x[0]);
  expect(Math.min(...x)).toBeGreaterThanOrEqual(0); expect(Math.max(...x)).toBeLessThan(1);
});
it('finds the shortest open route and ignores closed track', () => {
  const net = line({ n: 4, km: 5 }), g = new RailGraph(net);
  expect(g.route('n0', 'n3')!.km).toBe(15);
  net.edges[1].status = 'disused';
  expect(new RailGraph(net).route('n0', 'n3')).toBeNull();
});
