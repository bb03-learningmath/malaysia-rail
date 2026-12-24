/** Real streets around a station, for drawing bus routes. The files come from scripts/data/9_build_lines.py. */
import { CITY } from '../config/m4';
import type { OwnCell } from './buses';
import { haversineKm, MinHeap } from './graph';

/** n: x and y in metres from the station for every junction. l: from, to, class 2 to 5, length in metres, then the bends. */
export interface StreetData { n: number[]; l: number[][] }
const KX = 111_320 * Math.cos((4 * Math.PI) / 180), KY = 110_570;
export interface Traced { stops: [number, number][]; path: [number, number][]; km: number; narrow: number }
export class Streets {
  private out: { to: number; l: number; f: boolean }[][] = [];
  constructor(readonly at: { lon: number; lat: number }, readonly d: StreetData) { for (let i = 0; i < d.n.length / 2; i++) this.out.push([]); d.l.forEach(([a, b], i) => { this.out[a].push({ to: b, l: i, f: true }); this.out[b].push({ to: a, l: i, f: false }); }); }
  get empty() { return !this.d.n.length; }
  private geo(x: number, y: number): [number, number] { return [Math.round((this.at.lon + x / KX) * 1e5) / 1e5, Math.round((this.at.lat + y / KY) * 1e5) / 1e5]; }
  near(lon: number, lat: number): number { const x = (lon - this.at.lon) * KX, y = (lat - this.at.lat) * KY, n = this.d.n; let best = 0, bd = Infinity; for (let i = 0; i < n.length; i += 2) { const d = (n[i] - x) ** 2 + (n[i + 1] - y) ** 2; if (d < bd) { bd = d; best = i / 2; } } return best; }
  point(i: number) { return this.geo(this.d.n[2 * i], this.d.n[2 * i + 1]); }
  /** Quickest way between two junctions: buses prefer wider streets. */
  private way(a: number, b: number): { links: { l: number; f: boolean }[] } | null {
    const dist = new Map([[a, 0]]), prev = new Map<number, { from: number; l: number; f: boolean }>(), heap = new MinHeap<number>(), done = new Set<number>(); heap.push(0, a);
    while (heap.size) { const u = heap.pop()!; if (u === b) break; if (done.has(u)) continue; done.add(u); for (const e of this.out[u]) { const l = this.d.l[e.l], c = dist.get(u)! + l[3] * (l[2] <= 2 ? 1.25 : 1); if (c < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, c); prev.set(e.to, { from: u, l: e.l, f: e.f }); heap.push(c, e.to); } } }
    if (a !== b && !prev.has(b)) return null; const links: { l: number; f: boolean }[] = []; for (let u = b; u !== a;) { const p = prev.get(u)!; links.push(p); u = p.from; } return { links: links.reverse() };
  }
  /** A route from the station through the stops in order, and back to the station when it is a ring. */
  trace(stops: [number, number][], ring = false): Traced | null {
    if (this.empty || !stops.length) return null; const s0 = this.near(this.at.lon, this.at.lat), ids = stops.map((s) => this.near(s[0], s[1])), seq = [s0, ...ids, ...(ring ? [s0] : [])], path: [number, number][] = [[this.at.lon, this.at.lat], this.point(s0)]; let m = 0, thin = 0;
    for (let i = 1; i < seq.length; i++) {
      const w = this.way(seq[i - 1], seq[i]); if (!w) return null;
      for (const { l, f } of w.links) { const x = this.d.l[l], bends: [number, number][] = []; for (let k = 4; k + 1 < x.length; k += 2) bends.push(this.geo(x[k], x[k + 1])); if (!f) bends.reverse(); path.push(...bends, this.point(f ? x[1] : x[0])); m += x[3]; if (x[2] <= 2) thin += x[3]; }
    }
    return m ? { stops: ids.map((i) => this.point(i)), path, km: m / 1000, narrow: thin / m } : null;
  }
  /** Good places for stops: busy junctions, well apart. */
  places(own: OwnCell[], n = 14): { at: [number, number]; people: number; km: number }[] {
    const all = this.d.n.length / 2, step = Math.max(1, Math.ceil(all / 500)), list: { at: [number, number]; people: number; km: number }[] = [];
    for (let i = 0; i < all; i += step) { const at = this.point(i), km = haversineKm(at[0], at[1], this.at.lon, this.at.lat); if (km < 0.5) continue; let p = 0; for (const c of own) if (Math.abs(c[1] - at[1]) < 0.007 && Math.abs(c[0] - at[0]) < 0.007 && haversineKm(c[0], c[1], at[0], at[1]) < CITY.reachKm) p += c[2]; if (p > 60) list.push({ at, people: p, km }); }
    list.sort((a, b) => b.people - a.people); const out: typeof list = []; for (const x of list) { if (out.length >= n) break; if (!out.some((o) => haversineKm(o.at[0], o.at[1], x.at[0], x.at[1]) < 0.9)) out.push(x); } return out.sort((a, b) => a.km - b.km);
  }
}
