'use client';

import {useState, type CSSProperties} from 'react';
import {brandingExamples, type BrandingExample} from '../../content/portfolio/branding-examples';
import {ProjectFrame, ProjectLightbox} from './ProjectFrame';
import {useSite} from '../../shared/site/Site';
import './BrandingGallery.css';

export function BrandingGallery({examples = brandingExamples, startIndex = 0}: {
  examples?: readonly BrandingExample[];
  startIndex?: number;
}) {
  const {lang, t} = useSite();
  const [selected, setSelected] = useState(-1);

  return <>
    <div className="branding-gallery pf-project-rows pf-website-project-rows">
      {examples.map((project, index) => <article id={'example-' + project.id} className={'branding-card pf-project-row pf-website-project-row' + ((startIndex + index) % 2 ? ' flip' : '')} key={project.id} style={{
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
          <div className="pf-swatches" role="group" aria-label={t('portfolio.pages.visualIdentity')}>
            {[project.background, project.accent].map(color => <i key={color} role="img" aria-label={color} style={{background: color}} />)}
          </div>
        </div>
      </article>)}
    </div>
    <ProjectLightbox items={examples} index={selected} onChange={setSelected} />
  </>;
}
