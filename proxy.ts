// يحدد لغة كل طلب صفحة قبل الرسم: ?lang في الرابط أولًا، ثم Cookie المحفوظ، ثم العربية.
// Vinext 1.4.6 يبحث عن proxy.ts أولًا ثم middleware.ts (المهجور في Next.js 16) ويشغّلهما بالمسار نفسه داخل Worker؛
// الفرق الوحيد اسم الدالة المصدّرة. يُكتشف الملف عند بدء الخادم، فإضافته أو حذفه تحتاج إعادة تشغيل npm run dev.
import {NextResponse, type NextRequest} from 'next/server';
import {isLanguage, LANGUAGE_COOKIE, LANGUAGE_COOKIE_MAX_AGE, LANGUAGE_HEADER, LANGUAGE_PARAM, resolveLanguage} from './shared/site/language';

function isPrefetch(request: NextRequest) {
  return request.headers.get('next-router-prefetch') === '1' || /prefetch/i.test(request.headers.get('sec-purpose') ?? request.headers.get('purpose') ?? '');
}

/** طلب مستند HTML عادي (ليس تنقل RSC داخليًا ولا جلبًا مسبقًا). */
function isDocumentRequest(request: NextRequest) {
  if (request.method !== 'GET' || request.headers.get('rsc') === '1' || isPrefetch(request)) return false;
  const destination = request.headers.get('sec-fetch-dest');
  return destination ? destination === 'document' : (request.headers.get('accept') ?? '').includes('text/html');
}

export function proxy(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get(LANGUAGE_PARAM);
  const saved = request.cookies.get(LANGUAGE_COOKIE)?.value ?? null;
  const lang = resolveLanguage(requested, saved);

  // تفضيل إنجليزي محفوظ ورابط بلا لغة: نوجّه إلى الرابط الصريح، فتبقى المشاركة والتحديث والرجوع بلغة واحدة.
  if (!isLanguage(requested) && lang === 'en' && isDocumentRequest(request)) {
    const url = request.nextUrl.clone();
    url.searchParams.set(LANGUAGE_PARAM, 'en');
    return NextResponse.redirect(url, 307);
  }

  const headers = new Headers(request.headers);
  headers.set(LANGUAGE_HEADER, lang);
  const response = NextResponse.next({request: {headers}});
  response.headers.append('Vary', 'Cookie');
  // اختيار صريح في الرابط يُحفظ للزيارات القادمة؛ الجلب المسبق لا يغيّر التفضيل.
  if (isLanguage(requested) && requested !== saved && !isPrefetch(request)) {
    response.cookies.set(LANGUAGE_COOKIE, requested, {path: '/', maxAge: LANGUAGE_COOKIE_MAX_AGE, sameSite: 'lax'});
  }
  return response;
}

// لا يمر به: واجهات API، أصول Vite والإطار، الصور والوسائط، والملفات ذات الامتداد.
export const config = {matcher: ['/((?!api/|_next/|_vinext/|@|assets/|static-demos/|media/|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)']};
