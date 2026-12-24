/** Letters for Chinese and Tamil. The files hold only the characters the game uses (scripts/fonts.py) and are loaded when the language is chosen. */
import sc4 from './fonts/noto-sc-400.woff2?url';
import sc6 from './fonts/noto-sc-600.woff2?url';
import ta4 from './fonts/noto-ta-400.woff2?url';
import ta6 from './fonts/noto-ta-600.woff2?url';
const FILES = { zh: ['Noto Sans SC', sc4, sc6], ta: ['Noto Sans Tamil', ta4, ta6] } as const, done = new Set<string>();
export async function loadLetters(l: 'zh' | 'ta') {
  if (done.has(l)) return; done.add(l); const [name, a, b] = FILES[l];
  await Promise.all([[a, '400'], [b, '600']].map(async ([url, weight]) => { try { document.fonts.add(await new FontFace(name, `url(${url})`, { weight, unicodeRange: l === 'zh' ? 'U+3000-9FFF,U+FF00-FFEF' : 'U+0B80-0BFF,U+200C-200D,U+25CC' }).load()); } catch { /* the letters of the computer are used */ } }));
}
