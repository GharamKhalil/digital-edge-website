'use client';
// قسم القطاعات في الرئيسية (المرحلة 07): القطاعات الأربعة من السجل (content/catalog/sectors.ts)، وكل بطاقة تقود إلى قسمها في /industries.
// حلول مرتبطة بالخدمات لا قائمة فئات طويلة؛ لا ادعاء امتثال أو خبرة خاصة.
import Link from 'next/link';
import {Stagger} from '../../../animations/Reveal';
import {sectorCatalog, sectorHref, servicesForSector} from '../../../content/catalog/sectors';
import {Arrow, Button, Eyebrow, Icon, useSite} from '../../../shared/site/Site';

export default function IndustriesPreview() {
  const {t, lang, href} = useSite();
  return <section className="home-industries section" aria-labelledby="home-industries-title">
    <div className="container">
      <div className="industries-head">
        <div>
          <Eyebrow>{t('common.industriesServe')}</Eyebrow>
          <h2 id="home-industries-title">{t('home.industriesPreview.solutionsFitHowWork')}</h2>
        </div>
        <Button to="/industries" secondary>{t('home.industriesPreview.industries')}</Button>
      </div>
      <Stagger as="ul" className="industries-cards">
        {sectorCatalog.map(sector => <li key={sector.id}>
          <Link className="industry-card" href={href(sectorHref(sector.id))}>
            <span className="industry-card-icon" aria-hidden="true"><Icon name={sector.icon} size={26}/></span>
            <h3>{sector.name[lang]}</h3>
            <p>{sector.summary[lang]}</p>
            <ul className="industry-card-examples">{sector.examples[lang].map(example => <li key={example}>{example}</li>)}</ul>
            <span className="industry-card-link">
              {t('home.industriesPreview.servicesFit', {length: servicesForSector(sector.id).length})}
              <Arrow/>
            </span>
          </Link>
        </li>)}
      </Stagger>
    </div>
  </section>;
}
