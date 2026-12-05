'use client';

import {useEffect, useRef} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {useSite} from '../../shared/site/Site';
import {ProjectFrame} from '../../shared/components/ProjectFrame';
export {ProjectFrame} from '../../shared/components/ProjectFrame';

export type FrameImage = {image: string; name: {ar: string; en: string}; logo?: string};

export function ProjectLightbox({items, index, onChange}: {items: readonly FrameImage[]; index: number; onChange: (index: number) => void}) {
  const {lang, t} = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const open = index >= 0 && index < items.length;
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    element?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, [open]);
  const move = (amount: number) => onChange((index + amount + items.length) % items.length);
  return <dialog ref={dialog} className="project-frame-lightbox" aria-label={t('work.projectGallery.projectImageGallery')}
    onCancel={event => {event.preventDefault(); onChange(-1);}}
    onClick={event => {if (event.target === event.currentTarget) onChange(-1);}}
    onKeyDown={event => {if (items.length > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);}}}>
    {open && <>
      <button className="project-frame-close" autoFocus type="button" onClick={() => onChange(-1)} aria-label={t('work.projectGallery.closeGallery')}><X /></button>
      <ProjectFrame name={items[index].name[lang]} logo={items[index].logo}><img src={items[index].image} alt={items[index].name[lang]} /></ProjectFrame>
      {items.length > 1 && <><button className="project-frame-prev" type="button" onClick={() => move(-1)} aria-label={t('work.projectGallery.previousImage')}><ChevronLeft /></button><button className="project-frame-next" type="button" onClick={() => move(1)} aria-label={t('work.projectGallery.nextImage')}><ChevronRight /></button></>}
      <span className="project-frame-count" aria-live="polite">{index + 1} / {items.length}</span>
    </>}
  </dialog>;
}
