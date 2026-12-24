/** node sum.mjs <monkey files…>: problems grouped by kind, with the seeds to replay them. */
import { readFileSync } from 'node:fs';
const games = process.argv.slice(2).flatMap((f) => JSON.parse(readFileSync(f, 'utf8'))), by = new Map(), ref = new Map();
for (const g of games) { for (const p of g.problems) { const k = p.what.replace(/[\d.-]+/g, '#').slice(0, 260), x = by.get(k) ?? { n: 0, seeds: [], eg: p }; x.n++; x.seeds.push(g.seed); by.set(k, x); } for (const [k, n] of Object.entries(g.refused)) ref.set(k, (ref.get(k) ?? 0) + n); }
console.log(`${games.length} games, ${games.reduce((a, g) => a + g.day, 0)} days, ${games.reduce((a, g) => a + g.presses, 0)} presses`);
for (const [, x] of [...by].sort((a, b) => b[1].n - a[1].n)) console.log(`\n[${x.n} games] seeds ${x.seeds.slice(0, 5)} day ${x.eg.day}\n  ${x.eg.what.slice(0, 420)}\n  after: ${x.eg.after}`);
console.log('\nButtons on screen that were refused:'); for (const [k, n] of [...ref].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(` ${n}  ${k}`);
const s = {}; for (const g of games) { const x = (s[`${g.style}/${g.mode}`] ??= []); x.push(g); } console.log('\nstyle/mode: games, average peninsula cash RMm, rescues, over'); for (const [k, x] of Object.entries(s)) console.log(` ${k}: ${x.length}, ${Math.round(x.reduce((a, g) => a + g.cash.peninsula, 0) / x.length)}, ${x.reduce((a, g) => a + g.rescues[0], 0)}, ${x.filter((g) => g.over !== null).length}`);
