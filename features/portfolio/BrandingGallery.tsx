'use client';

import {useState, type CSSProperties} from 'react';
import {brandingExamples} from '../../content/portfolio/branding-examples';
import {ProjectFrame, ProjectLightbox} from './ProjectFrame';
import {useSite} from '../../shared/site/Site';
import './BrandingGallery.css';

export function BrandingGallery() {
  const {lang, t} = useSite();
  const [selected, setSelected] = useState(-1);

  return <>
    <div className="branding-gallery pf-project-rows pf-website-project-rows">
      {brandingExamples.map((project, index) => <article className={'branding-card pf-project-row pf-website-project-row' + (index % 2 ? ' flip' : '')} key={project.id} style={{
        '--brand-background': project.background,
        '--brand-accent': project.accent,
      } as CSSProperties}>
        <button type="button" className="pf-row-visual branding-card-image" aria-label={t('work.projectGallery.enlargeImage') + project.name[lang]}
          onClick={event => {
            // يضمن إعادة التركيز للزر حتى في المتصفحات التي لا تركّزه عند النقر.
            event.currentTarget.focus();
            setSelected(index);
          }}>
          <span className="branding-card-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <ProjectFrame name={project.name[lang]}>
            <img src={project.image} alt={project.name[lang]} loading="lazy" decoding="async" />
          </ProjectFrame>
        </button>
        <div className="branding-card-copy pf-row-body">
          <div className="pf-row-meta"><span>{String(index + 1).padStart(2, '0')}</span><span>{t('portfolio.pages.visualIdentity')}</span><span>{project.sector[lang]}</span></div>
          <h3>{project.name[lang]} <small lang={lang === 'ar' ? 'en' : 'ar'}>{project.name[lang === 'ar' ? 'en' : 'ar']}</small></h3>
          <p className="branding-card-description">{project.description[lang]}</p>
        </div>
      </article>)}
    </div>
    <ProjectLightbox items={brandingExamples} index={selected} onChange={setSelected} />
  </>;
}
