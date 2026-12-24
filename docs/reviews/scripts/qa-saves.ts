// Plays Act 1 with the test player and writes saves for the browser script. Also prints size and time per day.
// Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-saves.ts <folder> [days, default 900] [m3: also build Milestone 3 works]
import { mkdirSync, writeFileSync } from 'node:fs';
import { playDay } from '../../../tests/play';
import { m3Day } from './qa-m3player';
import { fresh } from '../../../tests/world';
import { serialize } from '../../../src/sim/save';
export default function main([dir, days = '900', m3 = '']: string[]) {
  mkdirSync(dir, { recursive: true }); const g = fresh(1); let ms: number[] = [];
  for (let d = 0; d <= +days; d++) {
    if ([60, 200, 450, 600, 730, 900, 1460, 2190, 3650, 5475, 7300].includes(d)) {
      const s = serialize(g.state), top = Object.entries(g.state).map(([k, v]) => [k, JSON.stringify(v).length] as const).sort((a, b) => b[1] - a[1]).slice(0, 4), q = ms.slice().sort((a, b) => a - b);
      writeFileSync(`${dir}/day${d}.json`, s);
      console.log(`day ${d}: ${(s.length / 1024).toFixed(0)} kB, largest ${top.map(([k, n]) => `${k} ${(n / 1024).toFixed(0)}`).join(', ')}; endDay median ${q[q.length >> 1].toFixed(1)} p95 ${q[Math.floor(q.length * 0.95)].toFixed(1)} max ${q.at(-1)!.toFixed(0)} ms; stage ${g.state.projects.map((p) => p.stage)}, faults ${g.state.faults.length}, buses ${g.state.buses.length}, won ${g.state.act.won}`); ms = [];
    }
    playDay(g); if (m3) m3Day(g); const t = performance.now(); g.endDay(false); ms.push(performance.now() - t);
  }
}
