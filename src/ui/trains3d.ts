/** Three.js layer inside MapLibre: trains and station buildings, drawn as instanced boxes. */
import * as THREE from 'three';
import * as maplibregl from 'maplibre-gl';
import type { CustomLayerInterface, Map as MlMap } from 'maplibre-gl';
import { onRails, STOCK } from '../config/balance';
import type { TrainRun } from '../sim/operations';
import type { Train } from '../sim/timetable';
import type { Network, Station } from '../sim/types';
import { RoutePath } from './path';

const MAX_CARS = 3000, CAR_M = 20;
const LIVERY: Record<string, number> = { commuterEmu: 0x35c4b5, expressEmu: 0xd9a21b, dieselLoco: 0x7a3b2e, shuttleDmu: 0xe0521b, ruralRailcar: 0x3f7d3a, regionalEmu: 0x2f8fc4, electricLoco: 0x4a5a78, coach: 0x8a5a00, cabin: 0x7a2e6b, freightLoco: 0x5d5344 };
const BOXES = [0x8b5e3c, 0x4e6b78, 0xa09a86, 0x6f7f5a];

export class TrainLayer implements CustomLayerInterface {
  id = 'trains'; type = 'custom' as const; renderingMode = '3d' as const;
  minute = 480;
  selectedService: string | null = null;
  /** A colour the player has chosen for all passenger trains; 0 keeps one colour for each type. */
  paint = 0;
  private map!: MlMap; private renderer!: THREE.WebGLRenderer;
  private scene = new THREE.Scene(); private camera = new THREE.Camera();
  private body!: THREE.InstancedMesh; private trim!: THREE.InstancedMesh; private halls!: THREE.InstancedMesh; private roofs!: THREE.InstancedMesh;
  private trains: { t: Train; p: RoutePath; enter: number[]; leave: number[]; offset: number }[] = [];
  private paths = new Map<string, RoutePath>();
  private stations: Station[] = [];
  /** Front of each train on the line now, for clicks and counts. */
  live: { train: Train; lon: number; lat: number; late: number }[] = [];

  /**
   * Trains to draw. `dayAgo` marks trains that left on the day before and are still running after 4 am.
   * Times come from the timetable, or from the simulated day at Dispatcher speed.
   */
  setRuns(groups: { runs: Pick<TrainRun, 'train' | 'enter' | 'leave'>[]; dayAgo: boolean }[]) {
    this.trains = groups.flatMap(({ runs, dayAgo }) => runs.map((r) => {
      const t = r.train, k = `${t.service}${t.up ? 'u' : 'd'}${t.legs[0].step.edge.id}>${t.legs[t.legs.length - 1].step.edge.id}:${t.legs.length}`;
      if (!this.paths.has(k)) { if (this.paths.size > 400) this.paths.clear(); this.paths.set(k, new RoutePath(t)); }
      return { t, p: this.paths.get(k)!, enter: r.enter, leave: r.leave, offset: dayAgo ? 1440 : 0 };
    }));
    this.map?.triggerRepaint();
  }
  private heading = new Map<string, number>();
  setStations(net: Network) {
    this.stations = net.stations.filter((x) => x.playable && x.status === 'open');
    const at = new Map(this.stations.map((s) => [s.node, s.id]));
    for (const e of net.edges) if (e.playable && e.status === 'open') for (const [node, p, q] of [[e.a, e.coords[0], e.coords[1]], [e.b, e.coords.at(-1)!, e.coords.at(-2)!]] as const)
      if (at.has(node)) this.heading.set(at.get(node)!, Math.atan2(q[1] - p[1], q[0] - p[0]));
  }

  onAdd(map: MlMap, gl: WebGLRenderingContext | WebGL2RenderingContext) {
    this.map = map;
    this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl as WebGL2RenderingContext, antialias: true });
    this.renderer.autoClear = false;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f86, 2.4));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.position.set(-0.6, -0.8, 1.4); this.scene.add(sun);
    const mk = (w: number, l: number, h: number, z: number, n: number, color?: number) => {
      const g = new THREE.BoxGeometry(l, w, h); g.translate(0, 0, z + h / 2);
      const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: color ?? 0xffffff }), n);
      m.frustumCulled = false; m.count = 0; this.scene.add(m); return m;
    };
    this.body = mk(3.4, 18.6, 3.4, 0.9, MAX_CARS);
    this.trim = mk(3.6, 16.4, 0.9, 2.5, MAX_CARS, 0x1b2a2e);
    this.halls = mk(12, 46, 5, 0, 600, 0xf3efe4);
    // A pitched roof: a triangle pushed along the length of the building.
    const tri = new THREE.Shape([new THREE.Vector2(-8, 0), new THREE.Vector2(8, 0), new THREE.Vector2(0, 4.5)]);
    const rg = new THREE.ExtrudeGeometry(tri, { depth: 50, bevelEnabled: false }); rg.rotateX(Math.PI / 2); rg.rotateZ(Math.PI / 2); rg.translate(-25, 0, 5);
    this.roofs = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ color: 0x9c4a2c, side: THREE.DoubleSide }), 600);
    this.roofs.frustumCulled = false; this.roofs.count = 0; this.scene.add(this.roofs);
  }
  onRemove() { this.renderer.dispose(); }

  render(_gl: WebGLRenderingContext | WebGL2RenderingContext, args: any) {
    const map = this.map, c = map.getCenter(), zoom = map.getZoom();
    const mpp = (40075016 * Math.cos((c.lat * Math.PI) / 180)) / (512 * 2 ** zoom);
    const scale = Math.max(1.8, (mpp * 13) / CAR_M);                    // never shorter than about 13 pixels a car
    const wide = Math.max(scale * 1.25, (mpp * (zoom < 8 ? 4 : 7)) / 3.4);  // nor narrower than a few pixels
    const o = maplibregl.MercatorCoordinate.fromLngLat(c, 0), unit = o.meterInMercatorCoordinateUnits();
    // Work relative to the map centre: raw world coordinates lose precision on the graphics card.
    const m = new THREE.Matrix4().fromArray(args.defaultProjectionData?.mainMatrix ?? args.modelViewProjectionMatrix)
      .multiply(new THREE.Matrix4().makeTranslation(o.x, o.y, o.z ?? 0)).multiply(new THREE.Matrix4().makeScale(unit, -unit, unit));
    this.camera.projectionMatrix = m; this.camera.projectionMatrixInverse = m.clone().invert();

    const terrain = !!map.getTerrain(), b = map.getBounds(), padLon = (b.getEast() - b.getWest()) * 0.2, padLat = (b.getNorth() - b.getSouth()) * 0.2;
    const seen = (lon: number, lat: number) => lon > b.getWest() - padLon && lon < b.getEast() + padLon && lat > b.getSouth() - padLat && lat < b.getNorth() + padLat;
    const local = (lon: number, lat: number, v: THREE.Vector3) => {
      const q = maplibregl.MercatorCoordinate.fromLngLat([lon, lat], 0);
      return v.set((q.x - o.x) / unit, -(q.y - o.y) / unit, terrain ? (map.queryTerrainElevation([lon, lat]) ?? 0) : 0);
    };
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), mat = new THREE.Matrix4(), up = new THREE.Vector3(0, 0, 1), col = new THREE.Color();
    const p1: [number, number] = [0, 0], p2: [number, number] = [0, 0], a = new THREE.Vector3(), z = new THREE.Vector3();
    let n = 0, ntrim = 0; this.live = [];
    for (const { t, p, enter, leave, offset } of this.trains) {
      const km = p.progress(enter, leave, this.minute + offset); if (km < 0) continue;
      p.at(km, p1); this.live.push({ train: t, lon: p1[0], lat: p1[1], late: Math.max(0, enter[p.leg] - t.legs[p.leg].enter) });
      if (!seen(p1[0], p1[1])) continue;
      const st = STOCK[t.stock], cars = !onRails(t.stock) ? 1 : scale > 40 ? 2 : scale > 8 ? Math.min(4, st.cars) : st.cars, len = ((t.stock === 'cabin' ? CAR_M * 0.2 : t.stock === 'coach' ? CAR_M * 0.55 : CAR_M) * scale) / 1000;
      const dim = this.selectedService && this.selectedService !== t.service;
      for (let i = 0; i < cars && n < MAX_CARS; i++) {
        // Cars hang back from the front; near the start of the route the train is drawn from its first station.
        const k = Math.max(Math.min(km, p.km) - i * len, (cars - 1 - i) * len * 0.999);
        p.at(k, p1); p.at(Math.max(0, k - len * 0.5), p2);
        if (p1[0] === p2[0] && p1[1] === p2[1]) p.at(k + len * 0.5, p1);
        local(p1[0], p1[1], a); local(p2[0], p2[1], z);
        pos.copy(a).add(z).multiplyScalar(0.5);
        quat.setFromAxisAngle(up, Math.atan2(a.y - z.y, a.x - z.x));
        const freightCar = st.freight && i > 0, front = i === 0;
        scl.set(t.stock === 'cabin' ? scale * 0.2 : t.stock === 'coach' ? scale * 0.55 : scale, wide, wide * (freightCar ? 0.8 : front ? 1.12 : 1)); mat.compose(pos, quat, scl);
        this.body.setMatrixAt(n, mat);
        col.setHex(freightCar ? BOXES[(i + t.id.length) % BOXES.length] : this.paint || LIVERY[t.stock]); if (dim) col.lerp(new THREE.Color(0xb9c0bd), 0.75);
        this.body.setColorAt(n, col); n++;
        if (!freightCar) this.trim.setMatrixAt(ntrim++, mat);
      }
    }
    this.body.count = n; this.trim.count = ntrim;
    let h = 0;
    if (zoom > 10.5) for (const s of this.stations) {
      if (!seen(s.lon, s.lat) || h >= 600) continue;
      local(s.lon, s.lat, pos); quat.setFromAxisAngle(up, this.heading.get(s.id) ?? 0); const q = Math.max(1, mpp * 0.75) * (s.kind === 'halt' ? 0.6 : 1);
      pos.x -= Math.sin(this.heading.get(s.id) ?? 0) * 14 * q; pos.y += Math.cos(this.heading.get(s.id) ?? 0) * 14 * q;   // beside the track, not on it
      mat.compose(pos, quat, scl.set(q, q, q)); this.halls.setMatrixAt(h, mat); this.roofs.setMatrixAt(h++, mat);
    }
    this.halls.count = this.roofs.count = h;
    for (const x of [this.body, this.trim, this.halls, this.roofs]) x.instanceMatrix.needsUpdate = true;
    if (this.body.instanceColor) this.body.instanceColor.needsUpdate = true;
    // The ground mesh is coarser than the height lookup and would swallow low objects, so trains are drawn over it.
    this.renderer.resetState(); this.renderer.clearDepth(); this.renderer.render(this.scene, this.camera); this.renderer.resetState();
  }
}
