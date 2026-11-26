import {mainNavigation} from '../content/navigation';
// محتوى الفوتر وروابطه. بيانات التواصل في contact.ts والبيانات القانونية في company.ts.
// QR: أضف مسار أصل فعلي داخل public فقط بعد توفيره؛ الفراغ يُخفيه ولا ينشئ رمزًا وهميًا.
export const footerContent={
  tagline:['نطوّر أفكارك إلى حلول رقمية','We turn your ideas into digital solutions'] as const,
  explore:mainNavigation,
  featuredServices:['websites','mobile-apps','ecommerce','business-systems','design'],
  legal:[{url:'/legal/privacy',ar:'الخصوصية',en:'Privacy'},{url:'/legal/terms',ar:'الشروط والأحكام',en:'Terms & conditions'}],
};
