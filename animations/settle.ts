'use client';
import type {gsap} from './gsap';

/**
 * ضمان زمني لحركة تتحكم في حالة واجهة (قائمة تُخفى عند انتهاء إغلاقها، دخول يُنهي حالة البداية...).
 * GSAP يخفف التأخر (lagSmoothing): إن تباعدت الإطارات أكثر من 500ms يحسب الفجوة 33ms فقط، فتتباطأ الحركة
 * على جهاز مُجهد، وتتأخر الحالة المرتبطة بنهايتها ثواني (قيس: إغلاق 0.2s استغرق 5.8s، والدخول لم ينتهِ؛ المرحلة 06).
 * هنا موعد نهائي بالزمن الحقيقي = مدة الحركة + هامش: إن لم تبلغ نهايتها بحلوله تُكمَل فورًا (فتعمل onComplete).
 * في الظروف العادية تنتهي الحركة قبل الموعد فلا يتغير شيء. تُعاد دالة لإلغاء الموعد (عند kill أو انتهاء الحركة).
 */
export function settleOnTime(animation: gsap.core.Animation, graceMs = 250): () => void {
  const scale = animation.timeScale() || 1;
  const timer = window.setTimeout(() => {
    if (animation.progress() < 1) animation.progress(1);
  }, (animation.totalDuration() / scale) * 1000 + graceMs);
  return () => window.clearTimeout(timer);
}
