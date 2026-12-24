/** Good and bad years. When they come follows from the seed alone, so the same game always meets the same weather. The player sees each one coming, though not every forecast comes true. */
import { CALM_FX, ECON, SPELLS, type Fx } from '../config/m11';
import { dayOfMonth, monthIndex } from './calendar';
import type { Game, Result } from './game';
import { trust } from './projects';
import { rand } from './rng';

export interface Outlook { key: number; id: string; from: number; to: number; comes: boolean }
/** The spell with number `k`: months from and to, and whether the forecast comes true. */
export function spellNo(seed: number, k: number): Outlook {
  const ids = Object.keys(SPELLS), start = (n: number) => ECON.first + n * ECON.every + Math.floor(rand(seed, 'spellAt', n) * ECON.jitter); let i = -1;
  for (let n = 0; n <= k; n++) { const j = Math.floor(rand(seed, 'spell', n) * (n ? ids.length - 1 : ids.length)); i = n && j >= i ? j + 1 : j; } // never the same kind twice in a row
  const id = ids[i], from = start(k), [a, b] = SPELLS[id].months; return { key: k, id, from, to: Math.min(from + Math.round(a + rand(seed, 'spellLong', k) * (b - a)), start(k + 1) - ECON.warn), comes: rand(seed, 'spellSure', k) < ECON.sure }; // over before the next warning
}
/** What is forecast or under way in a month. Null in quiet times and in calm mode. */
export function outlookOn(g: Game, month = monthIndex(g.state.day)): (Outlook & { now: boolean }) | null {
  if (g.state.economy.calm) return null; const k0 = Math.max(0, Math.floor((month + ECON.warn - ECON.first) / ECON.every) - 1);
  for (let k = k0; k <= k0 + 2; k++) { const s = spellNo(g.state.seed, k); if (month >= s.from - ECON.warn && month < (s.comes ? s.to : s.from)) return { ...s, now: month >= s.from }; }
  return null;
}
const memo = new WeakMap<object, { key: string; fx: Fx }>();
/** Everything that the present spell changes, with the player's answer worked in. */
export function econ(g: Game): Fx {
  const e = g.state.economy, month = monthIndex(g.state.day), o0 = e.calm ? '' : Object.values(e.done).join(), key = `${g.state.seed}|${month}|${o0}|${e.calm}`, hit = memo.get(e); if (hit?.key === key) return hit.fx;
  const o = outlookOn(g, month), s = o?.now ? SPELLS[o.id] : null, a = s && e.done[o!.key] ? s.answers[e.done[o!.key]] : null, fx = s ? { ...CALM_FX, ...s.fx, ...a?.fx } : CALM_FX; memo.set(e, { key, fx }); return fx;
}
export const answerPrice = (g: Game, o: Outlook & { now: boolean }, id: string) => { const a = SPELLS[o.id].answers[id], owed = Object.values(g.state.regions).reduce((n, r) => n + r.loan, 0); return Math.round((a.cost + (a.part ?? 0) * owed) * (o.now ? 1 : ECON.early) / 1000) * 1000; };
export function answerEcon(g: Game, id: string): Result {
  const st = g.state, o = outlookOn(g); if (!o || !SPELLS[o.id].answers[id]) return g.no('gone'); if (st.economy.done[o.key]) return g.no('already'); const n = answerPrice(g, o, id); if (st.regions.peninsula.cash < n) return g.no('noCash');
  g.pay('peninsula', 'changes', 'economy', n); st.economy.done[o.key] = id; const t = SPELLS[o.id].answers[id].trust; if (t) for (const s of g.busiest('peninsula', 6)) trust(g, s, t); g.bump(); g.choice(); return { ok: true };
}
export function setCalmEcon(g: Game, on: boolean): Result { g.state.economy.calm = on; g.bump(); g.choice(); return { ok: true }; }
/** On the first of a month: tells the player what is coming, what has come, and what did not. */
export function econDay(g: Game) {
  const st = g.state; if (dayOfMonth(st.day + 1) !== 1 || st.economy.calm) return; const m = monthIndex(st.day + 1), was = outlookOn(g, m - 1), o = outlookOn(g, m), say = (level: 'info' | 'warning', key: string, id: string) => g.alert(level, 'peninsula', { key, args: { name: '@ec.' + id, n: ECON.warn } }, { kind: 'money', id: 'economy' });
  if (was && (!o || o.key !== was.key)) say('info', was.now ? 'alert.econOver' : 'alert.econMissed', was.id); if (o && (!was || was.key !== o.key)) say('warning', 'alert.econSoon', o.id); else if (o?.now && !was!.now) say('warning', 'alert.econNow', o.id);
  if (!!was?.now !== !!o?.now) g.bump();
}
