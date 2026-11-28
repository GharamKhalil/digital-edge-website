'use client';
import {useState, useSyncExternalStore} from 'react';
import {motionTokens} from './motion-tokens';

const subscribe = () => () => {};

/**
 * هل رُكّب المكوّن في المتصفح بعد اكتمال hydration (مثل التنقل داخل الموقع)؟
 * عند تحميل الصفحة الأول يكون false: المحتوى المعروض من الخادم يبقى ظاهرًا ولا يُخفى ليُعاد كشفه
 * (الخطة: لا يُخفى المحتوى قبل hydration أو عند فشل JavaScript، ولا وميض). القيمة تُثبَّت عند أول رسم.
 */
export function useMountedOnClient(): boolean {
  const onClient = useSyncExternalStore(subscribe, () => true, () => false);
  // useState keeps the first render's value: false during hydration, true for a fresh client-side mount.
  const [mountedOnClient] = useState(onClient);
  return mountedOnClient;
}

/** العنصر ما زال تحت نقطة الكشف، فإخفاؤه حتى يصل إليه المستخدم لا يخفي شيئًا يراه الآن. */
export function isBelowRevealPoint(element: Element): boolean {
  const ratio = parseFloat(motionTokens.revealStart.split(' ')[1]) / 100;
  return element.getBoundingClientRect().top > window.innerHeight * ratio;
}
