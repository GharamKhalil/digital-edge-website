'use client';

import {useState, type CSSProperties} from 'react';
import {brandingExamples, type BrandingExample} from '../../content/portfolio/branding-examples';
import {Dialog} from '../../shared/components';
import {useSite} from '../../shared/site/Site';
import './BrandingGallery.css';

export function BrandingGallery() {
  const {lang, t} = useSite();
  const [selected, setSelected] = useState<BrandingExample | null>(null);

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
            setSelected(project);
          }}>
          <span className="branding-card-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <span className="branding-card-frame">
            <span className="branding-card-frame-header"><span className="pf-website-project-frame-dots" aria-hidden="true"><i /><i /><i /></span><span>{project.name[lang]}</span></span>
            <img src={project.image} alt={project.name[lang]} loading="lazy" decoding="async" />
          </span>
        </button>
        <div className="branding-card-copy pf-row-body">
          <div className="pf-row-meta"><span>{String(index + 1).padStart(2, '0')}</span><span>{t('portfolio.pages.visualIdentity')}</span><span>{project.sector[lang]}</span></div>
          <h3>{project.name[lang]} <small lang={lang === 'ar' ? 'en' : 'ar'}>{project.name[lang === 'ar' ? 'en' : 'ar']}</small></h3>
          <p className="branding-card-description">{project.description[lang]}</p>
        </div>
      </article>)}
    </div>
    <Dialog id="branding-lightbox" open={selected !== null} onClose={() => setSelected(null)}
      title={t('work.projectGallery.projectImageGallery')} closeLabel={t('work.projectGallery.closeGallery')}>
      {selected && <img className="branding-lightbox-image" src={selected.image} alt={selected.name[lang]} />}
    </Dialog>
  </>;
}
