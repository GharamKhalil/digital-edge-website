'use client';
import dynamic from 'next/dynamic';
import {useEffect,useRef,useState} from 'react';
import {useSite} from '../../shared/site/Site';
import {useAssistant} from './AssistantProvider';
import RobotPortrait from './RobotPortrait';
const AssistantPanel=dynamic(()=>import('./AssistantPanel'),{ssr:false});
export default function AssistantWidget(){
  const {t}=useSite();
  const assistant=useAssistant();
  const launcher=useRef<HTMLDivElement>(null);
  const [blocked,setBlocked]=useState(false);
  useEffect(()=>{
    // Do not overlay the hero controls or footer; restore the launcher in the content area.
    let frame=0;
    function check(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
      const rect=launcher.current?.getBoundingClientRect();if(!rect)return;
      const overlap=[...document.querySelectorAll('.hero-controls,#site-footer,main button,main a,main input,main textarea,main select')].some(element=>{const area=element.getBoundingClientRect();return rect.left<area.right&&rect.right>area.left&&rect.top<area.bottom&&rect.bottom>area.top});setBlocked(overlap);
    })}
    check();window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check);
    const observer=new ResizeObserver(check);observer.observe(document.body);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',check);window.removeEventListener('resize',check);observer.disconnect()};
  },[]);
  return <>
    <div ref={launcher} className={'assistant-launcher'+(!assistant.visible||assistant.open||blocked?' is-obscured':'')} inert={!assistant.visible||assistant.open||blocked} aria-hidden={!assistant.visible||assistant.open||blocked}>
      <button className="assistant-robot" type="button" onClick={event=>assistant.openChat(event.currentTarget)} aria-haspopup="dialog" aria-expanded={assistant.open} aria-label={t('فتح مساعد ديجيتال إيدج','Open Digital Edge assistant')}>
        <RobotPortrait/><span>{t('اسألني','Ask me')}</span>
      </button>
    </div>
    {assistant.hasOpened&&<AssistantPanel/>}
  </>;
}
