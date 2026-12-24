/** Balance numbers for Milestone 4a: roads, new lines, coaches, BRT and trams, station development, traction power, Acts 2 and 3. Tags as in balance.ts: [S] [E] [I]. */
import type { DevPlan, GroupKey, LineId, UrbanMode } from '../sim/types';

// ---- who travels, and what else they could do ----
/** fuelPart: how much of a change in the pump price people count in the cost of a kilometre; they notice less than all of it. share: of all travel. vot: RM an hour they would pay to save time. */
export const GROUPS: Record<GroupKey, { share: number; vot: number; fixedMin: number; shortKmh: number; longKmh: number; perKm: number; fuelPart: number; tollPerKm: number; jam: number; tiring: number }> = { // [E]
  car:  { share: 0.46, vot: 17, fixedMin: 8,  shortKmh: 29, longKmh: 83, perKm: 0.21, fuelPart: 0.25, tollPerKm: 0.04,  jam: 1,    tiring: 0 },
  moto: { share: 0.32, vot: 12, fixedMin: 4,  shortKmh: 30, longKmh: 66, perKm: 0.07, fuelPart: 0.35, tollPerKm: 0,     jam: 0.35, tiring: 0.004 },
  /** No vehicle of their own: the other way is an ordinary bus or a lift. */
  none: { share: 0.22, vot: 9,  fixedMin: 24, shortKmh: 17, longKmh: 73, perKm: 0.08, fuelPart: 0.1, tollPerKm: 0,    jam: 0.8,  tiring: 0 },
};
export const ROADS = {
  jamPeople: 260_000,         // [E] people within 3 km at which short trips take `jamMax` longer
  jamMax: 0.55, jamKm: 16,    // [E] jams weigh on the first and last kilometres
  parking: 5, parkPeople: 200_000, // [E] RM to park in a town centre of this size, for cars; motorcycles park free
  fuelSwing: 0.02,            // [I] the subsidised price is set by the government and hardly moves; reform below moves it
  reform: { fromYear: 2, chance: 0.12, step: 0.18, max: 1.75 }, // [I] each year the petrol subsidy may be cut a little
  widen: { chance: 0.35, relief: 0.4, halfYears: 2 },           // [I] a widened road is quicker at first and fills up again
};
/** A fare that people without a vehicle can manage: RM. Above it, some stay at home. */
export const AFFORD = { base: 1.5, perKm: 0.055, concession: 0.5 }; // [E]
/** Across the Causeway. About 242,000 people a day pass Woodlands Checkpoint, both ways together [S]. The share who could go on by train is estimated. */
export const BORDER = { station: 'JB Sentral', perDay: 242_000, useful: 0.05, rtsUseful: 0.09, opensDay: 45, passengersAtFull: 40_000 }; // [S] perDay; opensDay: February 2027 [S, expected]; the rest [E]
/** Population change a year by state. [E] */
export const GROWTH: Record<string, number> = { Johor: 0.013, Selangor: 0.013, 'Negeri Sembilan': 0.009, Melaka: 0.01, Pahang: 0.008, Kelantan: 0.011, Perak: 0.002, 'W.P. Kuala Lumpur': 0.006, 'Pulau Pinang': 0.005, Kedah: 0.007, Perlis: 0.005 };
/** Pull of jobs, schools and hospitals near a station, per unit in around.json. Stations judged by hand in balance.ts keep their own figure. */
export const PULL = { work: 0.0035, campus: 0.006, hospital: 0.02, shops: 0.004, school: 0.004, max: 0.6 }; // [E]

// ---- new lines ----
export const LINE_COST = { // RM; [E] judged from public figures for Malaysian projects, which vary widely
  perKm: { old: 8_000_000, road: 10_500_000, new: 12_500_000 }, wirePerKm: 3_200_000, secondTrack: 0.62,
  digPerM: 900_000,           // per km for each metre of average cutting or bank
  home: 65_000,               // for each resident in a strip 120 m wide
  river: 26_000_000, crossing: 1_300_000, stop: 9_000_000, spread: 0.28,
};
export const LINES = {
  study: { cost: 2_500_000, days: 120, trips: { rail: 16, coach: 24, lanes: 40 }, feeders: 1.6 }, // feeders: gain in reach that the study expects from buses to the new stops [E]
     // [I]
  reserve: { perKm: 260_000, years: 12, landOff: 0.45, landDays: 0.5, homesGrow: 0.03 }, // [I] a reserved strip stays free of new homes
  /** Part paid by the federal and state governments: base, plus what the case adds. */
  share: { base: 0.78, perRider: 0.00003, perTonne: 1e-7, max: 0.93, relation: 0.0015 }, // [I]
  days: { talks: 60, submission: 120, display: 60, environment: 90, land: 150, permits: 45, tender: 40, buildFixed: 260, perKm: 6, inspection: 45 }, // [I]
  mix: { gradeSoft: 15, gradeMax: 25 },     // [E] per mille: above gradeSoft trains lose speed
  loopEvery: 9,                             // [E] km between passing places on a new single line
  /** Where trains from the new line run on to. This is what a railway can do and a feeder coach cannot. */
  through: { cross: ['Kluang', 'Kulai', 'Kempas Baru', 'JB Sentral'], mersing: ['Kluang'], pontian: ['Kempas Baru', 'JB Sentral'], dickson: ['Seremban', 'Kajang', 'Bandar Tasik Selatan', 'KL Sentral'], melaka: ['Pulau Sebang/Tampin', 'Seremban', 'Kajang', 'Bandar Tasik Selatan', 'KL Sentral'], sitiawan: ['Taiping', 'Bukit Mertajam', 'Butterworth'],
    tuaran: ['Sembulan', 'Tanjung Aru', 'Putatan', 'Kinarut', 'Kawang', 'Papar'], sipitang: ['Beaufort', 'Membakut', 'Bongawan', 'Kimanis', 'Papar', 'Tanjung Aru'], kidurong: [], miri: ['Samalaju', 'Kidurong', 'Bintulu'], serian: [],
    muar: ['Batu Pahat', 'Parit Raja', 'Ayer Hitam', 'Kluang'], kukup: ['Pontian', 'Pekan Nanas', 'Kangkar Pulai', 'Kempas Baru', 'JB Sentral'], masjidtanah: ['Port Dickson', 'Lukut', 'Seremban'], selangor: ['Klang', 'Shah Alam', 'Subang Jaya', 'KL Sentral'], telukintan: ['Sabak Bernam', 'Sekinchan', 'Kuala Selangor', 'Kapar', 'Klang', 'Shah Alam', 'KL Sentral'],
    kotatinggi: ['Kempas Baru', 'JB Sentral'], endau: ['Kota Tinggi', 'Ulu Tiram', 'Kempas Baru', 'JB Sentral'], kuantan: ['Endau', 'Mersing', 'Jemaluang', 'Kota Tinggi', 'Kempas Baru', 'JB Sentral'], penawar: [], muadzam: [],
    kulim: ['Bukit Mertajam', 'Butterworth'], gerik: ['Sungai Petani', 'Bukit Mertajam', 'Butterworth'], jeli: ['Gerik', 'Baling', 'Kuala Ketil', 'Sungai Petani', 'Bukit Mertajam', 'Butterworth'],
    yongpeng: ['Ayer Hitam', 'Kluang'], yongmuar: ['Yong Peng', 'Ayer Hitam', 'Kluang'], tangkak: ['Muar'], tanahmerah: ['Tanah Merah', 'Pasir Mas'], tapah: ['Tapah Road', 'Ipoh'], resort: ['Kota Tinggi', 'Kempas Baru', 'JB Sentral'],
    rengit: ['Pontian', 'Pekan Nanas', 'Kangkar Pulai', 'Kempas Baru', 'JB Sentral'],
    senai: ['Kempas Baru', 'JB Sentral'],
    pelepas: ['Skudai', 'Kempas Baru', 'JB Sentral'],
    rantau: ['Pasir Mas', 'Tanah Merah'],
    tebrau: ['Kempas Baru', 'JB Sentral'],
    setia: ['Shah Alam', 'Subang Jaya', 'KL Sentral'],
    coast: ['Kota Tinggi', 'Ulu Tiram', 'Kempas Baru', 'JB Sentral'],
    desaru: ['Kempas Baru', 'JB Sentral'],
    pengerang: ['Desaru', 'Plentong', 'Kempas Baru', 'JB Sentral'],
    sematan: [],
    samarahan: [],
    sibu: [],
    betong: ['Serian', 'Siburan', 'Kuching'],
    selangau: ['Sibu', 'Sarikei'],
    lawas: ['Sindumin', 'Sipitang', 'Beaufort', 'Papar', 'Tanjung Aru'],
    belud: ['Tuaran', 'Sepanggar', 'Inanam', 'Kota Kinabalu', 'Tanjung Aru'],
    kudat: ['Kota Belud', 'Tuaran', 'Inanam', 'Kota Kinabalu', 'Tanjung Aru'],
    tamparuli: ['Tuaran', 'Sepanggar', 'Inanam', 'Kota Kinabalu', 'Tanjung Aru'],
    ranau: ['Tamparuli', 'Tuaran', 'Inanam', 'Kota Kinabalu', 'Tanjung Aru'],
    kundasang: [],
    sandakan: ['Ranau', 'Tamparuli', 'Tuaran', 'Kota Kinabalu', 'Tanjung Aru'],
    tawau: ['Telupid'],
    semporna: ['Kunak'] } as Record<LineId, string[]>,
  act: { cross: 2, mersing: 2, pontian: 2, dickson: 3, melaka: 3, sitiawan: 3, tuaran: 4, sipitang: 4, kidurong: 6, miri: 6, serian: 6, muar: 7, kukup: 7, masjidtanah: 7, selangor: 7, telukintan: 7, kotatinggi: 7, endau: 7, kuantan: 7, penawar: 7, muadzam: 7, kulim: 7, gerik: 7, jeli: 7, yongpeng: 8, yongmuar: 8, tangkak: 8, tanahmerah: 8, tapah: 8, resort: 8, rengit: 8, senai: 8, pelepas: 8, rantau: 8, tebrau: 8, setia: 8, coast: 8, desaru: 8, pengerang: 8, sematan: 8, samarahan: 8, sibu: 8, betong: 8, selangau: 8, lawas: 8, belud: 8, kudat: 8, tamparuli: 8, ranau: 8, kundasang: 8, sandakan: 8, tawau: 8, semporna: 8 } as Record<LineId, 2 | 3 | 4 | 6 | 7 | 8>, // 8: no act asks for it
  level: { 2: 71, 3: 151, 7: 621, 8: 250 } as Record<2 | 3 | 7 | 8, number>, // the lines of an act open at this level if the act before it is not won yet
  wide: { kmh: 1.3, cost: 1.18 },           // [E] standard gauge against metre gauge
  borneoTrips: { rail: 10, coach: 14, lanes: 24 }, // [I] in a study
};
/** Coaches on ordinary roads, and the same with lanes of their own. */
export const COACH = { setup: 6_000_000, days: 90, kmh: 62, lanes: { perKm: 7_500_000, kmh: 82, days: 420, share: 0.75 } }; // [E] speeds, [I] cost
export const HUB = { setup: 900_000, perMonth: 28_000, wait: 5, lateMin: 30, skill: 'clockface' }; // [I] trains held to meet each other

// ---- city routes ----
/** local: rides a day for each resident near a stop, with frequent service [E]. peak: people one way in the busiest hour that a route can carry at its best. build: RM a km. */
export const URBAN: Record<UrbanMode, { kmh: number; jam: number; capacity: number; costPerKm: number; vehicle: number; build: number; days: number; daysPerKm: number; tripsMax: number; like: number; local: number; peak: number }> = { // [E] speeds and capacity, [I] cost
  bus:  { kmh: 20, jam: 1,    capacity: 50,  costPerKm: 4.6, vehicle: 11_000, build: 0,          days: 0,   daysPerKm: 0,  tripsMax: 60,  like: 0, local: 0.03, peak: 1_500 },
  brt:  { kmh: 25, jam: 0.2,  capacity: 85,  costPerKm: 5.8, vehicle: 19_000, build: 9_000_000,  days: 160, daysPerKm: 16, tripsMax: 180, like: 3, local: 0.07, peak: 6_000 },
  tram: { kmh: 24, jam: 0.15, capacity: 210, costPerKm: 15,  vehicle: 78_000, build: 62_000_000, days: 260, daysPerKm: 34, tripsMax: 180, like: 6, local: 0.085, peak: 12_000 },
  metro: { kmh: 34, jam: 0, capacity: 900, costPerKm: 62, vehicle: 260_000, build: 460_000_000, days: 720, daysPerKm: 60, tripsMax: 320, like: 9, local: 0.13, peak: 45_000 }, // build: recent metro lines around the capital cost roughly RM400 to 550 million a km
};
export const METRO = { level: 400, share: 0.93, from: 1_200_000 }; // [I] the federal government pays almost all of a metro; from: people around that suggest one
export const URBAN_SHARE = 0.75;            // [I] part of the building cost carried by state and council
export const CITY = { reachKm: 0.7, peakShare: 0.11, busBelow: 150_000, tramBelow: 600_000, fare: 1.5, kmMax: 14, stopsMax: 14 }; // [E] the two sizes are only a first guide
/** Who drives the buses. All firms are invented. */
export const OPERATORS: Record<string, { name: string; cost: number; reliable: number; local: boolean }> = { // [I]
  own: { name: '', cost: 1, reliable: 0.97, local: false }, selasih: { name: 'Selasih Bus', cost: 0.87, reliable: 0.9, local: true }, angsana: { name: 'Angsana Lines', cost: 0.95, reliable: 0.95, local: false }, kancil: { name: 'Kancil Coaches', cost: 0.78, reliable: 0.82, local: true },
};
export const DRIVERS = { perVehicle: 2.3, start: 24, train: 45, cost: 6_000, quitYear: 0.12 }; // [I]
export const DELEGATE = { perMonth: [0, 18_000, 45_000], fullAt: 0.85, emptyAt: 0.12, step: 0.2, perYear: 4 }; // [I]

// ---- around the stations ----
export const DEVELOP: Record<DevPlan, { cost: number; homes: number; out: number; income: number; runoff: number; cars: number; trust: number; traders: number }> = { // [I] homes a year near a busy station; out: residents pushed away a year, per 1,000 within 1 km
  compact:    { cost: 1_200_000, homes: 260, out: 7,  income: 45_000, runoff: 0.05, cars: -0.02, trust: -3, traders: 0.5 },
  affordable: { cost: 3_500_000, homes: 210, out: 1,  income: 12_000, runoff: 0.04, cars: -0.02, trust: 7,  traders: 0.7 },
  traders:    { cost: 1_600_000, homes: 60,  out: 1,  income: 18_000, runoff: 0.02, cars: 0,     trust: 8,  traders: 1 },
  capture:    { cost: 600_000,   homes: 170, out: 9,  income: 95_000, runoff: 0.05, cars: 0,     trust: -6, traders: 0.4 },
  market:     { cost: 0,         homes: 230, out: 14, income: 0,      runoff: 0.08, cars: 0.03,  trust: -4, traders: 0.2 },
  protect:    { cost: 400_000,   homes: 0,   out: 0,  income: 0,      runoff: -0.02, cars: 0,    trust: 10, traders: 1 },
};
export const DEV = { perHome: 2.7, near: 0.75, years: 8, people: 12_000, emptyBelow: 6, maxSites: 12, relation: 40, reviewDays: 60, landRise: 0.45, buzz: 0.12 }; // [I]
export const DEVELOPERS = [{ id: 'meranti', name: 'Meranti Land', aim: 'towers' }, { id: 'pulai', name: 'Pulai Homes', aim: 'homes' }, { id: 'titian', name: 'Titian Cooperative', aim: 'traders' }] as const; // [I]

// ---- support for services that lose money ----
export const SUPPORT = { perMonth: 2_600_000, coverMax: 0.8, months: 24, minTrips: 0.8, onTime: 0.65, perRider: 7, small: 1.6, penalty: 2, maxMisses: 3 }; // [I]

// ---- power for electric trains ----
export const POWER = {
  /** Feeding points are invented: public maps do not give their capacity. */
  feeders: ['Padang Besar', 'Alor Setar', 'Sungai Petani', 'Bukit Mertajam', 'Taiping', 'Ipoh', 'Tapah Road', 'Tanjung Malim', 'Sungai Buloh', 'KL Sentral', 'Klang', 'Kajang', 'Seremban', 'Gemas', 'Segamat', 'Kluang', 'Kulai', 'JB Sentral'],
  mw: 9, big: 12, bigAt: ['KL Sentral', 'Sungai Buloh', 'Klang', 'Kajang'], // [I]
  kwhPerCarKm: 2.6, peak: 1.7, amber: 0.7, red: 1, slowAt: 0.12, slowMax: 0.35, // [E] use, [I] limits
  upgrade: { mw: 14, cost: 38_000_000, days: 300 },             // [I]
};
export const QUAD = { minLevel: 100, cost: 1.9, days: 1.5 };   // [I] against a second track
export const WIRE = { perKm: 3_200_000, fixed: 3_000_000, days: 90, perKmDays: 7 }; // [E] cost, [I] days

export const ACT2 = { target: 5_000, months: 3, need: 4 };     // [I] riders a day on the new southern network
export const ACT3 = { target: 3_000, months: 3, need: 3 };    // [I]
