// Procedural Three.js scenes for Abaad. All geometry is generated in code (no images posing as 3D).
import * as THREE from 'three';
import { box, proceduralTexture, std, type StageContext } from '../../features/portfolio/three/ThreeStage';
import { statusColor, tourRooms, villaRooms, type EstateProject, type Unit } from './data';

export type Time = 'morning' | 'noon' | 'sunset' | 'night';
const TIMES: Record<Time, { sky: string; sun: string; sunI: number; elev: number; az: number; hemi: number; lamps: number; ground: string }> = {
  morning: { sky: '#D6E6EE', sun: '#FFE2BC', sunI: 2.3, elev: 22, az: 70, hemi: .85, lamps: 0, ground: '#B9A887' },
  noon: { sky: '#C5DCEA', sun: '#FFFFFF', sunI: 3, elev: 68, az: 160, hemi: 1.05, lamps: 0, ground: '#C2B190' },
  sunset: { sky: '#E9B98C', sun: '#FF9050', sunI: 1.7, elev: 7, az: 255, hemi: .5, lamps: 1.2, ground: '#A88D6B' },
  night: { sky: '#0F1B24', sun: '#8EA6C8', sunI: .28, elev: 45, az: 200, hemi: .16, lamps: 2.4, ground: '#3B3A33' },
};

/** Sky, sun, hemisphere light and a registry of warm lamps that switch on at sunset/night. */
export function makeLighting(ctx: StageContext, radius = 30) {
  const { scene } = ctx;
  const hemi = new THREE.HemisphereLight('#ffffff', '#b8a98c', 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffffff', 2.5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); const c = sun.shadow.camera; c.left = c.bottom = -radius; c.right = c.top = radius; c.far = radius * 5; sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog('#ffffff', radius * 1.6, radius * 5);
  const lamps: THREE.PointLight[] = []; const glows: THREE.MeshStandardMaterial[] = [];
  const set = (time: Time) => {
    const T = TIMES[time];
    scene.background = new THREE.Color(T.sky); (scene.fog as THREE.Fog).color.set(T.sky);
    hemi.intensity = T.hemi; hemi.groundColor.set(T.ground);
    sun.color.set(T.sun); sun.intensity = T.sunI;
    const e = THREE.MathUtils.degToRad(T.elev), a = THREE.MathUtils.degToRad(T.az);
    sun.position.set(Math.cos(e) * Math.cos(a) * radius * 1.5, Math.sin(e) * radius * 1.5, Math.cos(e) * Math.sin(a) * radius * 1.5);
    lamps.forEach(l => l.intensity = T.lamps * (l.userData.base ?? 1));
    glows.forEach(g => g.emissiveIntensity = T.lamps > 0 ? Math.min(1.6, T.lamps) : 0);
    ctx.renderer.toneMappingExposure = time === 'night' ? 1.25 : 1;
    ctx.invalidate();
  };
  return { set, lamps, glows, sun, hemi };
}

export function tree(scale = 1, palm = false) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.06 * scale, .1 * scale, (palm ? 2.4 : 1) * scale, 6), std('#7A5B3E', .9)); trunk.position.y = (palm ? 1.2 : .5) * scale; trunk.castShadow = true; g.add(trunk);
  if (palm) { for (let i = 0; i < 7; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(.12 * scale, 1.1 * scale, 4), std('#4E6B3C', .8)); leaf.position.y = 2.4 * scale; leaf.rotation.set(Math.PI / 2.6, i / 7 * Math.PI * 2, 0); leaf.translateY(.45 * scale); leaf.castShadow = true; g.add(leaf); } }
  else { const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(.55 * scale, 0), std('#5F7A4A', .85, 0, { flatShading: true })); crown.position.y = 1.35 * scale; crown.castShadow = true; g.add(crown); }
  return g;
}

/** Contemporary Najdi villa massing (used in hero, masterplan and project details). */
export function villaMass(colors: readonly [string, string, string], floors = 2, scale = 1) {
  const g = new THREE.Group();
  const stone = std(colors[0], .85, 0, { map: proceduralTexture('stone', colors[0], '#ffffff', 1) });
  const accent = std(colors[1], .6); const dark = std('#26302C', .3, .2); const glass = std('#9FB8C0', .1, .6, { transparent: true, opacity: .75 });
  const h = 1.1;
  for (let f = 0; f < floors; f++) {
    const w = (f === 0 ? 3.2 : 2.4) * scale, d = (f === 0 ? 2.4 : 2) * scale;
    const m = box(w, h * scale, d, stone, f === 0 ? 0 : -.35 * scale, (h / 2 + f * h) * scale, f === 0 ? 0 : -.15 * scale); g.add(m);
    for (let i = -1; i <= 1; i++) g.add(box(.46 * scale, .55 * scale, .02, glass, i * .9 * scale + (f ? -.35 * scale : 0), (h / 2 + f * h) * scale, (f === 0 ? d / 2 : d / 2 - .15 * scale) + .01));
    g.add(box(w + .12 * scale, .08 * scale, d + .12 * scale, accent, f === 0 ? 0 : -.35 * scale, (h + f * h) * scale, f === 0 ? 0 : -.15 * scale));
  }
  g.add(box(.8 * scale, .9 * scale, .05, dark, 1.05 * scale, .45 * scale, 1.22 * scale));
  return g;
}

// ── Hero community ───────────────────────────────────────────────────────────
export type HeroHandle = { setTime?: (t: Time) => void };
export function heroScene(handle: HeroHandle, palette: readonly [string, string, string]) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 34); handle.setTime = light.set;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), std('#CDBF9F', 1, 0, { map: proceduralTexture('stone', '#CDBF9F', '#ffffff', 30) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const grass = std('#7E9466', .95);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const x = i * 9, z = j * 9;
      const lawn = box(7.2, .06, 7.2, grass, x, .03, z); lawn.castShadow = false; scene.add(lawn);
      const v = villaMass(palette, (i + j) % 2 ? 2 : 3); v.position.set(x, .06, z); v.rotation.y = ((i + j) % 4) * Math.PI / 2; scene.add(v);
      for (let k = 0; k < 3; k++) { const tr = tree(.8 + ((i * 7 + j * 3 + k) % 5) * .1, k === 0); tr.position.set(x + 2.9 - k * 2.4, 0, z + 3 - (k % 2) * 5.6); scene.add(tr); }
      const lamp = new THREE.PointLight('#FFC77D', 0, 9, 2); lamp.position.set(x + 1.6, 1.5, z + 1.6); lamp.userData.base = .8; scene.add(lamp); light.lamps.push(lamp);
    }
    const road = std('#4A4A44', .9);
    for (let i = -2; i <= 3; i++) { scene.add(box(.05 + 1.6, .02, 50, road, i * 9 - 4.5, .01, 0)); scene.add(box(50, .02, 1.6, road, 0, .011, i * 9 - 4.5)); }
    light.set('sunset');
    camera.position.set(34, 18, 40); controls.target.set(0, 1, 0);
    controls.enableZoom = false; controls.enablePan = false; controls.maxPolarAngle = Math.PI / 2.3;
    const start = performance.now(); const pointer = { x: 0, y: 0 };
    const move = (e: PointerEvent) => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; ctx.invalidate(); };
    addEventListener('pointermove', move);
    let interacted = false; controls.addEventListener('start', () => { interacted = true; });
    const stop = ctx.onFrame(() => {
      if (interacted) return false;
      const k = Math.min(1, (performance.now() - start) / 14000); const e = 1 - Math.pow(1 - k, 3);
      const base = new THREE.Vector3(34, 18, 40).lerp(new THREE.Vector3(17, 7.5, 20), ctx.reducedMotion ? 1 : e);
      camera.position.set(base.x + pointer.x * 3, base.y - pointer.y * 1.5, base.z);
      controls.target.set(0, 1.4, 0);
      return !ctx.reducedMotion;
    });
    return () => { removeEventListener('pointermove', move); stop(); };
  };
}

// ── Project building models with hotspots ───────────────────────────────────
export type HotspotHandle = { focus?: (id: string) => void; reset?: () => void; setTime?: (t: Time) => void };
export function projectModelScene(project: EstateProject, handle: HotspotHandle, onHotspot: (id: string) => void) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 14); light.set('noon'); handle.setTime = light.set;
    const [c0, c1, c2] = project.palette;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(12, 48), std('#C9BC9F', 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const grass = std('#7C9364', .95); const water = std('#6FB3C5', .1, .1, { transparent: true, opacity: .9 });
    if (project.id === 'oasis') {
      scene.add(box(9, .05, 7, grass, 0, .03, .5));
      const v = villaMass([c0, c1, c2], 2, 1.6); v.position.set(0, .05, -.4); scene.add(v);
      scene.add(box(4, .2, 1.6, water, 3.1, .1, 2.3)); scene.add(box(2.6, .4, 1.8, std('#9C8E78', .6), 3.6, .2, -1.8));
      [[-3.5, 3], [-3.9, 1], [-2.6, 3.6], [4.2, 3.6]].forEach(([x, z], i) => { const t = tree(1.1, i % 2 === 0); t.position.set(x, 0, z); scene.add(t); });
    } else if (project.id === 'ufuq') {
      const glass = std('#8FB1BD', .08, .7, { transparent: true, opacity: .85 }); const frame = std(c0, .6); const metal = std(c1, .35, .7);
      scene.add(box(6.4, 1.2, 4.6, frame, 0, .6, 0));
      for (let f = 0; f < 10; f++) { scene.add(box(3.4, .62, 3, glass, 0, 1.5 + f * .62, 0)); scene.add(box(3.8, .06, 3.4, frame, 0, 1.2 + f * .62, 0)); for (let k = -1; k <= 1; k++) scene.add(box(.9, .5, .04, metal, k * 1.1, 1.5 + f * .62, 1.72)); }
      scene.add(box(3.8, .2, 3.4, frame, 0, 7.5, 0)); scene.add(box(2.4, .12, 1.4, water, 0, 7.66, 0));
      scene.add(box(2.6, .05, 2, grass, -2.6, 1.22, 1.2));
      [[-2.8, 1.1], [-2.2, 1.6]].forEach(([x, z]) => { const t = tree(.5, true); t.position.set(x, 1.22, z); scene.add(t); });
    } else {
      scene.add(box(5, .05, 5, grass, 0, .03, 0));
      const white = std(c0, .7); const timber = std('#A6774B', .6, 0, { map: proceduralTexture('wood', '#A6774B', '#5b3d22', 1) });
      [[-4, -3.6], [4, -3.6], [-4.4, 3.2], [4.4, 3.2], [0, -4.6]].forEach(([x, z], i) => { const h = i === 4 ? 2.2 : 1.6; scene.add(box(2.6, h, 2, white, x, h / 2, z)); scene.add(box(2.7, .06, 2.1, grass, x, h + .03, z)); scene.add(box(.06, h * .8, 2, timber, x + 1.33, h / 2, z)); });
      for (let i = 0; i < 9; i++) { const t = tree(.7, i % 3 === 0); t.position.set(Math.cos(i / 9 * Math.PI * 2) * 1.9, 0, Math.sin(i / 9 * Math.PI * 2) * 1.9); scene.add(t); }
      scene.add(box(1.4, .15, 1, water, 3, .1, -2.4));
    }
    const hot = std('#A78A60', .3, .5, { emissive: new THREE.Color('#A78A60'), emissiveIntensity: .6 });
    project.hotspots.forEach(h => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 16), hot.clone()); s.position.set(...h.pos); s.userData.pick = h.id;
      const ring = new THREE.Mesh(new THREE.RingGeometry(.3, .38, 32), new THREE.MeshBasicMaterial({ color: '#F5F1E8', side: THREE.DoubleSide, transparent: true, opacity: .9 })); s.add(ring);
      scene.add(s); ctx.pickable.push(s);
    });
    ctx.onFrame((_, t) => { ctx.pickable.forEach((p, i) => { const r = p.children[0]; if (r) { r.lookAt(camera.position); r.scale.setScalar(1 + Math.sin(t * 3 + i) * .12); } }); return !ctx.reducedMotion; });
    ctx.onPick(o => { if (o) onHotspot(String(o.userData.pick)); });
    const home = project.id === 'ufuq' ? new THREE.Vector3(12, 9, 12) : new THREE.Vector3(10, 7, 11);
    const homeT = new THREE.Vector3(0, project.id === 'ufuq' ? 3.5 : .8, 0);
    camera.position.copy(home); controls.target.copy(homeT); controls.minDistance = 4; controls.maxDistance = 30; controls.maxPolarAngle = Math.PI / 2.05;
    handle.reset = () => ctx.flyTo(home, homeT);
    handle.focus = id => { const h = project.hotspots.find(x => x.id === id); if (!h) return; const p = new THREE.Vector3(...h.pos); ctx.flyTo(p.clone().add(new THREE.Vector3(3.2, 2.4, 3.6)), p); };
  };
}

// ── Masterplan ──────────────────────────────────────────────────────────────
export type MasterHandle = { select?: (id: string | null) => void; view?: (v: 'top' | '3d') => void; zoom?: (f: number) => void; reset?: () => void };
export function masterplanScene(list: Unit[], handle: MasterHandle, onSelect: (id: string | null) => void) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 30); light.set('noon');
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), std('#D4C6A8', 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const road = std('#55554E', .9), grass = std('#7F9768', .95), court = std('#B86F4E', .8), path = std('#E6DCC8', .9), car = std('#9AA3A8', .4, .5), shade = std('#F5F1E8', .6);
    // internal streets
    for (let i = 0; i < 5; i++) scene.add(box(1.8, .03, 46, road, -12 + i * 7.5, .015, 0));
    for (let j = 0; j < 4; j++) scene.add(box(38, .031, 1.8, road, 3, .016, -15 + j * 9));
    // park with walking loop, playground, sports courts, parking
    scene.add(box(10, .05, 8, grass, -24, .03, 0)); const loop = new THREE.Mesh(new THREE.TorusGeometry(3, .14, 6, 48), path); loop.rotation.x = -Math.PI / 2; loop.position.set(-24, .07, 0); scene.add(loop);
    for (let i = 0; i < 10; i++) { const t = tree(1, i % 4 === 0); t.position.set(-24 + Math.cos(i) * 4.2, 0, Math.sin(i * 1.3) * 3.3); scene.add(t); }
    const play = new THREE.Group(); play.add(box(4, .05, 4, std('#D9A441', .8), 0, .03, 0)); play.add(box(.2, 1.2, .2, std('#B65C3A', .6), -1, .6, -1)); play.add(box(2, .1, .6, std('#3E7D99', .5), 0, 1.2, -1)); const slide = box(.5, .05, 2, std('#3E7D99', .4), 1, .6, .4); slide.rotation.x = .5; play.add(slide); play.position.set(-24, 0, 10); scene.add(play);
    scene.add(box(6, .05, 4, court, -24, .03, -10)); scene.add(box(6, .06, .06, std('#fff', .5), -24, .06, -10));
    for (let i = 0; i < 8; i++) { scene.add(box(1.6, .5, .8, car, 22 + (i % 4) * 2, .25, -17 + Math.floor(i / 4) * 3.4)); }
    scene.add(box(9, .1, 7.4, shade, 25, 2, -15.3));
    for (let i = 0; i < 4; i++) scene.add(box(.15, 2, .15, shade, 21 + i * 2.8, 1, -15.3));
    // units on plots
    const mats = new Map<string, THREE.MeshStandardMaterial[]>();
    const groups = new Map<string, THREE.Group>();
    list.forEach((u, idx) => {
      const [px, pz] = u.plot; const x = -8.25 + px * 7.5, z = -10.5 + (pz % 4) * 9 + (pz >= 4 ? 0 : 0);
      const g = new THREE.Group(); g.userData.pick = u.id;
      const col = statusColor[u.status];
      const mat = std(col, .55); const roofMat = std(new THREE.Color(col).multiplyScalar(.8).getStyle(), .5);
      if (u.kind === 'villa') { g.add(box(4.6, .06, 5.2, grass, 0, .03, 0)); g.add(box(3.2, 1.2, 2.6, mat, 0, .6, -.5)); g.add(box(2.4, 1, 2, roofMat, -.3, 1.7, -.6)); if (u.pool) g.add(box(1.4, .12, .9, std('#6FB3C5', .1), 1.2, .1, 1.6)); }
      else if (u.kind === 'duplex') { g.add(box(2.6, 2.2, 3, mat, 0, 1.1, 0)); g.add(box(2.7, .1, 3.1, roofMat, 0, 2.25, 0)); }
      else { const lvl = idx % 6; g.add(box(3.6, .8, 3.6, mat, 0, .4 + lvl * .9, 0)); const core = box(3.4, lvl * .9 + .01, 3.4, std('#E5DCCB', .8), 0, (lvl * .9) / 2, 0); core.userData.decor = true; g.add(core); }
      g.position.set(x, 0, z); scene.add(g); ctx.pickable.push(g);
      const ms: THREE.MeshStandardMaterial[] = []; g.traverse(o => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && (m === mat || m === roofMat)) ms.push(m); });
      mats.set(u.id, ms); groups.set(u.id, g);
    });
    let selected: string | null = null;
    const paint = () => { list.forEach(u => { const ms = mats.get(u.id)!; ms.forEach((m, i) => { const base = new THREE.Color(statusColor[u.status]); if (i) base.multiplyScalar(.8); m.color.copy(u.id === selected ? new THREE.Color('#C9A24B') : base); m.emissive.set(u.id === selected ? '#5A4518' : '#000'); }); }); ctx.invalidate(); };
    const home3d = new THREE.Vector3(30, 30, 34), homeT = new THREE.Vector3(0, 0, 0);
    camera.position.copy(home3d); controls.target.copy(homeT); controls.maxPolarAngle = Math.PI / 2.1; controls.minDistance = 6; controls.maxDistance = 90; controls.screenSpacePanning = false;
    handle.select = id => {
      selected = id; paint();
      const g = id ? groups.get(id) : null;
      if (g) { const p = g.position.clone(); ctx.flyTo(p.clone().add(new THREE.Vector3(7, 8, 9)), p); }
    };
    handle.view = v => v === 'top' ? ctx.flyTo(new THREE.Vector3(.01, 62, .01), homeT) : ctx.flyTo(home3d, homeT);
    handle.zoom = f => { const dir = camera.position.clone().sub(controls.target).multiplyScalar(f); ctx.flyTo(controls.target.clone().add(dir), controls.target.clone(), 350); };
    handle.reset = () => { selected = null; paint(); ctx.flyTo(home3d, homeT); onSelect(null); };
    ctx.onPick(o => { const id = o ? String(o.userData.pick) : null; selected = id; paint(); if (id) handle.select!(id); onSelect(id); });
    paint();
  };
}

// ── Explodable villa ────────────────────────────────────────────────────────
export type VillaHandle = { setExplode?: (v: number) => void; setRoof?: (on: boolean) => void; setFloor?: (i: number, on: boolean) => void; view?: (v: 'plan' | '3d') => void; highlight?: (id: string | null) => void; reset?: () => void };
export function villaScene(handle: VillaHandle, onRoom: (id: string | null) => void, palette: readonly [string, string, string]) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 16); light.set('noon');
    const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 48), std('#CDBF9F', 1)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    scene.add(box(14, .04, 11, std('#7E9466', .95), 0, .02, 0));
    const wallMat = std(palette[0], .85, 0, { map: proceduralTexture('stone', palette[0], '#ffffff', 2) });
    const H = 3, floors: THREE.Group[] = []; const roomMats = new Map<string, THREE.MeshStandardMaterial>();
    for (let f = 0; f < 3; f++) {
      const g = new THREE.Group(); g.userData.baseY = f * H; g.position.y = f * H;
      const slab = box(f === 2 ? 11 : 11, .25, f === 2 ? 6.4 : 9, std('#E9E2D4', .8), f === 2 ? 1 : 0, .12, 0); slab.receiveShadow = true; g.add(slab);
      villaRooms.filter(r => r.floor === f).forEach(r => {
        const m = std(r.color, .7, 0, { map: proceduralTexture(r.id === 'bath' || r.id === 'kitchen' ? 'tile' : r.id === 'terrace' ? 'stone' : 'wood', r.color, '#8a7a62', 2) });
        const tile = box(r.w - .2, .06, r.d - .2, m, r.x, .28, r.z); tile.userData.pick = r.id; g.add(tile); ctx.pickable.push(tile); roomMats.set(r.id, m);
        const wh = f === 2 ? .9 : 2.6;
        [[r.w, .12, r.x, r.z - r.d / 2], [r.w, .12, r.x, r.z + r.d / 2]].forEach(([w, d, x, z]) => { const wall = box(w, wh, d, wallMat, x, .25 + wh / 2, z); if (z > 0 && f < 2) { wall.scale.x = .55; } g.add(wall); });
        [[r.x - r.w / 2], [r.x + r.w / 2]].forEach(([x]) => g.add(box(.12, wh, r.d * .7, wallMat, x, .25 + wh / 2, r.z)));
        // furniture hints
        const furn = std('#6E5A47', .7);
        if (/master|kids/.test(r.id)) { g.add(box(1.8, .45, 2.1, std('#F2EEE6', .9), r.x, .5, r.z - .3)); g.add(box(1.8, .7, .15, furn, r.x, .7, r.z - 1.4)); }
        if (r.id === 'living' || r.id === 'majlis' || r.id === 'family') { g.add(box(2.6, .45, .9, std('#8C7B66', .9), r.x, .5, r.z - .9)); g.add(box(1.1, .3, .7, furn, r.x, .4, r.z + .3)); }
        if (r.id === 'dining') { g.add(box(2.2, .75, 1, furn, r.x, .63, r.z)); }
        if (r.id === 'kitchen') { g.add(box(r.w - .6, .9, .6, std('#E8E3DA', .4), r.x, .7, r.z - r.d / 2 + .5)); g.add(box(1.8, .9, .9, std('#3B3B38', .3), r.x, .7, r.z + .3)); }
        if (r.id === 'bath') { g.add(box(1.6, .5, .8, std('#FFFFFF', .2), r.x, .5, r.z)); }
      });
      scene.add(g); floors.push(g);
    }
    // Removable roof: a shading canopy with timber slats above the roof terrace (floor 2).
    const roofG = new THREE.Group(); roofG.userData.baseY = 2 * H + 2.4; const roofMat = std(palette[1], .6);
    roofG.add(box(11.4, .22, 6.8, roofMat, 1, 0, 0));
    for (let i = -5; i <= 5; i++) roofG.add(box(.12, .14, 6.6, std('#7A5638', .6), 1 + i * 1, -.18, 0));
    [[-4.5, -3], [-4.5, 3], [6.5, -3], [6.5, 3]].forEach(([x, z]) => roofG.add(box(.2, 2.3, .2, roofMat, x, -1.2, z)));
    scene.add(roofG); floors.push(roofG);
    let explode = 0, target = 0, roofOn = true;
    const apply = () => { floors.forEach((g, i) => { g.position.y = (g.userData.baseY ?? 0) + (i < 3 ? i * explode * 2.6 : 2 * explode * 2.6 + explode * 1.5); }); ctx.invalidate(); };
    ctx.onFrame(dt => { if (Math.abs(explode - target) < .001) return false; explode += (target - explode) * Math.min(1, dt * 6); apply(); return true; });
    camera.position.set(14, 12, 16); controls.target.set(0, 3, 0); controls.minDistance = 6; controls.maxDistance = 45; controls.maxPolarAngle = Math.PI / 2.02;
    handle.setExplode = v => { target = v; if (ctx.reducedMotion) { explode = v; apply(); } ctx.invalidate(); };
    handle.setRoof = on => { roofOn = on; roofG.visible = on; ctx.invalidate(); };
    handle.setFloor = (i, on) => { floors[i].visible = on; ctx.invalidate(); };
    handle.view = v => { if (v === 'plan') { if (roofOn) roofG.visible = false; ctx.flyTo(new THREE.Vector3(0, 30, .01), new THREE.Vector3(0, 0, 0)); } else { roofG.visible = roofOn; ctx.flyTo(new THREE.Vector3(14, 12, 16), new THREE.Vector3(0, 3, 0)); } };
    handle.highlight = id => { roomMats.forEach((m, k) => { m.emissive.set(k === id ? '#7A5F2E' : '#000'); }); ctx.invalidate(); };
    handle.reset = () => { handle.setExplode!(0); handle.setRoof!(true); floors.forEach(g => g.visible = true); handle.highlight!(null); handle.view!('3d'); };
    ctx.onPick(o => { const id = o ? String(o.userData.pick) : null; handle.highlight!(id); onRoom(id); });
  };
}

// ── Virtual tour (real 3D interior, walkable with mouse, keyboard and touch) ─
export type TourHandle = { goto?: (id: string) => void; setTime?: (t: Time) => void; reset?: () => void };
export function tourScene(handle: TourHandle, onRoom: (id: string) => void) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 30);
    const S = 7, WH = 3.2;
    const wall = std('#EFE8DC', .9), floorWood = std('#B08A62', .6, 0, { map: proceduralTexture('wood', '#B08A62', '#6b4a2b', 3) });
    const marble = std('#EDEAE4', .25, 0, { map: proceduralTexture('marble', '#EDEAE4', '#8C8C8C', 2) });
    const glass = std('#BFD6DE', .05, .2, { transparent: true, opacity: .35 }); const fabric = std('#8C7B66', .95, 0, { map: proceduralTexture('fabric', '#8C7B66', '#ffffff', 3) });
    const dark = std('#3A2F28', .6); const metal = std('#A78A60', .3, .8);
    tourRooms.forEach(r => {
      const g = new THREE.Group(); const [x, z] = r.pos; g.position.set(x, 0, z);
      const outdoor = r.id === 'garden' || r.id === 'balcony';
      const fl = box(S, .1, S, outdoor ? (r.id === 'garden' ? std('#7E9466', .95) : std('#C8B69E', .8, 0, { map: proceduralTexture('stone', '#C8B69E', '#fff', 2) })) : (/kitchen|bath|entrance/.test(r.id) ? marble : floorWood), 0, -.05, 0); g.add(fl);
      if (!outdoor) {
        g.add(box(S, .1, S, wall, 0, WH, 0));
        g.add(box(S, WH, .12, wall, 0, WH / 2, -S / 2)); g.add(box(.12, WH, S, wall, -S / 2, WH / 2, 0)); g.add(box(.12, WH, S, wall, S / 2, WH / 2, 0));
        g.add(box(S * .35, WH, .12, wall, -S * .33, WH / 2, S / 2)); g.add(box(S * .35, WH, .12, wall, S * .33, WH / 2, S / 2)); g.add(box(S * .3, WH * .6, .05, glass, 0, WH * .55, S / 2));
        const lamp = new THREE.PointLight('#FFD39A', 0, 9, 1.6); lamp.position.set(0, WH - .4, 0); lamp.userData.base = .9; g.add(lamp); light.lamps.push(lamp);
        const fixture = std('#FFF3DC', .3, 0, { emissive: new THREE.Color('#FFD39A'), emissiveIntensity: 0 }); g.add(box(.9, .06, .9, fixture, 0, WH - .05, 0)); light.glows.push(fixture);
      } else { for (let i = 0; i < 4; i++) { const t = tree(1.1, i % 2 === 0); t.position.set(-2.6 + i * 1.7, 0, -2.6 + (i % 2) * 5); g.add(t); } g.add(box(S, .9, .1, metal, 0, .45, -S / 2)); }
      // furniture by room
      const f = (o: THREE.Object3D) => g.add(o);
      if (r.id === 'living') { f(box(3, .45, 1, fabric, 0, .3, -2.4)); f(box(3, .5, .25, fabric, 0, .6, -2.85)); f(box(1.4, .35, .8, dark, 0, .2, -1)); f(box(2.4, 1.3, .1, dark, 0, 1.4, 3.35)); }
      if (r.id === 'kitchen') { f(box(5, .95, .65, std('#E6E1D8', .3), 0, .48, -3.1)); f(box(2.4, .95, 1, marble, 0, .48, 0)); f(box(5, .8, .4, std('#E6E1D8', .3), 0, 2.2, -3.25)); }
      if (r.id === 'dining') { f(box(2.6, .08, 1.1, dark, 0, .75, 0)); [-1, 0, 1].forEach(k => { f(box(.45, .5, .45, fabric, k * .9, .25, -.9)); f(box(.45, .5, .45, fabric, k * .9, .25, .9)); }); }
      if (r.id === 'master' || r.id === 'kids') { const s = r.id === 'kids' ? .7 : 1; f(box(2 * s, .5, 2.2 * s, std('#F4F0EA', .9), 0, .25, -2)); f(box(2 * s, 1.1, .15, fabric, 0, .7, -3.2)); f(box(1, 2.2, .6, std('#D6CBBB', .6), 2.8, 1.1, -2.8)); }
      if (r.id === 'bath') { f(box(1.7, .55, .8, std('#FFFFFF', .15), -2, .28, -2.9)); f(box(1.2, .85, .5, marble, 2, .43, -3.1)); f(box(1, .8, .04, std('#DDE8EC', .05, .8), 2, 1.6, -3.4)); }
      if (r.id === 'entrance') { f(box(1.6, .8, .4, dark, -2.5, .4, -3.1)); f(box(.9, 1.6, .04, std('#DDE8EC', .05, .8), -2.5, 1.6, -3.42)); }
      if (r.id === 'balcony') { f(box(1.2, .4, 1.2, fabric, -1.5, .2, 0)); f(box(.7, .45, .7, dark, .2, .23, 0)); }
      scene.add(g);
      // navigation rings to linked rooms
      r.links.forEach(l => {
        const to = tourRooms.find(x => x.id === l)!; const dir = new THREE.Vector3(to.pos[0] - x, 0, to.pos[1] - z).normalize();
        const ring = new THREE.Mesh(new THREE.RingGeometry(.26, .38, 32), new THREE.MeshBasicMaterial({ color: '#A78A60', side: THREE.DoubleSide, transparent: true, opacity: .95 }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(x + dir.x * 2.2, .03, z + dir.z * 2.2); ring.userData.pick = l; scene.add(ring); ctx.pickable.push(ring);
        const dot = new THREE.Mesh(new THREE.CircleGeometry(.2, 24), new THREE.MeshBasicMaterial({ color: '#F5F1E8' })); dot.rotation.x = -Math.PI / 2; dot.position.copy(ring.position).setY(.031); scene.add(dot);
      });
    });
    let current = 'living';
    const place = (id: string, instant = false) => {
      const r = tourRooms.find(x => x.id === id)!; current = id;
      const eye = new THREE.Vector3(r.pos[0], 1.6, r.pos[1] + 1.2); const look = new THREE.Vector3(r.pos[0], 1.5, r.pos[1] - .2);
      if (instant || ctx.reducedMotion) { camera.position.copy(eye); controls.target.copy(look); ctx.invalidate(); } else ctx.flyTo(eye, look, 700);
      onRoom(id);
    };
    camera.fov = 70; camera.updateProjectionMatrix();
    controls.enableZoom = true; controls.minDistance = .2; controls.maxDistance = 2.2; controls.enablePan = false; controls.rotateSpeed = -.45; controls.maxPolarAngle = Math.PI * .8; controls.minPolarAngle = Math.PI * .2;
    const keys = new Set<string>();
    const kd = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.tagName === 'INPUT') return; if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) { keys.add(e.key.toLowerCase()); ctx.invalidate(); e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    ctx.canvas.tabIndex = 0; ctx.canvas.addEventListener('keydown', kd); ctx.canvas.addEventListener('keyup', ku);
    ctx.onFrame(dt => {
      if (!keys.size) return false;
      const fwd = controls.target.clone().sub(camera.position).setY(0).normalize(); const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const v = new THREE.Vector3();
      if (keys.has('w') || keys.has('arrowup')) v.add(fwd); if (keys.has('s') || keys.has('arrowdown')) v.sub(fwd);
      if (keys.has('d') || keys.has('arrowright')) v.add(right); if (keys.has('a') || keys.has('arrowleft')) v.sub(right);
      v.multiplyScalar(dt * 2.2); const r = tourRooms.find(x => x.id === current)!;
      const np = camera.position.clone().add(v); const lim = S / 2 - .5;
      if (Math.abs(np.x - r.pos[0]) < lim && Math.abs(np.z - r.pos[1]) < lim) { camera.position.add(v); controls.target.add(v); }
      return true;
    });
    ctx.onPick(o => { if (o) place(String(o.userData.pick)); });
    handle.goto = id => place(id); handle.setTime = light.set; handle.reset = () => place(current);
    light.set('noon'); place('living', true);
    return () => { ctx.canvas.removeEventListener('keydown', kd); ctx.canvas.removeEventListener('keyup', ku); };
  };
}

// ── Interior design studio ──────────────────────────────────────────────────
export type Design = { room: 'living' | 'bedroom' | 'kitchen' | 'dining'; wall: string; floorType: 'wood' | 'marble' | 'stone'; floorColor: string; marble: string; wood: string; furniture: string; sofa: 'modular' | 'classic' | 'floor'; curtains: string; lighting: 'pendant' | 'cove' | 'chandelier'; rug: string; decor: boolean };
export type StudioHandle = { apply?: (d: Design) => void; capture?: () => string };
export function studioScene(handle: StudioHandle) {
  return (ctx: StageContext) => {
    const { scene, camera, controls, renderer } = ctx;
    const light = makeLighting(ctx, 10); light.set('noon'); scene.fog = null;
    const W = 7, D = 6, H = 3.2;
    const wallM = std('#EEE7DA', .9); const floorM = std('#B08A62', .6); const furnM = std('#8C7B66', .9); const woodM = std('#7A5638', .6); const curtainM = std('#D9CFC0', .95, 0, { side: THREE.DoubleSide }); const rugM = std('#A78A60', 1);
    const lampM = std('#FFF3DC', .3, 0, { emissive: new THREE.Color('#FFD39A'), emissiveIntensity: .8 });
    const room = new THREE.Group(); scene.add(room);
    const floor = box(W, .1, D, floorM, 0, -.05, 0); room.add(floor);
    room.add(box(W, H, .1, wallM, 0, H / 2, -D / 2)); room.add(box(.1, H, D, wallM, -W / 2, H / 2, 0)); room.add(box(.1, H, D * .45, wallM, W / 2, H / 2, -D * .275));
    const curtains = new THREE.Group(); for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(.9, H - .3, 12, 1), curtainM); const pos = c.geometry.attributes.position; for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 18) * .05); pos.needsUpdate = true; c.position.set(W / 2 - .08, H / 2, .6 + i * 2.1); c.rotation.y = -Math.PI / 2; curtains.add(c); } room.add(curtains);
    const furniture = new THREE.Group(); room.add(furniture);
    const lights = new THREE.Group(); room.add(lights); const lamp = new THREE.PointLight('#FFD8A8', 6, 10, 1.8); lamp.position.set(0, H - .5, 0); lights.add(lamp);
    const decorG = new THREE.Group(); room.add(decorG);
    const rug = box(3, .02, 2, rugM, 0, .01, .2);
    const build = (d: Design) => {
      furniture.clear(); lights.clear(); decorG.clear(); lights.add(lamp);
      wallM.color.set(d.wall);
      floorM.map = proceduralTexture(d.floorType === 'marble' ? 'marble' : d.floorType === 'stone' ? 'stone' : 'wood', d.floorType === 'marble' ? d.marble : d.floorType === 'wood' ? d.wood : d.floorColor, d.floorType === 'wood' ? '#4a321e' : '#8c8c8c', 3);
      floorM.color.set('#ffffff'); floorM.roughness = d.floorType === 'marble' ? .2 : .7; floorM.needsUpdate = true;
      furnM.color.set(d.furniture); furnM.map = proceduralTexture('fabric', d.furniture, '#ffffff', 2); furnM.needsUpdate = true;
      woodM.color.set(d.wood); curtainM.color.set(d.curtains); rugM.color.set(d.rug);
      const add = (o: THREE.Object3D) => furniture.add(o);
      if (d.room === 'living') {
        add(rug);
        if (d.sofa === 'modular') { add(box(2.8, .4, .95, furnM, -.2, .25, -1.9)); add(box(.95, .4, 1.8, furnM, -1.6, .25, -.6)); add(box(2.8, .45, .2, furnM, -.2, .6, -2.35)); }
        else if (d.sofa === 'classic') { add(box(2.4, .45, .9, furnM, 0, .3, -1.9)); add(box(2.4, .55, .2, furnM, 0, .75, -2.3)); add(box(.22, .65, .9, furnM, -1.2, .4, -1.9)); add(box(.22, .65, .9, furnM, 1.2, .4, -1.9)); }
        else { add(box(3.4, .2, 1, furnM, 0, .1, -2.3)); add(box(3.4, .4, .2, furnM, 0, .35, -2.75)); for (let i = 0; i < 3; i++) add(box(.6, .5, .15, furnM, -1.2 + i * 1.2, .45, -2.6)); }
        add(box(1.2, .35, .7, woodM, 0, .2, .2)); add(box(2.2, .5, .45, woodM, 0, .25, 2.7)); add(box(1.8, 1, .05, std('#111', .2), 0, 1.3, 2.9));
      } else if (d.room === 'bedroom') { add(rug); add(box(2, .45, 2.2, std('#F5F1EA', .9), 0, .25, -1.7)); add(box(2.2, 1.2, .15, furnM, 0, .7, -2.85)); add(box(.5, .5, .45, woodM, -1.4, .25, -2.5)); add(box(.5, .5, .45, woodM, 1.4, .25, -2.5)); add(box(1.4, 2.2, .6, woodM, -3.1, 1.1, 1.2)); }
      else if (d.room === 'kitchen') { add(box(5.5, .92, .65, woodM, 0, .46, -2.6)); add(box(5.5, .05, .7, std(d.marble, .2, 0, { map: proceduralTexture('marble', d.marble, '#888', 2) }), 0, .95, -2.6)); add(box(5.5, .8, .4, woodM, 0, 2.2, -2.8)); add(box(2.6, .92, 1, woodM, 0, .46, 0)); add(box(2.7, .05, 1.1, std(d.marble, .2, 0, { map: proceduralTexture('marble', d.marble, '#888', 2) }), 0, .95, 0)); for (let i = -1; i <= 1; i++) add(box(.4, .7, .4, furnM, i * .8, .35, .9)); }
      else { add(rug); add(box(2.6, .08, 1.1, woodM, 0, .75, -.4)); for (let i = -1; i <= 1; i++) { add(box(.45, .45, .45, furnM, i * .85, .3, -1.25)); add(box(.45, .45, .45, furnM, i * .85, .3, .45)); } add(box(2, .9, .45, woodM, 0, .45, -2.7)); }
      if (d.lighting === 'pendant') { [-1, 0, 1].forEach(i => { lights.add(box(.02, .9, .02, std('#222', .4), i * .8, H - .45, -.4)); lights.add(new THREE.Mesh(new THREE.ConeGeometry(.22, .3, 24, 1, true), lampM).translateX(i * .8).translateY(H - 1).translateZ(-.4)); }); lamp.intensity = 6; }
      else if (d.lighting === 'cove') { lights.add(box(W - .4, .04, .1, lampM, 0, H - .15, -D / 2 + .15)); lights.add(box(.1, .04, D - .4, lampM, -W / 2 + .15, H - .15, 0)); lamp.intensity = 4.5; }
      else { const ch = new THREE.Group(); for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), lampM); b.position.set(Math.cos(i / 8 * Math.PI * 2) * .5, 0, Math.sin(i / 8 * Math.PI * 2) * .5); ch.add(b); } ch.add(new THREE.Mesh(new THREE.TorusGeometry(.5, .02, 6, 40), std('#A78A60', .3, .8)).rotateX(Math.PI / 2)); ch.position.set(0, H - .7, -.3); lights.add(ch); lamp.intensity = 8; }
      if (d.decor) { const vase = new THREE.Mesh(new THREE.CylinderGeometry(.12, .08, .45, 20), std('#C9A24B', .3, .6)); vase.position.set(.3, .6, .2); decorG.add(vase); const plant = tree(.6); plant.position.set(-3, 0, -2.4); decorG.add(plant); decorG.add(box(1.2, .8, .04, std('#35433D', .6), 0, 1.8, -2.95)); }
      ctx.invalidate();
    };
    camera.position.set(4.2, 3.2, 4.6); controls.target.set(-.3, 1, -.6); controls.minDistance = 2.5; controls.maxDistance = 11; controls.maxPolarAngle = Math.PI / 2.05;
    handle.apply = build;
    handle.capture = () => { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); };
  };
}

// ── About: blueprint that rises into a 3D model with clickable principles ──
export type AboutHandle = { setProgress?: (p: number) => void; focus?: (id: string | null) => void };
export function aboutScene(handle: AboutHandle, onPart: (id: string | null) => void) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    const light = makeLighting(ctx, 12); light.set('morning'); scene.background = new THREE.Color('#F5F1E8'); scene.fog = null;
    const grid = new THREE.GridHelper(16, 32, '#A78A60', '#D8CDB8'); scene.add(grid);
    const parts: { id: string; obj: THREE.Mesh; base: number }[] = [];
    const add = (id: string, m: THREE.Mesh) => { m.userData.pick = id; m.userData.baseY = m.position.y; parts.push({ id, obj: m, base: m.position.y }); scene.add(m); ctx.pickable.push(m); };
    add('podium', box(7, .6, 5, std('#C8B69E', .8, 0, { map: proceduralTexture('stone', '#C8B69E', '#fff', 2) }), 0, .3, 0));
    add('courtyard', box(2.4, .05, 2, std('#7E9466', .9), 0, .63, 0));
    add('mass', box(5.6, 2.2, 1.2, std('#F5F1E8', .85), 0, 1.7, -1.6));
    add('mashrabiya', box(3.6, 1.6, .08, std('#A78A60', .4, .6, { transparent: true, opacity: .85 }), 0, 1.7, -.95));
    add('roof', box(6, .2, 4.4, std('#35433D', .6), 0, 2.95, -.4));
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(7, 3.2, 5)), new THREE.LineBasicMaterial({ color: '#35433D', transparent: true, opacity: .6 })); wire.position.y = 1.6; scene.add(wire);
    camera.position.set(8, 7, 9); controls.target.set(0, 1.2, 0); controls.enableZoom = false;
    let progress = 0;
    handle.setProgress = p => { progress = p; parts.forEach((x, i) => { const k = THREE.MathUtils.clamp(p * 1.6 - i * .15, 0, 1); x.obj.scale.y = Math.max(.02, k); x.obj.position.y = x.base * Math.max(.02, k); (x.obj.material as THREE.MeshStandardMaterial).opacity = x.id === 'mashrabiya' ? .85 * k : 1; }); (wire.material as THREE.LineBasicMaterial).opacity = .7 * (1 - Math.min(1, p * 1.3)); ctx.invalidate(); };
    handle.focus = id => { parts.forEach(x => (x.obj.material as THREE.MeshStandardMaterial).emissive.set(x.id === id ? '#6B5426' : '#000')); ctx.invalidate(); };
    ctx.onPick(o => { const id = o ? String(o.userData.pick) : null; handle.focus!(id); onPart(id); });
    handle.setProgress(progress);
  };
}

// ── DAR concierge robot ─────────────────────────────────────────────────────
export type RobotState = 'idle' | 'greet' | 'think' | 'listen' | 'speak';
export type RobotHandle = { setState?: (s: RobotState) => void };
export function robotScene(handle: RobotHandle) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx; scene.background = null;
    scene.add(new THREE.HemisphereLight('#ffffff', '#c8b69e', 1.4)); const key = new THREE.DirectionalLight('#fff4e0', 2.2); key.position.set(3, 4, 5); scene.add(key);
    const pearl = std('#F4F1EA', .25, .1, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .05 }); const gold = std('#C9A24B', .25, .9); const olive = std('#4E5E45', .5, .2);
    const robot = new THREE.Group(); scene.add(robot);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.55, .5, 8, 24), pearl); body.position.y = -.2; robot.add(body);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(.56, .035, 10, 48), gold); belt.rotation.x = Math.PI / 2; belt.position.y = -.1; robot.add(belt);
    const chest = new THREE.Mesh(new THREE.OctahedronGeometry(.12), olive); chest.position.set(0, .05, .55); robot.add(chest);
    const head = new THREE.Group(); head.position.y = .75; robot.add(head);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(.95, .7, .75, 4, 4, 4), pearl); const p = skull.geometry.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.normalize().multiplyScalar(.5).lerp(new THREE.Vector3().fromBufferAttribute(p, i), .55); p.setXYZ(i, v.x, v.y, v.z); } skull.geometry.computeVertexNormals(); head.add(skull);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(.72, .34, .05), std('#1C2522', .2, .4)); visor.position.set(0, 0, .36); head.add(visor);
    const eyeM = new THREE.MeshBasicMaterial({ color: '#E9D8A6' }); const eyes: THREE.Mesh[] = [];
    [-.16, .16].forEach(x => { const e = new THREE.Mesh(new THREE.CircleGeometry(.07, 24), eyeM); e.position.set(x, .01, .39); head.add(e); eyes.push(e); });
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .25), gold); antenna.position.y = .45; head.add(antenna); const tip = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), olive); tip.position.y = .6; head.add(tip);
    const arms: THREE.Group[] = [];
    [-1, 1].forEach(s => { const a = new THREE.Group(); a.position.set(s * .62, .1, 0); const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .38, 6, 12), pearl); arm.position.y = -.25; a.add(arm); const cuff = new THREE.Mesh(new THREE.TorusGeometry(.1, .02, 8, 24), gold); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.1; a.add(cuff); robot.add(a); arms.push(a); });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.7, .02, 8, 64), gold); ring.rotation.x = Math.PI / 2; ring.position.y = -.95; robot.add(ring);
    camera.position.set(0, .4, 3.4); controls.target.set(0, .2, 0); controls.enableZoom = false; controls.enablePan = false; controls.minPolarAngle = controls.maxPolarAngle = Math.PI / 2.2;
    let state: RobotState = 'greet'; let since = 0;
    handle.setState = s => { state = s; since = 0; eyeM.color.set(s === 'listen' ? '#9ED6A8' : s === 'think' ? '#A7C7E7' : '#E9D8A6'); ctx.invalidate(); };
    ctx.onFrame((dt, t) => {
      since += dt;
      robot.position.y = ctx.reducedMotion ? 0 : Math.sin(t * 1.6) * .06;
      ring.scale.setScalar(1 + (ctx.reducedMotion ? 0 : Math.sin(t * 1.6) * .05));
      arms[1].rotation.z = state === 'greet' && since < 2.4 ? -2.4 + Math.sin(since * 9) * .35 : THREE.MathUtils.lerp(arms[1].rotation.z, 0, .1);
      arms[0].rotation.z = state === 'speak' ? Math.sin(t * 4) * .2 : THREE.MathUtils.lerp(arms[0].rotation.z, 0, .1);
      head.rotation.z = state === 'think' ? Math.sin(t * 2) * .12 : state === 'listen' ? .12 : THREE.MathUtils.lerp(head.rotation.z, 0, .1);
      head.rotation.y = Math.sin(t * .7) * .15;
      const blink = (t % 4) < .12 ? .1 : 1; eyes.forEach(e => e.scale.set(1, state === 'speak' ? .6 + Math.abs(Math.sin(t * 12)) * .5 : state === 'think' ? .4 : blink, 1));
      tip.scale.setScalar(state === 'listen' ? 1 + Math.abs(Math.sin(t * 6)) * .6 : 1);
      if (state === 'greet' && since > 2.6) state = 'idle';
      return !ctx.reducedMotion || state !== 'idle';
    });
  };
}
