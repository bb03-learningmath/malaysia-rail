import type { Msg } from '../sim/types';
import { en, type TextKey } from './en';
import { ms } from './ms';
import { questTexts } from '../data/quests';
export type Lang = 'en' | 'ms';
/** Quest texts live with the quests and are added here under keys that start with q. */
const TEXT: Record<'en' | 'ms', Record<string, string>> = { en: { ...questTexts('en'), ...en }, ms: { ...questTexts('ms'), ...ms } }, LOCALE = { en: 'en-MY', ms: 'ms-MY' };
let lang: Lang = 'en';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };
export const isKey = (k: string): k is TextKey => k in TEXT.en;
/** `{n|day|days}` picks the word for one or for several. `month` counts months since January 2027. A value starting with @ is itself a text key. */
export function t(key: TextKey, args: Record<string, string | number> = {}): string {
  const text = TEXT[lang][key]; if (text === undefined) throw new Error(`no text: ${key}`);
  return text.replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (_, k: string, one: string, many: string) => (Number(args[k]) === 1 ? one : many)).replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = args[k];
    if (k === 'month' && typeof v === 'number') return monthName(v);
    if (typeof v === 'string' && v[0] === '@' && isKey(v.slice(1))) return t(v.slice(1) as TextKey);
    if (typeof v === 'number' && (k === 'n' || k === 'away') && Number.isInteger(v) && Math.abs(v) >= 1000) return int(v);
    return String(v ?? '');
  });
}
export const say = (m: Msg) => (isKey(m.key) ? t(m.key, m.args) : m.key);
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE[lang], { ...o, timeZone: 'UTC' }).format(d);
export const monthName = (m: number) => fmt(new Date(Date.UTC(2027, m, 1)), { month: 'long', year: 'numeric' });
export const monthShort = (m: number) => fmt(new Date(Date.UTC(2027, m, 1)), { month: 'short', year: '2-digit' });
export const dateName = (day: number, weekday = false) => fmt(new Date(Date.UTC(2027, 0, 1 + day)), { day: 'numeric', month: 'short', year: 'numeric', ...(weekday ? { weekday: 'short' } : {}) });
export const int = (n: number) => Math.round(n).toLocaleString(LOCALE[lang]);
