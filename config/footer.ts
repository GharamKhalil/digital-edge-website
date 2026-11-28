import {mainNavigation} from '../content/navigation';
import {SERVICE_IDS} from '../content/catalog/services';
// محتوى الفوتر وروابطه. بيانات التواصل في contact.ts والبيانات القانونية في company.ts.
// QR: أضف مسار أصل فعلي داخل public فقط بعد توفيره؛ الفراغ يُخفيه ولا ينشئ رمزًا وهميًا.
export const footerContent={
  tagline:['نطوّر أفكارك إلى حلول رقمية','We turn your ideas into digital solutions'] as const,
  explore:mainNavigation,
  // الخدمات الثماني بترتيب السجل الموحد (لا قائمة موازية).
  featuredServices:SERVICE_IDS,
  legal:[{url:'/legal/privacy',ar:'الخصوصية',en:'Privacy'},{url:'/legal/terms',ar:'الشروط والأحكام',en:'Terms & conditions'}],
};
