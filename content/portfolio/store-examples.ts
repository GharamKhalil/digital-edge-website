import type {WebsiteExample} from './website-examples';

// نماذج مرئية توضيحية للمتاجر، بالترتيب نفسه في المعرض.
export const storeExamples: readonly WebsiteExample[] = [
  {
    id: 'madar',
    name: {ar: 'مدار', en: 'Madar'},
    sector: {ar: 'الأجهزة والإلكترونيات', en: 'Electronics and devices'},
    description: {ar: 'نموذج متجر إلكتروني للأجهزة الذكية والإلكترونيات، يعرض فئات المنتجات والعروض وبطاقات المنتجات ضمن واجهة تسوق واضحة.', en: 'An illustrative electronics storefront featuring product categories, promotions and product cards in a clear shopping interface.'},
    features: {ar: ['فئات المنتجات', 'البحث عن المنتجات', 'العروض والخصومات', 'المفضلة', 'سلة التسوق'], en: ['Product categories', 'Product search', 'Offers and discounts', 'Favorites', 'Shopping cart']},
    colors: ['#0B315E', '#0875F5', '#DBE9F7', '#F3F5F8', '#FFFFFF'],
    background: '#DBE9F7',
    image: '/assets/portfolio/stores/madar-electronics.png',
  },
  {
    id: 'leen',
    name: {ar: 'لين', en: 'Leen'},
    sector: {ar: 'الأزياء والعبايات', en: 'Fashion and abayas'},
    description: {ar: 'نموذج متجر للأزياء والعبايات، يعرض المجموعات والمنتجات الأكثر طلبًا بتصميم هادئ وألوان طبيعية.', en: 'An illustrative fashion and abaya storefront presenting collections and popular products in a calm, natural palette.'},
    features: {ar: ['عرض المجموعات', 'البحث عن المنتجات', 'المنتجات الأكثر طلبًا', 'المفضلة', 'سلة التسوق'], en: ['Collections', 'Product search', 'Popular products', 'Favorites', 'Shopping cart']},
    colors: ['#4B5031', '#A69F86', '#C9B7A6', '#EAE5D9', '#F8F5F1'],
    background: '#EAE5D9',
    image: '/assets/portfolio/stores/leen-fashion.png',
  },
  {
    id: 'sufra',
    name: {ar: 'سُفرة', en: 'Sufra'},
    sector: {ar: 'المطاعم والطعام', en: 'Restaurants and food'},
    description: {ar: 'نموذج واجهة لطلب الطعام، يعرض قائمة الأطباق والعروض وبطاقات الوجبات بألوان مستوحاة من هوية المطعم.', en: 'An illustrative food-ordering interface presenting menu items, offers and meal cards in a restaurant-inspired palette.'},
    features: {ar: ['قائمة الطعام', 'عرض الأطباق', 'العروض', 'المفضلة', 'سلة الطلبات'], en: ['Food menu', 'Dish listings', 'Offers', 'Favorites', 'Order cart']},
    colors: ['#8D1720', '#E83B18', '#F4DEDC', '#F8F2EF', '#FFFFFF'],
    background: '#F4DEDC',
    image: '/assets/portfolio/stores/sufra-restaurant.png',
  },
];
