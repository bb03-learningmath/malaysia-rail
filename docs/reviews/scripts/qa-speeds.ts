// Act 1 with every day simulated train by train (Dispatcher) against daily totals (Normal, Fast), same seed and choices.
// Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-speeds.ts [seed] [days]
import { playDay } from '../../../tests/play';
import { fresh } from '../../../tests/world';
export default function main([seed = '1', days = '800']: string[]) {
  for (const detailed of [false, true]) { const g = fresh(+seed); for (let d = 0; d < +days; d++) { playDay(g); g.endDay(detailed); } const r = g.state.regions.peninsula, l = r.reports.slice(-6);
    console.log(`seed ${seed} ${detailed ? 'train by train' : 'daily totals  '}: won ${g.state.act.won}, cash RM${(r.cash / 1e6).toFixed(2)}m, riders ${(l.reduce((a, x) => a + x.ridersPerDay, 0) / 6).toFixed(0)}, on time ${(l.reduce((a, x) => a + x.onTime, 0) / 6).toFixed(3)}, XP ${g.state.player.xp.toFixed(0)}, faults ${g.state.past.length}, quests ${g.state.quests.past.length}`); }
}
