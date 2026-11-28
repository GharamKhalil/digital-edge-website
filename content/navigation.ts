// التنقل الرئيسي: مصدر واحد للهيدر والتذييل. محتوى القوائم المنسدلة في navigation-menus.ts (مشتق من السجلات).
// هذا الملف بلا استيرادات حتى تقرأه اختبارات Node مباشرة.
export type NavMenu = 'services' | 'industries' | 'work';
export type NavItem = {url: string; ar: string; en: string; menu?: NavMenu};

export const mainNavigation: readonly NavItem[] = [
  {url: '/', ar: 'الرئيسية', en: 'Home'},
  {url: '/about', ar: 'من نحن', en: 'About us'},
  {url: '/services', ar: 'خدماتنا', en: 'Services', menu: 'services'},
  {url: '/industries', ar: 'القطاعات', en: 'Industries', menu: 'industries'},
  {url: '/work', ar: 'أعمالنا', en: 'Our work', menu: 'work'},
  {url: '/faq', ar: 'الأسئلة الشائعة', en: 'FAQ'},
];

/** التواصل خارج الصف الرئيسي (الخطة): زر وسائل التواصل وزر "ابدأ مشروعك" في الهيدر، ورابط صريح في قائمة الجوال والتذييل. */
export const contactNavigation: NavItem = {url: '/contact', ar: 'تواصل معنا', en: 'Contact us'};
