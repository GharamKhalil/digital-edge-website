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
    <Breadcrumbs label={t('common.breadcrumb')} items={[
      {label: t('common.home'), href: href('/')},
      {label: t('industries.industryDetail.industries'), href: href('/industries')},
      {label: sector.name[lang]},
    ]}/>
    <PageHero label={t('common.industriesServe')} title={sector.name[lang]} desc={sector.summary[lang]}/>
    <section className="container section industry-detail" aria-labelledby="industry-challenges">
      <div className="industry-detail-intro">
        <span className="industry-icon"><Icon name={sector.icon} size={28}/></span>
        <h2 id="industry-challenges">{t('industries.industryDetail.commonChallenges')}</h2>
        <p>{t('industries.industryDetail.whatOftenHearBefore')}</p>
      </div>
      <Stagger as="ol" className="industry-challenges">
        {sector.challenges[lang].map(challenge => <li key={challenge}>{challenge}</li>)}
      </Stagger>
    </section>
    <section className="industry-solutions section" aria-labelledby="industry-solutions-title">
      <div className="container">
        <h2 id="industry-solutions-title">{t('industries.industryDetail.solutionsServices')}</h2>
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
      <h2 id="industry-uses-title">{t('industries.industryDetail.whereApplies')}</h2>
      <ul className="industry-examples">{sector.examples[lang].map(example => <li key={example}>{example}</li>)}</ul>
      <div className="industry-detail-actions">
        <Button to="/project-builder">{t('common.startProject')}</Button>
        <Button to="/industries" secondary>{t('industries.industryDetail.industries2')}</Button>
      </div>
    </section>
    <CTA/>
  </>;
}
