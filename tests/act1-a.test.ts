import { expect, it } from 'vitest';
import { levelOf } from '../src/sim/progress';
import { playAct } from './act';
it('Act 1 can be won with sensible play, and with money left', () => {
  const { g, low } = playAct(1, 1280); console.log(g.state.act.won, levelOf(g.state.player.xp).level, Math.round(low / 1e6));
  expect(g.state.act.won).not.toBeNull(); expect(low).toBeGreaterThan(0); expect(g.state.act.done).toHaveLength(6);
}, 400_000);
