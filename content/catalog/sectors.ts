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
  /** تحديات شائعة في القطاع، بصياغة عامة لا تدّعي خبرة أو نتائج (تراجعها المالكة في المرحلة 10). */
  challenges: BiList;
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
    challenges: {
      ar: ['بيانات الإنتاج والمخزون موزعة بين جداول وأوراق، فيصعب معرفة الحالة الفعلية.', 'متابعة الجودة والصيانة تعتمد على التذكر والمراسلات بدل سجل واحد.', 'العملاء والموزعون لا يجدون عرضًا واضحًا للمنتجات والقدرات.'],
      en: ['Production and stock data sit in spreadsheets and paper, so the real status is hard to see.', 'Quality and maintenance follow-up relies on memory and messages instead of one record.', 'Customers and distributors lack a clear view of products and capabilities.'],
    },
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
    challenges: {
      ar: ['البيع موزع بين المتجر الفعلي والإلكتروني والمنصات دون صورة واحدة.', 'تحديث المنتجات والأسعار والمخزون يدويًا يستهلك الوقت ويسبب أخطاء.', 'تجربة الشراء على الجوال لا تقنع الزائر بإكمال الطلب.'],
      en: ['Sales are split between the shop, the online store and marketplaces with no single picture.', 'Updating products, prices and stock by hand takes time and causes errors.', 'The mobile buying experience does not convince visitors to complete the order.'],
    },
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
    challenges: {
      ar: ['الطلبات والعقود والمهام تتنقل بين البريد والمحادثات، فتضيع المتابعة.', 'الحضور الرقمي لا يعكس جودة الخدمة الفعلية.', 'التقارير تُجمع يدويًا في نهاية كل فترة.'],
      en: ['Requests, contracts and tasks move between email and chat, so follow-up gets lost.', 'The digital presence does not reflect the real quality of the service.', 'Reports are assembled by hand at the end of every period.'],
    },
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
    challenges: {
      ar: ['الحجوزات والتسجيل والاستفسارات تصل من قنوات متعددة دون تنظيم.', 'إبقاء المستفيدين أو أولياء الأمور أو المتطوعين على اطلاع يحتاج جهدًا متكررًا.', 'المعلومات المهمة للزائر غير واضحة أو صعبة الوصول على الجوال.'],
      en: ['Bookings, registrations and enquiries arrive through many channels with no structure.', 'Keeping beneficiaries, parents or volunteers informed takes repeated effort.', 'Key information is unclear or hard to reach on mobile.'],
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

/** رابط صفحة تفاصيل القطاع (المرحلة 08). القوائم والبطاقات تستخدمه، فيتغير الرابط هنا فقط. */
export function sectorHref(id: SectorId): string {
  return '/industries/' + id;
}
