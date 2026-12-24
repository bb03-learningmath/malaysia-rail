/** Acts 2 to 7. Steps can be done in any order, and several answers count: a timed coach is as good as a railway where it does the job. */
import { ACT2, ACT3, LINES } from '../config/m4';
import { ACT4, ACT6, FUND } from '../config/m4b';
import { REGION_LEVEL } from '../config/works';
import { ACT5, ACT7 } from '../config/m7';
import { ACT2_STEPS, ACT3_STEPS, ACT4_STEPS, ACT5_STEPS, ACT6_STEPS, ACT7_STEPS } from '../data/acts';
import { localContent, profitLast } from './factory';
import { layerMean, sizeOf, townShare } from './final';
import { renewed } from './borneo';
import { tonnesIn } from './freight';
import { localRiders } from './city';
import type { Game } from './game';
import { regionOpen } from './progress';
import { STORY_IDS, lineData } from './lines';
import { resultOf } from './support';
import type { LineId, MonthReport, ServiceSpec } from './types';

type Act = 2 | 3 | 4;
const stops = (g: Game, a: Act) => new Set(STORY_IDS.filter((l) => LINES.act[l] === a).flatMap((l) => lineData(g, l).stops.map((s) => s.id)));
const calls = (g: Game, id: string) => g.state.services.some((s) => s.status === 'running' && s.fare && s.stops.includes(id));
const last = (g: Game, l: LineId) => { const s = lineData(g, l).stops; return s[s.length - 1].id; };
const idOf = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name && s.playable)?.id ?? '';
/** Services that reach a stop of the act's lines, and city routes on their own lanes or rails. */
export const actServices = (g: Game, a: Act) => { const s = stops(g, a); if (a === 4) return g.state.services.filter((x) => x.region === 'sabah' && x.fare); return g.state.services.filter((x) => x.region === 'peninsula' && x.fare && x.stops.some((y) => s.has(y))); };
const cityOf = (g: Game, a: 2 | 3) => g.state.buses.filter((b) => b.status === 'running' && b.mode && b.mode !== 'bus' && (g.graph.stations.get(b.station)?.state === 'Johor') === (a === 2));
/** Before the first day has been run, the expected riders, as the Services tab shows them. */
const first = (g: Game, s: ServiceSpec) => (g.state.day === 0 ? g.forecast(s.region).demand.services[s.id]?.riders ?? 0 : 0);
export const actRiders = (g: Game, a: Act) => (a === 4 ? actServices(g, 4).reduce((x, s) => x + (s.status === 'running' ? g.state.regions.sabah.riders[s.id] ?? first(g, s) : 0), 0) : actServices(g, a).reduce((x, s) => x + (s.status === 'running' ? g.state.regions.peninsula.riders[s.id] ?? first(g, s) : 0), 0) + cityOf(g, a).reduce((x, b) => x + localRiders(g, b), 0));
export function actStep(g: Game, id: string): boolean {
  const st = g.state;
  switch (id) {
    case 'case2': return STORY_IDS.some((l) => LINES.act[l] === 2 && !!st.lines[l]?.study);
    case 'west': return calls(g, last(g, 'cross'));
    case 'sea': return calls(g, last(g, 'mersing')) && !!st.hubs[idOf(g, 'Kluang')];
    case 'pontian': return calls(g, last(g, 'pontian'));
    case 'kempas': { const k = idOf(g, 'Kempas Baru'); return !!st.hubs[k] && !!st.fit[k]?.cross; }
    case 'city': return cityOf(g, 2).length > 0;
    case 'dickson': case 'melaka': case 'sitiawan': return calls(g, last(g, id));
    case 'fair': return actServices(g, 3).some((s) => s.status === 'running' && (st.support.some((d) => d.service === s.id) || (resultOf(g, s.id).months >= 3 && resultOf(g, s.id).net > 0)));
    case 'town': { const s = stops(g, 3); return Object.keys(st.dev).some((x) => s.has(x)); }
    case 'renewLower': return renewed(g, 'lower');
    case 'gorge': return renewed(g, 'gorge');
    case 'north': return calls(g, lineData(g, 'tuaran').stops[0].id);
    case 'border': return calls(g, last(g, 'sipitang'));
    case 'miri': case 'serian': return calls(g, last(g, id));
    case 'deal': return st.projects.some((p) => !!p.deal && p.region === 'sarawak') || Object.keys(st.deals).some((l) => lineData(g, l as LineId).region === 'sarawak');
    case 'claims': return st.projects.some((p) => p.region === 'sarawak' && p.stage === 'done' && !!p.claims?.length && p.claims.every((c) => c.status === 'agreed' || c.status === 'moved') && !p.log.some((x) => x.msg.key === 'plog.claimForce'));
    case 'goods': return tonnesIn(g, 'sarawak') > 0;
    case 'shop': return st.factory.stage >= 2;
    case 'overhaul': return st.factory.refurb >= 60;
    case 'kits': return st.trains.filter((t) => t.maker === 'own').length >= 6;
    case 'parts': return localContent(g) >= 0.3;
    case 'export': return st.factory.exports > 0;
    case 'busy': return st.factory.books.length >= 12 && st.factory.books.slice(-12).every((b) => b.used >= 0.5);
    case 'profit': return st.factory.stage >= 3 && st.factory.books.length >= ACT5.profitMonths && profitLast(g, ACT5.profitMonths) > 0;
    case 'coast': return (['kukup', 'masjidtanah', 'muar', 'telukintan', 'selangor'] as LineId[]).filter((l) => lineData(g, l).stops.every((s) => calls(g, s.id))).length >= 2;
    case 'northline': return calls(g, last(g, 'gerik')) && calls(g, lineData(g, 'jeli').stops[0].id);
    case 'eastline': return calls(g, last(g, 'kuantan'));
    case 'through': return st.acts.done.includes('through');
    case 'fitted': return st.buses.filter((b) => b.status === 'running' && b.mode && b.mode !== 'bus' && sizeOf(g, b).fits).length >= ACT7.fitted;
    case 'towns': return townShare(g) >= ACT7.towns;
    case 'meet': return Object.keys(st.hubs).length >= ACT7.hubs;
    case 'target5': return st.acts.won5 !== null;
    case 'target7': return st.acts.won7 !== null;
    case 'target4': return st.acts.won4 !== null;
    case 'target6': return st.acts.won6 !== null;
    default: return id === 'target2' ? st.acts.won2 !== null : st.acts.won3 !== null;
  }
}
/** The act now being played. Act 2 starts when Act 1 is won, or from its first level in a sandbox. */
export const actNow = (g: Game): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 => (g.state.act.won === null && !g.state.player.sandbox ? 1 : g.state.acts.won2 === null ? 2 : g.state.acts.won3 === null ? 3 : g.state.acts.won4 === null ? 4 : g.state.acts.won5 === null ? 5 : g.state.acts.won6 === null ? 6 : g.state.acts.won7 === null ? 7 : 8);
/** The act a player is in can wait for its region: the level it opens at, or null. */
export const waitLevel = (g: Game): number | null => { const a = actNow(g), r = a === 4 ? 'sabah' : a === 6 ? 'sarawak' : null; return r && !regionOpen(g, r) ? REGION_LEVEL[r] : null; };
/** The first day a region is open brings a grant to start with. */
function openRegions(g: Game) { for (const r of ['sabah', 'sarawak'] as const) { const id = 'open-' + r; if (g.state.acts.done.includes(id) || !regionOpen(g, r) || g.state.player.sandbox) continue; g.state.acts.done.push(id); g.pay(r, 'opening', r, -FUND[r]); g.bump(); g.alert('critical', r, { key: 'alert.regionOpen', args: { name: '@region.' + r } }, { kind: 'quest', id: 'act' }); } }
export function actsDay(g: Game) {
  openRegions(g); const st = g.state, a = actNow(g); if (a === 1) return;
  for (const s of [...ACT2_STEPS, ...(a > 2 ? ACT3_STEPS : []), ...(a > 3 ? ACT4_STEPS : []), ...(a > 4 ? ACT5_STEPS : []), ...(a > 5 ? ACT6_STEPS : []), ...(a > 6 ? ACT7_STEPS : [])]) if (!st.acts.done.includes(s.id) && !s.id.startsWith('target') && actStep(g, s.id)) { st.acts.done.push(s.id); g.addXp(s.xp); g.alert('info', 'peninsula', { key: 'alert.step', args: { step: '@act.' + s.id } }, { kind: 'quest', id: 'act' }); }
}
export function actsMonth(g: Game, rep: MonthReport) {
  const st = g.state, a = actNow(g); if (a === 1 || a === 8) return; if (a === 5 || a === 7) { lateActs(g, a); return; } const k = { 2: ACT2, 3: ACT3, 4: ACT4, 6: ACT6 }[a], steps = { 2: ACT2_STEPS, 3: ACT3_STEPS, 4: ACT4_STEPS, 6: ACT6_STEPS }[a];
  st.acts.streak = (a === 6 ? tonnesIn(g, 'sarawak') : actRiders(g, a)) >= k.target && rep.cashEnd >= 0 && !rep.totals.rescue ? st.acts.streak + 1 : 0;
  if (st.acts.streak < k.months || steps.filter((s) => st.acts.done.includes(s.id)).length < k.need) return;
  st.acts[`won${a}`] = st.day; st.acts.streak = 0; st.acts.done.push('target' + a); g.addXp(steps[steps.length - 1].xp); g.alert('critical', 'peninsula', { key: `alert.act${a}Won` }, { kind: 'quest', id: 'act' });
}
const stepsDone = (g: Game, list: { id: string }[]) => list.filter((s) => !s.id.startsWith('target') && g.state.acts.done.includes(s.id)).length;
/** Act 5 ends when trains of the agency's own design carry passengers and the factory has paid its way for a year. Act 7 opens its last test when the layers of the network have held for some months. */
function lateActs(g: Game, a: 5 | 7) {
  const st = g.state, x = st.acts; if (a === 7) { x.streak = stepsDone(g, ACT7_STEPS) >= ACT7.need && layerMean(g) >= ACT7.layers ? x.streak + 1 : 0; if (x.streak === ACT7.months) g.alert('critical', 'peninsula', { key: 'alert.testReady' }, { kind: 'quest', id: 'act' }); return; }
  if (stepsDone(g, ACT5_STEPS) < ACT5.need || !st.trains.some((t) => t.design && t.service) || !(profitLast(g, ACT5.profitMonths) > 0)) return;
  x.won5 = st.day; x.streak = 0; x.done.push('target5'); g.addXp(ACT5_STEPS[ACT5_STEPS.length - 1].xp); g.alert('critical', 'peninsula', { key: 'alert.act5Won' }, { kind: 'quest', id: 'act' });
}
export const lateSteps = (g: Game, a: 5 | 7) => stepsDone(g, a === 5 ? ACT5_STEPS : ACT7_STEPS);
