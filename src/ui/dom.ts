import type { Label } from '../sim/types';
export const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const $ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode = document) => root.querySelector(q) as T;
export const int = (n: number) => Math.round(n).toLocaleString('en-MY');
/** RM with a sensible number of digits: RM950, RM12,300, RM4.2m */
export function rm(n: number): string {
  const a = Math.abs(n), s = n < -0.5 ? '−' : '';
  return s + 'RM' + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + 'm' : int(a));
}
export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const hhmm = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`;
export const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + (m || 0); };
export const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`);
export const riders = (n: number) => (n < 1 && n > 0 ? 'under 1' : int(n));
export const tag = (l?: Label) => (l ? `<span class="tag ${l}">${l}</span>` : '');
