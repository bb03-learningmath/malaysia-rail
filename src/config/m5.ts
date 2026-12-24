/** Balance numbers for Milestone 5: holidays, events, help from staff, levels beyond 100. Tags as in balance.ts: [S] [E] [I]. */
import type { Branch, Skill } from '../data/skills';
import type { RegionId } from '../sim/types';

// ---- long holidays: the same for every traveller, whoever they are ----
/** Dates of movable holidays are worked out from calendar rules and can be a day or two off [E]. The crowds are guesses [I]. */
export const HOLIDAYS: Record<string, { regions: RegionId[]; before: number; days: number; long: number; local: number }> = {
  raya: { regions: ['peninsula', 'sabah', 'sarawak'], before: 4, days: 11, long: 1.9, local: 0.7 },
  lunar: { regions: ['peninsula', 'sabah', 'sarawak'], before: 3, days: 8, long: 1.7, local: 0.75 },
  harvest: { regions: ['sabah', 'sarawak'], before: 2, days: 6, long: 1.7, local: 1.5 },
  yearEnd: { regions: ['peninsula', 'sabah', 'sarawak'], before: 2, days: 12, long: 1.35, local: 0.85 },
};
export const RUSH = {
  notice: 14,                                // days of warning
  extra: [0, 0.3, 0.6], cost: [1, 1.25, 1.7], // [I] more trains for each plan, and what a train costs with overtime and hired sets
  late: [0, 0.015, 0.05],                    // [I] a full timetable has less room for delays
  oneWay: 0.6,                               // [I] everyone leaves the city at once: half of the trains run back nearly empty
  minStop: 60,                               // km from end to end from which a service counts as long distance
  upset: 0.004, upsetMax: 4,                 // [I] federal relations lost for each 1% of people turned away
};
/** Things that happen. Factors work on the riders who want to travel, never on the timetable. All chances and factors are [I]. */
export interface EventRule { regions: RegionId[]; perYear: number; days: [number, number]; long?: number; local?: number; late?: number; goods?: number; fix?: { cost: number; long?: number; local?: number; late?: number; trust?: number } }
export const EVENTS: Record<string, EventRule> = {
  highway: { regions: ['peninsula'], perYear: 0.25, days: [10, 30], long: 1.35, fix: { cost: 260_000, long: 1.6 } },
  match: { regions: ['peninsula'], perYear: 0.8, days: [1, 2], local: 1.25, fix: { cost: 35_000, local: 1.4, trust: 1 } },
  haze: { regions: ['peninsula', 'sarawak'], perYear: 0.3, days: [8, 24], long: 0.92, local: 0.88, late: 0.03, fix: { cost: 60_000, local: 0.95, late: 0.03, trust: 2 } },
  heat: { regions: ['peninsula', 'sabah'], perYear: 0.4, days: [5, 14], late: 0.09, fix: { cost: 45_000, late: 0.03 } },
  flu: { regions: ['peninsula', 'sabah', 'sarawak'], perYear: 0.2, days: [20, 45], local: 0.86, long: 0.9, fix: { cost: 80_000, local: 0.93, trust: 2 } },
  roadworks: { regions: ['peninsula'], perYear: 0.4, days: [40, 90], local: 1.07 },
  busStrike: { regions: ['peninsula', 'sabah'], perYear: 0.25, days: [4, 15], local: 0.9, fix: { cost: 90_000, local: 0.98, trust: 1 } },
  visitors: { regions: ['peninsula', 'sabah'], perYear: 0.15, days: [90, 180], long: 1.08 },
  port: { regions: ['peninsula', 'sarawak'], perYear: 0.2, days: [10, 25], goods: 0.7, fix: { cost: 120_000 } },
  dam: { regions: ['sabah', 'sarawak'], perYear: 0.2, days: [20, 60], goods: 1.15, local: 1.05 },
};
export const MAX_EVENTS = 2;

// ---- simple modes ----
/** Staff who take a system over. Competent, not perfect. [I] */
export const HELP = {
  buses: { perMonth: 9_000, spare: 1, min: 4 },
  timetable: { perMonth: 14_000, full: 0.85, empty: 0.22, min: 4, step: 0.2, pays: 1.25 }, // [I] pays: fares against running costs before another train is added; the rest covers its lease, crew and share of the office
};

// ---- levels beyond 100 ----
/** Small lasting gains bought with points. `max` is the effect at the last rank. [I] */
export const MASTERY: Record<string, { branch: Branch; max: number }> = {
  wear: { branch: 'engineering', max: 0.15 }, repair: { branch: 'engineering', max: 0.15 }, energy: { branch: 'operations', max: 0.08 }, recovery: { branch: 'operations', max: 0.12 },
  lease: { branch: 'finance', max: 0.08 }, build: { branch: 'finance', max: 0.06 }, stations: { branch: 'operations', max: 0.12 }, buses: { branch: 'community', max: 0.1 },
  shopfloor: { branch: 'manufacturing', max: 0.12 }, suppliers: { branch: 'manufacturing', max: 0.08 },
  approvals: { branch: 'community', max: 0.12 }, trust: { branch: 'community', max: 0.2 },
};
export const RANKS = 40, MASTERY_FROM = 51;
/** A larger unlock every ten levels from 110 to 500: eight kinds, five times each. */
export const BIG: Record<string, { branch: Branch; per: number }> = {
  crew: { branch: 'engineering', per: 1 }, credit: { branch: 'finance', per: 0.1 }, study: { branch: 'community', per: 0.1 }, funds: { branch: 'finance', per: 40 },
  lasting: { branch: 'community', per: 0.07 }, access: { branch: 'community', per: 15 }, support: { branch: 'finance', per: 0.08 }, rush: { branch: 'operations', per: 0.06 },
};
export const BIG_SKILLS: Skill[] = Array.from({ length: 40 }, (_, i) => ({ level: 110 + i * 10, id: Object.keys(BIG)[i % 8] + (Math.floor(i / 8) + 1), branch: 'major' as Branch }));
/** Looks for your trains. The first is free; one more opens at each level after 500. */
export const PAINT = ['#0b5d52', '#7a2e2a', '#23457a', '#8a6a16', '#5b3a73', '#2f6b34', '#3c4a57', '#a0522d'];
