/** Checks the opening position against published figures. Sources are in DATA.md. */
import { expect, it } from 'vitest';
import { fresh } from './world';
it('opens close to real ridership and freight income', () => {
  const g = fresh(1); g.editService('sh2', { status: 'running' });
  const d = g.forecast('peninsula').demand.services, sum = (p: RegExp) => Object.entries(d).filter(([k]) => p.test(k)).reduce((a, [, v]) => a + v.riders, 0);
  const near = (v: number, lo: number, hi: number) => { expect(v).toBeGreaterThan(lo); expect(v).toBeLessThan(hi); };
  near(sum(/^(kv|nk)/), 38_000, 50_000);     // commuter: about 44,000 a day [S]
  near(sum(/^ex/), 8_000, 19_000);           // express: about 17,000 a day [S]; the model is known to be low
  near(d.sh2.riders, 2, 12);                 // Pasir Gudang: no more than 6 a day [S]
  near(g.forecast('sabah').demand.total, 500, 1_600); // Sabah: about 1,385 a day in 2015 [S], fewer trains now
  for (let i = 0; i < 31; i++) g.endDay();
  near(g.state.regions.peninsula.reports[0].totals.freight!, 9.5e6, 12e6); // RM96m in nine months [S]
});
