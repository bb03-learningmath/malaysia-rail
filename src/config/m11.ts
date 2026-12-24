/** Balance numbers for Milestone 11: good and bad years, goods trains past homes, the people who build, and winter closures on the coast. Same tags as balance.ts. Everything here is invented [I] unless marked. */
import type { LineId } from '../sim/types';

// ---- the economy ----
/** What a spell changes. Factors multiply; `rate` adds percentage points to the interest on loans; `deposit` is yearly interest on cash above `ECON.depositFrom`. */
export interface Fx { local: number; long: number; goods: number; build: number; pace: number; rate: number; deposit: number; diesel: number; pump: number; abroad: number; quit: number }
export const CALM_FX: Fx = { local: 1, long: 1, goods: 1, build: 1, pace: 1, rate: 0, deposit: 0, diesel: 1, pump: 1, abroad: 1, quit: 1 };
/** `cost` is paid once. `part` adds a share of what the agency owes. An answer replaces some of the numbers of its spell. */
export interface Answer { cost: number; part?: number; trust?: number; fx: Partial<Fx> }
export interface Spell { months: [number, number]; fx: Partial<Fx>; answers: Record<string, Answer> }
/** Each spell hurts in one place and helps in another. */
export const SPELLS: Record<string, Spell> = {
  boom: { months: [8, 13], fx: { local: 1.05, long: 1.1, goods: 1.12, build: 1.1, quit: 2 }, answers: { wages: { cost: 900_000, fx: { quit: 1 } }, extra: { cost: 1_200_000, fx: { long: 1.17 } } } },
  slump: { months: [8, 14], fx: { local: 0.94, long: 0.88, goods: 0.85, build: 0.88, rate: -0.8, quit: 0.5 }, answers: { tickets: { cost: 1_300_000, trust: 2, fx: { local: 0.99 } }, works: { cost: 600_000, fx: { build: 0.82 } } } },
  rates: { months: [9, 15], fx: { rate: 2, deposit: 0.02 }, answers: { fix: { cost: 150_000, part: 0.006, fx: { rate: 0 } } } },
  oil: { months: [6, 11], fx: { diesel: 1.4, pump: 1.2 }, answers: { hedge: { cost: 700_000, fx: { diesel: 1.1 } }, drivers: { cost: 800_000, fx: { local: 1.04 } } } },
  ringgit: { months: [7, 13], fx: { abroad: 1.14, long: 1.05 }, answers: { visitors: { cost: 500_000, fx: { long: 1.12 } }, stock: { cost: 900_000, fx: { abroad: 1.06 } } } },
  shortage: { months: [5, 9], fx: { pace: 0.82, goods: 1.06 }, answers: { depot: { cost: 1_100_000, fx: { pace: 0.95 } }, lorries: { cost: 400_000, fx: { goods: 1.13 } } } },
  trade: { months: [7, 12], fx: { goods: 0.82, build: 0.95 }, answers: { seek: { cost: 450_000, fx: { goods: 0.94 } } } },
};
export const ECON = {
  first: 14, every: 17, jitter: 6,           // months: the first spell can start here, then one about this often
  warn: 3, sure: 0.78,                       // months of warning, and how often the forecast comes true
  early: 0.7,                                // price of an answer that is taken during the warning
  depositFrom: 20_000_000,
};

// ---- goods trains past homes ----
export type PathId = 'day' | 'night' | 'loops' | 'apart';
export const PATHS = {
  night: { first: 1320, last: 1435, most: 6 }, // minutes after midnight; trips each way that fit
  loops: { each: 18_000_000, most: 3, days: 240, minKm: 9 }, // the longest single tracks without a passing place
  apart: { perKm: 34_000_000, days: 540, towns: 4 }, // [E] RM a km for a track round the largest towns on the way, with its bridges
  townKm: 2.5, townFrom: 1_500,              // [E] km past each station with this many people within 1 km
  walls: { perKm: 1_300_000, noise: 0.45 },
  noise: { day: 0.25, night: 1, apart: 0.05 }, // how much one train disturbs
  near: 0.18,                                // [E] share of the people within 1 km who hear it at home
  days: 8,                                   // sample days behind the minutes in the comparison
  trust: 0.09, trustMax: 1.6, quiet: 14,     // trust lost a month for each train at full noise; trains by day below `quiet` bother nobody
};

// ---- the people who build ----
export type Rule = 'none' | 'promise' | 'check';
export const RULES: Record<Rule, { cost: number; found: number; pay: number }> = { // part of the building price; chance a month and site that something wrong comes to light; part of the price paid to put it right
  none: { cost: -0.02, found: 0.05, pay: 0.05 }, promise: { cost: 0, found: 0.01, pay: 0.02 }, check: { cost: 0.01, found: 0.001, pay: 0.01 },
};
export const CREWS = {
  from: 45,                                  // level that opens a building crew of one's own
  batch: 20, most: 160,
  fair: { fee: 9_000, quit: 0.015, work: 1 }, cheap: { fee: 2_500, quit: 0.07, work: 0.75, found: 0.06 }, // RM a head for travel, papers and agents; share that leaves a month
  quota: { days: 150, federal: 12 },         // days until a quota is granted, and fewer with good federal relations
  wage: 2_900, homes: { basic: 350, good: 850 }, badHomes: 0.03, // RM a month each; more people leave poor rooms
  apprentices: { batch: 10, days: 365, wage: 1_500, most: 40 },
  pace: 0.15, save: 0.05,                    // building is this much faster and cheaper with a full crew
  back: 9_000, fine: 4_000, stop: 45, frozen: 365, federal: 6, trust: 3, // when unfair recruitment comes to light
  site: { stop: 40, federal: 4, trust: 3 },  // when a builder has cheated its workers
  goal: 18,                                  // good months until someone reaches a goal
};
/** People of the crew. Names and stories are invented. `job` and `goal` are texts. */
export const PEOPLE = ['gurung', 'gimbad', 'myat', 'osman'] as const;

// ---- winter on the coast ----
export const WINTER = { lines: ['endau', 'kuantan', 'coast'] as LineId[], months: [10, 11, 0] }; // [E] November to January, when the northeast monsoon is strongest
