# دليل تعديل Manufacturing Edge

المشروع الحالي محفوظ بإطار العمل والتخزين والمصادقة نفسها. ملفات app تجمع الصفحات، وfeatures تضم الواجهات ومكوناتها، وshared للعناصر العامة.

## الهوية والتنقل

| الجزء | الملف |
|---|---|
| الشعار والخطوط والألوان والمقاسات والوضعان | config/brand.ts |
| روابط الصفحات الست وترتيبها | content/navigation.ts |
| الهيدر وقائمة الجوال | shared/site/Header.tsx وHeader.css |
| اختيار الوضع وحفظه | shared/site/ThemeToggle.tsx |
| التهيئة قبل الرسم لتجنب وميض الوضع | shared/site/theme.ts وapp/layout.tsx |
| الأزرار والتذييل واللغة والبطاقات المشتركة | shared/site/Site.tsx |
| القواعد العامة والمظهر المشترك | shared/styles/Base.css وshared/site/DesignSystem.css وTheme.css |
| بيانات التواصل الحقيقية والتسجيل | config/company.ts؛ تبقى القيم الناقصة مخفية |

ألوان العناصر تستخدم متغيرات دلالية: background وpanel وsurface وtext وmuted وborder. الأبيض والكحلي ثابتان للنص فوق الصور وللشعار. قيم الوضعين في brand.themes، واختيار المستخدم يحفظ في localStorage بالمفتاح manufacturing-edge-theme، مع اتباع الجهاز عند الزيارة الأولى.

## الرئيسية

Home.tsx مسؤول عن الترتيب فقط. التنسيق المشترك للأقسام في features/home/sections/HomeSections.css بجانب المكونات.

| القسم | مكان النص والواجهة |
|---|---|
| الافتتاحية المصوّرة | features/home/Hero.tsx وHero.css؛ الصورة من brand.heroBackground |
| نبذة الشركة | features/home/sections/CompanyIntro.tsx |
| مختصر الفئات الست | features/home/sections/ServicesPreview.tsx؛ المحتوى في content/service-groups.ts |
| الأعمال الثلاثة المختارة | features/home/sections/FeaturedWork.tsx؛ المشاريع المنشورة والمميزة من الخادم |
| مراحل العمل الأربع | features/home/sections/ProcessSummary.tsx؛ المحتوى في content/workflow.ts |
| أهم أربعة أسئلة | features/home/sections/FaqPreview.tsx؛ المحتوى في content/faqs.ts |
| دعوة التواصل | features/home/sections/ContactPrompt.tsx |

المكونات القديمة للرئيسية محفوظة، لكن لا يستوردها Home.tsx ولا تحمل الرئيسية تنسيقها الخاص أو المعرض ثلاثي الأبعاد.

## الصفحات الست

| الصفحة | المسار | المكونات والمحتوى |
|---|---|---|
| الرئيسية | / | features/home/ |
| من نحن | /about | features/about/About.tsx وAbout.css؛ المراحل في content/workflow.ts |
| خدماتنا | /services | features/services/Services.tsx وServices.css؛ الفئات في content/service-groups.ts والخدمات ومخرجاتها في content/services.ts |
| أعمالنا | /work | features/work/Work.tsx وWork.css؛ تفاصيل العمل في ProjectDetail.tsx ومعرض الصور في ProjectGallery.tsx |
| الأسئلة الشائعة | /faq | features/faq/FaqPage.tsx وFaqPage.css؛ التصنيفات والإجابات في content/faqs.ts |
| تواصل معنا | /contact | features/contact/Contact.tsx وContact.css وInquiryForm.tsx |

المسارات القديمة للحلول والقطاعات وطريقة العمل ما زالت تعمل؛ الوصول المفيد إليها موجود داخل الخدمات ومن نحن. مركز التجارب والمعرفة في روابط التذييل الثانوية.

## النماذج والأعمال

- التواصل يعرض الاسم والبريد والخدمة والوصف. البيانات الإضافية والمرفق اختياريان داخل عنصر قابل للفتح.
- /project-builder يحتفظ بخطواته الحالية؛ الميزانية والموعد غير إلزاميين.
- قواعد التحقق مشتركة بين النموذج والخادم في lib/inquiry-validation.ts. لا تعرض الواجهة النجاح قبل استلام إيصال الحفظ الفعلي.
- المشاريع تدار من لوحة الإدارة الحالية. التمييز بين مشروع العميل وعمل الفريق والنموذج محفوظ؛ زر التجربة الداخلية يظهر فقط لمعرّف تجربة موجود.
- حالات تحميل الأعمال وأخطائها في app/work/loading.tsx وerror.tsx.
- لم تتغير قاعدة البيانات أو الهجرات أو الصلاحيات أو خدمات الاستضافة.

راجعي VERIFICATION-AR.md للفحوص المنفذة وحدود اختبار المتصفح.

## النصوص باللغتين (تحديث 2026-12)

- كل نصوص الواجهة (العناوين، الأزرار، القوائم، رسائل النماذج والأخطاء، نصوص المساعد) في `locales/ar.json` و`locales/en.json`.
- كل نص له **المفتاح نفسه** في الملفين، مثل `contact.page.whatHappensNext`. عدّلي القيمة فقط، ولا تغيّري المفتاح.
- `{name}` داخل النص عنصر نائب يُستبدل تلقائيًا؛ أبقيه في الترجمتين.
- القوائم (مثل `about.page.valuesList`) مصفوفات؛ عدد العناصر نفسه في اللغتين.
- بعد التعديل شغّلي `npm.cmd test`؛ يفحص تطابق الملفين ويكشف أي نص ناقص.
- بيانات الخدمات والأعمال والأسئلة الشائعة ما زالت في `content/` بحقلي `ar` و`en`.
- معرفة المساعد في `knowledge-base/` (انظري `knowledge-base/README.md`).
