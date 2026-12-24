/** Smaller checks: pace | swing | wipe | ignored | sensitivity | cashgate | ninety */
import { DEMAND, REGION_BUDGET } from '../../../src/config/balance';
import { ACT1 } from '../../../src/config/works';
import { accept } from '../../../src/sim/quests';
import { fresh, line, M, ok, play, runPlan } from './balance-lib';
const T: Record<string, () => void> = {
  /** Days on which the game would pause (warning or worse), and the longest stretch without one. */
  pace() {
    for (const seed of [1, 2, 3]) {
      const g = fresh(seed), stops: number[] = [], why: Record<string, number> = {}; let choices = 0, last = -1; const acts: number[] = [];
      while (g.state.act.won === null && g.state.day < 1500) { const d = g.state.day; play(g, {}); if (g.state.player.lastChoice === d && last !== d) { choices++; acts.push(d); last = d; } const a = g.endDay(false).filter((x) => x.level !== 'info'); if (a.length) stops.push(d); for (const x of a) why[x.msg.key] = (why[x.msg.key] ?? 0) + 1; }
      const gaps = (l: number[]) => l.slice(1).map((d, i) => [d - l[i], l[i], d]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([n, a, b]) => `${n} days (${a}-${b})`).join(', '), by = (l: number[]) => [0, 90, 180, 270, 360, 450, 540, 630, 720].map((q) => l.filter((d) => d >= q && d < q + 90).length).join(' ');
      console.log('s' + seed, 'won', g.state.act.won, '| days that pause', stops.length, 'longest gaps', gaps(stops), 'per 90 days', by(stops), '| days with a decision', choices, 'longest gaps', gaps(acts), 'per 90 days', by(acts), JSON.stringify(why));
    }
  },
  /** Cash within a month, because the grant arrives on day one. */
  swing() { const g = fresh(1); const out: number[] = []; for (let i = 0; i < 90; i++) { play(g, {}); g.endDay(false); out.push(M(g.state.regions.peninsula.cash)); } console.log('cash each day', out.join(' ')); },
  /** Any overdraft is paid off once the loan is at its limit. */
  wipe() {
    const g = fresh(1), p = g.state.regions.peninsula; const was = g.services('peninsula').map((s) => [s.id, s.tripsPerDay] as const); for (const [s, n] of was) if (g.service(s)!.fare && s !== 'sh2') g.editService(s, { tripsPerDay: Math.min(90, n * 3) });
    for (let i = 0; i < 600; i++) g.endDay(false); console.log('day 600 cash', M(p.cash), 'loan', M(p.loan)); while (g.borrow('peninsula', 10e6).ok); console.log('borrowed to the limit: cash', M(p.cash), 'loan', M(p.loan)); g.endDay(false); console.log('next day cash', M(p.cash), 'rescues', p.rescues, 'next grants', M(REGION_BUDGET.peninsula.grantPerMonth * 0.9), 'm a month');
  },
  /** Accept every request and never answer its questions. */
  ignored() { for (const seed of [1, 2, 3]) { const g = fresh(seed); let held = 0; for (let i = 0; i < 1500; i++) { for (const q of [...g.state.quests.offers]) accept(g, q.id); g.endDay(false); held = Math.max(held, ...g.state.faults.filter((f) => f.heldBy).map((f) => g.state.day - f.day), 0); } console.log('s' + seed, 'longest a fault was held open', held, 'days; open now', g.state.faults.filter((f) => f.heldBy).map((f) => `${f.kind} since day ${f.day}`).join(), 'quests waiting', g.state.quests.active.map((q) => q.id + '/' + q.stage).join(' ')); } },
  /** Whole games with one number changed in memory. */
  sensitivity() {
    const D = DEMAND as any, A = ACT1 as any; const runs: [string, any, string, number][] = [['gravityK x0.95', D, 'gravityK', D.gravityK * 0.95], ['gravityK x1.05', D, 'gravityK', D.gravityK * 1.05], ['adjustPerMonth 0.25', D, 'adjustPerMonth', 0.25], ['adjustPerMonth 0.5', D, 'adjustPerMonth', 0.5], ['target 450', A, 'target', 450], ['target 550', A, 'target', 550]];
    for (const [n, o, k, v] of runs) { const was = o[k]; o[k] = v; for (const s of [1, 2]) console.log(line(runPlan(n, s, 1500, {}))); o[k] = was; }
  },
  /** A line above target with an overdrawn account: does borrowing let it win? */
  cashgate() { for (const borrow of [false, true]) for (const s of [1, 2]) console.log(line(runPlan('trips20 borrow ' + borrow, s, 1200, { trips: 20, each: (g) => { if (borrow && g.state.regions.peninsula.cash < 0) g.borrow('peninsula', 10e6); } }))); },
  /** Trains and cost of the largest timetable on the shuttle. */
  ninety() { for (const n of [8, 12, 16, 20, 30, 45, 60, 90]) { const g = fresh(1); ok(g.editService('sh2', { status: 'running', tripsPerDay: n, firstDep: 330, lastDep: 1320 })); for (let i = 0; i < 59; i++) g.endDay(false); const r = g.state.regions.peninsula, b = r.reports.at(-1)!.byService.sh2; console.log('trips', n, 'trains', g.trainsOf('sh2').length, 'riders', Math.round(b.riders), 'income', M(b.fares), 'cost a month', M(b.cost), 'm; cash', M(r.cash), 'timetable ends', Math.round(Math.max(...g.forecast('peninsula').timetable.trains.filter((t) => t.service === 'sh2').map((t) => t.end)) / 60), 'h'); } },
};
export default (a: string[]) => { for (const k of a.length ? a : Object.keys(T)) { console.log('== ' + k); T[k](); } };
