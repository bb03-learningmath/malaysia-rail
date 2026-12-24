// Does a small station work, started without an offer round, give the same game after a reload? Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-memo.ts [stations to try]
import { cells, detail, fresh, net, places } from '../../../tests/world';
import { Game } from '../../../src/sim/game';
import { deserialize, serialize } from '../../../src/sim/save';
import { propose } from '../../../src/sim/projects';
import { flowOf, pieceCost, sizeOf } from '../../../src/sim/station';
export default function main([n = '4']: string[]) {
  const base = fresh(1); for (let i = 0; i < 35; i++) base.endDay(false); const text = serialize(base.state), load = (t: string) => new Game(net, cells, deserialize(t, net), places, detail);
  const list = Object.keys(base.state.flow).filter((id) => sizeOf(base, id) === 'local').map((id) => ({ id, f: flowOf(base, id) })).sort((a, b) => b.f.clear - a.f.clear); console.log(`${list.filter((x) => x.f.clear > 1).length} of ${list.length} local stations have a queue over a minute`);
  for (const { id, f } of list.slice(0, +n)) for (const u of ['gates', 'shops'] as const) {
    const r = base.graph.stations.get(id)!.region, total = (g: Game) => g.forecast(r).demand.boardings[id].toFixed(2), a = load(text), before = total(a), done = propose(a, 'upgrade', [id], u), now = total(a), saved = serialize(a.state), b = load(saved);
    const after = total(b), day = (g: Game) => { for (let i = 0; i < 10; i++) g.endDay(false); return g; }; day(a); day(b);
    console.log(`${a.graph.stations.get(id)!.name} (${r}), ${u} RM${pieceCost(base, id, u).cost}, way out ${f.clear.toFixed(1)} min: ordered ${done.ok}; settled boardings before ${before}, after the order ${now}, after a reload ${after}; ten days on, same state: ${serialize(a.state) === serialize(b.state)}, cash apart by RM${(a.state.regions[r].cash - b.state.regions[r].cash).toFixed(2)}`);
  }
  const x = load(text), y = load(serialize(x.state)); for (let i = 0; i < 10; i++) { x.endDay(false); y.endDay(false); } console.log(`no order, only a reload: same state ${serialize(x.state) === serialize(y.state)}`);
}
