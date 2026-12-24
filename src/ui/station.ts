/** The station plan: a top-down sketch with the weakest point marked, and the few things Milestone 2 lets you build. */
import { DEMAND, STOCK } from '../config/balance';
import { PROJECTS, UPGRADES } from '../config/works';
import { t } from '../i18n';
import type { TextKey } from '../i18n/en';
import type { Game } from '../sim/game';
import { live } from '../sim/projects';
import type { UpgradeId } from '../sim/types';
import { esc, int, pct, rm, tag } from './dom';
import { btn, costRange } from './panels';

const K = (k: string) => k as TextKey;
export interface Facts { boardings: number; trips: number; far: number; score: number; weakest: 'service' | 'gate' | 'bus' | 'wait' | 'none'; trainM: number; bus: boolean; gain: Record<UpgradeId, number> }
/** Everything the plan shows. Trial forecasts work out what each option would change. */
export function stationFacts(g: Game, id: string): Facts {
  const s = g.graph.stations.get(id)!, f = g.forecast(s.region), a = f.access[id], fit = g.state.fit[id] ?? {}, own = g.own(id), trips = g.trainsAt(id).trips, base = f.demand.boardings[id] ?? 0;
  const calls = g.services(s.region).filter((x) => x.status === 'running' && x.stops.includes(id) && !STOCK[x.stock].freight), all = own.reduce((x, c) => x + c[2], 0), foot = own.reduce((x, c) => x + c[2] * Math.exp(-c[3] / DEMAND.catchDecayKm), 0);
  const gain = {} as Facts['gain']; for (const u of ['gate', 'shelter', 'busBay'] as const) gain[u] = fit[u] || !trips ? 0 : (g.trial(s.region, (st) => { (st.fit[id] ??= {})[u] = true; }).demand.boardings[id] ?? 0) - base; gain.platform = 0;
  const far = g.farSide(id), reach = all ? (foot * (a?.gain ?? 1)) / all : 0, bus = !!a;
  const weakest = trips < 6 ? 'service' : far > 0.25 && !fit.gate ? 'gate' : !bus && reach < 0.3 ? 'bus' : !fit.shelter ? 'wait' : 'none';
  return { boardings: base, trips, far, score: Math.round(100 * Math.min(1, reach * 2.2)), weakest, trainM: Math.max(0, ...calls.map((x) => (x.cars ?? STOCK[x.stock].cars) * STOCK[x.stock].carM)), bus, gain };
}
function plan(g: Game, id: string, f: Facts): string {
  const s = g.graph.stations.get(id)!, fit = g.state.fit[id] ?? {}, m = g.platformM(id), W = Math.min(520, 60 + m * 1.7), x0 = 235, two = s.loop || !!g.graph.adj.get(s.node)?.some((e) => e.edge.tracks === 2), T = (x: number, y: number, txt: string, o = '') => `<text x="${x}" y="${y}" font-size="16" ${o}>${txt}</text>`;
  const rail = (y: number, a = 0, b = 960) => `<path d="M${a} ${y}H${b}M${a} ${y + 11}H${b}" stroke="#17262b" stroke-width="3"/>`, bad = (k: Facts['weakest']) => f.weakest === k, flow = Math.min(14, 3 + Math.sqrt(f.boardings) / 4), houses = Array.from({ length: 12 }, (_, i) => `<rect x="${190 + i * 62}" y="42" width="44" height="28" fill="#dcd8cf" stroke="#b7b1a4"/>`).join('');
  const mark = (x: number, y: number) => `<g><circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#b93c0b" stroke-width="4"/><text x="${x}" y="${y + 7}" font-size="21" font-weight="700" text-anchor="middle" fill="#b93c0b">!</text></g>`;
  return `<svg class="plan" viewBox="0 0 960 500" role="img" aria-label="${esc(t('sp.title', { name: s.name }))}. ${esc(t('sp.bottleneck', { what: t(K('sp.b.' + f.weakest)) }))}"><rect width="960" height="500" fill="#eef0e8"/>${houses}
    <rect x="50" width="44" height="500" fill="#fff" stroke="#cfcdc2"/><rect y="420" width="960" height="48" fill="#fff" stroke="#cfcdc2"/>
    ${two ? `<path d="M130 190 L175 160 H820 L865 190" fill="none" stroke="#17262b" stroke-width="3"/><path d="M130 201 L178 171 H817 L865 201" fill="none" stroke="#17262b" stroke-width="3"/>` : ''}${rail(190)}<rect x="50" y="${two ? 155 : 182}" width="44" height="${two ? 54 : 27}" fill="#e7c65a" stroke="#17262b"/>
    <rect x="${x0}" y="214" width="${W}" height="27" fill="#c9cdc4" stroke="#17262b" stroke-width="2"/>${T(x0 + W / 2, 233, t('sp.platform', { n: m }), 'text-anchor="middle"')}
    <rect x="${x0 + 130}" y="244" width="${fit.shelter ? 120 : 44}" height="22" fill="#9c4a2c" stroke="#17262b"/>${T(x0 + 130 + (fit.shelter ? 130 : 54), 261, t(fit.shelter ? 'sp.shelter' : 'sp.noShelter'))}
    <path d="M${x0} 262V310H94" fill="none" stroke="#35877f" stroke-width="${flow}"/><path d="M${x0} 310V${fit.busBay ? 330 : 392}" fill="none" stroke="#35877f" stroke-width="${f.bus ? Math.max(4, flow * 0.6) : 3}" ${f.bus ? '' : 'stroke-dasharray="4 6"'}/>
    <circle cx="${x0}" cy="256" r="9" fill="#fff" stroke="#17262b" stroke-width="3"/>${T(x0 + 16, 294, t(fit.gate ? 'sp.gate1' : 'sp.gate'), 'font-weight="600"')}
    <rect x="${x0 - 45}" y="${fit.busBay ? 330 : 390}" width="90" height="30" fill="#1d5a57"/>${T(x0 + 55, fit.busBay ? 351 : 411, t(fit.busBay ? 'sp.bay' : 'sp.stop'))}
    ${fit.gate ? `<path d="M${x0 + W - 30} 84V214" fill="none" stroke="#35877f" stroke-width="6"/><circle cx="${x0 + W - 30}" cy="208" r="8" fill="#fff" stroke="#17262b" stroke-width="3"/>${T(x0 + W - 12, 130, `${t('sp.gate2')}. ${t('sp.short')}`, 'font-weight="600"')}` : `<path d="M640 100H72V310" fill="none" stroke="#b93c0b" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>${T(108, 124, t('sp.walk'), 'fill="#b93c0b" font-weight="600"')}`}
    ${T(190, 28, t('sp.far', { n: pct(f.far) }), 'font-weight="600"')}${T(620, 330, t('sp.near', { n: pct(1 - f.far) }), 'font-weight="600"')}${T(500, 450, t('sp.road'), 'fill="#526267"')}${T(944, 408, t('sp.scale'), 'text-anchor="end" fill="#526267"')}
    ${bad('gate') ? mark(640, 100) : bad('bus') ? mark(x0 - 66, fit.busBay ? 345 : 405) : bad('wait') ? mark(x0 + 112, 262) : bad('service') ? mark(890, 196) : ''}</svg>`;
}
export function stationPlan(g: Game, id: string, f: Facts): string {
  const s = g.graph.stations.get(id)!, st = g.state, fit = st.fit[id] ?? {}, busy = (u: string) => live(g).some((p) => p.at === id && p.upgrade === u), trust = st.trust[id];
  const effect = (u: UpgradeId) => { if (u === 'platform') return t('sp.noEffect'); if (u === 'busBay' && !f.bus) return t('sp.b.bus'); const n = f.gain[u]; return n < 0.7 ? t('sp.tiny') : t('sp.more', { lo: int(Math.max(1, n * 0.75)), hi: int(Math.max(2, n * 1.3)) }) + ' ' + tag('estimated'); };
  const passing = g.services(s.region).filter((x) => x.fare && !x.stops.includes(id) && x.stops.length > 1 && g.graph.routeVia(x.stops)?.steps.slice(0, -1).some((q) => (q.forward ? q.edge.b : q.edge.a) === s.node));
  return `<h2>${esc(t('sp.title', { name: s.name }))}</h2>${plan(g, id, f)}<p>${t('sp.layout')} ${tag('invented')}</p>
    <p class="note"><b>${t('sp.bottleneck', { what: t(K('sp.b.' + f.weakest)) })}</b></p>
    <table><tr><td>${t('st.boardings')}</td><td class="n">${f.boardings ? int(f.boardings) : t('st.none')}${tag('estimated')}</td></tr><tr><td>${t('sp.score')} <small>${t('sp.scoreWhy')}</small></td><td class="n">${t('sp.scoreOf', { n: f.score })}${tag('estimated')}</td></tr>${trust === undefined ? '' : `<tr><td>${t('sp.trust')}</td><td class="n">${t('sp.scoreOf', { n: Math.round(trust) })}${tag('invented')}</td></tr>`}${f.trainM ? `<tr><td colspan="2">${t('sp.train', { n: f.trainM })}</td></tr>` : ''}</table>
    ${passing.length ? `<h3>${t('sp.callTitle')}</h3>${passing.slice(0, 5).map((x) => `<div class="row">${esc(g.graph.stations.get(x.stops[0])!.name)} – ${esc(g.graph.stations.get(x.stops[x.stops.length - 1])!.name)} ${btn(`call|${x.id}|${id}`, t('sp.call'), { main: s.kind === 'halt' })}</div>`).join('')}` : ''}
    <h3>${t('sp.options')}</h3><table><thead><tr><th>${t('sp.options')}</th><th>${t('sp.effect')}</th><th>${t('sp.cost')}</th><th></th></tr></thead>${(Object.keys(UPGRADES) as UpgradeId[]).map((u) => { const done = u !== 'platform' && fit[u]; return `<tr><td><b>${t(K('up.' + u))}</b><br><small>${t(K('upd.' + u))}</small></td><td>${done ? '✓ ' + t('sp.built') : effect(u)}</td><td>${rm(UPGRADES[u].cost)}, ${t('days.n', { n: UPGRADES[u].days + (u === 'gate' ? 21 : 0) })}<br><small>${t('cost.month', { n: rm(UPGRADES[u].upkeep) })}</small></td><td>${done ? '' : busy(u) ? t('sp.building') : btn(`upgrade|${id}|${u}`, t('sp.build'))}</td></tr>`; }).join('')}</table>
    ${g.has('loop') && !s.loop && !live(g).some((p) => p.kind === 'loop' && p.at === id) ? `<div class="row">${btn(`propose|loop|${id}`, t('sp.loop', costRange(g, PROJECTS.cost.loop)))}</div>` : ''}
    ${g.has('school') ? (st.tools.schoolAt === id && st.tools.schoolUntil > st.day ? `<p>${t('sp.schoolOn')}</p>` : `<div class="row">${btn(`tool|school|${id}`, t('sp.school', { n: rm(40_000) }))}</div>`) : ''}
    <p class="error" role="alert" id="sperr"></p><div class="row"><button class="main" data-a="x" autofocus>${t('d.close')}</button></div>`;
}
