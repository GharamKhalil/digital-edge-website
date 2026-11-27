# تشغيل الاختبارات

1. إذا كانت الاعتماديات مثبتة وصحيحة فلا تكرر تثبيتها. للتهيئة الجديدة استخدم `npm.cmd ci` ثم `npm.cmd run setup:local` بعد التحقق من حالة قاعدة `.wrangler/state` المحلية، وشغّل `npm.cmd run dev` في طرفية مستقلة.
2. `npm.cmd run check`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build`, `node scripts/audit-imports.mjs`, `node scripts/scan-secrets.mjs`.
3. إذا لم تكن متصفحات Playwright مثبتة، ثبّتها بواسطة `npx.cmd playwright install chromium firefox webkit`. والخادم المحلي يعمل، شغّل بالتتابع `npm.cmd run test:e2e -- --project=chromium --workers=1` ثم الأمر نفسه مع `firefox` ثم `webkit`؛ لا تبدأ التالي حتى ينتهي السابق. لا تختبر الإنتاج بهذه المجموعة. اللقطات في `reports/phase01/` ونتائج الفشل في `test-results/` مستبعدة من Git وقد تُستبدل عند إعادة التشغيل.
4. `node scripts/smoke-local.mjs` فحص HTTP للمسارات وحالات الرفض والمدخلات غير الصالحة، وليس اختبارًا بصريًا. اختبار إعداد الهجرة المعزولة استخدم `reports/phase01/d1-isolated` مع `--local` ولم يلمس قاعدة الإنتاج.

لا ترسل اختبارات بيانات فعلية إلى العملاء. لا تعتبر إتاحة المسار إثباتًا لاكتمال عمل المكون أو موثوقية إعداد الاستضافة. راجع `PHASE-01-REPORT.md` لنتائج التنفيذ الفعلية والقيود.

اختبار `node --test scripts/content-access.test.mjs scripts/projects-route.test.mjs` يفحص سياسة القراءة ودورة الإدارة بمخزن وهمي، ولا يحل محل تكامل D1 أو اختبار واجهة إدارة مصادق عليها. لالتقاط المرجع البصري شغّل `npm.cmd run test:e2e -- --project=chromium --workers=1 tests/e2e/visual-baseline.spec.ts` والخادم المحلي يعمل؛ لا ترفع اللقطات دون مراجعتها. تشمل اللقطات بوابة الإدارة غير المصادق عليها فقط.
