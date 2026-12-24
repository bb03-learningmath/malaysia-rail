/** The parts of the Trains tab about owning trains: orders, used and hired trains, depots, crews, road vehicles and the power supply. */
import { STOCK } from '../config/balance';
import { BUSYARD, CARS6, CREW, DEAL6, DEPOT, FLEETHELP, LEASE, ORDER, PEOPLE, PRICE, ROAD, SPECS, TERMS, USED, VOLT, type RoadKind } from '../config/m6';
import { dateName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { ageOf, bestBid, buyCars, buyUsed, crewNeed, depotTrains, dropOrder, fleetPerMonth, fx, growDepot, hireCrew, hireTrains, lateFee, makerOf, pickBid, refitCost, refitTrain, roomOf, sellTrain, setCheck, setFleet, sign, startOrder, techsNeeded, termsNeed, termsPrice, tooHeavy, trainGrant, training, usedOffers, useOption, valueOf, wholeLife, appoint, holds } from '../sim/fleet';
import type { Game, Result } from '../sim/game';
import { levelOf } from '../sim/progress';
import { loads, wireIn } from '../sim/power';
import type { Order, RegionId, StockId } from '../sim/types';
import { ANSWERS, OUTAGE, type OutageAnswer } from '../config/m8';
import { billOf, buyRoad, fixTariff, growYard, roadNeed, roadOwned, lender, outageSlow, solarSaves, tariff, voltWork } from '../sim/volt';
import { DESIGNS, JOINT_ORDER, RESTORE } from '../config/m10';
import { designOf, fitNew, fitWork, partnerOf, partnersFor, restore, restoreCost, startCost, storedHere } from '../sim/museum';
import { fitTable, typesPart } from './museum';
import { esc, fixed, int, pct, rm, tag } from './dom';
import { MAKER_CAST, STAFF_CAST, SURVEYOR } from '../data/cast';
import { face, talk } from './talk';
import { bar, btn } from './panels';
import { stationName, stockName, type View } from './views';

const K = (k: string) => k as TextKey;
export interface FleetPlan { type: StockId; n: number; options: string[]; terms: string[]; model?: string; joint?: string }
export const firstPlan = (): FleetPlan => ({ type: 'shuttleDmu', n: 4, options: [], terms: ['penalty', 'warranty'] });
const stages = ['spec', 'tender', 'bids', 'talks', 'build', 'ship', 'test'];
const types = (g: Game, r: RegionId) => (Object.keys(PRICE) as StockId[]).filter((x) => !tooHeavy(g, r, x) && (!STOCK[x].electric || wireIn(g, r)));
const row = (a: string, b: string) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`;
const check = (what: string, id: string, on: boolean, text: string, more = '') => `<label class="check"><input type="checkbox" data-s="${what}" data-id="${id}" data-k="${what}-${id}" ${on ? 'checked' : ''}> <span>${text}${more ? `<small class="why">${more}</small>` : ''}</span></label>`;
const part = (id: string, title: string, body: string, open = false) => `<details class="card" data-k="fl-${id}" ${open ? 'open' : ''}><summary><b>${title}</b></summary>${body}</details>`;

/** One command from a button in these panels. */
export function fleetAct(g: Game, r: RegionId, [what, a = '', b = '']: string[], plan: FleetPlan): Result {
  switch (what) {
    case 'order': return startOrder(g, r, plan.type, plan.n, plan.options.filter((x) => (x !== 'regen' || STOCK[plan.type].electric) && !((plan.joint || plan.model) && x === 'custom')), { model: plan.joint ? undefined : plan.model, joint: plan.joint });
    case 'bid': return pickBid(g, a, b);
    case 'sign': return sign(g, a, plan.terms);
    case 'drop': return dropOrder(g, a);
    case 'more': return useOption(g, +a);
    case 'used': return buyUsed(g, r, a, b !== 'must');
    case 'store': return restore(g, a);
    case 'hire': return hireTrains(g, r, plan.type, +a);
    case 'refit': return refitTrain(g, a);
    case 'sell': return sellTrain(g, a);
    case 'depot': return growDepot(g, a);
    case 'check': return setCheck(g, r, +a as 0);
    case 'crew': return hireCrew(g, r, a as 'driver', +b);
    case 'post': return appoint(g, a as 'fleet', b);
    case 'cars': return buyCars(g, r, a as 'wagon', +b);
    case 'road': return buyRoad(g, a as RoadKind, +b);
    case 'yard': return growYard(g);
    case 'volt': return voltWork(g, a as 'solar', b);
    case 'tariff': return fixTariff(g);
    default: return g.no('gone');
  }
}
export const fleetSwitch = (g: Game, id: string, on: boolean): Result => { if (id === 'spares') { g.state.fleet.road.spares = on; g.choice(); return { ok: true }; } return setFleet(g, id as 'hire', on); };

const firstRow = (g: Game, o: Order) => { const n = startCost(g, o.region, { type: o.type, maker: o.maker, model: o.model, design: o.maker === 'own' && !!g.state.factory.design?.done }); return n ? row(t('ty.new'), rm(n)) : ''; };
function bids(g: Game, o: Order, v: View) {
  const best = bestBid(o), of = (b: Order['bids'][number]) => wholeLife(o.type, o.options, b, 30, o.model);
  const table = `<table class="offers"><thead><tr>${o.bids.map((b) => `<th scope="col">${face(MAKER_CAST[b.maker].look, 'calm', 52)}<br>${esc(makerOf(b.maker)!.name)}</th>`).join('')}</tr></thead>
    ${([['fl.price', (b) => rm(b.price)], ['fl.time', (b) => t('fl.months', { n: Math.round(b.days / 30.4) })], ['fl.life', (b) => t('fl.years', { n: makerOf(b.maker)!.life })], ['fl.wPrice', (b) => rm(of(b).price)], ['fl.wEnergy', (b) => rm(of(b).energy)], ['fl.wKeep', (b) => rm(of(b).keep)], ['fl.wFaults', (b) => rm(of(b).faults)], ['fl.whole', (b) => `<b>${rm(of(b).total)}</b>${b === best ? ` ✓ ${t('fl.lowest')}` : ''}`]] as [string, (b: Order['bids'][number]) => string][]).map(([k, f]) => `<tr class="what"><th colspan="${o.bids.length}" scope="colgroup">${t(K(k))}</th></tr><tr>${o.bids.map((b) => `<td>${f(b)}</td>`).join('')}</tr>`).join('')}</table><p class="why"><small>${t('fl.wholeWhy')}</small> ${tag('invented')}</p>`;
  const choose = `<div class="row">${o.bids.map((b) => btn(`fl|bid|${o.id}|${b.maker}`, t('fl.pick', { name: esc(makerOf(b.maker)!.name) }), { pressed: o.maker === b.maker })).join('')}</div>`;
  if (o.stage !== 'talks') return table + choose;
  if (o.maker === 'own') { const b = o.bids.find((x) => x.maker === 'own')!, share = trainGrant(g, o.type); return `${table}${choose}<p>${t('fl.ownTerms')}</p><table>${row(t('fl.all', { n: o.n }), rm(b.price * o.n))}${row(t('fl.grant'), pct(share))}${row(t('fl.deposit'), rm(b.price * o.n * ORDER.pay[0] * (1 - share)))}${firstRow(g, o)}</table>${btn(`fl|sign|${o.id}`, t('fl.sign'), { main: true })}`; }
  const b = o.bids.find((x) => x.maker === o.maker)!, need = termsNeed(v.fleetPlan.terms), price = termsPrice(b.price, v.fleetPlan.terms), share = trainGrant(g, o.type), m = makerOf(o.maker)!, known = m.bend + holds(g, 'talks');
  return `${table}${choose}<h4>${t('fl.terms', { name: esc(m.name) })}</h4>${talk(MAKER_CAST[m.id], esc(m.name), t(need > known + 2 ? 'fl.sayNo' : need > known ? 'fl.sayHard' : 'fl.sayYes'), need > known + 2 ? 'cross' : need > known ? 'unsure' : 'glad')}<p><small>${t('fl.termsWhy', { lo: known, hi: known + 2 })}</small></p>${Object.entries(TERMS).map(([k, x]) => check('fterm', k, v.fleetPlan.terms.includes(k), t(K('ft.' + k), { cur: m.cur }), `${t(K('ftd.' + k), { n: DEAL6.longWarranty, y: DEAL6.careYears, cur: m.cur })} ${t('fl.termCost', { p: (x.price > 0 ? '+' : '−') + (Math.abs(x.price) * 100).toFixed(1) + '%', n: x.need })}`)).join('')}
    <table>${row(t('fl.asked'), `<b>${need}</b>`)}${row(t('fl.each'), rm(price))}${row(t('fl.all', { n: o.n }), rm(price * o.n))}${row(t('fl.grant'), pct(share))}${row(t('fl.deposit'), rm(price * o.n * ORDER.pay[0] * (1 - share)))}${firstRow(g, o)}${row(t('fl.rate', { cur: m.cur }), fixed(fx(g, m.cur) * 100, 1))}</table>
    ${btn(`fl|sign|${o.id}`, t('fl.sign'), { main: true })}${o.refused ? `<p class="note">${t('fl.refused', { n: DEAL6.rounds - o.refused })}</p>` : ''}`;
}
function orderCard(v: View, o: Order) {
  const g = v.game, i = stages.indexOf(o.stage), m = makerOf(o.maker);
  return `<article class="card" data-k="order-${o.id}"><h4>${t('fl.orderOf', { n: o.n, type: stockName(o.type) })}</h4><p>${t('fl.stage', { i: i + 1, all: stages.length, stage: t(K('fs.' + o.stage)) })}${['bids', 'talks'].includes(o.stage) ? '' : ` <small>${t('fl.left', { n: o.left })}</small>`}</p>${bar(i + 1, stages.length, t(K('fs.' + o.stage)))}
    ${o.model ? `<p>${t('fl.designOf', { name: esc(designOf(o.model)!.name) })}</p>` : ''}${o.joint ? `<p>${o.jointLeft ? '! ' : ''}${t(o.jointLeft ? 'fl.jointOff' : 'fl.jointOn', { name: esc(partnerOf(o.joint)!.name) })}</p>` : ''}${o.stage === 'bids' || o.stage === 'talks' ? bids(g, o, v) : ''}${m && !['bids', 'talks', 'tender'].includes(o.stage) ? `<table>${row(t('fl.builder'), esc(m.name))}${row(t('fl.paid'), `${rm(o.paid)} / ${rm(o.price * o.n)}`)}${row(t('fl.granted'), rm(o.granted))}${row(t('fl.due'), dateName(o.due))}${lateFee(o, g.state.day) ? row(t('fl.fee'), rm(lateFee(o, g.state.day))) : ''}</table>` : ''}
    <details data-k="drop-${o.id}"><summary>${t('fl.dropAsk')}</summary><p>${t(o.paid ? 'fl.dropPaid' : 'fl.dropFree', { n: rm(o.paid - o.granted) })}</p>${btn(`fl|drop|${o.id}`, t('fl.drop'))}</details></article>`;
}
function buyPart(v: View) {
  const g = v.game, r = v.region, p = v.fleetPlan, list = types(g, r), type = list.includes(p.type) ? p.type : list[0], k = STOCK[type], open = levelOf(g.state.player.xp).level >= ORDER.minLevel || g.state.player.sandbox, price = PRICE[type]!;
  const designs = DESIGNS.filter((x) => x.type === type), mates = partnersFor(g, type), model = designs.some((x) => x.id === p.model) ? p.model : undefined, joint = mates.some((x) => x.id === p.joint) ? p.joint : undefined, choice = (f: string, label: string, none: string, list: [string, string][], cur?: string) => `<label class="block">${label} <select data-s="fplan" data-f="${f}" data-k="fplan-${f}"><option value="">${none}</option>${list.map(([x, n]) => `<option value="${x}" ${x === cur ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
  return `<label>${t('fl.type')} <select data-s="fplan" data-f="type" data-k="fplan-type">${list.map((x) => `<option value="${x}" ${x === type ? 'selected' : ''}>${stockName(x)}</option>`).join('')}</select></label>
    <p>${t('fl.about', { cars: k.cars, m: int(k.cars * k.carM), axle: k.axleLoadT, gauge: int(k.gauge ?? 1000), kmh: k.maxKmh })} ${t(k.electric ? 'fl.needsWire' : 'fl.diesel')}</p>
    <h4>${t('fl.new')}</h4><p>${t('fl.newWhy', { price: rm(price), lease: rm(k.leasePerMonth), keep: rm(k.keepPerMonth) })} ${tag('estimated')}</p>
    <label class="inline">${t('fl.sets')} <input type="number" min="1" max="${ORDER.max}" value="${p.n}" data-s="fplan" data-f="n" data-k="fplan-n"></label>
    ${designs.length && !joint ? choice('model', t('fl.design'), t('fl.designNone'), designs.map((x) => [x.id, esc(x.name)]), model) : ''}${mates.length ? choice('joint', t('fl.with'), t('fl.alone'), mates.map((x) => [x.id, t('fl.partner', { name: esc(x.name), n: x.n, gauge: int(x.gauge) })]), joint) : ''}${joint ? `<p><small>${t('fl.jointWhy', { d: JOINT_ORDER.spec })}</small> ${tag('invented')}</p>` : ''}
    ${Object.entries(SPECS).filter(([x]) => (x !== 'regen' || k.electric) && !((joint || model) && x === 'custom')).map(([x, s]) => check('fspec', x, p.options.includes(x), t(K('fo.' + x)), `${t(K('fod.' + x))} +${(s.price * 100).toFixed(1)}%`)).join('')}
    ${fitTable(fitNew(g, r, type, p.options.includes('tropical')))}${btn('fl|order', t('fl.start', { n: p.n }), { main: true, off: !open })}${open ? '' : `<p><small>${t('why.level', { n: ORDER.minLevel })}</small></p>`}
    <h4>${t('fl.term')}</h4><p>${t('fl.termWhy', { n: rm(k.leasePerMonth * LEASE.factor), full: rm(k.leasePerMonth), y: LEASE.years })}</p><div class="row">${[1, 2, 4].map((n) => btn(`fl|hire|${n}`, t('fl.hireN', { n }))).join('')}</div>
    <h4>${t('fl.used')}</h4><p><span class="why">${t('fl.usedWhy', { n: USED.days })}</span> ${tag('invented')}</p>${usedOffers(g, r).map((o) => `<article class="card"><p><b>${t('fl.orderOf', { n: o.n, type: stockName(o.type) })}</b><br><small>${t('fl.usedOf', { y: o.built, c: o.condition })}</small></p>${fitTable(o.fit)}${usedButtons(g, r, o)}</article>`).join('') || `<p>${t('fl.usedNone')}</p>`}
    ${storedHere(g, r).length ? `<h4>${t('fl.stored')}</h4><p class="why">${t('fl.storedWhy', { d: RESTORE.days })}</p>${storedHere(g, r).map((s) => `<article class="card"><p><b>${t('fl.orderOf', { n: s.n, type: stockName(s.type) })}</b><br><small>${t('fl.storedAt', { y: s.built, place: esc(s.from) })}</small></p>${btn(`fl|store|${s.id}`, t('fl.restore', { n: rm(restoreCost(g, s.id) + startCost(g, r, { type: s.type, maker: 'store' })) }))}</article>`).join('')} ${tag('invented')}` : ''}
    <h4>${t('fl.cars')}</h4><p class="why"><small>${t('fl.carsWhy')}</small></p><table>${(['wagon', 'coach'] as const).filter((c) => c === 'wagon' || r === 'peninsula').map((c) => `<tr><td><b>${t(K('fl.' + c))}</b><br><small>${t('fl.carsOwn', { n: g.state.fleet.cars[r][c], price: rm(CARS6[c].price), hire: rm(CARS6[c].hire) })}</small></td><td class="n">${btn(`fl|cars|${c}|6`, t('fl.plus', { n: 6 }))}</td></tr>`).join('')}</table>`;
}
function usedButtons(g: Game, r: RegionId, o: ReturnType<typeof usedOffers>[number]) {
  if (o.fit.some((l) => l.state === 'no')) return `<p><b>✕</b> ${t('fl.noFit')}</p>`; const first = startCost(g, r, { type: o.type, maker: 'used' }), all = fitWork(o.fit, true), must = fitWork(o.fit, false), sum = (n: number) => rm((o.price + n) * o.n + first);
  return `${first ? `<p><small>${t('ty.first', { n: rm(first) })}</small></p>` : ''}${all.price === must.price ? btn(`fl|used|${o.key}|all`, t('fl.buyFor', { n: sum(all.price) })) : btn(`fl|used|${o.key}|all`, t('fl.allWork', { n: sum(all.price) })) + btn(`fl|used|${o.key}|must`, t('fl.asIs', { n: sum(must.price) }))}`;
}
function depotPart(v: View) {
  const g = v.game, f = g.state.fleet, r = v.region, ds = g.state.depots.filter((d) => d.region === r);
  return `<table>${ds.map((d) => { const n = depotTrains(g, d.id), room = roomOf(g, d.id), work = f.works.find((w) => w.what === 'depot' && w.at === d.id), sun = f.volt.solar[d.id] ? `✓ ${t('fl.sunOn')}` : f.works.some((w) => w.what === 'solar' && w.at === d.id) ? t('fl.building') : ''; return `<tr><td><b>${esc(stationName(g, d.station))}</b><br><small>${n > room ? '! ' : ''}${t('fl.room', { n, room })}${sun ? '. ' + sun : ''}</small></td><td class="n">${work ? `<small>${t('fl.until', { date: dateName(work.day) })}</small>` : btn(`fl|depot|${d.id}`, t('fl.plus', { n: DEPOT.step }))}${sun ? '' : btn(`fl|volt|solar|${d.id}`, t('fl.sun'))}</td></tr>`; }).join('')}</table>
    <p><small>${t('fl.depotCost', { n: DEPOT.step, cost: rm(DEPOT.cost), days: DEPOT.days, sun: rm(VOLT.solar.cost), save: rm(VOLT.solar.saves) })}</small> ${tag('invented')}</p>${check('fswitch', 'outside', f.outside, t('fl.outside'), t('fl.outsideD', { n: rm(DEPOT.outside) }))}
    <h4>${t('fl.checks')}</h4><div class="row" role="group" aria-label="${t('fl.checks')}">${([0, 1, 2] as const).map((i) => btn(`fl|check|${i}`, t(K('fl.check' + i)), { pressed: f.check[r] === i })).join('')}</div><p><small>${t(K('fl.checkD' + f.check[r]))}</small></p>`;
}
function crewPart(v: View) {
  const g = v.game, r = v.region, f = g.state.fleet, c = f.crew[r], line = (k: 'driver' | 'tech', have: number, need: number) => `<tr><td><b>${t(K('fl.' + k))}</b><br><small>${have < need ? '! ' : ''}${t('fl.crewOf', { n: int(Math.floor(have)), need: int(need) })}${training(g, r, k) ? ` ${t('fl.inTraining', { n: training(g, r, k) })}` : ''}</small></td><td class="n">${btn(`fl|crew|${k}|5`, t('fl.plus', { n: 5 }))}</td></tr>`;
  return `<table>${line('driver', c.drivers, crewNeed(g, r))}${line('tech', c.techs, techsNeeded(g, r))}</table><p><small>${t('fl.crewWhy', { d: rm(CREW.driver.cost), dd: CREW.driver.days, te: rm(CREW.tech.cost), td: CREW.tech.days })}</small> ${tag('invented')}</p>
    ${check('fswitch', 'hire', f.hire, t('fl.autoHire'), t('fl.autoHireD'))}${check('fswitch', 'agency', f.agency, t('fl.agency'), t('fl.agencyD', { n: rm(CREW.agency) }))}
    <h4>${t('fl.posts')}</h4><p class="why"><small>${t('fl.postsWhy')}</small></p>${(['fleet', 'buyer', 'people', 'power'] as const).map((post) => `<label class="post">${f.staff[post] ? face(STAFF_CAST[f.staff[post]!], 'glad', 46) : '<span class="who empty" aria-hidden="true">?</span>'}${t(K('fl.post.' + post))} <select data-s="fpost" data-id="${post}" data-k="fpost-${post}"><option value="">${t('fl.nobody')}</option>${PEOPLE.filter((p) => p.post === post).map((p) => `<option value="${p.id}" ${f.staff[post] === p.id ? 'selected' : ''}>${esc(p.name)}: ${t(K('fl.does.' + p.does), { n: p.does === 'talks' ? p.by : pct(p.by) })}, ${t('cost.month', { n: rm(p.wage) })}</option>`).join('')}</select></label>`).join('')}`;
}
function roadPart(v: View) {
  const g = v.game, f = g.state.fleet, r = f.road, owned = (k: RoadKind) => roadOwned(g, k), soon = (k: RoadKind) => r.coming.filter((x) => x.kind === k).reduce((a, x) => a + x.n, 0);
  return `<p>${t('fl.roadNeed', { bus: roadNeed(g, false), tram: roadNeed(g, true) })} ${t('fl.roadRoom', { n: owned('diesel') + owned('electric'), room: r.room })}</p><table>${(Object.keys(ROAD) as RoadKind[]).filter((k) => k !== 'tram' || g.has('trams')).map((k) => `<tr><td><b>${t(K('rd.' + k))}</b><br><small>${t('fl.roadOwn', { n: owned(k), price: rm(ROAD[k].price), y: ROAD[k].life })}${soon(k) ? ` ${t('fl.coming', { n: soon(k) })}` : ''}</small></td><td class="n">${btn(`fl|road|${k}|${k === 'tram' ? 1 : 5}`, t('fl.plus', { n: k === 'tram' ? 1 : 5 }))}</td></tr>`).join('')}</table>
    <p class="why"><small>${t('fl.roadWhy')}</small> ${tag('estimated')}</p>${check('fswitch', 'spares', r.spares, t('fl.busSpares'), t('fl.busSparesD', { n: rm(BUSYARD.spares) }))}${f.works.some((w) => w.what === 'yard') ? `<p>${t('fl.building')}</p>` : btn('fl|yard', t('fl.yard', { n: BUSYARD.step, cost: rm(BUSYARD.cost) }))}`;
}
function voltPart(v: View) {
  const g = v.game, x = g.state.fleet.volt, busy = (w: string, at = '') => g.state.fleet.works.some((y) => y.what === w && y.at === at), list = loads(g).filter((f) => f.region === v.region && f.mw > 0.05).sort((a, b) => b.mw / b.cap - a.mw / a.cap);
  return `<p class="why">${t('fl.volt')}</p><table>${row(t('fl.bill'), rm(billOf(g, v.region)))}${v.region === 'peninsula' ? row(t('fl.sunSaves'), rm(solarSaves(g))) : ''}${row(t('fl.tariff'), pct(tariff(g)))}</table>
    ${x.fixed > g.state.day ? `<p>✓ ${t('fl.fixedTill', { date: dateName(x.fixed) })}</p>` : btn('fl|tariff', t('fl.fix', { n: pct(VOLT.fixAt), y: VOLT.fixYears }))}${x.regen ? `<p>✓ ${t('fl.regenOn')}</p>` : busy('regen') ? `<p>${t('fl.building')}</p>` : btn('fl|volt|regen', t('fl.regen', { cost: rm(VOLT.regen.cost), n: pct(VOLT.regen.saves) }))}
    <h4>${t('fl.points')}</h4><p class="why"><small>${t('fl.pointsWhy', { cost: rm(VOLT.backup.cost), battery: rm(OUTAGE.battery.cost) })}</small> ${tag('invented')}</p><table>${list.map((f) => `<tr><td><b>${esc(f.name)}</b><br><small>${x.out[f.id] !== undefined ? `<b class="neg">${t('fl.pointOut', { date: dateName(x.out[f.id]) })}</b> ` : ''}${{ green: '✓', amber: '!', red: '!!' }[f.level]} ${t('fl.pointLoad', { n: pct(f.mw / f.cap) })}</small></td><td class="n">${x.backup[f.id] ? `✓ ${t('fl.backupOn')}` : busy('backup', f.id) ? t('fl.building') : btn(`fl|volt|backup|${f.id}`, t('fl.backup'))}<br>${x.battery[f.id] ? `✓ ${t('fl.batteryOn')}` : busy('battery', f.id) ? t('fl.building') : btn(`fl|volt|battery|${f.id}`, t('fl.battery'))}</td></tr>`).join('')}</table>${btn(`calm|${x.calm ? 0 : 1}`, t('ou.calm'), { pressed: x.calm })}`;
}
/** A power failure under way, and what can be done about it. */
export function outagePart(v: View) {
  const g = v.game, x = g.state.fleet.volt;
  return Object.keys(x.out).filter((id) => g.graph.stations.get(id)?.region === v.region).map((id) => `<article class="card"><div class="withface">${face(SURVEYOR, 'worried', 48)}<h4>${t('ou.title', { name: esc(g.graph.stations.get(id)!.name) })}</h4></div><p>${t('ou.now', { date: dateName(x.out[id]), n: pct(outageSlow(g, id)) })} ${tag('invented')}</p>${(Object.keys(ANSWERS) as OutageAnswer[]).map((a) => { const k = ANSWERS[a], on = x.did[id]?.[a], late = k.days > 0 && g.state.day + k.days >= x.out[id]; return on !== undefined ? `<p>✓ ${t(K('ou.' + a))}</p>` : late ? '' : btn(`outage|${id}|${a}`, `<b>${t(K('ou.' + a))}</b> ${k.cost ? rm(k.cost) : t('ou.free')}<small>${t(K('oud.' + a))}</small>`, { cls: 'choice', off: a === 'feed' && !lender(g, id) }); }).join('')}</article>`).join('');
}
export function fleetParts(v: View) {
  const g = v.game, r = v.region, f = g.state.fleet, orders = f.orders.filter((o) => o.region === r), month = fleetPerMonth(g, r), opts = f.options.map((o, i) => ({ o, i })).filter((x) => x.o.region === r), coming = f.coming.filter((c) => c.region === r);
  return `<h3 data-open>${t('fl.title')}</h3><p><small>${t('fl.monthly', { n: rm(month) })}</small></p>${r === 'peninsula' ? check('fswitch', 'help', g.state.help.fleet, `<b>${t('fl.office')}</b>`, t('fl.officeD', { n: rm(FLEETHELP.perMonth) })) : ''}
    ${typesPart(g)}${orders.map((o) => orderCard(v, o)).join('')}${coming.map((c) => `<p>${t('fl.usedOn', { n: c.n, type: stockName(c.type), date: dateName(c.day) })}</p>`).join('')}
    ${opts.map(({ o, i }) => `<article class="card"><p>${t('fl.option', { n: o.n, type: stockName(o.type), price: rm(o.price), date: dateName(o.until) })}</p>${btn(`fl|more|${i}`, t('fl.useOption'))}</article>`).join('')}
    ${part('buy', t('fl.buy'), buyPart(v))}${part('depot', t('fl.depots'), depotPart(v))}${part('crew', t('fl.crews'), crewPart(v))}${r === 'peninsula' ? part('road', t('fl.road'), roadPart(v)) : ''}${wireIn(g, r) ? part('volt', t('fl.power'), voltPart(v)) : ''}`;
}
/** Buttons for one train in the list. */
export function trainButtons(g: Game, id: string) {
  const x = g.state.trains.find((y) => y.id === id)!; if (x.tenure !== 'owned' || x.status === 'workshop' || !PRICE[x.type]) return ''; const old = ageOf(g, x) > 18 || (x.condition.known ?? 99) < 65;
  return `${old && x.refit === undefined ? btn(`fl|refit|${id}`, t('fl.refit', { n: rm(refitCost(g, x)) })) : ''}${x.status === 'spare' && !x.service ? btn(`fl|sell|${id}`, t('fl.sell', { n: rm(valueOf(g, x)) })) : ''}`;
}
