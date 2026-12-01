// features/legal/Legal.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import {useSite,PageHero} from '../../components/site';
import {Breadcrumbs} from '../../shared/components/Breadcrumbs';
// نصوص السياسات في locales/{ar,en}.json تحت legal.documents (عنوان وأقسام لكل وثيقة).
// المرحلة 08: النصوص أدناه مسودة تحتاج اعتماد المالكة ومراجعة قانونية بحسب النشاط في السعودية قبل اعتمادها؛ تظهر عليها علامة واضحة،
// والصفحات مستبعدة من محركات البحث (robots: noindex) حتى الاعتماد. احذف legal-draft وnoindex فقط بعد الاعتماد.
export default function Legal({slug}:{slug:string}){const {t,messages,href}=useSite();const c=messages.legal.documents[slug as keyof typeof messages.legal.documents];return <><Breadcrumbs label={t('common.breadcrumb')} items={[{label:t('common.home'),href:href('/')},{label:c.title}]}/><PageHero label={t('legal.page.legalPolicies')} title={c.title} desc={t('legal.page.informationAboutUsingWebsite')}/><article className="container section legal-body"><p className="legal-draft" role="note"><strong>{t('legal.page.draftUnderReview')}</strong> {t('legal.page.textInitialDraftAwaiting')}</p>{c.sections.map(s=><section key={s.title}><h2>{s.title}</h2><p>{s.body}</p></section>)}</article></>}
