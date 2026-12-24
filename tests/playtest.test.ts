/** Bugs found by the playtest swarm of 24 December 2026. */
import { describe, expect, it } from 'vitest';
import { setLang, say, t } from '../src/i18n';
import { QUESTS_DATA } from '../src/data/quests';
import { Game } from '../src/sim/game';
import { deserialize, serialize } from '../src/sim/save';
import * as V from '../src/ui/views';
import { cells, detail, fresh, net, places, run } from './world';

const view = (game: Game, sel: V.Sel = null) => ({ game, region: 'peninsula', sel, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', openLine: '', planOnMap: '', linePlan: { route: 'old', wired: false, tracks: 1 }, city: null, work: { type: 'inspect', part: 'track', method: 'night' }, live: null }) as unknown as V.View;
describe('playtest', () => {
  it('a spare that stands in for a broken train is still at work after loading', () => {
    const g = fresh(3), s = g.services('peninsula').find((x) => x.status === 'running' && g.trainsOf(x.id).length > 1)!, broken = g.trainsOf(s.id)[0], spare = { ...structuredClone(broken), id: 'spare1', status: 'active' as const };
    broken.status = 'workshop'; g.state.trains.push(spare); const was = serialize(g.state);
    const h = new Game(net, cells, deserialize(was, net), places, detail); expect(serialize(h.state)).toBe(was);
    // Changing another service must not send the spare away either.
    const other = h.services('peninsula').find((x) => x.id !== s.id && x.status === 'running')!; expect(h.editService(other.id, { tripsPerDay: other.tripsPerDay + 1 }).ok).toBe(true);
    expect(h.trainsOf(s.id).filter((x) => x.status === 'active').length).toBe(g.setsFor(s.id));
  });
  it('a save goes on exactly like the game it came from', () => {
    const g = run(fresh(1269), 122), h = new Game(net, cells, deserialize(serialize(g.state), net), places, detail); expect(serialize(h.state)).toBe(serialize(g.state)); run(g, 12); run(h, 12); expect(serialize(h.state)).toBe(serialize(g.state));
  });
  it('each month a service gets the trains it has come to need', () => {
    const g = fresh(), s = g.services('peninsula').find((x) => x.status === 'running' && g.trainsOf(x.id).length > 1)!; g.state.trains = g.state.trains.filter((x) => x !== g.trainsOf(s.id)[0]);
    run(g, 31); expect(g.trainsOf(s.id).length).toBeGreaterThanOrEqual(g.setsFor(s.id));
  });
  it('a train cannot have no carriages', () => { const g = fresh(); expect(g.editService('sh2', { cars: 0 }).ok).toBe(false); expect(g.editService('sh2', { cars: null, status: 'running' }).ok).toBe(true); });
  it('each promise in a story keeps its own name', () => {
    for (const l of ['en', 'ms'] as const) { setLang(l); for (const q of QUESTS_DATA) for (const s of Object.values(q.stages)) if (s.type === 'choice') for (const c of s.choices) for (const e of c.effects) if (e.do === 'monthly') expect(say({ key: `q.${q.id}.pay.${e.name}.${e.n}` })).toBe(e.text![l]); } setLang('en');
  });
  it('every station that trains can use has people around it', () => { const g = fresh(); for (const s of g.net.stations) if (s.playable && ['Butterworth', 'Padang Besar', 'Sembulan', 'Tanjung Aru', 'Putatan'].includes(s.name)) { expect(s.pop8, s.name).toBeGreaterThan(5000); expect(s.state, s.name).toBeTruthy(); } });
  it('the opening note goes when the player changes the service', () => { const g = fresh(), sel = { kind: 'service', id: 'sh2' } as const, note = t('note.sh2' as 'app.title'); expect(V.inspect(view(g, sel), '')).toContain(note); g.editService('sh2', { status: 'running', tripsPerDay: 8 }); expect(V.inspect(view(g, sel), '')).not.toContain(note); });
  it('a paused bus route says so', () => { const g = run(fresh(), 1), i = g.ideas('s186')[0], r = g.addBus('s186', i, 8, true) as { id: string }; expect(V.panel(view(g), 'buses', true)).not.toContain('! Paused'); g.editBus(r.id, { status: 'paused' }); expect(V.panel(view(g), 'buses', true)).toContain('! Paused'); });
});
