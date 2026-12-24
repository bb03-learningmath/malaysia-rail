/** Draws small encounters, the newspaper, the celebration of a milestone and the board of ideas for the first line. */
import { ACT1 } from '../config/works';
import { AFTER } from '../data/after';
import { QUEST_CAST } from '../data/cast';

import type { TextKey } from '../i18n/en';
import { dateName, int, monthName, t } from '../i18n';
import type { Game } from '../sim/game';
import { monthIndex } from '../sim/calendar';
import { growIdeas, saveIdeas, type GrowIdea } from '../sim/ideas';
import { momentOf } from '../sim/life';
import { lineRiders } from '../sim/progress';
import { questOf } from '../sim/quests';

import { esc } from './dom';
import { portrait, type Look, type Mood } from './faces';
import { talk } from './talk';

const K = (k: string) => k as TextKey, lookOf = (id: string): Look => { const m = momentOf(id); return QUEST_CAST[m.like].who[m.i]; };
/** Somebody with a small question. After the answer the same card shows what follows. */
export function momentHtml(id: string, said?: 'a' | 'b') {
  const m = momentOf(id), who = { name: m.name, look: lookOf(id) };
  return said ? `${talk(who, '', t(K(`mo.${id}.r${said}`)), 'glad', 72)}<div class="row"><button data-later="moment" data-k="call-later">${t('ad.fine')}</button></div>`
    : `${talk(who, '', t(K(`mo.${id}.say`)), 'unsure', 72)}<div class="row">${(['a', 'b'] as const).map((x) => `<button class="main" data-do="meet|${id}|${x}" data-k="meet-${x}">${t(K(`mo.${id}.${x}`))}</button>`).join('')}</div>`;
}

// ---- the newspaper ----
interface Story { w: number; head: string; body: string; look?: Look; mood?: Mood }
const quarterOf = (n: number) => ({ from: (n - 1) * 3, to: n * 3 - 1 });
const pay = (r: Game['state']['regions']['peninsula'], m: number) => r.reports.find((x) => x.month === m);
/** What happened in a quarter, taken from the game's own records. The strongest story comes first. */
function storiesOf(g: Game, n: number): Story[] {
  const st = g.state, { from, to } = quarterOf(n), inQ = (day: number) => { const m = monthIndex(day); return m >= from && m <= to; }, name = (id?: string) => (id ? g.graph.stations.get(id)?.name ?? '' : ''), out: Story[] = [];
  for (let a = 1; a <= 7; a++) { const won = a === 1 ? st.act.won : st.acts[`won${a as 2}`]; if (won !== null && won !== undefined && inQ(won)) out.push({ w: 100, head: t('np.act', { name: t(K(a === 1 ? 'act.wonTitle' : 'act.name' + a)) }), body: a === 1 ? t('act.won1', { date: dateName(won), riders: Math.round(lineRiders(g)) }) : t(K('act.end' + a)) }); }
  for (const c of st.changes) if (c.kind === 'addStation' && inQ(c.day) && !/loop/.test(c.station.id)) out.push({ w: 90, head: t('np.open', { name: c.station.name }), body: t('np.openD', { n: int(c.station.pop1) }) });
  for (const p of st.quests.past) if (inQ(p.day) && p.end) { const s = questOf(p.id).stages[p.end], good = s.type === 'end' && s.good; out.push({ w: good ? 70 : 75, head: t(K(`q.${p.id}.title`)), body: t(K(`q.${p.id}.${p.end}`), { station: name(p.at) }), look: QUEST_CAST[p.id].who[0], mood: good ? 'glad' : 'cross' }); }
  const r = st.regions.peninsula, now = pay(r, to), was = pay(r, from - 1); if (now && was && was.ridersPerDay > 0) { const x = now.ridersPerDay / was.ridersPerDay - 1; if (Math.abs(x) > 0.04) out.push({ w: 55 + Math.min(20, Math.abs(x) * 60), head: t(x > 0 ? 'np.more' : 'np.fewer'), body: t(x > 0 ? 'np.moreD' : 'np.fewerD', { n: Math.round(now.ridersPerDay), p: Math.round(Math.abs(x) * 100) }) }); }
  if (now && now.onTime > 0) out.push(now.onTime > 0.85 ? { w: 40, head: t('np.time'), body: t('np.timeD', { p: Math.round(now.onTime * 100) }) } : { w: 42, head: t('np.late'), body: t('np.lateD', { p: Math.round((1 - now.onTime) * 100) }) });
  return out.sort((a, b) => b.w - a.w);
}
export function paperHtml(g: Game, n: number) {
  const st = g.state, { from, to } = quarterOf(n), list = storiesOf(g, n), [lead, ...rest] = list.length ? list : [{ w: 0, head: t('np.quiet'), body: t('np.quietD') } as Story], inQ = (day: number) => { const m = monthIndex(day); return m >= from && m <= to; };
  const letters = st.quests.past.filter((p) => inQ(p.day) && !p.end && AFTER[p.id]).slice(-2).map((p) => `<p>${t(K(`q.${p.id}.lapse`), { station: p.at ? g.graph.stations.get(p.at)?.name ?? '' : '' })}</p>`), ads = Object.entries(st.life?.met ?? {}).filter(([, x]) => inQ(x.day)).map(([id, x]) => `<p>${t(K(`mo.${id}.n${x.said}`))}</p>`);
  const art = (s: Story, big: boolean) => `<article class="${big ? 'lead' : ''}">${s.look ? portrait(s.look, s.mood ?? 'calm', big ? 110 : 56) : ''}<h3 data-open>${s.head}</h3><p>${s.body}</p></article>`;
  return `<div class="paper"><header><b>${t('np.name')}</b><small>${monthName(to)} · ${t('np.price')}</small></header>${art(lead, true)}<div class="cols">${rest.slice(0, 3).map((s) => art(s, false)).join('')}${letters.length ? `<article><h3 data-open>${t('np.town')}</h3>${letters.join('')}</article>` : ''}${ads.length ? `<article class="ads"><h3 data-open>${t('np.ads')}</h3>${ads.join('')}</article>` : ''}<article class="cat">${portrait(QUEST_CAST.cat.who[0], 'calm', 56)}<h3 data-open>${t('np.cat')}</h3><p>${t(K('np.cat' + (1 + ((n - 1) % 8))))}</p></article></div></div>
    <div class="row foot">${n > 1 ? `<button data-paper="${n - 1}" data-k="paper-prev">${t('np.before')}</button>` : ''}<span class="sp"></span><button class="main" data-a="x" data-k="x">${t('d.close')}</button></div>`;
}
export const paperCard = (g: Game, n: number) => { const s = storiesOf(g, n)[0]; return `<div class="talk news"><span class="folded" aria-hidden="true">${t('np.name')}</span><div><b>${t('np.here')}</b><div class="say">${s ? s.head : t('np.quiet')}</div></div></div><div class="row"><button class="main" data-paper="${n}" data-k="call-paper">${t('np.read')}</button><button data-later="paper" data-k="call-later">${t('vi.later')}</button></div>`; };

/** Paper streamers for a milestone. Nothing moves when the computer asks for less movement. */
export function cheer(n: number) {
  const el = document.createElement('div'); el.className = 'cheer'; el.setAttribute('role', 'status'); const c = ['#f0b429', '#e0521b', '#2f7f79', '#8f4a6b', '#5b8def'];
  el.innerHTML = `<div><b>${int(n)}</b><span>${t('mi.riders')}</span><small>${t(K('mi.' + n))}</small></div>${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${c[i % 5]};animation-delay:${((i * 53) % 90) / 100}s;--x:${((i * 71) % 160) - 80}px"></i>`).join('')}`;
  document.querySelector('main')!.append(el); setTimeout(() => el.remove(), 5200);
}

// ---- what would help ----
let grown: { key: string; now: number; list: GrowIdea[] } | null = null;
const growKey = (g: Game) => `${g.state.seed}|${Math.floor(g.state.day / 15)}|${g.state.changes.length}|${g.state.projects.length}|${g.state.buses.length}|${g.service('sh2')?.tripsPerDay}|${g.service('sh2')?.stops.length}`;
/** The board for Act 1: how far the goal is, and what each option would add. The sums take a second, so they are done when asked for. */
export function growBoard(g: Game) {
  if (g.state.act.won !== null || g.state.act.done.length < 1) return ''; const key = growKey(g), goal = g.state.act.target ?? ACT1.target;
  if (!grown || grown.key !== key) return `<div class="row"><button data-grow data-k="grow">${t('gr.ask')}</button></div>`;
  const bar = (n: number, cls: string) => `<span class="gain"><i class="${cls}" style="width:${Math.max(1.5, Math.min(100, (100 * n) / goal)).toFixed(1)}%"></i></span>`;
  const under = g.state.projects.filter((p) => p.kind === 'halt' && !['done', 'dropped'].includes(p.stage));
  const line = (x: GrowIdea) => { const text = x.kind === 'halt' ? t('gr.halt', { name: x.name }) : x.kind === 'bus' ? t('gr.bus', { name: x.name }) : t('gr.trips', { n: x.trips ?? 0 }), go = x.kind === 'halt' ? 'projects' : 'buses'; return `<li><button data-${x.kind === 'trips' ? `svc="${x.id}"` : `tab="${go}"`} data-k="gr-${x.kind}-${x.id}"><b>${esc(text)}</b><small>${t(K('gr.d.' + x.kind))}</small>${bar(x.more, x.kind)}<em>+${int(x.more)}</em></button></li>`; };
  return `<section class="grow card"><h4>${t('gr.title')}</h4><p>${t('gr.now', { n: int(grown.now), goal })}</p>${bar(grown.now, 'now')}<ol>${grown.list.map(line).join('')}</ol>${under.length ? `<p><small>${t('gr.under', { n: under.length })}</small></p>` : ''}<p><small>${t('gr.note')}</small></p></section>`;
}
export function askGrow(g: Game) { grown = { key: growKey(g), ...growIdeas(g) }; }
/** Under a service that loses money: which small change would leave more each month. */
let saved: { key: string; html: string } | null = null;
const saveKey = (g: Game, id: string) => { const s = g.service(id); return `${id}|${Math.floor(g.state.day / 15)}|${s?.tripsPerDay}|${s?.stock}|${s?.cars}|${s?.fare}|${JSON.stringify(s && g.fare(s))}`; };
export const saveBoard = (g: Game, id: string) => { const s = g.service(id); if (!s?.fare || s.status !== 'running') return ''; return saved?.key === saveKey(g, id) ? saved.html : `<div class="row"><button data-spare="${id}" data-k="spare">${t('gr.save')}</button></div>`; };
export function askSave(g: Game, id: string) {
  const r = saveIdeas(g, id), key = saveKey(g, id); if (!r) return;
  const what = (x: NonNullable<typeof r>['list'][number]) => (x.kind === 'stock' ? t('gr.stock', { name: `@stock.${x.n}` }) : t(K('gr.' + x.kind), { n: x.kind === 'dearer' || x.kind === 'cheaper' ? Number(x.n).toFixed(2) : x.n }));
  saved = { key, html: `<section class="grow card"><h4>${t('gr.saveTitle')}</h4>${r.list.length ? `<ol>${r.list.map((x, i) => `<li><button data-use="${id}|${i}" data-k="use-${i}"><b>${what(x)}</b><small>${t('gr.effect', { n: `@rm:${Math.round(x.net - r.net)}`, r: int(x.riders), was: int(r.riders) })}</small></button></li>`).join('')}</ol><p><small>${t('gr.use')}</small></p>` : `<p>${t('gr.none')}</p>`}</section>` }; ideas = r.list;
}
export let ideas: NonNullable<ReturnType<typeof saveIdeas>>['list'] = [];
