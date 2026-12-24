/** The station view: a 3D picture, the weakest point, and the works that can be built. The picture itself is in station3d.ts. */
import { DEMAND, STOCK, wayOf } from '../config/balance';
import { BUILD, PIECES } from '../config/m3';
import { PROJECTS } from '../config/works';
import { dateName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import type { Game } from '../sim/game';
import { live } from '../sim/projects';
import { bestSlot, cannot, flowOf, freeSlots, isPiece, pieceCost, placed, rentPerDay, sizeOf, twoSides, walkFrom, type Flow, quietEnough, stepFree } from '../sim/station';
import { CROSSINGS_AT, FLOW } from '../config/m3';
import { SMALL } from '../config/m8';
import type { StationFit, UpgradeId } from '../sim/types';
import { esc, fixed, int, rm, tag } from './dom';
import { btn, costRange } from './panels';

const K = (k: string) => k as TextKey;
export const WORKS_LIST: UpgradeId[] = ['moto', 'shelter', 'gate', 'busBay', 'comfort', 'bridge', 'gates', 'cross', 'lifts', 'raise', 'platform', 'shops', 'drainage'];
export const SMALL_LIST: UpgradeId[] = ['sheet', 'cool', 'walks', 'helpPoint', 'boards', 'footpath', 'ramps', 'passage', 'busStation'];
/** What the player is looking at in the station view. */
export interface StationUi { id: string; plan: boolean; work: UpgradeId | null; slot?: number; method: 'night' | 'close'; err: string }
export interface Facts { boardings: number; trips: number; far: number; score: number; weakest: 'service' | 'gate' | 'bus' | 'wait' | 'stairs' | 'bridge' | 'gates' | 'none'; trainM: number; bus: boolean; flow: Flow }
export function stationFacts(g: Game, id: string): Facts {
  const s = g.graph.stations.get(id)!, f = g.forecast(s.region), a = f.access[id], fit = g.state.fit[id] ?? {}, own = g.own(id), trips = g.trainsAt(id).trips, base = f.demand.boardings[id] ?? 0, n = g.state.flow[id] ?? guess(g, id);
  const calls = g.services(s.region).filter((x) => x.status === 'running' && x.stops.includes(id) && !STOCK[x.stock].freight), all = own.reduce((x, c) => x + c[2], 0), foot = own.reduce((x, c) => x + c[2] * Math.exp(-c[3] / DEMAND.catchDecayKm), 0);
  const far = g.farSide(id), reach = all ? (foot * (a?.gain ?? 1)) / all : 0, bus = !!a, flow = flowOf(g, id, fit, n.on, n.chg);
  const weakest = flow.clear > 2 ? flow.weakest : trips < 6 ? 'service' : far > 0.25 && !fit.gate ? 'gate' : !bus && reach < 0.3 ? 'bus' : !fit.shelter ? 'wait' : 'none';
  return { boardings: base, trips, far, score: Math.round(100 * Math.min(1, reach * 2.2)), weakest, trainM: Math.max(0, ...calls.map((x) => (x.cars ?? STOCK[x.stock].cars) * STOCK[x.stock].carM)), bus, flow };
}
/** People boarding and changing, before the first month has been counted. */
export function guess(g: Game, id: string) { const d = g.forecast(g.graph.stations.get(id)!.region).demand, on = d.boardings[id] ?? 0; return { on, chg: Math.max(FLOW.changers / 10, (d.changes[id] ?? 0) / Math.max(1, on)) }; }
/** What a work would change here: riders a day in the region, and the flow through the station. */
export function effectOf(g: Game, id: string, u: UpgradeId, slot?: number): { riders: number; flow: Flow; before: Flow } {
  const r = g.graph.stations.get(id)!.region, n = g.state.flow[id] ?? guess(g, id), now = g.state.fit[id] ?? {}, next: StationFit = { ...now, ...(u === 'platform' ? {} : { [u]: true }), at: { ...placed(g, id), ...(slot !== undefined ? { [u]: slot } : {}) } };
  const base = g.trial(r, (st) => { st.flow = { ...st.flow, [id]: n }; }).demand.trips, more = u === 'platform' || u === 'drainage' ? base : g.trial(r, (st) => { st.flow = { ...st.flow, [id]: n }; st.fit[id] = next; }).demand.trips;
  return { riders: more - base, flow: flowOf(g, id, next, n.on, n.chg), before: flowOf(g, id, now, n.on, n.chg) };
}
const mins = (n: number) => (n < 1 ? t('sp.oneMin') : t('u.min', { m: fixed(n, 1) }));
export const slotName = (g: Game, id: string, u: UpgradeId, i: number) => u === 'gate' ? t('sp.farPlot', { n: i + 1 }) : u === 'bridge' ? t('sp.place', { n: i + 1, m: Math.round((CROSSINGS_AT[i] - FLOW.hallAt) * g.platformM(id)) }) : t('sp.plot', { n: i + 1, m: Math.round(walkFrom(g, id, i)) });
const busy = (g: Game, id: string, u: string) => live(g).some((p) => p.at === id && p.upgrade === u);

function workView(g: Game, ui: StationUi): string {
  const u = ui.work!, id = ui.id, c = pieceCost(g, id, u), slots = freeSlots(g, id, u), slot = slots.length ? ui.slot ?? bestSlot(g, id, u) : undefined, x = effectOf(g, id, u, slot), offers = isPiece(u) && c.cost >= BUILD.tenderFrom, n = x.riders, q = ['bridge', 'gates', 'cross', 'shops', 'lifts'].includes(u);
  const effect = u === 'platform' ? t('sp.noEffect') : u === 'drainage' ? t('sp.flood') : u === 'busBay' && !g.state.buses.some((b) => b.station === id) ? t('sp.noBus') : n < 0.7 ? t('sp.tiny') : `${t('sp.moreTrips', { lo: int(Math.max(1, n * 0.75)), hi: int(Math.max(2, n * 1.3)) })} ${tag('estimated')}`;
  return `<button data-sp="back" data-k="sp-back">${t('sp.back')}</button><h3>${t(K('up.' + u))}</h3><p>${t(K('upd.' + u))}.</p>
    ${slots.length ? `<fieldset><legend>${t('sp.choose')}</legend>${slots.map((i) => `<label class="check"><input type="radio" name="slot" value="${i}" data-k="slot-${i}" ${i === slot ? 'checked' : ''}> ${slotName(g, id, u, i)}</label>`).join('')}</fieldset>` : `<p>${t('sp.hallPlace')}</p>`}
    <p><b>${t('sp.effect')}:</b> ${effect}</p>${q ? `<p>${x.flow.clear < x.before.clear - 0.05 ? t('sp.queue', { a: mins(x.before.clear), b: mins(x.flow.clear) }) : t('sp.queueSame')}</p>` : ''}${u === 'shops' ? `<p>${t('sp.rentMore', { n: rm(rentPerDay(withFit(g, id, u, slot), id, g.state.flow[id]?.on ?? guess(g, id).on) * 30.4) })} ${t('sp.narrow')}</p>` : ''}
    ${offers ? `<fieldset><legend>${t('pj.how')}</legend>${(['night', 'close'] as const).map((m) => `<label class="check"><input type="radio" name="method" value="${m}" data-k="m-${m}" ${m === ui.method ? 'checked' : ''}> ${t(K('pj.' + m))}</label>`).join('')}</fieldset>` : ''}
    <p>${t(offers ? 'sp.wait' : 'sp.days', { n: c.days + (u === 'gate' ? 21 : 0) })}. ${t('cost.month', { n: rm(c.upkeep) })}. ${tag('invented')}</p>
    <div class="row">${btn(`upgrade|${id}|${u}|${slot ?? ''}|${ui.method}`, t(offers ? 'sp.goTender' : 'sp.go', { n: rm(c.cost) }), { main: true })}</div>`;
}
/** A look at the game as if a work stood here, for figures that need no forecast. */
function withFit(g: Game, id: string, u: UpgradeId, slot?: number): Game { return Object.create(g, { state: { value: { ...g.state, fit: { ...g.state.fit, [id]: { ...g.state.fit[id], [u]: true, at: { ...g.state.fit[id]?.at, ...(slot !== undefined ? { [u]: slot } : {}) } } } } } }) as Game; }

export function stationSide(g: Game, ui: StationUi): string {
  const id = ui.id, err = `<p class="error" role="alert" id="sperr">${esc(ui.err)}</p>`; if (ui.work) return err + workView(g, ui);
  const s = g.graph.stations.get(id)!, st = g.state, fit = st.fit[id] ?? {}, f = stationFacts(g, id), trust = st.trust[id], row = (k: string, v: string) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`, queue = ['stairs', 'bridge', 'gates'].includes(f.weakest), rent = rentPerDay(g, id, st.regions[s.region].boardings[id] ?? 0);
  const passing = g.services(s.region).filter((x) => x.fare && !x.stops.includes(id) && x.stops.length > 1 && g.graph.routeVia(x.stops, wayOf(x.stock))?.steps.slice(0, -1).some((q) => (q.forward ? q.edge.b : q.edge.a) === s.node));
  const line = (u: UpgradeId) => { const done = u !== 'platform' && fit[u], why = done ? null : cannot(g, id, u); if (why && why !== 'plotTaken') return ''; return `<tr><td><b>${t(K('up.' + u))}</b><small class="why">${t(K('upd.' + u))}</small></td><td class="n">${done ? '✓ ' + t('sp.built') : `${rm(pieceCost(g, id, u).cost)}<br>${busy(g, id, u) ? t('sp.building') : why ? t(K('why.' + why)) : `<button data-sp="work|${u}" data-k="work-${u}" aria-label="${esc(t(K('up.' + u)))}: ${t('sp.more2')}">${t('sp.more2')}</button>`}`}</td></tr>`; };
  return `${err}<p class="note"><b>${t('sp.bottleneck', { what: t(K('sp.b.' + f.weakest)) })}</b>${queue ? ` ${t('sp.queueOnly')}` : ''}</p>
    <table>${row(t('st.boardings'), (f.boardings ? int(f.boardings) : t('st.none')) + tag('estimated'))}${row(`${t('sp.score')} <small class="why">${t('sp.scoreWhy')}</small>`, t('sp.scoreOf', { n: f.score }) + tag('estimated'))}${trust === undefined ? '' : row(t('sp.trust'), t('sp.scoreOf', { n: Math.round(trust) }) + tag('invented'))}${f.trainM ? `<tr><td colspan="2">${t('sp.train', { n: f.trainM })}</td></tr>` : ''}</table>
    ${f.boardings ? `<h3>${t('sp.moment')}</h3><table>${row(t('sp.people', { n: int(f.flow.people) }), tag('estimated'))}${row(t('sp.clear'), mins(f.flow.clear))}${row(t('sp.change'), mins(f.flow.change))}${twoSides(g, id) ? row(t('sp.step'), t(stepFree(fit) ? 'sp.stepYes' : 'sp.stepNo')) : ''}${rent ? row(t('sp.rent'), t('cost.month', { n: rm(rent * 30.4) })) : ''}</table>` : ''}
    ${fit.liftOut !== undefined ? `<p class="neg">! ${t('sp.liftOut', { date: dateName(fit.liftOut) })}</p>` : ''}${fit.footpath && !quietEnough(g, id) ? `<p class="neg">! ${t('sp.pathShut', { n: SMALL.crossTrips })}</p>` : ''}
    ${passing.length ? `<h3>${t('sp.callTitle')}</h3>${passing.slice(0, 5).map((x) => `<div class="row">${esc(g.graph.stations.get(x.stops[0])!.name)} – ${esc(g.graph.stations.get(x.stops[x.stops.length - 1])!.name)} ${btn(`call|${x.id}|${id}`, t('sp.call'), { main: s.kind === 'halt' })}</div>`).join('')}` : ''}
    <h3>${t('sp.options')}</h3><table class="works">${WORKS_LIST.slice(0, 4).map(line).join('')}</table><details data-k="f-allworks"><summary><b>${t('nx.all')}</b></summary><table class="works">${WORKS_LIST.slice(4).map(line).join('')}</table></details><details data-k="small"><summary><b>${t('sp.small')}</b> <small>${SMALL_LIST.filter((u) => fit[u as 'sheet']).length}/${SMALL_LIST.length}</small></summary><table class="works">${SMALL_LIST.map(line).join('')}</table></details>
    ${g.has('loop') && !s.loop && !live(g).some((p) => p.kind === 'loop' && p.at === id) ? `<div class="row">${btn(`propose|loop|${id}`, t('sp.loop', costRange(g, PROJECTS.cost.loop)))}</div>` : ''}
    ${g.has('school') ? (st.tools.schoolAt === id && st.tools.schoolUntil > st.day ? `<p>${t('sp.schoolOn')}</p>` : `<div class="row">${btn(`tool|school|${id}`, t('sp.school', { n: rm(40_000) }))}</div>`) : ''}<p class="why"><small>${t('sp.layout')} ${tag('invented')} ${t('sp.around')} ${tag('estimated')}</small></p>`;
}
export function stationFrame(g: Game, ui: StationUi, single: boolean): string {
  const s = g.graph.stations.get(ui.id)!, tool = (a: string, text: string, pressed?: boolean) => `<button data-sp="${a}" data-k="sp-${a}" ${pressed === undefined ? '' : `aria-pressed="${pressed}"`}>${text}</button>`;
  return `<div class="head"><h2>${esc(s.name)} <small>${t(K('sp.size.' + sizeOf(g, ui.id)))}</small></h2><button class="help" data-k="explain" aria-pressed="${!!globalThis.document?.body.classList.contains('explain')}" aria-label="${t('help.explain')}" title="${t('help.explain')}">?</button><button data-a="x" autofocus>${t('d.close')}</button></div><div class="station"><section><div class="row" id="sptools">${tool('3d', t('sp.view3d'), !ui.plan)}${tool('plan', t('sp.viewPlan'), ui.plan)}${tool('left', `<span aria-hidden="true">⟲</span><span class="sr">${t('sp.left')}</span>`)}${tool('right', `<span aria-hidden="true">⟳</span><span class="sr">${t('sp.right')}</span>`)}${tool('in', `<span aria-hidden="true">+</span><span class="sr">${t('sp.near2')}</span>`)}${tool('out', `<span aria-hidden="true">−</span><span class="sr">${t('sp.away')}</span>`)}</div>
    <div id="sv" role="img" aria-label="${esc(t('sp.picture', { name: s.name }))}"><div id="svl" aria-hidden="true"></div></div><div id="svs"></div><p><small>${t(single ? 'sp.people1' : 'sp.people10')}</small></p></section><section id="spside" tabindex="-1">${stationSide(g, ui)}</section></div>`;
}
export { PIECES };
