/** Traction power as a running matter: the bill, faults at feeding points, and ways to make both smaller. Also the buses and trams the agency owns. */
import { STOCK } from '../config/balance';
import { BUSYARD, ORDER, ROAD, VOLT, type RoadKind } from '../config/m6';
import { ANSWERS, OUTAGE, type OutageAnswer } from '../config/m8';
import { BUS } from '../config/works';
import { modeOf, vehiclesOf } from './city';
import { isMonthEnd } from './calendar';
import { holds } from './fleet';
import type { Game, Result } from './game';
import { feederOf, loads } from './power';
import { haversineKm } from './graph';
import { trust } from './projects';
import { rand } from './rng';
import type { RegionId } from './types';

// ---- electricity ----
/** Price of electricity against its average. A fixed contract costs a little more and does not move. */
export function tariff(g: Game): number { if (g.state.fleet.volt.fixed > g.state.day) return VOLT.fixAt; const y = g.state.day / 365, ph = rand(g.state.seed, 'tariff', 0) * 6.28; return 1 + VOLT.swing * (0.7 * Math.sin(y * 2.1 + ph) + 0.3 * Math.sin(y * 5.9 + 2 * ph)); }
/** What an electric train km costs against the usual. */
export const voltCost = (g: Game) => 1 + ORDER.energyShare * (tariff(g) * (1 - holds(g, 'bill')) - 1) - (g.state.fleet.volt.regen ? VOLT.regen.saves : 0);
/** The electricity bill of the last full month, before solar power. */
export function billOf(g: Game, r: RegionId): number { const by = g.state.regions[r].reports.at(-1)?.byService ?? {}; return Object.entries(by).reduce((a, [id, b]) => { const s = g.service(id); return s && STOCK[s.stock].electric ? a + b.km * STOCK[s.stock].costPerTrainKm * ORDER.energyShare * tariff(g) : a; }, 0); }
export const solarSaves = (g: Game) => Object.keys(g.state.fleet.volt.solar).length * VOLT.solar.saves * tariff(g);
export function fixTariff(g: Game): Result { const v = g.state.fleet.volt; if (v.fixed > g.state.day) return g.no('already'); v.fixed = g.state.day + VOLT.fixYears * 365; g.choice(); return { ok: true }; }
export function voltWork(g: Game, what: 'regen' | 'solar' | 'backup' | 'battery', at = ''): Result {
  const f = g.state.fleet, v = f.volt, d = what === 'solar' ? g.state.depots.find((x) => x.id === at) : undefined, r = d?.region ?? (at ? regionAt(g, at) : 'peninsula'), k = what === 'battery' ? OUTAGE.battery : VOLT[what]; if (!k || what === 'solar' && !d || (what === 'backup' || what === 'battery') && !loads(g).some((x) => x.id === at)) return g.no('gone');
  if (what === 'regen' ? v.regen : v[what][at]) return g.no('already'); if (f.works.some((w) => w.what === what && w.at === at)) return g.no('working'); if (g.state.regions[r].cash < k.cost) return g.no('noCash');
  g.pay(r, 'projects', what, k.cost); f.works.push({ what, at, region: r, day: g.state.day + k.days }); g.choice(); return { ok: true };
}
// ---- outages ----
const helps = (g: Game, id: string, a: OutageAnswer) => { const d = g.state.fleet.volt.did[id]?.[a]; return d !== undefined && d <= g.state.day; };
/** What is left of the delay at a point that is out, after the answers that already help. */
export const outageSlow = (g: Game, id: string) => (Object.keys(ANSWERS) as OutageAnswer[]).reduce((a, k) => a * (helps(g, id, k) ? ANSWERS[k].slow : 1), g.state.fleet.volt.battery[id] ? OUTAGE.battery.slow : 1);
/** Share of the trams at a feeding point that run. */
export const outageOf = (g: Game, id: string | undefined) => (!id || g.state.fleet.volt.out[id] === undefined ? 1 : helps(g, id, 'feed') ? 0.9 : OUTAGE.tram);
/** Minutes added on each section fed by a point that has failed. */
export function voltSlow(g: Game, r: RegionId): Record<string, number> { const v = g.state.fleet.volt.out, out: Record<string, number> = {}; if (!Object.keys(v).length) return out; for (const e of g.graph.edges.values()) if (e.electrified && e.playable && e.region === r) { const f = feederOf(g, e.id); if (f && v[f] !== undefined) out[e.id] = (e.km / 90) * 60 * VOLT.slow * outageSlow(g, f); } return out; }
const regionAt = (g: Game, id: string) => g.graph.stations.get(id)?.region ?? 'peninsula';
/** Where people notice an outage: at the point itself and at the stations around it that already have a view of the agency. */
function mood(g: Game, id: string, by: number) { const at = new Set([id]); for (const e of g.graph.edges.values()) if (e.electrified && feederOf(g, e.id) === id) for (const n of [e.a, e.b]) { const s = g.graph.stationAtNode.get(n); if (s && g.state.trust[s] !== undefined) at.add(s); } for (const s of at) trust(g, s, by * (g.state.fleet.volt.battery[id] ? OUTAGE.battery.trust : 1)); }
/** A neighbouring point that can lend power: working, in the same region, and not at its limit. */
export function lender(g: Game, id: string) { const s = g.graph.stations.get(id)!, km = (x: string) => { const q = g.graph.stations.get(x)!; return haversineKm(s.lon, s.lat, q.lon, q.lat); }; return loads(g).filter((f) => f.id !== id && f.region === s.region && f.level === 'green' && g.state.fleet.volt.out[f.id] === undefined && km(f.id) < 130).sort((a, b) => km(a.id) - km(b.id))[0]; }
export function answerOutage(g: Game, id: string, what: OutageAnswer): Result {
  const v = g.state.fleet.volt, k = ANSWERS[what], r = regionAt(g, id); if (!k || v.out[id] === undefined) return g.no('gone'); if (v.did[id]?.[what] !== undefined) return g.no('already'); if (what === 'feed' && !lender(g, id)) return g.no('noLender'); if (g.state.regions[r].cash < k.cost) return g.no('noCash');
  if (k.cost) g.pay(r, 'repairs', id, k.cost); (v.did[id] ??= {})[what] = g.state.day + k.days; mood(g, id, k.trust); g.bump(); g.choice(); return { ok: true };
}
export function voltDay(g: Game) {
  const st = g.state, f = st.fleet, v = f.volt; for (const [id, day] of Object.entries(v.out)) if (day <= st.day) { delete v.out[id]; delete v.did[id]; g.bump(); }
  if (Object.values(v.did).some((d) => Object.values(d).includes(st.day))) g.bump();
  for (const w of f.works) if (w.day <= st.day) { if (w.what === 'regen') v.regen = true; else if (w.what === 'solar' || w.what === 'backup' || w.what === 'battery') v[w.what][w.at] = true; if (w.what !== 'depot') g.alert('info', w.region, { key: 'alert.voltDone', args: { what: '@vt.' + w.what } }, { kind: 'fleet', id: '' }); } f.works = f.works.filter((w) => w.day > st.day);
  if (v.calm) return;
  for (const x of loads(g)) {
    if (x.mw < 0.01 || v.out[x.id] !== undefined) continue; const p = (VOLT.fault / 30.4) * (x.level === 'red' ? VOLT.red : x.level === 'amber' ? VOLT.amber : 1) * (1 - holds(g, 'faults')); if (rand(st.seed, 'volt', st.day, x.id) >= p) continue;
    if (v.backup[x.id]) { g.alert('info', x.region, { key: 'alert.voltSaved', args: { name: x.name } }, { kind: 'fleet', id: '' }); continue; }
    const days = VOLT.days[0] + Math.floor(rand(st.seed, 'volt-days', st.day, x.id) * (VOLT.days[1] - VOLT.days[0] + 1)); v.out[x.id] = st.day + 1 + days; delete v.did[x.id]; mood(g, x.id, -OUTAGE.trust); g.pay(x.region, 'repairs', x.id, OUTAGE.repair); g.bump(); g.alert('warning', x.region, { key: 'alert.voltOut', args: { name: x.name, days } }, { kind: 'care', id: x.id });
    // The fleet office does the usual things by itself. It is competent, not perfect: it never sends buses.
    if (st.help.fleet) { const last = st.player.lastChoice; answerOutage(g, x.id, 'inform'); answerOutage(g, x.id, 'feed'); st.player.lastChoice = last; }
  }
}

// ---- buses and trams that the agency owns ----
export const roadNeed = (g: Game, tram: boolean) => g.state.buses.filter((b) => b.status === 'running' && (b.operator ?? 'own') === 'own' && b.mode !== 'metro' && ((b.mode ?? 'bus') === 'tram') === tram).reduce((a, b) => a + vehiclesOf(b, 0), 0);
export const roadOwned = (g: Game, k: RoadKind) => g.state.fleet.road.list.filter((x) => x.kind === k).reduce((a, x) => a + x.n, 0);
export function buyRoad(g: Game, kind: RoadKind, n: number): Result {
  const k = ROAD[kind], f = g.state.fleet.road; if (!k || !(Number.isInteger(n) && n > 0 && n <= 100)) return g.no('amount'); if (kind !== 'tram' && roadOwned(g, 'diesel') + roadOwned(g, 'electric') + f.coming.filter((x) => x.kind !== 'tram').reduce((a, x) => a + x.n, 0) + n > f.room) return g.no('busRoom', { n: f.room }); if (kind === 'tram' && !g.has('trams')) return g.no('skill'); if (g.state.regions.peninsula.cash < k.price * n) return g.no('noCash');
  g.pay('peninsula', 'projects', kind, k.price * n); f.coming.push({ kind, n, day: g.state.day + BUSYARD.deliver[kind] }); g.choice(); return { ok: true };
}
export function growYard(g: Game): Result { const f = g.state.fleet; if (f.works.some((w) => w.what === 'yard')) return g.no('working'); if (g.state.regions.peninsula.cash < BUSYARD.cost) return g.no('noCash'); g.pay('peninsula', 'projects', 'yard', BUSYARD.cost); f.works.push({ what: 'yard', at: '', region: 'peninsula', day: g.state.day + BUSYARD.days }); g.choice(); return { ok: true }; }
/** What owned buses and trams change in the monthly bill: no hire to pay, but upkeep, and less fuel for electric ones. */
export function roadPerMonth(g: Game): number {
  const f = g.state.fleet.road; let n = 0, bus = roadNeed(g, false), tram = roadNeed(g, true);
  for (const x of [...f.list].sort((a, b) => ROAD[b.kind].fuel - ROAD[a.kind].fuel)) { const k = ROAD[x.kind], used = Math.min(x.n, x.kind === 'tram' ? tram : bus); if (x.kind === 'tram') tram -= used; else bus -= used; n += x.n * k.keep * (f.spares ? 1 : BUSYARD.noSpares) + (f.spares ? x.n * BUSYARD.spares : 0) - used * ((x.kind === 'tram' ? modeOf({ mode: 'tram' }).vehicle : BUS.vehiclePerMonth) + k.fuel); }
  return n;
}
export function roadDay(g: Game) {
  const st = g.state, f = st.fleet.road;
  for (const w of st.fleet.works) if (w.day <= st.day && w.what === 'yard') f.room += BUSYARD.step;
  for (const x of f.coming) if (x.day <= st.day) { f.list.push({ kind: x.kind, n: x.n, day: st.day }); g.alert('info', 'peninsula', { key: 'alert.roadHere', args: { n: x.n, kind: '@rd.' + x.kind } }, { kind: 'fleet', id: '' }); } f.coming = f.coming.filter((x) => x.day > st.day);
  if (isMonthEnd(st.day)) f.list = f.list.filter((x) => st.day - x.day < ROAD[x.kind].life * 365);
}
