'use client';
// معرض صور قابل للوصول: dialog يعزل التركيز ويعيده عند الإغلاق ويدعم Escape.
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSite } from '../../shared/site/Site';
import {ProjectFrame} from '../portfolio/ProjectFrame';
export function ProjectGallery({ images, title, captions }: {
  images: string[];
  title: string;
  captions?: { alt: string; caption: string }[];
}) {
  const { t } = useSite();
  const [index, setIndex] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = index >= 0;
  const alt = (position: number) => captions?.[position]?.alt && captions[position].alt !== title ? captions[position].alt : position ? title + ' — ' + (position + 1) : title;
  useEffect(() => {
    if (!open)
      return;
    const modal = dialog.current;
    modal?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      modal?.close();
      document.body.style.overflow = previous;
    };
  }, [open]);
  function move(offset: number) {
    setIndex(current => (current + offset + images.length) % images.length);
  }
  return <>
    <button className="project-cover" onClick={() => setIndex(0)} aria-label={t('work.projectGallery.enlargeImage') + title}>
      <ProjectFrame name={title}><img src={images[0]} alt={alt(0)} width={1200} height={800} fetchPriority="high" /></ProjectFrame>
      <span className="small-btn">
        {t('work.projectGallery.enlargeImage2')}
      </span>
    </button>
    {images.length > 1 && <div className="project-gallery">
      {images.slice(1).map((src, position) => <button key={position} onClick={() => setIndex(position + 1)} aria-label={t('work.projectGallery.viewProjectImage') + (position + 2)}>
        <ProjectFrame name={title}><img src={src} alt={alt(position + 1)} width={900} height={600} loading="lazy" /></ProjectFrame>
        {captions?.[position + 1]?.caption && <span className="project-caption">{captions[position + 1].caption}</span>}
      </button>)}
    </div>}
    <dialog ref={dialog} className="lightbox" aria-label={t('work.projectGallery.projectImageGallery')} onCancel={() => setIndex(-1)} onClick={event => {
      if (event.target === event.currentTarget)
        setIndex(-1);
    }} onKeyDown={event => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        move(1);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        move(-1);
      }
    }}>
      <button autoFocus className="lightbox-close" onClick={() => setIndex(-1)} aria-label={t('work.projectGallery.closeGallery')}>
        <X />
      </button>
      {open && <ProjectFrame name={title}><img src={images[index]} alt={alt(index)} /></ProjectFrame>}
      {open && captions?.[index]?.caption && <p className="lightbox-caption">{captions[index].caption}</p>}
      <span className="lightbox-count" aria-live="polite">{index + 1} / {images.length}</span>
      {images.length > 1 && <>
        <button className="lightbox-prev" onClick={() => move(-1)} aria-label={t('work.projectGallery.previousImage')}>
          <ChevronLeft />
        </button>
        <button className="lightbox-next" onClick={() => move(1)} aria-label={t('work.projectGallery.nextImage')}>
          <ChevronRight />
        </button>
      </>}
    </dialog>
  </>;
}
