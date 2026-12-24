/** Everybody who speaks has a face, and every screen opens short. */
import { describe, expect, it } from 'vitest';
import * as cast from '../src/data/cast';
import { QUESTS_DATA } from '../src/data/quests';
import { PEOPLE } from '../src/config/m11';
import { FIRMS } from '../src/config/m3';
import { setLang } from '../src/i18n';
import { readdirSync, readFileSync } from 'node:fs';
import { en } from '../src/i18n/en';
import { nextPart } from '../src/ui/panels';
import { portrait, scene } from '../src/ui/faces';
import { fresh } from './world';
describe('people', () => {
  it('every request, builder and worker with a name has a face', () => {
    for (const q of QUESTS_DATA) expect(cast.QUEST_CAST[q.id]?.who.length, q.id).toBeGreaterThan(0);
    for (const f of FIRMS) expect(cast.FIRM_CAST[f.id], f.id).toBeTruthy();
    for (const p of PEOPLE) expect(cast.CREW_CAST[p], p).toBeTruthy();
  });
  it('every alert the simulation can raise has a text', () => { for (const f of readdirSync('src/sim')) for (const m of readFileSync('src/sim/' + f, 'utf8').matchAll(/'(alert\.[A-Za-z0-9.]*[A-Za-z0-9])'/g)) expect(m[1] in en, m[1]).toBe(true); });
  it('pictures are closed drawings without broken numbers', () => { for (const m of ['glad', 'calm', 'unsure', 'worried', 'cross'] as const) for (const c of Object.values(cast.QUEST_CAST)) { const s = scene(c.at, c.who.map((look) => ({ look, mood: m }))) + portrait(c.who[0], m, 40); expect(s).not.toMatch(/NaN|undefined/); expect(s.match(/<svg/g)!.length).toBe(s.match(/<\/svg>/g)!.length); } });
  it('the deputy names one next step, with a way to it, in both languages', () => { const g = fresh(5); for (const l of ['en', 'ms'] as const) { setLang(l); const h = nextPart(g, 'peninsula'); expect(h).toContain('data-svc="sh2"'); expect(h).not.toContain('{'); } setLang('en'); });
});
