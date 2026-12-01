'use client';
import {useEffect,useRef,type RefObject} from 'react';
import {X} from 'lucide-react';
import {contactLinks} from '../../config/contact';
import {useSite} from './Site';
import ContactIcon from './ContactIcon';
export default function ContactPopover({onClose,trigger}:{onClose:()=>void;trigger:RefObject<HTMLButtonElement|null>}){
  const {t, pick}=useSite();const panel=useRef<HTMLDivElement>(null);
  const close=()=>{onClose();trigger.current?.focus({preventScroll:true})};
  useEffect(()=>{
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    function outside(event:PointerEvent){if(!panel.current?.contains(event.target as Node)&&!trigger.current?.contains(event.target as Node)){onClose();trigger.current?.focus({preventScroll:true})}}
    function key(event:KeyboardEvent){if(event.key==='Escape'){event.preventDefault();event.stopPropagation();onClose();trigger.current?.focus({preventScroll:true})}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key,true);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key,true)};
  },[onClose,trigger]);
  return <div ref={panel} id="contact-options" className="contact-popover" role="dialog" aria-modal="false" aria-labelledby="contact-options-title"
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)&&!trigger.current?.contains(event.relatedTarget as Node))onClose()}}>
    <h2 id="contact-options-title" className="sr-only">{t('site.contactPopover.contactChannels')}</h2>
    <div className="contact-options-grid">{contactLinks().map(link=><a key={link.id} href={link.href} aria-label={pick(...link.label)} title={pick(...link.label)} target={link.external?'_blank':undefined} rel={link.external?'noopener noreferrer':undefined} onClick={close}><ContactIcon name={link.id}/><span className="contact-tooltip" aria-hidden="true">{pick(...link.label)}</span></a>)}</div>
    <button className="contact-list-close" type="button" onClick={close} aria-label={t('site.contactPopover.closeContactOptions')}><X size={17}/></button>
  </div>;
}
