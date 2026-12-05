import {mainNavigation} from '../content/navigation';
import {SERVICE_IDS} from '../content/catalog/services';
// محتوى الفوتر وروابطه. بيانات التواصل في contact.ts والبيانات القانونية في company.ts.
// QR: أضف مسار أصل فعلي داخل public فقط بعد توفيره؛ الفراغ يُخفيه ولا ينشئ رمزًا وهميًا.
export const footerContent={
  tagline:['نصمّم ونطوّر المواقع وتطبيقات الجوال والمتاجر الإلكترونية، ونقدّم خدمات الهوية والتسويق الرقمي لنساعد أعمالك على الوصول إلى عملائها.','We design and develop websites, mobile apps and online stores, and provide branding and digital marketing services to help businesses reach their customers.'] as const,
  explore:mainNavigation,
  // الخدمات الثماني بترتيب السجل الموحد (لا قائمة موازية).
  featuredServices:SERVICE_IDS,
  legal:[{url:'/legal/privacy',ar:'الخصوصية',en:'Privacy'},{url:'/legal/terms',ar:'الشروط والأحكام',en:'Terms & conditions'}],
};
