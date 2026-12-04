import type {Bi, BiList} from './types';

// بيانات العرض المشتركة؛ الصور تُضاف من الملفات الأصلية المرفقة فقط.
export type WebsiteExample = {
  id: string;
  name: Bi;
  sector: Bi;
  description: Bi;
  features: BiList;
  colors: readonly string[];
  background: string;
  image: string;
};

export const websiteExamples: readonly WebsiteExample[] = [
  {
    id: 'jamalak-factory',
    name: {ar: 'مصنع جمالك', en: 'Jamalak Factory'},
    sector: {ar: 'صناعة مستحضرات التجميل', en: 'Cosmetics manufacturing'},
    description: {ar: 'موقع تعريفي لمصنع مستحضرات التجميل، يستعرض خدمات التصنيع وتطوير التركيبات والقدرات الإنتاجية وحلول التصنيع للعلامات التجارية الخاصة.', en: 'A cosmetics factory website presenting manufacturing, formulation development, production capabilities and private-label solutions.'},
    features: {ar: ['التعريف بالمصنع', 'عرض خدمات التصنيع', 'تطوير التركيبات', 'التصنيع للعلامات التجارية الخاصة', 'الجودة والقدرات الإنتاجية'], en: ['Factory introduction', 'Manufacturing services', 'Formulation development', 'Private-label manufacturing', 'Quality and production capabilities']},
    colors: ['#80213F', '#C7617D', '#F2DCE0', '#FCF6F6', '#C9A063'],
    background: '#F2DCE0',
    image: '/assets/portfolio/websites/jamalak-factory.png',
  },
  {
    id: 'abaad-real-estate',
    name: {ar: 'أبعاد العقارية', en: 'Abaad Real Estate'},
    sector: {ar: 'القطاع العقاري', en: 'Real estate'},
    description: {ar: 'منصة لاستعراض العقارات السكنية والاستثمارية والبحث عنها، مع عرض الأسعار والتفاصيل وتسهيل التواصل وإضافة العقارات للبيع أو التأجير.', en: 'A real-estate platform concept for browsing and searching residential and investment properties, viewing prices and details, contacting the team and listing properties for sale or rent.'},
    features: {ar: ['استعراض العقارات', 'البحث والتصفية', 'تفاصيل العقارات والأسعار', 'المفضلة', 'إضافة العقارات'], en: ['Property listings', 'Search and filters', 'Property details and prices', 'Favorites', 'Property submission']},
    colors: ['#06332E', '#164740', '#E4B253', '#F8F3ED', '#092A27'],
    background: '#E6DED0',
    image: '/assets/portfolio/websites/abaad-real-estate.png',
  },
  {
    id: 'nawa-technology',
    name: {ar: 'نواة التقنية', en: 'Nawa Technology'},
    sector: {ar: 'تقنية المعلومات', en: 'Information technology'},
    description: {ar: 'موقع تعريفي لشركة تقنية تقدم حلولًا رقمية تشمل تطوير المواقع وتطبيقات الجوال والمتاجر الإلكترونية والأتمتة والذكاء الاصطناعي.', en: 'A technology company website presenting digital services across websites, mobile apps, online stores, automation and AI.'},
    features: {ar: ['عرض الخدمات التقنية', 'التعريف بالشركة', 'معرض الأعمال', 'طلب عروض الأسعار', 'التواصل مع الشركة'], en: ['Technology services', 'Company introduction', 'Portfolio', 'Quote requests', 'Contact']},
    colors: ['#0B203D', '#00B5B8', '#009BA5', '#F2F5F7', '#FFFFFF'],
    background: '#DDEFF0',
    image: '/assets/portfolio/websites/nawa-technology.png',
  },
];
