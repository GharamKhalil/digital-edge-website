import type {Bi} from '../catalog/services';

/** نماذج بصرية توضيحية وليست توثيقًا لأعمال عملاء. */
export type BrandingExample = {
  id: string;
  name: Bi;
  sector: Bi;
  description: Bi;
  image: string;
  background: string;
  accent: string;
};

export const brandingExamples: readonly BrandingExample[] = [
  {
    id: 'rakaez',
    name: {ar: 'ركائز', en: 'RAKAEZ'},
    sector: {ar: 'التطوير والاستثمار', en: 'Development and investment'},
    description: {ar: 'هوية مؤسسية متكاملة تجمع بين الفخامة والاحترافية، وتعكس الثقة والقوة في قطاع التطوير والاستثمار.', en: 'A complete corporate identity combining luxury and professionalism to convey confidence and strength in development and investment.'},
    image: '/assets/portfolio/branding/rakaez.png',
    background: '#172a42',
    accent: '#b18b59',
  },
  {
    id: 'rivan-events',
    name: {ar: 'ريفان', en: 'RIVAN EVENTS'},
    sector: {ar: 'تنظيم الفعاليات والمناسبات', en: 'Events and occasions'},
    description: {ar: 'هوية بصرية راقية بتفاصيل ناعمة، تعكس الأناقة والتميز في تجربة المناسبات والفعاليات.', en: 'A refined visual identity with delicate details that conveys elegance and distinction throughout the events experience.'},
    image: '/assets/portfolio/branding/rivan-events.png',
    background: '#e9e0e4',
    accent: '#8d6f80',
  },
  {
    id: 'breeze',
    name: {ar: 'بريز', en: 'Breeze'},
    sector: {ar: 'المتاجر ومنتجات أسلوب الحياة', en: 'Retail and lifestyle products'},
    description: {ar: 'هوية تجارية عصرية ومنعشة، تجمع بين جاذبية الألوان وأناقة التغليف وتناسق تجربة التسوق.', en: 'A fresh, contemporary brand identity bringing together appealing colors, elegant packaging and a cohesive shopping experience.'},
    image: '/assets/portfolio/branding/breeze.png',
    background: '#f2e3dc',
    accent: '#284c60',
  },
  {
    id: 'al-riyada-factory',
    name: {ar: 'مصنع الريادة', en: 'Al-Riyada Factory'},
    sector: {ar: 'الصناعة والتصنيع', en: 'Industry and manufacturing'},
    description: {ar: 'هوية صناعية متكاملة تعكس القوة والجودة والاحترافية، وتمتد من المطبوعات المؤسسية إلى التغليف والزي الموحد.', en: 'A complete industrial identity expressing strength, quality and professionalism across corporate stationery, packaging and uniforms.'},
    image: '/assets/portfolio/branding/al-riyada-factory.png',
    background: '#e2eaf1',
    accent: '#ef7a1a',
  },
  {
    id: 'raheeq',
    name: {ar: 'رحيق', en: 'RAHEEQ'},
    sector: {ar: 'المطاعم والأغذية', en: 'Restaurants and food'},
    description: {ar: 'هوية بصرية دافئة مستوحاة من الطبيعة، تجمع بين الأصالة والبساطة، وتمنح تجربة المطعم طابعًا مميزًا ومتناسقًا.', en: 'A warm, nature-inspired visual identity combining authenticity and simplicity for a distinctive, cohesive restaurant experience.'},
    image: '/assets/portfolio/branding/raheeq.png',
    background: '#ece8dd',
    accent: '#ba6d38',
  },
];
