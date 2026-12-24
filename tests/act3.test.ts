import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { actRiders } from '../src/sim/acts';
import { levelOf } from '../src/sim/progress';
import { after, playAct3 } from './play2';
import { fresh } from './world';
it('Act 3 can be won with coaches and rapid buses, without going broke', () => {
  const g = after(fresh(3), 2), log: string[] = []; let low = Infinity;
  for (let i = 0; i < 1500 && g.state.acts.won3 === null; i++) { playAct3(g); g.endDay(false); low = Math.min(low, g.state.regions.peninsula.cash); if (i % 120 === 0) log.push(`${i} L${levelOf(g.state.player.xp).level} ${Math.round(actRiders(g, 3))} cash ${Math.round(g.state.regions.peninsula.cash / 1e6)} loan ${g.state.regions.peninsula.loan / 1e6} ${g.state.acts.done.join()}`); }
  if (process.env.LOG) writeFileSync(process.env.LOG, log.join('\n') + '\nwon ' + g.state.acts.won3);
  expect(g.state.acts.won3).not.toBeNull(); expect(low).toBeGreaterThan(-5e6); expect(g.state.player.over).toBeNull();
}, 110_000);
