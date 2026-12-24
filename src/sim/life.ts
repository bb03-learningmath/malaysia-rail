/** Life beside the railway: small encounters in quiet weeks, milestones of the first line, and the newspaper that tells it all again. None of it changes money, riders or levels. */
import { LIFE } from '../config/works';
import { MOMENTS } from '../data/moments';
import { calendarMonth, isMonthEnd } from './calendar';
import type { Game, Result } from './game';
import { lineRiders } from './progress';
import { questOf } from './quests';
import { pick } from './rng';

export const momentOf = (id: string) => MOMENTS.find((m) => m.id === id)!;
export function lifeDay(g: Game) {
  const st = g.state, l = (st.life ??= { met: {}, last: st.day, mile: 0, papers: 0 });
  // Somebody comes by when nobody else is waiting.
  const busy = st.quests.offers.length || st.quests.active.some((r) => questOf(r.id).stages[r.stage]?.type === 'choice') || l.now;
  if (busy) { if (!l.now) l.last = Math.max(l.last, st.day - LIFE.quiet + 4); } else if (st.day - l.last >= LIFE.quiet) {
    const left = MOMENTS.filter((m) => !l.met[m.id]); if (left.length) { l.now = pick(left, st.seed, 'moment', st.day).id; l.last = st.day; g.alert('info', 'peninsula', { key: 'alert.moment', args: { name: momentOf(l.now).name } }, { kind: 'moment', id: l.now }); }
  }
  const now = lineRiders(g), next = LIFE.miles.filter((n) => n > l.mile && now >= n).at(-1); if (next) { l.mile = next; if (st.day > 20) g.alert('info', 'peninsula', { key: 'alert.mile', args: { n: next } }, { kind: 'quest', id: 'act' }); }
  if (isMonthEnd(st.day) && calendarMonth(st.day) % 3 === 2) { l.papers++; g.alert('info', 'peninsula', { key: 'alert.paper' }, { kind: 'paper', id: String(l.papers) }); }
}
/** The player answers a small question. */
export function meet(g: Game, id: string, answer: string): Result {
  const l = g.state.life; if (!l || l.now !== id || (answer !== 'a' && answer !== 'b')) return g.no('answered');
  l.met[id] = { day: g.state.day, said: answer }; delete l.now; l.last = g.state.day; return { ok: true };
}
