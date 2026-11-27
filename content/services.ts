import type {Service} from '../lib/types';
import {serviceCatalog} from './catalog/services';
// عرض مشتق من السجل الموحد content/catalog/services.ts بالشكل القديم الذي تستخدمه المكونات الحالية.
// `slug` هنا هو معرّف الخدمة الثابت (يساوي رابط صفحتها حاليًا). لا تضف خدمات هنا.
export const services:Service[]=serviceCatalog.map(service=>({slug:service.id,ar:service.name.ar,en:service.name.en,heading:service.heading.ar,headingEn:service.heading.en,description:service.summary.ar,descriptionEn:service.summary.en,asset:service.asset,icon:service.icon,features:service.highlights.ar,featuresEn:service.highlights.en,demo:service.demo}));
export const solutions=[
{slug:'logistics',ar:'النقل والخدمات اللوجستية',en:'Logistics & transport',desc:'من استلام الطلب إلى إثبات التسليم.',descEn:'From order intake to proof of delivery.',modules:['الشحنات','السائقون','التوزيع','إثبات التسليم'],modulesEn:['Shipments','Drivers','Dispatch','Proof of delivery'],demo:'orders',asset:'operations'},
{slug:'manufacturing',ar:'المصانع والإنتاج',en:'Manufacturing operations',desc:'رؤية مترابطة للإنتاج والعمليات.',descEn:'Connected production and operational oversight.',modules:['أوامر الإنتاج','المواد الخام','المخزون','الجودة والصيانة'],modulesEn:['Production orders','Materials','Stock','Quality & maintenance'],demo:'inventory',asset:'systems'},
{slug:'retail',ar:'المحلات والفروع',en:'Retail & branches',desc:'تابع المبيعات والمخزون والفروع.',descEn:'Keep sales, inventory and branches in view.',modules:['المبيعات','المشتريات','العملاء','تقارير الفروع'],modulesEn:['Sales','Purchases','Customers','Branch reports'],demo:'inventory',asset:'store'},
{slug:'delivery',ar:'منصات توصيل الطلبات',en:'Delivery platforms',desc:'تجربة تجمع العميل والمتجر والمندوب.',descEn:'One connected experience for customers, stores and couriers.',modules:['تطبيق العميل','واجهة المتجر','تطبيق المندوب','لوحة الإدارة'],modulesEn:['Customer app','Store portal','Courier app','Admin dashboard'],demo:'orders',asset:'mobile'},
{slug:'finance',ar:'المحاسبة والفوترة',en:'Finance & invoicing',desc:'بيانات مالية متصلة بعملياتك.',descEn:'Financial information connected to your operations.',modules:['الفواتير','المصروفات','التحصيل','التقارير'],modulesEn:['Invoices','Expenses','Collections','Reports'],demo:'finance',asset:'systems'},
{slug:'custom-automation',ar:'الأتمتة حسب الطلب',en:'Custom automation',desc:'تدفّق عمل يناسب منشأتك.',descEn:'A workflow shaped around your business.',modules:['ربط الأدوات','الموافقات','التنبيهات','المساعدون الذكيون'],modulesEn:['Integrations','Approvals','Alerts','AI assistants'],demo:'automation',asset:'integrations'}
];
export const steps=[
['نفهم مشروعك','Discovery','نتعرّف على نشاطك ومستخدميك وأهدافك.','We learn about your business, users and objectives.','ملخص احتياج ومتطلبات','A discovery brief'],
['نحدّد الطريق','Scope','نوضّح الوظائف والتسليمات والمدة والتكلفة.','We define features, deliverables, timing and cost.','نطاق عمل وخطة تنفيذ','A scope and delivery plan'],
['نصمّم التجربة','Design','نحوّل المتطلبات إلى واجهات قابلة للمراجعة.','We turn requirements into reviewable interfaces.','رحلات مستخدم ونموذج واجهات','User journeys and an interactive prototype'],
['نطوّر ونختبر','Build & test','ننّفذ على مراحل ونراجع الوظائف والتجربة.','We build in stages and review usability and functionality.','وظائف مختبرة ضمن النطاق','Tested features within scope'],
['نطلق وندعم','Launch & support','نجهّز الإطلاق ونسلّم الوثائق وخيارات الدعم.','We prepare launch, handover and ongoing support options.','تسليم موثّق وخطة دعم','Documented handover and support options']
];
