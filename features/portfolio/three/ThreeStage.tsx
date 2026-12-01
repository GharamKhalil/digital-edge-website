'use client';
// Shared Three.js stage for every portfolio demo: renderer, camera, orbit controls, picking,
// resize handling, render-on-demand when idle, reduced-motion support and a WebGL fallback.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useSite } from '../../../shared/site/LanguageProvider';

export type StageContext = {
  THREE: typeof THREE;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  reducedMotion: boolean;
  /** Register a per-frame callback; return true while it still animates. */
  onFrame: (fn: (dt: number, t: number) => boolean | void) => () => void;
  /** Objects that can be clicked/tapped; handler receives the hit object (walks up to a named ancestor). */
  pickable: THREE.Object3D[];
  onPick: (fn: (obj: THREE.Object3D | null, point: THREE.Vector3 | null) => void) => void;
  invalidate: () => void;
  /** Smoothly move camera and target. */
  flyTo: (position: THREE.Vector3, target: THREE.Vector3, ms?: number) => void;
  canvas: HTMLCanvasElement;
};

export type StageBuild = (ctx: StageContext) => void | (() => void);

export function ThreeStage({ build, className = '', label, fallback, deps = [] }: {
  build: StageBuild; className?: string; label: string; fallback?: React.ReactNode; deps?: unknown[];
}) {
  const { t } = useSite();
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { queueMicrotask(() => setFailed(true)); return; }
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width: 640px)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 2));
    renderer.shadowMap.enabled = !lowPower;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-label', label);
    canvas.setAttribute('role', 'img');
    canvas.style.touchAction = 'none';
    el.appendChild(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    camera.position.set(8, 6, 10);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    const frames = new Set<(dt: number, t: number) => boolean | void>();
    const pickHandlers: ((obj: THREE.Object3D | null, p: THREE.Vector3 | null) => void)[] = [];
    const pickable: THREE.Object3D[] = [];
    let raf = 0, dirty = true, last = performance.now(), visible = true;
    const invalidate = () => { dirty = true; if (!raf) raf = requestAnimationFrame(loop); };
    function loop(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      let animating = controls.update();
      frames.forEach(fn => { if (fn(dt, now / 1000)) animating = true; });
      if (dirty || animating) { renderer.render(scene, camera); dirty = false; }
      if (animating) raf = requestAnimationFrame(loop);
    }
    controls.addEventListener('change', invalidate);
    const resize = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1;
      renderer.setSize(w, h, false); canvas.style.width = '100%'; canvas.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix(); invalidate();
    };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) invalidate(); }); io.observe(el);
    const onVis = () => { if (!document.hidden) { last = performance.now(); invalidate(); } };
    document.addEventListener('visibilitychange', onVis);
    // picking: distinguish click from drag
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let down: { x: number; y: number } | null = null;
    const pd = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const pu = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || !pickHandlers.length) { down = null; return; }
      down = null;
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(pickable, true).find(h => h.object.visible);
      let obj: THREE.Object3D | null = hit ? hit.object : null;
      while (obj && !obj.userData.pick && obj.parent) obj = obj.parent;
      pickHandlers.forEach(fn => fn(obj && obj.userData.pick ? obj : null, hit ? hit.point : null));
      invalidate();
    };
    canvas.addEventListener('pointerdown', pd); canvas.addEventListener('pointerup', pu);
    let flight: ((dt: number) => boolean) | null = null;
    const flyTo = (pos: THREE.Vector3, target: THREE.Vector3, ms = 900) => {
      const p0 = camera.position.clone(), t0 = controls.target.clone(); let k = 0;
      if (reducedMotion) { camera.position.copy(pos); controls.target.copy(target); invalidate(); return; }
      flight = dt => { k = Math.min(1, k + dt * 1000 / ms); const e = 1 - Math.pow(1 - k, 3); camera.position.lerpVectors(p0, pos, e); controls.target.lerpVectors(t0, target, e); if (k >= 1) flight = null; return k < 1; };
      invalidate();
    };
    frames.add(dt => flight ? flight(dt) : false);
    const ctx: StageContext = {
      THREE, scene, camera, renderer, controls, reducedMotion, pickable, canvas, invalidate, flyTo,
      onFrame: fn => { frames.add(fn); invalidate(); return () => { frames.delete(fn); }; },
      onPick: fn => { pickHandlers.push(fn); },
    };
    let cleanup: void | (() => void);
    try { cleanup = build(ctx); } catch (error) { console.warn('3D stage fallback', error); queueMicrotask(() => setFailed(true)); }
    invalidate();
    const lost = (e: Event) => { e.preventDefault(); setFailed(true); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointerdown', pd); canvas.removeEventListener('pointerup', pu); canvas.removeEventListener('webglcontextlost', lost);
      if (typeof cleanup === 'function') cleanup();
      controls.dispose();
      scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose(); });
      renderer.dispose(); canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <div ref={host} className={'three-stage-host ' + className}>
    {failed && <div className="three-fallback" role="status">{fallback ?? t('portfolio.pages.threeUnavailable')}</div>}
  </div>;
}

/** Simple helpers for procedural geometry. */
export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
export function std(color: string | number, roughness = 0.7, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
/** Procedural canvas texture (marble/wood/stone/fabric) — PBR-style albedo + roughness variation without external files. */
export function proceduralTexture(kind: 'marble' | 'wood' | 'stone' | 'fabric' | 'tile', base: string, vein = '#ffffff', repeat = 2) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (kind === 'marble') { g.strokeStyle = vein; g.globalAlpha = .35; for (let i = 0; i < 14; i++) { g.lineWidth = rnd() * 2 + .4; g.beginPath(); let x = rnd() * 256, y = 0; g.moveTo(x, y); while (y < 256) { x += (rnd() - .5) * 30; y += 12; g.lineTo(x, y); } g.stroke(); } }
  if (kind === 'wood') { g.strokeStyle = vein; g.globalAlpha = .25; for (let y = 0; y < 256; y += 3) { g.lineWidth = rnd() * 1.5; g.beginPath(); g.moveTo(0, y + Math.sin(y) * 2); g.bezierCurveTo(80, y + rnd() * 6, 170, y - rnd() * 6, 256, y); g.stroke(); } g.globalAlpha = .4; g.fillStyle = vein; for (let i = 0; i < 64; i++) g.fillRect(0, i * 64 % 256, 256, 1); }
  if (kind === 'stone') { for (let i = 0; i < 2200; i++) { g.globalAlpha = rnd() * .18; g.fillStyle = rnd() > .5 ? vein : '#000'; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } }
  if (kind === 'fabric') { g.globalAlpha = .12; g.strokeStyle = vein; for (let i = 0; i < 256; i += 2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }
  if (kind === 'tile') { g.strokeStyle = vein; g.globalAlpha = .6; g.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat, repeat); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
export { THREE };
