'use client';
import Link from 'next/link';
import {Megaphone, Play} from 'lucide-react';
import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {Eyebrow, Arrow, Icon, useSite} from '../../shared/site/Site';
import {galleryItemsForService, portfolioServices} from '../../content/access';
import {projectDemosEnabled} from '../../config/demo-access';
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
  const stageArea = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const activeIndex = orderedServices.findIndex(item => item.id === active);
  useStackedGallery(stage, service.id, lang);

  useEffect(() => {
    const area = stageArea.current;
    const preview = stage.current;
    const row = list.current?.querySelector<HTMLElement>('li.active');
    if (!area || !preview || !row) return;
    const mobile = matchMedia('(max-width: 900px)');
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (mobile.matches) return;
        const bounds = area.getBoundingClientRect();
        const selected = row.getBoundingClientRect();
        const height = preview.getBoundingClientRect().height;
        // نقيّد منتصف المعاينة بحدود القسم حتى عند أول خدمة وآخر خدمة.
        const offset = Math.max(0, Math.min(bounds.height - height, selected.top + selected.height / 2 - bounds.top - height / 2));
        area.style.setProperty('--showcase-offset', `${offset}px`);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(preview);
    observer.observe(row);
    mobile.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mobile.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, [active, lang]);

  return <section className="pf-showcase" aria-labelledby="pf-showcase-title">
    <div className="container pf-showcase-grid">
      <div className="pf-showcase-content">
        <div className="section-heading"><div>
          <Eyebrow>{t('portfolio.showcase.services', {length: orderedServices.length})}</Eyebrow>
          <h2 id="pf-showcase-title">{t('portfolio.showcase.livingGalleryWhatBuild')}</h2>
          <p>{t('portfolio.showcase.scrollThroughServicesTheir')}</p>
        </div></div>
        <div className="pf-showcase-list" ref={list}>
          {groups.map(group => <div className="pf-showcase-group" key={group.id}>
            <h3 style={{order: orderedServices.findIndex(item => item.id === group.items[0].id) * 3 + 1}}><span>{pick(group.ar, group.en)}</span></h3>
            <ul>{group.items.map(item => {
              const index = orderedServices.findIndex(entry => entry.id === item.id);
              return <li key={item.id} style={{order: index * 3 + 2}} className={item.id === active ? 'active' : ''} onPointerEnter={event => {if (event.pointerType === 'mouse') setActive(item.id)}}>
                <button type="button" className="pf-service-select" aria-controls="home-service-preview" aria-pressed={item.id === active} onClick={() => setActive(item.id)} onFocus={() => setActive(item.id)}>
                  <span className="pf-service-number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="pf-service-icon" aria-hidden="true">{item.id === 'social-media' ? <Megaphone size={19} strokeWidth={1.6}/> : <Icon name={item.icon} size={19}/>}</span>
                  <span className="pf-service-copy"><b>{item.name[lang]}</b><small>{item.tagline[lang]}</small></span>
                </button>
                <Link className="pf-service-arrow" href={href('/services/' + item.slug)} aria-label={`${t('portfolio.showcase.serviceDetails')}: ${item.name[lang]}`}><Arrow /></Link>
              </li>;
            })}</ul>
          </div>)}
        </div>
      </div>
      <div id="home-service-preview" className="pf-showcase-stage" ref={stageArea} style={{'--mobile-stage-order': activeIndex * 3 + 3} as CSSProperties}>
        <div className="pf-showcase-sticky" ref={stage}>
          <div key={service.slug} className="pf-showcase-cards" data-motion="gsap" data-service={service.id}>
            {service.id === 'websites' ? items.map((item, i) => {
              const content = item.source === 'concept'
                ? <><ProjectPoster project={item.project} lang={lang}/><span><b>{item.project.name[lang]}</b>{projectDemosEnabled && item.project.status === 'live' && <em><Play size={11}/>{t('portfolio.showcase.live')}</em>}</span></>
                : <><img src={item.project.cover} alt="" width={1600} height={1000} loading="lazy"/><span><b>{lang === 'en' ? (item.project.titleEn || item.project.title) : item.project.title}</b>{item.source === 'sample' && <em>{t('portfolio.showcase.demo')}</em>}</span></>;
              const className = 'pf-showcase-card pf-showcase-project c' + i;
              return projectDemosEnabled
                ? <Link key={item.key} href={href(item.href)} className={className}>{content}</Link>
                : <div key={item.key} className={className}>{content}</div>;
            })
              : [0, 1, 2].map(index => <div key={index} className={'pf-showcase-card c' + index}><ServiceMockup service={service.id} index={index} lang={lang}/></div>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
