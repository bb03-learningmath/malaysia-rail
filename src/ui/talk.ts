/** Puts the people of src/data/cast.ts into the panels: a face with its name and words, and a small scene for each project. */
import { LEADERS } from '../config/m4b';
import { CLAIM_CAST, FIRM_CAST, GANG, GROUP_CAST, LEADER_CAST, moodOf, OFFICER, QUEST_CAST, STAGE_PLACE, SURVEYOR, TRADER_CAST, type Role } from '../data/cast';
import type { TextKey } from '../i18n/en';
import { t } from '../i18n';
import { standing, stateOf } from '../sim/gov';
import type { Game } from '../sim/game';
import type { Project } from '../sim/types';
import { esc } from './dom';
import { portrait, scene, type Look, type Mood, type Place } from './faces';

const K = (k: string) => k as TextKey;
/** A person says something. `body` is finished HTML. */
/** For the ear: whose voice, in which mood. */
export const voice = (look: Look, seed: string, mood: Mood) => `data-say="${esc(seed)}|${mood}|${look.head === 'tudung' || look.wear === 'kurung' || look.young || ['bun', 'long', 'bob', 'pony'].includes(look.hair ?? '') ? 1 : 0}"`;
export const talk = (who: Role, role: string, body: string, mood: Mood = 'calm', size = 56) => `<div class="talk" ${voice(who.look, who.name, mood)}>${portrait(who.look, mood, size)}<div><b>${esc(who.name)}</b>${role ? ` <small>${role}</small>` : ''}<div class="say">${body}</div></div></div>`;
export const face = (look: Look, mood: Mood = 'calm', size = 40) => portrait(look, mood, size);
/** Requests start with a name and a quotation. The name goes on the plate, the words into the bubble. */
export function questTalk(id: string, title: string, text: string, mood: Mood = 'worried') {
  const c = QUEST_CAST[id], m = /^([^:：“]{2,60})[:：] ?(“[\s\S]*)$/.exec(text); if (!c) return `<h4>${title}</h4><p>${text}</p>`;
  return `<div class="scenebox" ${voice(c.who[0], id, mood)}>${scene(c.at, c.who.map((look) => ({ look, mood })))}${m ? `<b class="plate">${m[1]}</b>` : ''}</div><h4>${title}</h4>${m ? `<p class="say">${m[2]}</p>` : `<p>${text}</p>`}`;
}
export const questFace = (id: string, mood: Mood = 'calm', size = 44) => (QUEST_CAST[id] ? face(QUEST_CAST[id].who[0], mood, size) : '');
export const leader = (g: Game, gov: string): { role: Role; mood: Mood } => { const x = g.state.gov[gov]; return { role: { name: LEADERS[x.leader], look: LEADER_CAST[x.leader % LEADER_CAST.length] }, mood: moodOf((standing(g, gov) - 50) * 2) }; };
export const trader = (i: number): Role => TRADER_CAST[i % TRADER_CAST.length];
export const claimant = (id: string): Look => CLAIM_CAST[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % CLAIM_CAST.length];

/** Who a project is dealing with now. */
export function projectScene(g: Game, p: Project): string {
  const at: Place = STAGE_PLACE[p.stage] ?? 'office', people: { look: Look; mood: Mood }[] = [], add = (look: Look, mood: Mood = 'calm') => people.push({ look, mood }), bad: Mood = p.blocked || p.ask === 'money' ? 'worried' : 'calm';
  const crowd = () => p.groups.forEach((x) => add(GROUP_CAST[x.id].look, x.known ? moodOf(x.support) : 'unsure'));
  switch (p.stage) {
    case 'study': add(SURVEYOR); if (p.groups.length) crowd(); else add(GANG.look); break;
    case 'talks': case 'display': if (p.groups.length) crowd(); else add(OFFICER.look); break;
    case 'route': case 'environment': case 'land': add(SURVEYOR, bad); (p.claims ?? []).filter((c) => c.known).slice(0, 3).forEach((c) => add(claimant(c.id), c.status === 'agreed' ? 'glad' : c.status === 'forced' || c.status === 'court' ? 'cross' : 'worried')); if (!p.claims) p.groups.filter((x) => ['landowners', 'reserve'].includes(x.id)).forEach((x) => add(GROUP_CAST[x.id].look, moodOf(x.support))); break;
    case 'deal': case 'submission': case 'permits': add(OFFICER.look, bad); if (g.state.gov.federal) { const f = leader(g, 'federal'); add(f.role.look, f.mood); } if (p.care) { const s = stateOf(g, p); if (g.state.gov[s]) { const l = leader(g, s); add(l.role.look, l.mood); } } break;
    case 'tender': if (p.bids?.length) p.bids.forEach((b) => add((FIRM_CAST[b.firm] ?? GANG).look)); else add(OFFICER.look); break;
    default: add((FIRM_CAST[p.firm ?? ''] ?? GANG).look, bad); if (p.firm) add(GANG.look, bad); if (p.stage === 'inspection') add(OFFICER.look);
  }
  return `<div class="scenebox">${scene(at, people)}</div>`;
}
/** The loudest worry at a project, in the words of the person who has it. */
export function loudest(p: Project): string {
  const x = [...p.groups].sort((a, b) => a.support * a.size - b.support * b.size)[0]; if (!x) return ''; const who = GROUP_CAST[x.id];
  return talk(who, t(K('group.' + x.id)), x.known ? t(K(x.support > 8 ? 'gsay.glad' : 'gsay.' + x.concern)) : t('gsay.ask'), x.known ? moodOf(x.support) : 'unsure');
}
