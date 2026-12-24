/** Governments: what they care about, elections that change it, and briefings. Leaders and their aims are invented; neither side is ever the villain. */
import { DEAL, GOV, LEADERS, SERVES } from '../config/m4b';
import { BORDER } from '../config/m9';
import type { Game, Result } from './game';
import { live, relOf } from './projects';
import { big } from './mastery';
import { rand } from './rng';
import type { Deal, Gov, LineId, Project, RegionId, Want } from './types';

function draw(seed: number, name: string, n: number): Pick<Gov, 'leader' | 'wants'> {
  const a = Math.floor(rand(seed, 'want', n, name) * GOV.wants.length), b = (a + 1 + Math.floor(rand(seed, 'want2', n, name) * (GOV.wants.length - 1))) % GOV.wants.length;
  return { leader: Math.floor(rand(seed, 'leader', n, name) * LEADERS.length), wants: [GOV.wants[a], GOV.wants[b]] };
}
/** One person leads one government. */
const free = (i: number, taken: number[]) => { while (taken.includes(i) && taken.length < LEADERS.length) i = (i + 1) % LEADERS.length; return i; };
function apart(all: Record<string, Gov>) { const seen: number[] = []; for (const v of Object.values(all)) { v.leader = free(v.leader, seen); seen.push(v.leader); } return all; }
export function newGovs(seed: number, day = 0): Record<string, Gov> { return apart(Object.fromEntries(GOV.names.map((name) => [name, { ...draw(seed, name, 0), next: day + 240 + Math.floor(rand(seed, 'term', 0, name) * (GOV.years * 365 - 240)), met: -999, since: day - 200 }]))); }
export const regionOfGov = (name: string): RegionId => (name === 'Sabah' ? 'sabah' : name === 'Sarawak' ? 'sarawak' : 'peninsula');
/** How well a line serves what a government wants: 0, 1 or 2 aims met. */
export const fits = (g: Game, name: string, line: LineId) => (g.state.gov[name]?.wants ?? []).filter((w: Want) => SERVES[line].includes(w)).length;
export const standing = (g: Game, name: string) => (name === 'federal' ? g.state.relations.federal : g.state.relations.state[name] ?? 50);

export const briefGap = (g: Game) => GOV.brief.gap - big(g, 'access');
export function brief(g: Game, name: string): Result {
  const st = g.state, v = st.gov[name], r = regionOfGov(name); if (!v) return g.no('gone'); if (st.day - v.met < briefGap(g)) return g.no('briefed', { n: briefGap(g) - (st.day - v.met) });
  if (st.regions[r].cash < GOV.brief.cost) return g.no('noCash'); g.pay(r, 'changes', name, GOV.brief.cost); v.met = st.day; relOf(g, name, GOV.brief.gain + (st.day - v.since < 180 ? GOV.brief.fresh : 0)); g.choice(); return { ok: true };
}

// ---- the agreement ----
export interface Score { who: 'federal' | 'state'; /** A second state, for a line that crosses a border. */ name?: string; n: number; parts: { key: string; n: number }[] }
/** How each side sees the terms. Both have to reach `DEAL.want`. */
export function scoreDeal(g: Game, line: LineId, state: string, d: Deal): Score[] {
  const f: Score['parts'] = [{ key: 'relation', n: (standing(g, 'federal') - 50) * DEAL.relation }, { key: 'fit', n: fits(g, 'federal', line) * 6 }, { key: 'pays', n: -(d.fed - DEAL.fed.fair) * DEAL.fed.slope }, { key: 'owner', n: DEAL.fed.owner[d.owner] }, { key: 'over', n: d.over === 'shared' ? DEAL.fed.shared : 0 }];
  const view = (state: string): Score['parts'] => [{ key: 'relation', n: (standing(g, state) - 50) * DEAL.relation }, { key: 'fit', n: fits(g, state, line) * 6 }, { key: 'pays', n: -(d.state - DEAL.state.fair) * DEAL.state.slope }, { key: 'owner', n: DEAL.state.owner[d.owner] }, { key: 'operator', n: d.operator === 'joint' ? DEAL.state.operator : 0 }, { key: 'local', n: d.local * DEAL.state.local }, { key: 'revenue', n: (d.revenue / 10) * DEAL.state.revenue }, { key: 'over', n: d.over === 'shared' ? DEAL.state.shared : 0 }];
  const sum = (p: Score['parts']) => Math.round(DEAL.start + p.reduce((a, x) => a + x.n, 0)); return [{ who: 'federal', n: sum(f), parts: f }, ...[state, ...(BORDER[line] ? [BORDER[line].state] : [])].map((x, i) => { const s = view(x); return { who: 'state' as const, ...(i ? { name: x } : {}), n: sum(s), parts: s }; })];
}
export const FIRST_DEAL: Deal = { fed: 0.55, state: 0.25, owner: 'joint', operator: 'agency', local: 1, revenue: 0, over: 'agency' };
export const agreed = (s: Score[]) => s.every((x) => x.n >= DEAL.want);

// ---- elections ----
export function govDay(g: Game) {
  const st = g.state;
  for (const [name, v] of Object.entries(st.gov)) {
    if (st.day < v.next) continue; const n = Math.floor(st.day / 7) + 1;
    const pick = draw(st.seed, name, n); Object.assign(v, pick, { leader: free(pick.leader, Object.entries(st.gov).filter(([k]) => k !== name).map(([, x]) => x.leader)), since: st.day, met: -999, next: st.day + GOV.years * 365 + Math.round((rand(st.seed, 'term', n, name) - 0.5) * 2 * GOV.wobble) });
    relOf(g, name, (50 - standing(g, name)) * (GOV.forget - big(g, 'lasting'))); const r = regionOfGov(name);
    g.alert(name === 'federal' || r !== 'peninsula' ? 'warning' : 'info', r, { key: 'alert.election', args: { who: name === 'federal' ? '@gov.federal' : name, a: '@want.' + v.wants[0], b: '@want.' + v.wants[1] } }, { kind: 'money', id: r });
    // An agreement that has not led to a building contract yet is looked at again.
    for (const p of live(g)) if (p.deal && ['submission', 'environment', 'land'].includes(p.stage) && (name === 'federal' || stateOf(g, p) === name || BORDER[p.at as LineId]?.state === name) && !agreed(scoreDeal(g, p.at as LineId, stateOf(g, p), p.deal))) { p.ask = 'deal'; p.blocked = { key: 'block.dealAgain' }; g.alert('warning', p.region, { key: 'alert.dealAgain' }, { kind: 'project', id: p.id }); }
  }
}
export const stateOf = (g: Game, p: Pick<Project, 'at'>) => g.net.lines![p.at as LineId].stops[0].state;
