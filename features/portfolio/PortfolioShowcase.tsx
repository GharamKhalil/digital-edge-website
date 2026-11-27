'use client';
import Link from 'next/link';
import {ExternalLink,Play} from 'lucide-react';
import {useEffect,useRef,useState} from 'react';
import {Eyebrow,useSite} from '../../shared/site/Site';
import {managedProjectsForService,portfolioServices,projectsForService} from '../../content/access';
import type {Project} from '../../lib/types';
import {ProjectPoster} from './ProjectPoster';

/** Scroll-driven showcase: the visual switches service as the visitor scrolls, previewing its 3 projects. */
export function PortfolioShowcase({managedProjects=[]}:{managedProjects?:Project[]}) {
  const { t, lang, href } = useSite();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const media=matchMedia('(max-width: 900px)');
    let io:IntersectionObserver|null=null;
    function observe(){
      io?.disconnect();
      if(media.matches)return;
      io=new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      refs.current.forEach(el => el && io?.observe(el));
    }
    observe();media.addEventListener('change',observe);
    return () => {io?.disconnect();media.removeEventListener('change',observe)};
  }, []);
  const s = portfolioServices[active];
  const projects = projectsForService(s.slug);
  const managed = managedProjectsForService(managedProjects,s.slug).slice(0,3);
  const concepts = projects.slice(0,3-managed.length);
  return <section className="pf-showcase" aria-labelledby="pf-showcase-title">
    <div className="container">
      <div className="section-heading"><div><Eyebrow>{t('11 خدمة · 33 مشروعًا تفاعليًا', '11 SERVICES · 33 INTERACTIVE PROJECTS')}</Eyebrow>
        <h2 id="pf-showcase-title">{t('معرض حي لما نبنيه.', 'A living gallery of what we build.')}</h2>
        <p>{t('مرّر لاستعراض الخدمات؛ لكل خدمة ثلاثة مشاريع تطبيقية مستقلة بهوية خاصة.', 'Scroll through the services; each has three independent applied projects with their own identity.')}</p></div></div>
      <div className="pf-showcase-grid">
        <ol className="pf-showcase-list" onScroll={event=>{
          if(!matchMedia('(max-width: 900px)').matches)return;
          const list=event.currentTarget,center=list.getBoundingClientRect().left+list.clientWidth/2;
          let closest=0,distance=Infinity;
          Array.from(list.children).forEach((item,index)=>{const rect=item.getBoundingClientRect(),d=Math.abs(rect.left+rect.width/2-center);if(d<distance){distance=d;closest=index}});
          setActive(closest);
        }}>
          {portfolioServices.map((x, i) => <li key={x.slug} ref={el => { refs.current[i] = el; }} data-index={i} onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onTouchStart={()=>setActive(i)} className={i === active ? 'active' : ''}>
            <Link href={href('/services/' + x.slug)}><span>{String(x.order).padStart(2, '0')}</span><div><b>{x.name[lang]}</b><small>{x.tagline[lang]}</small></div></Link>
          </li>)}
        </ol>
        <div className="pf-showcase-stage" style={{ '--svc': s.accent } as React.CSSProperties}>
          <div className="pf-showcase-sticky">
            <div key={s.slug} className="pf-showcase-cards">
              {managed.map((p,i)=><Link key={'managed-'+p.id} href={href('/work/'+p.slug)} className={'pf-showcase-card c'+i}>
                <img src={p.cover} alt="" width={1600} height={1000} loading="lazy" /><span><b>{lang==='en'?(p.titleEn||p.title):p.title}</b></span>
              </Link>)}
              {concepts.map((p, i) => <Link key={p.id} href={href('/work/concepts/' + p.slug)} className={'pf-showcase-card c' + (i+managed.length)}>
                <ProjectPoster project={p} lang={lang} /><span><b>{p.name[lang]}</b>{p.status === 'live' && <em><Play size={11} />{t('مباشر', 'Live')}</em>}</span>
              </Link>)}
            </div>
            <Link className="btn" href={href('/services/' + s.slug)}>{s.name[lang]}<ExternalLink size={15} /></Link>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

