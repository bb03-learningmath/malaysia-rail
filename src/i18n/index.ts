import type { Msg } from '../sim/types';
import { en, type TextKey } from './en';
import { ms } from './ms';
export type Lang = 'en' | 'ms';
const TEXT = { en, ms }, LOCALE = { en: 'en-MY', ms: 'ms-MY' };
let lang: Lang = 'en';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };
export const isKey = (k: string): k is TextKey => k in en;
/** `month` counts months since January 2027. A value starting with @ is itself a text key. */
export function t(key: TextKey, args: Record<string, string | number> = {}): string {
  return TEXT[lang][key].replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = args[k];
    if (k === 'month' && typeof v === 'number') return monthName(v);
    if (typeof v === 'string' && v[0] === '@' && isKey(v.slice(1))) return t(v.slice(1) as TextKey);
    return String(v ?? '');
  });
}
export const say = (m: Msg) => (isKey(m.key) ? t(m.key, m.args) : m.key);
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE[lang], { ...o, timeZone: 'UTC' }).format(d);
export const monthName = (m: number) => fmt(new Date(Date.UTC(2027, m, 1)), { month: 'long', year: 'numeric' });
export const monthShort = (m: number) => fmt(new Date(Date.UTC(2027, m, 1)), { month: 'short', year: '2-digit' });
export const dateName = (day: number, weekday = false) => fmt(new Date(Date.UTC(2027, 0, 1 + day)), { day: 'numeric', month: 'short', year: 'numeric', ...(weekday ? { weekday: 'short' } : {}) });
export const int = (n: number) => Math.round(n).toLocaleString(LOCALE[lang]);
