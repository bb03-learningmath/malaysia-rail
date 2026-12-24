export type RegionId = 'peninsula' | 'sabah' | 'sarawak';
export type StockId = 'commuterEmu' | 'expressEmu' | 'dieselLoco' | 'shuttleDmu' | 'ruralRailcar' | 'freightLoco';
export type Label = 'sourced' | 'estimated' | 'invented';
export type LineStatus = 'open' | 'disused' | 'abandoned' | 'construction' | 'proposed';
export type Upkeep = 'low' | 'normal' | 'high';

/** One stretch of centreline between two nodes. */
export interface Edge {
  id: string; a: string; b: string; region: RegionId; line: string;
  km: number; tracks: 1 | 2; electrified: boolean; gaugeMm: number | null; status: LineStatus;
  use: 'passenger' | 'freight' | 'none'; maxKmh: number | null;
  /** false for metro, light rail and similar systems run by others: shown, never operated. */
  playable: boolean;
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

export interface ServiceSpec {
  id: string; region: RegionId; name: string; stock: StockId; stops: string[];
  tripsPerDay: number;                 // each way
  firstDep: number; lastDep: number;   // minutes after midnight
  fareBase: number; farePerKm: number;
  status: 'running' | 'paused';
  note?: string;
  src: Partial<Record<'trips' | 'fare' | 'stops' | 'status' | 'stock', Label>>;
  custom?: boolean;
}

export interface Ledger {
  fares: number; freight: number; grant: number; loanDrawn: number;
  trains: number; leases: number; stations: number; track: number; overhead: number; interest: number; oneOff: number; loanRepaid: number;
}
export interface ServiceMonth {
  ridersPerDay: number; fares: number; cost: number; onTime: number; peakLoad: number; sets: number; tripMin: number; heldMin: number; trainKmPerDay: number;
}
export interface MonthReport {
  month: number; region: RegionId; ledger: Ledger; cashEnd: number; ridersPerDay: number; onTime: number;
  services: Record<string, ServiceMonth>; notes: string[];
}
export interface RegionState {
  cash: number; loan: number; upkeep: Upkeep; condition: number;
  pendingOneOff: number; pendingLoan: number; pendingRepaid: number;
  reports: MonthReport[];
  /** Riders a day that each service has built up, and boardings at each station. */
  riders: Record<string, number>; boardings: Record<string, number>;
  bankrupt: boolean;
}
export interface GameState {
  version: 1; seed: number; rng: number; month: number; // months since January 2027
  regions: Record<RegionId, RegionState>;
  services: ServiceSpec[]; nextId: number;
}
