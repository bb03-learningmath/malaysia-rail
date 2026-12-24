/** Rolling stock: orders from the first specification to the first day in service, used and hired trains, refits, depots, care and crews. */
import { REGION_BUDGET, STOCK } from '../config/balance';
import { CARS6, CHECK, CREW, DEAL6, DEPOT, FLEETHELP, LEASE, MAKERS, MIX, OLD, ORDER, OWN_MAKER, PEOPLE, PRICE, REFIT, REGION_LIMIT, SPECS, TERMS, TRAIN_GRANT, USED, type Currency, type Maker, type Post } from '../config/m6';
import { JOINT_ORDER, NEW_TYPE } from '../config/m10';
import { designOf, fitUsed, fitWork, jointShare, mixOf, partnerOf, partnersFor, roomFor, startCost, type FitLine } from './museum';
import { firstCondition } from './assets';
import { renewed } from './borneo';
import { isMonthEnd } from './calendar';
import { econ } from './economy';
import { dropJob, ownBid, payIn, shopFree, shopTrain, addJob } from './factory';
import type { Game, Result } from './game';
import { levelOf } from './progress';
import { rel } from './projects';
import { wireIn } from './power';
import { rand, signed } from './rng';
import type { TrainBid, FleetState, GameState, Order, RegionId, StockId, TrainUnit } from './types';

const YEAR = 365, REGS = ['peninsula', 'sabah', 'sarawak'] as RegionId[];
export const makerOf = (id: string | undefined): Maker | undefined => (id === 'own' ? OWN_MAKER : MAKERS.find((m) => m.id === id));
/** The builder of an offer, with what the own factory can do on the day of the offer. */
export const builderOf = (b: Pick<TrainBid, 'maker' | 'own'>): Maker => ({ ...makerOf(b.maker)!, ...b.own });
export const canBuy = (type: StockId) => PRICE[type] !== undefined;
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const round = (n: number, to = 10_000) => Math.round(n / to) * to;

// ---- people with a post ----
export const holds = (g: Game, does: (typeof PEOPLE)[number]['does']) => { const p = PEOPLE.find((x) => x.does === does); return p && g.state.fleet.staff[p.post] === p.id ? p.by : 0; };
export function appoint(g: Game, post: Post, id: string): Result { if (id && !PEOPLE.some((p) => p.id === id && p.post === post)) return g.no('gone'); if (id) g.state.fleet.staff[post] = id; else delete g.state.fleet.staff[post]; g.choice(); return { ok: true }; }

// ---- prices over time ----
/** A foreign currency against its average: above 1 it is dear. */
export function fx(g: Game, cur: Currency, day = g.state.day): number { if (cur === 'MYR') return 1; const y = day / YEAR, ph = rand(g.state.seed, 'fx', 0, cur) * 6.28; return econ(g).abroad * (1 + ORDER.fxSwing * (0.65 * Math.sin(y * 1.7 + ph) + 0.35 * Math.sin(y * 4.3 + 2 * ph))); }
/** Trains get dearer faster than other things. */
export const dearer = (g: Game) => (1 + ORDER.rises) ** (g.state.day / YEAR);

// ---- the trains themselves ----
export const ageOf = (g: Game, t: TrainUnit) => 2027 + g.state.day / YEAR - (t.renewed ?? t.builtYear);
/** How likely a train is to break down against a usual one in the same condition. */
export const faultsOf = (t: TrainUnit) => t.faults ?? 1;
/** What a mixed fleet adds to the upkeep of every train: a share for each family of parts, and a little for each further type in one. */
export const mixCost = (g: Game, r: RegionId) => { const m = mixOf(g, r); return MIX.perFamily * Math.max(0, m.families - 1) + NEW_TYPE.keepSibling * (m.types - m.families); };
export const checkOf = (g: Game, r: RegionId) => CHECK.cost[g.state.fleet.check[r]];
/** What a train costs to keep against a usual one of its kind. */
export function keepOf(g: Game, t: TrainUnit): number {
  if (t.tenure === 'leased') return t.until ? LEASE.factor : 1;
  return (t.careUntil && t.careUntil > g.state.day ? DEAL6.careKeep : 1) * (t.keep ?? 1) * (1 + OLD.perYear * Math.max(0, ageOf(g, t) - OLD.from)) * (1 + mixCost(g, t.region)) * checkOf(g, t.region) * (1 - holds(g, 'keep'));
}
/** Energy use of the trains on a service against the usual kind. */
export function energyOf(g: Game, fleet: TrainUnit[]): number { return fleet.length ? 1 - ORDER.energyShare * (1 - sum(fleet.map((t) => t.energy ?? 1)) / fleet.length) : 1; }
/** Axle load: the old line in Sabah carries only light trains until its lower and middle parts are renewed. */
export function tooHeavy(g: Game, r: RegionId, type: StockId): boolean { const lim = REGION_LIMIT[r]; return !!lim && !STOCK[type].freight && STOCK[type].axleLoadT > lim && !(renewed(g, 'lower') && renewed(g, 'middle')); }

// ---- depots ----
export const depotTrains = (g: Game, id: string) => g.state.trains.filter((t) => t.depot === id && t.status !== 'retired').length;
export const roomOf = (g: Game, id: string) => g.state.fleet.depots[id] ?? DEPOT.min;
export const overOf = (g: Game, id: string) => Math.max(0, depotTrains(g, id) - roomOf(g, id));
/** Trains that lack technicians, as a share. */
export function shortTechs(g: Game, r: RegionId): number { const need = techsNeeded(g, r); return need ? Math.max(0, 1 - g.state.fleet.crew[r].techs / need) : 0; }
/** The condition a train settles at: the region's upkeep, the checks it gets, a crowded depot and too few technicians. */
export function careOf(g: Game, t: TrainUnit): number {
  const f = g.state.fleet; if (t.tenure === 'leased' && !t.until) return 0;
  const own = t.careUntil && t.careUntil > g.state.day ? 4 : CHECK.settle[f.check[t.region]] - (f.agency ? 0 : 12 * shortTechs(g, t.region));
  return own - (f.outside ? 0 : DEPOT.crowd * Math.min(1, overOf(g, t.depot) / Math.max(4, roomOf(g, t.depot)) * 2));
}
export function growDepot(g: Game, id: string): Result {
  const d = g.state.depots.find((x) => x.id === id), f = g.state.fleet; if (!d) return g.no('gone'); if (f.works.some((w) => w.what === 'depot' && w.at === id)) return g.no('working'); if (roomOf(g, id) >= DEPOT.min + DEPOT.step * DEPOT.most + (f.first[id] ?? 0)) return g.no('depotFull'); if (g.state.regions[d.region].cash < DEPOT.cost) return g.no('noCash');
  g.pay(d.region, 'projects', id, DEPOT.cost); f.works.push({ what: 'depot', at: id, region: d.region, day: g.state.day + DEPOT.days }); g.choice(); return { ok: true };
}
export function setCheck(g: Game, r: RegionId, level: 0 | 1 | 2): Result { if (![0, 1, 2].includes(level)) return g.no('gone'); g.state.fleet.check[r] = level; g.choice(); return { ok: true }; }

// ---- crews ----
const active = (g: Game, r: RegionId) => g.state.trains.filter((t) => t.region === r && t.service && g.service(t.service)?.status === 'running').length;
export const crewNeed = (g: Game, r: RegionId) => Math.ceil(active(g, r) * CREW.perSet);
export const techsNeeded = (g: Game, r: RegionId) => Math.ceil(g.state.trains.filter((t) => t.region === r && t.tenure === 'owned' && t.status !== 'retired').length * CREW.techPerTrain);
export const training = (g: Game, r: RegionId, kind: 'driver' | 'tech') => sum(g.state.fleet.crew[r].training.filter((t) => t.kind === kind).map((t) => t.n));
/** Share of the trains that have no driver. Borrowed drivers fill the gap when the player allows it. */
export function noDriver(g: Game, r: RegionId): number { const f = g.state.fleet; if (f.agency) return 0; const need = crewNeed(g, r); return need ? Math.max(0, 1 - f.crew[r].drivers / need) : 0; }
export function hireCrew(g: Game, r: RegionId, kind: 'driver' | 'tech', n: number): Result {
  if (!CREW[kind] || !(Number.isInteger(n) && n > 0 && n <= 200)) return g.no('amount'); const cost = n * CREW[kind].cost; if (g.state.regions[r].cash < cost) return g.no('noCash');
  g.pay(r, 'trains', 'crew', cost); g.state.fleet.crew[r].training.push({ day: g.state.day + Math.round(CREW[kind].days * (1 - holds(g, 'train'))), n, kind }); g.choice(); return { ok: true };
}
export const setAgency = (g: Game, on: boolean): Result => { g.state.fleet.agency = on; g.choice(); return { ok: true }; };

// ---- ordering ----
export const orderDays = (o: Pick<Order, 'n'>, m: Maker) => Math.round((ORDER.build + ORDER.perSet * o.n) * m.days);
const optionsPrice = (list: string[]) => 1 + sum(list.map((x) => SPECS[x].price));
const times = (list: string[], k: 'energy' | 'faults' | 'keep') => list.reduce((a, x) => a * (SPECS[x][k] ?? 1), 1);
const LIVE_KM = ORDER.kmYear;
/** Everything one set costs over its life: the price, energy, upkeep, breakdowns, and a share for a shorter life. */
export function wholeLife(type: StockId, options: string[], b: Pick<TrainBid, 'maker' | 'price' | 'own'>, years = 30, model?: string) {
  const m = builderOf(b), d = designOf(model), k = STOCK[type], energy = (d?.energy ?? 1) * years * LIVE_KM * k.costPerTrainKm * ORDER.energyShare * m.energy * times(options, 'energy'), keep = (d?.keep ?? 1) * years * 12 * k.keepPerMonth * m.keep * times(options, 'keep'), faults = (d?.faults ?? 1) * years * 60_000 * m.faults * times(options, 'faults');
  const price = b.price * (years / m.life); return { price, energy, keep, faults, total: price + energy + keep + faults, perYear: (price + energy + keep + faults) / years };
}
export function startOrder(g: Game, r: RegionId, type: StockId, n: number, options: string[], more: { model?: string; joint?: string } = {}): Result {
  const f = g.state.fleet; if (!canBuy(type)) return g.no('gone'); if (levelOf(g.state.player.xp).level < ORDER.minLevel && !g.state.player.sandbox) return g.no('level', { n: ORDER.minLevel }); if (!(Number.isInteger(n) && n >= 1 && n <= ORDER.max)) return g.no('sets', { max: ORDER.max });
  if (options.some((x) => !SPECS[x]) || new Set(options).size !== options.length) return g.no('gone'); if (options.includes('regen') && !STOCK[type].electric) return g.no('regen'); if (tooHeavy(g, r, type)) return g.no('axle', { n: REGION_LIMIT[r]! }); if (f.orders.filter((o) => o.region === r).length >= 3) return g.no('orders');
  if (more.model && designOf(more.model)?.type !== type) return g.no('gone'); if (more.joint) { if (!partnersFor(g, type).some((p) => p.id === more.joint)) return g.no('gone'); if (more.model || options.includes('custom')) return g.no('jointPlain'); }
  f.orders.push({ id: `o${g.state.nextId++}`, region: r, type, n, options, ...(more.model ? { model: more.model } : {}), ...(more.joint ? { joint: more.joint } : {}), stage: 'spec', left: ORDER.spec + (more.joint ? JOINT_ORDER.spec : 0), bids: [], maker: '', price: 0, terms: [], refused: 0, share: 0, fx0: 1, paid: 0, granted: 0, slip: 0, due: 0, half: false }); g.choice(); return { ok: true };
}
/** Three of the four builders answer a tender. The price is for one set, in today's money and at today's exchange rate. */
function bidsFor(g: Game, o: Order): TrainBid[] {
  const s = g.state.seed, skip = Math.floor(rand(s, 'nobid', 0, o.id) * MAKERS.length), p = o.jointLeft ? undefined : partnerOf(o.joint), d = designOf(o.model), bulk = (1 - Math.min(ORDER.bulkMax, ORDER.bulk * (o.n + (p?.n ?? 0) - 1))) * (p ? jointShare(p.id) : 1);
  const own = p || d ? null : ownBid(g, o.type, o.n, optionsPrice(o.options));
  return [...MAKERS.filter((_, i) => i !== skip).map((m) => ({ maker: m.id, price: round(PRICE[o.type]! * m.price * (d?.price ?? 1) * optionsPrice(o.options) * bulk * dearer(g) * fx(g, m.cur) * (1 + ORDER.bidSpread * signed(s, 'bid', 0, o.id + m.id))), days: Math.round(orderDays({ n: o.n + (p?.n ?? 0) * 0.3 }, m) * (d?.days ?? 1)), bend: m.bend + Math.floor(rand(s, 'bend', 0, o.id + m.id) * 3) })), ...(own ? [own] : [])];
}
export const termsNeed = (t: string[]) => sum(t.map((x) => TERMS[x].need));
export const termsPrice = (price: number, t: string[]) => round(price * (1 + sum(t.map((x) => TERMS[x].price))));
const voting = (g: Game) => { const n = g.state.gov.federal?.next; return n !== undefined && n - g.state.day < YEAR; };
/** Share of the price that the federal ministry pays: more with good relations, and in the year before an election. */
export function trainGrant(g: Game, type: StockId): number { return STOCK[type].freight ? 0 : Math.min(TRAIN_GRANT.max, Math.max(TRAIN_GRANT.min, TRAIN_GRANT.base + (g.state.relations.federal - 50) * TRAIN_GRANT.perPoint)) + (voting(g) ? TRAIN_GRANT.voteYear : 0); }
export function pickBid(g: Game, id: string, maker: string): Result { const o = g.state.fleet.orders.find((x) => x.id === id), b = o?.bids.find((x) => x.maker === maker); if (!o || !b || o.stage !== 'bids' && o.stage !== 'talks') return g.no('gone'); o.stage = 'talks'; o.maker = maker; o.price = b.price; o.refused = 0; g.choice(); return { ok: true }; }
/** The player names the terms. The builder signs, or says no; after three times it walks away. */
export function sign(g: Game, id: string, terms: string[]): Result {
  const st = g.state, o = st.fleet.orders.find((x) => x.id === id), b = o?.bids.find((x) => x.maker === o.maker), m = makerOf(o?.maker); if (!o || !b || !m || o.stage !== 'talks') return g.no('gone'); if (terms.some((x) => !TERMS[x]) || new Set(terms).size !== terms.length) return g.no('gone');
  const own = m.id === 'own'; if (own) terms = []; const kind = { type: o.type, maker: m.id, model: o.model, design: own && !!st.factory.design?.done }, room = roomFor(g, kind), first = startCost(g, o.region, kind); if (!room.ok) return room;
  const price = termsPrice(b.price, terms), share = trainGrant(g, o.type); if (st.regions[o.region].cash < price * o.n * ORDER.pay[0] * (1 - share) + first) return g.no('noCash');
  if (termsNeed(terms) > b.bend + holds(g, 'talks')) {
    o.refused++; g.choice(); if (o.refused >= DEAL6.rounds) { o.bids = o.bids.filter((x) => x !== b); o.stage = o.bids.length ? 'bids' : 'tender'; o.left = ORDER.tender; o.maker = ''; return g.no('walked', { name: m.name }); }
    return g.no('tooMuch', { name: m.name, n: DEAL6.rounds - o.refused });
  }
  Object.assign(o, { terms, price, share, fx0: fx(g, m.cur), stage: 'build', left: b.days, due: st.day + b.days + ORDER.ship + ORDER.test, half: false });
  // Whether it will be late is settled now, and shows only when the work slips.
  const risk = m.late * (1 - holds(g, 'time')) + sum(o.options.map((x) => SPECS[x].risk)); o.slip = !own && rand(st.seed, 'slip', 0, o.id) < risk ? Math.round(30 + rand(st.seed, 'slipdays', 0, o.id) * (ORDER.lateMax - 30)) : 0;
  if (own) ownJob(g, o); if (first) g.pay(o.region, 'trains', 'newType', first);
  instalment(g, o, 0); if (terms.includes('local')) { rel(g, 'federal', DEAL6.localGoodwill); }
  if (terms.includes('options')) st.fleet.options.push({ type: o.type, region: o.region, maker: m.id, specs: o.options, terms: terms.filter((x) => x !== 'options'), price, bend: b.bend, days: b.days, ...(o.model ? { model: o.model } : {}), n: Math.max(1, Math.floor(o.n * DEAL6.optionShare)), until: st.day + DEAL6.optionYears * YEAR });
  g.choice(); return { ok: true };
}
/** One payment. In the builder's currency it follows the exchange rate of the day. */
function instalment(g: Game, o: Order, i: number, less = 0) {
  const m = makerOf(o.maker)!, all = o.price * o.n * ORDER.pay[i] * (o.terms.includes('ringgit') ? 1 : fx(g, m.cur) / o.fx0) - less, part = all * o.share;
  g.pay(o.region, 'projects', o.id, all); if (o.maker === 'own') payIn(g, o.id, all); if (part > 0) { g.post(o.region, 'capitalGrant', part, o.id); o.granted += part; } o.paid += all;
}
/** Puts an order into the factory's book. Building at home pleases the federal government. */
function ownJob(g: Game, o: Order) { addJob(g, { kind: 'own', type: o.type, n: o.n, cars: o.n * STOCK[o.type].cars, price: o.price * o.n, due: g.state.day + o.left, order: o.id }); rel(g, 'federal', 1); }
/** A steady order goes to the factory without a tender. Returns true when there is no money for it. */
export function startOwn(g: Game, r: RegionId, type: StockId, n: number): boolean {
  const st = g.state, b = ownBid(g, type, n, 1); if (!b) return true; const share = trainGrant(g, type); if (tooHeavy(g, r, type) || !roomFor(g, { type, maker: 'own', design: !!st.factory.design?.done }).ok || st.regions[r].cash < b.price * n * ORDER.pay[0] * (1 - share)) return true;
  const o: Order = { id: `o${st.nextId++}`, region: r, type, n, options: [], stage: 'build', left: b.days, bids: [b], maker: 'own', price: b.price, terms: [], refused: 0, share, fx0: 1, paid: 0, granted: 0, slip: 0, due: st.day + b.days + ORDER.ship + ORDER.test, half: false }; st.fleet.orders.push(o); ownJob(g, o); instalment(g, o, 0); return false;
}
/** More trains on the terms of an earlier contract, without a new tender. */
export function useOption(g: Game, i: number): Result {
  const st = g.state, p = st.fleet.options[i]; if (!p || p.until <= st.day) return g.no('gone'); const m = makerOf(p.maker)!, share = trainGrant(g, p.type); if (st.regions[p.region].cash < p.price * p.n * ORDER.pay[0] * (1 - share)) return g.no('noCash');
  const o: Order = { id: `o${st.nextId++}`, region: p.region, type: p.type, n: p.n, options: p.specs, stage: 'build', left: Math.round(p.days * 0.8), bids: [{ maker: p.maker, price: p.price, days: p.days, bend: p.bend }], maker: p.maker, price: p.price, ...(p.model ? { model: p.model } : {}), terms: p.terms, refused: 0, share, fx0: fx(g, m.cur), paid: 0, granted: 0, slip: 0, due: st.day + Math.round(p.days * 0.8) + ORDER.ship + ORDER.test, half: false };
  st.fleet.options.splice(i, 1); st.fleet.orders.push(o); instalment(g, o, 0); g.choice(); return { ok: true };
}
export function dropOrder(g: Game, id: string): Result { const f = g.state.fleet, o = f.orders.find((x) => x.id === id); if (!o) return g.no('gone'); f.orders = f.orders.filter((x) => x !== o); if (o.maker === 'own') dropJob(g, o.id); if (o.paid > 0) { rel(g, 'federal', -4); g.post(o.region, 'capitalGrant', -o.granted, o.id); } g.choice(); return { ok: true }; }

const tell = (g: Game, o: Order, key: string, level: 'info' | 'warning' = 'info', args: Record<string, string | number> = {}) => g.alert(level, o.region, { key: 'alert.' + key, args: { n: o.n, type: '@stock.' + o.type, name: makerOf(o.maker)?.name ?? '', ...args } }, { kind: 'fleet', id: o.id });
function ordersDay(g: Game) {
  const st = g.state, f = st.fleet;
  for (const o of [...f.orders]) {
    if (o.stage === 'bids' || o.stage === 'talks') continue; if (o.stage === 'build' && o.maker === 'own' && !o.made) o.left = Math.max(2, o.left); o.left--;
    if (o.stage === 'build' && !o.half && (o.maker === 'own' ? o.made || (f7(g, o.id) ?? 0) >= 0.5 : o.left <= o.bids.find((b) => b.maker === o.maker)!.days / 2)) { o.half = true; instalment(g, o, 1); tell(g, o, 'orderHalf'); if (o.slip) { o.left += o.slip; tell(g, o, 'orderSlips', 'warning', { days: o.slip }); } }
    if (o.left > 0) continue;
    if (o.stage === 'spec') { o.stage = 'tender'; o.left = ORDER.tender; }
    else if (o.stage === 'tender') { const p = partnerOf(o.joint); if (p && !o.jointLeft && rand(st.seed, 'pullout', 0, o.id) < p.leaves) { o.jointLeft = true; tell(g, o, 'partnerLeaves', 'warning', { name: p.name }); } o.bids = bidsFor(g, o); o.stage = 'bids'; tell(g, o, 'orderBids', 'warning'); }
    else if (o.stage === 'build') { instalment(g, o, 2); o.stage = 'ship'; o.left = o.maker === 'own' ? 5 : ORDER.ship; tell(g, o, 'orderShips'); }
    else if (o.stage === 'ship') { o.stage = 'test'; o.left = ORDER.test; }
    else if (o.stage === 'test' && !o.failed && rand(st.seed, 'test', 0, o.id) < ORDER.failTest * builderOf(o.bids.find((b) => b.maker === o.maker)!).faults + sum(o.options.map((x) => SPECS[x].risk)) / 2) { o.failed = true; o.left = ORDER.retest; tell(g, o, 'orderFails', 'warning', { days: ORDER.retest }); }
    else enter(g, o);
  }
}
const f7 = (g: Game, order: string) => { const j = g.state.factory.jobs.find((x) => x.order === order); return j && j.done / j.cars; };
export const lateFee = (o: Order, day: number) => (o.terms.includes('penalty') ? o.price * o.n * Math.min(ORDER.penaltyMax, ORDER.penaltyDay * Math.max(0, day - o.due)) : 0);
function enter(g: Game, o: Order) {
  const st = g.state, f = st.fleet, m = builderOf(o.bids.find((b) => b.maker === o.maker)!), design = o.maker === 'own' && !!st.factory.design?.done; instalment(g, o, 3, lateFee(o, st.day)); f.orders = f.orders.filter((x) => x !== o); const home = depotFor(g, o.region), d = designOf(o.model), shared = o.joint && !o.jointLeft ? JOINT_ORDER.keep : 1;
  for (let i = 0; i < o.n; i++) st.trains.push(unit(g, o.type, o.region, home, { builtYear: 2027 + Math.floor(st.day / YEAR), km: 0, maker: m.id, ...(design ? { design } : {}), ...(d ? { model: d.id } : {}), faults: m.faults * times(o.options, 'faults') * (d?.faults ?? 1), energy: m.energy * times(o.options, 'energy') * (d?.energy ?? 1), keep: m.keep * times(o.options, 'keep') * (d?.keep ?? 1) * shared, cover: st.day + YEAR * (o.terms.includes('warranty') ? DEAL6.longWarranty : DEAL6.warranty), ...(o.terms.includes('care') ? { careUntil: st.day + YEAR * DEAL6.careYears } : {}) }, 98));
  if (o.terms.includes('spares')) st.regions[o.region].parts += DEAL6.spareParts; if (o.terms.includes('tech')) f.know++;
  g.addXp(ORDER.xp * Math.min(12, o.n)); g.refit(o.region); g.bump(); tell(g, o, 'orderDone', 'warning', { days: Math.max(0, st.day - o.due) });
}
/** The depot with the most free places. */
export function depotFor(g: Game, r: RegionId): string { return g.state.depots.filter((d) => d.region === r).sort((a, b) => roomOf(g, b.id) - depotTrains(g, b.id) - (roomOf(g, a.id) - depotTrains(g, a.id)))[0]?.id ?? ''; }
function unit(g: Game, type: StockId, region: RegionId, depot: string, more: Partial<TrainUnit>, now: number): TrainUnit {
  const k = STOCK[type], st = g.state, id = `t${st.nextId++}`; return { id, region, type, gaugeMm: k.gauge ?? 1000, power: k.electric ? 'electric' : 'diesel', cars: k.cars, lengthM: k.cars * k.carM, axleLoadT: k.axleLoadT, builtYear: 2027, km: 0, condition: { ...firstCondition(st.seed, id), now, known: Math.round(now), seen: st.day }, depot, service: null, tenure: 'owned', status: 'spare', src: 'invented', ...more };
}

// ---- used and hired trains, refits, sales ----
export interface UsedOffer { key: string; type: StockId; n: number; built: number; price: number; condition: number; regauge: boolean; /** Whether it fits, check by check. */ fit: FitLine[] }
/** Trains that other railways sell. The list changes twice a year. */
export function usedOffers(g: Game, r: RegionId): UsedOffer[] {
  const st = g.state, half = Math.floor(st.day / USED.every), types = (Object.keys(PRICE) as StockId[]).filter((x) => !tooHeavy(g, r, x) && !STOCK[x].gauge && (!STOCK[x].electric || wireIn(g, r)));
  return Array.from({ length: USED.offers }, (_, i) => { const key = `${r}-${half}-${i}`, x = (k: string) => rand(st.seed, k, half, r + i), type = types[Math.floor(x('used-type') * types.length)], age = USED.age[0] + Math.floor(x('used-age') * (USED.age[1] - USED.age[0])), regauge = x('used-gauge') < 0.35, condition = Math.round(78 - age * 0.9 + x('used-cond') * 14); return { key, type, fit: fitUsed(g, r, type, regauge, x), n: 1 + Math.floor(x('used-n') * 4), built: 2027 + Math.floor(st.day / YEAR) - age, condition, regauge, price: round(PRICE[type]! * dearer(g) * (USED.price * (1 - (age - 13) * 0.025)) * (0.7 + condition / 200)) }; }).filter((o) => !st.fleet.sold.includes(o.key));
}
/** `all`: also the changes it could run without. */
export function buyUsed(g: Game, r: RegionId, key: string, all = true): Result {
  const st = g.state, o = usedOffers(g, r).find((x) => x.key === key); if (!o) return g.no('gone'); if (levelOf(st.player.xp).level < USED.from && !st.player.sandbox) return g.no('level', { n: USED.from }); if (o.fit.some((l) => l.state === 'no')) return g.no('unfit'); const kind = { type: o.type, maker: 'used' }, room = roomFor(g, kind), w = fitWork(o.fit, all), cost = (o.price + w.price) * o.n + startCost(g, r, kind); if (!room.ok) return room; if (st.regions[r].cash < cost) return g.no('noCash');
  g.pay(r, 'projects', 'used', cost); st.fleet.sold.push(key); st.fleet.coming.push({ day: st.day + USED.days + w.days, region: r, type: o.type, n: o.n, built: o.built, condition: o.condition, faults: USED.faults * w.faults, keep: USED.keep * w.keep }); g.choice(); return { ok: true };
}
/** Trains hired for a fixed term: cheaper by the month, and paid for whether they run or not. */
export function hireTrains(g: Game, r: RegionId, type: StockId, n: number): Result {
  if (!canBuy(type) || !(Number.isInteger(n) && n > 0 && n <= LEASE.max)) return g.no('sets', { max: LEASE.max }); if (tooHeavy(g, r, type)) return g.no('axle', { n: REGION_LIMIT[r]! }); const room = roomFor(g, { type }); if (!room.ok) return room; if (g.state.regions[r].cash < n * STOCK[type].leasePerMonth * 3) return g.no('noCash');
  g.pay(r, 'leases', 'term', n * STOCK[type].leasePerMonth * LEASE.factor); for (let i = 0; i < n; i++) g.state.trains.push(unit(g, type, r, depotFor(g, r), { builtYear: 2017 + Math.floor(g.state.day / YEAR), km: 700_000, tenure: 'leased', until: g.state.day + LEASE.years * YEAR }, 85)); g.refit(r); g.bump(); g.choice(); return { ok: true };
}
export const refitCost = (g: Game, t: TrainUnit) => round((PRICE[t.type] ?? 0) * REFIT.price * dearer(g));
export function refitTrain(g: Game, id: string): Result {
  const st = g.state, t = st.trains.find((x) => x.id === id); if (!t || t.tenure !== 'owned' || t.status === 'workshop' || t.status === 'retired' || !canBuy(t.type)) return g.no('notSpare'); if (t.refit !== undefined && st.day - t.refit < REFIT.again) return g.no('already'); const cost = refitCost(g, t); if (st.regions[t.region].cash < cost) return g.no('noCash');
  const own = shopFree(g); if (own) shopTrain(g, t, cost); else g.pay(t.region, 'projects', id, cost); t.status = 'workshop'; t.service = null; if (!own) t.back = st.day + Math.round(REFIT.days * (1 - holds(g, 'shop')) * DEAL6.knowShop ** Math.min(4, st.fleet.know)); t.refit = st.day; t.rebuild = true; g.refit(t.region); g.choice(); return { ok: true };
}
export const valueOf = (g: Game, t: TrainUnit) => round((PRICE[t.type] ?? 0) * OLD.sell * Math.max(0.05, 1 - ageOf(g, t) / OLD.life) * (t.condition.now / 100));
export function sellTrain(g: Game, id: string): Result { const st = g.state, t = st.trains.find((x) => x.id === id); if (!t || t.tenure !== 'owned' || t.service || t.status !== 'spare') return g.no('notSpare'); g.post(t.region, 'projects', valueOf(g, t), id); st.trains = st.trains.filter((x) => x !== t); g.choice(); return { ok: true }; }

// ---- wagons and coaches ----
export function carsNeeded(g: Game, r: RegionId, kind: 'wagon' | 'coach') { return sum(g.state.trains.filter((t) => t.region === r && t.tenure === 'leased' && !t.until && CARS6[kind].types.includes(t.type)).map((t) => t.cars)); }
export function buyCars(g: Game, r: RegionId, kind: 'wagon' | 'coach', n: number): Result { const k = CARS6[kind]; if (!k || !(Number.isInteger(n) && n > 0 && n <= 200)) return g.no('amount'); if (g.state.regions[r].cash < k.price * n) return g.no('noCash'); g.pay(r, 'projects', kind, k.price * n); g.state.fleet.cars[r][kind] += n; g.choice(); return { ok: true }; }

// ---- every day ----
/** What the fleet costs a month beyond the trains themselves; a credit when owned wagons replace hired ones. */
export function fleetPerMonth(g: Game, r: RegionId): number {
  const f = g.state.fleet; let n = 0;
  for (const k of ['wagon', 'coach'] as const) { const own = f.cars[r][k]; if (own) n += own * CARS6[k].keep - Math.min(own, carsNeeded(g, r, k)) * CARS6[k].hire; }
  if (f.outside) for (const d of g.state.depots) if (d.region === r) n += overOf(g, d.id) * DEPOT.outside;
  if (f.agency) n += CREW.agency * (Math.max(0, crewNeed(g, r) - f.crew[r].drivers) + Math.max(0, techsNeeded(g, r) - f.crew[r].techs));
  if (r === 'peninsula') { for (const p of PEOPLE) if (f.staff[p.post] === p.id) n += p.wage; if (g.state.help.fleet) n += FLEETHELP.perMonth; } return n;
}
export function fleetDay(g: Game) {
  const st = g.state, f = st.fleet; ordersDay(g);
  for (const c of f.coming) if (c.day <= st.day) { for (let i = 0; i < c.n; i++) st.trains.push(unit(g, c.type, c.region, depotFor(g, c.region), { builtYear: c.built, km: Math.round((2027 + st.day / YEAR - c.built) * 95_000), faults: c.faults ?? USED.faults, keep: c.keep ?? USED.keep, maker: c.maker ?? 'used' }, c.condition)); g.refit(c.region); g.bump(); g.alert('info', c.region, { key: 'alert.usedHere', args: { n: c.n, type: '@stock.' + c.type } }, { kind: 'fleet', id: '' }); }
  f.coming = f.coming.filter((c) => c.day > st.day);
  for (const t of st.trains) {
    if (t.back !== undefined && t.back <= st.day) { delete t.back; t.status = 'spare'; if (t.rebuild) { delete t.rebuild; t.condition = { now: REFIT.to, known: REFIT.to, seen: st.day }; t.renewed = Math.max(t.builtYear, 2027 + st.day / YEAR - 10); t.faults = faultsOf(t) * REFIT.faults; t.keep = (t.keep ?? 1) * REFIT.keep; } g.refit(t.region); g.bump(); g.alert('info', t.region, { key: 'alert.trainBack', args: { id: t.id.toUpperCase() } }, { kind: 'fleet', id: '' }); }
    // An inspector stops a train that has gone too long without care.
    else if (t.tenure === 'owned' && t.service && t.status === 'active' && t.condition.now < CHECK.floor) { t.status = 'workshop'; t.service = null; t.back = st.day + CHECK.stopDays; t.condition.now = Math.max(t.condition.now, 62); g.pay(t.region, 'repairs', t.id, CHECK.stopCost); g.refit(t.region); g.alert('warning', t.region, { key: 'alert.trainStopped', args: { id: t.id.toUpperCase(), days: CHECK.stopDays } }, { kind: 'fleet', id: '' }); }
  }
  const ended = st.trains.filter((t) => t.until !== undefined && t.until <= st.day); if (ended.length) { st.trains = st.trains.filter((t) => !ended.includes(t)); for (const r of new Set(ended.map((t) => t.region))) { g.refit(r); g.alert('info', r, { key: 'alert.leaseEnds', args: { n: ended.filter((t) => t.region === r).length } }, { kind: 'fleet', id: '' }); } g.bump(); }
  for (const w of f.works) if (w.day <= st.day && w.what === 'depot') { f.depots[w.at] = roomOf(g, w.at) + DEPOT.step; g.alert('info', w.region, { key: 'alert.depotDone', args: { name: g.graph.stations.get(st.depots.find((d) => d.id === w.at)!.station)!.name, n: f.depots[w.at] } }, { kind: 'fleet', id: '' }); }
  for (const r of REGS) { const c = f.crew[r]; for (const t of c.training) if (t.day <= st.day) c[t.kind === 'driver' ? 'drivers' : 'techs'] += t.n; c.training = c.training.filter((t) => t.day > st.day); }
  if (!isMonthEnd(st.day)) return;
  f.options = f.options.filter((o) => o.until > st.day);
  for (const r of REGS) {
    const c = f.crew[r], need = crewNeed(g, r), techs = techsNeeded(g, r), quit = econ(g).quit * (CREW.quitYear / 12) * (1 - holds(g, 'stay')); if (!need && !techs) continue;
    c.drivers = Math.max(0, Math.round((c.drivers - Math.min(c.drivers, need) * quit) * 10) / 10); c.techs = Math.max(0, Math.round((c.techs - Math.min(c.techs, techs) * quit) * 10) / 10);
    if (f.hire) { const soon = sum(f.orders.filter((o) => o.region === r && ['ship', 'build', 'test'].includes(o.stage) && o.left < CREW.driver.days).map((o) => o.n)); hireUp(g, r, 'driver', need * CREW.spare + soon * CREW.perSet * 0.5 - c.drivers); hireUp(g, r, 'tech', (techs + soon) * CREW.spare - c.techs); }
    else if (!f.agency && c.drivers < need && !training(g, r, 'driver')) g.alert('warning', r, { key: 'alert.noDrivers', args: { n: Math.ceil(need - c.drivers) } }, { kind: 'fleet', id: '' });
  }
  if (st.help.fleet) manage(g);
}
function hireUp(g: Game, r: RegionId, kind: 'driver' | 'tech', gap: number) { const n = Math.ceil(gap - training(g, r, kind)), rs = g.state.regions[r]; if (n > 0) { const last = g.state.player.lastChoice; hireCrew(g, r, kind, Math.min(200, Math.max(1, Math.min(n, Math.floor(rs.cash / CREW[kind].cost))))); g.state.player.lastChoice = last; } }
/** The fleet office: orders trains to replace hired ones, picks the lowest cost over the whole life, signs safe terms, and refits tired trains. */
function manage(g: Game) {
  const st = g.state, f = st.fleet;
  for (const r of REGS) {
    const cash = st.regions[r].cash;
    for (const o of f.orders.filter((x) => x.region === r)) { if (o.stage === 'bids') pickBid(g, o.id, bestBid(o).maker); if (o.stage === 'talks') { const b = o.bids.find((x) => x.maker === o.maker)!, t: string[] = []; for (const x of ['penalty', 'warranty', 'ringgit', 'spares']) if (termsNeed([...t, x]) <= b.bend) t.push(x); if (cash > FLEETHELP.keepCash / 2) sign(g, o.id, t); } }
    if (cash < REGION_BUDGET[r].creditLimit * 0.15) continue; const tired = st.trains.find((t) => t.region === r && t.tenure === 'owned' && t.status !== 'workshop' && canBuy(t.type) && t.condition.known !== null && t.condition.known < FLEETHELP.refitBelow && t.refit === undefined); if (tired && refitCost(g, tired) < cash * 0.2) refitTrain(g, tired.id);
    if (f.orders.some((o) => o.region === r) || st.factory.steady?.region === r || cash < FLEETHELP.keepCash) continue; const by = new Map<StockId, number>(); for (const t of st.trains) if (t.region === r && t.tenure === 'leased' && !t.until && canBuy(t.type)) by.set(t.type, (by.get(t.type) ?? 0) + 1);
    const top = [...by].sort((a, b) => b[1] - a[1])[0]; if (top && top[1] >= FLEETHELP.leasedFrom) startOrder(g, r, top[0], Math.min(8, top[1]), STOCK[top[0]].electric ? ['regen'] : []);
  }
}
export const bestBid = (o: Order) => [...o.bids].sort((a, b) => wholeLife(o.type, o.options, a, 30, o.model).total - wholeLife(o.type, o.options, b, 30, o.model).total)[0];
export const setFleet = (g: Game, what: 'hire' | 'outside' | 'agency' | 'help', on: boolean): Result => { if (what === 'help') g.state.help.fleet = on; else g.state.fleet[what] = on; g.choice(); return { ok: true }; };

/** The fleet as it is found on the first day, or in a save from before Milestone 6: enough room, drivers and technicians for what is there. */
export function newFleet(st: Pick<GameState, 'trains' | 'depots' | 'services'>): FleetState {
  const n = (id: string) => st.trains.filter((t) => t.depot === id && t.status !== 'retired').length, on = (r: RegionId) => st.trains.filter((t) => t.region === r && t.service && st.services.find((s) => s.id === t.service)?.status === 'running').length, own = (r: RegionId) => st.trains.filter((t) => t.region === r && t.tenure === 'owned' && t.status !== 'retired').length;
  const room = Object.fromEntries(st.depots.map((d) => [d.id, Math.max(DEPOT.min, Math.ceil(n(d.id) * DEPOT.spare))])), crew = (r: RegionId) => ({ drivers: Math.ceil(on(r) * CREW.perSet * CREW.spare), techs: Math.ceil(own(r) * CREW.techPerTrain * CREW.spare), training: [] });
  return { orders: [], options: [], coming: [], sold: [], works: [], depots: room, first: { ...room }, check: { peninsula: 1, sabah: 1, sarawak: 1 }, crew: { peninsula: crew('peninsula'), sabah: crew('sabah'), sarawak: crew('sarawak') }, staff: {}, cars: { peninsula: { wagon: 0, coach: 0 }, sabah: { wagon: 0, coach: 0 }, sarawak: { wagon: 0, coach: 0 } }, hire: true, agency: true, outside: true, know: 0, road: { list: [], coming: [], room: 30, spares: false }, volt: { regen: false, solar: {}, backup: {}, out: {}, did: {}, battery: {}, calm: false, fixed: -1 } };
}
