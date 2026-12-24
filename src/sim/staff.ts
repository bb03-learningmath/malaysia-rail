/** Simple modes: staff who look after feeder buses or timetables for a monthly wage. They do a fair job, and the player can take over again at any time. */
import { HELP } from '../config/m5';
import { stockOf } from './demand';
import type { Game, Result } from './game';
import type { RegionId } from './types';

export function setHelp(g: Game, what: 'buses' | 'timetable', on: boolean): Result { g.state.help[what] = on; if (on) work(g, what); g.choice(); return { ok: true }; }
export function helpMonth(g: Game) { for (const k of ['buses', 'timetable'] as const) if (g.state.help[k]) { g.pay('peninsula', 'overhead', 'help', HELP[k].perMonth); work(g, k); } }
function work(g: Game, k: 'buses' | 'timetable') { if (k === 'buses') tendBuses(g); else tendTimes(g); }

/** Keeps every feeder bus in step with the trains, and gives each train one bus where that is affordable. */
function tendBuses(g: Game) {
  const st = g.state; let any = false;
  for (const b of st.buses) {
    if (b.status !== 'running' || (b.mode ?? 'bus') !== 'bus' || b.hands) continue; const now = g.trainsAt(b.station), want = Math.max(HELP.buses.min, Math.min(40, now.trips));
    if (!now.trips) continue; if (b.timedTo !== now.mark) { b.timedTo = now.mark; any = true; }
    if (!b.path && Math.abs(b.trips - want) > HELP.buses.spare && (want < b.trips || st.regions[b.region].cash > 0)) { b.trips = want; any = true; }
  }
  if (any) g.bump();
}
/** Adds trains where the busiest hours are full, if the trains earn their full costs. A loss for the sake of riders is the player's decision. Takes some off where few people ride. */
function tendTimes(g: Game) {
  const T = HELP.timetable;
  for (const r of ['peninsula', 'sabah', 'sarawak'] as RegionId[]) for (const s of g.services(r)) {
    if (s.status !== 'running' || !s.fare || s.hands) continue; const f = g.forecast(r), use = f.demand.services[s.id], load = (use?.peakLoad ?? 0) / Math.max(1, stockOf(s).capacity), pays = (use?.revenue ?? 0) >= (f.shape[s.id]?.km ?? 0) * stockOf(s).costPerTrainKm * T.pays;
    const next = load > T.full && pays && g.state.regions[r].cash > 0 ? s.tripsPerDay + Math.max(1, Math.round(s.tripsPerDay * T.step)) : load < T.empty && s.tripsPerDay > T.min ? s.tripsPerDay - 1 : s.tripsPerDay;
    if (next !== s.tripsPerDay) g.editService(s.id, { tripsPerDay: next });
  }
}
