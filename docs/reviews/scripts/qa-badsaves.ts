// Damages a good save in every top-level place and reports what is accepted, and what then goes wrong.
// Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-badsaves.ts <save file>
import { readFileSync } from 'node:fs';
import { cells, detail, net, places } from '../../../tests/world';
import { Game } from '../../../src/sim/game';
import { deserialize } from '../../../src/sim/save';
import * as V from '../../../src/ui/views';
export default function main([file]: string[]) {
  const text = readFileSync(file, 'utf8'); let bad = 0, okd = 0; const groups = new Map<string, string[]>();
  const tryIt = (name: string, t: string) => {
    let s: any; try { s = deserialize(t, net); } catch (e: any) { if (e.msg) okd++; else { bad++; add(`import throws ${e.message?.slice(0, 70)}`, name); } return; }
    try { const g = new Game(net, cells, s, places, detail); for (const tab of V.TABS) V.panel({ game: g, region: 'peninsula', sel: null, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', work: { type: 'inspect', part: 'track', method: 'night' }, live: null }, tab); g.endDay(false); const c = g.state.regions.peninsula.cash; if (!Number.isFinite(c)) add('accepted, cash becomes NaN', name); else okd++; }
    catch (e: any) { bad++; add(`accepted, then crashes: ${e.message?.slice(0, 80)}`, name); }
  };
  const add = (k: string, n: string) => groups.set(k, [...(groups.get(k) ?? []), n]);
  for (const f of [0, 0.3, 0.7, 0.999]) tryIt(`cut at ${f}`, text.slice(0, Math.floor(text.length * f)));
  for (const t of ['null', '[]', '1', '"x"']) tryIt(t, t);
  const o = JSON.parse(text);
  const edit = (name: string, f: (x: any) => void) => { const x = structuredClone(o); f(x); tryIt(name, JSON.stringify(x)); };
  for (const k of Object.keys(o)) { edit(`delete ${k}`, (x) => delete x[k]); edit(`${k}=null`, (x) => (x[k] = null)); edit(`${k}={}`, (x) => (x[k] = {})); edit(`${k}=[]`, (x) => (x[k] = [])); }
  for (const k of ['quests', 'player', 'tools', 'act', 'relations']) for (const j of Object.keys(o[k])) edit(`delete ${k}.${j}`, (x) => delete x[k][j]);
  for (const k of Object.keys(o.regions.peninsula)) edit(`delete regions.peninsula.${k}`, (x) => delete x.regions.peninsula[k]);
  for (const list of ['services', 'fares', 'trains', 'depots', 'changes', 'alerts', 'faults', 'works', 'buses', 'projects', 'standing']) if (o[list][0]) { edit(`${list}[0]=null`, (x) => (x[list][0] = null)); for (const j of Object.keys(o[list][0])) edit(`delete ${list}[0].${j}`, (x) => delete x[list][0][j]); }
  for (const k of ['flow', 'guards']) edit(`unknown station or crossing in ${k}`, (x) => (x[k].nope = k === 'flow' ? { on: 1, chg: 0.1 } : 'bridge'));
  edit('unknown station in fit', (x) => (x.fit.nope = { moto: true })); edit('unknown work in fit', (x) => (x.fit[x.services[0].stops[0]] = { helipad: true })); edit('grant of an unknown purpose', (x) => (x.regions.peninsula.funds = [{ purpose: 'air', left: 5, until: 1e5 }]));
  edit('day=-5', (x) => (x.day = -5)); edit('day=1.5', (x) => (x.day = 1.5)); edit('day=1e7', (x) => (x.day = 1e7)); edit('minute=1e9', (x) => (x.minute = 1e9)); edit('tripsPerDay=1e6', (x) => (x.services[0].tripsPerDay = 5000)); edit('unknown stock', (x) => (x.services[0].stock = 'maglev')); edit('unknown quest', (x) => x.quests.offers.push({ id: 'nope', stage: 's', since: 1, ctx: {} })); edit('unknown upgrade', (x) => x.projects.push({ ...x.projects[0], id: 'zz', kind: 'track', stage: 'build' })); edit('unknown skill', (x) => x.player.skills.push('nope')); edit('unknown part', (x) => (Object.values<any>(x.edgeCondition)[0].drainage = { now: 1, known: 1, seen: 1 })); edit('unknown station in edge condition map', (x) => (x.edgeCondition.nope = {}));
  console.log(`${okd} refused with a reason or harmless`); for (const [k, v] of groups) console.log(`- ${k} (${v.length}): ${v.join('; ').slice(0, 500)}`);
}
