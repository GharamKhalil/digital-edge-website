'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {featuredServices} from '../content';
import {useSite,Eyebrow} from '../../../shared/site/Site';
// A selected tab expands its image card. Links remain separate from the selector.
export default function ServiceGallery(){
 const {t,href,lang}=useSite();const [active,setActive]=useState(0);const tabs=useRef<(HTMLButtonElement|null)[]>([]);
 function select(index:number){setActive(index);tabs.current[index]?.focus({preventScroll:true})}
 return <section className="section middle-gallery"><div className="container"><div className="middle-gallery-heading"><div><Eyebrow>{t('استكشف الحلول','EXPLORE SOLUTIONS')}</Eyebrow><h2>{t('أفكار مختلفة، وتجربة تناسبها','Different ideas. The right experience.')}</h2></div><p>{t('اختر مجالًا للاطلاع على فائدته وصفحة تفاصيله.','Choose an area to explore its value and service details.')}</p></div>
 <div className="middle-service-gallery" role="tablist" aria-label={t('مجالات الخدمات','Service areas')}>
 {featuredServices.map((service,index)=><div key={service.slug} className={'middle-gallery-card'+(active===index?' is-selected':'')}>
  <img src={'/assets/'+service.asset+'.webp'} width={1000} height={800} alt="" loading="lazy"/>
  <button type="button" role="tab" ref={element=>{tabs.current[index]=element}} id={'gallery-tab-'+service.slug} aria-selected={active===index} aria-controls={'gallery-panel-'+service.slug} tabIndex={active===index?0:-1} onClick={()=>setActive(index)} onKeyDown={event=>{let next=index;if(event.key==='Home')next=0;else if(event.key==='End')next=featuredServices.length-1;else if(event.key==='ArrowRight'||event.key==='ArrowLeft')next=(index+(event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1)+featuredServices.length)%featuredServices.length;else return;event.preventDefault();select(next)}}><span aria-hidden="true">0{index+1}</span><strong>{t(service.ar,service.en)}</strong><span className="middle-gallery-cue" aria-hidden="true">{active===index?'−':'+'}</span></button>
 </div>)}
 </div>
 <div className="middle-gallery-panels">{featuredServices.map((service,index)=><div key={service.slug} id={'gallery-panel-'+service.slug} role="tabpanel" aria-labelledby={'gallery-tab-'+service.slug} hidden={active!==index}><p>{t(service.description,service.descriptionEn)}</p><Link className="small-btn" href={href('/services/'+service.slug)}>{t('تفاصيل الخدمة','Service details')} ←</Link></div>)}</div>
 </div></section>;
}
