'use client';

import {useState, type CSSProperties} from 'react';
import type {SocialMediaExample} from '../../content/portfolio/social-media-examples';
import {useSite} from '../../shared/site/Site';
import './SocialMediaGallery.css';
import {ProjectFrame, ProjectLightbox} from './ProjectFrame';

export function SocialMediaGallery({examples}: {examples: readonly SocialMediaExample[]}) {
  const {lang, t} = useSite();
  const [selected, setSelected] = useState(-1);

  return <><div className="social-media-gallery">
    {examples.map((example, index) => <article className="social-media-card" id={'example-' + example.id} key={example.id} style={{
      '--social-background': example.background,
      '--social-accent': example.accent,
    } as CSSProperties}>
      <button type="button" className="social-media-card-image" aria-label={t('work.projectGallery.enlargeImage') + example.name[lang]} onClick={event => {event.currentTarget.focus(); setSelected(index);}}>
        <ProjectFrame name={example.name[lang]}><img src={example.image} alt={example.name[lang]} loading="lazy" decoding="async" /></ProjectFrame>
      </button>
      <div className="social-media-card-copy">
        <h3>{example.name[lang]}</h3>
        <p>{example.description[lang]}</p>
      </div>
    </article>)}
  </div><ProjectLightbox items={examples} index={selected} onChange={setSelected} /></>;
}
