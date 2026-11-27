# تشغيل الاختبارات

1. إذا كانت الاعتماديات مثبتة وصحيحة فلا تكرر تثبيتها. للتهيئة الجديدة استخدم `npm.cmd ci` ثم `npm.cmd run setup:local` بعد التحقق من حالة قاعدة `.wrangler/state` المحلية، وشغّل `npm.cmd run dev` في طرفية مستقلة.
2. `npm.cmd run check`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build`, `node scripts/audit-imports.mjs`, `node scripts/scan-secrets.mjs`.
3. إذا لم تكن متصفحات Playwright مثبتة، ثبّتها بواسطة `npx.cmd playwright install chromium firefox webkit`. والخادم المحلي يعمل، شغّل بالتتابع `npm.cmd run test:e2e -- --project=chromium --workers=1` ثم الأمر نفسه مع `firefox` ثم `webkit`؛ لا تبدأ التالي حتى ينتهي السابق. لا تختبر الإنتاج بهذه المجموعة. اللقطات في `reports/phase01/` ونتائج الفشل في `test-results/` مستبعدة من Git وقد تُستبدل عند إعادة التشغيل.
4. `node scripts/smoke-local.mjs` فحص HTTP للمسارات وحالات الرفض والمدخلات غير الصالحة، وليس اختبارًا بصريًا. اختبار إعداد الهجرة المعزولة استخدم `reports/phase01/d1-isolated` مع `--local` ولم يلمس قاعدة الإنتاج.

5. اختبارات استقرار التشغيل (`tests/runtime`): تفرق بين خطأ في الصفحة المعروضة (فشل) وإلغاء متوقع من صفحة تغادر (يُسجل فقط)؛ الشرح في `RUNTIME-STABILITY-REPORT.md`. على خادم التطوير:
   `$env:RUNTIME_MODE='dev'; $env:RUNTIME_BASE_URL='http://127.0.0.1:5173'; npx.cmd playwright test -c playwright.runtime.config.ts tests/runtime/client-navigation.spec.ts tests/runtime/diagnostic.spec.ts tests/runtime/stability.spec.ts --project=webkit --workers=1`
   ثم الأمر نفسه مع `chromium` و`firefox`. على الإنتاج المحلي: `npm.cmd run build` ثم `npm.cmd start -- --port 5185` في طرفية مستقلة، و`$env:RUNTIME_MODE='production'` دون `RUNTIME_BASE_URL`. لا تشغّل `hmr.spec.ts` على مجلد المشروع؛ يعدّل ملفًا مؤقتًا ومصمم للنسخة المعزولة. السجلات في `reports/phase01/runtime/`.
6. نسخة نظيفة: `node scripts/fresh-check.mjs` ينشئ `git clone` لآخر commit ويشغله بقوالب البيئة فقط. رمز الخروج 0 نجاح من أول تشغيل، 2 نجاح بعد إعادة تشغيل واحدة، 1 فشل (`TECH-DEBT.md` البند 5). يحتاج المنفذ 5185 خاليًا وذاكرة كافية؛ أغلق التطبيقات الثقيلة قبل تشغيله.
7. **تحذير عند حذف النسخ المعزولة** في `reports/phase01/` (`fresh-clone-*`, `admin-integration-*`, `runtime-*`): فيها `node_modules` على شكل junction يشير إلى اعتماديات المشروع الحقيقية. احذف الـ junction أولًا بـ `cmd /c rmdir <النسخة>\node_modules` (يحذف الرابط فقط)، ثم احذف بقية النسخة. الحذف المتكرر المباشر قد يتبع الرابط ويمسح `node_modules` الأصلي.

8. نظام التصميم: `node --test scripts/design-tokens.test.mjs` (تباين الرموز والسلالم)، و`npx.cmd playwright test --project=<browser> --workers=1 tests/e2e/design-system.spec.ts` مع خادم التطوير (الصفحة المرجعية `/design-system` لا تعمل في الإنتاج). أول `npm.cmd run build` على جهاز جديد يحتاج إنترنت لتنزيل الخطوط إلى `.vinext/fonts/`.

9. سباق التنقل الملغى: `tests/runtime/superseded-navigation.spec.ts` (السيناريوهات المقيدة بالشبكة تعمل في Chromium فقط). لقياس الاستقرار كرر الاختبار الأخير: `--repeat-each=10`.

لا ترسل اختبارات بيانات فعلية إلى العملاء. لا تعتبر إتاحة المسار إثباتًا لاكتمال عمل المكون أو موثوقية إعداد الاستضافة. راجع `PHASE-01-REPORT.md` لنتائج التنفيذ الفعلية والقيود.

اختبار `node --test scripts/content-access.test.mjs scripts/projects-route.test.mjs` يفحص سياسة القراءة ودورة الإدارة بمخزن وهمي، ولا يحل محل تكامل D1 أو اختبار واجهة إدارة مصادق عليها. لالتقاط المرجع البصري شغّل `npm.cmd run test:e2e -- --project=chromium --workers=1 tests/e2e/visual-baseline.spec.ts` والخادم المحلي يعمل؛ لا ترفع اللقطات دون مراجعتها. تشمل اللقطات بوابة الإدارة غير المصادق عليها فقط.
