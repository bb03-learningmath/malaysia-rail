/** Puts the player's changes on top of the read-only map data. */
import { haversineKm } from './graph';
import type { Edge, MapChange, Network } from './types';

const lengthOf = (c: [number, number][]) => c.slice(1).reduce((x, p, i) => x + haversineKm(c[i][0], c[i][1], p[0], p[1]), 0);
/** Point at a share of the way along a line, and the index of the corner before it. */
export function pointAt(c: [number, number][], share: number): { p: [number, number]; i: number } {
  let want = lengthOf(c) * share;
  for (let i = 1; i < c.length; i++) {
    const d = haversineKm(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]);
    if (want <= d || i === c.length - 1) { const f = d ? Math.min(1, want / d) : 0; return { p: [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f], i: i - 1 }; }
    want -= d;
  }
  return { p: c[0], i: 0 };
}
/** Nearest place on a line to a point: share of the way along, and the distance to it. */
export function nearestOn(c: [number, number][], lon: number, lat: number): { share: number; km: number } {
  const all = lengthOf(c); let best = { share: 0, km: Infinity }, run = 0;
  for (let i = 1; i < c.length; i++) {
    const [x1, y1] = c[i - 1], [x2, y2] = c[i], dx = x2 - x1, dy = y2 - y1, q = dx * dx + dy * dy, f = q ? Math.min(1, Math.max(0, ((lon - x1) * dx + (lat - y1) * dy) / q)) : 0;
    const d = haversineKm(lon, lat, x1 + dx * f, y1 + dy * f), seg = haversineKm(x1, y1, x2, y2);
    if (d < best.km) best = { share: (run + seg * f) / all, km: d };
    run += seg;
  }
  return best;
}

/** A new halt cuts its section in two. The first part keeps the section's id, the second gets `<id>+<station>`. */
export function applyChanges(net: Network, changes: MapChange[]): Network {
  if (!changes.length) return net;
  const nodes = net.nodes.map((n) => ({ ...n })), edges = net.edges.map((e) => ({ ...e })), stations = net.stations.map((s) => ({ ...s }));
  const parts = new Map<string, { e: Edge; from: number }[]>();
  for (const c of changes) {
    if (c.kind === 'station') { const s = stations.find((x) => x.id === c.id); if (!s) continue; Object.assign(s, c.set); if (c.set.loop) nodes.find((n) => n.id === s.node)!.loop = true; }
    else if (c.kind === 'edge') { const e = edges.find((x) => x.id === c.id); if (e) Object.assign(e, c.set); }
    else {
      const root = edges.find((x) => x.id === c.onEdge)!, list = parts.get(c.onEdge) ?? parts.set(c.onEdge, [{ e: root, from: 0 }]).get(c.onEdge)!;
      const k = list.findLastIndex((x) => x.from < c.atKm), { e, from } = list[Math.max(0, k)], at = (c.atKm - from) / e.km, { p, i } = pointAt(e.coords, at), node = c.station.node;
      nodes.push({ id: node, lon: p[0], lat: p[1], region: e.region, station: c.station.id, loop: c.station.loop }); stations.push({ ...c.station, lon: p[0], lat: p[1] });
      const second: Edge = { ...e, id: `${c.onEdge}+${c.station.id}`, a: node, km: e.km * (1 - at), coords: [p, ...e.coords.slice(i + 1)] };
      e.b = node; e.coords = [...e.coords.slice(0, i + 1), p]; e.km *= at; edges.push(second); list.splice(k + 1, 0, { e: second, from: c.atKm });
    }
  }
  return { ...net, nodes, edges, stations };
}
