/** Plays Act 6 from a sensible starting point to the end of the last test. LOG=<file> writes the course of the game. */
import { expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { lateSteps } from '../src/sim/acts';
import { layerMean, layerScores, scores, townShare } from '../src/sim/final';
import { fresh } from './world';
import { after6, playAct6 } from './play6';

it('Act 6 can be won with timed coaches, buses and what is already there', () => {
  const g = after6(fresh(1)), log: string[] = []; let low = Infinity;
  for (let i = 0; i < 4000 && g.state.acts.won6 === null; i++) {
    playAct6(g); g.endDay(false); low = Math.min(low, g.state.regions.peninsula.cash);
    if (i % 60 === 0 && process.env.LOG) { log.push(`${i} steps ${lateSteps(g, 6)} streak ${g.state.acts.streak} mean ${layerMean(g).toFixed(0)} ${JSON.stringify(layerScores(g))} towns ${townShare(g).toFixed(2)} ${JSON.stringify(scores(g))} test ${g.state.last6.state}${g.state.last6.tries} cash ${['peninsula', 'sabah', 'sarawak'].map((r) => Math.round(g.state.regions[r as 'sabah'].cash / 1e6)).join('/')} loan ${Math.round(g.state.regions.peninsula.loan / 1e6)} ${g.state.acts.done.join()}`); writeFileSync(process.env.LOG, log.join('\n')); }
  }
  if (process.env.LOG) writeFileSync(process.env.LOG, log.join('\n') + `\nxp ${Math.round(g.state.player.xp)} won ${g.state.acts.won6} low ${low} ${JSON.stringify(g.state.last6)}`);
  expect(g.state.acts.won6).not.toBeNull(); expect(g.state.last6.end).not.toBe(''); expect(g.state.player.over).toBeNull();
}, 1_200_000);
