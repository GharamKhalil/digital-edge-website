import type {WebsiteExample} from './website-examples';

// نماذج مرئية توضيحية؛ المزايا والتكاملات المعروضة ليست خدمات تعمل فعليًا.
export const automationExamples: readonly WebsiteExample[] = [
  {
    id: 'mujeeb',
    name: {ar: 'مجيب', en: 'Mujeeb'},
    sector: {ar: 'أتمتة خدمة العملاء بالذكاء الاصطناعي', en: 'AI customer service automation'},
    description: {ar: 'نموذج توضيحي لمنصة لإدارة محادثات العملاء والرد على الاستفسارات بالاعتماد على قاعدة المعرفة، مع تصور لتحويل المحادثات ومتابعة الطلبات.', en: 'An illustrative customer conversation platform showing knowledge-based responses, conversation handoffs and order follow-up.'},
    features: {ar: ['الردود الذكية التلقائية', 'إدارة المحادثات', 'قاعدة المعرفة', 'التكامل مع قنوات التواصل', 'تقارير خدمة العملاء'], en: ['Automated intelligent replies', 'Conversation management', 'Knowledge base', 'Communication channel integrations', 'Customer service reports']},
    colors: ['#5A35DD', '#152247', '#EAE5FA', '#F5F5FB', '#FFFFFF'],
    background: '#EAE5FA',
    image: '/assets/portfolio/automation/mujeeb.png',
  },
  {
    id: 'masar',
    name: {ar: 'مسار', en: 'Masar'},
    sector: {ar: 'أتمتة العمليات وسير العمل', en: 'Process and workflow automation'},
    description: {ar: 'نموذج توضيحي لمنصة تربط التطبيقات والخدمات في سير عمل يبدأ باستقبال البيانات والتحقق منها وتحليلها، وصولًا إلى تسجيلها وإرسال الإشعارات. التكاملات الظاهرة أمثلة تصميمية.', en: 'An illustrative workflow connecting applications and services to receive, validate, analyze and record data and send notifications. The integrations shown are design examples.'},
    features: {ar: ['أتمتة سير العمل', 'تصور للتكامل مع n8n', 'ربط التطبيقات عبر API وWebhook', 'معالجة البيانات بالذكاء الاصطناعي', 'متابعة التنفيذ والسجلات'], en: ['Workflow automation', 'Illustrative n8n integration', 'Application links via API and webhook', 'AI data processing', 'Execution monitoring and logs']},
    colors: ['#161B23', '#FF7621', '#F1E4D8', '#ECEFF1', '#FFFFFF'],
    background: '#F1E4D8',
    image: '/assets/portfolio/automation/masar.png',
  },
  {
    id: 'brandia',
    name: {ar: 'برانديا', en: 'Brandia'},
    sector: {ar: 'أتمتة صناعة المحتوى بالذكاء الاصطناعي', en: 'AI content creation automation'},
    description: {ar: 'نموذج توضيحي لمنصة تساعد في تصور إنشاء المحتوى التسويقي والتصاميم وفق الهوية البصرية، وتنظيم المشاريع وجدولة المحتوى.', en: 'An illustrative platform concept for creating branded marketing content and designs, organizing projects and scheduling content.'},
    features: {ar: ['توليد المحتوى بالذكاء الاصطناعي', 'إنشاء التصاميم والنصوص التسويقية', 'إدارة الهوية البصرية', 'إدارة المشاريع والمحتوى', 'جدولة المنشورات'], en: ['AI content generation', 'Marketing designs and copy', 'Visual identity management', 'Project and content management', 'Post scheduling']},
    colors: ['#073744', '#35B4B3', '#FF7900', '#D8ECEC', '#FFFFFF'],
    background: '#D8ECEC',
    image: '/assets/portfolio/automation/brandia.png',
  },
];
