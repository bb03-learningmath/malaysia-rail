/**
 * ALL balance numbers live in this folder. Change them here, not in the simulation code.
 * Tags:  [S] sourced (see DATA.md)   [E] estimated   [I] invented for play
 * Money is Malaysian ringgit (RM). Times are minutes unless stated.
 */
import type { RegionId, StockId } from '../sim/types';

export const CALENDAR = {
  startYear: 2027,            // [S] the Pasir Gudang shuttle pause takes effect on 1 January 2027
  startMonth: 1,
  dayStart: 4 * 60,           // the service day shown on the map runs 04:00 to 28:00 (4 am next day)
  dayEnd: 28 * 60,
};

/** Rolling stock. Generic types, not real products. */
export const STOCK: Record<StockId, {
  name: string; maxKmh: number; stopPenaltyMin: number; capacity: number; seats: number;
  costPerTrainKm: number; leasePerMonth: number; electric: boolean; freight: boolean; cars: number;
}> = {
  // stopPenaltyMin = time lost braking, standing and accelerating at one stop. [E]
  // capacity 400 for the diesel shuttle is [S] (press report of up to 400 a train); others [E].
  commuterEmu: { name: 'Commuter electric set', maxKmh: 120, stopPenaltyMin: 1.6, capacity: 800, seats: 320, costPerTrainKm: 26, leasePerMonth: 330_000, electric: true,  freight: false, cars: 6 },
  expressEmu:  { name: 'Express electric set',  maxKmh: 140, stopPenaltyMin: 3.0, capacity: 312, seats: 312, costPerTrainKm: 30, leasePerMonth: 520_000, electric: true,  freight: false, cars: 6 },
  dieselLoco:  { name: 'Diesel locomotive and coaches', maxKmh: 100, stopPenaltyMin: 4.0, capacity: 400, seats: 400, costPerTrainKm: 34, leasePerMonth: 260_000, electric: false, freight: false, cars: 7 },
  shuttleDmu:  { name: 'Diesel shuttle set',    maxKmh: 90,  stopPenaltyMin: 2.2, capacity: 400, seats: 220, costPerTrainKm: 20, leasePerMonth: 170_000, electric: false, freight: false, cars: 4 },
  ruralRailcar:{ name: 'Rural railcar',         maxKmh: 60,  stopPenaltyMin: 2.0, capacity: 140, seats: 90,  costPerTrainKm: 11, leasePerMonth: 70_000,  electric: false, freight: false, cars: 2 },
  freightLoco: { name: 'Freight train',         maxKmh: 70,  stopPenaltyMin: 6.0, capacity: 0,   seats: 0,   costPerTrainKm: 48, leasePerMonth: 230_000, electric: false, freight: true,  cars: 12 },
};

export const TIMETABLE = {
  runningAllowance: 1.12,     // [E] slack added to the fastest possible running time
  headwayMin: 4,              // [E] shortest gap between two trains the same way on double track
  singleClearMin: 2,          // [E] time to release a single-track section after a train leaves it
  fallbackMaxKmh: { mainElectric: 110, mainDiesel: 80, branch: 50, sabah: 45 }, // [E] where the map has no speed limit
  turnroundMin: 15,           // [E] minimum layover at each end when counting train sets
  spareRatio: 0.12,           // [E] extra sets kept for maintenance
  sampleTripsMax: 90,         // most trips a day each way that the player can set
};

export const DEMAND = {
  operatingMinutes: 17 * 60,  // hours over which trips are spread when working out the wait
  /** Waiting: the first minutes feel long; beyond that people plan around the timetable, but a gap of hours still hurts. */
  waitWeightShort: 1.8,       // [E] weight on the first `waitShortCap` minutes of average wait
  waitShortCap: 10,           // [E]
  waitWeightLong: 0.33,       // [E] weight on every further minute of half-headway
  accessMin: 14,              // [E] walk or lift to the station
  egressMin: 10,              // [E]
  transferPenaltyMin: 12,     // [E] dislike of changing trains, on top of the wait
  valueOfTimePerHour: 14,     // [E] RM an hour, turns fares into minutes
  latePenaltyMin: 45,         // [E] minutes added when no train is on time (scales with lateness)
  crowdPenaltyMin: 20,        // [E] minutes added at 100% over seated capacity
  roadKmh: { short: 28, long: 82 },      // [E] door-to-door road speed at 0 km and at 150 km or more
  roadDetour: 1.25,           // [E] road distance / straight-line distance
  roadCostPerKm: 0.22,        // [E] RM a km for fuel, tolls and wear, shared between occupants
  roadFixedMin: 8,            // [E] parking and walking for a car trip
  logitPerMin: 0.036,         // [E] how sharply people react to a minute of extra cost
  railBias: 1.15,             // [E] built-in preference for road, in logit units
  /** Total travel between two places = gravityK * Pa^a * Pb^a / (km + kmOffset)^b */
  gravityK: 0.0105,           // calibrated; see tests/calibration.test.ts
  gravityA: 0.62,             // [E]
  gravityB: 1.18,             // [E]
  kmOffset: 6,                // [E]
  catchDecayKm: 1.7,          // [E] station pull falls by about 63% for every 1.7 km
  catchMaxKm: 8,              // [E] nobody further than this uses a station without a feeder bus
  minShare: 0.0004,           // shares below this are ignored, to save time
  /** How quickly riders react: share of the gap to the new level closed each month. */
  adjustPerMonth: 0.35,       // [E]
  noise: 0.03,                // [I] random monthly wobble
  /** Seasonal factors, January to December. [E] school holidays and festivals move each year. */
  season: [1.0, 1.03, 1.02, 0.98, 1.0, 1.02, 0.99, 1.03, 0.99, 0.98, 1.02, 1.08],
};

/** Extra pull of places that attract trips beyond their own residents. [E], judged by hand. */
export const ATTRACTION: Record<string, number> = {
  'KL Sentral': 5, 'Kuala Lumpur': 3, 'Bandar Tasik Selatan': 2.5, 'Mid Valley': 2.5, 'JB Sentral': 3.2,
  'Butterworth': 2.6, 'Ipoh': 1.8, 'Padang Besar': 1.8, 'Bukit Mertajam': 1.4, 'Alor Setar': 1.5,
  'Sungai Petani': 1.3, 'Seremban': 1.6, 'Gemas': 1.4, 'Tanjung Aru': 2.2, 'Beaufort': 1.8, 'Tenom': 1.5,
  'Pelabuhan Klang': 1.2, 'Klang': 1.3, 'Shah Alam': 1.3, 'Subang Jaya': 1.5, 'Kempas Baru': 0.5,
};

export const COSTS = {
  stationPerMonth: 38_000,    // [E] staff, power and cleaning at an ordinary station
  haltPerMonth: 7_000,        // [E]
  trackPerKmMonth: 9_500,     // [E] upkeep of one km of one track in passenger or freight use
  wirePerKmMonth: 2_200,      // [E] added per km where electrified
  reducedServiceSavings: 0,   // reserved for later milestones
  overheadShare: 0.10,        // [E] head office, as a share of all other running costs
  changeServiceFee: 25_000,   // [I] printing, crew briefing and notices when a timetable changes
  newServiceFee: 250_000,     // [I] route training and safety case for a new service on open track
};

/** Upkeep level chosen by the player: cost factor and what it does to track condition each month. */
export const MAINTENANCE = {
  low:    { label: 'Low',    cost: 0.6, drift: -1.6 },
  normal: { label: 'Normal', cost: 1.0, drift: 0 },
  high:   { label: 'High',   cost: 1.45, drift: 1.0 },
} as const;
export const CONDITION = {
  start: 78,                  // [I]
  settle: 78,                 // normal upkeep pulls condition gently towards this
  settleRate: 0.05,
  slowBelow: 60,              // trains start to lose time below this condition
  slowPerPoint: 0.008,        // extra running time per point below it
};

export const PUNCTUALITY = {
  base: 0.95,                 // [E]
  perConditionPoint: 0.004,   // lost per point of condition under 80
  perWaitShare: 0.55,         // lost per unit of (time held for other trains / running time)
  noise: 0.025,               // [I]
  monsoon: { peninsula: [0.04, 0.02, 0, 0, 0, 0, 0, 0, 0, 0.01, 0.04, 0.06], sabah: [0.03, 0.01, 0, 0, 0.01, 0.01, 0.01, 0.01, 0.03, 0.05, 0.05, 0.04], sarawak: [0.06, 0.04, 0.02, 0, 0, 0, 0, 0, 0, 0.01, 0.03, 0.06] } as Record<RegionId, number[]>,
};

export const FREIGHT = {
  // KTMB freight: RM96m and 1.3m tonnes in the first nine months of 2026 [S]. The rate below is set so
  // that the opening freight timetable earns about that, RM10.7m a month.
  revenuePerTrainKm: 74,      // calibrated
  workingDays: 26,
};

/** Each region has its own purse. Opening cash, grant and credit limits are invented. */
export const REGION_BUDGET: Record<RegionId, { cash: number; grantPerMonth: number; creditLimit: number }> = {
  peninsula: { cash: 120_000_000, grantPerMonth: 27_000_000, creditLimit: 400_000_000 }, // [I]
  sabah:     { cash: 8_000_000,   grantPerMonth: 2_900_000,  creditLimit: 30_000_000 },  // [I]
  sarawak:   { cash: 25_000_000,  grantPerMonth: 600_000,    creditLimit: 120_000_000 }, // [I]
};
export const LOAN = { annualRate: 0.048, step: 10_000_000, minStep: 1_000_000 }; // [E] near government-guaranteed borrowing

/** Fare limits in the service editor, RM. */
export const FARE_LIMITS = { baseMax: 20, perKmMax: 1 };
