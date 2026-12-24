/** Long runs: does any region run out of money by itself, and what does the four-year review do? Arguments: case, seeds, days. */
import { fresh, line, M, runPlan, save } from './balance-lib';
import { PLANS } from './balance-act1';
export default function run(args: string[]): void {
  if (args[0].includes(',')) { for (const x of args[0].split(',')) run([x, ...args.slice(1)]); return; }
  const n = args[0], days = +(args[2] ?? 3650);
  for (const s of (args[1] ?? '1').split(',').map(Number)) {
    if (n === 'idle') {
      const g = fresh(s), out: string[] = []; const red: any = {};
      for (let i = 0; i < days; i++) { g.endDay(false); for (const r of ['peninsula', 'sabah'] as const) { const x = g.state.regions[r]; if (x.cash < 0) red[r] ??= g.state.day; if (x.rescues) red[r + ' rescue'] ??= g.state.day; } if (g.state.day % 365 === 0) out.push(`${M(g.state.regions.peninsula.cash)}/${M(g.state.regions.sabah.cash)}/${M(g.state.regions.sarawak.cash)}`); }
      console.log('idle', 's' + s, 'cash each year Peninsula/Sabah/Sarawak:', out.join('  '), 'first below zero', JSON.stringify(red), 'reviewed', g.state.act.reviewed, g.state.quests.past.map((q) => q.id + ':' + q.end + '@' + q.day).join(' '));
    } else { const r = runPlan(n + 'Long', s, days, PLANS[n], days); save(`long-${n}-${s}`, r); console.log(line(r), 'cash each year', r.months.filter((m) => m.m % 12 === 11).map((m) => m.cash).join(' '), (r as any).quests.join(' ')); }
  }
}
