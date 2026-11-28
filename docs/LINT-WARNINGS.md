# تحذيرات ESLint في مراجعة الإغلاق

نتيجة الفحص (تحديث المرحلة 06): صفر أخطاء، 34 تحذير `@next/next/no-img-element` (31 حتى المرحلة 05، وثلاثة لصور واجهة البداية الجديدة: الخلفية وشاشة النموذج وتفاصيله؛ لها أبعاد صريحة، والتفاصيل بتحميل كسول). لا تحذيرات من نوع آخر.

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
- `features/home/hero/HomeHero.tsx` — خلفية الواجهة وشاشة النموذج وتفصيلاه وبديل الهوية (المرحلة 06)؛ لها أبعاد صريحة، والتفصيلان بتحميل كسول، والشاشة بأولوية عالية.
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
