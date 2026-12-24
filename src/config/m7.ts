/** Balance numbers for Milestone 7: the train factory. Tags as in balance.ts: [S] [E] [I]. Sources are in DATA.md. */
import type { StockId } from '../sim/types';

/** The six stages. Stage 1 is the depot work that the agency has always done, so the first one to build is 2. */
export type WorksStage = 2 | 3 | 4 | 5 | 6;
/** cost: RM. [S] one real plant of this size cost about RM400 million; the parts add up to a little more. fixed: a month. people: most who can work there. [S] about 800 at the real plant. cars: most new cars a month. [S] 100 to 200 a year. */
export const STAGES: Record<WorksStage, { cost: number; days: number; fixed: number; people: number; cars: number; xp: number }> = { // [E] split over the stages
  2: { cost: 60_000_000, days: 240, fixed: 260_000, people: 160, cars: 0, xp: 1000 },
  3: { cost: 140_000_000, days: 360, fixed: 900_000, people: 460, cars: 9, xp: 1500 },
  4: { cost: 50_000_000, days: 200, fixed: 1_050_000, people: 520, cars: 10, xp: 1500 },
  5: { cost: 180_000_000, days: 480, fixed: 1_900_000, people: 900, cars: 14, xp: 2000 },
  6: { cost: 90_000_000, days: 240, fixed: 2_600_000, people: 950, cars: 15, xp: 2000 },
};
/** What must be there before a stage can be built. cars: new cars built; refurb: cars refurbished; tech: know-how, 0 to 100. */
export const NEED: Record<WorksStage, { level?: number; skill?: string; refits?: number; refurb?: number; cars?: number; tech?: number; suppliers?: number; lead?: boolean; partner?: boolean }> = { // [I]
  2: { level: 100, skill: 'strip', refits: 3 }, 3: { level: 350, skill: 'apprentices', refurb: 24, partner: true }, 4: { cars: 24 }, 5: { cars: 90, tech: 40, suppliers: 2 }, 6: { cars: 200, tech: 70, lead: true },
};
/** Places where it could stand. Every number from 0 to 1 is better when higher. Towns are real; the ratings are a rough reading of the map and are invented for play. */
export interface Site { station: string; land: number; port: number; power: number; skills: number; grant: number; homes: number }
export const SITES7: Site[] = [ // [I]
  { station: 'Kamunting', land: 1.0, port: 0.55, power: 0.75, skills: 0.65, grant: 0.24, homes: 0.7 },
  { station: 'Serendah', land: 1.35, port: 0.8, power: 0.95, skills: 0.95, grant: 0.12, homes: 1.2 },
  { station: 'Gemas', land: 0.85, port: 0.4, power: 0.6, skills: 0.4, grant: 0.32, homes: 0.4 },
  { station: 'Pasir Gudang', land: 1.25, port: 1, power: 0.95, skills: 0.8, grant: 0.14, homes: 1 },
  { station: 'Tanah Merah', land: 0.75, port: 0.2, power: 0.5, skills: 0.3, grant: 0.4, homes: 0.5 },
];
/** grantRel: change for each point of federal relations. port: extra cost of moving kits from the port at the worst site. power: extra fixed cost at the worst site. */
export const SITE = { grantRel: 0.002, grantMax: 0.45, port: 0.07, power: 0.3, train: [90, 210], quit: 0.6 }; // [I]

/** Ways to work with a foreign builder. share: the agency's part of cost, profit and votes. fee: part of the price of every train built with borrowed plans. teach: speed of learning. */
export type JointId = 'licence' | 'major' | 'even' | 'minor';
export const JOINT: Record<JointId, { share: number; fee: number; teach: number }> = { // [I]
  licence: { share: 1, fee: 0.075, teach: 0.55 }, major: { share: 0.7, fee: 0.045, teach: 0.9 }, even: { share: 0.51, fee: 0.04, teach: 1.15 }, minor: { share: 0.3, fee: 0.03, teach: 1.6 },
};
/** What each builder will agree to. */
export const JOINS: Record<string, JointId[]> = { norrvik: ['licence', 'minor'], hoshikawa: ['licence', 'even', 'minor'], longqiao: ['licence', 'major', 'even', 'minor'], taegang: ['licence', 'major', 'even'] }; // [I]
export const BUYOUT = { from: 5 as WorksStage, value: 1.15 }; // [I] price of the partner's part, against what it put in

export const MAKE = {
  wage: 5_800,                               // [E] RM a month for each worker, all costs in
  work: { refurb: 17, 3: 34, 4: 40, 5: 62, 6: 60 } as Record<'refurb' | WorksStage, number>, // [E] months of work for one car: about 800 people build 150 cars a year in full manufacturing
  first: 2.4, curve: 0.234, floor: 0.85,     // [E] each doubling of output takes 15% off the work; the first car takes 2.4 times the usual work
  firstRefurb: 1.6, otherType: 0.5,          // [I] cars of another type count half
  kit: 0.8, local: 0.8, early: 1.18, ripe: 0.84, ripeCars: 90, // [E] parts as a share of an imported train; what local parts cost at first and later
  refurbParts: 0.6,                          // [E] of the price of a refit
  ownLocal: 0.1,                             // [E] local content of plain assembly
  tech: 0.33, techSupplier: 4, techKnow: 6, techKnowMax: 24, // [I] know-how for each car, supplier and earlier contract with training
  young: 0.7, supplierFaults: 0.3,           // [I] more faults while the workers and the suppliers learn
  refurbCars: 6,                             // [I] refurbished cars a month at most
  hire: 9_000, hireMonth: 0.18, layoff: 2,   // [I] training a worker; most new people a month as a share of the full number; months of pay when people are let go
  quit: 0.006, idleQuit: 0.05, idleAt: 0.5, idleMonths: 2, // [I] a month
  sign: 0.2,                                 // [I] outside customers pay this much at the start and the rest as cars are finished
  keep: 2, most: 8,                          // [I] months of running costs held in the factory's own account: topped up below, paid out above
  goodwill: 3,                               // [I] with the federal government for each own order
};
/** Local suppliers. part: of all parts in a train. */
export const SUPPLIERS: Record<string, { part: number; cost: number; days: number; from: WorksStage }> = { // [I]
  seats: { part: 0.06, cost: 4_000_000, days: 200, from: 4 }, doors: { part: 0.07, cost: 6_000_000, days: 260, from: 4 }, cooling: { part: 0.08, cost: 8_000_000, days: 300, from: 4 },
  bogies: { part: 0.14, cost: 15_000_000, days: 420, from: 4 }, bodies: { part: 0.18, cost: 18_000_000, days: 420, from: 5 }, motors: { part: 0.15, cost: 24_000_000, days: 540, from: 6 },
};
/** Work for others. Every railway here is invented. */
export const BUYERS = ['Nusa Barat Railways', 'Suvarna Coast Lines', 'Meridian Transit', 'Andara Commuter', 'Lanta River Railway', 'Port Halden Metro']; // [I]
export const BIDS7 = {
  everyMonths: 3, minCars: 24, open: 90, answer: 45, sets: [4, 16], price: [0.84, 0.98], late: 0.0006, lateMax: 0.1, // [I]
  levels: { low: 0.93, mid: 1, high: 1.08 } as Record<string, number>, base: 0.42, perPrice: 3.2, track: 0.3, trackCars: 300, faults: 0.35, // [I] chance to win
  refurb: { cars: [6, 30], price: [0.9, 1.12] },     // [I] against the usual price of a refit
};
/** The own design: two strengths can be chosen. */
export const DESIGN7 = { cost: 70_000_000, days: 720, energy: 0.93, keep: 0.92, faults: 0.8, price: 1, picks: 2, focus: { light: { energy: 0.88 }, tough: { faults: 0.72 }, easy: { keep: 0.86 }, plain: { price: 0.95 } } as Record<string, { energy?: number; faults?: number; keep?: number; price?: number }>, afterDesign: 60 }; // [I] afterDesign: experience that starts again counts at least this many cars less
export const WORKSHELP = { perMonth: 22_000, months: 5, minShare: 0.35, suppliers: 90_000_000 }; // [I] the manager keeps this many months of work in the book
/** Steady orders: the agency orders the same small number of trains again and again. */
export const STEADY = { every: 180, sets: [1, 2, 3, 4, 6] }; // [I]
export const TYPES7: StockId[] = ['shuttleDmu', 'commuterEmu', 'expressEmu', 'ruralRailcar', 'regionalEmu']; // what the factory can build: trains with their own motors

export const ACT5 = { need: 4, profitMonths: 12 }; // [I]

// ---- Act 7: the layered network ----
export type Layer = 'intercity' | 'express' | 'regional' | 'commuter' | 'city' | 'bus';
/** What a service has to be to count for a layer, how many are wanted, and how often they should run each way. Modelled loosely on the layers of German-speaking countries. */
export const LAYERS: Record<Layer, { want: number; trips: number }> = { // [I]
  intercity: { want: 4, trips: 8 }, express: { want: 4, trips: 12 }, regional: { want: 6, trips: 14 }, commuter: { want: 3, trips: 48 }, city: { want: 4, trips: 100 }, bus: { want: 24, trips: 16 },
};
export const LAYER = { farKm: 170, nearKm: 55, spacing: 12, commuterKm: 130, onTime: 0.8, half: 0.45 }; // [I] spacing: km between stops of an express; half: what a line is worth when it misses the standard
export const TOWN_BELOW = 60_000;           // [I] people within 3 km: a smaller town
export const ACT7 = { need: 4, layers: 60, months: 6, towns: 0.6, hubs: 6, fitted: 2 }; // [I]
/** A season in which the player gives no orders. What happens, and on which day of it. */
export const FINAL = { days: 90, retry: 180, flood: [18, 52], late: 0.14, want: 0.86, repair: 0.35, freeze: [30, 75], quit: 0.08, quitDay: 45, pass: 60, least: 40, high: 75 }; // [I] repair: part of a month's costs, spread over the flood
export const TOPICS6 = ['money', 'ontime', 'care', 'trust', 'staff', 'safety', 'access'] as const;
/** Peak demand one way in an hour that suits each kind of line [E], for the comparison on screen. */
export const SUITS: Record<string, [number, number]> = { bus: [0, 1_500], brt: [600, 6_000], tram: [1_500, 12_000], sbahn: [2_500, 25_000], metro: [8_000, 45_000] };
export const THROUGH = { cost: 2_500_000, trust: 1 }; // [I] new timetables, signs and training when two trains become one line
/** Trains an hour each way that two tracks can carry when fast and slow trains share them, and when they do not. */
export const SHARED = { mixed: 10, alone: 24 }; // [E]
/** XP for passing the last test. */
export const FINAL_XP = 15_000; // [I]
