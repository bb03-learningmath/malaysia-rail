// The same clicks on whichever build is being served on port 5191, three times each, median in ms. Usage: node docs/reviews/scripts/qa-compare.mjs <a day600.json from Milestone 2>
import { readFileSync } from 'node:fs';
import { open, sleep } from './qa-lib.mjs';
const save = readFileSync(process.argv[2], 'utf8');
for (const rate of [1, 4, 6]) { const g = await open({ save, ctx: { reducedMotion: 'reduce' } }), p = g.page, c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate });
  const run = async (f, prep) => { const l = []; for (let i = 0; i < 3; i++) { await p.evaluate(`(${prep})(${i})`); await sleep(400); l.push(await p.evaluate(`(()=>{const a=performance.now();(${f})(${i});return performance.now()-a})()`)); await sleep(400); } return Math.round(l.sort((a, b) => a - b)[1]); };
  const bus = await run("()=>{const s=document.querySelector('[data-s=busAt]');s.value='h-putih';s.dispatchEvent(new Event('change',{bubbles:true}))}", "()=>{window.__game.bump();document.querySelector('#tab-buses').click();const s=document.querySelector('[data-s=busAt]');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}))}");
  const trips = await run("(i)=>{document.querySelector('#edit [name=trips]').value=String(9+i);document.querySelector('#edit .main').click()}", "()=>{window.__map.onPick('service','sh2')}"); console.log(`CPU ${rate}x: choose a station for a new bus ${bus} ms, change trips and save ${trips} ms`); await g.browser.close(); }
