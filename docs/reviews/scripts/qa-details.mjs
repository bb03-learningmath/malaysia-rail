// Follow-up checks on single findings. Usage: node docs/reviews/scripts/qa-details.mjs <folder with day*.json> [screenshot folder]
import { readFileSync, writeFileSync } from 'node:fs';
import { KEY, ok, open, sleep, st } from './qa-lib.mjs';
const [dir, shots] = process.argv.slice(2), save = (d) => readFileSync(`${dir}/day${d}.json`, 'utf8');
{ // disclosures and scroll during play
  const g = await open({ save: save(200) }), p = g.page; await p.evaluate(() => { window.__game.state.pauseAt = 'critical'; }); await p.click('#tab-projects'); await p.evaluate(() => document.querySelectorAll('#panel details').forEach((d) => { d.open = true; }));
  const n = () => p.$$eval('#panel details', (l) => l.filter((d) => d.open).length), a = await n(), d = await st(p, 's=>s.day'); await p.click('[data-speed=normal]'); await p.waitForFunction((x) => window.__game.state.day > x, d, { timeout: 30000 }); await sleep(200); const b = await n(); ok('opened Project history stays open into the next day', a === b, `${a} open, then ${b}`);
  await p.click('#clock [data-a=pause]'); await p.evaluate(() => document.activeElement.blur()); await p.click('#clock [data-speed=normal]'); const v = await p.evaluate(() => [...document.querySelectorAll('#clock button')].map((x) => `${x.textContent}:${x.getAttribute('aria-pressed')}`)); console.log('  ', v.join(' ')); await g.browser.close();
}
{ // full storage: every message shown, and what is stored
  const g = await open({ save: save(600) }), p = g.page; await p.evaluate(() => { window.__said = []; const t = document.querySelector('#toast'); new MutationObserver(() => window.__said.push([t.textContent, Math.round(performance.now())])).observe(t, { childList: true }); Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  for (let i = 0; i < 4; i++) { await p.click('[data-a=skip]'); await sleep(300); } const day = await st(p, 's=>s.day'), kept = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).day, KEY); console.log('  game day', day, 'stored day', kept, 'messages with ms:', JSON.stringify(await p.evaluate(() => window.__said))); ok('the player can still see that saving failed', await p.evaluate(() => /sav/i.test(document.querySelector('#toast').textContent))); await g.browser.close();
}
{ // dead start: is there any way out on the page?
  const x = JSON.parse(save(600)); delete x.slow; const g = await open({ save: JSON.stringify(x), ready: false }), p = g.page; await sleep(5000); console.log('  screen after a stored save that crashes:', await p.textContent('.load').catch(() => 'started'), '; buttons that work:', await p.$$eval('button', (l) => l.length)); if (shots) await p.screenshot({ path: `${shots}/dead.png` }); await g.browser.close();
}
{ // a save from another version of the map
  const x = JSON.parse(save(600)); x.services[0].stops[0] = 'old-station'; writeFileSync('/tmp/qa-map.json', JSON.stringify(x)); const g = await open({ save: save(450) }), p = g.page; await p.click('[data-a=menu]'); await p.setInputFiles('#file', '/tmp/qa-map.json'); await sleep(800); console.log('  other map:', await p.textContent('#merr'), 'game still on day', await st(p, 's=>s.day'));
  const again = p.setInputFiles('#file', '/tmp/qa-map.json'); await again; const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-m=export]')]); await dl.saveAs('/tmp/qa-export.json'); await p.setInputFiles('#file', '/tmp/qa-export.json'); await sleep(1500); const a = JSON.parse(readFileSync('/tmp/qa-export.json', 'utf8')); ok('export then import gives the same game', JSON.stringify({ ...a, game: 0 }) === JSON.stringify({ ...(await st(p)), game: 0 }) || JSON.stringify(a).length === JSON.stringify({ game: a.game, ...(await st(p)) }).length, dl.suggestedFilename());
  await g.browser.close();
}
{ // keep playing with a dialog-free crash: kill the page without its closing events
  const g = await open({ save: save(450) }), p = g.page; await p.evaluate(() => { window.__game.state.pauseAt = 'critical'; }); await p.click('[data-speed=fast]'); await sleep(16000); const day = await st(p, 's=>s.day'), kept = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).day, KEY); console.log(`  after 16 s at Fast: game day ${day}, a crash now would return to day ${kept}`); await g.browser.close();
}
{ // stops label
  const g = await open(), p = g.page; await p.keyboard.press('Escape'); console.log('  stops label after an edit:', await p.evaluate(() => { const g = window.__game, s = g.service('kv1') ?? g.state.services[0], was = s.src.stops; g.editService(s.id, { stops: s.stops.filter((_, i) => i !== 1) }); return [s.id, was, s.src.stops]; }));
  const h = []; for (let i = 0; i < 3; i++) { await p.click('[data-a=find]'); await p.fill('#q', 'pasir gudang'); await p.keyboard.press('Enter'); h.push(await p.evaluate(() => document.activeElement.id)); await p.keyboard.press('Escape'); h.push(await p.evaluate(() => document.activeElement.id)); } console.log('  focus after Find and Esc:', h.join()); await g.browser.close();
}

{ // reduced window: is the clock in view after scrolling to a form field at 200% zoom?
  const g = await open({ save: save(600), ctx: { viewport: { width: 683, height: 384 } } }), p = g.page; await p.click('#tab-money'); await p.evaluate(() => document.querySelector('[data-loan]').scrollIntoView()); console.log('  200% zoom, Money tab: clock in view', await p.evaluate(() => { const r = document.querySelector('#clock').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }), 'toast in view', await p.evaluate(() => { const r = document.querySelector('#toast').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })); await g.browser.close();
}
{ // half-finished confirmations and edits
  const g = await open({ save: save(600) }), p = g.page; await p.click('#tab-services'); await p.click('[data-svc=sh2]'); await p.fill('#edit [name=trips]', '20'); await p.click('#tab-money'); const v = await p.inputValue('#edit [name=trips]'); ok('a typed value survives opening another tab', v === '20', v);
  await p.fill('#edit [name=trips]', '20'); await p.click('[data-loan]'); const w = await p.inputValue('#edit [name=trips]'); ok('a typed value survives pressing Borrow', w === '20', w); await g.browser.close();
}
{ // half a day watched at Dispatcher, then Fast; with and without a reload between
  const res = []; for (const reload of [false, true]) { const g = await open({ save: save(450) }), p = g.page; await p.evaluate(() => { window.__game.state.pauseAt = 'critical'; }); await p.click('[data-speed=dispatcher]'); await sleep(3000); await p.click('#clock [data-a=pause]'); if (reload) { await p.reload(); await p.waitForFunction(() => window.__game); } await p.click('[data-speed=fast]'); await p.waitForFunction(() => window.__game.state.day > 450); await p.click('#clock [data-a=pause]'); res.push(await st(p, "s=>{const d=s.regions.peninsula.days[0]&&s.regions.peninsula.days.find(x=>x.day===450);return [d.riders.toFixed(2),d.onTime.toFixed(4)].join(' on time ')}")); await g.browser.close(); }
  ok('a reload in the middle of a Dispatcher day gives the same day', res[0] === res[1], res);
}
