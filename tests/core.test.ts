import { expect, it } from 'vitest';
import { RailGraph } from '../src/sim/graph';
import { dayOfMonth, isMonthEnd, monthIndex, monthStart, weekday, yearOf } from '../src/sim/calendar';
import { rand } from '../src/sim/rng';
import { line } from './net';
it('gives the same luck for the same seed, day and stream', () => {
  const x = Array.from({ length: 2000 }, (_, d) => rand(7, 'delay', d, 'a'));
  expect(Array.from({ length: 2000 }, (_, d) => rand(7, 'delay', d, 'a'))).toEqual(x);
  expect(rand(8, 'delay', 0, 'a')).not.toBe(x[0]); expect(rand(7, 'riders', 0, 'a')).not.toBe(x[0]);
  expect(Math.min(...x)).toBeGreaterThanOrEqual(0); expect(Math.max(...x)).toBeLessThan(1);
  expect(x.reduce((a, b) => a + b) / 2000).toBeCloseTo(0.5, 1);
});
it('keeps a real calendar, leap years included', () => {
  expect([yearOf(0), monthIndex(0), dayOfMonth(0), weekday(0)]).toEqual([2027, 0, 1, 4]); // 1 January 2027 is a Friday
  expect(isMonthEnd(30)).toBe(true); expect(monthIndex(31)).toBe(1); expect(monthStart(1)).toBe(31);
  expect(monthStart(24) - monthStart(12)).toBe(366);
});
it('finds the shortest open route and ignores closed track', () => {
  const net = line({ n: 4, km: 5 }), g = new RailGraph(net);
  expect(g.route('n0', 'n3')!.km).toBe(15);
  net.edges[1].status = 'disused';
  expect(new RailGraph(net).route('n0', 'n3')).toBeNull();
});
