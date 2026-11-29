// مصادر التجارب المضمنة (المرحلة 09): لا يُضمَّن في iframe إلا ملف تجربة ثابتة محلي من public/static-demos.
// أي رابط خارجي أو مسار يحاول الخروج من المجلد أو يحمل معاملات يُرفض، فلا تُعرض التجربة بدل عرض مصدر غير آمن.
const STATIC_DEMO = /^\/static-demos\/[a-z0-9]+(?:-[a-z0-9]+)*\/index\.html$/;

export function safeStaticDemoSrc(src: string | undefined | null): string | null {
  return typeof src === 'string' && STATIC_DEMO.test(src) ? src : null;
}
