'use client';
import {Inbox, Send} from 'lucide-react';
import {useState} from 'react';
import {brand} from '../../config/brand';
import {AA_LARGE_OR_UI, AA_TEXT, contrastRatio} from '../../config/contrast';
import {useSite} from '../../shared/site/Site';
import {Accordion, Badge, Button, ButtonLink, Card, Checkbox, Dialog, EmptyState, Input, SectionHeading, Select, Skeleton, SkeletonText, Tabs, Textarea, TextLink, ToastProvider, useToast} from '../../shared/components';
import {MotionReference} from './MotionReference';

// مرجع داخلي: كل رمز ومكوّن وحالة في مكان واحد، باللغتين والوضعين (من أزرار الهيدر). يُحدَّث عند إضافة مكوّن.
type ThemeName = keyof typeof brand.themes;
const pairs: [string, string, number][] = [['text', 'background', AA_TEXT], ['muted', 'background', AA_TEXT], ['muted', 'surface', AA_TEXT], ['accent-text', 'background', AA_TEXT], ['accent-text', 'surface', AA_TEXT], ['error', 'panel', AA_TEXT], ['success', 'panel', AA_TEXT], ['focus', 'surface', AA_LARGE_OR_UI], ['border-strong', 'panel', AA_LARGE_OR_UI]];

function Section({id, title, children}: {id: string; title: string; children: React.ReactNode}) {
  return <section className="dsr-section" aria-labelledby={id}><h2 id={id} className="ds-h3">{title}</h2>{children}</section>;
}

function ToastDemo() {
  const {t} = useSite();
  const show = useToast();
  return <div className="dsr-row">
    <Button variant="secondary" onClick={() => show(t('حُفظت التغييرات.', 'Changes saved.'), 'success')}>{t('تنبيه نجاح', 'Success toast')}</Button>
    <Button variant="secondary" onClick={() => show(t('تعذّر الإرسال. حاول مرة أخرى.', 'Could not send. Please try again.'), 'error')}>{t('تنبيه خطأ', 'Error toast')}</Button>
  </div>;
}

export function DesignSystemReference() {
  const {t, lang} = useSite();
  const [dialogOpen, setDialogOpen] = useState(false);
  const themes = Object.keys(brand.themes) as ThemeName[];
  return <ToastProvider closeLabel={t('إغلاق', 'Close')}>
    <div className="container dsr">
      <SectionHeading level="h1" eyebrow={t('داخلي — التطوير فقط', 'INTERNAL — DEVELOPMENT ONLY')} title={t('نظام التصميم', 'Design system')}
        description={t('الرموز والمكونات وحالاتها. بدّل اللغة والوضع من الهيدر لمراجعة الاتجاه والألوان. الدليل الكامل: docs/DESIGN-SYSTEM.md.', 'Tokens, components and their states. Switch language and theme from the header to review direction and colour. Full guide: docs/DESIGN-SYSTEM.md.')} />

      <Section id="dsr-colors" title={t('الألوان والتباين (WCAG 2.2 AA)', 'Colour and contrast (WCAG 2.2 AA)')}>
        <div className="dsr-swatches">
          {Object.entries({navy: brand.colors.navy, accent: brand.colors.accent, white: brand.colors.white}).map(([name, value]) =>
            <div key={name} className="dsr-swatch"><span style={{background: value}} /><b>{name}</b><code dir="ltr">{value}</code></div>)}
        </div>
        <p className="ds-muted">{t('نسبة النص الكحلي فوق البرتقالي', 'Navy text on orange')}: <b dir="ltr">{contrastRatio(brand.colors.navy, brand.colors.accent).toFixed(2)}:1</b> · {t('الأبيض فوق البرتقالي', 'White on orange')}: <b dir="ltr">{contrastRatio('#FFFFFF', brand.colors.accent).toFixed(2)}:1</b> ({t('غير مسموح للنص', 'not allowed for text')})</p>
        <div className="dsr-table-wrap"><table className="dsr-table">
          <thead><tr><th>{t('اللون / الخلفية', 'Colour / background')}</th>{themes.map(mode => <th key={mode}>{mode}</th>)}<th>{t('الحد الأدنى', 'Minimum')}</th></tr></thead>
          <tbody>{pairs.map(([fg, bg, min]) => <tr key={fg + bg}><td><code dir="ltr">{fg} / {bg}</code></td>
            {themes.map(mode => { const colors = brand.themes[mode] as Record<string, string>; const ratio = contrastRatio(colors[fg], colors[bg]);
              return <td key={mode} dir="ltr"><span className="dsr-chip" style={{color: colors[fg], background: colors[bg]}}>Aa أب</span> {ratio.toFixed(2)} {ratio >= min ? '✓' : '✗'}</td>; })}
            <td dir="ltr">{min}:1</td></tr>)}</tbody>
        </table></div>
      </Section>

      <Section id="dsr-type" title={t('الطباعة', 'Typography')}>
        <p className="ds-muted">{t('العربية: IBM Plex Sans Arabic. الإنجليزية: Manrope. لا تباعد بين حروف العربية.', 'Arabic: IBM Plex Sans Arabic. English: Manrope. Never letter-space Arabic.')}</p>
        <p className="ds-h1">{t('نبني مستقبل أعمالك رقميًا', 'We engineer your digital future')}</p>
        <p className="ds-h2">{t('عنوان قسم من المستوى الثاني', 'A second-level section heading')}</p>
        <p className="ds-h3">{t('عنوان فرعي من المستوى الثالث', 'A third-level subheading')}</p>
        <p className="ds-body">{t('نص أساسي بحجم مريح للقراءة وارتفاع سطر يحافظ على وضوح الحروف العربية المتصلة على الجوال والكمبيوتر.', 'Body text at a comfortable reading size, with line height that keeps text clear on phones and desktops.')}</p>
        <ul className="dsr-tokens" dir="ltr">{Object.entries(brand.text).map(([name, value]) => <li key={name}><code>--text-{name}</code> {value}</li>)}</ul>
      </Section>

      <Section id="dsr-space" title={t('المسافات', 'Spacing')}>
        <div className="dsr-space">{Object.entries(brand.space).map(([step, value]) => <div key={step}><span style={{inlineSize: value}} /><code dir="ltr">--space-{step} · {value}</code></div>)}</div>
      </Section>

      <Section id="dsr-buttons" title={t('الأزرار والروابط', 'Buttons and links')}>
        <div className="dsr-row">
          <Button>{t('ابدأ مشروعك', 'Start a project')}</Button>
          <Button variant="secondary">{t('استكشف أعمالنا', 'Explore our work')}</Button>
          <Button variant="ghost">{t('إجراء خفيف', 'Quiet action')}</Button>
          <Button variant="danger">{t('أرشفة', 'Archive')}</Button>
          <Button icon={<Send size={16} aria-hidden="true" />}>{t('مع أيقونة', 'With icon')}</Button>
        </div>
        <div className="dsr-row">
          <Button disabled>{t('معطل', 'Disabled')}</Button>
          <Button loading loadingLabel={t('جارٍ الإرسال', 'Sending')}>{t('جارٍ الإرسال', 'Sending')}</Button>
          <Button size="sm" variant="secondary">{t('صغير', 'Small')}</Button>
          <ButtonLink href={'/services?lang=' + lang} variant="secondary">{t('رابط بشكل زر', 'Link as button')}</ButtonLink>
        </div>
        <p className="ds-body">{t('رابط نصي داخلي:', 'Internal text link:')} <TextLink href={'/faq?lang=' + lang}>{t('الأسئلة الشائعة', 'FAQ')}</TextLink> · {t('خارجي:', 'External:')} <TextLink href="https://www.w3.org/WAI/WCAG22/quickref/" newTabLabel={t('يفتح في تبويب جديد', 'opens in a new tab')}>WCAG 2.2</TextLink></p>
      </Section>

      <Section id="dsr-forms" title={t('حقول النماذج', 'Form fields')}>
        <div className="dsr-grid">
          <Input id="dsr-name" label={t('الاسم', 'Name')} hint={t('كما تحب أن نناديك.', 'How you would like to be addressed.')} required requiredLabel={t('مطلوب', 'required')} />
          <Input id="dsr-email" type="email" label={t('البريد الإلكتروني', 'Email')} defaultValue="name@" error={t('أدخل بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.')} />
          <Input id="dsr-phone" label={t('الجوال', 'Mobile')} defaultValue="0500000000" success={t('الرقم بالصيغة الصحيحة.', 'The number format is valid.')} dir="ltr" />
          <Input id="dsr-disabled" label={t('حقل معطل', 'Disabled field')} disabled defaultValue={t('غير قابل للتعديل', 'Not editable')} />
          <Select id="dsr-service" label={t('الخدمة', 'Service')} defaultValue=""><option value="" disabled>{t('اختر الخدمة', 'Choose a service')}</option><option>{t('تطوير المواقع', 'Web development')}</option></Select>
          <Textarea id="dsr-details" label={t('تفاصيل الاحتياج', 'Project details')} hint={t('لا تشارك بيانات حساسة.', 'Please avoid sharing sensitive data.')} />
        </div>
        <Checkbox id="dsr-consent" label={t('أوافق على التواصل بخصوص طلبي.', 'I agree to be contacted about my request.')} />
        <Checkbox id="dsr-consent-error" label={t('موافقة مطلوبة', 'Required consent')} error={t('يلزم الموافقة لإرسال الطلب.', 'Consent is required to send the request.')} />
      </Section>

      <Section id="dsr-display" title={t('الشارات والبطاقات', 'Badges and cards')}>
        <div className="dsr-row"><Badge>{t('نموذج استعراضي', 'Concept demo')}</Badge><Badge tone="accent">{t('مميز', 'Featured')}</Badge><Badge tone="success">{t('منشور', 'Published')}</Badge><Badge tone="error">{t('يحتاج مراجعة', 'Needs review')}</Badge></div>
        <div className="dsr-grid">
          <Card eyebrow={t('تطوير المواقع', 'Web development')} title={t('بطاقة قابلة للنقر', 'A clickable card')} href={'/services/websites?lang=' + lang} footer={<Badge tone="success">{t('تجربة مباشرة', 'Live demo')}</Badge>}>
            <p className="ds-muted">{t('الرابط في العنوان يغطي البطاقة، ويبقى رابطًا واحدًا لقارئ الشاشة.', 'The title link covers the card while remaining a single link for screen readers.')}</p>
          </Card>
          <Card title={t('بطاقة ثابتة', 'A static card')}><p className="ds-muted">{t('بلا رابط.', 'No link.')}</p></Card>
        </div>
      </Section>

      <Section id="dsr-interactive" title={t('مكونات تفاعلية', 'Interactive components')}>
        <div className="dsr-row"><Button variant="secondary" onClick={() => setDialogOpen(true)}>{t('افتح نافذة', 'Open dialog')}</Button></div>
        <Dialog id="dsr-dialog" open={dialogOpen} onClose={() => setDialogOpen(false)} title={t('تأكيد الأرشفة', 'Confirm archive')} closeLabel={t('إغلاق', 'Close')}
          actions={<><Button variant="ghost" onClick={() => setDialogOpen(false)}>{t('إلغاء', 'Cancel')}</Button><Button variant="danger" onClick={() => setDialogOpen(false)}>{t('أرشفة', 'Archive')}</Button></>}>
          <p className="ds-body">{t('سيختفي المشروع من الصفحات العامة ويبقى في لوحة الإدارة.', 'The project will be hidden from public pages and kept in the admin.')}</p>
        </Dialog>
        <Accordion items={[
          {id: 'dsr-acc-1', title: t('كيف نبدأ؟', 'How do we start?'), content: t('نتعرف على احتياجك ثم نحدد النطاق معًا.', 'We learn about your needs, then define the scope together.')},
          {id: 'dsr-acc-2', title: t('من يملك الكود؟', 'Who owns the code?'), content: t('تُوضح الملكية في الاتفاق قبل البدء.', 'Ownership is set out in the agreement before work starts.')},
        ]} />
        <Tabs id="dsr-tabs" label={t('مثال تبويبات', 'Tabs example')} items={[
          {id: 'build', label: t('نبني', 'Build'), content: <p className="ds-body">{t('مواقع وتطبيقات وأنظمة.', 'Websites, apps and systems.')}</p>},
          {id: 'design', label: t('نصمّم', 'Design'), content: <p className="ds-body">{t('هوية وواجهات.', 'Identity and interfaces.')}</p>},
          {id: 'operate', label: t('نشغّل', 'Operate'), content: <p className="ds-body">{t('تسويق وتشغيل متاجر.', 'Marketing and store operations.')}</p>},
        ]} />
        <ToastDemo />
      </Section>

      <Section id="dsr-states" title={t('التحميل والحالة الفارغة', 'Loading and empty states')}>
        <div className="dsr-grid">
          <div aria-busy="true"><Skeleton height="10rem" /><SkeletonText lines={3} /><span className="ds-visually-hidden">{t('جارٍ التحميل', 'Loading')}</span></div>
          <EmptyState icon={<Inbox size={32} aria-hidden="true" />} title={t('لا توجد أعمال منشورة بعد', 'No published work yet')} description={t('ستظهر الأعمال هنا عند نشرها من لوحة الإدارة.', 'Work appears here once it is published from the admin.')} action={<Button variant="secondary" size="sm">{t('طلب مشروع', 'Request a project')}</Button>} />
        </div>
      </Section>

      <MotionReference />
    </div>
  </ToastProvider>;
}
