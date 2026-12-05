import type {Bi} from '../catalog/services';

/** صور توضيحية للخدمة، وليست نتائج أو أعمالًا موثقة لعملاء. */
export type SocialMediaExample = {
  id: string;
  name: Bi;
  description: Bi;
  image: string;
  background: string;
  accent: string;
};

export const socialMediaExamples: readonly SocialMediaExample[] = [
  {
    id: 'performance-analysis',
    name: {ar: 'تحليل الأداء وقياس النتائج', en: 'Performance analysis and measurement'},
    description: {ar: 'تحليل مؤشرات الأداء والوصول والتفاعل وإعداد التقارير التسويقية لتحسين النتائج.', en: 'Analyzing performance, reach and engagement metrics and preparing marketing reports to improve results.'},
    image: '/assets/portfolio/social-media/social-01.png',
    background: '#eef2f5', accent: '#1d4059',
  },
  {
    id: 'social-media-management',
    name: {ar: 'إدارة منصات التواصل الاجتماعي', en: 'Social media management'},
    description: {ar: 'إدارة الحسابات الرقمية وصناعة المحتوى الإبداعي وتعزيز حضور العلامة التجارية.', en: 'Managing digital accounts, creating engaging content and strengthening a brand’s presence.'},
    image: '/assets/portfolio/social-media/social-02.png',
    background: '#eef2f5', accent: '#1d4059',
  },
  {
    id: 'marketing-strategies',
    name: {ar: 'الاستراتيجيات والخطط التسويقية', en: 'Marketing strategies and plans'},
    description: {ar: 'إعداد الخطط التسويقية وتطوير الهوية الرقمية للمحتوى وبناء استراتيجيات الحملات.', en: 'Preparing marketing plans, developing a digital content identity and building campaign strategies.'},
    image: '/assets/portfolio/social-media/social-03.png',
    background: '#eef2f5', accent: '#1d4059',
  },
  {
    id: 'digital-campaigns',
    name: {ar: 'إدارة المحتوى والحملات الرقمية', en: 'Content and digital campaign management'},
    description: {ar: 'تخطيط المحتوى وجدولة النشر وإدارة الحملات الإعلانية ومتابعة أدائها.', en: 'Planning content, scheduling posts, managing advertising campaigns and monitoring their performance.'},
    image: '/assets/portfolio/social-media/social-04.png',
    background: '#eef2f5', accent: '#1d4059',
  },
];
