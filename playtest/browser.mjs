/** Plays the built game in a real browser. The game is kept between calls in the profile folder.
 *  node browser.mjs <profile folder> <desktop|phone> <step> <step> …
 *  click:TEXT  css:SELECTOR  pick:SELECTOR=VALUE  key:KEY  wait:MS  text:SELECTOR  shot:FILE.png  buttons */
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const { chromium } = createRequire('/')('playwright'), [dir, size, ...steps] = process.argv.slice(2);
const end = join(dirname(dir), 'deadline'); if (existsSync(end) && Date.now() > +readFileSync(end, 'utf8')) { console.log('TIME IS UP. Stop playing and send your report now with what you have.'); process.exit(0); }
const c = await chromium.launchPersistentContext(dir, { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], viewport: size === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: size === 'phone' });
const p = c.pages()[0] ?? await c.newPage(); p.setDefaultTimeout(8000);
p.on('pageerror', (e) => console.log('!! PAGE ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('!! CONSOLE', m.text().slice(0, 300)));
await p.goto(process.env.GAME_URL ?? 'http://localhost:4173/'); await p.waitForFunction(() => globalThis.__game, null, { timeout: 45000, polling: 200 }).catch(() => console.log('!! the game did not load in 45 seconds')); await p.waitForTimeout(1200);
for (const s of steps) { const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), v = s.slice(i + 1); try {
  if (k === 'click') await p.locator('button:visible,a:visible,summary:visible,label:visible,[role=tab]:visible').filter({ hasText: v }).first().click();
  else if (k === 'css') await p.locator(v).first().click(); else if (k === 'pick') { const j = v.lastIndexOf('='), l = p.locator(v.slice(0, j)).first(); if (await l.evaluate((e) => e.tagName) === 'SELECT') await l.selectOption(v.slice(j + 1)); else await l.fill(v.slice(j + 1)); }
  else if (k === 'key') await p.keyboard.press(v); else if (k === 'wait') await p.waitForTimeout(Math.min(+v, 20000));
  else if (k === 'text') console.log((await p.locator(v).first().innerText()).slice(0, 5000)); else if (k === 'shot') await p.screenshot({ path: v });
  else if (k === 'buttons') console.log((await p.locator('button:visible').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')).join(' | ').slice(0, 4000)); else console.log('unknown step', s);
  if (!['text', 'buttons'].includes(k)) console.log('ok', s); await p.waitForTimeout(250);
} catch (e) { console.log('FAILED', s, '-', e.message.split('\n')[0]); } }
await c.close();
