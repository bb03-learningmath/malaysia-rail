/** Contracts and worksites: tenders, bad ground, late deliveries and the price of materials. */
import { BUILD, DOUBLE, FIRMS, MATERIALS, SOIL, STATION_METHOD } from '../config/m3';
import { econ } from './economy';
import type { Game, Result } from './game';
import { labourCost } from './workers';
import { rand, signed } from './rng';
import type { Bid, Project, SoilId } from './types';

export const firmOf = (id?: string) => FIRMS.find((f) => f.id === id);
export function soilAt(seed: number, at: string): SoilId { let u = rand(seed, 'soil', 0, at); for (const [k, v] of Object.entries(SOIL)) if ((u -= v.weight) < 0) return k as SoilId; return 'firm'; }
/** Price of steel and cement against the average. */
export function marketPrice(seed: number, day: number) { const y = day / 365, ph = rand(seed, 'steel', 0) * 6.28; return 1 + MATERIALS.swing * (0.75 * Math.sin(y * 2.3 + ph) + 0.25 * Math.sin(y * 6.1 + 2 * ph)); }
export const materialPrice = (g: Game, day = g.state.day) => (g.state.tools.supplyUntil > day ? g.state.tools.supplyPrice : marketPrice(g.state.seed, day));
export const partsFactor = (g: Game) => (g.state.tools.supplyUntil > g.state.day ? 1 - MATERIALS.partsOff : 1);
export function signSupply(g: Game): Result {
  const t = g.state.tools, r = g.state.regions.peninsula; if (t.supplyUntil > g.state.day) return g.no('already'); if (r.cash < MATERIALS.fee) return g.no('noCash');
  t.supplyPrice = marketPrice(g.state.seed, g.state.day); t.supplyUntil = g.state.day + MATERIALS.contractDays; g.pay('peninsula', 'changes', 'supply', MATERIALS.fee); g.choice(); return { ok: true };
}
export const buildFactor = (p: Project) => (p.method === 'close' ? (p.kind === 'double' || p.kind === 'wire' ? DOUBLE.closed : STATION_METHOD.close) : { days: 1, cost: 1 });
/** Three offers. They differ in price, time and how far the firm can be relied on. */
export function drawBids(g: Game, p: Project, days: number): Bid[] {
  const st = g.state, order = FIRMS.map((f) => ({ f, u: rand(st.seed, 'bidder', st.day, p.id + f.id) })).sort((a, b) => a.u - b.u).slice(0, BUILD.bids), ground = p.surveyed && SOIL[p.soil!].bad ? 1 + BUILD.survey.priced + BUILD.pile.cost : 1;
  const base = p.estimate * econ(g).build * labourCost(g) * (1 + MATERIALS.share * (materialPrice(g) - 1)) * ground;
  return order.map(({ f }) => ({ firm: f.id, price: Math.round((base * f.price * (1 + signed(st.seed, 'bid', st.day, p.id + f.id) * BUILD.spread)) / 1000) * 1000, days: Math.round(days * f.speed * (1 + signed(st.seed, 'pace', st.day, p.id + f.id) * 0.04)) })).sort((a, b) => a.price - b.price);
}
/** The step a site is at, by the share of the time that has passed. */
export function stepOf(done: number): string { let u = done; for (const [k, w] of BUILD.steps) if ((u -= w) < 1e-9) return k; return BUILD.steps[BUILD.steps.length - 1][0]; }
/** What can go wrong when a site reaches a new step. */
export function onStep(g: Game, p: Project, step: string): { ask?: 'ground'; late?: number } {
  if (step === 'foundation' && !p.surveyed && SOIL[p.soil ?? 'firm'].bad) return { ask: 'ground' };
  if (step === 'structure' && p.firm && rand(g.state.seed, 'delivery', 0, p.id) > firmOf(p.firm)!.reliable) return { late: Math.round(BUILD.late[0] + rand(g.state.seed, 'latedays', 0, p.id) * (BUILD.late[1] - BUILD.late[0])) };
  return {};
}
