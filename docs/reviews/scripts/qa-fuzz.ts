// Presses random buttons with random and hostile values, then checks the state.
// Usage: node docs/reviews/scripts/run.mjs docs/reviews/scripts/qa-fuzz.ts [seeds, default 6] [days, default 150] [save file to start from]
import { readFileSync } from 'node:fs';
import { cells, detail, fresh, net, places } from '../../../tests/world';
import { act } from '../../../src/ui/actions';
import { Game } from '../../../src/sim/game';
import { deserialize, serialize } from '../../../src/sim/save';
import { bookWork } from '../../../src/sim/care';
import * as V from '../../../src/ui/views';
import { stationFrame, stationSide, WORKS_LIST } from '../../../src/ui/station';
import { sceneOf } from '../../../src/ui/stationScene';

// Only values that the forms can send: an empty field arrives as 0 and text never arrives.
const odd = [-1, 0, 0.5, 1, 7, 12, 40, 1e9] as any[];
export default function main([seeds = '6', days = '150', file]: string[]) {
  const seen = new Map<string, string>(); let presses = 0, refused = 0;
  for (let seed = 1; seed <= +seeds; seed++) {
    let r = seed * 7919; const rnd = () => ((r = (r * 48271) % 2147483647) / 2147483647), pick = <T>(l: T[]) => l[Math.floor(rnd() * l.length)];
    const g = file ? new Game(net, cells, deserialize(readFileSync(file, 'utf8'), net), places, detail) : fresh(seed); g.state.player.sandbox = seed % 2 === 0;
    const note = (what: string, e: any) => { const k = `${what.split(' ')[0]} -> ${String(e?.message ?? e).slice(0, 140)}`; if (!seen.has(k)) seen.set(k, `seed ${seed} day ${g.state.day}: ${what.slice(0, 200)}\n      ${String(e?.stack ?? '').split('\n').slice(1, 4).map((x) => x.trim().replace(/\(.*\/src/, '(src')).join(' < ')}`); };
    const doing = (what: string, f: () => any) => { presses++; try { const x = f(); if (x && x.ok === false) refused++; } catch (e) { note(what, e); } };
    for (let d = 0; d < +days; d++) {
      const view: V.View = { game: g, region: pick(['peninsula', 'peninsula', 'sabah', 'sarawak'] as const), sel: null, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', work: { type: 'inspect', part: 'track', method: 'night' }, live: null };
      const open = [...g.graph.stations.values()].filter((s) => s.playable && s.status === 'open'), at = rnd() < 0.5 ? pick(g.service('sh2')?.stops ?? [open[0].id]) : pick(open).id, tab = pick(V.TABS);
      let html = ''; doing(`panel ${tab} ${view.region}`, () => { html = V.panel({ ...view, busAt: tab === 'buses' && view.region === 'peninsula' ? at : '' }, tab); });
      if (rnd() < 0.15) doing(`plan ${at}`, () => { const ui = { id: at, plan: false, work: null, method: pick(['night', 'close'] as const), err: '' }; html += stationFrame(g, ui, false); const u = pick(WORKS_LIST); html += stationSide(g, { ...ui, work: u }).repeat(4); sceneOf(g, at, { u }); });
      if (rnd() < 0.3) doing('edge', () => { html += V.inspect({ ...view, sel: { kind: 'edge', id: rnd() < 0.5 && g.crossings.length ? g.edgeAt(pick(g.crossings).edge, 0) : pick(Object.keys(g.state.edgeCondition)) } }, '').repeat(3); });
      const acts = [...html.matchAll(/data-do="([^"]+)"/g)].map((m) => m[1].replace(/&#(\d+);/g, (_, c) => String.fromCharCode(+c))).filter((a) => !/^(show|site|pick)\|/.test(a));
      for (let i = 0; i < 2 && acts.length; i++) { const a = pick(acts); doing(`act ${a}`, () => act(g, view.region, a.split('|'))); if (rnd() < 0.3) doing(`again ${a}`, () => act(g, view.region, a.split('|'))); }
      const s = pick(g.state.services), n = () => pick(odd), b = pick(g.state.buses);
      if (rnd() < 0.3) { const p: any = {}; for (const k of ['tripsPerDay', 'firstDep', 'lastDep', 'cars']) if (rnd() < 0.3) p[k] = n(); if (rnd() < 0.2) p.peakExtra = pick([0, 1, 20]); /* anything larger is not checked by the simulation and can exhaust memory */ if (rnd() < 0.3) p.status = pick(['running', 'paused']); doing(`editService ${s.id} ${Object.entries(p).map(([k, v]) => `${k}=${v}`)}`, () => g.editService(s.id, p, rnd() < 0.3 ? { base: n(), perKm: n(), offPeak: pick([0, 0.2, 0.5]) } : undefined)); }
      if (b && rnd() < 0.3) { const p: any = { trips: n(), fare: n(), hold: n() }; if (rnd() < 0.6) delete p.hold; if (rnd() < 0.5) delete p.trips; doing(`editBus trips=${p.trips} fare=${p.fare} hold=${p.hold}`, () => g.editBus(b.id, p)); }
      if (rnd() < 0.2) doing('work', () => bookWork(g, pick(Object.keys(g.state.edgeCondition)), pick(['inspect', 'routine', 'preventive', 'overhaul', 'drains'] as const), pick(['track', 'signals', 'wire', 'bridges'] as const), pick(['night', 'weekend', 'full'] as const), rnd() < 0.5));
      if (rnd() < 0.1) doing('money', () => { const x = n(); return rnd() < 0.5 ? g.borrow(view.region, x) : g.repay(view.region, x); });
      if (rnd() < 0.05) { const own = g.state.services.find((x) => x.category === 'own'); doing('own', () => (own ? g.removeService(own.id) : g.addService({ region: 'peninsula', stock: 'shuttleDmu', stops: [pick(open).id, pick(open).id], tripsPerDay: 6, base: 1, perKm: 0.1 }))); }
      doing('endDay', () => { g.endDay(rnd() < 0.3); });
      if (d % 5 === 0) {
        const text = serialize(g.state); let back: any; try { back = deserialize(text, net); } catch (e: any) { note(`reload ${e.msg?.key}`, e.msg?.key); }
        if (back && serialize(back) !== text) note('roundtrip', 'text differs');
        const bad: string[] = []; const walk = (o: any, p: string) => { if (typeof o === 'number' && !Number.isFinite(o)) bad.push(p); else if (o && typeof o === 'object') for (const k in o) walk(o[k], p + '.' + k); }; walk(g.state, ''); if (bad.length) note('nonfinite', `${bad.length} values, e.g. ${bad.slice(0, 3)}`);
      }
    }
    console.log(`seed ${seed}: day ${g.state.day}, cash ${g.state.regions.peninsula.cash.toFixed(0)}, projects ${g.state.projects.length}, buses ${g.state.buses.length}`);
  }
  console.log(`${presses} presses, ${refused} refused with a reason, ${seen.size} kinds of problem`); for (const [k, v] of seen) console.log(`- ${k}\n    ${v}`);
}
