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
/** Puts every section of a panel behind its heading. Sections marked data-open, and everything before the first heading, stay in view. */
export function fold(root: HTMLElement, id: string) {
  const box = root.querySelector('[role=tabpanel]') ?? root;
  // Tables marked data-short show their first rows. The rest stands behind a button.
  root.querySelectorAll<HTMLTableElement>('table[data-short]').forEach((tb, i) => {
    const n = +tb.dataset.short!, rows = [...tb.rows]; if (rows.length < n + 3) return; const d = document.createElement('details'), s = document.createElement('summary'), rest = document.createElement('table'); d.className = 'rest'; d.dataset.k = `f-rest-${id}-${i}`; s.dataset.k = 's' + d.dataset.k; s.textContent = `${t('nx.more')} (${rows.length - n})`; rest.append(...rows.slice(n)); d.append(s, rest); tb.after(d);
  });
  for (const h of [...box.children].filter((x) => x.tagName === 'H3' && !(x as HTMLElement).hasAttribute('data-open'))) {
    const d = document.createElement('details'), s = document.createElement('summary'); d.className = 'fold'; d.dataset.k = `f-${id}-${h.textContent}`; s.dataset.k = 's' + d.dataset.k; h.replaceWith(d);
    while (d.nextSibling && !/^H[23]$/.test(d.nextSibling.nodeName)) d.append(d.nextSibling); s.append(h); d.prepend(s);
  }
  if (root.querySelector('.why')) box.querySelector('h2')?.insertAdjacentHTML('beforebegin', `<button class="help" data-k="explain" aria-pressed="${document.body.classList.contains('explain')}" aria-label="${t('help.explain')}" title="${t('help.explain')}">?</button>`);
}
export const tag = (l?: Label) => (l ? `<span class="tag ${l}" role="img" aria-label="${t(`label.${l}`)}" title="${t(`label.${l}`)}"><i>${t(`label.${l}`)}</i></span>` : '');
export const fixed = (n: number, d: number) => n.toLocaleString(getLang() === 'ms' ? 'ms-MY' : 'en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
