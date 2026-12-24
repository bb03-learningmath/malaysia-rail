/** Balance numbers for Milestone 8: electric lines, power outages and small station works. Same tags as balance.ts: [S] [E] [I]. */
export type OutageAnswer = 'inform' | 'hold' | 'feed' | 'rescue' | 'buses';
/** What the player can do while a feeding point is out. slow: factor on the minutes lost there; days: until it helps; trust: points won back at once. */
export const ANSWERS: Record<OutageAnswer, { cost: number; slow: number; days: number; trust: number }> = { // [I]
  inform: { cost: 12_000,  slow: 1,    days: 0, trust: 1 },
  hold:   { cost: 0,       slow: 1.15, days: 0, trust: 0.7 },   // nobody sits in a dark train between stations, but every train runs later
  feed:   { cost: 160_000, slow: 0.4,  days: 1, trust: 0.4 },   // needs a neighbouring point with power to spare
  rescue: { cost: 90_000,  slow: 0.75, days: 0, trust: 0.4 },
  buses:  { cost: 140_000, slow: 0.85, days: 0, trust: 0.8 },
};
export const OUTAGE = {
  trust: 2,                                                     // [I] lost where people wait
  battery: { cost: 2_600_000, days: 120, slow: 0.55, trust: 0.4 }, // [I] signals and stations stay lit; share of the delay and of the lost trust that is left
  tram: 0.45,                                                   // [I] share of the trams that still run
  repair: 180_000,                                              // [I]
};
/** 750 V for trams comes from the nearest feeding point. */
export const TRAM_MW = 0.16;                                    // [E] for each tram on the street in the busiest hour

/** Lifts can fail. While one is out, the station is no longer step-free. */
export const LIFT = { perMonth: 0.035, days: [3, 12], cost: 45_000, trust: 1 }; // [I]
export const SMALL = {                                          // [E] minutes, and shares of people
  sheet: 0.25, walks: 0.6, cool: 0.5, help: 1.012, passage: 1.02, ramps: 1.02, boards: 0.93, station: 2.2,
  crossTrips: 40,                                               // [I] trains a day each way up to which people may cross the track on foot
};
