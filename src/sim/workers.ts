/** The people who build: what builders may do to their workers, a crew of the agency's own, and apprentices. Unfair recruitment looks cheap and is not. */
import { CREWS as C, PEOPLE, RULES, type Rule } from '../config/m11';
import type { Game, Result } from './game';
import { levelOf } from './progress';
import { live, rel, trust } from './projects';
import { rand } from './rng';
import type { Project, WorkersState } from './types';

export const newWorkers = (): WorkersState => ({ rule: 'promise', recruit: 'fair', homes: 'good', crew: 0, owed: 0, local: 0, coming: [], frozen: 0, goals: {}, met: [], found: 0 });
export const crewOpen = (g: Game) => g.state.player.sandbox || levelOf(g.state.player.xp).level >= C.from;
/** Strength of the agency's own crew, 0 to 1. People who are in debt or badly housed get less done. */
export function crewPower(g: Game): number { const w = g.state.workers; return Math.min(1, (w.local + (w.crew - w.owed) * C.fair.work + w.owed * C.cheap.work) / C.most); }
export const crewPace = (g: Game) => 1 + C.pace * crewPower(g);
/** What the choices about workers do to the price of building. */
export const labourCost = (g: Game) => (1 + RULES[g.state.workers.rule].cost) * (1 - C.save * crewPower(g));
export const crewPerMonth = (g: Game) => { const w = g.state.workers; return (w.crew + w.local) * C.wage + w.crew * C.homes[w.homes] + w.coming.filter((x) => x.kind === 'learn').reduce((a, x) => a + x.n, 0) * C.apprentices.wage; };
export const quotaDays = (g: Game) => Math.round(C.quota.days - Math.max(0, g.state.relations.federal - 50) / 50 * C.quota.federal * 4);
export function setRule(g: Game, rule: Rule): Result { if (!RULES[rule]) return g.no('gone'); g.state.workers.rule = rule; g.choice(); return { ok: true }; }
export function setHomes(g: Game, homes: 'basic' | 'good'): Result { g.state.workers.homes = homes; g.choice(); return { ok: true }; }
/** Asks for a quota and recruits: with every fee paid by the agency, or through a cheap agent who charges the workers. */
export function recruit(g: Game, how: 'fair' | 'cheap'): Result {
  const w = g.state.workers, rs = g.state.regions.peninsula; if (!crewOpen(g)) return g.no('level', { n: C.from }); if (w.frozen > g.state.day) return g.no('quotaFrozen', { n: w.frozen - g.state.day }); if (w.crew + w.local + w.coming.reduce((a, x) => a + x.n, 0) + C.batch > C.most) return g.no('crewFull', { n: C.most });
  const n = C.batch * C[how].fee; if (rs.cash < n) return g.no('noCash'); g.pay('peninsula', 'projects', 'crew', n); w.recruit = how; w.coming.push({ day: g.state.day + quotaDays(g), n: C.batch, kind: how }); g.choice(); return { ok: true };
}
/** Local apprentices. After a year each of them can work with the crew or keep trains running. */
export function takeApprentices(g: Game): Result {
  const w = g.state.workers, a = C.apprentices; if (!crewOpen(g)) return g.no('level', { n: C.from }); if (w.coming.filter((x) => x.kind === 'learn').reduce((s, x) => s + x.n, 0) + a.batch > a.most) return g.no('crewFull', { n: a.most }); w.coming.push({ day: g.state.day + a.days, n: a.batch, kind: 'learn' }); g.choice(); return { ok: true };
}
/** Sends some of the crew home at the end of their contracts, with their pay. */
export function release(g: Game): Result { const w = g.state.workers, n = Math.min(C.batch, w.crew); if (!n) return g.no('gone'); w.crew -= n; w.owed = Math.min(w.owed, w.crew); g.choice(); return { ok: true }; }
const halt = (p: Project, days: number) => { p.left += days; p.days += days; };
export function workersDay(g: Game) {
  const st = g.state, w = st.workers;
  for (const x of w.coming.filter((y) => y.day <= st.day)) {
    if (x.kind === 'learn') { const half = Math.ceil(x.n / 2); w.local += x.n - half; st.fleet.crew.peninsula.techs += half; g.alert('info', 'peninsula', { key: 'alert.learned', args: { n: x.n } }, { kind: 'project', id: 'workers' }); }
    else { w.crew += x.n; if (x.kind === 'cheap') w.owed += x.n; g.alert('info', 'peninsula', { key: 'alert.crewHere', args: { n: x.n } }, { kind: 'project', id: 'workers' }); }
  }
  w.coming = w.coming.filter((x) => x.day > st.day);
}
export function workersMonth(g: Game) {
  const st = g.state, w = st.workers, sites = live(g).filter((p) => p.stage === 'build' && p.staged && !p.ask);
  // Builders who cheat their workers are found out sooner or later, and soonest where nobody asked them not to.
  for (const p of sites) if (rand(st.seed, 'cheat', st.day, p.id) < RULES[w.rule].found) { const n = Math.round(p.final * RULES[w.rule].pay); g.pay(p.region, 'projects', p.at, n); halt(p, C.site.stop); rel(g, 'federal', -C.site.federal); for (const s of g.busiest(p.region, 3)) trust(g, s, -C.site.trust); w.found++; g.alert('warning', p.region, { key: 'alert.siteCheat', args: { n: `RM${(n / 1e6).toFixed(1)}m`, days: C.site.stop } }, { kind: 'project', id: 'workers' }); }
  if (w.owed && rand(st.seed, 'agent', st.day) < C.cheap.found) {
    const n = w.owed * (C.back + C.fine); g.pay('peninsula', 'projects', 'crew', n); for (const p of sites) halt(p, C.stop); w.owed = 0; w.recruit = 'fair'; w.frozen = st.day + C.frozen; w.goals = {}; w.found++; rel(g, 'federal', -C.federal); for (const s of g.busiest('peninsula', 6)) trust(g, s, -C.trust); g.alert('warning', 'peninsula', { key: 'alert.agentFound', args: { n: `RM${(n / 1e6).toFixed(2)}m`, days: C.stop } }, { kind: 'project', id: 'workers' });
  }
  const poor = w.homes === 'basic' ? C.badHomes : 0, out = (n: number, q: number, key: string) => Math.min(n, Math.floor(n * (q + poor) + rand(st.seed, 'leave', st.day, key))); const a = out(w.owed, C.cheap.quit, 'a'), b = out(w.crew - w.owed, C.fair.quit, 'b'); w.owed -= a; w.crew -= a + b;
  // Each batch brings someone whose story the player can follow. Good months add up; bad ones do not.
  const here = PEOPLE.slice(0, Math.min(PEOPLE.length, Math.ceil((w.crew + w.local) / C.batch))); for (const id of here) if (!w.met.includes(id) && w.homes === 'good' && !w.owed) { w.goals[id] = (w.goals[id] ?? 0) + 1; if (w.goals[id] >= C.goal) { w.met.push(id); for (const s of g.busiest('peninsula', 3)) trust(g, s, 1); g.alert('info', 'peninsula', { key: 'alert.goalMet', args: { name: '@pp.' + id, what: '@pp.done.' + id } }, { kind: 'project', id: 'workers' }); } }
}
