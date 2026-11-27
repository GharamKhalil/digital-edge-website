# Task 02 — استقرار التشغيل والمتصفحات (WebKit)

**النتيجة: PASS WITH DOCUMENTED LIMITATIONS** (تحديث 2026-11-27، Claude Code). كان التقرير السابق FAIL. لم يتغير كود التطبيق في هذا التحديث؛ الذي تغير هو قدرة الاختبار على التمييز بين خلل حقيقي وإلغاء متوقع، كما تطلب الخطة ("فرق بين إلغاء متوقع وخلل وظيفي").

## الخلاصة

أخطاء WebKit المسجلة سابقًا لا تصدر من الصفحة المعروضة للمستخدم، بل من **المستند المغادر** عندما يبدأ المتصفح تحميل مستند جديد (`page.goto` أو إعادة التحميل) قبل أن يكمل المستند السابق تحميل وحداته وطلبات prefetch الخاصة بروابطه:

| الرسالة | البيئة | المصدر المثبت |
| --- | --- | --- |
| `Importing a module script failed` | تطوير (مئات الوحدات غير المجمعة) | وحدات المستند المغادر تُلغى عند استبداله. كل الحالات المسجلة (26 في WebKit و31 في Firefox) صدرت من مستند كان قد أطلق `beforeunload`/`pagehide`. |
| `Fetch API cannot load …?_rsc=… due to access control checks` | إنتاج محلي | طلبات prefetch لروابط الصفحة المغادرة تلغيها WebKit وتكتب هذه الرسالة المضللة بنفسها. لم يُرصد معها أي `error` أو `unhandledrejection` داخل الصفحة؛ Vinext يعالج رفض طلبات prefetch بـ `.catch()` (`vinext/dist/shims/navigation.js`، `prefetchRscResponse`). مشغل Playwright لـ WebKit يعرض رسائل console من مصدر JavaScript بمستوى error بوصفها `pageerror`. |

بالمقابل، **صفر** أخطاء في أي مستند معروض، في المتصفحات الثلاثة، في التطوير والإنتاج المحلي، وفي سيناريوهات التنقل داخل التطبيق التي لا تستبدل المستند (نقر سريع متتابع، رجوع وتقدم، شبكة بطيئة مع نقرة تلغي سابقتها، تبديل اللغة).

## كيف أُثبت ذلك

`tests/runtime/runtime-events.ts` يحقن قبل سكربتات التطبيق في كل مستند معرّفًا فريدًا وعلامة `leaving` تُضبط عند `beforeunload` أو `pagehide`، ويسجل `error` و`unhandledrejection` و`console.error` (لأن أخطاء React المحتجزة في Error Boundary لا تصل إلى `window.onerror`) مع المستند والعلامة. قواعد الحكم:

- أي خطأ أو رفض غير معالج أو `console.error` من مستند **معروض** = فشل.
- أي سكربت يعيد حالة HTTP خطأ (أصل مفقود) = فشل.
- `pageerror` لا يفسره مستند مغادر ولا يطابق رسائل الإلغاء المعروفة في WebKit = فشل.
- في الخطوات التي تعمل على صفحة استقرت (`on …` و`settled: …`) لا يُقبل أي `pageerror` إطلاقًا.
- كل الأحداث تُحفظ كاملة في `reports/phase01/runtime/` ولا يُحجب شيء.

الاختبارات:

- `tests/runtime/client-navigation.spec.ts` — تنقل داخل التطبيق فقط؛ صارم بالكامل (لا يُقبل أي خطأ).
- `tests/runtime/diagnostic.spec.ts` — 30 تنقلًا مبكرًا عند `DOMContentLoaded` (3 جولات × 10 مسارات) ثم إعادة تحميل أثناء التحميل، ثم صفحة مستقرة يجب أن تعمل تفاعليًا دون أي خطأ.
- `tests/runtime/stability.spec.ts` — تحميل مباشر وإعادة تحميل وتنقل وتبديل لغة والمعرض الحي وتجربة Smile ثلاثية الأبعاد؛ خطوات `navigate` تستبدل المستند وبقية الخطوات صارمة.

## النتائج (عامل واحد، متصفح واحد في كل مرة)

| البيئة | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| تطوير (`npm.cmd run dev`، 5173) | 3/3 | 3/3 | 3/3 |
| إنتاج محلي (`npm.cmd run build` ثم `npm.cmd start -- --port 5185`) | 3/3 | 3/3 | 3/3 |

أحداث مسجلة ومصنفة (ليست فشلًا):

- WebKit إنتاج `stability`: 11 رسالة `Fetch API cannot load` جميعها في خطوة `navigate /?lang=en` (الخطوة نفسها التي فشلت سابقًا)، وصفر في خطوات الصفحة المستقرة.
- WebKit تطوير `diagnostic`: 26 خطأ استيراد وحدة، جميعها من مستندات مغادرة؛ صفر من مستند معروض.
- Firefox: رسائل `downloadable font: download failed` لخطوط Google المُلغاة أثناء استبدال المستند (114 في `diagnostic` إنتاج). الخطوط الخارجية تُعالج في المرحلة 03 (استضافة WOFF2 محلية).
- Firefox تطوير: رسالة واحدة `Failed to read data from the ReadableStream: AbortError` عند تبديل اللغة. مصدرها `app-browser-entry.js:844` حيث يلغي Vinext عمدًا طلب التنقل السابق عند بدء تنقل جديد؛ رسالة متصفح وليست استثناءً (لا `pageerror` ولا تقرير داخل الصفحة)، واكتمل تبديل اللغة.
- `node scripts/check-client-assets.mjs` بعد البناء: 60 أصلًا، 0 مفقود.

إعادة إنتاج الفشل القديم: تشغيل النسخة السابقة من `stability.spec.ts` على WebKit إنتاج أعاد الفشل نفسه (8 رسائل `Fetch API cannot load` في خطوة `home gallery`، أي لحظة `page.goto` من صفحة الأعمال العربية إلى الرئيسية). التقارير القديمة محفوظة في `reports/phase01/runtime/` للمقارنة.

## ما لم يُثبت (قيود)

- لم تُختبر أجهزة فعلية (iPhone Safari / Android Chrome)؛ WebKit في Playwright ليس Safari نفسه. مطلوب في المرحلة 12.
- لم يُختبر HMR في هذا التحديث (اختبار `hmr.spec.ts` السابق نجح في نسخة معزولة).
- لم يُرصد أثر على المستخدم، لكن أداة مراقبة أخطاء إنتاجية قد تلتقط رسائل console من مستندات مغادرة في Safari؛ يجب تصفيتها عند إضافة المراقبة في المرحلة 12.
- التشغيل الأول البارد لنسخة `git clone` جديدة توقف عند تحسين اعتماديات Vite للعميل على هذا الجهاز (ذاكرة حرة 0.9 GB أثناء آخر محاولة)؛ تشغيل يدوي لاحق خدم HTTP 200 في نسختين. التفاصيل في `PHASE-01-REPORT.md` و`TECH-DEBT.md` البند 5.

## ما تغير في الملفات

- جديد: `tests/runtime/runtime-events.ts`, `tests/runtime/client-navigation.spec.ts`.
- معاد كتابته على الأداة المشتركة: `tests/runtime/diagnostic.spec.ts`, `tests/runtime/stability.spec.ts`.
- لم يُعدل أي ملف من ملفات التطبيق أو الاعتماديات، ولم يُعطل prefetch أو أي فحص.

## السجل السابق (Codex)

عالج Codex قبل ذلك خللين حقيقيين في بناء الإنتاج المحلي ما زالا مثبتين: (1) دمج Rolldown لوحدة `vinext/dist/shims/navigation.js` مع مدخل بصادرات مختصرة أفسد `next/link` وتبديل اللغة — عولج بمجموعة تقسيم مستقلة في `vite.config.ts`؛ (2) مرجع preload لملف JS مفقود لمدخل CSS فقط — عولج بنقل استيراد `Portfolio.css` إلى التخطيط. أعاد `check-client-assets` 60 أصلًا دون مفقود في هذا التحديث أيضًا.
