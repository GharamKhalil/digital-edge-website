import type { Bi, BiList, PortfolioProject, PortfolioServiceSlug, ProjectStatus, ProjectType } from './types';

// سجل النماذج التطبيقية المبنية فعلًا (تجارب مباشرة من تطوير الشركة ببيانات تجريبية، وليست أعمال عملاء).
// يظهر هنا فقط ما له تجربة مبنية ومختبرة. الأعمال المخططة غير الجاهزة في roadmap.ts ولا تُعرض للعامة.
// To add a built concept: append an entry with `status: 'live'` once its demo is built and tested.
// Service pages, /work/concepts/<slug>, the home showcase and the assistant pick it up automatically.
// (33 earlier unbuilt concept entries were retired in Phase 02; see content/catalog/legacy.ts.)

type Seed = {
  n: number; slug: string; ar: string; en: string; service: PortfolioServiceSlug; type: ProjectType;
  status?: ProjectStatus; sector: Bi; summary: Bi; description?: Bi; problem: Bi; solution: Bi;
  colors: string[]; mood: Bi; mark: string; tech: string[]; features: BiList; screens: BiList;
  demo?: PortfolioProject['demo']; images?: string[]; video?: string;
};

const p = (s: Seed): PortfolioProject => ({
  id: 'pf-' + String(s.n).padStart(2, '0'), number: s.n, slug: s.slug, name: { ar: s.ar, en: s.en },
  service: s.service, sector: s.sector, type: s.type, status: s.status ?? 'planned', summary: s.summary,
  description: s.description ?? s.summary, problem: s.problem, solution: s.solution,
  identity: { colors: s.colors, mood: s.mood, mark: s.mark }, tech: s.tech, features: s.features,
  screens: s.screens, demo: s.demo, images: s.images, video: s.video,
});

const web = ['React', 'TypeScript', 'Next.js'];
const three = [...web, 'Three.js', 'WebGL'];

export const portfolioProjects: PortfolioProject[] = [
  // ── 1. Websites ───────────────────────────────────────────────────────────
  p({
    n: 1, slug: 'jamalak-factory', ar: 'مصنع جمالك', en: 'Jamalak Factory', service: 'websites', type: 'website', status: 'live',
    sector: { ar: 'مستحضرات التجميل', en: 'Cosmetics manufacturing' },
    summary: { ar: 'موقع تعريفي فاخر لمصنع مستحضرات تجميل مع معرض عبوات ثلاثي الأبعاد ومختبر تخصيص.', en: 'A premium cosmetics-factory site with a 3D packaging gallery and a customization lab.' },
    description: { ar: 'تجربة سينمائية تبدأ بفيديو افتتاحي، ثم معرض لست عبوات GLB قابلة للتدوير، ومختبر يغير لون العبوة والغطاء مباشرة، وجولة من ست محطات في المصنع، ومساعدة افتراضية باسم جاما تجيب بالكتابة والصوت.', en: 'A cinematic journey: an opening film, six rotatable GLB packages, a lab that recolors body and cap live, a six-station factory tour and a virtual assistant, Jama, with text and voice.' },
    problem: { ar: 'العملاء لا يستطيعون تخيل منتجهم الخاص قبل التواصل مع المصنع.', en: 'Private-label clients cannot picture their product before contacting the factory.' },
    solution: { ar: 'مختبر افتراضي يحوّل الفكرة إلى عبوة ملونة قابلة للتدوير وطلب عرض سعر جاهز.', en: 'A virtual lab that turns an idea into a rotatable, colored package and a ready quote request.' },
    colors: ['#F3D3DC', '#FBF6EF', '#692840', '#C9A46C'], mood: { ar: 'وردي حريري، عاجي، عنابي وذهبي', en: 'Silk pink, ivory, burgundy and gold' }, mark: '✿',
    tech: ['HTML', 'CSS', 'JavaScript', 'model-viewer', 'GLB', 'Web Speech API'],
    features: { ar: ['مقدمة سينمائية بالفيديو', 'معرض منتجات ثلاثي الأبعاد', 'تخصيص ألوان العبوة والغطاء', 'مختبر ابتكار المنتجات', 'جولة افتراضية من ست محطات', 'المساعدة جاما بالكتابة والصوت', 'طلب عرض سعر يُحفظ محليًا'], en: ['Cinematic video intro', '3D product gallery', 'Body & cap color customization', 'Product innovation lab', 'Six-station virtual factory tour', 'Jama assistant with text & voice', 'Locally saved quote request'] },
    screens: { ar: ['الرئيسية', 'عن المصنع', 'المنتجات', 'المنتج 360°', 'التصنيع للغير', 'البحث والتطوير', 'جولة المصنع', 'الجودة', 'المختبر', 'طلب عرض سعر', 'تواصل معنا'], en: ['Home', 'About', 'Products', 'Product 360°', 'Private label', 'R&D', 'Factory tour', 'Quality', 'Lab', 'Quote', 'Contact'] },
    demo: { kind: 'static', src: '/static-demos/jamalak-factory/index.html' },
    images: ['/static-demos/jamalak-factory/assets/hero.webp', '/static-demos/jamalak-factory/assets/collection.webp', '/static-demos/jamalak-factory/assets/lab.webp', '/static-demos/jamalak-factory/assets/factory.webp'],
    video: '/static-demos/jamalak-factory/assets/hero.mp4',
  }),
  p({
    n: 2, slug: 'abaad-real-estate', ar: 'أبعاد العقارية', en: 'Abaad Real Estate', service: 'websites', type: 'website', status: 'live',
    sector: { ar: 'التطوير العقاري', en: 'Real-estate development' },
    summary: { ar: 'تجربة عقارية غامرة: مخطط عام ثلاثي الأبعاد، فيلا قابلة للتفكيك، جولة افتراضية واستوديو تصميم داخلي.', en: 'An immersive property experience: a 3D masterplan, an explodable villa, a virtual tour and an interior studio.' },
    description: { ar: 'اثنتا عشرة واجهة مبرمجة: مدخل سينمائي بتبدل الصباح والغروب والليل، فلسفة معمارية، مستكشف مشاريع بثلاثة أوضاع، تفاصيل مشروع بمجسم ونقاط تفاعلية، مخطط عام ثلاثي الأبعاد بحالات توفر، فيلا تنفصل طوابقها، جولة افتراضية بأربعة أوقات للإضاءة، استوديو تصميم داخلي بثلاثة أنماط، مقارنة ذكية، حاسبة تمويل، حجز معاينة مع ملف ICS، ومساعد عقاري باسم دار ينفذ إجراءات فعلية.', en: 'Twelve programmed interfaces: a cinematic entrance with morning, sunset and night, architectural philosophy, a 3-mode project explorer, project details with a hotspot model, a 3D availability masterplan, an exploded villa, a virtual tour with four lighting moods, an interior studio with three styles, smart comparison, a mortgage calculator, viewing booking with ICS export and DAR, a concierge that performs real in-app actions.' },
    problem: { ar: 'المشترون يتخذون قرارًا كبيرًا اعتمادًا على صور ثابتة ومخططات يصعب فهمها.', en: 'Buyers make a major decision from static photos and hard-to-read plans.' },
    solution: { ar: 'نماذج ثلاثية الأبعاد حقيقية تتيح استكشاف المجمع والفيلا والتصميم الداخلي قبل الشراء، مع أدوات قرار وتمويل وحجز.', en: 'Real 3D models to explore the community, villa and interior before buying, plus decision, finance and booking tools.' },
    colors: ['#F5F1E8', '#C8B69E', '#A78A60', '#35433D', '#1C2522'], mood: { ar: 'أخضر زيتوني، بيج حجري، ذهبي مطفأ وفحمي', en: 'Olive, stone beige, muted gold and charcoal' }, mark: '◫',
    tech: [...three, 'OrbitControls', 'Procedural architecture', 'Web Speech API', 'ICS'],
    features: { ar: ['مدخل سينمائي بثلاث إضاءات', 'مستكشف مشاريع بالبطاقات والقائمة والخريطة', 'مجسم مشروع بنقاط تفاعلية', 'مخطط عام ثلاثي الأبعاد بحالات التوفر', 'فيلا قابلة للتفكيك وإزالة السقف', 'جولة افتراضية بأربعة أوقات', 'استوديو تصميم داخلي مع تراجع ومقارنة قبل وبعد', 'مقارنة عقارات وتوصية مشروحة', 'حاسبة تمويل وثلاثة سيناريوهات', 'حجز معاينة بست خطوات وملف ICS', 'المساعد دار بالكتابة والصوت'], en: ['Cinematic entrance with three lighting moods', 'Project explorer: cards, list and map', 'Project model with hotspots', '3D masterplan with availability', 'Explodable villa with removable roof', 'Virtual tour with four times of day', 'Interior studio with undo and before/after', 'Property comparison with explained recommendation', 'Mortgage calculator with three scenarios', 'Six-step viewing booking with ICS', 'DAR concierge with text & voice'] },
    screens: { ar: ['الرئيسية', 'عن الشركة', 'المشاريع', 'تفاصيل المشروع', 'المخطط العام', 'الوحدات', 'تفاصيل الوحدة', 'الجولة الافتراضية', 'استوديو التصميم', 'المقارنة', 'التمويل', 'حجز المعاينة', 'دار'], en: ['Home', 'About', 'Projects', 'Project details', 'Masterplan', 'Units', 'Unit details', 'Virtual tour', 'Design studio', 'Compare', 'Finance', 'Booking', 'DAR'] },
    demo: { kind: 'react' },
  }),
  p({
    n: 3, slug: 'smile-clinic', ar: 'ابتسامة', en: 'Smile Clinic', service: 'websites', type: 'website', status: 'live',
    sector: { ar: 'طب الأسنان', en: 'Dental care' },
    summary: { ar: 'موقع مجمع أسنان بمجسم فك تفاعلي، شرح إجراءات متحرك، استوديو ابتسامة وحجز مواعيد.', en: 'A dental group site with an interactive jaw, animated procedures, a smile studio and booking.' },
    description: { ar: 'مجسم إجرائي للفك العلوي والسفلي يتيح اختيار أي سن ومعرفة رقمه ووظيفته، وشرح ثلاثي الأبعاد لإجراءات الزراعة والتقويم والتبييض والحشو، واستوديو توضيحي لتصميم الابتسامة، ودليل خدمات وأطباء افتراضيين، وحجز مواعيد، وملف مريض تجريبي، والمساعدة لؤلؤة.', en: 'A procedural upper and lower jaw where any tooth can be selected, 3D explainers for implants, braces, whitening and fillings, an illustrative smile studio, services and fictional doctors, booking, a demo patient file and the Lulu assistant.' },
    problem: { ar: 'المرضى يترددون لأنهم لا يفهمون الإجراء ولا يتخيلون النتيجة.', en: 'Patients hesitate because they cannot understand procedures or picture outcomes.' },
    solution: { ar: 'شرح بصري تفاعلي يبني الثقة، وحجز سريع ومتابعة في ملف المريض.', en: 'Interactive visual explanations that build trust, with fast booking and a patient file.' },
    colors: ['#FFFFFF', '#E3F2FB', '#2FB3B0', '#0D4C6B'], mood: { ar: 'أبيض، أزرق جليدي وتركواز', en: 'White, ice blue and turquoise' }, mark: '◡',
    tech: [...three, 'Procedural anatomy', 'Web Speech API'],
    features: { ar: ['مجسم فك وأسنان تفاعلي', 'إجراءات طبية بحركات ثلاثية الأبعاد', 'استوديو تصميم الابتسامة', 'الخدمات والأطباء', 'حجز المواعيد', 'ملف مريض تجريبي', 'المساعدة لؤلؤة'], en: ['Interactive jaw & teeth model', 'Animated 3D procedures', 'Smile design studio', 'Services & doctors', 'Appointment booking', 'Demo patient file', 'Lulu assistant'] },
    screens: { ar: ['الرئيسية', 'المجسم التفاعلي', 'الإجراءات', 'استوديو الابتسامة', 'الخدمات والأطباء', 'الحجز', 'ملف المريض', 'لؤلؤة'], en: ['Home', '3D jaw', 'Procedures', 'Smile studio', 'Services & doctors', 'Booking', 'Patient file', 'Lulu'] },
    demo: { kind: 'react' },
  }),
];

export const portfolioProjectBySlug = (slug: string) => portfolioProjects.find(project => project.slug === slug);
export const projectsForService = (service: string) => portfolioProjects.filter(project => project.service === service).sort((a, b) => a.number - b.number);
export const liveProjects = () => portfolioProjects.filter(project => project.status === 'live' && project.demo);
