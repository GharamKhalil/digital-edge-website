// AUTO-SEEDED from the previous content/services.ts and content/portfolio/services.ts (texts copied verbatim),
// then owned by hand. This file is now the single source of truth for the eight services.
// السجل الموحد للخدمات الثماني: كل قوائم الخدمات في الموقع (الهيدر، الرئيسية، صفحات الخدمات، المعرض الحي،
// نموذج الطلب، المساعد، لوحة الإدارة، خريطة الموقع) مشتقة من هنا.
// - `id` ثابت للأبد: يُحفظ في قاعدة البيانات (category) ولا يُغيّر. `slug` هو رابط الصفحة؛ عند تغييره أضف تحويلًا في legacy.ts.
// - لإضافة نص أو ميزة لخدمة: عدّل الحقل هنا مباشرة بالعربية والإنجليزية معًا.
import {legacyServiceTargets} from './legacy';

export type Bi = {ar: string; en: string};
export type BiList = {ar: string[]; en: string[]};

export const SERVICE_IDS = ['websites', 'mobile-apps', 'ecommerce', 'business-systems', 'design', 'automation-ai', 'social-media', 'store-operations'] as const;
export type ServiceId = typeof SERVICE_IDS[number];
/** build = نبني الحل، design = نصممه، operate = نشغّله ونسوّقه. */
export type ServiceTrack = 'build' | 'design' | 'operate';
/** live-demo = أعمال الخدمة تُعرض بتجربة مباشرة؛ media = بصور وفيديو وتقارير. */
export type ServiceShowcase = 'live-demo' | 'media';
export type SectorId = 'factories' | 'stores' | 'companies' | 'service-organizations';
/** حل فرعي داخل الخدمة؛ بعضها كان خدمة مستقلة سابقًا ورابطها القديم يحوَّل إلى #id في صفحة الخدمة. */
export type ServiceSolution = {id: string; name: Bi; summary: Bi; modules: BiList; page?: string};
export type ServicePlatform = {id: string; name: Bi};

export type ServiceDefinition = {
  id: ServiceId;
  slug: string;
  order: number;
  track: ServiceTrack;
  showcase: ServiceShowcase;
  name: Bi;
  shortName: Bi;
  tagline: Bi;
  heading: Bi;
  summary: Bi;
  intro: Bi;
  problems: BiList;
  audiences: BiList;
  capabilities: BiList;
  highlights: BiList;
  phases: BiList;
  tech: string[];
  icon: string;
  accent: string;
  asset: string;
  demo: string;
  solutions: ServiceSolution[];
  sectors: SectorId[];
  /** المنصات المعروضة فقط (تشغيل المتاجر). ذكرها لا يعني شراكة أو اعتمادًا رسميًا. */
  platforms?: ServicePlatform[];
  cta: Bi;
};

export const serviceCatalog: readonly ServiceDefinition[] = [
  {
    id: "websites",
    slug: "websites",
    order: 1,
    track: "build",
    showcase: "live-demo",
    name: {
      ar: "تطوير المواقع وتطبيقات الويب",
      en: "Web Development"
    },
    shortName: {
      ar: "المواقع وتطبيقات الويب",
      en: "Websites & web apps"
    },
    tagline: {
      ar: "موقع يُعاش، لا يُتصفح فقط.",
      en: "A website people experience, not just browse."
    },
    heading: {
      ar: "موقع يعكس قيمتك، ويقرّبك من عملائك.",
      en: "A website that brings your business closer."
    },
    summary: {
      ar: "نصمّم ونطوّر مواقع تعرض هويتك وخدماتك وأعمالك بوضوح، وتسهّل وصول العميل إلى الخطوة التالية.",
      en: "Purposeful websites that communicate your brand, showcase your expertise and make the next step simple."
    },
    intro: {
      ar: "مواقع تعريفية تفاعلية تعرض المنتج أو المكان أو الخدمة بمجسمات ثلاثية الأبعاد وتجارب سينمائية تقود الزائر إلى طلب واضح.",
      en: "Interactive corporate sites that present products, places and services with 3D models and cinematic journeys that lead to a clear request."
    },
    problems: {
      ar: [
        "مواقع جامدة لا تشرح قيمة المنتج",
        "زوار يغادرون دون خطوة تالية",
        "صعوبة عرض المنتجات المعقدة بالصور فقط"
      ],
      en: [
        "Static sites that fail to explain value",
        "Visitors leave without a next step",
        "Complex products are hard to show with photos alone"
      ]
    },
    audiences: {
      ar: [
        "المصانع",
        "شركات التطوير العقاري",
        "العيادات والمجمعات الطبية",
        "العلامات التجارية الفاخرة"
      ],
      en: [
        "Manufacturers",
        "Real-estate developers",
        "Clinics & medical groups",
        "Premium brands"
      ]
    },
    capabilities: {
      ar: [
        "مجسمات ثلاثية الأبعاد قابلة للتخصيص",
        "جولات افتراضية",
        "نماذج طلب ذكية",
        "دعم العربية والإنجليزية",
        "مساعد افتراضي بقاعدة معرفة"
      ],
      en: [
        "Customizable 3D models",
        "Virtual tours",
        "Smart request forms",
        "Arabic & English",
        "Knowledge-based virtual assistant"
      ]
    },
    highlights: {
      ar: [
        "مواقع الشركات والمصانع والخدمات",
        "صفحات الهبوط والمواقع متعددة اللغات",
        "إدارة المحتوى ونماذج الاستفسار",
        "تصميم متجاوب وإعدادات الظهور الأساسية"
      ],
      en: [
        "Corporate and service websites",
        "Landing pages and multilingual experiences",
        "Content management and inquiry forms",
        "Responsive design and foundational SEO"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "تصميم التجربة",
        "التطوير والاختبار",
        "الإطلاق والدعم"
      ],
      en: [
        "Discovery",
        "Scope",
        "Experience design",
        "Build & test",
        "Launch & support"
      ]
    },
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Three.js",
      "WebGL",
      "Cloudflare"
    ],
    icon: "Globe",
    accent: "#B4785A",
    asset: "web",
    demo: "website",
    solutions: [],
    sectors: [
      "factories",
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "mobile-apps",
    slug: "mobile-apps",
    order: 2,
    track: "build",
    showcase: "live-demo",
    name: {
      ar: "تطوير تطبيقات الجوال",
      en: "Mobile App Development"
    },
    shortName: {
      ar: "تطبيقات الجوال",
      en: "Mobile apps"
    },
    tagline: {
      ar: "تطبيقات قريبة من مستخدميها.",
      en: "Apps that live close to their users."
    },
    heading: {
      ar: "فكرتك أقرب إلى مستخدميها.",
      en: "Bring your idea into your users’ hands."
    },
    summary: {
      ar: "نطوّر تطبيقات Android وiOS بواجهات واضحة ووظائف مترابطة، مع لوحات إدارة تناسب طبيعة مشروعك.",
      en: "Android and iOS experiences with clear interfaces, connected features and practical administration."
    },
    intro: {
      ar: "تطبيقات حجز وصيانة وتعليم تُعرض داخل إطار هاتف تفاعلي على الكمبيوتر وبملء الشاشة على الجوال.",
      en: "Booking, maintenance and learning apps shown in an interactive phone frame on desktop and full-screen on mobile."
    },
    problems: {
      ar: [
        "حجوزات عبر الهاتف والرسائل",
        "غياب متابعة الحالة",
        "ضعف تفاعل المستخدمين"
      ],
      en: [
        "Bookings handled by phone and chat",
        "No status tracking",
        "Low user engagement"
      ]
    },
    audiences: {
      ar: [
        "الصالونات",
        "مراكز صيانة السيارات",
        "المنصات التعليمية"
      ],
      en: [
        "Salons",
        "Car service centers",
        "Learning platforms"
      ]
    },
    capabilities: {
      ar: [
        "حجز وجدولة",
        "إشعارات",
        "نقاط ومكافآت",
        "متابعة الحالة",
        "واجهات Android وiOS"
      ],
      en: [
        "Booking & scheduling",
        "Notifications",
        "Points & rewards",
        "Status tracking",
        "Android & iOS interfaces"
      ]
    },
    highlights: {
      ar: [
        "تحليل الفكرة ورحلات المستخدم",
        "تصميم وتطوير Android وiOS",
        "الإشعارات والمدفوعات والتكاملات",
        "اختبار التطبيق والمساعدة في النشر"
      ],
      en: [
        "Discovery and user journeys",
        "Android and iOS design and development",
        "Notifications, payments and integrations",
        "Testing and release assistance"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "تصميم التجربة",
        "التطوير والاختبار",
        "الإطلاق والدعم"
      ],
      en: [
        "Discovery",
        "Scope",
        "Experience design",
        "Build & test",
        "Launch & support"
      ]
    },
    tech: [
      "Flutter",
      "React Native",
      "PWA",
      "Firebase-ready",
      "REST APIs"
    ],
    icon: "Smartphone",
    accent: "#0F7C7A",
    asset: "mobile",
    demo: "booking",
    solutions: [
      {
        id: "delivery",
        name: {
          ar: "منصات توصيل الطلبات",
          en: "Delivery platforms"
        },
        summary: {
          ar: "تجربة تجمع العميل والمتجر والمندوب.",
          en: "One connected experience for customers, stores and couriers."
        },
        modules: {
          ar: [
            "تطبيق العميل",
            "واجهة المتجر",
            "تطبيق المندوب",
            "لوحة الإدارة"
          ],
          en: [
            "Customer app",
            "Store portal",
            "Courier app",
            "Admin dashboard"
          ]
        },
        page: "/solutions/delivery"
      }
    ],
    sectors: [
      "factories",
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "ecommerce",
    slug: "ecommerce",
    order: 3,
    track: "build",
    showcase: "live-demo",
    name: {
      ar: "إنشاء وتطوير المتاجر الإلكترونية",
      en: "E-commerce Development"
    },
    shortName: {
      ar: "المتاجر الإلكترونية",
      en: "E-commerce"
    },
    tagline: {
      ar: "تجربة شراء تجعل المنتج حاضرًا.",
      en: "Shopping journeys that make the product tangible."
    },
    heading: {
      ar: "منتجاتك تستحق تجربة شراء متقنة.",
      en: "Make every step of shopping feel effortless."
    },
    summary: {
      ar: "نجهّز متجرك بتجربة واضحة من اكتشاف المنتج إلى إتمام الطلب، ونربطه بخدمات الدفع والشحن المناسبة لنشاطك.",
      en: "Thoughtful shopping journeys, product organization and the right payment and shipping integrations."
    },
    intro: {
      ar: "متاجر تخصيص وتجربة منتج وسلة ودفع تجريبي، مصممة لكل قطاع بهوية مختلفة.",
      en: "Stores with product customization, carts and demo checkouts, each with its own identity."
    },
    problems: {
      ar: [
        "سلال متروكة بسبب رحلة شراء معقدة",
        "صعوبة تخيل المنتج قبل الشراء",
        "خيارات منتجات غير منظمة"
      ],
      en: [
        "Abandoned carts caused by complex journeys",
        "Hard to imagine products before buying",
        "Disorganized product variants"
      ]
    },
    audiences: {
      ar: [
        "العطور",
        "الأزياء والعبايات",
        "الأثاث والديكور"
      ],
      en: [
        "Perfume houses",
        "Fashion & abayas",
        "Furniture & décor"
      ]
    },
    capabilities: {
      ar: [
        "تخصيص المنتج",
        "تصفية متقدمة",
        "مفضلة وسلة",
        "دفع تجريبي آمن",
        "معاينة ثلاثية الأبعاد"
      ],
      en: [
        "Product customization",
        "Advanced filters",
        "Wishlist & cart",
        "Safe demo checkout",
        "3D previews"
      ]
    },
    highlights: {
      ar: [
        "إنشاء متجر جديد أو تطوير متجر قائم",
        "تنظيم المنتجات والتصنيفات والخيارات",
        "ربط بوابات الدفع وخدمات الشحن",
        "اختبار رحلة الشراء وتدريب التشغيل"
      ],
      en: [
        "New stores and store improvements",
        "Products, categories and variants",
        "Payment and shipping integrations",
        "Checkout testing and operational handover"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "تصميم التجربة",
        "التطوير والاختبار",
        "الإطلاق والدعم"
      ],
      en: [
        "Discovery",
        "Scope",
        "Experience design",
        "Build & test",
        "Launch & support"
      ]
    },
    tech: [
      "React",
      "TypeScript",
      "Three.js",
      "Payment gateway ready",
      "Cloudflare"
    ],
    icon: "ShoppingBag",
    accent: "#7A2E3A",
    asset: "store",
    demo: "store",
    solutions: [],
    sectors: [
      "stores",
      "factories",
      "companies"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "business-systems",
    slug: "business-systems",
    order: 4,
    track: "build",
    showcase: "live-demo",
    name: {
      ar: "تطوير الأنظمة ولوحات التحكم",
      en: "Business Systems & Dashboards"
    },
    shortName: {
      ar: "الأنظمة ولوحات التحكم",
      en: "Systems & dashboards"
    },
    tagline: {
      ar: "اجمع عملياتك في نظام يناسب منشأتك.",
      en: "Bring your operations into one clear system."
    },
    heading: {
      ar: "اجمع عملياتك في نظام يناسب منشأتك.",
      en: "Bring your operations into one clear system."
    },
    summary: {
      ar: "نربط البيانات والمهام والصلاحيات في حلول مصمّمة حول طريقة عملك، لتتابع التفاصيل وتتخذ قراراتك بوضوح.",
      en: "Connected workflows, data and permissions built around how your organization actually works."
    },
    intro: {
      ar: "نربط البيانات والمهام والصلاحيات في حلول مصمّمة حول طريقة عملك، لتتابع التفاصيل وتتخذ قراراتك بوضوح.",
      en: "Connected workflows, data and permissions built around how your organization actually works."
    },
    problems: {
      ar: [
        "جداول متفرقة",
        "أوامر إنتاج على الورق",
        "كاشير منفصل عن المخزون",
        "غياب رؤية لحركة الأسطول"
      ],
      en: [
        "Scattered spreadsheets",
        "Paper-based production orders",
        "POS disconnected from stock",
        "No fleet visibility"
      ]
    },
    audiences: {
      ar: [
        "المنشآت الصغيرة والمتوسطة",
        "شركات المقاولات",
        "مكاتب المحاسبة",
        "المصانع",
        "مصانع الأغذية",
        "إدارات الصيانة",
        "المطاعم والكافيهات",
        "محلات الأزياء"
      ],
      en: [
        "SMEs",
        "Contractors",
        "Accounting offices",
        "Factories",
        "Food plants",
        "Maintenance teams",
        "Restaurants & cafés",
        "Fashion retailers"
      ]
    },
    capabilities: {
      ar: [
        "المبيعات والمشتريات والمخزون",
        "إدارة العملاء والصلاحيات",
        "الموافقات وبوابات الموظفين",
        "التقارير وربط الأنظمة"
      ],
      en: [
        "Sales, purchasing and inventory",
        "Customers and access permissions",
        "Approvals and employee portals",
        "Reporting and systems integration"
      ]
    },
    highlights: {
      ar: [
        "المبيعات والمشتريات والمخزون",
        "إدارة العملاء والصلاحيات",
        "الموافقات وبوابات الموظفين",
        "التقارير وربط الأنظمة"
      ],
      en: [
        "Sales, purchasing and inventory",
        "Customers and access permissions",
        "Approvals and employee portals",
        "Reporting and systems integration"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "تصميم التجربة",
        "التطوير والاختبار",
        "الإطلاق والدعم"
      ],
      en: [
        "Discovery",
        "Scope",
        "Experience design",
        "Build & test",
        "Launch & support"
      ]
    },
    tech: [
      "React",
      "TypeScript",
      "Double-entry engine",
      "PDF export",
      "Charts",
      "Three.js",
      "IoT-ready",
      "Offline-ready PWA",
      "Printer-ready",
      "Maps-ready",
      "Realtime-ready"
    ],
    icon: "LayoutDashboard",
    accent: "#455A64",
    asset: "systems",
    demo: "inventory",
    solutions: [
      {
        id: "accounting",
        name: {
          ar: "المحاسبة والفوترة",
          en: "Finance & invoicing"
        },
        summary: {
          ar: "بيانات مالية متصلة بعملياتك.",
          en: "Financial information connected to your operations."
        },
        modules: {
          ar: [
            "الفواتير",
            "المصروفات",
            "التحصيل",
            "التقارير"
          ],
          en: [
            "Invoices",
            "Expenses",
            "Collections",
            "Reports"
          ]
        },
        page: "/solutions/finance"
      },
      {
        id: "retail",
        name: {
          ar: "المحلات والفروع",
          en: "Retail & branches"
        },
        summary: {
          ar: "تابع المبيعات والمخزون والفروع.",
          en: "Keep sales, inventory and branches in view."
        },
        modules: {
          ar: [
            "المبيعات",
            "المشتريات",
            "العملاء",
            "تقارير الفروع"
          ],
          en: [
            "Sales",
            "Purchases",
            "Customers",
            "Branch reports"
          ]
        },
        page: "/solutions/retail"
      },
      {
        id: "inventory",
        name: {
          ar: "إدارة المخزون",
          en: "Inventory management"
        },
        summary: {
          ar: "متابعة الأصناف والكميات وحركة المخزون بين المستودعات والفروع.",
          en: "Track items, quantities and stock movement across warehouses and branches."
        },
        modules: {
          ar: [
            "الأصناف",
            "الكميات",
            "التحويلات",
            "الجرد"
          ],
          en: [
            "Items",
            "Quantities",
            "Transfers",
            "Stock counts"
          ]
        }
      },
      {
        id: "manufacturing",
        name: {
          ar: "المصانع والإنتاج",
          en: "Manufacturing operations"
        },
        summary: {
          ar: "رؤية مترابطة للإنتاج والعمليات.",
          en: "Connected production and operational oversight."
        },
        modules: {
          ar: [
            "أوامر الإنتاج",
            "المواد الخام",
            "المخزون",
            "الجودة والصيانة"
          ],
          en: [
            "Production orders",
            "Materials",
            "Stock",
            "Quality & maintenance"
          ]
        },
        page: "/solutions/manufacturing"
      },
      {
        id: "logistics",
        name: {
          ar: "النقل والخدمات اللوجستية",
          en: "Logistics & transport"
        },
        summary: {
          ar: "من استلام الطلب إلى إثبات التسليم.",
          en: "From order intake to proof of delivery."
        },
        modules: {
          ar: [
            "الشحنات",
            "السائقون",
            "التوزيع",
            "إثبات التسليم"
          ],
          en: [
            "Shipments",
            "Drivers",
            "Dispatch",
            "Proof of delivery"
          ]
        },
        page: "/solutions/logistics"
      }
    ],
    sectors: [
      "factories",
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "design",
    slug: "design",
    order: 5,
    track: "design",
    showcase: "media",
    name: {
      ar: "تصميم UI/UX والهوية البصرية",
      en: "UI/UX & Brand Identity"
    },
    shortName: {
      ar: "UI/UX والهوية",
      en: "UI/UX & identity"
    },
    tagline: {
      ar: "هوية واضحة وتجربة تُفهم بسهولة.",
      en: "A clear identity. An intuitive experience."
    },
    heading: {
      ar: "هوية واضحة وتجربة تُفهم بسهولة.",
      en: "A clear identity. An intuitive experience."
    },
    summary: {
      ar: "نصمّم الهوية البصرية ورحلات المستخدم والواجهات، ونراجعها معك في نموذج قبل بدء التطوير.",
      en: "Brand identity, user journeys and interfaces, reviewed together in a prototype before development."
    },
    intro: {
      ar: "نصمّم الهوية البصرية ورحلات المستخدم والواجهات، ونراجعها معك في نموذج قبل بدء التطوير.",
      en: "Brand identity, user journeys and interfaces, reviewed together in a prototype before development."
    },
    problems: {
      ar: [],
      en: []
    },
    audiences: {
      ar: [],
      en: []
    },
    capabilities: {
      ar: [
        "تحليل الجمهور ورحلات المستخدم",
        "تصميم الواجهات ونماذج قابلة للمراجعة",
        "هوية بصرية ودليل استخدام بحسب النطاق",
        "ملفات التصميم وتسليم منظم للتطوير"
      ],
      en: [
        "Audience and user journey review",
        "Interface design and reviewable prototypes",
        "Brand identity and guidelines as scoped",
        "Design files and organized developer handover"
      ]
    },
    highlights: {
      ar: [
        "تحليل الجمهور ورحلات المستخدم",
        "تصميم الواجهات ونماذج قابلة للمراجعة",
        "هوية بصرية ودليل استخدام بحسب النطاق",
        "ملفات التصميم وتسليم منظم للتطوير"
      ],
      en: [
        "Audience and user journey review",
        "Interface design and reviewable prototypes",
        "Brand identity and guidelines as scoped",
        "Design files and organized developer handover"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "البحث والمفاهيم الأولية",
        "التصميم والمراجعة",
        "التسليم المنظم للملفات"
      ],
      en: [
        "Discovery",
        "Scope",
        "Research & concepts",
        "Design & review",
        "Organised file handover"
      ]
    },
    tech: [],
    icon: "PenTool",
    accent: "#F47700",
    asset: "social",
    demo: "website",
    solutions: [],
    sectors: [
      "factories",
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "automation-ai",
    slug: "automation-ai",
    order: 6,
    track: "build",
    showcase: "live-demo",
    name: {
      ar: "الأتمتة والذكاء الاصطناعي",
      en: "Automation & AI"
    },
    shortName: {
      ar: "الأتمتة والذكاء الاصطناعي",
      en: "Automation & AI"
    },
    tagline: {
      ar: "وكلاء يعملون ضمن صلاحيات واضحة.",
      en: "Agents that work within clear permissions."
    },
    heading: {
      ar: "وقت أقل للإجراءات المتكررة.",
      en: "Less repetitive work. More room to move."
    },
    summary: {
      ar: "نؤتمت الإجراءات ونربط أدواتك، ونطوّر مساعدين ذكيين يعملون ضمن مهام وصلاحيات محددة.",
      en: "Connected tools, purposeful automations and AI assistants with defined responsibilities and permissions."
    },
    intro: {
      ar: "منصات وكلاء وأتمتة مرئية وخدمة عملاء ذكية تعمل بمحاكاة واضحة ومراجعة بشرية للخطوات الحساسة.",
      en: "Agent, visual automation and smart support platforms with clearly labelled simulation and human review for sensitive steps."
    },
    problems: {
      ar: [
        "مهام متكررة تستهلك الفريق",
        "أدوات غير مترابطة",
        "ضغط على خدمة العملاء"
      ],
      en: [
        "Repetitive work drains the team",
        "Disconnected tools",
        "Overloaded customer support"
      ]
    },
    audiences: {
      ar: [
        "فرق المبيعات والتسويق",
        "خدمة العملاء",
        "الإدارات المالية"
      ],
      en: [
        "Sales & marketing teams",
        "Customer support",
        "Finance teams"
      ]
    },
    capabilities: {
      ar: [
        "وكلاء متخصصون",
        "محرر سير عمل",
        "قاعدة معرفة",
        "تحويل لموظف",
        "سجل عمليات"
      ],
      en: [
        "Specialized agents",
        "Workflow editor",
        "Knowledge base",
        "Human handoff",
        "Audit log"
      ]
    },
    highlights: {
      ar: [
        "أتمتة المتابعة والتنبيهات",
        "معالجة المستندات وربط الأدوات",
        "مساعدو المعرفة وخدمة العملاء",
        "مراجعة بشرية للخطوات الحساسة"
      ],
      en: [
        "Automated follow-ups and alerts",
        "Document processing and integrations",
        "Knowledge and customer assistants",
        "Human approval for sensitive actions"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق",
        "تصميم التجربة",
        "التطوير والاختبار",
        "الإطلاق والدعم"
      ],
      en: [
        "Discovery",
        "Scope",
        "Experience design",
        "Build & test",
        "Launch & support"
      ]
    },
    tech: [
      "React",
      "TypeScript",
      "LLM-ready backend",
      "Queues",
      "Audit logging"
    ],
    icon: "Workflow",
    accent: "#5E35B1",
    asset: "ai",
    demo: "automation",
    solutions: [],
    sectors: [
      "factories",
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "social-media",
    slug: "social-media",
    order: 7,
    track: "operate",
    showcase: "media",
    name: {
      ar: "التسويق وإدارة التواصل الاجتماعي",
      en: "Digital Marketing & Social Media"
    },
    shortName: {
      ar: "التسويق والتواصل الاجتماعي",
      en: "Marketing & social media"
    },
    tagline: {
      ar: "محتوى مخطط وحملات تُقاس.",
      en: "Planned content. Measurable campaigns."
    },
    heading: {
      ar: "حضور متّسق يعكس علامتك.",
      en: "A digital presence with a clear point of view."
    },
    summary: {
      ar: "نخطّط ونصنع المحتوى وندير نشره وحملاته، بما يتوافق مع هوية نشاطك وأهدافه.",
      en: "Content strategy, creative design, publishing and campaigns shaped around your brand and audience."
    },
    intro: {
      ar: "نخطط للمحتوى، ونصمم الحملات، وندير حضور العلامة التجارية عبر المنصات، مع متابعة الأداء وتحسينه.",
      en: "We plan content, design campaigns and manage brand presence across platforms, while monitoring and improving performance."
    },
    problems: {
      ar: [
        "نشر عشوائي بلا خطة",
        "صعوبة قياس العائد من المؤثرين",
        "هوية غير متسقة عبر المنصات"
      ],
      en: [
        "Random posting without a plan",
        "Hard to measure influencer ROI",
        "Inconsistent brand across platforms"
      ]
    },
    audiences: {
      ar: [
        "العلامات التجارية",
        "الوكالات التسويقية",
        "المتاجر الإلكترونية"
      ],
      en: [
        "Brands",
        "Marketing agencies",
        "Online stores"
      ]
    },
    capabilities: {
      ar: [
        "تقويم محتوى",
        "جدولة المنشورات",
        "تقارير الأداء",
        "إدارة المؤثرين",
        "معاينة المقاسات"
      ],
      en: [
        "Content calendar",
        "Post scheduling",
        "Performance reports",
        "Influencer management",
        "Format previews"
      ]
    },
    highlights: {
      ar: [
        "خطط المحتوى والكتابة والتصميم",
        "جدولة النشر وإدارة الحملات",
        "تقارير الأداء والتحسين",
        "نطاق الإنتاج والإعلان يحدد في الباقة"
      ],
      en: [
        "Content planning, copy and design",
        "Publishing and campaign management",
        "Performance reviews and improvements",
        "Production and ad spend scoped separately"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد القنوات والأهداف",
        "خطة المحتوى",
        "النشر والإدارة",
        "القياس والتقارير"
      ],
      en: [
        "Discovery",
        "Channels & goals",
        "Content plan",
        "Publishing & community management",
        "Measurement & reports"
      ]
    },
    tech: [
      "React",
      "TypeScript",
      "Charts",
      "Scheduling engine",
      "Social APIs-ready"
    ],
    icon: "PenTool",
    accent: "#C2185B",
    asset: "social",
    demo: "content",
    solutions: [],
    sectors: [
      "stores",
      "companies",
      "service-organizations"
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  },
  {
    id: "store-operations",
    slug: "store-operations",
    order: 8,
    track: "operate",
    showcase: "media",
    name: {
      ar: "تشغيل وإدارة المتاجر الإلكترونية",
      en: "E-commerce Operations"
    },
    shortName: {
      ar: "تشغيل المتاجر",
      en: "Store operations"
    },
    tagline: {
      ar: "كل المنصات في لوحة واحدة.",
      en: "Every marketplace in one view."
    },
    heading: {
      ar: "تفاصيل متجرك تحت المتابعة.",
      en: "Keep the daily details moving."
    },
    summary: {
      ar: "نساعدك في متابعة المنتجات والطلبات والمخزون وخدمة العملاء، مع تقارير توضّح الأداء وما يحتاج إلى معالجة.",
      en: "Product updates, orders, stock and customer service, with clear operational follow-through."
    },
    intro: {
      ar: "ندير عمليات المتجر من إدراج المنتجات ومتابعة الطلبات إلى تنسيق المخزون والشحن وتحليل الأداء.",
      en: "We manage store operations from product listings and order tracking to inventory, shipping and performance analysis."
    },
    problems: {
      ar: [
        "تشتت الطلبات بين المنصات",
        "نفاد المخزون دون تنبيه",
        "أرباح غير واضحة بعد العمولات"
      ],
      en: [
        "Orders scattered across platforms",
        "Stock-outs without alerts",
        "Unclear profit after fees"
      ]
    },
    audiences: {
      ar: [
        "البائعون في المنصات",
        "المتاجر متعددة القنوات",
        "المستودعات الصغيرة"
      ],
      en: [
        "Marketplace sellers",
        "Multichannel stores",
        "Small warehouses"
      ]
    },
    capabilities: {
      ar: [
        "توحيد الطلبات",
        "إدارة المخزون والباركود",
        "تحليل الأرباح",
        "تنبيهات",
        "تقارير المنصات"
      ],
      en: [
        "Unified orders",
        "Stock & barcode",
        "Profit analysis",
        "Alerts",
        "Platform reports"
      ]
    },
    highlights: {
      ar: [
        "تحديث المنتجات والأسعار",
        "متابعة الطلبات والشحن والمرتجعات",
        "مراقبة المخزون وخدمة العملاء",
        "تقارير تشغيل ونطاق خدمة متفق عليه"
      ],
      en: [
        "Product and price updates",
        "Orders, shipping and returns",
        "Stock and customer service",
        "Operational reporting and defined coverage"
      ]
    },
    phases: {
      ar: [
        "اكتشاف الاحتياج",
        "تحديد النطاق والصلاحيات",
        "مراجعة المتجر والمنصات",
        "التشغيل اليومي",
        "التقارير والتحسين"
      ],
      en: [
        "Discovery",
        "Scope & access",
        "Store & platform review",
        "Daily operations",
        "Reports & improvement"
      ]
    },
    tech: [
      "React",
      "TypeScript",
      "Marketplace APIs-ready",
      "Charts",
      "Cloudflare D1"
    ],
    icon: "PackageCheck",
    accent: "#E07B00",
    asset: "operations",
    demo: "orders",
    solutions: [],
    sectors: [
      "stores"
    ],
    platforms: [
      {
        id: "noon",
        name: {
          ar: "نون",
          en: "Noon"
        }
      },
      {
        id: "amazon",
        name: {
          ar: "أمازون",
          en: "Amazon"
        }
      },
      {
        id: "trendyol",
        name: {
          ar: "ترينديول",
          en: "Trendyol"
        }
      },
      {
        id: "shein",
        name: {
          ar: "شي إن",
          en: "SHEIN"
        }
      },
      {
        id: "salla",
        name: {
          ar: "سلة",
          en: "Salla"
        }
      },
      {
        id: "zid",
        name: {
          ar: "زد",
          en: "Zid"
        }
      }
    ],
    cta: {
      ar: "اطلب هذه الخدمة",
      en: "Request this service"
    }
  }
];

/** الصيانة والدعم لم تعد خدمة مستقلة؛ تُعرض قسمًا مشتركًا في صفحة الخدمات (#support). */
export const serviceSupport = {
  id: "support",
  name: {
    ar: "الصيانة والدعم الفني",
    en: "Maintenance & support"
  },
  heading: {
    ar: "متابعة تقنية بعد الإطلاق.",
    en: "Stay supported after launch."
  },
  summary: {
    ar: "خطط للصيانة ومعالجة المشكلات والتحديثات والتحسينات، بنطاق وأزمنة استجابة متفق عليها.",
    en: "Maintenance, issue resolution and ongoing improvements with clear coverage and response expectations."
  },
  features: {
    ar: [
      "معالجة المشكلات التقنية",
      "تحديثات وتحسين الأداء",
      "نسخ احتياطية بحسب الخطة",
      "طلبات دعم موثقة ومتابعة واضحة"
    ],
    en: [
      "Technical issue resolution",
      "Updates and performance improvements",
      "Backups within the agreed plan",
      "Documented requests and clear follow-up"
    ]
  },
  icon: "Headphones"
};

/**
 * نطاق كل خدمة في صفحتها (المرحلة 10): ما نسلّمه، وما نتفق عليه قبل البدء.
 * صياغة مشروطة "بحسب النطاق والاتفاق" لا وعود؛ مسودة تحتاج مراجعة المالكة قبل الاعتماد (PHASE-10-REPORT).
 * agreedFirst بنود تُحسم في العرض قبل التنفيذ، ولا تعني أنها مستبعدة أو مشمولة دائمًا.
 */
export type ServiceScope = {deliverables: BiList; agreedFirst: BiList};
export const serviceScope: Record<ServiceId, ServiceScope> = {
  websites: {
    deliverables: {
      ar: ['موقع منشور باللغتين على النطاق والاستضافة المتفق عليهما', 'لوحة لتحديث المحتوى إن شملها النطاق', 'ملفات المشروع ووثيقة تسليم مختصرة وفق بنود الملكية في الاتفاق'],
      en: ['A bilingual site published on the agreed domain and hosting', 'A content-editing panel, when included in scope', 'Project files and a short handover note, under the ownership terms of the agreement'],
    },
    agreedFirst: {
      ar: ['رسوم النطاق والاستضافة والخدمات الخارجية، ومن يملك حساباتها', 'من يجهّز النصوص والصور، وعدد جولات المراجعة', 'التجارب ثلاثية الأبعاد والمساعد الافتراضي تُضاف بحسب النطاق لا افتراضيًا'],
      en: ['Domain, hosting and third-party fees, and who owns those accounts', 'Who prepares the copy and images, and how many review rounds', '3D experiences and the virtual assistant are added by scope, not by default'],
    },
  },
  'mobile-apps': {
    deliverables: {
      ar: ['تطبيق للمنصات المتفق عليها: Android أو iOS أو كلاهما', 'لوحة لإدارة البيانات والإشعارات إن شملها النطاق', 'ملفات المشروع وإرشادات النشر في المتاجر'],
      en: ['An app for the agreed platforms: Android, iOS or both', 'A panel for data and notifications, when included in scope', 'Project files and store publishing guidance'],
    },
    agreedFirst: {
      ar: ['حسابات متاجر التطبيقات ورسومها ومن يملكها', 'مراجعة المتاجر للتطبيق خارج تحكمنا وقد تؤثر في موعد الإطلاق', 'التكاملات الخارجية مثل الدفع والرسائل وشروط مزوديها'],
      en: ['App-store accounts, their fees and who owns them', 'Store review is outside our control and can affect the launch date', 'Third-party integrations such as payments and messaging, and their providers’ terms'],
    },
  },
  ecommerce: {
    deliverables: {
      ar: ['متجر منشور بالأقسام والمنتجات المتفق عليها', 'ربط وسائل الدفع والشحن المختارة بحسب ما يتيحه مزودوها', 'تدريب مختصر على إدارة الطلبات والمنتجات'],
      en: ['A published store with the agreed categories and products', 'The chosen payment and shipping methods, as their providers allow', 'A short training session on managing orders and products'],
    },
    agreedFirst: {
      ar: ['حسابات مزودي الدفع والشحن ورسومهم وشروطهم', 'من يُدخل بيانات المنتجات وصورها، وعددها', 'المتطلبات النظامية للنشاط التجاري تُراجع مع صاحب النشاط قبل الإطلاق'],
      en: ['Payment and shipping provider accounts, fees and terms', 'Who enters product data and images, and how many products', 'The business’s regulatory requirements are reviewed with the owner before launch'],
    },
  },
  'business-systems': {
    deliverables: {
      ar: ['نظام بالوحدات والصلاحيات المتفق عليها', 'نقل أولي للبيانات إن شمله النطاق', 'تدريب المستخدمين ووثيقة تشغيل'],
      en: ['A system with the agreed modules and permissions', 'An initial data migration, when included in scope', 'User training and an operating guide'],
    },
    agreedFirst: {
      ar: ['الأنظمة القائمة التي يلزم الربط بها، وتوفر وسائل ربطها', 'مكان الاستضافة والنسخ الاحتياطي وملكية البيانات', 'الوحدات الإضافية بعد الإطلاق تُناقش نطاقًا مستقلًا'],
      en: ['Existing systems to connect to, and whether they offer a way to integrate', 'Where it is hosted, how it is backed up and who owns the data', 'Extra modules after launch are scoped separately'],
    },
  },
  design: {
    deliverables: {
      ar: ['ملفات التصميم المصدرية بالصيغ المتفق عليها', 'نموذج تفاعلي قابل للمراجعة', 'دليل استخدام للهوية أو لمكونات الواجهة بحسب النطاق'],
      en: ['Source design files in the agreed formats', 'An interactive prototype for review', 'A brand or UI component guide, depending on scope'],
    },
    agreedFirst: {
      ar: ['عدد المفاهيم الأولية وجولات المراجعة', 'الخطوط والصور المرخصة ومن يتحمل رسومها', 'التطوير البرمجي ليس ضمن التصميم ما لم يُتفق عليه'],
      en: ['How many initial concepts and review rounds', 'Licensed fonts and images, and who pays for them', 'Development is not part of design unless agreed'],
    },
  },
  'automation-ai': {
    deliverables: {
      ar: ['سير عمل مؤتمت للإجراءات المتفق عليها', 'قاعدة معرفة من المحتوى الذي توفره المنشأة', 'سجل للعمليات وطريقة لتحويل الحالات إلى موظف'],
      en: ['Automated workflows for the agreed processes', 'A knowledge base built from content your organisation provides', 'An activity log and a way to hand cases over to a person'],
    },
    agreedFirst: {
      ar: ['رسوم نماذج الذكاء الاصطناعي والخدمات المرتبطة ومن يتحملها', 'حدود ما يجيب عنه المساعد، ومتى يحوّل إلى موظف', 'البيانات المسموح بمعالجتها وأين تُحفظ'],
      en: ['AI model and related service fees, and who pays them', 'What the assistant may answer, and when it hands over to a person', 'Which data may be processed and where it is stored'],
    },
  },
  'social-media': {
    deliverables: {
      ar: ['تقويم محتوى للفترة المتفق عليها', 'تصاميم ومنشورات بمقاسات كل قناة', 'تقرير دوري بالمؤشرات التي تتيحها المنصات'],
      en: ['A content calendar for the agreed period', 'Designs and posts sized for each channel', 'A regular report on the metrics the platforms provide'],
    },
    agreedFirst: {
      ar: ['القنوات المشمولة وعدد المنشورات وطريقة اعتمادها', 'ميزانية الإعلانات المدفوعة إن وُجدت', 'مؤشرات القياس وطريقة مراجعتها، دون وعد بأعداد متابعين أو مبيعات'],
      en: ['Which channels, how many posts and how they are approved', 'The paid advertising budget, if any', 'The metrics and how they are reviewed — with no promise of follower or sales numbers'],
    },
  },
  'store-operations': {
    deliverables: {
      ar: ['متابعة يومية للطلبات والمخزون على المنصات المتفق عليها', 'تنبيهات للمخزون المنخفض والطلبات المتأخرة', 'تقرير دوري للأداء والأرباح من بيانات المنصات'],
      en: ['Daily follow-up of orders and stock on the agreed platforms', 'Alerts for low stock and late orders', 'A regular performance and profit report from platform data'],
    },
    agreedFirst: {
      ar: ['الصلاحيات الممنوحة على حسابات المنصات، وملكية هذه الحسابات', 'المنصات المشمولة وساعات المتابعة', 'رسوم المنصات والشحن ومن يتحملها'],
      en: ['The access granted to platform accounts, and who owns them', 'Which platforms are covered and the hours of follow-up', 'Platform and shipping fees, and who pays them'],
    },
  },
};

export const platformDisclaimer: Bi = {
  ar: 'ذكر المنصات للتوضيح فقط، ولا يعني شراكة أو اعتمادًا رسميًا منها.',
  en: 'Platforms are listed for clarity only; this does not imply a partnership or official endorsement.',
};

const byId = new Map(serviceCatalog.map(service => [service.id, service]));
const bySlug = new Map(serviceCatalog.map(service => [service.slug, service]));

export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === 'string' && byId.has(value as ServiceId);
}
export function serviceById(id: string): ServiceDefinition | undefined {
  return byId.get(id as ServiceId);
}
export function serviceBySlug(slug: string): ServiceDefinition | undefined {
  return bySlug.get(slug);
}
/** يحوّل معرّف خدمة قديمًا (مثل accounting) إلى معرّف الخدمة الحالية؛ يعيد null إن لم يكن له مقابل. */
export function normalizeServiceId(value: string | null | undefined): ServiceId | null {
  if (!value) return null;
  if (isServiceId(value)) return value;
  const target = legacyServiceTargets[value]?.service;
  return target && isServiceId(target) ? target : null;
}
