import '@fontsource/barlow/400.css'; import '@fontsource/barlow/600.css';
import '@fontsource/barlow-semi-condensed/400.css'; import '@fontsource/barlow-semi-condensed/600.css';
import './style.css';
import { CALENDAR, COSTS, FARE_LIMITS, SAMPLE_MINUTES_PER_SECOND, SPEEDS, STOCK, TIMETABLE, wayOf } from '../config/balance';
import { drawGuide, startGuide } from './season';
import { setHelp } from '../sim/staff';
import { PAINT } from '../config/m5';
import { rings } from '../sim/last';
import { dealOf } from './borneo';
import { firstPlan, fleetSwitch } from './fleet';
import { appoint } from '../sim/fleet';
import { designOf } from '../sim/museum';
import { museumHtml, type Wing } from './museum';
import { URBAN } from '../config/m4';
import { away } from '../sim/final';
import { firstWorks } from './factory';
import { endPart } from './network';
import { dateName, getLang, isLang, LANGS, loadLang, say, setLang, t, type Lang } from '../i18n';
import { loadLetters } from './letters';
import { askGrow, askSave, cheer, ideas, momentHtml, paperCard, paperHtml } from './life';
import { bookHtml, callerHtml, visitHtml, waiting } from './visit';
import type { TextKey } from '../i18n/en';
import { Game, newGame, REGIONS, stationsBetween, type OpeningData, type Result } from '../sim/game';
import type { DayRun } from '../sim/operations';
import { deserialize, SaveError, serialize } from '../sim/save';
import type { Deal, Alert, AlertLevel, Crossing, Detail, LineData, LineId, Msg, Network, PopCells, RegionId, StockId, UpgradeId, Upkeep, WorkType } from '../sim/types';
import { fold, $, esc, hhmm, riders, rm, tag, toMin } from './dom';
import { GameMap, loadMapFonts } from './map';
import { C } from './theme';
import { SITES } from '../data/sites';
import { bookWork } from '../sim/care';
import { lineBuses, lineRiders } from '../sim/progress';
import { live, siteOn } from '../sim/projects';
import { act, possibleStops } from './actions';
import { stationFrame, stationSide, slotName, type StationUi } from './station';
import type { StationView } from './station3d';
import { sceneOf, spots } from './stationScene';
import { bestSlot, freeSlots } from '../sim/station';
import { cityRoute, type CityPlan, type LinePlan } from './south';
import { lineData } from '../sim/lines';
import { propose } from '../sim/projects';
import { Streets, type StreetData } from '../sim/streets';
import { setCare } from '../sim/city';
import * as V from './views';
import { adviceHtml } from './panels';
import { tryOut, type Patch } from '../sim/preview';
import { askPaths } from './people';
import { DEPUTY } from '../data/cast';
import { talk } from './talk';
import { deafen, greet, hear, kindOf, sound, soundButtons, soundPart, startEars } from './hear';

type Speed = keyof typeof SPEEDS;
const SAVE = 'restoring-malayan-rail', LANG = SAVE + '-lang', LOW = SAVE + '-low', DAY = CALENDAR.dayEnd - CALENDAR.dayStart;
let game: Game, map: GameMap, opening: OpeningData;
let region: RegionId = 'peninsula', tab: V.Tab = 'story', sel: V.Sel = null, fleetType = '', tripTo = '', busAt = '', busGain: number[] = [], openBus = '', openLine: LineId | '' = '', planOnMap: LineId | '' = '', city: CityPlan | null = null, deal: Deal | null = null, ringAt = '';
const linePlan: LinePlan = { route: 'new', tracks: 1 };
const picked = new Set<string>(), work: V.View['work'] = { type: 'inspect', part: 'track', method: 'night' };
/** The last alert the player has seen. Old alerts are dropped in long games, so this is the alert itself, not its number. */
let seen: Alert | undefined;
/** speed is what the calendar runs at when it is not paused. */
let paused = true, speed: Speed = 'normal';
/** Share of the current day already played at Normal or Fast; minute of the sample day on the map. */
let part = 0, sampleMinute = 7 * 60;
/** True once a day has been watched at Dispatcher speed: it is then closed with the delays the player saw. */
let watched = false, yesterday: DayRun | null = null;

const fleetPlan = firstPlan(), worksPlan = firstWorks();
const view = (): V.View => ({ game, region, sel, fleetType, tripTo, picked, busAt, busGain, openBus, openLine, planOnMap, linePlan, fleetPlan, worksPlan, city, deal, ringAt, work, live: speed === 'dispatcher' ? map.trains.live.map((x) => ({ service: x.train.service, up: x.train.up, late: x.late })) : null });
const errorText = (e: unknown) => (e instanceof SaveError ? say(e.msg) : (e as Error).message);

/** Loads the texts and letters of a language and turns to it. */
async function speakIn(l: Lang) { await Promise.all([loadLang(l), ...(l === 'zh' || l === 'ta' ? [loadLetters(l)] : [])]); setLang(l); document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; }
async function boot() {
  const stored = localStorage.getItem(LANG); await speakIn(isLang(stored) ? stored : 'en');
  const load = document.createElement('div'); load.className = 'load'; load.textContent = t('app.loading'); $('main').append(load);
  const get = async (f: string) => { const r = await fetch(`./data/${f}.json`); if (!r.ok) throw new Error(`${f}.json: ${r.status}`); return r.json(); };
  try {
    const [net, cells, open, crossings, around, places, lines] = (await Promise.all(['network', 'cells', 'services', 'crossings', 'around', 'places', 'lines'].map(get))) as [Network, PopCells, OpeningData, Crossing[], Detail['around'], { features: { properties: { n: string }; geometry: { coordinates: [number, number] } }[] }, { lines: Record<LineId, LineData>; cells: PopCells }];
    opening = open; net.lines = lines.lines;
    await Promise.all([loadMapFonts(), ...['400 14px Barlow', '600 14px Barlow', '400 14px "Barlow Semi Condensed"', '600 14px "Barlow Semi Condensed"'].map((f) => document.fonts.load(f))]);
    let state = newGame(1885, net, opening), restored = false;
    const saved = localStorage.getItem(SAVE);
    if (saved) try { state = deserialize(saved, net); restored = true; } catch (e) { const why = errorText(e); setTimeout(() => toast(t('save.unreadable', { why })), 500); }
    game = new Game(net, [...cells, ...lines.cells], state, places.features.map((f) => ({ n: f.properties.n, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] })), { crossings, around }); seen = state.alerts.at(-1); paperSeen = state.life?.papers ?? 0;
    map = new GameMap($('#map'), net, localStorage.getItem(LOW) === '1', crossings); await map.ready;
    map.onPick = (kind, id) => select({ kind, id }, false); map.onPlace = (lon, lat) => { if (!city) return false; addStop([lon, lat]); return true; };
    map.update(game.graph.net); frame(); setTrains(); render();
    load.remove(); requestAnimationFrame(tick); keys(); startEars(() => ({ game, region, running: !paused && !document.hidden, near: map.map.getZoom() > 8.4, station: !!station }));
    if (!restored) { startGuide(); drawGuide(game, ''); intro(); }
    addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
    Object.assign(window, { __game: game, __map: map }); // for browser tests
  } catch (e) { load.textContent = t('app.failed', { why: (e as Error).message }); throw e; }
}

let refused = false;
function save() { try { localStorage.setItem(SAVE, serialize(game.state)); refused = false; } catch { if (!refused) toast(t('save.refused')); refused = true; } }
let toastT = 0;
function toast(s: string) { const el = $('#toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toastT); toastT = window.setTimeout(() => el.classList.remove('on'), 5200); }

function refuse(why: Msg) { sound.play1('no'); toast(say(why)); }

/** Texts that do not change while playing, drawn again when the language changes. */
function frame() {
  document.title = t('app.title'); $('.skip').textContent = t('app.skip');
  for (const [q, k] of [['#map', 'app.map'], ['#panel', 'app.panel'], ['#inspect', 'app.details'], ['#clock', 'clock.group']] as [string, TextKey][]) $(q).setAttribute('aria-label', t(k));
  clockUi(); legend();
}

// ---- calendar and map time ----
function setTrains() {
  map.trains.paint = game.state.player.paint ? parseInt(PAINT[game.state.player.paint].slice(1), 16) : 0; map.update(game.graph.net); const today = game.trainsToday(region), cut = game.disrupted(region);
  map.extras({
    buses: game.state.buses.filter((b) => b.status === 'running').map((b) => { const s = game.graph.stations.get(b.station)!; return { mode: b.mode ?? 'bus', path: b.path ?? [[s.lon, s.lat] as [number, number], ...b.stops], stops: b.stops }; }), plan: planned(), shut: [...cut.blocked.keys()],
    sites: live(game).filter((p) => p.kind === 'halt').map((p) => { const s = siteOn(game, p.at)!; return { n: SITES.find((x) => x.id === p.at)!.name, at: [s.lon, s.lat] as [number, number] }; }),
    rings: ringAt && game.graph.stations.has(ringAt) ? rings(game, ringAt) : [],
  });
  if (speed === 'dispatcher') map.trains.setRuns([{ runs: game.dayRun(region).runs, dayAgo: false }, { runs: yesterday?.runs ?? sample(), dayAgo: true }]);
  else map.trains.setRuns([{ runs: sample(), dayAgo: false }, { runs: sample(), dayAgo: true }]);
  function sample() { return today.map((x) => ({ train: x, enter: x.legs.map((l) => l.enter), leave: x.legs.map((l) => l.leave) })); }
}
/** Routes of a line under study, and the city route being drawn. */
function planned() {
  const out: { path: [number, number][]; on: boolean; stops: { n: string; at: [number, number] }[] }[] = [];
  if (planOnMap) { const l = lineData(game, planOnMap); for (const [k, r] of Object.entries(l.routes)) out.push({ path: r.parts.flat(), on: k === linePlan.route || (k === 'bus' && l.coach), stops: [] }); out.push({ path: [], on: true, stops: l.stops.map((s) => ({ n: s.name, at: [s.lon, s.lat] })) }); }
  if (city) out.push({ path: city.traced?.path ?? [], on: true, stops: (city.traced?.stops ?? city.stops).map((at, i) => ({ n: String(i + 1), at })) }); return out;
}
let last = 0, shown = '', busy = false;
function tick(time: number) {
  const dt = Math.min(1000, time - last) / 1000; last = time;
  if (!paused && !document.hidden && !$<HTMLDialogElement>('#dlg').open) {
    if (speed === 'dispatcher') {
      watched = true; game.state.minute += (dt * DAY) / SPEEDS.dispatcher; part = (game.state.minute - CALENDAR.dayStart) / DAY;
      if (part >= 1) { yesterday = game.dayRun(region); part = 0; closeDays(1); }
    } else {
      part += dt / SPEEDS[speed]; sampleMinute += dt * SAMPLE_MINUTES_PER_SECOND; if (sampleMinute >= CALENDAR.dayEnd) sampleMinute = CALENDAR.dayStart;
      if (part >= 1) { const n = Math.floor(part); part -= n; closeDays(n); }
      game.state.minute = CALENDAR.dayStart + part * DAY;
    }
    map.map.triggerRepaint();
  }
  map.trains.minute = speed === 'dispatcher' ? game.state.minute : sampleMinute;
  drawClock(); requestAnimationFrame(tick);
}
function closeDays(n: number) {
  const month = game.state.regions.peninsula.reports.length, was = cutKey(); let news: Alert[] = [];
  for (let i = 0; i < n; i++) { news = news.concat(game.endDay(watched)); watched = false; if (game.stops(news)) break; }
  if (cutKey() !== was) setTrains();
  afterDays(news, month);
}
/** Changes when something breaks, shuts or opens again. */
const cutKey = () => [...game.disrupted(region).blocked.keys()].join() + game.graph.net.stations.length + game.state.projects.length;
function afterDays(news: Alert[], month: number, always = false) {
  const newMonth = game.state.regions.peninsula.reports.length !== month;
  if (newMonth) save(); const mile = news.find((x) => x.msg.key === 'alert.mile'); if (mile) { cheer(mile.msg.args!.n as number); sound.play1('level'); }
  if (newMonth || speed === 'dispatcher') setTrains();
  if (always || game.stops(news)) {
    const here = (l: Alert[]) => l.filter((x) => x.region === region).at(-1) ?? l.at(-1), a = here(news.filter((x) => game.stops([x]))) ?? here(news);
    pause(true); if (news.some((x) => x.msg.key === 'alert.actWon')) won(); for (const a of [2, 3, 4, 5, 6, 7] as const) if (news.some((x) => x.msg.key === `alert.act${a}Won`)) dialog(`<h2>${t(`act.name${a}`)}</h2><p>${t(`act.end${a}`)}</p>${a === 6 ? endPart(game) : ''}<div class="row"><button class="main" data-a="x" autofocus>${t('d.close')}</button></div>`); if (news.some((x) => x.msg.key === 'alert.over')) over(); if (a?.target?.kind === 'quest' && a.msg.key.startsWith('alert.quest') && !$<HTMLDialogElement>('#dlg').open) { if (!waiting(game).some((w) => w.run.id === a.target!.id)) visit(a.target.id); } else if (a) { if (a.level === 'info') toast(`${V.regionName(a.region)}: ${say(a.msg)}`); else advice = a; } save();
  }
  render(!always);
}
function skip() {
  if (busy) return; busy = true; advice = null;
  const month = game.state.regions.peninsula.reports.length;
  if (watched) { closeDays(1); watched = false; }
  const news = game.skipToEvent(); part = 0; yesterday = null;
  if (news.some((x) => x.target?.kind === 'report') && !game.stops(news)) tab = 'report';
  setTrains(); afterDays(news, month, true); busy = false;
}
function pause(p: boolean) { paused = p; clockButtons(); }
function setSpeed(s: Speed) {
  advice = null; answered = null; caller();
  if (paused) sound.play1('depart', kindOf(sel?.kind === 'service' ? game.service(sel.id) : game.services(region).find((x) => x.status === 'running')));
  const change = (s === 'dispatcher') !== (speed === 'dispatcher'); speed = s; paused = false;
  if (change) { yesterday = null; setTrains(); inspect(); }
  clockButtons();
}
const SPEED_KEYS = Object.keys(SPEEDS) as Speed[];
function clockUi() {
  $('#clock').innerHTML = `<div class="when"><b id="date"></b><output id="time"></output></div>
    <div class="speeds"><button data-a="pause" title="${t('clock.pauseTip')}">${t('clock.pause')}</button>${SPEED_KEYS.map((s) => `<button data-speed="${s}" title="${t(`clock.${s}Tip` as TextKey)}">${t(`clock.${s}` as TextKey)}</button>`).join('')}<button data-a="skip" title="${t('clock.skipTip')}">${t('clock.skip')}</button></div>
    <div class="scrub"><input type="range" min="${CALENDAR.dayStart}" max="${CALENDAR.dayEnd - 1}" step="1" aria-label="${t('clock.scrub')}"><span class="cnt"></span></div>`;
  shown = ''; clockButtons();
}
function clockButtons() {
  $('#clock [data-a=pause]').setAttribute('aria-pressed', String(paused));
  for (const b of document.querySelectorAll<HTMLElement>('#clock [data-speed]')) b.setAttribute('aria-pressed', String(!paused && b.dataset.speed === speed));
  // At Dispatcher speed the slider shows the real clock, which cannot be turned back.
  $<HTMLInputElement>('#clock input').disabled = speed === 'dispatcher'; shown = '';
}
function drawClock() {
  const live = map.trains.live, m = map.trains.minute, d = speed === 'dispatcher';
  const s = `${game.state.day}|${Math.floor(m)}|${live.length}|${d}`; if (s === shown) return; shown = s;
  $('#date').textContent = dateName(game.state.day, true); $('#time').textContent = hhmm(m);
  const r = $<HTMLInputElement>('#clock input'); if (document.activeElement !== r) r.value = String(Math.floor(m));
  $('#clock .cnt').textContent = d ? t('clock.live', { n: live.length, late: live.filter((x) => x.late > 5).length }) : t('clock.sample', { n: live.length });
}
$('#clock').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.a === 'pause') pause(!paused); if (b.dataset.a === 'skip') skip(); if (b.dataset.speed) setSpeed(b.dataset.speed as Speed);
});
$('#clock').addEventListener('input', (e) => { sampleMinute = +(e.target as HTMLInputElement).value; map.map.triggerRepaint(); });

// ---- drawing ----
/** Replaces a panel without losing the keyboard focus or the scroll position. */
const opened = new Map<string, boolean>();
function redraw(el: HTMLElement, html: string, id = '') {
  const k = el.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.k : undefined, y = el.scrollTop;
  // Sections that were open or closed by hand stay that way.
  const folds = new Map([...el.querySelectorAll<HTMLDetailsElement>('details[data-k]')].map((d) => [d.dataset.k!, d.open])); for (const [k, on] of folds) if (k.startsWith('f-')) opened.set(k, on);
  el.innerHTML = html; if (id) { fold(el, id); for (const [k, on] of opened) if (!folds.has(k)) folds.set(k, on); } el.querySelectorAll<HTMLDetailsElement>('details[data-k]').forEach((d) => { const was = folds.get(d.dataset.k!); if (was !== undefined) d.open = was; }); el.scrollTop = y; if (k) el.querySelector<HTMLElement>(`[data-k="${k}"]`)?.focus({ preventScroll: true });
}
/** `daily` is the redraw after each day: it leaves alone anything the player is in the middle of. */
function render(daily = false) {
  if (!(daily && pressed)) redraw($('#top'), V.top(view(), tab === 'alerts' ? ((seen = game.state.alerts.at(-1)), 0) : game.state.alerts.slice(seen ? game.state.alerts.indexOf(seen) + 1 : 0).filter((a) => a.level !== 'info').length));
  const using = (q: string) => daily && (pressed || !!$(q).contains(document.activeElement) && document.activeElement!.matches('input,select'));
  if (!using('#panel')) panel();
  if (!using('#inspect') && !(daily && edited)) inspect();
  caller(); hear(game, !daily); if (!daily) greet();
}
/** Explanations are hidden until the player asks for them, and the rarer tabs stand behind one button. */
let more = false; document.body.classList.toggle('explain', localStorage.getItem('restoring-malayan-rail-explain') === '1');
for (const q of ['#panel', '#inspect', '#dlg']) $(q).addEventListener('click', (e) => {
  const k = (e.target as HTMLElement).closest('button')?.dataset.k; if (k === 'explain') { const on = document.body.classList.toggle('explain'); localStorage.setItem('restoring-malayan-rail-explain', on ? '1' : '0'); document.querySelectorAll('.help').forEach((b) => b.setAttribute('aria-pressed', String(on))); }
  if (k === 'more' && q === '#panel') { more = !more; panel(); }
});
let pressed = false, edited = false;
addEventListener('pointerdown', () => (pressed = true), true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => (pressed = false)), true);
const panel = () => redraw($('#panel'), V.panel(view(), tab, more), tab);
function inspect(err = '') { const el = $('#inspect'); el.hidden = !sel; edited = false; if (sel) redraw(el, V.inspect(view(), err), 'i-' + sel.kind); foresee(0); drawGuide(game, sel?.kind === 'service' ? sel.id : ''); }

new ResizeObserver(() => { const g = $('#guide'); $('main').style.setProperty('--guide', g.hidden ? '0px' : `${g.offsetHeight + 8}px`); }).observe($('#guide'));
/** Under the timetable form: what these numbers would bring, worked out on a copy of the game. */
let ahead = { key: '', html: '' }, aheadAt = 0;
function foresee(wait: number) {
  clearTimeout(aheadAt); const f = $<HTMLFormElement>('#edit'), box = $('#preview'); if (!f || !box || sel?.kind !== 'service') return; const id = sel.id, s = game.service(id)!, fare = !!s.fare; if (!fare) { box.hidden = true; return; }
  const key = [id, getLang(), paused ? game.state.day : '', new URLSearchParams(new FormData(f) as unknown as Record<string, string>)].join('|'); if (key === ahead.key) { box.innerHTML = ahead.html; return; }
  box.innerHTML = '…'; aheadAt = window.setTimeout(() => { if (!f.isConnected || !f.checkValidity()) return; const c = changesOf(f, id), o = tryOut(game, id, c.patch, c.fare), net = o ? o.fares - o.cost : 0;
    ahead = { key, html: o ? t('pv.text', { r: riders(o.riders), net: `<span class="${net < 0 ? 'neg' : 'pos'}">${t(net < 0 ? 'pv.loss' : 'pv.gain', { n: rm(Math.abs(net)) })}</span>` }) + tag('estimated') + `<span class="why"><br>${t('pv.more', { f: rm(o.fares), c: rm(o.cost) })}</span>` : t('pv.no') }; const now = $('#preview'); if (now) now.innerHTML = ahead.html; }, wait || 60);
}
function changesOf(form: HTMLFormElement, id: string) {
  const d = new FormData(form), stock = d.get('stock') as StockId, cars = Number(d.get('cars')), was = game.service(id)!, normal = cars === STOCK[stock].cars || (stock !== was.stock && cars === (was.cars ?? STOCK[was.stock].cars));
  return { patch: { tripsPerDay: Number(d.get('trips')), stock, firstDep: toMin(String(d.get('first'))), lastDep: toMin(String(d.get('last'))), ...(d.has('cars') ? { cars: normal ? null : cars } : {}), ...(d.has('peak') ? { peakExtra: Number(d.get('peak')) } : {}), pass: d.has('pass'), priority: d.has('priority') } as Patch, fare: d.has('base') ? { base: Number(d.get('base')), perKm: Number(d.get('perkm')), offPeak: Number(d.get('offpeak') ?? 0) / 100 } : undefined };
}

// ---- people who want a word ----
/** Requests the player put off. A reminder in the last days brings the person back. */
/** `answered` keeps the card of a small question open to show what follows. */
let advice: Alert | null = null, answered: { id: string; said: 'a' | 'b' } | null = null, paperSeen = 0;
function paper(n: number) { paperSeen = Math.max(paperSeen, game.state.life?.papers ?? 0); const d = dialog(paperHtml(game, n)); delete d.dataset.visit; d.dataset.paper = '1'; }
const later = new Set<string>(), laterKey = (w: ReturnType<typeof waiting>[number]) => `${w.run.id}|${w.run.stage}|${w.run.told ?? ''}`;
function caller() {
  const el = $('#caller'); if (advice) { const html = adviceHtml(game, advice); el.hidden = false; if (el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; } return; }
  const show = (html: string) => { el.hidden = !$('#guide').hidden; if (el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; } };
  if (answered) { show(momentHtml(answered.id, answered.said)); return; }
  const w = waiting(game).find((x) => !later.has(laterKey(x))), l = game.state.life; if (!w && l?.now && !later.has('m' + l.now)) { show(momentHtml(l.now)); return; } if (!w && l && l.papers > paperSeen) { show(paperCard(game, l.papers)); return; }
  el.hidden = !w || !$('#guide').hidden; if (el.hidden || !w) { if (!w) el.innerHTML = ''; return; }
  const html = callerHtml(game, w); if (el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; }
}
/** Opens a conversation, or the book of everybody met when nobody is named. */
function visit(id: string) { const d = dialog(id ? visitHtml(game, id) : bookHtml(game)); delete d.dataset.paper; d.dataset.visit = id || 'book'; }
$('#dlg').addEventListener('close', (e) => { const d = e.target as HTMLDialogElement; if (d.open) return; delete d.dataset.visit; delete d.dataset.paper; caller(); });
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest?.<HTMLElement>('[data-visit],[data-book],[data-later],[data-paper]'); if (!b || b.tagName === 'DIALOG') return;
  if (b.dataset.paper) { paper(+b.dataset.paper); return; } if (b.dataset.later === 'moment') { answered = null; caller(); return; } if (b.dataset.later === 'paper') { paperSeen = game.state.life?.papers ?? 0; caller(); return; }
  if (b.dataset.later === 'advice') return; if (b.dataset.later) { const w = waiting(game).find((x) => x.run.id === b.dataset.later); if (w) later.add(laterKey(w)); caller(); } else if (b.closest('button')) visit('book' in b.dataset ? '' : b.dataset.visit!);
});
function setTab(x: V.Tab, focus = false) { tab = x; render(); $('#panel').scrollTop = 0; $('#panel').classList.remove('closed'); if (focus) $(`#tab-${x}`).focus(); }
function setRegion(r: RegionId, fly = true) {
  region = r; sound.go(r); sel = null; city = null; tripTo = ''; fleetType = ''; yesterday = null; map.highlight([], null); map.trains.selectedService = null;
  if (fly) map.goto(r); setTrains(); render(); $('#panel').scrollTop = 0;
}
function select(s: V.Sel, fly: boolean) {
  if (s) { const o = s.kind === 'service' ? game.service(s.id) : s.kind === 'station' ? game.graph.stations.get(s.id) : game.graph.edges.get(s.id); if (!o) return; if (o.region !== region) setRegion(o.region, false); }
  sel = s; tripTo = ''; map.trains.selectedService = s?.kind === 'service' ? s.id : null;
  if (!s) map.highlight([], null);
  else if (s.kind === 'service') { const v = game.service(s.id)!; if (v.status === 'running') sound.play1('pass', kindOf(v)); const ids = V.routeEdges(game, game.service(s.id)!); map.highlight(ids, null); if (fly) map.fit(ids); }
  else if (s.kind === 'station') { const x = game.graph.stations.get(s.id)!; map.highlight([], s.id); if (fly) map.focus(x.lon, x.lat); }
  else { map.highlight([s.id], null); if (fly) map.fit([s.id]); }
  panel(); inspect(); $('#inspect').scrollTop = 0; map.map.triggerRepaint();
}

$('#top').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.region) setRegion(b.dataset.region as RegionId);
  if (b.dataset.a === 'alerts') setTab('alerts'); if (b.dataset.a === 'story') setTab('story'); if (b.dataset.a === 'skills') setTab('skills'); if (b.dataset.a === 'menu') menu(); if (b.dataset.a === 'find') find();
});
/** While the last test runs, the player can look at everything and change nothing. */
const LOOK = ['museum', 'show', 'plan', 'pick', 'rings', 'site', 'final'], LOOK_S = ['fleet', 'busAt', 'wtype', 'pauseAt', 'lineRoute', 'fplan'];
function handsOff(e: Event) {
  if (!game || !away(game)) return; const x = e.target as HTMLElement, b = x.closest?.<HTMLElement>('[data-do]'), s = x.closest?.<HTMLElement>('[data-s]'), n = x.closest?.<HTMLElement>('[data-loan],[data-upkeep],[data-a=new],[data-sp^=work]');
  if (e.type === 'submit' ? !x.closest('#panel,#inspect') : e.type === 'change' ? !s || LOOK_S.includes(s.dataset.s!) : !(b && !LOOK.includes(b.dataset.do!.split('|')[0])) && !n) return;
  e.preventDefault(); e.stopImmediatePropagation(); toast(t('why.away')); if (e.type === 'change') render();
}
for (const e of ['click', 'change', 'submit']) document.addEventListener(e, handsOff, true);
document.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest?.<HTMLElement>('[data-do]'); if (b?.dataset.do === 'museum') museum(); else if (b) doAct(b); });
for (const q of ['#panel', '#caller']) $(q).addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return; if (q === '#caller' && !b.dataset.visit) { advice = null; caller(); }
  if ('grow' in b.dataset || b.dataset.spare) { b.disabled = true; b.textContent = '…'; const id = b.dataset.spare; setTimeout(() => { if (id) { askSave(game, id); inspect(); } else { askGrow(game); panel(); } }, 30); return; }
  if (b.dataset.openline) openLine = b.dataset.openline as LineId; if (b.dataset.a === 'find') find();
  if (b.dataset.tab) setTab(b.dataset.tab as V.Tab, true);
  if (b.dataset.svc) select({ kind: 'service', id: b.dataset.svc }, true);
  if (b.dataset.a === 'new') newService();
  if (b.dataset.upkeep) { game.setUpkeep(region, b.dataset.upkeep as Upkeep); save(); render(); }
  if (b.dataset.paths) { askPaths(b.dataset.paths); render(); return; }
  if (b.dataset.loan) { const n = +b.dataset.loan, r = n > 0 ? game.borrow(region, n) : game.repay(region, -n); if (!r.ok) refuse(r.why); save(); render(); }
  if (b.dataset.alert) {
    const [r, kind, id] = b.dataset.alert.split('|'); if (r !== region) setRegion(r as RegionId);
    if (kind === 'money') setTab('money'); else if (kind === 'report') setTab('report'); else if (kind === 'project') setTab('projects'); else if (kind === 'quest') { if (id === 'act') setTab('story'); else visit(id); } else if (kind === 'paper') paper(+id); else if (kind === 'moment') { later.delete('m' + id); caller(); } else if (kind === 'care') setTab('care'); else if (kind === 'skills') setTab('skills'); else if (kind === 'fleet') setTab(id === 'works' ? 'works' : 'trains'); else if (kind === 'line') { openLine = id as LineId; setTab('lines'); } else if (kind === 'bus') { openBus = id; setTab('buses'); } else select({ kind: kind as 'edge', id }, true);
  }
});
// The number of trains counts while it is typed, so that the next click on a button is not lost.
$('#panel').addEventListener('input', (e) => { const x = e.target as HTMLInputElement; if (x.dataset.s === 'fplan' && x.dataset.f === 'n' && +x.value >= 1) { fleetPlan.n = Math.min(30, Math.round(+x.value)); panel(); } });
$('#panel').addEventListener('change', (e) => {
  const x = e.target as HTMLSelectElement;
  if (x.dataset.s === 'fleet') { fleetType = x.value; panel(); } if (x.dataset.s === 'busAt') { busAt = x.value; busGain = busAt ? busEffects() : []; panel(); } if (x.dataset.s === 'autoCare') { game.state.regions[region].autoCare = (e.target as HTMLInputElement).checked; save(); } if (x.dataset.s === 'pool') { const r = game.useTool('pool', x.value); if (!r.ok) refuse(r.why); save(); render(); }
  if (x.dataset.s === 'lineRoute') { linePlan.route = x.value as 'new'; setTrains(); panel(); } if (x.dataset.s === 'lineDouble') { linePlan.tracks = (e.target as HTMLInputElement).checked ? 2 : 1; panel(); }
  if (x.dataset.s === 'fplan') { if (x.dataset.f === 'type') { fleetPlan.type = x.value as StockId; panel(); } if (x.dataset.f === 'model' || x.dataset.f === 'joint') { fleetPlan[x.dataset.f] = x.value || undefined; panel(); } }
  if (x.dataset.s === 'fspec' || x.dataset.s === 'fterm') { const list = x.dataset.s === 'fspec' ? 'options' : 'terms', id = x.dataset.id!; fleetPlan[list] = (e.target as HTMLInputElement).checked ? [...fleetPlan[list], id] : fleetPlan[list].filter((y) => y !== id); panel(); }
  if (x.dataset.s === 'wtype') { worksPlan.type = x.value as StockId; panel(); }
  if (x.dataset.s === 'wfocus') { const id = x.dataset.id!; worksPlan.focus = (e.target as HTMLInputElement).checked ? [...worksPlan.focus, id].slice(-2) : worksPlan.focus.filter((y) => y !== id); panel(); }
  if (x.dataset.s === 'whelp') { act(game, region, ['wk', 'help', (e.target as HTMLInputElement).checked ? '1' : '0'], undefined, fleetPlan, worksPlan); save(); render(); }
  if (x.dataset.s === 'fswitch') { fleetSwitch(game, x.dataset.id!, (e.target as HTMLInputElement).checked); save(); render(); }
  if (x.dataset.s === 'fpost') { appoint(game, x.dataset.id as 'fleet', x.value); save(); render(); }
  if (x.dataset.s === 'help') { setHelp(game, x.dataset.id as 'buses', (e.target as HTMLInputElement).checked); save(); setTrains(); render(); }
  if (x.dataset.s === 'deal') { const p = game.state.projects.find((q) => q.stage === 'deal' || q.ask === 'deal'); if (p) { deal = { ...dealOf(view(), p), [x.dataset.f!]: ['owner', 'operator', 'over'].includes(x.dataset.f!) ? x.value : Number(x.value) }; panel(); } }
  if (x.dataset.s === 'operator' || x.dataset.s === 'hands') { openBus = x.dataset.id!; const r = x.dataset.s === 'operator' ? act(game, region, ['operator', x.dataset.id!, x.value]) : game.editBus(x.dataset.id!, { hands: (e.target as HTMLInputElement).checked }); if (!r.ok) refuse(r.why); save(); render(); }
  if (x.dataset.s === 'careBudget') { const r = setCare(game, game.state.buses2.care, Number(x.value) * 1e6); if (!r.ok) refuse(r.why); save(); render(); }
  if (city && x.dataset.s === 'cityStop' && x.value) addStop(city.places[+x.value].at); if (city && x.dataset.s === 'cityRing') { city.ring = (e.target as HTMLInputElement).checked; retrace(); } if (city && x.dataset.s === 'cityTrips') { city.trips = Math.max(1, Math.min(URBAN[city.mode].tripsMax, Math.round(+x.value) || 1)); panel(); }
  if (x.dataset.s === 'pauseAt') { game.state.pauseAt = x.value as AlertLevel; save(); }
});
$('#panel').addEventListener('keydown', (e) => {
  if (!(e.target as HTMLElement).dataset.tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault(); setTab(V.TABS[(V.TABS.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : V.TABS.length - 1)) % V.TABS.length], true);
});

$('#panel').addEventListener('toggle', (e) => { const d = e.target as HTMLDetailsElement; if (d.dataset.bus) openBus = d.open ? d.dataset.bus : openBus === d.dataset.bus ? '' : openBus; if (d.dataset.line) openLine = d.open ? (d.dataset.line as LineId) : openLine === d.dataset.line ? '' : openLine; }, true);
$('#panel').addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target as HTMLFormElement, [kind, id] = (f.dataset.form ?? '').split('|'), d = new FormData(f); if (kind !== 'bus') return;
  openBus = id; const r = game.editBus(id, { trips: Number(d.get('trips')), fare: Number(d.get('fare')), ...(d.has('hold') ? { hold: Number(d.get('hold')) } : {}), follow: d.has('follow'), council: d.has('council') });
  if (r.ok) { save(); setTrains(); render(); toast(t('b.saved', { n: rm(5000) })); } else refuse(r.why);
});
/** What each possible route from the chosen station would bring the region. */
function busEffects() { const n = Math.max(1, Math.min(60, game.trainsAt(busAt).trips)); return game.ideas(busAt).map((i) => game.trial(region, (st) => { st.buses.push({ id: 'try', region, station: busAt, ...i, trips: n, fare: 1, hold: 3, status: 'running', timedTo: game.trainsAt(busAt).mark, follow: false, council: false, since: st.day }); }).demand.total); }
/** Every data-do button in the panels and the station plan. */
function doAct(b: HTMLElement) {
  const a = b.dataset.do!.split('|');
  if (a[0] === 'show') { $<HTMLDialogElement>('#dlg').close(); select({ kind: a[1] as 'edge', id: a[2] }, true); return; }
  if (a[0] === 'site') { const s = siteOn(game, a[1])!; map.focus(s.lon, s.lat, 12.5); return; }
  if (a[0] === 'plan') { planOnMap = planOnMap === a[1] ? '' : (a[1] as LineId); openLine = a[1] as LineId; setTrains(); panel(); if (planOnMap) map.fitTo(planned().flatMap((x) => x.path)); return; }
  if (a[0] === 'city') { cityDo(a[1], a[2]); return; }
  if (a[0] === 'pick') { if (!picked.delete(a[1])) picked.add(a[1]); panel(); return; }
  if (['standing', 'busRemove', 'cancelWork'].includes(a[0]) && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = t(a[0] === 'standing' ? 'qs.sure' : 'd.sure'); return; }
  if (a[0] === 'rings') { ringAt = ringAt === a[1] ? '' : a[1]; if (ringAt) { const s = game.graph.stations.get(ringAt)!; map.focus(s.lon, s.lat, 11.6); } setTrains(); inspect(); return; }
  const terms = a[0] === 'signDeal' ? dealOf(view(), game.state.projects.find((p) => p.id === a[1])!) : undefined, r = act(game, region, a, terms, fleetPlan, worksPlan), plan = !!station && $<HTMLDialogElement>('#dlg').open;
  if (!r.ok) { if (plan) { station!.err = say(r.why); stationDraw(); $('#sperr').scrollIntoView({ block: 'center' }); } else refuse(r.why); return; }
  if (a[0] === 'meet') answered = { id: a[1], said: a[2] as 'a' };
  if (a[0] === 'signDeal') deal = null; if (a[0] === 'propose') picked.clear(); if (a[0] === 'bus') { openBus = r.id ?? ''; busAt = ''; busGain = []; }
  const met = $<HTMLDialogElement>('#dlg').dataset.visit; if (!met && (a[0] === 'accept' || a[0] === 'choose')) { const s = game.state.alerts.at(-1); if (s?.msg.key.startsWith('alert.quest')) toast(say(s.msg)); }
  save(); setTrains(); render(); if (met && ['accept', 'choose', 'decline'].includes(a[0])) { visit(a[1]); $('#dlg').scrollTop = 0; } else if (plan) { station!.work = null; station!.err = ''; stationDraw(); $('#spside').focus({ preventScroll: true }); }
  // The pressed button is often gone now. Keep the keyboard in the panel it was in.
  else if (document.activeElement === document.body) { const x = $('#panel [role=tabpanel]'); x.tabIndex = -1; x.focus({ preventScroll: true }); }
}

// ---- drawing a city route ----
async function cityDo(what: string, x = '') {
  if (what === 'open') {
    const s = game.graph.stations.get(x)!, d: StreetData = await fetch(`./data/streets/${x}.json`).then((r) => (r.ok ? r.json() : { n: [], l: [] })).catch(() => ({ n: [], l: [] })), streets = new Streets(s, d); if (streets.empty) { toast(t('city.noStreets')); return; }
    city = { station: x, streets, places: streets.places(game.own(x)), stops: [], ring: false, mode: 'bus', trips: Math.max(8, Math.min(60, game.trainsAt(x).trips)), traced: null }; map.focus(s.lon, s.lat, 12.8);
  }
  if (what === 'close') city = null;
  if (city) {
    if (what === 'mode') { city.mode = x as 'bus'; if (x !== 'bus' && city.trips < 100) city.trips = 120; if (x === 'bus') city.trips = Math.min(60, city.trips); }
    if (what === 'drop') city.stops.splice(+x, 1); if (what === 'up') city.stops.splice(+x - 1, 2, city.stops[+x], city.stops[+x - 1]); if (what === 'clear') city.stops = [];
    if (what === 'go' && city.traced) {
      const b = cityRoute(game, city, ''), r = city.mode === 'bus' ? game.addBus(city.station, b, city.trips, true) : propose(game, 'urban', [city.station], undefined, { bus: b });
      if (!r.ok) { refuse(r.why); return; } if (city.mode === 'bus') openBus = r.id ?? ''; else { tab = 'projects'; $('#panel').scrollTop = 0; } city = null; busAt = ''; busGain = []; save();
    }
  }
  retrace(); if (document.activeElement === document.body) { const p = $('#panel [role=tabpanel]'); p.tabIndex = -1; p.focus({ preventScroll: true }); }
}
function addStop(p: [number, number]) { if (!city) return; if (city.stops.length >= 14) { toast(t('why.busStops', { max: 14 })); return; } city.stops.push(city.streets.point(city.streets.near(p[0], p[1]))); retrace(); }
function retrace() { if (city) city.traced = city.streets.trace(city.stops, city.ring); setTrains(); render(); }

// ---- the station view ----
let station: StationUi | null = null, picture: StationView | null = null;
/** From the map down to the platforms. Any key or click skips the flight. */
function flyIn(id: string) {
  const x = game.graph.stations.get(id)!; let gone = false; const go = () => { if (gone) return; gone = true; removeEventListener('keydown', skipIt, true); removeEventListener('pointerdown', skipIt, true); $('#toast').classList.remove('on'); map.map.stop(); openStation(id); }, skipIt = (e: Event) => { e.preventDefault(); e.stopPropagation(); go(); };
  if (!map.dive(x.lon, x.lat, go)) { go(); return; } toast(t('map.skipFlight')); addEventListener('keydown', skipIt, true); addEventListener('pointerdown', skipIt, true);
}
async function openStation(id: string) {
  station = { id, plan: false, work: null, method: 'night', err: '' }; const d = dialog(stationFrame(game, station, speed === 'dispatcher')); d.dataset.plan = id; d.scrollTop = 0; sound.play1('chime');
  d.onclose = () => { delete d.dataset.plan; picture?.close(); picture = null; station = null; };
  const [{ StationView: View }, near] = await Promise.all([import('./station3d'), fetch(`./data/near/${id}.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])]); if (station?.id !== id || picture) return;
  try { picture = new View($('#sv'), $('#svl'), { low: map.low, still: matchMedia('(prefers-reduced-motion: reduce)').matches, text: (k, n) => t(k as TextKey, { n: n ?? '' }) }); } catch { $('#sv').innerHTML = `<p>${t('sp.noGl')}</p>`; return; }
  picture.perDot = speed === 'dispatcher' ? 1 : 10; picture.show(sceneOf(game, id)); picture.setTown(near); picture.after = pins; stationDraw();
}
/** Draws the picture and the side panel again after a choice. */
function stationDraw() {
  if (!station) return; const u = station.work, slots = u ? freeSlots(game, station.id, u) : []; if (u && slots.length && (station.slot === undefined || !slots.includes(station.slot))) station.slot = bestSlot(game, station.id, u);
  redraw($('#spside'), stationSide(game, station)); $('#svs').innerHTML = u ? spots(game, station.id, u).filter((p) => slots.includes(p.slot)).map((p) => `<button data-sp="slot|${p.slot}" aria-pressed="${p.slot === station!.slot}" aria-label="${esc(slotName(game, station!.id, u, p.slot))}">${p.slot + 1}</button>`).join('') : '';
  for (const b of document.querySelectorAll<HTMLElement>('#sptools [data-sp="3d"],#sptools [data-sp=plan]')) b.setAttribute('aria-pressed', String((b.dataset.sp === 'plan') === station.plan));
  if (picture) { picture.plan = station.plan; picture.show(sceneOf(game, station.id, u ? { u, slot: station.slot } : null)); }
}
/** Keeps the numbered buttons over their plots. */
function pins() { if (!station?.work || !picture) return; const list = spots(game, station.id, station.work), box = $('#sv'), o = box.offsetTop, l = box.offsetLeft; for (const b of $('#svs').children as unknown as HTMLElement[]) { const p = list.find((x) => `slot|${x.slot}` === b.dataset.sp)!, [x, y] = picture.screen(p.x, p.z); b.style.left = `${l + x}px`; b.style.top = `${o + y}px`; b.hidden = x < 0 || y < 0 || x > box.clientWidth || y > box.clientHeight; } }
$('#dlg').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-sp]'); if (!b || !station) return; const [a, x] = b.dataset.sp!.split('|');
  if (a === 'left' || a === 'right') { if (picture) { station.plan = false; picture.turn += a === 'left' ? 0.5 : -0.5; } } if (a === 'in') picture?.zoom(0.8); if (a === 'out') picture?.zoom(1.25);
  if (a === '3d') station.plan = false; if (a === 'plan') station.plan = true;
  if (a === 'work') { station.work = x as UpgradeId; station.slot = undefined; station.err = ''; station.plan = freeSlots(game, station.id, station.work).length > 0; } if (a === 'back') { station.work = null; station.err = ''; } if (a === 'slot') station.slot = +x;
  stationDraw(); if (a === 'work' || a === 'back') { $('#spside').scrollTop = 0; $('#spside').focus({ preventScroll: true }); } if (a === 'slot') $(`#svs [data-sp="slot|${x}"]`)?.focus();
});
$('#dlg').addEventListener('change', (e) => { const x = e.target as HTMLInputElement; if (!station || !x.closest('#spside')) return; if (x.name === 'slot') station.slot = +x.value; if (x.name === 'method') station.method = x.value as 'night'; stationDraw(); });
function over() { const d = dialog(`<h2>${t('over.title')}</h2><p>${t('over.p', { date: dateName(game.state.player.over ?? game.state.day) })}</p><div class="row"><button class="main" id="again">${t('menu.new')}</button><button id="on">${t('over.go')}</button></div>`); $('#on').onclick = () => { game.state.player.hard = false; game.state.player.over = null; save(); d.close(); }; $('#again').onclick = () => { const f = newGame((Date.now() % 1e9) | 0, game.net, opening); f.player.hard = true; game.load(f); seen = undefined; save(); d.close(); setRegion('peninsula'); }; }
function won() {
  const st = game.state, near = Object.values(st.trust);
  dialog(`<h2>${t('act.wonTitle')}</h2><p>${t('act.won1', { date: dateName(st.act.won ?? st.day), riders: Math.round(lineRiders(game)) })}</p><p>${t('act.won2', { halts: st.changes.filter((c) => c.kind === 'addStation').length, buses: lineBuses(game).length, trust: Math.round(near.reduce((x, y) => x + y, 0) / Math.max(1, near.length)) })}</p><p>${t('act.won3')}</p><div class="row"><button class="main" data-a="x" autofocus>${t('d.close')}</button></div>`);
}

$('#inspect').addEventListener('input', (e) => { if ((e.target as HTMLElement).closest('#edit')) { edited = true; foresee(350); } });
$('#inspect').addEventListener('change', (e) => { const x = e.target as HTMLSelectElement; if (x.dataset.s === 'mine') { const s = game.service(x.dataset.id!)!; if ((e.target as HTMLInputElement).checked) s.hands = true; else delete s.hands; save(); } if (x.dataset.s === 'tripTo') { tripTo = x.value; inspect(); } if (x.dataset.s === 'work') { (work as Record<string, string>)[x.name] = x.value as WorkType; inspect(); } });
$('#inspect').addEventListener('submit', (e) => {
  e.preventDefault(); const form = e.target as HTMLFormElement, d = new FormData(form), [kind, id] = (form.dataset.form ?? '').split('|');
  if (kind === 'work') { const r = bookWork(game, id, work.type, (d.get('part') as 'track') ?? 'track', work.method, d.has('buses')); if (r.ok) { game.choice(); save(); setTrains(); render(); toast(t('c.booked')); } else refuse(r.why); return; }
  if (sel?.kind !== 'service') return;
  if (form.id === 'stops') { const s = game.service(sel.id)!, on = new Set(d.getAll('stop')); apply(game.editService(sel.id, { stops: possibleStops(game, s.stops).filter((x) => on.has(x) || x === s.stops[0] || x === s.stops[s.stops.length - 1]) }), 'e.saved'); return; }
  const c = changesOf(form, sel.id); apply(game.editService(sel.id, c.patch, c.fare), 'e.saved');
});
function apply(r: Result, msg: TextKey) {
  if (r.ok) { save(); setTrains(); render(); toast(t(msg)); } else { inspect(say(r.why)); $('#inspect .error')?.scrollIntoView({ block: 'center' }); }
}
$('#inspect').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.a === 'close') { select(null, false); $('#panel').focus(); return; }
  if (b.dataset.spare) { b.disabled = true; b.textContent = '…'; const id = b.dataset.spare; setTimeout(() => { askSave(game, id); inspect(); }, 30); return; }
  if (b.dataset.use) { const x = ideas[+b.dataset.use.split('|')[1]], f = $<HTMLFormElement>('#edit'), set = (n: string, v: unknown) => { const i = f.elements.namedItem(n) as HTMLInputElement | null; if (i && v !== undefined && v !== null) i.value = String(v); }; set('trips', x.patch.tripsPerDay); set('stock', x.patch.stock); set('cars', x.patch.cars); set('base', x.fare?.base); set('perkm', x.fare?.perKm); f.closest('details')?.setAttribute('open', ''); f.scrollIntoView({ block: 'center' }); edited = true; foresee(60); return; }
  if (b.dataset.svc) { select({ kind: 'service', id: b.dataset.svc }, true); return; }
  if (b.dataset.a === 'plan' && sel?.kind === 'station') { flyIn(sel.id); return; }
  if (sel?.kind !== 'service') return;
  const s = game.service(sel.id)!, on = s.status === 'running';
  if (b.dataset.a === 'toggle' && !on) { map.fit(V.routeEdges(game, s)); sound.play1('depart', kindOf(s)); }
  if (b.dataset.a === 'toggle') apply(game.editService(s.id, { status: on ? 'paused' : 'running' }), on ? 'e.wasPaused' : 'e.wasRestarted');
  if (b.dataset.a === 'delete') { const r = game.removeService(s.id); if (r.ok) { select(null, false); save(); setTrains(); render(); toast(t('e.deleted')); } else refuse(r.why); }
});

// ---- dialogs. The calendar waits while one is open. ----
function dialog(html: string): HTMLDialogElement { const d = $<HTMLDialogElement>('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; greet(); d.onclick = (e) => { if ((e.target as HTMLElement).dataset.a === 'x') d.close(); }; return d; }
const langButtons = () => `<div class="row" role="group" aria-label="${t('menu.lang')}">${LANGS.map(([l, n]) => `<button data-lang="${l}" lang="${l === 'zh' ? 'zh-Hans' : l}" aria-pressed="${l === getLang()}">${n}</button>`).join('')}</div>${getLang() === 'en' ? '' : `<p class="draft"><small>${t('menu.draft')}</small></p>`}`;
function onLang(d: HTMLElement, again: () => void) { d.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => (b.onclick = async () => { b.disabled = true; await speakIn(b.dataset.lang as Lang); localStorage.setItem(LANG, b.dataset.lang!); frame(); render(); again(); $(`#dlg [data-lang=${b.dataset.lang}]`).focus(); })); }
function intro() {
  const d = dialog(`${langButtons()}${talk(DEPUTY, t('who.deputy'), t('hello.1'), 'glad', 96)}<details><summary>${t('nx.about')}</summary><p>${t('intro.p1')}</p><p>${t('intro.p2')}</p><p>${t('intro.p3')}</p><p class="note">${t('intro.p4')}</p></details>
    <div class="row"><button class="main" data-a="x" autofocus>${t('intro.go')}</button><span class="sp"></span>${soundButtons(true)}</div>`);
  onLang(d, intro);
}
/** The train museum. Choosing a design closes it and fills in the order form. */
function museum(wing: Wing = 'metre') {
  const d = dialog(museumHtml(game, region, wing)); d.dataset.museum = '1'; d.addEventListener('close', () => delete d.dataset.museum, { once: true });
  d.querySelectorAll<HTMLButtonElement>('[data-wing]').forEach((b) => (b.onclick = () => { museum(b.dataset.wing as Wing); $(`#dlg [data-wing=${b.dataset.wing}]`).focus(); }));
  d.querySelectorAll<HTMLButtonElement>('[data-design]').forEach((b) => (b.onclick = () => { const x = designOf(b.dataset.design)!; Object.assign(fleetPlan, { type: x.type, model: x.id, joint: undefined }); d.close(); render(); const buy = document.querySelector<HTMLDetailsElement>('#panel [data-k=fl-buy]'); if (buy) { buy.open = true; buy.scrollIntoView({ block: 'start' }); buy.querySelector<HTMLSelectElement>('[data-k=fplan-model]')?.focus(); } }));
}
function menu() {
  const osm = `<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${t('menu.osmLink')}</a>`, key = (k: string, v: TextKey) => `<tr><td>${k}</td><td>${t(v)}</td></tr>`;
  const d = dialog(`<h2>${t('top.menu')}</h2><h3>${t('menu.lang')}</h3>${langButtons()}${soundPart()}<h3>${t('so.games')}</h3><p>${t('menu.saves')}</p>
    <div class="row"><button data-m="export">${t('menu.export')}</button><button data-m="import">${t('menu.import')}</button><button data-m="new">${t('menu.new')}</button><button data-m="sandbox">${t('menu.sandbox')}</button></div>
    <details><summary>${t('nx.options')}</summary><label class="check"><input type="checkbox" id="hard"> ${t('menu.hard')}</label><label class="check"><input type="checkbox" id="late"> ${t('opt.late')}: ${t('opt.lateD')}</label><label class="check"><input type="checkbox" id="free"> ${t('menu.free')}</label></details><label class="check"><input type="checkbox" id="low" ${map.low ? 'checked' : ''}> <span title="${esc(t('menu.lowWhy'))}">${t('menu.low')}</span></label><p class="error" id="merr" role="alert"></p>
    <div class="row"><button data-m="guide">${t('tu.again')}</button></div>
    <details><summary>${t('menu.keys')}</summary><table>${key('1, 2, 3', 'key.regions')}${key(t('key.spaceName'), 'key.space')}${key('D, N, F', 'key.speeds')}${key('E', 'key.next')}${key('/', 'key.find')}${key('S', 'key.story')}${key('P', 'key.panel')}${key('Esc', 'key.esc')}</table></details>
    <details><summary>${t('menu.data')}</summary><p>${t('menu.osm', { link: osm })} ${t('menu.dataText')}</p></details>
    <div class="row"><button class="main" data-a="x" autofocus>${t('d.close')}</button></div><input type="file" id="file" accept=".json,application/json" hidden>`);
  onLang(d, menu);
  const start = (state: Game['state'], r: RegionId) => { deafen(); advice = answered = null; later.clear(); paperSeen = state.life?.papers ?? 0; game.load(state); picked.clear(); deal = null; ringAt = ''; planOnMap = ''; busAt = ''; seen = state.alerts.at(-1); part = Math.max(0, (state.minute - CALENDAR.dayStart) / DAY); watched = false; pause(true); save(); d.close(); setRegion(r); };
  d.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => (b.onclick = () => {
    if (b.dataset.m === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize(game.state)], { type: 'application/json' })); a.download = `malayan-rail-${new Date(Date.UTC(2027, 0, 1 + game.state.day)).toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    if (b.dataset.m === 'import') $('#file').click(); if (b.dataset.m === 'guide') { startGuide(true); d.close(); render(); }
    if (b.dataset.m === 'new' || b.dataset.m === 'sandbox') {
      if (b.dataset.sure) { const fresh = newGame((Date.now() % 1e9) | 0, game.net, opening); fresh.player.sandbox = b.dataset.m === 'sandbox'; fresh.player.freeMoney = fresh.player.sandbox && $<HTMLInputElement>('#free').checked; fresh.player.hard = !fresh.player.sandbox && $<HTMLInputElement>('#hard').checked; fresh.player.late = $<HTMLInputElement>('#late').checked; tab = 'story'; startGuide(); start(fresh, 'peninsula'); toast(t('menu.newDone')); }
      else { b.dataset.sure = '1'; b.textContent = t('menu.sure'); }
    }
  }));
  $<HTMLInputElement>('#low').onchange = (e) => { const on = (e.target as HTMLInputElement).checked; localStorage.setItem(LOW, on ? '1' : '0'); map.setLow(on); };
  $<HTMLInputElement>('#file').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    try { start(deserialize(await f.text(), game.net), region); toast(t('menu.loaded', { date: dateName(game.state.day) })); } catch (x) { $('#merr').textContent = errorText(x); }
  };
}
function find() {
  const st = (s: string) => t(`find.st.${s}` as TextKey);
  const items: { kind: 'service' | 'station' | 'edge'; id: string; n: string; r: RegionId; what: string }[] = [
    ...game.state.services.map((s) => ({ kind: 'service' as const, id: s.id, n: V.serviceName(game, s), r: s.region, what: t('find.service') })),
    ...game.graph.net.stations.filter((s) => s.playable).map((s) => ({ kind: 'station' as const, id: s.id, n: s.name, r: s.region, what: t('find.station', { status: st(s.status) }) }))];
  const lines = new Map<string, { id: string; n: string; r: RegionId; s: string; km: number }>();
  for (const e of game.graph.net.edges) if (e.system !== 'metro' && e.line) { const k = e.line + e.status + e.region, o = lines.get(k); if (!o || o.km < e.km) lines.set(k, { id: e.id, n: e.line, r: e.region, s: e.status, km: e.km }); }
  for (const l of lines.values()) items.push({ kind: 'edge', id: l.id, n: l.n, r: l.r, what: t('find.line', { status: st(l.s) }) });
  const d = dialog(`<h2>${t('find.title')}</h2><label>${t('find.label')}<br><input id="q" type="search" autocomplete="off" autofocus style="width:min(480px,80vw)"></label><div id="res"></div><div class="row"><button data-a="x">${t('d.close')}</button></div>`);
  $('#q').oninput = () => {
    const q = $<HTMLInputElement>('#q').value.trim().toLowerCase(), first = (n: string) => +n.toLowerCase().startsWith(q);
    const hit = q ? items.filter((x) => x.n.toLowerCase().includes(q)).sort((a, b) => first(b.n) - first(a.n) || a.n.length - b.n.length).slice(0, 9) : [];
    $('#res').innerHTML = q && !hit.length ? `<p>${t('find.none')}</p>` : hit.map((x) => `<button class="svc" data-pick="${x.kind}|${x.id}"><b>${esc(x.n)}</b><small>${x.what}, ${V.regionName(x.r)}</small></button>`).join('');
  };
  $('#q').onkeydown = (e) => { if (e.key === 'Enter') $('#res button')?.click(); };
  $('#res').onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; const [k, id] = b.dataset.pick!.split('|'); d.close(); select({ kind: k as 'service', id }, true); $('#inspect').focus(); };
}
function newService() {
  const list = game.graph.net.stations.filter((s) => s.region === region && s.playable && s.status === 'open').sort((a, b) => a.name.localeCompare(b.name));
  const opt = list.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  const d = dialog(`<h2>${t('n.title')}</h2><p>${t('n.intro', { cost: rm(COSTS.newServiceFee) })}</p><form class="grid" id="ns">
    <label>${t('n.from')}<select name="from">${opt}</select></label><label>${t('n.to')}<select name="to">${opt}</select></label>
    <label>${t('n.calls')}<select name="calls"><option value="all">${t('n.all')}</option><option value="ends">${t('n.ends')}</option></select></label><label>${t('e.stock')}<select name="stock">${V.stockOptions(region === 'sabah' ? 'ruralRailcar' : region === 'sarawak' ? 'regionalEmu' : 'shuttleDmu', false, region === 'sarawak')}</select></label>
    <label>${t('e.trips')}<input name="trips" type="number" min="1" max="${TIMETABLE.sampleTripsMax}" value="8" required></label><label>${t('e.perKm')}<input name="perkm" type="number" step="0.005" min="0" max="${FARE_LIMITS.perKmMax}" value="0.11" required></label>
    <p class="wide error" role="alert" id="nserr"></p><div class="wide row"><button class="main">${t('n.go')}</button><button type="button" data-a="x">${t('n.cancel')}</button></div></form>`);
  $('#ns').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target as HTMLFormElement), a = String(f.get('from')), b = String(f.get('to')), bad = (s: string) => { $('#nserr').textContent = s; };
    if (a === b) return bad(t('n.same'));
    const stops = f.get('calls') === 'ends' ? [a, b] : stationsBetween(game.graph, a, b, ((w) => typeof w === 'string' && w)(wayOf(f.get('stock') as StockId)));
    if (!stops) return bad(t('n.none'));
    const r = game.addService({ region, stock: f.get('stock') as StockId, stops, tripsPerDay: Number(f.get('trips')), base: 1, perKm: Number(f.get('perkm')) });
    if (!r.ok) return bad(say(r.why));
    d.close(); save(); setTrains(); select({ kind: 'service', id: r.id! }, true); render(); toast(t('n.started'));
  };
}
function legend() {
  const l = (c: string, dash: string, w = 4, inner = '') => `<svg width="44" height="10" aria-hidden="true"><line x1="1" x2="43" y1="5" y2="5" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>${inner}</svg>`;
  const items: [string, TextKey][] = [[l(C.open, '', 6), 'lg.double'], [l(C.open, '', 3), 'lg.single'], [l(C.freight, '', 3), 'lg.freight'], [l(C.disused, '9 5'), 'lg.disused'], [l(C.abandoned, '2 5'), 'lg.abandoned'], [l(C.construction, '16 5'), 'lg.construction'], [l(C.proposed, '4 4'), 'lg.proposed'], [l(C.standard, '', 6, '<line x1="1" x2="43" y1="5" y2="5" stroke="#f4f4ec" stroke-width="2.4"/>'), 'lg.standard'], [l(C.metro, '', 2), 'lg.metro'], [l(C.bus, '6 3', 3), 'map.bus'], [l(C.bus, '', 5), 'map.city'], [l(C.coach, '8 3', 3), 'map.coach'], [l(C.cable, '10 3 2 3', 3), 'lg.cable'], [l(C.proposed, '5 4', 3), 'map.plan'], [l(C.shut, '4 4', 8), 'map.shut'], [`<svg width="44" height="14" aria-hidden="true"><path d="M17 2l10 10M27 2L17 12" stroke="${C.shut}" stroke-width="2.6"/></svg>`, 'map.crossing'], [`<svg width="44" height="14" aria-hidden="true"><circle cx="22" cy="7" r="5" fill="#fff" stroke="${C.proposed}" stroke-width="2.4"/></svg>`, 'map.site']];
  $('#legend').innerHTML = `<summary>${t('key.title')}</summary><ul>${items.map(([s, k]) => `<li>${s}${t(k)}</li>`).join('')}</ul><p>${t('lg.note')}</p>`;
}
function keys() {
  addEventListener('keydown', (e) => {
    const x = e.target as HTMLElement, k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $<HTMLDialogElement>('#dlg').open || x.matches('input:not([type=range]),select,textarea')) return;
    if (['1', '2', '3'].includes(k)) setRegion(REGIONS[+k - 1]);
    else if (k === 'd') setSpeed('dispatcher'); else if (k === 'n') setSpeed('normal'); else if (k === 'f') setSpeed('fast'); else if (k === 'e') skip();
    else if (k === 's') setTab('story');
    else if (k === '/') { e.preventDefault(); find(); }
    else if (k === 'p') $('#panel').classList.toggle('closed');
    else if (k === ' ' && !x.closest('button,summary')) { e.preventDefault(); pause(!paused); }
    else if (k === 'escape' && sel) { select(null, false); $('#panel').focus(); }
  });
}
boot();
