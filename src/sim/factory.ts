/**
 * The agency's own train factory: where it stands, who shares it, who works there, what it builds and whether that pays.
 * It has its own account. Income counts as the work is done. The owners top the account up when it runs dry and share what is left over.
 */
import { STOCK } from '../config/balance';
import { ORDER, PRICE, REFIT } from '../config/m6';
import { BIDS7, BUYERS, BUYOUT, DESIGN7, JOINS, JOINT, MAKE, NEED, SITE, SITES7, STAGES, STEADY, SUPPLIERS, TYPES7, WORKSHELP, type JointId, type WorksStage } from '../config/m7';
import { isMonthEnd, monthIndex } from './calendar';
import { dearer, fx, makerOf, startOwn } from './fleet';
import type { Game, Result } from './game';
import { less } from './mastery';
import { levelOf } from './progress';
import { pick, rand } from './rng';
import type { FactoryState, Msg, RegionId, StockId, TrainBid, TrainUnit, WorksBook, WorksJob, WorksOffer } from './types';

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0), round = (n: number, to = 10_000) => Math.round(n / to) * to, MONTH = 365 / 12;
const book = (month: number): WorksBook => ({ month, income: 0, parts: 0, wages: 0, fixed: 0, fees: 0, other: 0, cars: 0, refurb: 0, used: 0 });
export const newFactory = (day = 0): FactoryState => ({ stage: 0, site: '', partner: '', joint: '', share: 1, theirs: 0, cash: 0, people: 0, target: 0, training: [], made: {}, refurb: 0, tech: 0, exports: 0, jobs: [], offers: [], suppliers: {}, now: book(monthIndex(day)), books: [], idle: 0, margin: 0.06, steady: null, design: null, worked: 0, able: 0 });
export const profitOf = (b: WorksBook) => b.income - b.parts - b.wages - b.fixed - b.fees - b.other;
/** Profit over the last months, building costs left out. */
export const profitLast = (g: Game, months = 12) => sum(g.state.factory.books.slice(-months).map(profitOf));
export const madeAll = (g: Game) => sum(Object.values(g.state.factory.made));
export const siteOf = (g: Game) => SITES7.find((s) => stationOf(g, s.station) === g.state.factory.site);
export const stationOf = (g: Game, name: string) => [...g.graph.stations.values()].find((s) => s.name === name && s.playable)?.id ?? '';
const ready = (g: Game, id: string) => { const s = g.state.factory.suppliers[id]; return !!s && s.due <= g.state.day; };
export const suppliersReady = (g: Game) => Object.keys(SUPPLIERS).filter((x) => ready(g, x));
/** Know-how, 0 to 100: from trains built, suppliers brought on, and earlier contracts that came with training. */
export const techOf = (g: Game) => Math.min(100, g.state.factory.tech + MAKE.techSupplier * suppliersReady(g).length + Math.min(MAKE.techKnowMax, MAKE.techKnow * g.state.fleet.know));
export const nextStage = (g: Game): WorksStage | null => { const s = g.state.factory.stage; return s === 6 ? null : s === 0 ? 2 : ((s + 1) as WorksStage); };

// ---- building it ----
export interface Need { key: string; now: number; need: number; ok: boolean; name?: string }
/** Everything a stage asks for, met or not. */
export function needsOf(g: Game, stage: WorksStage): Need[] {
  const k = NEED[stage], f = g.state.factory, p = g.state.player, free = p.sandbox, out: Need[] = [], add = (key: string, now: number, need: number, more: Partial<Need> = {}) => out.push({ key, now: Math.floor(now), need, ok: free || now >= need, ...more });
  if (k.level) { const l = levelOf(p.xp).level; add('level', stage === 3 && g.state.acts.won4 !== null ? Math.max(l, k.level) : l, k.level); } if (k.skill) add('skill', g.has(k.skill) ? 1 : 0, 1, { name: k.skill });
  // A contract that came with training counts as a track record too.
  if (k.refits) add('refits', g.state.trains.filter((t) => t.refit !== undefined).length + g.state.fleet.know * k.refits, k.refits); if (k.refurb) add('refurb', f.refurb + g.state.fleet.know * 8, k.refurb); if (k.cars) add('cars', madeAll(g), k.cars); if (k.tech) add('tech', techOf(g), k.tech); if (k.suppliers) add('suppliers', suppliersReady(g).length, k.suppliers);
  if (k.partner) out.push({ key: 'partner', now: f.partner ? 1 : 0, need: 1, ok: !!f.partner }); if (k.lead) out.push({ key: 'lead', now: Math.round(f.share * 100), need: 51, ok: f.share > 0.5 }); return out;
}
export const grantFor = (g: Game, station: string) => { const s = SITES7.find((x) => stationOf(g, x.station) === station); return s ? Math.min(SITE.grantMax, Math.max(0.05, s.grant + (g.state.relations.federal - 50) * SITE.grantRel)) : 0; };
/** What the whole stage costs, before grants and the partner's part. */
export const stageCost = (g: Game, stage: WorksStage, station: string) => round(STAGES[stage].cost * (0.7 + 0.3 * (SITES7.find((x) => stationOf(g, x.station) === station)?.land ?? 1)), 100_000);
/** Part of the bill that the agency does not pay: the grant, and the partner's part of the rest. The first workshop is the agency's alone. */
export const stageShare = (g: Game, stage: WorksStage, station: string) => { const x = grantFor(g, station); return stage === 2 ? x : x + (1 - x) * (1 - g.state.factory.share); };
export function cannotBuild(g: Game, stage: WorksStage, station: string): string | null {
  const f = g.state.factory; if (nextStage(g) !== stage) return 'worksOrder'; if (f.site ? f.site !== station : !SITES7.some((s) => stationOf(g, s.station) === station)) return 'gone'; return needsOf(g, stage).every((x) => x.ok) ? null : 'worksNeed';
}
/** Called when the builders and the inspector are done. */
export function openStage(g: Game, stage: WorksStage, station: string, paid: number) {
  const f = g.state.factory; f.stage = stage; f.site = station; if (stage > 2) f.theirs += round((paid * (1 - f.share)) / f.share);
  if (stage === 2) f.target = 60; else if (stage === 3) f.target = Math.max(f.target, 180); else if (stage === 5) f.target = Math.max(f.target, 380);
  g.addXp(STAGES[stage].xp);
}

// ---- partners ----
export function join(g: Game, maker: string, how: JointId): Result {
  const f = g.state.factory, m = makerOf(maker); if (!m || !JOINS[maker]?.includes(how)) return g.no('gone'); if (f.stage < 2) return g.no('worksOrder'); if (f.stage > 2 || g.state.projects.some((p) => p.kind === 'works' && p.stage !== 'done')) return g.no('worksPartner');
  f.partner = maker; f.joint = how; f.share = JOINT[how].share; g.choice(); return { ok: true };
}
export const buyoutCost = (g: Game) => round(g.state.factory.theirs * BUYOUT.value, 100_000);
export function buyOut(g: Game): Result { const f = g.state.factory; if (f.share >= 1 || f.stage < BUYOUT.from) return g.no('gone'); const n = buyoutCost(g); if (g.state.regions.peninsula.cash < n) return g.no('noCash'); g.pay('peninsula', 'factory', 'buyout', n); f.share = 1; f.theirs = 0; g.choice(); return { ok: true }; }

// ---- what a train costs to build ----
/** Work for one car against a trained shop. The first cars take far longer. */
export function learn(g: Game, type: StockId | 'refurb'): number {
  const f = g.state.factory; if (type === 'refurb') return Math.max(MAKE.floor, MAKE.firstRefurb * (f.refurb + 1) ** -MAKE.curve);
  const own = f.made[type] ?? 0, all = own + MAKE.otherType * (madeAll(g) - own), known = f.design?.done ? Math.max(all * 0.4, all - DESIGN7.afterDesign) : all; return Math.max(MAKE.floor, MAKE.first * (known + 1) ** -MAKE.curve);
}
export const workFor = (g: Game, type: StockId | 'refurb') => (type === 'refurb' ? MAKE.work.refurb : MAKE.work[Math.max(3, g.state.factory.stage) as WorksStage]) * learn(g, type) * less(g, 'shopfloor');
/** Share of the parts that come from inside the country. */
export const localContent = (g: Game) => (g.state.factory.stage < 3 ? 0 : MAKE.ownLocal + sum(suppliersReady(g).map((x) => SUPPLIERS[x].part)));
const listPrice = (g: Game, type: StockId) => ((PRICE[type] ?? 0) * dearer(g)) / STOCK[type].cars;
/** Local parts are dear until a supplier has made enough of them. */
const ripe = (g: Game, id: string) => { const u = Math.min(1, (g.state.factory.suppliers[id]?.cars ?? 0) / MAKE.ripeCars); return (MAKE.early + (MAKE.ripe - MAKE.early) * u) * less(g, 'suppliers'); };
export function partsFor(g: Game, type: StockId): number {
  const f = g.state.factory, m = makerOf(f.partner), p = listPrice(g, type), site = siteOf(g), here = suppliersReady(g), way = 1 + SITE.port * (1 - (site?.port ?? 0.5)), d = design(g);
  return p * d.price * (MAKE.kit * (1 - localContent(g)) * (m?.price ?? 1) * (m ? fx(g, m.cur) : 1) * way + MAKE.local * (MAKE.ownLocal + sum(here.map((x) => SUPPLIERS[x].part * ripe(g, x)))));
}
const design = (g: Game) => { const x = g.state.factory.design, out = { energy: 1, keep: 1, faults: 1, price: 1 }; if (x?.done) for (const k of x.focus) { const y = DESIGN7.focus[k]; for (const q of ['energy', 'keep', 'faults', 'price'] as const) out[q] *= y[q] ?? 1; } return out; };
export const feeOf = (g: Game) => (g.state.factory.design?.done ? 0 : JOINT[g.state.factory.joint as JointId]?.fee ?? 0);
export const fixedOf = (g: Game) => (g.state.factory.stage ? STAGES[g.state.factory.stage].fixed * (1 + SITE.power * (1 - (siteOf(g)?.power ?? 1))) + (g.state.help.works ? WORKSHELP.perMonth : 0) : 0);
/** Cars a month that the overheads are spread over when a price is worked out: what was built lately, but never less than a sixth of what the halls can do. */
export const pace = (g: Game) => { const f = g.state.factory; if (f.stage < 3) return 0; const b = f.books.slice(-12), max = STAGES[f.stage as WorksStage].cars; return Math.max(max / 6, b.length ? sum(b.map((x) => x.cars)) / b.length : max / 3); };
/** Everything that one car costs today. */
export function carCost(g: Game, type: StockId) { const parts = partsFor(g, type), wages = workFor(g, type) * MAKE.wage, fixed = fixedOf(g) / Math.max(1, pace(g)), before = parts + wages + fixed, fee = (before / (1 - feeOf(g))) * feeOf(g); return { parts, wages, fixed, fee, total: before + fee }; }
/** How good a train from the factory is today: like the partner's, or the own design, less what new hands and new suppliers get wrong. */
export function madeQuality(g: Game, type: StockId): { energy: number; keep: number; faults: number; life: number } {
  const f = g.state.factory, m = makerOf(f.partner), d = design(g), base = f.design?.done ? DESIGN7 : m ?? { energy: 1, keep: 1, faults: 1 }, here = suppliersReady(g), young = here.length ? sum(here.map((x) => 1 - Math.min(1, f.suppliers[x].cars / MAKE.ripeCars))) / here.length : 0;
  return { energy: base.energy * d.energy, keep: base.keep * d.keep, faults: base.faults * d.faults * (1 + MAKE.young * Math.max(0, learn(g, type) - 1)) * (1 + MAKE.supplierFaults * young), life: 30 };
}
export const canMake = (g: Game, type: StockId) => g.state.factory.stage >= 3 && TYPES7.includes(type);
export const setPrice = (g: Game, type: StockId) => round((carCost(g, type).total * (1 + g.state.factory.margin)) * STOCK[type].cars);

// ---- how fast ----
export const roomFor = (g: Game) => (g.state.factory.stage ? STAGES[g.state.factory.stage].people : 0);
/** New cars a month with today's people, within what the halls allow. */
export const rateOf = (g: Game, type: StockId, people = g.state.factory.people) => (g.state.factory.stage < 3 ? 0 : Math.min(STAGES[g.state.factory.stage as WorksStage].cars, people / workFor(g, type)));
const restOf = (j: WorksJob) => Math.max(0, j.cars - j.done);
/** Months of work in the order book for the people who are there now. */
export function backlog(g: Game, people = g.state.factory.people): number { const f = g.state.factory; return sum(f.jobs.map((j) => restOf(j) * workFor(g, j.kind === 'refurb' ? 'refurb' : j.type))) / Math.max(20, people); }
/** Days until a job of this size is done, after everything already in the book. */
export function daysFor(g: Game, type: StockId, cars: number, people = Math.max(g.state.factory.people, g.state.factory.target * 0.8, 20)): number {
  const f = g.state.factory, months = sum(f.jobs.filter((j) => j.kind !== 'refurb').map((j) => restOf(j) / Math.max(0.05, rateOf(g, j.type, people)))) + cars / Math.max(0.05, rateOf(g, type, people)); return Math.round(60 + months * MONTH * 1.1);
}
/** The factory's own answer to one of the agency's tenders. */
export function ownBid(g: Game, type: StockId, n: number, extras: number): TrainBid | null { return canMake(g, type) ? { maker: 'own', price: round(setPrice(g, type) * extras), days: daysFor(g, type, n * STOCK[type].cars), bend: 0, own: madeQuality(g, type) } : null; }

// ---- people ----
export function setPeople(g: Game, n: number): Result {
  const f = g.state.factory; if (!f.stage) return g.no('gone'); if (!(Number.isInteger(n) && n >= 0 && n <= roomFor(g))) return g.no('people', { max: roomFor(g) });
  const go = Math.floor(f.people + sum(f.training.map((t) => t.n))) - n; f.target = n;
  if (go > 0) { let left = go; for (const t of [...f.training].reverse()) { const x = Math.min(left, t.n); t.n -= x; left -= x; } f.training = f.training.filter((t) => t.n > 0); const k = Math.min(left, f.people); f.people -= k; spend(f, 'wages', k * MAKE.wage * MAKE.layoff); }
  g.choice(); return { ok: true };
}
const trainDays = (g: Game) => { const u = siteOf(g)?.skills ?? 0.5; return Math.round(SITE.train[1] + (SITE.train[0] - SITE.train[1]) * u); };
function hire(g: Game) {
  const f = g.state.factory; if (f.idle >= MAKE.idleMonths) return; // nobody signs on where there is nothing to do
  const n = Math.floor(Math.min(f.target - f.people - sum(f.training.map((t) => t.n)), Math.max(10, roomFor(g) * MAKE.hireMonth * (0.6 + 0.6 * (siteOf(g)?.skills ?? 0.5))))); if (n <= 0) return;
  f.training.push({ day: g.state.day + trainDays(g), n }); spend(f, 'other', n * MAKE.hire);
}

// ---- jobs ----
function spend(f: FactoryState, what: 'parts' | 'wages' | 'fixed' | 'fees' | 'other', n: number) { f.now[what] += n; f.cash -= n; }
/** Money arrives. It becomes income only as the work is done. */
function receive(f: FactoryState, j: WorksJob, n: number) { j.got += n; f.cash += n; }
export const payIn = (g: Game, order: string, n: number) => { const f = g.state.factory, j = f.jobs.find((x) => x.order === order); if (j) receive(f, j, n); else f.cash += n; };
export function addJob(g: Game, j: Pick<WorksJob, 'kind' | 'type' | 'n' | 'cars' | 'price' | 'due'> & Partial<WorksJob>): WorksJob {
  const f = g.state.factory, job: WorksJob = { id: `j${g.state.nextId++}`, name: '', done: 0, got: 0, ...j }; if (job.kind !== 'refurb' && f.design?.done) job.design = true; f.jobs.push(job); if (!job.order) receive(f, job, job.price * (job.train ? 1 : MAKE.sign)); return job;
}
/** Takes an order out of the book. What the customer has paid stays with the factory. */
export function dropJob(g: Game, order: string) { const f = g.state.factory, j = f.jobs.find((x) => x.order === order); if (!j) return; f.now.income += j.got - (j.price * j.done) / j.cars; f.jobs = f.jobs.filter((x) => x !== j); }
export function moveJob(g: Game, id: string): Result { const f = g.state.factory, i = f.jobs.findIndex((j) => j.id === id); if (i < 1) return g.no('gone'); const [j] = f.jobs.splice(i, 1); f.jobs.unshift(j); g.choice(); return { ok: true }; }
export const shopFree = (g: Game) => { const f = g.state.factory; return f.stage >= 2 && f.people >= 20 && sum(f.jobs.filter((j) => j.kind === 'refurb').map(restOf)) < MAKE.refurbCars * 6; };
/** The agency's own train comes in for a refit. */
export function shopTrain(g: Game, t: TrainUnit, price: number) { const f = g.state.factory; g.pay(t.region, 'projects', t.id, price); addJob(g, { kind: 'refurb', type: t.type, n: 1, cars: t.cars, price, due: g.state.day + REFIT.days, train: t.id }); t.back = g.state.day + 9999; f.idle = 0; }

/** One day in the halls. Refits and new trains each have their own hall, but share the people. */
function work(g: Game) {
  const f = g.state.factory; let able = f.people / MONTH; f.able += able; const all = able, room = { refurb: MAKE.refurbCars / MONTH, new: STAGES[f.stage as WorksStage].cars / MONTH };
  for (const j of [...f.jobs]) {
    if (able <= 1e-9) break; const kind = j.kind === 'refurb' ? 'refurb' : 'new', per = workFor(g, kind === 'refurb' ? 'refurb' : j.type), cars = Math.min(restOf(j), able / per, room[kind]); if (cars <= 0) continue;
    able -= cars * per; room[kind] -= cars; j.done += cars; f.now.income += (j.price / j.cars) * cars;
    if (kind === 'refurb') { spend(f, 'parts', (((PRICE[j.type] ?? 0) * REFIT.price * dearer(g)) / STOCK[j.type].cars) * MAKE.refurbParts * cars); f.now.refurb += cars; f.refurb += cars; }
    else {
      spend(f, 'parts', partsFor(g, j.type) * cars); spend(f, 'fees', feeOf(g) * (j.price / j.cars) * cars); f.now.cars += cars; f.made[j.type] = (f.made[j.type] ?? 0) + cars; f.tech = Math.min(100, f.tech + MAKE.tech * (JOINT[f.joint as JointId]?.teach ?? 0.5) * cars);
      for (const x of suppliersReady(g)) f.suppliers[x].cars += cars;
    }
    if (!j.order && !j.train) receive(f, j, (j.price * (1 - MAKE.sign) * cars) / j.cars);
    if (restOf(j) < 1e-6) finish(g, j);
  }
  f.worked += all - able;
}
function finish(g: Game, j: WorksJob) {
  const f = g.state.factory, st = g.state; j.done = j.cars; f.jobs = f.jobs.filter((x) => x !== j);
  if (j.train) { const t = st.trains.find((x) => x.id === j.train); if (t) t.back = st.day; return; } if (j.order) { const o = st.fleet.orders.find((x) => x.id === j.order); if (o) { o.left = 0; o.made = true; } return; }
  const late = Math.max(0, st.day - j.due), fine = round(j.price * Math.min(BIDS7.lateMax, BIDS7.late * late)); if (fine) spend(f, 'other', fine); if (j.kind === 'export') f.exports += j.n;
  g.addXp((j.kind === 'export' ? ORDER.xp * 2 : ORDER.xp) * Math.min(12, j.n)); tell(g, late ? 'jobLate' : 'jobDone', late ? 'warning' : 'info', { name: j.name, days: late });
}
const tell = (g: Game, key: string, level: 'info' | 'warning' = 'info', args: Msg['args'] = {}) => g.alert(level, 'peninsula', { key: 'alert.' + key, args }, { kind: 'fleet', id: 'works' });

// ---- work for others ----
export const partnerSaysNo = (g: Game) => g.state.factory.share < 0.5;
/** New chances every few months. Work from abroad comes only to a factory that has shown it can build. */
function offers(g: Game) {
  const st = g.state, f = st.factory, m = monthIndex(st.day), s = st.seed; f.offers = f.offers.filter((o) => o.until > st.day || o.bid); if (m % BIDS7.everyMonths) return;
  const x = (k: string) => rand(s, k, m), span = (r: number[], u: number) => r[0] + (r[1] - r[0]) * u, type = pick(TYPES7, s, 'w-type', m);
  if (f.offers.filter((o) => o.kind === 'refurb').length < 3) { const cars = Math.round(span(BIDS7.refurb.cars, x('w-cars'))); f.offers.push({ id: `w${st.nextId++}`, kind: 'refurb', type, name: pick(BUYERS, s, 'w-who', m), n: cars, cars, price: round(((PRICE[type]! * REFIT.price * dearer(g)) / STOCK[type].cars) * cars * span(BIDS7.refurb.price, x('w-price'))), until: st.day + BIDS7.open }); }
  if (f.stage >= 3 && madeAll(g) >= BIDS7.minCars) { const t2 = pick(TYPES7, s, 'x-type', m), n = Math.round(span(BIDS7.sets, x('x-n'))); f.offers.push({ id: `w${st.nextId++}`, kind: 'export', type: t2, name: pick(BUYERS, s, 'x-who', m), n, cars: n * STOCK[t2].cars, price: round(PRICE[t2]! * dearer(g) * n * span(BIDS7.price, x('x-price'))), until: st.day + BIDS7.open }); tell(g, 'exportOffer', 'info', { n }); }
}
export function takeWork(g: Game, id: string): Result { const f = g.state.factory, o = f.offers.find((x) => x.id === id && x.kind === 'refurb'); if (!o) return g.no('gone'); f.offers = f.offers.filter((x) => x !== o); addJob(g, { kind: 'refurb', type: o.type, name: o.name, n: o.n, cars: o.cars, price: o.price, due: g.state.day + Math.round(90 + (o.cars / 3) * MONTH) }); g.choice(); return { ok: true }; }
/** Chance to win an order from abroad: price first, then the track record and how reliable the trains are. */
export const winChance = (g: Game, o: WorksOffer, level: string) => Math.max(0.03, Math.min(0.92, BIDS7.base + BIDS7.perPrice * (1 - BIDS7.levels[level]) + BIDS7.track * Math.min(1, madeAll(g) / BIDS7.trackCars) + BIDS7.faults * (0.95 - madeQuality(g, o.type).faults)));
export function bidFor(g: Game, id: string, level: string): Result { const o = g.state.factory.offers.find((x) => x.id === id && x.kind === 'export'); if (!o || o.bid || !BIDS7.levels[level]) return g.no('gone'); if (partnerSaysNo(g)) return g.no('partnerNo', { name: makerOf(g.state.factory.partner)?.name ?? '' }); o.bid = { level, price: round(o.price * BIDS7.levels[level]), day: g.state.day + BIDS7.answer }; g.choice(); return { ok: true }; }
function answers(g: Game) {
  const f = g.state.factory; for (const o of f.offers.filter((x) => x.bid && x.bid.day <= g.state.day)) {
    f.offers = f.offers.filter((x) => x !== o); if (rand(g.state.seed, 'export', 0, o.id) < winChance(g, o, o.bid!.level)) { addJob(g, { kind: 'export', type: o.type, name: o.name, n: o.n, cars: o.cars, price: o.bid!.price, due: g.state.day + Math.round(daysFor(g, o.type, o.cars) * 1.2) }); tell(g, 'exportWon', 'warning', { name: o.name, n: o.n }); } else tell(g, 'exportLost', 'info', { name: o.name });
  }
}

// ---- suppliers, design, steady orders ----
export function growSupplier(g: Game, id: string): Result { const f = g.state.factory, k = SUPPLIERS[id]; if (!k) return g.no('gone'); if (f.stage < k.from) return g.no('worksStage', { n: k.from }); if (f.suppliers[id]) return g.no('already'); if (g.state.regions.peninsula.cash < k.cost * f.share) return g.no('noCash'); g.pay('peninsula', 'factory', id, k.cost * f.share); f.theirs += k.cost * (1 - f.share); f.suppliers[id] = { due: g.state.day + k.days, cars: 0 }; g.choice(); return { ok: true }; }
export function startDesign(g: Game, focus: string[]): Result { const f = g.state.factory; if (f.stage < 6) return g.no('worksStage', { n: 6 }); if (f.design) return g.no('already'); if (focus.length !== DESIGN7.picks || new Set(focus).size !== focus.length || focus.some((x) => !DESIGN7.focus[x])) return g.no('pickTwo', { n: DESIGN7.picks }); if (g.state.regions.peninsula.cash < DESIGN7.cost * f.share) return g.no('noCash'); g.pay('peninsula', 'factory', 'design', DESIGN7.cost * f.share); f.design = { focus, due: g.state.day + DESIGN7.days, done: false, from: madeAll(g) }; g.choice(); return { ok: true }; }
export const setMargin = (g: Game, n: number): Result => { if (!(n >= -0.05 && n <= 0.2)) return g.no('amount'); g.state.factory.margin = n; g.choice(); return { ok: true }; };
/** The same small order again and again keeps the halls busy. */
export function setSteady(g: Game, region: RegionId, type: StockId, n: number): Result { const f = g.state.factory; if (n && !canMake(g, type)) return g.no('gone'); if (n && !STEADY.sets.includes(n)) return g.no('amount'); f.steady = n ? { type, n, region, next: g.state.day } : null; g.choice(); return { ok: true }; }
export const setWorksHelp = (g: Game, on: boolean): Result => { g.state.help.works = on; g.choice(); return { ok: true }; };

/** The works manager: keeps the number of people in step with the book, takes refits when the halls are quiet, bids at a fair price and brings on suppliers one by one. */
function manage(g: Game) {
  const f = g.state.factory, last = g.state.player.lastChoice, max = roomFor(g), months = backlog(g, Math.max(40, f.target));
  if (months < WORKSHELP.months) { const o = f.offers.find((x) => x.kind === 'refurb'); if (o) takeWork(g, o.id); const e = f.offers.find((x) => x.kind === 'export' && !x.bid); if (e && !partnerSaysNo(g)) bidFor(g, e.id, months < 2 ? 'low' : 'mid'); }
  const want = Math.round(Math.min(max, Math.max(max * WORKSHELP.minShare, months > WORKSHELP.months * 1.6 ? f.target * 1.12 : months < 1.5 ? f.target * 0.94 : f.target))); if (Math.abs(want - f.target) > 4) setPeople(g, want);
  const next = Object.keys(SUPPLIERS).find((x) => f.stage >= SUPPLIERS[x].from && !f.suppliers[x]); if (next && g.state.regions.peninsula.cash > WORKSHELP.suppliers && Object.values(f.suppliers).every((s) => s.due <= g.state.day)) growSupplier(g, next); g.state.player.lastChoice = last;
}

// ---- every day ----
export function factoryDay(g: Game) {
  const st = g.state, f = st.factory; if (!f.stage) return;
  for (const t of f.training) if (t.day <= st.day) f.people += t.n; f.training = f.training.filter((t) => t.day > st.day);
  for (const [id, s] of Object.entries(f.suppliers)) if (s.due === st.day) tell(g, 'supplier', 'info', { name: '@sup.' + id }); if (f.design && !f.design.done && f.design.due <= st.day) { f.design.done = true; g.addXp(STAGES[6].xp); tell(g, 'designDone', 'warning'); }
  if (f.steady && f.steady.next <= st.day) { const s = f.steady; s.next = st.day + STEADY.every; if (startOwn(g, s.region, s.type, s.n)) tell(g, 'steadyWait', 'info'); }
  work(g); answers(g); if (isMonthEnd(st.day)) month(g);
}
function month(g: Game) {
  const st = g.state, f = st.factory, run = fixedOf(g), pay = (f.people + sum(f.training.map((t) => t.n)) * 0.6) * MAKE.wage; spend(f, 'wages', pay); spend(f, 'fixed', run);
  f.now.used = f.able ? f.worked / f.able : 0; f.worked = 0; f.able = 0; f.idle = f.now.used < MAKE.idleAt && f.people > 0 ? f.idle + 1 : 0;
  // Skilled people leave a quiet hall. Where few such people live, those who stay are loyal, but new ones are hard to find.
  f.people = Math.max(0, f.people * (1 - MAKE.quit * (1 + SITE.quit * (siteOf(g)?.skills ?? 0.5)) - (f.idle >= MAKE.idleMonths ? MAKE.idleQuit : 0))); if (f.idle === MAKE.idleMonths) tell(g, 'worksIdle', 'warning');
  hire(g); offers(g); if (st.help.works) manage(g);
  f.books.push(f.now); f.now = book(monthIndex(st.day) + 1); settle(g, run + pay);
}
/** The owners fill the account when it is empty and share what is left over, each by its part. Money that customers paid ahead is not profit and stays. */
function settle(g: Game, running: number) {
  const f = g.state.factory, ahead = sum(f.jobs.map((j) => Math.max(0, j.got - (j.price * j.done) / j.cars))), low = ahead * 0.5 + running * MAKE.keep, high = ahead + running * MAKE.most;
  if (f.cash < 0) { const n = low - f.cash; f.cash += n; g.pay('peninsula', 'factory', 'topup', n * f.share); }
  else if (f.cash > high && profitLast(g, 6) > 0) { const n = f.cash - high; f.cash -= n; g.post('peninsula', 'factory', n * f.share, 'dividend'); }
}
