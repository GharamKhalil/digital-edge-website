// عناوين وأوصاف الصفحات الثابتة لمحركات البحث والمشاركة، بالعربية والإنجليزية. المصدر الوحيد لهذه النصوص.
// الصفحات المتغيرة (الخدمات، القطاعات، المقالات، الأعمال) تأخذ عنوانها ووصفها من سجلاتها مباشرة.
// عند تعديل وصف: جملة واحدة واضحة بين 40 و180 حرفًا، دون أرقام أو وعود غير موثقة (اختبار scripts/content.test.mjs).
import type {Bi} from '../lib/seo';

export type PageSeo = {title: Bi; description: Bi};

export const pageSeo = {
  '/': {
    title: {ar: 'DIGITAL EDGE — ديجيتال إيدج | حلول رقمية تتكامل مع أعمالك', en: 'DIGITAL EDGE | Digital solutions that work with your business'},
    description: {ar: 'ديجيتال إيدج تصمم وتطور وتشغّل حلولًا رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية: مواقع وتطبيقات ومتاجر وأنظمة وأتمتة.', en: 'Digital Edge designs, builds and runs digital solutions for factories, stores, companies and service organisations: websites, apps, stores, systems and automation.'},
  },
  '/about': {
    title: {ar: 'من نحن', en: 'About us'},
    description: {ar: 'تعرّف على ديجيتال إيدج: رؤيتنا ورسالتنا وقيمنا وطريقة عملنا في تصميم الحلول الرقمية وتطويرها وتشغيلها.', en: 'Meet Digital Edge: our vision, mission and values, and how we design, build and run digital solutions.'},
  },
  '/services': {
    title: {ar: 'خدماتنا', en: 'Our services'},
    description: {ar: 'ثماني خدمات رقمية: المواقع وتطبيقات الويب، الجوال، المتاجر الإلكترونية، الأنظمة، التصميم، الأتمتة والذكاء الاصطناعي، التسويق، وتشغيل المتاجر.', en: 'Eight digital services: websites and web apps, mobile apps, online stores, business systems, design, automation and AI, marketing, and store operations.'},
  },
  '/industries': {
    title: {ar: 'القطاعات التي نخدمها', en: 'Industries we serve'},
    description: {ar: 'حلول رقمية للمصانع والمتاجر والشركات والمنشآت الخدمية، مرتبطة بخدمات ديجيتال إيدج.', en: 'Digital solutions for factories, stores, companies and service organisations, matched to Digital Edge services.'},
  },
  '/work': {
    title: {ar: 'أعمالنا', en: 'Our work'},
    description: {ar: 'نماذج تطبيقية مبنية ومشاريع منشورة من ديجيتال إيدج، مصنفة حسب الخدمة، مع تجارب مباشرة حين تتوفر.', en: 'Built concepts and published projects from Digital Edge, grouped by service, with live demos where available.'},
  },
  '/demos': {
    title: {ar: 'جرّب المشاريع', en: 'Try the demos'},
    description: {ar: 'تجارب تفاعلية توضيحية لأنواع الحلول التي نبنيها؛ نماذج استعراضية ببيانات تجريبية لا مشاريع عملاء.', en: 'Interactive demos of the kinds of solutions we build — showcase concepts with sample data, not client projects.'},
  },
  '/faq': {
    title: {ar: 'الأسئلة الشائعة', en: 'Frequently asked questions'},
    description: {ar: 'إجابات عن بدء المشروع والنطاق والتكلفة والتنفيذ والتسليم والملكية والدعم، مع بحث في الأسئلة.', en: 'Answers about starting a project, scope, cost, delivery, ownership and support, with question search.'},
  },
  '/contact': {
    title: {ar: 'تواصل معنا', en: 'Contact us'},
    description: {ar: 'تواصل مع فريق ديجيتال إيدج عبر القنوات المتاحة أو أرسل رسالة قصيرة عن مشروعك.', en: 'Reach the Digital Edge team through the available channels, or send a short message about your project.'},
  },
  '/project-builder': {
    title: {ar: 'اطلب مشروعك', en: 'Start your project'},
    description: {ar: 'اطلب مشروعك على خطوات: الخدمة، الاحتياج، النطاق الاختياري، بيانات التواصل، ثم المراجعة والإرسال.', en: 'Request your project step by step: the service, your need, optional scope, contact details, then review and send.'},
  },
  '/insights': {
    title: {ar: 'المعرفة', en: 'Insights'},
    description: {ar: 'مقالات قصيرة من ديجيتال إيدج حول تخطيط الحلول الرقمية وتنفيذها.', en: 'Short articles from Digital Edge on planning and delivering digital solutions.'},
  },
  '/process': {
    title: {ar: 'كيف نعمل', en: 'How we work'},
    description: {ar: 'مراحل العمل من فهم الاحتياج وتحديد النطاق إلى التصميم والتطوير والاختبار والإطلاق والدعم.', en: 'Our process, from understanding the need and defining scope to design, build, testing, launch and support.'},
  },
  '/solutions': {
    title: {ar: 'حلول الأعمال', en: 'Business solutions'},
    description: {ar: 'حلول أنظمة حسب الطلب للنقل والمصانع والفروع والتوصيل والمالية والأتمتة، يتحدد نطاقها بعد تحليل الإجراءات.', en: 'Custom system solutions for logistics, manufacturing, retail, delivery, finance and automation, scoped after a workflow review.'},
  },
  '/solutions/logistics': {
    title: {ar: 'حلول النقل والخدمات اللوجستية', en: 'Logistics & transport solutions'},
    description: {ar: 'نظام يتابع الشحنات والسائقين والتوزيع وإثبات التسليم، من استلام الطلب إلى وصوله.', en: 'A system that tracks shipments, drivers, dispatch and proof of delivery, from order intake to arrival.'},
  },
  '/solutions/manufacturing': {
    title: {ar: 'أنظمة إدارة المصانع', en: 'Manufacturing management systems'},
    description: {ar: 'رؤية مترابطة لأوامر الإنتاج والمواد الخام والمخزون والجودة والصيانة في المصنع.', en: 'A connected view of production orders, materials, stock, quality and maintenance on the factory floor.'},
  },
  '/solutions/retail': {
    title: {ar: 'أنظمة المحلات والفروع', en: 'Retail & branch systems'},
    description: {ar: 'متابعة المبيعات والمشتريات والعملاء وتقارير الفروع في نظام واحد.', en: 'Follow sales, purchases, customers and branch reports in a single system.'},
  },
  '/solutions/delivery': {
    title: {ar: 'منصات توصيل الطلبات', en: 'Delivery platforms'},
    description: {ar: 'تجربة تجمع تطبيق العميل وواجهة المتجر وتطبيق المندوب ولوحة الإدارة.', en: 'One experience joining the customer app, store portal, courier app and admin dashboard.'},
  },
  '/solutions/finance': {
    title: {ar: 'حلول المحاسبة والفوترة', en: 'Finance & invoicing solutions'},
    description: {ar: 'بيانات مالية متصلة بعملياتك: الفواتير والمصروفات والتحصيل والتقارير.', en: 'Financial information connected to your operations: invoices, expenses, collections and reports.'},
  },
  '/solutions/custom-automation': {
    title: {ar: 'الأتمتة حسب الطلب', en: 'Custom automation'},
    description: {ar: 'تدفّق عمل يناسب منشأتك: ربط الأدوات والموافقات والتنبيهات والمساعدين الذكيين.', en: 'A workflow shaped around your organisation: connected tools, approvals, alerts and AI assistants.'},
  },
  '/legal/privacy': {
    title: {ar: 'سياسة الخصوصية', en: 'Privacy policy'},
    description: {ar: 'كيف نتعامل مع البيانات المرسلة عبر نماذج الموقع وأغراضها وطلبات تصحيحها أو حذفها (مسودة قيد المراجعة).', en: 'How we handle information sent through the site’s forms, why, and how to correct or delete it (draft under review).'},
  },
  '/legal/terms': {
    title: {ar: 'شروط استخدام الموقع', en: 'Website terms'},
    description: {ar: 'شروط استخدام موقع ديجيتال إيدج ونماذجه التفاعلية ومحتواه (مسودة قيد المراجعة).', en: 'Terms for using the Digital Edge website, its interactive demos and its content (draft under review).'},
  },
  '/legal/contracting': {
    title: {ar: 'التعاقد والدفع والإلغاء', en: 'Contracting, payment & cancellation'},
    description: {ar: 'كيف يتحدد النطاق والدفعات والتعديلات والإلغاء وملكية المخرجات في الاتفاق (مسودة قيد المراجعة).', en: 'How scope, payments, changes, cancellation and ownership are set in the agreement (draft under review).'},
  },
  '/legal/support': {
    title: {ar: 'الدعم والصيانة', en: 'Support & maintenance'},
    description: {ar: 'نطاق الدعم والصيانة بعد التسليم وأزمنة الاستجابة كما يحددها الاتفاق (مسودة قيد المراجعة).', en: 'Support and maintenance after delivery, and response times, as set by the agreement (draft under review).'},
  },
} satisfies Record<string, PageSeo>;

export type SeoPath = keyof typeof pageSeo;
