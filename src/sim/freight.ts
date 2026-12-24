/** Goods for named customers. A customer compares the whole trip: lorry, lifting and train against a lorry all the way. */
import { STOCK } from '../config/balance';
import { CUSTOMERS, freightStock, GOODS as G, type Customer } from '../config/m4b';
import { renewed } from './borneo';
import { econ } from './economy';
import type { Game, Result } from './game';
import type { LineId, ServiceSpec } from './types';

const at = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name && s.playable && s.status === 'open');
export const ends = (g: Game, c: Customer): [string, string] | null => { const a = at(g, c.from), b = at(g, c.to); return a && b ? [a.id, b.id] : null; };
export const roadPrice = (c: Customer) => G.road.fixed + c.roadKm * G.road.perKm;
const legs = (c: Customer) => 2 * G.lorry.fixed + c.lorry * G.lorry.perKm + 2 * G.lift;
/** The highest price a tonne for the train at which the whole trip costs what the road costs. */
export const topPrice = (c: Customer) => Math.max(1, roadPrice(c) - legs(c));
export const priceOf = (c: Customer, step: number) => Math.round(topPrice(c) * G.prices[step] * 10) / 10;
/** Tonnes a year that go by train at a price. */
export const tonnesAt = (c: Customer, price: number) => c.tonnes / (1 + Math.exp(-(roadPrice(c) - legs(c) - price) * G.soft - 0.4));
const gradeOf = (g: Game, edge: string) => { const m = /^L-(\w+)-/.exec(edge); if (m) { const b = g.state.changes.find((c) => c.kind === 'addLine' && c.id === m[1] && c.how === 'rail'); if (b?.kind === 'addLine') return g.net.lines![m[1] as LineId].routes[b.route]!.grade; } return G.grade[g.graph.edges.get(edge)!.region]; };
/** What one train can carry: the steepest slope and the weakest track on the way decide. */
export function loadOf(g: Game, stops: string[]): { tonnes: number; grade: number; km: number; gauge: number; mixed: boolean; wired: boolean } | null {
  const w = g.graph.routeVia(stops); if (!w || !w.steps.length) return null; const e = w.steps.map((s) => s.edge), region = e[0].region, gauges = new Set(e.map((x) => x.gaugeMm ?? 1000)), grade = Math.max(...e.map((x) => Math.min(25, gradeOf(g, x.id)))), gauge = e[0].gaugeMm ?? 1000;
  const light = region === 'sabah' && ['lower', 'middle', 'gorge'].filter((p) => renewed(g, p)).length >= 2 ? G.renewed : 1;
  return { tonnes: Math.round((G.load[region] * light * (gauge === 1435 ? G.wide : 1) * Math.min(1, G.softGrade / grade) ** 0.6) / 10) * 10, grade, km: w.km, gauge, mixed: gauges.size > 1, wired: e.every((x) => x.electrified) };
}
export interface Offer { ends: [string, string] | null; load: ReturnType<typeof loadOf>; ready: [boolean, boolean]; options: { price: number; tonnes: number; trips: number; perYear: number }[] }
export function offerFor(g: Game, c: Customer): Offer {
  const e = ends(g, c), load = e && loadOf(g, e), t = g.state.freight.terminals; if (!e || !load) return { ends: e, load: null, ready: [false, false], options: [] };
  const k = STOCK[freightStock(load.gauge, load.wired)], back = partner(g, e);
  return { ends: e, load, ready: [!!t[e[0]], !!t[e[1]]], options: G.prices.map((_, i) => { const price = priceOf(c, i), tonnes = tonnesAt(c, price), trips = Math.max(1, Math.ceil(tonnes / (load.tonnes * G.runDays))); return { price, tonnes, trips, perYear: tonnes * price - (back && back.tripsPerDay >= trips ? 0 : 2 * load.km * 365 * (trips - (back?.tripsPerDay ?? 0)) * k.costPerTrainKm + 12 * k.leasePerMonth * (back ? 0 : 1)) * 1.1 }; }) };
}
/** A train that already runs the other way empty can take these goods along. */
const partner = (g: Game, e: [string, string]): ServiceSpec | undefined => g.state.services.find((s) => s.stops[0] === e[1] && s.stops[s.stops.length - 1] === e[0] && g.state.freight.deals.some((d) => d.service === s.id));
export function signFreight(g: Game, id: string, step: number): Result {
  const c = CUSTOMERS.find((x) => x.id === id), st = g.state; if (!c || st.freight.deals.some((d) => d.id === id)) return g.no('already'); const o = offerFor(g, c), x = o.options[step]; if (!o.ends || !o.load || !x) return g.no('noTrack'); if (o.load.mixed) return g.no('gauge'); if (!o.ready.every(Boolean)) return g.no('terminals');
  if (st.regions[c.region].cash < G.setup) return g.no('noCash'); let s = partner(g, o.ends);
  if (s) { if (s.tripsPerDay < x.trips) { const r = g.editService(s.id, { tripsPerDay: x.trips }); if (!r.ok) return r; } }
  else { const r = g.addFreight(c.region, freightStock(o.load.gauge, o.load.wired), o.ends, x.trips); if (!r.ok) return r; s = g.service(r.id!)!; }
  g.pay(c.region, 'changes', id, G.setup); st.freight.deals.push({ id, price: x.price, service: s.id, until: st.day + G.years * 365, tonnes: Math.round(x.tonnes), moved: 0, last: 0, misses: 0 }); g.choice(); return { ok: true };
}
/** Income of one goods train service for a day. `runs` is the share of trains that ran, `week` how full the weekday is. Null when nobody has a contract for it. */
export function freightDay(g: Game, s: ServiceSpec, runs: number, week: number): number | null {
  const mine = g.state.freight.deals.filter((d) => d.service === s.id); if (!mine.length) return null; const load = loadOf(g, s.stops); let n = 0;
  for (const d of mine) { const t = Math.min((d.tonnes / 365) * week, s.tripsPerDay * runs * (load?.tonnes ?? 0)); d.moved += t; n += t * d.price; } return n;
}
export function freightMonth(g: Game, days: number) {
  const st = g.state;
  for (const d of [...st.freight.deals]) {
    const c = CUSTOMERS.find((x) => x.id === d.id)!, due = (d.tonnes / 365) * days * Math.min(1, econ(g).goods), first = d.last === 0 && d.misses === 0; d.last = Math.round(d.moved); d.moved = 0; if (first && d.last < due * 0.9) { d.last = Math.max(1, d.last); continue; }
    if (d.last < due * G.keep) { d.misses++; g.pay(c.region, 'freight', d.service, (due - d.last) * d.price * G.penalty); g.alert('warning', c.region, { key: 'alert.goodsLate', args: { name: c.name } }, { kind: 'service', id: d.service }); }
    if (d.misses > G.maxMisses || st.day >= d.until) { st.freight.deals = st.freight.deals.filter((x) => x !== d); if (!st.freight.deals.some((x) => x.service === d.service)) { const s = g.service(d.service); if (s) g.editService(s.id, { status: 'paused' }); } g.alert('warning', c.region, { key: d.misses > G.maxMisses ? 'alert.goodsLost' : 'alert.goodsEnd', args: { name: c.name } }, { kind: 'money', id: c.region }); }
  }
}
export const tonnesIn = (g: Game, region: string) => g.state.freight.deals.filter((d) => CUSTOMERS.find((c) => c.id === d.id)!.region === region).reduce((a, d) => a + d.last, 0);
