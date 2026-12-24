/** Scripted bots: node monkeys.mjs <first seed> <how many> <days> <out file> <seconds>. Each presses buttons that are really on screen. */
import { writeFileSync } from 'node:fs';
import { TABS } from '../src/ui/views';
import { WORKS_LIST } from '../src/ui/station';
import { REGIONS } from '../src/sim/game';
import { lineRiders } from '../src/sim/progress';
import { Rig, type Mode } from './rig';
const [from, count, days, out, secs] = process.argv.slice(2), stopAt = Date.now() + 1000 * +secs, games: any[] = [];
const STYLES = ['random', 'spender', 'idle', 'miser', 'builder'] as const, MODES: Mode[] = ['normal', 'act4', 'hard', 'act6', 'sandbox', 'act2', 'act7', 'free', 'act3', 'act5'];
for (let seed = +from; seed < +from + +count && Date.now() < stopAt; seed++) {
  let u = seed * 7919 + 1; const rnd = () => { u = (u * 1103515245 + 12345) % 2147483648; return u / 2147483648; }, pick = <T,>(x: T[]) => x[Math.floor(rnd() * x.length)];
  const style = STYLES[seed % 5], mode = MODES[Math.floor(seed / 5) % 10], r = new Rig(seed, mode), refused: Record<string, number> = {}; let presses = 0; r.exact = false;
  while (r.g.state.day < +days && r.g.state.player.over === null && Date.now() < stopAt) {
    const n = style === 'idle' ? 0 : Math.floor(rnd() * 5);
    for (let i = 0; i < n; i++) {
      if (rnd() < 0.1) r.run('region ' + pick(REGIONS));
      const g = r.g, own = g.services(r.region), st = [...g.graph.stations.values()].filter((s) => s.playable && s.region === r.region), where = rnd();
      const html = r.guard('screen', () => where < 0.55 ? r.html(...(rnd() < 0.3 ? ['lines', pick(Object.keys(g.net.lines ?? { cross: 1 }))] : [pick(TABS), '']) as [string, string]) : where < 0.7 && st.length ? r.html('plan', pick(st).id, [pick(WORKS_LIST)]) : where < 0.8 && st.length ? r.html('buses', pick(st).id) : where < 0.9 && st.length ? r.html(pick(st).id) : own.length ? r.html(pick(own).id) : '') ?? '';
      let b = r.buttons(html); if (style === 'miser') b = b.filter((x) => !/upgrade|propose|bus\||line\||coach/.test(x)); if (style === 'builder') { const c = b.filter((x) => /upgrade|propose|bus\||line\||coach|answer|study|learn/.test(x)); if (c.length) b = c; }
      let c = b.length ? pick(b) : ''; if (own.length && rnd() < 0.2) c = pick([`edit ${pick(own).id} trips=${1 + Math.floor(rnd() * 60)}`, `edit ${pick(own).id} status=${pick(['running', 'paused'])}`, `edit ${pick(own).id} base=${(rnd() * 5).toFixed(1)} perkm=${(rnd() * 0.5).toFixed(2)}`, `loan ${style === 'spender' ? 5e7 : 1e7}`]);
      if (!c) continue; presses++; const s = r.run(c); if (s.startsWith('REFUSED') && c.startsWith('do ')) { const k = c.slice(3).split('|')[0] + ': ' + s.slice(9, 110); refused[k] = (refused[k] ?? 0) + 1; }
    }
    r.run('day ' + (1 + Math.floor(rnd() * 12)));
  }
  r.deep(); const st = r.g.state;
  games.push({ seed, style, mode, day: st.day, presses, cash: Object.fromEntries(REGIONS.map((x) => [x, Math.round(st.regions[x].cash / 1e6)])), rescues: REGIONS.map((x) => st.regions[x].rescues), over: st.player.over, won: st.act.won, xp: st.player.xp, line: Math.round(lineRiders(r.g)), problems: r.problems, refused, log: r.problems.length ? r.log : undefined });
  writeFileSync(out, JSON.stringify(games));
}
console.log(out, games.length, 'games');
