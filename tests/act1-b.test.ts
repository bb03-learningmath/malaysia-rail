import { expect, it } from 'vitest';
import { playAct } from './act';
it('Act 1 can be won on another seed without taking any side quest', () => { expect(playAct(3, 1280, { quests: false }).g.state.act.won).not.toBeNull(); }, 400_000);
