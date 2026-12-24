/** A simple player for Acts 2 and 3: studies, coaches first, then the railways that carry the most. */
import type { Game } from '../src/sim/game';
import { firstService, setHub, studyLine } from '../src/sim/lines';
import { develop } from '../src/sim/develop';
import { answer, live, offer, propose } from '../src/sim/projects';
import { setCare } from '../src/sim/city';
import { askSupport, supportFor } from '../src/sim/support';
import { careFor, claim, signDeal } from '../src/sim/borneo';
import { agreed, brief, scoreDeal, stateOf } from '../src/sim/gov';
import { FUND } from '../src/config/m4b';
import { signFreight } from '../src/sim/freight';
import type { Deal, LineId, MeasureId } from '../src/sim/types';

export const id = (g: Game, n: string) => [...g.graph.stations.values()].find((s) => s.name === n && s.playable)!.id;
export function study(g: Game, l: LineId) { if (!g.state.lines[l]?.study && g.state.lines[l]?.due === undefined) studyLine(g, l); }
/** Finds terms that both governments accept, with the most money from them. */
export function negotiate(g: Game, pid: string) {
  const p = g.state.projects.find((x) => x.id === pid)!, line = p.at as LineId; let best: Deal | null = null;
  for (let fed = 0.4; fed < 0.9; fed += 0.03) for (let state = 0.1; state < 0.6; state += 0.03) for (const owner of ['federal', 'joint', 'state'] as const) for (const local of [1, 2] as const) { const d: Deal = { fed, state, owner, operator: 'agency', local, revenue: 10, over: 'shared' }; if (fed + state <= 0.97 && agreed(scoreDeal(g, line, stateOf(g, p), d)) && (!best || fed + state > best.fed + best.state)) best = d; }
  if (best) return signDeal(g, pid, best); brief(g, 'federal'); brief(g, stateOf(g, p)); return null;
}
/** Answers every question a project asks. */
export function tend(g: Game) {
  for (const p of live(g)) {
    if (p.stage === 'talks' && p.groups.length && !p.measures.includes('townHall')) offer(g, p.id, 'townHall');
    if (p.stage === 'submission' || p.stage === 'display') for (const x of p.groups) if (x.support < -8) offer(g, p.id, x.concern as MeasureId);
    if (p.stage === 'route' && p.care) for (const c of ['meet', 'map', 'observer'] as const) if (!p.care.includes(c)) careFor(g, p.id, c);
    if (p.ask === 'deal') { negotiate(g, p.id); continue; }
    for (const c of p.claims ?? []) if (c.status === 'open' && c.known && p.stage !== 'route') { const how = c.want === 'route' ? 'move' : c.refused ? 'share' : 'fair'; claim(g, p.id, c.id, how); }
    if (p.ask && p.ask !== 'claims') answer(g, p.id, { objections: 'redesign', court: 'settle', money: 'retry', tender: 'bid:1', ground: 'pile', reinspect: 'retry' }[p.ask] as 'retry');
  }
}
export function open(g: Game, l: LineId, how: 'rail' | 'coach' | 'lanes', trips?: number) {
  const line = g.net.lines![l], end = line.stops[line.stops.length - 1].id; if (g.state.lines[l]?.since === undefined || g.state.services.some((s) => s.stops.includes(end))) return;
  const s = firstService(g, l, how); g.addService({ region: s.region, stock: s.stock, stops: s.stops, tripsPerDay: trips ?? s.tripsPerDay, base: 1.5, perKm: 0.11 });
}
export function buses(g: Game, l: LineId, trips = 40) { for (const s of g.net.lines![l].stops) if (g.graph.stations.has(s.id) && g.state.services.some((x) => x.stops.includes(s.id)) && !g.state.buses.some((b) => b.station === s.id)) for (const i of g.ideas(s.id).slice(0, 2)) g.addBus(s.id, i, trips, true); }
export { setHub, develop, askSupport, propose };
import { Streets } from '../src/sim/streets';
import { existsSync, readFileSync } from 'node:fs';
/** A rapid bus line through the busiest places around a station. */
export function rapidBus(g: Game, station: string, stops = 6): ReturnType<typeof propose> | undefined {
  if (g.state.buses.some((b) => b.station === station && b.mode === 'brt') || live(g).some((p) => p.kind === 'urban' && p.at === station)) return; const f = `public/data/streets/${station}.json`; if (!existsSync(f)) return;
  const st = new Streets(g.graph.stations.get(station)!, JSON.parse(readFileSync(f, 'utf8'))), pl = st.places(g.own(station)).slice(0, stops), tr = st.trace(pl.map((p) => p.at)); if (!tr || tr.km > 14) return stops > 3 ? rapidBus(g, station, stops - 1) : undefined;
  return propose(g, 'urban', [station], undefined, { bus: { id: '', region: 'peninsula', station, to: '', stops: tr.stops, km: tr.km, people: 0, trips: 120, fare: 1.5, hold: 3, status: 'running', timedTo: null, follow: false, council: false, since: 0, mode: 'brt', path: tr.path, narrow: tr.narrow, operator: 'own' } });
}
/** Borrows when cash is short and asks for support where a service loses money. */
export function purse(g: Game, only?: (id: string) => boolean) { if (g.state.regions.peninsula.cash < 15e6) g.borrow('peninsula', 40e6); for (const s of g.state.services) if ((only?.(s.id) ?? true) && (supportFor(g, s.id)?.perMonth ?? 0) > 20_000) askSupport(g, s.id); if (g.has('depotManager')) setCare(g, 1); }
/** One day of Act 2: coaches that meet the trains, buses at both ends, a cross-platform change and a rapid bus line in Johor Bahru. */
export function playAct2(g: Game, city = ['JB Sentral', 'Kulai', 'Kluang']) {
  tend(g); if (g.state.day % 10) return; purse(g, (x) => actServices(g, 3).some((s) => s.id === x)); if (pointsLeft(g) > 0) { const s = onOffer(g)[0]; if (s) learn(g, s.id); }
  for (const l of ['cross', 'mersing', 'pontian'] as LineId[]) { study(g, l); if (g.state.lines[l]?.study && g.state.lines[l]?.since === undefined && !live(g).some((p) => p.at === l)) propose(g, 'coach', [l], undefined, { lanes: false }); open(g, l, 'coach', 24); buses(g, l, 24); }
  for (const n of ['Kluang', 'Kempas Baru']) setHub(g, id(g, n), true); if (!g.state.fit[id(g, 'Kempas Baru')]?.cross) propose(g, 'upgrade', [id(g, 'Kempas Baru')], 'cross');
  if (g.has('transit')) for (const n of city) rapidBus(g, id(g, n));
}
import { learn, onOffer, pointsLeft } from '../src/sim/progress';
/** One day of Act 3: coaches again, rapid buses in three towns, one plan for the land, support where money is lost. */
export function playAct3(g: Game) {
  tend(g); if (g.state.day % 10) return; purse(g); if (pointsLeft(g) > 0) { const s = onOffer(g)[0]; if (s) learn(g, s.id); }
  for (const l of ['melaka', 'dickson', 'sitiawan'] as LineId[]) { study(g, l); if (g.state.lines[l]?.study && g.state.lines[l]?.since === undefined && !live(g).some((p) => p.at === l)) propose(g, 'coach', [l], undefined, { lanes: false }); open(g, l, 'coach', 24); buses(g, l, 24); }
  for (const n of ['Seremban', 'Pulau Sebang/Tampin', 'Taiping']) setHub(g, id(g, n), true); for (const n of ['Seremban', 'Ipoh', 'Taiping']) rapidBus(g, id(g, n));
  const end = g.net.lines!.melaka.stops.at(-1)!.id; if (g.graph.stations.has(end) && !g.state.dev[end]) develop(g, end, 'affordable');
}
/** A game as it stands after an act: money, level and trust of a sensible player. */
export function after(g: Game, act: 1 | 2 | 3) { const st = g.state; g.editService('sh2', { status: 'running', tripsPerDay: 8, firstDep: 330, lastDep: 1320 }); st.act.won = 1; st.player.xp = act === 1 ? 16_300 : act === 2 ? 48_000 : 125_700; st.regions.peninsula.cash = 62e6; if (act > 1) st.acts.won2 = 1; if (act > 2) { st.acts.won3 = 1; st.acts.done.push('open-sabah'); st.regions.sabah.cash += FUND.sabah; } return g; }
import { actServices } from '../src/sim/acts';

/** One day of Act 4: renew the old line and build a railway through Kota Kinabalu. */
export function playAct4(g: Game) {
  tend(g); if (g.state.day % 10) return; const st = g.state; if (st.regions.peninsula.cash < 15e6) g.borrow('peninsula', 40e6); if (st.regions.sabah.cash < 6e6) g.borrow('sabah', 5e6); if (pointsLeft(g) > 0) { const s = onOffer(g)[0]; if (s) learn(g, s.id); }
  for (const s of g.services('sabah')) if ((supportFor(g, s.id)?.perMonth ?? 0) > 5_000) askSupport(g, s.id);
  if (!live(g).some((p) => p.region === 'sabah')) for (const k of st.regions.sabah.cash > 35e6 ? ['lower', 'gorge'] : []) if (propose(g, 'renew', [k], undefined, { method: 'night' }).ok) break;
  study(g, 'tuaran'); if (st.lines.tuaran?.study && st.regions.sabah.cash > 4e6) propose(g, 'line', ['tuaran'], undefined, { route: 'new' }); open(g, 'tuaran', 'rail', 14); buses(g, 'tuaran', 10);
  if (st.regions.sabah.cash > 12e6 && !st.lines.sipitang?.since) propose(g, 'coach', ['sipitang'], undefined, { lanes: false }); open(g, 'sipitang', 'coach', 6);
  const sb = g.service('sb1'); if (sb && st.changes.some((c) => c.kind === 'edge' && c.set.maxKmh === 80) && sb.tripsPerDay < 6) g.editService('sb1', { tripsPerDay: 6 });
}
/** One day of Act 6: Bintulu to Samalaju for goods, then a coach to Serian. */
export function playAct6(g: Game) {
  tend(g); if (g.state.day % 10) return; const st = g.state; if (st.regions.sarawak.cash < 12e6 && st.lines.kidurong) g.borrow('sarawak', 20e6);
  study(g, 'kidurong'); if (st.lines.kidurong?.study) propose(g, 'line', ['kidurong'], undefined, { route: 'new' });
  if (st.lines.kidurong?.since !== undefined) { for (const n of ['Kidurong', 'Samalaju']) if (!st.freight.terminals[id(g, n)]) propose(g, 'siding', [id(g, n)]); signFreight(g, 'tanjungraw', 1); signFreight(g, 'tanjungout', 1); if (!st.lines.serian?.since) propose(g, 'coach', ['serian'], undefined, { lanes: false }); open(g, 'serian', 'coach', 8); }
}
