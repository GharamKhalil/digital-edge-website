import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { themeInitScript } from '../shared/site/theme';
import { brandThemeCss, brandVars } from '../config/brand';
import {languageInitScript} from '../shared/site/language';
import './globals.css';
import '../features/portfolio/Portfolio.css';
export const metadata: Metadata = { title: { default: 'DIGITAL EDGE — ديجيتال إيدج | الحلول الرقمية والإبداعية', template: '%s | DIGITAL EDGE' }, description: 'تطوير المواقع والتطبيقات وأنظمة الأعمال، التصميم والتسويق والأتمتة.', icons: { icon: '/assets/digital-edge-logo-vertical.webp' } };
export default function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  return <html lang="ar" dir="rtl" suppressHydrationWarning>
    <head>
      <style dangerouslySetInnerHTML={{ __html: brandThemeCss() }} />
      <script dangerouslySetInnerHTML={{ __html: languageInitScript }} />
      <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
    </head>
    <body style={brandVars() as CSSProperties}>
      {children}
    </body>
  </html>;
}
