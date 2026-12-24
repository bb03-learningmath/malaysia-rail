/** What the station view draws, as plain boxes in metres. x runs along the platforms, z towards the main entrance, y is up. No Three.js here, so it can be tested. */
import { STOCK } from '../config/balance';
import { CROSSINGS_AT, FLOW, PLOTS } from '../config/m3';
import type { Game } from '../sim/game';
import { flowOf, placed, platformsOf, sizeOf } from '../sim/station';
import { live } from '../sim/projects';
import type { UpgradeId } from '../sim/types';

export interface Box { x: number; y: number; z: number; w: number; h: number; d: number; c: number; low?: boolean }
export interface Label { x: number; y: number; z: number; key: string; n?: number; mark?: boolean }
export interface Spot { slot: number; x: number; z: number; w: number; d: number }
export type Point = [number, number, number];
export interface Scene { boxes: Box[]; labels: Label[]; /** Ways out that people walk, as points. */ ways: Point[][]; people: number; length: number; near: number; plotZ: number; farZ: number; /** Angle of the track on the map, with the entrance side turned to the viewer. */ heading: number }
const C = { ground: 0xe3e6da, ballast: 0xb8b4a6, rail: 0x3a4448, platform: 0xc9cdc4, edge: 0xf0d264, hall: 0x6f8f9b, roof: 0x8fa9b1, stair: 0xd9a43b, bridge: 0x7893a0, build: 0xe0521b, road: 0xf7f7f2, lift: 0x2b8f83, shop: 0xa9604a, bus: 0x1f7a4d, moto: 0x46565b, bay: 0xaeb7ae, canopy: 0x9c4a2c, water: 0x6fa1b5, gate: 0x17262b, dark: 0x1b2a2e };
const LIVERY: Record<string, number> = { commuterEmu: 0x35c4b5, expressEmu: 0xd9a21b, dieselLoco: 0x7a3b2e, shuttleDmu: 0xe0521b, ruralRailcar: 0x3f7d3a, regionalEmu: 0x2f8fc4, electricLoco: 0x4a5a78, freightLoco: 0x5d5344 };

export function headingOf(g: Game, id: string): number {
  const s = g.graph.stations.get(id)!, e = g.graph.adj.get(s.node)?.find((x) => x.edge.playable)?.edge; if (!e) return 0;
  const c = e.a === s.node ? [e.coords[0], e.coords[Math.min(3, e.coords.length - 1)]] : [e.coords[e.coords.length - 1], e.coords[Math.max(0, e.coords.length - 4)]], dx = c[1][0] - c[0][0], dy = c[1][1] - c[0][1];
  let left = 0, right = 0; for (const [lon, lat, p, km] of g.own(id)) if (km < 1) { if (dx * (lat - s.lat) - dy * (lon - s.lon) > 0) left += p; else right += p; }
  // The entrance is on the busier side, and that side is drawn towards the viewer: the right of the direction of travel.
  return Math.atan2(dy, dx) + (left > right ? Math.PI : 0);
}
export function dims(g: Game, id: string) {
  const n = platformsOf(g, id), size = sizeOf(g, id), L = g.platformM(id);
  const plats = n === 6 ? [-20, 0, 20].map((z) => ({ z, d: 9 })) : n === 2 ? [{ z: -7, d: 5 }, { z: 7, d: 5 }] : [{ z: 5, d: 4 }], rails = n === 6 ? [-26.5, -13.5, -6.5, 6.5, 13.5, 26.5] : n === 2 ? [-2.2, 2.2] : [0];
  const near = n === 6 ? 30 : n === 2 ? 11 : 8.5, plotZ = near + { hub: 36, local: 26, halt: 15 }[size]; return { n, size, L, plats, rails, near, plotZ, farZ: -near - 12 };
}
export function spots(g: Game, id: string, u: UpgradeId): Spot[] {
  const k = dims(g, id); if (u === 'bridge') return CROSSINGS_AT.map((x, slot) => ({ slot, x: x * k.L, z: 0, w: 9, d: 2 * k.near })); const far = u === 'gate';
  return PLOTS.map((x, slot) => ({ slot, x: x * k.L, z: far ? k.farZ : k.plotZ, w: k.L * 0.19, d: far ? 9 : 15 }));
}
/** `ghost` is a work the player is thinking about: it is drawn as if it stood there. */
export function sceneOf(g: Game, id: string, ghost?: { u: UpgradeId; slot?: number } | null): Scene {
  const k = dims(g, id), { L, near, plotZ, farZ, size, plats } = k, st = g.state, fit = { ...(st.fit[id] ?? {}) }, at = { ...placed(g, id) }, boxes: Box[] = [], labels: Label[] = [], hallX = FLOW.hallAt * L, half = L / 2 + 26, fresh = new Set<string>(live(g).filter((p) => p.kind === 'upgrade' && p.at === id && p.stage === 'build').map((p) => p.upgrade!));
  if (ghost) { fresh.add(ghost.u); if (ghost.slot !== undefined) at[ghost.u] = ghost.slot; }
  const has = (u: UpgradeId) => fresh.has(u) || (u !== 'platform' && !!fit[u]), col = (u: UpgradeId, c: number) => (fresh.has(u) ? C.build : c), box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number, low = true) => boxes.push({ x, y, z, w, h, d, c, low });
  box(0, -0.6, (plotZ + farZ) / 2 + 6, L + 120, 0.6, plotZ - farZ + 60, C.ground); box(0, 0, plotZ + 16, L + 120, 0.15, 9, C.road);
  for (const z of k.rails) { box(0, 0, z, 2 * half + 60, 0.25, 3.4, C.ballast); for (const o of [-0.5, 0.5]) box(0, 0.25, z + o, 2 * half + 60, 0.16, 0.12, C.rail); }
  const high = has('raise') ? 1.25 : 0.85;
  plats.forEach((p, i) => { box(0, 0, p.z, L, high, p.d, has('raise') ? col('raise', C.platform) : C.platform); for (const s of p.d > 8 ? [-1, 1] : [Math.sign(k.rails.reduce((a, r) => (Math.abs(r - p.z) < Math.abs(a - p.z) ? r : a), 999) - p.z)]) box(0, high, p.z + s * (p.d / 2 - 0.35), L, 0.05, 0.3, C.edge); labels.push({ x: L / 2 - 6, y: 3, z: p.z, key: 'sp.trainsLbl', n: i + 1 });
    if (has('shelter') || size !== 'halt') box(-L * 0.05, high + 3.4, p.z, L * (has('shelter') ? 0.62 : 0.3), 0.25, p.d * 0.8, has('shelter') ? col('shelter', C.canopy) : C.canopy); if (has('comfort')) for (let j = -2; j <= 2; j++) box(j * L * 0.13, high, p.z, 3, 0.6, 0.8, col('comfort', C.lift)); });
  // Trains that call here, one at a platform on each side.
  const calls = g.services(g.graph.stations.get(id)!.region).filter((s) => s.status === 'running' && s.fare && s.stops.includes(id));
  calls.slice(0, k.rails.length > 2 ? 3 : 1).forEach((s, i) => { const q = STOCK[s.stock], cars = s.cars ?? q.cars, z = k.rails[i * 2] ?? k.rails[0]; for (let c = 0; c < cars; c++) box(-(cars * q.carM) / 2 + (c + 0.5) * q.carM, 0.6, z, q.carM - 0.8, 3.5, 2.8, LIVERY[s.stock]); });
  // Main building and ways across.
  const H = { hub: [L * 0.2, 9, 15], local: [20, 5.5, 8], halt: [7, 3, 3] }[size], hallZ = near + H[2] / 2 + (size === 'halt' ? 0 : 3); box(hallX, 0, hallZ, H[0], H[1], H[2], C.hall); box(hallX, H[1], hallZ, H[0] + 2, 0.6, H[2] + 2, C.roof); labels.push({ x: hallX, y: H[1] + 3, z: hallZ, key: 'sp.hall' });
  const gatesN = FLOW.gates[size] + (has('gates') ? FLOW.moreGates[size] : 0), gw = Math.min(1.6, (H[0] - 1) / gatesN); for (let i = 0; i < gatesN; i++) box(hallX - H[0] / 2 + 1 + i * gw, 0, near + H[2] + (size === 'halt' ? 1 : 4.5), gw * 0.55, 1.5, 1.6, i < FLOW.gates[size] ? C.gate : col('gates', C.lift));
  const deck = 7, over = k.n > 1, crossing = (x: number, c: number, lifts: boolean, name: UpgradeId | null) => {
    const a = plats[0].z, b = size === 'hub' ? hallZ - H[2] / 2 : plats[plats.length - 1].z; box(x, deck, (a + b) / 2, 4, 2.6, Math.abs(b - a) + 4, c);
    for (const p of plats) { for (let j = 0; j < 7; j++) box(x + 3 + j * 1.5, high, p.z, 1.5, deck - high - j * 0.85, size === 'hub' ? 3 : 2, name ? col(name, C.stair) : C.stair); if (lifts) box(x - 4.2, 0, p.z, 2.6, deck + 3.2, 2.6, col('lifts', C.lift)); }
  };
  if (over) { crossing(hallX, C.bridge, has('lifts'), null); labels.push({ x: hallX, y: deck + 4.5, z: plats[0].z, key: 'sp.bridge1' }); }
  if (has('bridge') && over) { const x = CROSSINGS_AT[at.bridge ?? 2] * L; crossing(x, col('bridge', C.bridge), false, 'bridge'); labels.push({ x, y: deck + 4.5, z: plats[0].z, key: 'up.bridge' }); box((x + hallX) / 2, 0, near + 1.5, Math.abs(x - hallX), 0.2, 2, col('bridge', C.platform)); }
  if (has('cross')) for (const s of [-1, 1]) for (const z of [0, 6.5 * s]) box(s * L * 0.2, 0.3, z + s * 3, 14, 0.2, 0.3, col('cross', C.rail));
  if (has('drainage')) for (const z of [farZ + 7, near + 0.4]) box(0, 0, z, L + 40, 0.12, 1.2, col('drainage', C.water));
  // Small works that can be seen.
  if (has('walks')) { box((hallX + PLOTS[0] * L) / 2, 3.1, near + H[2] + 5, Math.abs(PLOTS[0] * L - hallX) + 14, 0.2, 3, col('walks', C.canopy)); box(hallX, 3.1, (near + H[2] + plotZ + 16) / 2, 3, 0.2, plotZ + 14 - near - H[2], col('walks', C.canopy)); }
  if (has('ramps') && over) for (const p of plats) for (let j = 0; j < 12; j++) box(hallX - 8 - j * 3.4, 0, p.z, 3.4, deck - j * 0.55, 1.8, col('ramps', C.stair));
  if (has('footpath')) box(L / 2 + 8, 0, 0, 3, 0.45, 2 * near + 6, col('footpath', C.edge));
  if (has('passage')) box(hallX + H[0] / 2 + 4, 0, (farZ + plotZ) / 2, 5, 0.35, plotZ - farZ + 10, col('passage', C.platform));
  for (const [u, c, dx] of [['helpPoint', C.edge, 0.08], ['boards', C.lift, 0.2], ['sheet', C.shop, 0.02], ['cool', C.water, -0.1]] as const) if (has(u)) for (const p of plats) box(dx * L, high, p.z, 0.7, 2.2, 0.7, col(u, c));
  if (has('busStation')) { box(L * 0.3, 0, plotZ + 27, L * 0.3, 0.2, 12, C.bay); for (const i of [-1, 0, 1]) { box(L * 0.3 + i * L * 0.1, 3.4, plotZ + 27, L * 0.08, 0.25, 9, col('busStation', C.canopy)); box(L * 0.3 + i * L * 0.1, 0.4, plotZ + 30, 11, 3, 2.6, C.bus); } }
  // Land beside the station.
  const plot = (u: UpgradeId, draw: (x: number) => void, key: string) => { if (!has(u)) return; const x = PLOTS[at[u] ?? 0] * L; box(x, 0, plotZ, L * 0.18, 0.2, 14, C.bay); draw(x); if (ghost?.u !== u) labels.push({ x, y: 5, z: plotZ, key }); };
  plot('moto', (x) => { const n = Math.max(6, Math.floor((L * 0.17) / 1.5)); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) box(x - L * 0.085 + (i + 0.5) * ((L * 0.17) / n), 0.2, plotZ - 4.5 + r * 4.5, 0.6, 1, 1.9, col('moto', C.moto)); box(x, 3, plotZ, L * 0.17, 0.2, 5, col('moto', C.canopy)); }, 'up.moto');
  plot('shops', (x) => { for (const i of [-1, 0, 1]) box(x + i * L * 0.055, 0.2, plotZ, L * 0.05, 4, 9, col('shops', C.shop)); }, 'up.shops');
  plot('busBay', (x) => { box(x, 3.2, plotZ - 4, L * 0.16, 0.2, 3, col('busBay', C.canopy)); if (st.buses.some((b) => b.station === id && b.status === 'running')) box(x, 0.4, plotZ + 2, 11, 3, 2.6, C.bus); }, 'sp.bay');
  if (has('gate')) { const x = PLOTS[at.gate ?? 3] * L; box(x, 0, farZ + 3, 7, 3.4, 4, col('gate', C.hall)); box(x, 0, (farZ + near) / 2 - 3, 2.4, 0.4, Math.abs(farZ) + near - 8, col('gate', C.platform)); if (ghost?.u !== 'gate') labels.push({ x, y: 5, z: farZ + 3, key: 'sp.gate2' }); }
  else labels.push({ x: L * 0.3, y: 2, z: farZ, key: 'sp.farSide' });
  labels.push({ x: L * 0.42, y: 1, z: plotZ + 16, key: 'sp.road' });
  // Where people walk, and where they get stuck.
  const f = flowOf(g, id, fit, st.flow[id]?.on ?? g.forecast(g.graph.stations.get(id)!.region).demand.boardings[id] ?? 0), ways: Point[][] = [], out: Point = [hallX, 0, near + H[2] + 6], xb = CROSSINGS_AT[at.bridge ?? 2] * L;
  for (const p of plats) for (let i = 0; i < 6; i++) {
    const x = ((i + 0.5) / 6 - 0.5) * L * 0.92, cx = has('bridge') && Math.abs(x - xb) < Math.abs(x - hallX) ? xb : hallX, across = over && (size === 'hub' || p.z < 0), end: Point = [hallX + (i - 2.5) * 6, 0, plotZ + 10];
    ways.push(across ? [[x, high, p.z], [cx + 13, high, p.z], [cx + 3, deck, p.z], [cx, deck, p.z], [cx, deck, near], [cx, 0, near + 2], [hallX, 0, near + 2], out, end] : [[x, high, p.z], [hallX, high, p.z], [hallX, 0, near], out, end]);
  }
  if (f.clear > 0.02) { const busy = f.busyStairs === 1 ? xb : hallX, m: Point = f.weakest === 'stairs' ? [busy + 8, 9, plats[plats.length === 3 ? 1 : 0].z] : f.weakest === 'bridge' ? [hallX, 13, near / 2] : [hallX, 5, near + H[2] + 7]; labels.push({ x: m[0], y: m[1], z: m[2], key: 'sp.moment', mark: true }); }
  return { boxes, labels, ways, people: f.people, length: L, near, plotZ, farZ, heading: headingOf(g, id) };
}
/** Buildings of the neighbourhood, turned to match the station and kept clear of it. Each is [height, east, north, east, north, …] in metres. */
export function turnBuildings(near: number[][], s: Scene): { h: number; p: [number, number][] }[] {
  const c = Math.cos(s.heading), n = Math.sin(s.heading), out: { h: number; p: [number, number][] }[] = [];
  for (const b of near) { const p: [number, number][] = []; let x = 0, z = 0; for (let i = 1; i + 1 < b.length; i += 2) { const q: [number, number] = [b[i] * c + b[i + 1] * n, b[i] * n - b[i + 1] * c]; p.push(q); x += q[0]; z += q[1]; } x /= p.length; z /= p.length; if (p.length < 3 || p.some(([a, d]) => Math.abs(a) < s.length / 2 + 34 && d > s.farZ - 8 && d < s.plotZ + 24) || Math.abs(x) > 330 || Math.abs(z) > 330) continue; out.push({ h: b[0], p }); }
  return out;
}
