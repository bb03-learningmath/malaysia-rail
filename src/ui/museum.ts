/** The train museum, a window over the map, and the parts of the Trains tab about types, designs and fit. */
import { STOCK } from '../config/balance';
import { DESIGNS, NEW_TYPE, TYPE_CAP, type Design } from '../config/m10';
import { MIX, ORDER, PRICE } from '../config/m6';
import { EXHIBITS, MUSEUM_SOURCE, type Exhibit, type Shape } from '../data/museum';
import { t } from '../i18n';
import type { TextKey } from '../i18n/en';
import { dearer, makerOf } from '../sim/fleet';
import type { Game } from '../sim/game';
import { designOf, familyKey, fitNew, typesHeld, type FitLine } from '../sim/museum';
import type { RegionId } from '../sim/types';
import { esc, int, pct, rm, tag } from './dom';
import { btn } from './panels';
import { stockName } from './views';

const K = (k: string) => k as TextKey;
export type Wing = Exhibit['wing'];
const SHAPES: Shape[] = ['shunter', 'loco', 'eloco', 'railcar', 'emu', 'fast', 'metro'];
/** A plain outline for each kind of train. No livery, no badge. */
function outline(s: Shape) {
  const wheel = (x: number) => `<circle cx="${x}" cy="33" r="4"/>`, wire = s === 'eloco' || s === 'emu' || s === 'fast' ? '<path d="M44 8l8-6 8 6" fill="none" stroke="currentColor" stroke-width="2"/>' : '';
  const body = { shunter: 'M8 30V18h38V8h20v22z', loco: 'M6 30V14l8-6h76l8 6v16z', eloco: 'M6 30V13l6-5h80l6 5v17z', railcar: 'M6 30V10h92v20z', emu: 'M4 30V12l8-4h88v22z', fast: 'M2 30c2-14 14-22 30-22h70v22z', metro: 'M6 30V8h92l2 4v18z' }[s], glass = s === 'loco' || s === 'eloco' ? '<path d="M16 13h10v7H16zM78 13h10v7H78z" fill="#fff"/>' : s === 'shunter' ? '<path d="M50 12h12v7H50z" fill="#fff"/>' : `<path d="${[30, 44, 58, 72, 86].map((x) => `M${x} 13h9v7h-9z`).join('')}" fill="#fff"/>`;
  return `<svg viewBox="0 0 104 40" width="104" height="40" aria-hidden="true" fill="currentColor">${wire}<path d="${body}"/>${glass}${(s === 'shunter' ? [18, 34, 54] : [16, 28, 76, 88]).map(wheel).join('')}</svg>`;
}
const exhibitName = (id: string) => EXHIBITS.find((e) => e.id === id)?.name ?? id;
const exhibit = (e: Exhibit) => `<li class="exhibit">${outline(e.shape)}<div><b>${esc(e.name)}</b> <small>${[e.maker, e.year, e.built ? t('mu.built', { n: e.built }) : '', t(K('mu.f.' + e.fate)), e.kept ? t('mu.kept') : ''].filter(Boolean).map(esc).join(' · ')}</small></div></li>`;
/** Whether a train fits, line by line: a word and a sign for each check, never colour alone. */
export function fitTable(list: FitLine[]) {
  return `<details class="fit"><summary>${t('fit.title')} ${list.some((l) => l.state === 'no') ? `✕ ${t('fit.no')}` : list.some((l) => l.must) ? `! ${t('fit.must')}` : list.some((l) => l.state === 'work') ? `! ${t(list.some((l) => l.price) ? 'fit.may' : 'fit.warn')}` : `✓ ${t('fit.ok')}`}</summary><table>${list.map((l) => `<tr><td>${t(K('fit.' + l.id))}</td><td class="n">${l.state === 'ok' ? `✓ ${t('fit.ok')}` : l.state === 'no' ? `✕ ${t('fit.no')}` : `! ${t(l.price ? (l.must ? 'fit.must' : 'fit.may') : 'fit.warn')}${l.price ? `, ${rm(l.price)}` : ''}`}</td></tr>`).join('')}</table></details>`;
}
function designCard(g: Game, r: RegionId, d: Design) {
  const k = STOCK[d.type], fit = fitNew(g, r, d.type), no = fit.some((l) => l.state === 'no'), r2 = (a: string, b: string) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`, days = Math.round((ORDER.build + ORDER.perSet * 4) * d.days / 30.4);
  return `<article class="card"><h4>${esc(d.name)}</h4><p><small>${t('mu.after', { type: stockName(d.type), name: esc(exhibitName(d.after)) })}</small></p><p><small>${t('fl.about', { cars: k.cars, m: int(k.cars * k.carM), axle: k.axleLoadT, gauge: int(k.gauge ?? 1000), kmh: k.maxKmh })} ${t(k.electric ? 'fl.needsWire' : 'fl.diesel')}</small></p>
    <table>${r2(t('mu.price'), rm(PRICE[d.type]! * d.price * dearer(g)))}${r2(t('mu.time'), t('fl.months', { n: days }))}${r2(t('mu.energy'), pct(d.energy))}${r2(t('mu.keep'), pct(d.keep))}${r2(t('mu.faults'), pct(d.faults))}</table>${fitTable(fit)}<button data-design="${d.id}" ${no ? 'disabled' : ''}>${t('mu.plan')}</button></article>`;
}
export function museumHtml(g: Game, r: RegionId, wing: Wing) {
  const mine = EXHIBITS.filter((e) => e.wing === wing), src = [...new Set(mine.map((e) => e.src))];
  return `<div class="head"><h2>${t('mu.title')}</h2><button data-a="x">${t('d.close')}</button></div><p>${t('mu.intro')} ${tag('unverified')}</p>
    <div class="row" role="group" aria-label="${t('mu.title')}">${(['metre', 'standard'] as Wing[]).map((w) => `<button data-wing="${w}" aria-pressed="${w === wing}">${t(K('mu.' + w))}</button>`).join('')}</div>
    ${wing === 'standard' ? `<p class="note">${t('mu.noOrder')}</p>` : ''}
    ${SHAPES.filter((s) => mine.some((e) => e.shape === s)).map((s) => `<h3>${t(K('mu.s.' + s))}</h3><ul class="hall">${mine.filter((e) => e.shape === s).map(exhibit).join('')}</ul>`).join('')}
    <p><small>${t('mu.source')}: ${src.map((s) => `<a href="${MUSEUM_SOURCE[s].url}" target="_blank" rel="noopener">${esc(MUSEUM_SOURCE[s].name)}</a>`).join(', ')}</small></p>
    ${wing === 'metre' ? `<h3>${t('mu.designs')}</h3><p>${t('mu.designsWhy')} ${t('mu.usual')} ${tag('invented')}</p><div class="hall wide">${DESIGNS.map((d) => designCard(g, r, d)).join('')}</div>` : ''}`;
}
/** Name of a type for the list: kind, builder and design. */
function typeName(x: { type: keyof typeof STOCK; maker?: string; model?: string; design?: boolean }) {
  const from = x.maker === 'used' ? t('ty.used') : x.maker === 'store' ? t('ty.store') : x.maker ? esc(makerOf(x.maker)?.name ?? '') : t('ty.opening'); return `${stockName(x.type)}, ${x.model ? esc(designOf(x.model)?.name ?? '') + ', ' : x.design ? t('ty.own') + ', ' : ''}${from}`;
}
export function typesPart(g: Game) {
  const list = [...typesHeld(g).values()], fam = new Set(list.map(familyKey)).size;
  return `<details><summary>${t('ty.count', { n: list.length, cap: TYPE_CAP, f: fam })}</summary><p class="why"><small>${t('ty.why', { a: `${(MIX.perFamily * 100).toFixed(1)}%`, b: `${(NEW_TYPE.keepSibling * 100).toFixed(1)}%` })}</small></p><table>${list.sort((a, b) => b.n - a.n).map((x) => `<tr><td>${typeName(x)}</td><td class="n">${x.n}</td></tr>`).join('')}</table></details><div class="row">${btn('museum', t('mu.open'))}</div>`;
}
