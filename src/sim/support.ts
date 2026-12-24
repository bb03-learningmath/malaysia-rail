/** Public money for services that lose money but matter to the people who use them. The budget is small, and there are conditions. */
import { SUPPORT as S } from '../config/m4';
import { big } from './mastery';
import type { Game, Result } from './game';

/** Average result of a service over the last three months, RM a month, and its riders a day. */
export function resultOf(g: Game, id: string): { net: number; riders: number; months: number } { const r = g.state.regions[g.service(id)?.region ?? 'peninsula'].reports.slice(-3).map((m) => m.byService[id]).filter(Boolean); return { net: r.reduce((a, x) => a + x.fares - x.cost, 0) / Math.max(1, r.length), riders: r.reduce((a, x) => a + x.riders, 0) / Math.max(1, r.length), months: r.length }; }
const limitOf = (g: Game) => S.perMonth * (1 + big(g, 'support'));
export const supportLeft = (g: Game) => limitOf(g) * (0.7 + (g.state.relations.federal / 50) * 0.3) * (g.has('advocate') ? 1.15 : 1) - g.state.support.reduce((a, x) => a + x.perMonth, 0);
/** What the ministry would pay a month: part of the loss, up to a sum for each rider. Small places count for more. */
export function supportFor(g: Game, id: string): { perMonth: number; small: number; loss: number } | null {
  const s = g.service(id), r = resultOf(g, id); if (!s || !s.fare || r.months < 1 || r.net >= 0) return null;
  const stops = s.stops.map((x) => g.graph.stations.get(x)!), small = stops.filter((x) => x.pop3 < 25_000).length / stops.length; return { perMonth: Math.round(Math.min(-r.net * S.coverMax, r.riders * 30.4 * S.perRider * (1 + small * (S.small - 1)), Math.max(0, supportLeft(g))) / 1000) * 1000, small, loss: -r.net };
}
export function askSupport(g: Game, id: string): Result {
  const st = g.state, x = supportFor(g, id), s = g.service(id); if (!s) return g.no('gone'); if (st.support.some((d) => d.service === id)) return g.no('already'); if (!x) return g.no('noLoss'); if (x.perMonth < 1000) return g.no('supportEmpty');
  st.support.push({ service: id, perMonth: x.perMonth, trips: s.tripsPerDay, until: st.day + Math.round(S.months * 30.4), misses: 0 }); g.choice(); return { ok: true };
}
/** Pays at the end of each month, if the promised trains ran and came on time. */
export function supportMonth(g: Game) {
  const st = g.state;
  for (const d of [...st.support]) {
    const s = g.service(d.service), region = s?.region ?? 'peninsula', r = g.state.regions[region].reports.at(-1)?.byService[d.service], name = s ? `${g.graph.stations.get(s.stops[0])?.name} – ${g.graph.stations.get(s.stops[s.stops.length - 1])?.name}` : '', kept = !!s && !!r && s.status === 'running' && s.tripsPerDay >= d.trips * S.minTrips && r.onTime >= S.onTime;
    if (kept) g.pay(region, 'support', d.service, -d.perMonth); else d.misses++;
    if (d.misses > S.maxMisses || !s) { st.support = st.support.filter((x) => x !== d); g.alert('warning', region, { key: 'alert.supportLost', args: { name } }, { kind: 'money', id: region }); }
    else if (st.day >= d.until) { st.support = st.support.filter((x) => x !== d); g.alert('warning', region, { key: 'alert.supportEnds', args: { name } }, { kind: 'money', id: region }); }
    else if (!kept) g.alert('warning', region, { key: 'alert.supportMissed', args: { name } }, { kind: 'money', id: region });
  }
}
