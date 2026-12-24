/** Draws a station with Three.js: turned and tilted, or straight from above for building. */
import * as THREE from 'three';
import type { Point, Scene } from './stationScene';
import { turnBuildings } from './stationScene';

const SECTORS = 24;
export class StationView {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(32, 1, 5, 4000); private top = new THREE.OrthographicCamera();
  private fixed = new THREE.Group(); private town = new THREE.Group(); private dots: THREE.InstancedMesh[] = []; private walkers: { way: Point[]; len: number[]; all: number; at: number; side: number }[] = [];
  private data!: Scene; private raf = 0; private last = 0; private seen = new ResizeObserver(() => this.size());
  turn = -0.55; far = 1; plan = false; perDot = 10;
  constructor(private box: HTMLElement, private labels: HTMLElement, private o: { low: boolean; still: boolean; text: (key: string, n?: number) => string }) {
    this.r = new THREE.WebGLRenderer({ antialias: !o.low, preserveDrawingBuffer: true }); this.r.setPixelRatio(o.low ? 1 : Math.min(2, devicePixelRatio)); box.prepend(this.r.domElement); this.r.domElement.setAttribute('aria-hidden', 'true');
    this.scene.background = new THREE.Color(0xdfe5de); this.scene.fog = new THREE.Fog(0xdfe5de, 700, 1500); this.scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9f92, 1.7)); const sun = new THREE.DirectionalLight(0xfff2dc, 1.7); sun.position.set(-160, 260, 180); this.scene.add(sun);
    if (!o.low) { this.r.shadowMap.enabled = true; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 220, bottom: -220, near: 10, far: 800 }); sun.shadow.bias = -0.0008; }
    this.scene.add(this.fixed, this.town); this.seen.observe(box); this.drag();
    const loop = (t: number) => { this.raf = requestAnimationFrame(loop); if (o.low || o.still || document.hidden) return; const dt = Math.min(0.1, (t - this.last) / 1000); this.last = t; this.walk(dt); this.draw(); }; this.raf = requestAnimationFrame(loop);
  }
  close() { cancelAnimationFrame(this.raf); this.seen.disconnect(); this.wipe(this.fixed); this.wipe(this.town); this.noCrowd(); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
  private wipe(g: THREE.Group) { for (const c of [...g.children] as THREE.Mesh[]) { c.geometry?.dispose(); (c.material as THREE.Material)?.dispose(); (c as unknown as THREE.InstancedMesh).dispose?.(); g.remove(c); } }
  show(s: Scene) {
    this.data = s; this.wipe(this.fixed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), s.boxes.length), x = new THREE.Matrix4(), c = new THREE.Color();
    s.boxes.forEach((b, i) => { m.setMatrixAt(i, x.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y, b.z)); m.setColorAt(i, c.setHex(b.c)); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.fixed.add(m);
    const land = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xd6dbcd })); land.position.y = -0.7; land.receiveShadow = true; this.fixed.add(land);
    this.crowd(); this.draw();
  }
  /** Houses and shops around the station, joined into one mesh. */
  setTown(near: number[][]) {
    this.wipe(this.town); if (this.o.low) return;
    // One mesh for each direction, so that the ones between the viewer and the station can be made see-through.
    const parts = Array.from({ length: SECTORS }, () => [] as number[]);
    for (const { h, p } of turnBuildings(near, this.data)) {
      const c = p.map(([x, z]) => new THREE.Vector2(x, z)), mx = p.reduce((a, q) => a + q[0], 0) / p.length, mz = p.reduce((a, q) => a + q[1], 0) / p.length, v = parts[(Math.floor((Math.atan2(mx, mz) / (2 * Math.PI)) * SECTORS) + SECTORS) % SECTORS];
      for (const t of THREE.ShapeUtils.triangulateShape(c, [])) for (const i of t) v.push(p[i][0], h, p[i][1]);
      for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; v.push(a[0], 0, a[1], a[0], h, a[1], b[0], h, b[1], a[0], 0, a[1], b[0], h, b[1], b[0], 0, b[1]); }
    }
    parts.forEach((v, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xcfcabd, side: THREE.DoubleSide, flatShading: true })); m.castShadow = m.receiveShadow = true; m.userData.angle = ((i + 0.5) / SECTORS) * 2 * Math.PI; if (v.length) this.town.add(m); else { g.dispose(); m.material.dispose(); } }); this.draw();
  }
  private seeThrough() { for (const m of this.town.children as THREE.Mesh[]) { const d = Math.abs(Math.atan2(Math.sin(m.userData.angle - this.turn), Math.cos(m.userData.angle - this.turn))), clear = !this.plan && d < 0.95, k = m.material as THREE.MeshLambertMaterial; if (k.transparent !== clear) { k.transparent = clear; k.opacity = clear ? 0.16 : 1; k.depthWrite = !clear; k.needsUpdate = true; m.castShadow = !clear; } } }
  private noCrowd() { for (const d of this.dots) { this.scene.remove(d); d.geometry.dispose(); (d.material as THREE.Material).dispose(); d.dispose(); } this.dots = []; }
  /** The people in the station: legs, clothes, head and something on it. All parts of one person share a place, and each has its own colours. */
  crowd() {
    this.noCrowd(); const n = Math.min(900, Math.round(this.data.people / this.perDot)); this.walkers = [];
    if (!n || this.o.low) return; const k = this.perDot === 1 ? 0.62 : 1.05, pick = (list: number[], i: number, step: number) => list[Math.floor((((i + 1) * step) % 1) * list.length)];
    const add = (g: THREE.BufferGeometry, colours: number[], step: number, shown: (i: number) => boolean = () => true) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xffffff }), n), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.setHex(pick(colours, i, step))); m.frustumCulled = false; m.userData.shown = shown; this.scene.add(m); this.dots.push(m); };
    add(new THREE.CylinderGeometry(0.34 * k, 0.26 * k, 0.95 * k, 6).translate(0, 0.48 * k, 0), [0x2b3036, 0x3a4a63, 0x5a4636, 0x6d6a5c], 0.414);
    add(new THREE.CapsuleGeometry(0.48 * k, 0.62 * k, 2, 8).translate(0, 1.38 * k, 0), [0x1d6b66, 0xc2553a, 0xe0b04a, 0x5a7fb0, 0xb85c79, 0xe9e4d4, 0x6b8f5a, 0x7d5ba6], 0.618);
    add(new THREE.SphereGeometry(0.42 * k, 10, 8).translate(0, 2.42 * k, 0), [0xf3cfae, 0xe3b189, 0xc98f63, 0xa06a42, 0x73482c], 0.732);
    add(new THREE.SphereGeometry(0.47 * k, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, 2.5 * k, -0.05 * k), [0x231c1a, 0x3a2a22, 0x2f7f79, 0xb85c79, 0x7ea9c4, 0x8d8880, 0x231c1a], 0.518, (i) => i % 11 !== 0);
    for (let i = 0; i < n; i++) { const way = this.data.ways[i % this.data.ways.length], len = way.slice(1).map((p, j) => Math.hypot(p[0] - way[j][0], p[1] - way[j][1], p[2] - way[j][2])), all = len.reduce((a, b) => a + b, 0); this.walkers.push({ way, len, all, at: ((i * 0.618) % 1) * all, side: ((i * 0.377) % 1) - 0.5 }); } this.walk(0);
  }
  private walk(dt: number) {
    if (!this.dots.length) return; const m = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0);
    this.walkers.forEach((w, i) => { w.at = (w.at + dt * 9) % w.all; let u = w.at, j = 0; while (j < w.len.length - 1 && u > w.len[j]) u -= w.len[j++]; const a = w.way[j], b = w.way[j + 1], f = w.len[j] ? u / w.len[j] : 0; m.makeRotationY(Math.atan2(b[0] - a[0], b[2] - a[2])).setPosition(a[0] + (b[0] - a[0]) * f + w.side * 2, a[1] + (b[1] - a[1]) * f + Math.abs(Math.sin(w.at * 1.6)) * 0.08, a[2] + (b[2] - a[2]) * f + w.side * 2); for (const d of this.dots) d.setMatrixAt(i, d.userData.shown(i) ? m : none); }); for (const d of this.dots) d.instanceMatrix.needsUpdate = true;
  }
  private camera(): THREE.Camera {
    const s = this.data, w = this.box.clientWidth || 1, h = this.box.clientHeight || 1, mid = (s.plotZ + s.farZ) / 2 + 4;
    if (this.plan) { const need = Math.max((s.length + 40) / w, (s.plotZ - s.farZ + 44) / h) * this.far, t = this.top; t.left = (-w * need) / 2; t.right = -t.left; t.top = (h * need) / 2; t.bottom = -t.top; t.near = 1; t.far = 900; t.up.set(0, 0, -1); t.position.set(0, 400, mid); t.lookAt(0, 0, mid); t.updateProjectionMatrix(); t.updateMatrixWorld(); return t; }
    const d = Math.max(150, (s.length * 1.5 + 60) * Math.max(1, 1.5 / (w / h))) * this.far, c = this.cam; c.aspect = w / h; c.position.set(Math.sin(this.turn) * d * 0.82, d * 0.56, mid + Math.cos(this.turn) * d * 0.82); c.lookAt(0, 0, mid * 0.6); c.updateProjectionMatrix(); c.updateMatrixWorld(); return c;
  }
  size() { this.r.setSize(this.box.clientWidth, this.box.clientHeight); if (this.data) this.draw(); }
  draw() {
    this.seeThrough(); const c = this.camera(), w = this.box.clientWidth, h = this.box.clientHeight, v = new THREE.Vector3(); this.r.render(this.scene, c); const placed: [number, number, number][] = [];
    if (this.labels.childElementCount !== this.data.labels.length || this.labels.dataset.k !== this.data.labels.map((l) => l.key).join()) { this.labels.dataset.k = this.data.labels.map((l) => l.key).join(); this.labels.innerHTML = this.data.labels.map((l) => `<span class="${l.mark ? 'mark' : ''}">${l.mark ? '!' : this.o.text(l.key, l.n)}</span>`).join(''); }
    [...this.data.labels.entries()].sort((a, b) => +!!b[1].mark - +!!a[1].mark).forEach(([i, l]) => { v.set(l.x, l.y, l.z).project(c); const e = this.labels.children[i] as HTMLElement, x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h, half = l.mark ? 18 : 10 + this.o.text(l.key, l.n).length * 3.5; const hide = v.z > 1 || x < 0 || y < 0 || x > w || y > h || placed.some(([a, b, q]) => Math.abs(a - x) < half + q && Math.abs(b - y) < 19); if (!hide) placed.push([x, y, half]); e.style.visibility = hide ? 'hidden' : ''; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; });
    this.after?.();
  }
  /** Called after each picture, so that buttons can follow their place. */
  after: (() => void) | null = null;
  /** Place on the screen of a point on the ground. */
  screen(x: number, z: number, y = 1): [number, number] { const v = new THREE.Vector3(x, y, z).project(this.camera()); return [((v.x + 1) / 2) * this.box.clientWidth, ((1 - v.y) / 2) * this.box.clientHeight]; }
  private drag() {
    const e = this.r.domElement; let x = 0, on = false; e.addEventListener('pointerdown', (p) => { on = true; x = p.clientX; e.setPointerCapture(p.pointerId); }); e.addEventListener('pointerup', () => (on = false)); e.addEventListener('pointercancel', () => (on = false));
    e.addEventListener('pointermove', (p) => { if (!on || this.plan) return; this.turn -= (p.clientX - x) * 0.006; x = p.clientX; this.draw(); }); e.addEventListener('wheel', (p) => { p.preventDefault(); this.zoom(p.deltaY > 0 ? 1.1 : 0.91); }, { passive: false });
  }
  zoom(f: number) { this.far = Math.min(1.8, Math.max(0.3, this.far * f)); this.draw(); }
}
