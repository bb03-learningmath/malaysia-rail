/** Halts, passing loops and station options: from first study to opening. The real process and what is simplified are in APPROVALS.md. */
import { DELAY } from '../config/balance';
import { BUILD, CROSSING, DOUBLE, SOIL } from '../config/m3';
import { MEASURES, PLATFORM, PROJECTS as P, REGION_LEVEL } from '../config/works';
import { COACH, LINES, METRO, POWER, QUAD, URBAN, WIRE } from '../config/m4';
import { CABLE, HARD } from '../config/m9';
import { BORNEO, GOODS, RENEW, RENEWAL, SARAWAK_CREW } from '../config/m4b';
import { claimsDay, claimsDone, drawClaims, overrun, renewCost, renewed, renewEdges, renewKm, renewOpen, renewShare } from './borneo';
import { SITES } from '../data/sites';
import { buildFactor, drawBids, firmOf, onStep, soilAt, stepOf } from './building';
import { calendarMonth } from './calendar';
import { econ } from './economy';
import { crewPace } from './workers';
import type { Game, Result } from './game';
import { gain, less } from './mastery';
import { capitalStop, drawFund, fundFor, fundLeft } from './finance';
import { haversineKm } from './graph';
import { rand, signed } from './rng';
import { levelOf } from './progress';
import { cityCost, cityShare, relCouncil } from './city';
import { changesFor, coachCost, govShare, gaugeFor, lineCost, lineData, lineName, lineOpen, notOpen, builtAs, noRail, regionOfLine, waitsFor } from './lines';
import { cannotBuild, openStage, stageCost, stageShare } from './factory';
import { STAGES, SITES7 } from '../config/m7';
import { bestSlot, cannot, isPiece, pieceCost } from './station';
import { PIECES } from '../config/m3';
import { nearestOn, pointAt as pointOn } from './world';
import type { BusRoute, Concern, LineId, RouteId, Group, GroupId, MeasureId, Msg, Project, RegionId, StageId, Station, UpgradeId } from './types';

const HALT: StageId[] = ['study', 'talks', 'submission', 'display', 'land', 'permits', 'tender', 'build', 'inspection'], LOOP: StageId[] = ['study', 'submission', 'land', 'permits', 'tender', 'build', 'inspection'];
const LINE: StageId[] = ['talks', 'submission', 'display', 'environment', 'land', 'permits', 'tender', 'build', 'inspection'], URBAN_STAGES: StageId[] = ['study', 'talks', 'permits', 'tender', 'build', 'inspection'];
/** In Sabah and Sarawak the route and the agreement between the governments come first, and land that people hold is settled place by place. */
const FAR: StageId[] = ['route', 'deal', 'submission', 'environment', 'land', 'tender', 'build', 'inspection'];
const CONCERNS: Record<GroupId, Concern[]> = { homeowners: ['noise', 'parking', 'flooding'], traders: ['parking', 'jobs'], commuters: ['access'], landowners: ['compensation', 'access', 'flooding'], reserve: ['compensation'] };
const START: Record<GroupId, [size: number, support: number]> = { homeowners: [0.34, -22], traders: [0.16, 2], commuters: [0.28, 30], landowners: [0.1, -20], reserve: [0.12, -45] }; // [I]
export const live = (g: Game) => g.state.projects.filter((p) => p.stage !== 'done');
const clamp = (n: number) => Math.max(-100, Math.min(100, n));
export const note = (g: Game, p: Project, key: string, args?: Msg['args']) => p.log.push({ day: g.state.day, msg: { key: 'plog.' + key, args } });
export const placeName = (g: Game, p: Project) => (p.kind === 'halt' ? SITES.find((s) => s.id === p.at)!.name : p.kind === 'renew' ? `${RENEW[p.at].from} – ${RENEW[p.at].to}` : p.kind === 'line' || p.kind === 'coach' ? lineName(g, p.at as LineId) : p.kind === 'double' || p.kind === 'wire' ? g.nearName(g.graph.edges.get(p.at)!) : p.kind === 'crossing' ? g.nearName(g.graph.edges.get(crossingEdge(g, p.at))!) : g.graph.stations.get(p.at)!.name);
const crossingEdge = (g: Game, id: string) => { const x = g.crossings.find((c) => c.id === id)!; return g.edgeAt(x.edge, x.share * (g.rootKm(x.edge) ?? 0)); };
const tell = (g: Game, p: Project, key: string, level: 'info' | 'warning' = 'info') => g.alert(level, p.region, { key, args: { name: placeName(g, p), stage: '@stage.' + p.stage } }, { kind: 'project', id: p.id });

function groups(g: Game, site: string): Group[] {
  const st = g.state, seed = st.seed, known = g.has('siteWalk'), trust = (st.trust[site] ?? 50) - 50;
  return (Object.keys(START) as GroupId[]).map((id) => {
    const pool = CONCERNS[id], [size, support] = START[id];
    return { id, size: size * (0.75 + 0.5 * rand(seed, 'group', 0, site + id)), support: clamp(Math.round(support + signed(seed, 'mood', 0, site + id) * 18 + trust * 0.4)), concern: pool[Math.floor(rand(seed, 'worry', 0, site + id) * pool.length)], known };
  });
}
export const metroOpen = (g: Game) => g.state.player.sandbox || levelOf(g.state.player.xp).level >= METRO.level;
const homesAt = (g: Game, id: string) => SITES7.find((s) => s.station === g.graph.stations.get(id)?.name)?.homes ?? 1;
/** Weighted share of people against, 0 to 1. */
export function opposition(p: Project): number { const all = p.groups.reduce((a, x) => a + x.size, 0); return all ? p.groups.reduce((a, x) => a + (x.size * Math.max(0, -x.support)) / 100, 0) / all : 0; }
/** Chance that the display period ends in objections that need an answer. */
export const objectionRisk = (g: Game, p: Project) => Math.min(0.92, Math.max(0.03, opposition(p) * 2.6 + (p.skippedTalks ? 0.2 : 0)) * (g.has('evening') ? 0.85 : 1));

function daysFor(g: Game, p: Project, s: StageId): number {
  if (p.kind === 'upgrade') return s === 'permits' ? 21 : s === 'tender' ? 14 : pieceCost(g, p.at, p.upgrade!).days;
  if (p.kind === 'double' && s === 'build') return (DOUBLE.daysFixed + DOUBLE.daysPerKm * g.graph.edges.get(p.at)!.km) * (g.graph.edges.get(p.at)!.tracks === 2 ? QUAD.days : 1);
  if (p.kind === 'crossing' && s === 'build') return CROSSING.days[p.guard!];
  if (p.kind === 'line') { const k = LINES.days, r = lineData(g, p.at as LineId).routes[p.route!]!, held = g.state.lines[p.at as LineId]?.reserved?.route === p.route, state = lineData(g, p.at as LineId).stops[0].state; if (p.care && s !== 'build') return Math.round(BORNEO.days[s as 'route'] * (s === 'submission' ? 1.4 - g.state.relations.federal / 125 : s === 'environment' || s === 'land' ? 1.4 - (g.state.relations.state[state] ?? 50) / 125 : 1) * (s === 'environment' ? (p.care.includes('raise') ? 0.75 : 1) * (1 + Math.min(HARD.parkMax, (r.park ?? 0) * HARD.park)) : 1)); return s === 'build' ? p.route === 'cable' ? Math.round(CABLE.days + r.km * CABLE.daysPerKm) : Math.round((k.buildFixed + r.km * k.perKm + Math.min(HARD.most, (r.tunnel ?? 0) * HARD.tunnelDays + (r.bridge ?? 0) * HARD.bridgeDays)) * (p.tracks === 2 ? 1.25 : 1) * (g.has('earthworks') ? 0.92 : 1)) : s === 'submission' ? Math.round(k.submission * (1.4 - g.state.relations.federal / 125)) : s === 'land' ? Math.round(k.land * (held ? LINES.reserve.landDays : 1) * (1.4 - (g.state.relations.state[state] ?? 50) / 125)) : k[s as 'talks'] ?? 45; }
  if (p.kind === 'coach') return s === 'build' ? (p.lanes ? COACH.lanes.days : COACH.days) : s === 'tender' ? 25 : 30;
  if (p.kind === 'wire') return s === 'build' ? WIRE.days + WIRE.perKmDays * g.graph.edges.get(p.at)!.km : s === 'inspection' ? 14 : 30;
  if (p.kind === 'renew') return s === 'build' ? RENEWAL.days + RENEWAL.perKm * renewKm(g, p.at) : s === 'inspection' ? 21 : 40;
  if (p.kind === 'works') return s === 'build' ? STAGES[p.works!].days : (P.halt as Record<string, number>)[s] ?? 40;
  if (p.kind === 'siding') return s === 'build' ? GOODS.terminal.days : 40;
  if (p.kind === 'feeder') return s === 'build' ? POWER.upgrade.days : 45;
  if (p.kind === 'urban') return s === 'build' ? URBAN[p.bus!.mode!].days + URBAN[p.bus!.mode!].daysPerKm * p.bus!.km : s === 'study' ? 45 : s === 'talks' ? 40 : s === 'inspection' ? 21 : 30;
  const base = (P[p.kind] as Record<string, number>)[s], rel = g.state.relations;
  if (s === 'talks' && g.has('openDoor')) return base - 14;
  if (s === 'submission') return Math.round(base * (1.4 - rel.federal / 125));
  if (s === 'land') return Math.round(base * (1.4 - (rel.state.Johor ?? 50) / 125) * (g.has('relocation') ? 0.9 : 1) * (p.groups.some((x) => x.id === 'reserve' && x.support < -10) ? 1.6 : 1));
  return base;
}
function enter(g: Game, p: Project, s: StageId) { p.stage = s; p.days = p.left = Math.round(daysFor(g, p, s) * (['study', 'talks', 'route', 'deal', 'submission', 'display', 'environment', 'land', 'permits'].includes(s) ? less(g, 'approvals') : 1)); p.blocked = null; p.ask = null; }

export interface Plan { slot?: number; method?: 'night' | 'close'; guard?: 'barriers' | 'bridge'; route?: RouteId; wired?: boolean; tracks?: 1 | 2; lanes?: boolean; bus?: BusRoute; gauge?: 1000 | 1435; works?: 2 | 3 | 4 | 5 | 6 }
const purposeOf = (u: string) => (isPiece(u as UpgradeId) ? PIECES[u as 'moto'].fund : u === 'busBay' || u === 'gate' ? 'access' : 'stations');
export const fundOf = (p: Pick<Project, 'kind' | 'upgrade'>) => fundFor(p, purposeOf);
/** The part of a large project that the federal government, the state or the council pays. The agency carries its own part of any overrun. */
export function shareOf(g: Game, kind: Project['kind'], at: string, plan: Plan): number { return kind === 'works' ? stageShare(g, plan.works!, at) : kind === 'coach' ? (plan.lanes ? COACH.lanes.share : 0) : kind === 'urban' ? (plan.bus?.mode === 'metro' ? METRO.share : cityShare(g, at)) : kind === 'line' ? govShare(g, g.state.lines[at as LineId]?.study?.find((x) => x.id === plan.route)?.riders ?? 0, lineData(g, at as LineId).stops[0].state, at as LineId, g.state.lines[at as LineId]?.study?.find((x) => x.id === plan.route)?.goods) : kind === 'renew' ? renewShare(g) : 0; }
/** What the works are expected to cost before any offers are in: the agency's part. */
export function estimateOf(g: Game, kind: Project['kind'], at: string, upgrade?: UpgradeId, plan: Plan = {}): number {
  if (kind === 'upgrade') return pieceCost(g, at, upgrade!).cost; if (kind === 'crossing') return CROSSING.cost[plan.guard ?? 'barriers']; if (kind === 'siding') return GOODS.terminal.cost; if (kind === 'works') return Math.round(stageCost(g, plan.works!, at) * (1 - stageShare(g, plan.works!, at))); if (kind === 'renew') return Math.round(renewCost(g, at) * (1 - renewShare(g)));
  if (kind === 'double') return (DOUBLE.fixed + DOUBLE.perKm * g.graph.edges.get(at)!.km) * (g.graph.edges.get(at)!.tracks === 2 ? QUAD.cost : 1); if (kind === 'wire') { const e = g.graph.edges.get(at)!; return WIRE.fixed + WIRE.perKm * e.km * e.tracks; } if (kind === 'feeder') return POWER.upgrade.cost;
  if (kind === 'line') return Math.round(lineCost(g, at as LineId, plan.route!, plan) * (1 - shareOf(g, kind, at, plan))); if (kind === 'coach') return Math.round(coachCost(g, at as LineId, !!plan.lanes) * (1 - shareOf(g, kind, at, plan))); if (kind === 'urban') return Math.round(cityCost(plan.bus!.mode!, plan.bus!.km) * (1 - shareOf(g, kind, at, plan)));
  return P.cost[kind];
}
/** Works large enough to be offered to several builders. */
const tendered = (g: Game, at: string, u: UpgradeId) => isPiece(u) && pieceCost(g, at, u).cost >= BUILD.tenderFrom;
export function propose(g: Game, kind: Project['kind'], at: string[], upgrade?: UpgradeId, plan: Plan = {}): Result {
  const st = g.state;
  if (at.length > 1 && (!g.has('joint') || at.length > P.joint)) return g.no('joint');
  for (const id of at) {
    if (live(g).some((p) => p.at === id && p.kind === kind && p.upgrade === upgrade)) return g.no('already');
    if (kind === 'halt' && g.graph.stations.has(id)) return g.no('already');
    if ((kind === 'upgrade' || kind === 'loop') && !g.graph.stations.get(id)) return g.no('gone');
    if (kind === 'loop' && !g.has('loop')) return g.no('skill');
    if (kind === 'loop' && g.graph.stations.get(id)!.loop) return g.no('hasLoop');
    if (kind === 'upgrade') { if (upgrade === 'platform' && g.platformM(id) >= PLATFORM.max) return g.no('already'); const why = cannot(g, id, upgrade!, plan.slot); if (why) return g.no(why); }
    if (kind === 'double') { const e = g.graph.edges.get(id); if (!e || !e.playable || e.status !== 'open' || e.use === 'none') return g.no('gone'); if (e.system === 'road' || e.tracks === 4) return g.no('already'); if (e.tracks === 2 && !g.has('quad')) return g.no('level', { n: QUAD.minLevel }); if (!st.player.sandbox && levelOf(st.player.xp).level < DOUBLE.minLevel) return g.no('level', { n: DOUBLE.minLevel }); }
    if (kind === 'crossing') { const x = g.crossings.find((c) => c.id === id); if (!x) return g.no('gone'); if (st.guards[id] === 'bridge' || st.guards[id] === plan.guard) return g.no('already'); }
  }
  if (kind === 'works') { if (!plan.works) return g.no('gone'); if (live(g).some((p) => p.kind === 'works')) return g.no('already'); const why = cannotBuild(g, plan.works, at[0]); if (why) return g.no(why); }
  if (kind === 'siding') { if (!g.graph.stations.has(at[0])) return g.no('gone'); if (st.freight.terminals[at[0]]) return g.no('already'); }
  if (kind === 'renew') { if (!RENEW[at[0]]) return g.no('gone'); if (renewed(g, at[0])) return g.no('already'); if (!renewOpen(g)) return g.no('regionFirst', { name: '@region.sabah', level: REGION_LEVEL.sabah }); }
  if (kind === 'line' || kind === 'coach') { const l = at[0] as LineId, d = lineData(g, l); if (!d) return g.no('gone'); if (!lineOpen(g, l)) return notOpen(g, l); if (waitsFor(g, l, kind === 'line' && plan.route !== 'cable')) return g.no('lineFirst', { name: lineName(g, waitsFor(g, l, kind === 'line' && plan.route !== 'cable')!) }); if (live(g).some((p) => p.at === l)) return g.no('already'); if (kind === 'line' && noRail(g, l)) return g.no(noRail(g, l)!); if (kind === 'coach' ? builtAs(g, l).length : builtAs(g, l).some((c) => c.how === 'rail' || c.how === 'cable')) return g.no('already'); if (kind === 'line' && (d.coach !== (plan.route === 'cable') || !plan.route || plan.route === 'bus' || !d.routes[plan.route])) return g.no('gone'); if (kind === 'line' && !st.lines[l]?.study) return g.no('studyFirst'); if (kind === 'line') plan = plan.route === 'cable' ? { route: 'cable' } : { ...plan, wired: true, gauge: gaugeFor(g, l) }; if (plan.lanes && !g.has('transit')) return g.no('skill'); }
  if (kind === 'wire') { const e = g.graph.edges.get(at[0]); if (!e || !e.playable || e.status !== 'open' || e.system !== 'metre' || e.use === 'none') return g.no('gone'); if (e.electrified) return g.no('already'); if (!joinsWire(g, e)) return g.no('wireJoin'); }
  if (kind === 'feeder' && !g.graph.stations.has(at[0])) return g.no('gone');
  if (kind === 'urban' && plan.bus?.mode === 'metro') { if (!metroOpen(g)) return g.no('level', { n: METRO.level }); } else if (kind === 'urban' && !(plan.bus?.mode && plan.bus.mode !== 'bus' && g.has(plan.bus.mode === 'tram' ? 'trams' : 'transit'))) return g.no('skill');
  const region: RegionId = kind === 'halt' ? 'peninsula' : kind === 'renew' ? 'sabah' : kind === 'line' || kind === 'coach' ? regionOfLine(g, at[0] as LineId) : kind === 'wire' ? g.graph.edges.get(at[0])!.region : kind === 'double' ? g.graph.edges.get(at[0])!.region : kind === 'crossing' ? g.graph.edges.get(crossingEdge(g, at[0]))!.region : g.graph.stations.get(at[0])!.region;
  const stop = capitalStop(g, region, estimateOf(g, kind, at[0], upgrade, plan)); if (stop) return g.no(stop);
  const offers = kind === 'upgrade' && tendered(g, at[0], upgrade!), now = kind === 'upgrade' && !offers || kind === 'crossing' && plan.guard === 'barriers';
  const first = now ? estimateOf(g, kind, at[0], upgrade, plan) : offers || ['crossing', 'line', 'coach', 'wire', 'feeder', 'renew', 'siding'].includes(kind) ? 0 : P.cost.study * (at.length > 1 ? 0.7 * at.length : 1);
  if (st.regions[region].cash + fundLeft(g, region, fundOf({ kind, upgrade })) < first) return g.no('noCash');
  let id = '';
  for (const x of at) {
    const far = kind === 'line' && region !== 'peninsula', stages: StageId[] = far ? FAR : kind === 'line' ? LINE : kind === 'renew' ? ['permits', 'tender', 'build', 'inspection'] : kind === 'works' ? (st.factory.site ? ['permits', 'tender', 'build', 'inspection'] : HALT) : kind === 'siding' ? ['permits', 'build'] : kind === 'urban' ? URBAN_STAGES : kind === 'coach' ? (plan.lanes ? ['permits', 'tender', 'build'] : ['permits', 'build']) : kind === 'wire' ? ['permits', 'tender', 'build', 'inspection'] : kind === 'feeder' ? ['permits', 'build'] : kind === 'halt' ? HALT : kind === 'loop' || kind === 'double' ? LOOP : kind === 'crossing' ? (plan.guard === 'bridge' ? ['permits', 'tender', 'build', 'inspection'] : ['build']) : offers ? ['permits', 'tender', 'build'] : upgrade === 'gate' ? ['permits', 'build'] : ['build'];
    const estimate = estimateOf(g, kind, x, upgrade, plan);
    const p: Project = { id: `p${st.nextId++}`, kind, region, started: st.day, at: x, upgrade, stage: stages[0], left: 0, days: 0, stages, blocked: null, ask: null, groups: kind === 'halt' || kind === 'line' && !far || kind === 'urban' || kind === 'works' && !st.factory.site ? groups(g, x).map((q) => (kind === 'works' ? { ...q, size: q.size * (q.id === 'homeowners' ? homesAt(g, x) : 1) } : q)) : [], measures: [], skippedTalks: false, moved: false, joint: at.length > 1, estimate, final: Math.round(estimate * (1 + signed(st.seed, 'tender', 0, x + kind + (upgrade ?? '')) * P.spread) / 1000) * 1000, paid: 0, staged: false, log: [] };
    if (stages.includes('tender')) { p.soil = soilAt(st.seed, x); p.surveyed = false; p.method = plan.method ?? 'night'; } if (plan.guard) p.guard = plan.guard; if (far) p.care = []; for (const k of ['route', 'wired', 'tracks', 'lanes', 'bus', 'gauge', 'works'] as const) if (plan[k]) (p as unknown as Record<string, unknown>)[k] = plan[k]; const part = shareOf(g, kind, x, plan); if (part) p.share = part; if (kind === 'line' || kind === 'urban' || kind === 'renew' || kind === 'works') p.staged = true;
    if (kind === 'upgrade') { const slot = plan.slot ?? bestSlot(g, x, upgrade!); if (slot !== undefined) p.slot = slot; }
    enter(g, p, stages[0]); st.projects.push(p); id = p.id; note(g, p, 'started');
    if (now) { p.final = estimate; pay(g, p, estimate); } else if (first) pay(g, p, first / at.length);
  }
  g.choice(); return { ok: true, id };
}
/** Pays for a project: matching grants first, then cash. */
export const payFor = (g: Game, p: Project, n: number) => pay(g, p, n);
function pay(g: Game, p: Project, n: number) { if (n > 0) n = Math.round(n * less(g, 'build')); p.paid += n; g.pay(p.region, 'projects', p.at, n); const from = drawFund(g, p.region, fundOf(p), n); if (from) g.pay(p.region, 'capitalGrant', p.at, -from); }

const STEPS = BUILD.steps.map((x) => x[0]);
const TALKABLE: StageId[] = ['study', 'talks', 'submission', 'display'];
/** Offers something to the residents. The cost of works is paid when building starts. */
export function offer(g: Game, id: string, m: MeasureId): Result {
  const p = g.state.projects.find((x) => x.id === id); if (!p || !p.groups.length) return g.no('gone');
  if (!TALKABLE.includes(p.stage) && p.ask !== 'court') return g.no('tooLate'); if (p.measures.includes(m)) return g.no('already'); if (m === 'layout' && !g.has('layout')) return g.no('skill');
  const k = MEASURES[m], now = ['townHall', 'layout', 'move'].includes(m);
  if (now) { if (g.state.regions[p.region].cash < k.cost) return g.no('noCash'); pay(g, p, k.cost); }
  p.measures.push(m); p.left += k.days; p.days += k.days;
  if (m === 'townHall') for (const x of p.groups) x.known = true;
  if (m === 'move') { p.moved = true; for (const x of p.groups) { if (x.id === 'reserve') { x.size *= 0.35; x.support = clamp(x.support + 20); } if (x.id === 'landowners') x.support = clamp(x.support - 6); } }
  else for (const x of p.groups) x.support = clamp(x.support + (m === 'townHall' || m === 'layout' ? k.own : x.concern === m ? k.own : k.others));
  note(g, p, 'offer', { what: '@measure.' + m }); g.choice(); return { ok: true };
}
/** What the promised works add to the building cost. */
export const measureCost = (p: Project) => p.measures.reduce((a, m) => a + (['townHall', 'layout', 'move'].includes(m) ? 0 : MEASURES[m].cost), 0);
export function skipTalks(g: Game, id: string): Result {
  const p = g.state.projects.find((x) => x.id === id); if (!p || !p.stages.includes('talks') || !['study', 'talks'].includes(p.stage) || p.skippedTalks) return g.no('tooLate');
  p.skippedTalks = true; for (const x of p.groups) x.support = clamp(x.support + P.noTalks); note(g, p, 'skipped'); if (p.stage === 'talks') enter(g, p, p.stages[p.stages.indexOf('talks') + 1]); g.choice(); return { ok: true };
}
/** Looks at the ground before the builders do. Bad ground then goes into the offers and brings no surprise. */
export function survey(g: Game, id: string): Result {
  const p = g.state.projects.find((x) => x.id === id); if (!p || p.surveyed !== false) return g.no('already'); if (!p.stages.includes('tender') || ['tender', 'build', 'inspection', 'done'].includes(p.stage)) return g.no('tooLate');
  if (g.state.regions[p.region].cash < BUILD.survey.cost) return g.no('noCash'); pay(g, p, BUILD.survey.cost); p.surveyed = true; p.left += BUILD.survey.days; p.days += BUILD.survey.days; note(g, p, SOIL[p.soil!].bad ? 'soilBad' : 'soilGood', { soil: '@soil.' + p.soil }); g.choice(); return { ok: true };
}
/** Works by night with everything open, or closed off and quicker. Settled before the builders start. */
export function setMethod(g: Game, id: string, method: 'night' | 'close'): Result { const p = g.state.projects.find((x) => x.id === id); if (!p || !p.stages.includes('tender') || ['build', 'inspection', 'done'].includes(p.stage)) return g.no('tooLate'); p.method = method; g.choice(); return { ok: true }; }
export function answer(g: Game, id: string, how: 'redesign' | 'press' | 'settle' | 'fight' | 'retry' | 'staged' | 'pile' | 'drain' | `bid:${number}`): Result {
  const st = g.state, p = st.projects.find((x) => x.id === id); if (!p || !p.ask) return g.no('gone');
  if (p.ask === 'objections' && how === 'redesign') { pay(g, p, 120_000); for (const x of p.groups) x.support = clamp(x.support + 14); p.blocked = null; p.ask = null; p.stage = 'display'; p.left = p.days = P.redesignDays; note(g, p, 'redesign'); }
  else if (p.ask === 'objections' && how === 'press') { rel(g, 'state', -6, stateFor(g, p)); trust(g, p.at, -10); note(g, p, 'press'); if (rand(st.seed, 'court', st.day, p.id) < opposition(p)) court(g, p); else enter(g, p, afterDisplay(p)); }
  else if (p.ask === 'court' && how === 'settle') { pay(g, p, 600_000); for (const x of p.groups) x.support = clamp(x.support + 18); note(g, p, 'settle'); enter(g, p, afterDisplay(p)); }
  else if (p.ask === 'court' && how === 'fight') { p.blocked = { key: 'block.court' }; p.ask = null; p.left = p.days = P.courtDays; rel(g, 'state', -4, stateFor(g, p)); trust(g, p.at, -8); note(g, p, 'fight'); }
  else if (p.ask === 'tender' && how.startsWith('bid:')) { const b = p.bids?.[+how.slice(4)]; if (!b) return g.no('gone'); p.firm = b.firm; p.final = b.price; overrun(p); p.ask = null; p.blocked = null; note(g, p, 'award', { firm: firmOf(b.firm)!.name }); if (firmOf(b.firm)!.local) trust(g, nearOf(g, p), BUILD.localTrust); if (!startBuild(g, p)) tell(g, p, 'alert.funds', 'warning'); }
  else if (p.ask === 'ground' && (how === 'pile' || how === 'drain')) { const k = BUILD[how]; pay(g, p, Math.round(p.final * k.cost)); p.left += k.days; p.days += k.days; p.ask = null; p.blocked = null; note(g, p, how); }
  else if (p.ask === 'money' && (how === 'retry' || how === 'staged')) { if (how === 'staged' && !g.has('staged') && !p.staged) return g.no('skill'); p.staged = p.staged || how === 'staged'; if (!startBuild(g, p)) return g.no('noCash'); }
  else return g.no('gone');
  g.choice(); return { ok: true };
}
const afterDisplay = (p: Project) => p.stages[p.stages.indexOf('display') + 1];
const court = (g: Game, p: Project) => { p.ask = 'court'; p.blocked = { key: 'block.courtAsk' }; tell(g, p, 'alert.court', 'warning'); };
const stateFor = (g: Game, p: Project) => (p.kind === 'line' || p.kind === 'coach' ? lineData(g, p.at as LineId).stops[0].state : g.graph.stations.get(p.at)?.state ?? 'Johor');
export const relOf = (g: Game, name: string, by: number) => (name === 'federal' ? rel(g, 'federal', by) : rel(g, 'state', by, name));
export function rel(g: Game, who: 'federal' | 'state', by: number, state = 'Johor') { const r = g.state.relations; if (who === 'federal') r.federal = Math.max(0, Math.min(100, r.federal + by)); else r.state[state] = Math.max(0, Math.min(100, (r.state[state] ?? 50) + by)); }
export function trust(g: Game, at: string, by: number) { if (by > 0) by *= 1 + gain(g, 'trust'); g.state.trust[at] = Math.max(0, Math.min(100, (g.state.trust[at] ?? 50) + by)); g.bump(); }

/** Station whose neighbours notice the works. */
const nearOf = (g: Game, p: Project) => (p.kind === 'renew' ? undefined : p.kind === 'line' || p.kind === 'coach' ? lineData(g, p.at as LineId).start : p.kind === 'double' || p.kind === 'wire' ? g.nearStation(g.graph.edges.get(p.at)!) : p.kind === 'crossing' ? g.nearStation(g.graph.edges.get(crossingEdge(g, p.at))!) : p.at) ?? p.at;
const siteEdge = (p: Project) => ((p.kind === 'double' || p.kind === 'wire') && p.method !== 'close' ? p.at : null);
export const buildCost = (p: Project) => Math.round(p.final * buildFactor(p).cost) + measureCost(p);
/** Sections where trains slow down during the works. A renewal is long, so each section only loses a little. */
const worksOn = (g: Game, p: Project) => (p.kind === 'renew' ? renewEdges(g, p.at) : [siteEdge(p)].filter((x) => x !== null)), slowBy = (p: Project) => (p.kind === 'renew' ? (p.method === 'close' ? 4 : 1.5) : DOUBLE.slowMin);
function startBuild(g: Game, p: Project): boolean {
  const cost = buildCost(p), cash = g.state.regions[p.region].cash + fundLeft(g, p.region, fundOf(p));
  if (cash < (p.staged ? cost * 0.15 : cost)) { p.ask = 'money'; p.blocked = { key: 'block.money', args: { need: Math.round(cost) } }; return false; }
  enter(g, p, 'build'); const b = p.bids?.find((x) => x.firm === p.firm); if (b) p.left = p.days = Math.round(b.days * buildFactor(p).days); p.step = 'ground';
  if (!p.staged) pay(g, p, cost); for (const e of worksOn(g, p)) g.state.slow[e] = (g.state.slow[e] ?? 0) + slowBy(p); if (p.kind !== 'halt') g.bump(); note(g, p, 'building'); return true;
}
/** One day for every project. */
export function projectsDay(g: Game) {
  const st = g.state, day = st.day;
  for (const p of live(g)) {
    if (p.claims) claimsDay(g, p); if (p.ask) continue;
    const wet = p.stage === 'build' && DELAY.monsoon[p.region][calendarMonth(day)] > 0.015;
    const step1 = (wet ? P.monsoonSlow : 1) * (p.stage === 'build' ? econ(g).pace * (p.staged ? crewPace(g) : 1) : 1);
    if (p.stage === 'build' && p.staged) pay(g, p, (buildCost(p) / p.days) * step1);
    p.left -= step1;
    if (p.stage === 'build' && p.firm) {
      const step = stepOf(1 - Math.max(0, p.left) / p.days);
      if (STEPS.indexOf(step) > STEPS.indexOf(p.step ?? 'ground')) { p.step = step; const x = onStep(g, p, step); if (x.ask) { p.ask = x.ask; p.blocked = { key: 'block.ground', args: { soil: '@soil.' + p.soil } }; p.surveyed = true; tell(g, p, 'alert.ground', 'warning'); continue; } if (x.late) { p.left += x.late; p.days += x.late; note(g, p, 'late', { n: x.late }); tell(g, p, 'alert.late'); } }
    }
    if (p.left > 0.01) continue;
    const next = p.stages[p.stages.indexOf(p.stage) + 1];
    if (p.stage === 'study') { note(g, p, 'studied'); if (p.skippedTalks) enter(g, p, p.stages[p.stages.indexOf('talks') + 1] ?? next); else { enter(g, p, next); if (next === 'talks') tell(g, p, 'alert.talks', 'warning'); } }
    else if (p.stage === 'talks') { for (const x of p.groups) { x.known = true; x.support = clamp(x.support + 6); } note(g, p, 'talked'); enter(g, p, next); if (p.measures.length === 0) tell(g, p, 'alert.concerns', 'warning'); }
    else if (p.stage === 'submission') { note(g, p, 'submitted'); enter(g, p, next); if (next === 'display') { p.groups.forEach((x) => { if (x.id === 'commuters') x.support = clamp(x.support + (st.quests.flags.rohani ?? 0)); }); if (g.has('neighbour') && objectionRisk(g, p) > 0.3) tell(g, p, 'alert.neighbour', 'warning'); } }
    else if (p.stage === 'display') {
      if (p.blocked) { enter(g, p, afterDisplay(p)); note(g, p, 'courtWon'); continue; }                   // the court case has run its time
      const risk = objectionRisk(g, p), u = rand(st.seed, 'objections', day, p.id);
      if (u < risk * 0.3) court(g, p);
      else if (u < risk) { p.ask = 'objections'; p.blocked = { key: 'block.objections' }; tell(g, p, 'alert.objections', 'warning'); }
      else { note(g, p, 'displayed'); enter(g, p, afterDisplay(p)); }
    }
    else if (p.stage === 'route') { p.claims = drawClaims(g, p); note(g, p, p.care!.length ? 'routeWell' : 'route'); enter(g, p, next); p.ask = 'deal'; p.blocked = { key: 'block.deal' }; tell(g, p, 'alert.deal', 'warning'); }
    else if (p.stage === 'deal') { if (!p.deal) { p.ask = 'deal'; p.blocked = { key: 'block.deal' }; } else enter(g, p, next); }
    else if (p.stage === 'land' && p.claims) { if (claimsDone(g, p)) { note(g, p, 'land'); enter(g, p, next); } else if (p.ask) tell(g, p, 'alert.claims', 'warning'); }
    else if (p.stage === 'environment') { note(g, p, 'environment'); enter(g, p, next); }
    else if (p.stage === 'land') { note(g, p, 'land'); enter(g, p, next); }
    else if (p.stage === 'permits') { if (next === 'tender') enter(g, p, 'tender'); else if (p.kind === 'upgrade') enter(g, p, 'build'); else if (!startBuild(g, p)) tell(g, p, 'alert.funds', 'warning'); }
    else if (p.stage === 'tender') { const days = daysFor(g, p, 'build'); p.bids = drawBids(g, p, days); p.ask = 'tender'; p.blocked = { key: 'block.tender' }; tell(g, p, 'alert.tender', 'warning'); }
    else if (p.stage === 'build') { if (p.stages.at(-1) === 'build') finish(g, p); else { enter(g, p, 'inspection'); pay(g, p, P.cost.inspection); } }
    else if (p.stage === 'inspection') { if (rand(st.seed, 'inspection', day, p.id) < 0.1 && !p.log.some((x) => x.msg.key === 'plog.reinspect')) { p.left = p.days = 14; note(g, p, 'reinspect'); tell(g, p, 'alert.reinspect'); } else finish(g, p); }
  }
}
function finish(g: Game, p: Project) {
  const st = g.state; if (p.kind === 'renew') { finishRenewal(g, p); return; } p.stage = 'done'; p.left = 0; p.blocked = null; note(g, p, 'opened'); const quality = firmOf(p.firm)?.quality ?? 96;
  if (p.kind === 'upgrade') { const f = (st.fit[p.at] ??= {}); if (p.upgrade === 'platform') f.platformM = g.platformM(p.at) + PLATFORM.step; else { f[p.upgrade!] = true; if (p.upgrade === 'helpPoint' || p.upgrade === 'passage') trust(g, p.at, p.upgrade === 'passage' ? 4 : 2); if (p.slot !== undefined) (f.at ??= {})[p.upgrade!] = p.slot; } if (p.firm) { const c = st.stationCondition[p.at]; if (c) c.now = Math.max(c.now, quality - 6); } g.bump(); }
  else if (p.kind === 'works') { openStage(g, p.works!, p.at, p.paid); relCouncil(g, g.graph.stations.get(p.at)?.district, 6); g.bump(); }
  else if (p.kind === 'siding') { st.freight.terminals[p.at] = true; }
  else if (p.kind === 'loop') { st.changes.push({ day: st.day, kind: 'station', id: p.at, set: { loop: true } }); g.remap(); }
  else if (p.kind === 'line' || p.kind === 'coach') {
    const id = p.at as LineId, how = p.kind === 'line' ? (p.route === 'cable' ? 'cable' : 'rail') : p.lanes ? 'lanes' : 'coach', before = new Set(g.graph.edges.keys()), had = new Set(g.graph.stations.keys()), root = lineData(g, id).join; const parent = root.kind === 'edge' && p.kind === 'line' ? g.edgeAt(root.at, root.km!) : '';
    st.changes.push(...changesFor(g, id, p.route ?? 'bus', how, { wired: !!p.wired, tracks: p.tracks, gauge: p.gauge })); g.remap(); const fresh = () => ({ now: quality, known: quality, seen: st.day });
    for (const [e, x] of g.graph.edges) if (!before.has(e) && x.system !== 'road' && x.system !== 'cable') { st.edgeCondition[e] = e.startsWith('L-') ? { track: fresh(), signals: fresh(), wire: x.electrified ? fresh() : null, bridges: fresh() } : structuredClone(st.edgeCondition[parent]); st.planned[e] = st.edgeCondition[e].track.now; }
    for (const e of Object.keys(st.edgeCondition)) if (!g.graph.edges.has(e)) delete st.edgeCondition[e];
    for (const s of g.graph.stations.keys()) if (!had.has(s)) { st.stationCondition[s] = fresh(); st.trust[s] = 55; relCouncil(g, g.graph.stations.get(s)!.district, 5); } (st.lines[id] ??= {}).since = st.day; delete st.lines[id]!.reserved; rel(g, 'federal', 2);
    if (p.deal) { st.deals[id] = p.deal; for (const s of lineData(g, id).stops) if (st.trust[s.id] !== undefined) st.trust[s.id] = Math.max(5, Math.min(95, 55 + p.claims!.reduce((a, c) => a + (c.status === 'agreed' ? 5 : c.status === 'forced' ? -16 : 0), 0) + p.deal.local * 4)); }
    if (p.care?.includes('raise')) for (const e of g.graph.edges.keys()) if (e.startsWith(`L-${id}-`)) st.protect[e] = { drains: st.day + 9999 };
    if (p.region !== 'peninsula' && !st.depots.some((d) => d.region === p.region && g.graph.route(g.graph.stations.get(d.station)!.node, g.graph.stations.get(lineData(g, id).start)!.node, how === 'rail' ? false : 'road')) && how !== 'cable') st.depots.push({ id: `d${st.depots.length + 1}`, region: p.region, station: lineData(g, id).start, src: 'invented' });
    const crew = st.regions[p.region]; if (how === 'rail' && !crew.crews) { crew.crews = SARAWAK_CREW.crews; crew.parts = SARAWAK_CREW.parts; }
  }
  else if (p.kind === 'wire') { const e = siteEdge(p); if (e) { st.slow[e] = (st.slow[e] ?? 0) - DOUBLE.slowMin; if (st.slow[e] <= 0.01) delete st.slow[e]; } st.changes.push({ day: st.day, kind: 'edge', id: p.at, set: { electrified: true } }); st.edgeCondition[p.at].wire = { now: quality, known: quality, seen: st.day }; g.remap(); }
  else if (p.kind === 'feeder') { st.feeders[p.at] = (st.feeders[p.at] ?? 0) + POWER.upgrade.mw; g.bump(); }
  else if (p.kind === 'urban') { st.buses.push({ ...p.bus!, id: `b${st.nextId++}`, since: st.day, timedTo: g.trainsAt(p.at).mark }); g.crewUp(0); relCouncil(g, g.graph.stations.get(p.at)?.district, 8); g.bump(); }
  else if (p.kind === 'double') {
    const e = siteEdge(p); if (e) { st.slow[e] = (st.slow[e] ?? 0) - DOUBLE.slowMin; if (st.slow[e] <= 0.01) delete st.slow[e]; }
    st.changes.push({ day: st.day, kind: 'edge', id: p.at, set: { tracks: g.graph.edges.get(p.at)!.tracks === 2 ? 4 : 2 } }); const c = st.edgeCondition[p.at]; for (const x of [c.track, c.signals]) { x.now = Math.max(x.now, (x.now + quality) / 2); x.known = Math.round(x.now); x.seen = st.day; } st.planned[p.at] = c.track.now; g.remap();
  } else if (p.kind === 'crossing') { st.guards[p.at] = p.guard!; trust(g, nearOf(g, p), 3); }
  else {
    const s = siteOn(g, p.at)!, site = SITES.find((x) => x.id === p.at)!, before = new Set(g.graph.edges.keys());
    const station: Station = { id: p.at, name: site.name, region: 'peninsula', node: 'n-' + p.at, lon: s.lon, lat: s.lat, kind: 'halt', status: 'open', loop: false, state: 'Johor', district: 'Johor Bahru', ...s.pop, playable: true, src: { name: site.src, kind: 'invented', status: 'invented', position: 'estimated', loop: 'invented', population: 'estimated' } };
    const parent = g.edgeAt(s.edge, s.km); st.changes.push({ day: st.day, kind: 'addStation', station, onEdge: s.edge, atKm: s.km }); g.remap();
    for (const id of g.graph.edges.keys()) if (!before.has(id)) { st.edgeCondition[id] = structuredClone(st.edgeCondition[parent]); st.planned[id] = st.planned[parent]; if (st.slow[parent]) st.slow[id] = 0; }
    st.stationCondition[p.at] = { now: quality, known: quality, seen: st.day };
    st.trust[p.at] = Math.round(50 + (p.groups.reduce((a, x) => a + x.support * x.size, 0) / p.groups.reduce((a, x) => a + x.size, 0)) / 2);
    const kept = p.measures.filter((m) => !['townHall', 'layout', 'move'].includes(m)).length; st.quests.flags.promises = (st.quests.flags.promises ?? 0) + kept; g.xp('promise', Math.min(3, kept)); rel(g, 'state', 4);
  }
  g.xp(p.kind === 'upgrade' || p.guard === 'barriers' ? 'upgrade' : 'project'); tell(g, p, p.kind === 'halt' ? 'alert.haltOpen' : 'alert.projectDone', p.kind === 'halt' ? 'warning' : 'info');
}

function finishRenewal(g: Game, p: Project) {
  const st = g.state, quality = firmOf(p.firm)?.quality ?? 96, k = RENEW[p.at], by = slowBy(p);
  for (const e of renewEdges(g, p.at)) {
    st.slow[e] = (st.slow[e] ?? 0) - by; if (st.slow[e] <= 0.01) delete st.slow[e]; st.changes.push({ day: st.day, kind: 'edge', id: e, set: { maxKmh: Math.max(k.kmh, g.graph.edges.get(e)!.maxKmh ?? 0) } });
    const c = st.edgeCondition[e]; for (const x of [c.track, c.signals, c.bridges]) if (x) { x.now = Math.max(x.now, quality); x.known = Math.round(x.now); x.seen = st.day; } st.planned[e] = c.track.now; st.protect[e] = { ...st.protect[e], drains: st.day + 3650, clearing: st.day + 1825 };
  }
  p.stage = 'done'; p.left = 0; p.blocked = null; note(g, p, 'opened'); g.remap(); relOf(g, 'Sabah', 4); g.xp('project'); tell(g, p, 'alert.projectDone');
}

const found = new Map<string, { edge: string; km: number; lon: number; lat: number; pop: Pick<Station, 'pop1' | 'pop3' | 'pop8'> } | null>();
/** Overhead wire can only grow from wire that is already there. */
export const joinsWire = (g: Game, e: { a: string; b: string }) => [e.a, e.b].some((n) => g.graph.adj.get(n)!.some((x) => x.edge.electrified && x.edge.playable));
/** Where a site falls on the original track, and who lives there. */
export function siteOn(g: Game, id: string) {
  const hit = found.get(id); if (hit !== undefined && g.net === lastNet) return hit; if (g.net !== lastNet) { found.clear(); lastNet = g.net; }
  const s = SITES.find((x) => x.id === id)!; let best: { edge: string; km: number; d: number } | null = null;
  for (const e of g.net.edges) if (e.playable && e.status === 'open' && e.use !== 'none' && e.region === 'peninsula' && e.km > 0.5 && Math.abs(e.coords[0][0] - s.lon) < 0.4 && Math.abs(e.coords[0][1] - s.lat) < 0.4) { const n = nearestOn(e.coords, s.lon, s.lat); if (n.km < 1.6 && n.share > 0.01 && n.share < 0.99 && (!best || n.km < best.d)) best = { edge: e.id, km: n.share * e.km, d: n.km }; }
  let out = null;
  if (best) {
    const e = g.net.edges.find((x) => x.id === best!.edge)!, { p } = pointOn(e.coords, best.km / e.km), pop = { pop1: 0, pop3: 0, pop8: 0 };
    for (const [lon, lat, n] of g.cells) { if (Math.abs(lat - p[1]) > 0.08) continue; const d = haversineKm(lon, lat, p[0], p[1]); if (d < 8) pop.pop8 += n; if (d < 3) pop.pop3 += n; if (d < 1) pop.pop1 += n; }
    for (const k of ['pop1', 'pop3', 'pop8'] as const) pop[k] = Math.round(pop[k] / 10) * 10;
    out = { edge: best.edge, km: best.km, lon: p[0], lat: p[1], pop };
  }
  found.set(id, out); return out;
}
let lastNet: unknown = null;
