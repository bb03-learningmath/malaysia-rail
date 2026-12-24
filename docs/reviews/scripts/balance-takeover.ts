/** The four money stages of Milestone 3 (needs 1ef52b0 or later): spender | never | comeback | milder | months | careful | debt | fares | method | survey | xp */
import { SOIL } from '../../../src/config/m3';
import { soilAt } from '../../../src/sim/building';
import { fundChance, outlook, split } from '../../../src/sim/finance';
import { levelOf } from '../../../src/sim/progress';
import { answer, live, propose, survey } from '../../../src/sim/projects';
import { pieceCost } from '../../../src/sim/station';
import type { Game } from '../../../src/sim/game';
import { fresh, id, M, ok } from './balance-lib';
const pass = (g: Game) => g.services('peninsula').filter((s) => s.fare && s.id !== 'sh2'), P = (g: Game) => g.state.regions.peninsula;
const triple = (g: Game) => { for (const s of pass(g)) g.editService(s.id, { tripsPerDay: Math.min(90, s.tripsPerDay * 3) }); };
const draw = (g: Game) => { while (P(g).cash < 0 && g.borrow('peninsula', 10e6).ok); };
/** Runs and notes every change of stage. */
function watch(g: Game, days: number, each?: (g: Game) => void) { const p = P(g), out: string[] = []; for (let i = 0; i < days && g.state.player.over === null; i++) { const was = p.trouble, c = p.loan; each?.(g); g.endDay(false); if (p.trouble !== was) out.push(`${was}>${p.trouble} day ${g.state.day} cash ${M(p.cash)} loan ${M(p.loan)}`); else if (p.loan < c - 1) out.push(`loan cut day ${g.state.day}`); } return out; }
const paid = (g: Game) => M(P(g).reports.reduce((a, r) => a + (r.totals.rescue ?? 0), 0));
const run3 = (g: Game) => M(P(g).reports.slice(-3).reduce((a, r) => a + split(r.totals).running, 0) / 3);
const CUTS: Record<string, (g: Game, was: (readonly [string, number])[]) => void> = {
  'change nothing': () => {},
  'opening timetable': (g, was) => { for (const [s, n] of was) g.editService(s, { tripsPerDay: n }); },
  'opening timetable, low upkeep': (g, was) => { CUTS['opening timetable'](g, was); g.setUpkeep('peninsula', 'low'); },
  'only paying expresses run': (g, was) => { CUTS['opening timetable'](g, was); for (const [s] of was) if (!['ex2', 'ex3'].includes(s)) g.editService(s, { status: 'paused' }); },
};
const T: Record<string, () => void> = {
  /** Triple trains for good, borrowing whenever overdrawn. */
  spender() { for (const hard of [false, true]) { const g = fresh(1); g.state.player.hard = hard; triple(g); const s = watch(g, 2200, draw); console.log(hard ? 'hard:' : 'normal:', 'stages', s.join(' | ')); console.log('  ended day', g.state.day, 'over', g.state.player.over, 'ministry paid RM', paid(g), 'm, cash', M(P(g).cash), 'loan', M(P(g).loan), 'rescue count', P(g).rescues, 'riders', Math.round(P(g).reports.at(-1)!.ridersPerDay)); } },
  /** The same without ever borrowing, then borrowing to the limit on day 600. */
  never() {
    for (const hard of [false, true]) { const g = fresh(1); g.state.player.hard = hard; triple(g); const s = watch(g, 900); console.log(hard ? 'hard:' : 'normal:', s.join(' | '), '; day', g.state.day, 'cash', M(P(g).cash), 'loan', M(P(g).loan), 'stage', P(g).trouble, 'over', g.state.player.over, 'add trains allowed', g.editService('kv1', { tripsPerDay: 50 }).ok, 'halt', JSON.stringify(propose(g, 'halt', ['h-daya']))); }
    const g = fresh(1); triple(g); watch(g, 600); const c = M(P(g).cash); while (g.borrow('peninsula', 10e6).ok); g.endDay(false); console.log('wipe: day 600 cash', c, 'after borrowing 400 next day', M(P(g).cash), 'loan', M(P(g).loan), 'stage', P(g).trouble, 'paid', M(P(g).entries.filter((e) => e.cat === 'rescue').reduce((a, e) => a + e.amount, 0)));
  },
  /** Triple trains until the rescue, then one way of saving. */
  comeback() { for (const from of ['rescue', 'takeover'] as const) for (const [n, cut] of Object.entries(CUTS)) for (const seed of [1, 2]) {
    const g = fresh(seed), was = pass(g).map((s) => [s.id, s.tripsPerDay] as const); triple(g); while (P(g).trouble < (from === 'rescue' ? 3 : 4) && g.state.day < 2500) { draw(g); g.endDay(false); } const at = g.state.day; cut(g, was); const s = watch(g, 1500, draw);
    console.log(`after ${from} (day ${at}), ${n}, s${seed}: ${s.map((x) => x.replace(/ cash.*/, '')).join(', ') || 'no change'}; end cash ${M(P(g).cash)} loan ${M(P(g).loan)} stage ${P(g).trouble} running a month ${run3(g)} paid ${paid(g)}`);
  } },
  /** After the rescue, two milder ways of saving that are kept up through a takeover. */
  milder() { for (const how of ['low upkeep kept on', 'worst losers paused, normal upkeep', 'express fare x0.9, normal upkeep'] as const) for (const seed of [1, 2]) {
    const g = fresh(seed), was = pass(g).map((s) => [s.id, s.tripsPerDay] as const); triple(g); while (P(g).trouble < 3) { draw(g); g.endDay(false); } CUTS['opening timetable'](g, was);
    if (how[0] === 'w') { const f = g.forecast('peninsula').demand.services; for (const s of pass(g)) if ((f[s.id]?.revenue ?? 0) * 30.4 < 0.5e6) g.editService(s.id, { status: 'paused' }); }
    if (how[0] === 'e') { const f = g.state.fares.find((x) => x.id === g.service('ex1')!.fare)!; f.base *= 0.9; f.perKm *= 0.9; g.bump(); }
    const s = watch(g, 1500, (x) => { draw(x); if (how[0] === 'l' && P(x).upkeep !== 'low') x.setUpkeep('peninsula', 'low'); });
    console.log(`${how}, s${seed}: ${s.map((x) => x.replace(/ cash.*/, '')).join(', ')}; end cash ${M(P(g).cash)} loan ${M(P(g).loan)} stage ${P(g).trouble} running a month ${run3(g)} riders ${Math.round(P(g).reports.at(-1)!.ridersPerDay)}`);
  } },
  /** Months of cash shown, day by day, on the opening railway. */
  months() { const g = fresh(1); const out: string[] = []; for (let i = 0; i < 795; i++) { g.endDay(false); if (i > 720) out.push(String(Math.round(outlook(g, 'peninsula').months))); } console.log(out.join(' ')); },
  /** The opening railway left alone, borrowing only when overdrawn, in hard mode: how long does it last? */
  careful() { for (const seed of [1, 2]) { const g = fresh(seed); g.state.player.hard = true; const yearly: string[] = []; const s = watch(g, 7300, (x) => { draw(x); if (x.state.day % 730 === 0 && x.state.day) { const o = outlook(x, 'peninsula'); yearly.push(`${M(P(x).cash)}/${M(P(x).loan)}/${run3(x)}/${Number.isFinite(o.months) ? Math.round(o.months) : 'inf'}`); } }); console.log('s' + seed, 'day', g.state.day, 'over', g.state.player.over, s.join(' | '), '; every 2 years cash/loan/running a month/months shown:', yearly.join(' ')); } },
  /** Works paid from borrowed money, then a takeover: how much debt disappears? With the reserve skill the cash itself can be parked. */
  debt() { const g = fresh(1), p = P(g); g.state.player.skills.push('reserve'); while (g.borrow('peninsula', 10e6).ok); while (g.useTool('reserveIn').ok); const was = pass(g).map((s) => [s.id, s.tripsPerDay] as const); console.log('parked', M(p.reserve)); triple(g); const s = watch(g, 700, (x) => { if (p.trouble === 4 && x.service('kv1')!.tripsPerDay > 20) CUTS['opening timetable, low upkeep'](x, was); }); console.log(s.join(' | '), '; day', g.state.day, 'cash', M(p.cash), 'reserve', M(p.reserve), 'loan', M(p.loan), 'ministry paid', paid(g), 'worth now', M(p.cash + p.reserve - p.loan), '(start 120)'); },
  /** What the ministry's 10% fare rise does to income. */
  fares() { for (const k of [1, 1.1, 1.21]) { const g = fresh(1); for (const f of g.state.fares) { f.base *= k; f.perKm *= k; } g.bump(); const d = g.forecast('peninsula').demand.services; console.log('all fares x', k, 'settled income a month RM', M(Object.values(d).reduce((a, x) => a + x.revenue, 0) * 30.4), 'm, riders', Math.round(Object.values(d).reduce((a, x) => a + x.riders, 0)), 'grant chance on day 0', fundChance(g, 'peninsula').toFixed(2)); } },
  /** Night work or closing, for a second footbridge: price, time and fare income lost while the works last. */
  method() { for (const name of ['Kempas Baru', 'KL Sentral']) for (const m of ['night', 'close'] as const) {
    const g = fresh(1), at = id(name); P(g).cash = 1e9; ok(propose(g, 'upgrade', [at], 'bridge', { method: m })); const p = live(g).find((x) => x.at === at)!; let start = 0, end = 0, lost = 0;
    const income = () => { g.bump(); return Object.values(g.forecast('peninsula').demand.services).reduce((a, x) => a + x.revenue, 0); };
    for (let i = 0; i < 900 && !end; i++) { if (p.ask) answer(g, p.id, p.ask === 'tender' ? 'bid:1' : 'pile'); if (p.stage === 'build' && !start) { start = g.state.day; const now = income(); p.method = undefined; const full = income(); p.method = m; g.bump(); lost = full - now; } g.endDay(false); if (p.stage === 'done') end = g.state.day; }
    console.log(name, m, 'paid RM', M(p.paid), 'm, building days', end - start, 'fares lost a day RM', Math.round(lost), '= RM', M(lost * (end - start)), 'm over the works');
  } },
  /** Does a ground survey pay? Same halt, same middle offer, on seeds where the ground is bad. */
  survey() { let seen = 0; for (let seed = 1; seed < 60 && seen < 4; seed++) { if (!SOIL[soilAt(seed, 'h-daya')].bad) continue; seen++; const out: string[] = [];
    for (const [how, look, fix] of [['survey', true, 'pile'], ['no survey, piles', false, 'pile'], ['no survey, drains', false, 'drain']] as const) { const g = fresh(seed); for (const s of pass(g)) g.editService(s.id, { status: 'paused' }); ok(propose(g, 'halt', ['h-daya'])); const p = live(g)[0]; while (p.stage !== 'done' && g.state.day < 1500) { if (look && p.surveyed === false && p.stage === 'permits') survey(g, p.id); if (p.ask) answer(g, p.id, p.ask === 'tender' ? 'bid:1' : p.ask === 'ground' ? fix : p.ask === 'objections' ? 'redesign' : p.ask === 'court' ? 'settle' : 'retry'); g.endDay(false); } out.push(`${how} RM${(p.paid / 1e6).toFixed(2)}m day ${g.state.day}`); }
    console.log('s' + seed, soilAt(seed, 'h-daya'), out.join(' | ')); } },
  /** Cheapest XP from works in Milestone 3. */
  xp() { const g = fresh(1), all = [...new Set(pass(g).flatMap((s) => s.stops))], list: [number, string][] = []; for (const s of all) for (const u of ['shelter', 'gate', 'busBay', 'moto', 'gates', 'cross', 'lifts', 'raise', 'comfort', 'shops', 'drainage', 'bridge'] as const) list.push([pieceCost(g, s, u).cost, u]); list.sort((a, b) => a[0] - b[0]); let sum = 0, n = 0; for (const [c] of list) { if (sum + c > 520e6) break; sum += c; n++; } console.log(list.length, 'works on sale; RM', M(sum), 'm buys', n, '=', n * 60, 'XP');
    while (g.borrow('peninsula', 10e6).ok); let made = 0; for (const s of all) for (const u of ['shelter', 'comfort', 'gates', 'gate'] as const) if (propose(g, 'upgrade', [s], u).ok) made++; const spent = 520 - M(P(g).cash); for (let i = 0; i < 110; i++) g.endDay(false); console.log(made, 'works for RM', Math.round(spent), 'm, level after 110 days', levelOf(g.state.player.xp).level); },
};
export default (a: string[]) => { for (const k of a.length ? a : Object.keys(T)) { console.log('== ' + k); T[k](); } };
