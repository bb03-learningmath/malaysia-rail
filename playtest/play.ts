/** node play.mjs <game file> new <seed> [normal|hard|sandbox|free|act2 … act7]
 *  node play.mjs <game file> "<command>" "<command>" …      node play.mjs <game file> replay [number of commands] */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Rig, type Mode } from './rig';
const [file, ...cmds] = process.argv.slice(2);
/** A file called "deadline" beside the game files holds the time (ms) at which players must stop. */
const end = join(dirname(file), 'deadline'); if (cmds[0] !== 'replay' && existsSync(end) && Date.now() > +readFileSync(end, 'utf8')) { console.log('TIME IS UP. Stop playing and send your report now with what you have.'); process.exit(0); }
let r: Rig;
if (cmds[0] === 'new') { r = new Rig(+cmds[1] || 1, (cmds[2] ?? 'normal') as Mode); console.log(r.head()); }
else if (!existsSync(file)) { console.error('No such game. Start one with: new <seed>'); process.exit(1); }
else if (cmds[0] === 'replay') { const o = JSON.parse(readFileSync(file, 'utf8')); r = new Rig(o.seed, o.mode); for (const c of o.log.slice(0, +cmds[1] || undefined)) console.log(`> ${c}\n${r.run(c).slice(0, 600)}`); console.log(r.run('problems')); process.exit(0); }
else { r = Rig.load(readFileSync(file, 'utf8')); for (const c of cmds) { const n = r.problems.length, s = r.run(c); console.log(`> ${c}\n${s.length > 9000 ? s.slice(0, 9000) + '\n… (cut)' : s}`); for (const p of r.problems.slice(n)) console.log(`!! AUTOMATIC CHECK: ${p.what}`); } }
writeFileSync(file, r.save());
