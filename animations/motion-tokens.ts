/**
 * رموز الحركة (المرحلة 04)، بالثواني كما تستخدمها GSAP. كل مكونات animations/ تقرأ منها.
 * الحدود من الخطة: تفاعل قصير 120–250ms، انتقال 300–500ms، كشف عنوان 500–850ms، تتابع 50–100ms.
 * لتعديل إيقاع الموقع كله غيّر القيم هنا فقط؛ يفحصها scripts/motion.test.mjs.
 */
export const motionTokens = {
  duration: {
    /** استجابة فورية: ضغط زر، تغيير لون. */
    instant: 0.12,
    /** تفاعل قصير: مرور الفأرة، الزر المغناطيسي. */
    interaction: 0.2,
    /** انتقال: فتح قائمة، خروج صورة، انتقال صفحة. */
    transition: 0.4,
    /** كشف عنوان أو قسم. */
    reveal: 0.7,
    /** أطول كشف مسموح (عناوين كبيرة). */
    long: 0.85,
  },
  stagger: { tight: 0.05, standard: 0.08, loose: 0.1 },
  ease: { out: 'power3.out', inOut: 'power2.inOut', emphasis: 'expo.out' },
  /** المسافات بالبكسل: إزاحة الكشف، ومدى الحركة الموازية، وأقصى انجذاب للزر المغناطيسي. */
  distance: { reveal: 24, parallax: 40, magnetic: 8 },
  /** النص الدوّار: زمن بقاء كل عبارة بالمللي ثانية. */
  rotateInterval: 2800,
  /** ScrollTrigger: نقطة بدء الكشف (أعلى العنصر عند 85% من ارتفاع الشاشة). */
  revealStart: 'top 85%',
} as const;

export type MotionTokens = typeof motionTokens;
