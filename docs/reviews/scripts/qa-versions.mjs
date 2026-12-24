// What happens to a player's save when the game's version changes under it. Starts its own server on port 5191.
// Usage: node docs/reviews/scripts/qa-versions.mjs <built Milestone 2 folder> <built Milestone 3 folder> <Milestone 2 save> <Milestone 3 save>
// The Milestone 2 build: git archive 14de532 into an empty folder, link node_modules, npm run build.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { KEY, ok, open, sleep } from './qa-lib.mjs';
const [m2, m3, s3, s4] = process.argv.slice(2); let root = m2; const type = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { const p = normalize(decodeURIComponent(q.url.split('?')[0])); try { const b = await readFile(join(root, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': type[extname(p)] ?? 'text/html', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(5191);
const read = (p) => p.evaluate((k) => { const t = localStorage.getItem(k), o = t && JSON.parse(t); return o ? `version ${o.version}, day ${o.day}, ${o.projects?.length} projects` : 'nothing'; }, KEY);
const go = async (name, first, save, imported) => {
  root = first; const g = await open(imported ? {} : { save }), p = g.page; let text = await p.textContent('#toast'); await sleep(800); text = await p.textContent('#toast') || text; if (await p.evaluate(() => document.querySelector('#dlg').open)) await p.keyboard.press('Escape');
  if (imported) { await p.click('[data-a=menu]'); await p.setInputFiles('#file', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(save) }); await sleep(1500); text = await p.textContent('#merr').catch(() => '') || await p.textContent('#toast'); }
  const day = await p.evaluate(() => window.__game.state.day), v = await p.evaluate(() => window.__game.state.version), before = await read(p); await p.reload(); await p.waitForFunction(() => window.__game); console.log(`${name}\n  message: "${text}"\n  running: version ${v}, day ${day}; stored: ${before}; stored after a reload: ${await read(p)}`); return g;
};
const M2 = readFileSync(s3, 'utf8'), M3 = readFileSync(s4, 'utf8');
await (await go('Milestone 3 save stored, opened in the Milestone 2 build', m2, M3)).browser.close();
await (await go('Milestone 3 save imported into the Milestone 2 build', m2, M3, true)).browser.close();
const up = await go('Milestone 2 save stored, opened in the Milestone 3 build', m3, M2); root = m2; await up.page.reload(); await up.page.waitForFunction(() => window.__game); await sleep(800); console.log(`  then the Milestone 2 build is opened: "${await up.page.textContent('#toast')}"`); await up.page.reload(); await up.page.waitForFunction(() => window.__game); console.log(`  stored after a reload there: ${await read(up.page)}`); await up.browser.close();
await (await go('Milestone 2 save imported into the Milestone 3 build', m3, M2, true)).browser.close();
const next = JSON.parse(M3); next.version = 5; await (await go('A save of a later version (5) opened in the Milestone 3 build', m3, JSON.stringify(next))).browser.close();
server.close();
