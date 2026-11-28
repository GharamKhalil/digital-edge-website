'use client';
import {useRef, type ReactNode} from 'react';
import {ensureGsap, FINE_POINTER_DESKTOP, gsap, MOTION_OK, useGSAP} from './gsap';
import {motionTokens as m} from './motion-tokens';
import {useMountedOnClient} from './use-motion';

/**
 * زر مغناطيسي: ينجذب قليلًا نحو المؤشر (حتى distance.magnetic بكسل). على الكمبيوتر بفأرة فقط؛
 * لا أثر له على اللمس ولا مع تقليل الحركة. يغلف زرًا أو رابطًا موجودًا ولا يغيّر وظيفته أو تركيزه.
 */
export function MagneticButton({children, strength = 0.25}: {children: ReactNode; strength?: number}) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP((context, contextSafe) => {
    ensureGsap();
    const element = ref.current;
    if (!element || !contextSafe) return;
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER_DESKTOP, () => {
      const x = gsap.quickTo(element, 'x', {duration: m.duration.transition, ease: m.ease.out});
      const y = gsap.quickTo(element, 'y', {duration: m.duration.transition, ease: m.ease.out});
      const max = m.distance.magnetic;
      const move = contextSafe((event: PointerEvent) => {
        const box = element.getBoundingClientRect();
        x(gsap.utils.clamp(-max, max, (event.clientX - box.left - box.width / 2) * strength));
        y(gsap.utils.clamp(-max, max, (event.clientY - box.top - box.height / 2) * strength));
      });
      const reset = contextSafe(() => { x(0); y(0); });
      element.addEventListener('pointermove', move);
      element.addEventListener('pointerleave', reset);
      return () => { element.removeEventListener('pointermove', move); element.removeEventListener('pointerleave', reset); gsap.set(element, {x: 0, y: 0}); };
    });
    return () => mm.revert();
  }, {scope: ref});
  return <span ref={ref} className="motion-magnetic" data-motion="magnetic">{children}</span>;
}

/**
 * انتقال صفحة: يظهر المحتوى بانزلاق قصير عند الوصول إليه بتنقل داخل الموقع (routeKey يتغير مع المسار).
 * لا يعمل عند التحميل الأول، فلا يتأخر ظهور المحتوى الرئيسي. مطبّق على قشرة الموقع (shared/site/Site.tsx) منذ المرحلة 05.
 */
export function PageTransition({routeKey, children}: {routeKey: string; children: ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const mountedOnClient = useMountedOnClient();
  const firstKey = useRef(routeKey);
  useGSAP(() => {
    ensureGsap();
    const element = ref.current;
    if (!element || (!mountedOnClient && routeKey === firstKey.current)) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => { gsap.from(element, {autoAlpha: 0, y: 12, duration: m.duration.transition, ease: m.ease.out, clearProps: 'all'}); });
    return () => mm.revert();
  }, {scope: ref, dependencies: [routeKey], revertOnUpdate: true});
  return <div ref={ref} data-motion="page">{children}</div>;
}
