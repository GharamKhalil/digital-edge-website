// سكربت ما قبل الرسم الأول (يُضمَّن في <head> داخل app/layout.tsx).
// يعلن أن الحركة مسموحة (data-motion="ready" على <html>)، فتطبّق المكونات حالة بداية دخولها من CSS منذ أول إطار،
// قبل أن يعمل JavaScript، ثم تستقر بها GSAP دون وميض أو قفز. حالة البداية إزاحة وخفوت جزئي فقط: الرسالة مقروءة والأزرار تعمل.
// دون JavaScript أو مع تقليل الحركة لا يُضبط العلم، فيظهر كل شيء في موضعه النهائي مباشرة.
export function initializeMotion() {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) document.documentElement.dataset.motion = 'ready';
  } catch {
    // لا علم: يظهر المحتوى في موضعه النهائي.
  }
}
export const motionInitScript = '(' + initializeMotion.toString() + ')();';
