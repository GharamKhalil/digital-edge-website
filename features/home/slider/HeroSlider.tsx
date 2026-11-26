'use client';
// Only the service name and image change. All other hero content remains mounted.
import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import {brand} from '../../../config/brand';
import {useSite,Button} from '../../../shared/site/Site';
import {heroSlides,heroCopy,HERO_INTERVAL_MS,HERO_TRANSITION_MS,slideIndex,canAutoplay} from './content';
export default function HeroSlider(){
 const {t,lang}=useSite();
 const [active,setActive]=useState(0),[previous,setPrevious]=useState<number|null>(null),[revision,setRevision]=useState(0);
 const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[hidden,setHidden]=useState(true),[reduced,setReduced]=useState(true),[touching,setTouching]=useState(false);
 const touch=useRef<{x:number;y:number}|null>(null);
 const playing=canAutoplay({paused:paused||touching,hovered,focused,hidden,reduced});
 useEffect(()=>{const image=new Image();image.decoding='async';image.src='/assets/'+heroSlides[slideIndex(active,1,heroSlides.length)].asset+'.webp'},[active]);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');const motion=()=>setReduced(media.matches),visibility=()=>setHidden(document.hidden);
  motion();visibility();media.addEventListener('change',motion);document.addEventListener('visibilitychange',visibility);
  return()=>{media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility)};
 },[]);
 function select(index:number){setRevision(value=>value+1);if(index===active)return;setPrevious(active);setActive(index)}
 function move(delta:number){select(slideIndex(active,delta,heroSlides.length))}
 useEffect(()=>{if(!playing)return;const timer=setTimeout(()=>{setPrevious(active);setActive(slideIndex(active,1,heroSlides.length))},HERO_INTERVAL_MS);return()=>clearTimeout(timer)},[active,playing,revision]);
 useEffect(()=>{const timer=setTimeout(()=>setPrevious(null),HERO_TRANSITION_MS);return()=>clearTimeout(timer)},[active]);
 return <section className="home-hero hero-slider" aria-label={t('خدمات ديجيتال إيدج','Digital Edge services')}
  onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true)}} onPointerLeave={()=>setHovered(false)}
  onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}
  onKeyDown={event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1))}}}
  onPointerDown={event=>{if(event.pointerType==='touch'){setTouching(true);if(!(event.target as Element).closest('a,button')){touch.current={x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId)}}}}
  onPointerCancel={()=>{touch.current=null;setTouching(false)}} onPointerUp={event=>{setTouching(false);const start=touch.current;touch.current=null;if(!start)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)move((dx<0?1:-1)*(lang==='ar'?-1:1))}}>
  <img className="hero-backdrop" src={brand.heroBackground} width={1774} height={887} alt="" fetchPriority="high"/>
  <div className="container hero-layout"><div className="hero-fixed-copy"><p className="hero-kicker">DIGITAL EDGE <span>— {t('من الفكرة إلى التجربة','From idea to experience')}</span></p><h1>{t(...heroCopy.title)}</h1>
   <div className="hero-service-names" aria-live={playing?'off':'polite'}>{heroSlides.map((service,index)=><span key={service.slug} className={'hero-service-name '+(active===index?'is-active':'')} aria-hidden={active!==index}>{t(service.ar,service.en)}</span>)}</div>
   <p className="hero-fixed-description">{t(...heroCopy.description)}</p><div className="hero-buttons"><Button to="/project-builder">{t('ابدأ مشروعك','Start a project')}</Button><Button to="/services" secondary>{t('استكشف خدماتنا','Explore our services')}</Button></div>
   <p className="hero-footnote">{t('نطاق واضح · تصميم مدروس · تسليم منظّم','Clear scope · Considered design · Organized handover')}</p>
  </div><div className="hero-art-stage" aria-live="off">{heroSlides.map((service,index)=><div key={service.slug} className={'hero-art '+(active===index?'is-active':'')} aria-hidden={active!==index}>{(active===index||previous===index)&&<img src={'/assets/'+service.asset+'.webp'} width={1000} height={800} alt={t(service.ar,service.en)} fetchPriority={index===0?'high':'auto'} decoding="async"/>}</div>)}</div></div>
  <div className="container hero-controls"><div className="hero-arrows"><button type="button" onClick={()=>move(-1)} aria-label={t('الخدمة السابقة','Previous service')}>{lang==='ar'?<ChevronRight/>:<ChevronLeft/>}</button><button type="button" onClick={()=>move(1)} aria-label={t('الخدمة التالية','Next service')}>{lang==='ar'?<ChevronLeft/>:<ChevronRight/>}</button></div>
   <div className="hero-dots" role="group" aria-label={t('اختيار الخدمة','Choose a service')}>{heroSlides.map((service,index)=><button type="button" key={service.slug} aria-label={t('عرض '+service.ar,'Show '+service.en)} aria-current={active===index?'true':undefined} onClick={()=>select(index)}><span/></button>)}</div>
   <button type="button" className="hero-autoplay" disabled={reduced} aria-pressed={paused||reduced} onClick={()=>setPaused(!paused)} aria-label={reduced?t('التشغيل معطل لتقليل الحركة','Autoplay disabled for reduced motion'):paused?t('تشغيل العرض','Start autoplay'):t('إيقاف العرض','Pause autoplay')}>{paused||reduced?<Play size={18}/>:<Pause size={18}/>}<span>{reduced?t('عرض يدوي','Manual'):paused?t('تشغيل','Play'):t('إيقاف','Pause')}</span></button>
  </div>
 </section>;
}
