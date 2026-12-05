'use client';

import type {CSSProperties} from 'react';
import type {SocialMediaExample} from '../../content/portfolio/social-media-examples';
import {useSite} from '../../shared/site/Site';
import './SocialMediaGallery.css';

export function SocialMediaGallery({examples}: {examples: readonly SocialMediaExample[]}) {
  const {lang} = useSite();

  return <div className="social-media-gallery">
    {examples.map(example => <article className="social-media-card" id={'example-' + example.id} key={example.id} style={{
      '--social-background': example.background,
      '--social-accent': example.accent,
    } as CSSProperties}>
      <div className="social-media-card-image">
        <img src={example.image} alt={example.name[lang]} loading="lazy" decoding="async" />
      </div>
      <div className="social-media-card-copy">
        <h3>{example.name[lang]}</h3>
        <p>{example.description[lang]}</p>
      </div>
    </article>)}
  </div>;
}
