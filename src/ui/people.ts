/** Panels added with Milestone 11: good and bad years, goods trains past homes, and the people who build. */
import { CALM_FX, CREWS as C, ECON, PATHS, RULES, SPELLS, type Fx, type PathId } from '../config/m11';
import { dateName, monthName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { answerPrice, outlookOn } from '../sim/economy';
import type { Game } from '../sim/game';
import { comparePaths, disturbed, longSingles, pathOf, roundTowns, townsBy, wallsCost } from '../sim/homes';
import { CREW_CAST } from '../data/cast';
import { face } from './talk';
import type { FreightDeal } from '../sim/types';
import { crewOpen, crewPerMonth, crewPower, quotaDays } from '../sim/workers';
import { esc, fixed, int, pct, rm, tag } from './dom';
import { btn } from './panels';
import type { View } from './views';

const K = (k: string) => k as TextKey, row = (k: string, v: string) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`;
/** Which way a change helps: more riders and goods are good, dearer things are bad. */
const GOOD: Record<keyof Fx, 1 | -1> = { local: 1, long: 1, goods: 1, build: -1, pace: 1, rate: -1, deposit: 1, diesel: -1, pump: 1, abroad: -1, quit: -1 };
const change = (k: keyof Fx, x: number) => (k === 'rate' ? t('ec.points', { n: (x > 0 ? '+' : '−') + fixed(Math.abs(x), 1) }) : k === 'deposit' ? pct(x) : (x > 1 ? '+' : '−') + pct(Math.abs(x - 1)));
const effects = (fx: Partial<Fx>) => (Object.keys(fx) as (keyof Fx)[]).filter((k) => fx[k] !== CALM_FX[k]).map((k) => { const up = (fx[k]! > CALM_FX[k] ? 1 : -1) === GOOD[k]; return `<tr><td>${t(K('fx.' + k))}</td><td class="n ${up ? 'pos' : 'neg'}">${up ? '✓' : '!'} ${change(k, fx[k]!)}</td></tr>`; }).join('');
export function econPart(g: Game) {
  const e = g.state.economy, o = outlookOn(g), s = o && SPELLS[o.id], did = o && e.done[o.key];
  return `<h3 ${o ? 'data-open' : ''}>${t('ec.title')}</h3>${!o || !s ? `<p>${t(e.calm ? 'ec.isCalm' : 'ec.quiet')}</p>` : `<p><b>${t(K('ec.' + o.id))}</b><br>${o.now ? t('ec.until', { month: monthName(o.to) }) : t('ec.soon', { month: monthName(o.from), n: pct(ECON.sure) })}</p><p>${t(K('ecd.' + o.id))}</p>
    <table>${effects({ ...s.fx, ...(did ? s.answers[did].fx : {}) })}</table>${did ? `<p>✓ ${t(K(`eca.${o.id}.${did}`))}</p>` : `<p class="why">${t('ec.choose', { n: pct(1 - ECON.early) })}</p>${Object.entries(s.answers).map(([id, a]) => btn(`econ|${id}`, `<b>${t(K(`eca.${o.id}.${id}`))}: ${rm(answerPrice(g, o, id))}</b><small>${(Object.keys(a.fx) as (keyof Fx)[]).map((k) => `${t(K('fx.' + k))} ${a.fx[k] === CALM_FX[k] ? t('ec.same') : change(k, a.fx[k]!)}`).join(', ')}</small>`, { cls: 'choice' })).join('')}`}`}
    ${btn(`econCalm|${e.calm ? 0 : 1}`, t('ec.calm'), { pressed: e.calm })} ${tag('invented')}`;
}
let compared = '';
/** Called when the player asks for the comparison: the timetables behind it take a moment. */
export const askPaths = (id: string) => { compared = compared === id ? '' : id; };
export function pathPart(g: Game, d: FreightDeal) {
  const s = g.service(d.service); if (!s) return ''; const now = pathOf(g, d), busy = (d.path === 'loops' || d.path === 'apart') && !d.pathOpen, towns = townsBy(g, s), on = compared === d.id, rows = on ? comparePaths(g, d) : [];
  return `<h4>${t('gp.title')}</h4><p>${t('gp.now', { way: t(K('gp.' + now)), n: int(disturbed(g, d)) })} ${tag('estimated')}${busy ? `<br>${t('gp.soon', { way: t(K('gp.' + d.path)), date: dateName(d.pathDay!) })}` : ''}</p><p class="why">${t('gp.why')}</p>
    <button type="button" data-paths="${d.id}" data-k="paths-${d.id}" aria-expanded="${on}">${t(on ? 'gp.hide' : 'gp.compare')}</button>
    ${on ? `<table class="case"><thead><tr><th class="n">${t('nl.cost')}</th><th class="n">${t('gp.waits')}</th><th class="n">${t('gp.late')}</th><th class="n">${t('gp.people')}</th></tr></thead>${rows.map((r) => `<tbody><tr><th colspan="4" scope="rowgroup">${t(K('gp.' + r.path))}${r.days ? ` <small>${t('gp.days', { n: r.days })}</small>` : ''}</th></tr><tr><td class="n">${r.cost ? rm(r.cost) : '–'}</td><td class="n">${t('u.min', { m: r.waits })}</td><td class="n">${t('u.min', { m: r.late })}</td><td class="n">${int(r.people)}</td></tr></tbody>`).join('')}</table>
      <p class="why"><small>${t('gp.note', { loops: longSingles(g, s).length, towns: towns.length, round: roundTowns(g, s).map((x) => esc(x.name)).join(', ') })}</small> ${tag('estimated')}</p>${rows.filter((r) => r.path !== (d.path ?? 'day') && d.path !== 'apart' && !busy).map((r) => btn(`gpath|${d.id}|${r.path as PathId}`, t('gp.go', { way: t(K('gp.' + r.path)), n: r.cost ? rm(r.cost) : t('gp.free') }))).join('')}` : ''}
    ${d.walls ? `<p>✓ ${t('gp.wallsOn')}</p>` : towns.length ? btn(`walls|${d.id}`, t('gp.walls', { n: rm(wallsCost(g, d)), p: pct(1 - PATHS.walls.noise) })) : ''}`;
}
export function workersPart(v: View) {
  const g = v.game, w = g.state.workers, open = crewOpen(g), learn = w.coming.filter((x) => x.kind === 'learn'), soon = w.coming.filter((x) => x.kind !== 'learn'), sum = (l: typeof soon) => l.reduce((a, x) => a + x.n, 0), frozen = w.frozen > g.state.day;
  if (g.state.act.won === null && !open) return '';
  const here = Object.keys(w.goals);
  return `<h3>${t('wo.title')}</h3><p class="why">${t('wo.why')}</p><h4>${t('wo.rule')}</h4>${(Object.keys(RULES) as (keyof typeof RULES)[]).map((r) => btn(`labour|rule|${r}`, `<b>${t(K('wo.rule.' + r))}</b><small>${t(K('wo.ruleD.' + r), { n: pct(Math.abs(RULES[r].cost)) })}</small>`, { cls: 'choice', pressed: w.rule === r })).join('')}
    <h4>${t('wo.crew')}</h4>${open ? `<table>${row(t('wo.abroad'), int(w.crew))}${row(t('wo.local'), int(w.local))}${w.owed ? row(`! ${t('wo.owed')}`, int(w.owed)) : ''}${soon.length ? row(t('wo.coming'), `${sum(soon)}, ${dateName(soon[0].day)}`) : ''}${learn.length ? row(t('wo.learning'), `${sum(learn)}, ${dateName(learn[0].day)}`) : ''}${row(t('wo.cost'), t('cost.month', { n: rm(crewPerMonth(g)) }))}${row(t('wo.gain'), t('wo.gainN', { a: pct(C.pace * crewPower(g)), b: pct(C.save * crewPower(g)) }))}</table>
      ${frozen ? `<p>! ${t('wo.frozen', { date: dateName(w.frozen) })}</p>` : `<p class="why">${t('wo.recruitWhy', { d: quotaDays(g) })}</p>${(['fair', 'cheap'] as const).map((h) => btn(`labour|recruit|${h}`, `<b>${t(K('wo.recruit.' + h), { n: C.batch, cost: rm(C.batch * C[h].fee) })}</b><small>${t(K('wo.recruitD.' + h))}</small>`, { cls: 'choice' })).join('')}`}
      ${btn('labour|learn', `<b>${t('wo.learn', { n: C.apprentices.batch })}</b><small>${t('wo.learnD', { n: rm(C.apprentices.batch * C.apprentices.wage) })}</small>`, { cls: 'choice' })}
      ${w.crew ? `<h4>${t('wo.homes')}</h4><div class="row">${(['good', 'basic'] as const).map((h) => btn(`labour|homes|${h}`, t(K('wo.homes.' + h), { n: rm(C.homes[h]) }), { pressed: w.homes === h })).join('')}</div>${btn('labour|release', t('wo.release', { n: Math.min(C.batch, w.crew) }))}` : ''}
      ${here.length || w.met.length ? `<h4>${t('wo.people')}</h4><ul class="plain">${[...new Set([...w.met, ...here])].map((id) => `<li class="mate">${CREW_CAST[id] ? face(CREW_CAST[id], w.met.includes(id) ? 'glad' : w.owed ? 'worried' : 'calm', 44) : ''}<span><b>${t(K('pp.' + id))}</b>, ${t(K('pp.job.' + id))}. ${w.met.includes(id) ? `✓ ${t(K('pp.done.' + id))}` : `${t(K('pp.goal.' + id))} <small>${t('wo.months', { n: w.goals[id] ?? 0, of: C.goal })}</small>`}</span></li>`).join('')}</ul>` : ''}` : `<p>${t('why.level', { n: C.from })}</p>`}<p>${tag('invented')}</p>`;
}
