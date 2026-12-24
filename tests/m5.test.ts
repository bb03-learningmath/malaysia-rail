/** Milestone 5: quests, holidays, events, staff help, high levels, balance. */
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BIG_SKILLS, EVENTS, HOLIDAYS, MASTERY, RANKS } from '../src/config/m5';
import { XP } from '../src/config/works';
import { QUESTS_DATA } from '../src/data/quests';
import { questTexts } from '../src/data/quests';
import { dateName } from '../src/i18n';
import { isMonthEnd, yearOf } from '../src/sim/calendar';
import { big, bigCount, gain, master, masteryLeft, masteryPoints, paints, setPaint } from '../src/sim/mastery';
import { DEV_PLANS, devDay, develop } from '../src/sim/develop';
import type { DevPlan, DevSite } from '../src/sim/types';
import { levelOf, monthlyXp, xpForLevel } from '../src/sim/progress';
import { accept, choose, FACTS, FINDERS, questOf, questsDay, test, validate } from '../src/sim/quests';
import { deserialize, serialize } from '../src/sim/save';
import { answerEvent, holidayOn, holidaysOf, moodOf, setRush } from '../src/sim/season';
import { setHelp } from '../src/sim/staff';
import { fresh, net, run } from './world';

describe('quests', () => {
  it('there are thirty handmade ones of every kind, and templates, all without mistakes', () => {
    expect(validate(QUESTS_DATA)).toEqual([]); const own = QUESTS_DATA.filter((q) => !q.repeat); expect(own).toHaveLength(30); expect(QUESTS_DATA.length - own.length).toBeGreaterThanOrEqual(5);
    for (const k of ['community', 'heritage', 'freight', 'emergency', 'investigation', 'people', 'festive', 'lastmile']) expect(own.some((q) => q.kind === k), k).toBe(true);
    for (const l of ['en', 'ms'] as const) for (const [k, v] of Object.entries(questTexts(l))) expect([...v.matchAll(/\{(\w+)\}/g)].every((m) => m[1] === 'station'), k).toBe(true);
  });
  it('every quest can be played to an end, whatever is chosen', () => {
    const g = fresh(1); g.state.player.sandbox = true; run(g, 1); const st = g.state, at = [...g.graph.stations.values()].find((s) => s.name === 'Kluang')!.id, edge = g.graph.adj.get(g.graph.stations.get(at)!.node)![0].edge.id;
    for (const q of QUESTS_DATA) for (let pick = 0; pick < 3; pick++) {
      st.regions.peninsula.cash = 1e9; st.quests.offers = [{ id: q.id, stage: '', since: st.day, ctx: { station: at, edge, service: 'sh2' } }]; st.quests.active = []; st.quests.past = []; st.quests.flags = {}; expect(accept(g, q.id).ok).toBe(true);
      for (let n = 0; n < 30 && st.quests.active.length; n++) { const r = st.quests.active[0], s = questOf(r.id).stages[r.stage]; if (s.type === 'choice') { if (!s.choices.some((c) => !c.needs || test(g, c.needs, r))) throw new Error(q.id + ' ' + r.stage); const open = s.choices.filter((c) => !c.needs || test(g, c.needs, r)); expect(choose(g, r.id, open[Math.min(pick, open.length - 1)].id).ok, q.id).toBe(true); } else if (s.type === 'wait') { r.since = st.day - s.days; questsDay(g); st.quests.offers = []; } }
      expect(st.quests.active, q.id).toEqual([]); expect(st.quests.past.at(-1)!.end, q.id).not.toBe('');
    }
  });
  it('most quests find a place in an ordinary game', () => { const g = fresh(2); g.state.act.won = 1; run(g, 62); const miss = QUESTS_DATA.filter((q) => { try { return !FINDERS[q.find](g); } catch (e) { return (expect(e, q.id).toBeUndefined(), true); } }).map((q) => q.id); expect(miss.length, miss.join()).toBeLessThan(15); for (const f of Object.values(FACTS)) expect(Number.isFinite(f.get(g, { id: 'x', stage: '', since: 0, ctx: { station: 's0' } }))).toBe(true); });
});
describe('holidays and events', () => {
  it('movable holidays fall within two days of the published dates', () => {
    const near = (id: string, y: number, iso: string) => { const d = (Date.parse(iso) - Date.UTC(2027, 0, 1)) / 86400000; expect(Math.abs(holidaysOf(y).find((h) => h.id === id)!.day - d), `${id} ${y} ${dateName(holidaysOf(y).find((h) => h.id === id)!.day)}`).toBeLessThanOrEqual(2); };
    near('raya', 2027, '2027-03-10'); near('raya', 2028, '2028-02-27'); near('raya', 2030, '2030-02-05'); near('lunar', 2027, '2027-02-06'); near('lunar', 2028, '2028-01-26'); near('lunar', 2029, '2029-02-13'); near('lunar', 2031, '2031-01-23'); near('lunar', 2033, '2033-01-31');
    for (let y = 2027; y < 2150; y++) for (const h of holidaysOf(y)) { expect(yearOf(h.day)).toBe(y); expect(h.to - h.from + 1).toBe(HOLIDAYS[h.id].days); }
  });
  it('long trips fill up at a holiday, and extra trains carry more at a price', () => {
    const go = (plan: 0 | 2) => { const g = fresh(3), h = holidaysOf(2027).find((x) => x.id === 'raya')!; run(g, h.from); setRush(g, plan); g.state.events.active = []; const c0 = g.state.regions.peninsula.cash; run(g, 5); return { n: g.state.regions.peninsula.days.slice(-5).reduce((a, d) => a + d.riders, 0), away: g.state.events.count.peninsula!.away, cash: c0 - g.state.regions.peninsula.cash }; };
    const none = go(0), all = go(2); expect(none.away).toBeGreaterThan(200); expect(all.away).toBeLessThan(none.away * 0.7); expect(all.n).toBeGreaterThan(none.n); expect(holidayOn(holidaysOf(2027).find((x) => x.id === 'harvest')!.day, 'peninsula')).toBeNull();
  }, 200_000);
  it('events change travel for a while and can be answered', () => { const g = fresh(4); run(g, 70); g.state.events.active = [{ id: 'haze', region: 'peninsula', until: g.state.day + 9 }]; const s = g.service('sh2')!, a = moodOf(g, 'peninsula', s, 10), trust = { ...g.state.trust }; expect(a.want).toBeLessThan(1); expect(answerEvent(g, 'haze').ok).toBe(true); const b = moodOf(g, 'peninsula', s, 10); expect(b.want).toBeGreaterThan(a.want); expect(g.state.trust).not.toEqual(trust); expect(answerEvent(g, 'haze').ok).toBe(false); run(g, 10); expect(g.state.events.active.some((e) => e.id === 'haze')).toBe(false); });
  it('a few events happen each year', () => { let n = 0; for (const k of Object.values(EVENTS)) n += k.perYear; expect(n).toBeGreaterThan(2); expect(n).toBeLessThan(5); });
});
describe('simple modes', () => {
  it('staff keep buses in step and adjust timetables, except those the player keeps', () => {
    const g = fresh(5); const s = [...g.graph.stations.values()].find((x) => x.name === 'Kluang')!.id; expect(g.addBus(s, g.ideas(s)[0], 12, true).ok).toBe(true); const b = g.state.buses[0]; run(g, 30); b.timedTo = null; expect(setHelp(g, 'buses', true).ok).toBe(true); expect(g.inStep(b)).toBe(true);
    const f = g.forecast('peninsula'), low = g.services('peninsula').filter((x) => x.fare && x.status === 'running' && x.tripsPerDay > 4).sort((x, y) => f.demand.services[x.id].peakLoad - f.demand.services[y.id].peakLoad); expect(low.length).toBeGreaterThan(1); const was = g.services('peninsula').map((x) => x.tripsPerDay); const keep = low[0]; keep.hands = true; const kept = keep.tripsPerDay; setHelp(g, 'timetable', true); expect(g.services('peninsula').map((x) => x.tripsPerDay)).not.toEqual(was); expect(keep.tripsPerDay).toBe(kept);
  }, 60_000);
});
describe('balance', () => {
  it('a good year after a rescue wins back part of the grant', () => { const g = fresh(1), r = g.state.regions.sabah; r.rescues = 2; r.trouble = 0; r.until = -400; r.cash = 5e7; run(g, 32); expect(r.rescues).toBe(1); });
  it('fifteen years of building near a station: every plan has a price', () => {
    const go = (plan: DevPlan) => { const g = fresh(1), at = [...g.graph.stations.values()].find((s) => s.name === 'Kluang')!.id; g.state.player.sandbox = true; expect(develop(g, at, plan).ok).toBe(true); g.state.dev[at].since = 0; const real = g.state.day; for (let m = 0; m < 180; m++) { g.state.day = Math.round(30.4375 * (m + 1)) + 1; while (!isMonthEnd(g.state.day)) g.state.day++; devDay(g); } g.state.day = real; return { ...g.state.dev[at] }; };
    const all = Object.fromEntries(DEV_PLANS.map((p) => [p, go(p)])) as Record<DevPlan, DevSite>;
    expect(all.market.out).toBeGreaterThan(all.compact.out); expect(all.compact.out).toBeGreaterThan(all.affordable.out); expect(all.market.runoff).toBeGreaterThan(all.compact.runoff); expect(all.market.runoff).toBeLessThan(0.4); expect(all.protect.homes).toBe(0); expect(all.capture.earned).toBeGreaterThan(3 * all.compact.earned / 2); expect(all.traders.traders).toBeGreaterThan(all.market.traders + 0.3); expect(all.compact.homes).toBeLessThan(2500); expect(all.compact.homes).toBeGreaterThan(200);
  }, 60_000);
  it('the seven acts, then steady play, reach level 750 in 65 to 110 hours of running time, without long waits for a region', () => {
    // Measured with the scripted players, who never hesitate: game years and XP of Acts 1 to 3 together and of Acts 4 to 7. People need longer.
    const acts = [[6.3, 125_700], [3.9, 57_200], [11.8, 101_900], [5.1, 67_000], [3, 129_800]], gate: Record<number, number> = { 1: 250, 3: 500 }, perYear = 1 / 1.2, upTo = (l: number) => Array.from({ length: l - 1 }, (_, i) => xpForLevel(i + 1)).reduce((a, b) => a + b, 0), steady = 5 * 300 + 12 * monthlyXp(60_000, 0.88, true) + 4 * XP.project + 6 * XP.upgrade;
    let years = 0, xp = 0; const waits: number[] = [], ends: number[] = []; acts.forEach(([y, gain], i) => { if (gate[i]) { const w = Math.max(0, upTo(gate[i]) - xp) / steady; waits.push(w); years += w; xp += w * steady; } years += y; xp += gain; ends.push(levelOf(xp).level); });
    const story = years * perYear, hours = (years + (upTo(750) - xp) / steady) * perYear; if (process.env.LOG) writeFileSync(process.env.LOG, JSON.stringify({ hours, story, waits, ends }));
    for (const w of waits) expect(w).toBeLessThan(4); expect(hours).toBeGreaterThan(65); expect(hours).toBeLessThan(110); expect(ends[0]).toBeGreaterThan(200); expect(ends[4]).toBeLessThan(750);
  });
});
describe('levels', () => {
  it('750 levels, with a large unlock every ten', () => { expect(XP.levels).toBe(750); expect(BIG_SKILLS.map((s) => s.level)).toEqual(Array.from({ length: 65 }, (_, i) => 110 + 10 * i)); expect(bigCount(750, 'crew')).toBe(9); expect(masteryPoints(750)).toBeLessThanOrEqual(Object.keys(MASTERY).length * RANKS); });
  it('points buy small gains, and colours open after level 750', () => { const g = fresh(1); g.addXp(Array.from({ length: 120 }, (_, i) => xpForLevel(i + 1)).reduce((a, b) => a + b, 0)); expect(levelOf(g.state.player.xp).level).toBe(121); expect(big(g, 'crew')).toBe(1); const n = masteryLeft(g); expect(n).toBeGreaterThan(40); expect(master(g, 'energy').ok).toBe(true); expect(masteryLeft(g)).toBe(n - 1); expect(gain(g, 'energy')).toBeCloseTo(MASTERY.energy.max / RANKS); expect(setPaint(g, 1).ok).toBe(false); g.addXp(XP.perMinute * 60 * 145); expect(paints(g)).toBeGreaterThan(1); expect(setPaint(g, 1).ok).toBe(true); });
  it('takes saves from Milestone 4', () => { const g = fresh(3); run(g, 2); const o = JSON.parse(serialize(g.state)); for (const k of ['rush', 'events', 'help']) delete o[k]; delete o.player.mastery; delete o.player.paint; o.version = 6; const up = deserialize(JSON.stringify(o), net); expect(up.version).toBe(13); g.load(up); run(g, 3); expect(serialize(deserialize(serialize(g.state), net))).toBe(serialize(g.state)); });
});
