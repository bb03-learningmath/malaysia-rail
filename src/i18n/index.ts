import type { Msg } from '../sim/types';
import { en, type TextKey } from './en';
import { ms } from './ms';
import { momentTexts } from '../data/moments';
import { questTexts } from '../data/quests';
export type Lang = 'en' | 'ms' | 'zh' | 'ta';
/** English and Malay stand in the code, side by side. Chinese and Tamil are files of their own, loaded when somebody chooses them. */
export const LANGS: [Lang, string][] = [['en', 'English'], ['ms', 'Bahasa Melayu'], ['zh', '中文'], ['ta', 'தமிழ்']];
export const isLang = (x: unknown): x is Lang => LANGS.some(([l]) => l === x);
/** Quest texts live with the quests and are added here under keys that start with q. */
const TEXT: Record<'en' | 'ms', Record<string, string>> & Partial<Record<Lang, Record<string, string>>> = { en: { ...questTexts('en'), ...momentTexts('en'), ...en }, ms: { ...questTexts('ms'), ...momentTexts('ms'), ...ms } }, LOCALE: Record<Lang, string> = { en: 'en-MY', ms: 'ms-MY', zh: 'zh-CN', ta: 'ta-MY' };
let lang: Lang = 'en';
export const getLang = () => lang;
export const setLang = (l: Lang) => { lang = l; };
/** Fetches the texts of a language before it is used. */
export async function loadLang(l: Lang) { if (l === 'zh') TEXT.zh ??= (await import('./zh.json')).default; if (l === 'ta') TEXT.ta ??= (await import('./ta.json')).default; }
export const isKey = (k: string): k is TextKey => k in TEXT.en;
/** `{n|day|days}` picks the word for one or for several. `month` counts months since January 2027. A value starting with @ is itself a text key. */
export function t(key: TextKey, args: Record<string, string | number> = {}): string {
  const text = TEXT[lang]?.[key] ?? TEXT.en[key]; if (text === undefined) throw new Error(`no text: ${key}`);
  return text.replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g, (_, k: string, one: string, many: string) => (Number(args[k]) === 1 ? one : many)).replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = args[k];
    if (k === 'month' && typeof v === 'number') return monthName(v);
    if (typeof v === 'string' && v.startsWith('@rm:')) return money(+v.slice(4));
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
/** RM with a sensible number of digits: RM950, RM12,300, RM4.20m */
export function money(n: number): string { const a = Math.abs(n), s = n < -0.5 ? '−' : ''; return s + 'RM' + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + t('u.m') : int(a)); }
/** Numbers are written alike in all four: 1,234.5. */
export const int = (n: number) => Math.round(n).toLocaleString('en-MY');
