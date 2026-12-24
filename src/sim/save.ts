import { REGIONS } from './game';
import type { GameState, Msg } from './types';

export class SaveError extends Error { constructor(readonly msg: Msg) { super(msg.key); } }
const fail = (key: string, args?: Msg['args']): never => { throw new SaveError({ key: 'save.' + key, args }); };
export function serialize(s: GameState): string { return JSON.stringify({ game: 'restoring-malayan-rail', ...s }); }

/** Reads a save file. Throws a SaveError with a text key when it cannot be used. */
export function deserialize(text: string, stations?: Set<string>, edges?: Set<string>): GameState {
  let o: any;
  try { o = JSON.parse(text); } catch { fail('notJson'); }
  if (o?.game !== 'restoring-malayan-rail') fail('notSave');
  if (o.version !== 2) fail('version', { version: String(o.version) });
  const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x), list = Array.isArray;
  const good = num(o.seed) && num(o.day) && num(o.minute) && num(o.nextId) && [o.services, o.fares, o.trains, o.depots, o.changes, o.alerts].every(list) && o.edgeCondition && o.stationCondition &&
    REGIONS.every((r) => { const x = o.regions?.[r]; return x && num(x.cash) && num(x.loan) && ['low', 'normal', 'high'].includes(x.upkeep) && list(x.entries) && list(x.days) && list(x.reports) && x.riders; }) &&
    o.services.every((s: any) => typeof s.id === 'string' && list(s.stops) && [s.tripsPerDay, s.firstDep, s.lastDep, s.days].every(num) && (s.fare === '' || o.fares.some((f: any) => f.id === s.fare && num(f.base) && num(f.perKm)))) &&
    o.trains.every((t: any) => typeof t.id === 'string' && num(t.km) && t.condition && num(t.condition.now));
  if (!good) fail('damaged');
  if (stations && o.services.some((s: any) => s.stops.some((x: string) => !stations.has(x)))) fail('map');
  if (edges && Object.keys(o.edgeCondition).some((x) => !edges.has(x))) fail('map');
  const { game: _g, ...state } = o;
  return state as GameState;
}
