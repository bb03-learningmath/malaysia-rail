/** Draws the people of the game as vector pictures. Everyone here is invented. A look is a list of parts, so a new person needs one line in src/data/cast.ts. */
export type Mood = 'glad' | 'calm' | 'unsure' | 'worried' | 'cross';
export interface Look {
  skin: 1 | 2 | 3 | 4 | 5;
  hair?: 'short' | 'side' | 'crop' | 'bald' | 'bun' | 'long' | 'bob' | 'curly' | 'pony'; tint?: string;
  head?: 'tudung' | 'songkok' | 'helmet' | 'cap' | 'turban' | 'scarf'; cloth?: string;
  wear: 'shirt' | 'suit' | 'vest' | 'baju' | 'kurung' | 'coat' | 'rail' | 'overall' | 'tee' | 'school'; colour: string;
  glasses?: boolean; beard?: 'moustache' | 'goatee' | 'full'; old?: boolean; young?: boolean; cat?: boolean;
}
const SKIN = ['', '#f3cfae', '#e3b189', '#c98f63', '#a06a42', '#73482c'], LINE = '#3a2a22';
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

function body(l: Look) {
  const c = l.colour, d = shade(c, 0.78), torso = 'M14 154v-12c0-26 12-37 32-41l14-3 14 3c20 4 32 15 32 41v12z', skin = SKIN[l.skin];
  const neck = `<path d="M50 78h20v20c0 7-20 7-20 0z" fill="${shade(skin, 0.86)}"/>`, v = `<path d="M49 98l11 14 11-14-3-4H52z" fill="${skin}"/>`;
  const base = `<path d="${torso}" fill="${c}"/><path d="M88 106c12 5 18 15 18 48H92z" fill="${d}" opacity=".55"/>`;
  const lapel = (w: string) => `<path d="M48 97l12 20 12-20 8 4-13 41H53L40 101z" fill="${w}"/>`;
  switch (l.wear) {
    case 'suit': return base + neck + lapel('#fbfaf5') + `<path d="M60 112l5 7-3 23h-4l-3-23z" fill="#a8402a"/><path d="M46 98l-8 5 16 39h2zM74 98l8 5-16 39h-2z" fill="${d}"/>`;
    case 'vest': return base + neck + v + `<path d="M30 106l12-5 10 41H26zM90 106l-12-5-10 41h26z" fill="#f28a1d"/><path d="M29 122h19l2 7H28zM91 122H72l-2 7h22z" fill="#f6efcf"/>`;
    case 'baju': return base + neck + `<path d="M49 96h22l-2 7H51z" fill="${d}"/><path d="M60 103v22" stroke="${shade(c, 0.6)}" stroke-width="2"/><circle cx="60" cy="109" r="1.7" fill="#f4d58a"/><circle cx="60" cy="117" r="1.7" fill="#f4d58a"/>`;
    case 'kurung': return base + neck + `<path d="M50 97c2 7 18 7 20 0l3 2c-3 11-23 11-26 0z" fill="${shade(c, 1.22)}"/>${[[30, 124], [44, 132], [60, 126], [76, 132], [90, 124]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${shade(c, 1.32)}"/>`).join('')}`;
    case 'coat': return `<path d="${torso}" fill="#f7f8f6"/>` + neck + lapel(c) + `<path d="M46 98l-9 5 14 39h4zM74 98l9 5-14 39h-4z" fill="#e2e7e4"/><path d="M80 122h12v2H80z" fill="#8ba39d"/>`;
    case 'rail': return base + neck + `<path d="M48 97l12 13 12-13 5 4-14 17h-6L43 101z" fill="${shade(c, 1.35)}"/><path d="M60 112v30" stroke="${d}" stroke-width="2"/><rect x="76" y="116" width="15" height="6" rx="2" fill="#f0b429"/><path d="M20 112l12-6 3 5-13 7zM100 112l-12-6-3 5 13 7z" fill="#f0b429"/>`;
    case 'overall': return `<path d="${torso}" fill="${shade(c, 1.5)}"/>` + neck + v + `<path d="M36 142v-22h48v22z" fill="${c}"/><path d="M34 102l7-2 4 22h-7zM86 102l-7-2-4 22h7z" fill="${c}"/><circle cx="42" cy="122" r="2.2" fill="#f4d58a"/><circle cx="78" cy="122" r="2.2" fill="#f4d58a"/>`;
    case 'school': return `<path d="${torso}" fill="#fbfbf8"/>` + neck + `<path d="M48 97l12 12 12-12 5 5-17 14-17-14z" fill="#e4e9ea"/><path d="M60 110l4 5-2 20h-4l-2-20z" fill="${c}"/>`;
    case 'tee': return base + neck + `<path d="M48 97c3 9 21 9 24 0l3 2c-4 13-26 13-30 0z" fill="${d}"/>`;
    default: return base + neck + `<path d="M48 97l12 12 12-12 5 5-13 13h-8L43 102z" fill="${shade(c, 1.25)}"/><path d="M60 112v30" stroke="${d}" stroke-width="1.6"/><circle cx="60" cy="122" r="1.4" fill="${d}"/><circle cx="60" cy="132" r="1.4" fill="${d}"/>`;
  }
}
function backHair(l: Look) {
  const c = l.tint ?? '#2a211f'; if (l.head === 'tudung' || l.head === 'turban') return '';
  if (l.hair === 'long') return `<path d="M34 50c0-24 52-24 52 0l4 46c-10 7-50 7-60 0z" fill="${c}"/>`;
  if (l.hair === 'pony') return `<path d="M80 40c18 4 16 34 6 48-4-10-8-20-10-30z" fill="${c}"/>`;
  if (l.hair === 'bun') return `<circle cx="60" cy="20" r="11" fill="${c}"/>`;
  if (l.hair === 'bob') return `<path d="M33 52c0-28 54-28 54 0l2 24c-6 6-14 5-14 5H45s-8 1-14-5z" fill="${c}"/>`;
  if (l.hair === 'curly') return `<g fill="${c}">${[[36, 48], [38, 34], [48, 25], [60, 22], [72, 25], [82, 34], [84, 48], [35, 60], [85, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g>`;
  return '';
}
function frontHair(l: Look) {
  const c = l.tint ?? '#2a211f', k = l.cloth ?? '#355c7d';
  switch (l.head) {
    case 'tudung': return `<path d="M60 16c-22 0-31 16-31 36 0 20 2 34-9 48 14 12 66 12 80 0-11-14-9-28-9-48 0-20-9-36-31-36zm0 14c13 0 20 9 20 24 0 17-9 28-20 28S40 71 40 54c0-15 7-24 20-24z" fill="${k}" fill-rule="evenodd"/><path d="M40 78c6 12 34 12 40 0 6 8 12 16 20 22-14 12-66 12-80 0 8-6 14-14 20-22z" fill="${k}"/><path d="M40 78c8 14 30 14 40 0M34 96c14 10 38 10 52 0" fill="none" stroke="${shade(k, 0.75)}" stroke-width="2"/><path d="M38 46c2-14 10-19 22-19s20 5 22 19" fill="none" stroke="${shade(k, 1.25)}" stroke-width="3"/>`;
    case 'songkok': return `<path d="M37 41c-1-6 0-12 3-20 12-5 28-5 40 0 3 8 4 14 3 20-12-6-34-6-46 0z" fill="#20222c"/><path d="M40 21c12-5 28-5 40 0" stroke="#4a4e63" stroke-width="2" fill="none"/>`;
    case 'helmet': return `<path d="M34 42c-1-19 10-29 26-29s27 10 26 29z" fill="${k}"/><path d="M55 13h10l2 29H53z" fill="${shade(k, 0.86)}"/><path d="M29 41c18-6 44-6 62 0 1 4 0 5-1 5-18-5-42-5-60 0-1 0-2-1-1-5z" fill="${shade(k, 0.8)}"/>`;
    case 'cap': return `<path d="M36 40c-1-15 9-22 24-22s25 7 24 22c-14-5-34-5-48 0z" fill="${k}"/><path d="M35 40c14-7 36-7 50 0 2 3 1 6-1 6-13-6-35-6-48 0-2 0-3-3-1-6z" fill="${shade(k, 0.7)}"/><circle cx="60" cy="30" r="4" fill="#f0b429"/>`;
    case 'turban': return `<path d="M34 44c-4-20 8-32 26-32s30 12 26 32c-6-9-16-13-26-13s-20 4-26 13z" fill="${k}"/><path d="M36 36c14-6 30-14 38-20M40 41c14-8 32-14 44-17M60 31l-6-18" stroke="${shade(k, 0.78)}" stroke-width="2" fill="none"/>`;
    case 'scarf': return `<path d="M35 42c0-18 10-26 25-26s25 8 25 26c-8-8-14-11-25-11s-17 3-25 11z" fill="${k}"/><path d="M38 34c12-7 32-7 44 0" stroke="${shade(k, 1.3)}" stroke-width="3" stroke-dasharray="4 3" fill="none"/>`;
  }
  switch (l.hair) {
    case 'bald': return `<path d="M37 56c-3-3-3-10-1-14 2 3 3 8 3 13zM83 56c3-3 3-10 1-14-2 3-3 8-3 13z" fill="${c}"/>`;
    case 'side': return `<path d="M36 50c-4-24 8-34 25-34 16 0 27 10 23 34-2-8-5-13-9-16-10 3-24 2-31-3-4 5-6 11-8 19z" fill="${c}"/>`;
    case 'crop': return `<path d="M37 45c-2-18 8-27 23-27s25 9 23 27c-3-7-6-10-10-12-8-2-18-2-26 0-4 2-7 5-10 12z" fill="${c}"/>`;
    case 'long': case 'bob': return `<path d="M36 54c-3-22 8-35 24-35s27 13 24 35c-3-9-8-16-18-21-8 8-20 11-30 21z" fill="${c}"/>`;
    case 'bun': case 'pony': return `<path d="M36 52c-3-22 8-33 24-33s27 11 24 33c-3-10-10-18-24-18s-21 8-24 18z" fill="${c}"/>`;
    case 'curly': return `<path d="M38 44c2-14 10-19 22-19s20 5 22 19c-5-6-9-8-14-7-6-3-10-2-15 0-6-1-11 2-15 7z" fill="${c}"/>`;
    default: return `<path d="M36 49c-3-22 8-31 24-31s27 9 24 31c-2-7-4-11-7-14-9 2-22 2-33-1-4 4-6 8-8 15z" fill="${c}"/>`;
  }
}
function facePart(l: Look, m: Mood) {
  const s = SKIN[l.skin], dark = shade(s, 0.72), brow = l.old ? '#8d8880' : (l.tint && l.tint !== '#fff' ? l.tint : '#2a211f'), y = l.young ? 58 : 55;
  const brows: Record<Mood, string> = { glad: 'M44 45q6-5 12-1M64 44q6-4 12 1', calm: 'M44 47q6-3 12 0M64 47q6-3 12 0', unsure: 'M44 48q6-2 12 0M64 44q6-4 12 0', worried: 'M44 49q6-2 11-5M65 44q5 3 11 5', cross: 'M44 44q6 1 12 5M64 49q6-4 12-5' };
  const mouth: Record<Mood, string> = { glad: `<path d="M50 68q10 11 20 0z" fill="#7b2f2a"/><path d="M52 69q8 3 16 0l-1 2H53z" fill="#fff"/>`, calm: `<path d="M52 69q8 5 16 0" stroke="#7b2f2a" stroke-width="2.2" fill="none"/>`, unsure: `<path d="M53 71q7-2 14 0" stroke="#7b2f2a" stroke-width="2.2" fill="none"/>`, worried: `<path d="M53 73q7-6 14 0" stroke="#7b2f2a" stroke-width="2.2" fill="none"/>`, cross: `<path d="M51 74q9-8 18 0" stroke="#7b2f2a" stroke-width="2.6" fill="none"/>` };
  const eye = (x: number) => m === 'glad' ? `<path d="M${x - 4} ${y + 1}q4-5 8 0" stroke="${LINE}" stroke-width="2.4" fill="none"/>` : `<ellipse cx="${x}" cy="${y}" rx="${l.young ? 3.2 : 2.7}" ry="${m === 'worried' ? 3.8 : 3.2}" fill="${LINE}"/><circle cx="${x + 1}" cy="${y - 1.2}" r=".9" fill="#fff"/>`;
  return `<ellipse cx="37" cy="57" rx="4.5" ry="7" fill="${dark}"/><ellipse cx="83" cy="57" rx="4.5" ry="7" fill="${dark}"/>
    <path d="M38 50c0-18 9-26 22-26s22 8 22 26c0 20-9 34-22 34S38 70 38 50z" fill="${s}"/><path d="M72 27c7 4 10 12 10 23 0 18-7 31-18 34 8-12 12-34 8-57z" fill="${dark}" opacity=".28"/>
    <ellipse cx="47" cy="65" rx="5" ry="3" fill="#d9634a" opacity=".22"/><ellipse cx="73" cy="65" rx="5" ry="3" fill="#d9634a" opacity=".22"/>
    ${l.old ? `<path d="M42 62q3 2 5 0M73 62q3 2 5 0M48 34q12-3 24 0M47 69q-1 4 1 7M73 69q1 4-1 7" stroke="${dark}" stroke-width="1.4" fill="none"/>` : ''}
    ${eye(50)}${eye(70)}<path d="${brows[m]}" stroke="${brow}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M60 56l-2.5 7q2.5 2 5 0" stroke="${dark}" stroke-width="1.8" fill="none"/>
    ${l.beard === 'full' ? `<path d="M39 60c2 18 9 27 21 27s19-9 21-27c-3 5-6 6-9 5-8-3-16-3-24 0-3 1-6 0-9-5z" fill="${brow}"/>` : ''}<g stroke-linecap="round">${mouth[m]}</g>${l.beard === 'moustache' ? `<path d="M49 68c3-5 8-5 11-3 3-2 8-2 11 3-4 0-8 0-11-1-3 1-7 1-11 1z" fill="${brow}"/>` : ''}${l.beard === 'goatee' ? `<path d="M54 76q6 3 12 0l-2 8q-4 3-8 0z" fill="${brow}"/>` : ''}
    ${l.glasses ? `<g fill="#ffffff44" stroke="#31404a" stroke-width="2"><rect x="41.500" y="${y - 6}" width="16" height="12.500" rx="5"/><rect x="62.500" y="${y - 6}" width="16" height="12.500" rx="5"/><path d="M57.500 ${y - 1}h5"/></g>` : ''}`;
}
const CAT = `<path d="M22 142c-4-34 16-44 38-44s42 10 38 44z" fill="#d98a3d"/><path d="M34 68L30 30l20 14h20l20-14-4 38c0 20-12 30-26 30S34 88 34 68z" fill="#e39a4c"/><path d="M36 42l2 14 9-9zM84 42l-2 14-9-9z" fill="#f3c9a0"/><path d="M54 45l2 12M60 44v13M66 45l-2 12M36 118q10 2 14 8M84 118q-10 2-14 8" stroke="#a65f22" stroke-width="4" stroke-linecap="round"/><path d="M44 68q5-6 10 0M66 68q5-6 10 0" stroke="#3a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M56 76h8l-4 5zM60 81q-5 6-9 2M60 81q5 6 9 2" fill="#b4524a" stroke="#3a2a22" stroke-width="1.6"/><path d="M42 78l-16-3M42 82l-16 3M78 78l16-3M78 82l16 3" stroke="#fff" stroke-width="1.4"/>`;
export const figure = (l: Look, m: Mood) => (l.cat ? CAT : `${backHair(l)}<g transform="translate(0 -9)">${body(l)}</g>` + facePart(l, m) + frontHair(l));

/** Head and shoulders in a rounded frame. The name or the mood stands beside it as text, so the picture is hidden from screen readers. */
export function portrait(l: Look, m: Mood = 'calm', size = 64, back = '#dbe7df') {
  return `<svg class="who" viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true" focusable="false"><rect width="120" height="120" fill="${back}"/><circle cx="60" cy="66" r="50" fill="#fff" opacity=".35"/>${figure(l, m)}</svg>`;
}
export type Place = 'hall' | 'site' | 'office' | 'platform' | 'ministry' | 'village' | 'depot';
const tree = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2 0q3-22 1-44h4q2 22-1 44z" fill="#7b5a3a"/><path d="M1-44q-20-10-30 6 14-8 30-4zM1-44q18-14 32 2-16-4-32 0zM1-44Q-10-62-26-54q16 0 27 11zM1-44q8-20 24-16-14 4-24 17zM1-44q-2 14-14 18 6-10 14-18z" fill="#3f7d56"/></g>`;
const PLACES: Record<Place, string> = {
  hall: `<path fill="#f3e6cb" d="M0 0h400v150H0z"/><path d="M0 0h400v16H0z" fill="#c98b52"/>${[20, 110, 250, 340].map((x) => `<rect x="${x}" y="32" width="44" height="54" rx="4" fill="#bfe0ea"/><path d="M${x + 22} 32v54M${x} 58h44" stroke="#c98b52" stroke-width="3"/>`).join('')}<path fill="#d8b98a" d="M0 118h400v32H0z"/>`,
  site: `<path fill="#cfe6ee" d="M0 0h400v150H0z"/><path d="M0 96q90-24 190-8t210-10v72H0z" fill="#a8c795"/><path d="M0 116h400v34H0z" fill="#c9a87a"/><g stroke="#e0a21b" stroke-width="5" fill="none"><path d="M318 118V18M298 34h86M318 18l66 16M318 18l-20 16"/><path d="M372 34v30" stroke-width="2"/></g><path fill="#a8402a" d="M362 64h20v12h-20z"/><path d="M24 116V70h60v46M24 86h60M44 70v46M64 70v46" stroke="#8c99a0" stroke-width="4" fill="none"/>`,
  office: `<path fill="#e4ecea" d="M0 0h400v150H0z"/><rect x="24" y="18" width="92" height="66" rx="6" fill="#fff" stroke="#9fb3ae" stroke-width="3"/><path d="M34 70l20-18 18 8 34-30" stroke="#1d6b66" stroke-width="4" fill="none"/><rect x="286" y="18" width="92" height="66" rx="6" fill="#bfdce6"/><path d="M286 66q26-20 44-6t48-12v36h-92z" fill="#8fbf98"/><path fill="#b98d62" d="M0 120h400v30H0z"/>`,
  platform: `<path fill="#d4e7ec" d="M0 0h400v150H0z"/><path d="M0 0h400v14L380 24H20L0 14z" fill="#1d5a57"/><path d="M60 20v90M340 20v90" stroke="#5b7f79" stroke-width="7"/><rect x="96" y="44" width="236" height="62" rx="14" fill="#f4f4ec"/><path fill="#c2410c" d="M96 84h236v9H96z"/>${[112, 160, 208, 256].map((x) => `<rect x="${x}" y="54" width="34" height="22" rx="5" fill="#35525e"/>`).join('')}<path fill="#c9ccc2" d="M0 112h400v38H0z"/><path d="M0 118h400" stroke="#f0b429" stroke-width="4"/>`,
  ministry: `<path fill="#e9e2d2" d="M0 0h400v150H0z"/>${[30, 330].map((x) => `<rect x="${x}" y="8" width="26" height="110" fill="#f8f4ea" stroke="#cbbd9c" stroke-width="2"/>`).join('')}<rect x="150" y="14" width="100" height="58" rx="5" fill="#1d5a57"/><path d="M178 58l12-34M222 58l-12-34M180 50h40M185 38h30" stroke="#f0d48a" stroke-width="4"/><path d="M96 118V24q-14 26-6 94zM304 118V24q14 26 6 94z" fill="#9c4a35"/><path fill="#8a5f3c" d="M0 116h400v34H0z"/>`,
  village: `<path fill="#cfe9f0" d="M0 0h400v150H0z"/><circle cx="346" cy="26" r="15" fill="#f7d774"/><path d="M0 92q110-34 220-10t180-12v80H0z" fill="#9cc68c"/><path d="M40 98V74h84v24M34 76l48-32 48 32z" fill="#b5703f"/><path fill="#8a4e2a" d="M34 76l48-32 48 32z"/><path d="M48 98v20M82 98v20M116 98v20" stroke="#7b5a3a" stroke-width="5"/><rect x="74" y="80" width="16" height="18" fill="#5b3a22"/>${tree(300, 118, 1.3)}${tree(258, 112, 0.9)}<path fill="#83b271" d="M0 116h400v34H0z"/>`,
  depot: `<path fill="#dfe4e4" d="M0 0h400v150H0z"/><path d="M0 26L100 4l100 22L300 4l100 22v-26H0z" fill="#7f9196"/><rect x="40" y="44" width="150" height="66" rx="12" fill="#1d6b66"/><path fill="#f0b429" d="M40 84h150v8H40z"/><rect x="54" y="54" width="40" height="22" rx="5" fill="#cfe6ee"/><path d="M270 118V60h80v58M270 78h80M270 98h80" stroke="#c2410c" stroke-width="5" fill="none"/><path fill="#a9b0ad" d="M0 116h400v34H0z"/>`,
};
/** Up to five people in front of the place they are at. */
export function scene(place: Place, cast: { look: Look; mood: Mood }[], label = '') {
  const n = Math.min(5, cast.length), w = n > 3 ? 82 : 104, from = 200 - (w * n) / 2;
  return `<svg class="scene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${PLACES[place]}${cast.slice(0, n).map((c, i) => `<g transform="translate(${(from + i * w + (w - 120 * 0.92) / 2).toFixed(1)} ${n > 3 && i % 2 ? 24 : 18}) scale(.92)">${figure(c.look, c.mood)}</g>`).join('')}</svg>`;
}
