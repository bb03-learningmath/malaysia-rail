/** Balance numbers for Milestone 3: station works, building, money trouble, level crossings. Same tags as balance.ts: [S] [E] [I]. */
import type { Category, PieceId, RegionId, SoilId } from '../sim/types';

// ---- money ----
/** Running the railway, building things, or loans and rescues. */
export const PURSE: Record<Category, 'running' | 'building' | 'finance'> = {
  fares: 'running', support: 'running', share: 'running', land: 'running', freight: 'running', shops: 'running', grant: 'running', trains: 'running', leases: 'running', stations: 'running', track: 'running', overhead: 'running', changes: 'running', repairs: 'running', works: 'running', buses: 'running', quests: 'running', interest: 'running',
  projects: 'building', opening: 'finance', capitalGrant: 'building', loan: 'finance', repayment: 'finance', rescue: 'finance', reserve: 'finance', sandbox: 'finance', factory: 'finance',
};
export const TROUBLE = {                   // [I]
  warnMonths: 6,                           // a warning comes when cash would run out this soon
  extraRate: 0.015,                        // added to the loan rate during a squeeze and after
  smallWork: 1_000_000,                    // works up to this price may still start during a squeeze
  agreementMonths: 12, judgedOn: 3,        // a rescue is judged after a year, on the last three months
  healMonths: 12,                          // months in good order that win back one cut of the grant
  takeoverMonths: 12, debtForgiven: 0.5, fareRise: 1.1,
};
/** Grants for one purpose only. They are paid out as the works are. */
export const FUNDS: Record<'stations' | 'track' | 'access', { amount: Record<RegionId, number>; days: number }> = { // [I]
  stations: { amount: { peninsula: 30_000_000, sabah: 4_000_000, sarawak: 2_000_000 }, days: 75 },
  track:    { amount: { peninsula: 90_000_000, sabah: 14_000_000, sarawak: 6_000_000 }, days: 100 },
  access:   { amount: { peninsula: 8_000_000, sabah: 1_500_000, sarawak: 1_000_000 }, days: 60 },
};
export const FUND_RULES = { gap: 365, years: 3 }; // [I] one application a year for each region; unused money goes back after three years

// ---- stations ----
/** Price is for a national hub. Smaller stations pay the share in SIZES. place: where in the plan it can stand. fund: which grant can pay. */
export const PIECES: Record<PieceId, { cost: number; days: number; upkeep: number; place: 'plot' | 'cross' | 'hall'; fund: 'stations' | 'access'; hubOnly?: true; twoSides?: true }> = { // [I]
  moto:     { cost: 3_500_000,  days: 60,  upkeep: 9_000,  place: 'plot',  fund: 'access' },
  bridge:   { cost: 28_000_000, days: 480, upkeep: 14_000, place: 'cross', fund: 'stations', twoSides: true },
  gates:    { cost: 2_500_000,  days: 45,  upkeep: 9_000,  place: 'hall',  fund: 'stations' },
  cross:    { cost: 7_500_000,  days: 150, upkeep: 6_000,  place: 'hall',  fund: 'stations', hubOnly: true },
  lifts:    { cost: 11_000_000, days: 200, upkeep: 30_000, place: 'hall',  fund: 'access', twoSides: true },
  raise:    { cost: 9_000_000,  days: 160, upkeep: 0,      place: 'hall',  fund: 'access' },
  comfort:  { cost: 3_000_000,  days: 80,  upkeep: 16_000, place: 'hall',  fund: 'stations' },
  shops:    { cost: 4_000_000,  days: 90,  upkeep: 5_000,  place: 'plot',  fund: 'stations' },
  drainage: { cost: 5_000_000,  days: 100, upkeep: 4_000,  place: 'hall',  fund: 'stations' },
  // Small works. A halt pays about an eighth of these prices.
  sheet:      { cost: 160_000,   days: 21,  upkeep: 1_500,  place: 'hall', fund: 'access' },
  helpPoint:  { cost: 650_000,   days: 35,  upkeep: 9_000,  place: 'hall', fund: 'access' },
  boards:     { cost: 900_000,   days: 40,  upkeep: 3_000,  place: 'hall', fund: 'stations' },
  walks:      { cost: 3_200_000, days: 75,  upkeep: 4_000,  place: 'hall', fund: 'access' },
  cool:       { cost: 1_400_000, days: 45,  upkeep: 14_000, place: 'hall', fund: 'stations' },
  ramps:      { cost: 6_000_000, days: 130, upkeep: 3_000,  place: 'hall', fund: 'access', twoSides: true },
  passage:    { cost: 9_500_000, days: 210, upkeep: 12_000, place: 'hall', fund: 'access', twoSides: true },
  footpath:   { cost: 700_000,   days: 50,  upkeep: 6_000,  place: 'hall', fund: 'access', twoSides: true },
  busStation: { cost: 14_000_000, days: 240, upkeep: 26_000, place: 'hall', fund: 'access' },
};
export const SIZES = { halt: 0.12, local: 0.3, hub: 1 };                 // [I] share of the hub price
/** Land beside the station. Distances are along the platform, as a share of its length from the middle. */
export const PLOTS = [-0.46, -0.23, 0, 0.23, 0.46];
export const CROSSINGS_AT = [-0.05, 0.16, 0.36];                          // where a second footbridge can stand; the first is at -0.32
export const FLOW = {
  hallAt: -0.32,
  stairM: { halt: 2, local: 1.6, hub: 2.2 }, newStairM: 2.4, bridgeM: 4,  // [E] widths in metres
  perMetre: 50, perGate: 22,                                              // [E] people a minute; a source is still needed
  gates: { halt: 2, local: 3, hub: 5 }, moreGates: { halt: 2, local: 3, hub: 8 },
  moment: 4.5,                                                            // [E] people leaving the fullest train, against the average train
  pairFrom: 50,                                                           // [E] with this many trains a day each way, two arrive together
  changers: 0.1,                                                          // [E] share who change trains, before a month has been counted
  walkOut: 1, typical: 0.35,                                              // [E] minutes on foot; how much of the busiest queue an average person meets
  bridgeSaves: 0.8, crossSaves: 2.2,                                      // [E] minutes off the walk between trains
  shopsNarrow: 0.8,                                                       // [I] gates left when shops stand beside the hall
};
export const MOTO = { share: 0.16, slower: 0.3, park: 0.55, maxKm: 8, bays: { halt: 60, local: 150, hub: 400 }, walkM: 160 }; // [E] share of people near the line with a motorcycle to hand
export const PIECE_EFFECT = { comfort: 1.4, lifts: 1.025, raiseStop: 0.8, drainage: 0.55, rent: 0.16, rentNearHall: 1.6 }; // [E] minutes, share of people, share of stopping time, share of flood risk, RM a boarding
/** Closing part of a station makes the work quicker and cheaper, and keeps some riders away. */
export const STATION_METHOD = { night: { days: 1, cost: 1, riders: 0.98 }, close: { days: 0.5, cost: 0.82, riders: 0.82 } }; // [I]

// ---- building ----
/** Fictional firms. price, speed and care are factors; reliable is the chance that deliveries come on time. */
export const FIRMS = [                                                    // [I]
  { id: 'rantai', name: 'Rantai Biru Works',       price: 0.88, speed: 1.12, reliable: 0.55, quality: 78, local: false },
  { id: 'jejak',  name: 'Jejak Besi Civil',        price: 1.0,  speed: 1.0,  reliable: 0.8,  quality: 88, local: false },
  { id: 'payung', name: 'Payung Senja Track',      price: 1.12, speed: 0.84, reliable: 0.93, quality: 95, local: false },
  { id: 'tukang', name: 'Tukang Lembah',           price: 0.97, speed: 1.1,  reliable: 0.78, quality: 86, local: true },
  { id: 'kelah',  name: 'Kelah Merah Builders',    price: 0.93, speed: 0.95, reliable: 0.62, quality: 82, local: false },
] as const;
export const BUILD = {
  tenderDays: 20, bids: 3, spread: 0.06,                                  // [I]
  tenderFrom: 1_500_000,                                                  // station works above this price go to tender
  steps: [['ground', 0.2], ['foundation', 0.25], ['structure', 0.35], ['systems', 0.2]] as [string, number][], // share of the building time
  survey: { cost: 80_000, days: 12, priced: 0.05 },
  late: [18, 45],                                                         // days lost when materials come late
  pile: { cost: 0.14, days: 12 }, drain: { cost: 0.03, days: 70 },        // answers to bad ground
  localTrust: 4,
};
export const SOIL: Record<SoilId, { weight: number; bad: boolean }> = { firm: { weight: 0.5, bad: false }, fill: { weight: 0.2, bad: false }, soft: { weight: 0.2, bad: true }, peat: { weight: 0.1, bad: true } }; // [I]
/** Steel and cement move with the market. A supply contract fixes today's price. */
export const MATERIALS = { swing: 0.1, share: 0.45, contractDays: 730, fee: 150_000, partsOff: 0.12 }; // [I]

export const DOUBLE = {
  perKm: 13_000_000, fixed: 6_000_000, daysFixed: 150, daysPerKm: 14,      // [E] cost, [I] days
  minLevel: 45, slowMin: 3, closed: { days: 0.6, cost: 0.88 },             // [I]
};

// ---- level crossings ----
export const CROSSING = {
  perYear: 0.000012,                       // [I] collisions a year for one train a day and one unit of road traffic squared; set for three or four a year on the map
  road: [0, 1, 3, 10, 22, 40],             // [E] relative road traffic by class of road
  guard: { signs: 1, barriers: 0.18, bridge: 0 },                         // [E] share of the risk that is left
  barriersFrom: 3,                         // [E] roads of this class or busier are taken to have barriers already
  cost: { barriers: 900_000, bridge: 18_000_000 }, days: { barriers: 60, bridge: 330 }, // [I]
  trust: 4, repair: 120_000,
};
