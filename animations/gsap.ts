'use client';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';

// نقطة الإعداد الوحيدة لـ GSAP. الترخيص: مجاني بالكامل بإضافاته للاستخدام التجاري؛ الشروط: https://gsap.com/standard-license
// - كل مكوّن يمرر الإضافات التي يحتاجها فقط (ScrollTrigger، SplitText)، فلا تُحمَّل في صفحة لا تستخدمها
//   (الرئيسية تحمّل نواة GSAP وحدها للمعرض الحي).
// - التسجيل عند أول حركة فعلية (داخل useGSAP، بعد hydration)، لا عند تحميل الوحدة: تهيئة ScrollTrigger تلمس أنماط
//   <body> مؤقتًا، فإن سبقت hydration أعاد WebKit صياغة سمة style فاختلفت عن HTML الخادم (تحذير hydration).
const registered = new Set<object>();
/** ScrollTrigger once a component has registered it (for the development leak counter). */
let scrollTrigger: {getAll: () => unknown[]} | null = null;
export function ensureGsap(...plugins: object[]) {
  if (typeof window === 'undefined') return;
  for (const plugin of [useGSAP, ...plugins]) {
    if (registered.has(plugin)) continue;
    gsap.registerPlugin(plugin as Parameters<typeof gsap.registerPlugin>[0]);
    registered.add(plugin);
    if ('getAll' in plugin && 'refresh' in plugin) scrollTrigger = plugin as {getAll: () => unknown[]};
  }
  // للاختبارات أثناء التطوير: عدّادات تكشف تسرّب ScrollTrigger أو الحركات بعد تغيير المسار.
  const debugWindow = window as unknown as {__motion?: object};
  if (process.env.NODE_ENV !== 'production' && !debugWindow.__motion) {
    debugWindow.__motion = {
      triggers: () => scrollTrigger?.getAll().length ?? 0,
      tweens: () => gsap.globalTimeline.getChildren(true, true, false).filter(tween => tween.isActive()).length,
    };
  }
}

/** الحركة مسموحة فقط عندما لا يطلب المستخدم تقليلها. */
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** تأثيرات المؤشر والحركة الموازية: كمبيوتر بفأرة فقط، دون تقليل الحركة. */
export const FINE_POINTER_DESKTOP = '(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 900px)';

export {gsap, useGSAP};
