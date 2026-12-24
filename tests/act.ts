import { playDay } from './play';
import { fresh } from './world';
/** Plays Act 1 by the simple player and returns the game when it is won or the days run out. */
export function playAct(seed: number, days: number, o: Parameters<typeof playDay>[1] = {}, each?: (g: ReturnType<typeof fresh>) => void) {
  const g = fresh(seed); let low = Infinity;
  for (let i = 0; i < days && g.state.act.won === null; i++) { playDay(g, o); each?.(g); g.endDay(false); low = Math.min(low, g.state.regions.peninsula.cash); }
  return { g, low };
}
