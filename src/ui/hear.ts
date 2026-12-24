/** Decides when something sounds, and draws the switches for music and sounds. */
import { STOCK } from '../config/balance';
import { t } from '../i18n';
import type { Game } from '../sim/game';
import { levelOf } from '../sim/progress';
import type { Project, RegionId, ServiceSpec } from '../sim/types';
import type { Mood } from './faces';
import { Sound, type TrainKind } from './sound';

export const sound = new Sound();
const NOTE = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7 15.5V4.2l9-1.7v11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="4.9" cy="15.6" rx="2.6" ry="2.1" fill="currentColor"/><ellipse cx="13.9" cy="13.7" rx="2.6" ry="2.1" fill="currentColor"/><path class="off" d="M2 2l16 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const HORN = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 7.6h3.4L10 3.6v12.8l-4.6-4H2z" fill="currentColor"/><path d="M13 7a4.2 4.2 0 010 6M15.4 4.6a7.6 7.6 0 010 10.8" class="on" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="off" d="M2 2l16 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const one = (k: 'music' | 'fx', words: boolean) => `<button type="button" class="snd" data-snd="${k}" data-k="snd-${k}" aria-pressed="${sound.set[k]}" aria-label="${t(k === 'music' ? 'so.music' : 'so.fx')}" title="${t(k === 'music' ? 'so.music' : 'so.fx')}">${k === 'music' ? NOTE : HORN}${words ? ` ${t(k === 'music' ? 'so.music' : 'so.fx')}` : ''}</button>`;
/** The two switches, as signs for the top bar or with words for a dialog. */
export const soundButtons = (words = false) => one('music', words) + one('fx', words);
export const soundPart = () => `<h3>${t('so.title')}</h3><div class="sounds">${(['music', 'fx'] as const).map((k) => `<div class="row">${one(k, true)}<input type="range" min="0" max="100" value="${Math.round(sound.set[k === 'music' ? 'musicVol' : 'fxVol'] * 100)}" data-vol="${k}" aria-label="${t(k === 'music' ? 'so.musicVol' : 'so.fxVol')}"></div>`).join('')}</div>`;

export const kindOf = (s: ServiceSpec | undefined): TrainKind => { const k = s && STOCK[s.stock]; return !k ? 'diesel' : k.freight ? 'freight' : k.electric ? 'electric' : 'diesel'; };
/** What the ear knew at the last look, to notice what is new. */
let was: { level: number; cash: Record<string, number>; stage: Map<string, string>; done: number; last: unknown } | null = null, said = '', soon = 0;
const look = (g: Game) => ({ level: levelOf(g.state.player.xp).level, cash: Object.fromEntries(Object.entries(g.state.regions).map(([r, x]) => [r, x.cash])), stage: new Map(g.state.projects.map((p: Project) => [p.id, p.stage])), done: g.state.projects.filter((p) => p.stage === 'done').length, last: g.state.alerts.at(-1) });
/** Forget what was heard: another game was loaded. */
export const deafen = () => { was = null; };
/** After each drawing. `own` is true when the player did something, false at the end of a day. */
export function hear(g: Game, own: boolean) {
  const now = look(g), old = was; was = now; if (!old) return;
  const fresh = g.state.alerts.slice(g.state.alerts.lastIndexOf(old.last as never) + 1), building = [...now.stage].some(([id, s]) => s === 'build' && old.stage.get(id) !== 'build');
  if (now.done > old.done || fresh.some((a) => /Won$/.test(a.msg.key))) sound.play1('ready'); else if (now.level > old.level && Math.floor(now.level / 5) > Math.floor(old.level / 5)) sound.play1('level');
  else if (building) sound.play1('build'); else if (fresh.some((a) => a.level === 'critical')) sound.play1('bad');
  else if (own) { const d = Object.keys(now.cash).reduce((a, r) => a + now.cash[r] - (old.cash[r] ?? 0), 0); if (d < -900) sound.play1('spend'); else if (d > 900) sound.play1('earn'); }
  else if (fresh.some((a) => a.msg.key === 'alert.quest')) sound.play1('good'); else if (fresh.some((a) => a.level === 'warning')) sound.play1('alert');
}
function speak(e: HTMLElement) { const [seed, mood, high] = e.dataset.say!.split('|'); sound.say(seed, mood as Mood, high === '1', (e.querySelector('.say') ?? e.parentElement?.querySelector('.say'))?.textContent?.length ?? 40); }
/** Somebody new has appeared on the screen: they say something. */
export function greet() {
  clearTimeout(soon); soon = window.setTimeout(() => {
    const dlg = document.querySelector<HTMLDialogElement>('#dlg'), e = (dlg?.open ? [dlg] : [...document.querySelectorAll<HTMLElement>('#guide:not([hidden]),#panel')]).map((x) => x.querySelector<HTMLElement>('[data-say]')).find((x) => x && x.checkVisibility()); if (!e) return;
    const key = e.dataset.say! + (e.querySelector('.say') ?? e.parentElement?.querySelector('.say'))?.textContent; if (key === said) return; said = key; speak(e);
  }, 260);
}
/** `state` tells what is going on, for sounds that come by themselves while the calendar runs. */
export function startEars(state: () => { game: Game; region: RegionId; running: boolean; near: boolean; station: boolean }) {
  const wake = () => sound.wake(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true);
  document.addEventListener('visibilitychange', () => sound.hide(document.hidden));
  document.addEventListener('click', (e) => {
    const x = e.target as HTMLElement, s = x.closest?.<HTMLElement>('[data-snd]');
    if (s) { const k = s.dataset.snd as 'music' | 'fx'; sound.change({ [k]: !sound.set[k] }); for (const b of document.querySelectorAll(`[data-snd=${k}]`)) b.setAttribute('aria-pressed', String(sound.set[k])); if (k === 'fx') setTimeout(() => sound.play1('earn'), 150); return; }
    const who = x.closest?.<HTMLElement>('[data-say]'); if (who && !x.closest('button,a,summary,input')) { speak(who); return; }
    if (x.closest?.('[data-tab],summary')) sound.play1('open'); else if (x.closest?.('button')) sound.play1('click');
  }, true);
  document.addEventListener('input', (e) => { const x = e.target as HTMLInputElement; if (x.dataset.vol) sound.change({ [x.dataset.vol === 'music' ? 'musicVol' : 'fxVol']: +x.value / 100 }); });
  document.addEventListener('change', (e) => { if ((e.target as HTMLElement).dataset.vol === 'fx') sound.play1('earn'); });
  let wait = 9; setInterval(() => {
    const { game, region, running, near, station } = state(); if ((!running && !station) || --wait > 0) return; wait = 14 + Math.floor((performance.now() / 7) % 13);
    const site = running && game.state.projects.some((p) => p.region === region && p.stage === 'build'); if (site && Math.floor(performance.now() / 1000) % 2) { sound.play1('build'); return; }
    if (near || station) { const l = game.services(region).filter((s) => s.status === 'running'); if (l.length) sound.play1('pass', kindOf(l[Math.floor(performance.now()) % l.length])); }
  }, 1000);
}
