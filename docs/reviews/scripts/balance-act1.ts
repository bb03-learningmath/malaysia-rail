/** Plays Act 1 with one or more strategies. Arguments: strategies (comma list or "list"), seeds (comma list), most days. */
import { LOAN } from '../../../src/config/balance';
import { runPlan, line, save, THREE, SIX, ok, M, type Plan } from './balance-lib';
import type { Game } from '../../../src/sim/game';

const cutLosers = (g: Game) => { if (g.state.day !== 35) return; for (const [id, b] of Object.entries(g.state.regions.peninsula.reports[0].byService)) if (b.fares < b.cost && id !== 'sh2') g.editService(id, { status: 'paused' }); };
const care = (on: boolean) => (g: Game) => { for (const r of ['peninsula', 'sabah'] as const) g.state.regions[r].autoCare = on; };
const mult = (g: Game, base: number, perKm: number) => { for (const s of [...g.services('peninsula')]) if (s.fare) g.editService(s.id, {}, { base, perKm }); };
const free = (g: Game, ids: string[]) => { for (const id of ids) ok(g.editService(id, {}, { base: 0, perKm: 0 })); };
/** Borrows ten million whenever cash is below thirty, and spends on trains everywhere. */
const splurge = (g: Game) => { const st = g.state; if (st.day === 3) for (const s of g.services('peninsula')) if (s.fare && s.status === 'running') g.editService(s.id, { tripsPerDay: Math.min(90, s.tripsPerDay * 2) }); while (st.regions.peninsula.cash < 30e6 && g.borrow('peninsula', LOAN.step).ok); };
export const PLANS: Record<string, Plan> = {
  /** Surveys the ground, takes the middle offer and applies for a station grant each year. */
  sensible: {},
  projectPlayer: { survey: false, grant: false },                       // choices of tests/play.ts
  cheapest: { bid: 0 }, dearest: { bid: 2 }, noSurvey: { survey: false }, cheapNoSurvey: { bid: 0, survey: false }, noGrant: { grant: false },
  hard: { hard: true }, hardBorrow: { hard: true, borrow: true }, hardSplurge: { hard: true, each: (g) => splurge(g) },
  nothing: { trips: 0, halts: [], buses: false, shelter: false, quests: 'none', review: 'ignore', skills: false },
  restartOnly: { halts: [], buses: false, shelter: false, quests: 'none', review: 'ignore', skills: false },
  hesitant: { startDay: 60, haltDay: 150, haltGap: 180, busDay: 400, trips: 6, routes: 1, consult: 'none', shelter: false },
  noHalts: { halts: [] },
  noHaltsTrim: { halts: [], review: 'trim' },
  trainsOnly: { buses: false, trips: 16 },
  busesOnly: { halts: [], trips: 2, busTrips: 20 },
  busesOnlyWithHalts: { trips: 2, busTrips: 20 },
  oneHalt: { halts: ['h-daya'] }, oneHaltAlam: { halts: ['h-alam'] }, oneHaltPutih: { halts: ['h-putih'] },
  oneByOne: { haltGap: 420 },
  inventedHalts: { halts: ['h-abad', 'h-melayu', 'h-larkin'], from: 'JB Sentral' },
  fromJB: { from: 'JB Sentral' }, fromJBnoHalts: { from: 'JB Sentral', halts: [] }, fromJBandShuttle: { from: 'JB Sentral', keepShuttle: true },
  fromKulai: { from: 'Kulai' }, fromKluang: { from: 'Kluang' }, fromTanjungPelepas: { from: 'Tanjung Pelepas' },
  sixHalts: { halts: SIX, from: 'JB Sentral' },
  skipTalks: { consult: 'skip' }, noOffers: { consult: 'none' }, fight: { consult: 'none', objections: 'press', court: 'fight' }, skipAndFight: { consult: 'skip', objections: 'press', court: 'fight' },
  maxFare: { fare: { base: 20, perKm: 1 } }, zeroFare: { fare: { base: 0, perKm: 0 } }, zeroFareAll: { start: (g) => mult(g, 0, 0) },
  /** Free travel on the four services in Johor and to it, no halts at all. The second one frees only the express from KL. */
  freeSouth: { halts: [], start: (g) => free(g, ['ex1', 'sh1', 'sh2', 'ec0']) }, freeExpress: { halts: [], start: (g) => free(g, ['ex1', 'sh2']) }, freeShuttleNoHalts: { halts: [], start: (g) => free(g, ['sh2']) }, halfExpress: { halts: [], start: (g) => { ok(g.editService('ex1', {}, { base: 3, perKm: 0.095 })); free(g, ['sh2']); } },
  trips90: { trips: 90 }, trips16: { trips: 16 }, trips12: { trips: 12 }, trips6: { trips: 6 }, trips4: { trips: 4 }, trips1: { trips: 1 },
  noQuests: { quests: 'decline' }, monthly: { quests: 'monthly' },
  lowUpkeep: { start: (g) => g.setUpkeep('peninsula', 'low') }, highUpkeep: { start: (g) => g.setUpkeep('peninsula', 'high') },
  noCare: { start: care(false) }, noCareLow: { start: (g) => { care(false)(g); g.setUpkeep('peninsula', 'low'); } },
  cutter: { each: cutLosers },
  splurge: { each: splurge },
  /** Closes the losing services away from Johor, which feed no riders to the branch. */
  cutterNorth: { each: (g) => { if (g.state.day === 35) for (const id of ['kv1', 'kv2', 'kv3', 'nk1', 'nk2', 'ex4', 'ec1', 'ec2', 'ec3', 'ec4', 'ec5']) g.editService(id, { status: 'paused' }); } },
  pauseMid: { each: (g) => { if (g.state.day === 500) ok(g.editService('sh2', { status: 'paused' })); if (g.state.day === 590) ok(g.editService('sh2', { status: 'running' })); } },
  lowThenNormal: { each: (g) => { if (g.state.day === 0) g.setUpkeep('peninsula', 'low'); if (g.state.day === 480) g.setUpkeep('peninsula', 'normal'); } },
  hesitantTrim: { startDay: 60, haltDay: 150, haltGap: 180, busDay: 400, trips: 6, routes: 1, consult: 'none', shelter: false, review: 'trim' }, hesitantIgnore: { startDay: 60, haltDay: 150, haltGap: 180, busDay: 400, trips: 6, routes: 1, consult: 'none', shelter: false, review: 'ignore' },
  trips7: { trips: 7 }, trips10: { trips: 10 }, trips20: { trips: 20 }, twoHalts: { halts: ['h-daya', 'h-alam'] },
  oneRoute: { routes: 1 }, noShelter: { shelter: false }, noSkills: { skills: false }, late: { startDay: 700, haltDay: 705 },
};
export default (args: string[]) => {
  if (args[0] === 'list') return console.log(Object.keys(PLANS).join(' '));
  for (const n of args[0].split(',')) for (const s of (args[1] ?? '1').split(',').map(Number)) {
    const t = Date.now(), r = runPlan(n, s, +(args[2] ?? 1300), PLANS[n]); save(`act1-${n}-${s}`, r); console.log(line(r), `[${Math.round((Date.now() - t) / 1000)}s]`);
  }
};
