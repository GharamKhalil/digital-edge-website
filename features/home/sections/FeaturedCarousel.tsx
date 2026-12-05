'use client';
import Link from 'next/link';
import {useRef,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {demoMeta} from '../../demos/demoMeta';
import {projectDemosEnabled} from '../../../config/demo-access';
import {projectKindKey} from '../../../lib/project-display';
import type {Project} from '../../../lib/types';
import {useSite} from '../../../shared/site/Site';
import {ProjectFrame, ProjectLightbox} from '../../portfolio/ProjectFrame';
export function projectWindow(active:number,count:number){return count<=2?Array.from({length:count},(_,index)=>index):[(active+count-1)%count,active,(active+1)%count]}
type FeaturedProject=Project & {example?:boolean;background?:string};
export default function FeaturedCarousel({projects,whatsappUrl=''}:{projects:FeaturedProject[];whatsappUrl?:string}){
 const {t, pick,href,lang}=useSite();const [active,setActive]=useState(projects.length>1?1:0);const [selectedImage,setSelectedImage]=useState(-1);const touch=useRef<{x:number;y:number}|null>(null);const swiped=useRef(false);
 const index=Math.min(active,Math.max(0,projects.length-1));
 function move(delta:number){setActive(value=>(value+delta+projects.length)%projects.length)}
 return <div className="work-carousel" role="region" aria-roledescription={t('home.featuredCarousel.projectCarousel')} aria-label={t('home.featuredCarousel.exploreProjects')}
 onKeyDown={event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1))}}}
 onPointerDown={event=>{swiped.current=false;if(event.pointerType==='touch'&&!(event.target as Element).closest('button'))touch.current={x:event.clientX,y:event.clientY}}}
 onPointerMove={event=>{const start=touch.current;if(start&&Math.abs(event.clientX-start.x)>15&&Math.abs(event.clientX-start.x)>Math.abs(event.clientY-start.y)*1.3){swiped.current=true;event.currentTarget.setPointerCapture(event.pointerId)}}}
 onClickCapture={event=>{if(swiped.current){event.preventDefault();event.stopPropagation();swiped.current=false}}}
 onPointerCancel={()=>touch.current=null} onPointerUp={event=>{const start=touch.current;touch.current=null;if(!start)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)move((dx<0?1:-1)*(lang==='ar'?-1:1))}}>
 <div className={'featured-grid count-'+Math.min(projects.length,3)}>{projectWindow(index,projects.length).map(position=>{
 const project=projects[position],selected=position===index;
 const viewable=project.example||projectDemosEnabled||project.kind!=='demo';
 const projectHref=project.example?'/work#example-'+project.id:'/work/'+project.slug;
 const title=pick(project.title,project.titleEn||project.title);
 const image=<ProjectFrame name={title}><img src={project.cover} width={900} height={600} loading="lazy" alt={title}/></ProjectFrame>;
 return <article className={'featured-card'+(selected?' is-featured':'')} key={(project.example?'example-':'managed-')+project.id} aria-label={selected?t('home.featuredCarousel.selectedProject'):undefined}>
 {viewable?<Link className="featured-image" href={href(projectHref)} aria-label={title} style={project.example?{background:project.background}:undefined}>{image}</Link>:<div className="featured-image">{image}</div>}
 <button type="button" className="featured-enlarge small-btn" aria-label={t('work.projectGallery.enlargeImage')+title} onClick={event=>{event.currentTarget.focus();setSelectedImage(position)}}>{t('work.projectGallery.enlargeImage2')}</button>
 <div className="featured-copy"><small>{project.example?pick('نموذج توضيحي','Illustrative example'):t(projectKindKey(project.kind))}</small><h3>{project.example?<Link href={href(projectHref)}>{title}</Link>:title}</h3><p>{pick(project.description,project.descriptionEn||project.description)}</p><div className="featured-actions">{viewable&&<Link className="small-btn featured-view" href={href(projectHref)}>{pick('عرض المشروع','View project')}</Link>}{whatsappUrl&&<a className="small-btn featured-contact" href={whatsappUrl} target="_blank" rel="noopener noreferrer">{pick('تواصل معنا','Contact us')}</a>}{!project.example&&projectDemosEnabled&&(project.demo&&Object.hasOwn(demoMeta,project.demo)?<Link className="small-btn demo-action" href={href('/demos/'+project.demo)}>{t('home.featuredCarousel.tryInterface')}</Link>:project.demoUrl&&/^https:\/\//.test(project.demoUrl)?<a className="small-btn demo-action" href={project.demoUrl} target="_blank" rel="noopener noreferrer">{t('home.featuredCarousel.tryInterface')}</a>:null)}</div></div></article>})}</div>
 {projects.length>1&&<div className="work-controls"><button type="button" onClick={()=>move(-1)} aria-label={t('home.featuredCarousel.previousProject')}>{lang==='ar'?<ChevronRight/>:<ChevronLeft/>}</button><span role="status" aria-live="polite">{index+1} / {projects.length} · {pick(projects[index].title,projects[index].titleEn||projects[index].title)}</span><button type="button" onClick={()=>move(1)} aria-label={t('home.featuredCarousel.nextProject')}>{lang==='ar'?<ChevronLeft/>:<ChevronRight/>}</button></div>}
 <ProjectLightbox items={projects.map(project=>({image:project.cover,name:{ar:project.title,en:project.titleEn||project.title}}))} index={selectedImage} onChange={setSelectedImage}/>
 </div>;
}
