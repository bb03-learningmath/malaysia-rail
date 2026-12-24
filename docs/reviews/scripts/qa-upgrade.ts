// Milestone 2 saves carried on by the Milestone 3 rules. Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-upgrade.ts <folder with Milestone 2 day*.json> [days to play on]
import { existsSync, readFileSync } from 'node:fs';
import { playDay } from '../../../tests/play';
import { cells, detail, net, places } from '../../../tests/world';
import { Game } from '../../../src/sim/game';
import { deserialize, serialize } from '../../../src/sim/save';
export default function main([dir, more = '60']: string[]) {
  for (const d of [60, 200, 450, 600, 900]) { const f = `${dir}/day${d}.json`; if (!existsSync(f)) continue; const text = readFileSync(f, 'utf8'), old = JSON.parse(text);
    const load = () => new Game(net, cells, deserialize(text, net), places, detail), a = load(), b = load(), r = a.state.regions.peninsula, cash = r.cash, riders = a.forecast('peninsula').demand.total;
    const stages = (g: Game) => g.state.projects.filter((p) => p.stage !== 'done').map((p) => `${p.kind}:${p.stage}`).join() || 'none'; const was = stages(a);
    for (let i = 0; i < +more; i++) { playDay(a); a.endDay(false); playDay(b); b.endDay(false); if (i % 9 === 0) b.load(deserialize(serialize(b.state), net)); }
    console.log(`day ${d}: version ${old.version} -> ${a.state.version}, cash kept ${cash === old.regions.peninsula.cash}, trains ${old.trains.length} -> ${load().state.trains.length}, settled riders ${riders.toFixed(0)}; open projects ${was} -> after ${more} days ${stages(a)}; reload gives the same game ${serialize(a.state) === serialize(b.state)}; won ${old.act.won} -> ${a.state.act.won}`); }
}
