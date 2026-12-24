/** Lets bots play through the same screens and buttons as a player, without a browser. Nothing here is part of the game. */
import { existsSync, readFileSync } from 'node:fs';
import { STOCK } from '../src/config/balance';
import { bookWork } from '../src/sim/care';
import { propose } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import { Game, newGame, REGIONS, type Result } from '../src/sim/game';
import { Streets } from '../src/sim/streets';
import type { AlertLevel, Deal, GameState, RegionId, StockId } from '../src/sim/types';
import { act, possibleStops } from '../src/ui/actions';
import { SITES } from '../src/data/sites';
import { dealOf } from '../src/ui/borneo';
import { firstPlan, fleetSwitch } from '../src/ui/fleet';
import { firstWorks } from '../src/ui/factory';
import { appoint } from '../src/sim/fleet';
import { designOf } from '../src/sim/museum';
import { museumHtml } from '../src/ui/museum';
import { setHelp } from '../src/sim/staff';
import { setCare } from '../src/sim/city';
import { cityRoute } from '../src/ui/south';
import { stationSide, WORKS_LIST } from '../src/ui/station';
import * as V from '../src/ui/views';
import { dateName, say, t } from '../src/i18n';
import { after } from '../tests/play2';
import { after5 } from '../tests/play5';
import { after7 } from '../tests/play7';

const read = (f: string) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const lines = read('lines'), net = { ...read('network'), lines: lines.lines }, cells = [...read('cells'), ...lines.cells], opening = read('services');
const places = read('places').features.map((f: any) => ({ n: f.properties.n, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
const detail = { crossings: read('crossings'), around: read('around') };
/** act2 to act7 start a game as it stands when that act opens. */
export type Mode = 'normal' | 'hard' | 'sandbox' | 'free' | 'act2' | 'act3' | 'act4' | 'act5' | 'act6' | 'act7';
const build = (s: GameState) => new Game(net, cells, s, places, detail);
const mins = (x: string) => { const m = /^(\d+):(\d\d)$/.exec(x); return m ? +m[1] * 60 + +m[2] : Number(x); };
const unesc = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
const attr = (tag: string, k: string) => { const m = new RegExp(`\\s${k}="([^"]*)"`).exec(tag); return m ? unesc(m[1]) : undefined; };

/** Screen HTML as plain text. Buttons show the command that presses them. */
export function plain(html: string): string {
  return unesc(html.replace(/<h3>/g, '\n[section, folded until clicked] ').replace(/<(p|div|small|span) class="why">/g, '<$1>(hidden until ? is pressed) ').replace(/<select([^>]*)>/g, (_, a) => ` {choice ${attr(a, 'name') ?? [attr(a, 'data-s'), attr(a, 'data-f') ?? attr(a, 'data-id')].filter(Boolean).join('.')}:`).replace(/<\/select>/g, '} ').replace(/<option value="([^"]*)"([^>]*)>([^<]*)<\/option>/g, (_, v, a, l) => ` ${/selected/.test(a) ? '*' : ''}${l}(${v});`)
    .replace(/<input([^>]*)>/g, (_, a) => ` <${attr(a, 'name') ?? ([attr(a, 'data-s'), attr(a, 'data-f') ?? attr(a, 'data-id')].filter(Boolean).join('.') || 'box')}=${/checkbox|radio/.test(a) ? (/\schecked/.test(a) ? 'on ' : 'off ') + (attr(a, 'value') ?? '') : attr(a, 'value') ?? ''}>`.replace(/</g, '‹').replace(/>/g, '›'))
    .replace(/<button([^>]*)>([\s\S]*?)<\/button>/g, (_, a, l) => {
      const c = attr(a, 'data-do') ? 'do ' + attr(a, 'data-do') : attr(a, 'data-svc') ? 'look ' + attr(a, 'data-svc') : attr(a, 'data-loan') ? 'loan ' + attr(a, 'data-loan') : attr(a, 'data-upkeep') ? 'upkeep ' + attr(a, 'data-upkeep') : attr(a, 'data-tab') || attr(a, 'data-region') ? '' : attr(a, 'data-a') === 'new' ? 'new …' : attr(a, 'data-design') ? 'design ' + attr(a, 'data-design') : '';
      return ` [${l.replace(/<br>/g, ' ').replace(/<[^>]*>/g, ' ').trim()}${/\sdisabled/.test(a) ? ' (greyed out)' : c ? ' => ' + c : ''}] `; })
    .replace(/<\/(p|h2|h3|tr|div|li|label|table|summary|details)>|<br>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]*>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/ ?\n[\s]*/g, '\n').trim();
}

export class Rig {
  g: Game; region: RegionId = 'peninsula'; picked = new Set<string>(); form = { fleet: firstPlan(), works: firstWorks(), line: { route: 'new', tracks: 1 } as V.View['linePlan'], deal: null as Deal | null, openLine: '' }; log: string[] = []; problems: { day: number; what: string; after: string }[] = [];
  /** Work out the riders each new bus route would bring. Slow, so the scripted bots leave it out. */ exact = true;
  private known = new Set<string>();
  constructor(readonly seed: number, readonly mode: Mode = 'normal') {
    const s = newGame(seed, net, opening); s.player.sandbox = mode === 'sandbox' || mode === 'free'; s.player.freeMoney = mode === 'free'; s.player.hard = mode === 'hard'; this.g = build(s); const a = /^act(\d)$/.exec(mode)?.[1];
    if (a) { if (a === '7') after7(this.g); else if (a === '5') after5(this.g); else after(this.g, Math.min(3, +a - 1) as 3); if (a === '6') { this.g.state.acts.won4 = 1; this.g.state.acts.won5 = 1; this.g.state.player.xp = 300_000; } this.g.bump(); this.region = a === '4' ? 'sabah' : a === '6' ? 'sarawak' : 'peninsula'; }
  }
  static load(text: string): Rig { const o = JSON.parse(text), r = new Rig(o.seed, o.mode); r.g = build(deserialize(o.save, net)); r.region = o.region; r.picked = new Set(o.picked); r.form = o.form; r.log = o.log; r.problems = o.problems; for (const p of r.problems) r.known.add(p.what); return r; }
  save() { return JSON.stringify({ seed: this.seed, mode: this.mode, region: this.region, picked: [...this.picked], form: this.form, log: this.log, problems: this.problems, save: serialize(this.g.state) }); }
  /** One of each kind is enough: numbers and ids are blanked for the comparison. */
  problem(what: string) { const k = what.replace(/[\d.-]+/g, '#'); if (this.known.has(k)) return; this.known.add(k); this.problems.push({ day: this.g.state.day, what, after: this.log.at(-1) ?? 'start' }); }

  view(sel: V.Sel = null): V.View { return { game: this.g, region: this.region, sel, fleetType: '', tripTo: '', picked: this.picked, busAt: '', busGain: [], openBus: '', openLine: this.form.openLine as 'cross', planOnMap: '', linePlan: this.form.line, fleetPlan: this.form.fleet, worksPlan: this.form.works, city: null, deal: this.form.deal, ringAt: '', work: { type: 'inspect', part: 'track', method: 'night' }, live: null }; }
  html(what: string, arg = '', works = WORKS_LIST): string {
    const g = this.g;
    if ((V.TABS as string[]).includes(what)) { const v = this.view(); if (what === 'buses' && arg) { v.busAt = arg; if (this.exact) v.busGain = this.busGain(arg); } if (what === 'lines' && arg) { if (arg !== this.form.openLine && g.net.lines && arg in g.net.lines) this.form.openLine = arg; v.openLine = arg as 'cross'; } return V.panel(v, what as V.Tab, true).replace(/^<div class="tabs"[\s\S]*?<\/div><button[\s\S]*?<\/button><\/div>/, ''); }
    if (what === 'museum') return museumHtml(g, this.region, 'metre');
    if (what === 'top') return V.top(this.view(), 0);
    if (what === 'plan') return stationSide(g, { id: arg, plan: false, work: null, method: 'night', err: '' }) + works.map((w) => { try { return `<details>${stationSide(g, { id: arg, plan: true, work: w, method: 'night', err: '' })}</details>`; } catch (e) { this.problem(`crash: plan ${w}: ${(e as Error).message}`); return ''; } }).join('');
    if (g.service(what)) return V.inspect(this.view({ kind: 'service', id: what }), '');
    if (g.graph.stations.has(what)) return V.inspect(this.view({ kind: 'station', id: what }), '');
    if (g.graph.edges.has(what)) return V.inspect(this.view({ kind: 'edge', id: what }), '');
    return '';
  }
  /** As in main.ts: what each possible route from a station would bring the region. */
  busGain(at: string): number[] { const g = this.g, region = this.region, n = Math.max(1, Math.min(60, g.trainsAt(at).trips)); return g.ideas(at).map((i) => g.trial(region, (st) => { st.buses.push({ id: 'try', region, station: at, ...i, trips: n, fare: 1, hold: 3, status: 'running', timedTo: g.trainsAt(at).mark, follow: false, council: false, since: st.day }); }).demand.total); }
  look(what: string, arg = ''): string { if (['plan', 'buses'].includes(what) && (what === 'plan' || arg) && !this.g.graph.stations.has(arg)) return `No station called "${arg}". Use: find <name>`; const h = this.html(what, arg); if (!h) return `Nothing called "${what}". Use: find <name>`; const p = plain(h); for (const bad of ['undefined', 'NaN', 'Infinity', '[object']) if (p.includes(bad)) this.problem(`screen ${what}: shows "${bad}" in: ${p.split('\n').find((l) => l.includes(bad))?.slice(0, 160)}`); return p; }
  /** Commands of every button a player could press on a screen now. */
  buttons(html: string): string[] { return [...html.matchAll(/<button([^>]*)>/g)].filter((m) => !/\sdisabled/.test(m[1])).map((m) => (attr(m[1], 'data-do') ? 'do ' + attr(m[1], 'data-do') : attr(m[1], 'data-loan') ? 'loan ' + attr(m[1], 'data-loan') : attr(m[1], 'data-upkeep') ? 'upkeep ' + attr(m[1], 'data-upkeep') : '')).filter((x) => x && !/^do (show|site|plan|city)\|/.test(x)); }

  days(n: number, toEvent = false): string { const out: string[] = []; for (let i = 0; i < n; i++) {
    const a = this.g.endDay(false); this.checkDay(); for (const x of a) { const s = say(x.msg); if (s === x.msg.key) this.problem(`no text for alert ${s}`); if (/undefined|NaN|Infinity/.test(s)) this.problem(`alert shows ${s}`); if (x.level !== 'info' || x.target?.kind !== 'edge') out.push(`${dateName(x.day)} [${x.level}] ${V.regionName(x.region)}: ${s}`); }
    if (this.g.state.player.over !== null) { out.push('GAME OVER'); break; } if (toEvent && (this.g.stops(a) || a.some((x) => x.target?.kind === 'report'))) break; }
    return out.slice(-30).join('\n'); }
  checkDay() {
    const st = this.g.state;
    for (const r of REGIONS) { const x = st.regions[r]; if (!Number.isFinite(x.cash)) this.problem(`cash of ${r} is ${x.cash}`); if (x.loan < 0) this.problem(`loan of ${r} below zero`); if (x.last && !(x.last.riders >= 0)) this.problem(`riders of ${r} are ${x.last.riders}`); if (st.player.freeMoney && x.cash < 0) this.problem(`free money sandbox: cash of ${r} below zero`); }
    if (st.day % 7 === 0) this.checkAll();
  }
  checkAll() {
    const st = this.g.state, bad: string[] = [], walk = (o: any, p: string) => { if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); } else if (o && typeof o === 'object') for (const k in o) walk(o[k], p + '.' + k); }; walk(st, 'state'); if (bad.length) this.problem(`number not finite: ${bad.slice(0, 4).join(', ')}`);
    for (const [id, c] of Object.entries(st.edgeCondition)) for (const k of ['track', 'signals', 'wire', 'bridges'] as const) if (c[k] && !(c[k]!.now >= 0 && c[k]!.now <= 100)) this.problem(`condition ${k} of ${id} is ${c[k]!.now}`);
    const ids = [...st.services, ...st.buses, ...st.projects, ...st.trains, ...st.works, ...st.faults].map((x) => x.id), twice = ids.find((x, i) => ids.indexOf(x) !== i); if (twice) this.problem(`id used twice: ${twice}`);
    for (const tr of st.trains) if (tr.service && !this.g.service(tr.service)) this.problem(`train ${tr.id} works for a service that is gone`);
    for (const b of st.buses) if (!this.g.graph.stations.has(b.station)) this.problem(`bus ${b.id} at a station that is gone`);
    for (const p of st.projects) if (!(p.estimate >= 0 && p.final >= 0 && p.paid >= 0)) this.problem(`project ${p.kind} has a cost below zero`);
    if (st.buses2.drivers < 0) this.problem('drivers below zero');
  }
  /** Draws every tab, and a save must load and carry on exactly the same. */
  deep(days = 3) {
    for (const r of REGIONS) { const was = this.region; this.region = r; for (const x of ['top', 'museum', ...V.TABS]) this.guard(`screen ${x} (${r})`, () => this.look(x)); this.region = was; }
    for (const s of this.g.state.services) this.guard('service screen', () => this.look(s.id));
    this.guard('save and load', () => { const a = serialize(this.g.state), h = build(deserialize(a, net)); if (serialize(h.state) !== a) this.problem('save changes when loaded'); const k = build(deserialize(a, net)); const was = this.g; for (let i = 0; i < days; i++) { h.endDay(false); k.endDay(false); was.endDay(false); } const x = serialize(was.state), y = serialize(h.state); if (y !== serialize(k.state)) this.problem('two loads of one save differ'); if (x !== y) { const A = JSON.parse(x), B = JSON.parse(y); const key = Object.keys(A).find((q) => JSON.stringify(A[q]) !== JSON.stringify(B[q])); this.problem(`game goes on differently after loading (${key})`); } });
  }
  guard<T>(what: string, f: () => T): T | undefined { try { return f(); } catch (e) { this.problem(`crash: ${what}: ${(e as Error).stack?.split('\n').slice(0, 3).join(' ') ?? e}`); return undefined; } }

  /** Runs one command and says what happened, the way the game would. */
  run(line: string): string {
    const [cmd, ...a] = line.trim().split(/\s+/), g = this.g, st = g.state, kv = Object.fromEntries(a.filter((x) => x.includes('=')).map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)])), res = (r: Result) => (r.ok ? 'OK' + (r.id ? ` (id ${r.id})` : '') : 'REFUSED: ' + say(r.why));
    if (!['look', 'find', 'stops', 'problems'].includes(cmd)) this.log.push(line.trim());
    const out = this.guard(`command "${line}"`, () => { switch (cmd) {
      case 'look': return this.look(a[0] ?? 'story', a[1]);
      case 'find': { const q = a.join(' ').toLowerCase(); return [...g.graph.stations.values()].filter((s) => s.playable && s.name.toLowerCase().includes(q)).slice(0, 15).map((s) => `${s.id} ${s.name} (${s.region}, ${s.status}) track: ${(g.graph.adj.get(s.node) ?? []).map((e: any) => e.edge.id).slice(0, 3).join(' ')}`).join('\n') || 'none'; }
      case 'stops': { const s = g.service(a[0]); return s ? possibleStops(g, s.stops).map((x) => `${x} ${g.graph.stations.get(x)!.name}${s.stops.includes(x) ? ' (stops)' : ''}`).join('\n') : 'no such service'; }
      case 'region': if (!REGIONS.includes(a[0] as RegionId)) return 'peninsula, sabah or sarawak'; this.region = a[0] as RegionId; return this.look('top');
      case 'do': { const p = a.join(' ').split('|'); if (p[0] === 'propose' && (!p[2] || p[1] === 'halt' && p[2].split(',').some((x) => !SITES.some((q) => q.id === x)))) return 'No such button. Copy one from a screen.'; if (p[0] === 'pick') { if (!this.picked.delete(p[1])) this.picked.add(p[1]); return 'OK'; } if (['show', 'site', 'plan', 'city'].includes(p[0])) return 'That button only moves the map. Use look.'; if (/^(restart|save|pause|every)\b/i.test(p[0])) return 'Forms are changed with the commands edit and busedit.'; if (p[0] === 'museum') return this.look('museum'); const pr = p[0] === 'signDeal' ? st.projects.find((x) => x.id === p[1]) : undefined, r = act(g, this.region, p, pr ? dealOf(this.view(), pr) : undefined, this.form.fleet, this.form.works); if (r.ok && p[0] === 'propose') this.picked.clear(); if (r.ok && p[0] === 'signDeal') this.form.deal = null; return res(r); }
      case 'design': { const x = designOf(a[0]); if (!x) return 'no such design'; this.form.fleet.type = x.type; this.form.fleet.model = x.id; return 'OK. The order form in the Trains tab is filled in.'; }
      case 'set': return a.map((x) => this.set(x)).join('\n');
      case 'loan': { const n = +a[0]; return res(n > 0 ? g.borrow(this.region, n) : g.repay(this.region, -n)); }
      case 'upkeep': if (!['low', 'normal', 'high'].includes(a[0])) return 'low, normal or high'; g.setUpkeep(this.region, a[0] as 'low'); return 'OK';
      case 'autocare': st.regions[this.region].autoCare = a[0] === 'on'; return 'OK';
      case 'pauseat': st.pauseAt = a[0] as AlertLevel; return 'OK';
      case 'edit': { const s = g.service(a[0]); if (!s) return 'no such service'; const f = g.fare(s); return res(g.editService(s.id, { ...(kv.trips ? { tripsPerDay: +kv.trips } : {}), ...(kv.first ? { firstDep: mins(kv.first) } : {}), ...(kv.last ? { lastDep: mins(kv.last) } : {}), ...(kv.status ? { status: kv.status === 'paused' ? 'paused' : 'running' } : {}), ...(kv.stock ? { stock: kv.stock as 'coach' } : {}), ...(kv.cars ? { cars: +kv.cars } : {}), ...(kv.peak ? { peakExtra: +kv.peak } : {}), ...(kv.pass ? { pass: kv.pass === 'on' } : {}), ...(kv.priority ? { priority: kv.priority === 'on' } : {}), ...(kv.stops ? { stops: kv.stops.split(',') } : {}) }, f && (kv.base || kv.perkm || kv.offpeak) ? { base: +(kv.base ?? f.base), perKm: +(kv.perkm ?? f.perKm), offPeak: +(kv.offpeak ?? (f.offPeak ?? 0) * 100) / 100 } : undefined)); }
      case 'new': if (!(kv.stock! in STOCK)) return 'stock is one of ' + Object.keys(STOCK).join(', '); return res(g.addService({ region: this.region, stock: kv.stock as 'coach', stops: (kv.stops ?? '').split(','), tripsPerDay: +(kv.trips ?? 8), base: +(kv.base ?? 1.5), perKm: +(kv.perkm ?? 0.11) }));
      case 'delete': return res(g.removeService(a[0]));
      case 'busedit': return res(g.editBus(a[0], { ...(kv.trips ? { trips: +kv.trips } : {}), ...(kv.fare ? { fare: +kv.fare } : {}), ...(kv.hold ? { hold: +kv.hold } : {}), ...(kv.follow ? { follow: kv.follow === 'on' } : {}), ...(kv.council ? { council: kv.council === 'on' } : {}) }));
      case 'work': { const r = bookWork(g, a[0], (kv.type ?? 'inspect') as 'inspect', (kv.part ?? 'track') as 'track', (kv.method ?? 'night') as 'night', kv.buses === 'on'); if (r.ok) g.choice(); return res(r); }
      case 'city': { const f = `public/data/streets/${a[0]}.json`, s = g.graph.stations.get(a[0]); if (!s || !existsSync(f)) return 'no street map there'; const streets = new Streets(s, JSON.parse(readFileSync(f, 'utf8'))), pl = streets.places(g.own(a[0])), n = +(kv.stops ?? 5), stops = pl.slice(0, n).map((p) => streets.point(streets.near(p.at[0], p.at[1]))), ring = kv.ring === 'on', mode = (kv.mode ?? 'bus') as 'bus', traced = streets.trace(stops, ring); if (!traced) return 'the streets do not join up'; const b = cityRoute(g, { station: a[0], streets, places: pl, stops, ring, mode, trips: +(kv.trips ?? 40), traced }, ''); return res(mode === 'bus' ? g.addBus(a[0], b, +(kv.trips ?? 40), true) : propose(g, 'urban', [a[0]], undefined, { bus: b })); }
      case 'day': { const n = Math.max(1, Math.min(365, +(a[0] ?? 1) || 1)); return this.days(n) + '\n' + this.head(); }
      case 'next': return this.days(62, true) + '\n' + this.head();
      case 'problems': return this.problems.map((p) => `${p.day}: ${p.what} (after ${p.after})`).join('\n') || 'none seen by the automatic checks';
      default: return `Unknown command. ${t('app.title')}`;
    } });
    return out ?? `THE GAME CRASHED: ${this.problems.at(-1)?.what}`;
  }
  /** Changes one field of a form outside the service and bus forms: set fplan.n=6 fterm.warranty=off deal.fed=0.7 */
  set(x: string): string {
    const m = /^([a-zA-Z]+)(?:\.([^=]+))?=(.*)$/.exec(x); if (!m) return 'Use: set <name shown on the screen>=<value>';
    const [, k, f = '', val] = m, on = val === 'on', g = this.g, F = this.form, list = (l: string[]) => (on ? [...new Set([...l, f])] : l.filter((y) => y !== f)), res = (r: Result) => (r.ok ? 'OK' : 'REFUSED: ' + say(r.why));
    const shown = this.html(k === 'deal' ? 'projects' : k === 'fplan' || k[0] === 'f' ? 'trains' : k[0] === 'w' ? 'works' : k.startsWith('line') ? 'lines' : k === 'help' ? 'services' : k === 'careBudget' || k === 'operator' || k === 'hands' ? 'buses' : 'care', k.startsWith('line') ? F.openLine : '');
    const box = [...shown.matchAll(/<(select|input)([^>]*)>([\s\S]*?)(?=<\/select>|<(?:input|select|\/label|\/td))/g)].find((q) => attr(q[2], 'data-s') === k && (!f || (attr(q[2], 'data-f') ?? attr(q[2], 'data-id')) === f)); if (!box || /\sdisabled/.test(box[2])) return `No field "${k}${f ? '.' + f : ''}" can be changed on the screen now.`;
    if (box[1] === 'select' && ![...box[3].matchAll(/<option value="([^"]*)"/g)].some((o) => unesc(o[1]) === val)) return `"${val}" is not in that list.`;
    switch (k) {
      case 'fplan': if (f === 'n') F.fleet.n = Math.min(30, Math.max(1, Math.round(+val) || 1)); else if (f === 'type') F.fleet.type = val as StockId; else F.fleet[f as 'model'] = val || undefined; return 'OK';
      case 'fspec': F.fleet.options = list(F.fleet.options); return 'OK'; case 'fterm': F.fleet.terms = list(F.fleet.terms); return 'OK';
      case 'wtype': F.works.type = val as StockId; return 'OK'; case 'wfocus': F.works.focus = list(F.works.focus).slice(-2); return 'OK';
      case 'whelp': return res(act(g, this.region, ['wk', 'help', on ? '1' : '0'], undefined, F.fleet, F.works));
      case 'fswitch': fleetSwitch(g, f, on); return 'OK'; case 'fpost': return res(appoint(g, f as 'fleet', val)); case 'help': setHelp(g, f as 'buses', on); return 'OK';
      case 'lineRoute': F.line.route = val as 'new'; return 'OK'; case 'lineDouble': F.line.tracks = on ? 2 : 1; return 'OK';
      case 'deal': { const p = g.state.projects.find((q) => q.stage === 'deal' || q.ask === 'deal'); if (!p) return 'no agreement is open'; F.deal = { ...dealOf(this.view(), p), [f]: ['owner', 'operator', 'over'].includes(f) ? val : Number(val) }; return 'OK'; }
      case 'operator': return res(act(g, this.region, ['operator', f, val])); case 'hands': return res(g.editBus(f, { hands: on })); case 'careBudget': return res(setCare(g, g.state.buses2.care, Number(val) * 1e6)); case 'pool': return res(g.useTool('pool', val)); case 'autoCare': g.state.regions[this.region].autoCare = on; return 'OK';
      default: return `Unknown field ${k}`;
    }
  }
  head() { const x = this.g.state.regions[this.region]; return `== ${dateName(this.g.state.day)} | ${plain(V.top(this.view(), 0)).replace(/\n/g, ' | ').slice(0, 420)} | loan ${Math.round(x.loan / 1e6)}m`; }
}
