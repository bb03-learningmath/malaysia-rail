import { getLang, int, t } from '../i18n';
import type { Label } from '../sim/types';
export { int };
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const $ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector(q) as T;
/** RM with a sensible number of digits: RM950, RM12,300, RM4.20m */
export function rm(n: number): string {
  const a = Math.abs(n), s = n < -0.5 ? '−' : '';
  return s + 'RM' + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + t('u.m') : int(a));
}
export const signedRm = (n: number) => (n > 0.5 ? '+' : '') + rm(n);
export const pct = (n: number) => `${n > 0 && n < 0.01 ? (n * 100).toFixed(n < 0.001 ? 2 : 1) : Math.round(n * 100)}%`;
export const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`;
export const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
export const dur = (x: number) => { const m = Math.round(x); return m >= 60 ? t('u.h', { h: Math.floor(m / 60), m: m % 60 }) : t('u.min', { m }); };
export const riders = (n: number) => (n < 1 && n > 0 ? t('svc.under1') : int(n));
export const tag = (l?: Label) => (l ? `<span class="tag ${l}">${t(`label.${l}`)}</span>` : '');
export const fixed = (n: number, d: number) => n.toLocaleString(getLang() === 'ms' ? 'ms-MY' : 'en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
