/** Meeting the people behind the requests: who waits for an answer, one conversation at a time, and what became of everyone. */
import { QUEST_CAST } from '../data/cast';
import type { TextKey } from '../i18n/en';
import { dateName, say, t } from '../i18n';
import type { Game } from '../sim/game';
import { leftOf, placeOf, questOf, test } from '../sim/quests';
import type { QuestRun } from '../sim/types';
import { esc } from './dom';
import type { Mood } from './faces';
import { face, questTalk, voice } from './talk';

const K = (k: string) => k as TextKey, btn = (act: string, label: string, cls = '') => `<button type="button" data-do="${act}" data-k="${act}" class="${cls}">${label}</button>`;
export interface Waiting { run: QuestRun; kind: 'offer' | 'choice'; left: number }
/** Everybody who waits for an answer, the most pressing first. */
export function waiting(g: Game): Waiting[] {
  const q = g.state.quests; return [...q.active.filter((r) => questOf(r.id).stages[r.stage]?.type === 'choice').map((run) => ({ run, kind: 'choice' as const, left: 9999 })), ...q.offers.map((run) => ({ run, kind: 'offer' as const, left: leftOf(g, run) }))].sort((a, b) => a.left - b.left);
}
/** “Cik Suraya: “The band played…”” gives the name and the words. */
export function wordsOf(g: Game, r: Pick<QuestRun, 'id' | 'ctx'>): { name: string; words: string } { const s = t(K(`q.${r.id}.offer`), placeOf(g, r)), m = /^([^:：“]{2,60})[:：] ?(“[\s\S]*)$/.exec(s); return m ? { name: m[1], words: m[2] } : { name: t(K(`q.${r.id}.title`)), words: s }; }
export const leftText = (n: number) => (n > 9000 ? t('vi.waits') : n < 1 ? t('vi.today') : t('days.left', { n }));
const first = (s: string) => { const m = /^“?[\s\S]{18,}?(?:[.!?](?=\s|”)|[。！？])/.exec(s); return m && m[0].length < s.length - 1 ? m[0] + (m[0][0] === '“' && !m[0].endsWith('”') ? '”' : '') : s; };

/** The strip of faces in the top bar. */
export function waitingButton(g: Game) {
  const w = waiting(g), soon = w[0]; return `<button class="wait ${soon && soon.left < 8 ? 'soon' : ''}" data-k="wait" data-visit="${soon?.run.id ?? ''}" aria-label="${esc(w.length ? t('vi.count', { n: w.length }) : t('vi.book'))}" title="${esc(w.length ? t('vi.count', { n: w.length }) : t('vi.book'))}">${w.length ? `<span class="faces">${w.slice(0, 3).map((x) => face(QUEST_CAST[x.run.id].who[0], x.left < 8 ? 'worried' : 'calm', 30)).join('')}</span><span class="badge">${w.length}</span>` : t('vi.people')}</button>`;
}
/** One line for each person who waits: for the Story tab. */
export const waitingRow = (g: Game, w: Waiting) => `<button class="person ${w.left < 8 ? 'soon' : ''}" data-visit="${w.run.id}" data-k="v-${w.run.id}" data-quest="${w.run.id}">${face(QUEST_CAST[w.run.id].who[0], w.left < 8 ? 'worried' : 'calm', 46)}<span><b>${esc(wordsOf(g, w.run).name)}</b><small>${t(K(`q.${w.run.id}.title`))}</small></span><small class="left">${leftText(w.left)}</small></button>`;

/** The card on the map: somebody wants a word. */
export function callerHtml(g: Game, w: Waiting) {
  const x = wordsOf(g, w.run), say = w.kind === 'choice' ? t(K(`q.${w.run.id}.${w.run.stage}`), placeOf(g, w.run)) : x.words, look = QUEST_CAST[w.run.id].who[0], mood: Mood = w.left < 8 ? 'worried' : 'unsure';
  return `<div class="talk" ${voice(look, w.run.id, mood)}>${face(look, mood, 72)}<div><b>${esc(x.name)}</b> <small>${leftText(w.left)}</small><div class="say">${first(say)}</div></div></div><div class="row"><button class="main" data-visit="${w.run.id}" data-k="call-talk">${t('vi.talk')}</button><button data-later="${w.run.id}" data-k="call-later">${t('vi.later')}</button></div>`;
}

/** A conversation. `ended` is set right after an answer that finished the story. */
export function visitHtml(g: Game, id: string) {
  const q = g.state.quests, o = q.offers.find((x) => x.id === id), a = q.active.find((x) => x.id === id), others = waiting(g).filter((x) => x.run.id !== id);
  const foot = `<div class="row foot">${others.length ? `<button data-visit="${others[0].run.id}" data-k="next">${t('vi.next', { name: esc(wordsOf(g, others[0].run).name) })}</button>` : ''}<span class="sp"></span><button data-book data-k="book">${t('vi.book')}</button><button data-a="x" data-k="x">${t('d.close')}</button></div>`, head = (r: QuestRun, mood: Mood) => questTalk(id, t(K(`q.${id}.title`)), t(K(`q.${id}.offer`), placeOf(g, r)), mood);
  if (o) { const all = questOf(id).offerDays ?? 90, left = leftOf(g, o); return `<div class="visit">${head(o, left < 8 ? 'worried' : 'unsure')}<div class="time ${left < 8 ? 'soon' : ''}"><i style="width:${Math.max(3, (100 * left) / all).toFixed(0)}%"></i></div><p><small>${leftText(left)}</small></p>
    <div class="row">${btn(`accept|${id}`, t('qs.accept'), 'main')}${btn(`decline|${id}`, t('qs.decline'))}${o.ctx.edge || o.ctx.station ? btn(`show|${o.ctx.edge ? 'edge' : 'station'}|${o.ctx.edge ?? o.ctx.station}`, t('qs.show')) : ''}</div>
    <details data-k="f-why-${id}"><summary>${t('nx.why')}</summary><p>${t('qs.cause', { why: t(K(`q.${id}.cause`), placeOf(g, o)) })} ${t(K(`q.${id}.people`), placeOf(g, o))}</p></details>${foot}</div>`; }
  if (a) { const s = questOf(id).stages[a.stage], fresh = a.result && !a.result.key.endsWith('.offer');
    return `<div class="visit">${head(a, s.type === 'choice' ? 'unsure' : 'glad')}${fresh ? `<p class="note">${say(a.result!)}</p>` : ''}${s.type === 'end' || s.type === 'branch' ? '' : `<p>${t(K(`q.${id}.${a.stage}`), placeOf(g, a))}</p>`}
    ${s.type === 'wait' ? `<p><small>${t('vi.back', { n: Math.max(1, s.days - (g.state.day - a.since)) })}</small></p>` : ''}
    ${s.type === 'choice' ? s.choices.filter((c) => !c.needs || test(g, c.needs, a)).map((c) => btn(`choose|${id}|${c.id}`, `<b>${t(K(`q.${id}.${a.stage}.${c.id}.label`), placeOf(g, a))}</b><small>${t(K(`q.${id}.${a.stage}.${c.id}.cost`), placeOf(g, a))}</small>`, 'choice')).join('') : ''}${foot}</div>`; }
  const p = q.past.filter((x) => x.id === id).at(-1); return p ? `<div class="visit">${endText(g, p, true)}${foot}</div>` : bookHtml(g);
}
type Past = Game['state']['quests']['past'][number];
const goodEnd = (p: Past) => { const s = questOf(p.id).stages[p.end]; return s?.type === 'end' && s.good; };
const moodAfter = (p: Past): Mood => (!p.end ? (p.lapsed ? 'worried' : 'unsure') : goodEnd(p) ? 'glad' : 'cross');
function endText(g: Game, p: Past, big = false) {
  const at = { station: p.at ? g.graph.stations.get(p.at)?.name ?? '' : '' }, title = t(K(`q.${p.id}.title`)), end = p.end ? t(K(`q.${p.id}.${p.end}`), at) : `${t(p.lapsed ? 'qs.lapsed' : 'vi.no')} ${t(K(`q.${p.id}.lapse`), at)}`;
  const letter = p.wrote !== undefined ? `<p class="letter"><small>${t('vi.letter', { date: dateName(p.wrote) })}</small><br>${t(K(`q.${p.id}.later`), at)}</p>` : '';
  return big ? `${questTalk(p.id, title, t(K(`q.${p.id}.offer`), at), moodAfter(p))}<p class="note">${end}</p>${letter}` : `<p>${end}</p>${letter}`;
}
/** Everybody the player has met, with a face that shows how it went. */
export function bookHtml(g: Game) {
  const q = g.state.quests, w = waiting(g), going = q.active.filter((r) => !w.some((x) => x.run === r)), seen = new Set<string>(), past = q.past.slice().reverse().filter((p) => !w.some((x) => x.run.id === p.id) && !going.some((r) => r.id === p.id) && !seen.has(p.id) && seen.add(p.id));
  const card = (p: Past) => `<details class="card met ${moodAfter(p)}" data-k="f-met-${p.id}"><summary>${face(QUEST_CAST[p.id].who[0], moodAfter(p), 52)}<span><b>${esc(wordsOf(g, { id: p.id, ctx: { station: p.at ?? '' } }).name)}</b><small>${t(K(`q.${p.id}.title`))}</small><small>${t(p.end ? (goodEnd(p) ? 'vi.good' : 'vi.bad') : p.lapsed ? 'vi.lapsed' : 'qs.declined')} · ${dateName(p.day)}${p.wrote !== undefined ? ` · ✉` : ''}</small></span></summary>${endText(g, p)}</details>`;
  return `<h2>${t('vi.book')}</h2>${w.length ? `<h3>${t('vi.count', { n: w.length })}</h3>${w.map((x) => waitingRow(g, x)).join('')}` : ''}${going.length ? `<h3>${t('qs.active')}</h3>${going.map((r) => goingRow(g, r)).join('')}` : ''}${past.length ? `<h3>${t('qs.past')}</h3><div class="book">${past.map(card).join('')}</div>` : ''}${w.length + going.length + past.length ? '' : `<p>${t('vi.nobody')}</p>`}<div class="row foot"><span class="sp"></span><button data-a="x" data-k="x">${t('d.close')}</button></div>`;
}
/** A story that needs nothing from the player for now. */
export const goingRow = (g: Game, r: QuestRun) => { const s = questOf(r.id).stages[r.stage]; return `<button class="person" data-visit="${r.id}" data-k="v-${r.id}" data-quest="${r.id}">${face(QUEST_CAST[r.id].who[0], 'calm', 46)}<span><b>${esc(wordsOf(g, r).name)}</b><small>${t(K(`q.${r.id}.title`))}</small></span><small class="left">${s.type === 'wait' ? t('vi.back', { n: Math.max(1, s.days - (g.state.day - r.since)) }) : ''}</small></button>`; };
