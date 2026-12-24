/** What a station does to the streets around it: land values, new homes, people who have to move, shops, traffic and flood water. */
import { DEV, DEVELOP, DEVELOPERS } from '../config/m4';
import { isMonthEnd } from './calendar';
import { council, relCouncil } from './city';
import type { Game, Result } from './game';
import { trust } from './projects';
import { rand } from './rng';
import type { DevPlan } from './types';

export const DEV_PLANS = Object.keys(DEVELOP) as DevPlan[];
const live = (g: Game, id: string) => g.state.projects.some((p) => p.stage !== 'done' && (p.kind === 'line' || p.kind === 'halt' || p.kind === 'urban') && (p.at === id || p.bus?.station === id));
/** Land value near a station, 100 without a railway. It rises with real use, and already with an announcement. */
export function landValue(g: Game, id: string): number { const on = g.state.regions[g.graph.stations.get(id)?.region ?? 'peninsula'].boardings[id] ?? 0, d = g.state.dev[id]; return Math.round(100 * (1 + DEV.landRise * (1 - Math.exp(-on / 2500)) + (live(g, id) ? DEV.buzz : 0) + (d && d.plan !== 'protect' ? 0.1 : 0))); }
/** How strongly the station pulls building work, 0 to 1. */
const pull = (g: Game, id: string) => 1 - Math.exp(-(g.state.regions[g.graph.stations.get(id)!.region].boardings[id] ?? 0) / 900);
/** Homes a year a plan would bring here now. */
export const homesYear = (g: Game, id: string, p: DevPlan) => Math.round(DEVELOP[p].homes * (0.15 + 0.85 * pull(g, id)) * Math.min(1.4, 0.5 + g.graph.stations.get(id)!.pop3 / 90_000));
export const outYear = (g: Game, id: string, p: DevPlan) => Math.round((DEVELOP[p].out * g.graph.stations.get(id)!.pop1 * (0.4 + 0.6 * pull(g, id))) / 1000);
export const devIncome = (g: Game, id: string, p: DevPlan) => DEVELOP[p].income * (0.2 + 0.8 * pull(g, id)) * (landValue(g, id) / 100);

export function develop(g: Game, id: string, plan: DevPlan): Result {
  const st = g.state, s = g.graph.stations.get(id), k = DEVELOP[plan]; if (!s || !k || s.region !== 'peninsula') return g.no('gone'); if (!g.has('districts')) return g.no('skill'); const was = st.dev[id]; if (was?.plan === plan) return g.no('already');
  if (!was && Object.keys(st.dev).length >= DEV.maxSites) return g.no('devRoom', { max: DEV.maxSites }); if (council(g, s.district) < DEV.relation && plan !== 'market') return g.no('council'); if (st.regions.peninsula.cash < k.cost) return g.no('noCash');
  g.pay('peninsula', 'projects', id, k.cost); const d = DEVELOPERS[Math.floor(rand(st.seed, 'developer', 0, id) * DEVELOPERS.length)];
  st.dev[id] = was ? { ...was, plan } : { plan, developer: d.id, since: st.day, homes: 0, empty: 0, out: 0, traders: 1, runoff: 0, cars: 0, earned: 0 }; trust(g, id, k.trust); relCouncil(g, s.district, plan === 'affordable' || plan === 'traders' || plan === 'protect' ? 4 : 1); g.choice(); return { ok: true };
}
/** People who have moved in and use the station. */
export const devPeople = (g: Game, id: string) => { const d = g.state.dev[id]; return d ? Math.max(0, (d.homes - d.empty) * DEV.perHome * DEV.near) : 0; };
export function devDay(g: Game) {
  const st = g.state; if (!isMonthEnd(st.day)) return; let moved = false;
  for (const [id, d] of Object.entries(st.dev)) {
    const s = g.graph.stations.get(id); if (!s) continue; const k = DEVELOP[d.plan], late = Math.max(0, 1 - (st.day - d.since) / 365 / DEV.years), built = (homesYear(g, id, d.plan) / 12) * late, trips = g.trainsAt(id).trips;
    d.homes += built; d.empty += built * (trips < DEV.emptyBelow ? 0.7 : 0.12); d.empty *= trips < DEV.emptyBelow ? 0.995 : 0.94;       // homes beside a station with few trains stay empty
    d.out += (outYear(g, id, d.plan) / 12) * late; d.traders += ((k.traders - d.traders) * 0.25 * late) / 12; d.runoff = Math.max(-0.1, d.runoff + (k.runoff * late) / 12 * (st.fit[id]?.drainage ? 0.3 : 1)); d.cars = Math.max(-0.12, Math.min(0.2, d.cars + (k.cars * late) / 12));
    const n = devIncome(g, id, d.plan); if (n > 0 && d.homes > 5) { d.earned += n; g.pay('peninsula', 'land', id, -n); }
    if (st.day % 365 > 333) trust(g, id, k.trust > 0 ? 2 : -2); moved = true;
  }
  if (moved) g.bump();
}
/** Water runs off roofs and car parks faster than off gardens: more floods on the sections beside the station. */
export const runoffAt = (g: Game, station: string | undefined) => 1 + 6 * Math.max(0, station ? g.state.dev[station]?.runoff ?? 0 : 0);
