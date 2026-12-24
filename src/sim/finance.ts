/** Running money and building money, the look ahead, grants for one purpose, and what happens when a region runs out of cash. */
import { REGION_BUDGET, RESCUE } from '../config/balance';
import { FUND_RULES, FUNDS, PURSE, TROUBLE } from '../config/m3';
import { big } from './mastery';
import type { Game, Result } from './game';
import { live, rel } from './projects';
import { rand } from './rng';
import type { Category, FundId, MonthReport, Project, RegionId } from './types';

export const split = (totals: Partial<Record<Category, number>>) => { const out = { running: 0, building: 0, finance: 0 }; for (const [c, n] of Object.entries(totals)) out[PURSE[c as Category]] += n!; return out; };
export interface Outlook { /** Average month over the last three, before building. */ running: number; /** Building work that is paid by the month and already agreed. */ building: number;
  /** Months until the cash is gone; Infinity when it is not falling. */ months: number; /** The same, with everything that can still be borrowed. */ withLoan: number }
export function outlook(g: Game, r: RegionId): Outlook {
  const rs = g.state.regions[r], last = rs.reports.slice(-3), running = last.length ? last.reduce((a, m) => a + split(m.totals).running, 0) / last.length : 0;
  const building = live(g).filter((p) => p.region === r && p.stage === 'build' && p.staged && p.days).reduce((a, p) => a - (p.final / p.days) * 30.4, 0), net = running + building, room = Math.max(0, g.creditOf(r) - rs.loan);
  return { running, building, months: net >= -1 ? Infinity : Math.max(0, rs.cash / -net), withLoan: net >= -1 ? Infinity : Math.max(0, (rs.cash + room) / -net) };
}
const tell = (g: Game, r: RegionId, key: string, level: 'info' | 'warning' | 'critical', args?: Record<string, string | number>) => g.alert(level, r, { key, args }, { kind: 'money', id: r });

/** After each month: a step up or down between sound, warning and squeeze, and the end of a rescue or a takeover. */
export function moneyMonth(g: Game, r: RegionId, rep: MonthReport) {
  const st = g.state, rs = st.regions[r]; if (st.player.freeMoney) return; const o = outlook(g, r);
  for (const f of rs.funds) if (f.until <= st.day && f.left > 0) tell(g, r, 'alert.fundBack', 'info', { purpose: '@fund.' + f.purpose }); rs.funds = rs.funds.filter((f) => f.until > st.day && f.left > 1);
  if (rs.trouble === 3 && st.day >= rs.until) {
    const run = rs.reports.slice(-TROUBLE.judgedOn).reduce((a, m) => a + split(m.totals).running, 0);
    if (rs.cash >= 0 && run >= 0) { rs.trouble = 0; rs.rescues = Math.max(0, rs.rescues - 1); tell(g, r, 'alert.agreementMet', 'warning'); } else takeover(g, r); return;
  }
  if (rs.trouble === 4 && st.day >= rs.until) { rs.trouble = 1; tell(g, r, 'alert.takeoverEnds', 'warning'); return; }
  if (rs.trouble > 2) return;
  // A good year wins back part of the grant that a rescue cost.
  if (rs.rescues > 0 && rs.trouble === 0 && st.day - rs.until >= TROUBLE.healMonths * 30.4) { rs.rescues--; rs.until = st.day; tell(g, r, 'alert.grantBack', 'info', { n: Math.round(RESCUE.grantCut * 100) }); }
  const was = rs.trouble, poor = o.months < TROUBLE.warnMonths || rs.cash < 0;
  rs.trouble = rs.cash < 0 && rep.cashEnd < 0 && was > 0 ? 2 : poor ? (was === 2 && rs.cash >= 0 ? 1 : Math.max(1, was === 2 ? 2 : 1) as 1 | 2) : 0;
  if (rs.trouble > was) tell(g, r, rs.trouble === 1 ? 'alert.trouble1' : 'alert.trouble2', 'warning', { n: Math.max(0, Math.floor(Number.isFinite(o.months) ? o.months : 0)) });
  else if (rs.trouble < was && rs.trouble === 0) tell(g, r, 'alert.trouble0', 'info');
}
/** Every day: out of cash and out of credit means help with conditions, and then a takeover. */
export function moneyDay(g: Game, r: RegionId) {
  const rs = g.state.regions[r], limit = g.creditOf(r);
  if (g.state.player.freeMoney) { const low = REGION_BUDGET[r].cash; if (rs.cash < low) { rs.entries.push({ day: g.state.day, cat: 'sandbox', ref: r, amount: low - rs.cash }); rs.cash = low; } return; }
  if (!(rs.cash < 0 && rs.loan >= limit && rs.cash < -limit * RESCUE.overdraftShare)) return;
  if (rs.trouble >= 3) { if (rs.trouble === 3) takeover(g, r); else top(g, r); return; }
  top(g, r); rs.rescues++; rs.trouble = 3; rs.until = g.state.day + Math.round(TROUBLE.agreementMonths * 30.4);
  tell(g, r, 'alert.rescue', 'critical', { cut: Math.round(RESCUE.grantCut * 100) });
}
function top(g: Game, r: RegionId) { const rs = g.state.regions[r], give = REGION_BUDGET[r].creditLimit * RESCUE.cashAfter - rs.cash; rs.entries.push({ day: g.state.day, cat: 'rescue', ref: r, amount: give }); rs.cash += give; }
export function takeover(g: Game, r: RegionId) {
  const st = g.state, rs = st.regions[r]; if (rs.cash < REGION_BUDGET[r].creditLimit * RESCUE.cashAfter) top(g, r);
  rs.trouble = 4; rs.until = st.day + Math.round(TROUBLE.takeoverMonths * 30.4); rs.loan *= 1 - TROUBLE.debtForgiven; rs.upkeep = 'normal';
  for (const id of new Set(g.services(r).map((s) => s.fare))) { const f = st.fares.find((x) => x.id === id); if (f) { f.base = Math.min(20, Math.round(f.base * TROUBLE.fareRise * 100) / 100); f.perKm = Math.min(1, Math.round(f.perKm * TROUBLE.fareRise * 1000) / 1000); f.src = 'invented'; } }
  g.bump(); if (st.player.hard) st.player.over = st.day; tell(g, r, st.player.hard ? 'alert.over' : 'alert.takeover', 'critical');
}
/** Why a new building project cannot start now, or null. */
export function capitalStop(g: Game, r: RegionId, price: number): string | null { const t = g.state.regions[r].trouble; return t === 4 ? 'takeover' : t >= 2 && price > TROUBLE.smallWork ? 'squeeze' : null; }

// ---- grants for one purpose ----
export function askFund(g: Game, r: RegionId, purpose: FundId): Result {
  const st = g.state, rs = st.regions[r]; if (rs.bid) return g.no('already'); if (st.day - rs.lastBid < gapOf(g)) return g.no('fundWait', { n: gapOf(g) - (st.day - rs.lastBid) }); if (rs.trouble === 4) return g.no('takeover');
  rs.bid = { purpose, day: st.day + FUNDS[purpose].days }; rs.lastBid = st.day; g.choice(); return { ok: true };
}
/** Chance that an application succeeds: relations with the ministry, and whether the region keeps its house in order. */
/** Days between two applications. */
export const gapOf = (g: Game) => FUND_RULES.gap - big(g, 'funds');
export function fundChance(g: Game, r: RegionId): number { const rs = g.state.regions[r]; return Math.min(0.95, Math.max(0.1, 0.25 + g.state.relations.federal / 125 - rs.trouble * 0.12 + ((rs.reports.filter((m) => m.onTime > 0).at(-1)?.onTime ?? 0.8) - 0.8) /* a month without a train says nothing about being on time */ * 0.5)); }
export function fundsDay(g: Game) {
  const st = g.state; for (const r of ['peninsula', 'sabah', 'sarawak'] as RegionId[]) {
    const rs = st.regions[r]; if (!rs.bid || rs.bid.day > st.day) continue; const { purpose } = rs.bid; rs.bid = null;
    if (rand(st.seed, 'fund', st.day, r + purpose) < fundChance(g, r)) { const n = FUNDS[purpose].amount[r]; rs.funds.push({ purpose, left: n, until: st.day + Math.round(FUND_RULES.years * 365) }); tell(g, r, 'alert.fundYes', 'warning', { purpose: '@fund.' + purpose, n: n / 1e6 }); }
    else { tell(g, r, 'alert.fundNo', 'warning', { purpose: '@fund.' + purpose }); rel(g, 'federal', -1); }
  }
}
export function fundFor(p: Pick<Project, 'kind' | 'upgrade'>, purposeOf: (u: string) => FundId): FundId { return p.kind === 'double' || p.kind === 'loop' ? 'track' : p.kind === 'crossing' ? 'access' : p.kind === 'halt' ? 'stations' : purposeOf(p.upgrade!); }
export const fundLeft = (g: Game, r: RegionId, purpose: FundId) => g.state.regions[r].funds.filter((f) => f.purpose === purpose).reduce((a, f) => a + f.left, 0);
/** Takes a payment from the matching grants first. Returns what they covered. */
export function drawFund(g: Game, r: RegionId, purpose: FundId, amount: number): number { let need = amount; for (const f of g.state.regions[r].funds) if (f.purpose === purpose && need > 0) { const x = Math.min(f.left, need); f.left -= x; need -= x; } return amount - need; }
