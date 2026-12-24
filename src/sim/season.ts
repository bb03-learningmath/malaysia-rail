/** Long holidays and things that happen. Both change how many people want to travel on a day; neither is part of the monthly forecast. */
import { EVENTS, HOLIDAYS, MAX_EVENTS, RUSH } from '../config/m5';
import { CALENDAR } from '../config/balance';
import { yearOf } from './calendar';
import type { Game, Result } from './game';
import { rel, trust } from './projects';
import { finalMood } from './final';
import { big } from './mastery';
import { econ } from './economy';
import { pick, rand } from './rng';
import type { RegionId, ServiceSpec } from './types';

const DAY = 86400000, START = Date.UTC(CALENDAR.startYear, CALENDAR.startMonth - 1, 1), UNIX_JD = 2440587.5;
const fromJd = (jd: number) => Math.floor((Math.floor(jd + 0.5) - 0.5 - UNIX_JD) - START / DAY + 0.5), dayAt = (y: number, m: number, d: number) => (Date.UTC(y, m - 1, d) - START) / DAY;
/** First day of the tenth month in the tabular Islamic calendar, which can differ from the sighted one by a day or two. */
const raya = (y: number) => { for (let h = Math.floor((y - 622) * 1.0307) - 1; ; h++) { const d = fromJd(1 + Math.ceil(29.5 * 9) + (h - 1) * 354 + Math.floor((3 + 11 * h) / 30) + 1948438.5); if (yearOf(d) >= y) return d; } };
/** The new moon between 21 January and 20 February, from the average length of a month, in Malaysian time. */
const lunar = (y: number) => { const from = dayAt(y, 1, 21), jd = from + START / DAY + UNIX_JD, k = Math.ceil((jd - 8 / 24 - 2451550.09765) / 29.530588853); return fromJd(2451550.09765 + 29.530588853 * k + 8 / 24); };
const FIRST: Record<string, (y: number) => number> = { raya, lunar, harvest: (y) => dayAt(y, 5, 30), yearEnd: (y) => dayAt(y, 12, 24) };
export interface Holiday { id: string; from: number; to: number; day: number }
const years = new Map<number, Holiday[]>();
/** Holidays of a year by their first busy day. `day` is the holiday itself. */
export function holidaysOf(y: number): Holiday[] {
  let v = years.get(y); if (!v) years.set(y, (v = Object.entries(HOLIDAYS).map(([id, h]) => { const day = FIRST[id](y); return { id, day, from: day - h.before, to: day - h.before + h.days - 1 }; }).sort((a, b) => a.from - b.from))); return v;
}
const near = (day: number) => [...holidaysOf(yearOf(day) - 1), ...holidaysOf(yearOf(day)), ...holidaysOf(yearOf(day) + 1)];
export const holidayOn = (day: number, r: RegionId): Holiday | null => near(day).find((h) => day >= h.from && day <= h.to && HOLIDAYS[h.id].regions.includes(r)) ?? null;
export const nextHoliday = (day: number, r: RegionId): Holiday => near(day).find((h) => h.from > day && HOLIDAYS[h.id].regions.includes(r))!;

export const isLong = (s: ServiceSpec, km: number) => ['express', 'night', 'eastcoast'].includes(s.category) || km >= RUSH.minStop;
/** What today does to one service: how many more want to travel, how much more can run, at what price, and how much later. */
export interface DayMood { want: number; room: number; cost: number; late: number }
export function moodOf(g: Game, r: RegionId, s: ServiceSpec, tripKm: number): DayMood {
  const st = g.state, h = holidayOn(st.day, r), long = isLong(s, tripKm); let want = 1, late = 0;
  if (h) want *= long ? HOLIDAYS[h.id].long : HOLIDAYS[h.id].local;
  for (const e of st.events.active) if (e.region === r) { const k = EVENTS[e.id], f = e.fixed ? { ...k, ...k.fix } : k; want *= (long ? f.long : f.local) ?? 1; late += f.late ?? 0; }
  const plan = h ? Math.max(st.rush, (st.quests.flags.rush ?? 0) > st.day ? 2 : 0) : 0, more = plan && long ? RUSH.extra[plan] + big(g, 'rush') : 0;
  const hard = finalMood(g), ec = econ(g); want *= hard.want * (long ? ec.long : ec.local); late += hard.late;
  return { want, room: (h && long ? RUSH.oneWay : 1) * (1 + more), cost: 1 + more * RUSH.cost[plan], late: late + (long ? RUSH.late[plan] : 0) };
}
export const goodsMood = (g: Game, r: RegionId) => g.state.events.active.reduce((a, e) => a * (e.region === r && !e.fixed ? EVENTS[e.id].goods ?? 1 : 1), econ(g).goods);

/** Called for each region as its day closes, with the people carried and those who found no room. */
export function countRush(g: Game, r: RegionId, carried: number, away: number) {
  if (!holidayOn(g.state.day, r)) return; const x = (g.state.events.count[r] ??= { carried: 0, away: 0 }); x.carried += carried; x.away += away;
}
export function seasonDay(g: Game) {
  const st = g.state, ev = st.events, day = st.day;
  for (const r of ['peninsula', 'sabah', 'sarawak'] as RegionId[]) {
    if (!g.services(r).some((s) => s.fare && s.status === 'running')) continue;
    const h = holidayOn(day, r), next = nextHoliday(day, r);
    if (next.from - day === RUSH.notice) g.alert(st.rush || r !== 'peninsula' ? 'info' : 'warning', r, { key: 'alert.holiday', args: { name: '@hol.' + next.id, n: RUSH.notice } }, { kind: 'quest', id: 'season' });
    if (h && day === h.to) {
      const x = ev.count[r]; delete ev.count[r]; if (!x) continue; const share = x.away / Math.max(1, x.carried + x.away);
      g.alert('info', r, { key: share > 0.02 ? (r === 'peninsula' ? 'alert.holidayUpset' : 'alert.holidayFull') : 'alert.holidayDone', args: { name: '@hol.' + h.id, n: Math.round(x.carried), away: Math.round(x.away) } }, { kind: 'report', id: r });
      if (r === 'peninsula') rel(g, 'federal', share > 0.02 ? -Math.min(RUSH.upsetMax, share * 100 * RUSH.upset * 25) : 1);
    }
  }
  for (const e of ev.active.filter((x) => x.until <= day)) g.alert('info', e.region, { key: 'alert.eventOver', args: { name: '@ev.' + e.id } }, { kind: 'quest', id: 'season' });
  ev.active = ev.active.filter((x) => x.until > day);
  for (const [id, k] of Object.entries(EVENTS)) {
    if (ev.active.length >= MAX_EVENTS || day < 60 || ev.active.some((x) => x.id === id) || (ev.last[id] ?? -999) > day - 200 || rand(st.seed, 'event', day, id) >= k.perYear / 365) continue;
    const at = k.regions.filter((r) => g.services(r).some((s) => s.status === 'running' && (k.goods === undefined || !s.fare))); if (!at.length) continue;
    const region = pick(at, st.seed, 'eventAt', day, id); ev.last[id] = day; ev.active.push({ id, region, until: day + Math.round(k.days[0] + rand(st.seed, 'eventLong', day, id) * (k.days[1] - k.days[0])) });
    g.alert(k.fix ? 'warning' : 'info', region, { key: 'alert.event', args: { name: '@ev.' + id } }, { kind: 'quest', id: 'season' });
  }
}
/** Pays for the answer to an event. */
export function answerEvent(g: Game, id: string): Result {
  const e = g.state.events.active.find((x) => x.id === id), k = EVENTS[id]; if (!e || e.fixed || !k.fix) return g.no('gone'); if (g.state.regions[e.region].cash < k.fix.cost) return g.no('noCash');
  g.pay(e.region, 'repairs', 'event', k.fix.cost); e.fixed = true; if (k.fix.trust) for (const s of g.busiest(e.region, 6)) trust(g, s, k.fix.trust); g.choice(); return { ok: true };
}
export function setRush(g: Game, n: 0 | 1 | 2): Result { g.state.rush = n; g.choice(); return { ok: true }; }
