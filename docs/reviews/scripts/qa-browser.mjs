// Plays through the built game in Chromium. Usage: node docs/reviews/scripts/qa-browser.mjs <folder with day*.json saves> [screenshot folder]
// Start the game first: npx vite preview --port 5191 (after npm run build). Saves come from qa-saves.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { KEY, ok, open, plan, sleep, st } from './qa-lib.mjs';
const [dir, shots] = process.argv.slice(2), save = (d) => readFileSync(`${dir}/day${d}.json`, 'utf8');
const shot = (p, n) => shots && p.screenshot({ path: `${shots}/${n}.png` });
const toast = (p) => p.textContent('#toast');
const part = async (name, f) => { console.log(`\n== ${name}`); const s = []; try { await f(s); } catch (e) { ok(name, false, String(e).slice(0, 300)); } for (const x of s) { const l = x.log.filter((y) => !y.includes('GL Driver')); if (l.length) console.log('  log:', [...new Set(l)].slice(0, 6)); if (!s.keep) await x.browser.close(); } };

await part('new game and Act 1 start', async (s) => {
  const g = await open(); s.push(g); const p = g.page;
  ok('intro has focus on its button', await p.evaluate(() => document.activeElement?.dataset.a === 'x')); await p.keyboard.press('Enter');
  await p.click('#tab-services'); await p.click('[data-svc=sh2]'); await p.fill('#edit [name=trips]', '8'); await p.click('#edit .main'); ok('service saved', (await toast(p)).length > 0, await toast(p));
  await p.click('#edit [data-a=toggle]'); ok('sh2 restarted', (await st(p, "s=>s.services.find(x=>x.id==='sh2').status")) === 'running', await toast(p));
  for (const v of ['0', '1.5', '999', '-3', '']) { await p.fill('#edit [name=trips]', v); await p.click('#edit .main'); } ok('bad trip counts change nothing', (await st(p, "s=>s.services.find(x=>x.id==='sh2').tripsPerDay")) === 8);
  await p.fill('#edit [name=trips]', '8'); await p.fill('#edit [name=first]', '03:00'); await p.click('#edit .main'); ok('departure before 04:00 refused', !!(await p.$('#inspect .error')), await p.textContent('#inspect .error').catch(() => ''));
  await p.click('#tab-projects'); for (const h of ['h-daya', 'h-alam', 'h-putih']) await p.click(`[data-do="propose|halt|${h}"]`); ok('three halts proposed', (await st(p, 's=>s.projects.length')) === 3);
  await p.click('#tab-buses'); const at = await p.$eval('[data-s=busAt]', (x) => [...x.options].find((o) => o.text.includes('Pasir Gudang'))?.value); await p.selectOption('[data-s=busAt]', at); await p.click('[data-do^="bus|"]'); ok('bus started', (await st(p, 's=>s.buses.length')) === 1);
  for (const [k, d] of [['Dispatcher', 'dispatcher'], ['Normal', 'normal'], ['Fast', 'fast']]) { const a = await st(p, 's=>[s.day,s.minute]'); await p.click(`[data-speed=${d}]`); await sleep(5000); const b = await st(p, 's=>[s.day,s.minute]'); const r = (b[0] - a[0]) * 1440 + b[1] - a[1]; ok(`${k} moves the calendar`, r > 0, `${(r / 1440).toFixed(2)} days in 5 s`); }
  const live = await p.evaluate(() => window.__map.trains.live.length); ok('trains are drawn', live > 0, live);
  await p.click('#clock [data-a=pause]'); const d0 = await st(p, 's=>s.day'); await p.click('[data-a=skip]'); ok('next event', (await st(p, 's=>s.day')) > d0, await toast(p));
  for (const t of ['story', 'services', 'projects', 'buses', 'care', 'trains', 'money', 'report', 'skills', 'alerts']) { await p.click(`#tab-${t}`); const x = await p.textContent('#panel'); ok(`tab ${t}`, !/undefined|NaN|\[object/.test(x) && x.length > 80); }
  await p.click('[data-a=menu]'); await p.click('[data-lang=ms]'); ok('Malay', (await p.evaluate(() => document.documentElement.lang)) === 'ms'); await p.keyboard.press('Escape');
  for (const t of ['story', 'services', 'projects', 'buses', 'care', 'trains', 'money', 'report', 'skills', 'alerts']) { await p.click(`#tab-${t}`); const x = await p.textContent('#panel'); if (/undefined|NaN|\[object/.test(x)) ok(`Malay ${t}`, false); }
  await shot(p, 'malay');
  for (const r of ['sabah', 'sarawak']) { await p.click(`[data-region=${r}]`); await sleep(2500); await shot(p, r); }
  await p.click('[data-a=menu]'); await p.click('[data-m=sandbox]'); await p.click('[data-m=sandbox]'); ok('sandbox', (await st(p, 's=>s.player.sandbox&&s.day===0')));
});

await part('late game', async (s) => {
  const g = await open({ save: save(600) }); s.push(g); const p = g.page; ok('loaded day 600', (await st(p, 's=>s.day')) === 600);
  for (const t of ['story', 'services', 'projects', 'buses', 'care', 'trains', 'money', 'report', 'skills', 'alerts']) { await p.click(`#tab-${t}`); const x = await p.textContent('#panel'); if (/undefined|NaN|\[object/.test(x)) ok(`tab ${t}`, false); await shot(p, `tab-${t}`); }
  const ms = await plan(p, 'h-daya'); await sleep(800); await shot(p, 'plan'); ok('station plan', (await p.textContent('#spside')).length > 200, `${ms} ms with the flight`); await p.keyboard.press('Escape');
  await p.evaluate(() => { const g = window.__game; window.__map.onPick('edge', g.graph.routeVia(g.service('sh2').stops).steps[0].edge.id); }); await p.click('#inspect form .main'); ok('repair booked', (await st(p, 's=>s.works.length')) > 0, await toast(p)); await shot(p, 'edge');
});

await part('same input: browser at each speed against headless-style endDay', async (s) => {
  // Runs the same days through the real clock and directly, from one save, and compares the state.
  const out = {};
  for (const sp of ['normal', 'fast']) {
    const g = await open({ save: save(450) }); s.push(g); const p = g.page; await p.evaluate(() => { window.__game.state.pauseAt = 'critical'; }); await p.click(`[data-speed=${sp}]`);
    await p.waitForFunction(() => window.__game.state.day >= 453, null, { timeout: 90000 }); await p.click('#clock [data-a=pause]');
    out[sp] = await st(p, 's=>{const x=JSON.parse(JSON.stringify(s));x.minute=0;return [x.day,JSON.stringify(x)]}');
    if (sp === 'fast') out.direct = await p.evaluate(([t, n]) => { const g = window.__game, s = JSON.parse(t); delete s.game; s.pauseAt = 'critical'; g.load(s); while (g.state.day < n) g.endDay(false); const x = JSON.parse(JSON.stringify(g.state)); x.minute = 0; return [x.day, JSON.stringify(x)]; }, [save(450), out.fast[0]]);
  }
  const h = (x) => `day ${x[0]} ${createHash('sha1').update(x[1]).digest('hex').slice(0, 8)}`; ok('fast = direct', h(out.fast) === h(out.direct), [h(out.fast), h(out.direct)]); if (out.normal[0] === out.fast[0]) ok('normal = fast', h(out.normal) === h(out.fast), h(out.normal)); else console.log('  normal and fast stopped on different days', out.normal[0], out.fast[0]);
});

await part('save, reload, two tabs, unreadable saves', async (s) => {
  const g = await open({ save: save(450) }); s.push(g); const p = g.page;
  await p.click('[data-speed=dispatcher]'); await sleep(6000); await p.click('#clock [data-a=pause]'); const a = await st(p, 's=>[s.day,Math.round(s.minute)]'); await p.reload(); await p.waitForFunction(() => window.__game); ok('Dispatcher time of day survives a reload', JSON.stringify(a) === JSON.stringify(await st(p, 's=>[s.day,Math.round(s.minute)]')), a);
  const read = (q) => q.evaluate((k) => { const o = JSON.parse(localStorage.getItem(k)); return [o.version, o.day, o.services.length]; }, KEY);
  await p.click('[data-speed=fast]'); await sleep(9000); const now = await st(p, 's=>s.day'); console.log(`  running game is on day ${now}, stored save is day ${(await read(p))[1]}`); await p.click('#clock [data-a=pause]');
  const two = await open({ browser: g.browser, context: g.context }); await two.page.evaluate(() => { window.__game.state.day; }); await two.page.click('[data-a=skip]'); const ahead = (await read(two.page))[1]; await p.reload(); console.log(`  second tab saved day ${ahead}; first tab, on day ${now}, closed later; stored save is now day ${(await read(two.page))[1]}`);
  await two.page.close();
  const o = JSON.parse(save(600)); o.version = 99; const f = await open({ save: JSON.stringify(o) }); s.push(f); await sleep(900); const msg = await toast(f.page), before = await read(f.page); await f.page.keyboard.press('Escape'); await f.page.reload(); await f.page.waitForFunction(() => window.__game); const after = await read(f.page);
  ok('a save of a newer version is still there after opening and closing the game', after[0] === 99, `message "${msg}", stored before ${before}, after ${after}`);
  for (const [n, f1] of [['quest id this build does not know', (x) => x.quests.active.push({ id: 'futureQuest', stage: 'a', since: 1, ctx: {} })], ['no "slow" field', (x) => delete x.slow], ['project of an unknown kind', (x) => x.projects.push({ ...x.projects[0], id: 'zz', kind: 'track', stage: 'build' })]]) {
    const x = JSON.parse(save(600)); f1(x); writeFileSync('/tmp/qa-bad.json', JSON.stringify(x)); const b = await open({ save: save(450) }); s.push(b); const q = b.page;
    await q.click('[data-a=menu]'); await q.setInputFiles('#file', '/tmp/qa-bad.json'); await sleep(1200); const err = await q.textContent('#merr').catch(() => ''), day = await st(q, 's=>s.day'), stored = (await read(q))[1];
    await q.reload(); await sleep(6000); const alive = await q.evaluate(() => !!window.__game && !document.querySelector('.load')), text = await q.textContent('.load').catch(() => '');
    ok(`import with ${n} leaves the old game usable`, day === 450 && stored === 450 && alive, `message "${err}", game on day ${day}, stored day ${stored}, after reload ${alive ? 'starts' : `does not start: "${text}"`}`); await shot(q, 'dead');
  }
});

await part('storage full', async (s) => {
  const g = await open({ save: save(600) }); s.push(g); const p = g.page; await p.evaluate(() => { let n = 1 << 20; while (n > 10) try { localStorage.setItem('fill' + n + Math.random(), 'x'.repeat(n)); } catch { n >>= 1; } });
  await p.click('[data-a=skip]'); await sleep(200); console.log('  message:', await toast(p)); await p.evaluate(() => { document.querySelector('#toast').textContent = ''; }); await p.click('[data-a=skip]'); await sleep(200); console.log('  next time:', await toast(p));
});

await part('script in a shared save file', async (s) => {
  const x = JSON.parse(save(600)); x.standing.push({ id: 'z', region: 'peninsula', perMonth: 1, quest: 'z', flag: 'z', name: { key: '<img src=x onerror="window.__owned=1">' } }); const g = await open({ save: JSON.stringify(x) }); s.push(g); await g.page.click('#tab-story'); await sleep(600); ok('text in a save file is not run as code', !(await g.page.evaluate(() => window.__owned)));
});

await part('double clicks, hidden tab', async (s) => {
  const g = await open({ save: save(200) }); s.push(g); const p = g.page; await p.click('#tab-money'); const l = await st(p, 's=>s.regions.peninsula.loan'); await p.dblclick('[data-loan]'); console.log('  double click on Borrow:', l, '->', await st(p, 's=>s.regions.peninsula.loan'));
  for (let i = 0; i < 12; i++) await p.click('[data-a=skip]', { delay: 0 }); ok('12 quick Next event', true, `day ${await st(p, 's=>s.day')}`);
  await p.click('[data-speed=fast]'); const a = await st(p, 's=>s.day'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => window.__hid, configurable: true }); window.__hid = true; document.dispatchEvent(new Event('visibilitychange')); }); await sleep(5000); const b = await st(p, 's=>s.day'); await p.evaluate(() => { window.__hid = false; }); await sleep(1000); ok('calendar waits while hidden', b - a <= 1 && (await st(p, 's=>s.day')) - b <= 1, [a, b]);
});
