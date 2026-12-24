/** Winning Act 1 without a halt: a long service that touches the branch, cut back to its two ends on the last day of each month. */
import { fresh, id, M, ok } from './balance-lib';
import { branchShare, lineRiders, levelOf } from '../../../src/sim/progress';
import { stationsBetween } from '../../../src/sim/game';
import { isMonthEnd } from '../../../src/sim/calendar';
export default (args: string[]) => {
  for (const from of (args[0] ?? 'Kulai,Kluang,Segamat,Gemas').split(',')) for (const trips of (args[1] ?? '8').split(',').map(Number)) for (const seed of (args[2] ?? '1').split(',').map(Number)) for (const trick of [true, false]) {
    const g = fresh(seed), st = g.state, all = stationsBetween(g.graph, id(from), id('Pasir Gudang'))!, log: string[] = [];
    const s = ok(g.addService({ region: 'peninsula', stock: 'shuttleDmu', stops: all, tripsPerDay: trips, base: 1, perKm: 0.11 })).id as string;
    for (let i = 0; i < 540 && st.act.won === null; i++) {
      if (st.day === 10) ok(g.addBus(id('Pasir Gudang'), g.ideas(id('Pasir Gudang'))[0], Math.min(60, trips), true));
      const last = isMonthEnd(st.day); if (trick && last) ok(g.editService(s, { stops: [all[0], all[all.length - 1]] }));
      const share = branchShare(g), shown = Math.round(lineRiders(g)); g.endDay(false);
      if (trick && last) ok(g.editService(s, { stops: all }));
      if (last) log.push(`${Math.round(st.regions.peninsula.reports.at(-1)!.byService[s].riders)}x${share.toFixed(2)}(${shown})`);
    }
    console.log(from, trips, 's' + seed, trick ? 'cut back on last days' : 'left alone', 'won', st.act.won, 'cash', M(st.regions.peninsula.cash), 'level', levelOf(st.player.xp).level, 'halts 0 | month riders x share:', log.slice(0, 14).join(' '));
  }
};
