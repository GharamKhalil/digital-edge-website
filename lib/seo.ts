// بيانات الصفحة الوصفية (العنوان والوصف وcanonical وhreflang وOpen Graph) بلغة الصفحة المطلوبة في ?lang.
// دالة خالصة دون وصول للبيئة، فتُختبر في Node؛ عنوان الموقع يأتي من lib/page-metadata.ts.
// الروابط: العربية هي الرابط دون معامل (الافتراضي لمحركات البحث)، والإنجليزية ?lang=en.
export type Lang = 'ar' | 'en';
export type Bi = {ar: string; en: string};

export const SITE_NAME = 'DIGITAL EDGE';
/** صورة المشاركة الافتراضية: الشعار الرسمي. صورة مشاركة مخصصة 1200×630 أصل تنتظره المالكة (PHASE-10-REPORT). */
export const DEFAULT_SHARE_IMAGE = '/assets/digital-edge-logo-horizontal.webp';

const locales: Record<Lang, string> = {ar: 'ar_SA', en: 'en_US'};

export function languageFrom(searchParams: Record<string, string | string[] | undefined> | undefined): Lang {
  const value = searchParams?.lang;
  return (Array.isArray(value) ? value[0] : value) === 'en' ? 'en' : 'ar';
}

export function localizedPath(path: string, lang: Lang): string {
  return lang === 'en' ? path + (path.includes('?') ? '&' : '?') + 'lang=en' : path;
}

export type PageMetadataInput = {
  path: string;
  title: Bi;
  description: Bi;
  lang: Lang;
  /** عنوان الإنتاج المؤكد؛ null حين لا يكون معلنًا، فلا يُخترع canonical. */
  siteUrl: string | null;
  image?: string;
  /** false للصفحات غير الجاهزة للفهرسة (المسودات، 404). */
  index?: boolean;
  /** الرئيسية: العنوان كاملًا دون قالب "| DIGITAL EDGE". */
  absoluteTitle?: boolean;
};

/** وصف مناسب لنتائج البحث: يقص النص الطويل عند حد كلمة قبل 160 حرفًا. */
export function clipDescription(text: string, limit = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), limit / 2)).replace(/[،,.:;\s]+$/, '') + '…';
}

/** مشروع من لوحة الإدارة: النشر يتطلب اللغتين (المرحلة 11)؛ العربي بديل للمسودات والسجلات الأقدم. */
export function managedProjectSeo(project: {title: string; titleEn?: string; description: string; descriptionEn?: string; cover?: string; seoDescription?: string; seoDescriptionEn?: string}) {
  const arabic = project.seoDescription || project.description;
  const english = project.seoDescriptionEn || project.descriptionEn || arabic;
  return {
    title: {ar: project.title, en: project.titleEn || project.title},
    description: {ar: clipDescription(arabic), en: clipDescription(english)},
    ...(project.cover?.startsWith('/') ? {image: project.cover} : {}),
  };
}

export function buildMetadata({path, title, description, lang, siteUrl, image = DEFAULT_SHARE_IMAGE, index = true, absoluteTitle = false}: PageMetadataInput) {
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  const url = localizedPath(path, lang);
  return {
    title: absoluteTitle ? {absolute: title[lang]} : title[lang],
    description: description[lang],
    ...(siteUrl ? {
      metadataBase: new URL(siteUrl),
      alternates: {canonical: url, languages: {ar: path, en: localizedPath(path, 'en'), 'x-default': path}},
    } : {}),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: title[lang],
      description: description[lang],
      locale: locales[lang],
      alternateLocale: [locales[other]],
      ...(siteUrl ? {url, images: [{url: image, alt: title[lang]}]} : {}),
    },
    twitter: {card: siteUrl ? 'summary_large_image' : 'summary', title: title[lang], description: description[lang]},
    ...(index ? {} : {robots: {index: false, follow: true}}),
  };
}
