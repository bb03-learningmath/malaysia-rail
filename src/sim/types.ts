import type { OutageAnswer } from '../config/m8';
export type RegionId = 'peninsula' | 'sabah' | 'sarawak';
export type StockId = 'commuterEmu' | 'expressEmu' | 'dieselLoco' | 'shuttleDmu' | 'ruralRailcar' | 'freightLoco' | 'coach' | 'stdDmu' | 'stdFreight' | 'regionalEmu' | 'electricLoco' | 'cabin';
/** `unverified`: reported somewhere, but the source itself has not been read yet. */
export type Label = 'sourced' | 'estimated' | 'invented' | 'unverified';
export type LineStatus = 'open' | 'disused' | 'abandoned' | 'construction' | 'proposed';
export type Upkeep = 'low' | 'normal' | 'high';
export type Power = 'electric' | 'diesel';
/** Text shown to the player is always a key into src/i18n plus values, never a finished sentence. */
export interface Msg { key: string; args?: Record<string, string | number> }

// ---- Map data: read-only while playing. Player changes are kept in GameState.changes. ----

/** One stretch of centreline between two nodes. */
export interface Edge {
  id: string; a: string; b: string; region: RegionId; line: string;
  km: number; tracks: 1 | 2 | 4; electrified: boolean; gaugeMm: number | null; status: LineStatus;
  use: 'passenger' | 'freight' | 'none'; maxKmh: number | null;
  /** false for metro, light rail and similar systems run by others: shown, never operated. */
  playable: boolean; /** `road`: a coach line on ordinary roads. */ system: 'metre' | 'standard' | 'metro' | 'road' | 'cable';
  coords: [number, number][];
  src: Partial<Record<'tracks' | 'electrified' | 'gaugeMm' | 'status' | 'use' | 'maxKmh' | 'line' | 'km', Label>>;
}
export interface Station {
  id: string; name: string; region: RegionId; node: string; lon: number; lat: number;
  kind: 'station' | 'halt'; status: LineStatus; loop: boolean;
  state: string | null; district: string | null; pop1: number; pop3: number; pop8: number;
  playable: boolean; /** Jobs, schools and hospitals near a new stop. */ around?: Partial<Record<string, number>>;
  src: Partial<Record<'name' | 'kind' | 'status' | 'loop' | 'position' | 'population', Label>>;
}
export interface NetNode { id: string; lon: number; lat: number; region: RegionId; station?: string; loop: boolean }
export interface Network {
  meta: { osmDate: string; built: string; [k: string]: unknown };
  nodes: NetNode[]; edges: Edge[]; stations: Station[];
  /** Possible new lines: see scripts/data/9_build_lines.py. */ lines?: Record<LineId, LineData>;
}
export type LineId = 'cross' | 'mersing' | 'pontian' | 'dickson' | 'melaka' | 'sitiawan' | 'tuaran' | 'sipitang' | 'kidurong' | 'miri' | 'serian'
  | 'muar' | 'kukup' | 'kotatinggi' | 'endau' | 'kuantan' | 'gerik' | 'jeli' | 'selangor' | 'telukintan' | 'masjidtanah' | 'kulim' | 'penawar' | 'muadzam'
  | 'yongpeng' | 'yongmuar' | 'tangkak' | 'tanahmerah' | 'tapah' | 'resort' | 'rengit' | 'senai' | 'pelepas' | 'rantau' | 'tebrau' | 'setia' | 'coast' | 'desaru' | 'pengerang' | 'sematan' | 'samarahan' | 'sibu' | 'betong' | 'selangau' | 'lawas' | 'belud' | 'kudat' | 'tamparuli' | 'ranau' | 'kundasang' | 'sandakan' | 'tawau' | 'semporna';
/** `bus` is the way of a coach on ordinary roads, from the start station. */
export type RouteId = 'old' | 'road' | 'new' | 'bus' | 'cable';
export type How = 'rail' | 'coach' | 'lanes' | 'cable';
/** One possible route. grade in per mille, dig in metres of cutting or bank, homes = residents in a strip 120 m wide, town in km. */
export interface RouteData { parts: [number, number][][]; parts_km: number[]; km: number; grade: number; dig: number; radius: number; kmh: number; town: number; homes: number; rivers: number; roads: number; /** Low, wet ground, km. */ wet?: number; /** km in tunnels, on long bridges, and through protected land. */ tunnel?: number; bridge?: number; park?: number }
/** `free`: the line starts at its own first stop. `needs`: another new line that has to be a railway first. */
export interface LineData { region?: RegionId; needs?: LineId; join: { kind: 'station' | 'node' | 'edge' | 'free'; at: string; km?: number }; start: string; coach: boolean; replaces: string[]; /** Only for a cableway: heights in m, the way as the crow flies, and the shortest track a railway would need. */ climb?: { low: number; high: number; km: number; railKm: number }; stops: { id: string; name: string; lon: number; lat: number; state: string; district: string; pop: [number, number, number]; around?: Partial<Record<string, number>> }[]; routes: Partial<Record<RouteId, RouteData>> }
/** Populated grid cells near the railway: lon, lat, people. */
export type PopCells = [number, number, number][];
/** A change the player has made to the map. `onEdge` and `atKm` refer to the section as it was in the original map data. */
export type MapChange =
  | { day: number; kind: 'edge'; id: string; set: Partial<Pick<Edge, 'status' | 'tracks' | 'electrified' | 'maxKmh' | 'use'>> }
  | { day: number; kind: 'station'; id: string; set: Partial<Pick<Station, 'status' | 'kind' | 'loop'>> }
  | { day: number; kind: 'addStation'; station: Station; onEdge: string; atKm: number }
  | { day: number; kind: 'addLine'; id: LineId; route: RouteId; how: How; wired: boolean; tracks: 1 | 2; gauge?: 1000 | 1435 };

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
  /** Sections where a goods train has a track of its own round the town: there it is in nobody's way. */ apart?: string[];
  status: 'running' | 'paused';
  /** Extra trips each way at peak times. */
  peakExtra?: number;
  /** The player keeps this timetable in their own hands when staff look after the others. */
  hands?: boolean;
  /** Goes first at passing places, whatever its type. */
  priority?: boolean;
  /** A cheaper pass for regular riders. */
  pass?: boolean;
  /** Has a line "note.<id>" in the text files. */
  hasNote?: boolean;
  src: Partial<Record<'trips' | 'stops' | 'status' | 'stock', Label>>;
}
export interface FareTable { id: string; region: RegionId; base: number; perKm: number; src: Label; /** Share taken off between 10 am and 4 pm. */ offPeak?: number }

// ---- Assets ----

/** Condition 0 to 100. `known` is what the last inspection found; null = never inspected. */
export interface Condition { now: number; known: number | null; seen: number }
export interface TrainUnit {
  id: string; region: RegionId; type: StockId; gaugeMm: number; power: Power; cars: number; lengthM: number; axleLoadT: number;
  builtYear: number; km: number; condition: Condition; depot: string; service: string | null;
  tenure: 'owned' | 'leased'; status: 'active' | 'spare' | 'workshop' | 'retired';
  src: Label;
  /** Builder, and how it compares with a usual train: breakdowns, energy, upkeep. */ maker?: string; faults?: number; energy?: number; keep?: number;
  /** Days until which repairs are covered, and until which the builder looks after it. */ cover?: number; careUntil?: number; /** Built to the agency's own design. */ design?: boolean; /** An invented design from the museum. */ model?: string;
  /** End of a hire for a fixed term. */ until?: number; /** Day it leaves the workshop. */ back?: number; refit?: number; rebuild?: true; /** Counts as built in this year since its refit. */ renewed?: number;
}
export interface Depot { id: string; region: RegionId; station: string; src: Label }
/** Track sections have separate conditions for each part. wire is null where there is none. `bridges` covers bridges and culverts. */
export interface EdgeCondition { track: Condition; signals: Condition; wire: Condition | null; bridges: Condition | null }
export type Part = keyof EdgeCondition;

// ---- Trips, door to door ----

export type LegKind = 'access' | 'wait' | 'ride' | 'change' | 'onward';
/** `felt` is the cost in minutes as travellers weigh it: time, dislike and fare together. */
export interface TripLeg { kind: LegKind; mode: 'walk' | 'train'; minutes: number; fare: number; felt: number; from?: string; to?: string; service?: string }

// ---- Money ----

export type Category = 'fares' | 'freight' | 'grant' | 'loan' | 'trains' | 'leases' | 'stations' | 'track' | 'overhead' | 'interest' | 'changes' | 'repayment' | 'rescue' | 'repairs' | 'works' | 'buses' | 'projects' | 'quests' | 'reserve' | 'shops' | 'capitalGrant' | 'sandbox' | 'support' | 'land' | 'share' | 'factory' | 'opening';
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
  crews: number; parts: number; partsOnOrder: { day: number; n: number }[];
  /** Area managers plan the maintenance and order parts themselves. */
  autoCare: boolean;
  /** Money set aside for emergencies. */
  reserve: number;
  /** 0 sound, 1 warning, 2 squeeze, 3 rescue with conditions, 4 run partly by the ministry. */
  trouble: 0 | 1 | 2 | 3 | 4;
  /** Day on which the rescue is judged or the takeover ends. */
  until: number;
  /** Grants that can only pay for one kind of work. */
  funds: { purpose: FundId; left: number; until: number }[];
  bid: { purpose: FundId; day: number } | null; lastBid: number;
}
export type FundId = 'stations' | 'track' | 'access';
export type AlertLevel = 'info' | 'warning' | 'critical';
export interface Alert { day: number; level: AlertLevel; region: RegionId; msg: Msg; target?: { kind: 'service' | 'station' | 'edge' | 'money' | 'report' | 'project' | 'quest' | 'care' | 'bus' | 'skills' | 'line' | 'fleet' | 'moment' | 'paper'; id: string } }
/** Small encounters, milestones and the newspaper. Older saves have none. */
export interface LifeState { met: Record<string, { day: number; said: 'a' | 'b' }>; /** Who is here now. */ now?: string; last: number; mile: number; papers: number }

// ---- Failures and maintenance ----

export type FaultKind = 'brokenRail' | 'signalFault' | 'wireDown' | 'washout' | 'flood' | 'landslide' | 'trainFault' | 'crossing';
export interface Fault {
  id: string; day: number; region: RegionId; kind: FaultKind; part: Part | 'train';
  /** Edge id, or train id for a broken-down train. */
  at: string; left: number; cost: number;
  steady: boolean; buses: boolean;
  /** Condition when it failed: shown in the report on what went wrong. */
  condition: number; known: number | null; cause: Msg; avoid: Msg;
  /** A quest has taken over the decision: ordinary repair waits. */
  heldBy?: string;
}
export interface PastFault { day: number; region: RegionId; kind: FaultKind; at: string; condition: number; cause: Msg; avoid: Msg; days: number }
export type WorkType = 'inspect' | 'routine' | 'preventive' | 'overhaul' | 'drains' | 'ultrasonic' | 'clearing';
export type WorkMethod = 'night' | 'weekend' | 'full';
export interface Work { id: string; region: RegionId; edge: string; type: WorkType; part: Part; method: WorkMethod; buses: boolean; days: number; left: number; cost: number; auto?: boolean }

// ---- Buses, stations and projects ----

export interface BusRoute {
  id: string; region: RegionId; station: string; to: string; stops: [number, number][]; km: number; people: number;
  trips: number; fare: number; hold: number; status: 'running' | 'paused';
  /** The train timetable it was timed to; null = not timed. Out of step when that timetable has changed. */
  timedTo: string | null; follow: boolean; council: boolean; since: number;
  mode?: UrbanMode; /** A ring: buses go round one way. */ loop?: boolean;
  /** Along the streets, and the share of it on narrow ones. */ path?: [number, number][]; narrow?: number;
  operator?: string; /** Kept in the player's own hands when a manager runs the rest. */ hands?: boolean;
}
/** Works added with Milestone 3. */
export type PieceId = 'moto' | 'bridge' | 'gates' | 'cross' | 'lifts' | 'raise' | 'comfort' | 'shops' | 'drainage' | SmallId;
/** Small works, each with its own effect. */
export type SmallId = 'sheet' | 'helpPoint' | 'boards' | 'walks' | 'cool' | 'ramps' | 'passage' | 'footpath' | 'busStation';
export type UpgradeId = 'gate' | 'shelter' | 'busBay' | 'platform' | PieceId;
/** What has been built at a station. `at` says where: a plot number, or the place of the second footbridge. */
export type StationFit = Partial<Record<Exclude<UpgradeId, 'platform'>, true>> & { platformM?: number; at?: Partial<Record<UpgradeId, number>>; /** Day the broken lifts work again. */ liftOut?: number };
export type UrbanMode = 'bus' | 'brt' | 'tram' | 'metro';
export type GroupKey = 'car' | 'moto' | 'none';
export type DevPlan = 'compact' | 'affordable' | 'traders' | 'capture' | 'market' | 'protect';
export interface DevSite { plan: DevPlan; developer: string; since: number; /** Homes built, and those still empty. */ homes: number; empty: number; out: number; traders: number; runoff: number; cars: number; earned: number }
export type CaseId = 'nothing' | 'coach' | 'lanes' | 'old' | 'road' | 'new' | 'cable';
/** What a study found for one answer to a travel need. Money in RM, riders a day. */
export interface CaseOption { id: CaseId; cost: number; agency: number; minutes: number; riders: number; perYear: number; /** Tonnes a year for the customers along the line. */ goods?: number }
export interface LineState { due?: number; /** A study under way: answers worked out so far. */ part?: CaseOption[]; study?: CaseOption[]; reserved?: { route: RouteId; day: number }; since?: number }
export interface SupportDeal { service: string; perMonth: number; trips: number; until: number; misses: number }
export type SoilId = 'firm' | 'fill' | 'soft' | 'peat';
export interface Bid { firm: string; price: number; days: number }
export interface Detail { crossings: Crossing[]; around: Record<string, Partial<Record<'school' | 'campus' | 'hospital' | 'work' | 'shops' | 'busStops', number>>> }
/** A place where a road crosses the track on the level. `share` is the distance along the section of the original map. road: 1 service road to 5 main road. */
export interface Crossing { id: string; edge: string; share: number; at: [number, number]; road: number; n: string }
export type StageId = 'route' | 'deal' | 'study' | 'talks' | 'submission' | 'display' | 'environment' | 'land' | 'permits' | 'tender' | 'build' | 'inspection' | 'done';
export type GroupId = 'homeowners' | 'traders' | 'commuters' | 'landowners' | 'reserve';
export type Concern = 'noise' | 'compensation' | 'flooding' | 'parking' | 'jobs' | 'access';
export type MeasureId = 'townHall' | Concern | 'layout' | 'move';
export interface Group { id: GroupId; size: number; support: number; concern: Concern; known: boolean }
export interface Project {
  id: string; kind: 'halt' | 'loop' | 'upgrade' | 'double' | 'crossing' | 'line' | 'coach' | 'wire' | 'feeder' | 'urban' | 'renew' | 'siding' | 'works'; region: RegionId; started: number;
  /** Halt: site id. Loop and upgrade: station id. Double track: section id. Crossing: crossing id. */
  at: string; upgrade?: UpgradeId;
  stage: StageId; left: number; days: number; stages: StageId[];
  /** Set when the player has to decide something before it can go on. */
  blocked: Msg | null; ask: 'objections' | 'court' | 'money' | 'reinspect' | 'tender' | 'ground' | 'deal' | 'claims' | null;
  groups: Group[]; measures: MeasureId[]; skippedTalks: boolean; moved: boolean; joint: boolean;
  estimate: number; final: number; paid: number; staged: boolean;
  /** Where in the station plan it goes. */ slot?: number;
  /** What the ground is like, and whether anybody has looked. */ soil?: SoilId; surveyed?: boolean;
  bids?: Bid[]; firm?: string; method?: 'night' | 'close'; step?: string; guard?: 'barriers' | 'bridge';
  /** Only in Sabah and Sarawak: what was done before the route was agreed, land that people hold or claim, and the agreement between the governments. */
  care?: CareId[]; claims?: Claim[]; deal?: Deal; gauge?: 1000 | 1435;
  /** Stage of the factory. */ works?: 2 | 3 | 4 | 5 | 6;
  route?: RouteId; wired?: boolean; tracks?: 1 | 2; lanes?: boolean; /** Part of every bill that the governments pay. */ share?: number; /** City route to open when the work is done. */ bus?: BusRoute;
  log: { day: number; msg: Msg }[];
}

// ---- Sabah and Sarawak ----
export type CareId = 'meet' | 'map' | 'observer' | 'raise';
/** Land on the route that people use or claim. evidence: how well maps, papers and witnesses support it, 0 to 1. */
export interface Claim { id: string; at: [number, number]; near: string; kind: 'customary' | 'longhouse' | 'titled' | 'burial'; evidence: number; known: boolean; want: 'pay' | 'route' | 'share'; status: 'open' | 'agreed' | 'moved' | 'forced' | 'court'; refused: number; until?: number }
export interface Deal { fed: number; state: number; owner: 'federal' | 'state' | 'joint'; operator: 'agency' | 'joint'; local: 0 | 1 | 2; revenue: 0 | 10 | 20; over: 'agency' | 'shared' }
export type Want = 'cost' | 'rural' | 'industry' | 'climate' | 'cities' | 'jobs';
export interface Gov { leader: number; wants: [Want, Want]; next: number; met: number; since: number }
export interface FreightDeal { id: string; price: number; service: string; until: number; tonnes: number; moved: number; last: number; misses: number; /** How its trains pass homes, and the day from which they can. */ path?: 'day' | 'night' | 'loops' | 'apart'; pathDay?: number; pathOpen?: true; walls?: true }
/** The people who build. `owed`: those of the crew who still pay back a recruiter. */
export interface WorkersState { rule: 'none' | 'promise' | 'check'; recruit: 'fair' | 'cheap'; homes: 'basic' | 'good'; crew: number; owed: number; local: number; coming: { day: number; n: number; kind: 'fair' | 'cheap' | 'learn' }[]; frozen: number; goals: Record<string, number>; met: string[]; found: number }

// ---- Quests, levels ----

export interface QuestRun { id: string; stage: string; since: number; /** The player was told that the time runs out. */ told?: true; ctx: Record<string, string>; result?: Msg }
export interface QuestState { offers: QuestRun[]; active: QuestRun[]; past: { id: string; day: number; end: string; at?: string; /** Nobody answered in time. */ lapsed?: true; /** Day on which a letter came afterwards. */ wrote?: number }[]; flags: Record<string, number>; lastOffer: number }
/** A running cost the player has promised to pay, such as a crossing keeper. */
export interface Standing { id: string; region: RegionId; perMonth: number; name: Msg; quest: string; flag: string }

export interface GameState {
  version: 13; seed: number;
  /** Days since 1 January 2027, and minutes after midnight. */
  day: number; minute: number;
  regions: Record<RegionId, RegionState>;
  services: ServiceSpec[]; fares: FareTable[];
  trains: TrainUnit[]; depots: Depot[];
  edgeCondition: Record<string, EdgeCondition>; stationCondition: Record<string, Condition>;
  changes: MapChange[];
  alerts: Alert[]; pauseAt: AlertLevel; life?: LifeState;
  nextId: number;
  /** Condition of each section that today's timetable is planned for: updated monthly and when work ends. */
  planned: Record<string, number>;
  /** Goes up with every change that affects ridership or the timetable. */
  rev: number;
  faults: Fault[]; past: PastFault[]; works: Work[];
  /** Day until which a section has cleared drains, a rail test or cut vegetation. */
  protect: Record<string, Partial<Record<'drains' | 'ultrasonic' | 'clearing', number>>>;
  /** Culverts with a hidden cause of failure, and whether it has been dealt with. */
  weak: Record<string, boolean>;
  /** Minutes added to every train on a section, by a decision such as a guarded crossing. */
  slow: Record<string, number>;
  buses: BusRoute[]; fit: Record<string, StationFit>;
  /** People with a special reason to use a station, such as shift workers with a bus. */
  extra: Record<string, number>;
  projects: Project[]; quests: QuestState; standing: Standing[];
  relations: { federal: number; state: Record<string, number>; council: Record<string, number> };
  /** Trust of the people living near a station, 0 to 100; 50 at the start. */
  trust: Record<string, number>;
  act: { done: string[]; streak: number; target: number; won: number | null; reviewed: boolean };
  player: { xp: number; skills: string[]; sandbox: boolean; best: Record<string, number>; lastChoice: number; punctual: number;
    /** Hard mode: a takeover ends the game. */ hard: boolean; over: number | null;
    /** Sandbox: money never runs out. */ freeMoney: boolean; /** Delay mode: an ageing, crowded network. */ late?: boolean;
    /** Ranks of the small gains beyond level 50, and the look of the trains. */ mastery: Record<string, number>; paint: number };
  tools: { fuelFixed: number; schoolAt: string; schoolUntil: number; pool: string; watch: string; cheapLoan: string[]; crewsDue: number; types: Record<string, number>; council: boolean; /** Day the supply contract ends, and the price level it fixed. */ supplyUntil: number; supplyPrice: number };
  /** Counted at the end of each month: people boarding, and the share of them who change trains. */
  flow: Record<string, { on: number; chg: number }>;
  /** Level crossings that have been improved. */
  guards: Record<string, 'barriers' | 'bridge'>;
  lines: Partial<Record<LineId, LineState>>;
  /** Stations where trains wait for each other. */ hubs: Record<string, true>;
  roads: { fuel: number; /** Day a state's main roads were last widened. */ wide: Record<string, number>; rts: boolean };
  concession: boolean; dev: Record<string, DevSite>; support: SupportDeal[];
  /** Extra megawatts by feeding point. */ feeders: Record<string, number>;
  buses2: { care: 0 | 1 | 2; budget: number; drivers: number; training: { day: number; n: number }[] };
  acts: { done: string[]; streak: number; won2: number | null; won3: number | null; won4: number | null; won5: number | null; won6: number | null; won7: number | null };
  /** Governments by name: 'federal' or the state. */ gov: Record<string, Gov>;
  /** Cableways: what has been added to each. */ cableways: Partial<Record<LineId, { gear?: true }>>; /** Papers are checked before boarding, not at the border. */ borderEarly: boolean; /** Day from which extra loops are ready, by line or 'port'. */ loops: Record<string, number>; /** Lines that close for the winter months, with buses in their place. */ winter: Partial<Record<LineId, true>>;
  /** Good and bad years: the answers given so far, by the number of the spell. */ economy: { calm: boolean; done: Record<string, string> };
  workers: WorkersState;
  /** Agreements in force, by line. */ deals: Partial<Record<LineId, Deal>>;
  freight: { deals: FreightDeal[]; terminals: Record<string, true> };
  /** Ways to a station besides walking and buses. */ last: Record<string, { bike?: true; hail?: true; vans?: number }>;
  /** 0 separate tickets, 1 one ticket for every train and bus, 2 with a promise to get people home. */ ticket: 0 | 1 | 2;
  /** Live times on phones and at stations. */ live: boolean;
  /** Extra trains at long holidays: none, some, or all that can be found. */ rush: 0 | 1 | 2;
  events: { active: { id: string; region: RegionId; until: number; fixed?: boolean }[]; last: Record<string, number>; count: Partial<Record<RegionId, { carried: number; away: number }>> };
  /** Simple modes: what staff look after. */ help: { buses: boolean; timetable: boolean; fleet: boolean; works: boolean };
  /** Everything about owning trains, buses and the power supply. */ fleet: FleetState;
  /** The agency's own train factory. */ factory: FactoryState;
  /** The last test of Act 7. */ last6: FinalState;
}
// ---- Rolling stock ----
export interface TrainBid { maker: string; /** For one set, RM. */ price: number; days: number; /** How much the builder will give in talks. */ bend: number; /** Only for the agency's own factory: how good its trains are today. */ own?: { energy: number; keep: number; faults: number; life: number } }
export type OrderStage = 'spec' | 'tender' | 'bids' | 'talks' | 'build' | 'ship' | 'test';
export interface Order {
  id: string; region: RegionId; type: StockId; n: number; options: string[]; stage: OrderStage; left: number; bids: TrainBid[]; maker: string; price: number; terms: string[]; refused: number;
  /** Paid by the ministry, 0 to 1. */ share: number; /** Exchange rate on the day of signing. */ fx0: number; paid: number; granted: number; /** Days of delay still hidden until the work is half done. */ slip: number; due: number; half: boolean; /** An invented design from the museum. */ model?: string; /** A railway that buys together with the agency; `left` once it has pulled out. */ joint?: string; jointLeft?: true; failed?: boolean; /** Finished in the agency's own factory. */ made?: boolean;
}
export interface CrewState { drivers: number; techs: number; training: { day: number; n: number; kind: 'driver' | 'tech' }[] }
export interface FleetState {
  orders: Order[]; /** Rights to buy more on old terms. */ options: { type: StockId; region: RegionId; maker: string; specs: string[]; terms: string[]; price: number; bend: number; days: number; n: number; until: number; model?: string }[];
  coming: { day: number; region: RegionId; type: StockId; n: number; built: number; condition: number; maker?: string; faults?: number; keep?: number }[]; sold: string[];
  works: { what: 'depot' | 'yard' | 'regen' | 'solar' | 'backup' | 'battery'; at: string; region: RegionId; day: number }[];
  /** Places for trains by depot, now and at the start. */ depots: Record<string, number>; first: Record<string, number>;
  check: Record<RegionId, 0 | 1 | 2>; crew: Record<RegionId, CrewState>; staff: Partial<Record<'fleet' | 'buyer' | 'people' | 'power', string>>;
  cars: Record<RegionId, { wagon: number; coach: number }>;
  /** Staff hire and train people by themselves. */ hire: boolean; /** Borrowed people fill gaps. */ agency: boolean; /** Trains without a place go to workshops of others. */ outside: boolean;
  /** Contracts that taught the workshops something. */ know: number;
  road: { list: { kind: 'diesel' | 'electric' | 'tram'; n: number; day: number }[]; coming: { kind: 'diesel' | 'electric' | 'tram'; n: number; day: number }[]; room: number; spares: boolean };
  volt: { regen: boolean; solar: Record<string, true>; backup: Record<string, true>; /** Feeding points out of order, and the day they come back. */ out: Record<string, number>; fixed: number; /** What the player did about each point that is out, with the day it starts to help. */ did: Record<string, Partial<Record<OutageAnswer, number>>>; battery: Record<string, true>; /** No random outages. */ calm: boolean };
}

// ---- The factory ----
/** One month of the factory's accounts. Income counts as work is done, not when money arrives. */
export interface WorksBook { month: number; income: number; parts: number; wages: number; fixed: number; fees: number; other: number; cars: number; refurb: number; used: number }
export interface WorksJob {
  id: string; kind: 'own' | 'export' | 'refurb'; type: StockId; /** Customer, for work from outside. */ name: string; n: number; cars: number; /** Cars finished; can be a fraction. */ done: number;
  /** For the whole job. */ price: number; /** Money received so far. */ got: number; due: number; /** Own order this belongs to. */ order?: string; /** The agency's own train in for a refit. */ train?: string; design?: boolean;
}
export interface WorksOffer { id: string; kind: 'export' | 'refurb'; type: StockId; name: string; n: number; cars: number; price: number; until: number; /** A bid that waits for an answer. */ bid?: { level: string; price: number; day: number } }
export interface FactoryState {
  /** 0 until the first workshop opens. */ stage: 0 | 2 | 3 | 4 | 5 | 6; site: string; partner: string; joint: 'licence' | 'major' | 'even' | 'minor' | ''; /** The agency's part. */ share: number; /** What the partner has put in. */ theirs: number;
  /** The factory's own account. */ cash: number; people: number; target: number; training: { day: number; n: number }[];
  made: Partial<Record<StockId, number>>; refurb: number; tech: number; exports: number;
  jobs: WorksJob[]; offers: WorksOffer[]; suppliers: Record<string, { due: number; cars: number }>;
  now: WorksBook; books: WorksBook[]; idle: number; margin: number; steady: { type: StockId; n: number; region: RegionId; next: number } | null;
  design: { focus: string[]; due: number; done: boolean; /** Cars built before it. */ from: number } | null; /** Work and pay in the current month. */ worked: number; able: number;
}
/** The test at the end of Act 7: a hard season in which nobody asks the player anything. */
export interface FinalState { state: 'none' | 'on' | 'done'; from: number; until: number; tries: number; again: number; days: number; onTime: number; riders: number; before: number; lost: number; cash: number; scores: Record<string, number>; end: string }
