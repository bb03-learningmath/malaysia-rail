import { expect, it } from 'vitest';
import { playAct } from './act';
it('Act 1 cannot be won without feeder buses, even with twice the trains', () => {
  const { g } = playAct(2, 900, { buses: false, trips: 16 }); expect(g.state.act.won).toBeNull(); expect(g.state.act.done).not.toContain('bus');
}, 120_000);
