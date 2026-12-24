import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, expect, it } from 'vitest';
import { FAULTS, MEASURES, METHODS, UPGRADES, WORKS } from '../src/config/works';
import { STOCK } from '../src/config/balance';
import { PURSE } from '../src/config/m3';
import { DEVELOP, LINES, URBAN } from '../src/config/m4';
import { CUSTOMERS, GOV, RENEW } from '../src/config/m4b';
import { ACT2_STEPS, ACT3_STEPS, ACT4_STEPS, ACT5_STEPS, ACT6_STEPS, ACT7_STEPS } from '../src/data/acts';
import { SKILLS } from '../src/data/skills';
import { en } from '../src/i18n/en';
import { dateName, isKey, say, setLang, t } from '../src/i18n';
import { ms } from '../src/i18n/ms';
afterEach(() => setLang('en'));
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
it('has the same keys and the same blanks in both languages', () => {
  expect(Object.keys(ms).sort()).toEqual(Object.keys(en).sort());
  for (const k of Object.keys(en) as (keyof typeof en)[]) { expect(holes(ms[k]), k).toEqual(holes(en[k])); expect(ms[k].trim(), k).not.toBe(''); }
});
it('has a text for every key the simulation can send', () => {
  const src = readdirSync('src/sim').map((f) => readFileSync(`src/sim/${f}`, 'utf8')).join('\n');
  const keys = [...[...src.matchAll(/no\('(\w+)'/g)].map((m) => 'why.' + m[1]), ...[...src.matchAll(/fail\('(\w+)'/g)].map((m) => 'save.' + m[1]), ...[...src.matchAll(/'(alert\.\w+)'/g)].map((m) => m[1])];
  expect(keys.length).toBeGreaterThan(20); for (const k of keys) expect(isKey(k), k).toBe(true);
  const open = JSON.parse(readFileSync('public/data/services.json', 'utf8')); for (const s of open.services) if (s.hasNote) expect(isKey('note.' + s.id)).toBe(true);
});
it('has a text for every fixed key the screens use, and for every type named in the rules', () => {
  const src = readdirSync('src/ui').filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`src/ui/${f}`, 'utf8')).join('\n'), keys = [...src.matchAll(/\bt\('([\w.]+)'/g)].map((m) => m[1]);
  expect(keys.length).toBeGreaterThan(200); for (const k of keys) expect(isKey(k), k).toBe(true);
  const sim = readdirSync('src/sim').map((f) => readFileSync(`src/sim/${f}`, 'utf8')).join('\n');
  for (const m of sim.matchAll(/'((?:block|avoid|cause|plog)\.\w+)'/g)) expect(isKey(m[1]), m[1]).toBe(true);
  for (const k of Object.keys(FAULTS.kinds)) for (const p of ['fault.', 'cause.']) expect(isKey(p + k), p + k).toBe(true);
  for (const k of Object.keys(STOCK)) expect(isKey('stock.' + k), k).toBe(true); for (const k of Object.keys(PURSE)) expect(isKey('led.' + k), k).toBe(true);
  for (const l of Object.keys(LINES.act)) expect(isKey('nl.why.' + l), l).toBe(true); for (const d of Object.keys(DEVELOP)) for (const p of ['dev.plan.', 'dev.d.']) expect(isKey(p + d), p + d).toBe(true); for (const s of [...ACT2_STEPS, ...ACT3_STEPS, ...ACT4_STEPS, ...ACT5_STEPS, ...ACT6_STEPS, ...ACT7_STEPS]) expect(isKey('act.' + s.id), s.id).toBe(true);
  for (const m of Object.keys(URBAN)) for (const p of ['mode.', 'mode.d.']) expect(isKey(p + m), p + m).toBe(true); for (const p of ['line', 'coach', 'wire', 'feeder', 'urban', 'renew', 'siding']) expect(isKey('pj.' + p), p).toBe(true); for (const s of SKILLS) for (const p of ['sk.', 'skd.']) expect(isKey(p + s.id), p + s.id).toBe(true);
  for (const c of CUSTOMERS) expect(isKey('gd.' + c.goods), c.goods).toBe(true); for (const w of GOV.wants) expect(isKey('want.' + w), w).toBe(true); for (const w of ['meet', 'map', 'observer', 'raise']) for (const p of ['care.', 'cared.']) expect(isKey(p + w)).toBe(true); expect(Object.keys(RENEW)).toHaveLength(3);
  for (const k of Object.keys(WORKS)) expect(isKey('work.' + k), k).toBe(true); for (const k of Object.keys(METHODS)) expect(isKey('method.' + k), k).toBe(true);
  for (const k of Object.keys(MEASURES)) expect(isKey('measure.' + k), k).toBe(true); for (const k of Object.keys(UPGRADES)) { expect(isKey('up.' + k)).toBe(true); expect(isKey('upd.' + k)).toBe(true); }
});
it('fills in values, nested keys and dates', () => {
  expect(say({ key: 'alert.poorTrack', args: { part: '@part.wire', value: 40 } })).toBe('An inspection found poor condition (40 of 100): Overhead wire.');
  expect(t('alert.month', { month: 13 })).toContain('February 2028'); expect(dateName(0, true)).toMatch(/Fri/);
  setLang('ms'); expect(t('alert.month', { month: 0 })).toContain('Januari 2027');
});
