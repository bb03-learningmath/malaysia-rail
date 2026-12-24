/** Small made-up networks for unit tests. */
import type { Edge, NetNode, Network, ServiceSpec, Station } from '../src/sim/types';
export function line(opts: { n: number; km: number; tracks?: 1 | 2; loops?: number[]; electrified?: boolean }): Network {
  const nodes: NetNode[] = [], edges: Edge[] = [], stations: Station[] = [];
  for (let i = 0; i < opts.n; i++) {
    const lon = 103 + (i * opts.km) / 111, end = i === 0 || i === opts.n - 1;
    const loop = end || opts.tracks === 2 || !!opts.loops?.includes(i);
    nodes.push({ id: `n${i}`, lon, lat: 1.5, region: 'peninsula', station: `s${i}`, loop });
    stations.push({ id: `s${i}`, name: `Stop ${i}`, region: 'peninsula', node: `n${i}`, lon, lat: 1.5, kind: 'station', status: 'open', loop, state: null, district: null, pop1: 0, pop3: 0, pop8: 0, playable: true, src: {} });
    if (i) edges.push({ id: `e${i}`, a: `n${i - 1}`, b: `n${i}`, region: 'peninsula', line: 'Test', km: opts.km, tracks: opts.tracks ?? 1, electrified: !!opts.electrified, gaugeMm: 1000, status: 'open', use: 'passenger', maxKmh: 80, playable: true, system: 'metre', coords: [[lon - opts.km / 111, 1.5], [lon, 1.5]], src: {} });
  }
  return { meta: { osmDate: '', built: '' }, nodes, edges, stations };
}
export const svc = (o: Partial<ServiceSpec> = {}): ServiceSpec => ({ id: 'a', region: 'peninsula', category: 'own', stock: 'shuttleDmu', stops: ['s0', 's1', 's2'], tripsPerDay: 10, firstDep: 360, lastDep: 1320, days: 127, cars: null, fare: 'f', status: 'running', src: {}, ...o });
