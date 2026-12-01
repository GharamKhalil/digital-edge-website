// إعدادات اللغة المشتركة بين الخادم (proxy.ts والتخطيط الجذري) والمتصفح. دوال خالصة تُختبر في Node.
// ترتيب تحديد اللغة: ?lang في الرابط أولًا، ثم Cookie المحفوظ، ثم العربية.
import type {Lang} from '../../lib/types';

export const LANGUAGES = ['ar', 'en'] as const satisfies readonly Lang[];
export const DEFAULT_LANGUAGE: Lang = 'ar';
export const LANGUAGE_PARAM = 'lang';
export const LANGUAGE_COOKIE = 'digital-edge-language';
/** ترويسة داخلية يضبطها proxy.ts للطلب، ويقرؤها التخطيط الجذري. */
export const LANGUAGE_HEADER = 'x-site-language';
/** مفتاح التخزين القديم؛ يُرحَّل مرة واحدة إلى Cookie. */
export const LANGUAGE_STORAGE_KEY = 'digital-edge-language';
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLanguage(value: unknown): value is Lang {
  return value === 'ar' || value === 'en';
}

export function directionOf(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

// الرابط الصريح أولًا؛ المحفوظ يُستخدم فقط عند غيابه.
export function resolveLanguage(requested: string | null | undefined, saved: string | null | undefined): Lang {
  return isLanguage(requested) ? requested : isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
}

/** رابط داخلي بلغة معينة: الإنجليزية تضيف ?lang=en، والعربية رابط نظيف. يحافظ على باقي المعاملات و#. */
export function languageHref(path: string, lang: Lang): string {
  const [beforeHash, ...hash] = path.split('#');
  const [pathname, ...search] = beforeHash.split('?');
  const params = new URLSearchParams(search.join('?'));
  if (lang === 'en') params.set(LANGUAGE_PARAM, 'en');
  else params.delete(LANGUAGE_PARAM);
  return pathname + (params.size ? '?' + params.toString() : '') + (hash.length ? '#' + hash.join('#') : '');
}

/**
 * رابط زر تبديل اللغة. اللغة المطلوبة تُكتب صراحة دائمًا (حتى العربية ?lang=ar)،
 * فيحفظها الخادم في Cookie ولا يعيد التفضيل القديم توجيه الصفحة إلى اللغة السابقة.
 */
export function switchLanguageHref(pathname: string, search: string, target: Lang): string {
  const params = new URLSearchParams(search);
  params.set(LANGUAGE_PARAM, target);
  return pathname + '?' + params.toString();
}

/** قيمة document.cookie لحفظ اللغة سنة كاملة على كل مسارات الموقع. */
export function languageCookie(lang: Lang): string {
  return `${LANGUAGE_COOKIE}=${lang}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/** يقرأ اللغة المحفوظة من نص Cookie (للمتصفح وللاختبارات). */
export function languageFromCookieHeader(cookieHeader: string | null | undefined): Lang | null {
  for (const part of (cookieHeader ?? '').split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === LANGUAGE_COOKIE) {
      const lang = value.join('=');
      return isLanguage(lang) ? lang : null;
    }
  }
  return null;
}

// ترحيل التفضيل القديم (localStorage) مرة واحدة قبل إظهار HTML، فقط إذا لم يوجد رابط أو Cookie صريحان.
// لا يعدّل الشجرة التي يطابقها React؛ يعيد الطلب برابط إنجليزي صريح فيحفظه الخادم في Cookie.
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

/** لغة طلب API من Cookie المحفوظ (مسارات /api لا تمر بـ proxy.ts). */
export function languageFromRequest(request: Request): Lang {
  return languageFromCookieHeader(request.headers.get('cookie')) ?? DEFAULT_LANGUAGE;
}
