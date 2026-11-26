'use client';
import { Move, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { brand } from '../../config/brand';
import { useSite } from '../site/Site';
/** A small real WebGL scene: independent geometry, drag rotation and theme-driven materials. */
export default function DigitalScene() {
  const { t } = useSite();
  const canvas = useRef<HTMLCanvasElement>(null);
  const angles = useRef({ x: -.15, y: -.3 });
  const [failed, setFailed] = useState(false);
  const [preset, setPreset] = useState(0);
  const [fallbackRotation, setFallbackRotation] = useState(0);
  const invalidate = useRef<() => void>(() => { });
  const scene = useRef(0);
  useEffect(() => { scene.current = preset; invalidate.current(); }, [preset]);
  useEffect(() => {
    const c = canvas.current;
    if (!c)
      return;
    const gl = c.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) {
      setFailed(true);
      return;
    }
    const vs = `attribute vec3 position; attribute vec3 normal; uniform mat4 model; uniform mat4 view; varying mediump vec3 n; void main(){n=mat3(model)*normal; gl_Position=view*model*vec4(position,1.);}`;
    const fs = `precision mediump float; varying mediump vec3 n; uniform vec3 color;void main(){float light=.52+.48*max(0.,dot(normalize(n),normalize(vec3(-.5,.9,1.))));gl_FragColor=vec4(color*light,1.);}`;
    function shader(type: number, src: string) {
      const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS))
        throw Error(gl!.getShaderInfoLog(s) || 'Shader'); return s;
    }
    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw Error(gl.getProgramInfoLog(program) || 'Link');
    }
    catch (e) {
      console.warn('Digital scene fallback', e);
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const faces = [[[0, 0, 1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[0, 0, -1], [1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[1, 0, 0], [1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, 0, 0], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[0, 1, 0], [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[0, -1, 0], [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]];
    const vertices: number[] = [], normals: number[] = [];
    for (const f of faces)
      for (const idx of [1, 2, 3, 1, 3, 4]) {
        vertices.push(...f[idx]);
        normals.push(...f[0]);
      }
    const buffers: WebGLBuffer[] = [];
    for (const [name, data] of [['position', vertices], ['normal', normals]] as [
      string,
      number[]
    ][]) {
      const b = gl.createBuffer()!;
      buffers.push(b);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 0, 0);
    }
    const mu = gl.getUniformLocation(program, 'model'), vu = gl.getUniformLocation(program, 'view'), cu = gl.getUniformLocation(program, 'color');
    function rgb(hex: string) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); }
    const colors = [rgb(brand.colors.navy), rgb(brand.colors.accent), rgb(brand.colors.white), rgb(brand.colors.silver)];
    function matrix(sx: number, sy: number, sz: number, tx: number, ty: number, tz: number, ax: number, ay: number) { const cx = Math.cos(ax), s = Math.sin(ax), cy = Math.cos(ay), sny = Math.sin(ay); return new Float32Array([cy * sx, s * sny * sx, -cx * sny * sx, 0, 0, cx * sy, s * sy, 0, sny * sz, -s * cy * sz, cx * cy * sz, 0, cy * tx + sny * tz, s * sny * tx + cx * ty - s * cy * tz, -cx * sny * tx + s * ty + cx * cy * tz, 1]); }
    const boxes = (variant: number) => variant === 0 ? [[1.6, 1, .1, 0, .2, 0, 0], [1.45, .76, .04, 0, .26, .14, 2], [.45, .08, .02, -.7, .65, .2, 1], [.7, .045, .02, -.45, .4, .2, 0], [.6, .035, .02, -.55, .2, .2, 3], [.4, .14, .03, -.7, -.2, .2, 1], [.38, .23, .03, .75, .25, .2, 1], [.45, .9, .12, 1.5, -.1, .6, 0], [.36, .75, .04, 1.5, -.1, .75, 2], [.22, .1, .02, 1.5, -.55, .81, 1], [.1, .35, .1, 0, -1, 0, 3], [.7, .05, .35, 0, -1.35, 0, 3]] : variant === 1 ? [[1.5, 1, .1, 0, 0, 0, 0], [1.35, .82, .03, 0, 0, .13, 2], [.18, .35, .04, -.65, -.25, .2, 1], [.18, .5, .04, -.18, -.1, .2, 1], [.18, .65, .04, .3, .05, .2, 1], [.4, .07, .02, .65, .6, .2, 0], [.35, .045, .02, .65, .4, .2, 3], [.4, .08, .02, .65, -.55, .2, 0]] : [[.5, .5, .5, 0, 0, 0, 1], [.35, .35, .16, -1.5, .55, 0, 0], [.35, .35, .16, 1.5, .55, 0, 0], [.35, .35, .16, 0, -1.3, 0, 0], [.6, .04, .04, -.8, .1, 0, 3], [.6, .04, .04, .8, .1, 0, 3], [.04, .6, .04, 0, -.75, 0, 3]];
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    let frame = 0;
    let visible = false;
    let lost = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduce = motion.matches;
    function schedule() {
      if (!frame && !lost && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function visibility() {
      if (document.hidden || !visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      else
        schedule();
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); });
    observer.observe(c);
    const resized = new ResizeObserver(schedule);
    resized.observe(c);
    const preference = () => { reduce = motion.matches; schedule(); };
    motion.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    invalidate.current = schedule;
    function draw(time: number) {
      frame = 0; if (lost || !visible || document.hidden)
        return; const ratio = Math.min(devicePixelRatio, 1.5), w = c!.clientWidth, h = c!.clientHeight; if (!w || !h)
        return; const width = Math.round(w * ratio), height = Math.round(h * ratio); if (c!.width !== width || c!.height !== height) {
          c!.width = width;
          c!.height = height;
          gl!.viewport(0, 0, c!.width, c!.height);
        } gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT); const aspect = w / h; const f = 2.5; gl!.uniformMatrix4fv(vu, false, new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, -1, -1, 0, 0, 5.8, 6])); const y = angles.current.y + (reduce ? 0 : Math.sin(time * .00035) * .08); for (const b of boxes(scene.current)) {
          gl!.uniformMatrix4fv(mu, false, matrix(b[0], b[1], b[2], b[3], b[4], b[5], angles.current.x, y));
          gl!.uniform3fv(cu, colors[b[6]]);
          gl!.drawArrays(gl!.TRIANGLES, 0, 36);
        } if (!reduce)
        schedule();
    }
    const contextLost = (e: Event) => { e.preventDefault(); lost = true; setFailed(true); };
    c.addEventListener('webglcontextlost', contextLost);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resized.disconnect(); motion.removeEventListener('change', preference); document.removeEventListener('visibilitychange', visibility); invalidate.current = () => { }; c.removeEventListener('webglcontextlost', contextLost); buffers.forEach(b => gl.deleteBuffer(b)); gl.deleteProgram(program); };
  }, []);
  const drag = useRef<{
    x: number;
    y: number;
  } | null>(null);
  return <div className="three-lab">
    <div className="three-stage">
      {failed ? <img width={1200} height={900} style={{ transform: `perspective(900px) rotateY(${fallbackRotation}deg)` }} src={['/assets/hero.webp', '/assets/systems.webp', '/assets/ai.webp'][preset]} alt={t('واجهات رقمية — عرض مبسّط', 'Digital interfaces — simplified view')} /> : <canvas ref={canvas} aria-label={t('مجسّم ثلاثي الأبعاد. اسحب لتدويره، أو استخدم أزرار الاتجاه.', '3D model. Drag to rotate, or use direction controls.')} onPointerDown={e => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => {
        if (!drag.current)
          return; angles.current.y += (e.clientX - drag.current.x) * .008; angles.current.x = Math.max(-.8, Math.min(.8, angles.current.x + (e.clientY - drag.current.y) * .006)); drag.current = { x: e.clientX, y: e.clientY }; invalidate.current();
      }} onPointerUp={() => drag.current = null} onPointerCancel={() => drag.current = null} />}
      <small>
        <Move size={13} />
        {failed ? t('عرض مبسّط متاح لهذا الجهاز', 'Simplified view for this device') : t('اسحب لتدوير المجسّم', 'Drag to rotate the model')}
      </small>
    </div>
    <div className="three-toolbar">
      <div className="pills">
        {[t('موقع وتطبيق', 'Web & mobile'), t('نظام أعمال', 'Business system'), t('ربط وأتمتة', 'Automation')].map((x, i) => <button key={i} aria-pressed={preset === i} className={preset === i ? 'active' : ''} onClick={() => setPreset(i)}>
          {x}
        </button>)}
      </div>
      <div className="demo-controls">
        <button className="icon-button" aria-label={t('تدوير لليسار', 'Rotate left')} onClick={() => { angles.current.y -= .3; setFallbackRotation(r => r - 10); invalidate.current(); }}>←</button>
        <button className="icon-button" aria-label={t('تدوير لليمين', 'Rotate right')} onClick={() => { angles.current.y += .3; setFallbackRotation(r => r + 10); invalidate.current(); }}>→</button>
        <button className="icon-button" aria-label={t('إعادة ضبط المجسم', 'Reset model')} onClick={() => { angles.current = { x: -.15, y: -.3 }; setFallbackRotation(0); invalidate.current(); }}>
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  </div>;
}
