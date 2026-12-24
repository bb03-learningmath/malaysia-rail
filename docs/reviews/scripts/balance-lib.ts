/** Shared parts of the balance review: loads the game, plays one strategy, records what happened. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { BUS } from '../../../src/config/works';
import { SITES } from '../../../src/data/sites';
import { stationsBetween, type Game } from '../../../src/sim/game';
import { cells, detail, fresh, net, open, places } from '../../../tests/world';
import { levelOf, lineBuses, lineRiders, lineServices, learn, onOffer, pointsLeft } from '../../../src/sim/progress';
import { answer, live, offer, propose, skipTalks, survey } from '../../../src/sim/projects';
import { askFund } from '../../../src/sim/finance';
import { accept, choose, decline, questOf, test } from '../../../src/sim/quests';
import { withStop } from '../../../src/ui/actions';
import type { MeasureId, ServiceSpec } from '../../../src/sim/types';

export { net, cells, open, places, detail, fresh };
export const OUT = process.env.BALANCE_OUT ?? '/tmp/balance';
export const id = (name: string) => net.stations.find((s: any) => s.name === name && s.playable).id as string;
export const M = (n: number) => Math.round(n / 1e5) / 10;
export const THREE = ['h-daya', 'h-alam', 'h-putih'], SIX = SITES.map((s) => s.id);

export interface Plan {
  /** Pasir Gudang service: trips each way (0 = leave it paused), day it starts, fares. */
  trips?: number; startDay?: number; fare?: { base: number; perKm: number };
  /** Start a new service from this station to Pasir Gudang instead of running the shuttle. */
  from?: string; keepShuttle?: boolean;
  halts?: string[]; haltDay?: number; haltGap?: number; callDelay?: number;
  buses?: boolean; routes?: number; busDay?: number; busTrips?: number; shelter?: boolean;
  /** none: no town hall and no measures. skip: also presses "skip talks". */
  consult?: 'good' | 'none' | 'skip'; objections?: 'redesign' | 'press'; court?: 'settle' | 'fight';
  quests?: 'sensible' | 'none' | 'monthly' | 'decline'; review?: 'keep' | 'trim' | 'ignore';
  /** Milestone 3. Offer taken from the builders (sorted by price), ground survey first, answer to bad ground, yearly grant application for stations, hard mode. */
  bid?: 0 | 1 | 2; survey?: boolean; ground?: 'pile' | 'drain'; grant?: boolean; hard?: boolean;
  /** Borrow ten million whenever the account is overdrawn. */
  borrow?: boolean;
  skills?: boolean; start?: (g: Game) => void; each?: (g: Game) => void;
}
export const ok = (r: { ok: boolean; why?: any }, what = '') => { if (!r.ok) throw new Error(`refused: ${what} ${JSON.stringify((r as any).why)}`); return r as any; };

/** One day of decisions. Uses only actions the panels offer. */
export function play(g: Game, o: Plan) {
  const st = g.state, trips = o.trips ?? 8, halts = o.halts ?? THREE, start = o.startDay ?? 2;
  if (st.day === 0) { st.player.hard = !!o.hard; o.start?.(g); }
  if (o.grant !== false && halts.length && st.day >= 5 && st.act.won === null && st.day - st.regions.peninsula.lastBid >= 365 && !st.regions.peninsula.bid) askFund(g, 'peninsula', 'stations');
  if (o.borrow) while (st.regions.peninsula.cash < 0 && g.borrow('peninsula', 10e6).ok);
  if (st.day === start && trips) {
    if (o.from) {
      ok(g.addService({ region: 'peninsula', stock: 'shuttleDmu', stops: stationsBetween(g.graph, id(o.from), id('Pasir Gudang'))!, tripsPerDay: trips, base: 1, perKm: 0.11 }), 'new service');
      if (o.keepShuttle) ok(g.editService('sh2', { status: 'running', tripsPerDay: trips, firstDep: 330, lastDep: 1320 }));
    } else ok(g.editService('sh2', { status: 'running', tripsPerDay: trips, firstDep: 330, lastDep: 1320 }, o.fare), 'restart');
  }
  halts.forEach((h, i) => { if (st.day === (o.haltDay ?? 5) + i * (o.haltGap ?? 0)) propose(g, 'halt', [h]); });
  for (const p of live(g)) if (p.kind === 'halt') {
    if (o.consult === 'skip') skipTalks(g, p.id);
    else if (o.consult !== 'none') {
      if (p.stage === 'talks' && !p.measures.includes('townHall')) offer(g, p.id, 'townHall');
      if (p.stage === 'submission') for (const x of p.groups) if (x.known && x.support < -8) offer(g, p.id, x.concern as MeasureId);
    }
    if (p.ask === 'objections') answer(g, p.id, o.objections ?? 'redesign'); if (p.ask === 'court') answer(g, p.id, o.court ?? 'settle'); if (p.ask === 'money') answer(g, p.id, 'retry');
    if (o.survey !== false && p.surveyed === false && p.stage === 'permits') survey(g, p.id);
    if (p.ask === 'tender') answer(g, p.id, `bid:${o.bid ?? 1}`); if (p.ask === 'ground') answer(g, p.id, o.ground ?? 'pile');
  }
  const mine = lineServices(g).filter((s) => s.status === 'running');
  for (const s of mine) for (const h of halts) if (g.graph.stations.has(h) && !s.stops.includes(h)) { const to = withStop(g, s.stops, h); if (to.length > s.stops.length) g.editService(s.id, { stops: to }); }
  const calls = [...new Set(mine.flatMap((s) => s.stops))].filter((x) => x === id('Pasir Gudang') || x === id('Kempas Baru') || x === id('JB Sentral') || halts.includes(x));
  if (o.buses !== false && st.day >= (o.busDay ?? 0) && st.day % 30 === 20) {
    const n = (s: string) => Math.min(BUS.tripsMax, o.busTrips ?? Math.max(1, Math.min(trips, g.trainsAt(s).trips)));
    for (const s of calls) if (st.buses.filter((b) => b.station === s).length < (o.routes ?? 3)) { const i = g.ideas(s)[0]; if (i) g.addBus(s, i, n(s), true); }
    for (const b of st.buses) if (!g.inStep(b)) g.editBus(b.id, { trips: n(b.station), timed: true });
  }
  if (o.shelter !== false && st.day % 30 === 25) for (const x of calls) if (!st.fit[x]?.shelter) propose(g, 'upgrade', [x], 'shelter');
  const mode = o.quests ?? 'sensible';
  for (const q of [...st.quests.offers]) if (q.id === 'review') { if (o.review !== 'ignore') accept(g, q.id); } else if (mode === 'decline') decline(g, q.id); else if (mode !== 'none') accept(g, q.id);
  for (const r of [...st.quests.active]) {
    const s = questOf(r.id).stages[r.stage]; if (s.type !== 'choice') continue;
    const can = s.choices.filter((x) => !x.needs || test(g, x.needs, r));
    const c = r.id === 'review' ? can.find((x) => x.id === (o.review === 'trim' ? 'trim' : 'keep')) : mode === 'monthly' ? can.find((x) => x.effects.some((e) => e.do === 'monthly')) ?? can[0] : can[0];
    if (c) choose(g, r.id, c.id);
  }
  if (o.skills !== false && pointsLeft(g) > 0) { const s = onOffer(g)[0]; if (s) learn(g, s.id); }
  o.each?.(g);
}

export interface Row { name: string; seed: number; days: number; won: number | null; level: number; low: number; lowDay: number; cash: number; loan: number; rescues: number; firstRed: number | null; firstRescue: number | null; riders: number; line: number; best: number; trust: number; steps: Record<string, number>; halts: Record<string, number>; months: any[]; stages: string[]; worst: number; takeovers: number; over: number | null; given: number; fund: number; sabah: any; sarawak: any }
/** Plays until Act 1 is won (or `past` days beyond that) or the days run out. */
export function runPlan(name: string, seed: number, days: number, o: Plan, past = 0): Row {
  const g = fresh(seed), st = g.state, pen = st.regions.peninsula, r: Row = { name, seed, days: 0, won: null, level: 1, low: Infinity, lowDay: 0, cash: 0, loan: 0, rescues: 0, firstRed: null, firstRescue: null, riders: 0, line: 0, best: 0, trust: 0, steps: {}, halts: {}, months: [], stages: [], worst: 0, takeovers: 0, over: null, given: 0, fund: 0, sabah: {}, sarawak: {} };
  for (let i = 0; i < days && (st.act.won === null || st.day <= st.act.won + past) && st.player.over === null; i++) {
    const was = pen.trouble; play(g, o); g.endDay(false);
    if (pen.trouble !== was) { r.stages.push(`${was}>${pen.trouble}@${st.day}`); r.worst = Math.max(r.worst, pen.trouble); if (pen.trouble === 4) r.takeovers++; }
    if (pen.cash < r.low) { r.low = pen.cash; r.lowDay = st.day; }
    if (pen.cash < 0) r.firstRed ??= st.day; if (pen.rescues) r.firstRescue ??= st.day;
    for (const s of st.act.done) r.steps[s] ??= st.day;
    for (const p of st.projects) if (p.kind === 'halt' && p.stage === 'done') r.halts[p.at] ??= st.day;
    const rep = pen.reports.at(-1);
    if (rep && rep.month >= r.months.length) { const n = lineRiders(g); r.best = Math.max(r.best, n); r.given += rep.totals.rescue ?? 0; r.fund += rep.totals.capitalGrant ?? 0; r.months.push({ m: rep.month, day: st.day, cash: M(rep.cashEnd), loan: M(pen.loan), line: Math.round(n), all: Math.round(rep.ridersPerDay), onTime: +rep.onTime.toFixed(2), lvl: levelOf(st.player.xp).level, xp: Math.round(st.player.xp), t: Object.fromEntries(Object.entries(rep.totals).map(([k, v]) => [k, M(v!)])), rescues: pen.rescues, sabah: M(st.regions.sabah.cash), buses: lineBuses(g).length, streak: st.act.streak }); }
  }
  const at = Object.values(st.trust);
  Object.assign(r, { days: st.day, won: st.act.won, level: levelOf(st.player.xp).level, cash: pen.cash, loan: pen.loan, rescues: r.stages.filter((x) => x.includes('>3')).length, over: st.player.over, riders: pen.reports.at(-1)?.ridersPerDay ?? 0, line: lineRiders(g), trust: at.length ? at.reduce((a, b) => a + b) / at.length : 50 });
  for (const k of ['sabah', 'sarawak'] as const) r[k] = { cash: M(st.regions[k].cash), rescues: st.regions[k].rescues };
  (r as any).quests = [...st.quests.past.map((q) => `${q.id}:${q.end}@${q.day}`), ...st.quests.active.map((q) => `${q.id}...${q.stage}`)];
  (r as any).projects = st.projects.filter((p) => p.kind === 'halt').map((p) => `${p.at} ${p.stage}${p.ask ? '?' + p.ask : ''} ${M(p.paid)}m ${p.log.map((l) => l.msg.key.slice(5)).join('>')}`);
  return r;
}
export function save(name: string, x: unknown) { mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${name}.json`, JSON.stringify(x, null, 1)); }
export const line = (r: Row) => `${r.name.padEnd(16)} s${r.seed} won ${String(r.won ?? '-').padStart(5)} /${r.days} lvl ${String(r.level).padStart(3)} low ${M(r.low)}m@${r.lowDay} end ${M(r.cash)}m loan ${M(r.loan)} resc ${r.rescues} takeovers ${r.takeovers}${r.over ? ' OVER@' + r.over : ''} grant ${M(r.fund)}m stages ${r.stages.slice(0, 8).join(' ') || '-'} red ${r.firstRed ?? '-'} line ${Math.round(r.line)} best ${Math.round(r.best)} all ${Math.round(r.riders)} trust ${Math.round(r.trust)} sabah ${r.sabah.cash}/${r.sabah.rescues} halts ${Object.values(r.halts).join(',')} steps ${Object.entries(r.steps).map(([k, v]) => k + ':' + v).join(' ')}`;
