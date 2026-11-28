'use client';
// صفحة القطاعات العامة: كل قطاع قسم له رابط ثابت (/industries#id) تستخدمه قائمة الهيدر.
// النصوص من content/catalog/sectors.ts، والخدمات المرتبطة من حقل sectors في سجل الخدمات. صفحات التفاصيل في المرحلة 08.
import Link from 'next/link';
import {sectorCatalog, sectorHref, servicesForSector} from '../../content/catalog/sectors';
import {Arrow, CTA, Icon, PageHero, useSite} from '../../shared/site/Site';

export function Industries() {
  const {t, lang, href} = useSite();
  return <>
    <PageHero
      label={t('القطاعات التي نخدمها', 'Industries we serve')}
      title={t('حلول رقمية تناسب طبيعة عملك.', 'Digital solutions shaped around how you work.')}
      desc={t('نعمل مع المصانع والمتاجر والشركات والمنشآت الخدمية. اختر قطاعك لترى الخدمات المرتبطة به.', 'We work with factories, stores, companies and service organisations. Pick your sector to see the services that fit it.')}
    />
    <nav className="container industries-jump" aria-label={t('القطاعات', 'Industries')}>
      {sectorCatalog.map(sector => <a key={sector.id} href={'#' + sector.id}><Icon name={sector.icon} size={20}/>{sector.name[lang]}</a>)}
    </nav>
    <div className="container industries-list">
      {sectorCatalog.map(sector => <section key={sector.id} id={sector.id} className="industry" aria-labelledby={sector.id + '-title'}>
        <div className="industry-intro">
          <span className="industry-icon"><Icon name={sector.icon} size={28}/></span>
          <h2 id={sector.id + '-title'}>{sector.name[lang]}</h2>
          <p>{sector.summary[lang]}</p>
          <ul className="industry-examples" aria-label={t('أمثلة من القطاع', 'Examples in this sector')}>
            {sector.examples[lang].map(example => <li key={example}>{example}</li>)}
          </ul>
          <Link className="industry-more" href={href(sectorHref(sector.id))}>{t('تفاصيل القطاع', 'Sector details')}<Arrow/></Link>
        </div>
        <div className="industry-services">
          <h3>{t('خدمات تناسب هذا القطاع', 'Services that fit this sector')}</h3>
          <ul>
            {servicesForSector(sector.id).map(service => <li key={service.id}>
              <Link href={href('/services/' + service.slug)}>
                <Icon name={service.icon} size={20}/>
                <span><strong>{service.shortName[lang]}</strong><small>{service.tagline[lang]}</small></span>
                <Arrow/>
              </Link>
            </li>)}
          </ul>
        </div>
      </section>)}
    </div>
    <CTA/>
  </>;
}
