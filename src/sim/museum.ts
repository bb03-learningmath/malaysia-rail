/** Which trains there are and whether they fit: types and families, checks on trains from elsewhere, buying together with another railway, and trains out of store. */
import { STOCK } from '../config/balance';
import { DESIGNS, FAMILY, FIT, JOINT_ORDER, NEW_TYPE, OUTLINE_WIDE, PARTNERS, PARTS_GONE, RESTORE, STORED, TYPE_CAP, type Design, type FitId } from '../config/m10';
import { PRICE, REGION_LIMIT } from '../config/m6';
import type { Game, Result } from './game';
import { rand } from './rng';
import { dearer, tooHeavy } from './fleet';
import { wireIn } from './power';
import type { RegionId, StockId, TrainUnit } from './types';

export const designOf = (id: string | undefined): Design | undefined => DESIGNS.find((d) => d.id === id);
export const partnerOf = (id: string | undefined) => PARTNERS.find((p) => p.id === id);

// ---- types and families ----
/** What makes a train type: its kind, who built it, and the design. The agency's own design is a type of its own. */
export const typeKey = (t: { type: StockId; maker?: string; model?: string; design?: boolean }) => `${t.type}|${t.maker ?? ''}|${t.model ?? (t.design ? 'own' : '')}`;
export const familyKey = (t: { type: StockId; maker?: string }) => `${FAMILY[t.type] ?? t.type}|${t.maker ?? ''}`;
const countable = (t: TrainUnit) => t.status !== 'retired' && FAMILY[t.type] !== undefined;
type Kind = { type: StockId; maker?: string; model?: string; design?: boolean };
/** Every type in service, on order or on its way. */
export function typesHeld(g: Game, r?: RegionId): Map<string, Kind & { n: number }> {
  const f = g.state.fleet, out = new Map<string, Kind & { n: number }>(), add = (t: Kind, n: number) => { const k = typeKey(t), x = out.get(k); if (x) x.n += n; else out.set(k, { type: t.type, maker: t.maker, model: t.model, design: t.design, n }); };
  for (const t of g.state.trains) if (countable(t) && (!r || t.region === r)) add(t, 1);
  for (const o of f.orders) if (['build', 'ship', 'test'].includes(o.stage) && (!r || o.region === r)) add({ type: o.type, maker: o.maker, model: o.model, design: o.maker === 'own' && !!g.state.factory.design?.done }, o.n);
  for (const c of f.coming) if (!r || c.region === r) add({ type: c.type, maker: c.maker ?? 'used' }, c.n); return out;
}
/** May the agency take on this kind of train? A type it has already is always fine. */
export function roomFor(g: Game, t: Kind): Result { const held = typesHeld(g); return held.has(typeKey(t)) || held.size < TYPE_CAP ? { ok: true } : g.no('typeCap', { n: TYPE_CAP }); }
/** One payment for parts, tools and training when a type is new here. */
export function startCost(g: Game, r: RegionId, t: Kind): number {
  const held = [...typesHeld(g, r).values()]; return held.some((x) => typeKey(x) === typeKey(t)) ? 0 : held.some((x) => familyKey(x) === familyKey(t)) ? NEW_TYPE.sibling : NEW_TYPE.alone;
}
/** Families and further types in them among trains the agency bought, for the cost of keeping a mixed fleet. */
export function mixOf(g: Game, r: RegionId) { const own = g.state.trains.filter((t) => t.region === r && countable(t) && t.maker); const types = new Set(own.map(typeKey)).size, families = new Set(own.map(familyKey)).size; return { types, families }; }

// ---- does it fit? ----
export interface FitLine { id: FitId; state: 'ok' | 'work' | 'no'; must?: boolean; price?: number; days?: number }
/** Checks for a train built to order: made for this railway, so only the line itself can rule it out. */
export function fitNew(g: Game, r: RegionId, type: StockId, tropical = false): FitLine[] {
  const k = STOCK[type], ok = (id: FitId): FitLine => ({ id, state: 'ok' });
  return [{ id: 'gauge', state: k.gauge ? 'no' : 'ok' }, ok('outline'), { id: 'axle', state: tooHeavy(g, r, type) ? 'no' : 'ok' }, ok('platform'), ok('coupler'), { id: 'wire', state: k.electric && !wireIn(g, r) ? 'no' : 'ok' }, ok('signal'), { id: 'climate', state: tropical ? 'ok' : 'work' }, ok('spares')];
}
/** Checks for a used train. `x` draws a number that is always the same for this offer. */
export function fitUsed(g: Game, r: RegionId, type: StockId, regauge: boolean, x: (k: string) => number): FitLine[] {
  const base = fitNew(g, r, type, true);
  return base.map((l) => { if (l.state === 'no') return l; if (l.id === 'outline') return { id: l.id, state: x('fit-outline') < OUTLINE_WIDE ? 'no' : 'ok' }; if (l.id === 'spares') return { id: l.id, state: x('fit-parts') < PARTS_GONE.chance ? 'work' : 'ok' }; const f = FIT[l.id as 'gauge']; if (!f) return l; return (l.id === 'gauge' ? regauge : x('fit-' + l.id) < f.chance) ? { id: l.id, state: 'work', must: f.must, price: Math.round((PRICE[type]! * dearer(g) * f.price) / 1e4) * 1e4, days: f.days } : l; });
}
/** What the changes cost and how long they take: only the ones it cannot run without, or all of them. */
export function fitWork(list: FitLine[], all: boolean) { let price = 0, days = 0, faults = 1; for (const l of list) if (l.state === 'work' && l.price) { if (l.must || all) { price += l.price; days = Math.max(days, l.days!); } else faults *= FIT[l.id as 'coupler'].faults ?? 1; } return { price, days, faults, keep: list.some((l) => l.id === 'spares' && l.state === 'work') ? PARTS_GONE.keep : 1 }; }

// ---- buying together ----
/** Railways that want the same kind of train now. Each looks for a partner in some half-years and not in others. */
export const partnersFor = (g: Game, type: StockId) => PARTNERS.filter((p) => p.types.includes(type) && rand(g.state.seed, 'partner', Math.floor(g.state.day / 365), p.id + type) < 0.75);
export const jointShare = (id: string | undefined) => { const p = partnerOf(id); return p ? JOINT_ORDER.share + (p.gauge === 1067 ? 1 - JOINT_ORDER.otherGauge : 0) : 1; };

// ---- trains out of store ----
export const storedHere = (g: Game, r: RegionId) => STORED.filter((s) => s.region === r && !g.state.fleet.sold.includes('store-' + s.id));
export const restoreCost = (g: Game, id: string) => { const s = STORED.find((x) => x.id === id)!; return Math.round((PRICE[s.type]! * RESTORE.price * dearer(g) * s.n) / 1e4) * 1e4; };
export function restore(g: Game, id: string): Result {
  const s = STORED.find((x) => x.id === id), st = g.state; if (!s || !storedHere(g, s.region).includes(s)) return g.no('gone'); if (tooHeavy(g, s.region, s.type)) return g.no('axle', { n: REGION_LIMIT[s.region]! }); const kind = { type: s.type, maker: 'store' }, room = roomFor(g, kind); if (!room.ok) return room;
  const cost = restoreCost(g, id) + startCost(g, s.region, kind); if (st.regions[s.region].cash < cost) return g.no('noCash'); g.pay(s.region, 'projects', 'store', cost); st.fleet.sold.push('store-' + id);
  st.fleet.coming.push({ day: st.day + RESTORE.days, region: s.region, type: s.type, n: s.n, built: s.built, condition: RESTORE.condition, maker: 'store', faults: RESTORE.faults, keep: RESTORE.keep }); g.choice(); return { ok: true };
}
