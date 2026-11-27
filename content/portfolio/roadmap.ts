import type { ServiceId } from '../catalog/services';

// سجل الأعمال المعتمدة في الخطة (24 عملًا: 3 لكل خدمة). سجل تخطيط داخلي — لا يُعرض للعامة أبدًا.
// العمل يظهر في الموقع فقط عندما يُبنى ويُضاف: نموذجًا مبنيًا في projects.ts (status: 'live')، أو مشروعًا منشورًا من لوحة الإدارة.
// - format: live-demo = تجربة مباشرة (الخدمات 1–4 و6)، media = صور وفيديو وتقارير (الخدمات 5 و7 و8).
// - kind: concept = نموذج استعراضي من تطوير الشركة، client = عمل عميل حقيقي (يتطلب إذنًا وبيانات صحيحة قبل النشر)،
//   service-showcase = عرض لنوع من الخدمة وليس اسم عميل.
// - en: null = الاسم الإنجليزي لم يُعتمد بعد؛ لا تخترعه، اطلبه من المالكة.
// - legacyConcept: مواصفات مفاهيمية قديمة بالاسم نفسه محفوظة في تاريخ Git (`git show daa278f:content/portfolio/projects.ts`)؛
//   كانت تحت خدمة أخرى، فراجعها قبل إعادة استخدامها.

export type RoadmapWork = {
  service: ServiceId;
  ar: string;
  en: string | null;
  format: 'live-demo' | 'media';
  kind: 'concept' | 'client' | 'service-showcase';
  /** النموذج المبني فعلًا في projects.ts إن وُجد. */
  builtProject?: string;
  legacyConcept?: string;
  /** يتطلب موافقة المالكة وبيانات صحيحة قبل أي نشر. */
  needsOwnerApproval?: true;
};

const demo = (service: ServiceId, ar: string, extra: Partial<RoadmapWork> = {}): RoadmapWork => ({ service, ar, en: null, format: 'live-demo', kind: 'concept', ...extra });
const media = (service: ServiceId, ar: string, extra: Partial<RoadmapWork> = {}): RoadmapWork => ({ service, ar, en: null, format: 'media', kind: 'concept', ...extra });

export const roadmapWorks: RoadmapWork[] = [
  demo('websites', 'مصنع جمالك', { en: 'Jamalak Factory', builtProject: 'jamalak-factory' }),
  demo('websites', 'أبعاد', { en: 'Abaad Real Estate', builtProject: 'abaad-real-estate' }),
  demo('websites', 'أوتوفا'),
  demo('mobile-apps', 'عافيتي'),
  demo('mobile-apps', 'مسار', { legacyConcept: 'masar-logistics' }),
  demo('mobile-apps', 'لمسة', { legacyConcept: 'lamsah-beauty' }),
  demo('ecommerce', 'لافيرا'),
  demo('ecommerce', 'دار'),
  demo('ecommerce', 'هيبة', { legacyConcept: 'haybah-fashion' }),
  demo('business-systems', 'مصنع'),
  demo('business-systems', 'مدار'),
  demo('business-systems', 'رصيد'),
  media('design', 'أثر', { legacyConcept: 'athar-perfumes' }),
  media('design', 'رشفة'),
  media('design', 'أفق'),
  demo('automation-ai', 'وكيل'),
  demo('automation-ai', 'وثيق'),
  demo('automation-ai', 'بصيرة'),
  media('social-media', 'زاركس', { kind: 'client', needsOwnerApproval: true }),
  media('social-media', 'مذاق', { legacyConcept: 'mathaq-pos' }),
  media('social-media', 'رونق'),
  media('store-operations', 'إدارة المتاجر على المنصات المشهورة', { en: 'Marketplace store management', kind: 'service-showcase' }),
  media('store-operations', 'إدارة المتاجر الخاصة القائمة', { en: 'Existing private store management', kind: 'service-showcase' }),
  media('store-operations', 'إنشاء المتاجر وتشغيلها', { en: 'Store setup and operation', kind: 'service-showcase' }),
];
