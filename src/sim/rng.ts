/**
 * Random numbers without a running state. Each draw is worked out from the game seed, a stream name, the day and a key.
 * The same day gives the same luck at every game speed, and adding a new system never shifts the draws of an old one.
 */
export function rand(seed: number, stream: string, day: number, key = ''): number {
  let h = 2166136261 ^ seed;
  const s = `${stream}|${day}|${key}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  let t = (h + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const pick = <T>(list: T[], seed: number, stream: string, day: number, key = ''): T => list[Math.floor(rand(seed, stream, day, key) * list.length)];
/** Uniform in [-1, 1). */
export const signed = (seed: number, stream: string, day: number, key = '') => rand(seed, stream, day, key) * 2 - 1;
