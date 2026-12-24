import { expect, it } from 'vitest';
import { Game } from '../src/sim/game';
import { deserialize, serialize } from '../src/sim/save';
import { playAct } from './act';
import { playDay } from './play';
import { cells, detail, net, places } from './world';
it('a save in the middle of halts, buses and faults carries on exactly the same', () => {
  const { g } = playAct(4, 330), copy = new Game(net, cells, deserialize(serialize(g.state), net), places, detail);
  for (const x of [g, copy]) for (let i = 0; i < 60; i++) { playDay(x); x.endDay(false); }
  expect(g.state.buses.length).toBeGreaterThan(0); expect(serialize(copy.state)).toBe(serialize(g.state));
}, 120_000);
