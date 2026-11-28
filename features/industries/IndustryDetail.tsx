'use client';
// صفحة تفاصيل قطاع (المرحلة 08): التحديات، والحلول المرتبطة بالخدمات، وأمثلة الأنشطة، ودعوة لطلب مشروع.
// كل المحتوى من content/catalog/sectors.ts وسجل الخدمات؛ لا أعمال منفصلة لكل قطاع (الخطة).
import Link from 'next/link';
import {Stagger} from '../../animations/Reveal';
import {sectorById, servicesForSector} from '../../content/catalog/sectors';
import type {SectorId} from '../../content/catalog/services';
import {Breadcrumbs} from '../../shared/components/Breadcrumbs';
import {Arrow, Button, CTA, Icon, PageHero, useSite} from '../../shared/site/Site';

export function IndustryDetail({id}: {id: SectorId}) {
  const {t, lang, href} = useSite();
  const sector = sectorById(id)!;
  return <>
    <Breadcrumbs label={t('مسار الصفحة', 'Breadcrumb')} items={[
      {label: t('الرئيسية', 'Home'), href: href('/')},
      {label: t('القطاعات', 'Industries'), href: href('/industries')},
      {label: sector.name[lang]},
    ]}/>
    <PageHero label={t('القطاعات التي نخدمها', 'Industries we serve')} title={sector.name[lang]} desc={sector.summary[lang]}/>
    <section className="container section industry-detail" aria-labelledby="industry-challenges">
      <div className="industry-detail-intro">
        <span className="industry-icon"><Icon name={sector.icon} size={28}/></span>
        <h2 id="industry-challenges">{t('تحديات شائعة', 'Common challenges')}</h2>
        <p>{t('ما نسمعه غالبًا قبل بدء العمل، وما تعالجه الحلول أدناه.', 'What we often hear before work starts, and what the solutions below address.')}</p>
      </div>
      <Stagger as="ol" className="industry-challenges">
        {sector.challenges[lang].map(challenge => <li key={challenge}>{challenge}</li>)}
      </Stagger>
    </section>
    <section className="industry-solutions section" aria-labelledby="industry-solutions-title">
      <div className="container">
        <h2 id="industry-solutions-title">{t('حلول مرتبطة بخدماتنا', 'Solutions from our services')}</h2>
        <Stagger as="ul" className="industry-services industry-solution-grid">
          {servicesForSector(id).map(service => <li key={service.id}>
            <Link href={href('/services/' + service.slug)}>
              <Icon name={service.icon} size={20}/>
              <span><strong>{service.shortName[lang]}</strong><small>{service.summary[lang]}</small></span>
              <Arrow/>
            </Link>
          </li>)}
        </Stagger>
      </div>
    </section>
    <section className="container section industry-uses" aria-labelledby="industry-uses-title">
      <h2 id="industry-uses-title">{t('أين تُستخدم', 'Where it applies')}</h2>
      <ul className="industry-examples">{sector.examples[lang].map(example => <li key={example}>{example}</li>)}</ul>
      <div className="industry-detail-actions">
        <Button to="/project-builder">{t('ابدأ مشروعك', 'Start a project')}</Button>
        <Button to="/industries" secondary>{t('كل القطاعات', 'All industries')}</Button>
      </div>
    </section>
    <CTA/>
  </>;
}
