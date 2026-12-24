/** The Factory tab. */
import { MAKER_CAST } from '../data/cast';
import { face } from './talk';
import { STOCK } from '../config/balance';
import { MAKERS, PRICE } from '../config/m6';
import { BIDS7, DESIGN7, JOINS, JOINT, MAKE, SITE, SITES7, STAGES, STEADY, SUPPLIERS, TYPES7, WORKSHELP, type JointId, type WorksStage } from '../config/m7';
import { dateName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { backlog, bidFor, buyOut, buyoutCost, canMake, cannotBuild, carCost, grantFor, growSupplier, join, learn, localContent, madeAll, madeQuality, moveJob, needsOf, nextStage, partnerSaysNo, profitOf, roomFor, setMargin, setPeople, setPrice, setSteady, setWorksHelp, stageCost, stageShare, startDesign, stationOf, suppliersReady, takeWork, techOf, winChance } from '../sim/factory';
import { dearer, fx, makerOf } from '../sim/fleet';
import type { Game, Result } from '../sim/game';
import { live, propose } from '../sim/projects';
import type { RegionId, StockId, WorksBook } from '../sim/types';
import { esc, fixed, int, pct, rm, signedRm, tag } from './dom';
import { bar, btn } from './panels';
import { stockName, type View } from './views';

const K = (k: string) => k as TextKey, row = (a: string, b: string) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`;
const part = (id: string, title: string, body: string, open = false) => `<details class="card" data-k="wk-${id}" ${open ? 'open' : ''}><summary><b>${title}</b></summary>${body}</details>`;
/** What is being put together on this tab. */
export interface WorksPlan { type: StockId; focus: string[] }
export const firstWorks = (): WorksPlan => ({ type: 'shuttleDmu', focus: [] });

export function worksAct(g: Game, r: RegionId, [what, a = '', b = '']: string[], plan: WorksPlan): Result {
  switch (what) {
    case 'build': return propose(g, 'works', [b], undefined, { works: +a as WorksStage });
    case 'join': return join(g, a, b as JointId);
    case 'buyout': return buyOut(g);
    case 'people': return setPeople(g, +a);
    case 'first': return moveJob(g, a);
    case 'take': return takeWork(g, a);
    case 'bid': return bidFor(g, a, b);
    case 'supplier': return growSupplier(g, a);
    case 'design': return startDesign(g, plan.focus);
    case 'steady': return setSteady(g, r, plan.type, +a);
    case 'margin': return setMargin(g, +a);
    case 'help': return setWorksHelp(g, a === '1');
    default: return g.no('gone');
  }
}
const word = (n: number) => { const i = n > 0.72 ? 3 : n > 0.45 ? 2 : 1; return `${'●'.repeat(i)}${'○'.repeat(3 - i)} ${t(K('wk.r' + i))}`; };
const needs = (g: Game, stage: WorksStage) => `<h4>${t('wk.needs')}</h4><ul class="steps">${needsOf(g, stage).map((n) => `<li class="${n.ok ? 'done' : ''}"><span aria-hidden="true">${n.ok ? '✓' : '○'}</span> ${t(K('wn.' + n.key), { need: int(n.need), now: int(n.now), name: n.name ? t(K('sk.' + n.name)) : '' })}${n.ok ? ` <span class="sr">(${t('qs.past')})</span>` : ''}</li>`).join('')}</ul>`;
const money = (g: Game, stage: WorksStage, at: string) => row(t('wk.whole'), rm(stageCost(g, stage, at))) + row(t('wk.grant'), pct(grantFor(g, at))) + row(t('wk.yours'), `<b>${rm(stageCost(g, stage, at) * (1 - stageShare(g, stage, at)))}</b>`);

function partnerPart(g: Game) {
  const f = g.state.factory; if (f.stage < 2) return ''; const m = makerOf(f.partner);
  if (m && f.stage > 2) return `<p>${t('wk.with', { name: esc(m.name), n: pct(f.share) })}</p>${f.share < 1 && f.stage >= 5 ? btn('wk|buyout', t('wk.buyout', { n: rm(buyoutCost(g)) })) : ''}`;
  if (f.stage > 2) return '';
  return `<h4>${t('wk.partner')}</h4><p><span class="why">${t('wk.partnerWhy')}</span> ${tag('invented')}</p>${m ? `<p>✓ ${t('wk.with', { name: esc(m.name), n: pct(f.share) })}</p>` : ''}${MAKERS.map((x) => `<details class="card" data-k="join-${x.id}"><summary>${face(MAKER_CAST[x.id].look, f.partner === x.id ? 'glad' : 'calm', 44)} <b>${esc(x.name)}</b> <small>${MAKER_CAST[x.id].name}</small></summary>${JOINS[x.id].map((j) => `${btn(`wk|join|${x.id}|${j}`, `<b>${t(K('wj.' + j))}</b><small>${t('wj.about', { fee: `${fixed(JOINT[j].fee * 100, 1)}%`, teach: pct(JOINT[j].teach) })}${JOINT[j].share < 0.5 ? ' ' + t('wj.control') : ''}</small>`, { cls: 'choice', pressed: f.partner === x.id && f.joint === j })}`).join('')}</details>`).join('')}`;
}
function nextPart(g: Game) {
  const f = g.state.factory, s = nextStage(g), busy = live(g).find((p) => p.kind === 'works'); if (busy) return `<p>${t('wk.going', { stage: t(K('ws.' + busy.works)) })}</p>`; if (!s) return '';
  const base = `<p>${t(K('wd.' + s))}</p>${needs(g, s)}${s === 3 ? partnerPart(g) : ''}`, ok = (at: string) => cannotBuild(g, s, at) === null;
  if (f.site) return part('next', t('wk.next', { name: t(K('ws.' + s)) }), `${base}<table>${money(g, s, f.site)}${row(t('wk.days'), t('wk.dayN', { n: STAGES[s].days }))}</table>${btn(`wk|build|${s}|${f.site}`, t('wk.build'), { main: true, off: !ok(f.site) })}`, true);
  return part('next', t('wk.next', { name: t(K('ws.' + s)) }), `${base}<h4>${t('wk.where')}</h4><p class="why">${t('wk.whereWhy')} ${tag('invented')}</p>${SITES7.map((x) => { const id = stationOf(g, x.station); return `<details class="card" data-k="site-${id}"><summary><b>${esc(x.station)}</b> <small>${rm(stageCost(g, s, id) * (1 - stageShare(g, s, id)))}</small></summary><table>${money(g, s, id)}${row(t('wk.rail'), '✓')}${row(t('wk.land'), word(1.7 - x.land))}${row(t('wk.port'), word(x.port))}${row(t('wk.power'), word(x.power))}${row(t('wk.skills'), word(x.skills))}</table>${btn(`wk|build|${s}|${id}`, t('wk.buildAt', { name: esc(x.station) }), { main: true, off: !ok(id) })}</details>`; }).join('')}`, true);
}
const add = (list: WorksBook[]) => { const o = { income: 0, parts: 0, wages: 0, fixed: 0, fees: 0, other: 0 }; for (const b of list) for (const k of Object.keys(o) as (keyof typeof o)[]) o[k] += b[k]; return o; };
function booksPart(g: Game) {
  const f = g.state.factory, list = f.books.slice(-12); if (!list.length) return `<p>${t('wk.noYear')}</p>`; const y = add(list), profit = list.reduce((a, b) => a + profitOf(b), 0), top = Math.max(1, ...list.map((b) => Math.abs(profitOf(b))));
  return `<h4>${t('wk.year')}</h4><table>${row(t('wk.income'), rm(y.income))}${(['parts', 'wages', 'fixed', 'fees', 'other'] as const).map((k) => row(t(K('wk.' + k)), signedRm(-y[k]))).join('')}${row(`<b>${t('wk.profit')}</b>`, `<b class="${profit < 0 ? 'neg' : 'pos'}">${signedRm(profit)}</b>`)}${row(t('wk.cash'), rm(f.cash))}</table>
    <div class="columns" role="img" aria-label="${t('wk.profit')}: ${list.map((b) => signedRm(profitOf(b))).join(', ')}">${list.map((b) => `<i class="${profitOf(b) < 0 ? 'down' : ''}" style="height:${Math.max(4, (Math.abs(profitOf(b)) / top) * 44).toFixed(0)}px"></i>`).join('')}</div><p class="why"><small>${t('wk.cashWhy')}</small></p>`;
}
function hallsPart(g: Game) {
  const f = g.state.factory, room = roomFor(g), last = f.books.at(-1), soon = f.training.reduce((a, x) => a + x.n, 0), site = SITES7.find((s) => stationOf(g, s.station) === f.site), steps = [...new Set([Math.max(0, f.target - 40), Math.min(room, f.target + 40), Math.min(room, f.target + 120)])].filter((n) => n !== f.target);
  return `<p>${t('wk.people', { n: int(Math.floor(f.people)), room: int(room), more: soon ? t('wk.learning', { n: int(soon) }) : '' })}</p>${bar(f.people, room, t('wk.people', { n: int(Math.floor(f.people)), room: int(room), more: '' }))}
    <p>${t('wk.target')}: <b>${int(f.target)}</b></p><div class="row">${steps.map((n) => btn(`wk|people|${n}`, t('wk.set', { n }))).join('')}</div><p><small>${t('wk.peopleWhy', { wage: rm(MAKE.wage), d: Math.round(SITE.train[1] + (SITE.train[0] - SITE.train[1]) * (site?.skills ?? 0.5)), n: MAKE.layoff })}</small> ${tag('estimated')}</p>
    ${last ? `<p>${t('wk.used', { n: pct(last.used) })}</p>` : ''}${f.idle ? `<p class="neg">! ${t('wk.idle', { n: f.idle })}</p>` : ''}<p>${t('wk.made', { n: int(Math.floor(madeAll(g))), r: int(Math.floor(f.refurb)) })}</p>
    <table>${row(t('wk.know'), `${int(Math.floor(techOf(g)))} / 100`)}${f.stage >= 3 ? row(t('wk.localPart'), pct(localContent(g))) : ''}${row(`${t('wk.learnt')}: ${t('ws.2')}`, pct(learn(g, 'refurb')))}${f.stage >= 3 ? TYPES7.filter((x) => f.made[x]).map((x) => row(stockName(x), pct(learn(g, x)))).join('') : ''}</table>`;
}
function ordersPart(g: Game) {
  const f = g.state.factory; if (!f.jobs.length) return `<p>${t('wk.noOrders')}</p>`;
  return `<p>${t('wk.backlog', { n: Math.max(1, Math.round(backlog(g))) })}</p>${f.jobs.map((j, i) => `<article class="card"><p><b>${t(j.train ? 'wo.train' : K('wo.' + j.kind), { name: esc(j.name), n: int(j.n), type: stockName(j.type) })}</b><br><small>${t('wk.jobOf', { n: fixed(j.done, 1), all: int(j.cars), date: dateName(j.due) })}</small></p>${bar(j.done, j.cars, t('wk.jobOf', { n: fixed(j.done, 1), all: int(j.cars), date: dateName(j.due) }))}${i ? btn(`wk|first|${j.id}`, t('wk.first')) : ''}</article>`).join('')}`;
}
function workPart(g: Game) {
  const f = g.state.factory, cost = (x: (typeof f.offers)[number]) => (x.kind === 'export' ? carCost(g, x.type).total * x.cars : x.cars * MAKE.work.refurb * learn(g, 'refurb') * MAKE.wage + x.price * MAKE.refurbParts);
  return `${f.stage < 3 || madeAll(g) < BIDS7.minCars ? `<p><small>${t('wk.workFrom', { n: BIDS7.minCars })}</small></p>` : ''}${f.offers.length ? f.offers.map((o) => `<article class="card"><p><b>${t(K('wo.' + o.kind), { name: esc(o.name), n: int(o.n), type: stockName(o.type) })}</b><br><small>${t('wk.offer', { price: rm(o.price), cost: rm(cost(o)), date: dateName(o.until) })}</small></p>${o.bid ? `<p>${t('wk.waiting', { price: rm(o.bid.price), date: dateName(o.bid.day) })}</p>` : o.kind === 'refurb' ? btn(`wk|take|${o.id}`, t('wk.take')) : partnerSaysNo(g) ? `<p><small>${t('why.partnerNo', { name: esc(makerOf(f.partner)?.name ?? '') })}</small></p>` : `<div class="row col">${Object.keys(BIDS7.levels).map((l) => btn(`wk|bid|${o.id}|${l}`, `<b>${t(K('wb.' + l))}</b><small>${t('wk.chance', { price: rm(o.price * BIDS7.levels[l]), n: pct(winChance(g, o, l)) })}</small>`, { cls: 'choice' })).join('')}</div>`}</article>`).join('') : `<p>${t('wk.noWork')}</p>`} ${tag('invented')}`;
}
function pricePart(g: Game, plan: WorksPlan) {
  const type = plan.type, k = STOCK[type], c = carCost(g, type), ask = setPrice(g, type), rivals = MAKERS.map((m) => PRICE[type]! * m.price * dearer(g) * fx(g, m.cur)), lo = Math.min(...rivals), hi = Math.max(...rivals), f = g.state.factory;
  return `<label>${t('fl.type')} <select data-s="wtype" data-k="wtype">${TYPES7.map((x) => `<option value="${x}" ${x === type ? 'selected' : ''}>${stockName(x)}</option>`).join('')}</select></label>
    <table>${row(t('wk.parts'), rm(c.parts * k.cars))}${row(t('wk.wages'), rm(c.wages * k.cars))}${row(t('wk.fixed'), rm(c.fixed * k.cars))}${row(t('wk.fees'), rm(c.fee * k.cars))}${row(`<b>${t('wk.perSet')}</b>`, `<b>${rm(c.total * k.cars)}</b>`)}${row(t('wk.ask'), `<b>${rm(ask)}</b>`)}${row(t('wk.faultsNow'), pct(madeQuality(g, type).faults))}</table>
    <p>${t('wk.against', { lo: rm(lo), hi: rm(hi) })} <b class="${ask > hi ? 'neg' : ''}">${ask < lo ? '✓ ' + t('wk.cheaper') : ask > hi ? '! ' + t('wk.dearer') : t('wk.between')}</b> ${tag('estimated')}</p>
    <p>${t('wk.margin')}</p><div class="row" role="group" aria-label="${t('wk.margin')}">${[0, 0.03, 0.06, 0.1].map((m) => btn(`wk|margin|${m}`, pct(m), { pressed: Math.abs(f.margin - m) < 1e-6 })).join('')}</div><p><small>${t('wk.howOrder')} ${t('fl.ownShop')}</small></p>
    <h4>${t('wk.steady')}</h4><p class="why">${t('wk.steadyWhy')}</p>${f.steady ? `<p>✓ ${t('wk.steadyOn', { n: f.steady.n, type: stockName(f.steady.type), date: dateName(f.steady.next) })}</p>${btn('wk|steady|0', t('wk.steadyStop'))}` : `<div class="row">${STEADY.sets.map((n) => btn(`wk|steady|${n}`, t('wk.steadyGo', { n }), { off: !canMake(g, type) })).join('')}</div>`}`;
}
const supplierPart = (g: Game) => { const f = g.state.factory, ready = suppliersReady(g); return `<p><span class="why">${t('wk.supWhy')}</span> ${tag('invented')}</p>${Object.entries(SUPPLIERS).map(([id, s]) => { const x = f.suppliers[id]; return `<article class="card"><p><b>${t(K('sup.' + id))}</b><br><small>${t('wk.supOf', { part: pct(s.part), cost: rm(s.cost * f.share), d: s.days })}</small></p>${x ? `<p>${ready.includes(id) ? '✓ ' + t('wk.supOn', { n: pct(Math.min(1, x.cars / MAKE.ripeCars)) }) : t('wk.supSoon', { date: dateName(x.due) })}</p>` : f.stage >= s.from ? btn(`wk|supplier|${id}`, t('wk.supGo')) : `<p><small>${t('why.worksStage', { n: s.from })}</small></p>`}</article>`; }).join('')}`; };
function designPart(g: Game, plan: WorksPlan) {
  const d = g.state.factory.design; if (d) return `<p>${d.done ? '✓ ' + t('wk.designOk', { what: d.focus.map((x) => t(K('wf.' + x))).join(', ') }) : t('wk.designOn', { date: dateName(d.due) })}</p>`;
  return `<p>${t('wk.designWhy', { d: DESIGN7.days, cost: rm(DESIGN7.cost * g.state.factory.share) })} ${tag('invented')}</p>${Object.keys(DESIGN7.focus).map((x) => `<label class="check"><input type="checkbox" data-s="wfocus" data-id="${x}" data-k="wfocus-${x}" ${plan.focus.includes(x) ? 'checked' : ''}> ${t(K('wf.' + x))}</label>`).join('')}${btn('wk|design', t('wk.designGo'), { main: true, off: plan.focus.length !== DESIGN7.picks })}`;
}
export function worksTab(v: View) {
  const g = v.game, f = g.state.factory, plan = v.worksPlan;
  return `<h2>${t('wk.title')}</h2><p class="why">${t('wk.intro', { name: esc(makerOf('own')!.name) })} ${t('wk.honest')}</p><p><b>${t('wk.stageNow', { n: Math.max(1, f.stage), name: t(K('ws.' + Math.max(1, f.stage))) })}</b></p>${bar(Math.max(1, f.stage), 6, t('wk.stageNow', { n: Math.max(1, f.stage), name: t(K('ws.' + Math.max(1, f.stage))) }))}
    ${f.stage ? `<label class="check"><input type="checkbox" data-s="whelp" data-k="whelp" ${g.state.help.works ? 'checked' : ''}> <span><b>${t('wk.manager')}</b><br><small>${t('wk.managerD', { n: rm(WORKSHELP.perMonth) })}</small></span></label>${f.stage > 2 ? partnerPart(g) : ''}` : ''}
    ${nextPart(g)}${f.stage ? `${part('books', t('wk.books'), booksPart(g))}${part('halls', t('wk.halls'), hallsPart(g))}${part('orders', t('wk.orders'), ordersPart(g))}${part('work', t('wk.work'), workPart(g))}` : ''}${f.stage >= 3 ? part('price', t('wk.price'), pricePart(g, plan)) : ''}${f.stage >= 4 ? part('sup', t('wk.suppliers'), supplierPart(g)) : ''}${f.stage >= 6 ? part('design', t('wk.design'), designPart(g, plan)) : ''}`;
}
