// قواعد أمنية خالصة تُختبر في Node.

/**
 * ترويسات الهوية (oai-authenticated-user-*) لا يوثق بها إلا خلف بوابة تحذف ما يرسله العميل وتضبطها بنفسها.
 * في التطوير يقوم بذلك plugin المحلي. في الإنتاج يلزم إعلان صريح TRUST_IDENTITY_HEADERS=true، وإلا تُرفض الإدارة.
 */
export function trustsIdentityHeaders(development: boolean, flag: string | undefined): boolean {
  return development || flag === 'true';
}

/** طلب يغيّر البيانات: المتصفح يرسل Origin وSec-Fetch-Site، وأي قيمة تدل على موقع آخر تُرفض. */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return false;
  const site = request.headers.get('sec-fetch-site');
  return !site || site === 'same-origin' || site === 'none';
}

/** ترويسات تضاف لكل استجابة من الخادم. لا تقيد السكربتات حتى لا تتعطل الحركات و3D والسكربتات المضمنة. */
export function securityHeaders(url: URL, adminFrameAncestors?: string): Record<string, string> {
  const restricted = /^\/(admin|api)(\/|$)/.test(url.pathname);
  const policy = ["base-uri 'self'", "object-src 'none'", "form-action 'self'"];
  // منع تضمين الإدارة في موقع آخر. إن كانت منصة النشر تعرض الموقع داخل إطار، تحدد المالكة المصدر في ADMIN_FRAME_ANCESTORS.
  if (restricted) policy.push('frame-ancestors ' + (adminFrameAncestors?.trim() || "'self'"));
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), geolocation=(), payment=(), usb=()',
    'Content-Security-Policy': policy.join('; '),
    ...(url.protocol === 'https:' ? {'Strict-Transport-Security': 'max-age=31536000'} : {}),
  };
}
