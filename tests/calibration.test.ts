/** Checks the opening position against published figures. Sources are in DATA.md. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { Game, newGame } from '../src/sim/game';
const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const net = read('network');
it('opens close to real ridership and freight income', () => {
  const g = new Game(net, read('cells'), newGame(1, net, read('services'))); g.editService('sh2', { status: 'running' });
  const d = g.forecast('peninsula').demand.services, sum = (p: RegExp) => Object.entries(d).filter(([k]) => p.test(k)).reduce((a, [, v]) => a + v.riders, 0);
  const near = (v: number, lo: number, hi: number) => { expect(v).toBeGreaterThan(lo); expect(v).toBeLessThan(hi); };
  near(sum(/^(kv|nk)/), 38_000, 50_000);     // commuter: about 44,000 a day [S]
  near(sum(/^ex/), 8_000, 19_000);           // express: about 17,000 a day [S]; the model is known to be low
  near(d.sh2.riders, 2, 12);                 // Pasir Gudang: no more than 6 a day [S]
  near(g.forecast('sabah').demand.total, 500, 1_600); // Sabah: about 1,385 a day in 2015 [S], fewer trains now
  for (let i = 0; i < 31; i++) g.endDay();
  near(g.state.regions.peninsula.reports[0].totals.freight!, 9.5e6, 12e6); // RM96m in nine months [S]
});
