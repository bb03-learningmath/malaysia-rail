/** Panels added with Milestone 4b: goods, land and agreements in Sabah and Sarawak, governments, the way to a station, tickets and ready-made timetables. */
import { REGION_LEVEL } from '../config/works';
import { ACT6, BORNEO, CUSTOMERS, DEAL, GOODS, GOV, LAST, LEADERS, LIVE, RENEW, RENEWAL, TICKET } from '../config/m4b';
import { dateName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { claimPay, renewCost, renewed, renewKm, renewOpen, renewShare } from '../sim/borneo';
import { offerFor, roadPrice, tonnesIn } from '../sim/freight';
import type { Game } from '../sim/game';
import { briefGap, FIRST_DEAL, regionOfGov, scoreDeal, standing, stateOf } from '../sim/gov';
import { hubFits, lastGain, reachScore, rings } from '../sim/last';
import { buildCost, live } from '../sim/projects';
import type { CareId, Deal, LineId, Project, RegionId, ServiceSpec } from '../sim/types';
import { esc, fixed, int, pct, rm, signedRm, tag } from './dom';
import { pathPart } from './people';
import { bar, btn } from './panels';
import { claimant, face, leader, talk, trader } from './talk';
import type { View } from './views';

const K = (k: string) => k as TextKey, name = (g: Game, id: string) => g.graph.stations.get(id)?.name ?? id;
const row = (k: string, v: string, l?: Parameters<typeof tag>[0]) => `<tr><td>${k}</td><td class="n">${v}${tag(l)}</td></tr>`;
const each = (n: number) => `RM${fixed(n, 2)}`;

// ---- goods ----
export function goodsTab(v: View) {
  const g = v.game, st = g.state.freight, list = CUSTOMERS.filter((c) => c.region === v.region);
  return `<h2>${t('gd.title', { region: t(K('region.' + v.region)) })}</h2><p class="why">${t('gd.intro')}</p>${list.map((c, i) => {
    const o = offerFor(g, c), deal = st.deals.find((d) => d.id === c.id), head = `<b>${esc(c.name)}</b><br><small>${t('gd.from', { goods: t(K('gd.' + c.goods)), from: esc(c.from), to: esc(c.to) })}</small>`;
    const terminal = (i: 0 | 1) => { const id = o.ends![i], p = live(g).find((x) => x.kind === 'siding' && x.at === id); return `<p>${o.ready[i] ? `✓ ${t('gd.ready', { name: esc(name(g, id)) })}` : p ? t('gd.building', { name: esc(name(g, id)), stage: t(K('stage.' + p.stage)) }) : btn(`propose|siding|${id}`, t('gd.terminal', { name: esc(name(g, id)), n: rm(GOODS.terminal.cost) }))}</p>`; };
    return `<details class="card" data-goods="${c.id}" data-k="f-gd-${c.id}" ${deal ? 'open' : ''}><summary>${head}</summary>${talk(trader(i), esc(c.name), deal ? (deal.misses ? t('gd.sayMiss') : t('gd.sayOk')) : t('gd.sayAsk', { n: each(roadPrice(c)) }), deal ? (deal.misses ? 'worried' : 'glad') : 'calm')}<table>${row(t('gd.all', { n: int(c.tonnes) }), '')}${row(t('gd.road', { n: each(roadPrice(c)) }), '', 'estimated')}${o.load ? row(t('gd.train', { n: int(o.load.tonnes) }), '', 'estimated') : ''}</table>
      ${o.load ? `<p class="why"><small>${t('gd.limit', { n: fixed(o.load.grade, 0) })}</small></p>` : `<p>${t('gd.noLine')}</p>`}${deal ? `<p>✓ ${t('gd.on', { price: each(deal.price), date: dateName(deal.until), n: int(deal.last), due: int(deal.tonnes / 12), miss: deal.misses })}</p>${bar(deal.last, deal.tonnes / 12, c.name)}<div class="row"><button class="link" data-svc="${deal.service}" data-k="gd-${c.id}">${t('a.show')}</button></div>${pathPart(g, deal)}`
        : o.load ? `${terminal(0)}${terminal(1)}${o.options.map((x, i) => btn(`goods|${c.id}|${i}`, t('gd.sign', { price: each(x.price), n: int(x.tonnes), trips: x.trips, year: signedRm(x.perYear) }), { cls: 'choice', off: !o.ready.every(Boolean) })).join('')}` : ''}</details>`;
  }).join('')}<p>${t('gd.rule', { y: GOODS.years, n: pct(GOODS.keep), m: GOODS.maxMisses })}</p>${v.region === 'sarawak' ? `<p class="why">${t('gd.back')}</p>` : ''}<p><span class="why">${t('gd.invented')}</span> ${tag('invented')}</p>`;
}

// ---- a project in Sabah or Sarawak ----
const CARES: CareId[] = ['meet', 'map', 'observer', 'raise'];
export function farPart(v: View, p: Project) {
  if (!p.care) return ''; const early = p.stage === 'route', raise = ['route', 'deal', 'submission'].includes(p.stage);
  const cares = CARES.filter((c) => p.care!.includes(c) || (c === 'raise' ? raise : early)); let out = p.stage === 'deal' || p.ask === 'deal' ? dealForm(v, p) : '';
  if (cares.length) out += `<h4>${t('pj.before')}</h4>${cares.map((c) => p.care!.includes(c) ? `<p>✓ ${t(K('care.' + c))}</p>` : btn(`before|${p.id}|${c}`, `<b>${t(K('care.' + c))}</b><small>${BORNEO.care[c].cost ? rm(BORNEO.care[c].cost) + '. ' : ''}${t(K('cared.' + c))}</small>`, { cls: 'choice' })).join('')}`;
  if (p.claims) out += `<h4>${t('cl.title')}</h4>${p.claims.filter((c) => c.known).map((c) => { const can = c.status === 'open' && !['tender', 'build', 'inspection'].includes(p.stage), move = BORNEO.claims.move * (1 - (p.share ?? 0)); return `<article class="card"><div class="side">${face(claimant(c.id), c.status === 'agreed' ? 'glad' : c.status === 'forced' || c.status === 'court' ? 'cross' : 'worried', 56)}<p><b>${t(K('cl.' + c.kind))}</b>, ${t('cl.near', { near: esc(c.near) })}: ${c.status === 'agreed' ? '✓ ' : ''}${t(K('cl.st.' + c.status))}<br><small>${t('cl.evidence', { word: t(c.evidence > 0.7 ? 'cl.strong' : c.evidence > 0.45 ? 'cl.some' : 'cl.weak') })}. ${t(K('cl.want.' + c.want))}${c.refused ? ' ' + t('cl.no', { n: c.refused }) : ''}</small></p></div>
    ${can ? btn(`claim|${p.id}|${c.id}|fair`, t('cl.fair', { n: rm(claimPay(c, 'fair')) }), { cls: 'choice' }) + btn(`claim|${p.id}|${c.id}|share`, t('cl.share', { n: rm(claimPay(c, 'share')) }), { cls: 'choice' }) + btn(`claim|${p.id}|${c.id}|move`, t('cl.move', { n: rm(move), d: BORNEO.claims.moveDays }), { cls: 'choice' }) + btn(`claim|${p.id}|${c.id}|force`, t('cl.force', { n: rm(claimPay(c, 'fair')), d: BORNEO.claims.forced }), { cls: 'choice' }) : ''}</article>`; }).join('')}<p class="why"><small>${t('cl.note')}</small> ${tag('invented')}</p>`;
  return out;
}
export const dealOf = (v: View, p: Project): Deal => v.deal ?? p.deal ?? FIRST_DEAL;
function dealForm(v: View, p: Project) {
  const g = v.game, d = dealOf(v, p), line = p.at as LineId, state = stateOf(g, p), s = scoreDeal(g, line, state, d), whole = buildCost(p) / Math.max(0.01, 1 - (p.share ?? 0)), r = g.net.lines![line].routes[p.route!]!;
  const pick = (k: keyof Deal, label: string, list: [string | number, string][]) => `<label>${label}<select data-s="deal" data-f="${k}" data-k="deal-${k}">${list.map(([x, n]) => `<option value="${x}" ${String(d[k]) === String(x) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`, steps = (max: number): [number, string][] => Array.from({ length: Math.round(max / DEAL.step) + 1 }, (_, i) => { const x = Math.round(i * DEAL.step * 100) / 100; return [x, pct(x)]; });
  return `<h4>${t('dl.title')}</h4><div class="terms">${pick('fed', t('dl.fed'), steps(0.9))}${pick('state', t('dl.state'), steps(0.6))}${pick('owner', t('dl.owner'), (['federal', 'joint', 'state'] as const).map((x) => [x, t(K('dl.o.' + x))]))}${pick('operator', t('dl.operator'), (['agency', 'joint'] as const).map((x) => [x, t(K('dl.p.' + x))]))}${pick('local', t('dl.local'), [0, 1, 2].map((x) => [x, t(K('dl.l' + x))]))}${pick('revenue', t('dl.revenue'), [0, 10, 20].map((x) => [x, pct(x / 100)]))}${pick('over', t('dl.over'), (['agency', 'shared'] as const).map((x) => [x, t(K('dl.v.' + x))]))}</div>
    <p>${t('dl.you', { n: pct(Math.max(0, 1 - d.fed - d.state)), rm: rm(whole * Math.max(0, 1 - d.fed - d.state)) })} ${t('dl.upkeep', { n: pct(DEAL.upkeep[d.owner]) })} ${t('dl.running', { n: rm(r.km * DEAL.running.perKm) })}</p>
    ${s.map((x) => { const who = x.who === 'federal' ? t('gov.federal') : esc(x.name ?? state), ok = x.n >= DEAL.want, text = t('dl.score', { who, n: x.n, want: DEAL.want }); return `<div class="side">${face(leader(g, x.who === 'federal' ? 'federal' : state).role.look, x.n >= DEAL.want + 10 ? 'glad' : ok ? 'calm' : x.n > DEAL.want / 2 ? 'unsure' : 'cross', 52)}<p><b>${ok ? '✓' : '✕'} ${text}, ${t(ok ? 'dl.yes' : 'dl.no')}</b><br><small>${x.parts.filter((q) => Math.round(q.n)).map((q) => `${t(K('dl.k.' + q.key))} ${q.n > 0 ? '+' : '−'}${Math.abs(Math.round(q.n))}`).join(', ')}</small></p></div>${bar(Math.max(0, x.n), DEAL.want * 2, text)}`; }).join('')}
    <div class="row">${btn(`signDeal|${p.id}`, t('dl.sign'), { main: true, off: s.some((x) => x.n < DEAL.want) || d.fed + d.state > DEAL.most + 1e-9 })}</div><p>${d.fed + d.state > DEAL.most + 1e-9 ? `<span class="neg">${t('why.dealShare', { n: DEAL.most * 100 })}</span>` : ''} ${tag('invented')}</p>`;
}
export function renewPart(v: View) {
  const g = v.game; if (v.region !== 'sabah') return '';
  return `<h3>${t('rn.title')}</h3><p class="why">${t('rn.why')}</p>${Object.entries(RENEW).map(([id, k]) => { const p = live(g).find((x) => x.kind === 'renew' && x.at === id); return `<article class="card"><h4>${esc(k.from)} – ${esc(k.to)}</h4>${renewed(g, id) ? `<p>✓ ${t('rn.done', { kmh: k.kmh, trips: DEAL.running.minTrips, n: rm(renewKm(g, id) * RENEWAL.running) })}</p>` : p ? `<p>${t('pw.going', { stage: t(K('stage.' + p.stage)) })}</p>` : renewOpen(g) ? btn(`propose|renew|${id}`, t('rn.go', { km: fixed(renewKm(g, id), 0), kmh: k.kmh, n: rm(renewCost(g, id) * (1 - renewShare(g))), share: pct(renewShare(g)) }), { cls: 'choice' }) : `<p><small>${t('rn.locked', { n: REGION_LEVEL.sabah })}</small></p>`}</article>`; }).join('')}<p>${tag('invented')}</p>`;
}
export const tonnesPart = (g: Game) => { const n = tonnesIn(g, 'sarawak'), s = t('act.tonnes', { n: int(n), goal: int(ACT6.target) }); return `<p>${s}</p>${bar(n, ACT6.target, s)}`; };

// ---- governments ----
export function govPart(v: View) {
  const g = v.game, st = g.state, list = ['federal', ...GOV.names.filter((n) => n !== 'federal' && regionOfGov(n) === v.region)];
  return `<h3>${t('gov.title')}</h3><p class="why">${t('gov.does')}</p>${list.map((n) => { const x = st.gov[n], wait = briefGap(g) - (st.day - x.met); const l = leader(g, n); return `<article class="card"><div class="withface">${face(l.role.look, l.mood, 60)}<h4>${n === 'federal' ? t('gov.federal') : esc(n)}</h4></div><p>${t('gov.lead', { name: LEADERS[x.leader], a: t(K('want.' + x.wants[0])), b: t(K('want.' + x.wants[1])), year: 2027 + Math.floor(x.next / 365.25) })}<br>${t('gov.trust', { n: Math.round(standing(g, n)) })}</p>${bar(standing(g, n), 100, t('gov.trust', { n: Math.round(standing(g, n)) }))}${wait > 0 ? `<p><small>${t('gov.wait', { n: wait })}</small></p>` : btn(`brief|${n}`, t('gov.brief', { n: rm(GOV.brief.cost) }))}</article>`; }).join('')}<p><span class="why">${t('gov.note')}</span> ${tag('invented')}</p>`;
}

// ---- the way to a station ----
export function lastPart(v: View, id: string) {
  const g = v.game, s = g.graph.stations.get(id)!, x = g.state.last[id] ?? {}, served = g.trainsAt(id).trips > 0; if (!s.playable || s.status !== 'open') return '';
  const one = (k: 'bike' | 'hail', c: { cost: number; perMonth: number }) => `<p><b>${t(K('lm.' + k))}</b><br>${btn(`last|${id}|${k}|${x[k] ? 0 : 1}`, x[k] ? `✓ ${t('lm.stop')}` : t('lm.build', { n: rm(c.cost), m: rm(c.perMonth) }))}</p>`, load = x.vans && served ? lastGain(g, id, g.own(id)) : null, on = v.ringAt === id, sum = [0, 0, 0, 0]; if (on) for (const r of rings(g, id)) sum[r.ring] += r.people;
  return `<h3>${t('lm.title')}</h3><p class="why">${t('lm.why')}</p>${one('bike', LAST.bikes)}${one('hail', LAST.hail)}<p><b>${t('lm.vans')}</b><br>${load ? t('lm.load', { n: x.vans!, want: int(load.vanWant), cap: int(load.vanCap) }) + '<br>' : ''}${btn(`last|${id}|vans|${(x.vans ?? 0) + 1}`, t('lm.more', { n: rm(LAST.vans.start), m: rm(LAST.vans.perMonth) }), { off: (x.vans ?? 0) >= LAST.vans.max })} ${x.vans ? btn(`last|${id}|vans|${x.vans - 1}`, t('lm.less')) : ''}</p>
    <h3>${t('rg.title')}</h3>${btn(`rings|${id}`, t('rg.show'), { pressed: on })}${on ? `<table>${LAST.shown.map((n, i) => row(`<span class="ring r${i}" aria-hidden="true">${['●', '◐', '○'][i]}</span> ${t('rg.row', { n })}`, int(sum.slice(0, i + 1).reduce((a, b) => a + b, 0)), 'estimated')).join('')}${row(t('rg.far'), int(sum[3]))}</table><p class="why"><small>${t('rg.how')}</small></p>` : ''}`;
}
export function reachPart(g: Game, r: RegionId) { const x = reachScore(g, r); if (!x.all) return ''; const s = x.near / x.all, text = t('rg.scoreD', { n: pct(s), region: t(K('region.' + r)) }); return `<h3>${t('rg.score')}</h3><p>${text} ${tag('estimated')}</p>${bar(s, 1, text)}`; }
export function ticketPart(v: View) {
  const g = v.game, st = g.state; if (v.region !== 'peninsula') return '';
  return `<h3>${t('tk.title')}</h3><div class="row col" role="group" aria-label="${t('tk.title')}">${([0, 1, 2] as const).map((i) => btn(`ticket|${i}`, `<b>${t(K('tk.' + i))}</b><small>${t(K('tk.d' + i))}${i ? ' ' + t('tk.cost', { n: rm(TICKET.cost[i] + (i === 2 && !st.ticket ? TICKET.cost[1] : 0)), m: rm(TICKET.perMonth[i]) }) : ''}</small>`, { cls: 'choice', pressed: st.ticket === i })).join('')}</div>${btn(`live|${st.live ? 0 : 1}`, `<b>${t('tk.live')}</b><small>${t('tk.liveD')} ${t('tk.cost', { n: rm(LIVE.cost), m: rm(LIVE.perMonth) })}</small>`, { cls: 'choice', pressed: st.live })}`;
}
export function patternPart(g: Game, s: ServiceSpec) {
  if (!s.fare) return ''; const f = hubFits(g, s.id);
  return `<h3>${t('pt.title')}</h3><div class="row">${([60, 30, 15] as const).map((n) => btn(`pattern|${s.id}|${n}`, t('pt.go', { n }))).join('')}</div><p class="why"><small>${t('pt.note')}</small></p>${f.length ? `<h4>${t('pt.fits')}</h4><ul class="plain">${f.map((x) => `<li>${x.ok ? '✓' : '!'} ${t('pt.row', { a: esc(name(g, x.a)), b: esc(name(g, x.b)), min: Math.round(x.min), want: Math.round(x.want) })}: ${t(x.ok ? 'pt.ok' : 'pt.no')}</li>`).join('')}</ul>` : ''}`;
}
