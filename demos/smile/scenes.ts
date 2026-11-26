// Procedural dental anatomy for Smile Clinic — upper and lower arches, selectable teeth,
// and animated procedure explainers (implant, braces, whitening, filling). Illustrative only.
import * as THREE from 'three';
import { std, type StageContext } from '../../features/portfolio/three/ThreeStage';

export type ToothType = 'incisor' | 'canine' | 'premolar' | 'molar';
export type ToothInfo = { fdi: number; type: ToothType; jaw: 'upper' | 'lower'; side: 'right' | 'left' };

/** FDI numbering: quadrant 1 upper-right, 2 upper-left, 3 lower-left, 4 lower-right; position 1 (central) → 8 (wisdom). */
export function toothList(): ToothInfo[] {
  const out: ToothInfo[] = [];
  for (const q of [1, 2, 3, 4]) for (let i = 1; i <= 8; i++) out.push({ fdi: q * 10 + i, type: i <= 2 ? 'incisor' : i === 3 ? 'canine' : i <= 5 ? 'premolar' : 'molar', jaw: q <= 2 ? 'upper' : 'lower', side: q === 1 || q === 4 ? 'right' : 'left' });
  return out;
}

function toothGeometry(type: ToothType) {
  // A lathe-like crown + root built from a profile; molars get a wider squashed crown.
  const pts: THREE.Vector2[] = [];
  const w = type === 'molar' ? .52 : type === 'premolar' ? .4 : type === 'canine' ? .3 : .3;
  const crown = type === 'canine' ? .95 : type === 'incisor' ? .85 : .7;
  pts.push(new THREE.Vector2(0, -1.25)); pts.push(new THREE.Vector2(w * .25, -1.1)); pts.push(new THREE.Vector2(w * .55, -.4)); pts.push(new THREE.Vector2(w * .78, 0));
  pts.push(new THREE.Vector2(w, crown * .45)); pts.push(new THREE.Vector2(w * .92, crown * .85)); pts.push(new THREE.Vector2(w * .5, crown)); pts.push(new THREE.Vector2(0, crown * (type === 'canine' ? 1.08 : .96)));
  const g = new THREE.LatheGeometry(pts, 18);
  if (type === 'incisor') g.scale(1, 1, .55); if (type === 'canine') g.scale(1, 1, .75); if (type === 'molar') g.scale(1.05, 1, .95);
  g.computeVertexNormals();
  return g;
}

function archPoint(i: number, jaw: 'upper' | 'lower', side: 'right' | 'left') {
  // parabola-like dental arch; i = 1..8 from midline
  const s = side === 'right' ? -1 : 1; const tt = (i - .5) / 8;
  const x = s * (Math.sin(tt * Math.PI * .5) * 2.3 + tt * .3); const z = 2.1 - Math.pow(tt, 1.6) * 3.6;
  return new THREE.Vector3(x * (jaw === 'lower' ? .93 : 1), 0, z * (jaw === 'lower' ? .95 : 1));
}

export type JawHandle = { select?: (fdi: number | null) => void; setOpen?: (v: number) => void; show?: (jaw: 'both' | 'upper' | 'lower') => void; setShade?: (hex: string) => void; highlightType?: (t: ToothType | null) => void; reset?: () => void };
export function jawScene(handle: JawHandle, onTooth: (fdi: number | null) => void) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    scene.background = new THREE.Color('#EAF5FB');
    scene.add(new THREE.HemisphereLight('#ffffff', '#b8d8e6', 1.3));
    const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(3, 6, 6); scene.add(key);
    const rim = new THREE.DirectionalLight('#9fe3df', 1.2); rim.position.set(-5, 2, -4); scene.add(rim);
    const enamel = std('#F4F1E8', .28, 0, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: .02 });
    const gumM = std('#E89AA3', .55, 0, { transparent: true, opacity: .96 });
    const upper = new THREE.Group(), lower = new THREE.Group(); scene.add(upper, lower);
    upper.position.y = .95;
    const pivot = new THREE.Group(); pivot.position.set(0, -.2, -1.8); scene.add(pivot); scene.remove(lower); pivot.add(lower); lower.position.set(0, -.75, 1.8);
    const meshes = new Map<number, THREE.Mesh>();
    const geos: Record<ToothType, THREE.BufferGeometry> = { incisor: toothGeometry('incisor'), canine: toothGeometry('canine'), premolar: toothGeometry('premolar'), molar: toothGeometry('molar') };
    toothList().forEach(info => {
      const i = info.fdi % 10; const p = archPoint(i, info.jaw, info.side);
      const m = new THREE.Mesh(geos[info.type], enamel.clone()); m.position.copy(p);
      const next = archPoint(Math.min(8.5, i + .5), info.jaw, info.side); m.lookAt(new THREE.Vector3(next.x, p.y, next.z)); m.rotateY(Math.PI / 2);
      if (info.jaw === 'upper') m.rotateX(Math.PI);
      m.scale.setScalar(i === 8 ? .85 : 1); m.userData.pick = info.fdi; m.castShadow = true;
      (info.jaw === 'upper' ? upper : lower).add(m); meshes.set(info.fdi, m); ctx.pickable.push(m);
    });
    // gums: tube along the arch
    (['upper', 'lower'] as const).forEach(jaw => {
      const pts: THREE.Vector3[] = []; for (let k = 8; k >= 1; k -= .5) pts.push(archPoint(k, jaw, 'right')); for (let k = .5; k <= 8; k += .5) pts.push(archPoint(k, jaw, 'left'));
      const curve = new THREE.CatmullRomCurve3(pts); const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .42, 14, false), gumM); tube.scale.y = .9;
      tube.position.y = jaw === 'upper' ? .4 : -.4; (jaw === 'upper' ? upper : lower).add(tube);
      const palate = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), gumM); palate.rotation.x = Math.PI / 2; palate.scale.set(1, .9, 1); palate.position.set(0, jaw === 'upper' ? .75 : -.75, -.4); (jaw === 'upper' ? upper : lower).add(palate);
    });
    let selected: number | null = null; let shade = '#F4F1E8'; let typeHi: ToothType | null = null;
    const paint = () => { meshes.forEach((m, fdi) => { const mat = m.material as THREE.MeshStandardMaterial; const info = toothList().find(x => x.fdi === fdi)!; mat.color.set(fdi === selected ? '#7FE0D8' : typeHi && info.type === typeHi ? '#BFE7F7' : shade); mat.emissive.set(fdi === selected ? '#1B6F6B' : '#000'); mat.emissiveIntensity = fdi === selected ? .35 : 0; }); ctx.invalidate(); };
    camera.position.set(0, 3.2, 7.4); controls.target.set(0, 0, 0); controls.minDistance = 3; controls.maxDistance = 14;
    let open = 0, target = 0;
    ctx.onFrame(dt => { if (Math.abs(open - target) < .001) return false; open += (target - open) * Math.min(1, dt * 6); pivot.rotation.x = open * .45; return true; });
    handle.select = fdi => { selected = fdi; paint(); const m = fdi ? meshes.get(fdi) : null; if (m) { const p = new THREE.Vector3(); m.getWorldPosition(p); ctx.flyTo(p.clone().add(new THREE.Vector3(0, p.y > 0 ? 1.6 : -1.2, 3.4)), p); } };
    handle.setOpen = v => { target = v; if (ctx.reducedMotion) { open = v; pivot.rotation.x = v * .45; } ctx.invalidate(); };
    handle.show = j => { upper.visible = j !== 'lower'; lower.visible = j !== 'upper'; ctx.invalidate(); };
    handle.setShade = hex => { shade = hex; paint(); };
    handle.highlightType = tp => { typeHi = tp; paint(); };
    handle.reset = () => { selected = null; typeHi = null; shade = '#F4F1E8'; upper.visible = lower.visible = true; target = 0; paint(); ctx.flyTo(new THREE.Vector3(0, 3.2, 7.4), new THREE.Vector3(0, 0, 0)); onTooth(null); };
    ctx.onPick(o => { const fdi = o ? Number(o.userData.pick) : null; selected = fdi; paint(); onTooth(fdi); });
    paint();
  };
}

export type Procedure = 'implant' | 'braces' | 'whitening' | 'filling';
export type ProcHandle = { setProgress?: (p: number) => void; setProcedure?: (p: Procedure) => void };
/** One stage that renders a short 3D animation for each procedure, driven by progress 0..1. */
export function procedureScene(handle: ProcHandle) {
  return (ctx: StageContext) => {
    const { scene, camera, controls } = ctx;
    scene.background = new THREE.Color('#F2FAFD');
    scene.add(new THREE.HemisphereLight('#ffffff', '#bfe1ec', 1.3)); const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(3, 5, 6); scene.add(key);
    const enamel = std('#F4F1E8', .28); const gum = std('#E89AA3', .55); const bone = std('#EFE2C8', .8, 0, { transparent: true, opacity: .55 }); const titanium = std('#AEB8C2', .25, .95); const wire = std('#C9D3DA', .2, 1);
    const root = new THREE.Group(); scene.add(root);
    const groups: Record<Procedure, THREE.Group> = { implant: new THREE.Group(), braces: new THREE.Group(), whitening: new THREE.Group(), filling: new THREE.Group() };
    Object.values(groups).forEach(g => root.add(g));
    const molarG = toothGeometry('molar'), incG = toothGeometry('incisor');
    // implant: gum block + bone, screw descends, abutment, crown
    { const g = groups.implant; g.add(new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.2, 2), gum).translateY(-.2)); const b = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2, 1.8), bone); b.position.y = -1.8; g.add(b);
      [-1.4, 1.4].forEach(x => { const m = new THREE.Mesh(molarG, enamel); m.position.set(x, .5, 0); m.scale.setScalar(1.6); g.add(m); });
      const screw = new THREE.Group(); const core = new THREE.Mesh(new THREE.CylinderGeometry(.22, .16, 1.8, 20), titanium); screw.add(core);
      for (let k = 0; k < 9; k++) { const th = new THREE.Mesh(new THREE.TorusGeometry(.24, .04, 6, 20), titanium); th.rotation.x = Math.PI / 2; th.position.y = -.8 + k * .2; screw.add(th); }
      screw.name = 'screw'; g.add(screw); const ab = new THREE.Mesh(new THREE.CylinderGeometry(.18, .24, .5, 16), titanium); ab.name = 'abutment'; g.add(ab);
      const crown = new THREE.Mesh(molarG, enamel.clone()); crown.name = 'crown'; crown.scale.setScalar(1.6); g.add(crown); }
    // braces: 6 incisors misaligned → aligned
    { const g = groups.braces; g.add(new THREE.Mesh(new THREE.BoxGeometry(6, .9, 1.4), gum).translateY(1.25));
      for (let k = 0; k < 6; k++) { const t = new THREE.Group(); const m = new THREE.Mesh(incG, enamel); m.rotation.x = Math.PI; m.scale.setScalar(1.3); t.add(m); const br = new THREE.Mesh(new THREE.BoxGeometry(.28, .22, .12), titanium); br.position.set(0, -.25, .3); t.add(br); t.position.x = -2.5 + k; t.userData.k = k; t.name = 'tooth'; g.add(t); }
      const w = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 5.6, 8), wire); w.rotation.z = Math.PI / 2; w.position.set(0, -.25, .38); w.name = 'wire'; g.add(w); }
    // whitening: 4 front teeth change shade with light
    { const g = groups.whitening; g.add(new THREE.Mesh(new THREE.BoxGeometry(4.6, .9, 1.4), gum).translateY(1.25));
      for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(incG, std('#D9C79E', .3)); m.rotation.x = Math.PI; m.scale.setScalar(1.4); m.position.x = -1.5 + k; m.name = 'shade'; g.add(m); }
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.6, .25, .5), std('#2FB3B0', .3, 0, { emissive: new THREE.Color('#5CE1E6'), emissiveIntensity: 0 })); lamp.position.set(0, -.6, 2.2); lamp.name = 'lamp'; g.add(lamp); }
    // filling: molar with cavity that fills
    { const g = groups.filling; const m = new THREE.Mesh(molarG, enamel); m.scale.setScalar(2.4); g.add(m);
      const cavity = new THREE.Mesh(new THREE.SphereGeometry(.4, 20, 14), std('#5A4630', .8)); cavity.position.set(.15, 2.05, .1); cavity.scale.set(1, .45, 1); cavity.name = 'cavity'; g.add(cavity);
      const fill = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 14), std('#F6F3EA', .2)); fill.position.copy(cavity.position); fill.scale.set(1, .48, 1); fill.name = 'fill'; g.add(fill);
      const light = new THREE.Mesh(new THREE.ConeGeometry(.35, 1.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#7AD7F0', transparent: true, opacity: 0, side: THREE.DoubleSide })); light.position.set(.15, 3.1, .1); light.rotation.x = Math.PI; light.name = 'cure'; g.add(light); }
    let proc: Procedure = 'implant'; let progress = 0;
    const apply = () => {
      Object.entries(groups).forEach(([k, g]) => g.visible = k === proc); const p = progress; const g = groups[proc];
      const ease = (a: number, b: number) => THREE.MathUtils.smoothstep(p, a, b);
      if (proc === 'implant') { const s = g.getObjectByName('screw')!; s.position.y = THREE.MathUtils.lerp(2.4, -1.4, ease(0, .45)); s.rotation.y = ease(0, .45) * 12; const ab = g.getObjectByName('abutment')!; ab.visible = p > .5; ab.position.y = THREE.MathUtils.lerp(1.2, -.25, ease(.5, .65)); const c = g.getObjectByName('crown')!; c.visible = p > .68; c.position.y = THREE.MathUtils.lerp(2.6, .5, ease(.68, 1)); }
      if (proc === 'braces') { g.children.filter(c => c.name === 'tooth').forEach(t => { const k = t.userData.k as number; const mis = [[.25, .3], [-.2, -.35], [.3, .2], [-.15, .4], [.2, -.3], [-.3, .25]][k]; const a = 1 - ease(.15, 1); t.position.z = mis[0] * a; t.rotation.y = mis[1] * a; }); g.getObjectByName('wire')!.visible = p > .08; }
      if (proc === 'whitening') { const c = new THREE.Color('#D9C79E').lerp(new THREE.Color('#FAF8F2'), ease(.1, .95)); g.children.filter(x => x.name === 'shade').forEach(m => ((m as THREE.Mesh).material as THREE.MeshStandardMaterial).color.copy(c)); ((g.getObjectByName('lamp') as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = p > .05 && p < .97 ? 1.4 : 0; }
      if (proc === 'filling') { const cav = g.getObjectByName('cavity')!; cav.visible = p < .35; const f = g.getObjectByName('fill')!; f.visible = p >= .35; f.scale.setScalar(1); f.scale.set(ease(.35, .7), .48 * ease(.35, .7), ease(.35, .7)); ((g.getObjectByName('cure') as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = p > .72 && p < .95 ? .45 : 0; }
      ctx.invalidate();
    };
    camera.position.set(0, 2.2, 8); controls.target.set(0, .3, 0); controls.minDistance = 4; controls.maxDistance = 14;
    handle.setProgress = v => { progress = v; apply(); };
    handle.setProcedure = v => { proc = v; apply(); };
    apply();
  };
}
