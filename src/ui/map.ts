import * as maplibregl from 'maplibre-gl';
import type { StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import bold from '@fontsource/barlow-semi-condensed/files/barlow-semi-condensed-latin-600-normal.woff2?url';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import type { Crossing, Network, RegionId } from '../sim/types';
import { C } from './theme';
import { TrainLayer } from './trains3d';

export const VIEWS: Record<RegionId, { center: [number, number]; zoom: number; pitch: number; bearing: number }> = {
  peninsula: { center: [102.35, 3.75], zoom: 6.35, pitch: 38, bearing: -8 },
  sabah: { center: [115.85, 5.55], zoom: 8.7, pitch: 50, bearing: -20 },
  sarawak: { center: [112.6, 2.75], zoom: 6.7, pitch: 38, bearing: 0 },
};
maplibregl.setWorkerUrl(workerUrl);
const base = new URL('.', document.baseURI).href;
const FONT = ['Barlow Semi Condensed'], BOLD = ['Barlow Map Bold'];

const EMPTY = { type: 'FeatureCollection' as const, features: [] as any[] };
function railData(net: Network) {
  const edges = { type: 'FeatureCollection' as const, features: net.edges.map((e, i) => ({ type: 'Feature' as const, id: i, properties: { id: e.id, status: e.status, use: e.use, tracks: e.tracks, wired: e.electrified, playable: e.playable, system: e.system, line: e.line }, geometry: { type: 'LineString' as const, coordinates: e.coords } })) };
  const st = { type: 'FeatureCollection' as const, features: net.stations.map((s, i) => ({ type: 'Feature' as const, id: i, properties: { id: s.id, name: s.name, status: s.status, playable: s.playable, kind: s.kind, big: Math.min(6, Math.log10(1 + s.pop8)) }, geometry: { type: 'Point' as const, coordinates: [s.lon, s.lat] } })) };
  return { edges, st };
}
function style(net: Network): StyleSpecification {
  const { edges, st } = railData(net);
  const gj = (f: string) => ({ type: 'geojson' as const, data: `${base}data/${f}.json` });
  const w = (a: number, b: number, c: number): any => ['interpolate', ['exponential', 1.5], ['zoom'], 5, a, 10, b, 15, c];
  const status = (s: string): any => ['all', ['get', 'playable'], ['==', ['get', 'status'], s]];
  const text = (color: string): any => ({ 'text-color': color, 'text-halo-color': 'rgba(246,247,242,.92)', 'text-halo-width': 1.4 });
  return {
    version: 8,
    sources: {
      land: gj('land'), admin: gj('admin'), roads: gj('roads'), water: gj('water'), urban: gj('urban'), places: gj('places'),
      dem: { type: 'raster-dem', tiles: [`${base}terrain/{z}/{x}/{y}.webp`], encoding: 'terrarium', tileSize: 256, minzoom: 4, maxzoom: 9, bounds: [99.55, 0.8, 119.4, 7.5], attribution: '<a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>' },
      dem3d: { type: 'raster-dem', tiles: [`${base}terrain/{z}/{x}/{y}.webp`], encoding: 'terrarium', tileSize: 256, minzoom: 4, maxzoom: 9, bounds: [99.55, 0.8, 119.4, 7.5] },
      rail: { type: 'geojson', data: edges, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' },
      stations: { type: 'geojson', data: st, attribution: 'Population: <a href="https://open.dosm.gov.my">DOSM</a>, Meta/CIESIN' },
      extra: { type: 'geojson', data: EMPTY }, town: { type: 'geojson', data: EMPTY, attribution: 'Buildings: Microsoft, Google Open Buildings, Overture Maps' }, xing: { type: 'geojson', data: EMPTY },
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-color': C.sea } },
      { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': C.land } },
      { id: 'hills', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': 0.38, 'hillshade-shadow-color': '#5b6f63', 'hillshade-highlight-color': '#fdfdf6', 'hillshade-accent-color': '#83977f' } },
      { id: 'urban', type: 'fill', source: 'urban', paint: { 'fill-color': C.urban, 'fill-opacity': 0.85 } },
      { id: 'lake', type: 'fill', source: 'water', filter: ['==', ['get', 'k'], 'lake'], paint: { 'fill-color': C.lake } },
      { id: 'river', type: 'line', source: 'water', filter: ['==', ['get', 'k'], 'river'], paint: { 'line-color': C.lake, 'line-width': w(0.6, 2, 6) } },
      { id: 'district', type: 'line', source: 'admin', minzoom: 7.5, filter: ['==', ['get', 'level'], 6], paint: { 'line-color': C.border, 'line-width': 0.5, 'line-opacity': 0.55, 'line-dasharray': [3, 3] } },
      { id: 'state', type: 'line', source: 'admin', filter: ['==', ['get', 'level'], 4], paint: { 'line-color': C.border, 'line-width': 1, 'line-opacity': 0.8, 'line-dasharray': [6, 2, 1, 2] } },
      { id: 'road-case', type: 'line', source: 'roads', minzoom: 7, paint: { 'line-color': C.roadCase, 'line-width': w(0.8, 2.6, 13) } },
      { id: 'road', type: 'line', source: 'roads', minzoom: 7, paint: { 'line-color': C.road, 'line-width': w(0.4, 1.5, 10) } },
      { id: 'metro', type: 'line', source: 'rail', minzoom: 8, filter: ['==', ['get', 'system'], 'metro'], paint: { 'line-color': ['match', ['get', 'status'], 'construction', C.construction, 'proposed', C.proposed, C.metro], 'line-width': w(0.8, 1.6, 4), 'line-opacity': 0.8 } },
      { id: 'standard-case', type: 'line', source: 'rail', filter: ['==', ['get', 'system'], 'standard'], paint: { 'line-color': C.standard, 'line-width': w(2.6, 4.6, 11) } },
      { id: 'standard', type: 'line', source: 'rail', filter: ['==', ['get', 'system'], 'standard'], paint: { 'line-color': '#f4f4ec', 'line-width': w(1, 2.2, 6), 'line-opacity': ['match', ['get', 'status'], 'open', 1, 0.45] } },
      { id: 'rail-abandoned', type: 'line', source: 'rail', filter: status('abandoned'), paint: { 'line-color': C.abandoned, 'line-width': w(1.4, 2.4, 6), 'line-dasharray': [0.5, 1.6] }, layout: { 'line-cap': 'round' } },
      { id: 'rail-disused', type: 'line', source: 'rail', filter: status('disused'), paint: { 'line-color': C.disused, 'line-width': w(1.6, 2.8, 7), 'line-dasharray': [3, 1.6] } },
      { id: 'rail-proposed', type: 'line', source: 'rail', filter: status('proposed'), paint: { 'line-color': C.proposed, 'line-width': w(1.2, 2.2, 6), 'line-dasharray': [1, 1] } },
      { id: 'rail-construction', type: 'line', source: 'rail', filter: status('construction'), paint: { 'line-color': C.construction, 'line-width': w(1.4, 2.6, 7), 'line-dasharray': [6, 1.5] } },
      { id: 'rail-sel', type: 'line', source: 'rail', paint: { 'line-color': C.select, 'line-width': w(6, 10, 22), 'line-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], 0.55, 0] }, layout: { 'line-cap': 'round' } },
      { id: 'rail-open', type: 'line', source: 'rail', filter: ['all', status('open'), ['!', ['in', ['get', 'system'], ['literal', ['road', 'cable']]]]], paint: { 'line-color': ['case', ['==', ['get', 'use'], 'freight'], C.freight, C.open], 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 5, ['case', ['==', ['get', 'use'], 'none'], 0.8, ['==', ['get', 'tracks'], 2], 2.4, 1.6], 10, ['case', ['==', ['get', 'use'], 'none'], 1.4, ['==', ['get', 'tracks'], 2], 5, 3], 15, ['case', ['==', ['get', 'use'], 'none'], 5, ['==', ['get', 'tracks'], 2], 14, 8]] as any }, layout: { 'line-join': 'round' } },
      { id: 'rail-ties', type: 'line', source: 'rail', minzoom: 8, filter: ['all', status('open'), ['!', ['in', ['get', 'system'], ['literal', ['road', 'cable']]]]], paint: { 'line-color': '#f4f4ec', 'line-width': w(0.6, 1.4, 4), 'line-dasharray': [4, 4] } },
      { id: 'coach', type: 'line', source: 'rail', filter: ['==', ['get', 'system'], 'road'], paint: { 'line-color': C.coach, 'line-width': w(1.2, 2.6, 7), 'line-dasharray': [3, 1] } },
      { id: 'cable', type: 'line', source: 'rail', filter: ['==', ['get', 'system'], 'cable'], paint: { 'line-color': C.cable, 'line-width': w(1.4, 2.4, 5), 'line-dasharray': [6, 1, 1, 1] } },
      { id: 'shut', type: 'line', source: 'extra', filter: ['==', ['get', 'k'], 'shut'], paint: { 'line-color': C.shut, 'line-width': w(5, 8, 18), 'line-dasharray': [0.6, 0.6] } },
      { id: 'bus', type: 'line', source: 'extra', minzoom: 8.5, filter: ['all', ['==', ['get', 'k'], 'bus'], ['==', ['get', 'mode'], 'bus']], paint: { 'line-color': C.bus, 'line-width': w(1, 2, 5), 'line-dasharray': [2, 1] } },
      { id: 'city', type: 'line', source: 'extra', minzoom: 8.5, filter: ['all', ['==', ['get', 'k'], 'bus'], ['!=', ['get', 'mode'], 'bus']], paint: { 'line-color': C.bus, 'line-width': w(2, 4, 9) } },
      { id: 'plan', type: 'line', source: 'extra', filter: ['==', ['get', 'k'], 'plan'], paint: { 'line-color': C.proposed, 'line-width': ['case', ['get', 'on'], 4, 2], 'line-opacity': ['case', ['get', 'on'], 0.95, 0.55], 'line-dasharray': [2, 1.4] } },
      { id: 'bus-stop', type: 'circle', source: 'extra', minzoom: 10.5, filter: ['==', ['get', 'k'], 'stop'], paint: { 'circle-radius': 3.6, 'circle-color': '#fff', 'circle-stroke-color': C.bus, 'circle-stroke-width': 2 } },
      { id: 'ring', type: 'circle', source: 'extra', filter: ['==', ['get', 'k'], 'ring'], paint: { 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 9, 1, 12, 5, 15, 40], 'circle-color': ['match', ['get', 'r'], 0, '#0b5d52', 1, '#4e9e86', 2, '#a9cbb4', '#c9c6bb'], 'circle-opacity': ['interpolate', ['linear'], ['get', 'p'], 0, 0.35, 400, 0.8], 'circle-stroke-width': ['match', ['get', 'r'], 0, 1.2, 0], 'circle-stroke-color': '#063a33' } },
      { id: 'site', type: 'circle', source: 'extra', minzoom: 8, filter: ['==', ['get', 'k'], 'site'], paint: { 'circle-radius': 6, 'circle-color': '#fff', 'circle-stroke-color': C.proposed, 'circle-stroke-width': 2.4 } },
      { id: 'town', type: 'fill-extrusion', source: 'town', minzoom: 13, paint: { 'fill-extrusion-color': '#cbc6b9', 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': 0.85 } },
      { id: 'xing', type: 'symbol', source: 'xing', minzoom: 10, layout: { 'text-field': '×', 'text-font': BOLD, 'text-size': ['interpolate', ['linear'], ['zoom'], 10, 14, 14, 26], 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: text(C.shut) },
      { id: 'rail-hit', type: 'line', source: 'rail', paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 16 } },
      { id: 'station', type: 'circle', source: 'stations', filter: ['get', 'playable'], minzoom: 6.4, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 1.8, 9, 4, 12, 5.5], 'circle-color': ['case', ['boolean', ['feature-state', 'sel'], false], C.select, ['==', ['get', 'status'], 'open'], '#ffffff', '#d8cfc4'], 'circle-stroke-color': ['match', ['get', 'status'], 'open', C.ink, 'construction', C.construction, 'proposed', C.proposed, C.disused], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 12, 2.4], 'circle-pitch-alignment': 'map' } },
      { id: 'station-metro', type: 'circle', source: 'stations', minzoom: 11, filter: ['!', ['get', 'playable']], paint: { 'circle-radius': 2.6, 'circle-color': '#fff', 'circle-stroke-color': C.metro, 'circle-stroke-width': 1.2 } },
      { id: 'place', type: 'symbol', source: 'places', filter: ['in', ['get', 'k'], ['literal', ['city', 'town']]], layout: { 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': ['interpolate', ['linear'], ['zoom'], 6, ['match', ['get', 'k'], 'city', 14, 10.5], 12, ['match', ['get', 'k'], 'city', 21, 15]] as any, 'symbol-sort-key': ['get', 'r'], 'text-padding': 8, 'text-letter-spacing': 0.03 }, paint: text('#4b5a58') },
      { id: 'place-small', type: 'symbol', source: 'places', minzoom: 10.5, filter: ['in', ['get', 'k'], ['literal', ['suburb', 'village']]], layout: { 'text-field': ['get', 'n'], 'text-font': FONT, 'text-size': 11.5, 'symbol-sort-key': ['get', 'r'], 'text-padding': 10 }, paint: text('#7a8582') },
      { id: 'extra-name', type: 'symbol', source: 'extra', minzoom: 9, filter: ['has', 'n'], layout: { 'text-field': ['get', 'n'], 'text-font': BOLD, 'text-size': 13, 'text-anchor': 'left', 'text-offset': [0.8, 0] }, paint: text('#4d3580') },
      { id: 'station-name', type: 'symbol', source: 'stations', minzoom: 8.2, filter: ['get', 'playable'], layout: { 'text-field': ['get', 'name'], 'text-font': BOLD, 'text-size': ['interpolate', ['linear'], ['zoom'], 8, 11, 14, 16], 'text-anchor': 'left', 'text-offset': [0.8, 0], 'symbol-sort-key': ['-', 0, ['get', 'big']] }, paint: text(C.ink) },
    ],
    terrain: { source: 'dem3d', exaggeration: 1.6 },
    sky: { 'sky-color': '#a9c2cc', 'horizon-color': '#e4ebe8', 'fog-color': '#dfe7e4', 'fog-ground-blend': 0.7 } as any,
  };
}

/** The map draws labels by font family name only, so the semi-bold weight gets a family of its own. */
export async function loadMapFonts() {
  const f = new FontFace('Barlow Map Bold', `url(${bold})`); document.fonts.add(await f.load());
}

export class GameMap {
  readonly map: maplibregl.Map;
  readonly trains = new TrainLayer();
  onPick: (kind: 'edge' | 'station' | 'service', id: string) => void = () => {};
  /** Returns true when a click means a place on the ground, as when a bus route is being drawn. */
  onPlace: (lon: number, lat: number) => boolean = () => false;
  private edgeIdx = new Map<string, number>(); private stIdx = new Map<string, number>();
  private selEdges: number[] = []; private selSt: number | null = null;
  readonly ready: Promise<void>;
  constructor(el: HTMLElement, private net: Network, public low = false, crossings: Crossing[] = []) {
    this.index(net);
    this.map = new maplibregl.Map({ container: el, style: style(net), ...viewOf('peninsula'), ...(wide() ? { padding: PAD } : {}), maxPitch: 70, minZoom: 5, maxZoom: 16, maxBounds: [[96.5, -2], [122.5, 10.5]], attributionControl: { compact: false } });
    this.map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    this.map.addControl(new maplibregl.ScaleControl(), 'bottom-left');
    this.ready = new Promise((res) => this.map.once('load', () => {
      this.trains.setStations(net); this.map.addLayer(this.trains, 'place'); this.setLow(this.low);
      (this.map.getSource('xing') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: crossings.map((x) => ({ type: 'Feature' as const, properties: { edge: x.edge }, geometry: { type: 'Point' as const, coordinates: x.at } })) });
      this.map.on('moveend', () => this.town()); res();
    }));
    const hit = (p: maplibregl.Point): ['edge' | 'station' | 'service', string] | null => {
      let best: [number, string] | null = null;
      for (const t of this.trains.live) { const q = this.map.project([t.lon, t.lat]); const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 11 && (!best || d < best[0])) best = [d, t.train.service]; }
      const box: [maplibregl.PointLike, maplibregl.PointLike] = [[p.x - 7, p.y - 7], [p.x + 7, p.y + 7]];
      const s = this.map.queryRenderedFeatures(box, { layers: ['station', 'station-metro', 'station-name'] })[0];
      if (s) return ['station', s.properties.id];
      if (best) return ['service', best[1]];
      const e = this.map.queryRenderedFeatures(box, { layers: ['rail-hit'] }).sort((a, b) => +b.properties.playable - +a.properties.playable)[0];
      return e ? ['edge', e.properties.id] : null;
    };
    this.map.on('click', (e) => { if (this.onPlace(e.lngLat.lng, e.lngLat.lat)) return; const h = hit(e.point); if (h) this.onPick(...h); });
    this.map.on('mousemove', (e) => { this.map.getCanvas().style.cursor = hit(e.point) ? 'pointer' : ''; });
  }
  private index(net: Network) { this.net = net; this.edgeIdx.clear(); this.stIdx.clear(); net.edges.forEach((e, i) => this.edgeIdx.set(e.id, i)); net.stations.forEach((s, i) => this.stIdx.set(s.id, i)); }
  /** Draws the railway again after a halt or a passing loop has opened, or a game was loaded. */
  update(net: Network) {
    if (net === this.net) return; this.highlight([], null); this.index(net); const { edges, st } = railData(net);
    (this.map.getSource('rail') as maplibregl.GeoJSONSource).setData(edges); (this.map.getSource('stations') as maplibregl.GeoJSONSource).setData(st); this.trains.setStations(net);
  }
  /** Bus routes, shut sections and halts being planned. */
  extras(o: { buses: { mode: string; path: [number, number][]; stops: [number, number][] }[]; plan: { path: [number, number][]; on: boolean; stops: { n: string; at: [number, number] }[] }[]; shut: string[]; sites: { n: string; at: [number, number] }[]; rings: { at: [number, number]; people: number; ring: number }[] }) {
    const f = (k: string, geometry: any, p = {}) => ({ type: 'Feature' as const, properties: { k, ...p }, geometry });
    (this.map.getSource('extra') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: [
      ...o.shut.map((id) => f('shut', { type: 'LineString', coordinates: this.net.edges[this.edgeIdx.get(id)!].coords })),
      ...o.buses.flatMap((c) => [f('bus', { type: 'LineString', coordinates: c.path }, { mode: c.mode }), ...c.stops.map((p) => f('stop', { type: 'Point', coordinates: p }))]),
      ...o.plan.flatMap((c) => [...(c.path.length > 1 ? [f('plan', { type: 'LineString', coordinates: c.path }, { on: c.on })] : []), ...c.stops.map((s) => f('site', { type: 'Point', coordinates: s.at }, { n: s.n }))]),
      ...o.rings.map((r) => f('ring', { type: 'Point', coordinates: r.at }, { r: r.ring, p: r.people })),
      ...o.sites.map((s) => f('site', { type: 'Point', coordinates: s.at }, { n: s.n }))] });
  }
  /** Flat map without hills or buildings, for slower machines. */
  setLow(on: boolean) { this.low = on; this.map.setTerrain(on ? null : { source: 'dem3d', exaggeration: 1.6 }); for (const l of ['hills', 'town']) this.map.setLayoutProperty(l, 'visibility', on ? 'none' : 'visible'); }
  private shownTown = '';
  /** Buildings appear around the stations in view once the map is close enough. */
  private async town() {
    if (this.low || this.map.getZoom() < 12.8) return; const b = this.map.getBounds(), c = this.map.getCenter(), near = this.net.stations.filter((s) => s.playable && b.contains([s.lon, s.lat])).sort((x, y) => Math.hypot(x.lon - c.lng, x.lat - c.lat) - Math.hypot(y.lon - c.lng, y.lat - c.lat)).slice(0, 5), key = near.map((s) => s.id).join(); if (key === this.shownTown || !near.length) return; this.shownTown = key;
    const all = await Promise.all(near.map(async (s) => { const r = await fetch(`${base}data/near/${s.id}.json`).catch(() => null), l: number[][] = r?.ok ? await r.json() : [], kx = 111_320 * Math.cos((4 * Math.PI) / 180), ky = 110_570; return l.map((q) => { const ring: [number, number][] = []; for (let i = 1; i + 1 < q.length; i += 2) ring.push([s.lon + q[i] / kx, s.lat + q[i + 1] / ky]); ring.push(ring[0]); return { type: 'Feature' as const, properties: { h: q[0] }, geometry: { type: 'Polygon' as const, coordinates: [ring] } }; }); }));
    if (this.shownTown === key) (this.map.getSource('town') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: all.flat() });
  }
  /** Flies down to a station. False when motion is not wanted, so the caller opens the station at once. */
  dive(lon: number, lat: number, done: () => void): boolean { if (reduced() || this.low) return false; this.map.flyTo({ center: [lon, lat], zoom: 15.4, pitch: 62, padding: NONE, duration: 2200 }); this.map.once('moveend', done); return true; }
  goto(r: RegionId) { this.map.flyTo({ ...viewOf(r), padding: wide() ? PAD : NONE, duration: reduced() ? 0 : 1600 }); }
  focus(lon: number, lat: number, zoom = 11.5) { this.map.flyTo({ center: [lon, lat], zoom: Math.max(zoom, this.map.getZoom()), pitch: 52, padding: wide() ? PAD : NONE, duration: reduced() ? 0 : 1100 }); }
  fitTo(path: [number, number][]) { const b = new maplibregl.LngLatBounds(); for (const c of path) b.extend(c); if (!b.isEmpty()) this.map.fitBounds(b, { padding: wide() ? { top: 60, bottom: 60, left: 40, right: 60 } : 30, pitch: 42, duration: reduced() ? 0 : 1100 }); }
  fit(ids: string[]) {
    const b = new maplibregl.LngLatBounds();
    for (const id of ids) for (const c of this.net.edges[this.edgeIdx.get(id)!].coords) b.extend(c);
    if (!b.isEmpty()) this.map.fitBounds(b, { padding: wide() ? { top: 60, bottom: 60, left: 40, right: 400 } : 30, pitch: 42, maxZoom: 13, duration: reduced() ? 0 : 1100 });
  }
  highlight(edges: string[], station: string | null) {
    for (const i of this.selEdges) this.map.setFeatureState({ source: 'rail', id: i }, { sel: false });
    if (this.selSt !== null) this.map.setFeatureState({ source: 'stations', id: this.selSt }, { sel: false });
    this.selEdges = edges.map((e) => this.edgeIdx.get(e)!); this.selSt = station ? this.stIdx.get(station)! : null;
    for (const i of this.selEdges) this.map.setFeatureState({ source: 'rail', id: i }, { sel: true });
    if (this.selSt !== null) this.map.setFeatureState({ source: 'stations', id: this.selSt }, { sel: true });
  }
}
/** Keeps the middle of the view clear of the side panel. */
/** A phone shows a small map: it starts further out, so that the whole region is in view. */
const viewOf = (r: RegionId) => (wide() ? VIEWS[r] : { ...VIEWS[r], zoom: VIEWS[r].zoom - 1 });
const PAD = { top: 0, bottom: 40, left: 390, right: 0 }, NONE = { top: 0, bottom: 0, left: 0, right: 0 }, wide = () => innerWidth > 820;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
