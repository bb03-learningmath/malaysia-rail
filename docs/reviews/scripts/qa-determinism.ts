// Same-seed checks. Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-determinism.ts [seed] [days] [view panels every n days] [m3: also build Milestone 3 works]
// Compares one reference game, day by day, with games that differ only in something that should not matter.
import { createHash } from 'node:crypto';
import { playDay } from '../../../tests/play';
import { m3Day } from './qa-m3player';
import { cells, detail, fresh, net, places } from '../../../tests/world';
import { deserialize, serialize } from '../../../src/sim/save';
import { Game } from '../../../src/sim/game';
import * as V from '../../../src/ui/views';
import { stationFrame, stationSide } from '../../../src/ui/station';
import { sceneOf } from '../../../src/ui/stationScene';

const hash = (g: Game) => createHash('sha1').update(serialize(g.state)).digest('hex').slice(0, 10);
const diff = (a: any, b: any, at = ''): string[] => {
  if (Object.is(a, b)) return [];
  if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => diff(a[k], b[k], `${at}.${k}`));
  return [`${at}: ${JSON.stringify(a)} / ${JSON.stringify(b)}`];
};
export function look(g: Game) {
  const base: V.View = { game: g, region: 'peninsula', sel: null, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', work: { type: 'inspect', part: 'track', method: 'night' }, live: null };
  const sh = g.service('sh2')!, out: string[] = [];
  for (const region of ['peninsula', 'sabah', 'sarawak'] as const) for (const tab of V.TABS) out.push(V.panel({ ...base, region }, tab));
  out.push(V.top(base, 0), V.inspect({ ...base, sel: { kind: 'service', id: 'sh2' } }, ''));
  for (const id of [...sh.stops, [...g.graph.stations.values()].find((s) => s.name === 'KL Sentral')!.id]) {
    out.push(V.inspect({ ...base, sel: { kind: 'station', id }, tripTo: sh.stops.at(-1)! }, ''), stationFrame(g, { id, plan: false, work: null, method: 'night', err: '' }, false), ...(['moto', 'bridge', 'shops', 'lifts'] as const).map((work) => stationSide(g, { id, plan: true, work, method: 'night', err: '' })), JSON.stringify(sceneOf(g, id, { u: 'moto', slot: 1 })), V.panel({ ...base, busAt: id }, 'buses'));
    for (const i of g.ideas(id)) g.trial('peninsula', (st) => { st.buses.push({ id: 'try', region: 'peninsula', station: id, ...i, trips: 9, fare: 1, hold: 3, status: 'running', timedTo: null, follow: false, council: false, since: st.day }); });
  }
  out.push(V.inspect({ ...base, sel: { kind: 'edge', id: V.routeEdges(g, sh)[0] } }, ''));
  for (const r of ['peninsula', 'sabah'] as const) g.dayRun(r);
  return out;
}
export default function main([seedArg = '1', daysArg = '500', every = '20', m3 = '']: string[]) {
  const seed = +seedArg, days = +daysArg, play = (g: Game) => { playDay(g); if (m3) m3Day(g); };
  const reload = (g: Game) => new Game(net, cells, deserialize(serialize(g.state), net), places, detail);
  const kinds: [string, (g: Game, day: number) => Game][] = [
    ['same input again', (g) => g],
    ['panels, trials and forecasts viewed now and then', (g, d) => { if (d % +every === 0) { const h = hash(g); look(g); if (hash(g) !== h) console.log(`  day ${d}: viewing CHANGED the state`); } return g; }],
    ['save and reload every 7th day', (g, d) => (d % 7 === 0 ? reload(g) : g)],
    ['Game.load of the same state every 7th day', (g, d) => { if (d % 7 === 0) g.load(g.state); return g; }],
  ];
  const ref = fresh(seed), hashes: string[] = [], snaps: any[] = [];
  for (let d = 0; d < days; d++) { play(ref); ref.endDay(false); hashes.push(hash(ref)); snaps.push(serialize(ref.state)); }
  console.log(`seed ${seed}, ${days} days, reference ${hashes.at(-1)}, won ${ref.state.act.won}`);
  for (const [name, step] of kinds) {
    let g = fresh(seed), first = -1, d0: string[] = [];
    for (let d = 0; d < days; d++) { g = step(g, d); play(g); g.endDay(false); if (first < 0 && hash(g) !== hashes[d]) { first = d; d0 = diff(JSON.parse(snaps[d]), JSON.parse(serialize(g.state))); } }
    const a = JSON.parse(snaps.at(-1)), b = JSON.parse(serialize(g.state));
    console.log(first < 0 ? `SAME   ${name}` : `DIFFER ${name}: first on day ${first}, ${d0.length} fields\n    ${d0.slice(0, 8).join('\n    ')}\n    at the end: cash ${a.regions.peninsula.cash.toFixed(0)} / ${b.regions.peninsula.cash.toFixed(0)}, trains ${a.trains.length} / ${b.trains.length}, won ${a.act.won} / ${b.act.won}`);
  }
}
