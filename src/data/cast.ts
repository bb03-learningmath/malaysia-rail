/** What the people of the game look like. All of them are invented, and no picture shows a real person. */
import type { Look, Mood, Place } from '../ui/faces';
const L = (skin: Look['skin'], top: string, wear: Look['wear'], colour: string, more: Partial<Look> = {}): Look => { const [a, b] = top.split(':'); return { skin, wear, colour, ...(b ? { head: a as 'tudung', cloth: b } : { hair: a as 'short' }), ...more }; };
export interface Role { name: string; look: Look }

/** Two of your own people. The deputy speaks for the agency in the guide and the welcome. */
export const DEPUTY: Role = { name: 'Puan Zaleha', look: L(3, 'tudung:#2f7f79', 'rail', '#1d5a57') };
export const GANG: Role = { name: 'Encik Razak', look: L(4, 'helmet:#f4c430', 'vest', '#365a86', { beard: 'moustache', old: true }) };

const meiLing = L(1, 'pony', 'vest', '#365a86', { glasses: true }), hafiz = L(3, 'short', 'shirt', '#5f8a4d', { beard: 'moustache' });
/** Requests: who is in the picture, who speaks first, and where they are. */
export const QUEST_CAST: Record<string, { at: Place; who: Look[] }> = {
  last25: { at: 'platform', who: [L(3, 'tudung:#7ea9c4', 'coat', '#4a8f8a'), L(1, 'bald', 'tee', '#7c8a5a', { old: true, tint: '#8d8880' }), L(4, 'songkok:#20222c', 'shirt', '#a4583f', { old: true, beard: 'moustache' })] },
  gap: { at: 'village', who: [L(3, 'tudung:#8f4a6b', 'kurung', '#8f4a6b', { glasses: true }), hafiz] },
  third: { at: 'site', who: [GANG.look, meiLing] },
  lastone: { at: 'depot', who: [L(4, 'bun', 'overall', '#365a86', { old: true, tint: '#6d655e' }), L(3, 'curly', 'tee', '#c2792f', { young: true })] },
  night: { at: 'platform', who: [L(3, 'tudung:#b85c79', 'overall', '#5b6b8c'), L(1, 'side', 'shirt', '#dfe6ea', { glasses: true })] },
  flood: { at: 'village', who: [L(4, 'songkok:#20222c', 'baju', '#4a6fa5', { old: true, beard: 'goatee' }), meiLing] },
  review: { at: 'ministry', who: [L(2, 'tudung:#c4a35a', 'suit', '#4b2e4f', { old: true, glasses: true })] },
  school: { at: 'platform', who: [L(5, 'side', 'shirt', '#7a5a8c', { beard: 'moustache', glasses: true }), L(3, 'tudung:#f4f4ec', 'school', '#365a86', { young: true }), L(3, 'tudung:#c2792f', 'kurung', '#a8603a')] },
  clinic: { at: 'platform', who: [L(4, 'scarf:#8f4a6b', 'kurung', '#6a4a7c', { old: true }), L(3, 'short', 'coat', '#365a86', { glasses: true }), L(4, 'crop', 'tee', '#3f7d56')] },
  island: { at: 'village', who: [L(4, 'side', 'baju', '#2f7f79', { glasses: true }), L(2, 'cap:#2b3a4a', 'shirt', '#dfe6ea', { old: true, beard: 'moustache' })] },
  grass: { at: 'village', who: [L(4, 'songkok:#3b2f4a', 'baju', '#5f8a4d', { old: true }), L(3, 'tudung:#c2792f', 'kurung', '#a8603a')] },
  steam: { at: 'depot', who: [L(5, 'bald', 'overall', '#4a5568', { old: true, tint: '#c9c4ba' }), L(3, 'bob', 'overall', '#a4583f')] },
  stories: { at: 'hall', who: [L(1, 'bob', 'school', '#365a86', { young: true, glasses: true }), L(1, 'bald', 'shirt', '#b9a26b', { old: true, tint: '#c9c4ba' }), L(5, 'short', 'shirt', '#6b8f8a', { old: true, tint: '#c9c4ba' })] },
  clock: { at: 'platform', who: [L(3, 'tudung:#5b7f4a', 'kurung', '#5b7f4a', { old: true }), L(1, 'side', 'shirt', '#a59d86', { old: true, tint: '#b9b4aa', glasses: true })] },
  lorries: { at: 'site', who: [L(1, 'bob', 'suit', '#7c2f3f'), L(5, 'short', 'tee', '#d08a2f', { beard: 'moustache' })] },
  ice: { at: 'platform', who: [L(4, 'cap:#365a86', 'tee', '#7a8f5a', { beard: 'goatee' }), L(3, 'tudung:#1d5a57', 'rail', '#1d5a57')] },
  rice: { at: 'village', who: [L(4, 'short', 'shirt', '#b5703f'), L(2, 'tudung:#7ea9c4', 'kurung', '#4a6fa5'), GANG.look] },
  stuck: { at: 'platform', who: [L(5, 'cap:#1d5a57', 'rail', '#2d6f6a'), L(2, 'long', 'tee', '#b85c79'), L(3, 'curly', 'tee', '#c2792f')] },
  invoices: { at: 'office', who: [L(3, 'tudung:#8c7bb5', 'shirt', '#e4e0d0', { glasses: true }), L(4, 'side', 'shirt', '#5b6b8c', { old: true, beard: 'moustache' })] },
  cables: { at: 'site', who: [L(5, 'cap:#23324a', 'shirt', '#365a86'), L(1, 'bald', 'tee', '#8c7a5a', { old: true, tint: '#8d8880' })] },
  ghost: { at: 'platform', who: [L(5, 'bun', 'rail', '#1d5a57'), hafiz] },
  driver: { at: 'depot', who: [L(3, 'cap:#1d5a57', 'rail', '#2d6f6a', { beard: 'moustache' }), L(3, 'tudung:#d99bb0', 'tee', '#8c7bb5', { young: true })] },
  exam: { at: 'depot', who: [L(5, 'pony', 'overall', '#2f7f79'), L(5, 'bun', 'kurung', '#a8402a', { old: true, tint: '#8d8880' })] },
  cleaners: { at: 'platform', who: [L(3, 'tudung:#c2792f', 'overall', '#2f7f79', { old: true }), L(1, 'side', 'suit', '#3a4150', { glasses: true })] },
  balik: { at: 'platform', who: [L(4, 'short', 'baju', '#5f8a4d'), L(3, 'tudung:#b85c79', 'kurung', '#b85c79'), L(5, 'curly', 'tee', '#d08a2f', { young: true })] },
  bazaar: { at: 'platform', who: [L(3, 'tudung:#d08a2f', 'overall', '#a8402a'), L(1, 'helmet:#f4f4ec', 'vest', '#5b6b8c', { glasses: true })] },
  horn: { at: 'village', who: [L(1, 'side', 'coat', '#4a8f8a', { glasses: true }), L(4, 'cap:#7a5a3a', 'tee', '#8c7a5a', { old: true })] },
  steps: { at: 'platform', who: [L(5, 'crop', 'shirt', '#365a86', { beard: 'full', glasses: true }), L(1, 'crop', 'tee', '#a8402a'), L(3, 'short', 'tee', '#5f8a4d')] },
  cat: { at: 'platform', who: [{ skin: 1, cat: true, wear: 'tee', colour: '#ffffff' }, L(3, 'tudung:#2f7f79', 'rail', '#1d5a57')] },
  tamu: { at: 'village', who: [L(3, 'scarf:#a8402a', 'kurung', '#2b3036', { old: true }), L(4, 'cap:#1d5a57', 'rail', '#2d6f6a')] },
  tTrack: { at: 'site', who: [GANG.look, L(5, 'helmet:#f4c430', 'vest', '#4a5568'), L(2, 'helmet:#f4c430', 'vest', '#365a86')] },
  tCrowd: { at: 'platform', who: [L(1, 'bob', 'suit', '#365a86'), L(4, 'short', 'shirt', '#e4e0d0'), L(3, 'tudung:#8c7bb5', 'shirt', '#8c7bb5'), L(5, 'crop', 'tee', '#d08a2f')] },
  tTown: { at: 'village', who: [L(2, 'bun', 'kurung', '#a8603a', { old: true, tint: '#8d8880' }), L(4, 'turban:#d08a2f', 'shirt', '#e4e0d0', { beard: 'full' }), L(1, 'side', 'tee', '#5f8a4d')] },
  tTrust: { at: 'hall', who: [L(4, 'songkok:#20222c', 'shirt', '#7a5a8c', { old: true }), L(3, 'tudung:#5b7f4a', 'kurung', '#5b7f4a'), L(5, 'curly', 'tee', '#a8402a'), L(1, 'bald', 'shirt', '#8fa3ad', { old: true, tint: '#b9b4aa' })] },
  tLate: { at: 'platform', who: [L(2, 'pony', 'shirt', '#c2792f', { glasses: true })] },
};
/** Groups at a project: one person speaks for each. */
export const GROUP_CAST: Record<string, Role> = {
  homeowners: { name: 'Puan Kamala', look: L(5, 'bun', 'kurung', '#8f4a6b') },
  traders: { name: 'Encik Teoh', look: L(1, 'short', 'tee', '#d08a2f', { old: true, tint: '#8d8880' }) },
  commuters: { name: 'Farhan', look: L(3, 'side', 'shirt', '#7ea9c4', { glasses: true }) },
  landowners: { name: 'Haji Sulaiman', look: L(4, 'songkok:#20222c', 'baju', '#5f8a4d', { old: true, beard: 'goatee' }) },
  reserve: { name: 'Makcik Jamilah', look: L(3, 'tudung:#a8603a', 'kurung', '#6a4a7c', { old: true }) },
};
/** The person each building firm sends. */
export const FIRM_CAST: Record<string, Role> = {
  rantai: { name: 'Hisham', look: L(3, 'helmet:#4a90c2', 'vest', '#365a86', { beard: 'moustache' }) },
  jejak: { name: 'Wong Kar Yee', look: L(1, 'helmet:#f4f4ec', 'vest', '#5b6b8c', { glasses: true }) },
  payung: { name: 'Rajeswari', look: L(5, 'helmet:#c2410c', 'vest', '#6a4a7c') },
  tukang: { name: 'Pak Lah', look: L(4, 'helmet:#5f8a4d', 'vest', '#7a5a3a', { old: true, beard: 'goatee' }) },
  kelah: { name: 'Edmund', look: L(3, 'helmet:#a8402a', 'vest', '#3a4150') },
};
/** Train builders: the person at the table when a contract is discussed. */
export const MAKER_CAST: Record<string, Role> = {
  norrvik: { name: 'Astrid Holm', look: L(1, 'bob', 'suit', '#365a86', { tint: '#c9a45c' }) },
  hoshikawa: { name: 'Kenji Mori', look: L(2, 'side', 'suit', '#2b3036', { glasses: true }) },
  longqiao: { name: 'Shen Yulan', look: L(1, 'bun', 'suit', '#7c2f3f') },
  taegang: { name: 'Han Do-yun', look: L(2, 'crop', 'suit', '#3f5a52') },
  own: GANG,
};
/** The managers a player can appoint, by the ids in src/config/m6.ts. */
/** The building workers with a story of their own. */
export const CREW_CAST: Record<string, Look> = {
  gurung: L(3, 'bun', 'vest', '#365a86'), gimbad: L(4, 'helmet:#e8663c', 'vest', '#4a5568'), myat: L(3, 'cap:#2f6f4f', 'vest', '#6b4c8a', { glasses: true }), osman: L(4, 'helmet:#f4c430', 'vest', '#1d5a57'),
};
export const STAFF_CAST: Record<string, Look> = {
  farid: L(4, 'crop', 'overall', '#365a86', { beard: 'full' }), meiling: L(1, 'pony', 'overall', '#2f7f79', { glasses: true }), suresh: L(5, 'side', 'suit', '#2b3a4a', { beard: 'moustache' }), dayang: L(3, 'long', 'suit', '#6a4a7c'),
  jackson: L(4, 'short', 'shirt', '#5f8a4d'), aminah: L(3, 'tudung:#7ea9c4', 'kurung', '#4a6fa5', { old: true }), weijie: L(1, 'crop', 'vest', '#365a86'), kavitha: L(5, 'bob', 'shirt', '#c2792f', { glasses: true }),
};
/** Government leaders, in the order of LEADERS in src/config/m4b.ts. */
export const LEADER_CAST: Look[] = [
  L(3, 'tudung:#c4a35a', 'suit', '#4b2e4f', { glasses: true }), L(4, 'songkok:#20222c', 'suit', '#2b3a4a', { beard: 'moustache' }), L(2, 'bob', 'suit', '#7c2f3f'), L(3, 'long', 'suit', '#2f5d50'),
  L(5, 'side', 'suit', '#3a4150', { old: true, tint: '#b9b4aa' }), L(3, 'tudung:#7ea9c4', 'suit', '#365a86'), L(4, 'bun', 'suit', '#5b4a7c'), L(4, 'crop', 'suit', '#4a5a3a', { beard: 'goatee' }),
  L(2, 'tudung:#d99bb0', 'suit', '#6a3a4a', { old: true }), L(1, 'bald', 'suit', '#2b3036', { old: true, tint: '#b9b4aa', glasses: true }), L(5, 'curly', 'suit', '#8c4a2a'), L(3, 'short', 'suit', '#1d5a57', { beard: 'full' }),
];
/** People with a claim to land. One is chosen by the claim's id. */
export const CLAIM_CAST: Look[] = [L(4, 'scarf:#a8402a', 'kurung', '#2b3036', { old: true }), L(3, 'side', 'baju', '#7a5a3a', { old: true, tint: '#8d8880' }), L(4, 'long', 'kurung', '#3f7d56'), L(3, 'bald', 'tee', '#8c7a5a', { old: true, tint: '#b9b4aa' }), L(4, 'crop', 'tee', '#a8603a')];
/** Who a project needs at each stage. */
export const STAGE_PLACE: Record<string, Place> = { study: 'office', route: 'village', talks: 'hall', deal: 'ministry', submission: 'ministry', display: 'hall', environment: 'village', permits: 'ministry', land: 'village', tender: 'office', build: 'site', inspection: 'platform' };
export const SURVEYOR: Look = meiLing;
export const OFFICER: Role = { name: 'Encik Azhar', look: L(3, 'side', 'suit', '#3a4150', { glasses: true }) };
/** How a face looks at a level of support from −100 to 100. The words beside it say the same. */
export const moodOf = (n: number): Mood => (n > 30 ? 'glad' : n > 8 ? 'calm' : n >= -8 ? 'unsure' : n > -35 ? 'worried' : 'cross');
export const COUNCIL: Role = { name: 'Puan Lau', look: L(1, 'bun', 'suit', '#5b7f4a', { glasses: true, tint: '#4a3a34' }) };
/** The buyer for each goods customer, chosen by its place in the list. */
export const TRADER_CAST: Role[] = [{ name: 'Encik Ramli', look: L(4, 'helmet:#f4f4ec', 'shirt', '#a59d86') }, { name: 'Harbans Singh', look: L(4, 'turban:#365a86', 'shirt', '#e4e0d0', { beard: 'full' }) }, { name: 'Puan Rokiah', look: L(3, 'tudung:#5b7f4a', 'shirt', '#a8603a') }, { name: 'Joseph', look: L(3, 'cap:#5f8a4d', 'shirt', '#a4583f') }, { name: 'Lee Siew Fong', look: L(1, 'bob', 'shirt', '#4a8f8a') }, { name: 'Umang', look: L(3, 'crop', 'overall', '#4a5568', { beard: 'goatee' }) }];
