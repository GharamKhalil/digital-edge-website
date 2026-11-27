// خريطة الروابط القديمة بعد توحيد الخدمات الثماني (المرحلة 02). بيانات فقط دون استيراد، لأن next.config.ts يقرؤها.
// - كل رابط قديم يحوَّل مباشرة إلى صفحة نهائية (دون سلاسل تحويل). الشرح في docs/SERVICE-MIGRATION-MAP.md.
// - لا تحذف سطرًا من هنا: الروابط القديمة قد تكون محفوظة لدى الزوار أو محركات البحث.

/** خدمات مستقلة سابقًا صارت حلولًا فرعية؛ رابطها القديم يحوَّل إلى قسمها في صفحة الخدمة الجديدة. */
export const legacyServiceTargets: Record<string, {service: string | null; path: string; anchor: string}> = {
  accounting: {service: 'business-systems', path: '/services/business-systems', anchor: 'accounting'},
  retail: {service: 'business-systems', path: '/services/business-systems', anchor: 'retail'},
  manufacturing: {service: 'business-systems', path: '/services/business-systems', anchor: 'manufacturing'},
  logistics: {service: 'business-systems', path: '/services/business-systems', anchor: 'logistics'},
  delivery: {service: 'mobile-apps', path: '/services/mobile-apps', anchor: 'delivery'},
  // الصيانة والدعم مشتركة بين الخدمات؛ ليست خدمة واحدة.
  maintenance: {service: null, path: '/services', anchor: 'support'},
};

/**
 * مشاريع مفاهيمية مخططة سابقًا (بلا تجربة مبنية) أُزيلت من العرض العام لأنها غير جاهزة.
 * مواصفاتها محفوظة في تاريخ Git: `git show daa278f:content/portfolio/projects.ts`.
 * رابطها القديم يحوَّل إلى صفحة الخدمة التي تتبعها الآن، وهذه الروابط محجوزة فلا يأخذها مشروع إدارة جديد.
 */
export const retiredConceptServices: Record<string, string> = {
  'athar-perfumes': 'ecommerce', 'haybah-fashion': 'ecommerce', 'maskan-furniture': 'ecommerce',
  'lamsah-beauty': 'mobile-apps', motori: 'mobile-apps', maharah: 'mobile-apps',
  entishar: 'social-media', influence: 'social-media', 'content-studio': 'social-media',
  tajer: 'store-operations', stockly: 'store-operations', profitly: 'store-operations',
  'masar-logistics': 'business-systems', 'obour-shipping': 'business-systems', 'smart-warehouse': 'business-systems',
  entaj: 'business-systems', 'factory-pulse': 'business-systems', 'quality-track': 'business-systems',
  'mathaq-pos': 'business-systems', 'retail-pro': 'business-systems', 'salon-pro': 'business-systems',
  loqmah: 'mobile-apps', wassel: 'mobile-apps', magadi: 'mobile-apps',
  'meezan-accounting': 'business-systems', 'project-finance': 'business-systems', fatoorah: 'business-systems',
  'ai-workforce': 'automation-ai', 'flow-ai': 'automation-ai', 'assist-ai': 'automation-ai',
};

export type Redirect = {source: string; destination: string; permanent: true};

/** تحويلات دائمة (308)؛ تُبقي معاملات الرابط مثل ?lang=en. */
export function legacyRedirects(): Redirect[] {
  const services = Object.entries(legacyServiceTargets).map(([slug, target]) => ({
    source: `/services/${slug}`, destination: `${target.path}#${target.anchor}`, permanent: true as const,
  }));
  const concepts = Object.entries(retiredConceptServices).flatMap(([slug, service]) => [
    {source: `/work/concepts/${slug}`, destination: `/services/${service}`, permanent: true as const},
    {source: `/work/${slug}`, destination: `/services/${service}`, permanent: true as const},
  ]);
  return [...services, ...concepts];
}
