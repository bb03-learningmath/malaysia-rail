export type RegionId = 'peninsula' | 'sabah' | 'sarawak';
export type StockId = 'commuterEmu' | 'expressEmu' | 'dieselLoco' | 'shuttleDmu' | 'ruralRailcar' | 'freightLoco';
export type Label = 'sourced' | 'estimated' | 'invented';
export type LineStatus = 'open' | 'disused' | 'abandoned' | 'construction' | 'proposed';
export type Upkeep = 'low' | 'normal' | 'high';
export type Power = 'electric' | 'diesel';
/** Text shown to the player is always a key into src/i18n plus values, never a finished sentence. */
export interface Msg { key: string; args?: Record<string, string | number> }

// ---- Map data: read-only while playing. Player changes are kept in GameState.changes. ----

/** One stretch of centreline between two nodes. */
export interface Edge {
  id: string; a: string; b: string; region: RegionId; line: string;
  km: number; tracks: 1 | 2; electrified: boolean; gaugeMm: number | null; status: LineStatus;
  use: 'passenger' | 'freight' | 'none'; maxKmh: number | null;
  /** false for metro, light rail and similar systems run by others: shown, never operated. */
  playable: boolean; system: 'metre' | 'standard' | 'metro';
  coords: [number, number][];
  src: Partial<Record<'tracks' | 'electrified' | 'gaugeMm' | 'status' | 'use' | 'maxKmh' | 'line' | 'km', Label>>;
}
export interface Station {
  id: string; name: string; region: RegionId; node: string; lon: number; lat: number;
  kind: 'station' | 'halt'; status: LineStatus; loop: boolean;
  state: string | null; district: string | null; pop1: number; pop3: number; pop8: number;
  playable: boolean;
  src: Partial<Record<'name' | 'kind' | 'status' | 'loop' | 'position' | 'population', Label>>;
}
export interface NetNode { id: string; lon: number; lat: number; region: RegionId; station?: string; loop: boolean }
export interface Network {
  meta: { osmDate: string; built: string; [k: string]: unknown };
  nodes: NetNode[]; edges: Edge[]; stations: Station[];
}
/** Populated grid cells near the railway: lon, lat, people. */
export type PopCells = [number, number, number][];
/** A change the player has made to the map. Nothing creates these before Milestone 2. */
export type MapChange =
  | { day: number; kind: 'edge'; id: string; set: Partial<Pick<Edge, 'status' | 'tracks' | 'electrified' | 'maxKmh' | 'use'>> }
  | { day: number; kind: 'station'; id: string; set: Partial<Pick<Station, 'status' | 'kind' | 'loop'>> }
  | { day: number; kind: 'addStation'; station: Station; onEdge: string; atKm: number };

// ---- Services and fares ----

export type ServiceCategory = 'klang' | 'north' | 'south' | 'eastcoast' | 'night' | 'express' | 'freight' | 'sabah' | 'own';
export interface ServiceSpec {
  id: string; region: RegionId; category: ServiceCategory; stock: StockId; stops: string[];
  tripsPerDay: number;                 // each way
  firstDep: number; lastDep: number;   // minutes after midnight
  /** Days it runs, bit 0 = Monday. 127 = every day. The editor for this arrives with regular-interval timetables. */
  days: number;
  /** Carriages per train; null = the normal length for its type. */
  cars: number | null;
  fare: string;                        // id of a FareTable; '' for freight
  status: 'running' | 'paused';
  /** Has a line "note.<id>" in the text files. */
  hasNote?: boolean;
  src: Partial<Record<'trips' | 'stops' | 'status' | 'stock', Label>>;
}
export interface FareTable { id: string; region: RegionId; base: number; perKm: number; src: Label }

// ---- Assets ----

/** Condition 0 to 100. `known` is what the last inspection found; null = never inspected. */
export interface Condition { now: number; known: number | null; seen: number }
export interface TrainUnit {
  id: string; region: RegionId; type: StockId; gaugeMm: number; power: Power; cars: number; lengthM: number; axleLoadT: number;
  builtYear: number; km: number; condition: Condition; depot: string; service: string | null;
  tenure: 'owned' | 'leased'; status: 'active' | 'spare' | 'workshop' | 'retired';
  src: Label;
}
export interface Depot { id: string; region: RegionId; station: string; src: Label }
/** Track sections have separate conditions for each part. wire is null where there is none; bridges until surveyed. */
export interface EdgeCondition { track: Condition; signals: Condition; wire: Condition | null; bridges: Condition | null }

// ---- Trips, door to door ----

export type LegKind = 'access' | 'wait' | 'ride' | 'change' | 'onward';
/** `felt` is the cost in minutes as travellers weigh it: time, dislike and fare together. */
export interface TripLeg { kind: LegKind; mode: 'walk' | 'train'; minutes: number; fare: number; felt: number; from?: string; to?: string; service?: string }

// ---- Money ----

export type Category = 'fares' | 'freight' | 'grant' | 'loan' | 'trains' | 'leases' | 'stations' | 'track' | 'overhead' | 'interest' | 'changes' | 'repayment' | 'rescue';
/** Positive = money in. `ref` is the service, train, edge or station it belongs to. */
export interface Entry { day: number; cat: Category; ref: string; amount: number }

export interface ServiceStats { riders: number; fares: number; cost: number; trains: number; onTime: number; delayMin: number; km: number }
export interface DayResult { day: number; riders: number; onTime: number; services: Record<string, ServiceStats> }
export interface MonthReport {
  /** Months since January 2027. */
  month: number; days: number; totals: Partial<Record<Category, number>>; byService: Record<string, ServiceStats>;
  cashEnd: number; ridersPerDay: number; onTime: number;
}
export interface RegionState {
  cash: number; loan: number; upkeep: Upkeep; rescues: number;
  /** This month so far. */
  entries: Entry[]; days: DayResult[]; reports: MonthReport[];
  /** The most recent day that was closed. */
  last: DayResult | null;
  /** Riders a day each service has built up, before weekday and season effects. */
  riders: Record<string, number>;
  boardings: Record<string, number>;
}
export type AlertLevel = 'info' | 'warning' | 'critical';
export interface Alert { day: number; level: AlertLevel; region: RegionId; msg: Msg; target?: { kind: 'service' | 'station' | 'edge' | 'money' | 'report'; id: string } }

export interface GameState {
  version: 2; seed: number;
  /** Days since 1 January 2027, and minutes after midnight. */
  day: number; minute: number;
  regions: Record<RegionId, RegionState>;
  services: ServiceSpec[]; fares: FareTable[];
  trains: TrainUnit[]; depots: Depot[];
  edgeCondition: Record<string, EdgeCondition>; stationCondition: Record<string, Condition>;
  changes: MapChange[];
  alerts: Alert[]; pauseAt: AlertLevel;
  nextId: number;
  // Filled by later milestones.
  projects: never[]; quests: Record<string, never>;
  relations: { federal: number; state: Record<string, number> };
  player: { xp: number; skills: string[] };
}
