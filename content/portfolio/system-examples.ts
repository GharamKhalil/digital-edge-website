import type {WebsiteExample} from './website-examples';

// نماذج توضيحية للأنظمة، بالترتيب نفسه في المعارض.
export const systemExamples: readonly WebsiteExample[] = [
  {
    id: 'edara',
    name: {ar: 'إدارة', en: 'Edara'},
    sector: {ar: 'نظام إدارة الموارد البشرية', en: 'Human resources management system'},
    description: {ar: 'نموذج لنظام إداري يجمع إدارة الموظفين والحضور والإجازات والرواتب وتقييم الأداء في لوحة تحكم مركزية.', en: 'An illustrative HR management system bringing employee records, attendance, leave, payroll and performance into a central dashboard.'},
    features: {ar: ['إدارة الموظفين', 'الحضور والانصراف', 'الإجازات والطلبات', 'الرواتب والمزايا', 'الأداء والتقييم', 'التقارير والإحصائيات'], en: ['Employee management', 'Attendance', 'Leave and requests', 'Payroll and benefits', 'Performance reviews', 'Reports and statistics']},
    colors: ['#0863DF', '#10284B', '#FFFFFF', '#F2F5F9'],
    background: '#DFEBF9',
    image: '/assets/portfolio/systems/edara.png',
  },
  {
    id: 'makhzon',
    name: {ar: 'مخزون', en: 'Makhzon'},
    sector: {ar: 'نظام إدارة المخزون والمستودعات', en: 'Inventory and warehouse management system'},
    description: {ar: 'نموذج لنظام يدير المنتجات والمستودعات ويتابع حركة المخزون وأوامر الشراء والموردين، مع مؤشرات وتنبيهات للمخزون.', en: 'An illustrative system for products and warehouses, tracking inventory movement, purchase orders and suppliers alongside stock indicators and alerts.'},
    features: {ar: ['إدارة الأصناف والمنتجات', 'إدارة المستودعات', 'متابعة الوارد والصادر', 'أوامر الشراء', 'إدارة الموردين', 'الجرد والتقارير'], en: ['Items and products', 'Warehouse management', 'Inbound and outbound stock', 'Purchase orders', 'Supplier management', 'Inventory and reports']},
    colors: ['#073B2B', '#148055', '#FFFFFF', '#F2F5F4'],
    background: '#E1F0E9',
    image: '/assets/portfolio/systems/makhzon.png',
  },
  {
    id: 'masnaa',
    name: {ar: 'مصنع', en: 'Masnaa'},
    sector: {ar: 'نظام إدارة التصنيع والعمليات', en: 'Manufacturing and operations management system'},
    description: {ar: 'نموذج لنظام يتابع العمليات الصناعية وخطوط الإنتاج وكفاءة الآلات وجودة الإنتاج وأعمال الصيانة.', en: 'An illustrative system for monitoring industrial operations, production lines, machine efficiency, production quality and maintenance.'},
    features: {ar: ['إدارة أوامر الإنتاج', 'مراقبة خطوط الإنتاج', 'تخطيط الورديات', 'مراقبة الجودة', 'إدارة الصيانة', 'التقارير الصناعية'], en: ['Production orders', 'Production line monitoring', 'Shift planning', 'Quality control', 'Maintenance management', 'Industrial reports']},
    colors: ['#ED7800', '#222831', '#FFFFFF', '#F2F3F6'],
    background: '#F7E8D9',
    image: '/assets/portfolio/systems/masnaa.png',
  },
];
