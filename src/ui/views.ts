/** Builds the HTML of each panel from the game state. No events here: buttons carry data attributes that main.ts listens for. */
import { econPart } from './people';
import { COSTS, FARE_LIMITS, LOAN, MAINTENANCE, REGION_BUDGET, RESCUE, STOCK, TIMETABLE, wayOf } from '../config/balance';
import { dateName, monthName, monthShort, say, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { REGIONS, type Game } from '../sim/game';
import type { AlertLevel, Category, Condition, FundId, Label, LineId, Part, RegionId, Deal, ServiceSpec, StockId, Upkeep, WorkMethod, WorkType } from '../sim/types';
import { FUND_RULES, FUNDS, MATERIALS, PURSE } from '../config/m3';
import { materialPrice } from '../sim/building';
import { fundChance, outlook } from '../sim/finance';
import { levelOf, lineRiders } from '../sim/progress';
import { OFFICER } from '../data/cast';
import { face } from './talk';
import { possibleStops } from './actions';
import { bar, btn, busesTab, careTab, nextStrip, projectsTab, skillsTab, storyTab, trackForm, workForm } from './panels';
import { powerOf } from '../sim/power';
import { actNow } from '../sim/acts';
import { helpPart } from './season';
import { goodsTab, govPart, lastPart, patternPart, reachPart, ticketPart } from './borneo';
import { worksTab, type WorksPlan } from './factory';
import { fleetParts, trainButtons, type FleetPlan } from './fleet';
import { fairPart, goalOf, linesTab, placePart, powerPart, quadPart, supportPart, type CityPlan, type LinePlan } from './south';
import { dur, esc, fixed, hhmm, int, pct, riders, rm, signedRm, tag } from './dom';
import { soundButtons } from './hear';
import { saveBoard } from './life';
import { waitingButton } from './visit';
import { C } from './theme';

export type Tab = 'story' | 'services' | 'projects' | 'lines' | 'goods' | 'buses' | 'care' | 'trains' | 'works' | 'money' | 'report' | 'skills' | 'alerts';
export const TABS: Tab[] = ['story', 'services', 'projects', 'lines', 'goods', 'buses', 'care', 'trains', 'works', 'money', 'report', 'skills', 'alerts'];
export type Sel = { kind: 'service' | 'station' | 'edge'; id: string } | null;
export interface View { game: Game; region: RegionId; sel: Sel; fleetType: string; tripTo: string;
  /** Sites chosen for a joint application. */ picked: Set<string>;
  /** Station picked for a new bus route, and the region's riders after each idea. */ busAt: string; busGain: number[]; openBus: string;
  /** Lines tab: the open card, the line drawn on the map and the choices for it. City: a route being drawn. */ openLine: LineId | ''; planOnMap: LineId | ''; linePlan: LinePlan; city: CityPlan | null; /** Terms being tried out, and the station whose reach is on the map. */ deal: Deal | null; ringAt: string;
  /** The train order being put together. */ fleetPlan: FleetPlan; /** The factory's plans being put together. */ worksPlan: WorksPlan;
  work: { type: WorkType; part: Part; method: WorkMethod };
  live: { service: string; up: boolean; late: number }[] | null }

const K = (k: string) => k as TextKey;
export const regionName = (r: RegionId) => t(K('region.' + r));
export const stockName = (s: StockId) => t(K('stock.' + s));
export const stationName = (g: Game, id: string) => g.graph.stations.get(id)!.name;
export const serviceName = (g: Game, s: ServiceSpec) => t('svc.name', { cat: t(K('cat.' + s.category)), from: stationName(g, s.stops[0]), to: stationName(g, s.stops[s.stops.length - 1]) });
const row = (k: string, v: string, l?: Label) => `<tr><td>${k}</td><td class="n">${v}${tag(l)}</td></tr>`;
const now = (v: View, s: ServiceSpec) => v.game.state.regions[s.region].riders[s.id] ?? (v.game.state.day === 0 && s.status === 'running' ? v.game.forecast(s.region).demand.services[s.id]?.riders ?? 0 : 0);
const svcButton = (v: View, s: ServiceSpec, right = '', short = false) => `<button class="svc ${s.status}" data-svc="${s.id}" data-k="svc-${s.id}" aria-current="${v.sel?.kind === 'service' && v.sel.id === s.id}"><b>${esc(short ? t('svc.route', { from: stationName(v.game, s.stops[0]), to: stationName(v.game, s.stops[s.stops.length - 1]) }) : serviceName(v.game, s))}${s.status === 'paused' ? ` <em>(${t('svc.paused')})</em>` : ''}</b><small>${t('svc.eachShort', { n: s.tripsPerDay })}</small>${right ? `<span class="n">${right}</span>` : ''}</button>`;

export function top(v: View, unread: number) {
  const st = v.game.state.regions[v.region], sum = st.entries.reduce((a, e) => a + e.amount, 0), last = st.last, a = actNow(v.game), goal = a === 1 ? { label: 'top.line', now: lineRiders(v.game), goal: v.game.state.act.target } : { label: a === 2 ? 'top.act2' : a === 3 ? 'top.act3' : `top.act${a}`, ...goalOf(v.game) };
  return `<h1>${t('app.title')}</h1>
    <div class="regions" role="group" aria-label="${t('region.group')}">${REGIONS.map((x) => `<button data-k="r-${x}" data-region="${x}" aria-pressed="${x === v.region}">${regionName(x)}</button>`).join('')}</div>
    <button class="stat goal" data-k="story" data-a="story"><span>${t(K(goal.label))}</span><b>${t(a === 6 ? 'top.tonnes' : a > 4 ? 'top.score' : 'top.goal', { n: int(goal.now), goal: int(goal.goal) })}</b>${bar(goal.now, goal.goal, t(K(goal.label)))}</button>
    <div class="stat"><span>${t('top.cash', { region: regionName(v.region) })}</span><b class="${st.cash < 0 ? 'neg' : ''}">${rm(st.cash)}</b></div>
    <div class="stat rare"><span>${t('top.month')}</span><b class="${sum < 0 ? 'neg' : ''}">${signedRm(sum)}</b></div>
    <div class="stat rare"><span>${t('top.riders')}</span><b>${last && last.riders > 0 ? int(last.riders) : v.game.services(v.region).length ? '–' : t('top.none')}</b></div>
    <button class="stat" data-k="skills" data-a="skills"><span>${t('top.level')}</span><b>${levelOf(v.game.state.player.xp).level}</b></button>
    <span class="sp"></span>
    ${waitingButton(v.game)}${soundButtons()}<button data-k="alerts" data-a="alerts" title="${t('top.alerts')}">${pic('bell')}<span class="lbl">${t('top.alerts')}</span>${unread ? ` <span class="badge">${unread}</span>` : ''}</button><button data-k="find" data-a="find" title="${t('top.find')}">${pic('lens')}<span class="lbl">${t('top.find')}</span></button><button data-k="menu" data-a="menu" title="${t('top.menu')}">${pic('lines')}<span class="lbl">${t('top.menu')}</span></button>`;
}
/** Tabs that are always in reach. The others stand behind "More" until the story needs them or they are open. */
const MAIN: Tab[] = ['story', 'services', 'projects', 'buses', 'trains', 'money'];
const wanted = (g: Game, x: Tab) => { const a = actNow(g), sb = g.state.player.sandbox; return MAIN.includes(x) || (x === 'lines' && a > 1) || (x === 'works' && !sb && a === 5) || (x === 'goods' && !sb && a === 6); };
export function panel(v: View, tab: Tab, more: boolean) {
  const body = { story: storyTab, projects: projectsTab, lines: linesTab, goods: goodsTab, buses: busesTab, care: careTab, skills: skillsTab, services: servicesTab, trains: trainsTab, works: worksTab, money: moneyTab, report: reportTab, alerts: alertsTab }[tab](v);
  return `<div class="tabs"><div role="tablist">${TABS.map((x) => `<button role="tab" id="tab-${x}" data-k="tab-${x}" ${more || x === tab || wanted(v.game, x) ? '' : 'hidden'} aria-selected="${x === tab}" tabindex="${x === tab ? 0 : -1}" data-tab="${x}">${t(K('tab.' + x))}</button>`).join('')}</div><button data-k="more" aria-expanded="${more}">${t(more ? 'tab.fewer' : 'tab.more')}</button></div>${tab === 'story' ? '' : nextStrip(v.game, v.region)}<div role="tabpanel" aria-labelledby="tab-${tab}">${body}</div>`;
}

function servicesTab(v: View) {
  const list = v.game.services(v.region);
  if (v.region === 'sarawak' && !list.length) return `<h2>${t('sarawak.title')}</h2><p>${t('sarawak.p1')}</p><p>${t('sarawak.p2')}</p><p class="note">${t('sarawak.p3')}</p>`;
  const cats = [...new Set(list.map((s) => s.category))], count = (s: ServiceSpec) => (s.status === 'paused' || STOCK[s.stock].freight ? '' : riders(now(v, s))), rows = (l: ServiceSpec[]) => l.map((s) => svcButton(v, s, count(s) || '&nbsp;', cats.length > 1)).join('');
  // The line of Act 1 is in view from the start.
  const show = (l: ServiceSpec[]) => l.some((s) => (v.sel?.kind === 'service' && v.sel.id === s.id) || (s.id === 'sh2' && actNow(v.game) === 1));
  return `<h2>${t('svc.title', { region: regionName(v.region) })}</h2><p class="why">${t('svc.intro')}</p><p class="colhead"><small>${t('svc.perDay')}</small></p>
    ${cats.length < 2 || list.length < 7 ? rows(list) : cats.map((c) => { const l = list.filter((s) => s.category === c), n = l.reduce((a, s) => a + (count(s) ? Math.round(now(v, s)) : 0), 0); return `<details class="group" data-k="f-cat-${c}" ${show(l) ? 'open' : ''}><summary><b>${t(K('cat.' + c))}</b> <small>${l.length}</small><span class="n">${n ? riders(n) : ''}</span></summary>${rows(l)}</details>`; }).join('')}
    <div class="row"><button class="main" data-a="new" data-k="new">${t('svc.new')}</button></div>${helpPart(v)}`;
}

const conditionText = (c: Condition) => (c.known === null ? t('cond.never') : c.seen < 0 ? t('cond.before', { n: Math.round(c.known) }) : t('cond.value', { n: Math.round(c.known), date: dateName(c.seen) }));
function trainsTab(v: View) {
  const g = v.game, all = g.state.trains.filter((x) => x.region === v.region && x.status !== 'retired'), title = `<h2>${t('t.title', { region: regionName(v.region) })}</h2>`;
  if (!all.length) return `${title}<p>${t('t.none')}</p>${g.state.depots.some((d) => d.region === v.region) ? fleetParts(v) : ''}`;
  const types = [...new Set(all.map((x) => x.type))], list = all.filter((x) => !v.fleetType || x.type === v.fleetType);
  return `${title}<p class="why">${t('t.intro', { n: all.length, active: all.filter((x) => x.service).length, spare: all.filter((x) => !x.service).length, leased: all.filter((x) => x.tenure === 'leased').length })}</p>${fleetParts(v)}<h3>${t('fl.list')}</h3>
    <label class="inline">${t('t.filter')} <select data-k="fleet" data-s="fleet"><option value="">${t('t.all')}</option>${types.map((x) => `<option value="${x}" ${x === v.fleetType ? 'selected' : ''}>${stockName(x)}</option>`).join('')}</select></label>
    <table><thead><tr><th>${t('t.id')}</th><th>${t('t.work')}</th><th class="n">${t('t.cond')}</th></tr></thead>${list.map((x) => {
      const s = x.service ? g.service(x.service) : null;
      return `<tr><td><b>${x.id.toUpperCase()}</b><br><small>${x.builtYear}${x.until ? `, ${t('fl.fixedTerm', { date: dateName(x.until) })}` : x.tenure === 'leased' ? `, ${t('t.leased')}` : ''}</small></td><td>${s ? `<button class="link" data-svc="${s.id}" data-k="t-${x.id}">${esc(serviceName(g, s))}</button>` : t('t.spare', { depot: esc(stationName(g, g.state.depots.find((d) => d.id === x.depot)!.station)) })}${x.status === 'workshop' ? ` <b class="neg">${t('t.shop')}</b>` : ''}${g.has('strip') && x.status === 'spare' && x.tenure === 'owned' ? ` <button data-do="tool|strip|${x.id}" data-k="strip-${x.id}">${t('t.strip')}</button>` : ''}${x.back ? ` ${t('fl.back', { date: dateName(x.back) })}` : ''}${trainButtons(g, x.id)}<br><small>${v.fleetType ? '' : stockName(x.type) + ', '}${t('t.km', { n: int(x.km) })}</small></td><td class="n">${x.condition.known === null ? `<small>${t('cond.never')}</small>` : Math.round(x.condition.known)}</td></tr>`;
    }).join('')}</table><p><span class="why">${t('t.src')}</span> ${tag('invented')}</p>`;
}

const ORDER: Category[] = ['factory', 'fares', 'freight', 'shops', 'support', 'share', 'land', 'grant', 'opening', 'capitalGrant', 'loan', 'rescue', 'sandbox', 'trains', 'leases', 'stations', 'buses', 'track', 'works', 'repairs', 'projects', 'quests', 'reserve', 'overhead', 'interest', 'changes', 'repayment'];
function ledger(title: string, totals: Partial<Record<Category, number>>) {
  const rows = ORDER.filter((c) => totals[c]), sum = rows.reduce((a, c) => a + totals[c]!, 0), cls = (n: number) => (n < 0 ? 'neg' : 'pos');
  const part = (p: 'running' | 'building' | 'finance') => { const mine = rows.filter((c) => PURSE[c] === p); if (!mine.length) return ''; const all = mine.reduce((a, c) => a + totals[c]!, 0); return `<tr><th colspan="2">${t(K('m.' + p))}</th></tr>${mine.map((c) => `<tr><td>${t(K('led.' + c))}</td><td class="n ${cls(totals[c]!)}">${signedRm(totals[c]!)}</td></tr>`).join('')}${mine.length > 1 ? `<tr class="sub"><td>${t('m.result')}</td><td class="n ${cls(all)}">${signedRm(all)}</td></tr>` : ''}`; };
  return `<h3>${title}</h3>` + (rows.length ? `<table class="ledger">${part('running')}${part('building')}${part('finance')}<tr class="sum"><td>${t('m.change')}</td><td class="n ${cls(sum)}">${signedRm(sum)}</td></tr></table>` : `<p>${t('m.empty')}</p>`);
}
function moneyTab(v: View) {
  const g = v.game, r = v.region, st = g.state.regions[r], day = g.state.day, step = r === 'peninsula' ? LOAN.step : LOAN.minStep, k = g.knownTrack(r), soFar: Partial<Record<Category, number>> = {}, last = st.reports.at(-1), o = outlook(g, r), tools = g.state.tools;
  for (const e of st.entries) soFar[e.cat] = (soFar[e.cat] ?? 0) + e.amount;
  return `<h2>${t('m.title', { region: regionName(r) })}</h2><p class="why">${t('m.intro')}</p>
    <div class="note state${st.trouble} side">${face(OFFICER.look, (['calm', 'unsure', 'worried', 'cross', 'cross'] as const)[st.trouble], 56)}<p><b>${['✓', '!', '!!', '!!!', '✕'][st.trouble]} ${t(K('m.state' + st.trouble))}</b><br>${t(K('m.stateD' + st.trouble), { date: dateName(Math.max(0, st.until)) })}</p></div>
    <table>${row(t('m.cash'), rm(st.cash))}${row(t('m.loan'), rm(st.loan))}${row(t('m.limit'), rm(v.game.creditOf(r)))}${row(t('m.grant'), rm(REGION_BUDGET[r].grantPerMonth * (1 - RESCUE.grantCut * Math.min(RESCUE.maxCuts, st.rescues))), 'invented')}</table>
    <h3>${t('m.ahead')}</h3>${last ? `<table>${row(t('m.aheadRun'), signedRm(o.running))}${o.building ? row(t('m.aheadBuild'), signedRm(o.building)) : ''}</table><p>${Number.isFinite(o.months) && o.months > 120 ? t('m.aheadLong') : Number.isFinite(o.months) ? t('m.aheadMonths', { n: Math.floor(o.months), all: Number.isFinite(o.withLoan) ? Math.floor(o.withLoan) : '–' }) : t('m.aheadUp')} ${tag('estimated')}</p>` : `<p>${t('m.aheadNone')}</p>`}
    ${ledger(t('m.soFar'), soFar)}
    <h3>${t('m.funds')}</h3><p class="why">${t('m.fundsWhy')}</p>${st.funds.map((f) => `<p>${t('m.fundLeft', { purpose: t(K('fund.' + f.purpose)), n: rm(f.left), date: dateName(f.until) })}</p>`).join('')}${st.bid ? `<p>${t('m.fundWait', { purpose: t(K('fund.' + st.bid.purpose)), date: dateName(st.bid.day) })}</p>` : day - st.lastBid < FUND_RULES.gap ? `<p>${t('why.fundWait', { n: FUND_RULES.gap - (day - st.lastBid) })}</p>` : `<p>${t('m.fundChance', { n: pct(fundChance(g, r)) })} ${tag('invented')}</p><p class="why">${t('m.fundHow')}</p><div class="row col">${(Object.keys(FUNDS) as FundId[]).map((f) => btn(`fund|${f}`, t('m.fundAsk', { purpose: t(K('fund.' + f)), n: rm(FUNDS[f].amount[r]) }))).join('')}</div>`}
    ${econPart(g)}${fairPart(v)}${ticketPart(v)}${govPart(v)}
    <h3>${t('m.loans')}</h3><p>${t('m.interest', { n: fixed(g.loanRate(r) * 100, 1) })} ${tag('estimated')}</p>
    <div class="row"><button data-loan="${step}" data-k="borrow">${t('m.borrow', { n: rm(step) })}</button><button data-loan="${-step}" data-k="repay" ${st.loan ? '' : 'disabled'}>${t('m.repay', { n: rm(Math.min(step, st.loan || step)) })}</button></div>
    ${r === 'peninsula' ? `<h3>${t('m.supply')}</h3><p>${t('m.supplyNow', { n: pct(materialPrice(g)) })} ${tag('invented')}</p>${tools.supplyUntil > day ? `<p>${t('m.supplyOn', { date: dateName(tools.supplyUntil) })}</p>` : btn('supply', t('m.supplySign', { n: rm(MATERIALS.fee) }))}` : ''}
    ${k.average === null ? '' : `<h3>${t('m.upkeep')}</h3><p>${t('m.trackKnown', { n: Math.round(k.average), u: pct(k.unknownShare) })} ${t('m.trackSlow')}</p>
    <div class="row col" role="group" aria-label="${t('m.upkeepGroup')}">${(Object.keys(MAINTENANCE) as Upkeep[]).map((u) => `<button data-upkeep="${u}" data-k="up-${u}" aria-pressed="${st.upkeep === u}">${t('m.aMonth', { level: t(K('upkeep.' + u)), n: rm(g.trackCost(r) * MAINTENANCE[u].cost) })}</button>`).join('')}</div>`}
    ${last ? ledger(t('m.accounts', { month: last.month }), last.totals) : ''}`;
}

function reportTab(v: View) {
  const g = v.game, rs = g.state.regions[v.region].reports, r = rs.at(-1);
  if (!r) return `<h2>${t('r.title')}</h2><p>${t('r.empty')}</p>`;
  const rows = g.services(v.region).filter((s) => r.byService[s.id] && !STOCK[s.stock].freight).map((s) => ({ s, m: r.byService[s.id] })).sort((a, b) => b.m.fares - b.m.cost - (a.m.fares - a.m.cost));
  return `<h2>${monthName(r.month)}</h2>${reachPart(g, v.region)}${rows.length ? `<p>${t('r.summary', { riders: int(r.ridersPerDay), onTime: pct(r.onTime) })}</p>` : ''}
    ${rs.length > 1 ? (rows.length ? chart(t('r.riders'), rs.slice(-24).map((x) => [x.month, x.ridersPerDay]), int) : '') + chart(t('r.cash'), rs.slice(-24).map((x) => [x.month, x.cashEnd]), rm) : ''}
    ${rows.length ? `<h3>${t('r.byService')}</h3><table><thead><tr><th>${t('r.service')}</th><th class="n">${t('r.riders')}</th><th class="n">${t('r.onTime')}</th><th class="n">${t('r.result')}</th></tr></thead>
    ${rows.map(({ s, m }) => `<tr><td><button class="link" data-svc="${s.id}" data-k="r-${s.id}">${esc(serviceName(g, s))}</button></td><td class="n">${riders(m.riders)}</td><td class="n">${pct(m.onTime)}</td><td class="n ${m.fares < m.cost ? 'neg' : 'pos'}">${signedRm(m.fares - m.cost)}</td></tr>`).join('')}</table><p class="why">${t('r.explain')}</p>` : ledger(t('m.accounts', { month: r.month }), r.totals)}`;
}
/** Small signs that stand for the words in the top bar where there is little room; the words stay for screen readers. */
const PICS = { bell: 'M10 2.5a5 5 0 00-5 5c0 4-1.7 5.6-1.7 5.6h13.4S15 11.5 15 7.5a5 5 0 00-5-5zM8.2 15.6a1.9 1.9 0 003.6 0', lens: 'M8.6 3a5.6 5.6 0 110 11.2A5.6 5.6 0 018.6 3zM12.8 12.8L17.2 17.2', lines: 'M3 5.2h14M3 10h14M3 14.8h14' };
const pic = (k: keyof typeof PICS) => `<svg class="ico" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${PICS[k]}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/** Line chart. The scale includes zero, and the first and last values are written out. */
function chart(title: string, d: [number, number][], fmt: (n: number) => string) {
  const y = d.map((x) => x[1]), lo = Math.min(...y, 0), hi = Math.max(...y, 1), X = (i: number) => 6 + (i / (d.length - 1)) * 330, Y = (n: number) => 78 - ((n - lo) / (hi - lo || 1)) * 66, a = d[0], b = d[d.length - 1];
  return `<h3>${title}</h3><svg class="chart" viewBox="0 0 342 98" role="img" aria-label="${t('r.chart', { title, a: fmt(a[1]), am: monthName(a[0]), b: fmt(b[1]), bm: monthName(b[0]) })}"><line x1="6" x2="336" y1="${Y(0)}" y2="${Y(0)}" stroke="#9aa5a2"/><polyline fill="none" stroke="${C.open}" stroke-width="2" points="${y.map((n, i) => `${X(i).toFixed(1)},${Y(n).toFixed(1)}`).join(' ')}"/>${y.map((n, i) => `<circle cx="${X(i)}" cy="${Y(n)}" r="${i === y.length - 1 ? 4 : 2}" fill="${C.open}"><title>${monthName(d[i][0])}: ${fmt(n)}</title></circle>`).join('')}<text x="6" y="95" font-size="12" fill="#526267">${monthShort(a[0])}: ${fmt(a[1])}</text><text x="336" y="95" font-size="12" text-anchor="end" fill="#526267">${monthShort(b[0])}: ${fmt(b[1])}</text></svg>`;
}

/** News of one kind on one day, or small news of one kind, becomes one line. */
function alertsTab(v: View) {
  const st = v.game.state, list = st.alerts.slice(-90).reverse(), big: { a: (typeof list)[number]; n: number; all: boolean }[] = [], small: typeof big = [];
  list.forEach((a) => { const to = a.level === 'info' ? small : big, same = to.find((x) => x.a.msg.key === a.msg.key && x.a.level === a.level && say(x.a.msg) === say(a.msg) && (a.level === 'info' || x.a.day === a.day)); if (same) { same.n++; same.all ||= same.a.region !== a.region && same.a.day === a.day; } else to.push({ a, n: 1, all: false }); });
  const line = ({ a, n, all }: (typeof big)[number], i: number, k: string) => `<li class="${a.level}"><small>${a.level === 'info' ? '' : `<b>${t(K('level.' + a.level))}</b> · `}${dateName(a.day)} · ${all ? t('nx.every') : regionName(a.region)}${n > 1 && !all ? ` · ${t('nx.times', { n })}` : ''}</small><br>${esc(say(a.msg))}${a.target ? ` <button class="link" data-k="al-${k}${i}" data-alert="${a.region}|${a.target.kind}|${a.target.id}">${t('a.show')}</button>` : ''}</li>`, ul = (l: typeof big, k: string) => `<ul class="alerts">${l.map((x, i) => line(x, i, k)).join('')}</ul>`;
  return `<h2>${t('a.title')}</h2>${list.length ? `${ul(big.slice(0, 5), 'a')}${big.length > 5 ? `<details class="fold" data-k="f-older"><summary>${t('nx.older', { n: big.length - 5 })}</summary>${ul(big.slice(5), 'b')}</details>` : ''}${small.length ? `<details class="fold" data-k="f-small" ${big.length ? '' : 'open'}><summary>${t('nx.small', { n: small.length })}</summary>${ul(small, 'c')}</details>` : ''}` : `<p>${t('a.empty')}</p>`}
    <label class="inline">${t('a.pauseAt')} <select data-k="pauseAt" data-s="pauseAt">${(['info', 'warning', 'critical'] as AlertLevel[]).map((x) => `<option value="${x}" ${x === st.pauseAt ? 'selected' : ''}>${t(K('a.' + x))}</option>`).join('')}</select></label>`;
}

// ---- details ----
export function inspect(v: View, err: string) {
  const s = v.sel!, body = s.kind === 'service' ? serviceView(v, v.game.service(s.id)!, err) : s.kind === 'station' ? stationView(v, s.id) : edgeView(v, s.id);
  return `<button class="x" data-a="close" data-k="close">${t('d.close')}</button>${body}`;
}
function conditionRows(items: [string, Condition | null][]) { return items.filter(([, c]) => c).map(([k, c]) => row(k, conditionText(c!), 'invented')).join(''); }

function stationView(v: View, id: string) {
  const g = v.game, s = g.graph.stations.get(id)!, on = g.state.regions[s.region].boardings[id] ?? (g.state.day === 0 && s.playable ? g.forecast(s.region).demand.boardings[id] : 0), kind = t(s.kind === 'halt' ? 'st.halt' : 'st.station');
  const calls = g.services(s.region).filter((x) => x.stops.includes(id)), passenger = calls.some((x) => x.status === 'running' && !STOCK[x.stock].freight);
  return `<h2>${esc(s.name)}</h2><p>${s.district ? t('st.in', { kind, district: esc(s.district), state: esc(s.state) }) : kind}</p><table data-short="3">
    ${row(t('d.status'), t(K('status.' + s.status)), s.src.status)}
    ${s.playable && s.status === 'open' ? row(t('st.boardings'), on ? riders(on) : t('st.none'), on ? 'estimated' : undefined) : ''}
    ${([1, 3, 8] as const).map((km) => row(t('st.pop', { km }), int(s[`pop${km}`]), s.src.population)).join('')}
    ${s.playable ? row(t('st.pass'), t(s.loop ? 'yes' : 'no'), s.src.loop) : ''}
    ${s.playable && s.status === 'open' ? conditionRows([[t('st.condition'), g.state.stationCondition[id] ?? null]]) : ''}</table>
    ${s.playable && s.status === 'open' ? `<div class="row"><button class="main" data-a="plan" data-k="plan">${t('sp.open')}</button></div>` : ''}
    ${passenger ? tripView(v, id) : ''}${placePart(v, id)}${lastPart(v, id)}
    ${!s.playable ? `<p class="note">${t('st.other')}</p>` : calls.length ? `<h3>${t('st.services')}</h3>${calls.map((x) => svcButton(v, x)).join('')}` : `<p class="note">${t('st.noTrains')}</p>`}`;
}
function tripView(v: View, from: string) {
  const g = v.game, region = g.graph.stations.get(from)!.region;
  const ids = [...new Set(g.services(region).filter((s) => s.status === 'running' && !STOCK[s.stock].freight).flatMap((s) => s.stops))].filter((x) => x !== from).map((x) => [x, stationName(g, x)]).sort((a, b) => a[1].localeCompare(b[1]));
  let out = '';
  if (v.tripTo && v.tripTo !== from) {
    const p = g.trip(from, v.tripTo);
    if (!p) out = `<p>${t('trip.none')}</p>`;
    else {
      const total = p.legs.reduce((a, l) => a + l.minutes, 0), fare = p.legs.reduce((a, l) => a + l.fare, 0), nm = (x?: string) => (x ? esc(stationName(g, x)) : '');
      out = `<p><b>${t('trip.total', { time: dur(total), fare: fixed(fare, 2) })}</b>. ${t('trip.share', { share: pct(p.share) })}</p>
        <table><thead><tr><th>${t('leg.h1')}</th><th class="n">${t('leg.h2')}</th><th class="n">${t('leg.h3')}</th></tr></thead>${p.legs.map((l) => `<tr><td>${t(K('leg.' + l.kind), { from: nm(l.from), to: nm(l.to) })}</td><td class="n">${dur(l.minutes)}</td><td class="n">${dur(l.felt)}</td></tr>`).join('')}</table>
        <p><span class="why">${t('trip.why', { rail: dur(p.felt), road: dur(p.roadFelt) })}</span> ${tag('estimated')}</p>`;
    }
  }
  return `<h3>${t('trip.title')}</h3><label class="inline">${t('trip.to')} <select data-k="tripTo" data-s="tripTo"><option value="">${t('trip.choose')}</option>${ids.map(([x, n]) => `<option value="${x}" ${x === v.tripTo ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>${out}`;
}
export const routeEdges = (g: Game, s: ServiceSpec) => [...new Set(g.graph.routeVia(s.stops, wayOf(s.stock))?.steps.map((x) => x.edge.id) ?? [])];
function edgeView(v: View, id: string) {
  const g = v.game, e = g.graph.edges.get(id)!, name = (n: string) => { const x = g.graph.stationAtNode.get(n); return x ? stationName(g, x) : null; };
  const a = name(e.a), b = name(e.b), users = e.playable ? g.services(e.region).filter((s) => routeEdges(g, s).includes(id)) : [], c = g.state.edgeCondition[id];
  if (e.system === 'road' || e.system === 'cable') return `<h2>${t(e.system === 'cable' ? 'line.cable' : 'line.coach')}</h2><p>${a && b ? t('line.between', { a: esc(a), b: esc(b) }) : ''}</p><table>${row(t('line.length'), t('u.km', { n: fixed(e.km, 1) }), e.src.km)}${row(t('line.limit'), t('u.kmh', { n: e.maxKmh ?? 0 }), 'estimated')}</table>${users.length ? `<h3>${t('line.services')}</h3>${users.map((s) => svcButton(v, s)).join('')}` : ''}`;
  return `<h2>${esc(e.line || t('line.unnamed'))}</h2><p>${a && b ? t('line.between', { a: esc(a), b: esc(b) }) : a || b ? t('line.next', { a: esc(a || b) }) : t('line.junctions')}</p><table data-short="3">
    ${row(t('d.status'), t(K('status.' + e.status)), e.src.status)}${row(t('line.length'), t('u.km', { n: fixed(e.km, 1) }), e.src.km)}${row(t('line.track'), t(e.tracks === 4 ? 'line.four' : e.tracks === 2 ? 'line.double' : 'line.single'), e.src.tracks)}
    ${row(t('line.wire'), t(K('pw.k.' + powerOf(e))), powerOf(e) === 'dc750' ? 'estimated' : e.src.electrified)}${row(t('line.gauge'), e.gaugeMm ? `${int(e.gaugeMm)} mm` : t('line.unknown'), e.gaugeMm ? e.src.gaugeMm : undefined)}
    ${row(t('line.limit'), e.maxKmh ? t('u.kmh', { n: e.maxKmh }) : t('line.noLimit'), e.maxKmh ? e.src.maxKmh : undefined)}${e.playable && e.status === 'open' ? row(t('line.use'), t(K('line.' + e.use)), e.src.use) : ''}</table>
    ${!e.playable ? `<p class="note">${t('line.other')}</p>` : e.status !== 'open' ? `<p class="note">${t('line.later')}</p>` : ''}
    ${c ? `<h3>${t('line.condition')}</h3><table>${conditionRows([[t('part.track'), c.track], [t('part.signals'), c.signals], [t('part.wire'), c.wire], [t('part.bridges'), c.bridges]])}</table>${trackForm(v, id)}${quadPart(g, id)}${powerPart(g, id)}${workForm(v, id)}` : ''}
    ${users.length ? `<h3>${t('line.services')}</h3>${users.map((s) => svcButton(v, s)).join('')}` : ''}`;
}
/** Every open station on the way, with a tick where the train stops. The two ends are fixed. */
function stopsForm(g: Game, s: ServiceSpec) {
  const all = possibleStops(g, s.stops); if (all.length < 3) return `<p>${s.stops.map((x) => esc(stationName(g, x))).join(', ')}</p>`;
  return `<form id="stops" class="stops">${all.map((id) => { const end = id === s.stops[0] || id === s.stops[s.stops.length - 1]; return `<label class="check"><input type="checkbox" name="stop" value="${id}" ${s.stops.includes(id) ? 'checked' : ''} ${end ? 'disabled' : ''}> ${esc(stationName(g, id))}</label>`; }).join('')}<div class="row"><button>${t('e.saveStops')}</button></div></form>`;
}
export const stockOptions = (cur: StockId, freight: boolean, wide = false) => (Object.keys(STOCK) as StockId[]).filter((k) => STOCK[k].freight === freight && (k !== 'cabin' && cur !== 'cabin' || k === cur) && (!STOCK[k].gauge || wide || k === cur)).map((k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${stockName(k)}</option>`).join('');
function serviceView(v: View, s: ServiceSpec, err: string) {
  const g = v.game, m = g.state.regions[s.region].reports.at(-1)?.byService[s.id], fr = STOCK[s.stock].freight, f = g.forecast(s.region), d = f.demand.services[s.id], c = f.shape[s.id], fare = g.fare(s), on = s.status === 'running';
  const live = v.live?.filter((x) => x.service === s.id);
  return `<h2>${esc(serviceName(g, s))}</h2>${s.hasNote && s.src.trips !== 'invented' && s.src.status !== 'invented' ? `<p class="why">${t(K('note.' + s.id))}</p>` : ''}
    <table data-short="4">${row(t('d.status'), t(on ? 'd.running' : 'd.pausedState'))}${row(t('d.distance'), t('u.km', { n: Math.round(g.graph.routeVia(s.stops, wayOf(s.stock))?.km ?? 0) }))}${row(t('d.stops'), String(s.stops.length), s.src.stops)}
    ${c ? row(t('d.time'), dur(c.tripMin), 'estimated') + (c.heldMin >= 1 ? row(t('d.held'), dur(c.heldMin), 'estimated') : '') + row(t('d.sets'), String(c.sets), 'estimated') : ''}
    ${!fr && d && on ? row(t('d.ridersNow'), riders(now(v, s)), 'estimated') + row(t('d.ridersGoal'), riders(d.riders), 'estimated') + row(t('d.busiest'), t('d.ofCap', { n: int(d.peakLoad), cap: STOCK[s.stock].capacity }), 'estimated') : ''}
    ${m ? row(t('d.onTime'), pct(m.onTime), 'estimated') + row(t('d.delay'), t('u.min', { m: fixed(m.delayMin, 1) }), 'estimated') + row(t(fr ? 'd.freight' : 'd.fares'), rm(m.fares)) + row(t('d.cost'), rm(m.cost)) : ''}</table>
    ${live ? `<h3 data-open>${t('d.now')}</h3>${live.length ? `<ul class="plain">${live.map((x) => `<li>${t('d.toward', { to: esc(stationName(g, s.stops[x.up ? 0 : s.stops.length - 1])) })}: ${x.late > 5 ? `<b class="neg">${t('d.late', { n: Math.round(x.late) })}</b>` : t('d.ontime')}</li>`).join('')}</ul>` : `<p>${t('d.nowNone')}</p>`}` : ''}
    ${on && g.shortOf(s.id) > 0 ? `<p class="neg">${t('d.short', { n: pct(g.shortOf(s.id)) })}</p>` : ''}
    ${err ? `<p class="error" role="alert">${esc(err)}</p>` : ''}
    <h3 data-open>${t('e.title')}</h3><form class="grid" id="edit">
      <label>${t('e.trips')} ${s.src.trips === 'invented' ? '' : tag(s.src.trips)}<input name="trips" type="number" min="1" max="${TIMETABLE.sampleTripsMax}" value="${s.tripsPerDay}" required></label>
      <label class="wide">${t('e.stock')}<select name="stock">${stockOptions(s.stock, fr, s.region === 'sarawak')}</select></label>
      <details class="wide more" data-k="f-form"><summary>${t('nx.form')}</summary><div class="grid">
      <label>${t('e.first')}<input name="first" type="time" value="${hhmm(s.firstDep)}" required></label><label>${t('e.last')}<input name="last" type="time" value="${hhmm(s.lastDep)}" required></label>
      ${fare ? `<label>${t('e.base')} ${tag(fare.src)}<input name="base" type="number" step="0.1" min="0" max="${FARE_LIMITS.baseMax}" value="${fare.base}" required></label><label>${t('e.perKm')}<input name="perkm" type="number" step="0.005" min="0" max="${FARE_LIMITS.perKmMax}" value="${fare.perKm}" required></label>` : ''}
      ${fr ? '' : `<label>${t('e.cars')}<input name="cars" type="number" min="2" max="12" value="${s.cars ?? STOCK[s.stock].cars}" required></label>`}${!fr && g.has('peak') ? `<label>${t('e.peak')}<input name="peak" type="number" min="0" max="20" value="${s.peakExtra ?? 0}"></label>` : ''}${fare && g.has('offPeak') ? `<label>${t('e.offPeak')}<input name="offpeak" type="number" min="0" max="50" value="${Math.round((fare.offPeak ?? 0) * 100)}"></label>` : ''}
      ${!fr && g.has('pass') ? `<label class="check wide"><input name="pass" type="checkbox" ${s.pass ? 'checked' : ''}> ${t('e.pass')}</label>` : ''}${g.has('priority') ? `<label class="check wide"><input name="priority" type="checkbox" ${s.priority ? 'checked' : ''}> ${t('e.priority')}</label>` : ''}
      </div></details><p class="wide note" id="preview" aria-live="polite"></p><div class="wide row act"><button class="main">${t('e.save')}</button><button type="button" data-a="toggle">${t(on ? 'e.pause' : 'e.restart')}</button>${s.category === 'own' ? `<button type="button" data-a="delete">${t('e.delete')}</button>` : ''}</div></form>
    <p class="why">${t('e.cost', { cost: rm(COSTS.changeServiceFee) })}</p>${saveBoard(g, s.id)}${supportPart(g, s)}${patternPart(g, s)}${s.fare ? `<label class="check"><input type="checkbox" data-s="mine" data-id="${s.id}" data-k="mine" ${s.hands ? 'checked' : ''}> ${t('hp.mine')}</label>` : ''}
    <h3>${t('d.stops')}</h3>${fr ? `<p>${s.stops.map((x) => esc(stationName(g, x))).join(', ')}</p>` : stopsForm(g, s)}`;
}
