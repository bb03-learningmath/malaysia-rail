import { describe, expect, it } from 'vitest';
import { outlook, tryOut } from '../src/sim/preview';
import { serialize } from '../src/sim/save';
import { fresh } from './world';
describe('preview of a timetable', () => {
  it('changes nothing in the game and matches the forecast after saving', () => {
    const g = fresh(5), was = serialize(g.state), t0 = performance.now(), p = tryOut(g, 'sh2', { tripsPerDay: 8 })!; console.log('ms', performance.now() - t0);
    expect(serialize(g.state)).toBe(was); expect(p.riders).toBeGreaterThan(0); expect(g.editService('sh2', { tripsPerDay: 8, status: 'running' }).ok).toBe(true);
    const o = outlook(g, 'sh2')!; expect(o.riders).toBeCloseTo(p.riders, 3); expect(o.cost).toBeCloseTo(p.cost, 0);
  });
  it('more trips cost more', () => { const g = fresh(5); expect(tryOut(g, 'sh2', { tripsPerDay: 16 })!.cost).toBeGreaterThan(tryOut(g, 'sh2', { tripsPerDay: 4 })!.cost); });
});
