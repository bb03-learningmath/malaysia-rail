import { firstPlan } from '../src/ui/fleet';
import { expect, it } from 'vitest';
import { setLang } from '../src/i18n';
import { panel, inspect, TABS, top, type View } from '../src/ui/views';
import { stationFrame, stationSide } from '../src/ui/station';
import { playAct } from './act';
it('every panel has all its texts in both languages through two years of play', () => {
  const seen = new Set<string>(); let shown = 0;
  playAct(5, 700, {}, (g) => {
    if (g.state.day % 9) return; const lang = g.state.day % 2 ? 'ms' : 'en'; setLang(lang);
    const v: View = { game: g, region: 'peninsula', sel: null, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', openLine: '', planOnMap: '', linePlan: { route: 'new', wired: false, tracks: 1 }, city: null, deal: null, fleetPlan: firstPlan(), worksPlan: { type: 'shuttleDmu', focus: [] }, ringAt: '', work: { type: 'inspect', part: 'track', method: 'night' }, live: null };
    const html = [top(v, 1), ...TABS.map((x) => panel(v, x, true))];
    for (const f of g.state.faults) if (f.part !== 'train') { v.sel = { kind: 'edge', id: f.at }; html.push(inspect(v, '')); }
    if (g.state.day % 90 === 0) for (const s of g.service('sh2')!.stops) { v.sel = { kind: 'station', id: s }; html.push(inspect(v, ''), stationFrame(g, { id: s, plan: false, work: null, method: 'night', err: '' }, false), stationSide(g, { id: s, plan: true, work: 'moto', method: 'night', err: '' })); }
    v.sel = { kind: 'service', id: 'sh2' }; html.push(inspect(v, ''));
    for (const h of html) { shown++; expect(h).not.toMatch(/undefined|NaN|\bnull\b|\{\w+\}|\[object/); const raw = h.replace(/<[^>]*>/g, ' ').match(/\b(alert|why|plog|block|cause|avoid|stage|worry|measure|q)\.[a-z]\w+/g); if (raw) raw.forEach((x) => seen.add(x)); }
  }); setLang('en');
  expect([...seen]).toEqual([]); expect(shown).toBeGreaterThan(500);
}, 400_000);
