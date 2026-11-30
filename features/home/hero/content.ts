// محتوى واجهة البداية (المرحلة 06). العنوان والوصف من الخطة الرئيسية؛ تُراجع الصياغة مع المرحلة 10.
// - سطر الخدمات: عبارة لكل خدمة بمعرّفها، والترتيب من السجل الموحد content/catalog/services.ts (لا قائمة خدمات موازية).
// - المشاهد: مصنع جمالك من سجل الأعمال، وباقي الخدمات تصورات بصرية صريحة لا تُنشر كمشاريع مكتملة.
import {serviceCatalog, type Bi, type ServiceId} from '../../../content/catalog/services';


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




/** أبعاد صور النماذج (1600×900) للحجز المسبق للمساحة؛ تمنع قفز التخطيط. */
export const HERO_IMAGE_SIZE = {width: 1600, height: 900} as const;


/** عروض الخدمات مستقلة عن سجل المشاريع والمواقع الاستعراضية. */
const illustrative: Record<ServiceId, {name: Bi; sector: Bi}> = {
  'websites': {
    name: {ar: 'مصنع جمالك', en: 'Jamalak Factory'},
    sector: {ar: 'مستحضرات التجميل', en: 'Cosmetics manufacturing'}
  },

  'mobile-apps': {
    name: {ar: 'سريع', en: 'Saree'},
    sector: {ar: 'تطبيق التوصيل', en: 'Delivery app'}
  },

  'ecommerce': {
    name: {ar: 'تك ستور', en: 'Tech Store'},
    sector: {ar: 'متجر إلكترونيات', en: 'Electronics store'}
  },

  'business-systems': {
    name: {ar: 'نظام إدج', en: 'Edge System'},
    sector: {ar: 'إدارة المصانع والعمليات', en: 'Manufacturing & operations'}
  },

  'design': {
    name: {ar: 'أثر', en: 'Athar'},
    sector: {ar: 'الهوية البصرية وتجربة الاستخدام', en: 'Brand identity & UX'}
  },

  'automation-ai': {
    name: {ar: 'محرك', en: 'Muharrik'},
    sector: {ar: 'منصة الأتمتة الذكية', en: 'Intelligent automation'}
  },

  'social-media': {
    name: {ar: 'رشفة', en: 'Rashfa'},
    sector: {ar: 'التسويق وإدارة المحتوى', en: 'Marketing & content'}
  },

  'store-operations': {
    name: {ar: 'زاريكس', en: 'Zarex'},
    sector: {ar: 'تشغيل المتاجر الإلكترونية', en: 'E-commerce operations'}
  },
};


/** نوع بيانات المشهد الاستعراضي */
export type HeroShowcase = {
  name: Bi;
  sector: Bi;
  kind: Bi;
  screen: string;
  details: string[];
};

/** ربط جميع الخدمات بالمشاهد والصور بشكل موحد */
export const heroSlides = heroServiceLines.map(line => {
  const info = illustrative[line.id];
  const base = '/assets/hero-showcases/' + line.id;

  const showcase: HeroShowcase = {
    ...info,

    kind: {
      ar: 'تصور استعراضي للخدمة',
      en: 'Illustrative service concept'
    },

    screen: base + '-main.webp',

    details: [
      base + '-detail-1.webp',
      base + '-detail-2.webp'
    ],
  };

  return {...line, showcase};
});




