/** Runs the quests described in src/data/quests.ts. Facts, finders and effects are the only words a quest may use. */
import { ACT1, FAULTS, QUESTS } from '../config/works';
import { DELAY, STOCK, wayOf } from '../config/balance';
import { QUESTS_DATA, type Cond, type Effect, type Quest } from '../data/quests';
import { calendarMonth } from './calendar';
import type { Game, Result } from './game';
import { lineRiders, lineServices } from './progress';
import { rel, trust } from './projects';
import { edgeOf, guardOf } from './crossings';
import { stockOf } from './demand';
import { nextHoliday } from './season';
import { pick, rand } from './rng';
import type { QuestRun, RegionId, ServiceSpec, Station } from './types';

type Ctx = QuestRun['ctx'];
/** Facts a condition can test, with the range each can take (used by the validator). */
export const FACTS: Record<string, { min: number; max: number; get: (g: Game, r: QuestRun) => number }> = {
  day: { min: 0, max: 1e6, get: (g) => g.state.day },
  fullDays: { min: 0, max: 1e6, get: (g) => g.state.quests.flags.fullDays ?? 0 },
  'line.trips': { min: 0, max: 90, get: (g) => Math.max(0, ...on(g).map((s) => s.tripsPerDay)) },
  'line.last': { min: 0, max: 1439, get: (g) => Math.max(0, ...on(g).map((s) => s.lastDep)) },
  'line.riders': { min: 0, max: 1e6, get: (g) => lineRiders(g) },
  'edge.condition': { min: 0, max: 100, get: (g, r) => g.state.edgeCondition[r.ctx.edge]?.track.now ?? 0 },
  /** Days until the busy days of the next long holiday. */
  holidayIn: { min: 0, max: 366, get: (g) => nextHoliday(g.state.day, 'peninsula').from - g.state.day },
  /** 1 when trains at the place of the quest leave people behind at the busiest time. */
  crowded: { min: 0, max: 5, get: (g, r) => crowding(g, r.ctx.station) },
  stopTrips: { min: 0, max: 400, get: (g, r) => g.trainsAt(r.ctx.station).trips },
  luck: { min: 0, max: 1, get: (g, r) => rand(g.state.seed, 'quest', r.since, r.id + r.stage) },
  reviewDue: { min: 0, max: 1, get: (g) => +(g.state.act.won === null && !g.state.act.reviewed && g.state.day >= ACT1.reviewYears * 365) },
};
const on = (g: Game) => lineServices(g).filter((s) => s.status === 'running');
/** Finds the place a quest is about, or null when there is none. */
export const FINDERS: Record<string, (g: Game) => Ctx | null> = {
  line: (g) => { const s = on(g)[0] ?? g.service('sh2'); if (!s) return null; const way = g.graph.routeVia(s.stops, wayOf(s.stock)); return way ? { service: s.id, edge: way.steps[Math.floor(way.steps.length / 2)].edge.id, station: s.stops[s.stops.length - 1] } : null; },
  pasirGudang: (g) => { const s = g.net.stations.find((x) => x.name === 'Pasir Gudang' && x.playable); return s && on(g).some((x) => x.stops.includes(s.id)) ? { station: s.id } : null; },
  /** A stop on a new line that trains or coaches have served for a while. */
  newStop: (g) => { const s = [...g.graph.stations.values()].find((x) => x.id.startsWith('n-') && g.state.services.some((y) => y.status === 'running' && y.fare && y.stops.includes(x.id)) && Object.values(g.state.lines).some((l) => l!.since !== undefined && g.state.day - l!.since > 30)); return s ? { station: s.id } : null; },
  schoolStop: (g) => stopLike(g, (n) => n > 300 && n < 6000),
  quietStop: (g) => stopLike(g, (n) => n > 20 && n <= 300),
  /** A served stop where boats to an island leave. */
  jettyStop: (g) => { const s = [...g.graph.stations.values()].find((x) => JETTIES.includes(x.name) && x.status === 'open' && g.trainsAt(x.id).trips > 0); return s ? { station: s.id } : null; },
  closedHalt: (g) => pickStop(g, (s) => s.playable && s.status !== 'open' && s.region === 'peninsula' && s.name !== 'Terminal Skypark' && !s.id.startsWith('n-')),
  bigStation: (g) => stopLike(g, (n) => n > 3000),
  busyStation: (g) => stopLike(g, (n) => n > 900),
  oldStation: (g) => pickStop(g, (s) => served(g, s) && !/^[nhc]-/.test(s.id) && (g.state.flow[s.id]?.on ?? 0) > 150 && s.region === 'peninsula'),
  freightTown: (g) => pickStop(g, (s) => served(g, s) && ['Ipoh', 'Kluang', 'Kulai', 'Bukit Mertajam', 'Sungai Petani', 'Seremban', 'Nilai'].includes(s.name)),
  eastTown: (g) => pickStop(g, (s) => served(g, s) && ['Tumpat', 'Wakaf Bharu', 'Pasir Mas'].includes(s.name)),
  gorgeTown: (g) => (g.services('sabah').some((s) => s.status === 'running') ? pickStop(g, (s) => ['Rayoh', 'Pangi', 'Tenom'].includes(s.name)) : null),
  sabahStop: (g) => pickStop(g, (s) => s.region === 'sabah' && served(g, s)),
  busyLine: (g) => { const s = running(g).sort((a, b) => riders(g, b) - riders(g, a))[0]; return s ? { service: s.id, station: s.stops[Math.floor(s.stops.length / 2)] } : null; },
  wiredLine: (g) => { const s = running(g).find((x) => STOCK[x.stock].electric); return s ? { service: s.id, station: s.stops[1] } : null; },
  longStation: (g) => { const s = running(g).find((x) => x.category === 'express'); return s ? { service: s.id, station: s.stops[0] } : null; },
  crossingTown: (g) => { const x = g.crossings.filter((c) => guardOf(g, c) !== 'bridge' && g.graph.edges.get(edgeOf(g, c))); if (!x.length) return null; const e = g.graph.edges.get(edgeOf(g, x[Math.floor(rand(g.state.seed, 'horn', Math.floor(g.state.day / 90)) * x.length)]))!, s = g.nearStation(e); return s && served(g, g.graph.stations.get(s)!) ? { station: s } : null; },
  // ---- for the templates ----
  worstTrack: (g) => { let best = '', low = 48; for (const [e, c] of Object.entries(g.state.edgeCondition)) if (c.track.known !== null && c.track.known < low && !g.state.works.some((w) => w.edge === e)) { low = c.track.known; best = e; } const s = best && g.nearStation(g.graph.edges.get(best)!); return s ? { edge: best, station: s } : null; },
  fullTrain: (g) => { const s = running(g).find((x) => crowding(g, x.stops[0]) > 1); return s ? { service: s.id, station: s.stops[0] } : null; },
  thinTown: (g) => pickStop(g, (s) => s.playable && s.status === 'open' && s.pop3 > 25_000 && g.trainsAt(s.id).trips < 5 && !g.state.buses.some((b) => b.station === s.id)),
  angryTown: (g) => { const low = Object.entries(g.state.trust).filter(([id, n]) => n < 28 && g.graph.stations.has(id)).sort((a, b) => a[1] - b[1])[0]; return low ? { station: low[0] } : null; },
  lateLine: (g) => { const s = running(g).filter((x) => (g.forecast(x.region).onTime[x.id] ?? 1) < 0.72 && riders(g, x) > 200)[0]; return s ? { service: s.id, station: s.stops[s.stops.length - 1] } : null; },
  repeatCulvert: (g) => { const n: Record<string, number> = {}; for (const f of g.state.past) if (f.kind === 'washout' && g.state.weak[f.at] && f.day > g.state.day - 365) n[f.at] = (n[f.at] ?? 0) + 1; const e = Object.keys(n).find((k) => n[k] >= 2); return e ? { edge: e } : null; },
  signalFault: (g) => { const f = g.state.past.find((x) => x.kind === 'signalFault' && x.days >= 2 && x.day > g.state.day - 30); return f ? { edge: f.at } : null; },
  floodedEast: (g) => { const wet = DELAY.monsoon.peninsula[calendarMonth(g.state.day)] > 0.015; const f = wet && g.state.faults.find((x) => x.region === 'peninsula' && (x.kind === 'washout' || x.kind === 'flood') && g.isEast(x.at) && x.day >= g.state.day - 1 && !g.state.weak[x.at]); return f ? { edge: f.at, fault: f.id } : null; },
};
const running = (g: Game) => g.state.services.filter((s) => s.status === 'running' && s.fare), riders = (g: Game, s: ServiceSpec) => g.state.regions[s.region].riders[s.id] ?? 0;
const served = (g: Game, s: Station) => s.playable && s.status === 'open' && g.trainsAt(s.id).trips > 0;
/** One of the places that fit, by chance. It stays the same for a season. */
const pickStop = (g: Game, ok: (s: Station) => boolean): Ctx | null => { const list = [...g.graph.stations.values()].filter(ok); return list.length ? { station: pick(list, g.state.seed, 'place', Math.floor(g.state.day / 90)).id } : null; };
/** Fullest train at a station at its busiest time, against its places. */
const crowding = (g: Game, id: string) => { const r = g.graph.stations.get(id)?.region; return r ? Math.max(0, ...running(g).filter((s) => s.stops.includes(id)).map((s) => (g.forecast(r).demand.services[s.id]?.peakLoad ?? 0) / stockOf(s).capacity)) : 0; };
/** The stop in the game where an island ferry leaves [unverified; the ferry firm in the quest is invented]. */
const JETTIES = ['Mersing'];
const stopLike = (g: Game, ok: (perDay: number) => boolean): Ctx | null => {
  const list = [...g.graph.stations.values()].filter((s) => s.playable && s.status === 'open' && g.trainsAt(s.id).trips > 0 && ok(g.state.flow[s.id]?.on ?? 0) && !g.state.extra[s.id]);
  return list.length ? { station: list[Math.floor(rand(g.state.seed, 'stop', Math.floor(g.state.day / 90)) * list.length)].id } : null;
};
/** Whose money a quest uses: the region of the station or line it is about. */
export const regionOf = (g: Game, r: QuestRun): RegionId => g.graph.stations.get(r.ctx.station)?.region ?? 'peninsula';
/** What a choice or an ending can change. */
export const EFFECTS: Record<string, (g: Game, e: Effect, r: QuestRun) => void> = {
  pay: (g, e, r) => g.pay(regionOf(g, r), 'quests', 'q.' + r.id, e.n!),
  monthly: (g, e, r) => { g.state.standing.push({ id: `s${g.state.nextId++}`, region: regionOf(g, r), perMonth: e.n!, name: { key: `q.${r.id}.pay.${e.name}.${e.n}` }, quest: r.id, flag: e.name! }); g.state.quests.flags[e.name!] = 1; },
  /** A lasting income, shown among the promises. */
  income: (g, e, r) => { g.state.standing.push({ id: `s${g.state.nextId++}`, region: regionOf(g, r), perMonth: -e.n!, name: { key: 'income.' + e.name }, quest: r.id, flag: e.name! }); },
  mend: (g, e, r) => { const c = g.state.edgeCondition[r.ctx.edge]?.track; if (c) { c.now = Math.min(100, c.now + e.n!); c.known = Math.round(c.now); c.seen = g.state.day; g.bump(); } },
  stopMonthly: (g, e) => { g.state.standing = g.state.standing.filter((s) => s.flag !== e.name); g.state.quests.flags[e.name!] = 0; },
  flag: (g, e) => { g.state.quests.flags[e.name!] = e.n!; },
  until: (g, e) => { g.state.quests.flags[e.name!] = g.state.day + e.n!; },
  xp: (g, e) => g.addXp(e.n!),
  trust: (g, e, r) => { if (r.ctx.station) trust(g, r.ctx.station, e.n!); },
  relations: (g, e) => rel(g, e.who as 'federal', e.n!),
  slow: (g, e, r) => { if (r.ctx.edge) { g.state.slow[r.ctx.edge] = e.n!; g.bump(); } },
  slowUntil: (g, e, r) => { g.state.slow[r.ctx.edge] = 3; g.state.quests.flags['slowEnd:' + r.ctx.edge] = g.state.day + e.n!; g.bump(); },
  people: (g, e, r) => { g.state.extra[r.ctx.station] = e.n!; g.bump(); },
  shut: (g, e, r) => { const c = g.state.edgeCondition[r.ctx.edge]?.bridges; g.state.works.push({ id: `w${g.state.nextId++}`, region: regionOf(g, r), edge: r.ctx.edge, type: 'overhaul', part: 'bridges', method: 'full', buses: true, days: e.n!, left: e.n!, cost: 0 }); if (c) c.known = c.known ?? Math.round(c.now); },
  fixCulvert: (g, _e, r) => { g.state.weak[r.ctx.edge] = false; },
  faultDays: (g, e, r) => { const f = g.state.faults.find((x) => x.id === r.ctx.fault); if (f) { f.heldBy = undefined; f.left = e.n!; } },
  trimTarget: (g) => { g.state.act.target = ACT1.trimmedTarget; g.state.act.streak = 0; },
};

export function test(g: Game, c: Cond, r: QuestRun): boolean {
  if (Array.isArray(c)) { const [f, op, n] = c, v = f.startsWith('flag:') ? g.state.quests.flags[f.slice(5)] ?? 0 : FACTS[f].get(g, r); return op === '<' ? v < n : op === '<=' ? v <= n : op === '>' ? v > n : op === '>=' ? v >= n : v === n; }
  if ('all' in c) return c.all.every((x) => test(g, x, r)); if ('any' in c) return c.any.some((x) => test(g, x, r)); return !test(g, c.not, r);
}
/** The day is checked first: looking for a place takes longer. */
const cheap = (g: Game, c: Cond): boolean => (Array.isArray(c) ? c[0] !== 'day' && c[0] !== 'holidayIn' || test(g, c, { id: '', stage: '', since: 0, ctx: {} }) : 'all' in c ? c.all.every((x) => cheap(g, x)) : true);
/** Blanks that quest texts may use. */
export const placeOf = (g: Game, r: Pick<QuestRun, 'ctx'>) => ({ station: g.graph.stations.get(r.ctx.station)?.name ?? '' });
/** Days in which a request can still be answered, today included. */
export const leftOf = (g: Game, r: QuestRun) => Math.max(0, (questOf(r.id).offerDays ?? QUESTS.offerDays) - (g.state.day - r.since));
export const questOf = (id: string): Quest => QUESTS_DATA.find((q) => q.id === id)!;

export function questsDay(g: Game) {
  const q = g.state.quests, day = g.state.day;
  for (const k of Object.keys(q.flags)) if (k.startsWith('slowEnd:') && q.flags[k] <= day) { delete g.state.slow[k.slice(8)]; delete q.flags[k]; g.bump(); }
  // People do not vanish without a word: a last reminder that stops the clock, and a letter some weeks after a good ending.
  for (const o of q.offers) if (!o.told && leftOf(g, o) <= (questOf(o.id).urgent && questOf(o.id).offerDays! < 14 ? 0 : QUESTS.remind)) { o.told = true; g.alert('warning', regionOf(g, o), { key: 'alert.questLast', args: { title: `@q.${o.id}.title`, n: leftOf(g, o) } }, { kind: 'quest', id: o.id }); }
  for (const p of q.past) if (p.end && p.wrote === undefined && day - p.day === QUESTS.letterDays && questOf(p.id).stages[p.end]?.type === 'end' && (questOf(p.id).stages[p.end] as { good: boolean }).good) { p.wrote = day; g.alert('info', 'peninsula', { key: 'alert.letter', args: { title: `@q.${p.id}.title` } }, { kind: 'quest', id: p.id }); }
  for (const o of [...q.offers]) if (day - o.since > (questOf(o.id).offerDays ?? QUESTS.offerDays)) { decline(g, o.id); q.past.at(-1)!.lapsed = true; g.alert('info', regionOf(g, o), { key: 'alert.questLapsed', args: { name: `@q.${o.id}.title` } }, { kind: 'quest', id: o.id }); }
  // Each day the search starts at another quest, so that the first in the file do not crowd out the rest.
  const from = Math.floor(rand(g.state.seed, 'questOrder', day) * QUESTS_DATA.length);
  for (const d of [...QUESTS_DATA.slice(from), ...QUESTS_DATA.slice(0, from)]) {
    if (q.offers.length >= QUESTS.maxOffers) break;
    if (q.offers.some((x) => x.id === d.id) || q.active.some((x) => x.id === d.id)) continue;
    if (!d.urgent && day - q.lastOffer < QUESTS.gapDays) continue;
    if (q.past.some((p) => p.id === d.id && !d.repeat && (d.urgent ? day - p.day < (p.end ? QUESTS.cooldownYears : 1) * 365 : p.end !== '' || day - p.day < QUESTS.cooldownYears * 365))) continue; // a story is told once; one that was turned down may come back
    if (d.repeat && q.past.some((p) => p.id === d.id && day - p.day < QUESTS.repeatGap)) continue;
    if (!cheap(g, d.when)) continue; const ctx = FINDERS[d.find](g); if (!ctx) continue;
    if (d.repeat && q.past.some((p) => p.id === d.id && p.at === ctx.station && day - p.day < QUESTS.cooldownYears * 365)) continue;
    const r: QuestRun = { id: d.id, stage: '', since: day, ctx }; if (!test(g, d.when, r)) continue;
    q.offers.push(r); if (!d.urgent) q.lastOffer = day; if (d.id === 'review') g.state.act.reviewed = true;
    const f = ctx.fault && g.state.faults.find((x) => x.id === ctx.fault); if (f) f.heldBy = d.id;
    g.alert(d.urgent ? 'critical' : 'warning', regionOf(g, r), { key: 'alert.quest', args: { title: `@q.${d.id}.title` } }, { kind: 'quest', id: d.id });
  }
  for (const r of [...q.active]) { const s = questOf(r.id).stages[r.stage]; if (s.type === 'wait' && day - r.since >= s.days) go(g, r, s.next); }
}
/** `quiet` when the player is already looking at the quest. */
function go(g: Game, r: QuestRun, to: string, quiet = false) {
  const d = questOf(r.id); r.since = g.state.day;
  for (let n = 0; n < 20; n++) {
    r.stage = to; const s = d.stages[to];
    if (s.type === 'branch') { to = s.branches.find((b) => test(g, b.if, r))?.next ?? s.else; continue; }
    if (s.type === 'wait') { run(g, s.effects, r); return; }
    if (s.type === 'choice') { if (!quiet) g.alert('warning', regionOf(g, r), { key: 'alert.questChoice', args: { title: `@q.${r.id}.title` } }, { kind: 'quest', id: r.id }); return; }
    run(g, s.effects, r); const q = g.state.quests; q.active = q.active.filter((x) => x !== r); q.past.push({ id: r.id, day: g.state.day, end: to, at: r.ctx.station });
    const f = r.ctx.fault && g.state.faults.find((x) => x.id === r.ctx.fault); if (f) f.heldBy = undefined;
    g.alert('warning', regionOf(g, r), { key: s.good ? 'alert.questGood' : 'alert.questBad', args: { title: `@q.${r.id}.title` } }, { kind: 'quest', id: r.id }); return;
  }
}
const run = (g: Game, list: Effect[] | undefined, r: QuestRun) => list?.forEach((e) => EFFECTS[e.do](g, e, r));

export function accept(g: Game, id: string): Result {
  const q = g.state.quests, o = q.offers.find((x) => x.id === id); if (!o) return g.no('answered');
  q.offers = q.offers.filter((x) => x !== o); q.active.push(o); o.result = { key: `q.${id}.offer`, args: placeOf(g, o) }; go(g, o, questOf(id).start, true); g.choice(); return { ok: true };
}
export function decline(g: Game, id: string) {
  const q = g.state.quests, o = q.offers.find((x) => x.id === id); if (!o) return;
  q.offers = q.offers.filter((x) => x !== o); q.past.push({ id, day: g.state.day, end: '', at: o.ctx.station });
  const f = o.ctx.fault && g.state.faults.find((x) => x.id === o.ctx.fault); if (f) { f.heldBy = undefined; f.left = Math.max(f.left, FAULTS.kinds[f.kind].days); }
}
export function choose(g: Game, id: string, choice: string): Result {
  const r = g.state.quests.active.find((x) => x.id === id); if (!r) return g.no('answered');
  const s = questOf(id).stages[r.stage]; if (s.type !== 'choice') return g.no('answered');
  const c = s.choices.find((x) => x.id === choice); if (!c || (c.needs && !test(g, c.needs, r))) return g.no('answered');
  const due = c.effects.filter((e) => e.do === 'pay').reduce((a, e) => a + e.n!, 0); if (due > g.state.regions[regionOf(g, r)].cash) return g.no('noCash');
  const at = r.stage; run(g, c.effects, r); r.result = { key: `q.${id}.${at}.${choice}.result`, args: placeOf(g, r) }; go(g, r, c.next, true); g.choice(); return { ok: true };
}
/** Ends a running cost the player promised. People notice. */
export function cancelStanding(g: Game, id: string) {
  const s = g.state.standing.find((x) => x.id === id); if (!s) return;
  g.state.standing = g.state.standing.filter((x) => x !== s); g.state.quests.flags[s.flag] = 0;
  const past = g.state.quests.past.find((p) => p.id === s.quest), at = FINDERS.pasirGudang(g)?.station ?? FINDERS.line(g)?.station;
  if (s.flag === 'nightService' && at) { g.state.extra[at] = 0; g.state.quests.flags.lateTrain = 0; }
  if (past && at) { trust(g, at, -12); if (s.quest === 'gap') g.state.quests.flags.rohani = -12; g.alert('warning', 'peninsula', { key: 'alert.promiseBroken', args: { name: '@' + s.name.key } }, { kind: 'quest', id: s.quest }); }
  if (s.flag === 'gapGuard') for (const e of Object.keys(g.state.slow)) if (!g.state.quests.flags['slowEnd:' + e]) delete g.state.slow[e];
  g.bump();
}

/** Problems in the quest data: unreachable or missing stages, missing texts, unknown words, conditions that can never hold. */
export function validate(list: Quest[]): string[] {
  const bad: string[] = [], tx = (w: string, t?: { en: string; ms: string }) => { if (!t?.en?.trim() || !t?.ms?.trim()) bad.push(`${w}: missing text`); };
  const ids = new Set<string>();
  for (const q of list) {
    if (ids.has(q.id)) bad.push(`${q.id}: used twice`); ids.add(q.id);
    const cond = (c: Cond, w: string): void => {
      if (Array.isArray(c)) {
        const [f, op, n] = c; if (f.startsWith('flag:')) { const name = f.slice(5); if (n !== 0 && !list.some((x) => Object.values(x.stages).some((s) => (s.type === 'choice' ? s.choices.flatMap((k) => k.effects) : 'effects' in s ? s.effects ?? [] : []).some((e) => e.name === name)))) bad.push(`${w}: nothing ever sets ${name}`); return; }
        const k = FACTS[f]; if (!k) { bad.push(`${w}: unknown fact ${f}`); return; }
        if ((op === '<' && n <= k.min) || (op === '<=' && n < k.min) || (op === '>' && n >= k.max) || (op === '>=' && n > k.max) || (op === '==' && (n < k.min || n > k.max))) bad.push(`${w}: ${f} ${op} ${n} can never hold`);
        return;
      }
      if ('not' in c) return cond(c.not, w); const all = 'all' in c ? c.all : c.any; all.forEach((x) => cond(x, w));
      if ('all' in c) for (const a of c.all) for (const b of c.all) if (Array.isArray(a) && Array.isArray(b) && a[0] === b[0] && a[1].startsWith('<') && b[1].startsWith('>') && a[2] <= b[2]) bad.push(`${w}: ${a[0]} cannot be both`);
    };
    for (const k of ['title', 'people', 'cause', 'offer'] as const) tx(`${q.id}.${k}`, q[k]);
    if (!FINDERS[q.find]) bad.push(`${q.id}: unknown finder ${q.find}`); cond(q.when, `${q.id}.when`);
    const seen = new Set<string>(), todo = [q.start]; let ends = 0;
    while (todo.length) {
      const id = todo.pop()!; if (seen.has(id)) continue; seen.add(id); const s = q.stages[id], w = `${q.id}.${id}`; if (!s) { bad.push(`${w}: no such stage`); continue; }
      if (s.type !== 'branch') tx(w, s.text);
      const eff = (l?: Effect[]) => l?.forEach((e) => { if (!EFFECTS[e.do]) bad.push(`${w}: unknown effect ${e.do}`); });
      if (s.type === 'wait') { eff(s.effects); if (!(s.days > 0)) bad.push(`${w}: no days`); todo.push(s.next); }
      if (s.type === 'choice') { if (s.choices.length < 2) bad.push(`${w}: not a real choice`); if (s.choices.every((c) => c.needs) && s.choices.length < 3) bad.push(`${w}: may have no way out`); for (const c of s.choices) { for (const k of ['label', 'cost', 'result'] as const) tx(`${w}.${c.id}.${k}`, c[k]); if (c.needs) cond(c.needs, `${w}.${c.id}`); eff(c.effects); todo.push(c.next); } }
      if (s.type === 'branch') { s.branches.forEach((b) => { cond(b.if, w); todo.push(b.next); }); todo.push(s.else); }
      if (s.type === 'end') { eff(s.effects); ends++; }
    }
    for (const id of Object.keys(q.stages)) if (!seen.has(id)) bad.push(`${q.id}.${id}: unreachable`); if (!ends) bad.push(`${q.id}: never ends`);
  }
  return bad;
}
