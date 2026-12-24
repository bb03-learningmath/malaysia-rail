/**
 * ALL balance numbers live in this folder. Change them here, not in the simulation code.
 * Tags:  [S] sourced (see DATA.md)   [E] estimated   [I] invented for play
 * Money is Malaysian ringgit (RM). Times are minutes unless stated. Monthly amounts are spread over 30.4 days.
 */
import type { RegionId, StockId } from '../sim/types';

export const CALENDAR = {
  startYear: 2027,            // [S] the Pasir Gudang shuttle pause takes effect on 1 January 2027
  startMonth: 1,
  dayStart: 4 * 60,           // the service day shown on the map runs 04:00 to 28:00 (4 am next day)
  dayEnd: 28 * 60,
};

/** Real seconds for one game day. The player can switch between these at any time. */
export const SPEEDS = {
  dispatcher: 300,            // 5 minutes: every train is simulated one by one
  normal: 10,                 // about 1 hour a year
  fast: 2,                    // about 12 minutes a year
};
/** At Normal and Fast a day is too short to draw, so the map replays a sample day at this many timetable minutes a second. */
export const SAMPLE_MINUTES_PER_SECOND = 4;

/** Rolling stock. Generic types, not real products. Names are in src/i18n under "stock.". */
export const STOCK: Record<StockId, {
  maxKmh: number; stopPenaltyMin: number; capacity: number; seats: number; costPerTrainKm: number;
  leasePerMonth: number; keepPerMonth: number; electric: boolean; freight: boolean; cars: number; carM: number; axleLoadT: number;
  wearPer100k: number; builtFrom: number; builtTo: number; /** Track gauge in mm; 1000 if left out. */ gauge?: 1435;
}> = {
  // stopPenaltyMin = time lost braking, standing and accelerating at one stop. [E]
  // capacity 400 for the diesel shuttle is [S] (press report of up to 400 a train); others [E].
  // leasePerMonth is for extra trains; keepPerMonth is stabling and light upkeep of trains already owned. [E]
  // builtFrom/builtTo: range for the made-up build years of the opening fleet. [I]
  commuterEmu: { maxKmh: 120, stopPenaltyMin: 1.6, capacity: 800, seats: 320, costPerTrainKm: 26, leasePerMonth: 330_000, keepPerMonth: 95_000, electric: true,  freight: false, cars: 6, carM: 23, axleLoadT: 14, wearPer100k: 5, builtFrom: 2010, builtTo: 2013 },
  expressEmu:  { maxKmh: 140, stopPenaltyMin: 3.0, capacity: 312, seats: 312, costPerTrainKm: 30, leasePerMonth: 520_000, keepPerMonth: 140_000, electric: true,  freight: false, cars: 6, carM: 23, axleLoadT: 14, wearPer100k: 4, builtFrom: 2015, builtTo: 2025 },
  dieselLoco:  { maxKmh: 100, stopPenaltyMin: 4.0, capacity: 400, seats: 400, costPerTrainKm: 34, leasePerMonth: 260_000, keepPerMonth: 80_000,  electric: false, freight: false, cars: 7, carM: 20, axleLoadT: 20, wearPer100k: 7, builtFrom: 2003, builtTo: 2006 },
  shuttleDmu:  { maxKmh: 90,  stopPenaltyMin: 2.2, capacity: 400, seats: 220, costPerTrainKm: 20, leasePerMonth: 170_000, keepPerMonth: 50_000,  electric: false, freight: false, cars: 4, carM: 20, axleLoadT: 14, wearPer100k: 6, builtFrom: 2019, builtTo: 2021 },
  ruralRailcar:{ maxKmh: 60,  stopPenaltyMin: 2.0, capacity: 140, seats: 90,  costPerTrainKm: 11, leasePerMonth: 70_000,  keepPerMonth: 22_000,  electric: false, freight: false, cars: 2, carM: 18, axleLoadT: 11, wearPer100k: 9, builtFrom: 2005, builtTo: 2016 },
  coach:       { maxKmh: 90,  stopPenaltyMin: 2.0, capacity: 44, seats: 44, costPerTrainKm: 3.4, leasePerMonth: 17_000, keepPerMonth: 9_000, electric: false, freight: false, cars: 1, carM: 12, axleLoadT: 6, wearPer100k: 9, builtFrom: 2022, builtTo: 2026 },
  // A group of cableway cabins that leave together. [I]
  cabin:       { maxKmh: 22,  stopPenaltyMin: 0.5, capacity: 110, seats: 110, costPerTrainKm: 7, leasePerMonth: 26_000, keepPerMonth: 9_000, electric: false, freight: false, cars: 1, carM: 4, axleLoadT: 1, wearPer100k: 3, builtFrom: 2026, builtTo: 2027 },
  // For lines the agency builds itself, which are electric from the day they open. [E]
  regionalEmu: { maxKmh: 110, stopPenaltyMin: 1.7, capacity: 330, seats: 190, costPerTrainKm: 16, leasePerMonth: 185_000, keepPerMonth: 50_000, electric: true,  freight: false, cars: 3, carM: 21, axleLoadT: 13, wearPer100k: 5, builtFrom: 2016, builtTo: 2024 },
  electricLoco:{ maxKmh: 80,  stopPenaltyMin: 5.0, capacity: 0,   seats: 0,   costPerTrainKm: 18, leasePerMonth: 255_000, keepPerMonth: 68_000,  electric: true,  freight: true,  cars: 12, carM: 15, axleLoadT: 20, wearPer100k: 7, builtFrom: 2012, builtTo: 2022 },
  freightLoco: { maxKmh: 70,  stopPenaltyMin: 6.0, capacity: 0,   seats: 0,   costPerTrainKm: 21, leasePerMonth: 230_000, keepPerMonth: 70_000,  electric: false, freight: true,  cars: 12, carM: 15, axleLoadT: 20, wearPer100k: 7, builtFrom: 2003, builtTo: 2014 },
  // Only for a new standard-gauge line. [E]
  stdDmu:      { maxKmh: 160, stopPenaltyMin: 2.4, capacity: 420, seats: 260, costPerTrainKm: 25, leasePerMonth: 290_000, keepPerMonth: 80_000, electric: false, freight: false, cars: 4, carM: 24, axleLoadT: 17, wearPer100k: 5, builtFrom: 2024, builtTo: 2026, gauge: 1435 },
  stdFreight:  { maxKmh: 90,  stopPenaltyMin: 6.0, capacity: 0,   seats: 0,   costPerTrainKm: 27, leasePerMonth: 340_000, keepPerMonth: 90_000, electric: false, freight: true, cars: 16, carM: 16, axleLoadT: 25, wearPer100k: 6, builtFrom: 2024, builtTo: 2026, gauge: 1435 },
};

export const TIMETABLE = {
  runningAllowance: 1.12,     // [E] slack added to the fastest possible running time
  headwayMin: 4,              // [E] shortest gap between two trains the same way on double track
  singleClearMin: 2,          // [E] time to release a single-track section after a train leaves it
  fallbackMaxKmh: { mainElectric: 110, mainDiesel: 72, branch: 50, sabah: 45 }, // [E] where the map has no speed limit
  turnroundMin: 15,           // [E] minimum layover at each end when counting train sets
  spareRatio: 0.12,           // [E] extra sets kept for maintenance
  sampleTripsMax: 90,         // most trips a day each way that the player can set
};

export const DEMAND = {
  operatingMinutes: 17 * 60,  // hours over which trips are spread when working out the wait
  /** Waiting: the first minutes feel long; beyond that people plan around the timetable, but a gap of hours still hurts. */
  waitWeightShort: 1.8,       // [E] weight on the first `waitShortCap` minutes of average wait
  waitShortCap: 10,           // [E]
  waitWeightLong: 0.56,       // [E] weight on every further minute of half-headway
  accessMin: 14,              // [E] walk or lift to the station
  egressMin: 10,              // [E]
  changeMin: 4,               // [E] walking time between platforms when changing
  transferPenaltyMin: 12,     // [E] dislike of changing trains, on top of the wait
  valueOfTimePerHour: 14,     // [E] RM an hour, turns fares into minutes
  expressMinute: 0.62,        // [E] how long a minute feels in a reserved seat on a fast train, against 1 on other trains
  peakShare: { express: 1.1, frequent: 2.2, sparse: 1.2 }, // [E] load of the busiest train against the all-day average
  latePenaltyMin: 45,         // [E] minutes added when no train is on time (scales with lateness)
  crowdPenaltyMin: 20,        // [E] minutes added at 100% over seated capacity
  roadKmh: { short: 28, long: 82 },      // [E] door-to-door road speed at 0 km and at 150 km or more
  roadDetour: 1.25,           // [E] road distance / straight-line distance
  roadCostPerKm: 0.22,        // [E] RM a km for fuel, tolls and wear, shared between occupants
  roadFixedMin: 8,            // [E] parking and walking for a car trip
  logitPerMin: 0.0238,        // [E] how sharply people react to a minute of extra cost
  /** Total travel between two places = gravityK * Pa^a * Pb^a / (km + kmOffset)^b */
  gravityK: 0.086,            // calibrated; see tests/calibration.test.ts
  /** travel: how much people travel compared with the Peninsula. railBias: built-in preference for road, in logit units. Calibrated. */
  region: { peninsula: { travel: 1, railBias: 1.9 }, sabah: { travel: 1.9, railBias: -2.45 }, sarawak: { travel: 1.9, railBias: -1.2 } } as Record<RegionId, { travel: number; railBias: number }>,
  gravityA: 0.5,              // [E]
  gravityB: 0.9,              // [E]
  kmOffset: 6,                // [E]
  catchDecayKm: 1.7,          // [E] station pull falls by about 63% for every 1.7 km
  catchMaxKm: 8,              // [E] nobody further than this uses a station without a feeder bus
  minShare: 0.0004,           // shares below this are ignored, to save time
  /** How quickly riders react: share of the gap to the new level closed in 30 days. */
  adjustPerMonth: 0.35,       // [E]
  noise: 0.06,                // [I] random daily wobble
  /** Monday to Sunday. [E] */
  weekdayCommuter: [1.12, 1.1, 1.1, 1.12, 1.16, 0.78, 0.62],
  weekdayLong: [0.95, 0.85, 0.85, 0.95, 1.2, 1.1, 1.1],
  /** Seasonal factors, January to December. [E] school holidays and festivals move each year. */
  season: [1.0, 1.03, 1.02, 0.98, 1.0, 1.02, 0.99, 1.03, 0.99, 0.98, 1.02, 1.08],
};

/** Extra pull of places that attract trips beyond their own residents. [E], judged by hand. */
export const ATTRACTION: Record<string, number> = {
  'KL Sentral': 5, 'Kuala Lumpur': 3, 'Bandar Tasik Selatan': 2.5, 'Mid Valley': 2.5, 'JB Sentral': 1.2,
  'Butterworth': 2.6, 'Ipoh': 1.8, 'Padang Besar': 1.8, 'Bukit Mertajam': 1.4, 'Alor Setar': 1.5,
  'Sungai Petani': 1.3, 'Seremban': 1.6, 'Gemas': 1.4, 'Tanjung Aru': 2.2, 'Beaufort': 1.8, 'Tenom': 1.5,
  'Pelabuhan Klang': 1.2, Kundasang: 4, 'Senai Airport': 1.7, Desaru: 1.6, 'Klang': 1.3, 'Shah Alam': 1.3, 'Subang Jaya': 1.5, 'Kempas Baru': 0.5,
};

export const COSTS = {
  stationPerMonth: 38_000,    // [E] staff, power and cleaning at an ordinary station
  haltPerMonth: 7_000,        // [E]
  smallStationPeople: 6_000,  // [E] a station with fewer people than this within 3 km is unstaffed and costs the same as a halt
  trackPerKmMonth: 9_500,     // [E] upkeep of one km of one track in passenger or freight use
  wirePerKmMonth: 2_200,      // [E] added per km where electrified
  overheadShare: 0.10,        // [E] head office, as a share of all other running costs
  changeServiceFee: 25_000,   // [I] printing, crew briefing and notices when a timetable changes
  newServiceFee: 250_000,     // [I] route training and safety case for a new service on open track
};

/** Upkeep level chosen by the player: cost factor, and the condition that assets drift towards. */
export const MAINTENANCE = {
  low:    { cost: 0.6,  settle: 42 },
  normal: { cost: 1.0,  settle: 78 },
  high:   { cost: 1.45, settle: 92 },
} as const;
export const CONDITION = {
  startMin: 62, startMax: 92, // [I] opening condition of each asset is drawn from this range
  driftPerDay: 0.0022,        // [E] share of the gap to the settling point closed each day (about half in 10 months)
  wearPerTrain: 0.00009,      // [E] points lost for each train a day with a 14-tonne axle load
  wetWear: 0.2,               // [E] points lost a day, times the monsoon figure below
  slowBelow: 60,              // trains start to lose time on a section below this
  slowPerPoint: 0.008,        // extra running time per point below it
  inspectEvery: 90,           // [E] days between routine inspections of one asset
  neverInspected: 0.12,        // [I] share of assets with no inspection record on day one
  warnBelow: 55,              // an inspection that finds less than this raises an alert
};

/** Small daily delays. Breakdowns are in works.ts. */
export const DELAY = {
  chance: 0.09,               // [E] chance that a train meets a small problem on its trip
  perHour: 0.035,             // [E] added for each hour of the trip
  perConditionPoint: 0.004,   // added for each point of average track condition below 80
  meanMin: 9,                 // [E] average length of such a delay, minutes
  onTimeWithin: 5,            // [E] minutes late that still count as on time
  recovery: 0.6,              // share of the timetable slack a late train can use to catch up
  sampleTrains: 5000,         // trains simulated to work out the averages used at Normal and Fast; small timetables get more days
  sampleDaysMax: 200,
  monsoon: { peninsula: [0.04, 0.02, 0, 0, 0, 0, 0, 0, 0, 0.01, 0.04, 0.06], sabah: [0.03, 0.01, 0, 0, 0.01, 0.01, 0.01, 0.01, 0.03, 0.05, 0.05, 0.04], sarawak: [0.06, 0.04, 0.02, 0, 0, 0, 0, 0, 0, 0.01, 0.03, 0.06] } as Record<RegionId, number[]>, // [E] added to chance, January to December
};

export const FREIGHT = {
  // KTMB freight: RM96m and 1.3m tonnes in the first nine months of 2026 [S]. The rate below is set so
  // that the opening freight timetable earns about that, RM10.7m a month.
  revenuePerTrainKm: 38.5,      // calibrated
  weekday: [1.14, 1.14, 1.14, 1.14, 1.14, 0.9, 0.4], // [E] share of a normal day's load, Monday to Sunday
};

/** Each region has its own purse. Opening cash, grant and credit limits are invented. */
export const REGION_BUDGET: Record<RegionId, { cash: number; grantPerMonth: number; creditLimit: number }> = {
  peninsula: { cash: 120_000_000, grantPerMonth: 55_000_000, creditLimit: 400_000_000 }, // [I]
  sabah:     { cash: 8_000_000,   grantPerMonth: 1_950_000,  creditLimit: 30_000_000 },  // [I]
  sarawak:   { cash: 25_000_000,  grantPerMonth: 600_000,    creditLimit: 120_000_000 }, // [I]
};
/** When a region is out of cash and credit, the ministry steps in: debt relief now, a smaller grant afterwards. [I] */
export const RESCUE = { overdraftShare: 0.25, cashAfter: 0.05, grantCut: 0.1, maxCuts: 4 };
export const LOAN = { annualRate: 0.048, step: 10_000_000, minStep: 1_000_000 }; // [E] near government-guaranteed borrowing

/** Fare limits in the service editor, RM. */
export const FARE_LIMITS = { baseMax: 20, perKmMax: 1 };

/** What each type can run on: any track, only track with wire, or ordinary roads. */
export const wayOf = (s: StockId): boolean | 'road' | 'cable' => (s === 'coach' ? 'road' : s === 'cabin' ? 'cable' : STOCK[s].electric);
/** Trains, as against coaches and cableways. */
export const onRails = (s: StockId) => s !== 'coach' && s !== 'cabin';
