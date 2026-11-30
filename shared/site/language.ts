import type {Lang} from '../../lib/types';
export const LANGUAGE_COOKIE = 'digital-edge-language';
export const LANGUAGE_STORAGE_KEY = 'digital-edge-language';
// الرابط الصريح أولًا؛ المحفوظ يُستخدم فقط عند غيابه.
export function resolveLanguage(requested: string | null, saved: string | null): Lang {
  return requested === 'ar' || requested === 'en' ? requested : saved === 'en' ? 'en' : 'ar';
}
export function languageHref(path: string, lang: Lang): string {
  const [beforeHash, ...hash] = path.split('#');
  const [pathname, ...search] = beforeHash.split('?');
  const params = new URLSearchParams(search.join('?'));
  if (lang === 'en') params.set('lang', 'en');
  else params.delete('lang');
  return pathname + (params.size ? '?' + params.toString() : '') + (hash.length ? '#' + hash.join('#') : '');
}

// ترحيل التفضيل القديم مرة واحدة قبل إظهار HTML؛ لا يعدّل الشجرة التي يطابقها React.
export const legacyLanguageMigrationScript = '(' + function () {
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  const cookie = document.cookie.split('; ').find(part => part.startsWith('digital-edge-language='))?.split('=')[1];
  if (requested === 'ar' || requested === 'en' || cookie === 'ar' || cookie === 'en') return;
  let style: HTMLStyleElement | undefined;
  try {
    if (localStorage.getItem('digital-edge-language') !== 'en') return;
    style = document.createElement('style');
    style.textContent = 'body{visibility:hidden}';
    document.head.appendChild(style);
    url.searchParams.set('lang', 'en');
    location.replace(url.toString());
  } catch { style?.remove(); /* التخزين أو التنقل غير متاح: تبقى الصفحة مرئية */ }
}.toString() + ')();';
