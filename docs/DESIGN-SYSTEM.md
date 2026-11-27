# نظام التصميم — Digital Edge

المرحلة 03. المرجع الحي: `/design-system` (أثناء التطوير فقط؛ 404 في الإنتاج). الرموز: `config/brand.ts`. الأنماط: `shared/components/design-system.css`. المكونات: `shared/components/` (نقطة الدخول `index.ts`). الاختبارات: `scripts/design-tokens.test.mjs` و`tests/e2e/design-system.spec.ts`.

## الهوية والألوان

اللونان الأساسيان مقاسان من ملف الشعار الرسمي `public/assets/digital-edge-logo-horizontal.webp` (وسيط 130 ألف بكسل كحلي و66 ألف بكسل برتقالي):

| الرمز | القيمة | الاستخدام |
| --- | --- | --- |
| `--navy` | `#011E2F` | الأقسام المميزة الداكنة، والنص فوق البرتقالي |
| `--accent` | `#F96201` | الأزرار الرئيسية، العلامات والأيقونات، والنص الكبير فقط |
| `--white` | `#FFFFFF` | النص فوق الصور والأقسام الكحلية |

القيمتان السابقتان (`#03111E` و`#F47700`) كانتا نقطة البداية المقترحة في الخطة؛ استُبدلتا لتطابقا الشعار.

**قواعد البرتقالي:** النص الأبيض فوق البرتقالي ممنوع (3.10:1)، والنص فوقه كحلي `--on-accent` (5.52:1). البرتقالي كنص صغير على الأبيض ممنوع (3.10:1)؛ استخدم `--accent-text`. البرتقالي مقبول للأيقونات والنص الكبير (24px فأكثر، أو 18.66px عريض) لأن حدهما 3:1.

### الرموز الدلالية (تتبدل مع الوضع)

| الرمز | الفاتح | الداكن | الاستخدام |
| --- | --- | --- | --- |
| `--background` | `#FFFFFF` | `#07131F` | خلفية الصفحة |
| `--panel` | `#FFFFFF` | `#112332` | البطاقات والنوافذ والحقول |
| `--surface` | `#F4F6F8` | `#0C1B28` | الأقسام البديلة والحالات الهادئة |
| `--text` | `#122130` | `#EEF3F7` | النص الأساسي |
| `--muted` | `#526471` | `#ADBCC9` | النص الثانوي |
| `--accent-text` | `#A84800` | `#F96201` | النص البرتقالي الصغير والروابط |
| `--on-accent` | `#011E2F` | `#011E2F` | النص فوق البرتقالي |
| `--border` | `#DFE6EC` | `#2A3E4D` | فواصل زخرفية فقط |
| `--border-strong` | `#7D8C99` | `#6E8497` | حدود حقول النماذج والأزرار الثانوية |
| `--focus` | `#B94F00` | `#FFA044` | حلقة التركيز |
| `--error` / `--success` | `#B63030` / `#167852` | `#FFAAA4` / `#82D7AD` | الرسائل والحالات |

كل نص 4.5:1 على الأقل على `background` و`panel` و`surface` في الوضعين، والتركيز وحدود النماذج 3:1 على الأقل (WCAG 2.2 AA). يفشل `npm.cmd test` إذا غيّر أحد لونًا يكسر ذلك. الوضع يُختار قبل الرسم الأول (`shared/site/theme.ts`)، فلا وميض عند التحميل.

## الخطوط

| اللغة | الخط | الأوزان | الترخيص |
| --- | --- | --- | --- |
| العربية | IBM Plex Sans Arabic | 400، 500، 600، 700 | SIL OFL 1.1 |
| الإنجليزية | Manrope | متغير (ملف واحد لكل الأوزان) | SIL OFL 1.1 |

يحمّلها `next/font/google` في `app/layout.tsx`. في التطوير تأتي من Google؛ في **بناء الإنتاج تُنزَّل مرة واحدة** إلى `.vinext/fonts/` وتُنشر مع الموقع بصيغة WOFF2 (22 ملفًا، 290 KB لكل المجموعات والأوزان، ويحمّل المتصفح ما تحتاجه الصفحة فقط)، **ولا يطلب المتصفح شيئًا من Google**. يولّد البناء خطًا بديلًا معدّل المقاييس (`Manrope Fallback`) لتقليل قفز التخطيط. أول بناء على جهاز جديد يحتاج اتصالًا بالإنترنت لتنزيلها.

**لا تباعد بين حروف العربية أبدًا:** قاعدة واحدة في `design-system.css` تعيد `letter-spacing` إلى `normal` في كل عناصر الصفحة العربية، فلا يكسر أي نمط قديم أو جديد اتصال الحروف. التباعد في الإنجليزية يبقى كما صُمم.

## سلم الطباعة والمسافات

| الرمز | القيمة | الجوال 360px | الكمبيوتر 1440px |
| --- | --- | --- | --- |
| `--text-h1` | `clamp(2rem, 1.25rem + 3.2vw, 4.5rem)` | 32px | 66px (حد أعلى 72px) |
| `--text-h2` | `clamp(1.625rem, 1.2rem + 1.6vw, 2.75rem)` | 26px | 42px |
| `--text-h3` | `clamp(1.25rem, 1.1rem + .6vw, 1.625rem)` | 20px | 26px |
| `--text-body` | `clamp(1rem, .95rem + .25vw, 1.125rem)` | 16px | 18px |
| `--text-small` / `--text-caption` | `.875rem` / `.8125rem` | 14px / 13px | — |

ارتفاع السطر: العربية 1.85 للنص و1.35 للعناوين؛ الإنجليزية 1.6 و1.12. المسافات: `--space-1`…`--space-9` = 4، 8، 12، 16، 24، 32، 48، 64، 96px. هدف اللمس `--touch` = 44px.

السلم القديم `--type-h1/h2/h3` ما زال تستخدمه الصفحات الحالية، ولم يُفرض السلم الجديد عليها في هذه المرحلة (الخطة: "طبق النظام على المشترك ثم استخدمه في المراحل التالية"). كل صفحة تنتقل إلى `--text-*` عند إعادة تصميمها (المراحل 05–08).

## المكونات

| المكوّن | الاستيراد | الحالات |
| --- | --- | --- |
| `Button` | `variant`: primary / secondary / ghost / danger، `size`: md / sm، `loading` + `loadingLabel`، `disabled`، `icon` | default, hover, focus, active, disabled, loading |
| `ButtonLink`, `TextLink` | رابط بشكل زر، ورابط نصي (الخارجي يفتح تبويبًا جديدًا ويعلن ذلك) | default, hover, focus |
| `Input`, `Textarea`, `Select` | `id` إلزامي، `label`، `hint`، `error`، `success`، `required` + `requiredLabel` | default, hover, focus, disabled, error, success |
| `Checkbox` | `id`، `label`، `error` | default, focus, checked, disabled, error |
| `Badge` | `tone`: neutral / accent / success / error | — |
| `Card` | `title`، `href` (العنوان يغطي البطاقة)، `eyebrow`، `media`، `footer` | default, hover, focus |
| `SectionHeading` | `eyebrow`، `title`، `description`، `level`، `align` | — |
| `Dialog` | `id`، `open`، `onClose`، `title`، `closeLabel`، `actions` | Escape، النقر خارجها، حبس التركيز وإعادته لزر الفتح |
| `Accordion` | `items` [{id, title, content}]، `multiple` | aria-expanded، لوحة المفاتيح |
| `Tabs` | `id`، `label`، `items` | الأسهم (معكوسة في العربية)، Home/End |
| `ToastProvider` + `useToast()` | `show(message, tone)` | الأخطاء تبقى حتى الإغلاق؛ غيرها يختفي بعد 6 ثوانٍ |
| `Skeleton`, `SkeletonText` | هيكل تحميل مخفي عن قارئ الشاشة | يتوقف مع تقليل الحركة |
| `EmptyState` | `icon`، `title`، `description`، `action` | — |

قواعد مشتركة: المكونات لا تحمل نصوصًا ثابتة (النص من المستدعي بلغته عبر `t()`)؛ المعرّفات تُمرَّر صراحة لأن `useId` اختلف بين الخادم والمتصفح في هذا المشروع سابقًا؛ كل عنصر تفاعلي 44px على الأقل وله حلقة تركيز ظاهرة؛ الخصائص المنطقية (`inline`/`block`) تجعل المكوّن يعمل بالعربية والإنجليزية دون قواعد منفصلة؛ `prefers-reduced-motion` يوقف الحركات.

### مثال

```tsx
import {Button, Input, SectionHeading} from '../../shared/components';
import {useSite} from '../../shared/site/Site';

const {t} = useSite();
<SectionHeading eyebrow={t('تواصل معنا', 'CONTACT')} title={t('مشروعك القادم يبدأ هنا', 'Your next project starts here')} />
<Input id="contact-email" type="email" label={t('البريد الإلكتروني', 'Email')} error={emailError} required requiredLabel={t('مطلوب', 'required')} />
<Button type="submit" loading={sending} loadingLabel={t('جارٍ الإرسال', 'Sending')}>{t('إرسال', 'Send')}</Button>
```

## ما لم يتغير في هذه المرحلة

- الصفحات الحالية تحتفظ بمكوناتها وأنماطها؛ تنتقل إلى هذه المكونات عند إعادة تصميمها. المكوّن `Button` في `shared/site/Site.tsx` ما زال مستخدمًا في الصفحات.
- مجلد `components/ui` (مكتبة shadcn مولدة) غير مستخدم في الموقع عدا زر واحد في `components/connector-error.tsx`، ولا يتبع هذه الرموز. لا تبنِ عليه؛ قرار حذفه في `TECH-DEBT.md`.
- الشعار لم يُعدَّل. يحتاج الوضع الداكن نسخة فاتحة رسمية من الشعار (الجزء الكحلي غير واضح فوق الخلفية الداكنة)؛ مطلوبة من المالكة ولم تُصنع بديلًا.
