// السجل الموحد للقطاعات الأربعة: قائمة "القطاعات" في الهيدر وصفحة /industries مشتقة من هنا.
// - `id` ثابت: تستخدمه الخدمات في حقل `sectors` داخل services.ts، فلا يُغيّر.
// - النصوص من الخطة الرئيسية وتحتاج مراجعة المالكة. لا تُضف ادعاء امتثال (طبي أو مالي) أو خبرة خاصة بقطاع دون إثبات.
// - الخدمات المرتبطة بكل قطاع لا تُكتب هنا: تُستخرج من حقل `sectors` في كل خدمة.
import {serviceCatalog, type Bi, type BiList, type SectorId, type ServiceDefinition} from './services';

export const SECTOR_IDS = ['factories', 'stores', 'companies', 'service-organizations'] as const satisfies readonly SectorId[];

export type SectorDefinition = {
  id: SectorId;
  order: number;
  name: Bi;
  summary: Bi;
  /** أمثلة الأنشطة داخل القطاع، كما وردت في الخطة. */
  examples: BiList;
  icon: string;
};

export const sectorCatalog: readonly SectorDefinition[] = [
  {
    id: 'factories',
    order: 1,
    name: {ar: 'المصانع', en: 'Factories'},
    summary: {
      ar: 'أنظمة ولوحات متابعة تجمع الإنتاج والمخزون والجودة والصيانة في مكان واحد.',
      en: 'Systems and dashboards that bring production, inventory, quality and maintenance into one place.',
    },
    examples: {ar: ['الإنتاج', 'المخزون', 'الجودة', 'الصيانة'], en: ['Production', 'Inventory', 'Quality', 'Maintenance']},
    icon: 'Factory',
  },
  {
    id: 'stores',
    order: 2,
    name: {ar: 'المتاجر', en: 'Stores'},
    summary: {
      ar: 'حلول للبيع بالتجزئة والجملة والمتاجر الإلكترونية، من واجهة المتجر إلى الطلبات والمخزون.',
      en: 'Solutions for retail, wholesale and online stores, from the storefront to orders and stock.',
    },
    examples: {ar: ['التجزئة', 'الجملة', 'المتاجر الإلكترونية'], en: ['Retail', 'Wholesale', 'Online stores']},
    icon: 'Store',
  },
  {
    id: 'companies',
    order: 3,
    name: {ar: 'الشركات', en: 'Companies'},
    summary: {
      ar: 'مواقع وأنظمة وأتمتة تنظّم عمل الفرق والعملاء والعمليات اليومية.',
      en: 'Websites, systems and automation that organise teams, clients and day-to-day operations.',
    },
    examples: {ar: ['الخدمات', 'الأعمال', 'اللوجستيات', 'العقار'], en: ['Services', 'Business', 'Logistics', 'Real estate']},
    icon: 'Building2',
  },
  {
    id: 'service-organizations',
    order: 4,
    name: {ar: 'المنشآت الخدمية', en: 'Service organisations'},
    summary: {
      ar: 'أدوات حجز وتسجيل وتواصل للجهات التي تخدم الناس، بحسب نطاق كل مشروع.',
      en: 'Booking, registration and communication tools for organisations that serve people, scoped per project.',
    },
    examples: {
      ar: ['المدارس والجامعات', 'المراكز والفرق التطوعية والجمعيات', 'الخدمات المهنية والصحية', 'الضيافة'],
      en: ['Schools & universities', 'Centres, volunteer teams & non-profits', 'Professional & health services', 'Hospitality'],
    },
    icon: 'HeartHandshake',
  },
];

export function sectorById(id: string): SectorDefinition | undefined {
  return sectorCatalog.find(sector => sector.id === id);
}

/** الخدمات المناسبة للقطاع، بترتيب السجل الموحد. */
export function servicesForSector(id: SectorId): ServiceDefinition[] {
  return serviceCatalog.filter(service => service.sectors.includes(id));
}

/** رابط القطاع: قسم داخل /industries إلى أن تُبنى صفحات التفاصيل الأربع في المرحلة 08 (يتغير هنا فقط). */
export function sectorHref(id: SectorId): string {
  return '/industries#' + id;
}
