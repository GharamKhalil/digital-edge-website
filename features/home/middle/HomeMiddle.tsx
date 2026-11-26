'use client';
import {useEffect,useRef,type ReactNode} from 'react';
// Scope boundary: never put the hero, shell, assistant or footer inside this wrapper.
export default function HomeMiddle({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  if(!root.current||typeof IntersectionObserver==='undefined')return;
  const elements=[...root.current.querySelectorAll<HTMLElement>('.home-intro>div,.home-service,.finder-form,.work-carousel,.why-grid>article,.process-band,.technology-grid>article,.faq-side,.middle-accordion,.home-contact-inner')];
  let observer:IntersectionObserver|null=null;
  function showAll(){observer?.disconnect();for(const element of elements)delete element.dataset.middleReveal}
  if(!media.matches){
   observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const element=entry.target as HTMLElement;delete element.dataset.middleReveal;element.dataset.middleSeen='true';observer?.unobserve(element)}},{threshold:.08});
   elements.forEach((element,index)=>{if(element.getBoundingClientRect().top>=window.innerHeight){element.dataset.middleReveal='pending';element.style.setProperty('--middle-stagger',(index%3)*55+'ms');observer?.observe(element)}});
  }
  media.addEventListener('change',showAll);return()=>{showAll();media.removeEventListener('change',showAll)};
 },[]);
 return <div className="home-middle" ref={root}>{children}</div>;
}
