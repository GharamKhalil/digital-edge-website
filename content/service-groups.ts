import {serviceById, serviceCatalog, type ServiceTrack} from './catalog/services';

// مجموعات صفحة الخدمات والرئيسية: نبني الحل، نصمّمه، نشغّله. الخدمات في كل مجموعة مشتقة من حقل `track`
// في السجل الموحد content/catalog/services.ts؛ عدّل هنا عناوين المجموعات ووصفها فقط.
const design = serviceById('design')!;
const tracks: Record<ServiceTrack, {ar: string; en: string; desc: string; descEn: string; asset: string; icon: string}> = {
  build: {ar: 'نبني الحل', en: 'Build the solution', desc: 'مواقع وتطبيقات ومتاجر وأنظمة وأتمتة تُبنى حول طريقة عملك.', descEn: 'Websites, apps, stores, systems and automation built around how you work.', asset: 'web', icon: 'Code2'},
  design: {ar: 'نصمّم التجربة', en: 'Design the experience', desc: design.summary.ar, descEn: design.summary.en, asset: design.asset, icon: design.icon},
  operate: {ar: 'نشغّل ونسوّق', en: 'Operate & grow', desc: 'حضور رقمي متّسق وتشغيل يومي للمتاجر، ضمن نطاق متفق عليه.', descEn: 'A consistent digital presence and day-to-day store operations, within an agreed scope.', asset: 'operations', icon: 'PackageCheck'},
};

export const serviceGroups = (['build', 'design', 'operate'] as const).map(id => ({
  id, ...tracks[id], services: serviceCatalog.filter(service => service.track === id).map(service => service.id as string),
}));
