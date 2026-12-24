/** Panels added with Milestone 5: holidays and events, staff help, lasting gains, train colours and the first steps. */
import { EVENTS, HELP, MASTERY, PAINT, RANKS, RUSH } from '../config/m5';
import { dateName, t } from '../i18n';
import type { TextKey } from '../i18n/en';
import type { Game } from '../sim/game';
import { gain, masteryLeft, paints } from '../sim/mastery';
import { live } from '../sim/projects';
import { holidayOn, nextHoliday } from '../sim/season';
import { DEPUTY } from '../data/cast';
import { talk } from './talk';
import { esc, pct, rm, tag } from './dom';
import { btn } from './panels';
import type { View } from './views';

const K = (k: string) => k as TextKey;
export function seasonPart(v: View) {
  const g = v.game, st = g.state, r = v.region, h = holidayOn(st.day, r), n = nextHoliday(st.day, r), on = st.events.active.filter((e) => e.region === r);
  return `<h3 ${on.length ? 'data-open' : ''}>${t('sn.title')}</h3><p>${h ? t('sn.now', { name: t(K('hol.' + h.id)), to: dateName(h.to) }) + ' ' : ''}${t('sn.next', { name: t(K('hol.' + n.id)), from: dateName(n.from), to: dateName(n.to) })} <small class="why">${t('sn.guess')}</small> ${tag('estimated')}</p>
    <details><summary>${t('sn.plan')}: ${t(K('sn.' + st.rush), { n: pct(RUSH.extra[st.rush]) })}</summary>${([0, 1, 2] as const).map((i) => btn(`rush|${i}`, `<b>${t(K('sn.' + i), { n: pct(RUSH.extra[i]) })}</b><small>${t(K('sn.d' + i), { c: pct(RUSH.cost[i]) })}</small>`, { cls: 'choice', pressed: st.rush === i })).join('')}</details>
    ${on.map((e) => { const k = EVENTS[e.id]; return `<article class="card"><h4>${t(K('ev.' + e.id))}</h4><p>${t(K('evd.' + e.id))} <small>${t('sn.until', { date: dateName(e.until) })}</small></p>${e.fixed ? `<p>✓ ${t('sn.done')}</p>` : k.fix ? btn(`event|${e.id}`, `${t(K('evf.' + e.id))}: ${rm(k.fix.cost)}`, { cls: 'choice' }) : ''}</article>`; }).join('')}`;
}
export function helpPart(v: View) {
  const st = v.game.state, box = (k: string, on: boolean, text: string, attrs: string) => `<label class="check"><input type="checkbox" ${attrs} data-k="help-${k}" ${on ? 'checked' : ''}> <span><b>${t(K('hp.' + k))}</b><small class="why">${text}</small></span></label>`;
  return `<details class="card" data-k="help"><summary><b>${t('hp.title')}</b></summary><p class="why"><small>${t('hp.why')}</small></p>${(['timetable', 'buses'] as const).map((k) => box(k, st.help[k], t(K('hpd.' + k), { n: rm(HELP[k].perMonth) }), `data-s="help" data-id="${k}"`)).join('')}${box('repairs', st.regions[v.region].autoCare, t('hpd.repairs'), 'data-s="autoCare"')}</details>`;
}
export function masteryPart(g: Game) {
  const left = masteryLeft(g), top = paints(g);
  return `<h3>${t('ms.title')}</h3><p><b>${t('ms.points', { n: Math.max(0, left) })}</b></p><p class="why">${t('ms.why')}</p><table>${Object.keys(MASTERY).map((id) => { const n = g.state.player.mastery[id] ?? 0; return `<tr><td><b>${t(K('ms.' + id))}</b><br><small>${t('ms.rank', { n, max: RANKS, now: (gain(g, id) * 100).toFixed(1) + '%' })}</small></td><td class="n">${btn(`master|${id}`, t('ms.add'), { off: left < 1 || n >= RANKS })}</td></tr>`; }).join('')}</table>
    ${top > 1 ? `<h3>${t('pr.title')}</h3><p class="why">${t('pr.why')}</p><div class="row">${PAINT.slice(0, top).map((c, i) => btn(`paint|${i}`, `<span class="swatch" style="background:${c}" aria-hidden="true"></span> ${t('pr.colour', { n: i + 1 })}`, { pressed: g.state.player.paint === i })).join('')}</div>` : ''}`;
}

// ---- first steps ----
const KEY = 'restoring-malayan-rail-guide', STEPS = 8;
let step = 0;
export function startGuide(force = false) { step = !force && localStorage.getItem(KEY) === 'done' ? 0 : 1; }
/** Moves on when the player has done what the step asks for. */
function passed(g: Game, sel: string): boolean {
  const s = g.service('sh2'); if (step === 3) return sel === 'sh2'; if (step === 4) return !!s && s.tripsPerDay >= 8; if (step === 5) return s?.status === 'running'; if (step === 6) return live(g).some((p) => p.kind === 'halt'); if (step === 7) return g.state.day > 0; return false;
}
export function drawGuide(g: Game, sel: string) {
  const el = document.querySelector<HTMLElement>('#guide')!; while (step && passed(g, sel)) step++; el.hidden = !step; if (!step) { el.innerHTML = ''; return; }
  const html = `<h2>${t('tu.title')}</h2><p><small>${t('tu.step', { n: step, all: STEPS })}</small></p>${talk(DEPUTY, t('who.deputy'), esc(t(K('tu.' + step))), step === STEPS ? 'glad' : 'calm', 72)}<div class="row"><button class="main" data-g="next">${t(step === STEPS ? 'tu.done' : 'tu.next')}</button>${step === STEPS ? '' : `<button data-g="skip">${t('tu.skip')}</button>`}</div>`;
  if (el.innerHTML === html || el.dataset.now === html) return; const had = el.contains(document.activeElement); el.innerHTML = html; el.dataset.now = html; if (had) el.querySelector('button')!.focus();
  el.onclick = (e) => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; if (b.dataset.g === 'skip' || step === STEPS) { step = 0; localStorage.setItem(KEY, 'done'); } else step++; drawGuide(g, sel); };
}
