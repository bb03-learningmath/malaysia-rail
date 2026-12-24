import type { Edge, NetNode, Network, Station } from './types';

export interface RouteStep { edge: Edge; forward: boolean }
export interface Route { steps: RouteStep[]; km: number }

export function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** What a vehicle can run on: any track, only track with wire, or the road. */
/** Rails (with wire or not), roads for coaches, or cableways. */
export type Way = boolean | 'road' | 'cable';
export class RailGraph {
  readonly nodes = new Map<string, NetNode>();
  readonly edges = new Map<string, Edge>();
  readonly stations = new Map<string, Station>();
  readonly stationAtNode = new Map<string, string>();
  readonly adj = new Map<string, RouteStep[]>();
  private cache = new Map<string, Route | null>();

  constructor(readonly net: Network) {
    for (const n of net.nodes) { this.nodes.set(n.id, n); this.adj.set(n.id, []); }
    for (const e of net.edges) {
      this.edges.set(e.id, e);
      this.adj.get(e.a)!.push({ edge: e, forward: true });
      this.adj.get(e.b)!.push({ edge: e, forward: false });
    }
    for (const s of net.stations) { this.stations.set(s.id, s); this.stationAtNode.set(s.node, s.id); }
  }

  /** Shortest route over open, playable track. Null when the two places are not joined. */
  route(fromNode: string, toNode: string, way: Way = false): Route | null {
    const key = `${fromNode}|${toNode}|${way}`;
    const hit = this.cache.get(key);
    if (hit !== undefined) return hit;
    const res = this.search(fromNode, toNode, way);
    this.cache.set(key, res);
    return res;
  }

  private search(from: string, to: string, way: Way): Route | null {
    const dist = new Map<string, number>([[from, 0]]);
    const prev = new Map<string, { node: string; step: RouteStep }>();
    const heap = new MinHeap<string>();
    heap.push(0, from);
    const done = new Set<string>();
    while (heap.size) {
      const u = heap.pop()!;
      if (done.has(u)) continue;
      done.add(u);
      if (u === to) break;
      for (const step of this.adj.get(u) ?? []) {
        const e = step.edge;
        if (e.status !== 'open' || !e.playable || (way === 'road') !== (e.system === 'road') || (way === 'cable') !== (e.system === 'cable') || (way === true && !e.electrified)) continue;
        const v = step.forward ? e.b : e.a;
        const d = dist.get(u)! + e.km;
        if (d < (dist.get(v) ?? Infinity)) { dist.set(v, d); prev.set(v, { node: u, step }); heap.push(d, v); }
      }
    }
    if (from !== to && !prev.has(to)) return null;
    const steps: RouteStep[] = [];
    for (let n = to; n !== from;) { const p = prev.get(n)!; steps.push(p.step); n = p.node; }
    steps.reverse();
    return { steps, km: dist.get(to)! };
  }

  /** Route through every stop in order. */
  routeVia(stationIds: string[], way: Way = false): Route | null {
    const steps: RouteStep[] = [];
    let km = 0;
    for (let i = 1; i < stationIds.length; i++) {
      const r = this.route(this.stations.get(stationIds[i - 1])!.node, this.stations.get(stationIds[i])!.node, way);
      if (!r) return null;
      steps.push(...r.steps); km += r.km;
    }
    return { steps, km };
  }
}

export class MinHeap<T> {
  private k: number[] = []; private v: T[] = [];
  get size() { return this.k.length; }
  push(key: number, val: T) {
    const { k, v } = this; let i = k.length; k.push(key); v.push(val);
    while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; }
    k[i] = key; v[i] = val;
  }
  pop(): T | undefined {
    const { k, v } = this; if (!k.length) return undefined;
    const top = v[0]; const key = k.pop()!; const val = v.pop()!; const n = k.length;
    if (n) {
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && k[c + 1] < k[c]) c++; if (k[c] >= key) break; k[i] = k[c]; v[i] = v[c]; i = c; }
      k[i] = key; v[i] = val;
    }
    return top;
  }
}
