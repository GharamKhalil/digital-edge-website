/** The single source of truth for the visual identity. */
export const brand = {
  // شكل الهيدر: orange للصورة الأولى، editorial للثانية.
  headerStyle: 'orange' as 'orange' | 'editorial',
  // خلفية البداية وشفافية الطبقة الكحلية فوقها.
  heroBackground: '/assets/digital-studio-background.webp',
  heroOverlay: .82,
  name: 'DIGITAL EDGE', nameAr: 'ديجيتال إيدج', descriptor: 'الحلول الرقمية والإبداعية', descriptorEn: 'Digital & creative solutions',
  themes: {
    // accent-text: البرتقالي للنصوص الصغيرة (البرتقالي الأصلي لا يحقق 4.5:1 على الأبيض). on-accent: لون النص فوق البرتقالي.
    // border-strong: حدود عناصر النماذج (3:1 على الأقل). القيم مختبرة في scripts/design-tokens.test.mjs.
    light: { focus: '#B94F00', 'accent-text': '#A84800', 'on-accent': '#011E2F', 'border-strong': '#7D8C99', background: '#FFFFFF', panel: '#FFFFFF', surface: '#F4F6F8', text: '#122130', muted: '#526471', border: '#DFE6EC', error: '#B63030', success: '#167852', shadow: '0 12px 36px rgba(3,17,30,.06)' },
    dark: { focus: '#FFA044', 'accent-text': '#F96201', 'on-accent': '#011E2F', 'border-strong': '#6E8497', background: '#07131F', panel: '#112332', surface: '#0C1B28', text: '#EEF3F7', muted: '#ADBCC9', border: '#2A3E4D', error: '#FFAAA4', success: '#82D7AD', shadow: '0 12px 36px rgba(0,0,0,.16)' },
  },
  // الكحلي والبرتقالي مقاسان من ملف الشعار الرسمي (وسيط آلاف البكسلات): #011E2F و#F96201.
  // القيمتان السابقتان كانتا #03111E و#F47700 (نقطة البداية المقترحة في الخطة).
  colors: { navy: '#011E2F', accent: '#F96201', white: '#FFFFFF', surface: '#F5F7FA', silver: '#D9D9D9', text: '#122130', muted: '#526471', border: '#DEE5EB', success: '#167852', error: '#B63030' },
  // المتغيران --font-plex-arabic و--font-manrope يعرّفهما next/font في app/layout.tsx (اسم الخط + بديل معدّل المقاييس).
  font: { ar: 'var(--font-plex-arabic, "IBM Plex Sans Arabic"), system-ui, sans-serif', en: 'var(--font-manrope, "Manrope"), system-ui, sans-serif' },
  radius: { card: '22px', button: '10px', pill: '100px' },
  typography: { body: '17px', h1: 'clamp(32px,3.7vw,48px)', h2: 'clamp(27px,2.7vw,36px)', h3: '22px' },
  spacing: { section: 'clamp(48px,6vw,76px)', gutter: 'clamp(16px,3.3vw,48px)' },
  // نظام التصميم (المرحلة 03): سلم المسافات وسلم الخطوط المتجاوب. تستخدمه مكونات shared/components.
  // typography أعلاه سلم الصفحات الحالية؛ تنتقل الصفحات إلى السلم الجديد عند إعادة تصميمها في المراحل التالية.
  space: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px', 6: '32px', 7: '48px', 8: '64px', 9: '96px' },
  text: {
    h1: 'clamp(2rem, 1.25rem + 3.2vw, 4.5rem)', h2: 'clamp(1.625rem, 1.2rem + 1.6vw, 2.75rem)', h3: 'clamp(1.25rem, 1.1rem + .6vw, 1.625rem)',
    body: 'clamp(1rem, .95rem + .25vw, 1.125rem)', small: '.875rem', caption: '.8125rem',
  },
  // العربية تحتاج ارتفاع سطر أكبر ولا تُباعد حروفها أبدًا (letter-spacing يكسر اتصال الحروف).
  leading: { arBody: '1.85', arHeading: '1.35', enBody: '1.6', enHeading: '1.12' },
  touchTarget: '44px',
  shadow: '0 18px 60px rgba(3,17,30,.07)', maxWidth: '1320px', motion: '350ms',
  logo: '/assets/digital-edge-logo-horizontal-web.webp',
  logoVertical: '/assets/digital-edge-logo-vertical-web.webp',
  robot: '/assets/digital-edge-robot-web.webp',
  // خلفيات الرئيسية المتناوبة؛ النصوص تستخدم الألوان الدلالية للوضع الحالي.
  homeSurfaces: {light:{warm:'#FFF4E8',cool:'#EDF2F6'},dark:{warm:'#261F19',cool:'#142735'}},
} as const;
// الألوان الدلالية تتبع الوضع؛ الأبيض والكحلي الثابتان للنص فوق الصور.
export function brandVars() {
  const vars: Record<string, string> = {};
  Object.entries(brand.colors).forEach(([key, value]) => { vars['--' + key] = key in brand.themes.light ? 'var(--theme-' + key + ',' + value + ')' : value; });
  for (const [key, value] of Object.entries(brand.themes.light))
    vars['--' + key] = 'var(--theme-' + key + ',' + value + ')';
  vars['--hero-background'] = 'url("' + brand.heroBackground + '")';
  vars['--hero-overlay'] = String(brand.heroOverlay);
  vars['--font-ar'] = brand.font.ar;
  vars['--font-en'] = brand.font.en;
  vars['--radius'] = brand.radius.card;
  vars['--button-radius'] = brand.radius.button;
  vars['--pill'] = brand.radius.pill;
  vars['--max'] = brand.maxWidth;
  vars['--motion'] = brand.motion;
  Object.entries(brand.typography).forEach(([key, value]) => vars['--type-' + key] = value);
  Object.entries(brand.spacing).forEach(([key, value]) => vars['--space-' + key] = value);
  Object.entries(brand.space).forEach(([key, value]) => vars['--space-' + key] = value);
  Object.entries(brand.text).forEach(([key, value]) => vars['--text-' + key] = value);
  Object.entries(brand.leading).forEach(([key, value]) => vars['--leading-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())] = value);
  vars['--touch'] = brand.touchTarget;
  return vars;
}
export function brandThemeCss() {
  return Object.entries(brand.themes).map(([mode, colors]) => ':root[data-theme="' + mode + '"]{' + Object.entries(colors).map(([key, value]) => '--theme-' + key + ':' + value).join(';') + '}').join('')+Object.entries(brand.homeSurfaces).map(([mode,colors])=>':root'+(mode==='light'?'':('[data-theme="'+mode+'"]'))+'{'+Object.entries(colors).map(([key,value])=>'--home-'+key+':'+value).join(';')+'}').join('');
}
