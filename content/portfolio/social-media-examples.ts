import type {Bi} from '../catalog/services';

// نماذج توضيحية؛ الأرقام في الصور لا تمثل نتائج الشركة.
export type SocialMediaExample = {id: string; name: Bi; description: Bi; image: string; background: string; accent: string};
export const socialMediaExamples: readonly SocialMediaExample[] = [
  {id:'performance-analysis', name:{ar:'تقارير الأداء والتحليلات',en:'Performance reports and analytics'}, description:{ar:'متابعة مؤشرات الوصول والتفاعل ونمو الجمهور، وتحليل أداء المحتوى لدعم القرارات التسويقية.',en:'Monitor reach, engagement and audience growth, and analyze content performance to support marketing decisions.'}, image:'/assets/portfolio/social-media/social-04.png',background:'#eef2f5',accent:'#1d4059'},
  {id:'social-media-management', name:{ar:'إدارة منصات التواصل الاجتماعي',en:'Social media management'}, description:{ar:'تنظيم حضور العلامة التجارية عبر المنصات وإدارة المحتوى والنشر بما يتناسب مع الجمهور المستهدف.',en:'Organize a brand’s presence across platforms and manage content and publishing for its target audience.'}, image:'/assets/portfolio/website-updates/image2.png',background:'#eef2f5',accent:'#1d4059'},
  {id:'creative-planning', name:{ar:'الاستراتيجية والتخطيط الإبداعي',en:'Strategy and creative planning'}, description:{ar:'إعداد خطة محتوى متكاملة وتحديد أسلوب التصاميم والرسائل التسويقية بما ينسجم مع الهوية البصرية.',en:'Prepare an integrated content plan and define designs and marketing messages aligned with the visual identity.'}, image:'/assets/portfolio/website-updates/image3.png',background:'#eef2f5',accent:'#1d4059'},
  {id:'campaign-scheduling', name:{ar:'جدولة المحتوى ومتابعة الحملات',en:'Content scheduling and campaign monitoring'}, description:{ar:'تنظيم تقويم النشر ومتابعة التفاعل وتحليل أداء الحملات لتحسين المحتوى باستمرار.',en:'Organize the publishing calendar, monitor engagement and analyze campaign performance to improve content.'}, image:'/assets/portfolio/website-updates/image4.png',background:'#eef2f5',accent:'#1d4059'},
];
