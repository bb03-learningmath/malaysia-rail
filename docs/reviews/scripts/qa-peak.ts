// The simulation does not check extra peak trips. Usage: node --max-old-space-size=600 docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-peak.ts [extra trips]
import { fresh } from '../../../tests/world';
export default function main([n = '1000']: string[]) { const g = fresh(1); g.state.player.sandbox = true; const t = performance.now(), r = g.editService('kv1', { peakExtra: +n }); console.log(r, `${(performance.now() - t).toFixed(0)} ms, trains ${g.trainsOf('kv1').length}`); }
