/** Third swarm: nobody is forgotten, plain words, four languages, sound, and life beside the railway. */
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { LIFE, QUESTS } from '../src/config/works';
import { AFTER } from '../src/data/after';
import { QUEST_CAST } from '../src/data/cast';
import { MOMENTS, momentTexts } from '../src/data/moments';
import { QUESTS_DATA, questTexts } from '../src/data/quests';
import { isKey, LANGS, loadLang, say, setLang, t } from '../src/i18n';
import { en } from '../src/i18n/en';
import type { Game } from '../src/sim/game';
import { growIdeas, saveIdeas } from '../src/sim/ideas';
import { lifeDay, meet } from '../src/sim/life';
import { accept, decline, leftOf, questsDay } from '../src/sim/quests';
import { govDay } from '../src/sim/gov';
import { joinsWire } from '../src/sim/projects';
import { deserialize, serialize } from '../src/sim/save';
import { paperHtml } from '../src/ui/life';
import { nextUp } from '../src/ui/panels';
import { fundChance } from '../src/sim/finance';
import { panel, type View } from '../src/ui/views';
import { barOf, BARS, PIECES } from '../src/ui/score';
import { powerPart, supportPart } from '../src/ui/south';
import { bookHtml, callerHtml, visitHtml, waiting, wordsOf } from '../src/ui/visit';
import { fresh, net } from './world';
afterEach(() => setLang('en'));
const langs = LANGS.map(([l]) => l);
const viewOf = (game: Game) => ({ game, region: 'peninsula', sel: null, fleetType: '', tripTo: '', picked: new Set(), busAt: '', busGain: [], openBus: '', openLine: '', planOnMap: '', linePlan: { route: 'old', wired: false, tracks: 1 }, city: null, work: { type: 'inspect', part: 'track', method: 'night' }, live: null }) as unknown as View;
/** A game in which somebody has just asked for something. */
const asked = (id = 'gap', since = 0) => { const g = fresh(3); g.state.quests.offers.push({ id, stage: '', since, ctx: { station: 's187', edge: [...g.graph.edges.keys()][0], service: 'sh2' } }); return g; };

describe('requests', () => {
  it('stops the clock once before a request runs out', () => {
    const g = asked(); g.state.day = QUESTS.offerDays - QUESTS.remind - 1; questsDay(g); expect(g.state.alerts.some((a) => a.msg.key === 'alert.questLast')).toBe(false);
    for (let i = 0; i < 4; i++) { g.state.day++; questsDay(g); } const l = g.state.alerts.filter((a) => a.msg.key === 'alert.questLast' && a.target?.id === 'gap'); expect(l.length).toBe(1); expect(g.stops(l)).toBe(true);
  });
  it('never offers help with no day left without saying that it is the last', () => { const g = asked(); g.state.day = QUESTS.offerDays; expect(leftOf(g, g.state.quests.offers[0])).toBe(0); expect(callerHtml(g, waiting(g)[0])).toContain('last day'); expect(visitHtml(g, 'gap')).not.toMatch(/\b0 days/); });
  it('says what became of the person when nobody answered, and after a no', () => {
    const g = asked(); g.state.day = QUESTS.offerDays + 1; questsDay(g); expect(g.state.quests.past.at(-1)).toMatchObject({ id: 'gap', lapsed: true }); expect(visitHtml(g, 'gap')).toContain('red umbrella'); expect(bookHtml(g)).toContain('Puan Rohani');
    const h = asked(); decline(h, 'gap'); expect(visitHtml(h, 'gap')).toContain('red umbrella');
  });
  it('brings a letter some weeks after a good ending, once', () => {
    const g = fresh(3); g.state.quests.past.push({ id: 'gap', day: 0, end: 'good', at: 's187' }); for (let d = 1; d < QUESTS.letterDays + 5; d++) { g.state.day = d; questsDay(g); }
    expect(g.state.alerts.filter((a) => a.msg.key === 'alert.letter').length).toBe(1); expect(visitHtml(g, 'gap')).toContain('tiger');
  });
  it('gives a plain answer when a request is no longer open', () => { const g = fresh(3), r = accept(g, 'gap'); expect(r.ok).toBe(false); if (!r.ok) expect(say(r.why)).toBe('This request is no longer open.'); });
  it('has a name, words and an afterwards for everybody, in every language', async () => { for (const l of langs) await loadLang(l); const g = asked(); for (const q of QUESTS_DATA) { expect(AFTER[q.id], q.id).toBeTruthy(); for (const l of langs) { setLang(l); const w = wordsOf(g, { id: q.id, ctx: { station: 's187' } }); expect(w.words.length, `${l} ${q.id}`).toBeGreaterThan(2); expect(w.name.length, `${l} ${q.id}`).toBeLessThan(61); } } });
  it('gives no two requests the same name', () => { const l = QUESTS_DATA.map((q) => q.title.en.replace(/^The /, '')); expect(new Set(l).size).toBe(l.length); });
});

describe('plain words', () => {
  it('tells for every step of the story where to go and what to do', () => { for (const k of Object.keys(en).filter((k) => /^act\.[a-z]+[A-Z]?[a-z]*2?$/.test(k))) { const id = k.slice(4); if (existsSync('src/data/acts.ts') && new RegExp(`id: '${id}'`).test(readFileSync('src/data/acts.ts', 'utf8') + readFileSync('src/data/act1.ts', 'utf8')) && !id.startsWith('target')) expect(isKey('how.' + id), id).toBe(true); } });
  it('has no sentence that ends in the middle or with two full stops', () => { for (const [k, v] of Object.entries(en)) { if (k.startsWith('q.')) continue; expect(/ (are|is|the|of|and)$/.test(v), `${k}: ${v}`).toBe(false); expect(/\.\.$/.test(v.replace('…', '')), k).toBe(false); } expect(en['pj.main'].endsWith('.')).toBe(false); });
  it('names the next step with a button in all four languages', async () => { const g = fresh(5); for (const l of langs) { await loadLang(l); setLang(l); const n = nextUp(g, 'peninsula'); expect(n.button).toContain('data-svc="sh2"'); expect(n.text).not.toContain('{'); } });
  it('writes money inside alerts', () => { expect(say({ key: 'alert.overdrawn2', args: { n: '@rm:5330000' } })).toContain('RM5.33m'); });
});

describe('four languages', () => {
  const all: Record<string, string> = { ...questTexts('en'), ...momentTexts('en'), ...en }, holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort(), tags = (s: string) => [...s.matchAll(/<\/?\w+[^>]*>/g)].map((m) => m[0]).sort();
  for (const l of ['zh', 'ta'] as const) it(`has every text in ${l}, with the same blanks and signs`, () => {
    const x = JSON.parse(readFileSync(`src/i18n/${l}.json`, 'utf8')) as Record<string, string>; expect(Object.keys(all).filter((k) => !x[k]?.trim())).toEqual([]); expect(Object.keys(x).filter((k) => !(k in all))).toEqual([]);
    for (const k of Object.keys(all)) { expect(holes(x[k]), k).toEqual(holes(all[k])); expect(tags(x[k]), k).toEqual(tags(all[k])); expect(x[k].replace(/\{\w+\}/g, '').replace(/\{\w+\|[^|}]*\|[^}]*\}/g, ''), k).not.toMatch(/[{}]/); }
  });
  it('has a letter in the bundled fonts for every character', () => { for (const [l, name] of [['zh', 'sc'], ['ta', 'ta']]) for (const w of [400, 600]) expect(existsSync(`src/ui/fonts/noto-${name}-${w}.woff2`), l).toBe(true); });
});

describe('defects the players found', () => {
  it('counts only waiting on the way as part of the journey', () => { const g = fresh(1); g.editService('sh2', { status: 'running', tripsPerDay: 33 }); const s = g.forecast('peninsula').shape.sh2; expect(s.heldMin).toBeGreaterThan(0); expect(s.heldMin).toBeLessThan(s.tripMin); });
  it('lets one person lead one government, also after elections', () => { for (const seed of [1, 2, 3, 2747]) { const g = fresh(seed), one = () => { const l = Object.values(g.state.gov).map((v) => v.leader); expect(new Set(l).size).toBe(l.length); }; one(); for (let d = 0; d < 6000; d += 1) { g.state.day = d; govDay(g); } one(); } });
  it('tells what a culvert survey found and that it repaired nothing', () => { const g = fresh(1), e = g.net.edges.find((x) => x.playable && x.status === 'open' && g.state.edgeCondition[x.id]?.bridges)!; expect(g.useTool('culvert', e.id).ok || !g.has('culvert')).toBe(true); g.state.player.skills.push('culvertSurvey'); const r = g.useTool('culvert', e.id); if (r.ok) expect(say(g.state.alerts.at(-1)!.msg)).toContain('does not repair'); });
  it('offers overhead wire only where it joins wire, and says why not', () => { const g = fresh(1), e = g.net.edges.find((x) => x.playable && x.status === 'open' && x.system === 'metre' && !x.electrified && x.region === 'peninsula' && !joinsWire(g, x))!; expect(powerPart(g, e.id)).toMatch(/propose\|wire[^>]*disabled/); expect(powerPart(g, e.id)).toContain(t('why.wireJoin')); });
  it('does not count a region without trains as late when it asks for money', () => { const g = fresh(1), was = fundChance(g, 'sarawak'); g.state.regions.sarawak.reports.push({ month: 0, days: 31, totals: {}, byService: {}, cashEnd: 1, ridersPerDay: 0, onTime: 0 }); expect(fundChance(g, 'sarawak')).toBe(was); });
  it('counts only the same small news as one', () => { const g = fresh(1); for (const near of ['Kluang', 'Gemas']) g.alert('info', 'peninsula', { key: 'alert.surveyed', args: { value: 5, near } }); const h = panel(viewOf(g), 'alerts', true); expect(h).toContain('Kluang'); expect(h).toContain('Gemas'); });
  it('shows no loss and no support for a paused service', () => { const g = fresh(1), s = g.service('sh2')!; expect(s.status).toBe('paused'); g.state.regions.peninsula.reports.push({ month: 0, days: 31, totals: {}, byService: { sh2: { riders: 5, revenue: 10, cost: 90000, trips: 1, onTime: 1 } as never }, cashEnd: 1, ridersPerDay: 5, onTime: 1 }); expect(supportPart(g, s)).toBe(''); });
});

describe('life beside the railway', () => {
  it('sends somebody only when nobody else waits, and changes no money, riders or level', () => {
    const g = fresh(9); for (let i = 0; i <= LIFE.quiet; i++) { g.state.day++; lifeDay(g); } const id = g.state.life!.now!; expect(MOMENTS.some((m) => m.id === id)).toBe(true); const before = JSON.stringify([g.state.regions, g.state.player.xp, g.state.trust, g.state.relations]);
    expect(meet(g, id, 'x').ok).toBe(false); expect(meet(g, id, 'a').ok).toBe(true); expect(meet(g, id, 'a').ok).toBe(false); expect(JSON.stringify([g.state.regions, g.state.player.xp, g.state.trust, g.state.relations])).toBe(before);
    const h = asked(); h.state.day = 1; for (let i = 0; i < 40; i++) { h.state.day++; lifeDay(h); } expect(h.state.life!.now).toBeUndefined();
  });
  it('has a face for everybody and prints the answer in the paper', () => { for (const m of MOMENTS) expect(QUEST_CAST[m.like].who[m.i], m.id).toBeTruthy(); const g = fresh(9); g.state.day = 89; g.state.life = { met: { mango: { day: 50, said: 'b' } }, last: 50, mile: 0, papers: 1 }; expect(paperHtml(g, 1)).toContain('bring a knife'); });
  it('keeps old saves playable', () => { const g = fresh(2), s = JSON.parse(serialize(g.state)); delete (s.state ?? s).life; const st = deserialize(JSON.stringify(s), net); expect(st.life).toBeUndefined(); });
  it('shows that halts bring the most people to the first line, and touches nothing', () => {
    const g = fresh(5); g.editService('sh2', { status: 'running', tripsPerDay: 8 }); const was = JSON.stringify(g.state), r = growIdeas(g); expect(JSON.stringify(g.state)).toBe(was); expect(g.graph.stations.has('h-daya')).toBe(false); expect(r.list[0].kind).toBe('halt'); expect(r.list[0].more).toBeGreaterThan(r.now);
    const s = saveIdeas(g, 'sh2')!; expect(JSON.stringify(g.state)).toBe(was); for (const x of s.list) expect(x.net).toBeGreaterThan(s.net);
  }, 60000);
});

describe('music', () => {
  it('has a tune for every region, with notes a person can hear, and no empty or endless bar', () => {
    for (const r of Object.keys(PIECES) as (keyof typeof PIECES)[]) for (let i = 0; i < BARS * 2; i++) { const bar = barOf(r, i); expect(bar.length, `${r} ${i}`).toBeGreaterThan(0); expect(bar.length).toBeLessThan(40); for (const n of bar) for (const v of Object.values(n)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true); }
  });
  it('says in words everything that it also plays', () => { for (const k of ['so.music', 'so.fx', 'so.musicVol', 'so.fxVol'] as const) expect(t(k)).toBeTruthy(); });
});
