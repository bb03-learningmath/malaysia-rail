import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tonnesIn } from '../src/sim/freight';
import { live } from '../src/sim/projects';
import { after, playAct6 } from './play2';
import { fresh } from './world';
it('Act 6 can be won by agreement, with goods in Sarawak', () => {
  // Without the Peninsula's trains the test runs ten times faster, and nothing in Act 6 depends on them.
  const g = after(fresh(4), 3); g.state.services = g.state.services.filter((s) => s.region !== 'peninsula'); g.state.trains = g.state.trains.filter((t) => t.region !== 'peninsula'); g.bump(); g.state.services = g.state.services.filter((s) => s.region !== 'sabah'); g.state.acts.won4 = 1; g.state.acts.won5 = 1; g.state.player.xp = 300_000; const log: string[] = []; let low = Infinity;
  for (let i = 0; i < 3650 && g.state.acts.won6 === null; i++) { playAct6(g); g.endDay(false); const r = g.state.regions; low = Math.min(low, r.sarawak.cash); if (i % 90 === 0) log.push(`${i} t ${Math.round(tonnesIn(g, 'sarawak'))} cash ${[r.peninsula, r.sabah, r.sarawak].map((x) => Math.round(x.cash / 1e6) + '/' + x.loan / 1e6).join(' ')} ${g.state.acts.done.join()} | ${live(g).map((p) => p.at + ':' + p.stage + ':' + (p.ask ?? '')).join()}`); }
  if (process.env.LOG) writeFileSync(process.env.LOG, log.join('\n') + '\nwon ' + g.state.acts.won6 + ' xp ' + Math.round(g.state.player.xp) + ' low ' + low + '\n' + JSON.stringify(g.state.projects.map((p) => [p.at, p.paid, p.share, p.log.map((x) => x.msg.key)])) + JSON.stringify(g.state.regions.sabah.reports.at(-1)) + JSON.stringify(g.state.regions.sarawak.reports.at(-1)));
  expect(g.state.acts.won6).not.toBeNull(); expect(low).toBeGreaterThan(-5e6); expect(g.state.player.over).toBeNull();
}, 400_000);
