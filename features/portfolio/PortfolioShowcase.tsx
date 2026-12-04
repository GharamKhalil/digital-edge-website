'use client';
import Link from 'next/link';
import {Play} from 'lucide-react';
import {useRef, useState} from 'react';
import {Eyebrow, Arrow, Icon, useSite} from '../../shared/site/Site';
import {galleryItemsForService, portfolioServices} from '../../content/access';
import {serviceGroups} from '../../content/service-groups';
import type {Project} from '../../lib/types';
import {ProjectPoster} from './ProjectPoster';
import {ServiceMockup} from './ServiceMockup';
import {useStackedGallery} from '../../animations/stacked-gallery';

// الترتيب والتصنيفات من سجل الخدمات، وتبقى الأعمال المنشورة وروابطها من مصدرها الأصلي.
const groups = serviceGroups.map(group => ({...group, items: group.services.map(id => portfolioServices.find(service => service.id === id)!)}));
const orderedServices = groups.flatMap(group => group.items);

export function PortfolioShowcase({managedProjects=[]}:{managedProjects?:Project[]}) {
  const {t, lang, href, pick} = useSite();
  const [active, setActive] = useState(orderedServices[0].id);
  const service = orderedServices.find(item => item.id === active)!;
  const items = galleryItemsForService(service.id, managedProjects);
  const stage = useRef<HTMLDivElement>(null);
  useStackedGallery(stage, service.id, lang);

  return <section className="pf-showcase" aria-labelledby="pf-showcase-title">
    <div className="container pf-showcase-grid">
      <div className="pf-showcase-content">
        <div className="section-heading"><div>
          <Eyebrow>{t('portfolio.showcase.services', {length: orderedServices.length})}</Eyebrow>
          <h2 id="pf-showcase-title">{t('portfolio.showcase.livingGalleryWhatBuild')}</h2>
          <p>{t('portfolio.showcase.scrollThroughServicesTheir')}</p>
        </div></div>
        <div className="pf-showcase-list">
          {groups.map(group => <div className="pf-showcase-group" key={group.id}>
            <h3><span>{pick(group.ar, group.en)}</span></h3>
            <ul>{group.items.map(item => {
              const index = orderedServices.findIndex(entry => entry.id === item.id);
              return <li key={item.id} className={item.id === active ? 'active' : ''} onPointerEnter={event => {if (event.pointerType === 'mouse') setActive(item.id)}}>
                <button type="button" className="pf-service-select" aria-pressed={item.id === active} onClick={() => setActive(item.id)} onFocus={() => setActive(item.id)}>
                  <span className="pf-service-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="pf-service-icon" aria-hidden="true"><Icon name={item.icon} size={19}/></span>
                  <span className="pf-service-copy"><b>{item.name[lang]}</b><small>{item.tagline[lang]}</small></span>
                </button>
                <Link className="pf-service-arrow" href={href('/services/' + item.slug)} aria-label={`${t('portfolio.showcase.serviceDetails')}: ${item.name[lang]}`}><Arrow /></Link>
              </li>;
            })}</ul>
          </div>)}
        </div>
      </div>
      <div className="pf-showcase-stage">
        <div className="pf-showcase-sticky" ref={stage}>
          <div key={service.slug} className="pf-showcase-cards" data-motion="gsap" data-service={service.id}>
            {service.id === 'websites' ? items.map((item, i) => item.source === 'concept'
              ? <Link key={item.key} href={href(item.href)} className={'pf-showcase-card pf-showcase-project c' + i}>
                  <ProjectPoster project={item.project} lang={lang}/><span><b>{item.project.name[lang]}</b>{item.project.status === 'live' && <em><Play size={11}/>{t('portfolio.showcase.live')}</em>}</span>
                </Link>
              : <Link key={item.key} href={href(item.href)} className={'pf-showcase-card pf-showcase-project c' + i}>
                  <img src={item.project.cover} alt="" width={1600} height={1000} loading="lazy"/><span><b>{lang === 'en' ? (item.project.titleEn || item.project.title) : item.project.title}</b>{item.source === 'sample' && <em>{t('portfolio.showcase.demo')}</em>}</span>
                </Link>)
              : [0, 1, 2].map(index => <div key={index} className={'pf-showcase-card c' + index}><ServiceMockup service={service.id} index={index} lang={lang}/></div>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
