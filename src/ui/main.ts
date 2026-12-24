import '@fontsource/barlow/400.css'; import '@fontsource/barlow/600.css';
import '@fontsource/barlow-semi-condensed/400.css'; import '@fontsource/barlow-semi-condensed/600.css';
import './style.css';
import { CALENDAR, COSTS, FARE_LIMITS, LOAN, MAINTENANCE, REGION_BUDGET, STOCK, TIMETABLE } from '../config/balance';
import { Game, monthName, newGame, REGIONS, stationsBetween } from '../sim/game';
import { deserialize, serialize } from '../sim/save';
import type { Ledger, Network, PopCells, RegionId, ServiceSpec, StockId, Upkeep } from '../sim/types';
import { $, dur, esc, hhmm, int, pct, riders, rm, tag, toMin } from './dom';
import { GameMap } from './map';
import { C, STATUS_TEXT } from './theme';

type Tab = 'services' | 'money' | 'report';
type Sel = { kind: 'service' | 'station' | 'edge'; id: string } | null;
const NAMES: Record<RegionId, string> = { peninsula: 'Peninsula', sabah: 'Sabah', sarawak: 'Sarawak' };
const SAVE = 'restoring-malayan-rail';
let game: Game, map: GameMap, region: RegionId = 'peninsula', tab: Tab = 'services', sel: Sel = null, playing = true, speed = 4, minute = 7 * 60, stations: Set<string>, opening: ServiceSpec[];

async function boot() {
  const load = document.createElement('div'); load.className = 'load'; load.textContent = 'Loading the network…'; $('main').append(load);
  const get = async (f: string) => { const r = await fetch(`./data/${f}.json`); if (!r.ok) throw new Error(`Could not load ${f}.json`); return r.json(); };
  try {
    const [net, cells, services] = (await Promise.all(['network', 'cells', 'services'].map(get))) as [Network, PopCells, ServiceSpec[]];
    opening = services; stations = new Set(net.stations.map((s) => s.id));
    await Promise.all(['400 14px Barlow', '600 14px Barlow', '400 14px "Barlow Semi Condensed"', '600 14px "Barlow Semi Condensed"'].map((f) => document.fonts.load(f)));
    let state = newGame(1885, services), restored = false;
    const saved = localStorage.getItem(SAVE);
    if (saved) try { state = deserialize(saved, stations); restored = true; } catch (e) { setTimeout(() => toast(`Your saved game could not be read. ${(e as Error).message}`), 500); }
    game = new Game(net, cells, state);
    map = new GameMap($('#map'), net); await map.ready;
    map.onPick = (kind, id) => select({ kind, id }, false);
    legend(); clockUi(); refreshTrains(); render();
    load.remove();
    requestAnimationFrame(tick); keys();
    if (!restored) intro();
    Object.assign(window, { __game: game, __map: map }); // for browser tests
  } catch (e) { load.textContent = `The game could not start. ${(e as Error).message}`; throw e; }
}

const save = () => { try { localStorage.setItem(SAVE, serialize(game.state)); } catch { toast('This browser refused to store the game. Export it to a file instead.'); } };
let toastT = 0;
function toast(s: string) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = window.setTimeout(() => t.classList.remove('on'), 4200); }

function refreshTrains() { map.trains.setTimetable(game.timetable(region)); }

// ---- clock ----
let last = 0, shown = '';
function tick(now: number) {
  const dt = Math.min(100, now - last); last = now;
  if (playing && !document.hidden) { minute += (dt / 1000) * speed; if (minute >= CALENDAR.dayEnd) minute = CALENDAR.dayStart; map.trains.minute = minute; map.map.triggerRepaint(); }
  const s = hhmm(minute);
  if (s !== shown) { shown = s; $('#clock output').textContent = s; if (document.activeElement !== $('#clock input')) $<HTMLInputElement>('#clock input').value = String(Math.floor(minute)); $('#clock .cnt').textContent = `${map.trains.live.length} trains out`; }
  requestAnimationFrame(tick);
}
function clockUi() {
  $('#clock').innerHTML = `<button data-a="play" aria-label="Pause trains">Pause</button><output aria-label="Time of day"></output>
    <input type="range" min="${CALENDAR.dayStart}" max="${CALENDAR.dayEnd - 1}" step="1" aria-label="Time of day"><span class="cnt"></span>
    ${[1, 4, 15].map((x) => `<button data-speed="${x}" aria-pressed="${x === speed}" aria-label="${x} timetable minutes a second">${x}×</button>`).join('')}`;
  $('#clock').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button'); if (!b) return;
    if (b.dataset.a) togglePlay();
    if (b.dataset.speed) { speed = +b.dataset.speed; document.querySelectorAll('#clock [data-speed]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
  });
  $('#clock input').addEventListener('input', (e) => { minute = +(e.target as HTMLInputElement).value; map.trains.minute = minute; map.map.triggerRepaint(); });
}
function togglePlay() { playing = !playing; const b = $('#clock [data-a]'); b.textContent = playing ? 'Pause' : 'Play'; b.setAttribute('aria-label', playing ? 'Pause trains' : 'Play trains'); }

// ---- rendering ----
function render() { top(); panel(); inspect(); }
const lastReport = () => game.state.regions[region].reports.at(-1);

function top() {
  const st = game.state.regions[region], r = lastReport();
  const net = r ? Object.entries(r.ledger).reduce((x, [k, v]) => x + (INCOME.has(k as keyof Ledger) ? v : -v), 0) : null;
  const focus = document.activeElement?.closest('#top') ? (document.activeElement as HTMLElement).dataset.k : null;
  $('#top').innerHTML = `<h1>Restoring Malayan Rail</h1>
    <div class="regions" role="group" aria-label="Region">${REGIONS.map((x) => `<button data-k="r-${x}" data-region="${x}" aria-pressed="${x === region}">${NAMES[x]}</button>`).join('')}</div>
    <div class="stat"><span>Month</span><b>${monthName(game.state.month)}</b></div>
    <div class="stat"><span>${NAMES[region]} cash</span><b class="${st.cash < 0 ? 'neg' : ''}">${rm(st.cash)}</b></div>
    <div class="stat"><span>Last month</span><b class="${net !== null && net < 0 ? 'neg' : ''}">${net === null ? 'no report yet' : (net >= 0 ? '+' : '') + rm(net)}</b></div>
    <div class="stat"><span>Riders a day</span><b>${r ? int(r.ridersPerDay) : int(game.forecast(region).demand.total)}</b></div>
    <span class="sp"></span>
    <button data-k="find" data-a="find">Find</button><button data-k="menu" data-a="menu">Menu</button><button class="go" data-k="end" data-a="end">End month</button>`;
  if (focus) $(`#top [data-k="${focus}"]`)?.focus();
}
$('#top').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.region) setRegion(b.dataset.region as RegionId);
  if (b.dataset.a === 'end') endMonth();
  if (b.dataset.a === 'menu') menu();
  if (b.dataset.a === 'find') find();
});
function setRegion(r: RegionId, fly = true) { region = r; sel = null; map.highlight([], null); map.trains.selectedService = null; if (fly) map.goto(r); refreshTrains(); render(); $('#panel').scrollTop = 0; }

const INCOME = new Set<keyof Ledger>(['fares', 'freight', 'grant', 'loanDrawn']);
const ROWS: [keyof Ledger, string][] = [['fares', 'Fares'], ['freight', 'Freight'], ['grant', 'Government grant'], ['loanDrawn', 'Loans taken'], ['trains', 'Running trains'], ['leases', 'Train leases'], ['stations', 'Stations'], ['track', 'Track and wires'], ['overhead', 'Head office'], ['interest', 'Interest'], ['oneOff', 'One-off costs'], ['loanRepaid', 'Loans repaid']];

function panel() {
  const p = $('#panel'), y = p.scrollTop;
  p.innerHTML = `<div class="tabs" role="tablist">${(['services', 'money', 'report'] as Tab[]).map((t) => `<button role="tab" id="tab-${t}" aria-selected="${t === tab}" data-tab="${t}">${{ services: 'Services', money: 'Money', report: 'Reports' }[t]}</button>`).join('')}</div><div role="tabpanel" aria-labelledby="tab-${tab}">${tab === 'services' ? servicesTab() : tab === 'money' ? moneyTab() : reportTab()}</div>`;
  p.scrollTop = y;
}
function servicesTab() {
  const list = game.services(region), rep = lastReport(), f = game.forecast(region);
  if (region === 'sarawak' && !list.length) return `<h2>No trains run in Sarawak</h2>
    <p>Sarawak has no working railway. The old line south from Kuching, about 16 km long, closed in the last century, with sources giving 1931 or 1947.</p>
    <p>Kuching is building an urban transit system, but its vehicles run on rubber tyres, so it is not shown as rail.</p>
    <p class="note">You will plan new lines here in Milestone 4. Until then this region only collects its small planning grant.</p>`;
  return `<h2>Services in ${NAMES[region]}</h2><p>Choose a service to change its trains, times or fares.</p>
    ${list.map((s) => { const m = rep?.services[s.id], fr = STOCK[s.stock].freight, n = m?.ridersPerDay ?? f.demand.services[s.id]?.riders ?? 0;
      return `<button class="svc ${s.status === 'paused' ? 'paused' : ''}" data-svc="${s.id}" aria-current="${sel?.kind === 'service' && sel.id === s.id}"><b>${esc(s.name)}</b><small>${s.tripsPerDay} each way a day, ${STOCK[s.stock].name.toLowerCase()}</small><span class="n">${s.status === 'paused' ? '' : fr ? 'freight' : `${riders(n)}<br><small>riders a day</small>`}</span></button>`; }).join('')}
    <div class="row"><button class="main" data-a="new">Start a new service</button></div>`;
}
function moneyTab() {
  const st = game.state.regions[region], lim = REGION_BUDGET[region].creditLimit, step = region === 'peninsula' ? LOAN.step : LOAN.minStep;
  return `<h2>${NAMES[region]} money</h2><p>Each region has its own account. Money cannot move between them.</p>
    <table><tr><td>Cash</td><td class="n ${st.cash < 0 ? 'neg' : ''}">${rm(st.cash)}</td></tr><tr><td>Loans owed</td><td class="n">${rm(st.loan)}</td></tr><tr><td>Credit limit</td><td class="n">${rm(lim)}</td></tr><tr><td>Grant each month ${tag('invented')}</td><td class="n">${rm(REGION_BUDGET[region].grantPerMonth)}</td></tr></table>
    <h3>Loans</h3><p>Interest is ${(LOAN.annualRate * 100).toFixed(1)}% a year ${tag('estimated')}</p>
    <div class="row"><button data-loan="${step}">Borrow ${rm(step)}</button><button data-loan="${-step}" ${st.loan ? '' : 'disabled'}>Repay ${rm(step)}</button></div>
    <h3>Track upkeep</h3><p>Track condition is <b>${Math.round(st.condition)}</b> out of 100. Below 60, trains slow down.</p>
    <div class="row" role="group" aria-label="Track upkeep level">${(Object.keys(MAINTENANCE) as Upkeep[]).map((u) => `<button data-upkeep="${u}" aria-pressed="${st.upkeep === u}">${MAINTENANCE[u].label}: ${rm(game.trackCost(region) * MAINTENANCE[u].cost)}</button>`).join('')}</div>
    ${ledger()}`;
}
function ledger() {
  const r = lastReport(); if (!r) return '<h3>Last month</h3><p>End the month to see the first accounts.</p>';
  const tot = ROWS.reduce((x, [k]) => x + (INCOME.has(k) ? 1 : -1) * r.ledger[k], 0);
  return `<h3>Accounts for ${monthName(r.month)}</h3><table>${ROWS.filter(([k]) => r.ledger[k]).map(([k, n]) => `<tr><td>${n}</td><td class="n ${INCOME.has(k) ? 'pos' : 'neg'}">${INCOME.has(k) ? '+' : '−'}${rm(r.ledger[k])}</td></tr>`).join('')}<tr class="sum"><td>Change in cash</td><td class="n ${tot < 0 ? 'neg' : 'pos'}">${tot >= 0 ? '+' : ''}${rm(tot)}</td></tr></table>`;
}
function reportTab() {
  const rs = game.state.regions[region].reports, r = rs.at(-1);
  if (!r) return '<h2>Reports</h2><p>End the month to get your first report.</p>';
  const rows = game.services(region).filter((s) => r.services[s.id] && !STOCK[s.stock].freight).map((s) => ({ s, m: r.services[s.id] })).sort((a, b) => b.m.fares - b.m.cost - (a.m.fares - a.m.cost));
  return `<h2>${monthName(r.month)}</h2>${r.notes.map((n) => `<p class="note warn">${esc(n)}</p>`).join('')}
    <p>${int(r.ridersPerDay)} riders a day. ${pct(r.onTime)} of trains were on time.</p>
    ${rs.length > 1 ? chart('Riders a day', rs.slice(-24).map((x) => [monthName(x.month), x.ridersPerDay]), int) + chart('Cash at month end', rs.slice(-24).map((x) => [monthName(x.month), x.cashEnd]), rm) : ''}
    <h3>Passenger services, by monthly result</h3><table><thead><tr><th>Service</th><th class="n">Riders a day</th><th class="n">On time</th><th class="n">Result</th></tr></thead>
    ${rows.map(({ s, m }) => `<tr><td>${esc(s.name)}</td><td class="n">${riders(m.ridersPerDay)}</td><td class="n">${pct(m.onTime)}</td><td class="n ${m.fares < m.cost ? 'neg' : 'pos'}">${rm(m.fares - m.cost)}</td></tr>`).join('')}</table><p>The result is fares less train running and lease costs. Track and stations are not included.</p>`;
}
function chart(title: string, d: [string, number][], fmt: (n: number) => string) {
  const v = d.map((x) => x[1]), lo = Math.min(...v, 0), hi = Math.max(...v, 1), X = (i: number) => 6 + (i / (d.length - 1)) * 330, Y = (n: number) => 78 - ((n - lo) / (hi - lo || 1)) * 66;
  return `<h3>${title}</h3><svg class="chart" viewBox="0 0 342 98" role="img" aria-label="${title}: from ${fmt(v[0])} in ${d[0][0]} to ${fmt(v.at(-1)!)} in ${d.at(-1)![0]}"><line x1="6" x2="336" y1="${Y(0)}" y2="${Y(0)}" stroke="#9aa5a2"/><polyline fill="none" stroke="${C.open}" stroke-width="2" points="${v.map((n, i) => `${X(i).toFixed(1)},${Y(n).toFixed(1)}`).join(' ')}"/>${v.map((n, i) => `<circle cx="${X(i)}" cy="${Y(n)}" r="${i === v.length - 1 ? 4 : 2}" fill="${C.open}"><title>${d[i][0]}: ${fmt(n)}</title></circle>`).join('')}<text x="6" y="95" font-size="12" fill="#526267">${d[0][0]}</text><text x="336" y="95" font-size="12" text-anchor="end" fill="#526267">${d.at(-1)![0]}: ${fmt(v.at(-1)!)}</text></svg>`;
}
$('#panel').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab as Tab; panel(); $(`#tab-${tab}`).focus(); $('#panel').scrollTop = 0; }
  if (b.dataset.svc) select({ kind: 'service', id: b.dataset.svc }, true);
  if (b.dataset.a === 'new') newService();
  if (b.dataset.upkeep) { game.setUpkeep(region, b.dataset.upkeep as Upkeep); save(); render(); $(`[data-upkeep=${b.dataset.upkeep}]`).focus(); }
  if (b.dataset.loan) { const n = +b.dataset.loan, r = n > 0 ? game.borrow(region, n) : game.repay(region, -n); if (!r.ok) toast(r.why); save(); render(); ($(`[data-loan="${n}"]`) as HTMLElement)?.focus(); }
});
$('#panel').addEventListener('keydown', (e) => {
  if (!(e.target as HTMLElement).dataset.tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const t: Tab[] = ['services', 'money', 'report']; tab = t[(t.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; panel(); $(`#tab-${tab}`).focus();
});

// ---- inspector ----
function select(s: Sel, fly: boolean) {
  if (s) { const o = s.kind === 'service' ? game.service(s.id)! : s.kind === 'station' ? game.graph.stations.get(s.id)! : game.graph.edges.get(s.id)!; if (o.region !== region) setRegion(o.region, false); }
  sel = s; map.trains.selectedService = s?.kind === 'service' ? s.id : null;
  if (!s) map.highlight([], null);
  else if (s.kind === 'service') { const ids = routeEdges(game.service(s.id)!); map.highlight(ids, null); if (fly) map.fit(ids); }
  else if (s.kind === 'station') { const t = game.graph.stations.get(s.id)!; map.highlight([], s.id); if (fly) map.focus(t.lon, t.lat); }
  else { map.highlight([s.id], null); if (fly) map.fit([s.id]); }
  panel(); inspect(); $('#inspect').scrollTop = 0;
}
const routeEdges = (s: ServiceSpec) => [...new Set(game.graph.routeVia(s.stops)?.steps.map((x) => x.edge.id) ?? [])];
const row = (k: string, v: string, l?: any) => `<tr><td>${k}</td><td class="n">${v}${tag(l)}</td></tr>`;
function inspect(err = '') {
  const el = $('#inspect'); el.hidden = !sel; if (!sel) return;
  const close = '<button class="x" data-a="close" aria-label="Close details">Close</button>';
  if (sel.kind === 'service') el.innerHTML = close + serviceView(game.service(sel.id)!, err);
  else if (sel.kind === 'station') el.innerHTML = close + stationView(sel.id);
  else el.innerHTML = close + edgeView(sel.id);
}
function calling(id: string) {
  const l = game.services(region).filter((s) => s.stops.includes(id));
  return l.length ? `<h3>Services here</h3>${l.map((s) => `<button class="svc ${s.status === 'paused' ? 'paused' : ''}" data-svc="${s.id}"><b>${esc(s.name)}</b><small>${s.tripsPerDay} each way a day</small></button>`).join('')}` : '<p class="note">No trains call here.</p>';
}
function stationView(id: string) {
  const s = game.graph.stations.get(id)!, on = game.state.regions[s.region].boardings[id] ?? game.forecast(s.region).demand.boardings[id];
  return `<h2>${esc(s.name)}</h2><p>${s.kind === 'halt' ? 'Halt' : 'Station'}${s.district ? ` in ${esc(s.district)}, ${esc(s.state)}` : ''}</p><table>
    ${row('Status', STATUS_TEXT[s.status], s.src.status)}
    ${s.playable ? row('Boardings a day', on ? riders(on) : 'none', on ? 'estimated' : undefined) : ''}
    ${row('People within 1 km', int(s.pop1), s.src.population)}${row('People within 3 km', int(s.pop3), s.src.population)}${row('People within 8 km', int(s.pop8), s.src.population)}
    ${s.playable ? row('Trains can pass here', s.loop ? 'Yes' : 'No', s.src.loop) : ''}</table>${s.playable ? calling(id) : '<p class="note">Part of a metro or other railway that your agency does not run.</p>'}`;
}
function edgeView(id: string) {
  const e = game.graph.edges.get(id)!, st = (n: string) => { const x = game.graph.stationAtNode.get(n); return x ? game.graph.stations.get(x)!.name : null; };
  const a = st(e.a), b = st(e.b), users = e.playable ? game.services(e.region).filter((s) => routeEdges(s).includes(id)) : [];
  return `<h2>${esc(e.line || 'Unnamed line')}</h2><p>${a && b ? `Between ${esc(a)} and ${esc(b)}` : a || b ? `Section next to ${esc(a || b)}` : 'Section between junctions'}</p><table>
    ${row('Status', STATUS_TEXT[e.status], e.src.status)}${row('Length', `${e.km.toFixed(1)} km`, e.src.km)}${row('Track', e.tracks === 2 ? 'Double' : 'Single', e.src.tracks)}
    ${row('Overhead wire', e.electrified ? 'Yes' : 'No', e.src.electrified)}${row('Gauge', e.gaugeMm ? `${int(e.gaugeMm)} mm` : 'Not known', e.gaugeMm ? e.src.gaugeMm : undefined)}
    ${row('Speed limit', e.maxKmh ? `${e.maxKmh} km/h` : 'Not on the map', e.src.maxKmh)}${e.playable && e.status === 'open' ? row('Use', { passenger: 'Passenger', freight: 'Freight only', none: 'Yard or stub' }[e.use], e.src.use) : ''}</table>
    ${!e.playable ? '<p class="note">Run by another railway. It is shown for reference.</p>' : e.status !== 'open' ? '<p class="note">Reopening closed lines arrives in Milestone 4.</p>' : ''}
    ${users.length ? `<h3>Services using this track</h3>${users.map((s) => `<button class="svc ${s.status === 'paused' ? 'paused' : ''}" data-svc="${s.id}"><b>${esc(s.name)}</b><small>${s.tripsPerDay} each way a day</small></button>`).join('')}` : ''}`;
}
const stockOptions = (cur: StockId, freight: boolean) => (Object.keys(STOCK) as StockId[]).filter((k) => STOCK[k].freight === freight).map((k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${STOCK[k].name}</option>`).join('');
function serviceView(s: ServiceSpec, err: string) {
  const m = lastReport()?.services[s.id], fr = STOCK[s.stock].freight, st = STOCK[s.stock], names = s.stops.map((x) => game.graph.stations.get(x)!.name);
  const f = game.forecast(region), d = f.demand.services[s.id], c = game.serviceCost(s, f.timetable);
  const km = game.graph.routeVia(s.stops)?.km ?? 0;
  return `<h2>${esc(s.name)}</h2>${s.note ? `<p>${esc(s.note)}</p>` : ''}
    <table>${row('Status', s.status === 'paused' ? 'Paused' : 'Running', s.src.status)}${row('Distance', `${km.toFixed(0)} km`)}${row('Stops', String(s.stops.length), s.src.stops)}
    ${c.trip ? row('Journey time', dur(c.trip), 'estimated') + row('of which waiting for other trains', dur(c.held), 'estimated') + row('Trains needed', String(c.sets), 'estimated') : ''}
    ${m && !fr ? row('Riders a day last month', riders(m.ridersPerDay), 'estimated') + row('On time last month', pct(m.onTime), 'estimated') : ''}
    ${!fr && d && s.status === 'running' ? row('Riders a day once settled', riders(d.riders), 'estimated') + row('Busiest train', `${int(d.peakLoad)} of ${st.capacity}`, 'estimated') : ''}
    ${m ? row(fr ? 'Freight income last month' : 'Fares last month', rm(m.fares)) + row('Train costs last month', rm(m.cost)) : ''}</table>
    ${err ? `<p class="error" role="alert">${esc(err)}</p>` : ''}
    <h3>Change this service</h3><form class="grid" id="edit">
      <label>Trips each way a day ${tag(s.src.trips)}<input name="trips" type="number" min="0" max="${TIMETABLE.sampleTripsMax}" value="${s.tripsPerDay}" required></label>
      <label>Train<select name="stock">${stockOptions(s.stock, fr)}</select></label>
      <label>First train<input name="first" type="time" value="${hhmm(s.firstDep)}" required></label><label>Last train<input name="last" type="time" value="${hhmm(s.lastDep)}" required></label>
      ${fr ? '' : `<label>Fare to board, RM ${tag(s.src.fare)}<input name="base" type="number" step="0.1" min="0" max="${FARE_LIMITS.baseMax}" value="${s.fareBase}" required></label><label>Fare a km, RM<input name="perkm" type="number" step="0.005" min="0" max="${FARE_LIMITS.perKmMax}" value="${s.farePerKm}" required></label>`}
      <div class="wide row"><button class="main">Save changes</button><button type="button" data-a="toggle">${s.status === 'paused' ? 'Restart service' : 'Pause service'}</button>${s.custom ? '<button type="button" data-a="delete">Delete</button>' : ''}</div></form>
    <p>A new timetable costs ${rm(COSTS.changeServiceFee)}. Riders take a few months to respond.</p>
    <h3>Stops</h3><p>${names.map(esc).join(', ')}</p>`;
}
$('#inspect').addEventListener('submit', (e) => {
  e.preventDefault(); if (sel?.kind !== 'service') return;
  const d = new FormData(e.target as HTMLFormElement), s = game.service(sel.id)!;
  const patch: any = { tripsPerDay: Number(d.get('trips')), stock: d.get('stock'), firstDep: toMin(String(d.get('first'))), lastDep: toMin(String(d.get('last'))) };
  if (d.has('base')) { patch.fareBase = Number(d.get('base')); patch.farePerKm = Number(d.get('perkm')); }
  apply(game.editService(s.id, patch), 'Changes saved.');
});
function apply(r: { ok: boolean; why?: string }, msg: string) {
  if (r.ok) { save(); refreshTrains(); render(); toast(msg); } else { inspect(r.why); $('#inspect .error')?.scrollIntoView({ block: 'center' }); }
}
$('#inspect').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.a === 'close') { select(null, false); $('#panel').focus(); }
  if (b.dataset.svc) select({ kind: 'service', id: b.dataset.svc }, true);
  if (sel?.kind !== 'service') return;
  const s = game.service(sel.id)!;
  if (b.dataset.a === 'toggle') apply(game.editService(s.id, { status: s.status === 'paused' ? 'running' : 'paused' }), s.status === 'paused' ? 'Service paused.' : 'Service restarted.');
  if (b.dataset.a === 'delete') { const r = game.removeService(s.id); if (r.ok) { select(null, false); save(); refreshTrains(); render(); toast('Service deleted.'); } else toast(r.why); }
});

// ---- dialogs ----
function dialog(html: string): HTMLDialogElement { const d = $<HTMLDialogElement>('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); d.onclick = (e) => { if ((e.target as HTMLElement).dataset.a === 'x') d.close(); }; return d; }
function intro() {
  dialog(`<h2>January 2027</h2><p>You lead a new public rail agency. It takes over trains in Peninsular Malaysia and Sabah, and plans for Sarawak, where no trains run.</p>
    <p>Change how often trains run, what they cost and how well the track is kept. End the month to see who travelled and what it cost.</p>
    <p>One place to start is the <b>Kempas Baru - Pasir Gudang</b> train in southern Johor. It is paused after carrying about six people a day on two trips each way.</p>
    <p class="note">This is a game. The agency, its budget and its choices are fictional, and it has no link to any real operator or government body. Labels show which figures are <b>sourced</b>, <b>estimated</b> or <b>invented</b>.</p>
    <div class="row"><button class="main" data-a="x" autofocus>Start</button></div>`);
}
function menu() {
  const d = dialog(`<h2>Menu</h2><p>The game saves itself in this browser after every change.</p>
    <div class="row"><button data-m="export">Export to a file</button><button data-m="import">Import a file</button><button data-m="new">New game</button></div><p class="error" id="merr" role="alert"></p>
    <h3>Keyboard</h3><table><tr><td>1, 2, 3</td><td>Peninsula, Sabah, Sarawak</td></tr><tr><td>/ or F</td><td>Find a station or service</td></tr><tr><td>N</td><td>End the month</td></tr><tr><td>Space</td><td>Pause or play trains</td></tr><tr><td>P</td><td>Hide or show the side panel</td></tr><tr><td>Esc</td><td>Close details</td></tr></table>
    <h3>Data</h3><p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>, available under the Open Database Licence. Population from the Department of Statistics Malaysia and from Meta and CIESIN, CC BY 4.0. Elevation from Terrain Tiles. DATA.md lists every source and gap.</p>
    <div class="row"><button class="main" data-a="x" autofocus>Close</button></div><input type="file" id="file" accept=".json,application/json" hidden>`);
  d.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) => (b.onclick = () => {
    if (b.dataset.m === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([serialize(game.state)], { type: 'application/json' })); a.download = `malayan-rail-${monthName(game.state.month).replace(' ', '-').toLowerCase()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    if (b.dataset.m === 'import') $('#file').click();
    if (b.dataset.m === 'new') {
      if (b.dataset.sure) { game.state = newGame((Date.now() % 1e9) | 0, opening); save(); d.close(); setRegion('peninsula'); toast('New game started.'); }
      else { b.dataset.sure = '1'; b.textContent = 'Replace the current game?'; }
    }
  }));
  $<HTMLInputElement>('#file').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    try { game.state = deserialize(await f.text(), stations); save(); d.close(); setRegion(region); toast(`Loaded ${monthName(game.state.month)}.`); } catch (x) { $('#merr').textContent = (x as Error).message; }
  };
}
function find() {
  const all = [...game.state.services.map((s) => ({ kind: 'service' as const, id: s.id, n: s.name, r: s.region, t: 'service' })), ...game.net.stations.filter((s) => s.playable).map((s) => ({ kind: 'station' as const, id: s.id, n: s.name, r: s.region, t: s.status === 'open' ? 'station' : `${s.status} station` }))];
  const lines = new Map<string, { kind: 'edge'; id: string; n: string; r: RegionId; t: string; km: number }>();
  for (const e of game.net.edges) if (e.playable && e.line) { const k = e.line + e.status + e.region, o = lines.get(k); if (!o || o.km < e.km) lines.set(k, { kind: 'edge', id: e.id, n: e.line, r: e.region, t: `${e.status} line`, km: e.km }); }
  const items = [...all, ...lines.values()];
  const d = dialog(`<h2>Find</h2><label>Station, line or service<br><input id="q" type="search" autocomplete="off" autofocus style="width:min(480px,80vw)"></label><div id="res"></div><div class="row"><button data-a="x">Close</button></div>`);
  const show = () => { const q = $<HTMLInputElement>('#q').value.trim().toLowerCase(); const hit = q ? items.filter((x) => x.n.toLowerCase().includes(q)).sort((a, b) => +b.n.toLowerCase().startsWith(q) - +a.n.toLowerCase().startsWith(q) || a.n.length - b.n.length).slice(0, 9) : [];
    $('#res').innerHTML = q && !hit.length ? '<p>Nothing matches.</p>' : hit.map((x) => `<button class="svc" data-pick="${x.kind}|${x.id}"><b>${esc(x.n)}</b><small>${x.t}, ${NAMES[x.r]}</small></button>`).join(''); };
  $('#q').oninput = show; $('#q').onkeydown = (e) => { if (e.key === 'Enter') $('#res button')?.click(); };
  $('#res').onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; const [k, id] = b.dataset.pick!.split('|'); d.close(); select({ kind: k as any, id }, true); $('#inspect').focus(); };
}
function newService() {
  const list = game.net.stations.filter((s) => s.region === region && s.playable && s.status === 'open').sort((a, b) => a.name.localeCompare(b.name));
  const opt = list.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  const d = dialog(`<h2>Start a new service</h2><p>Trains run on open track between two stations. Setting one up costs ${rm(COSTS.newServiceFee)}.</p><form class="grid" id="ns">
    <label>From<select name="from">${opt}</select></label><label>To<select name="to">${opt}</select></label>
    <label>Calls at<select name="calls"><option value="all">Every station on the way</option><option value="ends">The two ends only</option></select></label><label>Train<select name="stock">${stockOptions(region === 'sabah' ? 'ruralRailcar' : 'shuttleDmu', false)}</select></label>
    <label>Trips each way a day<input name="trips" type="number" min="1" max="${TIMETABLE.sampleTripsMax}" value="8" required></label><label>Fare a km, RM<input name="perkm" type="number" step="0.005" min="0" max="${FARE_LIMITS.perKmMax}" value="0.11" required></label>
    <p class="wide error" role="alert" id="nserr"></p><div class="wide row"><button class="main">Start service</button><button type="button" data-a="x">Cancel</button></div></form>`);
  $('#ns').onsubmit = (e) => {
    e.preventDefault(); const f = new FormData(e.target as HTMLFormElement), a = String(f.get('from')), b = String(f.get('to')), g = game.graph;
    if (a === b) { $('#nserr').textContent = 'Choose two different stations.'; return; }
    const stops = f.get('calls') === 'ends' ? [a, b] : stationsBetween(g, a, b);
    if (!stops) { $('#nserr').textContent = 'No open track joins these stations.'; return; }
    const r = game.addService({ region, name: `${g.stations.get(a)!.name} - ${g.stations.get(b)!.name}`, stock: f.get('stock') as StockId, stops, tripsPerDay: Number(f.get('trips')), fareBase: 1, farePerKm: Number(f.get('perkm')) });
    if (!r.ok) { $('#nserr').textContent = r.why; return; }
    d.close(); save(); refreshTrains(); select({ kind: 'service', id: r.id! }, true); render(); toast('Service started.');
  };
}
function legend() {
  const l = (c: string, dash: string, w = 4) => `<svg width="44" height="10" aria-hidden="true"><line x1="1" x2="43" y1="5" y2="5" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/></svg>`;
  $('#legend').insertAdjacentHTML('beforeend', `<ul><li>${l(C.open, '', 6)}Open, double track</li><li>${l(C.open, '', 3)}Open, single track</li><li>${l(C.freight, '', 3)}Freight only</li><li>${l(C.disused, '9 5')}Disused</li><li>${l(C.abandoned, '2 5')}Abandoned</li><li>${l(C.construction, '16 5')}Under construction</li><li>${l(C.proposed, '4 4')}Proposed</li><li>${l(C.metro, '', 2)}Metro and other railways</li></ul><p>Passenger trains have a dark window band. Freight trains carry coloured boxes. Trains are drawn larger than life.</p>`);
}
function endMonth() {
  const m = game.state.month; game.endMonth(); save(); tab = 'report'; refreshTrains(); render(); $('#panel').scrollTop = 0;
  toast(`${monthName(m)} closed. ${NAMES[region]} carried ${int(lastReport()!.ridersPerDay)} riders a day.`);
}
function keys() {
  addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.ctrlKey || e.metaKey || e.altKey || $<HTMLDialogElement>('#dlg').open || t.matches('input,select,textarea')) return;
    if (['1', '2', '3'].includes(e.key)) setRegion(REGIONS[+e.key - 1]);
    else if (e.key === 'n') endMonth();
    else if (e.key === '/' || e.key === 'f') { e.preventDefault(); find(); }
    else if (e.key === 'p') $('#panel').classList.toggle('closed');
    else if (e.key === ' ' && !t.closest('button,summary')) { e.preventDefault(); togglePlay(); }
    else if (e.key === 'Escape' && sel) { select(null, false); $('#panel').focus(); }
  });
}
boot();
