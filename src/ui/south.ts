/** Panels added with Milestone 4a: new lines, city routes, drivers and managers, land around stations, support, power, and Acts 2 and 3. */
import { tonnesIn } from '../sim/freight';
import { levelOf } from '../sim/progress';
import { ACT2, ACT3, CITY, COACH, DELEGATE, DEV, DEVELOP, DEVELOPERS, DRIVERS, HUB, LINE_COST, LINES, OPERATORS, POWER, QUAD, SUPPORT, URBAN } from '../config/m4';
import { ACT4, ACT6 } from '../config/m4b';
import { DEMAND, STOCK } from '../config/balance';
import { BORDER, BUS_ONLY, CABLE, CORRIDORS, LOOPS, OVERLAP, RAIL_CLIMB, START_HERE } from '../config/m9';
import { WINTER } from '../config/m11';
import { cableStops, slideDays, stopChance } from '../sim/cable';
import { ACT2_STEPS, ACT3_STEPS, ACT4_STEPS, ACT6_STEPS } from '../data/acts';
import { tonnesPart } from './borneo';
import { dateName, say, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { ACT5, ACT7, SUITS } from '../config/m7';
import { METRO } from '../config/m4';
import { actNow, actRiders, lateSteps, waitLevel } from '../sim/acts';
import { layerMean } from '../sim/final';
import { networkPart } from './network';
import { cityCost, cityLoad, cityShare, council, driversNeeded, localRiders, modeOf, reached, running, suggested } from '../sim/city';
import { DEV_PLANS, homesYear, landValue, outYear } from '../sim/develop';
import type { Game } from '../sim/game';
import { builtAs, coachCost, govShare, gaugeFor, lineCost, lineData, lineName, lineOpen, loopsReady, noRail, notOpen, railRoutes, ruledOut, sharedKm, regionOfLine, reserveCost, studyDays, waitsFor } from '../sim/lines';
import { feederOf, loads } from '../sim/power';
import { estimateOf, joinsWire, live, metroOpen } from '../sim/projects';
import { fuelPrice, spotOf } from '../sim/roads';
import type { Streets, Traced } from '../sim/streets';
import { resultOf, supportFor } from '../sim/support';
import type { BusRoute, CaseOption, LineId, RouteId, ServiceSpec, UrbanMode } from '../sim/types';
import { esc, fixed, int, pct, riders, rm, tag } from './dom';
import { bar, btn, costRange } from './panels';
import type { View } from './views';

const K = (k: string) => k as TextKey, name = (g: Game, id: string) => g.graph.stations.get(id)?.name ?? id;
const row = (k: string, v: string, l?: Parameters<typeof tag>[0]) => `<tr><td>${k}</td><td class="n">${v}${tag(l)}</td></tr>`;
const lock = (id: string) => `<p><small>${t('skill.needs', { name: t(K('sk.' + id)), level: SKILL_LEVEL[id] })}</small></p>`;
const SKILL_LEVEL: Record<string, number> = { clockface: 55, transit: 60, depotManager: 62, districts: 70, trams: 80, networkTargets: 90 };
const spread = (n: number) => { const lo = n * 0.7, hi = n * 1.35, k = (x: number) => (x >= 300 ? Math.round(x / 50) * 50 : x >= 40 ? Math.round(x / 10) * 10 : Math.round(x)); return { lo: int(k(lo)), hi: int(k(hi)) }; };

/** What the player is planning on the Lines tab, and on the streets around a station. */
export interface LinePlan { route: RouteId; tracks: 1 | 2 }
export interface CityPlan { station: string; streets: Streets; places: { at: [number, number]; people: number; km: number }[]; stops: [number, number][]; ring: boolean; mode: UrbanMode; trips: number; traced: Traced | null }

// ---- new lines ----
const stateOf = (g: Game, id: LineId) => {
  const x = g.state.lines[id], p = live(g).find((q) => q.at === id && (q.kind === 'line' || q.kind === 'coach')), built = builtAs(g, id), wait = waitsFor(g, id); if (wait) return t('nl.waits', { name: lineName(g, wait) });
  return p ? t('nl.building', { stage: t(K('stage.' + p.stage)) }) : built.length ? t(built.some((c) => c.how === 'cable') ? 'nl.openCable' : built.some((c) => c.how === 'rail') ? 'nl.openRail' : 'nl.openCoach') : x?.due !== undefined ? t('nl.studying', { n: Math.max(1, x.due - g.state.day) }) : x?.study ? t('nl.studied') : lineOpen(g, id) ? t('nl.fresh') : whyNot(g, id);
};
function caseTable(list: CaseOption[]) {
  const m = (n: number) => `${n < 0 ? '−' : '+'}RM${fixed(Math.abs(n) / 1e6, Math.abs(n) < 1e7 ? 1 : 0)}${t('u.m')}`;
  return `<table class="case"><thead><tr><th class="n">${t('nl.cost')}</th><th class="n">${t('nl.time')}</th><th class="n">${t('nl.riders')}</th><th class="n">${t('nl.year')}</th></tr></thead>
    ${list.map((o) => { const s = spread(o.riders); return `<tbody><tr><th colspan="4" scope="rowgroup">${t(K('case.' + o.id))}${o.cost ? ` <small>${t('nl.yours', { n: rm(o.agency) })}</small>` : ''}</th></tr><tr><td class="n">${o.cost ? rm(o.cost) : '–'}</td><td class="n">${o.minutes ? t('u.min', { m: o.minutes }) : '–'}</td><td class="n">${o.riders ? `${s.lo}–${s.hi}` : '0'}</td><td class="n ${o.perYear < 0 ? 'neg' : ''}">${o.perYear ? m(o.perYear) : '–'}</td></tr>${o.goods ? `<tr><td colspan="4"><small>${t('nl.goods')}: ${t('nl.tonnes', { n: int(o.goods) })}</small></td></tr>` : ''}</tbody>`; }).join('')}</table>
    <p class="why"><small>${t('nl.caseNote', { rail: LINES.study.trips.rail, coach: LINES.study.trips.coach, lanes: LINES.study.trips.lanes })}</small> ${tag('estimated')}</p>`;
}
function lineCard(v: View, id: LineId) {
  const g = v.game, l = lineData(g, id), x = g.state.lines[id], open = lineOpen(g, id) && !waitsFor(g, id), cable = !!l.climb, border = BORDER[id], far = !!l.region, built = builtAs(g, id), rail = built.some((c) => c.how === 'rail' || c.how === 'cable'), busy = live(g).some((p) => p.at === id), routes = railRoutes(g, id), plan = { ...v.linePlan, gauge: gaugeFor(g, id) }, route = routes.includes(plan.route) ? plan.route : routes[routes.length - 1], r = route && l.routes[route], ends = l.stops[l.stops.length - 1];
  const run = built.length && !g.state.services.some((s) => s.stops.includes(ends.id)), form = r && !rail && !busy, cost = r ? lineCost(g, id, route, plan) : 0, found = x?.study?.find((o) => o.id === route), share = govShare(g, found?.riders ?? 0, l.stops[0].state, id, found?.goods);
  return `<details class="card" data-line="${id}" ${v.openLine === id ? 'open' : ''}><summary><b>${esc(lineName(g, id))}</b> <small class="act">${LINES.act[id] === 8 ? t('nl.extra') : t('nl.act', { n: LINES.act[id] })}${START_HERE.includes(id) && !built.length ? ` · ${t('nl.startHere')}` : ''}</small><br><small>${stateOf(g, id)}</small></summary><p>${t(K('nl.why.' + id))}</p>
    <table data-short="2">${l.stops.map((s) => row(esc(s.name), int(s.pop[2]))).join('')}</table><p class="why"><small>${t('nl.pop')} ${t('nl.invented')}</small> ${tag('invented')}</p><div class="row">${btn(`plan|${id}`, t('nl.show'), { pressed: v.planOnMap === id })}</div>
    ${x?.study ? caseTable(x.study) : ''}${x?.due !== undefined || !open || rail || busy ? '' : btn(`study|${id}`, t(x?.study ? 'nl.again' : 'nl.study', { n: rm(LINES.study.cost), d: studyDays(g) }), { main: !x?.study })}
    ${run ? btn(`lineRun|${id}|${built[built.length - 1].how}`, t('nl.run'), { main: true }) : ''}
    ${open && !built.length && !busy ? `<h4>${t('case.coach')}</h4><p class="why">${t('nl.coachWhy')}</p>${btn(`coach|${id}|0`, t('nl.coachGo', { n: rm(coachCost(g, id, false)), d: COACH.days }))} ${g.has('transit') ? btn(`coach|${id}|1`, t('nl.lanesGo', { n: rm(coachCost(g, id, true) * (1 - COACH.lanes.share)), all: rm(coachCost(g, id, true)) })) : lock('transit')}` : ''}
    ${decided(g, id)}
    ${cable ? cablePart(v, id, !!form && open) : ''}${border && !built.length ? `<p>${t('bd.two', { name: border.state })}</p>` : ''}${built.length ? borderPart(g, id) : ''}
    ${form && !cable ? `<h4>${t('nl.rail')}</h4><label class="inline">${t('nl.route')} <select data-s="lineRoute" data-k="lineRoute">${routes.map((q) => `<option value="${q}" ${q === route ? 'selected' : ''}>${t(K('route.' + q))}</option>`).join('')}</select></label>
      <table data-short="3">${row(t('line.length'), t('u.km', { n: fixed(r.km, 1) }))}${row(t('nl.grade'), t('nl.permille', { n: fixed(r.grade, 1) }))}${row(t('nl.radius'), `${int(r.radius)} m`)}${row(t('nl.speed'), t('u.kmh', { n: r.kmh }))}${row(t('nl.dig'), `${fixed(r.dig, 1)} m`)}${row(t('nl.town'), t('u.km', { n: fixed(r.town, 1) }))}${row(t('nl.homes'), int(r.homes))}${row(t('nl.rivers'), int(r.rivers))}${row(t('nl.roads'), int(r.roads))}${r.wet !== undefined ? row(t('nl.wet'), t('u.km', { n: fixed(r.wet, 1) })) : ''}${([['nl.tunnel', r.tunnel], ['nl.bridge', r.bridge], ['nl.park', r.park]] as const).map(([k, n]) => (n ? row(t(k), t('u.km', { n: fixed(n, 1) })) : '')).join('')}</table>${r.park ? `<p class="why"><small>${t('nl.parkWhy')}</small></p>` : ''}<p><small>${t(K('route.d.' + route))}</small> ${tag('estimated')}</p>
      ${open ? `<p>${t(plan.gauge === 1435 ? 'nl.ruleWide' : 'nl.rule', { n: rm(LINE_COST.wirePerKm) })}</p><label class="check"><input type="checkbox" data-s="lineDouble" data-k="lineDouble" ${plan.tracks === 2 ? 'checked' : ''}> ${t('nl.double')}</label>
      <p>${t('nl.price', { lo: costRange(g, cost).lo, hi: costRange(g, cost).hi, own: rm(cost * (1 - share)), share: pct(share) })} ${far ? t('nl.afterDeal') : ''} ${tag('estimated')}</p>${noRail(g, id) ? `<p>${t('why.busFirst')}</p>` : x?.study ? btn(`line|${id}|${route}|${plan.tracks}`, t('nl.propose'), { main: true }) : `<p><small>${t('why.studyFirst')}</small></p>`}` : ''}
      ${x?.reserved ? `<p>✓ ${t('nl.reserved', { route: t(K('route.' + x.reserved.route)), date: dateName(x.reserved.day + LINES.reserve.years * 365) })}</p>` : `<p class="why">${t('nl.reserveWhy', { n: LINES.reserve.years })}</p>${btn(`reserve|${id}|${route}`, t('nl.reserve', { n: rm(reserveCost(g, id, route)) }))}`}` : ''}</details>`;
}
/** What earlier studies settled about a line, and the loops that some lines need. */
function decided(g: Game, id: LineId) {
  const out: string[] = [], b = BUS_ONLY[id], o = OVERLAP[id], done = builtAs(g, id), rail = done.some((c) => c.how === 'rail'), loops = (key: string, n: number) => { const d = g.state.loops[key]; return d === undefined ? btn(`loops|${key}`, t('nl.loopsGo', { n: rm(n), d: LOOPS.days })) : `<p>${loopsReady(g, key) ? `✓ ${t('nl.loopsOn')}` : t('nl.loopsSoon', { date: dateName(d) })}</p>`; };
  if (b && !rail) out.push(`<h4>${t('nl.ruledOut')}</h4><p>${t('nl.ruledOutP', { km: fixed(b.km, 0), top: int(b.top), hard: pct(b.hard), n: rm(ruledOut(id)) })} ${tag('estimated')}</p>`);
  if (o && !done.length && builtAs(g, o).length) out.push(`<p>! ${t('nl.overlap', { name: lineName(g, o) })}</p>`);
  const r = railRoutes(g, id)[0], km = r && r !== 'cable' && !rail ? sharedKm(g, id, r) : 0; if (km > 0) out.push(`<p>${t('nl.shared', { n: fixed(km, 1) })}</p>`);
  if (rail && CORRIDORS[2].includes(id)) out.push(`<h4>${t('nl.loops')}</h4><p class="why">${t('nl.loopsWhy')}</p>${loops(id, LOOPS.cost)}`);
  if (id === 'pelepas') out.push(`<h4>${t('nl.port')}</h4><p class="why">${t('nl.portWhy')}</p>${loops('port', LOOPS.port.cost)}`);
  if (rail && WINTER.lines.includes(id)) { const on = !!g.state.winter[id]; out.push(`<h4>${t('nl.winter')}</h4><p class="why">${t('nl.winterWhy')}</p>${btn(`winter|${id}|${on ? 0 : 1}`, t(on ? 'nl.winterOff' : 'nl.winterOn'), { pressed: on })}`); }
  return out.join('');
}
/** A cableway: why no railway, what it is like, and what can be added to it. */
function cablePart(v: View, id: LineId, form: boolean) {
  const g = v.game, l = lineData(g, id), c = l.climb!, r = l.routes.cable!, x = g.state.lines[id], cost = lineCost(g, id, 'cable'), have = g.state.cableways[id]?.gear, on = builtAs(g, id).some((q) => q.how === 'cable'), found = x?.study?.find((o) => o.id === 'cable'), share = govShare(g, found?.riders ?? 0, l.stops[0].state, id);
  const still = Math.round([...Array(365).keys()].reduce((a, d) => a + (d >= CABLE.service.from && d < CABLE.service.from + CABLE.service.days ? 1 : stopChance(g, id, g.state.day + d)), 0));
  return `<h4>${t('cb.title')}</h4><p>${t('cb.rail', { up: int(c.high - c.low), km: fixed(c.km, 1), slope: RAIL_CLIMB, need: fixed(c.railKm, 0) })} ${t('cb.road', { n: slideDays(g, id) })}</p><table>${row(t('cb.climb'), `${int(c.low)} → ${int(c.high)} m`, 'estimated')}${row(t('cb.length'), t('u.km', { n: fixed(r.km, 1) }), 'estimated')}${row(t('nl.homes'), int(r.homes), 'estimated')}${row(t('cb.load'), int((STOCK.cabin.capacity * CABLE.trips) / (DEMAND.operatingMinutes / 60)))}${row(t('cb.still'), String(still))}${row(t('cb.keep'), t('cost.month', { n: rm(r.km * CABLE.keepPerKm) }))}</table>
    <p class="why"><small>${t('route.d.cable')} ${t('cb.free')}</small></p><p>${tag('invented')}</p>${on && cableStops(g, id) ? `<p class="neg">! ${t('cb.today')}</p>` : ''}
    ${on ? (have ? `<p>✓ ${t('cb.gearOn')}</p>` : btn(`cableGear|${id}`, t('cb.gear', { n: rm(CABLE.gear.cost) }))) : ''}${form ? `<p>${t('nl.price', { lo: costRange(g, cost).lo, hi: costRange(g, cost).hi, own: rm(cost * (1 - share)), share: pct(share) })} ${t('nl.afterDeal')} ${tag('invented')}</p>${x?.study ? btn(`line|${id}|cable|1`, t('cb.propose'), { main: true }) : `<p><small>${t('why.studyFirst')}</small></p>`}` : ''}`;
}
function borderPart(g: Game, id: LineId) {
  const b = BORDER[id]; if (!b) return ''; const early = g.state.borderEarly;
  return `<h4>${t('bd.title')}</h4><p>${t('bd.now', { n: early ? b.early : b.min })} ${tag('invented')}</p>${btn(`border|${early ? 0 : 1}`, early ? t('bd.back') : t('bd.early', { n: b.early, cost: t('cost.month', { n: rm(b.perMonth) }) }))}`;
}
export function linesTab(v: View) {
  const g = v.game, a = actNow(g), groups = Object.entries(CORRIDORS).map(([n, l]) => ({ n, l: l.filter((x) => regionOfLine(g, x) === v.region) })).filter((x) => x.l.length);
  return `<h2>${t('nl.title')}</h2><p class="why">${t('nl.intro')} ${t('nl.extraWhy')}</p>${networkPart(g, v.region)}${groups.map(({ n, l }) => { const open = l.filter((x) => builtAs(g, x).length).length; return `<h3 ${l.some((x) => LINES.act[x] === a && !builtAs(g, x).length || v.openLine === x) ? 'data-open' : ''}>${t(K('co.' + n))} <small>${t('nl.open', { n: open, all: l.length })}</small></h3>${l.map((x) => lineCard(v, x)).join('')}`; }).join('')}`;
}

// ---- acts 2 and 3 ----
const whyNot = (g: Game, id: LineId) => { const r = notOpen(g, id); return r.ok ? '' : say(r.why); };
const ACTS = { 2: [ACT2, ACT2_STEPS], 3: [ACT3, ACT3_STEPS], 4: [ACT4, ACT4_STEPS], 6: [ACT6, ACT6_STEPS] } as const;
/** What the act counts each month: goods in Sarawak, riders everywhere else. */
const countOf = (g: Game, a: 2 | 3 | 4 | 6) => (a === 6 ? tonnesIn(g, 'sarawak') : actRiders(g, a));
export const goalOf = (g: Game) => { const a = actNow(g); if (a === 5) return { act: a, now: lateSteps(g, 5), goal: ACT5.need }; if (a > 6) return { act: a, now: Math.round(layerMean(g)), goal: ACT7.layers }; const k = a === 1 ? 2 : (a as 2 | 3 | 4 | 6); return { act: a, now: countOf(g, k), goal: ACTS[k][0].target }; };
export function actPart(g: Game, a: 2 | 3 | 4 | 6) {
  const [k, list] = ACTS[a], st = g.state.acts, n = countOf(g, a), won = st[`won${a}`] !== null, done = list.filter((s) => !s.id.startsWith('target') && st.done.includes(s.id)).length, wait = actNow(g) === a ? waitLevel(g) : null;
  return `<h2>${t(K('act.name' + a))}</h2><p class="${won ? '' : 'why'}">${t(won ? K('act.end' + a) : K('act.intro' + a))}</p>${wait ? `<p class="note">${t('act.wait', { name: t(a === 4 ? 'region.sabah' : 'region.sarawak'), level: wait, now: levelOf(g.state.player.xp).level })}</p>` : ''}<details class="fold" data-k="f-steps${a}"><summary>${t('nx.steps', { n: done, all: list.length })}</summary><ul class="steps">${list.map((s) => { const ok = st.done.includes(s.id); return `<li class="${ok ? 'done' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${t(K('act.' + s.id), { n: int(k.target) })}${ok ? ` <span class="sr">(${t('qs.past')})</span>` : ''}</li>`; }).join('')}</ul><p>${t('act.need', { n: done, need: k.need })}</p></details>
    <p>${a === 6 ? '' : t('act.nowAct', { n: int(n), goal: int(k.target) })}</p>${a === 6 ? tonnesPart(g) : bar(n, k.target, t('act.nowAct', { n: int(n), goal: int(k.target) }))}<p class="why"><small>${won ? '' : t('act.streak', { n: st.streak }) + ' '}${t(K('act.count' + a))}</small></p>`;
}

// ---- city routes ----
export const modeName = (b: Pick<BusRoute, 'mode'>) => t(K('mode.' + (b.mode ?? 'bus')));
/** Demand in the busiest hour against what the route can carry, in words, numbers and a bar. */
function loadText(g: Game, b: BusRoute, feeder: number) {
  const x = cityLoad(g, b, feeder), use = (x.lo + x.hi) / 2 / Math.max(1, x.cap), word = x.hi < SUITS[b.mode ?? 'bus'][0] ? 'city.tooBig' : x.lo > x.cap ? 'city.over' : x.hi > x.cap ? 'city.tight' : use < 0.12 ? 'city.empty' : 'city.fits';
  return `<p>${t('city.load', { lo: int(x.lo), hi: int(x.hi), cap: int(x.cap) })} <b class="${word === 'city.over' || word === 'city.tooBig' ? 'neg' : ''}">${t(word)}</b> ${tag('estimated')}</p>${bar((x.lo + x.hi) / 2, x.cap, t('city.load', { lo: int(x.lo), hi: int(x.hi), cap: int(x.cap) }))}<p><small>${t('city.suits', { mode: modeName(b), lo: int(SUITS[b.mode ?? 'bus'][0]), hi: int(SUITS[b.mode ?? 'bus'][1]) })}</small></p>`;
}
/** Extra rows and controls for one route in the Buses tab. */
export function busMore(v: View, b: BusRoute) {
  const g = v.game, f = g.forecast(b.region), feeder = 2 * (g.state.regions[b.region].boardings[b.station] ?? 0) * (f.access[b.station]?.byRoute[b.id] ?? 0);
  return `<table>${row(t('city.mode'), modeName(b) + (b.loop ? `, ${t('city.ring')}` : ''))}${row(t('city.speed'), t('u.kmh', { n: fixed(modeOf(b).kmh * (1 - 0.45 * spotOf(g, b.station).jam * modeOf(b).jam) * (1 - 0.15 * (b.narrow ?? 0)), 0) }), 'estimated')}${row(t('city.local'), int(localRiders(g, b)), 'estimated')}${row(t('city.runs'), pct(running(g, b)))}</table>${loadText(g, b, feeder)}
    <label class="inline">${t('city.operator')} <select data-s="operator" data-k="op-${b.id}" data-id="${b.id}">${Object.entries(OPERATORS).map(([k, o]) => `<option value="${k}" ${k === (b.operator ?? 'own') ? 'selected' : ''}>${k === 'own' ? t('city.own') : `${o.name}: ${t('city.firm', { cost: pct(o.cost), run: pct(o.reliable) })}`}</option>`).join('')}</select></label>
    ${g.state.buses2.care ? `<label class="check"><input type="checkbox" data-s="hands" data-id="${b.id}" data-k="h-${b.id}" ${b.hands ? 'checked' : ''}> ${t('city.hands')}</label>` : ''}`;
}
/** Drivers, and who looks after the routes. */
export function crewPart(v: View) {
  const g = v.game, b = g.state.buses2; if (v.region !== 'peninsula') return ''; const need = driversNeeded(g), learning = b.training.reduce((a, x) => a + x.n, 0), short = Math.max(0, Math.ceil(need - b.drivers));
  return `<h3>${t('city.drivers')}</h3><p class="${b.drivers < need * 0.97 ? 'neg' : ''}">${t('city.driversNow', { n: Math.round(b.drivers), need })}${learning ? ' ' + t('city.learning', { n: learning }) : ''}</p>${btn(`drivers|${Math.max(10, short)}`, t('city.hire', { n: Math.max(10, short), cost: rm(Math.max(10, short) * DRIVERS.cost), d: DRIVERS.train }))}
    <h3>${t('city.who')}</h3><div class="row col" role="group" aria-label="${t('city.who')}">${([0, 1, 2] as const).map((i) => { const s = ['', 'depotManager', 'networkTargets'][i], ok = !s || g.has(s); return btn(`care|${i}`, `<b>${t(K('care.' + i))}</b><small>${t(K('care.d' + i))}${DELEGATE.perMonth[i] ? ' ' + t('cost.month', { n: rm(DELEGATE.perMonth[i]) }) : ''}${ok ? '' : ' ' + t('skill.needs', { name: t(K('sk.' + s)), level: SKILL_LEVEL[s] })}</small>`, { cls: 'choice', pressed: b.care === i, off: !ok }); }).join('')}</div>
    ${b.care === 2 ? `<label class="inline">${t('care.budget')} <input type="number" min="0" max="20" step="0.1" data-s="careBudget" data-k="careBudget" value="${b.budget / 1e6}"></label>` : ''}`;
}
/** Draws a route along real streets: by list, by keyboard or by clicking the map. */
export function cityEditor(v: View) {
  const g = v.game, c = v.city!, s = g.graph.stations.get(c.station)!, tr = c.traced, u = URBAN[c.mode], free = c.places.map((p, i) => ({ p, i })).filter(({ p }) => !c.stops.some((q) => Math.hypot(q[0] - p.at[0], q[1] - p.at[1]) < 0.002)), can = (m: UrbanMode) => m === 'bus' || m === 'metro' ? m === 'bus' || metroOpen(g) : g.has(m === 'tram' ? 'trams' : 'transit');
  const draft = tr ? cityRoute(g, c, '') : null, built = tr ? cityCost(c.mode, tr.km) : 0, tooLong = tr && tr.km > CITY.kmMax;
  return `<article class="card" id="cityplan"><h3>${t('city.title', { name: esc(s.name) })}</h3><p class="why">${t('city.how')}</p>
    <div class="row" role="group" aria-label="${t('city.mode')}">${(['bus', 'brt', 'tram', 'metro'] as UrbanMode[]).map((m) => btn(`city|mode|${m}`, t(K('mode.' + m)), { pressed: c.mode === m, off: !can(m) })).join('')}</div>${g.has('transit') && g.has('trams') ? '' : `<p><small>${t('city.locked')}</small></p>`}${metroOpen(g) ? '' : `<p><small>${t('city.metroFrom', { n: METRO.level })}</small></p>`}<p><small>${t(K('mode.d.' + c.mode))} ${t('city.guide', { n: int(s.pop8), mode: t(K('mode.' + suggested(s.pop8))) })}</small></p>
    <ol class="stoplist">${c.stops.map((p, i) => `<li>${esc(g.placeNear(p) ?? t('city.stop'))} ${btn(`city|up|${i}`, t('city.up'), { off: i === 0 })}${btn(`city|drop|${i}`, t('city.drop'))}</li>`).join('')}</ol>
    ${c.stops.length < CITY.stopsMax ? `<label class="inline">${t('city.add')} <select data-s="cityStop" data-k="cityStop"><option value="">${t('city.pick')}</option>${free.map(({ p, i }) => `<option value="${i}">${esc(g.placeNear(p.at) ?? t('city.stop'))}: ${fixed(p.km, 1)} km, ${t('city.people', { n: int(p.people) })}</option>`).join('')}</select></label>` : ''}
    <label class="check"><input type="checkbox" data-s="cityRing" data-k="cityRing" ${c.ring ? 'checked' : ''}> ${t('city.ringWhy')}</label><label class="inline">${t('b.trips')} <input type="number" min="1" max="${u.tripsMax}" value="${c.trips}" data-s="cityTrips" data-k="cityTrips"></label>
    ${tr && draft ? `<table>${row(t('d.distance'), t('u.km', { n: fixed(tr.km, 1) }), 'estimated')}${row(t('city.narrow'), pct(tr.narrow))}${row(t('city.reach'), int(reached(g, draft)), 'estimated')}${row(t('city.local'), int(localRiders(g, draft)), 'estimated')}${row(t('b.cost'), t('cost.month', { n: rm(g.busCost(draft)) }))}${built ? row(t('city.build'), rm(built)) + row(t('city.yours'), rm(built * (1 - (c.mode === 'metro' ? METRO.share : cityShare(g, c.station))))) : ''}</table>${loadText(g, draft, 0)}
      ${tooLong ? `<p class="neg">${t('city.long', { n: CITY.kmMax })}</p>` : ''}<div class="row">${btn('city|go', c.mode === 'bus' ? t('b.start', { n: c.trips, cost: t('cost.month', { n: rm(g.busCost(draft)) }) }) : t('city.propose'), { main: true, off: !!tooLong })}` : `<p>${t(c.stops.length ? 'city.noWay' : 'city.none')}</p><div class="row">`}${btn('city|clear', t('city.clear'))}${btn('city|close', t('d.close'))}</div></article>`;
}
export const cityRoute = (g: Game, c: CityPlan, id: string): BusRoute => { const tr = c.traced!, far = tr.stops.reduce((a, p) => { const s = g.graph.stations.get(c.station)!, d = Math.hypot(p[0] - s.lon, p[1] - s.lat); return d > a.d ? { d, p } : a; }, { d: -1, p: tr.stops[0] }).p; return { id, region: 'peninsula', station: c.station, to: g.placeNear(far) ?? name(g, c.station), stops: tr.stops, km: tr.km, people: 0, trips: c.trips, fare: CITY.fare, hold: 3, status: 'running', timedTo: null, follow: false, council: false, since: g.state.day, mode: c.mode, ...(c.ring ? { loop: true } : {}), path: tr.path, narrow: tr.narrow, operator: 'own' }; };

// ---- in the details of a station, service or section ----
export function placePart(v: View, id: string) {
  const g = v.game, s = g.graph.stations.get(id)!, d = g.state.dev[id], spot = spotOf(g, id), hub = !!g.state.hubs[id], canHub = g.state.act.won !== null || g.has('clockface'), n = g.state.services.filter((x) => x.status === 'running' && x.fare && x.stops.includes(id)).length;
  if (s.region !== 'peninsula' || s.status !== 'open' || !s.playable) return ''; const word = (x: number) => t(x > 0.66 ? 'st.heavy' : x > 0.33 ? 'st.some' : 'st.light');
  return `<h3>${t('hub.title')}</h3><p>${t(hub ? 'hub.on' : 'hub.why', { n: HUB.wait })}</p>${hub ? btn(`hub|${id}|0`, t('hub.stop')) : n < 2 ? `<p><small>${t('why.hubServices')}</small></p>` : canHub ? btn(`hub|${id}|1`, t('hub.go', { n: rm(HUB.setup), m: rm(HUB.perMonth) })) : lock('clockface')}
    <h3>${t('dev.title')}</h3><table>${row(t('dev.jams'), word(spot.jam), 'estimated')}${row(t('dev.park'), rm(spot.park).replace(/^RM\d+$/, `RM${fixed(spot.park, 2)}`), 'estimated')}${row(t('dev.land'), pct(landValue(g, id) / 100), 'estimated')}${row(t('dev.council'), t('dev.of100', { n: Math.round(council(g, s.district)) }))}
    ${d ? row(t('dev.homes'), t('dev.homesN', { n: int(d.homes), e: int(d.empty) })) + row(t('dev.out'), int(d.out)) + row(t('dev.traders'), pct(d.traders)) + row(t('dev.runoff'), `${d.runoff >= 0 ? '+' : '−'}${pct(Math.abs(d.runoff))}`) + row(t('dev.cars'), `${d.cars >= 0 ? '+' : '−'}${pct(Math.abs(d.cars))}`) + row(t('dev.earned'), rm(d.earned)) : ''}</table><p class="why"><small>${t('dev.landNote')}</small></p>
    ${g.has('districts') ? `<details class="card" ${d ? '' : 'open'}><summary>${t(d ? 'dev.change' : 'dev.choose')}</summary>${d ? `<p>${t('dev.now', { plan: t(K('dev.plan.' + d.plan)), firm: DEVELOPERS.find((x) => x.id === d.developer)?.name ?? '' })}</p>` : ''}${DEV_PLANS.map((p) => btn(`develop|${id}|${p}`, `<b>${t(K('dev.plan.' + p))}</b><small>${t(K('dev.d.' + p))} ${t('dev.guess', { homes: spread(homesYear(g, id, p)).lo, more: spread(homesYear(g, id, p)).hi, out: int(outYear(g, id, p)), cost: rm(DEVELOP[p].cost) })}</small>`, { cls: 'choice', pressed: d?.plan === p, off: d?.plan === p })).join('')}<p><small>${t('dev.rule', { n: DEV.relation, max: DEV.maxSites })}</small> ${tag('invented')}</p></details>` : lock('districts')}`;
}
export function supportPart(g: Game, s: ServiceSpec) {
  if (!s.fare || s.status !== 'running' && !g.state.support.some((d) => d.service === s.id)) return ''; const deal = g.state.support.find((d) => d.service === s.id), r = resultOf(g, s.id); if (!deal && (r.months < 1 || r.net >= 0)) return ''; const x = supportFor(g, s.id);
  return `<h3>${t('sup.title')}</h3><p>${t('sup.loss', { n: rm(-r.net), each: r.riders > 0 ? rm(-r.net / (r.riders * 30.4)).replace(/^RM\d+$/, `RM${fixed(-r.net / (r.riders * 30.4), 2)}`) : '–' })}</p>${deal ? `<p>✓ ${t('sup.on', { n: rm(deal.perMonth), trips: Math.ceil(deal.trips * SUPPORT.minTrips), time: pct(SUPPORT.onTime), date: dateName(deal.until), miss: deal.misses })}</p>` : x && x.perMonth >= 1000 ? `<p>${t('sup.offer', { trips: Math.ceil(s.tripsPerDay * SUPPORT.minTrips), time: pct(SUPPORT.onTime), n: SUPPORT.months })}</p>${btn(`support|${s.id}`, t('sup.ask', { n: rm(x.perMonth) }), { main: true })} ${tag('invented')}` : `<p>${t('why.supportEmpty')}</p>`}`;
}
export function powerPart(g: Game, edge: string) {
  const e = g.graph.edges.get(edge)!, going = live(g).find((p) => (p.kind === 'wire' || p.kind === 'double') && p.at === edge); if (e.system !== 'metre' || !e.playable || e.status !== 'open') return '';
  if (!e.electrified) return `<h3>${t('pw.wire')}</h3>${going?.kind === 'wire' ? `<p>${t('pw.going', { stage: t(K('stage.' + going.stage)) })}</p>` : `<p class="why">${t('pw.wireWhy')}</p>${btn(`propose|wire|${edge}`, t('pw.wireGo', costRange(g, estimateOf(g, 'wire', edge))), { off: !joinsWire(g, e) })}${joinsWire(g, e) ? '' : `<p><small>${t('why.wireJoin')}</small></p>`}}`}`;
  const f = loads(g).find((x) => x.id === feederOf(g, edge)); if (!f) return ''; const more = live(g).find((p) => p.kind === 'feeder' && p.at === f.id);
  return `<h3>${t('pw.title')}</h3><p>${t('pw.load', { name: esc(f.name), mw: fixed(f.mw, 1), cap: int(f.cap) })} <b class="${f.level === 'red' ? 'neg' : ''}">${{ green: '✓', amber: '!', red: '!!' }[f.level]} ${t(K('pw.' + f.level))}</b> ${tag('invented')}</p>${bar(f.mw, f.cap, t('pw.load', { name: f.name, mw: fixed(f.mw, 1), cap: int(f.cap) }))}${more ? `<p>${t('pw.going', { stage: t(K('stage.' + more.stage)) })}</p>` : btn(`propose|feeder|${f.id}`, t('pw.more', { n: rm(POWER.upgrade.cost), mw: POWER.upgrade.mw }))}<p class="why"><small>${t('pw.why')}</small></p>`;
}
export function quadPart(g: Game, edge: string) { const e = g.graph.edges.get(edge)!; if (e.tracks !== 2 || !g.has('quad') || e.system !== 'metre') return ''; const p = live(g).find((x) => x.kind === 'double' && x.at === edge); return `<h3>${t('quad.title')}</h3>${p ? `<p>${t('pw.going', { stage: t(K('stage.' + p.stage)) })}</p>` : `<p class="why">${t('quad.why')}</p>${btn(`propose|double|${edge}`, t('quad.go', costRange(g, estimateOf(g, 'double', edge))))}<p><small>${t('why.level', { n: QUAD.minLevel })}</small></p>`}`; }
/** Who can afford the train, and what driving costs. */
export function fairPart(v: View) {
  const g = v.game; if (v.region !== 'peninsula') return ''; const f = g.forecast('peninsula').demand, on = g.state.concession, sup = g.state.support;
  return `<h3>${t('fair.title')}</h3><table>${row(t('fair.none'), pct(f.trips ? f.none / f.trips : 0), 'estimated')}${row(t('fair.priced'), riders(f.priced), 'estimated')}${row(t('fair.fuel'), pct(fuelPrice(g)), 'estimated')}</table><p class="why">${t('fair.why')}</p>${btn(`concession|${on ? 0 : 1}`, t(on ? 'fair.stop' : 'fair.go'), { pressed: on })}
    ${sup.length ? `<h3>${t('sup.title')}</h3><table>${sup.map((d) => row(esc(serviceEnds(g, d.service)), t('cost.month', { n: rm(d.perMonth) }))).join('')}</table>` : ''}`;
}
const serviceEnds = (g: Game, id: string) => { const s = g.service(id); return s ? `${name(g, s.stops[0])} – ${name(g, s.stops[s.stops.length - 1])}` : ''; };
