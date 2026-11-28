'use client';
import {useRef, type RefObject} from 'react';
import {ensureGsap, gsap, MOTION_OK, useGSAP} from './gsap';
import {motionTokens as m} from './motion-tokens';

/**
 * محوّل المعرض الحي (الصور الثلاث المتداخلة). يحافظ على التكوين الأصلي ويضيف:
 * - دخول متتابع للبطاقات الجديدة عند تبديل الخدمة (بديل حركة CSS السابقة pfIn بالقيم نفسها تقريبًا).
 * - خروج للبطاقات السابقة: نسخة غير تفاعلية مخفية عن قارئ الشاشة تتلاشى تحت البطاقات الجديدة ثم تُحذف.
 * - التبديل السريع: إن بدأ تبديل قبل اكتمال الدخول السابق تُلغى الحركات الجارية ويُتخطى الخروج، فلا تتراكم البطاقات.
 * التحميل الأول وتقليل الحركة: لا حركة، والتبديل فوري. التحسين البصري النهائي في المرحلة 09.
 */
export function useStackedGallery(stageRef: RefObject<HTMLElement | null>, activeKey: string, contentKey: string) {
  const snapshot = useRef<HTMLElement | null>(null);
  const shownKey = useRef(activeKey);
  const entering = useRef(false);
  useGSAP(() => {
    ensureGsap();
    const stage = stageRef.current;
    const live = stage?.querySelector<HTMLElement>('.pf-showcase-cards');
    if (!live) return;
    const takeSnapshot = () => { snapshot.current = live.cloneNode(true) as HTMLElement; };
    const switched = shownKey.current !== activeKey;
    shownKey.current = activeKey;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Only the language or content changed (same service): refresh the snapshot, no animation.
      if (!switched) { takeSnapshot(); return; }
      const interrupted = entering.current;
      stage!.querySelectorAll('.pf-showcase-ghost').forEach(node => node.remove());
      const timeline = gsap.timeline({onComplete: () => { entering.current = false; takeSnapshot(); }});
      entering.current = true;
      const ghost = !interrupted ? snapshot.current : null;
      snapshot.current = null;
      if (ghost) {
        ghost.className = 'pf-showcase-ghost';
        ghost.removeAttribute('data-motion');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        ghost.querySelectorAll('.pf-showcase-card').forEach(card => { card.classList.replace('pf-showcase-card', 'pf-showcase-ghost-card'); card.removeAttribute('href'); });
        // Only the visuals exit: captions of the old cards would overlap the new captions and the service button.
        ghost.querySelectorAll('.pf-showcase-empty, .pf-showcase-ghost-card > span').forEach(node => node.remove());
        live.insertBefore(ghost, live.firstChild); // not prepend(): Cloudflare worker types shadow the DOM signature
        timeline.to(ghost.children, {autoAlpha: 0, y: -16, scale: 0.97, duration: m.duration.transition, stagger: m.stagger.tight, ease: m.ease.inOut, onComplete: () => ghost.remove()}, 0);
      }
      const cards = live.querySelectorAll(':scope > .pf-showcase-card, :scope > .pf-showcase-empty');
      timeline.from(cards, {autoAlpha: 0, y: 30, scale: 0.96, duration: m.duration.reveal, stagger: m.stagger.standard, ease: m.ease.emphasis}, ghost ? m.stagger.standard : 0);
      return () => { stage!.querySelectorAll('.pf-showcase-ghost').forEach(node => node.remove()); };
    });
    return () => mm.revert();
  }, {scope: stageRef, dependencies: [activeKey, contentKey], revertOnUpdate: true});
}
