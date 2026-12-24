/** Plays Acts 5 and 6 from a sensible starting point. LOG=<file> writes the course of the game. */
import { expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { actNow, lateSteps } from '../src/sim/acts';
import { layerMean, layerScores, scores, townShare } from '../src/sim/final';
import * as W from '../src/sim/factory';
import { levelOf } from '../src/sim/progress';
import { fresh } from './world';
import { after5, playAct5 } from './play5';

it('Act 5 can be won by a player who starts with a workshop and keeps the halls busy', () => {
  const g = after5(fresh(1)), log: string[] = []; let low = Infinity;
  for (let i = 0; i < 9000 && g.state.acts.won5 === null; i++) {
    playAct5(g); g.endDay(false); const c = g.state.regions.peninsula, f = g.state.factory; low = Math.min(low, c.cash);
    if (i % 180 === 0 && process.env.LOG) writeFileSync(process.env.LOG, log.join('\n')); if (i % 180 === 0) log.push(`${i} L${levelOf(g.state.player.xp).level} act${actNow(g)} steps ${lateSteps(g, 5)} stage ${f.stage} people ${Math.round(f.people)}/${f.target} cars ${Math.round(W.madeAll(g))} refurb ${Math.round(f.refurb)} tech ${Math.round(W.techOf(g))} local ${W.localContent(g).toFixed(2)} fcash ${Math.round(f.cash / 1e6)} year ${Math.round(W.profitLast(g) / 1e6)} jobs ${f.jobs.length} cash ${Math.round(c.cash / 1e6)} loan ${Math.round(c.loan / 1e6)} ${g.state.acts.done.slice(-3).join()}`);
  }
  if (process.env.LOG) writeFileSync(process.env.LOG, log.join('\n') + `\nxp ${Math.round(g.state.player.xp)} won ${g.state.acts.won5} low ${low} ${JSON.stringify(layerScores(g))} ${layerMean(g)} ${townShare(g)} ${JSON.stringify(scores(g))}`);
  expect(g.state.acts.won5).not.toBeNull(); expect(low).toBeGreaterThan(-3e7);
}, 1_200_000);
