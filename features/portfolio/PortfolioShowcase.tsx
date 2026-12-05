'use client';
import Link from 'next/link';
import {Megaphone} from 'lucide-react';
import {useEffect, useRef, useState, type CSSProperties, type FC} from 'react';
import {Eyebrow, Arrow, Icon, useSite} from '../../shared/site/Site';
import {portfolioServices} from '../../content/access';
import {websiteExamples} from '../../content/portfolio/website-examples';
import {storeExamples} from '../../content/portfolio/store-examples';
import {systemExamples} from '../../content/portfolio/system-examples';
import {automationExamples} from '../../content/portfolio/automation-examples';
import {mobileAppExamples} from '../../content/portfolio/mobile-app-examples';
import {brandingExamples} from '../../content/portfolio/branding-examples';
import {socialMediaExamples} from '../../content/portfolio/social-media-examples';
import {storeOperationExamples} from '../../content/portfolio/store-operation-examples';
import {ProjectFrame, ProjectLightbox} from './ProjectFrame';
import {serviceGroups} from '../../content/service-groups';
import type {Project} from '../../lib/types';
import {ServiceMockup} from './ServiceMockup';
import {useStackedGallery} from '../../animations/stacked-gallery';

// الترتيب والتصنيفات من سجل الخدمات، وتبقى الأعمال المنشورة وروابطها من مصدرها الأصلي.
const groups = serviceGroups.map(group => ({...group, items: group.services.map(id => portfolioServices.find(service => service.id === id)!)}));
const orderedServices = groups.flatMap(group => group.items);

export const PortfolioShowcase: FC<{managedProjects?:Project[]}> = () => {
  const {t, lang, href, pick} = useSite();
  const [active, setActive] = useState(orderedServices[0].id);
  const [mobilePreviewStart, setMobilePreviewStart] = useState(0);
  const [brandingPreviewStart, setBrandingPreviewStart] = useState(0);
  const [socialPreviewStart, setSocialPreviewStart] = useState(0);
  const [selectedImage, setSelectedImage] = useState(-1);
  const service = orderedServices.find(item => item.id === active)!;
  const examples = service.id === 'websites' ? websiteExamples : service.id === 'ecommerce' ? storeExamples : service.id === 'mobile-apps' ? mobileAppExamples : service.id === 'business-systems' ? systemExamples : service.id === 'automation-ai' ? automationExamples : service.id === 'design' ? brandingExamples : service.id === 'social-media' ? socialMediaExamples : service.id === 'store-operations' ? storeOperationExamples : null;
  const switcherExamples = service.id === 'mobile-apps' ? mobileAppExamples : service.id === 'design' ? brandingExamples : service.id === 'social-media' ? socialMediaExamples : null;
  const previewStart = service.id === 'design' ? brandingPreviewStart : service.id === 'social-media' ? socialPreviewStart : mobilePreviewStart;
  const visibleExamples = switcherExamples ? [0, 1, 2].map(offset => switcherExamples[(previewStart + offset) % switcherExamples.length]) : examples;
  const stage = useRef<HTMLDivElement>(null);
  const stageArea = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const activeIndex = orderedServices.findIndex(item => item.id === active);
  useStackedGallery(stage, service.id, lang + ':' + previewStart);

  useEffect(() => {
    const container = stage.current?.querySelector<HTMLElement>('.pf-showcase-cards');
    if (!container) return;
    const cards = Array.from(container.querySelectorAll<HTMLElement>(':scope > .pf-showcase-card'));
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = container.clientHeight;
        if (!height) return;
        // نترك مساحة للصورة الطبيعية تحت موضع البطاقة المتداخلة.
        const required = Math.ceil(Math.max(container.clientWidth / (matchMedia('(max-width: 480px)').matches ? 1.12 : 1.15), ...cards.map(card => {
          const top = parseFloat(getComputedStyle(card).top) || 0;
          return card.offsetHeight / Math.max(.1, 1 - top / height);
        }))) + 2;
        if (Number.isFinite(required) && Math.abs(required - height) > 2) container.style.setProperty('--showcase-height', `${required}px`);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    cards.forEach(card => observer.observe(card));
    measure();
    return () => {cancelAnimationFrame(frame); observer.disconnect();};
  }, [service.id, previewStart]);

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
              return <li key={item.id} style={{order: index * 3 + 2}} className={item.id === active ? 'active' : ''} onPointerEnter={event => {if (event.pointerType === 'mouse' && matchMedia('(min-width: 901px)').matches) setActive(item.id)}}>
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
            {examples && <div className="pf-website-caption-list"><small>{t('portfolio.pages.visualExamplesLabel')}</small>{switcherExamples && <div className="pf-mobile-example-switcher" role="group" aria-label={t('portfolio.pages.visualExamplesLabel')}>{switcherExamples.map((item, index) => <button key={item.id} type="button" aria-label={item.name[lang]} aria-pressed={previewStart === index} onClick={() => service.id === 'design' ? setBrandingPreviewStart(index) : service.id === 'social-media' ? setSocialPreviewStart(index) : setMobilePreviewStart(index)}>{String(index + 1).padStart(2, '0')}</button>)}</div>}</div>}
            {visibleExamples ? visibleExamples.map((item, i) =>
              <div key={item.id} className={'pf-showcase-card pf-website-example ' + (service.id === 'mobile-apps' ? 'pf-mobile-example ' : service.id === 'business-systems' ? 'pf-system-example ' : service.id === 'automation-ai' ? 'pf-automation-example ' : service.id === 'design' ? 'pf-branding-example ' : service.id === 'social-media' ? 'pf-social-example ' : '') + 'c' + i}>
                <button type="button" className="pf-website-example-image" aria-label={t('work.projectGallery.enlargeImage') + item.name[lang]} onClick={event => {event.currentTarget.focus(); setSelectedImage(switcherExamples ? (previewStart + i) % switcherExamples.length : i);}} style={{'--website-example-bg': item.background, '--website-example-accent': 'colors' in item ? item.colors[0] : item.accent} as CSSProperties}>
                  <span className="pf-website-example-number" aria-hidden="true">{String(switcherExamples ? (previewStart + i) % switcherExamples.length + 1 : i + 1).padStart(2, '0')}</span>
                  <ProjectFrame name={item.name[lang]} className="pf-website-example-frame">
                    <img src={item.image} alt={item.name[lang]} loading="lazy" decoding="async"/>
                  </ProjectFrame>
                </button>
              </div>)
              : [0, 1, 2].map(index => <div key={index} className={'pf-showcase-card c' + index}><ServiceMockup service={service.id} index={index} lang={lang}/></div>)}
          </div>
        </div>
      </div>
    </div>
    {examples && <ProjectLightbox items={examples} index={selectedImage} onChange={setSelectedImage} />}
  </section>;
};
