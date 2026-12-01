// ربط بيانات الصفحة الوصفية بالخادم: عنوان الموقع المعلن (SITE_URL) ولغة الطلب (?lang).
// في الصفحة الثابتة: export const generateMetadata = staticPageMetadata('/work');
// في الصفحة المتغيرة: return pageMetadata({path, title, description, image}, searchParams);
import {env} from 'cloudflare:workers';
import {resolveSiteUrl} from '../config/site';
import {pageSeo, type SeoPath} from '../content/seo';
import {buildMetadata, languageFrom, type PageMetadataInput} from './seo';
import {requestLanguage} from '../shared/site/request-language';
import {translate, type MessageKey} from '../shared/site/messages';

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function currentSiteUrl(): string | null {
  return resolveSiteUrl((env as typeof env & {SITE_URL?: string}).SITE_URL, import.meta.env.DEV);
}

export async function pageMetadata(input: Omit<PageMetadataInput, 'lang' | 'siteUrl'>, searchParams: SearchParams | undefined) {
  // ?lang الصريح أولًا، ثم لغة الطلب التي حسمها proxy.ts من Cookie؛ فيطابق العنوانُ لغةَ الصفحة المعروضة.
  const params = searchParams ? await searchParams : undefined;
  const lang = params?.lang !== undefined ? languageFrom(params) : await requestLanguage();
  return buildMetadata({...input, lang, siteUrl: currentSiteUrl()});
}

export function staticPageMetadata(path: SeoPath, options: Pick<PageMetadataInput, 'image' | 'index'> = {}) {
  return ({searchParams}: {searchParams: SearchParams}) => pageMetadata({path, ...pageSeo[path], ...options, absoluteTitle: path === '/'}, searchParams);
}

/** صفحات خاصة غير مفهرسة (الإدارة ونظام التصميم): العنوان من ملفات الترجمة بلغة الطلب. */
export function privatePageMetadata(key: MessageKey) {
  return async () => ({title: translate(await requestLanguage(), key), robots: {index: false, follow: false}});
}
