/** Balance numbers for Milestone 6: buying, keeping and staffing trains, buses and traction power. Tags as in balance.ts: [S] [E] [I]. Sources are in DATA.md. */
import type { RegionId, StockId } from '../sim/types';

/** New trains in today's money, RM a set. [S] ten new electric sets for the southern shuttle: more than RM200 million (June 2026). The rest is worked out from that by number of cars and kind [E]. */
export const PRICE: Partial<Record<StockId, number>> = { commuterEmu: 34_000_000, expressEmu: 38_000_000, shuttleDmu: 22_000_000, ruralRailcar: 9_000_000, regionalEmu: 21_000_000, electricLoco: 24_000_000, dieselLoco: 31_000_000, freightLoco: 20_000_000, stdDmu: 26_000_000, stdFreight: 27_000_000 };
export type Currency = 'EUR' | 'JPY' | 'CNY' | 'KRW' | 'MYR';
/** Four invented builders. Below 1 is better for energy, keep (upkeep) and faults. */
export interface Maker { id: string; name: string; cur: Currency; price: number; energy: number; keep: number; faults: number; life: number; days: number; late: number; bend: number }
export const MAKERS: Maker[] = [ // [I]
  { id: 'norrvik', name: 'Norrvik Rail', cur: 'EUR', price: 1.2, energy: 0.88, keep: 0.86, faults: 0.65, life: 35, days: 1.12, late: 0.15, bend: 5 },
  { id: 'hoshikawa', name: 'Hoshikawa Vehicles', cur: 'JPY', price: 1.14, energy: 0.91, keep: 0.82, faults: 0.55, life: 35, days: 1.08, late: 0.08, bend: 3 },
  { id: 'longqiao', name: 'Longqiao Rolling Stock', cur: 'CNY', price: 0.88, energy: 0.99, keep: 1.0, faults: 0.95, life: 30, days: 0.86, late: 0.28, bend: 7 },
  { id: 'taegang', name: 'Taegang Motive', cur: 'KRW', price: 1.0, energy: 0.95, keep: 0.93, faults: 0.8, life: 30, days: 1.0, late: 0.2, bend: 6 },
];
/** The agency's own factory, as it appears among the builders. How good its trains are is worked out in src/sim/factory.ts. */
export const OWN_MAKER: Maker = { id: 'own', name: 'Malayan Rail Works', cur: 'MYR', price: 1, energy: 1, keep: 1, faults: 1, life: 30, days: 1, late: 0, bend: 0 };
export const ORDER = {
  minLevel: 20, max: 30, xp: 70,             // [I] XP for each set that enters service
  spec: 30, tender: 60, talks: 30, build: 540, perSet: 25, ship: 45, test: 60, // [E] two to three years in all, as reported for the southern shuttle sets
  bidSpread: 0.07,                           // [I]
  bulk: 0.012, bulkMax: 0.15,                // [I] less for each further set
  pay: [0.15, 0.35, 0.35, 0.15],             // [E] signing, half built, shipped, tested
  lateMax: 240, failTest: 0.12, retest: 60,  // [I] days
  penaltyDay: 0.0008, penaltyMax: 0.1,       // [E] share of the price for each day late
  rises: 0.015,                              // [E] trains get dearer by this much a year against other prices
  fxSwing: 0.09,                             // [E] how far a currency moves around its average
  kmYear: 110_000, energyShare: 0.3,         // [E] km a set runs a year; energy as a share of what a train km costs
};
/** Extras asked for in the specification: what they cost, the risk of delay they add, and what they are good for. */
export const SPECS: Record<string, { price: number; risk: number; energy?: number; faults?: number; keep?: number }> = { // [I]
  regen: { price: 0.03, risk: 0.02, energy: 0.93 }, tropical: { price: 0.025, risk: 0.01, faults: 0.88 }, monitor: { price: 0.02, risk: 0.03, faults: 0.93, keep: 0.96 }, custom: { price: 0.08, risk: 0.18, keep: 0.9 },
};
/** Contract terms: what a builder adds to the price, and how much goodwill the demand uses up. */
export const TERMS: Record<string, { price: number; need: number }> = { // [I]
  cut: { price: -0.03, need: 2 }, penalty: { price: 0.01, need: 1 }, warranty: { price: 0.025, need: 1 }, spares: { price: 0.02, need: 1 }, care: { price: 0.05, need: 2 }, ringgit: { price: 0.03, need: 1 }, local: { price: 0.04, need: 2 }, tech: { price: 0.05, need: 2 }, options: { price: 0.01, need: 1 },
};
export const DEAL6 = { rounds: 3, warranty: 2, longWarranty: 5, careYears: 8, careKeep: 0.8, spareParts: 6, optionYears: 6, optionShare: 0.5, localGoodwill: 6, knowShop: 0.95 }; // [I]
/** Share of a passenger train that the federal ministry pays. */
export const TRAIN_GRANT = { base: 0.5, perPoint: 0.004, max: 0.7, min: 0.25, voteYear: 0.08 }; // [I]
export const USED = { every: 182, offers: 3, price: 0.3, days: 150, regauge: 0.03, faults: 1.35, keep: 1.3, age: [13, 26], from: 5 }; // [I]
export const REFIT = { price: 0.17, days: 120, to: 93, faults: 0.8, keep: 0.88, again: 10 * 365 }; // [E] price, [I] effects
export const LEASE = { years: 5, factor: 0.8, max: 10 };        // [I] a fixed term is cheaper by the month
export const OLD = { from: 25, perYear: 0.02, sell: 0.45, life: 40 }; // [E] trains cost more to keep with age
export const MIX = { perFamily: 0.015 };                       // [I] each further builder's family needs its own parts and training
export const CARS6: Record<'wagon' | 'coach', { price: number; hire: number; keep: number; types: StockId[] }> = { // [E]
  wagon: { price: 450_000, hire: 5_500, keep: 700, types: ['freightLoco', 'stdFreight', 'electricLoco'] }, coach: { price: 2_600_000, hire: 22_000, keep: 4_000, types: ['dieselLoco'] },
};

// ---- depots and care ----
export const DEPOT = { spare: 1.35, min: 6, step: 8, cost: 18_000_000, days: 300, outside: 15_000, crowd: 14, most: 5 }; // [I]
export const CHECK = { settle: [-16, 0, 5], cost: [0.62, 1, 1.22], floor: 34, stopDays: 30, stopCost: 120_000 }; // [I] skipped, normal and extra care

// ---- people ----
export const CREW = {
  perSet: 5.5, techPerTrain: 1.1,            // [E]
  driver: { days: 270, cost: 14_000 }, tech: { days: 180, cost: 9_000 }, // [E] days, [I] cost
  quitYear: 0.07, agency: 7_500, short: 12, spare: 1.04, // [I] borrowed people cost this much a month on top
};
export type Post = 'fleet' | 'buyer' | 'people' | 'power';
/** Invented people who can be given a post. */
export const PEOPLE: { id: string; name: string; post: Post; wage: number; does: 'shop' | 'keep' | 'talks' | 'time' | 'train' | 'stay' | 'faults' | 'bill'; by: number }[] = [ // [I]
  { id: 'farid', name: 'Farid Osman', post: 'fleet', wage: 21_000, does: 'shop', by: 0.2 }, { id: 'meiling', name: 'Tan Mei Ling', post: 'fleet', wage: 24_000, does: 'keep', by: 0.05 },
  { id: 'suresh', name: 'Suresh Nair', post: 'buyer', wage: 19_000, does: 'talks', by: 1 }, { id: 'dayang', name: 'Dayang Nurul', post: 'buyer', wage: 19_000, does: 'time', by: 0.4 },
  { id: 'jackson', name: 'Jackson Gimbad', post: 'people', wage: 15_000, does: 'train', by: 0.25 }, { id: 'aminah', name: 'Aminah Yusof', post: 'people', wage: 15_000, does: 'stay', by: 0.5 },
  { id: 'weijie', name: 'Lim Wei Jie', post: 'power', wage: 18_000, does: 'faults', by: 0.5 }, { id: 'kavitha', name: 'Kavitha Raman', post: 'power', wage: 18_000, does: 'bill', by: 0.04 },
];

// ---- buses and trams ----
export type RoadKind = 'diesel' | 'electric' | 'tram';
export const ROAD: Record<RoadKind, { price: number; keep: number; fuel: number; life: number }> = { // [E] price; keep and fuel saved a month [I]
  diesel: { price: 620_000, keep: 3_500, fuel: 0, life: 14 }, electric: { price: 1_350_000, keep: 3_000, fuel: 3_500, life: 14 }, tram: { price: 14_000_000, keep: 22_000, fuel: 0, life: 32 },
};
export const BUSYARD = { room: 30, step: 30, cost: 6_000_000, days: 200, noSpares: 1.35, spares: 400, deliver: { diesel: 150, electric: 270, tram: 540 } }; // [I]

// ---- traction power ----
export const VOLT = {
  regen: { cost: 14_000_000, days: 240, saves: 0.06 }, solar: { cost: 3_500_000, days: 120, saves: 26_000 }, backup: { cost: 8_000_000, days: 200 }, // [I]
  swing: 0.12, fixYears: 3, fixAt: 1.03,     // [I] the price of electricity moves; a fixed price costs a little more than the average
  fault: 0.005, amber: 2, red: 5, days: [1, 3], slow: 0.9, // [I] chance a month for each feeding point; a fault makes every trip in its area this much longer
};
/** Staff who look after the trains: hiring only, or orders and refits as well. */
export const FLEETHELP = { perMonth: 18_000, keepCash: 60_000_000, refitBelow: 48, leasedFrom: 3 }; // [I]
export const REGION_LIMIT: Partial<Record<RegionId, number>> = { sabah: 14 }; // [E] tonnes on one axle for passenger trains until the old line is renewed; goods trains run light instead
