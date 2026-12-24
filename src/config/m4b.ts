/** Balance numbers for Milestone 4b: Sabah and Sarawak, governments, goods, the way to the station, tickets. Tags as in balance.ts: [S] [E] [I]. */
import type { CareId, LineId, RegionId, StockId, Want } from '../sim/types';

// ---- governments ----
export const GOV = {
  names: ['federal', 'Johor', 'Negeri Sembilan', 'Melaka', 'Perak', 'Sabah', 'Sarawak'],
  wants: ['cost', 'rural', 'industry', 'climate', 'cities', 'jobs'] as Want[],
  years: 5, wobble: 240, forget: 0.5,       // [I] an election about every five years; half of the relation has to be built again
  brief: { cost: 60_000, gap: 120, gain: 5, fresh: 4 }, // [I] a briefing helps most in the first months of a new government
  perWant: 0.012,                            // [I] share of the bill added when a line serves what a government wants
};
/** Leaders are invented. The names are made of ordinary words. */
export const LEADERS = ['Cempaka Wirat', 'Jelani Rimbun', 'Suria Tamang', 'Intan Belida', 'Damar Kelani', 'Melur Santan', 'Teja Lembayung', 'Rusa Sepilok', 'Kenanga Tuah', 'Awan Perdu', 'Seri Kelapa', 'Bayu Seraya'];
/** What each new line does for a government's aims. [I] */
export const SERVES: Record<LineId, Want[]> = {
  cross: ['cities', 'industry'], mersing: ['rural', 'jobs'], pontian: ['cities', 'climate'], dickson: ['jobs', 'climate'], melaka: ['cities', 'climate'], sitiawan: ['rural', 'industry'],
  tuaran: ['cities', 'climate'], sipitang: ['rural', 'jobs'], kidurong: ['industry', 'jobs'], miri: ['rural', 'industry'], serian: ['cities', 'rural'], muar: ['cities', 'industry'], kukup: ['rural', 'jobs'], masjidtanah: ['rural', 'climate'], selangor: ['cities', 'climate'], telukintan: ['rural', 'jobs'], kotatinggi: ['cities', 'jobs'], endau: ['rural', 'jobs'], kuantan: ['rural', 'industry'], penawar: ['rural', 'jobs'], muadzam: ['rural', 'jobs'], kulim: ['industry', 'cities'], gerik: ['rural', 'jobs'], jeli: ['rural', 'jobs'],
  yongpeng: ['rural', 'cities'], yongmuar: ['cities', 'rural'], tangkak: ['rural', 'jobs'], tanahmerah: ['rural', 'jobs'], tapah: ['rural', 'climate'], resort: ['jobs', 'rural'], rengit: ['rural', 'climate'], senai: ['cities', 'industry'], pelepas: ['industry', 'cities'], rantau: ['rural', 'jobs'], tebrau: ['cities', 'climate'], setia: ['cities', 'climate'], coast: ['rural', 'jobs'], desaru: ['jobs', 'cities'], pengerang: ['industry', 'rural'], sematan: ['rural', 'jobs'], samarahan: ['cities', 'climate'], sibu: ['cities', 'rural'], betong: ['rural', 'jobs'], selangau: ['rural', 'industry'], lawas: ['rural', 'jobs'], belud: ['rural', 'climate'], kudat: ['rural', 'jobs'], tamparuli: ['cities', 'climate'], ranau: ['rural', 'jobs'], kundasang: ['jobs', 'climate'], sandakan: ['cities', 'industry'], tawau: ['industry', 'rural'], semporna: ['rural', 'jobs'] };

// ---- new lines in Sabah and Sarawak ----
export const BORNEO = {
  days: { route: 90, deal: 45, submission: 130, environment: 120, land: 120, tender: 45, inspection: 45 }, // [I]
  ground: 1.12,                              // [I] wet ground, heavy rain and long ways for material
  wetPerKm: 6_500_000,                       // [I] extra for each km of low, wet ground
  care: { meet: { cost: 120_000, days: 25 }, map: { cost: 320_000, days: 45 }, observer: { cost: 90_000, days: 10 }, raise: { cost: 0, days: 0 } } as Record<CareId, { cost: number; days: number }>, // [I]
  raise: 0.05,                               // [I] added to the price for more bridges and culverts over wet ground
  claims: { base: 2, perKm: 45, max: 5, pay: 900_000, move: 6_500_000, moveDays: 40, talkDays: 30, forced: 240, court: 210, trust: 24, relation: 9 }, // [I]
};
/** The agreement between the federal government, the state and the agency. Each side scores it from its own view. [I] */
export const DEAL = {
  most: 0.97, step: 0.05, start: 10, relation: 0.5, want: 7,
  fed: { fair: 0.5, slope: 110, owner: { federal: 9, joint: 4, state: -9 }, shared: -5 },
  state: { fair: 0.28, slope: 100, owner: { federal: -14, joint: 7, state: 11 }, operator: 6, local: 6, revenue: 5, shared: -4 },
  localCost: 0.02,                           // on the price, for each step of local work and training
  upkeep: { federal: 0.4, joint: 0.3, state: 0.2 }, // part of track upkeep that the owner pays
  jointPerMonth: 40_000,
  running: { perKm: 30_000, minTrips: 4 },   // paid a month by both governments for each km of an agreed line, while trains run on it
};
/** Renewal of the line from Tanjung Aru to Tenom, in three parts. The parts and prices are invented. */
export const RENEW: Record<string, { from: string; to: string; kmh: number; perKm: number; soft: boolean }> = { // [I]
  lower: { from: 'Tanjung Aru', to: 'Papar', kmh: 80, perKm: 6_500_000, soft: false }, middle: { from: 'Papar', to: 'Beaufort', kmh: 80, perKm: 6_000_000, soft: true }, gorge: { from: 'Beaufort', to: 'Tenom', kmh: 55, perKm: 9_500_000, soft: true },
};
export const RENEWAL = { fixed: 4_000_000, share: 0.93, days: 160, perKm: 5, /** What both governments pay a month towards more trains on renewed track, per km. */ running: 11_000 }; // [I]
export const SARAWAK_CREW = { crews: 1, parts: 6 };

// ---- goods ----
export interface Customer { id: string; name: string; region: RegionId; goods: 'cement' | 'grain' | 'palm' | 'timber' | 'raw' | 'metal' | 'stone'; from: string; to: string; tonnes: number; roadKm: number; lorry: number }
/** All customers are invented. tonnes a year in all; lorry: km by road at both ends together when the train is used. [I] */
export const CUSTOMERS: Customer[] = [
  { id: 'kelubi', name: 'Batu Kelubi Cement', region: 'peninsula', goods: 'cement', from: 'Ipoh', to: 'Kluang', tonnes: 320_000, roadKm: 480, lorry: 24 },
  { id: 'sena', name: 'Sena Grain Traders', region: 'peninsula', goods: 'grain', from: 'Pelabuhan Klang', to: 'Alor Setar', tonnes: 210_000, roadKm: 430, lorry: 18 },
  { id: 'nenggiri', name: 'Nenggiri Palm Cooperative', region: 'peninsula', goods: 'palm', from: 'Gua Musang', to: 'Pelabuhan Klang', tonnes: 140_000, roadKm: 290, lorry: 40 },
  { id: 'padas', name: 'Padas Valley Timber', region: 'sabah', goods: 'timber', from: 'Tenom', to: 'Tanjung Aru', tonnes: 42_000, roadKm: 175, lorry: 20 },
  { id: 'klias', name: 'Klias Growers', region: 'sabah', goods: 'palm', from: 'Beaufort', to: 'Sepanggar', tonnes: 130_000, roadKm: 118, lorry: 16 },
  { id: 'tanjungraw', name: 'Samalaju Light Metals', region: 'sarawak', goods: 'raw', from: 'Kidurong', to: 'Samalaju', tonnes: 900_000, roadKm: 74, lorry: 5 },
  { id: 'tanjungout', name: 'Samalaju Light Metals', region: 'sarawak', goods: 'metal', from: 'Samalaju', to: 'Kidurong', tonnes: 420_000, roadKm: 74, lorry: 5 },
  { id: 'niah', name: 'Niah Growers', region: 'sarawak', goods: 'palm', from: 'Batu Niah', to: 'Kidurong', tonnes: 260_000, roadKm: 135, lorry: 22 },
  { id: 'serian', name: 'Serian Stone', region: 'sarawak', goods: 'stone', from: 'Serian', to: 'Kuching', tonnes: 380_000, roadKm: 64, lorry: 12 },
  { id: 'telupid', name: 'Telupid Growers', region: 'sabah', goods: 'palm', from: 'Telupid', to: 'Sandakan', tonnes: 340_000, roadKm: 130, lorry: 20 },
  { id: 'segama', name: 'Segama Mills', region: 'sabah', goods: 'palm', from: 'Kinabatangan', to: 'Tawau', tonnes: 450_000, roadKm: 270, lorry: 24 },
  { id: 'pelepas', name: 'Tanjung Box Terminal', region: 'peninsula', goods: 'metal', from: 'Tanjung Pelepas', to: 'Kluang', tonnes: 180_000, roadKm: 125, lorry: 14 },
];
export const GOODS = {
  road: { perKm: 0.24, fixed: 7 }, lorry: { perKm: 0.45, fixed: 3 }, lift: 3.2, // [E] RM a tonne: road all the way, short road legs, each change between lorry and train
  soft: 0.13,                                 // [E] how sharply a customer reacts to the price difference
  load: { peninsula: 900, sabah: 260, sarawak: 1050 } as Record<RegionId, number>, wide: 1.45, renewed: 1.5, // [E] tonnes on one train on easy slopes: light track in Sabah allows light wagons only
  softGrade: 10, grade: { peninsula: 10, sabah: 14, sarawak: 10 } as Record<RegionId, number>, // [E] per mille where the map does not say
  terminal: { cost: 9_000_000, days: 240 }, years: 4, prices: [0.7, 0.82, 0.94], // [I] shares of the highest price that still equals the road
  keep: 0.85, penalty: 0.25, maxMisses: 4, runDays: 330, setup: 400_000, // [I]
};
/** Goods trains use the wire where it reaches all the way. */
export const freightStock = (gauge: number, wired = false): StockId => (gauge === 1435 ? 'stdFreight' : wired ? 'electricLoco' : 'freightLoco');

// ---- to the station and back, tickets, information ----
export const LAST = {
  walk: 13, bike: 4.6, ride: 2.3,            // [E] minutes a km on foot, by bicycle, by car or van
  bikes: { cost: 90_000, perMonth: 900, share: 0.14, park: 2, maxKm: 4 },                // [E] share of people who would cycle
  hail: { cost: 60_000, perMonth: 700, share: 0.12, wait: 6, fare: 5, perKm: 1.1 },      // [E] booked cars from a marked place
  vans: { perMonth: 17_000, wait: 13, fare: 2, detour: 1.35, trips: 46, max: 12, start: 40_000 }, // [E] small vans that come when called; rides a day for each van
  shown: [15, 30, 45], useful: 16,           // minutes; trains a day each way for a station to count as useful (about one an hour)
};
export const TICKET = { cost: [0, 4_500_000, 900_000], perMonth: [0, 70_000, 140_000], bus: 0.5, late: 0.45 }; // [I] later trains cost no second base fare, buses cost half
export const LIVE = { cost: 3_200_000, perMonth: 45_000, saves: 0.7 }; // [E] felt minutes at each end
export const LATE_MODE = { chance: 0.07, condition: 10, run: 1.03, wear: 0.012 }; // [I]

export const ACT4 = { target: 4_000, months: 3, need: 3 }; // [I] riders a day in Sabah
export const ACT6 = { target: 45_000, months: 3, need: 3 }; // [I] tonnes a month in Sarawak
export const FUND = { sabah: 92_000_000, sarawak: 52_000_000 }; // [I] paid once, when the region opens. Raised in Milestone 8 to cover the wire of the first line
