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
    <div className="branding-gallery">
      {brandingExamples.map(project => <article className="branding-card" key={project.id} style={{
        '--brand-background': project.background,
        '--brand-accent': project.accent,
      } as CSSProperties}>
        <button type="button" className="branding-card-image" aria-label={t('work.projectGallery.enlargeImage') + project.name[lang]}
          onClick={event => {
            // يضمن إعادة التركيز للزر حتى في المتصفحات التي لا تركّزه عند النقر.
            event.currentTarget.focus();
            setSelected(project);
          }}>
          <img src={project.image} alt={project.name[lang]} loading="lazy" decoding="async" />
        </button>
        <div className="branding-card-copy">
          <p className="branding-card-sector">{project.sector[lang]}</p>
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
