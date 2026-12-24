/** New lines in Sabah and Sarawak: agreeing the route, the deal between the governments, land that people hold or claim, and the renewal of the old line. APPROVALS.md says what is real and what is simplified. */
import { wayOf } from '../config/balance';
import { BORNEO as B, DEAL, RENEW, RENEWAL } from '../config/m4b';
import type { Game, Result } from './game';
import { agreed, scoreDeal, stateOf } from './gov';
import { levelOf } from './progress';
import { note, payFor, relOf, trust } from './projects';
import { rand } from './rng';
import type { CareId, Claim, Deal, LineId, Project } from './types';

const find = (g: Game, id: string) => g.state.projects.find((p) => p.id === id);
const KINDS: Claim['kind'][] = ['customary', 'longhouse', 'titled', 'customary', 'burial'], WANTS: Claim['want'][] = ['pay', 'share', 'route'];
/** What can be done before the route is agreed. Each helps later, and costs time now. */
export function careFor(g: Game, id: string, what: CareId): Result {
  const p = find(g, id), k = B.care[what]; if (!p || !p.care) return g.no('gone'); if (p.care.includes(what)) return g.no('already'); if (what === 'raise' ? !['route', 'deal', 'submission'].includes(p.stage) : p.stage !== 'route') return g.no('tooLate');
  if (g.state.regions[p.region].cash < k.cost) return g.no('noCash'); if (k.cost) payFor(g, p, k.cost); p.care.push(what); p.left += k.days; p.days += k.days; if (what === 'raise') { p.estimate = Math.round(p.estimate * (1 + B.raise)); p.final = Math.round(p.final * (1 + B.raise)); }
  note(g, p, 'care', { what: '@care.' + what }); g.choice(); return { ok: true };
}
/** Land on the route that somebody holds or claims. The places are drawn by chance along the route: no real claim is shown. */
export function drawClaims(g: Game, p: Project): Claim[] {
  const r = g.net.lines![p.at as LineId].routes[p.route!]!, seed = g.state.seed, n = Math.min(B.claims.max, B.claims.base + Math.floor(r.km / B.claims.perKm)), out: Claim[] = [], mapped = !!p.care?.includes('map');
  for (let i = 0; i < n; i++) {
    const u = (k: string) => rand(seed, k, i, p.at + p.route), part = r.parts[Math.floor(u('claimPart') * r.parts.length)], at = part[Math.floor((0.15 + 0.7 * u('claimAt')) * (part.length - 1))], kind = KINDS[Math.floor(u('claimKind') * KINDS.length)];
    out.push({ id: `c${i + 1}`, at, near: g.placeNear(at) ?? g.net.lines![p.at as LineId].stops[0].name, kind, evidence: Math.round((0.35 + 0.6 * u('evidence')) * 100) / 100, known: mapped || i === 0, want: kind === 'burial' ? 'route' : WANTS[Math.floor(u('claimWant') * WANTS.length)], status: 'open', refused: 0 });
  }
  return out;
}
/** What an offer has to reach before people agree, and what the way things were done so far is worth. */
export const claimNeed = (c: Claim) => 34 + 30 * c.evidence + (c.want === 'route' ? 34 : 0) + (c.refused ? 6 : 0);
export const goodwill = (g: Game, p: Project) => (p.care?.includes('meet') ? 20 : 0) + (p.care?.includes('map') ? 14 : 0) + (p.care?.includes('observer') ? 10 : 0) - (p.claims?.filter((c) => c.status === 'forced' || c.status === 'court').length ?? 0) * 12 + ((g.state.relations.state[stateOf(g, p)] ?? 50) - 50) / 10;
export const claimPay = (c: Claim, how: 'fair' | 'share') => Math.round((B.claims.pay * (0.5 + c.evidence) * (how === 'share' ? 1.6 : 1)) / 10_000) * 10_000;
/** fair: the full value. share: the full value and a lasting part, such as jobs, a stop or a yearly payment. move: the line goes round. force: the state takes the land. */
export function claim(g: Game, id: string, cid: string, how: 'fair' | 'share' | 'move' | 'force'): Result {
  const p = find(g, id), c = p?.claims?.find((x) => x.id === cid), st = g.state; if (!p || !c || c.status !== 'open' || !c.known) return g.no('gone'); if (['tender', 'build', 'inspection', 'done', 'route'].includes(p.stage)) return g.no('tooLate');
  const cost = how === 'move' ? B.claims.move * (1 - (p.share ?? 0)) : claimPay(c, how === 'share' ? 'share' : 'fair'); if (st.regions[p.region].cash < cost) return g.no('noCash');
  if (how === 'fair' || how === 'share') {
    const score = (how === 'share' ? 46 : 30) + (how === 'share' && c.want === 'share' ? 14 : 0) + (how === 'fair' && c.want === 'pay' ? 8 : 0) + goodwill(g, p);
    if (score < claimNeed(c)) { c.refused++; if (p.stage === 'land') { p.left += B.claims.talkDays; p.days += B.claims.talkDays; } note(g, p, 'claimNo', { near: c.near }); g.choice(); return g.no('claimNo'); }
    payFor(g, p, cost); c.status = 'agreed'; note(g, p, 'claimYes', { near: c.near });
  } else if (how === 'move') { payFor(g, p, cost); c.status = 'moved'; p.left += B.claims.moveDays; p.days += B.claims.moveDays; note(g, p, 'claimMove', { near: c.near }); }
  else {
    payFor(g, p, cost); c.status = 'forced'; c.until = st.day + B.claims.forced; relOf(g, stateOf(g, p), -B.claims.relation); for (const s of g.net.lines![p.at as LineId].stops) if (g.graph.stations.has(s.id)) trust(g, s.id, -B.claims.trust); note(g, p, 'claimForce', { near: c.near });
  }
  settle(g, p); g.choice(); return { ok: true };
}
const open = (p: Project) => p.claims?.some((c) => c.status === 'open' || c.status === 'court' || (c.status === 'forced' && c.until !== undefined)) ?? false;
function settle(g: Game, p: Project) { if (p.ask === 'claims' && !p.claims!.some((c) => c.status === 'open')) { p.ask = null; p.blocked = open(p) ? { key: 'block.waitClaims' } : null; } void g; }
/** The land stage ends only when every claim is settled. Returns true when it may go on. */
export function claimsDone(g: Game, p: Project): boolean {
  if (!p.claims) return true; for (const c of p.claims) if (!c.known) { c.known = true; c.refused = 1; g.alert('warning', p.region, { key: 'alert.claimFound', args: { near: c.near } }, { kind: 'project', id: p.id }); }
  if (p.claims.some((c) => c.status === 'open')) { p.ask = 'claims'; p.blocked = { key: 'block.claims' }; return false; }
  p.blocked = open(p) ? { key: 'block.waitClaims' } : null; return !open(p);
}
/** Forced purchases take their time, and a court may look at them. The better the evidence, the likelier the court sides with the people. */
export function claimsDay(g: Game, p: Project) {
  const st = g.state; for (const c of p.claims ?? []) {
    if (c.until === undefined || st.day < c.until) continue;
    if (c.status === 'forced') { if (rand(st.seed, 'claimCourt', st.day, p.id + c.id) < c.evidence * 0.8) { c.status = 'court'; c.until = st.day + B.claims.court; note(g, p, 'claimCourt', { near: c.near }); g.alert('warning', p.region, { key: 'alert.claimCourt', args: { near: c.near } }, { kind: 'project', id: p.id }); } else delete c.until; }
    else { delete c.until; if (rand(st.seed, 'claimJudge', st.day, p.id + c.id) < c.evidence) { payFor(g, p, B.claims.move * (1 - (p.share ?? 0))); c.status = 'moved'; note(g, p, 'claimLost', { near: c.near }); } else { c.status = 'forced'; note(g, p, 'claimWon', { near: c.near }); } }
  }
}

export function signDeal(g: Game, id: string, d: Deal): Result {
  const p = find(g, id); if (!p || !p.care || !(p.stage === 'deal' || p.ask === 'deal')) return g.no('gone'); if (!(d.fed >= 0 && d.state >= 0 && d.fed + d.state <= DEAL.most + 1e-9)) return g.no('dealShare', { n: Math.round(DEAL.most * 100) });
  if (!agreed(scoreDeal(g, p.at as LineId, stateOf(g, p), d))) return g.no('dealNo'); const was = p.share ?? 0, now = d.fed + d.state, more = 1 + DEAL.localCost * (d.local - (p.deal?.local ?? 0)), f = ((1 - now) / Math.max(0.01, 1 - was)) * more;
  p.estimate = Math.round(p.estimate * f); p.final = Math.round(p.final * f); p.share = now; p.deal = { ...d }; p.ask = null; p.blocked = null; note(g, p, 'deal', { f: Math.round(d.fed * 100), s: Math.round(d.state * 100) }); if (p.stage === 'deal') p.left = Math.min(p.left, 5); g.choice(); return { ok: true };
}
/** With overruns left to the agency, it pays everything above the first estimate itself. */
export function overrun(p: Project) { if (p.deal?.over === 'agency' && p.final > p.estimate) p.final = Math.round(p.estimate + (p.final - p.estimate) / Math.max(0.05, 1 - (p.share ?? 0)) * 0.5); }

/** Money that an agreement moves every month: the state's part of the fares and goods income, and the joint operator. */
export function dealsMonth(g: Game) {
  const st = g.state;
  for (const id of Object.keys(RENEW)) if (renewed(g, id)) { const km = renewKm(g, id), on = new Set(renewEdges(g, id)); const trips = g.services('sabah').filter((s) => s.status === 'running' && g.graph.routeVia(s.stops, wayOf(s.stock))?.steps.some((x) => on.has(x.edge.id))).reduce((a, s) => a + s.tripsPerDay, 0); if (trips >= DEAL.running.minTrips) g.pay('sabah', 'share', 'renew', -km * RENEWAL.running); }
  for (const [id, d] of Object.entries(st.deals) as [LineId, Deal][]) {
    const l = g.net.lines![id], r = l.region ?? 'peninsula', rep = st.regions[r].reports.at(-1), stops = new Set(l.stops.map((s) => s.id)); if (!rep) continue; let n = d.operator === 'joint' ? DEAL.jointPerMonth : 0;
    if (d.revenue) for (const s of g.services(r)) if (s.stops.some((x) => stops.has(x))) n += (rep.byService[s.id]?.fares ?? 0) * (d.revenue / 100); if (n > 0) g.pay(r, 'share', id, n);
    const run = g.services(r).filter((s) => s.status === 'running' && s.stops.some((x) => stops.has(x))).reduce((a, s) => a + s.tripsPerDay, 0), b = st.changes.find((c) => c.kind === 'addLine' && c.id === id && c.how === 'rail'); if (run >= DEAL.running.minTrips && b?.kind === 'addLine') g.pay(r, 'share', id, -l.routes[b.route]!.km * DEAL.running.perKm);
  }
}
/** Part of a section's upkeep that the owner of the line pays. */
export const ownerPays = (g: Game, edge: string) => { const m = /^L-(\w+)-/.exec(edge), d = m && g.state.deals[m[1] as LineId]; return d ? DEAL.upkeep[d.owner] : 0; };

// ---- renewal of the old line in Sabah ----
export const renewOpen = (g: Game) => g.state.player.sandbox || g.state.acts.won3 !== null || levelOf(g.state.player.xp).level >= RENEWAL.minLevel;
export const idNamed = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name && s.playable)?.id ?? '';
export function renewEdges(g: Game, id: string): string[] { const k = RENEW[id], a = g.graph.stations.get(idNamed(g, k.from)), b = g.graph.stations.get(idNamed(g, k.to)); return a && b ? g.graph.route(a.node, b.node)?.steps.map((s) => s.edge.id) ?? [] : []; }
export const renewKm = (g: Game, id: string) => renewEdges(g, id).reduce((a, e) => a + g.graph.edges.get(e)!.km, 0);
export const renewed = (g: Game, id: string) => { const e = renewEdges(g, id); return e.length > 0 && e.every((x) => (g.graph.edges.get(x)!.maxKmh ?? 0) >= RENEW[id].kmh); };
export const renewCost = (g: Game, id: string) => Math.round((RENEWAL.fixed + renewKm(g, id) * RENEW[id].perKm) / 1e5) * 1e5;
export const renewShare = (g: Game) => Math.min(0.96, RENEWAL.share + (g.state.relations.federal + (g.state.relations.state.Sabah ?? 50) - 100) * 0.0006);
