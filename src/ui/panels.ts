/** Side panels added with Milestone 2: story, projects, buses, repairs and skills. Buttons carry data-do="action|argument|…", handled in actions.ts. */
import { outagePart } from './fleet';
import { BUS, FAULTS, MEASURES, METHODS, PARTS, PROJECTS, WORKS } from '../config/works';
import { BUILD, CROSSING, DOUBLE } from '../config/m3';
import { ACT1_STEPS } from '../data/act1';
import { ACT2_STEPS, ACT3_STEPS, ACT4_STEPS, ACT5_STEPS, ACT6_STEPS, ACT7_STEPS } from '../data/acts';
import { SITES } from '../data/sites';
import { dateName, say, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { busCostPerMonth, vehicles } from '../sim/buses';
import { crewsFree, quote, staffed } from '../sim/care';
import type { Game } from '../sim/game';
import { levelOf, lineRiders, majors, onOffer, pointsLeft } from '../sim/progress';
import { firmOf } from '../sim/building';
import { edgeOf, guardOf, yearlyRisk } from '../sim/crossings';
import { buildCost, estimateOf, live, measureCost, placeName, objectionRisk, siteOn } from '../sim/projects';
import { questOf } from '../sim/quests';
import { SKILLS } from '../data/skills';
import type { Alert, Fault, MeasureId, Part, Project, WorkMethod, WorkType } from '../sim/types';
import { esc, fixed, int, pct, rm, tag } from './dom';
import { actNow } from '../sim/acts';
import { growBoard } from './life';
import { goingRow, waiting, waitingRow } from './visit';
import { workersPart } from './people';
import { masteryPart, seasonPart } from './season';
import { farPart, renewPart } from './borneo';
import { latePart } from './network';
import { DEPUTY, FIRM_CAST, GANG, GROUP_CAST, moodOf } from '../data/cast';
import { face, loudest, projectScene, talk } from './talk';
import { actPart, busMore, cityEditor, crewPart, modeName } from './south';
import type { View } from './views';

const K = (k: string) => k as TextKey, name = (g: Game, id: string) => g.graph.stations.get(id)?.name ?? id;
export const btn = (act: string, label: string, o: { main?: boolean; off?: boolean; pressed?: boolean; cls?: string } = {}) => `<button type="button" data-do="${esc(act)}" data-k="${esc(act)}" class="${o.main ? 'main ' : ''}${o.cls ?? ''}" ${o.off ? 'disabled' : ''} ${o.pressed === undefined ? '' : `aria-pressed="${o.pressed}"`}>${label}</button>`;
export const bar = (n: number, of: number, label: string) => `<div class="bar" role="img" aria-label="${esc(label)}"><i style="width:${Math.min(100, (100 * n) / of).toFixed(1)}%"></i></div>`;
const range = (n: number) => { const lo = Math.max(0, Math.round(n * 0.75)), hi = Math.max(lo + 1, Math.round(n * 1.3)); return { lo: int(lo), hi: int(hi) }; };
export const costRange = (g: Game, n: number) => { const s = PROJECTS.shown * (g.has('costSheet') ? 0.9 : 1); return { lo: rm(n * (1 - s)), hi: rm(n * (1 + s)) }; };
const needSkill = (id: string) => `<small>${t('skill.needs', { name: t(K('sk.' + id)), level: SKILLS.find((s) => s.id === id)!.level })}</small>`;

// ---- story ----
/** The tab where each step of an act is done. Steps that are not here have no single place. */
const WHERE: Record<string, string> = { bus: 'buses', halt: 'projects', half: 'projects', city: 'buses', kempas: 'find', fair: 'money', town: 'find', renewLower: 'projects', gorge: 'projects', goods: 'goods', shop: 'works', overhaul: 'works', kits: 'works', parts: 'works', export: 'works', busy: 'works', profit: 'works', fitted: 'buses', meet: 'find' };
const STEPS = { 2: ACT2_STEPS, 3: ACT3_STEPS, 4: ACT4_STEPS, 5: ACT5_STEPS, 6: ACT6_STEPS, 7: ACT7_STEPS } as const;
/** The line a step of the story is about, so that its card is open when the player arrives. */
const LINE_OF: Record<string, string> = { case2: 'pontian', sea: 'mersing', west: 'cross', pontian: 'pontian', dickson: 'dickson', melaka: 'melaka', sitiawan: 'sitiawan', north: 'tuaran', border: 'sipitang', miri: 'miri', serian: 'serian', northline: 'gerik', eastline: 'coast' };
interface Next { short: string; text: string; button: string; mood: 'calm' | 'worried' | 'glad' }
/** The one thing that helps most now: an answer somebody waits for, then a request, then the first open step of the act. */
export function nextUp(g: Game, region: string): Next {
  const st = g.state, q = st.quests, a = actNow(g), tab = (x: string, line = '') => `<button class="main" data-tab="${x}" ${line ? `data-openline="${line}"` : ''} data-k="nx">${t('nx.do')}</button>`, to = (id: string) => `<button class="main" data-visit="${id}" data-k="nx">${t('vi.talk')}</button>`, quest = (id: string) => t(K(`q.${id}.title`)), free = (text: string, mood: Next['mood'] = 'calm'): Next => ({ short: '', text, button: '', mood });
  const p = live(g).find((x) => x.region === region && (x.ask || x.stage === 'deal')); if (p) return { short: projectName(g, p), text: `${t('nx.ask', { name: esc(projectName(g, p)) })} ${t('ad.answer')}`, button: tab('projects'), mood: 'worried' };
  const r = q.active.find((x) => questOf(x.id).stages[x.stage]?.type === 'choice'); if (r) return { short: quest(r.id), text: t('nx.quest', { name: quest(r.id) }), button: to(r.id), mood: 'worried' };
  if (a > 7) return free(t('nx.free'), 'glad'); const s = a === 1 ? ACT1_STEPS.find((x) => !st.act.done.includes(x.id)) : STEPS[a as 2].find((x) => !st.acts.done.includes(x.id) && !x.id.startsWith('target'));
  if (!s || s.id === 'target') return free(t('nx.run'));
  if (a === 1 && live(g).some((x) => x.kind === 'halt') && s.id === 'halt') return q.offers.length ? { short: quest(q.offers[0].id), text: t('nx.offer', { name: quest(q.offers[0].id) }), button: to(q.offers[0].id), mood: 'calm' } : free(t('nx.run'));
  const w = WHERE[s.id] ?? 'lines', button = a === 1 && ['restart', 'trips'].includes(s.id) ? `<button class="main" data-svc="sh2" data-k="nx">${t('nx.do')}</button>` : w === 'find' ? `<button class="main" data-a="find" data-k="nx">${t('nx.do')}</button>` : tab(w, LINE_OF[s.id]);
  return { short: t(K('act.' + s.id)), text: `<b>${t('nx.next', { step: t(K('act.' + s.id)) })}</b><br>${t(K('how.' + s.id))}`, button, mood: 'calm' };
}
export const nextPart = (g: Game, region: string) => { const n = nextUp(g, region); return talk(DEPUTY, t('who.deputy'), `${n.text}${n.button ? `<div class="row">${n.button}</div>` : ''}`, n.mood, 64); };
/** One line above every other tab, so that the next step is never out of sight. */
export const nextStrip = (g: Game, region: string) => { const n = nextUp(g, region); return n.short ? `<button class="strip" data-tab="story" data-k="strip" title="${esc(n.short)}">${t('nx.strip')}</button>` : ''; };
/** A warning that stopped the clock stays on the map until it is read: what happened, what helps, and a button that goes there. */
export function adviceHtml(g: Game, a: Alert) {
  const key = a.msg.key, room = g.creditOf(a.region) - g.state.regions[a.region].loan, sum = Math.min(room, 20e6), borrow = key === 'alert.overdrawn2' && room > 1e6;
  const tip = key === 'alert.noTrain' ? t('ad.noTrain') : borrow ? t('ad.overdrawn', { n: rm(room) }) : a.target?.kind === 'money' ? t('ad.cash') : key === 'alert.poorTrack' || key === 'alert.rain' ? t('ad.track') : '';
  return `${talk(DEPUTY, t('who.deputy'), `${esc(say(a.msg))}${tip ? `<br><b>${tip}</b>` : ''}`, a.level === 'info' ? 'calm' : 'worried', 72)}<div class="row">${borrow ? `<button class="main" data-loan="${sum}" data-k="ad-borrow">${t('ad.borrow', { n: rm(sum) })}</button>` : ''}${a.target ? `<button class="${borrow ? '' : 'main'}" data-alert="${a.region}|${a.target.kind}|${a.target.id}" data-k="ad">${t('ad.look')}</button>` : ''}<button data-later="advice" data-k="call-later">${t('ad.fine')}</button></div>`;
}
export function storyTab(v: View) {
  const g = v.game, st = g.state, q = st.quests, wait = waiting(g), going = q.active.filter((r) => !wait.some((w) => w.run === r)), now = lineRiders(g), won = st.act.won !== null;
  const steps = ACT1_STEPS.map((s) => { const ok = st.act.done.includes(s.id); return `<li class="${ok ? 'done' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${t(K('act.' + s.id))}${ok ? ` <span class="sr">(${t('qs.past')})</span>` : ''}</li>`; }).join('');
  const board = g.has('promises') ? st.projects.filter((p) => p.kind === 'halt').flatMap((p) => p.measures.filter((m) => !['townHall', 'layout', 'move'].includes(m)).map((m) => `<li>${esc(SITES.find((s) => s.id === p.at)!.name)}: ${t(K('measure.' + m))} <small>(${t(p.stage === 'done' ? 'qs.kept' : 'qs.open')})</small></li>`)).join('') : '';
  const a = actNow(g), first = `<p class="${won ? '' : 'why'}">${t(won ? 'act.won3' : 'act.intro')}</p>
    <p>${t('act.now', { n: int(now), goal: st.act.target })}</p>${bar(now, st.act.target, t('top.goal', { n: int(now), goal: st.act.target }))}<p class="why"><small>${won ? '' : t('act.streak', { n: st.act.streak }) + ' '}${t('act.branch')}</small></p>
    <details class="fold" data-k="f-steps1"><summary>${t('nx.steps', { n: st.act.done.length, all: ACT1_STEPS.length })}</summary><ul class="steps">${steps}</ul></details>`;
  const one = (n: number) => (n === 1 ? `<h2>${t('act.title')}</h2>${first}` : n === 5 || n === 7 ? latePart(g, n) : actPart(g, n as 2)), cur = Math.min(a, 7), old = Array.from({ length: cur - 1 }, (_, i) => cur - 1 - i);
  return `${one(cur).replace('</h2>', `</h2>${nextPart(g, v.region)}`)}${cur === 1 ? growBoard(g) : ''}
    ${old.length ? `<details class="fold" data-k="f-old"><summary>${t('nx.old')}</summary>${old.map((n) => `<details data-k="f-act${n}"><summary>${t(n === 1 ? 'act.title' : K('act.name' + n))}</summary>${one(n).replace(/<h2>.*?<\/h2>/, '')}</details>`).join('')}</details>` : ''}
    <h3 data-open>${t('qs.offers')}</h3>${wait.length ? wait.map((w) => waitingRow(g, w)).join('') : `<p>${t('qs.none')}</p>`}${going.length ? `<h3>${t('qs.active')}</h3>${going.map((r) => goingRow(g, r)).join('')}` : ''}
    ${q.past.length ? `<div class="row"><button data-book data-k="book">${t('vi.met', { n: new Set([...q.past, ...q.active, ...q.offers].map((x) => x.id)).size })}</button></div>` : ''}
    ${seasonPart(v)}    ${st.standing.length ? `<h3>${t('qs.standing')}</h3><table>${st.standing.map((s) => `<tr><td>${say(s.name)}<br><small>${t(s.perMonth < 0 ? 'income.month' : 'cost.month', { n: rm(Math.abs(s.perMonth)) })}</small></td><td class="n">${s.perMonth < 0 ? '' : btn(`standing|${s.id}`, t('qs.stop'))}</td></tr>`).join('')}</table>` : ''}
    ${board ? `<h3>${t('qs.board')}</h3><ul class="plain">${board}</ul>` : ''}
    <p><span class="why">${t('qs.invented')}</span> ${tag('invented')}</p>`;
}

// ---- projects ----
export const projectName = (g: Game, p: Project) => { const n = p.kind === 'upgrade' || p.kind === 'loop' ? name(g, p.at) : placeName(g, p); return p.kind === 'upgrade' ? t('pj.upgrade', { what: t(K('up.' + p.upgrade)), name: n }) : t(K('pj.' + p.kind), { name: n }); };
const ANSWERS: Record<string, string[]> = { objections: ['redesign', 'press'], court: ['settle', 'fight'], money: ['retry', 'staged'], ground: ['pile', 'drain'] };
function projectCard(v: View, p: Project) {
  const g = v.game;
  const n = p.stages.indexOf(p.stage) + 1, open = ['study', 'talks', 'submission', 'display'].includes(p.stage) || p.ask === 'court', risk = objectionRisk(g, p), survey = g.has('noiseSurvey');
  const view = (s: number) => `${s > 8 ? '▲ ' + t('view.for') : s < -8 ? '▼ ' + t('view.against') : '◆ ' + t('view.unsure')}`;
  const offers = (Object.keys(MEASURES) as MeasureId[]).filter((m) => !p.measures.includes(m) && (p.kind === 'halt' || !['layout', 'move'].includes(m)) && (m !== 'layout' || g.has('layout')) && (['townHall', 'layout', 'move'].includes(m) || p.groups.some((x) => x.known && x.concern === m)));
  return `<article class="card" data-project="${p.id}">${projectScene(g, p)}<h4>${esc(projectName(g, p))}</h4><p>${t('pj.step', { n, all: p.stages.length, stage: t(K('stage.' + p.stage)) })}${p.ask ? '' : ` <small>${t('days.left', { n: Math.ceil(p.left) })}</small>`}</p>${bar(n - 1 + (p.days ? 1 - p.left / p.days : 0), p.stages.length, t('pj.step', { n, all: p.stages.length, stage: t(K('stage.' + p.stage)) }))}
    ${p.blocked ? `<p><b class="neg">${say(p.blocked)}</b></p>` : p.stage === 'land' && p.groups.some((x) => x.id === 'reserve' && x.support < -10) ? `<p>${t('block.reserve')}</p>` : ''}
    ${p.stage === 'build' && p.step ? `<p>${t('pj.at', { step: t(K('step.' + p.step)) })}${p.firm ? `. ${t('pj.builder', { name: firmOf(p.firm)!.name })}` : ''}</p>` : ''}${p.ask === 'tender' ? p.bids!.map((b, i) => { const f = firmOf(b.firm)!; const who = FIRM_CAST[b.firm]; return btn(`answer|${p.id}|bid:${i}`, `${face(who.look, f.reliable > 0.7 ? 'calm' : 'glad', 48)}<span><b>${f.name}: ${t('pj.bid', { price: rm(b.price), days: b.days })}</b><small>${who.name}. ${t('pj.firm', { n: pct(f.reliable), q: f.quality })}${f.local ? '. ' + t('pj.local') : ''}</small></span>`, { cls: 'choice pick' }); }).join('') + tag('invented') : ''}
    ${farPart(v, p)}${p.ask && ANSWERS[p.ask] ? `<div class="row col">${ANSWERS[p.ask]?.filter((a) => a !== 'staged' || g.has('staged')).map((a) => btn(`answer|${p.id}|${a}`, t(K('ans.' + a)))).join('')}</div>` : ''}
    ${p.groups.length && ['study', 'talks', 'display'].includes(p.stage) ? loudest(p) : ''}${p.groups.length ? `<details data-k="f-gr-${p.id}"><summary>${t('nx.groups')}</summary><table class="people"><thead><tr><th>${t('pj.groups')}</th><th>${t('pj.support')}</th><th>${t('pj.worry')}</th></tr></thead>${p.groups.map((x) => `<tr><td>${face(GROUP_CAST[x.id].look, x.known ? moodOf(x.support) : 'unsure', 34)} ${t(K('group.' + x.id))}</td><td class="keep">${view(x.support)}</td><td>${x.known ? t(K('worry.' + x.concern)) : `<small>${t('pj.unknown')}</small>`}</td></tr>`).join('')}</table>
    ${['build', 'inspection', 'land', 'permits'].includes(p.stage) ? '' : `<p>${t('pj.risk', { n: pct(Math.round(risk * 10) / 10) })} ${tag('estimated')}</p>`}</details>` : ''}
    ${open && p.groups.length && offers.length ? `<details data-k="f-of-${p.id}"><summary>${t('pj.offer')}</summary>${offers.map((m) => btn(`offer|${p.id}|${m}`, `<b>${t(K('measure.' + m))}</b><small>${rm(MEASURES[m].cost)}${MEASURES[m].days ? ', ' + t('days.n', { n: MEASURES[m].days }) : ''}${survey && MEASURES[m].own ? ', ' + t('pj.extra', { n: MEASURES[m].own }) : ''}</small>`, { cls: 'choice' })).join('')}</details>` : ''}
    ${p.stages.includes('talks') && ['study', 'talks'].includes(p.stage) && !p.skippedTalks ? `<div class="row">${btn(`skipTalks|${p.id}`, t('pj.skip'))}</div>${p.kind === 'halt' ? `<p><small>${t('pj.skipNote', { n: PROJECTS.halt.talks })}</small></p>` : ''}` : ''}
    ${p.stages.includes('tender') && !['build', 'inspection', 'done'].includes(p.stage) ? `<details ${p.stage === 'tender' ? 'open' : ''}><summary>${t('pj.how')}</summary>${!['upgrade', 'double', 'crossing', 'wire', 'renew'].includes(p.kind) ? '' : (['night', 'close'] as const).map((m) => btn(`method|${p.id}|${m}`, t(K('pj.' + m)), { pressed: p.method === m, cls: 'choice' })).join('')}${p.surveyed ? `<p>${t('pj.soil', { soil: t(K('soil.' + p.soil)) })} ${tag('invented')}</p>` : `<p>${t('pj.soilUnknown')}</p>${p.stage === 'tender' ? '' : btn(`survey|${p.id}`, t('pj.survey', { n: rm(BUILD.survey.cost), d: BUILD.survey.days }))}`}</details>` : ''}
    <details data-k="f-rec-${p.id}"><summary>${t('nx.record')}</summary>${p.kind === 'halt' ? `<div class="row">${btn(`site|${p.at}`, t('pj.show'))}</div>` : ''}<p><small>${t('pj.spent', { n: rm(p.paid) })}. ${p.kind !== 'upgrade' && !['build', 'inspection'].includes(p.stage) ? (p.firm ? t('pj.toBuild', { n: rm(buildCost(p)), m: rm(measureCost(p)) }) : t('pj.toBuild', { n: `${costRange(g, p.estimate + measureCost(p)).lo} – ${costRange(g, p.estimate + measureCost(p)).hi}`, m: rm(measureCost(p)) })) + '. ' : ''}${p.kind === 'halt' ? t('pj.eia') : p.share ? t('pj.share', { n: pct(p.share) }) : ''}</small></p>
    <ul class="plain">${p.log.map((l) => `<li><small>${dateName(l.day)}</small> ${say(l.msg)}</li>`).join('')}</ul></details></article>`;
}
export function projectsTab(v: View) {
  const g = v.game, st = g.state, mine = live(g).filter((p) => p.region === v.region), done = st.projects.filter((p) => p.region === v.region && p.stage === 'done');
  const sites = v.region === 'peninsula' ? SITES.filter((s) => !g.graph.stations.has(s.id) && !live(g).some((p) => p.at === s.id)) : [], joint = g.has('joint'), cost = PROJECTS.cost.study;
  return `<h2>${t('pj.title')}</h2><p class="why">${t('pj.intro')}</p>${mine.length ? mine.map((p) => projectCard(v, p)).join('') : `<p>${t('pj.none')}</p>`}
    ${workersPart(v)}${renewPart(v)}<h3 ${actNow(g) === 1 ? 'data-open' : ''}>${t('pj.sites')}</h3>${v.region !== 'peninsula' ? `<p>${t('pj.where')}</p>` : `<p>${t('pj.estimate', { ...costRange(g, PROJECTS.cost.halt), study: rm(cost) })} ${tag('invented')}</p>`}
    ${sites.map((s, i) => { const at = siteOn(g, s.id)!; return `${i === 2 ? `<details data-k="f-sites"><summary>${t('nx.sites', { n: sites.length - 2 })}</summary>` : ''}<article class="card"><h4>${esc(s.name)}</h4><p>${t('pj.people', { n: int(at.pop.pop1) })}<span class="why">. ${t(s.branch ? 'pj.branch' : 'pj.main')}. ${t('pj.plan')} ${tag(s.src)}</span></p><div class="row">${btn(`propose|halt|${s.id}`, t('pj.propose', { cost: rm(cost) }), { main: !v.picked.size })}${btn(`site|${s.id}`, t('pj.show'))}${joint ? btn(`pick|${s.id}`, t('pj.pick'), { pressed: v.picked.has(s.id) }) : ''}</div></article>`; }).join('')}${sites.length > 2 ? '</details>' : ''}
    ${joint && v.picked.size > 1 ? `<div class="row">${btn(`propose|halt|${[...v.picked].join(',')}`, `${t('pj.joint')}: ${rm(cost * 0.7 * v.picked.size)}`, { main: true })}</div>` : ''}
    ${done.length ? `<h3>${t('pj.done')}</h3><ul class="plain">${done.map((p) => `<li>${esc(projectName(g, p))} <small>${dateName(p.log.at(-1)!.day)}, ${rm(p.paid)}</small></li>`).join('')}</ul>` : ''}`;
}

// ---- buses ----
/** A station can lie well outside the town it is named after. */
const busName = (g: Game, station: string, to: string) => t(name(g, station) === to ? 'b.towardTown' : 'b.toward', { name: name(g, station), to });
export function busesTab(v: View) {
  const g = v.game, st = g.state, list = st.buses.filter((b) => b.region === v.region), f = g.forecast(v.region), served = g.served(v.region, f.timetable).map((id) => [id, name(g, id)]).sort((a, b) => a[1].localeCompare(b[1]));
  const ideas = v.busAt && served.some(([id]) => id === v.busAt) ? g.ideas(v.busAt) : [], trips = v.busAt ? Math.min(BUS.tripsMax, Math.max(1, g.trainsAt(v.busAt).trips)) : 0;
  return `<h2>${t('b.title', { region: t(K('region.' + v.region)) })}</h2><p class="why">${t('b.intro')}</p>${v.city ? cityEditor(v) : ''}
    ${list.length ? list.map((b) => { const a = f.access[b.station], w = a?.waits[b.id], state = b.status === 'paused' ? 'b.paused' : b.timedTo === null ? 'b.untimed' : g.inStep(b) ? 'b.timed' : 'b.outOfStep'; return `<details class="card" ${v.openBus === b.id ? 'open' : ''} data-bus="${b.id}"><summary><b>${b.mode && b.mode !== 'bus' ? modeName(b) + ': ' : ''}${esc(busName(g, b.station, b.to))}</b><br><small class="${state === 'b.timed' ? '' : 'neg'}">${state === 'b.timed' ? '✓ ' : '! '}${t(K(state))}. ${t('b.trainTrips', { n: g.trainsAt(b.station).trips })}</small></summary>
      <table>${w ? `<tr><td>${t('b.wait')}</td><td class="n">${t('u.min', { m: Math.round(w.wait) })}${tag('estimated')}</td></tr><tr><td>${t('b.missed')}</td><td class="n">${pct(w.missed)}</td></tr><tr><td>${t('b.share')}</td><td class="n">${pct(a.byRoute[b.id] ?? 0)}</td></tr>` : ''}<tr><td>${t('b.vehicles')}</td><td class="n">${vehicles(b)}</td></tr><tr><td>${t('b.cost')}</td><td class="n">${t('cost.month', { n: rm(busCostPerMonth(b)) })}</td></tr></table>${a?.full.includes(b.id) ? `<p class="neg">${t('b.full')}</p>` : ''}${busMore(v, b)}
      <form class="grid" data-form="bus|${b.id}"><label>${t('b.trips')}<input name="trips" type="number" min="1" max="${b.mode && b.mode !== 'bus' ? 180 : BUS.tripsMax}" value="${b.trips}" required></label><label>${t('b.fare')}<input name="fare" type="number" min="0" max="${BUS.fareMax}" step="0.1" value="${b.fare}" required></label>
      <label class="wide">${t('b.hold')}<input name="hold" type="number" min="0" max="${BUS.holdMax}" value="${b.hold}" ${g.has('connection') ? '' : 'disabled'}>${g.has('connection') ? '' : needSkill('connection')}</label>
      ${g.has('follow') ? `<label class="check wide"><input name="follow" type="checkbox" ${b.follow ? 'checked' : ''}> ${t('b.follow')}</label>` : ''}${g.has('councilShare') ? `<label class="check wide"><input name="council" type="checkbox" ${b.council ? 'checked' : ''}> ${t('b.council')}</label>` : ''}
      <div class="wide row"><button class="main">${t('b.save')}</button>${btn(`busTime|${b.id}|${b.timedTo !== null && g.inStep(b) ? 0 : 1}`, t(b.timedTo !== null && g.inStep(b) ? 'b.untime' : 'b.time'))}${btn(`busStop|${b.id}`, t(b.status === 'running' ? 'e.pause' : 'e.restart'))}${btn(`busRemove|${b.id}`, t('b.remove'))}</div></form></details>`; }).join('') : `<p>${t('b.none')}</p>`}
    <h3 ${list.length ? '' : 'data-open'}>${t('b.new')}</h3><label class="inline">${t('b.station')} <select data-k="busAt" data-s="busAt"><option value="">${t('b.choose')}</option>${served.map(([id, n]) => `<option value="${id}" ${id === v.busAt ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    ${v.busAt ? (ideas.length ? ideas.map((i, k) => { const now = f.demand.total, more = v.busGain[k]; return `<article class="card"><h4>${esc(busName(g, v.busAt, i.to))}</h4><p>${t('b.reach', { n: int(i.people), km: fixed(i.km, 1) })}<br>${more === undefined ? '' : t('b.effect', range(more - now)) + ' ' + tag('estimated')}</p>${btn(`bus|${v.busAt}|${k}|${trips}`, t('b.start', { n: trips, cost: t('cost.month', { n: rm(busCostPerMonth({ km: i.km, trips, council: false } as never)) }) }), { main: k === 0 })}</article>`; }).join('') : `<p>${t('b.noIdeas')}</p>`) + (v.region === 'peninsula' && !v.city ? `<p>${btn(`city|open|${v.busAt}`, t('city.open'))}</p>` : '') : ''}
    <p class="why">${t('b.setup', { n: rm(BUS.setup) })} ${tag('estimated')}</p>${crewPart(v)}`;
}

// ---- repairs ----
const faultText = (g: Game, kind: Fault['kind'], at: string) => { const e = g.graph.edges.get(at); return e ? t('c.near', { kind: t(K('fault.' + kind)), near: esc(g.nearName(e)) }) : t('c.workshop', { id: at.toUpperCase() }); };
export function careTab(v: View) {
  const g = v.game, st = g.state, r = v.region, rs = st.regions[r], order = rs.partsOnOrder.reduce((a, o) => a + o.n, 0), faults = st.faults.filter((f) => f.region === r), works = st.works.filter((w) => w.region === r), crew = staffed(g, r), past = st.past.filter((p) => p.region === r).slice(-6).reverse();
  if (!rs.crews) return `<h2>${t('c.title', { region: t(K('region.' + r)) })}</h2><p>${t('why.noCrew')}</p>`;
  const worst = Object.entries(st.edgeCondition).filter(([id]) => g.graph.edges.get(id)!.region === r).flatMap(([id, c]) => (['track', 'signals', 'wire', 'bridges'] as Part[]).filter((p) => c[p]?.known != null).map((p) => ({ id, p, v: c[p]!.known! }))).sort((a, b) => a.v - b.v).slice(0, 6);
  const review = g.has('delayReview') ? g.dayRun(r).runs.reduce((a, x) => ({ own: a.own + x.cause, all: a.all + x.late }), { own: 0, all: 0 }) : null;
  return `<h2>${t('c.title', { region: t(K('region.' + r)) })}</h2><table><tr><td>${t('c.crews')}</td><td class="n">${t('c.of', { n: crewsFree(g, r), all: rs.crews })}</td></tr><tr><td>${t('c.parts')}${order ? ` <small>${t('c.onOrder', { n: order })}</small>` : ''}</td><td class="n">${rs.parts}</td></tr></table>
    <div class="row">${btn('parts', t('c.order', { n: PARTS.batch, cost: rm(PARTS.batch * PARTS.price) }))}</div><label class="check"><input type="checkbox" data-s="autoCare" data-k="autoCare" ${rs.autoCare ? 'checked' : ''}> ${t('c.auto')}</label><p class="why"><small>${t('c.autoNote')}</small></p>
    <h3 data-open>${t('c.now')}</h3>${outagePart(v)}${faults.length ? face(GANG.look, faults.length > 2 ? 'worried' : 'unsure', 56) + faults.map((f) => { const blocks = FAULTS.kinds[f.kind].blocks; return `<article class="card"><h4>${faultText(g, f.kind, f.at)}</h4><p>${f.part === 'train' ? '' : t(blocks ? 'c.shut' : 'c.slow') + ' '}${f.heldBy ? t('c.held') : f.part !== 'train' && !crew.has(f.id) ? t('c.waiting') : t('days.left', { n: Math.ceil(f.left * (f.steady ? FAULTS.steady.days : 1)) })}</p>
      ${f.part === 'train' ? '' : `<div class="row">${blocks ? btn(`faultBuses|${f.id}`, t('c.busesOn'), { pressed: f.buses }) : ''}${f.steady ? '' : btn(`steady|${f.id}`, t('c.steady', { n: rm(f.cost * (1 - FAULTS.steady.cost)) }))}${btn(`show|edge|${f.at}`, t('pj.show'))}</div>`}</article>`; }).join('') : outagePart(v) ? '' : `${talk(GANG, t('who.gang'), t('c.clear'), 'glad')}`}
    <h3>${t('c.work')}</h3>${works.length ? `<table>${works.map((w) => `<tr><td><button class="link" data-do="show|edge|${w.edge}" data-k="w-${w.id}">${t('c.near', { kind: t(K('work.' + w.type)), near: esc(g.nearName(g.graph.edges.get(w.edge)!)) })}</button><br><small>${t(K('part.' + w.part))}, ${t('days.left', { n: w.left })}${crew.has(w.id) ? '' : '. ' + t('c.waiting')}</small></td><td class="n">${btn(`cancelWork|${w.id}`, t('c.cancel'))}</td></tr>`).join('')}</table>` : `<p>${t('c.noWork')}</p>`}
    <h3>${t('c.worst')}</h3><table>${worst.map((w) => `<tr><td><button class="link" data-do="show|edge|${w.id}" data-k="x-${w.id}${w.p}">${esc(g.graph.edges.get(w.id)!.line || t('line.unnamed'))}, ${esc(g.nearName(g.graph.edges.get(w.id)!))}</button><br><small>${t(K('part.' + w.p))}</small></td><td class="n">${Math.round(w.v)}</td></tr>`).join('')}</table>
    ${review ? `<h3>${t('sk.delayReview')}</h3><p>${t('c.review', { own: int(review.own), wait: int(Math.max(0, review.all - review.own)) })}</p>` : ''}${g.has('faultLog') ? `<h3>${t('c.log')}</h3><table>${Object.entries(st.tools.types).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<tr><td>${t(K((k in FAULTS.kinds ? 'fault.' : 'stock.') + k))}</td><td class="n">${n}</td></tr>`).join('')}</table>` : ''}
    <h3>${t('c.why')}</h3>${past.length ? past.map((p) => `<details><summary>${faultText(g, p.kind, p.at)} <small>${dateName(p.day)}</small></summary><p>${say(p.cause)}</p><p>${say(p.avoid)}</p></details>`).join('') : `<p>${t('c.whyNone')}</p>`}
    ${g.has('rapid') && r === 'peninsula' ? `<h3>${t('sk.rapid')}</h3><label class="inline">${t('tool.poolAt')} <select data-s="pool" data-k="pool"><option value="">–</option>${st.depots.filter((d) => d.region === 'peninsula').map((d) => `<option value="${d.id}" ${d.id === st.tools.pool ? 'selected' : ''}>${esc(name(g, d.station))}</option>`).join('')}</select></label>` : ''}`;
}
/** Form for planned work in the details of a section. */
export function workForm(v: View, edge: string) {
  const g = v.game, st = g.state, c = st.edgeCondition[edge]; if (!c) return '';
  const on = st.works.find((w) => w.edge === edge); if (on) return `<h3>${t('c.work')}</h3><p>${t('c.busy', { what: t(K('work.' + on.type)), days: t('days.left', { n: on.left }) })}</p>`;
  const w = v.work, types = (Object.keys(WORKS) as WorkType[]).filter((x) => !['drains', 'ultrasonic', 'clearing'].includes(x) || g.has(x)), parts = (['track', 'signals', 'wire', 'bridges'] as Part[]).filter((p) => c[p]), track = WORKS[w.type].track, q = quote(g, edge, w.type, w.method);
  const opt = <T extends string>(list: T[], cur: string, key: string) => list.map((x) => `<option value="${x}" ${x === cur ? 'selected' : ''}>${t(K(key + x))}</option>`).join('');
  return `<h3>${t('c.book')}</h3><form class="grid" data-form="work|${edge}"><label class="wide">${t('c.type')}<select name="type" data-s="work" data-k="w-type">${opt(types, w.type, 'work.')}</select></label>
    ${track ? `<label class="wide">${t('c.part')}<select name="part" data-s="work" data-k="w-part">${opt(parts, parts.includes(w.part) ? w.part : 'track', 'part.')}</select></label><label class="wide">${t('c.when')}<select name="method" data-s="work" data-k="w-method">${opt(Object.keys(METHODS) as WorkMethod[], w.method, 'method.')}</select></label>${w.method === 'night' ? '' : `<label class="check wide"><input type="checkbox" name="buses" checked> ${t('c.buses')}</label>`}` : ''}
    <p class="wide">${t('c.quote', { days: t('days.n', { n: q.days }), cost: rm(q.cost), parts: q.parts })} ${tag('estimated')}</p><div class="wide row"><button class="main">${t('c.go')}</button></div></form>
    ${g.has('culvert') ? btn(`tool|culvert|${edge}`, t('tool.culvert', { n: rm(60_000) })) : ''} ${g.has('bridgeWatch') ? (st.tools.watch === edge ? `<p>${t('tool.watchOn')}</p>` : btn(`tool|watch|${edge}`, t('tool.watch', { n: rm(30_000) }))) : ''}`;
}

// ---- skills ----
export function skillsTab(v: View) {
  const g = v.game, st = g.state, p = st.player, l = levelOf(p.xp), points = pointsLeft(g), offers = onOffer(g), own = SKILLS.filter((s) => s.branch !== 'major' && g.has(s.id));
  const line = (s: (typeof SKILLS)[number], end = '') => `<tr><td><b>${t(K('sk.' + s.id))}</b> <small>${t(K('branch.' + s.branch))}, ${t('s.at', { n: s.level })}</small><details class="tiny" data-k="f-sk-${s.id}"><summary>${t('nx.how')}</summary>${t(K('skd.' + s.id))}</details></td><td class="n">${end}</td></tr>`;
  const offerRows = (l: typeof offers) => `<table>${l.map((s) => line(s, btn(`learn|${s.id}`, t('s.learn'), { off: points < 1 }))).join('')}</table>`;
  const fuel = g.has('fuel') ? (st.tools.fuelFixed > st.day ? `<p>${t('tool.fuelOn', { date: dateName(st.tools.fuelFixed) })}</p>` : `<p>${t('m.diesel')}: ${pct(g.dieselPrice())}</p>${btn('tool|fuel', t('tool.fuel', { n: rm(100_000) }))}`) : '';
  return `<h2>${t('s.title', { n: l.level })}</h2>${bar(l.into, l.need, t('s.next', { have: int(l.into), need: int(l.need) }))}<p>${t('s.next', { have: int(l.into), need: int(l.need) })}</p><p class="why">${t('s.intro')}</p>
    ${p.sandbox ? `<p class="note">${t('s.sandbox')}</p>` : `<p><b>${t('s.points', { n: points })}</b></p><h3 data-open>${t('s.offer')}</h3>${offerRows(offers.slice(0, 4))}${offers.length > 4 ? `<details class="group" data-k="f-offers"><summary>${t('s.more', { n: offers.length - 4 })}</summary>${offerRows(offers.slice(4))}</details>` : ''}`}
    ${fuel || g.has('reserve') ? `<h3>${t('branch.finance')}</h3>${fuel}${g.has('reserve') ? `<div class="row">${btn('tool|reserveIn', t('tool.reserveIn'))}${st.regions.peninsula.reserve ? btn('tool|reserveOut', t('tool.reserveOut', { n: rm(st.regions.peninsula.reserve) })) : ''}</div>` : ''}` : ''}
    ${l.level >= 40 || p.sandbox ? masteryPart(g) : ''}<h3>${t('s.major')}</h3><table>${majors.filter((s) => s.level <= Math.max(50, l.level + 30) && (s.level > l.level - 30 || s.level <= 100)).map((s) => line(s, g.has(s.id) ? '✓' : '')).join('')}</table>
    ${p.sandbox ? '' : `<h3>${t('s.own')}</h3>${own.length ? `<table>${own.map((s) => line(s, '✓')).join('')}</table>` : `<p>${t('s.none')}</p>`}`}<p class="why">${t('fallback.money', { f: Math.round(st.relations.federal), j: Math.round(st.relations.state.Johor ?? 50) })}</p><p><span class="why">${t('s.invented')}</span> ${tag('invented')}</p>`;
}

/** A second track, and the level crossings of a section, in its details. */
export function trackForm(v: View, edge: string) {
  const g = v.game, e = g.graph.edges.get(edge)!, n = g.trainsOver().get(edge) ?? 0, list = g.crossings.filter((x) => edgeOf(g, x) === edge), going = live(g).find((p) => p.kind === 'double' && p.at === edge);
  const second = e.tracks === 1 && e.use !== 'none' ? `<h3>${t('line.double2')}</h3>${going ? `<p>${esc(projectName(g, going))}: ${t(K('stage.' + going.stage))}</p>` : `<p>${t('line.trains', { n })}. ${t('line.doubleWhy')}</p>${btn(`propose|double|${edge}`, t('line.doubleGo', costRange(g, estimateOf(g, 'double', edge))))} ${v.game.state.player.sandbox || levelOf(g.state.player.xp).level >= DOUBLE.minLevel ? '' : `<small>${t('why.level', { n: DOUBLE.minLevel })}</small>`}`}` : '';
  return `${second}${list.length ? `<h3>${t('xg.title')}</h3><table>${list.map((x) => { const how = guardOf(g, x), y = yearlyRisk(g, x, n), busy = live(g).some((p) => p.kind === 'crossing' && p.at === x.id); return `<tr><td><b>${esc(x.n || t('xg.road'))}</b><br><small>${t(K('xg.' + how))}. ${how === 'bridge' ? '' : !n ? t('xg.none') : t('xg.risk', { n: 1 / y > 500 ? t('xg.long') : int(1 / y) })}</small></td><td class="n">${busy ? t('sp.building') : `${how === 'signs' ? btn(`crossing|${x.id}|barriers`, t('xg.goBarriers', { n: rm(CROSSING.cost.barriers) })) : ''} ${how === 'bridge' ? '' : btn(`crossing|${x.id}|bridge`, t('xg.goBridge', { n: rm(CROSSING.cost.bridge) }))}`}</td></tr>`; }).join('')}</table><p><small><span class="why">${t('xg.note')}</span> ${tag('estimated')}</small></p>` : ''}`;
}
