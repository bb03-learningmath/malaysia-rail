import { firstCondition } from './assets';
import { newBorneo, newExtras, newMoney, newRegion, newRules, newSeason, newSouth, REGIONS } from './game';
import { newFactory } from './factory';
import { newFinal } from './final';
import { newFleet } from './fleet';
import { newWorkers } from './workers';
import type { GameState, Msg, Network } from './types';
import { applyChanges } from './world';

export class SaveError extends Error { constructor(readonly msg: Msg) { super(msg.key); } }
const fail = (key: string, args?: Msg['args']): never => { throw new SaveError({ key: 'save.' + key, args }); };
export function serialize(s: GameState): string { return JSON.stringify({ game: 'restoring-malayan-rail', ...s }); }

/** Reads a save file. Throws a SaveError with a text key when it cannot be used. */
export function deserialize(text: string, net?: Network): GameState {
  let o: any;
  try { o = JSON.parse(text); } catch { fail('notJson'); }
  if (o?.game !== 'restoring-malayan-rail') fail('notSave');
  if (![2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].includes(o.version)) fail('version', { version: String(o.version) });
  const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x), list = Array.isArray;
  const good = num(o.seed) && num(o.day) && num(o.minute) && num(o.nextId) && [o.services, o.fares, o.trains, o.depots, o.changes, o.alerts].every(list) && o.edgeCondition && o.stationCondition &&
    REGIONS.every((r) => { const x = o.regions?.[r]; return x && num(x.cash) && num(x.loan) && ['low', 'normal', 'high'].includes(x.upkeep) && list(x.entries) && list(x.days) && list(x.reports) && x.riders; }) &&
    o.services.every((s: any) => typeof s.id === 'string' && list(s.stops) && [s.tripsPerDay, s.firstDep, s.lastDep, s.days].every(num) && (s.fare === '' || o.fares.some((f: any) => f.id === s.fare && num(f.base) && num(f.perKm)))) &&
    o.trains.every((t: any) => typeof t.id === 'string' && num(t.km) && t.condition && num(t.condition.now));
  if (!good) fail('damaged');
  if (o.version >= 3 && !(o.planned && num(o.rev) && [o.faults, o.past, o.works, o.buses, o.projects, o.standing].every(list) && list(o.quests?.offers) && list(o.quests?.active) && o.quests.flags && num(o.player?.xp) && list(o.player.skills) && o.tools && o.act && o.relations?.state && o.trust && o.fit && REGIONS.every((r) => num(o.regions[r].crews)))) fail('damaged');
  if (net) {
    let now: Network = net; try { now = applyChanges(net, o.changes); } catch { fail('map'); }
    const stations = new Set(now.stations.map((s) => s.id)), edges = new Set(now.edges.map((e) => e.id));
    if (o.services.some((s: any) => s.stops.some((x: string) => !stations.has(x))) || Object.keys(o.edgeCondition).some((x) => !edges.has(x)) || (o.dev && Object.keys(o.dev).some((x) => !stations.has(x))) || (o.buses ?? []).some((b: any) => !stations.has(b.station))) fail('map');
    if (o.version === 2) o = upgrade(o, net);
    if (o.version === 3) o = upgrade3(o);
    if (o.version === 4) o = { ...newSouth(), ...o, relations: { council: {}, ...o.relations }, version: 5 };
    if (o.version === 5) o = { ...newBorneo(o.seed, o.day), ...o, acts: { won4: null, ...o.acts }, version: 6 };
    if (o.version === 6) o = { ...newSeason(), ...o, player: { mastery: {}, paint: 0, ...o.player }, version: 7 };
    if (o.version === 7) o = { ...o, help: { fleet: false, ...o.help }, fleet: newFleet(o), version: 8 };
    if (o.version === 8) o = { ...o, help: { works: false, ...o.help }, acts: { won5: null, won6: null, ...o.acts }, factory: newFactory(o.day), last6: newFinal(), version: 9 };
    if (o.version === 9) o = upgrade9(o);
    if (o.version === 10) o = { ...o, fleet: { ...o.fleet, volt: { did: {}, battery: {}, calm: false, ...o.fleet.volt } }, version: 11 };
    if (o.version === 11) o = { ...o, cableways: {}, borderEarly: false, version: 12 };
    if (o.version === 12) o = { ...o, loops: {}, winter: {}, economy: { calm: false, done: {} }, workers: newWorkers(), version: 13 };
  }
  const { game: _g, ...state } = o;
  return state as GameState;
}

/** Brings a Milestone 1 save up to date: the railway stays as it was, and the new systems start fresh. */
function upgrade(o: any, net: Network): any {
  for (const [id, c] of Object.entries<any>(o.edgeCondition)) c.bridges ??= firstCondition(o.seed, id + 'b');
  for (const r of REGIONS) o.regions[r] = { ...newRegion(r), ...o.regions[r] };
  return { ...o, ...newExtras(o.seed, net, o.edgeCondition, o.day), version: 3 };
}
/** Brings a Milestone 2 save up to date. Works under way carry on as they were agreed. */
function upgrade3(o: any): any {
  for (const r of REGIONS) o.regions[r] = { ...newMoney(), ...o.regions[r] };
  return { ...o, player: { ...newRules(), ...o.player }, tools: { supplyUntil: -1, supplyPrice: 1, ...o.tools }, flow: o.flow ?? {}, guards: o.guards ?? {}, version: 4 };
}
/** Before version 10 one act covered Sabah and Sarawak, and the last act was the sixth. A gain now has 60 ranks, not 40. */
function upgrade9(o: any) {
  const a = o.acts, open = a.won3 !== null, done = a.done.map((x: string) => (x === 'target6' ? 'target7' : x)); if (a.won4 !== null) done.push('target6');
  return { ...o, acts: { ...a, won6: a.won4, won7: a.won6, done: [...done, ...(open ? ['open-sabah', 'open-sarawak'] : [])] }, player: { ...o.player, mastery: Object.fromEntries(Object.entries(o.player.mastery).map(([k, n]) => [k, Math.round((n as number) * 1.5)])) }, version: 10 };
}
