/** Acts 2 and 3. Steps can be done in any order, and several answers count: a timed coach is as good as a railway where it does the job. */
import { ACT2, ACT3, LINES } from '../config/m4';
import { ACT2_STEPS, ACT3_STEPS } from '../data/acts';
import { localRiders } from './city';
import type { Game } from './game';
import { LINE_IDS, lineData } from './lines';
import { resultOf } from './support';
import type { LineId, MonthReport } from './types';

const stops = (g: Game, a: 2 | 3) => new Set(LINE_IDS.filter((l) => LINES.act[l] === a).flatMap((l) => lineData(g, l).stops.map((s) => s.id)));
const calls = (g: Game, id: string) => g.state.services.some((s) => s.status === 'running' && s.fare && s.stops.includes(id));
const last = (g: Game, l: LineId) => { const s = lineData(g, l).stops; return s[s.length - 1].id; };
const idOf = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name && s.playable)?.id ?? '';
/** Services that reach a stop of the act's lines, and city routes on their own lanes or rails. */
export const actServices = (g: Game, a: 2 | 3) => { const s = stops(g, a); return g.state.services.filter((x) => x.region === 'peninsula' && x.fare && x.stops.some((y) => s.has(y))); };
const cityOf = (g: Game, a: 2 | 3) => g.state.buses.filter((b) => b.status === 'running' && b.mode && b.mode !== 'bus' && (g.graph.stations.get(b.station)?.state === 'Johor') === (a === 2));
export const actRiders = (g: Game, a: 2 | 3) => actServices(g, a).reduce((x, s) => x + (s.status === 'running' ? g.state.regions.peninsula.riders[s.id] ?? 0 : 0), 0) + cityOf(g, a).reduce((x, b) => x + localRiders(g, b), 0);
export function actStep(g: Game, id: string): boolean {
  const st = g.state;
  switch (id) {
    case 'case2': return LINE_IDS.some((l) => LINES.act[l] === 2 && !!st.lines[l]?.study);
    case 'west': return calls(g, last(g, 'cross'));
    case 'sea': return calls(g, last(g, 'mersing')) && !!st.hubs[idOf(g, 'Kluang')];
    case 'pontian': return calls(g, last(g, 'pontian'));
    case 'kempas': { const k = idOf(g, 'Kempas Baru'); return !!st.hubs[k] && !!st.fit[k]?.cross; }
    case 'city': return cityOf(g, 2).length > 0;
    case 'dickson': case 'melaka': case 'sitiawan': return calls(g, last(g, id));
    case 'fair': return actServices(g, 3).some((s) => s.status === 'running' && (st.support.some((d) => d.service === s.id) || (resultOf(g, s.id).months >= 3 && resultOf(g, s.id).net > 0)));
    case 'town': { const s = stops(g, 3); return Object.keys(st.dev).some((x) => s.has(x)); }
    default: return id === 'target2' ? st.acts.won2 !== null : st.acts.won3 !== null;
  }
}
/** The act now being played. Act 2 starts when Act 1 is won, or from its first level in a sandbox. */
export const actNow = (g: Game): 1 | 2 | 3 | 4 => (g.state.act.won === null && !g.state.player.sandbox ? 1 : g.state.acts.won2 === null ? 2 : g.state.acts.won3 === null ? 3 : 4);
export function actsDay(g: Game) {
  const st = g.state, a = actNow(g); if (a === 1) return;
  for (const s of [...ACT2_STEPS, ...(a > 2 ? ACT3_STEPS : [])]) if (!st.acts.done.includes(s.id) && !s.id.startsWith('target') && actStep(g, s.id)) { st.acts.done.push(s.id); g.addXp(s.xp); g.alert('info', 'peninsula', { key: 'alert.step', args: { step: '@act.' + s.id } }, { kind: 'quest', id: 'act' }); }
}
export function actsMonth(g: Game, rep: MonthReport) {
  const st = g.state, a = actNow(g); if (a !== 2 && a !== 3) return; const k = a === 2 ? ACT2 : ACT3, steps = a === 2 ? ACT2_STEPS : ACT3_STEPS;
  st.acts.streak = actRiders(g, a) >= k.target && rep.cashEnd >= 0 && !rep.totals.rescue ? st.acts.streak + 1 : 0;
  if (st.acts.streak < k.months || steps.filter((s) => st.acts.done.includes(s.id)).length < k.need) return;
  if (a === 2) st.acts.won2 = st.day; else st.acts.won3 = st.day; st.acts.streak = 0; st.acts.done.push('target' + a); g.addXp(steps[steps.length - 1].xp); g.alert('critical', 'peninsula', { key: a === 2 ? 'alert.act2Won' : 'alert.act3Won' }, { kind: 'quest', id: 'act' });
}
