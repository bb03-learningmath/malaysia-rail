/** Puts the player's changes on top of the read-only map data. */
import { COACH, LINES } from '../config/m4';
import { CABLE, MOUNTAIN } from '../config/m9';
import { haversineKm } from './graph';
import type { Edge, LineData, LineId, MapChange, NetNode, Network, RegionId, Station } from './types';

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
    else if (c.kind === 'addLine') lay(net, nodes, edges, stations, c);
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

/** Puts a new line on the map: its stops, and one section between each two. An old trackbed that is used again leaves the list of closed lines. */
function lay(net: Network, nodes: NetNode[], edges: Edge[], stations: Station[], c: Extract<MapChange, { kind: 'addLine' }>) {
  const l = net.lines![c.id], r = l.routes[c.route]!, road = c.how !== 'rail', cable = c.how === 'cable', stops = l.stops.slice(l.stops.length - r.parts.length), at = (id: string) => stations.find((s) => s.id === id)!.node, region: RegionId = l.region ?? 'peninsula', wide = c.gauge === 1435;
  // In Sarawak nothing is there to join, so the first stop comes with the line.
  if (l.join.kind === 'free' && !stations.some((s) => s.id === l.stops[0].id)) { const s = l.stops[0], [lon, lat] = r.parts[0][0]; nodes.push({ id: nodeOf(s.id), lon, lat, region, station: s.id, loop: true }); stations.push(stopOf(l, s.id, lon, lat, road)); }
  else if (l.join.kind === 'free' && !road) stations.find((s) => s.id === l.stops[0].id)!.kind = stopOf(l, l.stops[0].id, 0, 0).kind;
  let last = road ? at(l.start) : l.join.kind === 'node' ? l.join.at : l.join.kind === 'station' ? at(l.join.at) : at(l.stops[0].id);
  if (c.route === 'old') for (const id of l.replaces) { const i = edges.findIndex((e) => e.id === id); if (i >= 0) edges.splice(i, 1); }
  nodes.find((n) => n.id === last)!.loop = true;
  r.parts.forEach((coords, i) => {
    if (!road && laid(net, edges.map((e) => e.id), c.id, i, r.parts.length)) { last = at(stops[i].id); return; }
    const s = stops[i], [lon, lat] = coords[coords.length - 1], had = stations.find((x) => x.id === s.id), node = had?.node ?? nodeOf(s.id);
    // A place that already has a coach stop gets its station there.
    if (!had) { nodes.push({ id: node, lon, lat, region, station: s.id, loop: true }); stations.push(stopOf(l, s.id, lon, lat, road)); } else if (!road && had.id.startsWith('n-')) had.kind = stopOf(l, s.id, lon, lat).kind;
    // Single track gets passing places on the way, so that trains can meet.
    const n = road || c.tracks === 2 ? 1 : Math.max(1, Math.round(r.parts_km[i] / LINES.loopEvery));
    for (let k = 0; k < n; k++) {
      const cut = (x: number) => { const q = pointAt(coords, x / n); return x === 0 ? { p: coords[0], i: 0 } : x === n ? { p: coords[coords.length - 1], i: coords.length - 2 } : q; }, from = cut(k), to = cut(k + 1), end = k === n - 1 ? node : `${node}~${c.id}${k}`;
      if (k < n - 1) nodes.push({ id: end, lon: to.p[0], lat: to.p[1], region, loop: true });
      edges.push({ id: `${cable ? 'K' : road ? 'C' : 'L'}-${c.id}-${i}${n > 1 ? '.' + k : ''}`, a: last, b: end, region, line: '', km: r.parts_km[i] / n, tracks: road ? 2 : c.tracks, electrified: c.wired, gaugeMm: road ? null : wide ? 1435 : 1000, status: 'open', use: 'passenger', maxKmh: cable ? CABLE.kmh : l.climb ? MOUNTAIN.kmh : c.how === 'coach' ? COACH.kmh : c.how === 'lanes' ? COACH.lanes.kmh : Math.round(r.kmh * (wide ? LINES.wide.kmh : 1) * (r.grade > LINES.mix.gradeSoft ? LINES.mix.gradeSoft / r.grade : 1)), playable: true, system: cable ? 'cable' : road ? 'road' : wide ? 'standard' : 'metre', coords: [from.p, ...coords.slice(from.i + 1, to.i + 1), to.p], src: { km: 'estimated', tracks: 'invented', electrified: 'invented', status: 'invented', use: 'invented', maxKmh: 'estimated', line: 'invented' } });
      last = end;
    }
    last = node;
  });
}
/** Is there track of another line between the stops of part `i` already? */
export function laid(net: Network, edges: string[], id: LineId, i: number, parts: number): boolean {
  const pair = (l: LineId, k: number, n: number) => { const d = net.lines![l], s = d.stops.slice(d.stops.length - n), a = k ? s[k - 1].id : d.stops.length > n ? d.stops[d.stops.length - n - 1].id : d.join.kind === 'station' ? d.join.at : ''; return a && [a, s[k].id].sort().join(); }, want = pair(id, i, parts); if (!want) return false;
  return edges.some((e) => { const m = /^L-(\w+)-(\d+)(?:\.0)?$/.exec(e); if (!m || m[1] === id) return false; const l = m[1] as LineId, n = Object.entries(net.lines![l].routes).find(([k]) => k !== 'bus' && k !== 'cable')![1].parts.length; return pair(l, +m[2], n) === want; });
}
export const nodeOf = (stop: string) => 'n-' + stop;
export function stopOf(l: LineData, id: string, lon: number, lat: number, road = false): Station {
  const s = l.stops.find((x) => x.id === id)!; return { id, name: s.name, region: l.region ?? 'peninsula', node: nodeOf(id), lon, lat, kind: road || s.pop[1] < 9000 ? 'halt' : 'station', status: 'open', loop: true, state: s.state, district: s.district, pop1: s.pop[0], pop3: s.pop[1], pop8: s.pop[2], playable: true, around: s.around, src: { name: 'invented', kind: 'invented', status: 'invented', position: 'estimated', population: 'estimated', loop: 'invented' } };
}
