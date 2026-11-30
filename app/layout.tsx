import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Manrope } from 'next/font/google';
import type { CSSProperties } from 'react';
import {headers} from 'next/headers';
import { brandThemeCss, brandVars } from '../config/brand';
import {LanguageProvider} from '../shared/site/LanguageProvider';
import {legacyLanguageMigrationScript} from '../shared/site/language';
import {motionInitScript} from '../animations/motion-init';
import {themePrepaintScript} from '../shared/site/theme';
import './globals.css';
import '../features/portfolio/Portfolio.css';
// الخطوط (ترخيص SIL OFL 1.1): في بناء الإنتاج تنزّلها أداة البناء مرة واحدة وتُستضاف مع الموقع بصيغة WOFF2،
// فلا يطلب المتصفح أي شيء من خوادم Google. خطوط بديلة معدّلة المقاييس تقلل قفز التخطيط أثناء التحميل.
// Manrope خط متغير (ملف واحد لكل الأوزان)؛ IBM Plex Sans Arabic بالأوزان المستخدمة فقط.
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });
const plexArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-plex-arabic' });
// كل الصفحات تعتمد على ?lang (العربية/الإنجليزية) فتُرسم لكل طلب. دون ذلك يعامل Vinext الصفحة الثابتة كمرشحة للتخزين
// فيؤجل قراءة الرابط ويرسمها في المتصفح فقط: صفحة فارغة دون JavaScript، أو خطأ 500 دون <Suspense> (TECH-DEBT البند 22).
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { default: 'DIGITAL EDGE — ديجيتال إيدج | الحلول الرقمية والإبداعية', template: '%s | DIGITAL EDGE' }, description: 'تطوير المواقع والتطبيقات وأنظمة الأعمال، التصميم والتسويق والأتمتة.', icons: { icon: '/assets/digital-edge-logo-vertical-web.webp' } };
export default async function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
const languageHeader = requestHeaders.get('x-site-language');

console.log('LANGUAGE DEBUG:', {
  languageHeader,
  lang: languageHeader === 'en' ? 'en' : 'ar',
});

const lang = languageHeader === 'en' ? 'en' : 'ar';
  return <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} data-motion="ready" className={`${manrope.variable} ${plexArabic.variable}`}>
    <head>
      <style dangerouslySetInnerHTML={{ __html: brandThemeCss() }} />
      <style id="prepaint-theme" />
      <script dangerouslySetInnerHTML={{ __html: legacyLanguageMigrationScript }} />
      <script dangerouslySetInnerHTML={{ __html: themePrepaintScript }} />
      <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
    </head>
    <body style={brandVars() as CSSProperties}>
      <LanguageProvider lang={lang}>{children}</LanguageProvider>
    </body>
  </html>;
}
