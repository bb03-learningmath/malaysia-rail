/** Balance numbers for Milestone 9: more lines, tunnels and long bridges, the state border on the way to Lawas, and cableways. Same tags as balance.ts: [S] [E] [I]. */
import type { LineId } from '../sim/types';

/** The eleven invented lines of the design file and the parts that each is built in. `act: 8` in LINES marks parts that no act asks for. */
export const CORRIDORS: Record<number, LineId[]> = {
  1: ['cross', 'mersing'], 2: ['senai', 'pontian', 'rengit', 'muar', 'melaka', 'masjidtanah', 'dickson'], 3: ['gerik', 'jeli', 'kulim', 'rantau'],
  4: ['tebrau', 'kotatinggi', 'endau', 'coast', 'kuantan', 'penawar', 'muadzam'], 5: ['kukup', 'pelepas', 'desaru', 'pengerang'], 6: ['selangor', 'setia', 'telukintan', 'sitiawan'],
  7: ['sematan'], 8: ['serian', 'samarahan', 'betong', 'sibu', 'selangau', 'kidurong', 'miri'], 9: ['sipitang', 'lawas'], 10: ['tuaran', 'belud', 'kudat'], 11: ['tamparuli', 'ranau', 'kundasang', 'sandakan', 'tawau', 'semporna'],
};
export const corridorOf = (id: LineId) => +Object.keys(CORRIDORS).find((n) => CORRIDORS[+n].includes(id))!;

/** Extra cost and time where the ground is steeper than a train can climb. Tunnels and bridges are read off the map's heights, see 9_build_lines.py. */
export const HARD = {
  tunnel: 95_000_000, bridge: 48_000_000,   // [E] RM a km, single track
  tunnelDays: 26, bridgeDays: 9,            // [I] added to the building time for each km
  most: 900,                                // [I] days added at most, because several sites work at once
  park: 0.25, parkMax: 1.5,                 // [I] longer environment stage for each km through protected land
};

/** Lines that cross from one state to another where people have to show their papers. Both states have to agree to the terms. */
export const BORDER: Partial<Record<LineId, { state: string; min: number; early: number; perMonth: number }>> = { // [I] minutes lost at the border; with checks before boarding; what those cost
  lawas: { state: 'Sabah', min: 16, early: 5, perMonth: 38_000 },
};

/** Cableways: a link for places too steep for a railway. All figures are invented. [I] */
export const CABLE = {
  perKm: 58_000_000, fixed: 45_000_000, days: 200, daysPerKm: 22,
  kmh: 22, trips: 70,
  keepPerKm: 38_000,                         // a month for each km: ropes, pylons and specialist mechanics
  stop: { chance: 0.035, monsoon: 2.2, gear: 0.5 }, // chance a day that wind or lightning stops it; more in the wet months; part left with better gear
  service: { from: 200, days: 6 },           // days of each year when it is shut for the yearly check
  gear: { cost: 9_500_000 },                 // wind sensors, a second drive and evacuation drills
  trust: 1.2,                                // lost on a day with a stoppage, without that gear
  buses: 9_000,                              // a day for buses while it stands still
};
/** The mountain road beside a cableway: slow going, and landslides close it on some days in the wet months. */
export const MOUNTAIN = { kmh: 34, slide: 0.35 }; // [E] km/h; [I] a month's monsoon figure (DELAY.monsoon) times this is the chance a day
/** The steepest slope that a railway is built with, per mille. */
export const RAIL_CLIMB = 25;                // [E]
