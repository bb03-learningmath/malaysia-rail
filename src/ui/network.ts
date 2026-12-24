/** The layers of the network, trains that run through a city, and the last two acts with the final test. */
import { ACT5, ACT7, FINAL, LAYERS, THROUGH, TOPICS6, type Layer } from '../config/m7';
import { ACT5_STEPS, ACT7_STEPS } from '../data/acts';
import { t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { lateSteps } from '../sim/acts';
import { profitLast } from '../sim/factory';
import { away, canTest, layerMean, layerScores, layerUse, pairs, scores, towns, trackUse, trainSize } from '../sim/final';
import type { Game } from '../sim/game';
import type { RegionId } from '../sim/types';
import { esc, int, rm, signedRm, tag } from './dom';
import { bar, btn } from './panels';
import { serviceName } from './views';

const K = (k: string) => k as TextKey, row = (a: string, b: string) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`, name = (g: Game, id: string) => esc(g.graph.stations.get(id)?.name ?? id);
export function layersPart(g: Game) {
  const use = layerUse(g), s = layerScores(g, use), list = towns(g), off = list.filter((x) => !x.served);
  return `<table>${(Object.keys(LAYERS) as Layer[]).map((l) => { const mine = use.filter((x) => x.layer === l); return `<tr><td><b>${t(K('ly.' + l))}</b> <small>${t(K('ly.d.' + l))}</small><br><small>${t('ly.lines', { n: mine.length, good: mine.filter((x) => x.good).length, want: LAYERS[l].want })}</small>${bar(s[l], 100, `${t(K('ly.' + l))}: ${s[l]}`)}</td><td class="n">${s[l]}</td></tr>`; }).join('')}</table>
    <h4>${t('ly.towns')}</h4><p>${off.length ? t('ly.townsOf', { n: list.length - off.length, all: list.length, list: `${off.slice(0, 8).map((x) => esc(x.name)).join(', ')}${off.length > 8 ? ` ${t('ly.more', { n: off.length - 8 })}` : ''}` }) : t('ly.townsAll', { n: list.length })}</p>`;
}
/** The part of the Lines tab about the network as a whole. */
export function networkPart(g: Game, r: RegionId) {
  const list = pairs(g, r), mine = layerUse(g).filter((x) => x.layer === 'commuter').flatMap((x) => { const s = g.service(x.id); return s && s.region === r ? [s] : []; }), svc = (id: string) => esc(serviceName(g, g.service(id)!));
  return `<details class="card" data-k="layers"><summary><b>${t('ly.title')}</b></summary><p><span class="why">${t('ly.why')}</span> ${tag('invented')}</p>${layersPart(g)}</details>
    <details class="card" data-k="through"><summary><b>${t('th.title')}</b></summary><p class="why">${t('th.why')}</p>${list.length ? list.map((p) => `<article class="card"><p><b>${t('th.pair', { a: svc(p.a), b: svc(p.b), at: name(g, p.at) })}</b><br><small>${t('th.change', { at: name(g, p.at), n: int(p.change) })}</small></p>${btn(`through|${p.a}|${p.b}`, t('th.go', { n: rm(THROUGH.cost) }))}</article>`).join('') : `<p>${t('th.none')}</p>`}
      ${mine.length ? `<h4>${t('th.commuters')}</h4>${mine.slice(0, 6).map((s) => { const x = trainSize(g, s), u = trackUse(g, s); return `<p><b>${esc(serviceName(g, s))}</b><br><small>${t('th.size', { load: int(x.load), cap: int(x.cap), lo: int(x.suits[0]), hi: int(x.suits[1]) })} ${t('th.track', { n: int(Math.round(u.trains)), room: int(Math.round(u.room)), mix: u.mixed ? t('th.mix') : '' })}</small> ${tag('estimated')}</p>`; }).join('')}` : ''}</details>`;
}
const steps = (g: Game, list: { id: string }[]) => `<ul class="steps">${list.map((s) => { const ok = g.state.acts.done.includes(s.id); return `<li class="${ok ? 'done' : ''}"><span aria-hidden="true">${ok ? '✓' : '○'}</span> ${t(K('act.' + s.id))}${ok ? ` <span class="sr">(${t('qs.past')})</span>` : ''}</li>`; }).join('')}</ul>`;
const topics = (s: Record<string, number>) => `<table>${TOPICS6.map((k) => row(`${s[k] < FINAL.least ? '! ' : ''}${t(K('fs6.' + k))}${bar(s[k], 100, `${t(K('fs6.' + k))}: ${s[k]}`)}`, String(s[k]))).join('')}</table>`;
export function endPart(g: Game) { const f = g.state.last6, weak = [...TOPICS6].sort((a, b) => f.scores[a] - f.scores[b])[0]; return `<h3 data-open>${t(K('end.' + f.end))}</h3><p>${t(K('end.d.' + f.end))}</p>${topics(f.scores)}<p><small>${t('end.weak', { name: t(K('fs6.' + weak)), n: f.scores[weak] })}</small></p>`; }
function testPart(g: Game) {
  const f = g.state.last6, why = canTest(g); if (f.state === 'done') return endPart(g);
  if (away(g)) return `<article class="card"><h3 data-open>${t('fn.title')}</h3><p><b>${t('fn.on', { n: Math.max(0, f.until - g.state.day) })}</b></p>${bar(g.state.day - f.from, FINAL.days, t('fn.title'))}${btn('final|stop', t('fn.stop'))}</article>`;
  return `<article class="card"><h3 data-open>${t('fn.title')}</h3><p>${t('fn.why', { n: FINAL.days })}</p><h4>${t('fn.now')} ${tag('estimated')}</h4>${topics(scores(g))}<p><small>${t('fn.rule', { least: FINAL.least, pass: FINAL.pass })}</small></p>${f.tries && Object.keys(f.scores).length ? `<details data-k="lasttest"><summary>${t('fn.last')}</summary>${topics(f.scores)}</details>` : ''}${btn('final|start', t('fn.start', { n: FINAL.days }), { main: true, off: !!why })}${why ? `<p><small>${t(K('why.' + why), { n: Math.max(0, f.again - g.state.day) })}</small></p>` : ''}</article>`;
}
export function latePart(g: Game, a: 5 | 7) {
  const st = g.state.acts, won = (a === 5 ? st.won5 : st.won7) !== null, head = `<h2>${t(K('act.name' + a))}</h2><p class="${won ? '' : 'why'}">${t(K(`act.${won ? 'end' : 'intro'}${a}`))}</p><details class="fold" data-k="f-steps${a}"><summary>${t('nx.steps', { n: lateSteps(g, a), all: (a === 5 ? ACT5_STEPS : ACT7_STEPS).length })}</summary>${steps(g, a === 5 ? ACT5_STEPS : ACT7_STEPS)}</details>`, need = a === 5 ? ACT5.need : ACT7.need, n = lateSteps(g, a), all = `<p>${t('act.need', { n, need })}</p>`;
  if (a === 5) return `${head}${all}${bar(n, need, t('act.need', { n, need }))}<p>${t('act.designRuns', { word: t(g.state.trains.some((x) => x.design && x.service) ? 'act.yes' : 'act.no'), n: signedRm(profitLast(g, ACT5.profitMonths)) })}</p><p class="why"><small>${t('act.count5')}</small></p>`;
  const m = Math.round(layerMean(g)); return `${head}${all}<p>${t('act.layersNow', { n: m, goal: ACT7.layers })} ${won ? '' : t('act.held', { n: st.streak, need: ACT7.months })}</p>${bar(m, 100, t('act.layersNow', { n: m, goal: ACT7.layers }))}<details data-k="act7layers"><summary>${t('ly.title')}</summary>${layersPart(g)}</details><p class="why"><small>${t('act.count7', { n: ACT7.months })}</small></p>${testPart(g)}`;
}
