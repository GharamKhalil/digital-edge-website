// محتوى واجهة البداية (المرحلة 06). العنوان والوصف من الخطة الرئيسية؛ تُراجع الصياغة مع المرحلة 10.
// - سطر الخدمات: عبارة لكل خدمة بمعرّفها، والترتيب من السجل الموحد content/catalog/services.ts (لا قائمة خدمات موازية).
// - المشهد: أول نموذج تطبيقي مبني "live" له صور حقيقية في سجل الأعمال؛ لتغييره عدّل content/portfolio/projects.ts.
import {serviceCatalog, type Bi, type ServiceId} from '../../../content/catalog/services';
import {portfolioProjects} from '../../../content/portfolio/projects';

export const heroCopy = {
  title: {ar: 'نبني مستقبل أعمالك رقميًا.', en: 'We engineer your digital future.'},
  description: {
    ar: 'نصمم ونطور ونشغّل حلولًا رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية.',
    en: 'We design, build and run digital solutions for factories, stores, companies and service organisations.',
  },
  primary: {href: '/project-builder', label: {ar: 'ابدأ مشروعك', en: 'Start a project'}},
  secondary: {href: '/work', label: {ar: 'استكشف أعمالنا', en: 'Explore our work'}},
} as const;

// عبارة قصيرة كاملة لكل خدمة (فعل ومفعول)، دون اختصار. لإضافة خدمة في السجل أضف عبارتها هنا (يفشل الاختبار إن نقصت).
const serviceLines: Record<ServiceId, Bi> = {
  'websites': {ar: 'نطوّر مواقع وتطبيقات ويب', en: 'We develop websites & web apps'},
  'mobile-apps': {ar: 'نبني تطبيقات جوال', en: 'We build mobile apps'},
  'ecommerce': {ar: 'نطلق متاجر إلكترونية', en: 'We launch online stores'},
  'business-systems': {ar: 'نبني أنظمة ولوحات متابعة', en: 'We build systems & dashboards'},
  'design': {ar: 'نصمّم هويات وتجارب استخدام', en: 'We design identities & experiences'},
  'automation-ai': {ar: 'نؤتمت العمل بالذكاء الاصطناعي', en: 'We automate work with AI'},
  'social-media': {ar: 'ندير التسويق ومنصات التواصل', en: 'We run marketing & social media'},
  'store-operations': {ar: 'نشغّل متاجرك على المنصات', en: 'We operate your marketplace stores'},
};

export const heroServiceLines = serviceCatalog.map(service => ({id: service.id, text: serviceLines[service.id]}));

/** جملة واحدة لقارئ الشاشة بدل الإعلان عن كل تبديل. */
export function heroServicesLabel(lang: 'ar' | 'en'): string {
  const lines = heroServiceLines.map(line => line.text[lang]);
  return lang === 'ar' ? 'خدماتنا: ' + lines.join('، ') + '.' : 'Our services: ' + lines.join(', ') + '.';
}

const featured = portfolioProjects.find(project => project.status === 'live' && (project.images?.length ?? 0) >= 3);

/** نموذج تطبيقي مبني (لا عميل)، يُعرض بتصنيفه الصريح. null إن لم يوجد نموذج بصور، فيعرض المشهد أصل الهوية. */
export const heroShowcase = featured ? {
  slug: featured.slug,
  name: featured.name,
  sector: featured.sector,
  kind: {ar: 'نموذج تطبيقي مبني', en: 'Built applied concept'},
  href: '/work/concepts/' + featured.slug,
  screen: featured.images![0],
  details: featured.images!.slice(1, 3),
} : null;

/** أبعاد صور النماذج (1600×900) للحجز المسبق للمساحة؛ تمنع قفز التخطيط. */
export const HERO_IMAGE_SIZE = {width: 1600, height: 900} as const;
