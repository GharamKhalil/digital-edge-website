import {NextResponse, type NextRequest} from 'next/server';
import {LANGUAGE_COOKIE, resolveLanguage} from './shared/site/language';

export function middleware(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get('lang');
  const lang = resolveLanguage(requested, request.cookies.get(LANGUAGE_COOKIE)?.value ?? null);
  if (requested !== 'ar' && requested !== 'en' && lang === 'en') {
    const url = request.nextUrl.clone();
    url.searchParams.set('lang', 'en');
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  headers.set('x-site-language', lang);
  const response = NextResponse.next({request: {headers}});
  // لا تغيّر طلبات الجلب المسبق التفضيل؛ يحفظه التنقل الفعلي قبل ظهور الصفحة.
  if ((requested === 'ar' || requested === 'en') && request.headers.get('sec-fetch-mode') === 'navigate') {
    response.cookies.set(LANGUAGE_COOKIE, lang, {path: '/', maxAge: 31536000, sameSite: 'lax'});
  }
  return response;
}
export const config = {matcher: ['/((?!api|_next|assets|static-demos|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)']};
