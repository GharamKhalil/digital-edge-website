// ربط بيانات الصفحة الوصفية بالخادم: عنوان الموقع المعلن (SITE_URL) ولغة الطلب (?lang).
// في الصفحة الثابتة: export const generateMetadata = staticPageMetadata('/work');
// في الصفحة المتغيرة: return pageMetadata({path, title, description, image}, searchParams);
import {env} from 'cloudflare:workers';
import {resolveSiteUrl} from '../config/site';
import {pageSeo, type SeoPath} from '../content/seo';
import {buildMetadata, languageFrom, type PageMetadataInput} from './seo';

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function currentSiteUrl(): string | null {
  return resolveSiteUrl((env as typeof env & {SITE_URL?: string}).SITE_URL, import.meta.env.DEV);
}

export async function pageMetadata(input: Omit<PageMetadataInput, 'lang' | 'siteUrl'>, searchParams: SearchParams | undefined) {
  return buildMetadata({...input, lang: languageFrom(searchParams ? await searchParams : undefined), siteUrl: currentSiteUrl()});
}

export function staticPageMetadata(path: SeoPath, options: Pick<PageMetadataInput, 'image' | 'index'> = {}) {
  return ({searchParams}: {searchParams: SearchParams}) => pageMetadata({path, ...pageSeo[path], ...options, absoluteTitle: path === '/'}, searchParams);
}
