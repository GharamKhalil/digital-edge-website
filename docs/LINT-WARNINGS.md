# تحذيرات ESLint في مراجعة الإغلاق

نتيجة الفحص (تحديث المرحلة 04): صفر أخطاء، 31 تحذير `@next/next/no-img-element` (أُضيف واحد في الصفحة المرجعية الداخلية `features/design-system/MotionReference.tsx` لعرض كشف الصورة). أُغلق تحذير الخط `@next/next/no-page-custom-font` بالانتقال إلى `next/font`. لا توجد تحذيرات Hooks أو استيراد أو متغيرات غير مستخدمة في التقرير الحالي. لم تُعطل القواعد. الخط في Root Layout لـ App Router، بينما القاعدة صيغت لصفحات Next؛ يستمر العمل لحين التحقق من طريقة تحميل الخطوط المناسبة. تستخدم الصور أصولًا ثابتة ووسائط محلية أو خارجية، وبعضها ديناميكي من الإدارة؛ استبدالها بمسار تحسين يحتاج اختبار توافق vinext/Cloudflare ومصادر الصور وأبعادها. هذا تفسير للحد الحالي لا اعتماد لكل صورة أو تبرير نهائي للتحذيرات.

## الخط

- ~~`app/layout.tsx` — الخطوط الخارجية~~ (أُغلق في المرحلة 03: `next/font` مستضاف محليًا).

## الصور

- `features/admin/Admin.tsx:11` — معاينة مشروع في الإدارة.
- `features/admin/ProjectEditor.tsx:117,152` — معرض وغلاف الإدارة.
- `features/assistant/AssistantPanel.tsx:58` — صورة المساعد.
- `features/demos/Demos.tsx:9` — صور التجارب.
- `features/home/middle/ServiceGallery.tsx:13` — معرض الخدمات.
- `features/home/sections/ExperienceLab.tsx:9,35` — صورة التجربة وحالة التحميل.
- `features/home/sections/Expertise.tsx:39` — صورة الخبرة.
- `features/home/sections/FeaturedCarousel.tsx:21` — غلاف عمل مميز.
- `features/home/slider/HeroSlider.tsx:30,35` — صور الواجهة.
- `features/insights/Article.tsx:7`, `features/insights/Insights.tsx:7` — صور المقالات.
- `features/portfolio/PortfolioPages.tsx:60,167` — غلاف أعمال الإدارة والنماذج في رأس صفحة الخدمة (أضيف في المرحلة 02)، وصور تفاصيل النموذج.
- `features/portfolio/PortfolioShowcase.tsx:57`, `features/portfolio/RelatedManagedProjects.tsx:14` — أغلفة الإدارة الجديدة؛ لها أبعاد ونسبة عرض وتحميل كسول، لكن التحذير قائم.
- `features/portfolio/ProjectPoster.tsx:22` — صورة النموذج.
- `features/solutions/Solutions.tsx:9` — صور الحلول.
- `features/work/ProjectGallery.tsx:31,38,57` — صور المعرض والتكبير.
- `shared/site/Footer.tsx:18,20`, `shared/site/Header.tsx:54` — شعارات القشرة.
- `shared/site/Site.tsx:75,143,192` — صور المكونات المشتركة.
- `shared/three/DigitalScene.tsx:123` — صورة بديلة عند تعذر WebGL.

قد تتغير أرقام الأسطر؛ `lint-report.json` هو نتيجة الفحص المحلي التفصيلية ومستبعد من Git. الأولوية أعلى للصور الموجودة في الواجهة الأولى وللصور ذات الأبعاد غير المثبتة، ثم الصور غير المرئية أولًا ومعاينات الإدارة.
