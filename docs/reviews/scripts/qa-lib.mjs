// Shared helpers for the browser scripts. Expects the built game on http://localhost:5191 (or QA_URL).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
export const URL_ = process.env.QA_URL ?? 'http://localhost:5191/', KEY = 'restoring-malayan-rail';
export async function open(o = {}) {
  const browser = o.browser ?? await chromium.launch(), context = o.context ?? await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, ...o.ctx });
  if (o.save) await context.addInitScript(([k, s]) => { if (!sessionStorage.qa) { localStorage.setItem(k, s); sessionStorage.qa = 1; } }, [KEY, o.save]);
  const page = await context.newPage(), log = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => log.push(`pageerror: ${String(e.stack ?? e).slice(0, 400)}`));
  page.on('requestfailed', (r) => log.push(`requestfailed: ${r.url()}`)); page.on('response', (r) => { if (r.status() >= 400) log.push(`${r.status()}: ${r.url()}`); });
  if (o.before) await o.before(page);
  await page.goto(URL_); if (o.ready !== false) await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
  return { browser, context, page, log };
}
/** Opens the station plan and waits for the picture. Returns the time it took. */
export async function plan(page, id) { await page.evaluate((i) => window.__map.onPick('station', i), id); const a = Date.now(); await page.click('[data-a=plan]'); await page.waitForSelector('#sv canvas', { timeout: 60000 }); return Date.now() - a; }
export const st = (page, f = 's=>s') => page.evaluate(`(${f})(window.__game.state)`);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ok = (name, pass, more = '') => console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${more === '' ? '' : ': ' + (typeof more === 'string' ? more : JSON.stringify(more))}`);
