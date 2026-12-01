// لغة الطلب الحالي للمكونات الخادمية (التخطيط الجذري وبيانات الصفحة الوصفية).
// proxy.ts يحسمها من ?lang ثم Cookie ويضعها في ترويسة داخلية؛ Cookie احتياط إذا لم يمر الطلب بـ proxy.
import {cookies, headers} from 'next/headers';
import type {Lang} from '../../lib/types';
import {isLanguage, LANGUAGE_COOKIE, LANGUAGE_HEADER, resolveLanguage} from './language';

export async function requestLanguage(): Promise<Lang> {
  const fromProxy = (await headers()).get(LANGUAGE_HEADER);
  if (isLanguage(fromProxy)) return fromProxy;
  return resolveLanguage(null, (await cookies()).get(LANGUAGE_COOKIE)?.value);
}
