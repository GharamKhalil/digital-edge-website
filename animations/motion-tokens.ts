/**
 * قيم تأسيسية للحركات الجديدة مستقبلاً، بالثواني كما تستخدمها GSAP.
 * الحركات الحالية لا تعتمد عليها بعد، حتى لا يتغير سلوك الموقع في هذه المرحلة.
 */
export const motionTokens = {
  duration: { quick: 0.2, short: 0.4, standard: 0.6, long: 0.8 },
  delay: { none: 0, short: 0.1, standard: 0.2, long: 0.4 },
  stagger: { short: 0.05, standard: 0.1, long: 0.2 },
  ease: { standard: 'power2.out', smooth: 'power3.out', emphasis: 'power4.out' },
} as const;
