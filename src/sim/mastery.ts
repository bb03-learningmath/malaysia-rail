/** Levels beyond 100: points spent on small lasting gains, and a larger unlock every ten levels. */
import { BIG, BIG_SKILLS, MASTERY, MASTERY_FROM, PAINT, RANKS } from '../config/m5';
import { XP } from '../config/works';
import { SKILLS } from '../data/skills';
import type { Game, Result } from './game';
import { levelOf } from './progress';

const taken = new Set(SKILLS.map((s) => s.level));
/** Every level from 51 that brings nothing else brings a point. */
export const masteryPoints = (level: number) => { let n = 0; for (let l = MASTERY_FROM; l <= Math.min(level, XP.levels); l++) if (l % 10 && !taken.has(l)) n++; return n; };
export const spent = (g: Game) => Object.values(g.state.player.mastery).reduce((a, b) => a + b, 0);
export const masteryLeft = (g: Game) => masteryPoints(levelOf(g.state.player.xp).level) - spent(g);
/** The effect of a gain today, from 0 to its maximum. */
export const gain = (g: Game, id: keyof typeof MASTERY) => ((g.state.player.mastery[id] ?? 0) / RANKS) * MASTERY[id].max;
export const less = (g: Game, id: keyof typeof MASTERY) => 1 - gain(g, id);
export function master(g: Game, id: string): Result {
  const p = g.state.player, k = MASTERY[id]; if (!k) return g.no('gone'); if ((p.mastery[id] ?? 0) >= RANKS) return g.no('already'); if (masteryLeft(g) < 1) return g.no('noPoint');
  p.mastery[id] = (p.mastery[id] ?? 0) + 1; g.bump(); return { ok: true };
}
/** How often a large unlock has been reached, times what each one gives. Sandbox starts with one of each. */
export const big = (g: Game, id: keyof typeof BIG) => (g.state.player.sandbox ? 1 : bigCount(levelOf(g.state.player.xp).level, id)) * BIG[id].per;
export const bigCount = (level: number, id: string) => BIG_SKILLS.filter((s) => s.level <= level && s.id.slice(0, -1) === id).length;
export const prestige = (g: Game) => Math.max(0, levelOf(g.state.player.xp).level - XP.levels);
export const paints = (g: Game) => Math.min(PAINT.length, 1 + (g.state.player.sandbox ? PAINT.length : prestige(g)));
export function setPaint(g: Game, i: number): Result { if (i >= paints(g)) return g.no('notYet'); g.state.player.paint = i; return { ok: true }; }
