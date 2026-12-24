import type { Game } from '../src/sim/game';
import { live, propose } from '../src/sim/projects';
import { xpForLevel } from '../src/sim/progress';
import * as W from '../src/sim/factory';
import { SUPPLIERS } from '../src/config/m7';
import { after, tend } from './play2';

/** A game as it stands when Act 5 opens. */
export function after5(g: Game): Game {
  after(g, 3); const st = g.state; st.acts.won4 = 1; st.player.xp = 0; for (let l = 1; l < 331; l++) st.player.xp += xpForLevel(l); for (const k of ['strip', 'apprentices']) if (!st.player.skills.includes(k)) st.player.skills.push(k);
  st.regions.peninsula.cash = 1.5e8; st.help.fleet = true; st.fleet.know = 1; return g;
}
/** One day of Act 5: the manager runs the halls, the player builds the next stage when it is allowed and affordable. */
export function playAct5(g: Game) {
  tend(g); if (g.state.day % 10) return; const st = g.state, f = st.factory, r = st.regions.peninsula; if (r.cash < 2e7) g.borrow('peninsula', 4e7);
  const s = W.nextStage(g), at = f.site || W.stationOf(g, 'Kamunting'); if (f.stage === 2 && !f.partner) W.join(g, 'longqiao', 'even');
  if (f.stage && !st.help.works) W.setWorksHelp(g, true); if (s && !live(g).some((p) => p.kind === 'works') && W.cannotBuild(g, s, at) === null && r.cash > W.stageCost(g, s, at) * (1 - W.stageShare(g, s, at)) * 0.6) propose(g, 'works', [at], undefined, { works: s });
  if (f.stage >= 3 && !f.steady && r.cash > 5e7 && (f.design?.done || W.madeAll(g) < 40)) W.setSteady(g, 'peninsula', 'commuterEmu', 2); const spare = st.trains.filter((t) => t.type === 'commuterEmu' && t.maker === 'own' && !t.service).length; if (f.steady && (r.cash < 2e7 || spare > 4 && !f.design?.done)) W.setSteady(g, 'peninsula', 'commuterEmu', 0);
  for (const k of Object.keys(SUPPLIERS)) if (f.stage >= SUPPLIERS[k].from && !f.suppliers[k] && r.cash > 5e7) { W.growSupplier(g, k); break; }
  if (f.stage === 6 && !f.design && r.cash > 5e7) W.startDesign(g, ['light', 'tough']);
}
