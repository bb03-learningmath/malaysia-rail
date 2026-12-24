/** Balance numbers for Milestone 10: the limit on train types, families, joint orders, fit checks, stored trains and the designs that can be ordered in the museum. Tags as in balance.ts: [S] [E] [I]. */
import type { RegionId, StockId } from '../sim/types';

/** At most this many different train types in service, on order or on their way. Trains are not limited, and buses, trams and cableway cabins do not count. */
export const TYPE_CAP = 50;                  // owner's rule
/** Kinds of train that share parts when the same builder makes them. */
export const FAMILY: Partial<Record<StockId, string>> = { commuterEmu: 'electric', regionalEmu: 'electric', expressEmu: 'express', shuttleDmu: 'railcar', ruralRailcar: 'railcar', dieselLoco: 'diesel', freightLoco: 'diesel', electricLoco: 'eloco', stdDmu: 'wide', stdFreight: 'widegoods' }; // [I]
/** A first train of a new type needs its own spare parts, tools and training; much less when its family is here already. */
export const NEW_TYPE = { alone: 2_400_000, sibling: 700_000, keepSibling: 0.004 }; // [I] RM once; share added to the upkeep of every train in the region for each further type in a family (MIX.perFamily for each family)

/** Other railways that buy together with the agency. All invented. */
export interface Partner { id: string; name: string; gauge: 1000 | 1067; n: number; types: StockId[]; leaves: number }
export const PARTNERS: Partner[] = [ // [I] n: sets they want; leaves: chance that they pull out before the offers come
  { id: 'chao', name: 'Chao Nam Railways', gauge: 1000, n: 14, types: ['shuttleDmu', 'dieselLoco', 'freightLoco', 'ruralRailcar'], leaves: 0.15 },
  { id: 'delta', name: 'Red Delta Lines', gauge: 1000, n: 10, types: ['electricLoco', 'expressEmu', 'regionalEmu', 'freightLoco'], leaves: 0.22 },
  { id: 'nusa', name: 'Nusa Selatan Rail', gauge: 1067, n: 18, types: ['commuterEmu', 'regionalEmu', 'shuttleDmu', 'ruralRailcar'], leaves: 0.12 },
];
export const JOINT_ORDER = { spec: 75, share: 0.92, otherGauge: 0.97, keep: 0.95 }; // [I] days added for agreeing on one specification; price for sharing the design work, and with a partner on another gauge; upkeep from a shared stock of parts

/** What a train from somewhere else has to have changed. `price` is a share of a new train. `must`: it cannot run without it. */
export type FitId = 'gauge' | 'outline' | 'axle' | 'platform' | 'coupler' | 'wire' | 'signal' | 'climate' | 'spares';
export const FIT: Record<'gauge' | 'platform' | 'coupler' | 'signal' | 'climate', { chance: number; price: number; days: number; must: boolean; faults?: number }> = { // [I]
  gauge: { chance: 0.35, price: 0.03, days: 45, must: true },      // from 1,067 mm: new wheelsets
  platform: { chance: 0.3, price: 0.012, days: 20, must: true },   // floor and steps to the platforms here
  coupler: { chance: 0.4, price: 0.006, days: 10, must: false, faults: 1.08 }, // without them another train cannot pull it clear
  signal: { chance: 0.85, price: 0.015, days: 30, must: true },    // the equipment in the cab that reads the signals
  climate: { chance: 0.4, price: 0.014, days: 25, must: false, faults: 1.22 }, // cooling and seals for heat and rain
};
export const OUTLINE_WIDE = 0.12;            // [I] chance that a used train is too wide or too tall for the line: it cannot be bought
export const PARTS_GONE = { chance: 0.3, keep: 1.15 }; // [I] the builder no longer makes parts

/** Trains the old railway put away. The agency can bring each group back once. */
export const STORED: { id: string; region: RegionId; type: StockId; n: number; built: number; from: string }[] = [ // [I]
  { id: 'yard-ipoh', region: 'peninsula', type: 'dieselLoco', n: 3, built: 2003, from: 'Batu Gajah' }, { id: 'yard-gemas', region: 'peninsula', type: 'commuterEmu', n: 4, built: 1996, from: 'Sentul' },
  { id: 'yard-south', region: 'peninsula', type: 'freightLoco', n: 2, built: 1987, from: 'Kluang' }, { id: 'yard-papar', region: 'sabah', type: 'ruralRailcar', n: 2, built: 2005, from: 'Tanjung Aru' },
];
export const RESTORE = { price: 0.22, days: 260, condition: 84, faults: 1.12, keep: 1.12 }; // [E] price as a share of a new train, [I] effects

/** Invented designs that can be ordered in the museum. Each changes what a train costs to buy, to run and to keep. No design is best at everything. */
export interface Design { id: string; name: string; type: StockId; after: string; price: number; energy: number; keep: number; faults: number; days: number }
export const DESIGNS: Design[] = [ // [I] `after`: the real class that gave the idea
  { id: 'pelanduk', name: 'Pelanduk', type: 'ruralRailcar', after: 'railbus', price: 0.82, energy: 0.88, keep: 0.9, faults: 1.12, days: 0.85 },
  { id: 'enggang', name: 'Enggang', type: 'ruralRailcar', after: '27', price: 1.1, energy: 1, keep: 0.88, faults: 0.8, days: 1.05 },
  { id: 'tenggiri', name: 'Tenggiri', type: 'shuttleDmu', after: '61', price: 1.12, energy: 0.78, keep: 1.04, faults: 1.02, days: 1.15 },
  { id: 'merbok', name: 'Merbok', type: 'commuterEmu', after: '81', price: 0.9, energy: 1.03, keep: 0.94, faults: 1, days: 0.9 },
  { id: 'belibis', name: 'Belibis', type: 'commuterEmu', after: '92', price: 1.08, energy: 0.89, keep: 0.95, faults: 0.95, days: 1.05 },
  { id: 'pipit', name: 'Pipit', type: 'regionalEmu', after: '83', price: 0.93, energy: 0.96, keep: 1.03, faults: 1.02, days: 0.92 },
  { id: 'helang', name: 'Helang', type: 'expressEmu', after: '91', price: 1.14, energy: 0.92, keep: 0.92, faults: 0.84, days: 1.12 },
  { id: 'seladang', name: 'Seladang', type: 'dieselLoco', after: '24', price: 0.94, energy: 1.05, keep: 0.85, faults: 0.86, days: 0.95 },
  { id: 'badak', name: 'Badak', type: 'freightLoco', after: '26', price: 1.06, energy: 0.9, keep: 1, faults: 0.92, days: 1 },
  { id: 'kilat', name: 'Kilat', type: 'electricLoco', after: 'EL', price: 1.05, energy: 0.88, keep: 0.98, faults: 0.94, days: 1.05 },
];
