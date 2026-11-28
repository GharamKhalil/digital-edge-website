'use client';
import {useRef, type ReactElement, type ReactNode} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ensureGsap, FINE_POINTER_DESKTOP, gsap, MOTION_OK, useGSAP} from './gsap';
import {motionTokens as m} from './motion-tokens';
import {settleOnTime} from './settle';
import {isBelowRevealPoint, useMountedOnClient} from './use-motion';

// حركات التمرير: كشف مرة واحدة، تتابع، كشف صورة، وحركة موازية خفيفة. لا تحكّم في التمرير نفسه (no scroll hijacking).
// العنصر الظاهر عند التحميل الأول لا يُخفى؛ يُخفى فقط ما زال تحت الشاشة، ثم يُكشف عند الوصول إليه.

/** كشف مرة واحدة عند الوصول إلى القسم. stagger يكشف العناصر الأبناء بالتتابع. */
export function ScrollReveal({children, stagger = false, className, as: Tag = 'div'}:
  {children: ReactNode; stagger?: boolean; className?: string; as?: 'div' | 'section' | 'ul' | 'ol'}) {
  const ref = useRef<HTMLDivElement>(null);
  const mountedOnClient = useMountedOnClient();
  useGSAP(() => {
    ensureGsap(ScrollTrigger);
    const element = ref.current;
    if (!element) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const below = isBelowRevealPoint(element);
      if (!below && !mountedOnClient) return;
      const targets = stagger ? Array.from(element.children) : [element];
      const tween = gsap.from(targets, {autoAlpha: 0, y: m.distance.reveal, duration: m.duration.reveal, ease: m.ease.out, stagger: stagger ? m.stagger.standard : 0, paused: below});
      // موعد نهائي بالزمن الحقيقي (animations/settle.ts): المحتوى المخفي لا يبقى مخفيًا إن تأخرت الإطارات.
      let cancelSettle = below ? null : settleOnTime(tween);
      if (below) ScrollTrigger.create({trigger: element, start: m.revealStart, once: true, onEnter: () => { tween.play(); cancelSettle = settleOnTime(tween); }});
      return () => cancelSettle?.();
    });
    return () => mm.revert();
  }, {scope: ref});
  return <Tag ref={ref as never} className={className} data-motion="reveal">{children}</Tag>;
}

/** تتابع ظهور عناصر قائمة أو شبكة (اسم مختصر لـ ScrollReveal مع stagger). */
export function Stagger(props: {children: ReactNode; className?: string; as?: 'div' | 'section' | 'ul' | 'ol'}) {
  return <ScrollReveal {...props} stagger />;
}

/** كشف صورة بقناع من الأسفل مع تصغير خفيف للصورة. الصورة نفسها تبقى في الصفحة من البداية (للتحميل وSEO). */
export function ImageReveal({children, className}: {children: ReactElement; className?: string}) {
  const ref = useRef<HTMLDivElement>(null);
  const mountedOnClient = useMountedOnClient();
  useGSAP(() => {
    ensureGsap(ScrollTrigger);
    const element = ref.current;
    if (!element) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const below = isBelowRevealPoint(element);
      if (!below && !mountedOnClient) return;
      const timeline = gsap.timeline({paused: below, defaults: {duration: m.duration.long, ease: m.ease.emphasis}})
        .from(element, {clipPath: 'inset(100% 0% 0% 0%)'}, 0)
        .from(element.firstElementChild, {scale: 1.08}, 0);
      if (below) ScrollTrigger.create({trigger: element, start: m.revealStart, once: true, onEnter: () => timeline.play()});
    });
    return () => mm.revert();
  }, {scope: ref});
  return <div ref={ref} className={'motion-image-reveal' + (className ? ' ' + className : '')} data-motion="image-reveal">{children}</div>;
}

/** حركة موازية خفيفة مرتبطة بالتمرير، على الكمبيوتر بفأرة فقط. لا تُخفي شيئًا ولا تغيّر التخطيط (transform فقط). */
export function Parallax({children, amount = m.distance.parallax, className}: {children: ReactNode; amount?: number; className?: string}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    ensureGsap(ScrollTrigger);
    const element = ref.current;
    if (!element) return;
    const mm = gsap.matchMedia();
    mm.add(FINE_POINTER_DESKTOP, () => {
      gsap.fromTo(element, {y: amount}, {y: -amount, ease: 'none', scrollTrigger: {trigger: element, start: 'top bottom', end: 'bottom top', scrub: true}});
    });
    return () => mm.revert();
  }, {scope: ref});
  return <div ref={ref} className={className} data-motion="parallax">{children}</div>;
}
