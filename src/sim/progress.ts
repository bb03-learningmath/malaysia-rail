/** Levels, skills and Act 1. XP comes from results only: never from clicking, waiting or building for its own sake. */
import { ACT1, REGION_LEVEL, XP } from '../config/works';
import { ACT1_STEPS, type Act1Step } from '../data/act1';
import { SITES } from '../data/sites';
import { LOOK_AHEAD, SKILLS } from '../data/skills';
import type { Game, Result } from './game';
import type { MonthReport, RegionId, ServiceSpec } from './types';

/** XP needed to pass from level L to the next. */
export const xpForLevel = (l: number) => { const m = XP.minutes, x = (Math.min(l, XP.levels) / XP.levels) * (m.length - 1), i = Math.min(m.length - 2, Math.floor(x)); return Math.round(XP.perMinute * (m[i] + (m[i + 1] - m[i]) * (x - i))); };
/** Whether large projects can start in a region. */
export const regionOpen = (g: Game, r: RegionId) => g.state.player.sandbox || levelOf(g.state.player.xp).level >= REGION_LEVEL[r];
export function levelOf(xp: number): { level: number; into: number; need: number } {
  let level = 1; while (xp >= xpForLevel(level)) { xp -= xpForLevel(level); level++; if (level > 5000) break; }
  return { level, into: xp, need: xpForLevel(level) };
}
export const hoursTo = (level: number) => { let m = 0; for (let l = 1; l <= level; l++) m += xpForLevel(l) / XP.perMinute; return m / 60; };

export { masteryLeft } from './mastery';
export const majors = SKILLS.filter((s) => s.branch === 'major');
export const pointsLeft = (g: Game) => { const l = levelOf(g.state.player.xp).level; return SKILLS.filter((s) => s.branch !== 'major' && s.level <= l).length - g.state.player.skills.length; };
export const onOffer = (g: Game) => { const l = levelOf(g.state.player.xp).level; return SKILLS.filter((s) => s.branch !== 'major' && s.level <= l + LOOK_AHEAD && !g.has(s.id)); };
export function learn(g: Game, id: string): Result {
  if (g.has(id)) return g.no('already'); if (!onOffer(g).some((s) => s.id === id)) return g.no('notYet'); if (pointsLeft(g) < 1) return g.no('noPoint');
  g.state.player.skills.push(id); g.bump(); if (id === 'apprentices') g.state.tools.crewsDue = g.state.day + 548; if (id === 'refinance') g.state.tools.cheapLoan = ['peninsula', 'sabah', 'sarawak']; return { ok: true };
}

/** Monthly awards, given when a region's accounts close. Exported so the pace of levelling can be tested. */
export function monthlyXp(ridersPerDay: number, onTime: number, safe: boolean): number {
  return XP.riders * Math.min(XP.ridersMax, Math.sqrt(ridersPerDay / XP.ridersAt)) + XP.punctual * Math.min(1, Math.max(0, (onTime - XP.punctualFrom) / (XP.punctualFull - XP.punctualFrom))) + (safe ? XP.safe : 0);
}
export function awardMonth(g: Game, reports: Partial<Record<RegionId, MonthReport>>) {
  const st = g.state, all = Object.values(reports); let riders = 0, on = 0;
  for (const r of all) { riders += r.ridersPerDay; on += r.ridersPerDay * r.onTime; }
  // Nothing for idling: the monthly awards stop when no decision has been made for a while.
  if (st.day - st.player.lastChoice <= XP.idleDays && riders > 0) {
    const neglect = st.past.some((p) => p.day > st.day - 31 && ['avoid.condition', 'avoid.inspect', 'avoid.train'].includes(p.avoid.key));
    g.addXp(monthlyXp(riders, on / riders, !neglect));
  }
  // Growth counts once: only a new best month of a service earns more.
  for (const r of all) for (const [id, b] of Object.entries(r.byService)) {
    const best = st.player.best[id] ?? (id === 'sh2' || g.service(id)?.category === 'own' ? XP.growthFrom : 0), now = b.riders;
    if (!best) { if (now > XP.growthFrom) st.player.best[id] = now; continue; }                               // services taken over are measured from their first month
    if (now > best * 1.05) { g.addXp(XP.growth * Math.log2(now / best) * Math.min(1, now / 100)); st.player.best[id] = now; }
  }
}

// ---- Act 1 ----

/** The three planned halts are on the Pasir Gudang line itself. The invented sites are on the main line, where other trains already run. */
const LINE = new Set(SITES.filter((s) => s.branch).map((s) => s.id));
export function lineStations(g: Game): Set<string> { const out = new Set(LINE); for (const s of g.net.stations) if (['Pasir Gudang', 'Tanjung Pelepas'].includes(s.name) && s.playable) out.add(s.id); return out; }
/** Services that count for Act 1: any passenger train calling at Pasir Gudang, a new halt or Tanjung Pelepas. */
export function lineServices(g: Game): ServiceSpec[] { const l = lineStations(g); return g.state.services.filter((s) => s.region === 'peninsula' && s.fare && s.stops.some((x) => l.has(x))); }
/** Share of those riders whose trip starts or ends on the branch. A train that also runs into the city does not count its city riders. */
export function branchShare(g: Game): number {
  const on = lineServices(g).filter((s) => s.status === 'running'), l = lineStations(g); if (!on.length) return 0;
  const d = g.forecast('peninsula').demand, all = on.reduce((a, s) => a + (d.services[s.id]?.riders ?? 0), 0), ends = [...l].reduce((a, id) => a + (d.boardings[id] ?? 0), 0);
  return all > 0 ? Math.min(1, (2 * ends) / all) : 0;
}
export const lineRiders = (g: Game) => branchShare(g) * lineServices(g).reduce((a, s) => a + (s.status === 'running' ? g.state.regions.peninsula.riders[s.id] ?? 0 : 0), 0);
export const lineBuses = (g: Game) => { const on = new Set([...lineServices(g).filter((s) => s.status === 'running').flatMap((s) => s.stops)]); return g.state.buses.filter((b) => b.status === 'running' && on.has(b.station)); };
export function stepDone(g: Game, id: Act1Step): boolean {
  const st = g.state, on = lineServices(g).filter((s) => s.status === 'running');
  if (id === 'restart') return on.length > 0;
  if (id === 'trips') return (st.quests.flags.busyDays ?? 0) >= 30;
  if (id === 'bus') return lineBuses(g).some((b) => g.inStep(b));
  if (id === 'halt') return on.some((s) => s.stops.some((x) => x.startsWith('h-')));
  if (id === 'half') return lineRiders(g) >= st.act.target / 2;
  return st.act.streak >= ACT1.months;
}
export function actDay(g: Game) {
  const st = g.state, f = st.quests.flags, trips = Math.max(0, ...lineServices(g).filter((s) => s.status === 'running').map((s) => s.tripsPerDay));
  f.busyDays = trips >= 6 ? (f.busyDays ?? 0) + 1 : 0; f.fullDays = trips >= 8 ? (f.fullDays ?? 0) + 1 : 0;
  for (const s of ACT1_STEPS) if (!st.act.done.includes(s.id) && stepDone(g, s.id)) {
    st.act.done.push(s.id); g.addXp(s.xp);
    if (s.id === 'target') { st.act.won = st.day; g.alert('critical', 'peninsula', { key: 'alert.actWon' }, { kind: 'quest', id: 'act' }); }
    else g.alert('info', 'peninsula', { key: 'alert.step', args: { step: '@act.' + s.id } }, { kind: 'quest', id: 'act' });
  }
}
/** Called as the month closes, before the books are cleared. */
export function actMonth(g: Game, rep: MonthReport) {
  const st = g.state; if (st.act.won !== null) return;
  const riders = branchShare(g) * lineServices(g).reduce((a, s) => a + (rep.byService[s.id]?.riders ?? 0), 0);
  st.act.streak = riders >= st.act.target && lineBuses(g).length > 0 && rep.cashEnd >= 0 && !rep.totals.rescue ? st.act.streak + 1 : 0;
}
