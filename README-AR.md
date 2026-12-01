# Manufacturing Edge Digital — ديجيتال إيدج

موقع الشركة باللغتين العربية والإنجليزية، مبني على Vinext (Next.js فوق Vite) ويعمل على Cloudflare Workers مع قاعدة D1 وتخزين R2.

- تقرير الإطلاق (ما تغيّر، الاختبارات، المطلوب منك): [docs/LAUNCH-REPORT-AR.md](docs/LAUNCH-REPORT-AR.md)
- ربط البريد وواتساب خطوة بخطوة: [docs/EMAIL-SETUP-AR.md](docs/EMAIL-SETUP-AR.md)
- تعديل معرفة المساعد: [knowledge-base/README.md](knowledge-base/README.md)
- دليل التعديل العام: [docs/EDITING-GUIDE-AR.md](docs/EDITING-GUIDE-AR.md)

## التشغيل لأول مرة

ابدئي بفتح `ManufacturingEdge.code-workspace` في Visual Studio Code، ثم في الطرفية:

```powershell
npm.cmd ci
```

```powershell
npm.cmd run setup:local
```

(وافقي بـ Y عند السؤال؛ ينشئ قاعدة البيانات المحلية وملف `.dev.vars`.)

```powershell
npm.cmd run dev
```

افتحي الرابط الذي يظهر (عادة `http://localhost:5173`). بعد تعديل النصوص أو CSS أو ملفات المعرفة يكفي الحفظ.

إذا ظهر EPERM على Windows، أوقفي خادم الموقع وأعيدي تشغيل الكمبيوتر قبل إعادة التثبيت.

## الإعدادات (ملف `.dev.vars`)

- محليًا: `EMAIL_PROVIDER=log` يجعل النماذج تعمل كاملة وتُطبع الرسالة في الطرفية دون إرسال.
- للإرسال الحقيقي: مفتاح Resend وباقي المتغيرات كما في `docs/EMAIL-SETUP-AR.md`.
- أسماء كل المتغيرات (دون أسرار) في `.env.example`.

## أين أعدّل؟

| ماذا | أين |
|---|---|
| نصوص الواجهة بالعربية والإنجليزية (العناوين، الأزرار، القوائم، رسائل النماذج) | `locales/ar.json` و`locales/en.json` — المفتاح نفسه في الملفين |
| الخدمات والأعمال والأسئلة الشائعة | `content/` |
| البريد والهاتف وواتساب وحسابات التواصل | `config/contact.ts` |
| أسئلة وأجوبة المساعد | `knowledge-base/` |
| الهوية والألوان والخطوط | `config/brand.ts` |
| الهيدر | `shared/site/Header.tsx` و`Header.css` |

## كيف يعمل تبديل اللغة

- زر **EN** (أو **ع** في الصفحة الإنجليزية) في الهيدر يفتح الصفحة نفسها بالرابط `?lang=en` أو `?lang=ar`.
- الخادم (`proxy.ts`) يحدد اللغة: من الرابط أولًا، ثم من Cookie المحفوظ سنة كاملة، ثم العربية.
- الصفحة تصل من الخادم بلغتها واتجاهها (RTL/LTR) وخطها الصحيح قبل أي JavaScript، وتبقى اللغة عند التنقل والتحديث وإعادة فتح المتصفح.

## الفحوص

```powershell
npm.cmd run check
```

```powershell
npm.cmd run lint
```

```powershell
npm.cmd test
```

```powershell
npm.cmd run kb:check
```

```powershell
npm.cmd run build
```

اختبارات المتصفح (والخادم المحلي يعمل؛ متصفح واحد في كل مرة):

```powershell
npm.cmd run test:e2e -- --project=chromium --workers=1
```

لا تحتوي الحزمة على `node_modules` أو مخرجات البناء أو ملفات `.dev.vars` أو أي أسرار.
