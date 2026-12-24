/** Opening accounts and quick forecasts: what one month costs and earns under single changes. */
import { REGION_BUDGET } from '../../../src/config/balance';
import { fresh, M, id } from './balance-lib';
import type { Game } from '../../../src/sim/game';
import type { RegionId } from '../../../src/sim/types';
const month = (label: string, change: (g: Game) => void, r: RegionId = 'peninsula', months = 1) => {
  const g = fresh(1); change(g); const from = g.state.regions[r].cash; const t = Date.now();
  const n = [31, 59, 90, 120, 151, 181][months - 1]; for (let i = 0; i < n; i++) g.endDay(false);
  const rep = g.state.regions[r].reports.at(-1)!; console.log(label.padEnd(34), 'net of month', months, M(Object.entries(rep.totals).filter(([k]) => !['changes', 'loan', 'rescue'].includes(k)).reduce((a, [, v]) => a + v!, 0)), 'cash', M(g.state.regions[r].cash), 'riders', Math.round(rep.ridersPerDay), JSON.stringify(Object.fromEntries(Object.entries(rep.totals).map(([k, v]) => [k, M(v!)]))), `${Date.now() - t}ms`);
  return g;
};
export default (args: string[]) => {
  const g = month('nothing', () => {});
  for (const [id, b] of Object.entries(g.state.regions.peninsula.reports[0].byService)) console.log('  ', id, 'riders', Math.round(b.riders), 'income', M(b.fares), 'cost', M(b.cost), 'result', M(b.fares - b.cost));
  month('sabah nothing', () => {}, 'sabah'); month('sarawak nothing', () => {}, 'sarawak');
  month('low upkeep', (g) => g.setUpkeep('peninsula', 'low')); month('high upkeep', (g) => g.setUpkeep('peninsula', 'high'));
  month('all passenger trains paused', (g) => { for (const s of g.services('peninsula')) if (s.fare) g.editService(s.id, { status: 'paused' }); });
  month('losing services paused', (g) => { const k = fresh(1); for (let i = 0; i < 31; i++) k.endDay(false); for (const [id, b] of Object.entries(k.state.regions.peninsula.reports[0].byService)) if (b.fares < b.cost) g.editService(id, { status: 'paused' }); });
  for (const n of [10, 20, 45, 90]) month(`freight ${n} trips each`, (g) => { for (const s of g.services('peninsula')) if (!s.fare) g.editService(s.id, { tripsPerDay: n }); });
  for (const k of [0.5, 2, 3, 4, 6]) month(`fares x${k}, month 6`, (g) => { for (const s of [...g.services('peninsula')]) if (s.fare && s.status === 'running') { const f = g.fare(s)!; const r = g.editService(s.id, {}, { base: Math.min(20, f.base * k), perKm: Math.min(1, f.perKm * k) }); if (!r.ok) console.log(s.id, r); } }, 'peninsula', 6);
  month('fares x1, month 6', () => {}, 'peninsula', 6);
};
