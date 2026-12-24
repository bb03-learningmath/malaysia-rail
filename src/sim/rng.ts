/** Mulberry32. The whole generator state is one integer, so it can live in the save file. */
export function nextRandom(state: number): [value: number, next: number] {
  const s = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}
export class Rng {
  constructor(public state: number) {}
  next(): number { const [v, s] = nextRandom(this.state); this.state = s; return v; }
  /** Uniform in [-1, 1]. */
  signed(): number { return this.next() * 2 - 1; }
}
