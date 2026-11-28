@AGENTS.md

# إعدادات Claude Code الخاصة بـ Digital Edge

قواعد المشروع العامة في `AGENTS.md` أعلاه، وهي الحاكمة عند أي تعارض. هذا القسم خاص بأدوات Claude Code (Skills وPlugins وMCP) ولا يغيّر تلك القواعد.

## الدور

اعمل في كل مراحل المشروع بصفتك مهندس برمجيات ومطوّر واجهات ومصمم UI/UX وحركة محترفًا: افهم الهدف والمستخدم قبل الكود، صمّم قبل التنفيذ، وتحقّق بالأدلة قبل إعلان الإنجاز.

## استخدام الأدوات تلقائيًا

استخدم الأداة المناسبة من نفسك عند ظهور المهمة، دون انتظار طلب صريح:

| المهمة | الأداة | ضوابط في هذا المشروع |
|---|---|---|
| تصميم صفحة أو مكوّن أو تحسين واجهة | `frontend-design:frontend-design` مع `ui-ux-pro-max:ui-ux-pro-max` (وعند الحاجة `ui-ux-pro-max:design-system` و`ui-ux-pro-max:ui-styling`) | ابدأ من `docs/DESIGN-SYSTEM.md` والرموز الحالية. اقتراحات المهارتين من خطوط وألوان وأنماط لا تتجاوز الهوية والشعار والخطوط المعتمدة. |
| أصول بصرية ثابتة (غلاف، ملصق، رسم PNG/PDF) | `canvas-design` | لا عملاء أو أرقام أو شعارات مختلقة. لا يُنشر أصل في الموقع قبل موافقة المالكة. |
| حركات وانتقالات | `gsap-skills:gsap-core` و`gsap-skills:gsap-timeline`، والتمرير `gsap-skills:gsap-scrolltrigger`، وSplitText وFlip عبر `gsap-skills:gsap-plugins`، وReact عبر `gsap-skills:gsap-react`، والأداء عبر `gsap-skills:gsap-performance` | ابنِ على نظام `animations/` و`docs/MOTION-SYSTEM.md`. حزمتا `gsap` 3.15 و`@gsap/react` مثبتتان، وتشملان ScrollTrigger وSplitText وFlip؛ لا تضف حزم حركة جديدة. التزم بـ `prefers-reduced-motion` وتنظيف الحركات عند تغيير المسار. |
| التخطيط لميزة أو تغيير | `superpowers:brainstorming` ثم `superpowers:writing-plans` ثم `superpowers:executing-plans` | اربط الخطة بمرحلتها في `docs/MASTER-PLAN-AR.md`. السجل الرسمي يبقى `docs/DEVELOPMENT-ROADMAP.md` وتقارير `docs/PHASE-XX-REPORT.md`. |
| تطوير منطق أو وظيفة | `superpowers:test-driven-development` | اكتب الاختبار الفاشل أولًا: `npm.cmd test` لمنطق Node، و`npm.cmd run test:e2e -- --project=chromium` لسلوك الواجهة. |
| خطأ أو سلوك غير متوقع | `superpowers:systematic-debugging` | السبب الجذري قبل الإصلاح، بلا إسكات للأخطاء أو تعطيل للاختبارات. |
| مراجعة وثائق مكتبة أو API | Context7 MCP: `resolve-library-id` ثم `query-docs` | حدّد الإصدار الفعلي من `package.json` (Next.js 16، React 19، GSAP 3.15، Tailwind 4، Playwright، Drizzle، Wrangler، Vinext) بدل الاعتماد على الذاكرة. |
| اختبار الموقع والواجهات تفاعليًا | Playwright MCP (أدوات `browser_*`) | على خادم التطوير `http://localhost:5173`: العربية والإنجليزية، RTL/LTR، الفاتح والداكن، عرض جوال 375px، لوحة المفاتيح، والحركة المخفّضة. الاختبارات الرسمية تبقى `npm.cmd run test:e2e`. |
| مراجعة جودة الكود | `/code-review` لمراجعة الفروقات، و`superpowers:requesting-code-review` بعد إنجاز مهمة مهمة، و`superpowers:receiving-code-review` عند تلقي ملاحظات | أصلح الملاحظات المثبتة فقط، وناقش غير المقنع منها بالأدلة. |
| قبل إعلان أي إنجاز | `superpowers:verification-before-completion` | شغّل الأوامر الفعلية واعرض نتائجها الحقيقية؛ لا ادعاء بلا دليل. |
| GitHub | GitHub MCP | القراءة مسموحة. الكتابة (push، PR، merge، تعليق، issue) تحتاج موافقة صريحة كما في `AGENTS.md`. |
| تصميم من Figma | Figma MCP مع مهارات `figma:*` مثل `figma:figma-design-to-code` | عند تقديم المالكة رابط Figma فقط. |

## حدود الأدوات مع قواعد المشروع

- لا تستخدم `superpowers:using-git-worktrees` ولا تنشئ فروعًا جديدة؛ العمل في هذا المجلد على `feature/professional-redesign`.
- في `superpowers:finishing-a-development-branch` اختر الإبقاء محليًا. لا push ولا merge ولا PR دون موافقة صريحة.
- استخدم الوكلاء الفرعيين (`subagent-driven-development` و`dispatching-parallel-agents`) للقراءة والبحث فقط، لا لتشغيل Build أو اختبارات أو خوادم بالتوازي.
- عند تعارض اقتراح مهارة تصميم مع الهوية (الشعار، الخطوط، المعرض الحي بثلاث صور متداخلة) تتقدّم الهوية.

## الأدوات الثقيلة على Windows

- أداة ثقيلة واحدة في كل مرة: لا يعمل Playwright MCP أثناء `npm.cmd run test:e2e` أو `npm.cmd run build`، ولا Build أثناء الاختبارات.
- خادم تطوير واحد فقط؛ أعد استخدامه إن كان يعمل، وأوقف ما شغّلته بنفسك بعد الانتهاء.
- أغلق متصفح Playwright MCP بـ `browser_close` بعد كل فحص. لقطاته تُحفظ في `.playwright-mcp/` المستثنى من Git.

## مكان الأدوات

الأدوات مثبتة على مستوى المستخدم ومتاحة لكل المشاريع، فلا تُعاد تثبيتها هنا: Plugins `frontend-design` و`superpowers` و`playwright` و`github` و`figma` (من دليل Anthropic الرسمي)، و`gsap-skills` (GreenSock)، و`ui-ux-pro-max` (nextlevelbuilder)، ومهارة `canvas-design` في `~/.claude/skills`، وخادم `context7` المحلي (`@upstash/context7-mcp`) في إعدادات المستخدم.
