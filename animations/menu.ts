'use client';
import {useRef, useState} from 'react';
import {ensureGsap, gsap, MOTION_OK, useGSAP} from './gsap';
import {motionTokens as m} from './motion-tokens';
import {settleOnTime} from './settle';

/** العناصر التي تتتابع داخل لوحة القائمة. اللوحة نفسها تحمل data-menu-panel، فلا تتحرك معها عناصر لوحة متداخلة. */
export const MENU_ITEM = '[data-menu-item]';
const PANEL = '[data-menu-panel]';
// opacity لا autoAlpha: الرابط الأول يستقبل تركيز لوحة المفاتيح أثناء الحركة، وvisibility:hidden يمنع ذلك.
const SHOWN = {opacity: 1, y: 0};
const RESET = 'opacity,transform,clipPath';

/**
 * فتح وإغلاق لوحة قائمة (المرحلة 05): تنكشف اللوحة من حافة الهيدر ثم تتتابع روابطها.
 * - اللوحة تحمل `data-menu-panel` وعناصرها `data-menu-item`.
 * - `shown` يبقي اللوحة في الصفحة حتى تنتهي حركة الإغلاق، ثم تُخفى بسمة hidden (اربطها بـ `hidden={!shown}`).
 * - النقر السريع يلغي الحركة الجارية ويكمل من الموضع الحالي، فلا تتراكم الحركات.
 * - `quiet`: تبديل محتوى لا فتح جديد (الانتقال بين قوائم الكمبيوتر، أو قسم داخل قائمة الجوال):
 *   تتتابع الروابط فقط عند الفتح، والإغلاق فوري.
 * - تقليل الحركة: فتح وإغلاق فوريان دون أي تحويل.
 */
export function useMenuMotion<T extends HTMLElement>(open: boolean, quiet = false) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  // موعد نهائي بالزمن الحقيقي لكل حركة (animations/settle.ts): الإخفاء والإظهار لا يتأخران على جهاز مُجهد.
  const cancelSettle = useRef<(() => void) | null>(null);
  const hidden = useRef(!open);
  useGSAP(() => {
    const panel = ref.current;
    if (!panel || (!open && hidden.current)) return;
    ensureGsap();
    cancelSettle.current?.();
    timeline.current?.kill();
    const items = [...panel.querySelectorAll<HTMLElement>(MENU_ITEM)].filter(item => item.closest(PANEL) === panel);
    const animate = window.matchMedia(MOTION_OK).matches;
    // الإخفاء في DOM لحظة انتهاء الحركة، ثم تلحق حالة React بالقيمة نفسها؛ لا انتظار لرسم React التالي على جهاز مُجهد.
    const done = () => { hidden.current = true; panel.hidden = true; setShown(false); };
    if (open) {
      // done() يكتب hidden في DOM مباشرة؛ إن أُعيد الفتح قبل أن تلحق حالة React فقد ترى React القيمة دون تغيير فلا تكتبها،
      // لذا يُكتب الإظهار هنا أيضًا فتبقى DOM وReact متطابقين (اختبار النقر السريع في WebKit كشف ذلك).
      panel.hidden = false;
      const fromHidden = hidden.current;
      hidden.current = false;
      if (!animate) { gsap.set([panel, ...items], {clearProps: RESET}); return; }
      const tl = gsap.timeline({defaults: {ease: m.ease.out}, onComplete: () => { gsap.set([panel, ...items], {clearProps: RESET}); }});
      if (fromHidden && !quiet) {
        gsap.set(panel, {opacity: 0, clipPath: 'inset(0% 0% 100% 0%)'});
        gsap.set(items, {opacity: 0, y: 10});
        tl.to(panel, {opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: m.duration.transition})
          .to(items, {...SHOWN, duration: m.duration.transition, stagger: m.stagger.tight}, m.duration.instant);
      } else if (fromHidden) {
        gsap.set(panel, {clearProps: RESET});
        gsap.set(items, {opacity: 0, y: 8});
        tl.to(items, {...SHOWN, duration: m.duration.transition, stagger: m.stagger.tight});
      } else {
        // إعادة فتح أثناء الإغلاق: من الموضع الحالي إلى الحالة الكاملة.
        tl.to(panel, {opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: m.duration.interaction})
          .to(items, {...SHOWN, duration: m.duration.interaction}, 0);
      }
      timeline.current = tl;
      cancelSettle.current = settleOnTime(tl);
      return () => cancelSettle.current?.();
    }
    if (!animate || quiet) { gsap.set([panel, ...items], {clearProps: RESET}); done(); return; }
    // قيم الإخفاء تبقى بعد نهاية الحركة حتى تُخفى اللوحة فعلًا (لا وميض قبل سمة hidden)؛ الفتح التالي يبدأ بقيمه.
    const tl = gsap.timeline({defaults: {ease: m.ease.inOut}, onComplete: done})
      .to(items, {opacity: 0, y: -4, duration: m.duration.instant})
      .to(panel, {opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', duration: m.duration.interaction}, 0.04);
    timeline.current = tl;
    cancelSettle.current = settleOnTime(tl);
    return () => cancelSettle.current?.();
  }, {dependencies: [open, quiet], scope: ref});
  return {ref, shown};
}
