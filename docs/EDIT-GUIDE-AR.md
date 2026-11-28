# دليل تعديل الموقع

راجع أيضًا `architecture.md` قبل تعديل المشاريع والخدمات: توجد مصادر متعددة حاليًا، وليست كل أجزاء الموقع مرتبطة بلوحة الإدارة.

| المطلوب | الملف أو المجلد |
| --- | --- |
| الشريط العلوي والتنقل | عناصر التنقل `content/navigation.ts`؛ محتوى القوائم المنسدلة `content/navigation-menus.ts` (مشتق من سجلي الخدمات والقطاعات)؛ المكونات `shared/site/Header.tsx` و`shared/site/header/`؛ التنسيق `shared/site/Header.css`؛ الحركة `animations/menu.ts` |
| القطاعات | `content/catalog/sectors.ts` (الأسماء والوصف والأمثلة)؛ الخدمات المرتبطة من حقل `sectors` في `content/catalog/services.ts`؛ الصفحة `features/industries/Industries.tsx` |
| ترتيب الرئيسية | `features/home/Home.tsx`؛ الأقسام في `features/home/sections/` والافتتاحية في `features/home/hero/` (النص والعبارات والنموذج المعروض في `content.ts`) |
| المعرض الحي ثلاثي الصور | `features/portfolio/PortfolioShowcase.tsx`، وتنسيقه `features/portfolio/Portfolio.css`؛ بياناته في `content/portfolio/` عبر `content/access.ts` |
| من نحن | `features/about/About.tsx`, `features/about/About.css` |
| الخدمات وفئاتها | `features/services/Services.tsx`, `content/services.ts`, `content/service-groups.ts` |
| تفاصيل الخدمات وسجل المعرض | `content/portfolio/services.ts`, `features/portfolio/PortfolioPages.tsx`؛ توجد أيضًا تفاصيل قديمة في `features/services/ServiceDetail.tsx` ومسارات `app/services/` |
| القطاعات والحلول | `features/solutions/`, `app/solutions/`؛ وبعض القطاعات ضمن `content/portfolio/` |
| الأعمال العامة وتفاصيلها | `features/work/`, `content/projects.ts`, `lib/server.ts`, `app/work/`؛ سجل المعرض التجريبي منفصل في `content/portfolio/projects.ts` |
| الأسئلة الشائعة | `content/faqs.ts`, `features/faq/FaqPage.tsx` |
| التواصل | `config/contact.ts`, `config/company.ts`, `features/contact/` |
| التذييل | `shared/site/Footer.tsx`, `shared/site/ContactFooter.css`, `config/footer.ts` |
| الألوان والخطوط والمظهر | `config/brand.ts`, `shared/site/Theme.css`, `shared/site/DesignSystem.css`, `shared/styles/Base.css` |
| اللغة | `shared/site/language.ts`, `shared/site/Site.tsx` والنصوص الثنائية في ملفات المحتوى والمكونات |
| الصور والفيديو | `public/assets/`, `public/static-demos/`؛ بيانات وسائط الأعمال حسب المصدر المذكور أعلاه |
| الحركة | CSS بجانب كل ميزة، خصوصًا `features/portfolio/Portfolio.css` و`features/home/middle/`؛ القيم المقترحة مستقبلًا `animations/motion-tokens.ts` غير مفعلة |
| الإدارة والمساعد | `features/admin/`, `app/admin/`, `features/assistant/`, `app/api/` |

على Windows إذا منع PowerShell تشغيل `npm.ps1` استخدم `npm.cmd` بدل تغيير سياسة النظام. من نسخة جديدة: ثبّت Node وفق `package.json`، ثم `npm.cmd ci`، ثم `npm.cmd run setup:local`، ثم `npm.cmd run dev` وافتح `http://127.0.0.1:5173`. ينشئ الإعداد `.dev.vars` من المثال إن لم يكن موجودًا ويطبق هجرات D1 المحلية على `.wrangler/state`؛ افحص البيانات المحلية قبل تشغيله. يستخدم Vite `config/hosting.local.json` عند غياب إعداد المنصة المستبعد من Git. تسجيل المالك معطل افتراضيًا في القالب؛ لتجربته محليًا فقط يمكن تفعيله مؤقتًا في `.dev.vars` ثم إعادته إلى `false`. لا تستخدم محاكاة الدخول المحلية في الإنتاج. لضبط عنوان الإنتاج اجعل `SITE_URL` رابط HTTPS معروفًا في إعداد بيئة Cloudflare، لا في Git. أوامر الفحص: `npm.cmd run check`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` و`npm.cmd run test:e2e` بعد تثبيت المتصفحات وتشغيل الخادم. لا تضع مفاتيح حقيقية في القوالب أو المستودع.
