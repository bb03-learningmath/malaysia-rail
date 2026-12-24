/** A simple player for tests: does the sensible things in Act 1, using nothing a real player could not do. */
import { SKILLS } from '../src/data/skills';
import { answer, live, offer, propose } from '../src/sim/projects';
import { learn, onOffer, pointsLeft } from '../src/sim/progress';
import { accept, choose, questOf, test } from '../src/sim/quests';
import type { Game } from '../src/sim/game';
import type { MeasureId } from '../src/sim/types';

export const HALTS = ['h-daya', 'h-alam', 'h-putih'];
export function playDay(g: Game, o: { trips?: number; buses?: boolean; halts?: boolean; quests?: boolean; routes?: number; shelter?: boolean } = {}) {
  const st = g.state, sh = g.service('sh2')!, trips = o.trips ?? 8;
  if (st.day === 2) g.editService('sh2', { status: 'running', tripsPerDay: trips, firstDep: 330, lastDep: 1320 });
  if (o.halts !== false && st.day === 5) for (const h of HALTS) propose(g, 'halt', [h]);
  for (const p of live(g)) if (p.kind === 'halt') {
    if (p.stage === 'talks' && !p.measures.includes('townHall')) offer(g, p.id, 'townHall');
    if (p.stage === 'submission') for (const x of p.groups) if (x.support < -8) offer(g, p.id, x.concern as MeasureId);
    if (p.ask === 'objections') answer(g, p.id, 'redesign'); if (p.ask === 'court') answer(g, p.id, 'settle'); if (p.ask === 'money') answer(g, p.id, 'retry');
    if (p.ask === 'tender') answer(g, p.id, 'bid:1'); if (p.ask === 'ground') answer(g, p.id, 'pile');
  }
  // Call at each halt as it opens, in the order along the line.
  for (const h of HALTS) if (g.graph.stations.has(h) && !sh.stops.includes(h)) { const s = [...sh.stops]; const at = HALTS.filter((x) => s.includes(x) && HALTS.indexOf(x) < HALTS.indexOf(h)).length; s.splice(1 + at, 0, h); g.editService('sh2', { stops: s }); }
  if (o.buses !== false && st.day % 30 === 20) {
    for (const s of sh.stops) if (st.buses.filter((b) => b.station === s).length < (o.routes ?? 3)) { const i = g.ideas(s)[0]; if (i) g.addBus(s, i, trips, true); }
    for (const b of st.buses) if (!g.inStep(b)) g.editBus(b.id, { trips, timed: true });
  }
  if (o.shelter !== false && st.day % 30 === 25) for (const x of sh.stops) if (!st.fit[x]?.shelter) propose(g, 'upgrade', [x], 'shelter');
  if (o.quests !== false) {
    for (const q of [...st.quests.offers]) accept(g, q.id);
    for (const r of [...st.quests.active]) { const s = questOf(r.id).stages[r.stage]; if (s.type === 'choice') { const c = s.choices.find((x) => (!x.needs || test(g, x.needs, r)) && !(x.effects.some((e) => e.do === 'trimTarget'))); if (c) choose(g, r.id, c.id); } }
  }
  if (pointsLeft(g) > 0) { const s = onOffer(g)[0]; if (s) learn(g, s.id); }
}
export const known = SKILLS.length;
