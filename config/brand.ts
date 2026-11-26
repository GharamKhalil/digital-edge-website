/** The single source of truth for the visual identity. */
export const brand = {
  // شكل الهيدر: orange للصورة الأولى، editorial للثانية.
  headerStyle: 'orange' as 'orange' | 'editorial',
  // خلفية البداية وشفافية الطبقة الكحلية فوقها.
  heroBackground: '/assets/digital-studio-background.webp',
  heroOverlay: .82,
  name: 'DIGITAL EDGE', nameAr: 'ديجيتال إيدج', descriptor: 'الحلول الرقمية والإبداعية',
  themes: {
    light: { focus: '#B94F00', background: '#FFFFFF', panel: '#FFFFFF', surface: '#F4F6F8', text: '#122130', muted: '#526471', border: '#DFE6EC', error: '#B63030', success: '#167852', shadow: '0 12px 36px rgba(3,17,30,.06)' },
    dark: { focus: '#FFA044', background: '#07131F', panel: '#112332', surface: '#0C1B28', text: '#EEF3F7', muted: '#ADBCC9', border: '#2A3E4D', error: '#FFAAA4', success: '#82D7AD', shadow: '0 12px 36px rgba(0,0,0,.16)' },
  },
  colors: { navy: '#03111E', accent: '#F47700', white: '#FFFFFF', surface: '#F5F7FA', silver: '#D9D9D9', text: '#122130', muted: '#526471', border: '#DEE5EB', success: '#167852', error: '#B63030' },
  font: { ar: '"IBM Plex Sans Arabic", sans-serif', en: '"Manrope", sans-serif' },
  radius: { card: '22px', button: '10px', pill: '100px' },
  typography: { body: '17px', h1: 'clamp(32px,3.7vw,48px)', h2: 'clamp(27px,2.7vw,36px)', h3: '22px' },
  spacing: { section: 'clamp(48px,6vw,76px)', gutter: 'clamp(16px,3.3vw,48px)' },
  shadow: '0 18px 60px rgba(3,17,30,.07)', maxWidth: '1320px', motion: '350ms',
  logo: '/assets/digital-edge-logo-horizontal.webp',
  logoVertical: '/assets/digital-edge-logo-vertical.webp',
  robot: '/assets/digital-edge-robot.webp',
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
  return vars;
}
export function brandThemeCss() {
  return Object.entries(brand.themes).map(([mode, colors]) => ':root[data-theme="' + mode + '"]{' + Object.entries(colors).map(([key, value]) => '--theme-' + key + ':' + value).join(';') + '}').join('')+Object.entries(brand.homeSurfaces).map(([mode,colors])=>':root'+(mode==='light'?'':('[data-theme="'+mode+'"]'))+'{'+Object.entries(colors).map(([key,value])=>'--home-'+key+':'+value).join(';')+'}').join('');
}
