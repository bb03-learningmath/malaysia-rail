/** What a timetable would bring once riders have settled, worked out on a copy of the game before anything is saved. */
import { STOCK } from '../config/balance';
import { Game } from './game';
export interface Outlook { riders: number; fares: number; cost: number; sets: number }
export type Patch = Parameters<Game['editService']>[1];
/** An average month of a service as the game now stands: riders a day, fares, and the cost of running and leasing its trains. */
export function outlook(g: Game, id: string): Outlook | null {
  const s = g.service(id); if (!s) return null; const f = g.forecast(s.region), sh = f.shape[id], d = f.demand.services[id], k = STOCK[s.stock]; if (!sh) return null;
  return { riders: d?.riders ?? 0, fares: (d?.revenue ?? 0) * 30.4, cost: sh.km * k.costPerTrainKm * (k.electric ? 1 : g.fuel()) * 30.4 + sh.sets * k.leasePerMonth, sets: sh.sets };
}
/** The same after a change, or the reason why the change is not possible. */
export function tryOut(g: Game, id: string, patch: Patch, fare?: Parameters<Game['editService']>[2]): Outlook | null {
  const st = structuredClone(g.state); for (const r of Object.values(st.regions)) r.cash = Math.max(r.cash, 1e9);
  const h = new Game(g.net, g.cells, st, g.places, g.detail), r = h.editService(id, { ...patch, status: 'running' }, fare); return r.ok ? outlook(h, id) : null;
}
