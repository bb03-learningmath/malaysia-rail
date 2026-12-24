/** Balance numbers for Milestone 2: failures, maintenance, buses, projects, levels. Same tags as balance.ts: [S] [E] [I]. */
import type { FaultKind, MeasureId, RegionId, WorkType } from '../sim/types';

export const FAULTS = {
  /** Failures a year for one km of track (or one train) in condition `at`. Every `scale` points worse multiplies the risk by e. */
  at: 72, scale: 13,                       // [I]
  perKmYear: { track: 0.010, signals: 0.010, wire: 0.004, bridges: 0.006 }, // [I] set so the Peninsula sees two or three a month
  perTrainDay: 0.0012,                     // [I]
  rain: 45,                                // [I] a month's monsoon figure (see DELAY.monsoon) times this raises the risk at bridges and culverts
  floor: 0.03,                             // even a perfect asset keeps this share of the risk at `at`
  weakSpot: 700,                           // [I] extra risk at the one culvert whose drain was filled in
  weakKm: 1,                               // that culvert counts as one km
  /** days: repair time. cost: RM. blocks: no trains pass. slowMin: longest delay to a train passing. */
  kinds: {
    brokenRail: { days: 1, cost: 60_000, blocks: true, slowMin: 0 },
    signalFault: { days: 2, cost: 40_000, blocks: false, slowMin: 16 },
    wireDown: { days: 1, cost: 90_000, blocks: true, slowMin: 0 },
    washout: { days: 7, cost: 450_000, blocks: true, slowMin: 0 },
    flood: { days: 3, cost: 80_000, blocks: true, slowMin: 0 },
    landslide: { days: 5, cost: 300_000, blocks: true, slowMin: 0 },
    crossing: { days: 1, cost: 120_000, blocks: true, slowMin: 0 },
    trainFault: { days: 3, cost: 35_000, blocks: false, slowMin: 0 },
  } as Record<FaultKind, { days: number; cost: number; blocks: boolean; slowMin: number }>, // [E] days, [I] cost
  steady: { cost: 0.6, days: 2 },          // [I] the cheaper, slower repair
  noParts: 3,                              // [I] extra days when the store is empty
  after: 8,                                // condition points a repair gives back
  stranded: 45,                            // [E] minutes the broken-down train is stuck
  history: 730,                            // days that past failures are remembered
};
/** Replacement buses while a section is shut. */
export const REPLACEMENT = { keeps: 0.55, perRider: 9 };       // [E] share of riders who accept the bus; RM each
/** A shut line loses the habit of some riders every day. */
export const CLOSED_HABIT = 0.012;         // [I]

export const CREWS: Record<RegionId, { crews: number; parts: number; partsMax: number }> = { // [I]
  peninsula: { crews: 6, parts: 30, partsMax: 60 }, sabah: { crews: 2, parts: 8, partsMax: 16 }, sarawak: { crews: 0, parts: 0, partsMax: 0 },
};
export const PARTS = { price: 25_000, leadDays: 21, batch: 10 }; // [I]

/** Planned work on one section. gain: points added; to: raises the part to this value. */
export const WORKS: Record<WorkType, { fixed: number; perKm: number; crewDays: number; kmPerDay: number; parts: number; gain: number; to: number; track: boolean }> = { // costs [E], gains [I]
  inspect:    { fixed: 8_000,   perKm: 400,     crewDays: 1, kmPerDay: 25,  parts: 0, gain: 0,  to: 0,  track: false },
  routine:    { fixed: 20_000,  perKm: 12_000,  crewDays: 2, kmPerDay: 4,   parts: 1, gain: 10, to: 0,  track: true },
  preventive: { fixed: 60_000,  perKm: 55_000,  crewDays: 3, kmPerDay: 1.5, parts: 3, gain: 28, to: 0,  track: true },
  overhaul:   { fixed: 200_000, perKm: 320_000, crewDays: 7, kmPerDay: 0.8, parts: 8, gain: 0,  to: 95, track: true },
  drains:     { fixed: 25_000,  perKm: 5_000,   crewDays: 2, kmPerDay: 5,   parts: 0, gain: 0,  to: 0,  track: false },
  ultrasonic: { fixed: 20_000,  perKm: 2_500,   crewDays: 1, kmPerDay: 20,  parts: 0, gain: 0,  to: 0,  track: false },
  clearing:   { fixed: 15_000,  perKm: 4_000,   crewDays: 2, kmPerDay: 6,   parts: 0, gain: 0,  to: 0,  track: false },
};
/** Night work: trains run, but the gap is short. Weekend: shut on Saturday and Sunday. Full: shut until done. */
export const METHODS = { night: { days: 2.2, cost: 1.25 }, weekend: { days: 0.8, cost: 1.1 }, full: { days: 0.6, cost: 0.9 } }; // [I]
export const PROTECT = { days: 180, drains: 0.35, ultrasonic: 0.5, clearing: 0.5 }; // [I] how long these jobs help, and the risk left
export const MISREAD = 9;                  // [I] a routine inspection can miss up to this many points of damage

export const BUS = {
  kmh: 20, detour: 1.3,                    // [E]
  walkKmh: 5, stopWalkMin: 4,              // [E] average walk to a stop inside the area it serves
  stopReachKm: 1.2,                        // [E] people this near a stop count as served
  innerKm: 0.8,                            // nearer than this people walk to the station
  timedWait: 5, missHeadwayCap: 40,        // [E] minutes; a missed bus costs up to this long
  holdDefault: 3, holdMax: 20,             // [I]
  fare: 1, fareMax: 5,                     // [E]
  costPerKm: 4.6, vehiclePerMonth: 11_000, // [E] driver, fuel and upkeep; lease of one bus
  capacity: 50, layoverMin: 8,             // [E]
  tripsMax: 60, setup: 60_000, retime: 5_000, // [I]
  maxRoutes: 3,                            // a station has room for this many
  councilShare: 0.2,
};
export const ACCESS = {
  /** B: how fast people lose interest per felt minute. The same scale as walking (1.7 km at 5 km/h with 1.3 detour). */
  perMin: 1 / (1.7 * 15.6),
  gateSaveMin: 3.7,                        // [E] walk saved by people on the far side of the track
  shelterSaveMin: 1.6,                     // [E] waiting feels shorter
  bayWalkMin: 0.9, bayCoverMin: 1.5,       // [E] saved by bus riders only
};
export const UPGRADES: Record<'gate' | 'shelter' | 'busBay' | 'platform', { cost: number; days: number; upkeep: number }> = { // [I]
  gate: { cost: 400_000, days: 75, upkeep: 900 }, shelter: { cost: 250_000, days: 40, upkeep: 1_100 },
  busBay: { cost: 600_000, days: 70, upkeep: 700 }, platform: { cost: 1_500_000, days: 120, upkeep: 800 },
};
export const PLATFORM = { halt: 90, station: 160, step: 60, max: 280 }; // [E] metres
export const CARS = { min: 2, max: 12, step: 2, costPower: 0.8 };

export const PROJECTS = {
  /** Days per stage. Stage lengths are shorter than in life; see APPROVALS.md. */
  halt: { study: 45, talks: 40, submission: 60, display: 45, land: 50, permits: 25, tender: 20, build: 150, inspection: 14 }, // [I]
  loop: { study: 45, submission: 60, land: 40, permits: 25, tender: 20, build: 240, inspection: 21 },                         // [I]
  double: { study: 60, submission: 75, land: 60, permits: 25, tender: 25, build: 150, inspection: 21 },             // [I] building time also grows with length
  crossing: { permits: 30, tender: 15, build: 330, inspection: 14 },                                                // [I]
  cost: { study: 150_000, halt: 6_500_000, loop: 18_000_000, inspection: 40_000 },                                  // [I]
  spread: 0.13, shown: 0.15,               // [I] real spread of final costs, and the range shown to the player
  redesignDays: 40, courtDays: 120,        // [I]
  noTalks: -18,                            // [I] support lost by everyone when talks are skipped
  joint: 3,                                // most cases in one application
  monsoonSlow: 0.6,                        // [I] building progress on a day in the wet season
  loopMin: 40,                             // level that unlocks passing loops
};
/** What the agency can offer. Each one answers one kind of worry. Costs are per halt. */
export const MEASURES: Record<MeasureId, { cost: number; days: number; own: number; others: number }> = { // [I]
  townHall:  { cost: 20_000,  days: 10, own: 8,  others: 8 },
  noise:     { cost: 350_000, days: 0,  own: 34, others: 0 },
  flooding:  { cost: 280_000, days: 5,  own: 34, others: 2 },
  parking:   { cost: 200_000, days: 0,  own: 30, others: 2 },
  jobs:      { cost: 60_000,  days: 0,  own: 30, others: 1 },
  access:    { cost: 220_000, days: 5,  own: 32, others: 4 },
  compensation: { cost: 900_000, days: 0, own: 45, others: 3 },
  layout:    { cost: 30_000,  days: 7,  own: 12, others: 12 },
  move:      { cost: 90_000,  days: 30, own: 0,  others: 0 },
};

/** Levels. XP is measured in minutes of normal play, 100 XP a minute. */
/** The Peninsula fills the first third of the levels, Sabah opens with the second and Sarawak with the last. Sabah's existing trains run from the first day. */
export const REGION_LEVEL: Record<RegionId, number> = { peninsula: 1, sabah: 250, sarawak: 500 };
export const XP = {
  /** Minutes of good, steady play that a level takes at levels 0, 250, 500 and 750, with a straight line between them. Acts pay faster than that. */
  perMinute: 100, minutes: [3, 6, 9, 33], levels: 750,
  playMix: { dispatcher: 0.40, normal: 0.45, fast: 0.15 },    // [I] how a normal hour of play is split between speeds
  /** Monthly awards. */
  riders: 85, ridersAt: 45_000, ridersMax: 1.6,              // 85 for 45,000 riders a day, rising with the square root
  punctual: 70, punctualFrom: 0.75, punctualFull: 0.92,
  safe: 45,                                                    // a month without a line blocked for neglect
  idleDays: 120,                                               // no monthly awards after this long without a decision
  growth: 160,                                                 // for each doubling of a service's best month
  growthFrom: 5,                                               // riders a day a new service is measured from
  project: 350, upgrade: 60, promise: 120, quest: 400,
};
export const ACT1 = { target: 500, months: 3, reviewYears: 4, trimmedTarget: 320 }; // [I] target approved with the Milestone 2 previews
export const QUESTS = { maxOffers: 5, offerDays: 90, /** Days left when the player is reminded. */ remind: 7, /** Days from a good ending to a letter. */ letterDays: 60, cooldownYears: 10, gapDays: 21, repeatGap: 500 }; // [I]
/** Quiet days before somebody comes by, and the riders a day on the first line that are worth a word. */
export const LIFE = { quiet: 12, miles: [25, 50, 100, 150, 200, 250, 300, 400, 500] }; // [I]
export const DIESEL = { swing: 0.12, share: 0.35 }; // [I] yearly swing of the diesel price; share of diesel running cost that is fuel
